// Theme tokens of the style «Paper & Ink» (id: paper-ink): hand-drawn ink lines on warm paper, one brick-red accent.
// PAPER IS THE DEFAULT WORLD here (ink: true). So the roles are turned around: T.night is the paper, T.fog is the ink line,
// and the engine's second world (shot option light: true) is the rare NIGHT scene, with the colours in `light`.
export const THEME = {
  id: "paper-ink", name: "Paper & Ink", tagline: "کاغذ کرم، خط مرکب و یک لکه‌ی آجری", mark: "bar", captionText: "#1F1C18",
  ink: true,           // no glow, paper texture, watercolour blots instead of halos
  fade: "#F3EEE3",     // films fade from / to paper, not black
  T: {"night": "#F3EEE3", "navy": "#EAE3D4", "slate": "#CFC6B4", "mist": "#6A6358", "fog": "#1F1C18", "amber": "#A83E2B", "amberD": "#8C3423", "amberDeep": "#6C281B", "brick": "#A83E2C", "paper": "#E9E1CF", "ink": "#1F1C19", "cream": "#FBF8F1", "ok": "#4C7352", "aqua": "#587A8C", "rose": "#C0705F", "gold": "#C4922F"},
  TINTS: {"teal": "#DCE5E1", "plum": "#E7DEE3", "forest": "#DFE4D6", "indigo": "#DCDFE9", "rust": "#EEDDCF"},
  light: {"night": "#1D1C22", "fog": "#F1EADB", "mist": "#ABA496", "amber": "#E47F66", "amberD": "#D26C55", "aqua": "#9DBAC9", "rose": "#E5A093", "gold": "#E3BA68", "ok": "#94C29A"},
  FONT: {"cap": "700 {s}px Vazirmatn", "body": "400 {s}px Shabnam", "num": "900 {s}px Vazirmatn", "note": "300 {s}px SGKara", "lat": "700 {s}px Vazirmatn"},
  fontsToLoad: ["700 100px Vazirmatn", "400 100px Shabnam", "900 100px Vazirmatn", "300 100px SGKara"],
  bg: { nightTop: "#F7F3EA", deep: "#E8E1D1", deepRGB: "232,225,209", glassRGB: "251,248,241", mistSoftRGB: "156,140,116", lightTop: "#24232B", lightBottom: "#131218", coverLight: "#1D1C22", glow: "168,62,43", glowA: [0.035, 0.08], grain: "92,72,44", wipe: "#F3EEE3", wipeNight: "#1D1C22" },
  cast: { skin: ["#F6E3D0", "#E7C3A0", "#B9845F", "#7E533C"], hair: ["#24201D", "#4E3B30", "#8E5F3D", "#B9B4AC"], face: 'none' },
  sheet: {
    titleShift: 80,
    worlds: ['۱ · کاغذ — پیش‌فرض، حدود ۹۰٪', '۲ · لکه‌ی آبرنگ (tint) — نشانه‌ی فصل', '۳ · شب (light: true) — فقط گاهی'],
    paletteNote: 'پالت — آجری تنها رنگ تأکید؛ آبی، گلبهی و سبز فقط آبرنگِ کوچک',
    swatches: [["night", "کاغذ"], ["paper", "کاغذ سایه"], ["slate", "خاک"], ["mist", "مرکب رقیق"], ["fog", "مرکب"], ["amber", "آجری — تأکید"], ["amberD", "آجری تیره"], ["aqua", "آبی آبرنگ"], ["rose", "گلبهی"], ["ok", "سبز"], ["navy", "کرم"], ["cream", "سفید کاغذ"]],
    specimens: [["cap", 54, "fog", "وزیرمتن بولد — کپشن و برچسب‌ها", 850], ["num", 96, "amber", "وزیرمتن بلک — عنوان و عدد", 940], ["note", 40, "mist", "اس‌جی کارا لایت — یادداشت حاشیه", 1020]],
    latin: 'Vazirmatn — Latin names, sources, small UI',
  },
};
