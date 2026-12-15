/**
 * 摺疊面板 accordion（contracts/accordion.json）：原生 details／summary，同一組 name 相同＝一次只開一列。
 */
import { cx } from './dom';

export interface AccordionItem { title: string; content?: string; disabled?: boolean; open?: boolean }
let seq = 0;
/** 一次只開一列時，同組 details 共用的 name */
export const accordionName = () => `cc-acc-${++seq}`;
export const accordionItemClass = (disabled?: boolean) => cx('acc-i', disabled && 'dis');
/** 停用列的 summary：點擊、Enter／Space 都不展開 */
export const accordionBlock = (e: { preventDefault(): void }, disabled?: boolean) => { if (disabled) e.preventDefault(); };
