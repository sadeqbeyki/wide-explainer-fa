// Theme tokens of the style «Fog & Amber» (id: toolemi-wide). The engine reads only this file for colours, fonts and backgrounds.
// Rule for every style: dark-world palette (night/navy/fog/mist + ONE accent), a `light` map that turns each dark-world colour into its paper-world twin.
export const THEME = {
  id: 'toolemi-wide', name: 'Fog & Amber', tagline: 'دفترچه‌ی کارآگاه در مه', mark: 'magnifier', captionText: '#F4F1EA',
  T: { night: '#0B1020', navy: '#141A33', slate: '#2A3A4A', mist: '#A9BCC6', fog: '#E8EEF0', amber: '#F2B33D', amberD: '#C1884C', amberDeep: '#B9731B', brick: '#B6402E', paper: '#E9DFC8', ink: '#1A1A1E', cream: '#F1EADB', ok: '#7FB77E', aqua: '#6FD3E0', rose: '#E8806B' },
  TINTS: { teal: '#16444F', plum: '#3A2346', forest: '#243D2C', indigo: '#1E2A5C', rust: '#4A2A20' },
  light: { fog: '#141A33', mist: '#5B6B78', amber: '#B9731B', amberD: '#9A6A2E', aqua: '#1C7C8C', rose: '#C2543B', ok: '#4C8A4B' },
  FONT: { cap: '700 {s}px Shabnam', body: '400 {s}px Shabnam', num: '400 {s}px Lalezar', note: '300 {s}px SGKara', lat: '700 {s}px Vazirmatn' },
  fontsToLoad: ['700 100px Shabnam', '400 100px Shabnam', '400 100px Lalezar', '300 100px SGKara', '700 100px Vazirmatn'],
  bg: { nightTop: '#10172C', deep: '#070A16', deepRGB: '7,10,22', glassRGB: '8,12,26', mistSoftRGB: '150,175,195', lightTop: '#F6F0E2', lightBottom: '#E6DDC9', coverLight: '#E9E1CE', glow: '242,179,61', glowA: [0.18, 0.26] },
  // the cast (cast.js): skin tones, hair colours (dark, brown, ginger, grey) and the default face ('none' = faceless)
  cast: { skin: ["#FFE3CF", "#F4C7A1", "#C98E68", "#8D5A41"], hair: ["#3A2A2E", "#6B4636", "#B5763F", "#D9D6DA"], face: 'smile' },
  sheet: {
    titleShift: 0,
    swatches: [['night', 'شب'], ['navy', 'سرمه‌ای'], ['slate', 'مه تیره'], ['mist', 'مه روشن'], ['fog', 'سفید مه'], ['amber', 'کهربا — تأکید'], ['amberD', 'کهربای کهنه'], ['brick', 'آجری — فقط سرنخ و ردّ'], ['aqua', 'آبی یخی'], ['rose', 'مرجانی'], ['paper', 'کاغذ'], ['cream', 'کرم']],
    specimens: [['cap', 54, 'fog', 'شبنم بولد — کپشن و برچسب‌ها', 850], ['num', 96, 'amber', 'لاله‌زار — عنوان و عددهای بزرگ ۶۰٪', 940], ['note', 40, 'mist', 'اس‌جی کارا لایت — یادداشت و برچسب شکل («شکل ۱ · ...»)', 1020]],
    latin: 'Vazirmatn — Latin names (Bella DePaulo), sources, small UI',
  },
};
