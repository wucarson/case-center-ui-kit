import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { onOutsidePointer } from '@wucarson/amoebic-core/dom';
import { focusFirstMenuItem, type MenuItem } from '@wucarson/amoebic-core/menu';
import { TABS_MORE, isTabsMoreOpenKey, tabsMoreLabel, watchTabs, type TabsFit } from '@wucarson/amoebic-core/tabs';
import { Icon } from './Icon';
import { MenuPanel } from './Menu';
import { cx } from './util';

/** 盯著頁籤列的寬度，回傳哪些放不下（全部放得下是 null） */
export function useTabsFit(ref: RefObject<HTMLDivElement | null>, sel: number, starts: boolean[]): TabsFit | null {
  const [fit, setFit] = useState<TabsFit | null>(null);
  const input = useRef({ sel, starts });
  input.current = { sel, starts };
  const watch = useRef<ReturnType<typeof watchTabs> | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const w = watch.current = watchTabs(ref.current, () => input.current, setFit);
    return () => { w.stop(); watch.current = null; };
  }, [ref]);
  useLayoutEffect(() => { watch.current?.update(); });
  return fit;
}

export interface TabsMoreProps {
  /** 頁籤的 class：tab 或 dtab */
  cls: string;
  items: MenuItem[];
  count: number;
  tabIndex: 0 | -1;
  /** 選單以外的鍵（左右鍵、Home／End） */
  onKeyDown: (e: KeyboardEvent) => void;
}

/** 「更多」：收起放不下的頁籤（內部使用） */
export function TabsMore({ cls, items, count, tabIndex, onKeyDown }: TabsMoreProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open || !root.current) return;
    const el = root.current;
    const off = onOutsidePointer(el, () => setOpen(false));
    const raf = requestAnimationFrame(() => focusFirstMenuItem(el));
    return () => { off(); cancelAnimationFrame(raf); };
  }, [open]);
  return (
    <span ref={root} className="tab-more">
      <span
        ref={btn}
        className={cx(cls, 'more')}
        role="tab"
        aria-selected={false}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={tabsMoreLabel(count)}
        tabIndex={tabIndex}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (isTabsMoreOpenKey(e.key)) { e.preventDefault(); setOpen(true); } else onKeyDown(e); }}
      >
        {TABS_MORE}<b>{count}</b><Icon name="chevronDown" />
      </span>
      {open && <MenuPanel items={items} aria-label={tabsMoreLabel(count)} onClose={() => { setOpen(false); btn.current?.focus(); }} />}
    </span>
  );
}
