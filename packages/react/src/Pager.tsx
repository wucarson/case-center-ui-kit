import type { CSSProperties, MouseEvent } from 'react';
import { PAGER_ICON, PAGER_LABEL, pagerName, pagerText, type PagerDirection, type PagerLink } from '@wucarson/amoebic-core/pager';
import { cx, styleOf } from './util';

export type { PagerDirection, PagerLink };

export interface PagerProps {
  /** 沒有上一頁就不給 */
  prev?: PagerLink | null;
  next?: PagerLink | null;
  /** nav 的名稱（預設「上一頁與下一頁」） */
  label?: string;
  /** 點連結時（單頁應用自己換頁：呼叫 e.preventDefault()） */
  onNavigate?: (direction: PagerDirection, e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 上一頁／下一頁：有順序的頁面。規則在 core/pager.ts。 */
export function Pager({ prev, next, label = PAGER_LABEL, onNavigate, className, style }: PagerProps) {
  const link = (d: PagerDirection, l: PagerLink) => {
    const icon = <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PAGER_ICON[d] }} />;
    return <a className={cx('pgr-a', d === 'next' && 'next')} rel={d} href={l.href} aria-label={pagerName(d, l)} onClick={onNavigate && ((e) => onNavigate(d, e))}>{d === 'prev' && icon}<b>{pagerText(d, l)}</b>{d === 'next' && icon}</a>;
  };
  return <nav className={cx('pgr', className)} aria-label={label} style={styleOf(style)}><div className="pgr-l">{prev && link('prev', prev)}{next && link('next', next)}</div></nav>;
}
