/**
 * 圖表：長條 bar-chart、折線 line-chart、圓餅 pie-chart、堆疊 stacked-chart（contracts/ 各一份）。
 * 外觀照元件牆（.bars、.lc、.pie、.stk）；這裡只算比例、座標、路徑與讀屏說明，三個框架共用。
 */
import { cx } from './dom';

/** 系列色：依序用 --c1…--c4，超過 4 個循環 */
export const SERIES_COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'];
export const seriesColor = (i: number, color?: string) => color ?? SERIES_COLORS[i % SERIES_COLORS.length];

/** 數字：最多一位小數、千分位 */
export const fmtNum = (n: number) => (Math.round(n * 10) / 10).toLocaleString('zh-TW');
const withUnit = (n: number, unit: string) => fmtNum(n) + (unit ? ' ' + unit : '');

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
export const stackBarStyle = (total: number, max: number) => ({ '--h': `${max > 0 ? Math.min(100, (total / max) * 100) : 0}%` });
export const stackSegStyle = (s: ChartSeries, i: number, k: number) => ({ '--c': seriesColor(i, s.color), '--f': String(s.values[k] || 0) });
export const legendStyle = (i: number, color?: string) => ({ '--c': seriesColor(i, color) });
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

/* ---- 折線圖 line-chart：主系列漸層粗線＋面積，第二個系列是比較用的虛線；游標或方向鍵逐點看數值。 ---- */
export interface LineSeries {
  name: string;
  values: number[];
}
export const LINE_PAD = { l: 30, r: 12, t: 12, b: 24 };
export interface LineGeometry {
  /** svg 內容（漸層、格線、軸標、面積與線） */
  svg: string;
  /** 第 k 點的座標 */
  x: (k: number) => number;
  y: (v: number) => number;
}
/** 平滑曲線（Catmull-Rom 換算成貝茲，張力 .18，和元件牆一樣） */
function smooth(p: [number, number][]) {
  if (!p.length) return '';
  const s = 0.18;
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let k = 0; k < p.length - 1; k++) {
    const a = p[k - 1] || p[k], b = p[k], c = p[k + 1], e = p[k + 2] || c;
    d += ` C${(b[0] + (c[0] - a[0]) * s).toFixed(1)},${(b[1] + (c[1] - a[1]) * s).toFixed(1)} ${(c[0] - (e[0] - b[0]) * s).toFixed(1)},${(c[1] - (e[1] - b[1]) * s).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  return d;
}
export const lineMax = (series: LineSeries[], max?: number) => max ?? niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
/** 依寬高算出整張圖；寬度 0（還沒量到）時回傳空的 svg */
export function lineGeometry(id: string, w: number, h: number, labels: string[], series: LineSeries[], max: number): LineGeometry {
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
  const cmp = series[1] ? `<path class="lb" d="${smooth(pts(series[1]))}"/>` : '';
  return { svg: `${defs}<g class="grid">${grid}</g><path class="ar" d="${area}" style="fill:url(#${id}-b)"/>${cmp}<path class="la" d="${main}" style="stroke:url(#${id}-a)"/>`, x, y };
}
/** 游標的 x → 最近的點 */
export const lineIndexAt = (px: number, w: number, n: number) => Math.max(0, Math.min(n - 1, Math.round(((px - LINE_PAD.l) / Math.max(1, w - LINE_PAD.l - LINE_PAD.r)) * Math.max(1, n - 1))));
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
export const lineLabel = (label: string, labels: string[], series: LineSeries[], unit: string) => `${label}：${series.map((s) => `${s.name} ${labels.map((l, k) => `${l} ${withUnit(s.values[k] ?? 0, unit)}`).join('、')}`).join('；')}`;
export const lineTipValue = (v: number, unit: string) => withUnit(v, unit);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
