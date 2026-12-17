import type { CSSProperties, ReactNode } from 'react';
import { BANNER_CLOSE_LABEL, BANNER_ICON, bannerClass, bannerDismissible, bannerRole, bannerWrapClass, type BannerTone } from '@wucarson/amoebic-core/banner';
import { useControlled } from './form';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export interface BannerProps {
  tone?: BannerTone;
  /** 粗體開頭，例：系統維護 */
  heading?: string;
  /** 內容：一句話講完 */
  children?: ReactNode;
  /** 一個操作，例：{ label: '查看公告', onClick } */
  action?: { label: string; onClick: () => void };
  /** 可關閉（危險類一律不給關） */
  dismissible?: boolean;
  /** 顯示中；關閉時高度收起 */
  open?: boolean;
  onClose?: () => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 全寬公告條：頁面頂端一整條的系統公告（維護、版本、通訊中斷）。頁面內的提示請用 Callout，操作結果請用 Toast。規則在 core/banner.ts。 */
export function Banner({ tone = 'info', heading, children, action, dismissible, open, onClose, className, style }: BannerProps) {
  const [shown, setShown] = useControlled<boolean>(open, true, (v) => { if (!v) onClose?.(); }, true);
  const gone = shown ? {} : ({ inert: '', 'aria-hidden': 'true' } as Record<string, string>);
  return (
    <div className={cx(bannerWrapClass(shown), className)} style={styleOf(style)} {...gone}>
      <div className={bannerClass(tone)} role={bannerRole(tone)}>
        <Icon name={BANNER_ICON[tone]} />
        <p className="bnr-t">{heading && <strong>{heading}</strong>}{children}</p>
        {action && <button type="button" className="bnr-a" onClick={action.onClick}>{action.label}</button>}
        {bannerDismissible(tone, dismissible) && <button type="button" className="bnr-x" aria-label={BANNER_CLOSE_LABEL} onClick={() => setShown(false)}><Icon name="x" /></button>}
      </div>
    </div>
  );
}
