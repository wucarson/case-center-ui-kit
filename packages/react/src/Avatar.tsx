import { useEffect, useState, type CSSProperties, type MouseEventHandler } from 'react';
import { avatarClass, avatarColor, avatarInitial, avatarLabel, avatarStatusClass, type AvatarColor, type AvatarSize, type AvatarStatus } from '@wucarson/amoebic-core/avatar';
import { cx, styleOf } from './util';

export type { AvatarSize, AvatarStatus };

export interface AvatarProps {
  /** 姓名或團隊名稱：顯示首字，讀屏念全名 */
  name: string;
  /** 照片；載入失敗時顯示首字 */
  src?: string;
  /** 20、24、32（預設）、40、56px */
  size?: AvatarSize;
  /** square＝團隊 */
  shape?: 'circle' | 'square';
  status?: AvatarStatus;
  /** 分類色 1–4 */
  color?: AvatarColor;
  /** 有給就是按鈕 */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
  style?: string | CSSProperties;
}

/** 頭像：一個人或一個團隊；沒有照片時顯示首字。規則在 core/avatar.ts。 */
export function Avatar({ name, src, size, shape, status, color, onClick, className, style }: AvatarProps) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  const p = { className: cx(avatarClass({ size, shape }), className), style: { '--a': avatarColor(color), ...styleOf(style) } as CSSProperties, 'aria-label': avatarLabel(name, status) };
  const body = <><span aria-hidden="true">{avatarInitial(name, size)}</span>{src && !bad && <img className="av-i" src={src} alt="" onError={() => setBad(true)} />}{status && <span className={avatarStatusClass(status)} aria-hidden="true" />}</>;
  return onClick ? <button type="button" {...p} onClick={onClick}>{body}</button> : <span role="img" {...p}>{body}</span>;
}
