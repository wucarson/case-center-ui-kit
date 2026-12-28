import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { FILE_ACTION_ICON, FILE_DOC, FileFocus, fileActionLabel, fileActions, fileClass, fileNote, fileParts, fileTone, type FileAction, type FileItem } from '@wucarson/amoebic-core/filelist';
import { cx, styleOf } from './util';

export type { FileAction, FileItem };

export interface FileListProps {
  items: FileItem[];
  /** 清單名稱（讀屏，預設「附件」） */
  label?: string;
  /** sm＝單行；太長時省略中段，副檔名一定看得到 */
  size?: 'sm' | 'md';
  /** 每列的操作；retry 只出現在失敗的項目 */
  actions?: FileAction[];
  onAction?: (action: FileAction, item: FileItem) => void;
  /** 點檔名時（單頁應用自己換頁：呼叫 e.preventDefault()） */
  onNavigate?: (item: FileItem, e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 檔案項目：附件或下載清單。規則在 core/filelist.ts。 */
export function FileList({ items, label = '附件', size, actions, onAction, onNavigate, className, style }: FileListProps) {
  const root = useRef<HTMLUListElement>(null), focus = useRef<FileFocus | null>(null);
  focus.current ??= new FileFocus(() => root.current);
  useEffect(() => focus.current!.settle(), [items]);
  useEffect(() => () => focus.current!.destroy(), []);
  return (
    <ul ref={root} className={cx('fli-l', className)} aria-label={label} style={styleOf(style)}>
      {items.map((f, i) => {
        const [base, ext] = fileParts(f.name), name = <><span>{base}</span>{ext && <span>{ext}</span>}</>, acts = fileActions(f, actions);
        return (
          <li key={f.id} className={fileClass(f, size)}>
            <span className="fli-i" style={{ '--tone': fileTone(f.name) } as CSSProperties} aria-hidden="true">{f.thumbnail ? <img src={f.thumbnail} alt="" /> : <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FILE_DOC }} />}</span>
            <span className="fli-b"><span className="fli-n" title={size === 'sm' ? f.name : undefined}>{f.href && !f.disabled ? <a href={f.href} onClick={onNavigate && ((e) => onNavigate(f, e))}>{name}</a> : name}</span><small>{fileNote(f, size)}</small></span>
            {acts.length > 0 && <span className="fli-a">{acts.map((a) => <button key={a} type="button" className="b2 ico gh" aria-label={fileActionLabel(a, f)} disabled={f.disabled} onClick={() => { focus.current!.press(i); onAction?.(a, f); }}><svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FILE_ACTION_ICON[a] }} /></button>)}</span>}
          </li>
        );
      })}
    </ul>
  );
}
