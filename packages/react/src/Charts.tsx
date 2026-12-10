import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import {
  barClass, barKey, barLabel, barMax, barPeak, barStyle, barTitle, chartId, fmtNum, legendStyle, lineGeometry, lineIndexAt, lineKey, lineLabel, lineMax,
  lineTipPos, lineTipValue, pieGradient, pieLabel, pieSlices, pieSliceStyle, pieTotal, stackBarStyle, stackLabel, stackMax, stackSegStyle, stackTotals,
  type ChartItem, type ChartSeries, type LineSeries, type PieItem,
} from '@wucarson/amoebic-core/chart';
import { cx, styleOf } from './util';

export type { ChartItem, ChartSeries, LineSeries, PieItem };
const st = (o: object) => o as CSSProperties;

interface ChartBase {
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** 數值單位，例：件、小時 */
  unit?: string;
  className?: string;
  style?: string | CSSProperties;
}

export interface BarChartProps extends ChartBase {
  /** 3–12 個類別 */
  items: ChartItem[];
  /** 長條的上限；沒給用最大值 */
  max?: number;
}

/** 長條圖：比較各類別的數量，最高的一根用主色；滑過顯示數值。規則在 core/chart.ts。 */
export function BarChart({ label, items, unit = '', max, className, style }: BarChartProps) {
  const m = barMax(items, max), peak = barPeak(items);
  return (
    <div className={cx('chart', className)} style={styleOf(style)}>
      <div className="bars" role="img" aria-label={barLabel(label, items, unit)}>
        {items.map((x, k) => (
          <div key={x.label} className={barClass(k === peak)} style={st(barKey(k))} title={barTitle(x, unit)}>
            <div><i style={st(barStyle(x.value, m))} /></div>{x.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface StackedChartProps extends ChartBase {
  /** 類別（每根長條一個） */
  labels: string[];
  /** 2–4 個系列（每根長條的分段） */
  series: ChartSeries[];
  max?: number;
}

/** 堆疊圖：同時看總量與各系列組成；滑過圖例只看那個系列。規則在 core/chart.ts。 */
export function StackedChart({ label, labels, series, unit = '', max, className, style }: StackedChartProps) {
  const [on, setOn] = useState(-1);
  const m = stackMax(labels, series, max), tot = stackTotals(labels, series);
  return (
    <div className={cx('chart', className)} style={styleOf(style)}>
      <div className="lg" aria-hidden="true" onMouseLeave={() => setOn(-1)}>
        {series.map((s, i) => <span key={s.name} className={on >= 0 && on !== i ? 'off' : undefined} onMouseEnter={() => setOn(i)}><i style={st(legendStyle(i, s.color))} />{s.name}</span>)}
      </div>
      <div className={cx('stk', on >= 0 && 'focus')} role="img" aria-label={stackLabel(label, labels, series, unit)}>
        {labels.map((l, k) => (
          <div key={l} className="stk-c" style={st(barKey(k))}>
            <div className="stk-p"><div className="stk-bar" style={st(stackBarStyle(tot[k], m))}>
              <b className="num">{fmtNum(tot[k])}</b>
              {series.map((s, i) => <i key={s.name} className={on === i ? 'on' : undefined} style={st(stackSegStyle(s, i, k))} />)}
            </div></div>
            <span>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface PieChartProps extends ChartBase {
  /** 2–5 個部分 */
  items: PieItem[];
  /** 中央總數下方的說明，例：總工時 */
  totalLabel?: string;
}

/** 圓餅圖（環狀）：整體的組成比例，中央顯示總數；滑過或聚焦一段，中央改顯示佔比。規則在 core/chart.ts。 */
export function PieChart({ label, items, unit = '', totalLabel = '總計', className, style }: PieChartProps) {
  const [on, setOn] = useState(-1);
  const id = useMemo(() => chartId('pie'), []);
  const slices = useMemo(() => pieSlices(items), [items]);
  const defs = useMemo(() => `<defs>${slices.map((s, k) => pieGradient(id, s, k)).join('')}</defs>`, [slices, id]);
  const pick = (k: number) => () => setOn(k), off = () => setOn(-1);
  return (
    <div className={cx('chart', className)} style={styleOf(style)}>
      <div className={cx('pie', on >= 0 && 'focus')}>
        <div className="pie-c" role="img" aria-label={pieLabel(label, items, unit)}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <g dangerouslySetInnerHTML={{ __html: defs }} />
            {slices.map((s, k) => <path key={k} className={cx('sg', on === k && 'on')} d={s.d} fill={`url(#${id}-${k})`} style={st(pieSliceStyle(s, on === k))} onMouseEnter={pick(k)} onMouseLeave={off} />)}
          </svg>
          <div className="pie-m" aria-hidden="true"><b className="num">{on >= 0 ? slices[on].pct + '%' : fmtNum(pieTotal(items))}</b><small>{on >= 0 ? items[on].label : totalLabel}</small></div>
        </div>
        <div className="pie-l">
          {items.map((x, k) => (
            <div key={x.label} className={cx('pie-r', on === k && 'on')} tabIndex={0} onMouseEnter={pick(k)} onMouseLeave={off} onFocus={pick(k)} onBlur={off}>
              <i style={st(legendStyle(k, slices[k].color))} /><span>{x.label}</span><b>{fmtNum(x.value)}</b><em>{slices[k].pct}%</em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface LineChartProps extends ChartBase {
  /** X 軸標籤（例：月份） */
  labels: string[];
  /** 第一個是主系列（實線＋面積）；第二個是比較用（虛線，例：去年） */
  series: LineSeries[];
  max?: number;
  /** 圖的高度（px），預設 220 */
  height?: number;
}

/** 折線圖：看隨時間的趨勢，可疊一條比較虛線；滑鼠或方向鍵逐點看數值。規則在 core/chart.ts。 */
export function LineChart({ label, labels, series, unit = '', max, height, className, style }: LineChartProps) {
  const box = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [at, setAt] = useState(-1);
  const id = useMemo(() => chartId('lc'), []);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const m = lineMax(series, max);
  const g = useMemo(() => lineGeometry(id, size.w, size.h, labels, series, m), [id, size.w, size.h, labels, series, m]);
  const n = labels.length, main = series[0]?.values ?? [];
  // 提示框量好尺寸後再定位
  const [tipAt, setTipAt] = useState('');
  useLayoutEffect(() => {
    if (at < 0 || !tip.current) return;
    setTipAt(lineTipPos(g.x(at), g.y(main[at] ?? 0), tip.current.offsetWidth, tip.current.offsetHeight, size.w));
  }, [at, g, main, size.w]);
  const move = (e: MouseEvent<HTMLDivElement>) => setAt(lineIndexAt(e.clientX - e.currentTarget.getBoundingClientRect().left, size.w, n));
  const key = (e: KeyboardEvent<HTMLDivElement>) => { const k = lineKey(e.key, at < 0 ? 0 : at, n); if (k !== null) { e.preventDefault(); setAt(k); } };
  const show = at >= 0 && size.w > 0;
  const hs = { ...(styleOf(style) ?? {}), ...(height ? { '--chart-h': height + 'px' } : {}) } as CSSProperties;
  return (
    <div className={cx('chart', className)} style={hs}>
      {series.length > 1 && (
        <div className="lg" aria-hidden="true">
          <span><i className="ln grd" />{series[0].name}</span><span><i className="ln dsh" style={st({ '--c': 'var(--line-strong)' })} />{series[1].name}</span>
        </div>
      )}
      <div ref={box} className={cx('lc', show && 'show')} role="img" aria-label={lineLabel(label, labels, series, unit)} tabIndex={0}
        onMouseMove={move} onMouseLeave={() => setAt(-1)} onFocus={() => setAt((a) => (a < 0 ? n - 1 : a))} onBlur={() => setAt(-1)} onKeyDown={key}>
        <svg aria-hidden="true" viewBox={size.w ? `0 0 ${size.w} ${size.h}` : undefined} dangerouslySetInnerHTML={{ __html: g.svg }} />
        <i className="lc-g" style={show ? { transform: `translateX(${g.x(at)}px)` } : undefined} />
        <i className="lc-d" style={show ? { transform: `translate(${g.x(at)}px, ${g.y(main[at] ?? 0)}px)` } : undefined} />
        <div ref={tip} className="lc-t" aria-hidden="true" style={show ? { transform: tipAt } : undefined}>
          {at >= 0 && <><span>{labels[at]}</span><b className="num">{lineTipValue(main[at] ?? 0, unit)}</b>{series[1] && <small>{series[1].name} {lineTipValue(series[1].values[at] ?? 0, unit)}</small>}</>}
        </div>
      </div>
    </div>
  );
}
