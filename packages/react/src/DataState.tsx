import { BONES, LOADING_LABEL, RETRY_LABEL, blankClass, blankText, boneShim, bonesClass, noteText, times, type ChartKind, type DataKind, type DataState } from '@wucarson/amoebic-core/state';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

/** 載入中、沒有資料、載入失敗（表格與圖表共用） */
export interface DataStateProps {
  /** 載入中：還沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 */
  loading?: boolean;
  /** 載入失敗：true 或說明文字。已有資料時保留資料，下方加一行提示 */
  error?: boolean | string;
  /** 沒有資料時的文字，預設「目前沒有資料」；空字串＝不顯示空狀態 */
  emptyText?: string;
  /** 按「重試」；沒給就不顯示按鈕 */
  onRetry?: () => void;
}
interface Inner extends DataStateProps { state: DataState }

/** 更新中：上緣一條細線 */
export const DataLine = ({ state }: { state: DataState }) => (state.busy ? <i className="dst-l" aria-hidden="true" /> : null);

/** 更新失敗：下方一行提示 */
export function DataNote({ state, error, onRetry, inTable }: Inner & { inTable?: boolean }) {
  if (!state.note) return null;
  return (
    <div className="dst-n" role={inTable ? 'row' : undefined}>
      <div role={inTable ? 'cell' : undefined}><span role="alert">{noteText(error)}</span>{onRetry && <Button variant="outline" onClick={onRetry}>{RETRY_LABEL}</Button>}</div>
    </div>
  );
}

/** 沒有資料、載入失敗 */
export function DataBlank({ state, kind, error, emptyText, onRetry }: Inner & { kind: DataKind }) {
  const inTable = kind === 'table';
  return (
    <div className={blankClass(kind)} role={inTable ? 'row' : undefined}>
      <div role={inTable ? 'cell' : undefined}><EmptyState {...blankText(state.view, error, emptyText)} action={state.view === 'fail' && onRetry ? RETRY_LABEL : undefined} onAction={onRetry} /></div>
    </div>
  );
}

/** 圖表：骨架、沒有資料、載入失敗 */
export function ChartBlank(p: Inner & { kind: ChartKind }) {
  if (p.state.view !== 'load') return <DataBlank {...p} />;
  const n = BONES[p.kind];
  return (
    <div className={bonesClass(p.kind)} role="status" aria-label={LOADING_LABEL}>
      {times(n.i).map((k) => <i key={k} className={boneShim(p.kind)} />)}{times(n.u).map((k) => <u key={k} />)}{n.b > 0 && <b className="shim" />}
    </div>
  );
}
