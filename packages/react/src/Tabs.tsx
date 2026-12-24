import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { focusNth } from '@wucarson/amoebic-core/choice';
import { focusSelectedTab, tabClass, tabsMoreItems, tabsNext, tabsRootClass } from '@wucarson/amoebic-core/tabs';
import { TabsMore, useTabsFit } from './TabsMore';
import { cx, styleOf } from './util';

export interface TabItem {
  key: string;
  label: string;
  /** 數量：有意義才給（「全部」通常不給） */
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  /** 選中的 key */
  value: string;
  onChange?: (key: string) => void;
  'aria-label'?: string;
  className?: string;
  style?: string | CSSProperties;
}

/** 頁籤：同一頁內切換平行內容，可帶數量。左右鍵切換、Home／End 跳頭尾；放不下的收進「更多」。規則在 core/tabs.ts。 */
export function Tabs({ tabs, value, onChange, className, style, ...aria }: TabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const sel = tabs.findIndex((t) => t.key === value), starts = tabs.map(() => false);
  const fit = useTabsFit(ref, sel, starts);
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const j = tabsNext(e.key, i, tabs.length, fit);
    if (j < 0) return;
    e.preventDefault();
    if (j < tabs.length) onChange?.(tabs[j].key);
    if (ref.current) focusNth(ref.current, '[role="tab"]', j);
  };
  const pick = (key: string) => { onChange?.(key); if (ref.current) focusSelectedTab(ref.current); };
  return (
    <div ref={ref} className={cx('tabs', tabsRootClass(fit), className)} style={styleOf(style)} role="tablist" aria-label={aria['aria-label']}>
      {tabs.map((t, i) => {
        const on = t.key === value;
        return (
          <span key={t.key} className={tabClass(on, fit?.hidden.includes(i))} role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => onChange?.(t.key)} onKeyDown={(e) => onKeyDown(e, i)}>
            {t.label}{t.count != null && <b>{t.count}</b>}
          </span>
        );
      })}
      {fit && <TabsMore cls="tab" items={tabsMoreItems(tabs, fit, starts, pick)} count={fit.hidden.length} tabIndex={sel < 0 ? 0 : -1} onKeyDown={(e) => onKeyDown(e, tabs.length)} />}
    </div>
  );
}
