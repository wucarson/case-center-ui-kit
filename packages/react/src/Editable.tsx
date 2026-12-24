import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { editableClass, editableName, editError, editKey } from '@wucarson/amoebic-core/editable';
import { useControlled } from './form';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface EditableProps {
  /** 欄位名稱（讀屏），例：案場名稱 */
  label: string;
  value?: string;
  defaultValue?: string;
  /** 存檔時呼叫（值有變才呼叫） */
  onChange?: (v: string) => void;
  /** 空白時的提示字，例：加上備註 */
  placeholder?: string;
  /** 多行：Enter 換行，Ctrl／⌘＋Enter 存 */
  multiline?: boolean;
  required?: boolean;
  maxLength?: number;
  /** 檢查內容；回傳錯誤說明，沒問題回傳空值 */
  validate?: (v: string) => string | null | undefined;
  /** 離開欄位時：save 存（預設）、cancel 還原 */
  blur?: 'save' | 'cancel';
  /** 儲存中：淡化、不能再點 */
  saving?: boolean;
  /** 外部錯誤（例：伺服器拒絕），顯示在下方 */
  error?: string;
  disabled?: boolean;
  /** 一開始就在編輯中，與草稿內容（展示、截圖用） */
  defaultEditing?: boolean;
  defaultDraft?: string;
  className?: string;
  style?: string | CSSProperties;
}

/** 行內編輯：平常是文字，點一下就地變成欄位；一次改一個值。規則在 core/editable.ts。 */
export function Editable({ label, value, defaultValue, onChange, placeholder, multiline, required, maxLength, validate, blur = 'save', saving, error, disabled, defaultEditing, defaultDraft, className, style }: EditableProps) {
  const [v, setV] = useControlled(value, defaultValue, onChange, '');
  const [on, setOn] = useState(!!defaultEditing);
  const [draft, setDraft] = useState(defaultDraft ?? v);
  const [err, setErr] = useState('');
  const btn = useRef<HTMLButtonElement>(null), field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  // act：'open' 開啟後聚焦全選；'back' 關閉後焦點回到文字
  const act = useRef<'open' | 'back' | null>(null), live = useRef(on);
  useEffect(() => {
    if (act.current === 'open') { field.current?.focus(); field.current?.select(); }
    if (act.current === 'back') btn.current?.focus({ preventScroll: true });
    act.current = null;
  }, [on]);
  const open = () => { if (disabled || saving) return; setDraft(v); setErr(''); act.current = 'open'; live.current = true; setOn(true); };
  const close = (save: boolean, back: boolean) => {
    if (!live.current) return;
    if (save) {
      const m = editError(draft, { required, validate });
      if (m && back) { setErr(m); return; }
      if (!m && draft !== v) setV(draft);
    }
    live.current = false; act.current = back ? 'back' : null;
    setErr(''); setOn(false);
  };
  const onKeyDown = (e: KeyboardEvent) => { const k = editKey(e.nativeEvent, multiline); if (!k) return; e.preventDefault(); e.stopPropagation(); close(k === 'save', true); };
  const msg = (on && err) || error || '';
  const f = {
    ref: field, className: 'edt-f', value: draft, 'aria-label': label, required, maxLength, tabIndex: on ? 0 : -1, 'aria-invalid': msg ? ('true' as const) : undefined,
    onChange: (e: { target: { value: string } }) => { setDraft(e.target.value); if (err) setErr(''); }, onKeyDown, onBlur: () => close(blur === 'save', false),
  };
  return (
    <span className={cx(editableClass({ editing: on, error: msg }), className)} aria-busy={saving || undefined} style={styleOf(style)}>
      <button ref={btn} type="button" className="edt-p" aria-label={editableName(label, v, placeholder)} disabled={disabled} onClick={open}><span className={v ? undefined : 'edt-ph'}>{v || placeholder}</span>{!disabled && <Icon name="edit" />}</button>
      {multiline ? <textarea rows={2} {...f} /> : <input type="text" {...f} />}
      {msg && <span className="edt-x" role="alert">{msg}</span>}
    </span>
  );
}
