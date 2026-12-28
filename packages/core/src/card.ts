/**
 * 卡片 card（contracts/card.json）：包住一組相關內容；整張可點（主連結放在標題）或可選取（原生核取方塊）。
 */
import { cx } from './dom';

export type CardLayout = 'stack' | 'split';
export type CardLevel = 2 | 3 | 4;
export interface CardLook { href?: string; selectable?: boolean; layout?: CardLayout; disabled?: boolean }

export const cardClass = (o: CardLook) => cx('crd', !!o.href && !o.selectable && 'go', o.selectable && 'sel', o.layout === 'split' && 'split', o.disabled && 'dis');
/** 標題要不要做成連結：可選取、停用時不是連結 */
export const cardLink = (o: CardLook) => (o.href && !o.selectable && !o.disabled ? o.href : undefined);
export const CARD_CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
