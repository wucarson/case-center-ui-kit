import { Component, DestroyRef, ElementRef, booleanAttribute, computed, inject, input, model, output, signal, viewChild } from '@angular/core';
import { atMax, atMin, formatNum, holdRepeat, numButtonClass, numClass, numKey, numStyle, numValueText, parseNum, snapNum, type NumSize } from '@wucarson/amoebic-core/number';
import { FormBridge } from './form';
import { Icon } from './icon';

/**
 * 數字輸入：減、加按鈕夾著數字；長按連續加減，到上下限按鈕停用；上下鍵、PageUp／Down、Home／End。規則在 core/number.ts。
 *   <div ccNumberInput label="更新頻率" [(value)]="sec" [min]="5" [max]="300" [step]="5" unit="秒"></div>
 * 也可用 ngModel、formControl。
 */
@Component({
  selector: '[ccNumberInput]',
  imports: [Icon],
  hostDirectives: [FormBridge],
  host: { '[class]': 'cls()', '[style.--num-w]': 'numW()' },
  template: `<button type="button" [class]="btnCls('dec')" tabindex="-1" aria-label="減少" [disabled]="off() || atMin(value(), range())" (pointerdown)="down(-1, $event)" (pointerup)="up()" (pointerleave)="up()" (pointercancel)="up()"><svg ccIcon="dash"></svg></button><label class="num-f"><input #inp type="text" inputmode="decimal" role="spinbutton" autocomplete="off" [attr.id]="inputId() ?? null" [attr.name]="name() ?? null" [value]="draft() ?? fmt(value(), step())" [attr.aria-label]="label()" [attr.aria-valuemin]="min() ?? null" [attr.aria-valuemax]="max() ?? null" [attr.aria-valuenow]="value()" [attr.aria-valuetext]="valueText() ?? null" [attr.aria-invalid]="bad() ? 'true' : null" [disabled]="dis()" [readOnly]="readonly()" [attr.data-step]="step()" (input)="draft.set($any($event.target).value)" (keydown)="onKey($event)" (blur)="commit()">@if (unit()) {<span class="num-u">{{ unit() }}</span>}</label><button type="button" [class]="btnCls('inc')" tabindex="-1" aria-label="增加" [disabled]="off() || atMax(value(), range())" (pointerdown)="down(1, $event)" (pointerup)="up()" (pointerleave)="up()" (pointercancel)="up()"><svg ccIcon="plus"></svg></button>`,
})
export class NumberInput {
  readonly value = model(0);
  readonly min = input<number>();
  readonly max = input<number>();
  /** 間距（也決定小數位數，例：0.5） */
  readonly step = input(1);
  /** 單位，放數字右邊，例：秒、%、kW */
  readonly unit = input<string>();
  /** 欄位名稱（讀屏）；放在 ccFormField 裡也要給 */
  readonly label = input.required<string>();
  readonly size = input<NumSize>('md');
  /** 欄位寬度（字元數），預設 4 */
  readonly width = input<number>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly inputId = input<string>();
  readonly name = input<string>();
  readonly blurred = output<void>();
  /** 輸入的數字超出範圍或沒對齊間距、被自動調整（raw＝輸入的，value＝調整後的） */
  readonly adjusted = output<{ raw: number; value: number }>();
  protected readonly form = inject<FormBridge<number>>(FormBridge).attach(this.value, 0);
  protected readonly draft = signal<string | null>(null);
  private readonly press = signal<'dec' | 'inc' | null>(null);
  private readonly inp = viewChild.required<ElementRef<HTMLInputElement>>('inp');
  private stop: (() => void) | null = null;
  protected readonly atMin = atMin;
  protected readonly atMax = atMax;
  protected readonly fmt = formatNum;
  protected readonly range = computed(() => ({ min: this.min(), max: this.max(), step: this.step() }));
  protected readonly dis = computed(() => this.disabled() || this.form.disabled());
  protected readonly bad = computed(() => this.invalid() || this.form.invalid());
  protected readonly off = computed(() => this.dis() || this.readonly());
  protected readonly cls = computed(() => numClass({ size: this.size(), invalid: this.bad(), disabled: this.dis(), readOnly: this.readonly() }));
  protected readonly numW = computed(() => numStyle(this.width())['--num-w'] ?? null);
  protected readonly valueText = computed(() => numValueText(this.value(), this.step(), this.unit()));
  constructor() { inject(DestroyRef).onDestroy(() => this.stop?.()); }
  protected btnCls(k: 'dec' | 'inc') { return numButtonClass(k, this.press() === k); }
  // 值沒變時 [value] 綁定不會更新畫面：直接把輸入框改回格式化後的值（例：亂打的字）
  private set(n: number) { if (n !== this.value()) this.value.set(n); this.inp().nativeElement.value = formatNum(n, this.step()); }
  protected commit() {
    const d = this.draft();
    if (d !== null) {
      const x = parseNum(d), n = snapNum(x ?? this.value(), this.range());
      this.draft.set(null); this.set(n);
      if (x !== null && x !== n) this.adjusted.emit({ raw: x, value: n });
    }
    this.blurred.emit();
  }
  protected onKey(e: KeyboardEvent) {
    if (e.key === 'Enter') { this.commit(); return; }
    if (this.readonly()) return;
    const d = this.draft();
    const n = numKey(e.key, d !== null ? parseNum(d) ?? this.value() : this.value(), this.range());
    if (n == null) return;
    e.preventDefault();
    this.draft.set(null);
    this.set(n);
  }
  protected down(dir: -1 | 1, e: PointerEvent) {
    if (this.off() || e.button !== 0 || (e.currentTarget as HTMLButtonElement).disabled) return;
    e.preventDefault();
    this.inp().nativeElement.focus({ preventScroll: true });
    const d = this.draft();
    if (d !== null) { this.draft.set(null); this.set(snapNum(parseNum(d) ?? this.value(), this.range())); }
    this.stop?.();
    this.press.set(dir < 0 ? 'dec' : 'inc');
    this.stop = holdRepeat(() => { const n = snapNum(this.value() + dir * this.step(), this.range()); if (n === this.value()) return false; this.set(n); return true; }, () => this.press.set(null));
  }
  protected up() { this.stop?.(); this.stop = null; }
}
