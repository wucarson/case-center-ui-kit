import { Component, signal } from '@angular/core';
import { AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, StatusGrid } from '@wucarson/amoebic-angular';
import { LIVE_CODE, LIVE_SECS, LIVE_START, LIVE_TOC, exposeLive, liveFiles, liveLog } from '../../shared/live';

/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
@Component({
  selector: 'cc-demo',
  imports: [AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, StatusGrid],
  template: `@let r = s().refresh; <main style="padding:var(--layout-gap);display:grid;gap:var(--layout-gap);width:640px">
    <div ccRefreshStatus [updatedAt]="r.updatedAt" [staleAfter]="r.staleAfter" [loading]="r.loading" [online]="r.online" [paused]="r.paused" [retryAt]="r.retryAt" (retry)="log('retry')" (resume)="log('resume')"></div>
    <div ccStatusGrid label="設備" [items]="s().grid" [selected]="sel()" (select)="sel.set($event.id); log('select ' + $event.id)" (filterChange)="log('filter ' + $event)"></div>
    <div id="box" tabindex="0" aria-label="告警" style="height:240px;overflow:auto"><div ccAlertList label="即時告警" [items]="s().alerts" (new)="onNew($event)" (acknowledge)="ack($event)"></div></div>
    <label ccCard title="日報" selectable (selectedChange)="log('card ' + $event)"></label>
    <article ccCard title="案場" href="#site" (navigate)="$event.preventDefault(); log('open')">整張可點</article>
    <div><button ccLink (click)="log('undo')">復原</button></div>
    <ul ccFileList [items]="s().files" [actions]="['remove', 'retry']" (action)="file($event)"></ul>
    <div ccCodeBlock title="a.ts" lineNumbers [code]="code" (copied)="log('copy ' + $event)"></div>
    <nav ccToc [items]="toc" (activeChange)="log('toc ' + $event)"></nav>
    <div id="doc" style="height:200px;overflow:auto">@for (id of secs; track id) {<h3 [id]="id" style="height:160px;margin:0">{{ id }}</h3>}</div>
    <nav ccPager [prev]="{ href: '#p', title: '前' }" [next]="{ href: '#n', title: '後' }" (navigate)="$event.event.preventDefault(); log('page ' + $event.direction)"></nav>
  </main>`,
})
export class LiveDemo {
  protected readonly s = signal<any>(LIVE_START);
  protected readonly sel = signal<string | null>(null);
  protected readonly log = liveLog;
  protected readonly toc = LIVE_TOC;
  protected readonly secs = LIVE_SECS;
  protected readonly code = LIVE_CODE;
  protected file(e: { action: string; item: { id: string } }) { liveLog(e.action + ' ' + e.item.id); this.s.update((o) => ({ ...o, files: liveFiles(o.files, e.action, e.item.id) })); }
  constructor() { exposeLive((n) => this.s.update((o) => ({ ...o, ...n }))); }
  protected onNew(l: { id: string }[]) { liveLog('new ' + l.map((a) => a.id)); }
  protected ack(a: { id: string }) { liveLog('ack ' + a.id); this.s.update((o) => ({ ...o, alerts: o.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) })); }
}
