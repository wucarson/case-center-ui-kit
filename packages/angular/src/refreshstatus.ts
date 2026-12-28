import { afterNextRender, booleanAttribute, Component, computed, DestroyRef, effect, ElementRef, inject, input, output, signal, untracked } from '@angular/core';
import { REFRESH_ACTION, REFRESH_PAUSE, ageSeconds, refreshAnnounce, refreshClass, refreshMark, refreshSettled, refreshState, refreshText, untilSeconds, type Moment, type RefreshState } from '@wucarson/amoebic-core/refreshstatus';
import { statusMarkClass } from '@wucarson/amoebic-core/statusgrid';
import { SvgPath } from './icon';

/**
 * 自動更新指示：資料多久前更新、是否還連著。規則在 core/refreshstatus.ts。
 *   <div ccRefreshStatus [updatedAt]="updatedAt" [staleAfter]="120" [loading]="loading" [online]="online" [retryAt]="retryAt" (retry)="reload()"></div>
 */
@Component({
  selector: '[ccRefreshStatus]',
  imports: [SvgPath],
  host: { '[class]': 'cls()', tabindex: '-1' },
  template: `<span class="frs-i">@if (st() === 'busy') {<i class="spn sm" aria-hidden="true"></i>} @else if (st() === 'paused') {<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="pauseIcon"></svg>} @else {<i [class]="mark()" aria-hidden="true"></i>}</span><span class="frs-c"><span class="frs-t">{{ text() }}</span>@if (act(); as a) {<button type="button" class="frs-b" (click)="press()">{{ a }}</button>}</span><span class="sr-t" role="status">{{ said() }}</span>`,
})
export class RefreshStatus {
  /** 最後更新的時間 */
  readonly updatedAt = input<Moment | null>();
  /** 超過幾秒算太久沒更新 */
  readonly staleAfter = input(120);
  /** 正在更新 */
  readonly loading = input(false, { transform: booleanAttribute });
  /** 是否連著 */
  readonly online = input(true, { transform: booleanAttribute });
  /** 下次自動重試的時間（斷線時顯示倒數） */
  readonly retryAt = input<Moment | null>();
  readonly paused = input(false, { transform: booleanAttribute });
  /** 直接給幾秒前（不會自己計時；展示、測試用） */
  readonly age = input<number>();
  /** 直接給幾秒後重試（不會自己倒數；展示、測試用） */
  readonly retryIn = input<number>();
  /** 按「立即更新」「立即重試」 */
  readonly retry = output<void>();
  /** 按「繼續」 */
  readonly resume = output<void>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly now = signal(Date.now());
  private readonly o = computed(() => ({ age: this.age() ?? ageSeconds(this.updatedAt(), this.now()), staleAfter: this.staleAfter(), loading: this.loading(), online: this.online(), paused: this.paused(), retryIn: this.retryIn() ?? untilSeconds(this.retryAt(), this.now()) }));
  protected readonly st = computed(() => refreshState(this.o()));
  protected readonly text = computed(() => refreshText(this.o()));
  protected readonly act = computed(() => REFRESH_ACTION[this.st()]);
  protected readonly cls = computed(() => refreshClass(this.st()));
  protected readonly mark = computed(() => statusMarkClass(refreshMark(this.st())));
  protected readonly said = signal('');
  protected readonly pauseIcon = REFRESH_PAUSE;
  constructor() {
    const destroy = inject(DestroyRef);
    let timer: ReturnType<typeof setInterval> | undefined;
    // 換了時間就重新對齊，秒數才會準時跳
    const start = () => { clearInterval(timer); this.now.set(Date.now()); timer = setInterval(() => { if (this.age() == null) this.now.set(Date.now()); }, 1000); };
    afterNextRender(start);
    effect(() => { this.updatedAt(); this.retryAt(); if (timer) untracked(start); });
    destroy.onDestroy(() => clearInterval(timer));
    let prev: RefreshState | null = null;
    effect(() => { const s = this.st(), p = prev ?? s, t = refreshAnnounce(p, s, untracked(this.text)); prev = refreshSettled(p, s); if (t) this.said.set(t); });
  }
  /** 按了之後按鈕會消失：焦點先移到整個元件，不會掉回頁首 */
  protected press() { this.el.focus({ preventScroll: true }); if (this.st() === 'paused') this.resume.emit(); else this.retry.emit(); }
}
