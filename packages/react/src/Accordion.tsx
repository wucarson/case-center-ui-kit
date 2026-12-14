import { createElement, useState, type CSSProperties, type ReactNode } from 'react';
import { accordionBlock, accordionItemClass, accordionName } from '@wucarson/amoebic-core/accordion';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface AccordionItem { title: string; content?: ReactNode; disabled?: boolean; open?: boolean }
export interface AccordionProps {
  items: AccordionItem[];
  /** 一次只開一列 */
  single?: boolean;
  /** 標題包成 h2～h4（頁面大綱需要時） */
  level?: 2 | 3 | 4;
  className?: string;
  style?: string | CSSProperties;
}

/** 摺疊面板：原生 details／summary（Enter、Space 開合，頁內搜尋自動展開）。規則在 core/accordion.ts。 */
export function Accordion({ items, single, level, className, style }: AccordionProps) {
  const [name] = useState(accordionName);
  return (
    <div className={cx('acc', className)} style={styleOf(style)}>
      {items.map((it, i) => (
        <details key={i} className={accordionItemClass(it.disabled)} {...(single ? { name } : {})} open={!!it.open && !it.disabled}>
          <summary className="acc-h" aria-disabled={it.disabled || undefined} tabIndex={it.disabled ? -1 : undefined} onClick={(e) => accordionBlock(e, it.disabled)}>
            {level ? createElement(`h${level}`, null, it.title) : it.title}
            <Icon name="chevronDown" />
          </summary>
          <div className="acc-c">{it.content}</div>
        </details>
      ))}
    </div>
  );
}
