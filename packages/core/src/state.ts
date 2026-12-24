/**
 * 資料狀態：表格與圖表共用的載入中、沒有資料、載入失敗。
 * 還沒有資料：載入中顯示骨架，失敗顯示說明與重試，都沒有就顯示「目前沒有資料」。
 * 已有資料：一律保留。更新中在上緣跑一條細線，更新失敗在下方加一行提示。
 */
import { cx } from './dom';

export interface DataStateInput {
  loading?: boolean;
  /** true 或說明文字 */
  error?: boolean | string;
  /** 沒有資料時的文字；空字串＝不顯示空狀態 */
  emptyText?: string;
  /** 目前沒有任何資料 */
  empty: boolean;
}
/** ready＝照常顯示資料；load＝骨架；empty＝沒有資料；fail＝載入失敗 */
export type DataView = 'ready' | 'load' | 'empty' | 'fail';
export interface DataState {
  view: DataView;
  /** 更新中（保留原資料） */
  busy: boolean;
  /** 更新失敗（保留原資料） */
  note: boolean;
}

export const EMPTY_TEXT = '目前沒有資料';
export const LOADING_LABEL = '載入中';
export const FAIL_HEADING = '載入失敗';
export const RETRY_LABEL = '重試';

export function dataState({ loading, error, emptyText = EMPTY_TEXT, empty }: DataStateInput): DataState {
  if (!empty) return { view: 'ready', busy: !!loading, note: !loading && !!error };
  return { view: loading ? 'load' : error ? 'fail' : emptyText === '' ? 'ready' : 'empty', busy: false, note: false };
}
/** 有系列的圖（折線、堆疊）：沒有類別，或每個系列都沒有數值 */
export const seriesEmpty = (labels: readonly unknown[], series: readonly { values: readonly unknown[] }[]) => !labels.length || series.every((s) => !s.values.length);

/** 哪一種內容：決定骨架形狀與高度 */
export type DataKind = 'table' | 'line' | 'bar' | 'stack' | 'pie';
export type ChartKind = Exclude<DataKind, 'table'>;
export const blankClass = (kind: DataKind) => cx('dst', 'k-' + kind);
export const bonesClass = (kind: ChartKind) => cx('dst-k', 'k-' + kind);
/** 骨架的零件數：i＝刻度線或長條、u＝標籤、b＝面積或圓環 */
export const BONES: Record<ChartKind, { i: number; u: number; b: number }> = {
  line: { i: 5, u: 5, b: 1 }, bar: { i: 6, u: 6, b: 0 }, stack: { i: 6, u: 6, b: 0 }, pie: { i: 0, u: 4, b: 1 },
};
export const boneShim = (kind: ChartKind) => (kind === 'bar' || kind === 'stack' ? 'shim' : undefined);
/** 表格載入中的列數 */
export const LOADING_ROWS = 5;
/** 0 … n-1 */
export const times = (n: number) => Array.from({ length: n }, (_, k) => k);

export interface BlankText { tone: 'info' | 'danger'; heading: string; text: string }
export const blankText = (view: DataView, error?: boolean | string, emptyText = EMPTY_TEXT): BlankText =>
  view === 'fail' ? { tone: 'danger', heading: FAIL_HEADING, text: typeof error === 'string' && error ? error : '請稍後再試' } : { tone: 'info', heading: emptyText, text: '' };
export const noteText = (error?: boolean | string) => (typeof error === 'string' && error ? error : '更新失敗，目前是先前的資料');
