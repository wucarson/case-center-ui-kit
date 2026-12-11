import { BarChart, LineChart, PieChart, StackedChart, StatRow } from '@wucarson/amoebic-react';
import { CHART } from '../../../shared/pages';

/** 圖表範例：四種圖表放在卡片裡，戰情室情境。 */
export default function Charts() {
  return (
    <div className="ly-page" data-layout="dashboard">
      <header className="ly-head"><h1>圖表</h1></header>
      <section className="ly-kpi" aria-label="重點數字"><StatRow items={CHART.stats} /></section>
      <section className="ly-body">
        <section className="ly-panel ly-wide" aria-labelledby="ch-line"><h2 id="ch-line">告警趨勢</h2><LineChart label="每月告警數" labels={CHART.months} series={CHART.trend} unit="件" /></section>
        <section className="ly-panel" aria-labelledby="ch-pie"><h2 id="ch-pie">告警類型</h2><PieChart label="告警類型佔比" items={CHART.kinds} unit="件" totalLabel="本月告警" /></section>
        <section className="ly-panel ly-wide" aria-labelledby="ch-stk"><h2 id="ch-stk">各區告警</h2><StackedChart label="各區告警依等級" labels={CHART.areas} series={CHART.levels} unit="件" /></section>
        <section className="ly-panel" aria-labelledby="ch-bar"><h2 id="ch-bar">本週告警</h2><BarChart label="本週每日告警數" items={CHART.week} unit="件" /></section>
      </section>
    </div>
  );
}
