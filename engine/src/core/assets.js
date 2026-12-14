// Image assets (optional). Put licensed photos in assets/photos/ with a manifest.json {"key": "file.jpg"}; shots read them from IMG.photos.
// Without photos the style uses its line-art icons only.
export const IMG = { photos: {} };
export async function loadAssets() {
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image failed: ' + src)); i.src = src; });
  try { const man = await (await fetch('assets/photos/manifest.json', { cache: 'no-store' })).json(); for (const [k, f] of Object.entries(man)) IMG.photos[k] = await load('assets/photos/' + f); } catch { /* no photos: icons are used */ }
}
