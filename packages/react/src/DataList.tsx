import type { CSSProperties, ReactNode } from 'react';
import { DATA_EMPTY, dataListClass, isEmptyValue } from '@wucarson/amoebic-core/datalist';
import { cx, styleOf } from './util';

export interface DataListItem { label: string; value?: ReactNode }
export interface DataListProps {
  items: DataListItem[];
  /** 每列之間細線 */
  ruled?: boolean;
  /** 欄位在上、值在下，依寬度自動分欄 */
  stacked?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 描述清單：一件事的「欄位：值」；沒有值顯示「—」、讀屏念「未填」。規則在 core/datalist.ts。 */
export function DataList({ items, ruled, stacked, className, style }: DataListProps) {
  return (
    <dl className={cx(dataListClass(ruled, stacked), className)} style={styleOf(style)}>
      {items.map((it, i) => (
        <div key={i}>
          <dt>{it.label}</dt>
          {isEmptyValue(it.value) ? <dd className="none"><span aria-hidden="true">—</span><span className="sr-t">{DATA_EMPTY}</span></dd> : <dd>{it.value}</dd>}
        </div>
      ))}
    </dl>
  );
}
