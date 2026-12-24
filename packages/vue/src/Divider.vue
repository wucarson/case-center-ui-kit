<script setup lang="ts">
import { dividerClass } from '@wucarson/amoebic-core/divider';

/** 分隔線：先用間距分組，不夠才用線。 */
defineProps<{
  /** 直向：放在一排項目之間（純裝飾，讀屏略過） */
  vertical?: boolean;
  /** 線中間的文字，例：或 */
  label?: string;
}>();
</script>

<template>
  <p v-if="label" :class="dividerClass({ label })" role="separator">{{ label }}</p>
  <i v-else-if="vertical" :class="dividerClass({ vertical })" aria-hidden="true" />
  <hr v-else :class="dividerClass()">
</template>
