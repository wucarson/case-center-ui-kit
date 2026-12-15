/**
 * 描述清單 data-list（contracts/data-list.json）：一件事的「欄位：值」；原生 dl／dt／dd，每組包在 div 裡。
 */
import { cx } from './dom';

export interface DataItem { label: string; value?: string | number | null }
/** ruled＝每列之間細線；cols＝（dli-cols）欄位在上、值在下並自動分欄 */
export const dataListClass = (ruled?: boolean, cols?: boolean) => cx('dli', ruled && 'ruled', cols && 'dli-cols');
/** 沒有值：顯示「—」、讀屏念「未填」 */
export const isEmptyValue = (v: unknown) => v == null || v === '' || v === false;
export const DATA_EMPTY = '未填';
