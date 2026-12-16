import type { CSSProperties, ReactNode } from 'react';
import {
  SPINNER_LABEL, progressAria, progressClass, progressDetail, progressSteps, progressTrackClass, progressWidth, ringClass, ringP, ringText, spinnerClass,
  type ProgressState, type ProgressTone, type SpinnerSize,
} from '@wucarson/amoebic-core/progress';
import { cx, styleOf } from './util';

export interface ProgressProps extends ProgressState {
  /** 標籤：寫在條的左上方 */
  label: string;
  size?: 'sm' | 'md' | 'lg';
  /** ok＝完成、bad＝失敗（一定要配文字） */
  tone?: ProgressTone;
  className?: string;
  style?: string | CSSProperties;
}

/** 進度條：已知完成比例的工作。數字寫在標籤旁；完成、失敗要配文字。規則在 core/progress.ts。 */
export function Progress({ label, size, tone, className, style, ...s }: ProgressProps) {
  return (
    <div className={cx(progressClass(size, tone), className)} style={styleOf(style)}>
      <span>{label}</span>
      <b>{progressDetail(s)}</b>
      <div className={progressTrackClass(s)} {...progressAria(label, s)}>
        {s.steps
          ? progressSteps(s).map((on, i) => <i key={i} className={on ? 'on' : undefined} />)
          : <i style={s.indeterminate ? undefined : ({ '--p': progressWidth(s) } as CSSProperties)} />}
      </div>
    </div>
  );
}

export interface ProgressRingProps extends Omit<ProgressState, 'steps'> {
  /** 報讀用名稱（預設「進度」） */
  label?: string;
  size?: 'md' | 'lg';
  tone?: ProgressTone;
  className?: string;
  style?: string | CSSProperties;
}

/** 圓環進度：空間小、放在卡片角落時用；中間寫百分比或 detail。 */
export function ProgressRing({ label = '進度', size, tone, className, style, ...s }: ProgressRingProps) {
  const p = ringP(s);
  return (
    <span className={cx(ringClass(size, tone, s.indeterminate), className)} {...progressAria(label, s)} style={{ ...(p === undefined ? {} : { '--p': p }), ...styleOf(style) } as CSSProperties}>
      {ringText(s)}
    </span>
  );
}

export interface SpinnerProps {
  size?: SpinnerSize;
  /** 沒有文字時的報讀名稱（預設「載入中」） */
  label?: string;
  /** 旁邊的文字：有文字時轉圈不讀出、文字 role="status" */
  children?: ReactNode;
  className?: string;
}

/** 載入中：不知道要多久的等待。顏色跟著文字。 */
export function Spinner({ size, label = SPINNER_LABEL, children, className }: SpinnerProps) {
  if (children === undefined || children === null || children === '') return <span className={cx(spinnerClass(size), className)} role="status" aria-label={label} />;
  return <span className={cx('spn-t', className)} role="status"><span className={spinnerClass(size)} aria-hidden="true" />{children}</span>;
}

export interface BusyProps {
  /** 重新載入中：蓋上半透明＋轉圈（160ms 後才出現），並擋住操作 */
  busy?: boolean;
  /** 區塊名稱（報讀用） */
  label?: string;
  /** 帶文字：轉圈＋文字放在浮起的小膠囊，例：更新中（要讓人知道在做什麼時才加） */
  text?: string;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 區域重新載入：已有內容重新抓資料時用；第一次載入改用骨架。 */
export function Busy({ busy, label, text, children, className, style }: BusyProps) {
  const attrs = busy ? ({ 'aria-busy': 'true', inert: '' } as Record<string, string>) : {};
  return <div className={cx('busy', className)} style={styleOf(style)} aria-label={label} {...attrs}>{children}{text && <span className="busy-l" role="status"><span className="spn" aria-hidden="true" />{text}</span>}</div>;
}
