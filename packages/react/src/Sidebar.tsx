import { Fragment, useRef, useState, type CSSProperties, type ElementType, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { isActivateKey } from '@wucarson/amoebic-core/dom';
import {
  SIDEBAR_CHEVRON, placeSidebarIndicator, sidebarBrandLabel, sidebarClass, sidebarGroupToggleClass, sidebarHasActive, sidebarInitialOpen,
  sidebarItemClass, sidebarPicks, sidebarSubClass, sidebarTipTop, toggleAt, type SidebarGroup, type SidebarItem,
} from '@wucarson/amoebic-core/sidebar';
import { Icon } from './Icon';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export type { SidebarGroup, SidebarItem };

export interface SidebarProps {
  groups: SidebarGroup[];
  /** 目前頁的 key */
  value?: string;
  /** 選中項目；有網址的項目會帶點擊事件，單頁應用可 event.preventDefault() 後自己換頁（⌘／Ctrl＋點擊、中鍵交給瀏覽器開新分頁，不觸發） */
  onChange?: (key: string, event?: MouseEvent<HTMLElement>) => void;
  /** 自訂圖示（例：@wucarson/amoebic-icons）：selected＝選中時的版本（例：填滿版）。不給就用 item.icon 的內建圖示 */
  renderIcon?: (item: SidebarItem, selected: boolean) => ReactNode;
  /** 有網址的項目改用框架的連結元件（例：Next.js 的 Link、React Router 的 Link），換頁和預先載入交給框架；會傳入 href、className、aria-current、onClick。這時 onChange 不要 preventDefault() */
  linkAs?: ElementType;
  /** 收合成圖示列 */
  collapsed?: boolean;
  /** 點品牌列切換收合 */
  onCollapsedChange?: (collapsed: boolean) => void;
  brand?: { logo: string; name: string };
  user?: { name: string; initial: string };
  'aria-label'?: string;
  className?: string;
  style?: string | CSSProperties;
}

const enter = (fn: () => void) => (e: KeyboardEvent) => { if (isActivateKey(e.key)) { e.preventDefault(); fn(); } };

/** 側邊選單：選中＝淡主色底＋填滿圖示，選中片彈性滑動；群組可收合；可收合成圖示列（滑過顯示名稱）。規則在 core/sidebar.ts。 */
export function Sidebar({ groups, value, onChange, renderIcon, linkAs: Link = 'a', collapsed = false, onCollapsedChange, brand, user, className, style, ...aria }: SidebarProps) {
  const [open, setOpen] = useState(() => sidebarInitialOpen(groups));
  const [tip, setTip] = useState<{ text: string; top: number } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const ind = useRef<HTMLElement>(null);
  const has = sidebarHasActive(groups, value);
  useIsoLayoutEffect(() => placeSidebarIndicator(list.current, ind.current), [value, collapsed, open]);
  const showTip = (el: HTMLElement, text: string) => { if (collapsed && list.current) setTip({ text, top: sidebarTipTop(list.current, el) }); };
  const item = (it: SidebarItem) => {
    const on = it.key === value;
    const common = {
      className: sidebarItemClass(on),
      'aria-current': on ? ('page' as const) : undefined,
      onClick: (e: MouseEvent<HTMLElement>) => { if (sidebarPicks(e.nativeEvent, it.href)) onChange?.(it.key, e); },
      onMouseEnter: (e: MouseEvent<HTMLElement>) => showTip(e.currentTarget, it.label),
      onMouseLeave: () => setTip(null),
    };
    const body = (
      <>
        {renderIcon
          ? <><i className="ic ln sd-ic">{renderIcon(it, false)}</i><i className="ic fl sd-ic">{renderIcon(it, true)}</i></>
          : it.icon && <><Icon name={it.icon} className="ln" /><Icon name={it.icon} fill /></>}
        <span>{it.label}</span>{it.count != null && <b>{it.count}</b>}
      </>
    );
    return it.href
      ? <Link key={it.key} href={it.href} {...common}>{body}</Link>
      : <span key={it.key} role="link" tabIndex={0} onKeyDown={enter(() => onChange?.(it.key))} {...common}>{body}</span>;
  };
  const toggle = (k: number) => setOpen((o) => toggleAt(o, k));
  const fold = onCollapsedChange;
  return (
    <div className={cx(sidebarClass(collapsed), className)} style={styleOf(style)}>
      <nav className="sd" aria-label={aria['aria-label']}>
        {brand && (
          <div className="sd-brand" role={fold ? 'button' : undefined} tabIndex={fold ? 0 : undefined} aria-label={fold ? sidebarBrandLabel(collapsed) : undefined} aria-expanded={fold ? !collapsed : undefined} onClick={() => fold?.(!collapsed)} onKeyDown={enter(() => fold?.(!collapsed))}>
            <i className="sd-logo">{brand.logo}</i><b>{brand.name}</b>
          </div>
        )}
        <div ref={list} className="sd-list">
          {has && <i ref={ind} className="sd-ind" aria-hidden="true" />}
          {groups.map((g, k) =>
            g.collapsible ? (
              <Fragment key={k}>
                <span className={sidebarGroupToggleClass(open[k])} role="button" tabIndex={0} aria-expanded={open[k]} onClick={() => toggle(k)} onKeyDown={enter(() => toggle(k))}>
                  {g.label}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SIDEBAR_CHEVRON }} />
                </span>
                <div className={sidebarSubClass(open[k])}><div>{g.items.map(item)}</div></div>
              </Fragment>
            ) : (
              <Fragment key={k}><span className="sd-g">{g.label}</span>{g.items.map(item)}</Fragment>
            ),
          )}
        </div>
        {user && <div className="sd-me"><i className="av">{user.initial}</i><span>{user.name}</span></div>}
      </nav>
      {collapsed && <span className={cx('sd-tip', tip && 'show')} style={tip ? { top: tip.top } : undefined} aria-hidden="true">{tip?.text}</span>}
    </div>
  );
}
