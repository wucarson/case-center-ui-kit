import { useMemo, type CSSProperties } from 'react';
import { chartId } from '@wucarson/amoebic-core/chart';
import {
  GAUGE_WORDS, SPARK_H, gaugeClass, gaugeDash, gaugeEnd, gaugeGradient, gaugeGeometry, gaugeTickClass, hasZones, gaugeText, gaugeNum, gaugeRound, blockStyle, meterFill, meterState, meterTick, sparkClass, sparkGeometry, sparkGradient, sparkLabel, zoneOf,
  type MeterVariant, type SparkOptions, type Tone,
} from '@wucarson/amoebic-core/measure';
import { growEnter, growValue } from '@wucarson/amoebic-core/motion';
import { useCount, useGrow } from './motion';
import { cx, styleOf } from './util';

export type { MeterVariant, SparkOptions, Tone };
const st = (o: object) => o as CSSProperties;

export interface SparklineProps extends SparkOptions {
  /** 數值（舊→新），8–30 個點 */
  values: number[];
  /** 單獨使用時給名稱：讀屏念出走勢與目前值；旁邊已有數字時不給（讀屏略過） */
  label?: string;
  /** 讀屏念目前值用的單位 */
  unit?: string;
  /** 線色：ok／warn／bad；預設主色 */
  tone?: Tone;
  /** sm：放在句子裡 */
  size?: 'sm' | 'md';
  /** 動態：第一次顯示時由左往右畫出；減少動態效果時不播 */
  animate?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 迷你趨勢線：沒有座標軸的小折線，放在表格、清單、統計卡或句子裡看走勢。規則在 core/measure.ts。 */
export function Sparkline({ values, label, unit = '', tone, size, min, max, threshold, baseline, animate, className, style }: SparklineProps) {
  const p = useGrow(animate);
  const id = useMemo(() => chartId('spk'), []);
  const g = sparkGeometry(values, { min, max, threshold, baseline });
  const Tag = size === 'sm' ? 'span' : 'div';
  const a11y = label ? { role: 'img', 'aria-label': sparkLabel(label, values, unit) } : { 'aria-hidden': true };
  return (
    <Tag className={cx(sparkClass(tone, size), growEnter(p) && 'enter', className)} style={styleOf(style)} {...a11y}>
      <svg viewBox={`0 0 100 ${SPARK_H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs dangerouslySetInnerHTML={{ __html: sparkGradient(id) }} />
        {g.th != null && <line className="spk-th" x1="0" x2="100" y1={g.th} y2={g.th} />}
        {g.base != null && <line className="spk-bl" x1="0" x2="100" y1={g.base} y2={g.base} />}
        <g><path fill={`url(#${id})`} d={g.area} /><path className="spk-l" d={g.line} /></g>
      </svg>
      <i className="spk-d" style={{ top: g.dotTop }} />
    </Tag>
  );
}

export interface GaugeProps {
  /** 名稱（顯示在下方，也是讀屏名稱） */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** 警告門檻（軌道上的小點；跨過整個儀表換警示色） */
  warn?: number;
  /** 危險門檻 */
  danger?: number;
  /** 單位，例：%、°C */
  unit?: string;
  /** 小數位數，預設 0（整數）；功率因數 0.92 給 2 */
  decimals?: number;
  /** 越大越好（電池電量、良率）：低於門檻才警告 */
  goodHigh?: boolean;
  /** sm：表格、側欄；lg：大螢幕的主角 */
  size?: 'sm' | 'md' | 'lg';
  /** 動態：第一次顯示時由下限長到目前值（數字跟著滾）；減少動態效果時不播 */
  animate?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 儀表：240° 半環看目前值落在哪個區間；跨過門檻整個儀表換色，數字下方寫出狀態。規則在 core/measure.ts。 */
export function Gauge({ label, value, min = 0, max = 100, warn, danger, unit = '', decimals = 0, goodHigh, size, animate, className, style }: GaugeProps) {
  const p = useGrow(animate), v = growValue(p, value, min);
  const state = hasZones(warn, danger), z = zoneOf(value, warn, danger, goodHigh), g = gaugeGeometry(min, max, warn, danger), e = gaugeEnd(v, min, max), r = gaugeRound(value, decimals), id = useMemo(() => chartId('gg'), []);
  const num = useCount<HTMLElement>(r, animate, Math.round(min), decimals || undefined);
  return (
    <div className={cx(gaugeClass(z, size), className)} style={styleOf(style)} role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={r} aria-valuetext={gaugeText(value, unit, z, decimals, state)}>
      <div className="gg-c">
        <svg viewBox="0 0 120 100" aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: gaugeGradient(id) }} />
          <path className="gg-tr" d={g.track} />
          <circle className="gg-h" cx={e.cx} cy={e.cy} r="10" />
          <path className="gg-v" d={g.track} pathLength={100} style={{ stroke: `url(#${id})`, strokeDasharray: gaugeDash(v, min, max) }} />
          {g.ticks.map((t, k) => <circle key={k} className={gaugeTickClass(v, t.at)} cx={t.cx} cy={t.cy} r="2.6" />)}
          <text x={g.minAt.x} y={g.minAt.y} textAnchor="middle">{min}</text>
          <text x={g.maxAt.x} y={g.maxAt.y} textAnchor="middle">{max}</text>
        </svg>
        <div className="gg-m"><b ref={num} className="num">{gaugeNum(value, decimals)}</b><small>{unit}</small>{state && <em className="gg-s">{GAUGE_WORDS.map((w) => <i key={w}>{w}</i>)}</em>}</div>
      </div>
      <p className="gg-l">{label}</p>
    </div>
  );
}

export interface MeterProps {
  /** 名稱（左上，也是讀屏名稱） */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** 警告門檻（軌道上的刻線） */
  warn?: number;
  /** 危險門檻 */
  danger?: number;
  /** 單位，預設 % */
  unit?: string;
  /** 樣式：bar＝連續橫條（預設）；blocks＝10 格方塊、一格 10%；steps＝分段等級 */
  variant?: MeterVariant;
  /** 分段版：格數（訊號、強度等級），value 是亮幾格；給了就是分段版 */
  steps?: number;
  /** 越大越好（分段版預設是） */
  goodHigh?: boolean;
  /** 固定小數位數；不給最多 1 位 */
  decimals?: number;
  /** 三個區間的文字，預設：正常／偏高／過高（goodHigh：正常／偏低／過低；分段版：良好／普通／微弱） */
  words?: string[];
  /** 動態：第一次顯示時橫條由下限長到目前值；減少動態效果時不播 */
  animate?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 量表：橫條顯示數值在已知範圍內的位置；門檻刻在軌道上，跨過時換色並寫出狀態。規則在 core/measure.ts。 */
export function Meter({ label, value, min, max, warn, danger, unit, variant, steps, goodHigh, decimals, words, animate, className, style }: MeterProps) {
  const m = meterState({ value, min, max, warn, danger, unit, variant, steps, goodHigh, decimals, words }), p = useGrow(animate);
  return (
    <div className={cx(m.cls, className)} style={styleOf(style)} role="meter" aria-label={label} aria-valuemin={m.min} aria-valuemax={m.max} aria-valuenow={value} aria-valuetext={m.valuetext}>
      <span>{label}</span>
      <b>{m.words.length > 0 && <em className="mt-s">{m.words.map((w) => <i key={w}>{w}</i>)}</em>}<i className="num">{m.text}</i></b>
      {m.cells
        ? <div className={m.steps ? 'mt-b steps' : 'mt-b blocks'}>{Array.from({ length: m.cells }, (_, j) => <i key={j} className={j < m.on ? 'on' : undefined} style={m.steps ? undefined : st(blockStyle(j))} />)}</div>
        : (
          <div className="mt-b" style={st(meterFill(growValue(p, value, m.min), m.min, m.max))}>
            <i />
            {m.warn != null && <u style={st(meterTick(m.warn, m.min, m.max))} />}
            {m.danger != null && <u style={st(meterTick(m.danger, m.min, m.max))} />}
          </div>
        )}
    </div>
  );
}
