import { booleanAttribute, Component, ElementRef, inject, input, model, signal, type OnInit } from '@angular/core';
import { clampSplit, dragSplit, handleClass, handleOrientation, loadSplit, saveSplit, splitClass, splitKey, splitStyle, type SplitDirection } from '@wucarson/amoebic-core/splitter';

let uid = 0;
/**
 * 分隔欄：拖曳中間的把手調整兩欄比例（[(value)]＝第一欄 %）；方向鍵每次 10%。規則在 core/splitter.ts。
 *   <div ccSplitter [(value)]="width" [default]="40" label="調整案件清單寬度"><div ccSplitFirst>…</div><div ccSplitSecond>…</div></div>
 */
@Component({
  selector: '[ccSplitter]',
  host: { '[class]': 'cls()', '[style.--split]': 'pct()' },
  template: `<div class="split-p" [id]="pid"><ng-content select="[ccSplitFirst]" /></div><div [class]="hCls()" role="separator" [attr.tabindex]="disabled() ? -1 : 0" [attr.aria-orientation]="orient()" [attr.aria-valuenow]="round(cur())" [attr.aria-valuemin]="min()" [attr.aria-valuemax]="max()" [attr.aria-label]="label()" [attr.aria-controls]="pid" [attr.aria-disabled]="disabled() ? 'true' : null" (keydown)="onKey($event)" (pointerdown)="onDown($event)" (dblclick)="!disabled() && set(default())"><i></i></div><div class="split-p"><ng-content select="[ccSplitSecond]" /></div>`,
})
export class Splitter implements OnInit {
  /** 第一欄的比例（%）；沒給就用 default（或 persist 存的值） */
  readonly value = model<number>();
  /** 預設比例（也是雙擊、Enter 回到的值） */
  readonly default = input(50);
  readonly min = input(20);
  readonly max = input(80);
  /** 把手的名稱（讀屏），例：調整案件清單寬度 */
  readonly label = input('調整寬度');
  readonly direction = input<SplitDirection>('horizontal');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** 記住比例：存在 localStorage 的名稱 */
  readonly persist = input<string>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly drag = signal(false);
  protected readonly pid = 'cc-split-' + ++uid;
  ngOnInit() { if (this.value() === undefined) this.value.set(loadSplit(this.persist(), this.default())); }
  protected cur() { return this.value() ?? this.default(); }
  protected round = Math.round;
  protected cls() { return splitClass(this.direction(), this.disabled()); }
  protected pct() { return splitStyle(this.cur())['--split']; }
  protected hCls() { return handleClass(this.drag()); }
  protected orient() { return handleOrientation(this.direction()); }
  protected set(n: number) { const c = clampSplit(n, this.min(), this.max()); this.value.set(c); saveSplit(this.persist(), c); }
  protected onKey(e: KeyboardEvent) {
    if (this.disabled()) return;
    const n = splitKey(e.key, this.cur(), { min: this.min(), max: this.max(), def: this.default(), dir: this.direction() });
    if (n == null) return;
    e.preventDefault();
    this.set(n);
  }
  protected onDown(e: PointerEvent) {
    if (this.disabled() || e.button !== 0) return;
    this.drag.set(true);
    dragSplit(e.currentTarget as HTMLElement, this.host.nativeElement, e, { min: this.min(), max: this.max(), dir: this.direction() }, (v) => this.set(v), () => this.drag.set(false));
  }
}
