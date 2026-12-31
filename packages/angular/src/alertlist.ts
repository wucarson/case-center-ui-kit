import { afterRenderEffect, booleanAttribute, Component, DestroyRef, ElementRef, inject, input, output, signal, untracked } from '@angular/core';
import { ALERT_ACK, ALERT_UP, AlertListControl, alertAckLabel, alertClass, alertListClass, alertMark, alertMeta, alertStateText, newAlertsText, sortAlerts, type AlertItem } from '@wucarson/amoebic-core/alertlist';
import { AlertSound } from '@wucarson/amoebic-core/sound';
import { STATUS_WORD, statusMarkClass } from '@wucarson/amoebic-core/statusgrid';
import { SvgPath } from './icon';

export type { AlertItem };

/**
 * 告警清單：未確認在前，確認後變安靜；新告警不打斷正在看的位置。規則在 core/alertlist.ts。
 *   <div ccAlertList label="即時告警" [items]="alerts" (acknowledge)="ack($event)" (new)="notify($event)"></div>
 */
@Component({
  selector: '[ccAlertList]',
  imports: [SvgPath],
  host: { class: 'alm-w' },
  template: `@if (pending() > 0) {<button type="button" class="alm-new" (click)="toTop()"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="up"></svg>{{ newText(pending()) }}</button>}<ul [class]="listCls(size())" [attr.aria-label]="label()">@for (a of sorted(items()); track a.id) {<li [class]="cls(a)" [attr.data-k]="a.id"><span class="alm-m"><i [class]="markCls(mark(a))" aria-hidden="true"></i><span class="sr-t">{{ word[a.level] }}</span></span><div class="alm-b"><b>{{ a.title }}@if ((a.count ?? 1) > 1) {<span class="alm-x"><span aria-hidden="true">×{{ a.count }}</span><span class="sr-t">重複 {{ a.count }} 次</span></span>}</b><small>@for (x of meta(a); track $index) {<span>{{ x }}</span>}</small></div><span class="alm-t">{{ a.time }}</span><span class="alm-a">@if (a.ackedBy) {{{ stateText(a) }}} @else {<button type="button" class="b2" data-ack="" [attr.aria-label]="ackLabel(a)" (click)="acknowledge.emit(a)">{{ ackText }}</button>}</span></li>}</ul><span class="sr-t" role="status"></span>`,
})
export class AlertList {
  /** 清單名稱（讀屏），例：即時告警 */
  readonly label = input.required<string>();
  readonly items = input.required<AlertItem[]>();
  /** sm：單行（大螢幕一次看更多筆） */
  readonly size = input<'sm' | 'md'>('md');
  /** 新告警響一次（預設關閉）；音量與音色由 ccSoundToggle 設定 */
  readonly sound = input(false, { transform: booleanAttribute });
  /** 還有異常沒確認時，每隔幾分鐘再響一次；0＝不重複（預設） */
  readonly soundRepeat = input(0);
  /** 按「確認」：由你更新這一筆的 ackedBy */
  readonly acknowledge = output<AlertItem>();
  /** 有新告警進來（例：播放音效、送通知） */
  readonly new = output<AlertItem[]>();
  protected readonly pending = signal(0);
  protected readonly up = ALERT_UP;
  protected readonly ackText = ALERT_ACK;
  protected readonly word = STATUS_WORD;
  protected readonly newText = newAlertsText;
  protected readonly listCls = alertListClass;
  protected readonly sorted = sortAlerts;
  protected readonly cls = alertClass;
  protected readonly mark = alertMark;
  protected readonly markCls = statusMarkClass;
  protected readonly meta = alertMeta;
  protected readonly stateText = alertStateText;
  protected readonly ackLabel = alertAckLabel;
  private ctl?: AlertListControl;
  private bell?: AlertSound;
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect(() => {
      const items = this.items();
      this.ctl ??= new AlertListControl(el, { pending: (n) => this.pending.set(n), fresh: (l) => this.new.emit(l) });
      untracked(() => this.ctl!.update(items));
    });
    afterRenderEffect(() => { (this.bell ??= new AlertSound()).update(this.items(), this.sound(), this.soundRepeat()); });
    inject(DestroyRef).onDestroy(() => { this.ctl?.destroy(); this.bell?.destroy(); });
  }
  protected toTop() { this.ctl?.toTop(); }
}
