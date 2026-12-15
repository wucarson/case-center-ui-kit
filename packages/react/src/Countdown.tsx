import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { countdownClass, countdownISO, countdownParts, remainingSeconds, type CountdownVariant } from '@wucarson/amoebic-core/countdown';
import { Odometer } from './Odometer';
import { cx, styleOf } from './util';

export interface CountdownProps {
  /** 目標時間 */
  to?: string | number | Date;
  /** 直接給剩餘秒數（不會自己倒數；展示、測試用） */
  remaining?: number;
  /** 顯示哪些單位：d h m s */
  units?: string;
  variant?: CountdownVariant;
  /** 剩下幾秒內變琥珀色 */
  warnWithin?: number;
  onEnd?: () => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 倒數：每秒更新，數字用跳動數字滾過去。規則在 core/countdown.ts。 */
export function Countdown({ to, remaining, units = 'dhms', variant = 'default', warnWithin, onEnd, className, style }: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());
  const sec = remaining ?? (to != null ? remainingSeconds(to, now) : 0);
  const ended = useRef(false);
  useEffect(() => {
    if (remaining != null || to == null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [remaining, to]);
  useEffect(() => { if (sec <= 0 && !ended.current) { ended.current = true; onEnd?.(); } if (sec > 0) ended.current = false; }, [sec, onEnd]);
  return (
    <time className={cx(countdownClass(variant, warnWithin != null && sec <= warnWithin, sec <= 0), className)} dateTime={countdownISO(sec)} style={styleOf(style)}>
      {countdownParts(sec, units, variant === 'inline').map((p) => <span key={p.key} className="cd-u"><b className="cd-v"><Odometer value={p.value} /></b><small className="cd-l">{p.label}</small></span>)}
    </time>
  );
}
