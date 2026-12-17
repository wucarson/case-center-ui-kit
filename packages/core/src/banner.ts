/**
 * 全寬公告條 banner（contracts/banner.json）：頁面頂端一整條；資訊、成功、警告、危險四種語氣（底色＋圖示＋文字，不靠顏色）。
 * 可帶一個操作、可關閉（高度收起，.bnr-w.gone）；危險一律不給關閉（問題解決前要一直看得到）。
 * 警告、危險 role=alert（讀屏立刻念）；資訊、成功 role=status。
 */
import { cx } from './dom';
import type { IconName } from './icons';

export type BannerTone = 'info' | 'success' | 'warn' | 'danger';
const CLS: Record<BannerTone, string> = { info: 'info', success: 'ok', warn: 'warn', danger: 'dng' };
export const BANNER_ICON: Record<BannerTone, IconName> = { info: 'info', success: 'ok', warn: 'warn', danger: 'error' };
export const BANNER_CLOSE_LABEL = '關閉公告';
export const bannerWrapClass = (open = true) => cx('bnr-w', !open && 'gone');
export const bannerClass = (tone: BannerTone = 'info') => cx('bnr', CLS[tone]);
export const bannerRole = (tone: BannerTone = 'info') => (tone === 'warn' || tone === 'danger' ? 'alert' : 'status');
/** 危險類不給關閉 */
export const bannerDismissible = (tone: BannerTone = 'info', dismissible?: boolean) => !!dismissible && tone !== 'danger';
