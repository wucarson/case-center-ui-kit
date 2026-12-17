import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { TOOLTIP_DELAY, TooltipControl, tooltipClass, tooltipId, tooltipPlace, tooltipTrigger, type TooltipSide } from '@wucarson/amoebic-core/tooltip';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export interface TooltipProps {
  /** 提示文字：只寫幾個字 */
  label: string;
  /** 快捷鍵（選用），例：/、F */
  shortcut?: string;
  /** 偏好的位置：頁首工具列用 bottom；放不下時自動換邊 */
  side?: TooltipSide;
  /** 停留多久出現（ms，預設 500） */
  delay?: number;
  /** 一開始就顯示（展示、截圖用） */
  defaultOpen?: boolean;
  /** 觸發元素：只有圖示的按鈕仍要有 aria-label */
  children: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/**
 * 提示：停留 0.5 秒出現、移到隔壁免等、Esc 只關提示；觸發元素自動加 aria-describedby。規則在 core/tooltip.ts。
 *   <Tooltip label="搜尋" shortcut="/"><Button variant="outline" icon="search" aria-label="搜尋" /></Tooltip>
 */
export function Tooltip({ label, shortcut, side = 'top', delay = TOOLTIP_DELAY, defaultOpen, children, className, style }: TooltipProps) {
  const [{ open, now }, setState] = useState({ open: !!defaultOpen, now: false });
  const [place, setPlace] = useState({ below: false, dx: 0 });
  const ctl = useRef<TooltipControl>();
  const auto = useRef(false);   // 由操作打開才自動換邊；defaultOpen 照 side
  ctl.current ??= new TooltipControl((o, n) => { auto.current = true; setState({ open: o, now: n }); }, delay);
  ctl.current.delay = delay;
  if (defaultOpen && !ctl.current.open && open) ctl.current.open = true;
  const wrap = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [id] = useState(tooltipId);
  useEffect(() => { tooltipTrigger(wrap.current, id); });
  useIsoLayoutEffect(() => {
    const t = tooltipTrigger(wrap.current, id);
    if (!auto.current) { setPlace({ below: side === 'bottom', dx: 0 }); return; }
    if (open && t && tip.current) setPlace(tooltipPlace(t.getBoundingClientRect(), tip.current.offsetWidth, tip.current.offsetHeight, side));
  }, [open, side, id]);
  useEffect(() => () => ctl.current?.dispose(), []);
  const c = ctl.current;
  return (
    <span
      ref={wrap}
      className={cx('tt-w', className)}
      style={styleOf(style)}
      onPointerEnter={(e) => c.enter(e.pointerType)}
      onPointerLeave={() => c.leave()}
      onPointerDown={(e) => c.down(e.pointerType)}
      onPointerUp={(e) => c.up(e.pointerType)}
      onFocus={(e) => c.focus(e.target)}
      onBlur={() => c.blur()}
    >
      {children}
      <span ref={tip} id={id} className={tooltipClass(open, now, place.below)} role="tooltip" style={place.dx ? ({ '--dx': `${place.dx}px` } as CSSProperties) : undefined}>
        {label}{shortcut && <kbd>{shortcut}</kbd>}
      </span>
    </span>
  );
}
