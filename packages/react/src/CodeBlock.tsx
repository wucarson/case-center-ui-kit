import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CODE_COPY_FAIL, codeClass, codeLines, codeName } from '@wucarson/amoebic-core/codeblock';
import { COPY_DONE_MS, COPY_DONE_TEXT, copyLabel, copyText } from '@wucarson/amoebic-core/copy';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface CodeBlockProps {
  code: string;
  /** 檔名：顯示檔名列 */
  title?: string;
  lineNumbers?: boolean;
  /** 要標示的行（從 1 開始） */
  highlight?: number[];
  /** 行首 +、- 用增減底色 */
  diff?: boolean;
  /** 單行指令：開頭加 $（不會被複製） */
  command?: boolean;
  /** 一開始就是「已複製」（展示、截圖用） */
  defaultCopied?: boolean;
  onCopy?: (ok: boolean) => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 程式碼區塊：程式碼、設定或指令，可以一鍵複製。規則在 core/codeblock.ts。 */
export function CodeBlock({ code, title, lineNumbers, highlight, diff, command, defaultCopied, onCopy, className, style }: CodeBlockProps) {
  const [done, setDone] = useState(!!defaultCopied), [said, setSaid] = useState(defaultCopied ? COPY_DONE_TEXT : '');
  const el = useRef<HTMLElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined), look = { lineNumbers, highlight, diff, command }, name = codeName(title, command);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const ok = await copyText(code, el.current);
    onCopy?.(ok); setDone(ok); setSaid(ok ? COPY_DONE_TEXT : CODE_COPY_FAIL);
    clearTimeout(timer.current); timer.current = setTimeout(() => { setDone(false); setSaid(''); }, COPY_DONE_MS);
  };
  const button = <span className="cod-c"><button className={cx('b2 ico gh cpy', done && 'done')} type="button" aria-label={copyLabel(name)} onClick={copy}><Icon name="copy" className="cpy-i" /><Icon name="check" className="cpy-ok" /></button><output className="cpy-s sr-t">{said}</output></span>;
  return (
    <div className={cx(codeClass(look), className)} style={styleOf(style)}>
      {title && <div className="cod-h"><span>{title}</span>{button}</div>}
      {command && <span className="cod-s" aria-hidden="true">$</span>}
      <pre className="cod-p" tabIndex={0} role="region" aria-label={name}><code ref={el}>{codeLines(code, look).map((l, i) => <span key={i} className={l.cls}>{l.text}</span>)}</code></pre>
      {!title && button}
    </div>
  );
}

/** 句中的程式碼：檔名、欄位名、短指令 */
export const Code = ({ children, className }: { children?: ReactNode; className?: string }) => <code className={cx('cod-i', className)}>{children}</code>;
