/**
 * 圖表：長條 bar-chart、折線 line-chart、圓餅 pie-chart、堆疊 stacked-chart（contracts/ 各一份）。
 * 外觀照元件牆（.bars、.lc、.pie、.stk）；這裡只算比例、座標、路徑與讀屏說明，三個框架共用。
 */
import { cx } from './dom';
import { durOf, reduceMotion } from './motion';

/** 系列色：依序用 --c1…--c4，超過 4 個循環 */
export const SERIES_COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'];
export const seriesColor = (i: number, color?: string) => color ?? SERIES_COLORS[i % SERIES_COLORS.length];

/** 數字：最多一位小數、千分位 */
export const fmtNum = (n: number) => (Math.round(n * 10) / 10).toLocaleString('zh-TW');
/** 數字＋單位：中間空一格；% 緊接數字 */
const withUnit = (n: number, unit: string) => fmtNum(n) + (unit ? (unit === '%' ? '' : ' ') + unit : '');

/** 漂亮的上限：每格是 1、1.2、1.5、2、2.5、3、4、5、6、8 × 10ⁿ 中夠用的最小值（刻度好讀、圖不會太矮） */
const NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
export function niceMax(max: number, steps = 4): number {
  if (!(max > 0)) return steps;
  const raw = max / steps, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (NICE.find((n) => f <= n + 1e-9) ?? 10) * p * steps;
}

/** 每個圖表一組 id（漸層要用；同頁多張圖不撞名） */
let seq = 0;
export const chartId = (prefix: string) => `${prefix}${++seq}`;

/* ---- 長條圖 bar-chart：比較各類別的數量，最高的一根用主色。 ---- */
export interface ChartItem {
  label: string;
  value: number;
}
/** 最高的一根（同值取第一個） */
export const barPeak = (items: ChartItem[]) => items.reduce((m, x, i) => (x.value > items[m].value ? i : m), 0);
export const barClass = (peak: boolean) => cx('bar', peak && 'max');
/** 每根長條：高度比例（--h）與進場順序（--k） */
export const barStyle = (value: number, max: number) => ({ '--h': `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` });
export const barKey = (k: number) => ({ '--k': String(k) });
export const barMax = (items: ChartItem[], max?: number) => max ?? Math.max(0, ...items.map((x) => x.value));
export const barTitle = (x: ChartItem, unit: string) => `${x.label}：${withUnit(x.value, unit)}`;
/** 讀屏：「本週完成件數：週一 42 件、週二 58 件…」 */
export const barLabel = (label: string, items: ChartItem[], unit: string) => `${label}：${items.map((x) => `${x.label} ${withUnit(x.value, unit)}`).join('、')}`;

/* ---- 堆疊圖 stacked-chart：每個類別一根，分段是各系列，頂端寫總數。 ---- */
export interface ChartSeries {
  name: string;
  /** 和 labels 一一對應 */
  values: number[];
  /** 顏色（CSS 值）；沒給依序用系列色 */
  color?: string;
}
export const stackTotals = (labels: string[], series: ChartSeries[]) => labels.map((_, k) => series.reduce((a, s) => a + (s.values[k] || 0), 0));
export const stackMax = (labels: string[], series: ChartSeries[], max?: number) => max ?? niceMax(Math.max(0, ...stackTotals(labels, series)));
/** peak 模式的縱軸上限：3 格的整數刻度，對齊背景的 3 條格線（例：0／4,000／8,000／12,000） */
export const stackAxisMax = (labels: string[], series: ChartSeries[], max?: number) => max ?? niceMax(Math.max(0, ...stackTotals(labels, series)), 3);
/** 縱軸刻度：由上往下 */
export const stackTicks = (max: number) => [3, 2, 1, 0].map((t) => (max * t) / 3);
/** 窄螢幕的刻度簡寫：4,000 → 4k */
export const fmtShort = (n: number) => (Math.abs(n) >= 1000 ? fmtNum(n / 1000) + 'k' : fmtNum(n));
export const stackBarStyle = (total: number, max: number) => ({ '--h': `${max > 0 ? Math.min(100, (total / max) * 100) : 0}%` });
export const stackSegStyle = (s: ChartSeries, i: number, k: number) => ({ '--c': seriesColor(i, s.color), '--f': String(s.values[k] || 0) });
export const legendStyle = (i: number, color?: string) => ({ '--c': seriesColor(i, color) });
/* ---- 圖例開關（堆疊圖、折線圖）：點圖例隱藏或顯示那個系列，至少留一個 ---- */
/** 圖例群組的讀屏名稱 */
export const LEGEND_LABEL = '圖例：點選顯示或隱藏';
/** 切換第 i 個系列；只剩它看得到時不動 */
export const toggleHidden = (hidden: number[], i: number, total: number) => hidden.includes(i) ? hidden.filter((x) => x !== i) : (total - hidden.length > 1 ? [...hidden, i] : hidden);
/** 最後一個看得到的系列不能再隱藏 */
export const legendLocked = (hidden: number[], i: number, total: number) => !hidden.includes(i) && total - hidden.length <= 1;
/** 堆疊圖：隱藏的系列值當 0（總數、高度、讀屏都不算它；顏色仍照原本的順序） */
export const stackShown = (series: ChartSeries[], hidden: number[]) => series.map((s, i) => (hidden.includes(i) ? { ...s, values: s.values.map(() => 0) } : s));
/**
 * 頂端數字：all＝每根都寫（預設）；peak＝只寫最高的一根，其他滑過才出現（類別多、長條窄時數字會疊在一起，例：一個月 31 天）
 */
export type StackValueLabels = 'all' | 'peak';
/** 最高的一根（同值取第一個） */
export const stackPeak = (totals: number[]) => totals.reduce((m, v, i) => (v > totals[m] ? i : m), 0);
export const stackClass = (focus: boolean, valueLabels: StackValueLabels = 'all') => cx('stk', focus && 'focus', valueLabels === 'peak' && 'peak');
export const stackColClass = (peak: boolean) => cx('stk-c', peak && 'max');
export const stackLabel = (label: string, labels: string[], series: ChartSeries[], unit: string) => {
  const tot = stackTotals(labels, series);
  return `${label}：${labels.map((l, k) => `${l} 共 ${withUnit(tot[k], unit)}（${series.map((s) => `${s.name} ${fmtNum(s.values[k] || 0)}`).join('、')}）`).join('；')}`;
};

/* ---- 圓餅圖 pie-chart：環狀，中央顯示總數；聚焦一段時外推、加粗，中央改顯示佔比。 ---- */
export interface PieItem extends ChartItem {
  /** 顏色（CSS 值）；沒給依序用系列色 */
  color?: string;
}
const R = 48, W0 = 7, W1 = 10, GAP = 1.5, PUSH = 4;   // 元件牆的尺寸（viewBox 120）：環寬一半平常 7、聚焦 10；縫隙一半 1.5
const pt = (r: number, a: number) => `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
/** 環狀扇形：兩端往內縮半個縫隙（換算成內外圈各自的角度），縫隙才等寬 */
function sector(a0: number, a1: number, w: number) {
  const ro = R + w, ri = R - w, o = Math.asin(GAP / ro), n = Math.asin(GAP / ri);
  if (a1 - a0 <= 2 * n) return '';
  return `M${pt(ro, a0 + o)}A${ro} ${ro} 0 ${a1 - a0 - 2 * o > Math.PI ? 1 : 0} 1 ${pt(ro, a1 - o)}L${pt(ri, a1 - n)}A${ri} ${ri} 0 ${a1 - a0 - 2 * n > Math.PI ? 1 : 0} 0 ${pt(ri, a0 + n)}Z`;
}
export interface PieSlice {
  /** 平常與聚焦時的路徑 */
  d: string;
  dOn: string;
  /** 聚焦時往外推的位移 */
  push: string;
  color: string;
  /** 佔比 0–100（整數） */
  pct: number;
}
export function pieSlices(items: PieItem[]): PieSlice[] {
  const tot = items.reduce((a, x) => a + Math.max(0, x.value), 0);
  let a = 0;
  return items.map((x, i) => {
    const sp = tot > 0 ? (Math.max(0, x.value) / tot) * 2 * Math.PI : 0, mid = a + sp / 2;
    const s = { d: sector(a, a + sp, W0), dOn: sector(a, a + sp, W1), push: `translate(${(Math.cos(mid) * PUSH).toFixed(2)}px, ${(Math.sin(mid) * PUSH).toFixed(2)}px)`, color: seriesColor(i, x.color), pct: tot > 0 ? Math.round((x.value / tot) * 100) : 0 };
    a += sp;
    return s;
  });
}
/** 一段的樣式：聚焦時加粗（CSS d）、外推、光暈 */
export const pieSliceStyle = (s: PieSlice, on: boolean) => on ? { '--c': s.color, d: `path('${s.dOn}')`, transform: s.push, filter: `drop-shadow(0 1px 7px color-mix(in srgb, ${s.color} 60%, transparent))` } : { '--c': s.color };
export const pieTotal = (items: PieItem[]) => items.reduce((a, x) => a + x.value, 0);
/** 漸層：每段一個（顏色由淺到深） */
export const pieGradient = (id: string, s: PieSlice, k: number) => `<linearGradient id="${id}-${k}" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, ${s.color} 55%, #fff)"/><stop offset="1" style="stop-color:${s.color}"/></linearGradient>`;
export const pieLabel = (label: string, items: PieItem[], unit: string) => {
  const sl = pieSlices(items);
  return `${label}：共 ${withUnit(pieTotal(items), unit)}，${items.map((x, k) => `${x.label} ${withUnit(x.value, unit)}（${sl[k].pct}%）`).join('、')}`;
};

/* ---- 折線圖 line-chart：主系列漸層粗線＋面積，第二個系列是比較用的虛線；游標或方向鍵逐點看數值。
   多系列（有任一系列給 unit／color，或超過 2 條）：每條一個系列色，同單位共用一個 Y 軸，最多 4 條線、3 個軸（左 1、右 2）。 ---- */
export interface LineSeries {
  name: string;
  values: number[];
  /** 多系列：這條線的單位（同單位共用一個 Y 軸；沒給用圖表的 unit） */
  unit?: string;
  /** 多系列：線色（CSS 值）；沒給依序用系列色 */
  color?: string;
  /** 多系列：虛線（比較用，例：去年、目標） */
  dashed?: boolean;
}
/** 最多幾條線（系列色只有 4 個）、幾個 Y 軸（左 1、右 2） */
export const LINE_MAX_SERIES = 4;
export const LINE_MAX_AXES = 3;
/** 用多系列畫法：任一系列給了 unit／color／dashed，或超過 2 條 */
export const lineIsMulti = (series: LineSeries[]) => series.length > 2 || series.some((s) => s.unit != null || s.color != null || s.dashed != null);
export const LINE_PAD = { l: 30, r: 12, t: 12, b: 24 };
export interface LineGeometry {
  /** svg 內容（漸層、格線、軸標、面積與線） */
  svg: string;
  /** 第 k 點的座標 */
  x: (k: number) => number;
  y: (v: number) => number;
}
/** 平滑曲線（Catmull-Rom 換算成貝茲，張力 .18，和元件牆一樣）；clamp：控制點不超出前後兩點（多系列用：數值突然跳動時線不會衝過頭，例：日出前 PR 0 → 87%） */
function smooth(p: [number, number][], clamp = false) {
  if (!p.length) return '';
  const s = 0.18;
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let k = 0; k < p.length - 1; k++) {
    const a = p[k - 1] || p[k], b = p[k], c = p[k + 1], e = p[k + 2] || c;
    const lo = Math.min(b[1], c[1]), hi = Math.max(b[1], c[1]), cy = (v: number) => (clamp ? Math.min(hi, Math.max(lo, v)) : v);
    d += ` C${(b[0] + (c[0] - a[0]) * s).toFixed(1)},${cy(b[1] + (c[1] - a[1]) * s).toFixed(1)} ${(c[0] - (e[0] - b[0]) * s).toFixed(1)},${cy(c[1] - (e[1] - b[1]) * s).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  return d;
}
export const lineMax = (series: LineSeries[], max?: number, hidden: number[] = []) => max ?? niceMax(Math.max(0, ...series.filter((_, i) => !hidden.includes(i)).flatMap((s) => s.values)));
/** 依寬高算出整張圖；寬度 0（還沒量到）時回傳空的 svg */
export function lineGeometry(id: string, w: number, h: number, labels: string[], series: LineSeries[], max: number, hidden: number[] = []): LineGeometry {
  const P = LINE_PAD, n = Math.max(1, labels.length - 1);
  const x = (k: number) => P.l + (k * (w - P.l - P.r)) / n;
  const y = (v: number) => P.t + (1 - v / max) * (h - P.t - P.b);
  if (!(w > 0 && h > 0) || !series.length) return { svg: '', x, y };
  const every = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor((w - P.l - P.r) / 44))));   // 軸標太擠就隔幾個標一次
  const grid = [0, 1, 2, 3, 4].map((t) => { const v = (max * t) / 4, yy = y(v).toFixed(1); return `<line class="gl" x1="${P.l}" x2="${w - P.r}" y1="${yy}" y2="${yy}"/><text x="${P.l - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${fmtNum(v)}</text>`; }).join('')
    + labels.map((l, k) => (k % every ? '' : `<text x="${x(k).toFixed(1)}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>`)).join('');
  const pts = (s: LineSeries) => s.values.map((v, k) => [x(k), y(v)] as [number, number]);
  const main = smooth(pts(series[0]));
  const area = `${main} L${x(series[0].values.length - 1).toFixed(1)},${h - P.b} L${x(0).toFixed(1)},${h - P.b} Z`;
  const defs = `<defs><linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--c2)"/><stop offset=".55" style="stop-color:var(--c1)"/><stop offset="1" style="stop-color:var(--c3)"/></linearGradient><linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c1);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--c1);stop-opacity:0"/></linearGradient></defs>`;
  const cmp = series[1] && !hidden.includes(1) ? `<path class="lb" d="${smooth(pts(series[1]))}"/>` : '';
  const top = hidden.includes(0) ? '' : `<path class="ar" d="${area}" style="fill:url(#${id}-b)"/>`;
  return { svg: `${defs}<g class="grid">${grid}</g>${top}${cmp}${hidden.includes(0) ? '' : `<path class="la" d="${main}" style="stroke:url(#${id}-a)"/>`}`, x, y };
}
/* ---- 多系列 ---- */
export interface LineAxis {
  unit: string;
  max: number;
  /** 0＝左軸；1、2＝右邊第一、第二個軸 */
  at: number;
  /** 這個軸上的系列（索引） */
  series: number[];
}
/** 多系列的版面留白：上方留一列寫單位；右邊每個軸 44px（圖寬 520px 以下只畫右邊第一個軸，其他軸的值看提示框） */
export const LINE_NARROW = 520;
export function linePad(axes: LineAxis[], w: number) {
  const right = axes.filter((a) => a.at > 0 && (a.at === 1 || w >= LINE_NARROW)).length;
  return { l: 38, r: right ? right * 44 : 12, t: 26, b: 24 };
}
/** 實際畫的系列：最多 LINE_MAX_SERIES 條，單位最多 LINE_MAX_AXES 種；超過的不畫（開發時在主控台提醒） */
export function lineDrawn(series: LineSeries[], unit = '') {
  const units: string[] = [], keep: number[] = [];
  series.forEach((s, i) => {
    const u = s.unit ?? unit;
    if (keep.length >= LINE_MAX_SERIES) return;
    if (!units.includes(u)) { if (units.length >= LINE_MAX_AXES) return; units.push(u); }
    keep.push(i);
  });
  if (keep.length < series.length && typeof console !== 'undefined') console.warn(`[amoebic] 折線圖最多 ${LINE_MAX_SERIES} 條線、${LINE_MAX_AXES} 種單位；超過的系列沒有畫出來，改用多張小圖或表格`);
  return keep;
}
/** 看得到的系列分到各個 Y 軸：同單位共用，依出現順序左、右、右 */
export function lineAxes(series: LineSeries[], hidden: number[], unit = '', max?: number): LineAxis[] {
  const axes: LineAxis[] = [];
  for (const i of lineDrawn(series, unit)) {
    if (hidden.includes(i)) continue;
    const u = series[i].unit ?? unit;
    let a = axes.find((x) => x.unit === u);
    if (!a) { a = { unit: u, max: 0, at: axes.length, series: [] }; axes.push(a); }
    a.series.push(i);
  }
  for (const a of axes) a.max = (a.at === 0 && max != null) ? max : niceMax(Math.max(0, ...a.series.flatMap((i) => series[i].values)));
  return axes;
}
export interface LineMultiGeometry {
  svg: string;
  x: (k: number) => number;
  /** 第 i 條線、值 v 的 y（依它的軸換算） */
  y: (i: number, v: number) => number;
  pad: { l: number; r: number; t: number; b: number };
  /** 看得到的系列（畫的順序） */
  shown: number[];
}
export function lineMultiGeometry(id: string, w: number, h: number, labels: string[], series: LineSeries[], axes: LineAxis[]): LineMultiGeometry {
  const P = linePad(axes, w), n = Math.max(1, labels.length - 1);
  const x = (k: number) => P.l + (k * (w - P.l - P.r)) / n;
  const axisOf = (i: number) => axes.find((a) => a.series.includes(i));
  const yv = (v: number, m: number) => P.t + (1 - v / (m || 1)) * (h - P.t - P.b);
  const y = (i: number, v: number) => yv(v, axisOf(i)?.max ?? 1);
  const shown = axes.flatMap((a) => a.series).sort((a, b) => a - b);
  if (!(w > 0 && h > 0) || !shown.length) return { svg: '', x, y, pad: P, shown };
  const every = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor((w - P.l - P.r) / 44))));
  const ticks = [0, 1, 2, 3, 4];
  const colX = (a: LineAxis) => (a.at === 0 ? P.l - 6 : w - P.r + 6 + (a.at - 1) * 44);
  const drawn = axes.filter((a) => a.at < 2 || w >= LINE_NARROW);
  let grid = ticks.map((t) => `<line class="gl" x1="${P.l}" x2="${w - P.r}" y1="${yv((t / 4), 1).toFixed(1)}" y2="${yv((t / 4), 1).toFixed(1)}"/>`).join('');
  for (const a of drawn) {
    const anchor = a.at === 0 ? 'end' : 'start';
    grid += ticks.map((t) => { const v = (a.max * t) / 4; return `<text x="${colX(a).toFixed(1)}" y="${(yv(v, a.max) + 4).toFixed(1)}" text-anchor="${anchor}">${fmtNum(v)}</text>`; }).join('');
    if (a.unit) grid += `<text class="au" x="${colX(a).toFixed(1)}" y="${(P.t - 12).toFixed(1)}" text-anchor="${anchor}">${esc(a.unit)}</text>`;
  }
  grid += labels.map((l, k) => (k % every ? '' : `<text x="${x(k).toFixed(1)}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>`)).join('');
  const line = (i: number) => smooth(series[i].values.map((v, k) => [x(k), y(i, v)] as [number, number]), true);
  // 第一條看得到的實線加面積（淡色漸層），其他只有線；虛線不加面積
  const first = shown.find((i) => !series[i].dashed);
  const defs = first == null ? '' : `<defs><linearGradient id="${id}-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${seriesColor(first, series[first].color)};stop-opacity:.24"/><stop offset="1" style="stop-color:${seriesColor(first, series[first].color)};stop-opacity:0"/></linearGradient></defs>`;
  const area = first == null ? '' : (() => { const d = line(first); return `<path class="ar" d="${d} L${x(series[first].values.length - 1).toFixed(1)},${h - P.b} L${x(0).toFixed(1)},${h - P.b} Z" style="fill:url(#${id}-m)"/>`; })();
  const paths = shown.map((i) => `<path class="${series[i].dashed ? 'lm dsh' : 'lm'}" d="${line(i)}" style="--c:${seriesColor(i, series[i].color)}"/>`).join('');
  return { svg: `${defs}<g class="grid">${grid}</g>${area}${paths}`, x, y, pad: P, shown };
}
/* ---- 折線圖的畫面狀態（LineView）：圖例開關時在兩個狀態之間過渡 ----
   隱藏的線淡出、顯示的線由左往右畫出；其餘線、Y 軸刻度、右側軸寬一起變形到新比例。三個框架共用：
   target = lineView(...)；換狀態時 lineTween(el, 目前, target, 設定畫面)；畫面用 lineDraw(..., 畫面)。 */
export interface LineViewAxis { unit: string; max: number; /** 第幾欄：0 左、1、2 右（過渡中可為小數） */ col: number; alpha: number }
export interface LineView {
  multi: boolean;
  /** 每條線的 Y 軸上限（NaN：這條線不在任何軸上，過渡時沿用另一邊的值） */
  max: number[];
  /** 每條線的不透明度（淡出用） */
  alpha: number[];
  /** 每條線畫出的比例（顯示時由左往右畫出用） */
  draw: number[];
  axes: LineViewAxis[];
  /** 右邊留白（右側軸的寬度） */
  r: number;
}
/** 依目前隱藏的系列算出目標畫面 */
export function lineView(series: LineSeries[], hidden: number[], unit = '', max?: number, w = Infinity): LineView {
  if (!lineIsMulti(series)) {
    const m = lineMax(series, max, hidden);
    return { multi: false, max: series.map(() => m), alpha: series.map((_, i) => (i < 2 && !hidden.includes(i) ? 1 : 0)), draw: series.map(() => 1), axes: [], r: LINE_PAD.r };
  }
  const axes = lineAxes(series, hidden, unit, max);
  return {
    multi: true,
    max: series.map((_, i) => axes.find((a) => a.series.includes(i))?.max ?? NaN),
    alpha: series.map((_, i) => (axes.some((a) => a.series.includes(i)) ? 1 : 0)),
    draw: series.map(() => 1),
    axes: axes.map((a) => ({ unit: a.unit, max: a.max, col: a.at, alpha: a.at < 2 || w >= LINE_NARROW ? 1 : 0 })),
    r: linePad(axes, w).r,
  };
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpN = (a: number, b: number, t: number) => (Number.isNaN(a) ? b : Number.isNaN(b) ? a : lerp(a, b, t));
/** 兩個畫面之間的第 t（0–1）格 */
export function lineMix(a: LineView, b: LineView, t: number): LineView {
  if (a.multi !== b.multi || a.max.length !== b.max.length) return b;
  const alpha: number[] = [], draw: number[] = [];
  b.alpha.forEach((on, i) => {
    if (on >= 1) { alpha.push(1); draw.push(a.alpha[i] >= 1 ? lerp(a.draw[i], 1, t) : t); }
    else { alpha.push(lerp(a.alpha[i], 0, t)); draw.push(a.draw[i]); }
  });
  const units = [...new Set([...a.axes, ...b.axes].map((x) => x.unit))];
  const axes = units.map((u) => {
    const A = a.axes.find((x) => x.unit === u), B = b.axes.find((x) => x.unit === u), F = (A ?? B)!;
    // 消失的軸在前 40% 淡掉、出現的軸在後 60% 才淡入：旁邊的軸移過來時不會和它疊在一起
    const alpha = A && B ? lerp(A.alpha, B.alpha, t) : A ? A.alpha * Math.max(0, 1 - t / 0.4) : B!.alpha * Math.max(0, (t - 0.4) / 0.6);
    return { unit: u, max: A && B ? lerp(A.max, B.max, t) : F.max, col: A && B ? lerp(A.col, B.col, t) : F.col, alpha };
  }).filter((x) => x.alpha > 0.001);
  return { multi: b.multi, max: b.max.map((m, i) => lerpN(a.max[i], m, t)), alpha, draw, axes, r: lerp(a.r, b.r, t) };
}
/** 圖例開關的過渡（0.6 秒 × --dur，減速）；減少動態效果時直接到目標。回傳取消函式 */
export function lineTween(el: Element | null, from: LineView, to: LineView, frame: (v: LineView) => void): () => void {
  const ms = 600 * (el ? durOf(el) : 1);
  if (reduceMotion() || !(ms > 0) || typeof requestAnimationFrame !== 'function') { frame(to); return () => {}; }
  let raf = 0;
  const t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms);
    frame(k >= 1 ? to : lineMix(from, to, 1 - Math.pow(1 - k, 3)));
    if (k < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
const fx = (n: number) => n.toFixed(1);
/** 線的樣式：淡出、畫出（由左往右裁切） */
const pathStyle = (alpha: number, draw: number) => (alpha < 1 ? `opacity:${alpha.toFixed(3)};` : '') + (draw < 1 ? `clip-path:inset(-30% ${((1 - draw) * 100).toFixed(2)}% -30% -2%);` : '');
/** 依畫面畫整張圖（一般、多系列都用這個）；shown：完整看得到的線（游標點、提示框用） */
export function lineDraw(id: string, w: number, h: number, labels: string[], series: LineSeries[], v: LineView): LineMultiGeometry {
  const P = v.multi ? { l: 38, r: v.r, t: 26, b: 24 } : { ...LINE_PAD }, n = Math.max(1, labels.length - 1);
  const x = (k: number) => P.l + (k * (w - P.l - P.r)) / n;
  const yv = (val: number, m: number) => P.t + (1 - val / (m || 1)) * (h - P.t - P.b);
  const y = (i: number, val: number) => yv(val, Number.isNaN(v.max[i]) ? 1 : v.max[i]);
  const shown = v.alpha.map((a, i) => (a >= 1 && v.draw[i] >= 1 ? i : -1)).filter((i) => i >= 0);
  if (!(w > 0 && h > 0) || !series.length) return { svg: '', x, y, pad: P, shown };
  const every = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor((w - P.l - P.r) / 44))));
  const ticks = [0, 1, 2, 3, 4];
  let grid = ticks.map((t) => `<line class="gl" x1="${P.l}" x2="${fx(w - P.r)}" y1="${fx(yv(t / 4, 1))}" y2="${fx(yv(t / 4, 1))}"/>`).join('');
  const area = (i: number, d: string, cls: string, fill: string) => `<path class="${cls}" d="${d} L${fx(x(series[i].values.length - 1))},${h - P.b} L${fx(x(0))},${h - P.b} Z" style="fill:${fill};${pathStyle(v.alpha[i], v.draw[i])}"/>`;
  const line = (i: number, clamp: boolean) => smooth(series[i].values.map((val, k) => [x(k), y(i, val)] as [number, number]), clamp);
  if (!v.multi) {
    const m = v.max[0];
    grid += ticks.map((t) => { const val = (m * t) / 4; return `<text x="${P.l - 6}" y="${fx(yv(val, m) + 4)}" text-anchor="end">${fmtNum(val)}</text>`; }).join('');
    grid += labels.map((l, k) => (k % every ? '' : `<text x="${fx(x(k))}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>`)).join('');
    const defs = `<defs><linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--c2)"/><stop offset=".55" style="stop-color:var(--c1)"/><stop offset="1" style="stop-color:var(--c3)"/></linearGradient><linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c1);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--c1);stop-opacity:0"/></linearGradient></defs>`;
    let out = `${defs}<g class="grid">${grid}</g>`;
    const main = series[0] && v.alpha[0] > 0 ? line(0, false) : '';
    if (main) out += area(0, main, 'ar', `url(#${id}-b)`);
    if (series[1] && v.alpha[1] > 0) out += `<path class="lb" d="${line(1, false)}" style="${pathStyle(v.alpha[1], v.draw[1])}"/>`;
    if (main) out += `<path class="la" d="${main}" style="stroke:url(#${id}-a);${pathStyle(v.alpha[0], v.draw[0])}"/>`;
    return { svg: out, x, y, pad: P, shown };
  }
  for (const a of v.axes) {
    const right = a.col > 0, cx0 = right ? w - P.r + 6 + (a.col - 1) * 44 : P.l - 6, anchor = right ? 'start' : 'end';
    const op = a.alpha < 1 ? ` style="opacity:${a.alpha.toFixed(3)}"` : '';
    grid += ticks.map((t) => { const val = (a.max * t) / 4; return `<text x="${fx(cx0)}" y="${fx(yv(val, a.max) + 4)}" text-anchor="${anchor}"${op}>${fmtNum(val)}</text>`; }).join('');
    if (a.unit) grid += `<text class="au" x="${fx(cx0)}" y="${fx(P.t - 12)}" text-anchor="${anchor}"${op}>${esc(a.unit)}</text>`;
  }
  grid += labels.map((l, k) => (k % every ? '' : `<text x="${fx(x(k))}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>`)).join('');
  const drawn = series.map((_, i) => i).filter((i) => v.alpha[i] > 0);
  const first = drawn.find((i) => !series[i].dashed && v.alpha[i] >= 1) ?? drawn.find((i) => !series[i].dashed);
  const col = (i: number) => seriesColor(i, series[i].color);
  let out = first == null ? '' : `<defs><linearGradient id="${id}-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${col(first)};stop-opacity:.24"/><stop offset="1" style="stop-color:${col(first)};stop-opacity:0"/></linearGradient></defs>`;
  out += `<g class="grid">${grid}</g>`;
  if (first != null) out += area(first, line(first, true), 'ar', `url(#${id}-m)`);
  out += drawn.map((i) => `<path class="${series[i].dashed ? 'lm dsh' : 'lm'}" d="${line(i, true)}" style="--c:${col(i)};${pathStyle(v.alpha[i], v.draw[i])}"/>`).join('');
  return { svg: out, x, y, pad: P, shown };
}

/** 多系列讀屏：只念看得到的線，各自帶單位 */
export const lineMultiLabel = (label: string, labels: string[], series: LineSeries[], shown: number[], unit: string) =>
  `${label}：${shown.map((i) => `${series[i].name} ${labels.map((l, k) => `${l} ${withUnit(series[i].values[k] ?? 0, series[i].unit ?? unit)}`).join('、')}`).join('；')}`;

/** 游標的 x → 最近的點（多系列給 pad） */
export const lineIndexAt = (px: number, w: number, n: number, pad: { l: number; r: number } = LINE_PAD) => Math.max(0, Math.min(n - 1, Math.round(((px - pad.l) / Math.max(1, w - pad.l - pad.r)) * Math.max(1, n - 1))));
/** 方向鍵移動游標 */
export function lineKey(key: string, k: number, n: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowUp') return Math.min(n - 1, k + 1);
  if (key === 'ArrowLeft' || key === 'ArrowDown') return Math.max(0, k - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}
/** 提示框位置：在點的上方置中，不超出左右 */
export const lineTipPos = (x: number, y: number, tw: number, th: number, w: number) => `translate(${Math.min(Math.max(x - tw / 2, 0), Math.max(0, w - tw)).toFixed(1)}px, ${Math.max(0, y - th - 16).toFixed(1)}px)`;
export const lineLabel = (label: string, labels: string[], series: LineSeries[], unit: string, hidden: number[] = []) => `${label}：${series.filter((_, i) => !hidden.includes(i)).map((s) => `${s.name} ${labels.map((l, k) => `${l} ${withUnit(s.values[k] ?? 0, unit)}`).join('、')}`).join('；')}`;
export const lineTipValue = (v: number, unit: string) => withUnit(v, unit);
/** 多系列提示框：放在游標右邊（放不下改左邊），貼齊圖的上緣，不蓋住點 */
export const lineTipSide = (x: number, top: number, tw: number, w: number) => `translate(${(x + 14 + tw <= w ? x + 14 : Math.max(0, x - 14 - tw)).toFixed(1)}px, ${top.toFixed(1)}px)`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
