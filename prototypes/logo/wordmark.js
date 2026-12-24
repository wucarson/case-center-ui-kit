// 「Amoebic UI」字標：自己畫的圓角單線字，筆畫兩端是圓的，弧線與標誌的碗同一種圓；不依賴任何字型。
// 座標：基線 y=0，大寫高 54，小寫高 38。每個字：[路徑, 左外緣, 右外緣]（以筆畫中心計）
export const STROKE = 10;
const G = {
  A: ['M0 -5L16.2 -44.6Q19.5 -52.6 22.8 -44.6L39 -5M7.6 -17.5H31.4', 0, 39],
  m: ['M0 -5V-21A12 12 0 0 1 24 -21V-5M24 -21A12 12 0 0 1 48 -21V-5', 0, 48],
  o: ['M0 -19A15 14 0 1 0 30 -19A15 14 0 1 0 0 -19Z', 0, 30],
  e: ['M1 -19H30A15 14 0 1 0 24.6 -8.3', 0, 30],
  b: ['M0 -49V-19A15 14 0 1 0 30 -19A15 14 0 1 0 0 -19', 0, 30],
  i: ['M0 -33V-5', 0, 0],
  c: ['M25.6 -28.9A15 14 0 1 0 25.6 -9.1', 0, 26],
  U: ['M0 -49V-21A16 16 0 0 0 32 -21V-49', 0, 32],
  I: ['M0 -49V-5', 0, 0],
};
// [字, 與前一字的外緣間距]
const SET = [['A', 0], ['m', 6.5], ['o', 6], ['e', 4.5], ['b', 6.5], ['i', 6.5], ['c', 6], ['U', 21], ['I', 9]];
let x = STROKE / 2;
export const LETTERS = SET.map(([k, gap], i) => { const [d, l, r] = G[k]; if (i) x += gap + STROKE; const at = x - l; x = at + r; return { k, d, x: at }; });
export const WIDTH = x + STROKE / 2;
// i 的點是一顆主色水滴
export const letterSVG = ({ k, d }) => `<path class="lg-st" d="${d}"/>` + (k === 'i' ? '<ellipse class="lg-dot" cx="0" cy="-47.5" rx="6.6" ry="6.6"/>' : '');
export const wordSVG = () => LETTERS.map((l) => `<g transform="translate(${l.x} 0)">${letterSVG(l)}</g>`).join('');
