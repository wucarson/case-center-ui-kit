import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import {
  barClass, barKey, barLabel, barMax, barPeak, barStyle, barTitle, chartId, fmtNum, fmtShort, stackAxisMax, stackTicks, legendStyle, lineIndexAt, lineKey, lineLabel,
  lineTipPos, lineTipSide, lineTipValue, lineDraw, lineIsMulti, lineMultiLabel, lineTween, lineView, legendLocked, toggleHidden, stackShown, LEGEND_LABEL, pieGradient, pieLabel, pieSlices, pieSliceStyle, pieTotal, stackBarStyle, stackClass, stackColClass, stackLabel, stackMax, stackPeak, stackSegStyle, stackTotals,
  type ChartItem, type ChartSeries, type LineSeries, type PieItem, type StackValueLabels,
} from '@wucarson/amoebic-core/chart';
import { growEnter, growValue } from '@wucarson/amoebic-core/motion';
import { dataState, seriesEmpty } from '@wucarson/amoebic-core/state';
import { ChartBlank, DataLine, DataNote, type DataStateProps } from './DataState';
import { useGrow } from './motion';
import { cx, styleOf, useIsoLayoutEffect } from './util';

export type { ChartItem, ChartSeries, LineSeries, PieItem, StackValueLabels };
const st = (o: object) => o as CSSProperties;

/** 圖例開關（堆疊圖、折線圖）：點一下隱藏或顯示那個系列，至少留一個；hover 給堆疊圖「只看那個系列」 */
interface LegendItem { name: string; icon?: string; style?: object }
function Legend({ items, hidden, onToggle, hover, onHover }: { items: LegendItem[]; hidden: number[]; onToggle: (i: number) => void; hover?: number; onHover?: (i: number) => void }) {
  return (
    <div className="lg" role="group" aria-label={LEGEND_LABEL} onMouseLeave={onHover && (() => onHover(-1))}>
      {items.map((x, i) => (
        <button key={x.name} type="button" className={hover != null && hover >= 0 && hover !== i ? 'off' : undefined} aria-pressed={!hidden.includes(i)} aria-disabled={legendLocked(hidden, i, items.length) || undefined}
          onClick={() => onToggle(i)} onMouseEnter={onHover && (() => onHover(i))}><i className={x.icon} style={x.style ? st(x.style) : undefined} />{x.name}</button>
      ))}
    </div>
  );
}

interface ChartBase extends DataStateProps {
  /** 圖表名稱（讀屏會念：名稱＋每個數值） */
  label: string;
  /** 數值單位，例：件、小時 */
  unit?: string;
  /** 動態：第一次顯示時由 0 長出來（折線由左往右畫出、圓餅轉開）；減少動態效果時不播 */
  animate?: boolean;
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
export function BarChart({ label, items, unit = '', max, animate, loading, error, emptyText, onRetry, className, style }: BarChartProps) {
  const state = dataState({ loading, error, emptyText, empty: !items.length });
  const m = barMax(items, max), peak = barPeak(items), p = useGrow(animate, state.view === 'ready');
  return (
    <div className={cx('chart', className)} style={styleOf(style)} aria-busy={loading || undefined}>
      <DataLine state={state} />
      {state.view !== 'ready' ? <ChartBlank kind="bar" {...{ state, error, emptyText, onRetry }} /> : <div className="bars" role="img" aria-label={barLabel(label, items, unit)}>
        {items.map((x, k) => (
          <div key={x.label} className={barClass(k === peak)} style={st(barKey(k))} title={barTitle(x, unit)}>
            <div><i style={st(barStyle(growValue(p, x.value), m))} /></div>{x.label}
          </div>
        ))}
      </div>}
      <DataNote {...{ state, error, emptyText, onRetry }} />
    </div>
  );
}

export interface StackedChartProps extends ChartBase {
  /** 類別（每根長條一個） */
  labels: string[];
  /** 2–4 個系列（每根長條的分段） */
  series: ChartSeries[];
  max?: number;
  /** 頂端數字：all＝每根都寫（預設）；peak＝只寫最高的一根，其他滑過才出現（類別多、長條窄時用，例：一個月 31 天） */
  valueLabels?: StackValueLabels;
  /** 高度（px），預設 130；同一列卡片要等高時用 */
  height?: number;
}

/** 堆疊圖：同時看總量與各系列組成；滑過圖例只看那個系列，點圖例隱藏或顯示。規則在 core/chart.ts。 */
export function StackedChart({ label, labels, series, unit = '', max, valueLabels = 'all', height, animate, loading, error, emptyText, onRetry, className, style }: StackedChartProps) {
  const state = dataState({ loading, error, emptyText, empty: seriesEmpty(labels, series) });
  const [on, setOn] = useState(-1);
  const [hidden, setHidden] = useState<number[]>([]);
  const vis = stackShown(series, hidden);
  const peak = valueLabels === 'peak';
  const m = peak ? stackAxisMax(labels, vis, max) : stackMax(labels, vis, max), tot = stackTotals(labels, vis), top = stackPeak(tot), p = useGrow(animate, state.view === 'ready');
  return (
    <div className={cx('chart', className)} style={{ ...(styleOf(style) ?? {}), ...(height ? { '--chart-h': height + 'px' } : {}) } as CSSProperties} aria-busy={loading || undefined}>
      <Legend items={series.map((s, i) => ({ name: s.name, style: legendStyle(i, s.color) }))} hidden={hidden} onToggle={(i) => setHidden((h) => toggleHidden(h, i, series.length))} hover={on} onHover={setOn} />
      <DataLine state={state} />
      {state.view !== 'ready' ? <ChartBlank kind="stack" {...{ state, error, emptyText, onRetry }} /> : <div className={stackClass(on >= 0, valueLabels)} role="img" aria-label={stackLabel(label, labels, vis.filter((_, i) => !hidden.includes(i)), unit)}>
        {peak && (
          <div className="stk-y" aria-hidden="true">
            {unit && <b>{unit}</b>}
            {stackTicks(m).map((v, t) => <span key={t}><em>{fmtNum(v)}</em><small>{fmtShort(v)}</small></span>)}
          </div>
        )}
        {labels.map((l, k) => (
          <div key={l} className={stackColClass(peak && k === top)} style={st(barKey(k))}>
            <div className="stk-p"><div className="stk-bar" style={st(stackBarStyle(growValue(p, tot[k]), m))}>
              <b className="num">{fmtNum(tot[k])}</b>
              {vis.map((s, i) => <i key={s.name} className={cx(on === i && 'on', hidden.includes(i) && 'hid')} style={st(stackSegStyle(s, i, k))} />)}
            </div></div>
            <span>{l}</span>
          </div>
        ))}
      </div>}
      <DataNote {...{ state, error, emptyText, onRetry }} />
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
export function PieChart({ label, items, unit = '', totalLabel = '總計', animate, loading, error, emptyText, onRetry, className, style }: PieChartProps) {
  const state = dataState({ loading, error, emptyText, empty: !items.length });
  const [on, setOn] = useState(-1);
  const p = useGrow(animate, state.view === 'ready');
  const id = useMemo(() => chartId('pie'), []);
  const slices = useMemo(() => pieSlices(items), [items]);
  const defs = useMemo(() => `<defs>${slices.map((s, k) => pieGradient(id, s, k)).join('')}</defs>`, [slices, id]);
  const pick = (k: number) => () => setOn(k), off = () => setOn(-1);
  return (
    <div className={cx('chart', className)} style={styleOf(style)} aria-busy={loading || undefined}>
      <DataLine state={state} />
      {state.view !== 'ready' ? <ChartBlank kind="pie" {...{ state, error, emptyText, onRetry }} /> : <div className={cx('pie', on >= 0 && 'focus')}>
        <div className={cx('pie-c', growEnter(p) && 'enter')} role="img" aria-label={pieLabel(label, items, unit)}>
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
      </div>}
      <DataNote {...{ state, error, emptyText, onRetry }} />
    </div>
  );
}

export interface LineChartProps extends ChartBase {
  /** X 軸標籤（例：月份） */
  labels: string[];
  /**
   * 一般：第一個是主系列（實線＋面積），第二個是比較用（虛線，例：去年）。
   * 多系列：任一系列給 unit／color／dashed 或超過 2 條時，每條一個系列色，同單位共用一個 Y 軸；最多 4 條線、3 個軸（左 1、右 2）
   */
  series: LineSeries[];
  max?: number;
  /** 圖的高度（px），預設 220 */
  height?: number;
}

/** 折線圖：看隨時間的趨勢，可疊一條比較虛線；滑鼠或方向鍵逐點看數值。規則在 core/chart.ts。 */
export function LineChart({ label, labels, series, unit = '', max, height, animate, loading, error, emptyText, onRetry, className, style }: LineChartProps) {
  const state = dataState({ loading, error, emptyText, empty: seriesEmpty(labels, series) }), ready = state.view === 'ready';
  const p = useGrow(animate, ready);
  const box = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [at, setAt] = useState(-1);
  const id = useMemo(() => chartId('lc'), []);
  useIsoLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);
  const [hidden, setHidden] = useState<number[]>([]);
  const multi = lineIsMulti(series), n = labels.length;
  // 目標畫面；點圖例時從目前畫面過渡過去（換資料、改大小直接到位）
  const target = useMemo(() => lineView(series, hidden, unit, max, size.w || Infinity), [series, hidden, unit, max, size.w]);
  const [view, setView] = useState(target);
  const cur = useRef(view); cur.current = view;
  const was = useRef(hidden);
  useIsoLayoutEffect(() => {
    if (was.current === hidden) { setView(target); return; }
    was.current = hidden;
    return lineTween(box.current, cur.current, target, setView);
  }, [target]);   // eslint-disable-line react-hooks/exhaustive-deps
  const g = useMemo(() => lineDraw(id, size.w, size.h, labels, series, view), [id, size.w, size.h, labels, series, view]);
  const gm = multi ? g : null;
  // 游標、提示框跟著的線：第一條完整看得到的
  const lead = g.shown[0] ?? 0;
  const ly = (i: number, k: number) => g.y(i, series[i]?.values[k] ?? 0);
  const gx = (k: number) => g.x(k);
  const visible = target.alpha.map((a, i) => (a >= 1 ? i : -1)).filter((i) => i >= 0);
  // 提示框量好尺寸後再定位
  const [tipAt, setTipAt] = useState('');
  useIsoLayoutEffect(() => {
    if (at < 0 || !tip.current) return;
    setTipAt(gm ? lineTipSide(gx(at), gm.pad.t, tip.current.offsetWidth, size.w) : lineTipPos(gx(at), ly(lead, at), tip.current.offsetWidth, tip.current.offsetHeight, size.w));
  }, [at, g, lead, size.w]);   // eslint-disable-line react-hooks/exhaustive-deps
  const move = (e: MouseEvent<HTMLDivElement>) => setAt(lineIndexAt(e.clientX - e.currentTarget.getBoundingClientRect().left, size.w, n, g.pad));
  const key = (e: KeyboardEvent<HTMLDivElement>) => { const k = lineKey(e.key, at < 0 ? 0 : at, n); if (k !== null) { e.preventDefault(); setAt(k); } };
  const show = at >= 0 && size.w > 0;
  const toggle = (i: number) => setHidden((h) => toggleHidden(h, i, series.length));
  const legend: LegendItem[] = multi
    ? series.map((x, i) => ({ name: x.name, icon: x.dashed ? 'ln dsh' : 'ln', style: legendStyle(i, x.color) }))
    : series.slice(0, 2).map((x, i) => (i ? { name: x.name, icon: 'ln dsh', style: { '--c': 'var(--line-strong)' } } : { name: x.name, icon: 'ln grd' }));
  const unitOf = (i: number) => series[i].unit ?? unit;
  const hs = { ...(styleOf(style) ?? {}), ...(height ? { '--chart-h': height + 'px' } : {}) } as CSSProperties;
  return (
    <div className={cx('chart', className)} style={hs} aria-busy={loading || undefined}>
      {series.length > 1 && <Legend items={legend} hidden={hidden} onToggle={toggle} />}
      <DataLine state={state} />
      {!ready ? <ChartBlank kind="line" {...{ state, error, emptyText, onRetry }} /> : <div ref={box} className={cx('lc', show && 'show', growEnter(p) && 'enter')} role="img" aria-label={multi ? lineMultiLabel(label, labels, series, visible, unit) : lineLabel(label, labels, series, unit, hidden)} tabIndex={0}
        onMouseMove={move} onMouseLeave={() => setAt(-1)} onFocus={() => setAt((a) => (a < 0 ? n - 1 : a))} onBlur={() => setAt(-1)} onKeyDown={key}>
        <svg aria-hidden="true" viewBox={size.w ? `0 0 ${size.w} ${size.h}` : undefined} dangerouslySetInnerHTML={{ __html: g.svg }} />
        <i className="lc-g" style={show ? { transform: `translateX(${gx(at)}px)`, ...(gm ? { top: gm.pad.t + 'px' } : {}) } : undefined} />
        {gm
          ? gm.shown.map((i) => <i key={i} className="lc-d lc-dm" style={{ ...st(legendStyle(i, series[i].color)), ...(show ? { transform: `translate(${gx(at)}px, ${ly(i, at)}px)` } : {}) }} />)
          : <i className="lc-d" style={show ? { transform: `translate(${gx(at)}px, ${ly(lead, at)}px)` } : undefined} />}
        <div ref={tip} className="lc-t" aria-hidden="true" style={show ? { transform: tipAt } : undefined}>
          {at >= 0 && (gm
            ? <><span>{labels[at]}</span>{gm.shown.map((i) => <p key={i} className="lc-r"><i style={st(legendStyle(i, series[i].color))} />{series[i].name}<b className="num">{lineTipValue(series[i].values[at] ?? 0, unitOf(i))}</b></p>)}</>
            : <><span>{labels[at]}</span><b className="num">{lineTipValue(series[lead]?.values[at] ?? 0, unit)}</b>{lead === 0 && g.shown.includes(1) && <small>{series[1].name} {lineTipValue(series[1].values[at] ?? 0, unit)}</small>}</>)}
        </div>
      </div>}
      <DataNote {...{ state, error, emptyText, onRetry }} />
    </div>
  );
}
