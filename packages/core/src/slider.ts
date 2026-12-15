/**
 * 滑桿 slider（contracts/slider.json）：原生 range；填色用 --v（0～1）；區間兩點至少差 gap（預設一個 step）。
 */
export const sliderFrac = (v: number, min = 0, max = 100) => (max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0);
/** CSS 變數的值（四捨五入到 4 位，和展示牆一樣） */
export const fracVar = (f: number) => String(Math.round(f * 10000) / 10000);
/** 區間：拖動其中一點時夾住，不超過另一點 − gap */
export function rangeClamp(next: number, which: 0 | 1, pair: readonly [number, number], gap: number): [number, number] {
  return which === 0 ? [Math.min(next, pair[1] - gap), pair[1]] : [pair[0], Math.max(next, pair[0] + gap)];
}
export const sliderText = (v: number, format?: (v: number) => string) => (format ? format(v) : String(v));
