import type { CSSProperties } from 'react';
import { dividerClass } from '@wucarson/amoebic-core/divider';
import { cx, styleOf } from './util';

export interface DividerProps {
  /** 直向：放在一排項目之間（純裝飾，讀屏略過） */
  vertical?: boolean;
  /** 線中間的文字，例：或 */
  label?: string;
  className?: string;
  style?: string | CSSProperties;
}

/** 分隔線：先用間距分組，不夠才用線。 */
export function Divider({ vertical, label, className, style }: DividerProps) {
  const p = { className: cx(dividerClass({ vertical, label }), className), style: styleOf(style) };
  if (label) return <p role="separator" {...p}>{label}</p>;
  return vertical ? <i aria-hidden="true" {...p} /> : <hr {...p} />;
}
