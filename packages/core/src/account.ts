/**
 * 帳號選單 account-menu（contracts/account-menu.json）：電腦是頭像下方的選單；手機從底部滑出，
 * 並收進頂部列放不下的音效、深色模式、語言。每一列只做一件事：有開關的點了就切換，有箭頭的進下一頁。
 */
import { cx } from './dom';
import type { IconName } from './icons';

export interface AccountItem { label: string; icon?: IconName; /** 登出這類：紅字 */ danger?: boolean; onSelect?: () => void }
export interface AccountLanguage { value: string; label: string }
export type AccountView = 'main' | 'sound' | 'lang';
/** 沒給頭像文字時用姓名第一個字 */
export const accountInitial = (name: string, initial?: string) => initial || Array.from(name.trim())[0] || '';
export const accountLabel = (name: string, muted: boolean) => `帳號：${name}${muted ? '（音效已關閉）' : ''}`;
export const accountButtonClass = (muted: boolean) => cx('acm-b', muted && 'is-muted');
export const accountPanelClass = (inline?: boolean) => cx('acm-p', inline && 'pin');
export const accountItemClass = (danger?: boolean) => cx('acm-i', danger && 'dng');
/** 手機選單收了哪些：頂部列照這個隱藏對應的按鈕 */
export const accountHas = (sound?: boolean, dark?: boolean, languages?: readonly unknown[]) => [sound && 'sound', dark !== undefined && 'dark', languages && 'lang'].filter(Boolean).join(' ') || undefined;
