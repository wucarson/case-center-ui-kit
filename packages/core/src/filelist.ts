/**
 * 檔案項目 file-list（contracts/file-list.json）：附件、下載清單。
 * 依副檔名決定類型與顏色；失敗的項目寫原因並提供重試；按了操作後那一列消失時，焦點移到相鄰的一列。
 */
import { cx } from './dom';

export type FileAction = 'download' | 'remove' | 'retry';
export interface FileItem {
  id: string;
  /** 檔名（含副檔名） */
  name: string;
  /** 大小、時間，例：2.4 MB・今天 09:20 */
  meta?: string;
  /** 整列可點時的連結 */
  href?: string;
  /** 圖片縮圖 */
  thumbnail?: string;
  /** 失敗原因（有給就是失敗） */
  error?: string;
  disabled?: boolean;
}

const KIND: Record<string, [string, string]> = {};
const kind = (exts: string, label: string, tone: string) => exts.split(' ').forEach((e) => { KIND[e] = [label, tone]; });
kind('pdf', 'PDF', 'var(--danger-fg)'); kind('xlsx xls csv', 'Excel', 'var(--ok-fg)'); kind('docx doc', 'Word', 'var(--primary)');
kind('jpg jpeg png gif webp svg heic', '圖片', 'var(--cat4)'); kind('zip rar 7z', '壓縮檔', 'var(--warn-fg)');

/** 檔名拆成主檔名與副檔名（省略時副檔名一定看得到） */
export function fileParts(name: string): [string, string] { const i = name.lastIndexOf('.'); return i > 0 ? [name.slice(0, i), name.slice(i)] : [name, '']; }
const kindOf = (name: string) => KIND[fileParts(name)[1].slice(1).toLowerCase()] ?? ['檔案', 'var(--primary)'];
export const fileTone = (name: string) => kindOf(name)[1];
/** 第二行：失敗寫原因；一般寫「類型・說明」；單行與停用只寫說明 */
export const fileNote = (f: FileItem, size?: 'sm' | 'md') => (f.error ?? (size === 'sm' || f.disabled ? f.meta ?? '' : [kindOf(f.name)[0], f.meta].filter(Boolean).join('・')));
export const fileClass = (f: FileItem, size?: 'sm' | 'md') => cx('fli', size === 'sm' && 'sm', !!f.href && 'go', !!f.error && 'fail', f.disabled && 'dis');
/** 這一列要顯示的操作：失敗的不能下載，沒失敗的不用重試 */
export const fileActions = (f: FileItem, actions: FileAction[] = []) => actions.filter((a) => a !== (f.error ? 'download' : 'retry'));
const TEXT: Record<FileAction, string> = { download: '下載', remove: '移除', retry: '重試' };
export const fileActionLabel = (a: FileAction, f: FileItem) => `${TEXT[a]} ${f.name}`;
export const FILE_DOC = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';
export const FILE_ACTION_ICON: Record<FileAction, string> = { download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', remove: '<path d="M18 6L6 18M6 6l12 12"/>', retry: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>' };

/** 按了操作後按鈕或整列消失：焦點移到同位置的那一列，沒有就移到清單，不會掉回頁首 */
export class FileFocus {
  private at: number | null = null;
  constructor(private readonly root: () => HTMLElement | null | undefined) {}
  private readonly clear = () => { this.at = null; };
  press(index: number) { this.at = index; document.addEventListener('pointerdown', this.clear, { once: true, capture: true }); }
  /** 清單更新後呼叫 */
  settle() {
    const root = this.root(), on = document.activeElement;
    if (this.at == null || !root) return;
    if (on && on !== document.body) { if (!root.contains(on)) this.at = null; return; }
    const rows = root.querySelectorAll('.fli'), row = rows[Math.min(this.at, rows.length - 1)], to = row?.querySelector<HTMLElement>('button:not(:disabled), a[href]');
    this.at = null;
    if (!to) root.tabIndex = -1;
    (to ?? root).focus();
  }
  destroy() { document.removeEventListener('pointerdown', this.clear, true); }
}
