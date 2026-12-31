import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ALERT_ACK, ALERT_UP, AlertListControl, alertAckLabel, alertClass, alertListClass, alertMark, alertMeta, alertStateText, newAlertsText, sortAlerts, type AlertItem } from '@wucarson/amoebic-core/alertlist';
import { AlertSound } from '@wucarson/amoebic-core/sound';
import { STATUS_WORD, statusMarkClass } from '@wucarson/amoebic-core/statusgrid';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export type { AlertItem };
export interface AlertListProps {
  /** 清單名稱（讀屏），例：即時告警 */
  label: string;
  items: AlertItem[];
  /** sm：單行（大螢幕一次看更多筆） */
  size?: 'sm' | 'md';
  /** 按「確認」：由你更新這一筆的 ackedBy */
  onAcknowledge?: (item: AlertItem) => void;
  /** 有新告警進來（例：播放音效、送通知） */
  onNew?: (items: AlertItem[]) => void;
  /** 新告警響一次（預設關閉）；音量與音色由 SoundToggle 設定 */
  sound?: boolean;
  /** 還有異常沒確認時，每隔幾分鐘再響一次；0＝不重複（預設） */
  soundRepeat?: number;
  className?: string;
  style?: string | CSSProperties;
}

/** 告警清單：未確認在前，確認後變安靜；新告警不打斷正在看的位置。規則在 core/alertlist.ts。 */
export function AlertList({ label, items, size, onAcknowledge, onNew, sound, soundRepeat, className, style }: AlertListProps) {
  const root = useRef<HTMLDivElement>(null), ctl = useRef<AlertListControl | null>(null), fresh = useRef(onNew), bell = useRef<AlertSound | null>(null);
  const [pending, setPending] = useState(0);
  useEffect(() => { fresh.current = onNew; }, [onNew]);
  useIsoLayoutEffect(() => { const c = new AlertListControl(root.current!, { pending: setPending, fresh: (l) => fresh.current?.(l) }); ctl.current = c; return () => { c.destroy(); ctl.current = null; }; }, []);
  useIsoLayoutEffect(() => { ctl.current?.update(items); }, [items]);
  useEffect(() => { const b = new AlertSound(); bell.current = b; return () => b.destroy(); }, []);
  useEffect(() => { bell.current?.update(items, !!sound, soundRepeat); }, [items, sound, soundRepeat]);
  return (
    <div ref={root} className={cx('alm-w', className)} style={styleOf(style)}>
      {pending > 0 && <button type="button" className="alm-new" onClick={() => ctl.current?.toTop()}><svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ALERT_UP }} />{newAlertsText(pending)}</button>}
      <ul className={alertListClass(size)} aria-label={label}>
        {sortAlerts(items).map((a) => (
          <li key={a.id} className={alertClass(a)} data-k={a.id}>
            <span className="alm-m"><i className={statusMarkClass(alertMark(a))} aria-hidden="true" /><span className="sr-t">{STATUS_WORD[a.level]}</span></span>
            <div className="alm-b"><b>{a.title}{(a.count ?? 1) > 1 && <span className="alm-x"><span aria-hidden="true">×{a.count}</span><span className="sr-t">重複 {a.count} 次</span></span>}</b><small>{alertMeta(a).map((x, i) => <span key={i}>{x}</span>)}</small></div>
            <span className="alm-t">{a.time}</span>
            <span className="alm-a">{a.ackedBy ? alertStateText(a) : <button type="button" className="b2" data-ack="" aria-label={alertAckLabel(a)} onClick={() => onAcknowledge?.(a)}>{ALERT_ACK}</button>}</span>
          </li>
        ))}
      </ul>
      <span className="sr-t" role="status" />
    </div>
  );
}
