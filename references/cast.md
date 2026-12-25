# Characters and cute icons
Original canvas drawings, in every style (colours from the style's tokens; skin and hair from `cast` in `theme.js`).
See them: `node scripts/wide.mjs cast <style-id> --out <dir>` (five PNG sheets).

```js
import { figure, crowd, CLOTH } from './core/cast.js';
import { cast } from './core/people.js';
import { icons } from './core/icons2.js';
import { props } from './core/props.js';
import { sticker, twinkle } from './core/cute.js';

figure(500, 800, 1.6, p, { ...cast('researcher'), face: 'happy', t });          // origin = feet, ~260 units tall at s = 1
crowd(960, 800, 1.2, p, t, [{ dx: -200, ...cast('grandma') }, { dx: 0, ...cast('girl') }, { dx: 200, arms: 'wave' }]);
icons.brain(600, 420, 1.3, p, t, { face: 'smile', shine: true });               // origin = centre, ~200 wide
props.tree(1500, 800, 1.2, p, t);                                               // origin = base centre
sticker((x, y, s, q) => ic.bulb(x, y, s, q, 1), 960, 420, 1, p, t, { tone: 'amber', face: 'happy', faceAt: [0, -46, 0.95] });
```

## figure options
| option | values |
|---|---|
| `pose` | stand · sit · walk · wheel |
| `arms` | stand · hips · cross · hold · wave · point · think · up · walk · shrug |
| `face` | smile · happy · wow · sad · think · calm · wink · none (faceless) |
| `outfit` / `cloth` | tee · hoodie · coat · suit · dress / `CLOTH.amber old mist slate fog brick paper aqua rose` |
| `hair` | none · short · bun · long · ponytail · pigtails · curly · afro · cap · beanie · kufi · hijab (`hairCol` 0-3, `hijabCol`, `beard`) |
| `acc` | glasses · backpack · tie · scarf · cane · drape · bow |
| `item` | book · tablet · laptop · clipboard · flask · magnifier · heart · mug · mic · balloon |
| other | `skin` 0-3 · `focus: true` (accent outline: the one in focus) · `look` -1..1 · `flip` · `t` time · `ph` phase · `sc` (child 0.72, crowd only) |

Ready-made people (`cast(name)`): researcher chemist grandpa grandma girl boy office student reader elder traveller wheelchair walker thinker doubter winner detective greeter sitter coder surprised worried reporter party.

## icons and props
`icons.*`: globe brain atom headPuzzle bust plant camera bookStack beaker tubeRack oscilloscope drawCompass prism tuningFork waveform distill setSquare folder protractor armillary calipers ruler dna knight king bishop pyramid. `o.face` works for the ones listed in `FACE_SPOTS`.
`props.*`: tree house car lamp microscope telescope laptop pawn.

## Casting rules
- Cast by meaning, not decoration: a group = `crowd`; a role = one figure with its outfit and item; "one of them" = that one with `focus`.
- The face follows the sentence. On serious subjects (illness, death, violence, abuse) use `calm`, `sad` or `none`, and no `sticker`, `twinkle` or cute icon faces.
- Never draw a real person or a known character this way; a researcher is an imaginary type, their name goes in the source card.
- About 6 elements per shot; feet on one ground line; nothing important below y 850; vary outfit, hair, skin and age across a video.
