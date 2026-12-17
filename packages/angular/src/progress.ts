import { Component, computed, input } from '@angular/core';
import {
  SPINNER_LABEL, progressAria, progressClass, progressDetail, progressSteps, progressTrackClass, progressWidth, ringClass, ringP, ringText, spinnerClass,
  type ProgressState, type ProgressTone, type SpinnerSize,
} from '@wucarson/amoebic-core/progress';

export type { ProgressTone, SpinnerSize };

/**
 * 進度條：已知完成比例的工作。數字寫在標籤旁；完成、失敗要配文字。規則在 core/progress.ts。
 *   <div ccProgress label="上傳檔案" [value]="3" [max]="5" valueText="3／5 個檔案"></div>
 */
@Component({
  selector: '[ccProgress]',
  host: { '[class]': 'cls()' },
  template: `<span>{{ label() }}</span><b>{{ detailText() }}</b><div [class]="trackCls()" role="progressbar" [attr.aria-label]="label()" [attr.aria-valuemin]="aria()['aria-valuemin']" [attr.aria-valuemax]="aria()['aria-valuemax']" [attr.aria-valuenow]="aria()['aria-valuenow']" [attr.aria-valuetext]="aria()['aria-valuetext']">@if (steps()) {@for (on of segs(); track $index) {<i [class.on]="on"></i>}} @else {<i [style.--p]="indeterminate() ? null : width()"></i>}</div>`,
})
export class Progress {
  /** 標籤：寫在條的左上方 */
  readonly label = input.required<string>();
  readonly value = input<number>();
  readonly max = input<number>();
  /** 分段：value＝完成幾段 */
  readonly steps = input<number>();
  readonly indeterminate = input(false);
  /** 標籤右邊的文字（預設：百分比；不確定時「處理中」） */
  readonly detail = input<string>();
  /** 報讀用的完整句（例：3／5 個檔案） */
  readonly valueText = input<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  /** ok＝完成、bad＝失敗（一定要配文字） */
  readonly tone = input<ProgressTone>();

  private readonly s = computed<ProgressState>(() => ({ value: this.value(), max: this.max(), steps: this.steps(), indeterminate: this.indeterminate(), detail: this.detail(), valueText: this.valueText() }));
  protected readonly cls = computed(() => progressClass(this.size(), this.tone()));
  protected readonly trackCls = computed(() => progressTrackClass(this.s()));
  protected readonly detailText = computed(() => progressDetail(this.s()));
  protected readonly width = computed(() => progressWidth(this.s()));
  protected readonly segs = computed(() => progressSteps(this.s()));
  protected readonly aria = computed(() => progressAria(this.label(), this.s()));
}

/**
 * 圓環進度：空間小、放在卡片角落時用；中間寫百分比或 detail。
 *   <span ccProgressRing label="同步進度" [value]="72" size="lg"></span>
 */
@Component({
  selector: '[ccProgressRing]',
  host: {
    '[class]': 'cls()', role: 'progressbar', '[style.--p]': 'p()',
    '[attr.aria-label]': 'label()', '[attr.aria-valuemin]': 'aria()["aria-valuemin"]', '[attr.aria-valuemax]': 'aria()["aria-valuemax"]', '[attr.aria-valuenow]': 'aria()["aria-valuenow"]', '[attr.aria-valuetext]': 'aria()["aria-valuetext"]',
  },
  template: `{{ text() }}`,
})
export class ProgressRing {
  /** 報讀用名稱（預設「進度」） */
  readonly label = input('進度');
  readonly value = input<number>();
  readonly max = input<number>();
  readonly indeterminate = input(false);
  readonly detail = input<string>();
  readonly valueText = input<string>();
  readonly size = input<'md' | 'lg'>('md');
  readonly tone = input<ProgressTone>();

  private readonly s = computed<ProgressState>(() => ({ value: this.value(), max: this.max(), indeterminate: this.indeterminate(), detail: this.detail(), valueText: this.valueText() }));
  protected readonly cls = computed(() => ringClass(this.size(), this.tone(), this.indeterminate()));
  protected readonly text = computed(() => ringText(this.s()));
  protected readonly p = computed(() => ringP(this.s()) ?? null);
  protected readonly aria = computed(() => progressAria(this.label(), this.s()));
}

/**
 * 載入中：不知道要多久的等待。顏色跟著文字。有 text 時轉圈不讀出、文字 role="status"。
 *   <span ccSpinner size="lg"></span>　<span ccSpinner text="正在同步 3 筆資料…"></span>
 */
@Component({
  selector: '[ccSpinner]',
  host: { '[class]': 'text() ? "spn-t" : cls()', role: 'status', '[attr.aria-label]': 'text() ? null : label()' },
  template: `@if (text()) {<span [class]="cls()" aria-hidden="true"></span>{{ text() }}}`,
})
export class Spinner {
  readonly size = input<SpinnerSize>('md');
  /** 沒有文字時的報讀名稱（預設「載入中」） */
  readonly label = input(SPINNER_LABEL);
  /** 旁邊的文字 */
  readonly text = input<string>();
  protected readonly cls = computed(() => spinnerClass(this.size()));
}

/**
 * 區域重新載入：已有內容重新抓資料時蓋上半透明＋轉圈（160ms 後才出現），並擋住操作；第一次載入改用骨架。
 *   <div ccBusy [busy]="loading" label="本月工單" text="更新中">…</div>
 */
@Component({
  selector: '[ccBusy]',
  host: { class: 'busy', '[attr.aria-label]': 'label() ?? null', '[attr.aria-busy]': 'busy() ? "true" : null', '[attr.inert]': 'busy() ? "" : null' },
  template: `<ng-content />@if (text()) {<span class="busy-l" role="status"><span class="spn" aria-hidden="true"></span>{{ text() }}</span>}`,
})
export class Busy {
  readonly busy = input(false);
  /** 區塊名稱（報讀用） */
  readonly label = input<string>();
  /** 帶文字：轉圈＋文字放在浮起的小膠囊，例：更新中 */
  readonly text = input<string>();
}
