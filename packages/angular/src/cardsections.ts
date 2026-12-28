import { Component, computed, Directive, input } from '@angular/core';
import { cardSectionsClass, cardSectionsCols, type CardSectionLevel, type CardSectionsCols, type CardSectionsVariant } from '@wucarson/amoebic-core/cardsections';

export type { CardSectionLevel, CardSectionsCols, CardSectionsVariant };

/**
 * 卡片分區：卡片裡的分組；樣式設在外層，一張卡片只用一種。規則在 core/cardsections.ts。
 *   <div ccCardSections variant="soft" [cols]="2">
 *     <section ccCardSection heading="發電" extra="今日">…</section>
 *   </div>
 */
@Directive({ selector: '[ccCardSections]', host: { '[class]': 'cls()', '[attr.data-cols]': 'colsAttr()' } })
export class CardSections {
  /** soft＝淡底（來源不同）、line＝細線（同一來源連續的分組）、plain＝只留間距（預設） */
  readonly variant = input<CardSectionsVariant>('plain');
  /** 最多幾欄（1–3）；每欄至少 220px，放不下自動換行 */
  readonly cols = input<CardSectionsCols>(1);
  protected readonly cls = computed(() => cardSectionsClass(this.variant()));
  protected readonly colsAttr = computed(() => cardSectionsCols(this.cols()) ?? null);
}

/** 右側放操作時用：<button ccCardSectionExtra>…</button> */
@Directive({ selector: '[ccCardSectionExtra]', host: { class: 'sect-x' } })
export class CardSectionExtra {}

@Component({
  selector: 'section[ccCardSection]',
  host: { class: 'sect-i' },
  template: `<header class="sect-h">@switch (level()) { @case (2) {<h2>{{ heading() }}</h2>} @case (4) {<h4>{{ heading() }}</h4>} @case (5) {<h5>{{ heading() }}</h5>} @default {<h3>{{ heading() }}</h3>} }@if (extra()) {<span class="sect-x">{{ extra() }}</span>}<ng-content select="[ccCardSectionExtra]" /></header><ng-content />`,
})
export class CardSection {
  /** 小標 */
  readonly heading = input.required<string>();
  /** 右側文字：來源或單位；要放操作用 ccCardSectionExtra */
  readonly extra = input<string>();
  /** 小標層級，接在卡片標題之後；預設 3 */
  readonly level = input<CardSectionLevel>(3);
}
