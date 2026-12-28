/**
 * 頭像 avatar（contracts/avatar.json）：一個人或一個團隊；照片蓋在姓名首字上，載入失敗就露出首字。
 */
import { cx } from './dom';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'busy' | 'away';
export type AvatarColor = 1 | 2 | 3 | 4;

const STATUS_TEXT: Record<AvatarStatus, string> = { online: '在線上', busy: '忙碌', away: '離開' };
/** 中文取第一個字；英文取前兩個單字的字首（xs 只取一個） */
export function avatarInitial(name: string, size?: AvatarSize): string {
  const n = name.trim();
  return /^[\u0000-\u024f]+$/.test(n) ? n.split(/\s+/).map((w) => w[0]).slice(0, size === 'xs' ? 1 : 2).join('').toUpperCase() : ([...n][0] ?? '');
}
export const avatarLabel = (name: string, status?: AvatarStatus) => (status ? `${name}，${STATUS_TEXT[status]}` : name);
export const avatarClass = (o: { size?: AvatarSize; shape?: 'circle' | 'square' }) => cx('av', !o.size || o.size === 'md' ? 'one' : o.size, o.shape === 'square' && 'sq');
export const avatarStatusClass = (s: AvatarStatus) => cx('av-s', s !== 'online' && s);
export const avatarColor = (color: AvatarColor = 1) => `var(--cat${color})`;
