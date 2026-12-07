// @layout dashboard
// 不符合 UX 的儀表板（套件元件）：兩個 h1、數字卡在圖表下方
import { SegmentedBar, StatRow } from '@wucarson/amoebic-react';

export default function SalesDashboard() {
  return (
    <main>
      <h1>業績</h1> {/* @expect layout:page-title */}
      <canvas aria-label="業績趨勢" /> {/* @expect layout:kpi-first */}
      <StatRow items={[{ label: '本月業績', value: 120 }]} />
      <h1>本月</h1>
      <SegmentedBar items={[{ label: '新客', value: 3 }]} />
    </main>
  );
}
