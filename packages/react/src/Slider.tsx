import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { fracVar, rangeClamp, rangeNote, sliderFrac, sliderText, thumbRange } from '@wucarson/amoebic-core/slider';
import { NumberInput } from './NumberInput';
import { cx, styleOf } from './util';

interface Base {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** 數值顯示格式，例：(v) => v + '%'；也用在報讀 */
  format?: (v: number) => string;
  /** 標籤右邊顯示數值（預設 true） */
  showValue?: boolean;
  disabled?: boolean;
  className?: string;
  style?: string | CSSProperties;
}
export interface SliderProps extends Base { value: number; onChange?: (v: number) => void }

/** 滑桿：拖曳調整數值；位置比精確數字重要時用。原生 range（方向鍵、Home／End 內建）。規則在 core/slider.ts。 */
export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, format, showValue = true, disabled, className, style }: SliderProps) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <label className={cx('sld-w', className)} style={styleOf(style)}>
      <span>{label}</span>
      {showValue && <b>{sliderText(v, format)}</b>}
      <input className="sld" type="range" min={min} max={max} step={step} value={v} disabled={disabled} aria-valuetext={format ? format(v) : undefined}
        style={{ '--v': fracVar(sliderFrac(v, min, max)) } as CSSProperties} onChange={(e) => { setV(+e.target.value); onChange?.(+e.target.value); }} />
    </label>
  );
}

export interface RangeSliderProps extends Base {
  value: [number, number];
  onChange?: (v: [number, number]) => void;
  /** 兩點的報讀名稱（預設「最低○○」「最高○○」） */
  names?: [string, string];
  /** 兩點至少差多少（預設一個 step） */
  gap?: number;
  /** 加兩個數字輸入框：要輸入精確數字時開；Enter 或離開欄位才更新滑桿，超出範圍自動調整並說明 */
  inputs?: boolean;
  /** 單位，例：%；輸入框和數值都會顯示 */
  unit?: string;
}

/** 區間滑桿：兩個圓點選一段範圍（例：價格）。 */
export function RangeSlider({ label, value, onChange, min = 0, max = 100, step = 1, gap = step, names, inputs, unit, format: fmt, showValue = true, disabled, className, style }: RangeSliderProps) {
  const [v, setV] = useState<[number, number]>(value);
  useEffect(() => setV(value), [value[0], value[1]]);
  const [note, setNote] = useState('');
  const format = fmt ?? (unit ? (n: number) => n + unit : undefined);
  const nm = names ?? [`最低${label}`, `最高${label}`];
  const set = (which: 0 | 1, n: number) => { const next = rangeClamp(n, which, v, gap); setV(next); setNote(''); onChange?.(next); };
  return (
    <div className={cx('sld-w', className)} role="group" aria-label={`${label}區間`} style={styleOf(style)}>
      <span>{label}</span>
      {showValue && <b>{`${sliderText(v[0], format)} – ${sliderText(v[1], format)}`}</b>}
      <div className={cx('rng', disabled && 'dis')} style={{ '--a': fracVar(sliderFrac(v[0], min, max)), '--b': fracVar(sliderFrac(v[1], min, max)) } as CSSProperties}>
        {([0, 1] as const).map((i) => (
          <input key={i} className="sld" type="range" min={min} max={max} step={step} value={v[i]} disabled={disabled} aria-label={nm[i]} aria-valuetext={sliderText(v[i], format)} onChange={(e) => set(i, +e.target.value)} />
        ))}
      </div>
      {inputs && (
        <div className="rng-in">
          {([0, 1] as const).map((i) => {
            const t = thumbRange(i, v, { min, max, step, gap });
            return (
              <Fragment key={i}>
                {i === 1 && <i aria-hidden="true" />}
                <NumberInput size="sm" width={5} label={nm[i]} value={v[i]} {...t} unit={unit} disabled={disabled} onChange={(n) => set(i, n)} onAdjust={(raw, n) => setNote(rangeNote(raw, n, { min, max, step }, t, format))} />
              </Fragment>
            );
          })}
        </div>
      )}
      {inputs && <div className="rng-n" aria-live="polite">{note}</div>}
    </div>
  );
}
