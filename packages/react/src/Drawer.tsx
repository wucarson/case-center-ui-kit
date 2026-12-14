import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { drawerClass, drawerKey, drawerOverlayStyle, drawerTitleId, focusDrawer, lockScroll, type DrawerSide } from '@wucarson/amoebic-core/drawer';
import { Button } from './Button';
import { cx, styleOf } from './util';

export interface DrawerProps {
  open: boolean;
  onClose?: () => void;
  title: string;
  side?: DrawerSide;
  /** 底部操作列（例：取消、儲存）；不給就不畫 */
  footer?: ReactNode;
  /** 畫在原地、不浮起（展示、文件用；外層要給高度） */
  inline?: boolean;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 側邊抽屜：看詳情、填篩選，不離開目前頁面。Esc、點遮罩關閉；焦點留在抽屜裡。規則在 core/drawer.ts。 */
export function Drawer({ open, onClose, title, side, footer, inline, children, className, style }: DrawerProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [titleId] = useState(drawerTitleId);
  useEffect(() => {
    if (!open || inline) return;
    const prev = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    focusDrawer(panel.current);
    return () => { unlock(); prev?.focus?.(); };
  }, [open, inline]);
  const close = () => onClose?.();
  const d = (
    <div className={cx(drawerClass(open, side), className)} style={{ ...(inline ? {} : drawerOverlayStyle(open)), ...styleOf(style) } as CSSProperties}>
      <i className="dw-bd" onClick={close} />
      <div ref={panel} className="dw-p" role="dialog" aria-modal={!inline || undefined} aria-labelledby={titleId}
        onKeyDown={(e) => { if ((!inline || e.key === 'Escape') && drawerKey(panel.current, e, close)) e.preventDefault(); }}>
        <div className="dw-h"><h2 id={titleId}>{title}</h2><Button variant="ghost" icon="x" aria-label="關閉" onClick={close} /></div>
        <div className="dw-b">{children}</div>
        {footer && <div className="dw-f">{footer}</div>}
      </div>
    </div>
  );
  return inline ? d : createPortal(d, document.body);
}
