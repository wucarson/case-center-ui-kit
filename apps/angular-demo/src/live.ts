import { Component, signal } from '@angular/core';
import { AccountMenu, AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, SoundToggle, StatusGrid } from '@wucarson/amoebic-angular';
import { LIVE_LANGS, LIVE_CODE, LIVE_SECS, LIVE_START, LIVE_TOC, exposeLive, liveItems, liveFiles, liveLog } from '../../shared/live';

/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
@Component({
  selector: 'cc-demo',
  imports: [AccountMenu, AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, SoundToggle, StatusGrid],
  template: `@let r = s().refresh; <main style="padding:var(--layout-gap);display:grid;gap:var(--layout-gap);width:min(640px,100%)">
    <header class="ly-top"><div class="ly-top-end"><button type="button" class="b2 ico gh ly-top-lang" aria-label="語言"></button><button type="button" class="b2 ico gh ly-top-theme" aria-label="深淺色"></button><div ccSoundToggle class="ly-top-snd"></div>
      <div ccAccountMenu name="王小明" jobTitle="專案經理" [items]="items" sound [dark]="s().dark" (darkChange)="put('dark', $event)" [languages]="langs" [language]="s().language" (languageChange)="put('language', $event)"></div></div></header>
    <div ccRefreshStatus [updatedAt]="r.updatedAt" [staleAfter]="r.staleAfter" [loading]="r.loading" [online]="r.online" [paused]="r.paused" [retryAt]="r.retryAt" (retry)="log('retry')" (resume)="log('resume')"></div>
    <div ccStatusGrid label="設備" [items]="s().grid" [selected]="sel()" (select)="sel.set($event.id); log('select ' + $event.id)" (filterChange)="log('filter ' + $event)"></div>
    <div id="box" tabindex="0" aria-label="告警" style="height:240px;overflow:auto"><div ccAlertList label="即時告警" [items]="s().alerts" [sound]="s().sound" [soundRepeat]="s().soundRepeat" (new)="onNew($event)" (acknowledge)="ack($event)"></div></div>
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
  protected readonly items = liveItems();
  protected readonly langs = LIVE_LANGS;
  protected put(k: string, v: unknown) { liveLog((k === 'dark' ? 'dark ' : 'lang ') + v); this.s.update((o) => ({ ...o, [k]: v })); }
  protected onNew(l: { id: string }[]) { liveLog('new ' + l.map((a) => a.id)); }
  protected ack(a: { id: string }) { liveLog('ack ' + a.id); this.s.update((o) => ({ ...o, alerts: o.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) })); }
}
