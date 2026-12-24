import { Fragment, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { focusNth } from '@wucarson/amoebic-core/choice';
import { detailTabAriaLabel, detailTabClass, detailTabSeparator, focusSelectedTab, tabSeparators, tabsMoreItems, tabsNext, tabsRootClass } from '@wucarson/amoebic-core/tabs';
import { TabsMore, useTabsFit } from './TabsMore';
import type { FillIconName } from '@wucarson/amoebic-core/icons';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface DetailTabItem {
  key: string;
  label: string;
  /** 線條＋填滿兩版都有的圖示（選中時換填滿） */
  icon: FillIconName;
  /** 數量；null／省略就不顯示 */
  count?: number | null;
  /** 數量的意思不明顯時給讀屏念的說法，例：「3 件未結」 */
  srCount?: string;
}

export interface DetailTabsProps {
  tabs: DetailTabItem[];
  value: string;
  onChange?: (key: string) => void;
  /** 從這幾個 key 開始新的一組，前面畫分隔線 */
  groupStarts?: string[];
  /** 讀屏名稱，例：「專案內容」 */
  label?: string;
  className?: string;
  style?: string | CSSProperties;
}

/** 詳情頁籤：圖示＋名稱＋數量，選中時淡主色底、圖示填滿。左右鍵切換、Home／End 跳頭尾；放不下的收進「更多」。規則在 core/tabs.ts。 */
export function DetailTabs({ tabs, value, onChange, groupStarts = [], label, className, style }: DetailTabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const sel = tabs.findIndex((t) => t.key === value), starts = tabs.map((t, i) => detailTabSeparator(i, t.key, groupStarts));
  const fit = useTabsFit(ref, sel, starts);
  const shown = fit ? fit.shown : tabs.map((_, i) => i), seps = tabSeparators(shown, starts);
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const j = tabsNext(e.key, i, tabs.length, fit);
    if (j < 0) return;
    e.preventDefault();
    if (j < tabs.length) onChange?.(tabs[j].key);
    if (ref.current) focusNth(ref.current, '[role="tab"]', j);
  };
  const pick = (key: string) => { onChange?.(key); if (ref.current) focusSelectedTab(ref.current); };
  return (
    <div ref={ref} className={cx('dt', tabsRootClass(fit), className)} style={styleOf(style)} role="tablist" aria-label={label}>
      {tabs.map((t, i) => {
        const on = t.key === value;
        return (
          <Fragment key={t.key}>
            {seps[shown.indexOf(i)] && <i className="sep" aria-hidden="true" />}
            <span
              className={detailTabClass(on, fit?.hidden.includes(i))}
              role="tab"
              aria-selected={on}
              aria-label={detailTabAriaLabel(t) ?? undefined}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange?.(t.key)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <Icon name={t.icon} className="ln" /><Icon name={t.icon} fill />{t.label}{t.count != null && <b>{t.count}</b>}
            </span>
          </Fragment>
        );
      })}
      {fit && <TabsMore cls="dtab" items={tabsMoreItems(tabs, fit, starts, pick)} count={fit.hidden.length} tabIndex={sel < 0 ? 0 : -1} onKeyDown={(e) => onKeyDown(e, tabs.length)} />}
    </div>
  );
}
