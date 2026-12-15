import type { CSSProperties, ReactNode } from 'react';
import { highlightParts, markClass, type MarkTone } from '@wucarson/amoebic-core/mark';
import { cx, styleOf } from './util';

export interface MarkProps { tone?: MarkTone; current?: boolean; children?: ReactNode; className?: string; style?: string | CSSProperties }

/** 標記：原生 mark；current＝多筆中目前這筆（實色）。規則在 core/mark.ts。 */
export function Mark({ tone, current, children, className, style }: MarkProps) {
  return <mark className={cx(markClass(tone), className)} aria-current={current ? 'true' : undefined} style={styleOf(style)}>{children}</mark>;
}

export interface HighlightProps {
  text: string;
  query?: string;
  tone?: MarkTone;
  /** 第幾個符合的是目前這筆（從 0 起） */
  current?: number;
  className?: string;
  style?: string | CSSProperties;
}

/** 把 text 裡符合 query 的字包成 mark（不分大小寫）。 */
export function Highlight({ text, query, tone, current, className, style }: HighlightProps) {
  return (
    <span className={className} style={styleOf(style)}>
      {highlightParts(text, query).map((p, i) => (p.match ? <Mark key={i} tone={tone} current={p.n === current}>{p.text}</Mark> : p.text))}
    </span>
  );
}
