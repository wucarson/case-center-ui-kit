<script setup lang="ts">
import { computed } from 'vue';
import { progressAria, progressClass, progressDetail, progressSteps, progressTrackClass, progressWidth, type ProgressTone } from '@wucarson/amoebic-core/progress';

/** 進度條：已知完成比例的工作。數字寫在標籤旁；完成、失敗要配文字。規則在 core/progress.ts。 */
const props = defineProps<{
  /** 標籤：寫在條的左上方 */
  label: string;
  value?: number;
  max?: number;
  /** 分段：value＝完成幾段 */
  steps?: number;
  indeterminate?: boolean;
  /** 標籤右邊的文字（預設：百分比；不確定時「處理中」） */
  detail?: string;
  /** 報讀用的完整句（例：3／5 個檔案） */
  valueText?: string;
  size?: 'sm' | 'md' | 'lg';
  /** ok＝完成、bad＝失敗（一定要配文字） */
  tone?: ProgressTone;
}>();
const aria = computed(() => progressAria(props.label, props));
</script>

<template>
  <div :class="progressClass(size, tone)"><span>{{ label }}</span><b>{{ progressDetail(props) }}</b><div :class="progressTrackClass(props)" v-bind="aria"><template v-if="steps"><i v-for="(on, i) in progressSteps(props)" :key="i" :class="on ? 'on' : undefined" /></template><i v-else :style="indeterminate ? undefined : { '--p': progressWidth(props) }" /></div></div>
</template>
