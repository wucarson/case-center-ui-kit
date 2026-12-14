import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { COPY_DONE_MS, COPY_DONE_TEXT, copyLabel, copyText } from '@wucarson/amoebic-core/copy';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface CopyProps {
  value: string;
  /** 要複製什麼（按鈕名稱：複製＋label） */
  label: string;
  /** 顯示值（false：只有按鈕，值已經在旁邊） */
  showValue?: boolean;
  /** 一開始就是「已複製」（展示、截圖用） */
  defaultCopied?: boolean;
  onCopy?: (ok: boolean) => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 複製：圖示變勾、提示「已複製」2 秒；不支援剪貼簿時改成選取文字。規則在 core/copy.ts。 */
export function Copy({ value, label, showValue = true, defaultCopied, onCopy, className, style }: CopyProps) {
  const [done, setDone] = useState(!!defaultCopied);
  const code = useRef<HTMLElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const ok = await copyText(value, code.current);
    onCopy?.(ok);
    if (!ok) return;
    setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), COPY_DONE_MS);
  };
  return (
    <span className={cx('cpy-f', className)} style={styleOf(style)}>
      {showValue && <code ref={code}>{value}</code>}
      <button className={cx('b2 ico gh cpy', done && 'done')} type="button" aria-label={copyLabel(label)} onClick={copy}><Icon name="copy" className="cpy-i" /><Icon name="check" className="cpy-ok" /></button>
      <output className="cpy-s sr-t">{done ? COPY_DONE_TEXT : ''}</output>
      <span className={cx('tt', done && 'show')} aria-hidden="true">{COPY_DONE_TEXT}</span>
    </span>
  );
}
