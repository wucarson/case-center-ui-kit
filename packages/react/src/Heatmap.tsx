import { useRef, type CSSProperties } from 'react';
import { cellFromEvent, hideCellTip, markCell, showCellTip } from '@wucarson/amoebic-core/celltip';
import { HEAT_LEVELS, heatCellClass, heatCellText, heatColLabels, heatMax, heatWrapClass, type HeatCell } from '@wucarson/amoebic-core/heatmap';
import { cx, styleOf } from './util';

export type { HeatCell };
export interface HeatmapProps {
  /** 量什麼、哪段期間（例：近 20 週每日工單量） */
  label: string;
  /** 一欄一欄由上往下排；日曆可用 calendarCells() 產生 */
  cells: HeatCell[];
  /** 每欄幾格（日曆 7） */
  rows?: number;
  rowLabels?: string[];
  /** 每欄的標籤（空字串＝不標） */
  colLabels?: string[];
  /** 最深那級的值（預設＝最大值） */
  max?: number;
  unit?: string;
  size?: 'md' | 'lg';
  /** 撐滿寬度（時段格） */
  fill?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 熱度格：越深越多，滑過顯示數量。規則在 core/heatmap.ts。 */
export function Heatmap({ label, cells, rows = 7, rowLabels = [], colLabels, max, unit, size, fill, className, style }: HeatmapProps) {
  const ol = useRef<HTMLOListElement>(null), tip = useRef<HTMLSpanElement>(null);
  const top = max ?? heatMax(cells);
  const css = { ...styleOf(style), ...(rows !== 7 ? { '--hm-rows': rows } : {}) } as CSSProperties;
  return (
    <div className={cx(heatWrapClass(size, fill), className)} style={Object.keys(css).length ? css : undefined}>
      <div className="hm-g">
        <div className="hm-y" aria-hidden="true">{Array.from({ length: rows }, (_, i) => <span key={i}>{rowLabels[i] ?? ''}</span>)}</div>
        <div className="hm-s">
          <div className="hm-x" aria-hidden="true">{heatColLabels(colLabels).map((x) => <span key={x.col} style={{ gridColumn: x.col }}>{x.label}</span>)}</div>
          <ol ref={ol} className="hm" aria-label={label} onMouseOver={(e) => { const li = cellFromEvent(e.nativeEvent, ol.current); if (li) { markCell(ol.current, li); showCellTip(tip.current, li); } }} onMouseLeave={() => { markCell(ol.current, null); hideCellTip(tip.current); }}>
            {cells.map((c, i) => <li key={i} className={heatCellClass(c.value, top)}><span className="sr-t">{heatCellText(c, unit)}</span></li>)}
          </ol>
        </div>
      </div>
      <div className="hm-lg" aria-hidden="true"><span>少</span>{HEAT_LEVELS.map((l) => <i key={l} className={l ? `l${l}` : undefined} />)}<span>多</span></div>
      <span ref={tip} className="tt fix" aria-hidden="true" />
    </div>
  );
}
