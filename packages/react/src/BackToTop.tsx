import { useEffect, useState, type CSSProperties, type RefObject } from 'react';
import { scrollToTop, TOP_ICON, TOP_LABEL, toTopClass, watchToTop } from '@wucarson/amoebic-core/totop';
import { cx, styleOf } from './util';

export interface BackToTopProps {
  /** 捲動區；不給就是整頁。給了就貼在區塊右下角（和捲動區放在同一個 position: relative 的外框裡） */
  target?: RefObject<HTMLElement | null>;
  /** 捲過幾個畫面高（捲動區＝區塊高）才出現；預設整頁 2、捲動區 1 */
  threshold?: number;
  /** 強制顯示／隱藏（預設依捲動位置） */
  show?: boolean;
  label?: string;
  className?: string;
  style?: string | CSSProperties;
}

/** 返回頂端：捲過一段才浮出，點了平滑捲回。規則在 core/totop.ts。 */
export function BackToTop({ target, threshold = target ? 1 : 2, show, label = TOP_LABEL, className, style }: BackToTopProps) {
  const [auto, setAuto] = useState(false);
  useEffect(() => watchToTop(target?.current, threshold, setAuto), [target, threshold]);
  const on = show ?? auto;
  return <button type="button" className={cx(toTopClass({ inside: !!target, show: on }), className)} aria-label={label} tabIndex={on ? undefined : -1} aria-hidden={on ? undefined : true} style={styleOf(style)} onClick={() => scrollToTop(target?.current)}><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TOP_ICON }} /></button>;
}
