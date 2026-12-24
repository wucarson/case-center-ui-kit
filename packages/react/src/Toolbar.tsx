import { useEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { bindToolbar, toolbarButtonClass, toolbarClass } from '@wucarson/amoebic-core/toolbar';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface ToolbarProps {
  /** 作用在什麼內容上（讀屏），例：告警列表 */
  label: string;
  /** 浮動：選取多筆時的操作列 */
  floating?: boolean;
  /** 直向：方向鍵改用上下 */
  vertical?: boolean;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 工具列：只佔一次 Tab，方向鍵移動、Home／End 到頭尾。規則在 core/toolbar.ts。 */
export function Toolbar({ label, floating, vertical, children, className, style }: ToolbarProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => bindToolbar(root.current!), []);
  return <div ref={root} className={cx(toolbarClass({ floating, vertical }), className)} role="toolbar" aria-label={label} aria-orientation={vertical ? 'vertical' : undefined} style={styleOf(style)}>{children}</div>;
}

export interface ToolbarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'style' | 'children'> {
  /** 按鈕名稱；預設只給讀屏，showLabel 時也顯示 */
  label: string;
  icon?: IconName;
  showLabel?: boolean;
  /** 切換鈕：給 true／false 就有按下狀態 */
  pressed?: boolean;
  onPressedChange?: (v: boolean) => void;
  /** 不可復原的動作（例：刪除） */
  danger?: boolean;
  style?: string | CSSProperties;
}

/** 工具列按鈕：停用用 aria-disabled，方向鍵還走得到。 */
export function ToolbarButton({ label, icon, showLabel, pressed, onPressedChange, danger, disabled, onClick, className, style, ...rest }: ToolbarButtonProps) {
  const text = showLabel || !icon;
  return (
    <button type="button" tabIndex={-1} {...rest} className={cx(toolbarButtonClass({ iconOnly: !text, danger }), className)} aria-label={text ? undefined : label} aria-pressed={pressed} aria-disabled={disabled || undefined} style={styleOf(style)}
      onClick={(e) => { if (disabled) return; onClick?.(e); if (pressed !== undefined) onPressedChange?.(!pressed); }}>{icon && <Icon name={icon} />}{text && label}</button>
  );
}
/** 工具列分組線 */
export const ToolbarSeparator = () => <i className="tbar-s" aria-hidden="true" />;
/** 工具列文字，例：已選 3 筆 */
export const ToolbarText = ({ children }: { children?: ReactNode }) => <span className="tbar-t">{children}</span>;
