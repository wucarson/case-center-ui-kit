/**
 * 描述清單 data-list（contracts/data-list.json）：一件事的「欄位：值」；原生 dl／dt／dd，每組包在 div 裡。
 */
import { cx } from './dom';

export interface DataItem { label: string; value?: string | number | null; /** 單位：12px 灰字，接在值後面 */ unit?: string }
/** ruled＝每列之間細線；cols＝（dli-cols）欄位在上、值在下並自動分欄 */
/** 數值大小：lg＝16px（左右排的摘要）、xl＝20px（多欄堆疊的重點數值）；不給＝和欄位名稱一樣 */
export type DataValueSize = 'lg' | 'xl';
export const dataListClass = (ruled?: boolean, cols?: boolean, size?: DataValueSize) => cx('dli', ruled && 'ruled', cols && 'dli-cols', size && 'dli-' + size);
/** 沒有值：顯示「—」、讀屏念「未填」 */
export const isEmptyValue = (v: unknown) => v == null || v === '' || v === false;
export const DATA_EMPTY = '未填';
