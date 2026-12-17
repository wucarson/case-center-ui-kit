import type { CSSProperties } from 'react';
import {
  legendDotStyle, numText, segmentBarLabel, segmentStyle, segmentTotal, statClass, statsClass, statsStyle, type BarSegment, type StatItem,
} from '@wucarson/amoebic-core/metrics';
import { fmtNum } from '@wucarson/amoebic-core/chart';
import { DELTA_ARROW, DELTA_PT, deltaClass, deltaLabel, deltaText, targetPct, targetStyle, trendStatsStyle, type TrendStat } from '@wucarson/amoebic-core/measure';
import { growValue } from '@wucarson/amoebic-core/motion';
import { Sparkline } from './Measure';
import { useCount, useGrow } from './motion';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export type { BarSegment, StatItem, TrendStat };

/** 數字：animate 時第一次顯示從 0 滾上來，換值從舊值滾到新值 */
function Num({ value, animate }: { value: number | string; animate?: boolean }) {
  const el = useCount<HTMLElement>(value, animate);
  return <b ref={el} className="num">{numText(value)}</b>;
}

export interface StatRowProps {
  /** 2–4 個重點數字 */
  items: StatItem[];
  /** 動態：第一次顯示時數字從 0 滾上來（趨勢線由左往右畫出），之後數字變動時滾動更新 */
  animate?: boolean;
  /** 第一張是總數、後面是組成：放不下一排時總數佔滿一列，組成在下面並排（建議 3 張） */
  lead?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 統計卡：一列重點數字；第一個常設為重點（hot，主色）。規則在 core/metrics.ts。 */
export function StatRow({ items, animate, lead, className, style }: StatRowProps) {
  return (
    <div className={cx(statsClass(lead), className)} role="list" style={{ ...(statsStyle(items.length) as CSSProperties), ...(styleOf(style) ?? {}) }}>
      {items.map((s) => (
        <div key={s.label} className={statClass(s.hot)} role="listitem">
          <span>{s.label}</span><Num value={s.value} animate={animate} />{s.unit && <small>{s.unit}</small>}{s.icon && <i className="st-ic" aria-hidden="true"><Icon name={s.icon} /></i>}
        </div>
      ))}
    </div>
  );
}

export interface SegmentedBarProps {
  segments: BarSegment[];
  /** 總數後的單位，例：「件工單」 */
  unit?: string;
  /** 動態：第一次顯示時比例條由 0 長出來、數字從 0 滾上來，之後數字變動時滾動更新 */
  animate?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 分段統計條：總數＋比例條＋圖例數字（顏色不是唯一資訊）。規則在 core/metrics.ts。 */
export function SegmentedBar({ segments, unit = '件', animate, className, style }: SegmentedBarProps) {
  const p = useGrow(animate);
  return (
    <div className={cx('sb', className)} style={styleOf(style)}>
      <div className="sb-h"><Num value={segmentTotal(segments)} animate={animate} /><span>{unit}</span></div>
      <div className="sb-b" role="img" aria-label={segmentBarLabel(segments, unit)}>
        {segments.map((s, i) => <i key={s.label} style={segmentStyle({ ...s, value: growValue(p, s.value) }, i) as CSSProperties} />)}
      </div>
      <div className="sb-l">
        {segments.map((s, i) => <span key={s.label}><i style={legendDotStyle(s, i) as CSSProperties} />{s.label}<Num value={s.value} animate={animate} /></span>)}
      </div>
    </div>
  );
}

export interface StatTrendProps {
  /** 2–4 個數字；每個可加變化（delta）、近期走勢（trend）或目標（target） */
  items: TrendStat[];
  /** 動態：第一次顯示時數字從 0 滾上來（趨勢線由左往右畫出），之後數字變動時滾動更新 */
  animate?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 趨勢統計卡：數字＋和前期比較的變化（箭頭＝增減、顏色＝好壞）＋迷你趨勢線或目標進度。規則在 core/measure.ts。 */
export function StatTrend({ items, animate, className, style }: StatTrendProps) {
  return (
    <div className={cx('stats', className)} role="list" style={{ ...(trendStatsStyle(items.length) as CSSProperties), ...(styleOf(style) ?? {}) }}>
      {items.map((s) => (
        <div key={s.label} className="stat" role="listitem">
          <span>{s.label}</span>
          <div className="st-m"><p><Num value={s.value} animate={animate} />{s.unit && <small>{s.unit}</small>}</p>{s.trend && s.target == null && <Sparkline values={s.trend} baseline={s.baseline} animate={animate} />}</div>
          {s.delta != null && (
            <p className="st-dr">
              <strong className={deltaClass(s.delta, s.better)} aria-hidden="true"><svg viewBox="0 0 10 10" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DELTA_ARROW }} /><i className="num">{deltaText(s.delta, s.deltaUnit)}</i>{s.deltaUnit === 'pt' && <i>{DELTA_PT}</i>}</strong>
              <em aria-hidden="true">{s.compare ?? '較昨日'}</em><em className="st-sr">{deltaLabel(s.delta, s.better, s.compare, s.deltaUnit)}</em>
            </p>
          )}
          {s.target != null && (
            <div className="st-t" style={targetStyle(s.value, s.target) as CSSProperties}><i /><p className="st-tc"><strong className="num">{targetPct(s.value, s.target)}%</strong><em>已達成</em><em className="r">目標</em><strong className="num">{fmtNum(s.target)}</strong></p></div>
          )}
          {s.icon && <i className="st-ic" aria-hidden="true"><Icon name={s.icon} /></i>}
        </div>
      ))}
    </div>
  );
}
