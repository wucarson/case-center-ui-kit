import type { CSSProperties } from 'react';
import { ODO_DIGITS, odometerParts, odometerShape } from '@wucarson/amoebic-core/odometer';
import { cx, styleOf } from './util';

export interface OdometerProps {
  value: number | string;
  /** 數字轉文字（預設千分位） */
  format?: (v: number) => string;
  className?: string;
  style?: string | CSSProperties;
}

const fmt = (v: number) => v.toLocaleString('en-US');

/** 跳動數字：數字更新時每位數滾到新值（個位先動）；位數結構改變時直接換。規則在 core/odometer.ts。 */
export function Odometer({ value, format = fmt, className, style }: OdometerProps) {
  const text = typeof value === 'number' ? format(value) : value;
  return (
    <span className={cx('odo', className)} style={styleOf(style)}>
      <span className="odo-v sr-t">{text}</span>
      <span key={odometerShape(text)} className="odo-f" aria-hidden="true">
        {odometerParts(text).map((p, i) => (p.digit
          ? <span key={i} className="odo-d" style={{ '--d': p.d, '--i': p.i } as CSSProperties}><span>{ODO_DIGITS.map((k) => <i key={k}>{k}</i>)}</span></span>
          : <span key={i} className="odo-s">{p.ch}</span>))}
      </span>
    </span>
  );
}
