import { booleanAttribute, Component, computed, input } from '@angular/core';
import { DATA_EMPTY, dataListClass, isEmptyValue, type DataItem, type DataValueSize } from '@wucarson/amoebic-core/datalist';

export type { DataItem };

/**
 * 描述清單：一件事的「欄位：值」；沒有值顯示「—」、讀屏念「未填」。規則在 core/datalist.ts。
 *   <dl ccDataList [items]="facts" ruled></dl>
 */
@Component({
  selector: 'dl[ccDataList]',
  host: { '[class]': 'cls()' },
  template: `@for (it of items(); track $index) {<div><dt>{{ it.label }}</dt>@if (empty(it.value)) {<dd class="none"><span aria-hidden="true">—</span><span class="sr-t">{{ emptyText }}</span></dd>} @else {<dd>{{ it.unit ? it.value + ' ' : it.value }}@if (it.unit) {<small>{{ it.unit }}</small>}</dd>}</div>}`,
})
export class DataList {
  readonly items = input.required<DataItem[]>();
  /** 每列之間細線 */
  readonly ruled = input(false, { transform: booleanAttribute });
  /** 欄位在上、值在下，依寬度自動分欄 */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** 數值放大：lg＝16px（左右排的摘要）、xl＝20px（多欄堆疊的重點數值） */
  readonly valueSize = input<DataValueSize>();
  protected readonly cls = computed(() => dataListClass(this.ruled(), this.stacked(), this.valueSize()));
  protected readonly empty = isEmptyValue;
  protected readonly emptyText = DATA_EMPTY;
}
