import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { TOC_LABEL, TocSpy, tocIds, type TocItem } from '@wucarson/amoebic-core/toc';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export type { TocItem };

export interface TocProps {
  /** id＝段落標題的 id；children 最多一層 */
  items: TocItem[];
  /** 標題與 nav 名稱（預設「本頁目錄」） */
  label?: string;
  /** 顯示標題（false：只當讀屏名稱） */
  showLabel?: boolean;
  /** 目前段落的 id；不給就依捲動位置自動判斷 */
  active?: string;
  onActiveChange?: (id: string) => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 本頁目錄：捲動時標出目前段落，點了捲到那一段。規則在 core/toc.ts。 */
export function Toc({ items, label = TOC_LABEL, showLabel = true, active, onActiveChange, className, style }: TocProps) {
  const [own, setOwn] = useState<string>(), cur = active ?? own;
  const nav = useRef<HTMLElement>(null), spy = useRef<TocSpy | null>(null), now = useRef({ items, cur, onActiveChange });
  now.current = { items, cur, onActiveChange };
  useEffect(() => {
    const s = spy.current = new TocSpy(nav.current!, () => tocIds(now.current.items), (id) => { if (id === now.current.cur) return; setOwn(id); now.current.onActiveChange?.(id); });
    s.mark();
    return () => { s.destroy(); spy.current = null; };
  }, []);
  useIsoLayoutEffect(() => spy.current?.mark(), [cur, items]);
  const link = ({ id, title }: { id: string; title: string }) => <a href={`#${id}`} className={id === cur ? 'on' : undefined} aria-current={id === cur ? 'location' : undefined} onClick={(e: MouseEvent) => spy.current?.go(e.nativeEvent, id)}>{title}</a>;
  return (
    <nav ref={nav} className={cx('toc', className)} aria-label={label} style={styleOf(style)}>
      {showLabel && <p className="toc-t">{label}</p>}
      <div className="toc-l"><i className="toc-i" aria-hidden="true" /><ol>{items.map((i) => <li key={i.id}>{link(i)}{!!i.children?.length && <ol>{i.children.map((c) => <li key={c.id}>{link(c)}</li>)}</ol>}</li>)}</ol></div>
    </nav>
  );
}
