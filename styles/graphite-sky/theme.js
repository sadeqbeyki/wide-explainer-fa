// Theme tokens of the style «Graphite & Sky» (id: graphite-sky). The engine reads only this file for colours, fonts and backgrounds.
// Token names are ROLES, not colour names: `amber*` = the ONE accent, `brick` = clue / thread / rejection, `aqua`/`rose` = small secondary washes.
// Contrast was checked numerically (WCAG): see style.json → contrast. Edit a colour, then run `node scripts/wide.mjs styles --check`.
export const THEME = {
  id: "graphite-sky", name: "Graphite & Sky", tagline: "گرافیت خنثی و یک تأکید آبی روشن", mark: "bar", captionText: "#F5F6F8",
  T: {"night": "#111317", "navy": "#1A1D23", "slate": "#30343D", "mist": "#AEB4BF", "fog": "#F2F4F7", "amber": "#46BDFF", "amberD": "#2E8FCC", "amberDeep": "#0F6CA8", "brick": "#D2503F", "paper": "#E8E9EB", "ink": "#14161A", "cream": "#F3F4F6", "ok": "#6FCF97", "aqua": "#5EE0B8", "rose": "#FF8A70"},
  TINTS: {"teal": "#12404A", "plum": "#3A2A4A", "forest": "#1F3B2B", "indigo": "#1B2A5E", "rust": "#4A2B22"},
  light: {"fog": "#1A1D23", "mist": "#59616E", "amber": "#0D63A0", "amberD": "#1F6FA8", "aqua": "#157055", "rose": "#AE4128", "ok": "#2F7E4F"},
  FONT: {"cap": "700 {s}px Vazirmatn", "body": "400 {s}px Shabnam", "num": "900 {s}px Vazirmatn", "note": "300 {s}px SGKara", "lat": "700 {s}px Vazirmatn"},
  fontsToLoad: ["700 100px Vazirmatn", "400 100px Shabnam", "900 100px Vazirmatn", "300 100px SGKara"],
  bg: { nightTop: "#181B21", deep: "#0A0B0E", deepRGB: "10,11,14", glassRGB: "12,13,16", mistSoftRGB: "160,168,180", lightTop: "#F6F7F9", lightBottom: "#E3E6EA", coverLight: "#E8EAED", glow: "70,189,255", glowA: [0.14, 0.22] },
  // the cast (cast.js): skin tones, hair colours (dark, brown, ginger, grey) and the default face ('none' = faceless)
  cast: { skin: ["#FFE3CF", "#F4C7A1", "#C98E68", "#8D5A41"], hair: ["#3A2A2E", "#6B4636", "#B5763F", "#D9D6DA"], face: 'smile' },
  sheet: {
    titleShift: 80,
    swatches: [["night", "گرافیت"], ["navy", "گرافیت روشن"], ["slate", "خاکستری"], ["mist", "مه روشن"], ["fog", "سفید"], ["amber", "آبی آسمانی — تأکید"], ["amberD", "آبی میانه"], ["brick", "آجری — فقط سرنخ و ردّ"], ["aqua", "نعنایی"], ["rose", "مرجانی"], ["paper", "کاغذ"], ["cream", "کرم"]],
    specimens: [["cap", 54, "fog", "وزیرمتن بولد — کپشن و برچسب‌ها", 850], ["num", 96, "amber", "وزیرمتن بلک — عنوان و عددهای بزرگ ۶۰٪", 940], ["note", 40, "mist", "اس‌جی کارا لایت — یادداشت و برچسب شکل («شکل ۱ · ...»)", 1020]],
    latin: 'Vazirmatn — Latin names, sources, small UI',
  },
};
