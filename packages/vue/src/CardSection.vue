<script setup lang="ts">
import type { CardSectionLevel } from '@wucarson/amoebic-core/cardsections';

/** 卡片分區的一區：小標＋內容；放在 CardSections 裡。 */
withDefaults(defineProps<{
  /** 小標 */
  heading: string;
  /** 右側文字：來源或單位；要放操作用 #extra 插槽 */
  extra?: string;
  /** 小標層級，接在卡片標題之後；預設 3 */
  level?: CardSectionLevel;
}>(), { level: 3 });
</script>

<template>
  <section class="sect-i"><header class="sect-h"><component :is="'h' + level">{{ heading }}</component><span v-if="extra || $slots.extra" class="sect-x"><slot name="extra">{{ extra }}</slot></span></header><slot /></section>
</template>
