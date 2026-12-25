// people.js - ready-made characters: a starting point for casting. figure(x, y, s, p, { ...cast('researcher'), t })
import { CLOTH } from './cast.js';

export const PEOPLE = [
  ['researcher', { outfit: 'coat', hair: 'bun', hairCol: 1, acc: ['glasses'], item: 'clipboard' }],
  ['chemist', { outfit: 'coat', hair: 'short', item: 'flask', skin: 1 }],
  ['grandpa', { hair: 'short', hairCol: 3, beard: true, acc: ['glasses', 'cane'], cloth: CLOTH.old }],
  ['grandma', { outfit: 'dress', hair: 'bun', hairCol: 3, acc: ['glasses'], cloth: CLOTH.aqua }],
  ['girl', { outfit: 'dress', hair: 'pigtails', acc: ['bow'], cloth: CLOTH.rose, face: 'happy', sc: 0.72 }],
  ['boy', { hair: 'beanie', acc: ['backpack'], cloth: CLOTH.amber, skin: 2, sc: 0.72 }],
  ['office', { outfit: 'suit', hair: 'short', acc: ['tie'], cloth: CLOTH.slate, skin: 3 }],
  ['student', { outfit: 'hoodie', hair: 'ponytail', hairCol: 2, acc: ['backpack'], item: 'book', arms: 'hold', cloth: CLOTH.aqua }],
  ['reader', { hair: 'hijab', arms: 'hold', item: 'book', cloth: CLOTH.mist, skin: 1 }],
  ['elder', { outfit: 'dress', hair: 'kufi', beard: true, hairCol: 3, cloth: CLOTH.paper, skin: 2 }],
  ['traveller', { outfit: 'dress', hair: 'long', acc: ['drape'], cloth: CLOTH.fog, skin: 2 }],
  ['wheelchair', { pose: 'wheel', hair: 'curly', item: 'tablet', cloth: CLOTH.old, face: 'happy' }],
  ['walker', { pose: 'walk', hair: 'afro', acc: ['backpack'], skin: 3, cloth: CLOTH.rose }],
  ['thinker', { arms: 'think', face: 'think', hair: 'curly', hairCol: 2, outfit: 'hoodie' }],
  ['doubter', { arms: 'cross', face: 'calm', hair: 'cap', cloth: CLOTH.brick }],
  ['winner', { arms: 'up', face: 'happy', hair: 'long', hairCol: 1, cloth: CLOTH.amber, focus: true }],
  ['detective', { arms: 'point', hair: 'cap', item: 'magnifier', acc: ['scarf'], cloth: CLOTH.old }],
  ['greeter', { arms: 'wave', face: 'wink', hair: 'curly', cloth: CLOTH.amber, focus: true, skin: 2 }],
  ['sitter', { pose: 'sit', item: 'book', hair: 'bun', cloth: CLOTH.rose, face: 'calm' }],
  ['coder', { pose: 'sit', item: 'laptop', hair: 'afro', skin: 2, outfit: 'hoodie' }],
  ['surprised', { arms: 'shrug', face: 'wow', hair: 'ponytail', cloth: CLOTH.aqua, skin: 1 }],
  ['worried', { face: 'sad', hair: 'short', hairCol: 2, outfit: 'hoodie', cloth: CLOTH.slate }],
  ['reporter', { item: 'mic', hair: 'long', outfit: 'suit', cloth: CLOTH.mist, skin: 3 }],
  ['party', { item: 'balloon', face: 'happy', hair: 'pigtails', hairCol: 2, cloth: CLOTH.mist, sc: 0.72 }],
];
/** options of a ready-made character by name; cast('grandma', { face: 'sad' }) changes something */
export const cast = (name, extra = {}) => { const hit = PEOPLE.find((p) => p[0] === name); if (!hit) console.warn(`CAST: no character called «${name}»`); return { ...(hit ? hit[1] : {}), ...extra }; };
