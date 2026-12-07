import { useState } from 'react';
import { ListItem, PeriodPicker, SegmentedBar, StatRow, type PeriodPickerProps } from '@wucarson/amoebic-react';
import { NOTICES, SEGMENTS, STATS, TODAY } from '../../../shared/pages';

/** 儀表板：標題＋期間（影響整頁）→ 3–5 個重點數字 → 圖表與待處理清單。 */
export default function Dashboard() {
  const [period, setPeriod] = useState<NonNullable<PeriodPickerProps['value']>>('month');
  return (
    <div className="ly-page" data-layout="dashboard">
      <header className="ly-head">
        <h1>營運總覽</h1>
        <div className="ly-tools"><PeriodPicker value={period} onChange={setPeriod} today={TODAY} /></div>
      </header>
      <section className="ly-kpi" aria-label="重點數字"><StatRow items={STATS} /></section>
      <section className="ly-body">
        <section className="ly-panel ly-wide" aria-labelledby="seg-h"><h2 id="seg-h">工單狀態</h2><SegmentedBar segments={SEGMENTS} unit="件工單" /></section>
        <section className="ly-panel" aria-labelledby="due-h">
          <h2 id="due-h">需要處理</h2>
          <ul className="lst">{NOTICES.map((n) => <ListItem key={n.id} heading={n.heading} time={n.time} icon={n.icon} tone={n.tone} unread={n.unread} href={'#notice-' + n.id} />)}</ul>
        </section>
      </section>
    </div>
  );
}
