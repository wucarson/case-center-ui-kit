/**
 * 量測：迷你趨勢線 sparkline、儀表 gauge、量表 meter、趨勢統計卡 stat-trend（contracts/ 各一份）。
 * 外觀照元件牆（.spk、.gg、.mt、.st-d、.st-t）；這裡只算路徑、座標、區間與讀屏說明，三個框架共用。
 * 顏色規則：平常只用主色，門檻用中性灰；數值跨過門檻時才換警示色或危險色，並寫出狀態文字。
 */
import { cx } from './dom';
import { fmtNum } from './chart';
import { numFixed } from './metrics';

/** 區間：0＝正常、1＝警告（偏高）、2＝危險（過高） */
export type Zone = 0 | 1 | 2;
export type Tone = 'ok' | 'warn' | 'bad';
const ZONE_CLASS = ['', 'warn', 'bad'] as const;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/**
 * 數值落在哪個區間。預設越大越糟（負載、溫度）；goodHigh 時越小越糟（訊號強度），門檻改成「小於等於」。
 * 沒給門檻就一直是 0（不換色）；元件這時也不寫狀態文字（hasZones）。
 */
export function zoneOf(value: number, warn?: number, danger?: number, goodHigh = false): Zone {
  if (goodHigh) return danger != null && value <= danger ? 2 : warn != null && value <= warn ? 1 : 0;
  return danger != null && value >= danger ? 2 : warn != null && value >= warn ? 1 : 0;
}
/** 有給門檻才寫狀態：沒有標準就不說「正常」 */
export const hasZones = (warn?: number, danger?: number) => warn != null || danger != null;
export const zoneClass = (z: Zone) => ZONE_CLASS[z];

/* ---- 迷你趨勢線 sparkline：沒有座標軸的小折線，放在表格、清單、統計卡或句子裡看走勢。 ---- */
export interface SparkOptions {
  /** 縱軸範圍；沒給依資料自動留邊 */
  min?: number;
  max?: number;
  /** 門檻（灰色虛線）：例：警戒值 */
  threshold?: number;
  /** 基準線（灰色點線）：平均、目標、上期 */
  baseline?: number;
}
export interface SparkGeometry {
  /** 線的路徑（viewBox 0 0 100 32，preserveAspectRatio="none"） */
  line: string;
  /** 線下方的淡色面積 */
  area: string;
  /** 門檻、基準線的 y；沒給是 null */
  th: number | null;
  base: number | null;
  /** 最後一點（右端圓點）的 top（%） */
  dotTop: string;
}
export const SPARK_H = 32;

export function sparkRange(values: number[], o: SparkOptions = {}): [number, number] {
  const all = [...values, ...(o.threshold != null ? [o.threshold] : []), ...(o.baseline != null ? [o.baseline] : [])];
  let lo = o.min ?? Math.min(...all), hi = o.max ?? Math.max(...all);
  if (!isFinite(lo) || !isFinite(hi)) return [0, 1];
  if (o.min == null || o.max == null) { const pad = (hi - lo || Math.abs(hi) || 1) * 0.12; if (o.min == null) lo -= pad; if (o.max == null) hi += pad; }
  return hi > lo ? [lo, hi] : [lo, lo + 1];
}

export function sparkGeometry(values: number[], o: SparkOptions = {}): SparkGeometry {
  const H = SPARK_H, n = values.length, [mn, mx] = sparkRange(values, o), step = n > 1 ? 100 / (n - 1) : 0;
  const Y = (v: number) => 2 + (1 - (v - mn) / (mx - mn)) * (H - 4);
  if (!n) return { line: '', area: '', th: null, base: null, dotTop: '50%' };
  const line = 'M' + values.map((v, k) => (k * step).toFixed(2) + ',' + Y(v).toFixed(2)).join('L');
  return {
    line,
    area: line + `L${((n - 1) * step).toFixed(2)},${H}L0,${H}Z`,
    th: o.threshold != null ? +Y(o.threshold).toFixed(2) : null,
    base: o.baseline != null ? +Y(o.baseline).toFixed(2) : null,
    dotTop: (Y(values[n - 1]) / H * 100).toFixed(2) + '%',
  };
}

/** 外框 class：tone 換線色（ok／warn／bad）；sm＝放在句子裡的小尺寸 */
export const sparkClass = (tone?: Tone, size?: 'sm' | 'md') => cx('spk', tone, size === 'sm' && 'sm');
/** 面積的漸層（每條線一組 id，同頁不撞名） */
export const sparkGradient = (id: string) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"/><stop offset="1" style="stop-color:var(--c);stop-opacity:0"/></linearGradient>`;

/** 走勢的文字：最後一點比第一點高或低超過範圍的 8%，才說上升或下降 */
export function sparkTrend(values: number[]): string {
  if (values.length < 2) return '持平';
  const [lo, hi] = [Math.min(...values), Math.max(...values)], d = values[values.length - 1] - values[0];
  if (hi === lo || Math.abs(d) < (hi - lo) * 0.08) return '持平';
  return d > 0 ? '上升' : '下降';
}
/** 單獨使用時的讀屏名稱：「北區負載：上升，目前 54%」 */
export const sparkLabel = (label: string, values: number[], unit = '') => `${label}：${sparkTrend(values)}，目前 ${fmtValue(values[values.length - 1] ?? 0, unit)}`;

/** 數值＋單位：% 緊貼數字，其他單位空一格 */
export const fmtValue = (n: number, unit = '') => fmtNum(n) + (unit === '%' ? '%' : unit ? ' ' + unit : '');

/* ---- 儀表 gauge：240° 半環；軌道上的小點是警告、危險門檻；跨過門檻整個儀表換色，數字下方寫出狀態。 ---- */
export const GAUGE_WORDS = ['正常', '警告', '危險'];
const A0 = 150, SWEEP = 240, R = 46, rad = (a: number) => (a * Math.PI) / 180;
const pt = (a: number, r: number): [number, number] => [60 + r * Math.cos(rad(a)), 60 + r * Math.sin(rad(a))];
const f2 = (n: number) => n.toFixed(2);
const arc = (f0: number, f1: number, r: number) => {
  const a0 = A0 + SWEEP * f0, a1 = A0 + SWEEP * f1, [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
  return `M${f2(x0)} ${f2(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f2(x1)} ${f2(y1)}`;
};
export interface GaugeGeometry {
  /** 軌道與數值弧共用的路徑（viewBox 0 0 120 100；數值弧用 pathLength="100" 加 stroke-dasharray） */
  track: string;
  /** 門檻小點（at＝門檻值；數值弧越過時加 on，填背景色） */
  ticks: { cx: string; cy: string; at: number }[];
  /** 最小、最大值文字的位置 */
  minAt: { x: string; y: string };
  maxAt: { x: string; y: string };
}
export function gaugeGeometry(min: number, max: number, warn?: number, danger?: number): GaugeGeometry {
  const f = (v: number) => clamp01((v - min) / (max - min || 1));
  const [x0, y0] = pt(A0, R), [x1] = pt(A0 + SWEEP, R);
  return {
    track: arc(0, 1, R),
    ticks: [warn, danger].filter((t): t is number => t != null).map((t) => { const [x, y] = pt(A0 + SWEEP * f(t), R); return { cx: f2(x), cy: f2(y), at: t }; }),
    minAt: { x: f2(x0), y: String(+f2(y0) + 14) },
    maxAt: { x: f2(x1), y: String(+f2(y0) + 14) },
  };
}
/** 數值弧末端（危險時一亮一暗的光暈，CSS 只在 .gg.bad 顯示） */
export function gaugeEnd(value: number, min: number, max: number) {
  const [x, y] = pt(A0 + SWEEP * clamp01((value - min) / (max - min || 1)), R);
  return { cx: f2(x), cy: f2(y) };
}
/** 門檻小點：空軌道上稍深灰；數值弧越過（數值 >= 門檻）時加 on，填背景色 */
export const gaugeTickClass = (value: number, at: number) => cx('gg-k', value >= at && 'on');
/** 數值弧的漸層：左淺右深，顏色跟著區間（--gg-c）；id 每個儀表要不同 */
export const gaugeGradient = (id: string) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="106" y2="0"><stop offset="0" style="stop-color:color-mix(in srgb, var(--gg-c) 45%, #fff)"/><stop offset="1" style="stop-color:var(--gg-c)"/></linearGradient>`;
/** 數值弧的長度：stroke-dasharray（pathLength=100） */
export const gaugeDash = (value: number, min: number, max: number) => `${f2(clamp01((value - min) / (max - min || 1)) * 100)} 200`;
export const gaugeClass = (z: Zone, size?: 'sm' | 'md' | 'lg') => cx('gg', ZONE_CLASS[z], size === 'sm' && 'gg-sm', size === 'lg' && 'gg-lg');
/** 顯示的數值：預設整數；decimals 固定小數位數（功率因數 0.92） */
export const gaugeRound = (value: number, decimals = 0) => +value.toFixed(decimals);
export const gaugeNum = (value: number, decimals = 0) => (decimals ? numFixed(value, decimals) : String(Math.round(value)));
/** aria-valuetext：「31 °C，警告」；沒有門檻（state＝false）只念數值 */
export const gaugeText = (value: number, unit: string, z: Zone, decimals = 0, state = true) => `${gaugeNum(value, decimals)}${unit ? ' ' + unit : ''}${state ? '，' + GAUGE_WORDS[z] : ''}`;

/* ---- 量表 meter：橫條顯示數值在已知範圍內的位置；門檻刻在軌道上，跨過時換色並寫出狀態。分段版用在等級。 ---- */
export const METER_WORDS = ['正常', '偏高', '過高'];
/** 越大越好（goodHigh）時 */
export const METER_LOW_WORDS = ['正常', '偏低', '過低'];
export const STEP_WORDS = ['良好', '普通', '微弱'];
export const meterClass = (z: Zone) => cx('mt', ZONE_CLASS[z]);
/** 位置（%）：數值條寬度、門檻刻線 */
export const meterPos = (v: number, min: number, max: number) => f2(clamp01((v - min) / (max - min || 1)) * 100) + '%';
export const meterFill = (v: number, min: number, max: number) => ({ '--p': meterPos(v, min, max) });
/** 方塊版每格的延遲：依序亮起 */
export const blockStyle = (j: number) => ({ '--j': String(j) });
export const meterTick = (t: number, min: number, max: number) => ({ '--at': meterPos(t, min, max) });
/** 顯示的數值：分段版「3 / 4」，其他「78%」「12 GB」 */
export const meterValue = (v: number, unit: string, steps?: number, decimals?: number) => (steps ? `${Math.round(v)} / ${steps}` : decimals == null ? fmtValue(v, unit) : numFixed(v, decimals) + (unit === '%' ? '%' : unit ? ' ' + unit : ''));
/** 分段版的預設門檻：剩一半以下是普通、只剩一格以下是微弱（越多越好） */
export const stepThresholds = (steps: number) => ({ warn: Math.max(1, Math.floor(steps / 2)), danger: Math.max(0, Math.floor(steps / 4)) });

/* ---- 趨勢統計卡 stat-trend：數字＋和前期比較的變化（箭頭＝增減、顏色＝好壞）＋迷你趨勢線或目標進度。 ---- */
export interface TrendStat {
  label: string;
  /** 右上角圖示（選用；同一排全部都加）：32px 淡色底塊；不用紅綠（紅綠只留給變化值） */
  icon?: import('./icons').IconName;
  value: number;
  unit?: string;
  /** 和前期比的變化（%）；正數＝增加 */
  delta?: number;
  /** 變化的單位：pt＝個百分點（數字本身是比例時，例：妥善率 89% → 92% 是增加 3 個百分點，不是 3%） */
  deltaUnit?: '%' | 'pt';
  /** 哪個方向是變好：up＝增加是好事（結案數）、down＝減少是好事（告警、處理時間）；不給＝只看增減，不分好壞 */
  better?: 'up' | 'down';
  /** 比較對象，例：較昨日、較上月 */
  compare?: string;
  /** 近期走勢（數字右邊的迷你趨勢線） */
  trend?: number[];
  /** 迷你趨勢線的基準線，例：平均 */
  baseline?: number;
  /** 目標值：給了就顯示達成進度（不顯示趨勢線） */
  target?: number;
}
/** 箭頭（正三角形，往下時轉 180°） */
export const DELTA_ARROW = '<path d="M5 1.5l4.2 6.5H.8z"/>';
export type DeltaMood = 'good' | 'bad' | 'neu';
export function deltaMood(delta: number, better?: 'up' | 'down'): DeltaMood {
  if (!better || delta === 0) return 'neu';
  return (delta > 0) === (better === 'up') ? 'good' : 'bad';
}
export const deltaClass = (delta: number, better?: 'up' | 'down') => cx('st-d', delta < 0 ? 'down' : 'up', deltaMood(delta, better));
export type DeltaUnit = '%' | 'pt';
/** 變化的數字：15%；個百分點時只有數字，單位另外寫（DELTA_PT） */
export const deltaText = (delta: number, unit: DeltaUnit = '%') => fmtNum(Math.abs(delta)) + (unit === 'pt' ? '' : '%');
export const DELTA_PT = '個百分點';
/** 讀屏：「比昨日增加 15%，變差」 */
export function deltaLabel(delta: number, better?: 'up' | 'down', compare = '較昨日', unit: DeltaUnit = '%') {
  const mood = deltaMood(delta, better), base = compare.replace(/^較/, '比');
  if (delta === 0) return `${base}持平`;
  return `${base}${delta > 0 ? '增加' : '減少'} ${deltaText(delta, unit)}${unit === 'pt' ? ' ' + DELTA_PT : ''}${mood === 'neu' ? '' : mood === 'good' ? '，變好' : '，變差'}`;
}
/** 目標進度：寬度與達成率 */
export const targetPct = (value: number, target: number) => (target > 0 ? Math.round((value / target) * 100) : 0);
export const targetStyle = (value: number, target: number) => ({ '--p': f2(target > 0 ? Math.min(100, (value / target) * 100) : 0) + '%' });
export const trendStatsStyle = (n: number) => ({ '--n': String(n) });

/** 量表要畫的全部：區間、顯示文字、讀屏文字、門檻（分段版沒給門檻時用預設）、範圍 */
/** 量表樣式：bar＝連續橫條（門檻刻線）；blocks＝10 格方塊，一格 10%（不畫刻線）；steps＝分段等級（越多越好） */
export type MeterVariant = 'bar' | 'blocks' | 'steps';
export const METER_BLOCKS = 10;
export interface MeterInput { value: number; min?: number; max?: number; warn?: number; danger?: number; unit?: string; steps?: number; goodHigh?: boolean; words?: string[]; variant?: MeterVariant; decimals?: number }
export function meterState(o: MeterInput) {
  const variant: MeterVariant = o.variant ?? (o.steps ? 'steps' : 'bar');
  const steps = variant === 'steps' ? Math.max(1, Math.round(o.steps ?? 4)) : undefined;
  const min = steps ? 0 : o.min ?? 0, max = steps ?? o.max ?? 100;
  const d = steps ? stepThresholds(steps) : { warn: undefined, danger: undefined };
  const warn = o.warn ?? d.warn, danger = o.danger ?? d.danger, goodHigh = o.goodHigh ?? !!steps;
  const z = zoneOf(o.value, warn, danger, goodHigh), state = hasZones(warn, danger), words = !state ? [] : o.words ?? (steps ? STEP_WORDS : goodHigh ? METER_LOW_WORDS : METER_WORDS), text = meterValue(o.value, o.unit ?? '%', steps, o.decimals);
  return { z, cls: meterClass(z), text, valuetext: state ? `${text}，${words[z]}` : text, words, warn, danger, min, max, steps, variant,
    /** 方塊版、分段版亮幾格 */
    on: steps ? Math.round(o.value) : variant === 'blocks' ? Math.round(Math.max(0, Math.min(1, (o.value - min) / (max - min || 1))) * METER_BLOCKS) : 0,
    /** 要畫幾格（連續版是 0） */
    cells: steps ?? (variant === 'blocks' ? METER_BLOCKS : 0) };
}
