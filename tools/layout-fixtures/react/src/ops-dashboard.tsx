// @layout dashboard
// 用套件版型的儀表板：數字卡直接放在頁面上，沒有包在 .ly-kpi
import { BarChart, StatRow } from '@wucarson/amoebic-react';

export default function OpsDashboard() {
  return (
    <div className="ly-page" data-layout="dashboard">
      <header className="ly-head"><h1>營運</h1></header>
      <section className="ly-body">
        <StatRow items={[{ label: '進行中', value: 42 }]} /> {/* @expect layout:kpi-same-level */}
        <section className="ly-panel"><h2>趨勢</h2><BarChart data={[]} /></section>
      </section>
    </div>
  );
}
