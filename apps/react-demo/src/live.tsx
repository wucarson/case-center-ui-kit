import { useEffect, useState } from 'react';
import { AccountMenu, AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, SoundToggle, StatusGrid } from '@wucarson/amoebic-react';
import { LIVE_LANGS, LIVE_CODE, LIVE_SECS, LIVE_START, LIVE_TOC, exposeLive, liveItems, liveFiles, liveLog } from '../../shared/live';

const items = liveItems();
/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
export function LiveDemo() {
  const [s, setS] = useState<any>(LIVE_START), [sel, setSel] = useState<string | null>(null);
  useEffect(() => exposeLive((n) => setS((o: any) => ({ ...o, ...n }))), []);
  return (
    <main style={{ padding: 'var(--layout-gap)', display: 'grid', gap: 'var(--layout-gap)', width: 'min(640px, 100%)' }}>
      <header className="ly-top"><div className="ly-top-end"><button type="button" className="b2 ico gh ly-top-lang" aria-label="語言" /><button type="button" className="b2 ico gh ly-top-theme" aria-label="深淺色" /><SoundToggle className="ly-top-snd" />
        <AccountMenu name="王小明" role="專案經理" items={items} sound dark={s.dark} onDarkChange={(v) => { liveLog('dark ' + v); setS((o: any) => ({ ...o, dark: v })); }} languages={LIVE_LANGS} language={s.language} onLanguageChange={(v) => { liveLog('lang ' + v); setS((o: any) => ({ ...o, language: v })); }} /></div></header>
      <RefreshStatus {...s.refresh} onRetry={() => liveLog('retry')} onResume={() => liveLog('resume')} />
      <StatusGrid label="設備" items={s.grid} selected={sel} onSelect={(i) => { setSel(i.id); liveLog('select ' + i.id); }} onFilterChange={(f) => liveLog('filter ' + f)} />
      <div id="box" tabIndex={0} aria-label="告警" style={{ height: 240, overflow: 'auto' }}><AlertList label="即時告警" items={s.alerts} sound={s.sound} soundRepeat={s.soundRepeat} onNew={(l) => liveLog('new ' + l.map((a) => a.id))} onAcknowledge={(a) => { liveLog('ack ' + a.id); setS((o: any) => ({ ...o, alerts: o.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) })); }} /></div>
      <Card title="日報" selectable onSelectedChange={(v) => liveLog('card ' + v)} />
      <Card title="案場" href="#site" onNavigate={(e) => { e.preventDefault(); liveLog('open'); }}>整張可點</Card>
      <Link onClick={() => liveLog('undo')}>復原</Link>
      <FileList items={s.files} actions={['remove', 'retry']} onAction={(a, f) => { liveLog(a + ' ' + f.id); setS((o: any) => ({ ...o, files: liveFiles(o.files, a, f.id) })); }} />
      <CodeBlock title="a.ts" lineNumbers code={LIVE_CODE} onCopy={(ok) => liveLog('copy ' + ok)} />
      <Toc items={LIVE_TOC} onActiveChange={(id) => liveLog('toc ' + id)} />
      <div id="doc" style={{ height: 200, overflow: 'auto' }}>{LIVE_SECS.map((id) => <h3 key={id} id={id} style={{ height: 160, margin: 0 }}>{id}</h3>)}</div>
      <Pager prev={{ href: '#p', title: '前' }} next={{ href: '#n', title: '後' }} onNavigate={(d, e) => { e.preventDefault(); liveLog('page ' + d); }} />
    </main>
  );
}
