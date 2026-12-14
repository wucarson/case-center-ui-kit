/**
 * 進度條 progress、載入中 spinner（contracts/ 各一份）：class 與 aria 的規則，外殼只負責畫。
 */
import { cx } from './dom';

export type ProgressTone = 'ok' | 'bad';
/** 0～100 */
export const progressPct = (value = 0, max = 100) => Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
const pctText = (p: number) => `${Math.round(p)}%`;

export interface ProgressState {
  value?: number;
  max?: number;
  /** 分段：value＝完成幾段，max 自動等於 steps */
  steps?: number;
  indeterminate?: boolean;
  /** 標籤右邊的文字（預設：百分比；不確定時「處理中」） */
  detail?: string;
  /** 報讀用的完整句（例：3／5 個檔案）；不給時用 detail */
  valueText?: string;
}
export const progressClass = (size?: 'sm' | 'md' | 'lg', tone?: ProgressTone) => cx('prg', size === 'sm' && 'sm', size === 'lg' && 'lg', tone);
export const progressTrackClass = (s: ProgressState) => cx('prg-t', s.indeterminate && 'ind', !!s.steps && 'stp');
export const progressMax = (s: ProgressState) => s.steps || s.max || 100;
export const progressDetail = (s: ProgressState) => s.detail ?? (s.indeterminate ? '處理中' : pctText(progressPct(s.value, progressMax(s))));
/** 條的寬度（--p） */
export const progressWidth = (s: ProgressState) => pctText(progressPct(s.value, progressMax(s)));
/** 分段：每段是否已完成 */
export const progressSteps = (s: ProgressState) => Array.from({ length: s.steps || 0 }, (_, i) => i < (s.value ?? 0));
/** role="progressbar" 的屬性；不確定進度不給 aria-valuenow */
export function progressAria(label: string, s: ProgressState): Record<string, string | number | undefined> {
  return {
    role: 'progressbar',
    'aria-label': label,
    'aria-valuemin': s.indeterminate ? undefined : 0,
    'aria-valuemax': s.indeterminate ? undefined : progressMax(s),
    'aria-valuenow': s.indeterminate ? undefined : s.value ?? 0,
    'aria-valuetext': s.indeterminate ? undefined : s.valueText ?? s.detail,
  };
}

/* 圓環 */
export const ringClass = (size?: 'md' | 'lg', tone?: ProgressTone, indeterminate?: boolean) => cx('prg-r', size === 'lg' && 'lg', tone, indeterminate && 'ind');
export const ringText = (s: ProgressState) => (s.indeterminate ? '' : s.detail ?? pctText(progressPct(s.value, s.max || 100)));
/** 圓環的 --p（0～100 的數字） */
export const ringP = (s: ProgressState) => (s.indeterminate ? undefined : String(Math.round(progressPct(s.value, s.max || 100) * 100) / 100));

/* 載入中 */
export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';
export const SPINNER_LABEL = '載入中';
export const spinnerClass = (size: SpinnerSize = 'md') => cx('spn', size !== 'md' && size);
