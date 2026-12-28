/**
 * 文字連結 link（contracts/link.json）：換頁用 a、動作用 button；另開分頁自動加箭頭與讀屏文字。
 */
import { cx } from './dom';

export const linkClass = (o: { quiet?: boolean }) => cx('lnk', o.quiet && 'quiet');
export const LINK_EXTERNAL = '<path d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>';
export const LINK_EXTERNAL_TEXT = '（另開分頁）';
