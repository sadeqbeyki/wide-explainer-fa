# Icon pack (125 icons, made by the channel owner)
```js
import { icon, ICONS, PACK_GROUPS, labelOf } from './core/pack.js';
icon('owl', 600, 420, 1.2, p, t);                        // origin = centre; box 256 × 256 at s = 1
icon('ballot', 960, 760, 1.5, p, t, { focus: false });  // o: tone, focus, wash: false, ground, dot, col, float
```
The lines draw themselves; works in every style, made for `paper-ink`. See them all: `node scripts/wide.mjs cast paper-ink --out <dir>` (six `pack-*.png`).
- To stand an icon on the scene's ground line at y: put its centre at `y - 80 * s`, with `ground: false`.
- One to three per shot. A small icon (s 0.8) supports; a large one (s 2) is the shot.
## Colour (agreed rule, do not change without the owner)
- One colour per icon. The colours in the SVG files are **not** used.
- A thing with its own colour keeps it in the style's tone: green (leaf, seed, root, ecosystem…), blue (fish, cell, globe, sleep…), ochre (bulb, torch, candle, star, bell, flame), rose (heart, brain, flower, butterfly…). The list is `NATURAL` in `pack.js`.
- Everything else: the accent (brick in `paper-ink`) when it is the subject; `focus: false` = grey when it supports. One brick-red thing per shot.
- `tone:` sets the colour a moment calls for (a dying leaf: `'amber'` or `'mist'`).

**Adding icons:** put the SVGs and a `manifest.json` in any folder *outside the skill*, run `python scripts/import_icons.py <folder>`. They are stored in the single file `assets/ink-icons.json`. Never add one file per icon to the skill: claude.ai accepts at most 200 files.
<!-- list -->

## psychology (20)
`head-mind` ذهن · `therapy-chair` صندلی درمان · `thought-cloud` افکار · `heart-balance` تنظیم هیجان · `memory-tree` حافظه · `rorschach` ادراک · `focus-eye` توجه · `inner-dialogue` گفت‌وگوی درونی · `sleep` خواب · `stress` استرس · `decision` تصمیم · `motivation` انگیزش · `attention-target` تمرکز · `habit-loop` عادت · `mood-faces` خلق · `learning` یادگیری · `empathy` همدلی · `identity` هویت · `resilience` تاب‌آوری · `perception` ادراک بصری

## sociology (20)
`community` جامعه · `network` شبکه اجتماعی · `public-square` فضای عمومی · `conversation` تعامل اجتماعی · `social-ladder` طبقه اجتماعی · `field-notes` پژوهش میدانی · `family` خانواده · `culture-globe` فرهنگ · `crowd` جمعیت · `institution` نهاد اجتماعی · `urban` شهر · `migration` مهاجرت · `dialogue-table` گفت‌وگوی جمعی · `norms` هنجارها · `generation` نسل‌ها · `media` رسانه · `survey` پیمایش · `inequality` نابرابری · `solidarity` همبستگی · `migration-map` جابه‌جایی جمعیت

## philosophy (20)
`owl` خرد · `thinking-bust` اندیشمند · `balance` ترازوی عدالت · `cave` تمثیل غار · `hourglass` زمان · `ship-thought` کشتی تسیوس · `question` پرسش · `book-candle` روشنگری · `socratic-dialogue` گفت‌وگوی سقراطی · `syllogism` قیاس منطقی · `infinity` بی‌نهایت · `mirror` خودشناسی · `labyrinth` هزارتو · `torch` حقیقت · `dualism` دوگانه‌انگاری · `ontology` هستی · `knowledge` شناخت · `ethics` اخلاق · `perspective` چشم‌انداز · `atomism` اتم‌گرایی

## politics (20)
`parliament` مجلس · `ballot` رأی‌گیری · `gavel` قضاوت · `podium` سخنرانی · `diplomacy` دیپلماسی · `constitution` قانون اساسی · `flag` حاکمیت · `policy-compass` جهت‌گیری سیاسی · `election` انتخابات · `megaphone` شعار سیاسی · `court` دادگاه · `coalition` ائتلاف · `bureaucracy` دیوان‌سالاری · `treaty` پیمان · `cabinet` دولت · `protest` اعتراض · `federalism` فدرالیسم · `policy` سیاست‌گذاری · `referendum` همه‌پرسی · `authority` اقتدار

## biology (22)
`cell` سلول · `dna` دی‌ان‌ای · `leaf` برگ · `flower` گل · `mushroom` قارچ · `microscope` میکروسکوپ · `butterfly` پروانه · `fish` ماهی · `bird` پرنده · `skeleton` اسکلت · `heart` قلب · `brain` مغز · `cell-division` تقسیم سلولی · `bacteria` باکتری · `ecosystem` زیست‌بوم · `seed` بذر · `root` ریشه · `helix-leaf` ژنتیک گیاهی · `senses` اندام حسی · `protein` پروتئین · `fossil` سنگواره · `feather` پر

## video (23)
`camera` دوربین · `microphone` میکروفن · `headphones` هدفون · `play` پخش · `pause` توقف موقت · `subscribe` اشتراک · `bell` اعلان · `like` پسندیدن · `comment` نظر · `share` اشتراک‌گذاری · `clock` زمان · `bulb` ایده · `chart` نمودار · `magnifier` جست‌وجو · `film` فیلم · `clapper` کلاکت · `screen` نمایشگر · `link` پیوند · `pin` مکان · `star` ستاره · `calendar` تقویم · `music` موسیقی · `cut` برش
