import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { CRUMB_NAV_LABEL, crumbEntries, crumbMoreLabel, type Crumb } from '@wucarson/amoebic-core/breadcrumb';

export type { Crumb };
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface BreadcrumbProps {
  /** 由上到下的層級；最後一項是目前頁面（不用給 href） */
  items: Crumb[];
  /** 超過幾層時把中間收成「…」選單（預設 4，最少 3） */
  max?: number;
  /** 點連結時呼叫（單頁應用自己換頁：呼叫 e.preventDefault()） */
  onNavigate?: (item: Crumb, e: MouseEvent<HTMLAnchorElement>) => void;
  /** nav 的名稱（預設「位置」） */
  label?: string;
  /** 一開始打開「…」選單（展示、截圖用） */
  defaultOpen?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 麵包屑：目前頁面在第幾層。規則在 core/breadcrumb.ts。 */
export function Breadcrumb({ items, max, onNavigate, label = CRUMB_NAV_LABEL, defaultOpen, className, style }: BreadcrumbProps) {
  const [open, setOpen] = useState(!!defaultOpen);
  const ol = useRef<HTMLOListElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!ol.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, [open]);
  const link = (c: Crumb) => <a href={c.href} onClick={onNavigate && ((e) => onNavigate(c, e))}>{c.label}</a>;
  return (
    <nav aria-label={label} className={className} style={styleOf(style)}>
      <ol ref={ol} className={cx('bc', open && 'open')} onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); more.current?.focus(); } }}>
        {crumbEntries(items, max).map((e, i) =>
          e.kind === 'more' ? (
            <li key={i}>
              <button ref={more} className="bc-more" type="button" aria-label={crumbMoreLabel(e.items.length)} aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}><Icon name="dots" /></button>
              <ul className="bc-m">{e.items.map((c, j) => <li key={j}>{link(c)}</li>)}</ul>
            </li>
          ) : e.kind === 'current' ? (
            <li key={i}><span aria-current="page">{e.item.label}</span></li>
          ) : (
            <li key={i} className={e.up ? 'up' : undefined}>{link(e.item)}</li>
          ),
        )}
      </ol>
    </nav>
  );
}
