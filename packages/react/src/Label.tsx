import type { CSSProperties, ReactNode } from 'react';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { labelClass, truncTitle, type LabelTone } from '@wucarson/amoebic-core/label';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface LabelProps {
  children?: ReactNode;
  tone?: LabelTone;
  variant?: 'soft' | 'outline';
  size?: 'md' | 'sm';
  /** 全圓角 */
  pill?: boolean;
  icon?: IconName;
  /** 後面的數量 */
  count?: number | string;
  /** 最大寬度（px）；超過以省略號截斷，滑過看完整文字 */
  maxWidth?: number;
  className?: string;
  style?: string | CSSProperties;
}

/** 標籤：分類、類型、數量；預設中性，不帶狀態意義。規則在 core/label.ts。 */
export function Label({ children, tone, variant, size, pill, icon, count, maxWidth, className, style }: LabelProps) {
  return (
    <span className={cx(labelClass({ tone, variant, size, pill }), className)} style={{ ...(maxWidth ? { maxWidth } : {}), ...(styleOf(style) ?? {}) }} onPointerEnter={(e) => truncTitle(e.currentTarget)}>
      {icon && <Icon name={icon} />}<span>{children}</span>{count != null && <b>{count}</b>}
    </span>
  );
}
