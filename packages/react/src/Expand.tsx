import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { collapsedHeight, EXPAND_LESS, EXPAND_MORE, expandClass, expandStyle, slideHeight, watchOver } from '@wucarson/amoebic-core/expand';
import { Icon } from './Icon';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export interface ExpandProps {
  children?: ReactNode;
  /** 先顯示幾行（預設 3） */
  lines?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  moreText?: string;
  lessText?: string;
  className?: string;
  style?: string | CSSProperties;
}

/** 展開全文：長文字先顯示幾行，超過才出現按鈕。規則在 core/expand.ts。 */
export function Expand({ children, lines, open, defaultOpen, onOpenChange, moreText = EXPAND_MORE, lessText = EXPAND_LESS, className, style }: ExpandProps) {
  const [inner, setInner] = useState(!!defaultOpen);
  const on = open ?? inner;
  // shown：畫面上是否全部顯示（收合動畫跑完才截斷）
  const [shown, setShown] = useState(on), [over, setOver] = useState(false);
  const root = useRef<HTMLDivElement>(null), c = useRef<HTMLDivElement>(null), from = useRef(0), prev = useRef(on), id = useId();
  useEffect(() => watchOver(root.current!, c.current!, setOver), []);
  useIsoLayoutEffect(() => {
    if (prev.current === on) return;
    prev.current = on;
    if (on) { from.current = c.current!.getBoundingClientRect().height; setShown(true); }
    else slideHeight(c.current!, c.current!.getBoundingClientRect().height, collapsedHeight(root.current!, c.current!), () => setShown(false));
  }, [on]);
  useIsoLayoutEffect(() => { if (shown && from.current) { const h = from.current; from.current = 0; c.current!.getAnimations?.().forEach((a) => a.cancel()); slideHeight(c.current!, h, c.current!.getBoundingClientRect().height); } });
  return (
    <div ref={root} className={cx(expandClass({ over, open: shown }), className)} style={{ ...(expandStyle(lines) as CSSProperties), ...(styleOf(style) ?? {}) }}>
      <div ref={c} className="xpd-c" id={id}>{children}</div>
      <button type="button" className="xpd-b" aria-expanded={on} aria-controls={id} onClick={() => { if (open === undefined) setInner(!on); onOpenChange?.(!on); }}><span>{on ? lessText : moreText}</span><Icon name="chevronDown" /></button>
    </div>
  );
}
