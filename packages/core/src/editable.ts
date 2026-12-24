/**
 * 行內編輯 editable（contracts/editable.json）：平常是文字（按鈕），點一下就地變成欄位；一次改一個值。
 * Enter 存、Esc 取消、離開欄位存（blur="cancel" 改成取消）；多行 Ctrl／⌘＋Enter 存、Enter 換行。
 * 不合規定：Enter 留在欄位並用文字說明；離開欄位則還原。
 */
import { cx } from './dom';

export const EDIT_REQUIRED = '不能空白';
export interface EditRules { required?: boolean; validate?: (v: string) => string | null | undefined }
export const editableClass = (o: { editing?: boolean; error?: string | null }) => cx('edt', o.editing && 'on', o.editing && o.error && 'bad');
/** 錯誤說明；沒問題回空字串 */
export const editError = (v: string, r: EditRules = {}) => (r.required && !v.trim() ? EDIT_REQUIRED : r.validate?.(v) || '');
export const editableName = (label: string, value: string, placeholder?: string) => `${label}：${value || placeholder || ''}`;

/** 欄位裡的按鍵：存、取消或不處理（中文輸入法選字中的 Enter 不算） */
export function editKey(e: { key: string; ctrlKey: boolean; metaKey: boolean; isComposing?: boolean; keyCode?: number }, multiline?: boolean): 'save' | 'cancel' | null {
  if (e.isComposing || e.keyCode === 229) return null;
  if (e.key === 'Escape') return 'cancel';
  if (e.key === 'Enter' && (!multiline || e.ctrlKey || e.metaKey)) return 'save';
  return null;
}
