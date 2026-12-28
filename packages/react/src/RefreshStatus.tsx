import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { REFRESH_ACTION, REFRESH_PAUSE, ageSeconds, refreshAnnounce, refreshClass, refreshMark, refreshSettled, refreshState, refreshText, untilSeconds, type Moment } from '@wucarson/amoebic-core/refreshstatus';
import { statusMarkClass } from '@wucarson/amoebic-core/statusgrid';
import { cx, styleOf } from './util';

export interface RefreshStatusProps {
  /** 最後更新的時間 */
  updatedAt?: Moment | null;
  /** 超過幾秒算太久沒更新 */
  staleAfter?: number;
  /** 正在更新 */
  loading?: boolean;
  /** 是否連著 */
  online?: boolean;
  /** 下次自動重試的時間（斷線時顯示倒數） */
  retryAt?: Moment | null;
  paused?: boolean;
  /** 直接給幾秒前（不會自己計時；展示、測試用） */
  age?: number;
  /** 直接給幾秒後重試（不會自己倒數；展示、測試用） */
  retryIn?: number;
  /** 按「立即更新」「立即重試」 */
  onRetry?: () => void;
  /** 按「繼續」 */
  onResume?: () => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 自動更新指示：資料多久前更新、是否還連著。規則在 core/refreshstatus.ts。 */
export function RefreshStatus({ updatedAt, staleAfter = 120, loading, online = true, retryAt, paused, age, retryIn, onRetry, onResume, className, style }: RefreshStatusProps) {
  const [now, setNow] = useState(() => Date.now()), live = age == null;
  const root = useRef<HTMLDivElement>(null), said = useRef<HTMLSpanElement>(null), prev = useRef<ReturnType<typeof refreshState> | null>(null);
  useEffect(() => { if (!live) return; setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [live, updatedAt, retryAt]);
  const o = { age: age ?? ageSeconds(updatedAt, now), staleAfter, loading, online, paused, retryIn: retryIn ?? untilSeconds(retryAt, now) };
  const st = refreshState(o), text = refreshText(o), act = REFRESH_ACTION[st];
  useEffect(() => { const p = prev.current ?? st, t = refreshAnnounce(p, st, text); prev.current = refreshSettled(p, st); if (t && said.current) said.current.textContent = t; }, [st]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 按了之後按鈕會消失：焦點先移到整個元件，不會掉回頁首
  const press = () => { root.current?.focus({ preventScroll: true }); (st === 'paused' ? onResume : onRetry)?.(); };
  return (
    <div ref={root} className={cx(refreshClass(st), className)} tabIndex={-1} style={styleOf(style)}>
      <span className="frs-i">{st === 'busy' ? <i className="spn sm" aria-hidden="true" /> : st === 'paused' ? <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: REFRESH_PAUSE }} /> : <i className={statusMarkClass(refreshMark(st))} aria-hidden="true" />}</span>
      <span className="frs-c"><span className="frs-t">{text}</span>{act && <button type="button" className="frs-b" onClick={press}>{act}</button>}</span>
      <span ref={said} className="sr-t" role="status" />
    </div>
  );
}
