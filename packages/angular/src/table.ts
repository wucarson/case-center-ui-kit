import { Component, Directive, ElementRef, Injector, TemplateRef, afterNextRender, booleanAttribute, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LOADING_ROWS, times } from '@wucarson/amoebic-core/state';
import { Checkbox } from './choice';
import { DataBlank, DataNote, DataStates } from './data-state';
import {
  dueTag, dueText, flipRows, isSortKey, measureRows, nextSort, rowClass, selectAllLabel, selectAllState, selectCols, selectRowLabel, sortRows, tagClass, thLabel, thState, todayIso, toggleAll, toggleKey,
  type TableColumn, type TableSort, type ThState,
} from '@wucarson/amoebic-core/table';

export type { TableColumn, TableSort, ThState };
export type TableRow = Record<string, string | number | boolean | undefined> & { key?: string; closed?: boolean };

/**
 * 排序表頭：顯示升冪／降冪箭頭；表格裡是 columnheader，可聚焦，點擊或 Enter／Space 發出 sort。
 *   <span ccSortTh label="到期日" state="asc" (sort)="…"></span>
 */
@Component({
  selector: 'span[ccSortTh]',
  host: {
    class: 'th', role: 'columnheader', tabindex: '0',
    '[attr.data-s]': 'state()', '[attr.aria-sort]': 'aria()', '[attr.aria-label]': 'name()',
    '(click)': 'sort.emit()', '(keydown)': 'onKey($event)',
  },
  template: `{{ label() }}<svg viewBox="0 0 12 14" aria-hidden="true"><path class="up" d="M6 1l4 5H2z"/><path class="dn" d="M6 13l4-5H2z"/></svg>`,
})
export class SortTh {
  readonly label = input.required<string>();
  readonly state = input<ThState>('none');
  readonly sort = output<void>();
  protected readonly aria = computed(() => (this.state() === 'none' ? 'none' : this.state() === 'asc' ? 'ascending' : 'descending'));
  protected readonly name = computed(() => thLabel(this.label(), this.state()));
  protected onKey(e: KeyboardEvent) { if (isSortKey(e.key)) { e.preventDefault(); this.sort.emit(); } }
}

/**
 * 到期欄：逾期紅、今天與 3 天內琥珀；已結案只顯示日期。規則在 core/table.ts。
 *   <span ccDueCell due="2026-11-14"></span>（表格列裡加 [inRow]="true"）
 */
@Component({
  selector: 'span[ccDueCell]',
  host: { '[class]': "inRow() ? 'due' : 'due-r'", '[attr.role]': "inRow() ? 'cell' : null" },
  template: `{{ text() }}@if (tag(); as t) {<span [class]="cls(t)">{{ t.label }}</span>}`,
})
export class DueCell {
  /** 到期日：YYYY-MM-DD 或 MM-DD */
  readonly due = input.required<string>();
  /** 今天（預設系統日期）；比對與測試時固定 */
  readonly today = input<string>();
  /** 已結案：只顯示日期 */
  readonly closed = input(false);
  readonly inRow = input(false);
  protected readonly text = computed(() => dueText(this.due()));
  protected readonly tag = computed(() => dueTag(this.due(), this.today() ?? todayIso(), this.closed()));
  protected readonly cls = tagClass;
}

/**
 * 自訂儲存格：放在 ccDataTable 裡，ccCell＝欄位 key；let-row 拿到整列、let-value 拿到這格的值。
 *   <ng-template ccCell="status" let-row><span ccStatusBadge [label]="row.status" [tone]="row.tone"></span></ng-template>
 */
@Directive({ selector: 'ng-template[ccCell]' })
export class TableCell {
  readonly key = input.required<string>({ alias: 'ccCell' });
  readonly tpl = inject<TemplateRef<{ $implicit: TableRow; value: unknown }>>(TemplateRef);
}

/**
 * 資料表格：點表頭排序，換順序時各列滑到新位置；到期欄自動標逾期與即將到期。
 *   <div ccDataTable label="案件列表" [columns]="cols" [rows]="cases" [(sort)]="sort"></div>
 * 勾選：selectable＋[(selected)]（勾選列的 key），表頭可全選本頁。
 * 儲存格要放元件時，裡面加 <ng-template ccCell="欄位 key" let-row>…</ng-template>。
 */
@Component({
  selector: 'div[ccDataTable]',
  imports: [SortTh, DueCell, NgTemplateOutlet, Checkbox, DataBlank, DataNote],
  host: { class: 'tb', role: 'table', '[class.sel]': 'selectable()', '[attr.aria-label]': 'label()' },
  template: `@if (header()) {<div [class]="rowCls(true)" role="row" [style.grid-template-columns]="grid()">@if (selectable()) {<div class="tb-ck" role="columnheader"><div ccCheckbox [checked]="all() === 'on'" [indeterminate]="all() === 'some'" [attr.aria-label]="allLabel()" (checkedChange)="pickAll()"></div></div>}@for (c of columns(); track c.key) {@if (c.sortable) {<span ccSortTh [label]="c.label" [state]="th(c.key)" (sort)="sortBy(c.key)"></span>} @else {<span role="columnheader" [class.nm]="c.cell === 'nm'">{{ c.label }}</span>}}</div>}@if (state().busy) {<i class="dst-l" aria-hidden="true"></i>}@if (state().view === 'load') {@for (k of loads(); track k) {<div class="tr dst-r" aria-hidden="true" [style.grid-template-columns]="grid()">@if (selectable()) {<div class="tb-ck"></div>}@for (c of columns(); track c.key) {<span [attr.class]="c.cell ?? null"><i class="shim"></i></span>}</div>}} @else if (state().view !== 'ready') {<div ccDataBlank="table" [state]="state()" [error]="error()" [emptyText]="emptyText()" [showRetry]="showRetry()" (retry)="retry.emit()"></div>}@for (r of sorted(); track keyOf(r); let i = $index) {<div [class]="rowCls(false, selectable() && isSel(r))" role="row" [attr.data-k]="keyOf(r)" [style.grid-template-columns]="grid()" [style.border-top]="!header() && i === 0 ? '0' : null">@if (selectable()) {<div class="tb-ck" role="cell"><div ccCheckbox [checked]="isSel(r)" [attr.aria-label]="rowLabel(r)" (checkedChange)="pick(r)"></div></div>}@for (c of columns(); track c.key) {@if (c.cell === 'due') {<span ccDueCell [due]="str(r[c.key])" [today]="today()" [closed]="!!r.closed" [inRow]="true"></span>} @else {<span [class]="c.cell ?? ''" role="cell">@if (tplOf(c.key); as t) {<ng-container *ngTemplateOutlet="t; context: { $implicit: r, value: r[c.key] }" />} @else {<ng-container>{{ r[c.key] }}</ng-container>}</span>}}</div>}@if (state().note) {<div [ccDataNote]="error()" inTable [showRetry]="showRetry()" (retry)="retry.emit()"></div>}`,
})
export class DataTable extends DataStates {
  protected readonly noData = computed(() => !this.rows().length);
  /** 載入骨架的列數；給平常的每頁筆數，載入後高度就不會跳 */
  readonly loadingRows = input(LOADING_ROWS);
  protected readonly loads = computed(() => times(this.loadingRows()));
  /** 表格名稱（讀屏用） */
  readonly label = input.required<string>();
  readonly columns = input.required<TableColumn[]>();
  readonly rows = input.required<TableRow[]>();
  /** 排序狀態（可雙向綁定）；沒給就由表格自己記 */
  readonly sort = model<TableSort>({ key: null, dir: 'asc' });
  /** 欄寬（grid-template-columns），預設照展示牆 */
  readonly cols = input<string>();
  /** 顯示表頭列 */
  readonly header = input(true);
  /** 到期欄的「今天」 */
  readonly today = input<string>();
  /** 第一欄加核取方塊，表頭可全選本頁；搭配表格上方的批次列（bulk-bar 積木） */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** 勾選列的 key（可雙向綁定 [(selected)]）；key 是 row.key，沒給用第一欄的值 */
  readonly selected = model<string[]>([]);

  private readonly cellDefs = contentChildren(TableCell);
  protected tplOf(key: string) { return this.cellDefs().find((d) => d.key() === key)?.tpl ?? null; }
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly sorted = computed(() => sortRows(this.rows(), this.sort()));
  protected readonly rowCls = rowClass;
  protected readonly grid = computed(() => ((this.selectable() ? selectCols(this.cols()) : this.cols()) ?? null));
  private readonly keys = computed(() => this.sorted().map((r) => this.keyOf(r)));
  protected readonly all = computed(() => selectAllState(this.selected(), this.keys()));
  protected readonly allLabel = computed(() => selectAllLabel(this.selected(), this.keys()));
  protected isSel(r: TableRow) { return this.selected().includes(this.keyOf(r)); }
  protected rowLabel(r: TableRow) { return selectRowLabel(this.keyOf(r)); }
  protected pick(r: TableRow) { this.selected.set(toggleKey(this.selected(), this.keyOf(r))); }
  protected pickAll() { this.selected.set(toggleAll(this.selected(), this.keys())); }
  protected keyOf(r: TableRow) { return String(r.key ?? r[this.columns()[0]?.key]); }
  protected th(key: string) { return thState(this.sort(), key); }
  protected str(v: unknown) { return String(v ?? ''); }
  protected sortBy(key: string) {
    const before = measureRows(this.el);
    this.sort.set(nextSort(this.sort(), key));
    afterNextRender(() => flipRows(this.el, before), { injector: this.injector });
  }
}
