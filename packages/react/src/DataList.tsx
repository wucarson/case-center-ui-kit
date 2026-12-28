import type { CSSProperties, ReactNode } from 'react';
import { DATA_EMPTY, dataListClass, isEmptyValue, type DataValueSize } from '@wucarson/amoebic-core/datalist';
import { cx, styleOf } from './util';

export interface DataListItem { label: string; value?: ReactNode; /** 單位：12px 灰字，接在值後面 */ unit?: string }
export interface DataListProps {
  items: DataListItem[];
  /** 每列之間細線 */
  ruled?: boolean;
  /** 欄位在上、值在下，依寬度自動分欄 */
  stacked?: boolean;
  /** 數值放大：lg＝16px（左右排的摘要）、xl＝20px（多欄堆疊的重點數值） */
  valueSize?: DataValueSize;
  className?: string;
  style?: string | CSSProperties;
}

/** 有單位時，值後面留一個空格（和值同一段文字，字距才一致） */
const withUnit = (v: ReactNode, unit?: string): ReactNode => (!unit ? v : typeof v === 'string' || typeof v === 'number' ? `${v} ` : <>{v} </>);

/** 描述清單：一件事的「欄位：值」；沒有值顯示「—」、讀屏念「未填」。規則在 core/datalist.ts。 */
export function DataList({ items, ruled, stacked, valueSize, className, style }: DataListProps) {
  return (
    <dl className={cx(dataListClass(ruled, stacked, valueSize), className)} style={styleOf(style)}>
      {items.map((it, i) => (
        <div key={i}>
          <dt>{it.label}</dt>
          {isEmptyValue(it.value) ? <dd className="none"><span aria-hidden="true">—</span><span className="sr-t">{DATA_EMPTY}</span></dd> : <dd>{withUnit(it.value, it.unit)}{it.unit && <small>{it.unit}</small>}</dd>}
        </div>
      ))}
    </dl>
  );
}
