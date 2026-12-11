import { Gauge, Meter, Sparkline, StatTrend } from '@wucarson/amoebic-react';
import { MEASURE as M } from '../../../shared/pages';

/** 量測範例：趨勢統計卡、儀表、量表、迷你趨勢線，戰情室情境。平常只用主色，跨過門檻才換色。 */
export default function Measure() {
  return (
    <div className="ly-page" data-layout="dashboard">
      <header className="ly-head"><h1>量測</h1></header>
      <section className="ly-kpi" aria-label="重點數字"><StatTrend items={M.stats} /></section>
      <section className="ly-body">
        <section className="ly-panel ly-wide" aria-labelledby="ms-gg"><h2 id="ms-gg">即時負載</h2><div className="gauges">{M.gauges.map((g) => <Gauge key={g.label} {...g} />)}</div></section>
        <section className="ly-panel" aria-labelledby="ms-mt"><h2 id="ms-mt">使用量</h2><div className="mts">{M.meters.map((m) => <Meter key={m.label} {...m} />)}<Meter {...M.blocks} /><Meter {...M.signal} /></div></section>
        <section className="ly-panel ly-wide" aria-labelledby="ms-sp"><h2 id="ms-sp">各區負載・近 24 小時</h2>
          <div className="spl">
            {M.loads.map((l) => { const v = l.values[l.values.length - 1]; return (
              <div key={l.label} className={v >= M.threshold ? 'spr hi' : 'spr'}><span>{l.label}</span><Sparkline values={l.values} min={40} max={92} threshold={M.threshold} /><b className="num">{v}%</b></div>
            ); })}
          </div>
        </section>
      </section>
    </div>
  );
}
