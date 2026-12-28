import { useEffect, useState } from 'react';
import { AlertList, RefreshStatus, StatusGrid } from '@wucarson/amoebic-react';
import { LIVE_START, exposeLive, liveLog } from '../../shared/live';

/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
export function LiveDemo() {
  const [s, setS] = useState<any>(LIVE_START), [sel, setSel] = useState<string | null>(null);
  useEffect(() => exposeLive((n) => setS((o: any) => ({ ...o, ...n }))), []);
  return (
    <main style={{ padding: 'var(--layout-gap)', display: 'grid', gap: 'var(--layout-gap)', width: 640 }}>
      <RefreshStatus {...s.refresh} onRetry={() => liveLog('retry')} onResume={() => liveLog('resume')} />
      <StatusGrid label="設備" items={s.grid} selected={sel} onSelect={(i) => { setSel(i.id); liveLog('select ' + i.id); }} onFilterChange={(f) => liveLog('filter ' + f)} />
      <div id="box" tabIndex={0} aria-label="告警" style={{ height: 240, overflow: 'auto' }}><AlertList label="即時告警" items={s.alerts} onNew={(l) => liveLog('new ' + l.map((a) => a.id))} onAcknowledge={(a) => { liveLog('ack ' + a.id); setS((o: any) => ({ ...o, alerts: o.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) })); }} /></div>
    </main>
  );
}
