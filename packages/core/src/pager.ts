/**
 * 上一頁／下一頁 pager（contracts/pager.json）：有順序的頁面往前或往後一頁。
 * 畫面只寫頁名，方向由箭頭與左右位置表示；讀屏名稱包含方向。沒有頁名時直接顯示「上一頁」「下一頁」。
 */
export type PagerDirection = 'prev' | 'next';
export interface PagerLink { href: string; title?: string }
export const PAGER_LABEL = '上一頁與下一頁';
const TEXT: Record<PagerDirection, string> = { prev: '上一頁', next: '下一頁' };
export const pagerText = (d: PagerDirection, l: PagerLink) => l.title || TEXT[d];
export const pagerName = (d: PagerDirection, l: PagerLink) => (l.title ? `${TEXT[d]}：${l.title}` : TEXT[d]);
export const PAGER_ICON: Record<PagerDirection, string> = { prev: '<path d="M15 6l-6 6 6 6"/>', next: '<path d="M9 6l6 6-6 6"/>' };
