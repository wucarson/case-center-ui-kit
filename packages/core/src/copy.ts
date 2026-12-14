/**
 * 複製 copy（contracts/copy.json）：值旁的小圖示鈕；複製後圖示變勾、提示「已複製」2 秒，讀屏也念「已複製」；焦點留在按鈕上。
 * 不支援剪貼簿（非 HTTPS）時改成選取文字，讓使用者自己按複製。
 */
export const COPY_DONE_MS = 2000;
export const COPY_DONE_TEXT = '已複製';
export const copyLabel = (label: string) => `複製${label}`;

/** 複製成功回傳 true；失敗時選取 fallback 元素的文字 */
export async function copyText(text: string, fallback?: Element | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (fallback) { const r = document.createRange(); r.selectNodeContents(fallback); const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(r); }
    return false;
  }
}
