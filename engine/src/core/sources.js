// sources.json (optional) → the card text of every source, so a card shows exactly what was verified and what the narrator says.
export const SRC = {};
export async function loadSources() { try { const j = await (await fetch('sources.json', { cache: 'no-store' })).json(); for (const s of j.sources || []) SRC[s.id] = s; } catch { /* no sources.json */ } }
export const source = (id) => { if (!SRC[id]) throw new Error(`unknown source "${id}": add it to sources.json`); return SRC[id]; };
