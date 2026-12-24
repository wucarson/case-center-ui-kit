/**
 * 標籤 label（contracts/label.json）：分類、類型、數量的小標籤；預設中性，不帶狀態意義（狀態用 status-badge）。
 * 文字超過寬度以省略號截斷，滑過時用 title 看完整文字。
 */
import { cx } from './dom';

export type LabelTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
const TONE: Record<LabelTone, string> = { neutral: '', brand: 'pri', success: 'ok', warning: 'warn', danger: 'bad' };
export const labelClass = (o: { tone?: LabelTone; variant?: 'soft' | 'outline'; size?: 'md' | 'sm'; pill?: boolean } = {}) =>
  cx('lbl', o.size === 'sm' && 'sm', o.pill && 'pill', o.variant === 'outline' && 'ol', TONE[o.tone ?? 'neutral']);

/** 滑過時：文字被截斷才加 title（沒截斷就拿掉） */
export function truncTitle(root: HTMLElement) {
  const t = root.querySelector<HTMLElement>(':scope > span');
  if (t && t.scrollWidth > t.clientWidth) root.title = t.textContent?.trim() ?? '';
  else root.removeAttribute('title');
}
