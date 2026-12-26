#!/usr/bin/env python3
"""Make the zip to upload as a skill in claude.ai: SKILL.md at the top level, no .git or caches, at most 200 files.

    python3 scripts/make_upload.py [out.zip]      (default: next to the skill folder, <name>-upload.zip)
"""
import sys, zipfile
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
SKIP_DIRS = {'.git', '.github', '__pycache__', 'node_modules', '.venv', 'renders', 'cast-preview', 'ink-preview'}
LIMIT = 200


def main():
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else SKILL.parent / f'{SKILL.name}-upload.zip'
    files = sorted(p for p in SKILL.rglob('*') if p.is_file() and p != out and p.suffix != '.zip' and not SKIP_DIRS & set(p.relative_to(SKILL).parts[:-1]))
    if len(files) > LIMIT:
        count = {}
        for p in files:
            top = p.relative_to(SKILL).parts[0]; count[top] = count.get(top, 0) + 1
        sys.exit(f'{len(files)} files, the limit is {LIMIT}: ' + ', '.join(f'{k} {v}' for k, v in sorted(count.items(), key=lambda x: -x[1])[:5]))
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in files:
            z.write(p, p.relative_to(SKILL).as_posix())
    print(f'{out}\n{len(files)} files (limit {LIMIT}), {out.stat().st_size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
