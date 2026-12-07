import { useState } from 'react';
import { Button, DetailTabs, StatusBadge, Timeline } from '@wucarson/amoebic-react';
import { DETAIL } from '../../../shared/pages';

/** 詳情頁：名稱＋狀態＋唯一主要操作 → 摘要 → 頁籤 → 內容區塊。 */
export default function DetailPage() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="ly-page" data-layout="detail-page">
      <header className="ly-head">
        <h1>{DETAIL.id} {DETAIL.name}</h1>
        <StatusBadge label={DETAIL.status} tone={DETAIL.tone} appearance="outline" />
        <div className="ly-tools"><Button variant="outline">更多</Button><Button>編輯</Button></div>
      </header>
      <dl className="ly-summary">
        {DETAIL.summary.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <nav className="ly-tabs" aria-label="內容分區"><DetailTabs tabs={DETAIL.tabs} value={tab} onChange={setTab} /></nav>
      <section className="ly-body">
        <section className="ly-panel" aria-labelledby="history-h">
          <h2 id="history-h">歷程</h2>
          <Timeline items={DETAIL.history} aria-label="案件歷程" />
        </section>
      </section>
    </div>
  );
}
