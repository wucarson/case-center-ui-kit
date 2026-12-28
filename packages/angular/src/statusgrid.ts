import { afterNextRender, booleanAttribute, Component, DestroyRef, ElementRef, inject, input, model, output, viewChild } from '@angular/core';
import {
  STATUS_FILTER_LABEL, STATUS_ORDER, STATUS_WORD, bindStatusGrid, statusCellClass, statusCellText, statusCount, statusDim, statusGridClass, statusMarkClass, statusNameClass, statusSort, statusTip,
  type DeviceStatus, type StatusGridItem, type StatusGridSize,
} from '@wucarson/amoebic-core/statusgrid';

export type { DeviceStatus, StatusGridItem };

/**
 * 狀態燈格：一格一台設備的目前狀態，點數量可篩選。規則在 core/statusgrid.ts。
 *   <div ccStatusGrid label="逆變器狀態" [items]="items" [(filter)]="filter" (select)="open($event)"></div>
 */
@Component({
  selector: '[ccStatusGrid]',
  host: { class: 'sgd-w' },
  template: `@if (showCounts()) {<div class="sgd-f" role="group" [attr.aria-label]="filterLabel">@for (s of order; track s) {<button type="button" class="sgd-b" [attr.aria-pressed]="filter() === s" [disabled]="!count(items(), s) && filter() !== s" (click)="filter.set(filter() === s ? null : s)"><i [class]="mark(s)" aria-hidden="true"></i>{{ word[s] }}<b>{{ count(items(), s) }}</b></button>}</div>}<ul #ul [class]="gridCls(size())" [attr.aria-label]="label()">@for (i of sorted(items(), sort()); track i.id) {<li><button type="button" [class]="cellCls(i, dim(i, filter()))" [attr.data-tip]="tip(i, size()) ?? null" [attr.aria-pressed]="selected() === i.id" [disabled]="dim(i, filter())" (click)="select.emit(i)"><i [class]="mark(i.status)" aria-hidden="true"></i><span [class]="nameCls(size())">{{ i.name }}</span><span class="sr-t">{{ cellText(i, size()) }}</span>@if (size() === 'lg') {<span class="sgd-v">{{ i.value || '—' }}</span>}</button></li>}</ul><span #tt class="tt fix" aria-hidden="true"></span>`,
})
export class StatusGrid {
  /** 這組設備的名稱（讀屏），例：逆變器狀態 */
  readonly label = input.required<string>();
  readonly items = input.required<StatusGridItem[]>();
  /** sm：只有符號（100 台以上）；md：名稱；lg：名稱＋數值（20 台以下） */
  readonly size = input<StatusGridSize>('md');
  /** 篩選中的狀態；null＝全部 */
  readonly filter = model<DeviceStatus | null>(null);
  /** 選中的設備 id */
  readonly selected = input<string | null>(null);
  /** severity：異常排前面；預設照原順序（位置固定） */
  readonly sort = input<'severity'>();
  /** 上方的狀態數量 */
  readonly showCounts = input(true, { transform: booleanAttribute });
  /** 點一格 */
  readonly select = output<StatusGridItem>();
  private readonly ul = viewChild.required<ElementRef<HTMLElement>>('ul');
  private readonly tt = viewChild.required<ElementRef<HTMLElement>>('tt');
  protected readonly filterLabel = STATUS_FILTER_LABEL;
  protected readonly order = STATUS_ORDER;
  protected readonly word = STATUS_WORD;
  protected readonly count = statusCount;
  protected readonly mark = statusMarkClass;
  protected readonly gridCls = statusGridClass;
  protected readonly sorted = statusSort;
  protected readonly dim = statusDim;
  protected readonly tip = statusTip;
  protected readonly cellCls = statusCellClass;
  protected readonly nameCls = statusNameClass;
  protected readonly cellText = statusCellText;
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(bindStatusGrid(this.ul().nativeElement, this.tt().nativeElement)));
  }
}
