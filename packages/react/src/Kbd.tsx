import type { CSSProperties } from 'react';
import { kbdClass, shortcutKeys } from '@wucarson/amoebic-core/kbd';
import { cx, styleOf } from './util';

export interface KbdProps {
  /** 例：'mod+K'（mod：Mac ⌘、其他 Ctrl） */
  keys: string;
  /** 凸起樣式（教學用） */
  raised?: boolean;
  /** 強制用 Mac 符號（預設依系統） */
  mac?: boolean;
  /** 第幾個鍵按下中（教學動畫用） */
  pressed?: number;
  className?: string;
  style?: string | CSSProperties;
}

/** 按鍵：一個按鍵一個 kbd。規則在 core/kbd.ts。 */
export function Kbd({ keys, raised, mac, pressed, className, style }: KbdProps) {
  return (
    <span className={cx('kbds', className)} style={styleOf(style)}>
      {shortcutKeys(keys, mac).map((k, i) => <kbd key={i} className={kbdClass(raised, pressed === i)}>{k}</kbd>)}
    </span>
  );
}
