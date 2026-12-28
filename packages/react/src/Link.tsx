import type { AnchorHTMLAttributes, CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { LINK_EXTERNAL, LINK_EXTERNAL_TEXT, linkClass } from '@wucarson/amoebic-core/link';
import { cx, styleOf } from './util';

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'style' | 'onClick'> {
  /** 沒有 href 就是動作（輸出 button） */
  href?: string;
  /** 平時沒有底線：只用在清單、頁尾 */
  quiet?: boolean;
  /** 另開分頁：自動加箭頭與讀屏文字 */
  external?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  style?: string | CSSProperties;
  children?: ReactNode;
}

/** 文字連結：文章內有底線，清單、頁尾用低調版。規則在 core/link.ts。 */
export function Link({ href, quiet, external, disabled, onClick, className, style, children, ...rest }: LinkProps) {
  const cls = cx(linkClass({ quiet }), className);
  if (href === undefined) return <button type="button" className={cls} disabled={disabled} onClick={onClick} style={styleOf(style)}>{children}</button>;
  return (
    <a {...rest} className={cls} style={styleOf(style)} {...(disabled ? { role: 'link', 'aria-disabled': true } : { href, onClick })} {...(external && { target: '_blank', rel: 'noopener' })}>
      {children}{external && <><svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LINK_EXTERNAL }} /><span className="sr-t">{LINK_EXTERNAL_TEXT}</span></>}
    </a>
  );
}
