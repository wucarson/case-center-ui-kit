import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { NO_EDGES, scrollAreaClass, scrollAreaStyle, scrollViewClass, watchScrollEdges, type ScrollDirection } from '@wucarson/amoebic-core/scroll';
import { cx, styleOf } from './util';

export interface ScrollAreaProps {
  /** 區域名稱（讀屏），例：即時告警 */
  label: string;
  /** 最大高度（數字＝px）；內容超過才捲動 */
  height?: number | string;
  direction?: ScrollDirection;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 捲動區：原生捲動，還有內容的那一端淡出；內容超出才可用鍵盤聚焦。規則在 core/scroll.ts。 */
export function ScrollArea({ label, height, direction = 'vertical', children, className, style }: ScrollAreaProps) {
  const view = useRef<HTMLDivElement>(null);
  const [e, setE] = useState(NO_EDGES);
  useEffect(() => watchScrollEdges(view.current!, direction, setE), [direction]);
  return (
    <div className={cx(scrollAreaClass(direction), className)} style={{ ...(scrollAreaStyle(height) as CSSProperties), ...(styleOf(style) ?? {}) }}>
      <div ref={view} className={scrollViewClass(e)} role="region" tabIndex={e.over ? 0 : undefined} aria-label={label}>{children}</div>
    </div>
  );
}
