import { Component, computed, DestroyRef, effect, inject, input, output, signal } from '@angular/core';
import { countdownClass, countdownISO, countdownParts, remainingSeconds, type CountdownVariant } from '@wucarson/amoebic-core/countdown';
import { Odometer } from './odometer';

/**
 * 倒數：每秒更新，數字用跳動數字滾過去。規則在 core/countdown.ts。
 *   <time ccCountdown to="2026-12-20T09:00:00+08:00" variant="tiles" (end)="reload()"></time>
 */
@Component({
  selector: 'time[ccCountdown]',
  imports: [Odometer],
  host: { '[class]': 'cls()', '[attr.datetime]': 'iso()' },
  template: `@for (p of parts(); track p.key) {<span class="cd-u"><b class="cd-v"><span ccOdometer [value]="p.value"></span></b><small class="cd-l">{{ p.label }}</small></span>}`,
})
export class Countdown {
  /** 目標時間 */
  readonly to = input<string | number | Date>();
  /** 直接給剩餘秒數（不會自己倒數；展示、測試用） */
  readonly remaining = input<number>();
  /** 顯示哪些單位：d h m s */
  readonly units = input('dhms');
  readonly variant = input<CountdownVariant>('default');
  /** 剩下幾秒內變琥珀色 */
  readonly warnWithin = input<number>();
  readonly end = output<void>();
  private readonly now = signal(Date.now());
  protected readonly sec = computed(() => { const r = this.remaining(), to = this.to(); return r ?? (to != null ? remainingSeconds(to, this.now()) : 0); });
  protected readonly cls = computed(() => { const w = this.warnWithin(); return countdownClass(this.variant(), w != null && this.sec() <= w, this.sec() <= 0); });
  protected readonly iso = computed(() => countdownISO(this.sec()));
  protected readonly parts = computed(() => countdownParts(this.sec(), this.units(), this.variant() === 'inline'));
  constructor() {
    const t = setInterval(() => { if (this.remaining() == null && this.to() != null) this.now.set(Date.now()); }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(t));
    let was = 1;
    effect(() => { const s = this.sec(); if (s <= 0 && was > 0) this.end.emit(); was = s; });
  }
}
