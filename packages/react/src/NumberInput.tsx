import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { atMax, atMin, formatNum, holdRepeat, numButtonClass, numClass, numKey, numStyle, numValueText, parseNum, snapNum, type NumSize } from '@wucarson/amoebic-core/number';
import { useControlled } from './form';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface NumberInputProps {
  value?: number;
  defaultValue?: number;
  onChange?: (v: number) => void;
  /** 輸入的數字超出範圍或沒對齊間距、被自動調整時呼叫（raw＝輸入的，value＝調整後的） */
  onAdjust?: (raw: number, value: number) => void;
  min?: number;
  max?: number;
  /** 間距（也決定小數位數，例：0.5） */
  step?: number;
  /** 單位，放數字右邊，例：秒、%、kW */
  unit?: string;
  /** 欄位名稱（讀屏）；放在 FormField 裡也要給 */
  label: string;
  size?: NumSize;
  /** 欄位寬度（字元數），預設 4 */
  width?: number;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  name?: string;
  onBlur?: () => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 數字輸入：減、加按鈕夾著數字；長按連續加減，到上下限按鈕停用；上下鍵、PageUp／Down、Home／End。規則在 core/number.ts。 */
export function NumberInput({ value, defaultValue, onChange, onAdjust, min, max, step = 1, unit, label, size, width, invalid, disabled, readOnly, id, name, onBlur, className, style }: NumberInputProps) {
  const r = { min, max, step };
  const [v, setV] = useControlled(value, defaultValue, onChange, min ?? 0);
  const [draft, setDraft] = useState<string | null>(null);
  const [press, setPress] = useState<'dec' | 'inc' | null>(null);
  const cur = useRef(v), inp = useRef<HTMLInputElement>(null), stop = useRef<(() => void) | null>(null);
  cur.current = v;
  useEffect(() => () => stop.current?.(), []);
  const set = (n: number) => { if (n !== cur.current) { cur.current = n; setV(n); } };
  const commit = () => { if (draft === null) return; const x = parseNum(draft); setDraft(null); const n = snapNum(x ?? cur.current, r); set(n); if (x !== null && x !== n) onAdjust?.(x, n); };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { commit(); return; }
    if (readOnly) return;
    const n = numKey(e.key, draft !== null ? parseNum(draft) ?? cur.current : cur.current, r);
    if (n == null) return;
    e.preventDefault();
    setDraft(null);
    set(n);
  };
  const off = disabled || readOnly;
  const down = (d: -1 | 1) => (e: PointerEvent<HTMLButtonElement>) => {
    if (off || e.button !== 0 || e.currentTarget.disabled) return;
    e.preventDefault();
    inp.current?.focus({ preventScroll: true });
    commit();
    stop.current?.();
    setPress(d < 0 ? 'dec' : 'inc');
    stop.current = holdRepeat(() => { const n = snapNum(cur.current + d * step, r); if (n === cur.current) return false; set(n); return true; }, () => setPress(null));
  };
  const up = () => { stop.current?.(); stop.current = null; };
  const btn = (k: 'dec' | 'inc') => {
    const lim = k === 'dec' ? atMin(v, r) : atMax(v, r);
    return (
      <button type="button" className={numButtonClass(k, press === k)} tabIndex={-1} aria-label={k === 'dec' ? '減少' : '增加'} disabled={off || lim}
        onPointerDown={down(k === 'dec' ? -1 : 1)} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}><Icon name={k === 'dec' ? 'dash' : 'plus'} /></button>
    );
  };
  return (
    <div className={cx(numClass({ size, invalid, disabled, readOnly }), className)} style={{ ...(numStyle(width) as CSSProperties), ...(styleOf(style) ?? {}) }}>
      {btn('dec')}
      <label className="num-f">
        <input ref={inp} type="text" inputMode="decimal" role="spinbutton" autoComplete="off" id={id} name={name} value={draft ?? formatNum(v, step)} aria-label={label}
          aria-valuemin={min} aria-valuemax={max} aria-valuenow={v} aria-valuetext={numValueText(v, step, unit)} aria-invalid={invalid ? 'true' : undefined}
          disabled={disabled} readOnly={readOnly} data-step={step}
          onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={() => { commit(); onBlur?.(); }} />
        {unit && <span className="num-u">{unit}</span>}
      </label>
      {btn('inc')}
    </div>
  );
}
