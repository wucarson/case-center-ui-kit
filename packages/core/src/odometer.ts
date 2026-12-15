/**
 * 跳動數字 odometer（contracts/odometer.json）：每位數一欄 0–9，--d 是目前的數字，--i 是從個位數往左數第幾位（個位先動，每位晚 24ms）。
 * 讀屏只念 .odo-v 的完整數字；畫出來的位數 aria-hidden。逗號、小數點、單位不滾。
 */
export type OdoPart = { digit: true; d: number; i: number } | { digit: false; ch: string };
export const ODO_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function odometerParts(text: string): OdoPart[] {
  const s = [...text];
  let n = s.filter((c) => /\d/.test(c)).length;
  return s.map((c) => (/\d/.test(c) ? { digit: true as const, d: +c, i: --n } : { digit: false as const, ch: c }));
}
/** 位數結構（數字都當 0）：結構改變時重畫、不滾 */
export const odometerShape = (text: string) => text.replace(/\d/g, '0');
export const odometerDigitStyle = (p: { d: number; i: number }) => `--d:${p.d};--i:${p.i}`;
