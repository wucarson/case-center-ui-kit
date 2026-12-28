import { useRef, type CSSProperties } from 'react';
import {
  STATUS_FILTER_LABEL, STATUS_ORDER, STATUS_WORD, bindStatusGrid, statusCellClass, statusCellText, statusCount, statusDim, statusGridClass, statusMarkClass, statusNameClass, statusSort, statusTip,
  type DeviceStatus, type StatusGridItem, type StatusGridSize,
} from '@wucarson/amoebic-core/statusgrid';
import { useControlled } from './form';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export type { DeviceStatus, StatusGridItem };
export interface StatusGridProps {
  /** 這組設備的名稱（讀屏），例：逆變器狀態 */
  label: string;
  items: StatusGridItem[];
  /** sm：只有符號（100 台以上）；md：名稱；lg：名稱＋數值（20 台以下） */
  size?: StatusGridSize;
  /** 篩選中的狀態；null＝全部 */
  filter?: DeviceStatus | null;
  defaultFilter?: DeviceStatus | null;
  onFilterChange?: (filter: DeviceStatus | null) => void;
  /** 選中的設備 id */
  selected?: string | null;
  /** 點一格 */
  onSelect?: (item: StatusGridItem) => void;
  /** severity：異常排前面；預設照原順序（位置固定） */
  sort?: 'severity';
  /** 上方的狀態數量 */
  showCounts?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 狀態燈格：一格一台設備的目前狀態，點數量可篩選。規則在 core/statusgrid.ts。 */
export function StatusGrid({ label, items, size, filter, defaultFilter, onFilterChange, selected, onSelect, sort, showCounts = true, className, style }: StatusGridProps) {
  const [on, setOn] = useControlled<DeviceStatus | null>(filter, defaultFilter, onFilterChange, null);
  const ul = useRef<HTMLUListElement>(null), tip = useRef<HTMLSpanElement>(null);
  useIsoLayoutEffect(() => bindStatusGrid(ul.current!, tip.current), []);
  return (
    <div className={cx('sgd-w', className)} style={styleOf(style)}>
      {showCounts && (
        <div className="sgd-f" role="group" aria-label={STATUS_FILTER_LABEL}>
          {STATUS_ORDER.map((s) => { const n = statusCount(items, s); return (
            <button key={s} type="button" className="sgd-b" aria-pressed={on === s} disabled={!n && on !== s} onClick={() => setOn(on === s ? null : s)}><i className={statusMarkClass(s)} aria-hidden="true" />{STATUS_WORD[s]}<b>{n}</b></button>
          ); })}
        </div>
      )}
      <ul ref={ul} className={statusGridClass(size)} aria-label={label}>
        {statusSort(items, sort).map((i) => { const dim = statusDim(i, on); return (
          <li key={i.id}><button type="button" className={statusCellClass(i, dim)} data-tip={statusTip(i, size)} aria-pressed={selected === i.id} disabled={dim} onClick={() => onSelect?.(i)}><i className={statusMarkClass(i.status)} aria-hidden="true" /><span className={statusNameClass(size)}>{i.name}</span><span className="sr-t">{statusCellText(i, size)}</span>{size === 'lg' && <span className="sgd-v">{i.value || '—'}</span>}</button></li>
        ); })}
      </ul>
      <span ref={tip} className="tt fix" aria-hidden="true" />
    </div>
  );
}
