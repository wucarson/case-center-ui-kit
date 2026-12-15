import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { clampSplit, dragSplit, handleClass, handleOrientation, loadSplit, saveSplit, splitClass, splitKey, splitStyle, type SplitDirection } from '@wucarson/amoebic-core/splitter';
import { useControlled } from './form';
import { cx, styleOf } from './util';

export interface SplitterProps {
  /** 第一欄的比例（%） */
  value?: number;
  onChange?: (v: number) => void;
  /** 預設比例（也是雙擊、Enter 回到的值） */
  default?: number;
  min?: number;
  max?: number;
  /** 把手的名稱（讀屏），例：調整案件清單寬度 */
  label?: string;
  direction?: SplitDirection;
  disabled?: boolean;
  /** 記住比例：存在 localStorage 的名稱 */
  persist?: string;
  first: ReactNode;
  second: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 分隔欄：拖曳中間的把手調整兩欄比例；方向鍵每次 10%。規則在 core/splitter.ts。 */
export function Splitter({ value, onChange, default: def = 50, min = 20, max = 80, label = '調整寬度', direction = 'horizontal', disabled, persist, first, second, className, style }: SplitterProps) {
  const [v, setV] = useControlled(value, loadSplit(persist, def), onChange, def);
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null), id = useId();
  const set = (n: number) => { const c = clampSplit(n, min, max); setV(c); saveSplit(persist, c); };
  useEffect(() => { if (v < min || v > max) setV(clampSplit(v, min, max)); }, [min, max]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const n = splitKey(e.key, v, { min, max, def, dir: direction });
    if (n == null) return;
    e.preventDefault();
    set(n);
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    setDrag(true);
    dragSplit(e.currentTarget, box.current!, e.nativeEvent, { min, max, dir: direction }, set, () => setDrag(false));
  };
  return (
    <div ref={box} className={cx(splitClass(direction, disabled), className)} style={{ ...(splitStyle(v) as CSSProperties), ...(styleOf(style) ?? {}) }}>
      <div className="split-p" id={id}>{first}</div>
      <div className={handleClass(drag)} role="separator" tabIndex={disabled ? -1 : 0} aria-orientation={handleOrientation(direction)} aria-valuenow={Math.round(v)} aria-valuemin={min} aria-valuemax={max}
        aria-label={label} aria-controls={id} aria-disabled={disabled ? 'true' : undefined} onKeyDown={onKey} onPointerDown={onDown} onDoubleClick={() => !disabled && set(def)}><i /></div>
      <div className="split-p">{second}</div>
    </div>
  );
}
