/**
 * 卡片分區 card-sections（contracts/card-sections.json）：卡片裡的分組。
 * 樣式設在外層，一張卡片只會有一種；最多兩層（卡片 → 分區）。
 */
import { cx } from './dom';

/** soft＝淡底（來源不同、各自獨立）；line＝細線（同一來源連續的分組）；plain＝只留間距（組數與項目都少） */
export type CardSectionsVariant = 'soft' | 'line' | 'plain';
export const cardSectionsClass = (variant: CardSectionsVariant = 'plain') => cx('sect', variant);
/** 最多欄數；1 欄不寫屬性 */
export type CardSectionsCols = 1 | 2 | 3;
export const cardSectionsCols = (cols?: number) => (cols && cols > 1 ? String(Math.min(3, Math.floor(cols))) : undefined);
/** 小標層級：接在卡片標題之後 */
export type CardSectionLevel = 2 | 3 | 4 | 5;
