import { useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { CARD_CHECK, cardClass, cardLink, type CardLayout, type CardLevel } from '@wucarson/amoebic-core/card';
import { cx, styleOf } from './util';

export interface CardProps {
  title: string;
  description?: string;
  /** 標題層級（預設 3＝h3） */
  level?: CardLevel;
  /** 整張可點時的連結；裡面不要再放其他按鈕 */
  href?: string;
  /** 點連結時（單頁應用自己換頁：呼叫 e.preventDefault()） */
  onNavigate?: (e: MouseEvent<HTMLAnchorElement>) => void;
  image?: string;
  /** 圖片說明；純裝飾時留空 */
  imageAlt?: string;
  /** split＝圖文並排，寬度不夠時自動上下 */
  layout?: CardLayout;
  /** 可選取（原生核取方塊） */
  selectable?: boolean;
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  disabled?: boolean;
  /** 標題右側的操作 */
  actions?: ReactNode;
  /** 底部操作 */
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 卡片：包住一組相關內容；可以整張點開，或從一組裡挑選。規則在 core/card.ts。 */
export function Card({ title, description, level = 3, href, onNavigate, image, imageAlt = '', layout, selectable, selected, defaultSelected, onSelectedChange, disabled, actions, footer, children, className, style }: CardProps) {
  const [own, setOwn] = useState(!!defaultSelected), look = { href, selectable, layout, disabled }, link = cardLink(look);
  const Root = selectable ? 'label' : 'article', Title = selectable ? 'span' : (`h${level}` as 'h3'), Desc = selectable ? 'span' : 'p';
  return (
    <Root className={cx(cardClass(look), className)} style={styleOf(style)}>
      {selectable && <><input type="checkbox" className="sr-t" checked={selected ?? own} disabled={disabled} onChange={(e) => { setOwn(e.target.checked); onSelectedChange?.(e.target.checked); }} /><span className="crd-k" aria-hidden="true"><svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CARD_CHECK }} /></span></>}
      {image && <div className="crd-p"><img src={image} alt={imageAlt} /></div>}
      <div className="crd-c">
        <div className="crd-h">
          <Title className="crd-t">{link ? <a href={link} onClick={onNavigate}>{title}</a> : title}</Title>
          {description && <Desc className="crd-d">{description}</Desc>}
          {actions && <div className="crd-a">{actions}</div>}
        </div>
        {children && <div className="crd-b">{children}</div>}
        {footer && <div className="crd-f">{footer}</div>}
      </div>
    </Root>
  );
}
