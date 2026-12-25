// Theme tokens of the style «Midnight Mint» (id: midnight-mint). The engine reads only this file for colours, fonts and backgrounds.
// Token names are ROLES, not colour names: `amber*` = the ONE accent, `brick` = clue / thread / rejection, `aqua`/`rose` = small secondary washes.
// Contrast was checked numerically (WCAG): see style.json → contrast. Edit a colour, then run `node scripts/wide.mjs styles --check`.
export const THEME = {
  id: "midnight-mint", name: "Midnight Mint", tagline: "شبِ آبی‌سبز و یک تأکید نعنایی", mark: "dot", captionText: "#F1F7F5",
  T: {"night": "#06141A", "navy": "#0C222B", "slate": "#1F3A44", "mist": "#9DBDB7", "fog": "#E7F4F1", "amber": "#3FE0B0", "amberD": "#2BA583", "amberDeep": "#0B7A5C", "brick": "#D2503F", "paper": "#E3EBE6", "ink": "#0F1E1B", "cream": "#EEF4F0", "ok": "#8FD08A", "aqua": "#6CB8F0", "rose": "#F08A74"},
  TINTS: {"teal": "#0F4552", "plum": "#2E2A5A", "forest": "#1B4034", "indigo": "#1C2F63", "rust": "#4A2C22"},
  light: {"fog": "#0C222B", "mist": "#4D6B66", "amber": "#0A7154", "amberD": "#157A5C", "aqua": "#1B6597", "rose": "#AD3F29", "ok": "#3F7F3C"},
  FONT: {"cap": "700 {s}px Shabnam", "body": "400 {s}px Shabnam", "num": "900 {s}px Vazirmatn", "note": "300 {s}px SGKara", "lat": "700 {s}px Vazirmatn"},
  fontsToLoad: ["700 100px Shabnam", "400 100px Shabnam", "900 100px Vazirmatn", "300 100px SGKara", "700 100px Vazirmatn"],
  bg: { nightTop: "#0B2029", deep: "#030C10", deepRGB: "3,12,16", glassRGB: "4,14,19", mistSoftRGB: "130,170,165", lightTop: "#F1F6F3", lightBottom: "#DCE7E1", coverLight: "#E6EEE9", glow: "63,224,176", glowA: [0.16, 0.22] },
  // the cast (cast.js): skin tones, hair colours (dark, brown, ginger, grey) and the default face ('none' = faceless)
  cast: { skin: ["#FFE3CF", "#F4C7A1", "#C98E68", "#8D5A41"], hair: ["#3A2A2E", "#6B4636", "#B5763F", "#D9D6DA"], face: 'smile' },
  sheet: {
    titleShift: 80,
    swatches: [["night", "شب"], ["navy", "سرمه‌ای-سبز"], ["slate", "مه تیره"], ["mist", "مه روشن"], ["fog", "سفید مه"], ["amber", "نعنایی — تأکید"], ["amberD", "نعنای تیره"], ["brick", "آجری — فقط سرنخ و ردّ"], ["aqua", "آبی آسمانی"], ["rose", "مرجانی"], ["paper", "کاغذ"], ["cream", "کرم"]],
    specimens: [["cap", 54, "fog", "شبنم بولد — کپشن و برچسب‌ها", 850], ["num", 96, "amber", "وزیرمتن بلک — عنوان و عددهای بزرگ ۶۰٪", 940], ["note", 40, "mist", "اس‌جی کارا لایت — یادداشت و برچسب شکل («شکل ۱ · ...»)", 1020]],
    latin: 'Vazirmatn — Latin names, sources, small UI',
  },
};
