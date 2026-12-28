<script setup lang="ts">
import { cardSectionsClass, cardSectionsCols, type CardSectionsCols, type CardSectionsVariant } from '@wucarson/amoebic-core/cardsections';

/** 卡片分區：卡片裡的分組；樣式設在外層，一張卡片只用一種。規則在 core/cardsections.ts。 */
defineProps<{
  /** soft＝淡底（來源不同）、line＝細線（同一來源連續的分組）、plain＝只留間距（預設） */
  variant?: CardSectionsVariant;
  /** 最多幾欄（1–3）；每欄至少 220px，放不下自動換行 */
  cols?: CardSectionsCols;
}>();
</script>

<template>
  <div :class="cardSectionsClass(variant)" :data-cols="cardSectionsCols(cols)"><slot /></div>
</template>
