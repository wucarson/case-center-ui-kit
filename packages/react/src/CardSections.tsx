import type { CSSProperties, ReactNode } from 'react';
import { cardSectionsClass, cardSectionsCols, type CardSectionLevel, type CardSectionsCols, type CardSectionsVariant } from '@wucarson/amoebic-core/cardsections';
import { cx, styleOf } from './util';

export interface CardSectionsProps {
  /** soft＝淡底（來源不同）、line＝細線（同一來源連續的分組）、plain＝只留間距（預設） */
  variant?: CardSectionsVariant;
  /** 最多幾欄（1–3）；每欄至少 220px，放不下自動換行 */
  cols?: CardSectionsCols;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

/** 卡片分區：卡片裡的分組；樣式設在外層，一張卡片只用一種。規則在 core/cardsections.ts。 */
export function CardSections({ variant, cols, children, className, style }: CardSectionsProps) {
  return <div className={cx(cardSectionsClass(variant), className)} data-cols={cardSectionsCols(cols)} style={styleOf(style)}>{children}</div>;
}

export interface CardSectionProps {
  /** 小標 */
  heading: string;
  /** 右側：來源、單位或一個操作 */
  extra?: ReactNode;
  /** 小標層級，接在卡片標題之後；預設 3 */
  level?: CardSectionLevel;
  children?: ReactNode;
  className?: string;
  style?: string | CSSProperties;
}

export function CardSection({ heading, extra, level = 3, children, className, style }: CardSectionProps) {
  const H = `h${level}` as 'h3';
  return (
    <section className={cx('sect-i', className)} style={styleOf(style)}>
      <header className="sect-h"><H>{heading}</H>{extra != null && extra !== false && extra !== '' && <span className="sect-x">{extra}</span>}</header>
      {children}
    </section>
  );
}
