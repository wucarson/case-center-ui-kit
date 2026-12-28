import { Component, signal } from '@angular/core';
import { AlertList, RefreshStatus, StatusGrid } from '@wucarson/amoebic-angular';
import { LIVE_START, exposeLive, liveLog } from '../../shared/live';

/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
@Component({
  selector: 'cc-demo',
  imports: [AlertList, RefreshStatus, StatusGrid],
  template: `@let r = s().refresh; <main style="padding:var(--layout-gap);display:grid;gap:var(--layout-gap);width:640px">
    <div ccRefreshStatus [updatedAt]="r.updatedAt" [staleAfter]="r.staleAfter" [loading]="r.loading" [online]="r.online" [paused]="r.paused" [retryAt]="r.retryAt" (retry)="log('retry')" (resume)="log('resume')"></div>
    <div ccStatusGrid label="設備" [items]="s().grid" [selected]="sel()" (select)="sel.set($event.id); log('select ' + $event.id)" (filterChange)="log('filter ' + $event)"></div>
    <div id="box" tabindex="0" aria-label="告警" style="height:240px;overflow:auto"><div ccAlertList label="即時告警" [items]="s().alerts" (new)="onNew($event)" (acknowledge)="ack($event)"></div></div>
  </main>`,
})
export class LiveDemo {
  protected readonly s = signal<any>(LIVE_START);
  protected readonly sel = signal<string | null>(null);
  protected readonly log = liveLog;
  constructor() { exposeLive((n) => this.s.update((o) => ({ ...o, ...n }))); }
  protected onNew(l: { id: string }[]) { liveLog('new ' + l.map((a) => a.id)); }
  protected ack(a: { id: string }) { liveLog('ack ' + a.id); this.s.update((o) => ({ ...o, alerts: o.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) })); }
}
