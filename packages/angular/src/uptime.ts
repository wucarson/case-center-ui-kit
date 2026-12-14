import { booleanAttribute, Component, ElementRef, input, viewChild } from '@angular/core';
import { uptimeClass, uptimeDayClass, uptimeDayText, uptimeLabel, type UptimeDay } from '@wucarson/amoebic-core/uptime';
import { cellTipHandlers } from './celltip';

export type { UptimeDay };

/**
 * 運作狀況條：一天一根，滑過顯示那天的狀況。規則在 core/uptime.ts。
 *   <div ccUptime label="官網 API" summary="可用率 99.92%・目前正常" [days]="days"></div>
 */
@Component({
  selector: '[ccUptime]',
  host: { class: 'upt-w' },
  template: `<div class="upt-h"><b>{{ label() }}</b><span>{{ summary() }}</span></div><ol #ol [class]="olCls(size())" [attr.aria-label]="olLabel(label(), days().length)" (mouseover)="tip.over($event)" (mouseleave)="tip.leave()">@for (d of days(); track $index) {<li [class]="dayCls(d) ?? ''"><span class="sr-t">{{ dayText(d) }}</span></li>}</ol>@if (showRange()) {<div class="upt-f" aria-hidden="true"><span>{{ days().length }} 天前</span><span>今天</span></div>}<span #tt class="tt fix" aria-hidden="true"></span>`,
})
export class Uptime {
  /** 服務名稱 */
  readonly label = input.required<string>();
  /** 由舊到新，一天一筆 */
  readonly days = input.required<UptimeDay[]>();
  /** 文字摘要（例：可用率 99.92%・目前正常） */
  readonly summary = input.required<string>();
  /** sm：放在表格列裡（高 16px） */
  readonly size = input<'sm' | 'md'>('md');
  /** 顯示頭尾日期 */
  readonly showRange = input(true, { transform: booleanAttribute });
  private readonly ol = viewChild.required<ElementRef<HTMLElement>>('ol');
  private readonly tt = viewChild.required<ElementRef<HTMLElement>>('tt');
  protected readonly tip = cellTipHandlers(this.ol, this.tt);
  protected readonly olCls = uptimeClass;
  protected readonly olLabel = uptimeLabel;
  protected readonly dayCls = uptimeDayClass;
  protected readonly dayText = uptimeDayText;
}
