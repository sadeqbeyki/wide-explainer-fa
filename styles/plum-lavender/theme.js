// Theme tokens of the style «Plum & Lavender» (id: plum-lavender). The engine reads only this file for colours, fonts and backgrounds.
// Token names are ROLES, not colour names: `amber*` = the ONE accent, `brick` = clue / thread / rejection, `aqua`/`rose` = small secondary washes.
// Contrast was checked numerically (WCAG): see style.json → contrast. Edit a colour, then run `node scripts/wide.mjs styles --check`.
export const THEME = {
  id: "plum-lavender", name: "Plum & Lavender", tagline: "شبِ آلویی و یک تأکید اسطوخودوسی", mark: "dot", captionText: "#F6F3FB",
  T: {"night": "#120C1E", "navy": "#1C1430", "slate": "#37294F", "mist": "#BDB1D6", "fog": "#F2EEF9", "amber": "#B79CFF", "amberD": "#8F73E0", "amberDeep": "#5E3FB8", "brick": "#D2503F", "paper": "#EBE5F2", "ink": "#1B1226", "cream": "#F5F1FA", "ok": "#8FD08A", "aqua": "#6FD3E0", "rose": "#F29AB8"},
  TINTS: {"teal": "#173F4A", "plum": "#3D2150", "forest": "#243D2C", "indigo": "#25286A", "rust": "#4A2A32"},
  light: {"fog": "#1C1430", "mist": "#5E5370", "amber": "#5E3FB8", "amberD": "#7358C4", "aqua": "#176E7D", "rose": "#A83F66", "ok": "#3F7F3C"},
  FONT: {"cap": "700 {s}px Shabnam", "body": "400 {s}px Shabnam", "num": "400 {s}px Lalezar", "note": "300 {s}px SGKara", "lat": "700 {s}px Vazirmatn"},
  fontsToLoad: ["700 100px Shabnam", "400 100px Shabnam", "400 100px Lalezar", "300 100px SGKara", "700 100px Vazirmatn"],
  bg: { nightTop: "#1A1230", deep: "#08050F", deepRGB: "8,5,15", glassRGB: "10,6,18", mistSoftRGB: "170,150,200", lightTop: "#F7F3FB", lightBottom: "#E6DFF0", coverLight: "#EAE4F2", glow: "183,156,255", glowA: [0.16, 0.24] },
  // the cast (cast.js): skin tones, hair colours (dark, brown, ginger, grey) and the default face ('none' = faceless)
  cast: { skin: ["#FFE3CF", "#F4C7A1", "#C98E68", "#8D5A41"], hair: ["#3A2A2E", "#6B4636", "#B5763F", "#D9D6DA"], face: 'smile' },
  sheet: {
    titleShift: 80,
    swatches: [["night", "آلویی شب"], ["navy", "آلویی تیره"], ["slate", "بنفش خاکستری"], ["mist", "مه بنفش"], ["fog", "سفید مه"], ["amber", "اسطوخودوسی — تأکید"], ["amberD", "بنفش میانه"], ["brick", "آجری — فقط سرنخ و ردّ"], ["aqua", "آبی یخی"], ["rose", "صورتی"], ["paper", "کاغذ"], ["cream", "کرم"]],
    specimens: [["cap", 54, "fog", "شبنم بولد — کپشن و برچسب‌ها", 850], ["num", 96, "amber", "لاله‌زار — عنوان و عددهای بزرگ ۶۰٪", 940], ["note", 40, "mist", "اس‌جی کارا لایت — یادداشت و برچسب شکل («شکل ۱ · ...»)", 1020]],
    latin: 'Vazirmatn — Latin names, sources, small UI',
  },
};
