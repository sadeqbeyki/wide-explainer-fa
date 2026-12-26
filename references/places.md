# Places: settings drawn by the magic quill
```js
import { place } from './core/places.js';
place('forest', clamp((lt - 0.1) / Math.min(3.4, d * 0.7)), t);   // p 0..1 = the drawing, about 3 s; keep a second to look at it
```
| name | when the narration speaks of |
|---|---|
| `home` | house, family, childhood, safety |
| `city` | city, modern life, society, work |
| `sea` | sea, journey, the unconscious, distance |
| `forest` | forest, nature, being lost, the unknown |
| `mountain` | goal, struggle, summit, history |
| `room` | indoors, therapy, loneliness at home, reading |

The quill draws stroke after stroke, stardust follows it, then watercolour blooms. Options: `{ quill: false, magic: false, x, y, s }` (serious subjects: `magic: false`). A place is a whole shot: add at most one person or icon, and a small title.
Not drawn yet: desert, school interior, street close-up, prison, night sky. Ask the owner before the video needs one.
