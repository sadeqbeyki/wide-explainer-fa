#!/usr/bin/env python3
"""Turn a folder of simple SVG icons (with manifest.json) into engine/src/core/pack-data.js, so the engine can draw them itself.

    python3 scripts/import_icons.py                 rebuild from assets/ink-icons.json
    python3 scripts/import_icons.py <folder>        first add (or replace) the icons of a folder, then rebuild

All icons live in ONE file, assets/ink-icons.json (claude.ai accepts at most 200 files per skill):
[{"group": "...", "name": "...", "label": "Persian name", "svg": "<svg ...>"}, ...]
A folder to add holds the SVG files and a manifest.json: [{"group", "name", "label", "file": "group/name.svg"}, ...]
Understood: <path> (M L H V Q T C A Z, absolute or relative), <ellipse>, <circle>, and one <g transform="translate() scale()">
for the colour wash. viewBox 0 0 128 128. Anything else stops the import with the file name. Standard library only.
"""
import json, math, re, sys, xml.etree.ElementTree as ET
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
# the pack's colours -> style tokens
TOKENS = {'#292923': 'fog', '#b95743': 'amber', '#527d89': 'aqua', '#d2a34f': 'gold', '#7e896d': 'ok', '#eee4d0': 'page'}
ARGS = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'Q': 4, 'T': 2, 'C': 6, 'A': 7, 'Z': 0}


def bezier(pts, n=10):
    out = []
    for i in range(1, n + 1):
        u, q = i / n, list(pts)
        while len(q) > 1:
            q = [((1 - u) * a[0] + u * b[0], (1 - u) * a[1] + u * b[1]) for a, b in zip(q, q[1:])]
        out.append(q[0])
    return out


def arc(p0, rx, ry, rot, large, sweep, p1):
    """SVG endpoint arc -> points (SVG 1.1, appendix F.6)"""
    if rx == 0 or ry == 0 or p0 == p1:
        return [p1]
    f = math.radians(rot); c, s = math.cos(f), math.sin(f)
    dx, dy = (p0[0] - p1[0]) / 2, (p0[1] - p1[1]) / 2
    x, y = c * dx + s * dy, -s * dx + c * dy
    rx, ry = abs(rx), abs(ry)
    k = x * x / rx ** 2 + y * y / ry ** 2
    if k > 1:
        rx, ry = rx * math.sqrt(k), ry * math.sqrt(k)
    num = max(0, rx ** 2 * ry ** 2 - rx ** 2 * y * y - ry ** 2 * x * x)
    q = math.sqrt(num / (rx ** 2 * y * y + ry ** 2 * x * x)) * (-1 if large == sweep else 1)
    cx_, cy_ = q * rx * y / ry, -q * ry * x / rx
    cx, cy = c * cx_ - s * cy_ + (p0[0] + p1[0]) / 2, s * cx_ + c * cy_ + (p0[1] + p1[1]) / 2
    a0 = math.atan2((y - cy_) / ry, (x - cx_) / rx)
    da = math.atan2((-y - cy_) / ry, (-x - cx_) / rx) - a0
    if sweep and da < 0: da += 2 * math.pi
    if not sweep and da > 0: da -= 2 * math.pi
    n = max(4, int(abs(da) * 8))
    return [(cx + c * rx * math.cos(a0 + da * i / n) - s * ry * math.sin(a0 + da * i / n),
             cy + s * rx * math.cos(a0 + da * i / n) + c * ry * math.sin(a0 + da * i / n)) for i in range(1, n + 1)]


def subpaths(d):
    """path data -> [(points, closed)]"""
    tok = re.findall(r'[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?', d)
    out, pts, cur, start, ctrl, cmd, i = [], [], (0, 0), (0, 0), None, None, 0
    def flush(closed):
        nonlocal pts
        if len(pts) > 1: out.append((pts, closed))
        pts = []
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]; i += 1
        C = cmd.upper()
        if C not in ARGS: raise ValueError('path command ' + cmd)
        a = [float(v) for v in tok[i:i + ARGS[C]]]; i += ARGS[C]
        rel = cmd.islower(); ox, oy = cur if rel else (0, 0)
        P = lambda j: (a[j] + ox, a[j + 1] + oy)
        if C == 'Z':
            if pts: pts.append(start)
            flush(True); cur, ctrl = start, None; continue
        if C == 'M':
            flush(False); cur = start = P(0); pts = [cur]; cmd = 'l' if rel else 'L'; ctrl = None; continue
        if not pts: pts = [cur]
        if C == 'L': new = [P(0)]
        elif C == 'H': new = [(a[0] + ox, cur[1])]
        elif C == 'V': new = [(cur[0], a[0] + oy)]
        elif C == 'Q': new = bezier([cur, P(0), P(2)])
        elif C == 'T': ref = (2 * cur[0] - ctrl[0], 2 * cur[1] - ctrl[1]) if ctrl else cur; new = bezier([cur, ref, P(0)])
        elif C == 'C': new = bezier([cur, P(0), P(2), P(4)], 14)
        else: new = arc(cur, a[0], a[1], a[2], int(a[3]), int(a[4]), (a[5] + ox, a[6] + oy))
        ctrl = P(0) if C == 'Q' else ref if C == 'T' else None
        pts += new; cur = new[-1]
    flush(False)
    return out


def token(colour, file):
    if colour.lower() not in TOKENS: raise ValueError(f'{file}: unknown colour {colour} (add it to TOKENS)')
    return TOKENS[colour.lower()]


def flat(pts):
    return [v for p in pts for v in (round(p[0], 1), round(p[1], 1))]


def convert(svg, path):
    icon = {'parts': [], 'wash': [], 'ground': [], 'dots': []}
    for el in ET.fromstring(svg):
        tag, a = el.tag.split('}')[-1], el.attrib
        if tag == 'title': continue
        if tag == 'g':
            t = re.match(r'translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+) ([-\d.]+)\)', a.get('transform', ''))
            tx, ty, sx, sy = map(float, t.groups()) if t else (0, 0, 1, 1)
            for ch in el:
                for pts, _ in subpaths(ch.attrib['d']):
                    icon['wash'].append([token(a['fill'], path), float(ch.attrib.get('opacity', 1)), flat([(tx + x * sx, ty + y * sy) for x, y in pts])])
            continue
        fill = a.get('fill', 'none'); fill = None if fill == 'none' else token(fill, path)
        col = token(a['stroke'], path) if a.get('stroke', 'none') != 'none' else None
        w = float(a.get('stroke-width', 0)) if col else 0
        if tag in ('ellipse', 'circle'):
            cx, cy = float(a['cx']), float(a['cy']); rx = float(a.get('rx', a.get('r', 0))); ry = float(a.get('ry', a.get('r', 0)))
            n = max(10, int(rx * 2.4))
            pts = [(cx + rx * math.cos(-1.9 + 2 * math.pi * i / n), cy + ry * math.sin(-1.9 + 2 * math.pi * i / n)) for i in range(n + 1)]
            if fill and fill != 'fog' and rx < 5: icon['dots'].append([fill, round(cx, 1), round(cy, 1), round(rx, 1)])
            else: icon['parts'].append([col, w, 1, fill, flat(pts)])
        elif tag == 'path':
            for pts, closed in subpaths(a['d']):
                if col and w < 1: icon['ground'].append(flat(pts))
                else: icon['parts'].append([col, w, int(closed), fill, flat(pts)])
        else:
            raise ValueError(f'{path}: <{tag}> is not supported')
    return icon


def main():
    bundle = SKILL / 'assets' / 'ink-icons.json'
    items = {i['name']: i for i in json.loads(bundle.read_text(encoding='utf-8'))}
    if len(sys.argv) > 1:
        src = Path(sys.argv[1])
        for m in json.loads((src / 'manifest.json').read_text(encoding='utf-8-sig')):
            items[m['name']] = {'group': m['group'], 'name': m['name'], 'label': m['label'], 'svg': (src / m['file']).read_text(encoding='utf-8-sig')}
    pack = {n: {'g': i['group'], 'fa': i['label'], **convert(i['svg'], n)} for n, i in items.items()}
    if len(sys.argv) > 1:   # written only after every icon has converted
        bundle.write_text('[\n' + ',\n'.join(json.dumps(i, ensure_ascii=False) for i in items.values()) + '\n]\n', encoding='utf-8', newline='\n')
    out = SKILL / 'engine' / 'src' / 'core' / 'pack-data.js'
    body = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in pack.items())
    out.write_text('// GENERATED by scripts/import_icons.py from assets/ink-icons.json: do not edit by hand.\nexport const PACK = {\n' + body + ',\n};\n', encoding='utf-8', newline='\n')
    groups = {}
    for k, v in pack.items(): groups.setdefault(v['g'], []).append(f"`{k}` {v['fa']}")
    doc = SKILL / 'references' / 'pack.md'
    head = doc.read_text(encoding='utf-8').split('<!-- list -->')[0] if doc.exists() else '# Icon pack\n\n'
    doc.write_text(head + '<!-- list -->\n' + ''.join(f"\n## {g} ({len(v)})\n" + ' · '.join(v) + '\n' for g, v in groups.items()), encoding='utf-8', newline='\n')
    print(f'{len(pack)} icons -> {out.relative_to(SKILL)}, {doc.relative_to(SKILL)}')


if __name__ == '__main__':
    main()
