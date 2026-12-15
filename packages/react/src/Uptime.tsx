import { useRef, type CSSProperties } from 'react';
import { cellFromEvent, hideCellTip, markCell, showCellTip } from '@wucarson/amoebic-core/celltip';
import { uptimeClass, uptimeDayClass, uptimeDayText, uptimeLabel, type UptimeDay } from '@wucarson/amoebic-core/uptime';
import { cx, styleOf } from './util';

export type { UptimeDay };
export interface UptimeProps {
  /** 服務名稱 */
  label: string;
  /** 由舊到新，一天一筆 */
  days: UptimeDay[];
  /** 文字摘要（例：可用率 99.92%・目前正常） */
  summary: string;
  /** sm：放在表格列裡（高 16px） */
  size?: 'sm' | 'md';
  /** 顯示頭尾日期（「90 天前」「今天」） */
  showRange?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 運作狀況條：一天一根，滑過顯示那天的狀況。規則在 core/uptime.ts。 */
export function Uptime({ label, days, summary, size, showRange = true, className, style }: UptimeProps) {
  const ol = useRef<HTMLOListElement>(null), tip = useRef<HTMLSpanElement>(null);
  const leave = () => { markCell(ol.current, null); hideCellTip(tip.current); };
  return (
    <div className={cx('upt-w', className)} style={styleOf(style)}>
      <div className="upt-h"><b>{label}</b><span>{summary}</span></div>
      <ol ref={ol} className={uptimeClass(size)} aria-label={uptimeLabel(label, days.length)} onMouseOver={(e) => { const li = cellFromEvent(e.nativeEvent, ol.current); if (li) { markCell(ol.current, li); showCellTip(tip.current, li); } }} onMouseLeave={leave}>
        {days.map((d, i) => <li key={i} className={uptimeDayClass(d)}><span className="sr-t">{uptimeDayText(d)}</span></li>)}
      </ol>
      {showRange && <div className="upt-f" aria-hidden="true"><span>{days.length} 天前</span><span>今天</span></div>}
      <span ref={tip} className="tt fix" aria-hidden="true" />
    </div>
  );
}
