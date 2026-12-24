import { Component, Directive, booleanAttribute, computed, input, output, type Signal } from '@angular/core';
import { BONES, EMPTY_TEXT, LOADING_LABEL, RETRY_LABEL, blankClass, blankText, boneShim, bonesClass, dataState, noteText, times, type ChartKind, type DataKind, type DataState } from '@wucarson/amoebic-core/state';
import { Button } from './button';
import { EmptyState } from './display';

/** 載入中、沒有資料、載入失敗：表格與圖表共用的輸入（內部基底類別） */
@Directive({ host: { '[attr.aria-busy]': 'loading() || null' } })
export abstract class DataStates {
  /** 載入中：還沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 */
  readonly loading = input(false, { transform: booleanAttribute });
  /** 載入失敗：true 或說明文字。已有資料時保留資料，下方加一行提示 */
  readonly error = input<boolean | string>(false);
  /** 沒有資料時的文字；空字串＝不顯示空狀態 */
  readonly emptyText = input(EMPTY_TEXT);
  /** 失敗時顯示「重試」按鈕 */
  readonly showRetry = input(true, { transform: booleanAttribute });
  /** 按了「重試」 */
  readonly retry = output<void>();
  protected abstract readonly noData: Signal<boolean>;
  protected readonly state = computed<DataState>(() => dataState({ loading: this.loading(), error: this.error(), emptyText: this.emptyText(), empty: this.noData() }));
}

/** 圖表骨架（內部使用） */
@Component({
  selector: 'div[ccDataBones]',
  host: { '[class]': 'cls()', role: 'status', 'aria-label': LOADING_LABEL },
  template: `@for (k of i(); track k) {<i [attr.class]="shim() ?? null"></i>}@for (k of u(); track k) {<u></u>}@if (b()) {<b class="shim"></b>}`,
})
export class DataBones {
  readonly kind = input.required<ChartKind>({ alias: 'ccDataBones' });
  protected readonly cls = computed(() => bonesClass(this.kind()));
  protected readonly shim = computed(() => boneShim(this.kind()));
  protected readonly i = computed(() => times(BONES[this.kind()].i));
  protected readonly u = computed(() => times(BONES[this.kind()].u));
  protected readonly b = computed(() => BONES[this.kind()].b > 0);
}

/** 沒有資料、載入失敗（內部使用） */
@Component({
  selector: 'div[ccDataBlank]',
  imports: [EmptyState],
  host: { '[class]': 'cls()', '[attr.role]': "kind() === 'table' ? 'row' : null" },
  template: `<div [attr.role]="kind() === 'table' ? 'cell' : null"><div ccEmptyState [tone]="t().tone" [heading]="t().heading" [text]="t().text" [action]="label()" (act)="retry.emit()"></div></div>`,
})
export class DataBlank {
  readonly kind = input.required<DataKind>({ alias: 'ccDataBlank' });
  readonly state = input.required<DataState>();
  readonly error = input<boolean | string>(false);
  readonly emptyText = input<string>();
  readonly showRetry = input(true);
  readonly retry = output<void>();
  protected readonly cls = computed(() => blankClass(this.kind()));
  protected readonly t = computed(() => blankText(this.state().view, this.error(), this.emptyText()));
  protected readonly label = computed(() => (this.state().view === 'fail' && this.showRetry() ? RETRY_LABEL : undefined));
}

/** 更新失敗：保留原資料，下方一行提示（內部使用） */
@Component({
  selector: 'div[ccDataNote]',
  imports: [Button],
  host: { class: 'dst-n', '[attr.role]': "inTable() ? 'row' : null" },
  template: `<div [attr.role]="inTable() ? 'cell' : null"><span role="alert">{{ text() }}</span>@if (showRetry()) {<button ccButton variant="outline" (click)="retry.emit()">{{ label }}</button>}</div>`,
})
export class DataNote {
  readonly error = input<boolean | string>(false, { alias: 'ccDataNote' });
  readonly inTable = input(false, { transform: booleanAttribute });
  readonly showRetry = input(true);
  readonly retry = output<void>();
  protected readonly text = computed(() => noteText(this.error()));
  protected readonly label = RETRY_LABEL;
}
