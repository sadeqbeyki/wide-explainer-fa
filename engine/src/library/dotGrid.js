// Grid positions for n dots in a w x h box centred at (cx, cy), `cols` columns. RTL: the first dot is top right. Returns [[x, y], ...]; draw the dots yourself.
// Pure function. Written in lie-1 for 58 and 120 dots, where the example 'row' and 'grid' layouts did not fit.
export function dotGrid(n, cx, cy, w, h, cols) {
  const rows = Math.ceil(n / cols), gx = w / cols, gy = h / rows, out = [];
  for (let i = 0; i < n; i++) out.push([cx + w / 2 - ((i % cols) + 0.5) * gx, cy - h / 2 + (Math.floor(i / cols) + 0.5) * gy]);
  return out;
}
export const meta = { name: 'dotGrid', purpose: 'positions for n dots in a grid, first dot top right (RTL), for counting 58 or 120 items', args: 'n, cx, cy, w, h, cols' };