<script setup lang="ts">
import type { IconName } from '@wucarson/amoebic-core/icons';
import { labelClass, truncTitle, type LabelTone } from '@wucarson/amoebic-core/label';
import Icon from './Icon.vue';

/** 標籤：分類、類型、數量；預設中性，不帶狀態意義。文字放預設插槽。規則在 core/label.ts。 */
defineProps<{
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
}>();
</script>

<template>
  <span :class="labelClass({ tone, variant, size, pill })" :style="maxWidth ? { maxWidth: maxWidth + 'px' } : undefined" @pointerenter="truncTitle($event.currentTarget as HTMLElement)"><Icon v-if="icon" :name="icon" /><span><slot /></span><b v-if="count != null">{{ count }}</b></span>
</template>
