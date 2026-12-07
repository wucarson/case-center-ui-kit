import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { listItemClass, listItemLink, listMarkClass, type ListTone } from '@wucarson/amoebic-core/display';
import { Button } from './Button';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export type { ListTone };

export interface ListItemProps {
  /** 標題：單行，太長截斷（全文放 title） */
  heading: string;
  /** 說明：最多 2 行 */
  text?: string;
  /** 時間，例：「剛剛」「10:24」「昨天」 */
  time?: string;
  /** 前置圖示 */
  icon?: IconName;
  /** 前置圖示底色 */
  tone?: ListTone;
  /** 自訂前置內容（例：頭像），有給就不畫 icon */
  lead?: ReactNode;
  /** 整列可點時的連結；有 action 時整列不可點 */
  href?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  /** 一個次要操作（按鈕文字），例：「接受」 */
  action?: string;
  onAction?: () => void;
  unread?: boolean;
  /** 目前開啟的那一筆 */
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/**
 * 列表項目：一列一筆（通知、公告、活動），放在 <ul className="lst"> 裡。
 *   <ul className="lst"><ListItem heading="王小明 指派工單給你" time="剛剛" icon="dispatch" tone="info" href="/orders/1024" unread /></ul>
 */
export function ListItem({ heading, text, time, icon, tone, lead, href, onClick, action, onAction, unread, selected, disabled, className, style }: ListItemProps) {
  const cls = cx(listItemClass({ unread, selected, disabled }), className);
  const body = (
    <>
      {lead ?? (icon && <span className={listMarkClass(tone)} aria-hidden="true"><Icon name={icon} /></span>)}
      <span className="lit-b"><b title={heading}>{heading}</b>{text && <small>{text}</small>}</span>
      {time && <span className="lit-t">{time}</span>}
      {unread && <i className="lit-d" role="img" aria-label="未讀" />}
      {action && <Button variant="outline" disabled={disabled} onClick={onAction}>{action}</Button>}
    </>
  );
  return (
    <li>
      {listItemLink(href, action)
        ? <a className={cls} style={styleOf(style)} href={disabled ? undefined : href} onClick={onClick} aria-current={selected ? 'true' : undefined} aria-disabled={disabled || undefined}>{body}</a>
        : <div className={cls} style={styleOf(style)} aria-current={selected ? 'true' : undefined} aria-disabled={disabled || undefined}>{body}</div>}
    </li>
  );
}
