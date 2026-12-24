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

/** 區間輸入框：這一點能輸入的範圍（和另一點至少差 gap，對齊 step） */
export function thumbRange(which: 0 | 1, pair: readonly [number, number], o: { min: number; max: number; step: number; gap: number }) {
  const n = which === 0 ? Math.floor((pair[1] - o.gap - o.min) / o.step + 1e-9) : Math.ceil((pair[0] + o.gap - o.min) / o.step - 1e-9);
  const lim = +(o.min + n * o.step).toFixed(10);
  return which === 0 ? { min: o.min, max: Math.max(o.min, lim), step: o.step } : { min: Math.min(o.max, lim), max: o.max, step: o.step };
}
/** 輸入的數字被調整時的說明，例：已調整為 100%（上限）；沒調整回空字串 */
export function rangeNote(raw: number, value: number, o: { min: number; max: number; step: number }, thumb: { min: number; max: number }, format?: (v: number) => string) {
  if (raw === value) return '';
  const why = raw > thumb.max ? (thumb.max === o.max ? '上限' : '不能高於最高值') : raw < thumb.min ? (thumb.min === o.min ? '下限' : '不能低於最低值') : `間隔 ${o.step}`;
  return `已調整為 ${sliderText(value, format)}（${why}）`;
}
