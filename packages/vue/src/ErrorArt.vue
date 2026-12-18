<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { mountErrorArt, type ErrorArt } from '@wucarson/amoebic-core/error-art';

/** 錯誤頁主視覺：霓虹燈管彎成狀態碼或圖示，游標靠近變亮，換 code 時舊字熄滅、新字點亮。純裝飾（aria-hidden）。插槽放不支援 WebGL 時的文字狀態碼或圖示。規則在 core/error-art.ts。 */
const props = defineProps<{
  /** 狀態碼（'404'）或圖示情況（'401'、'maintenance'、'offline'、'browser'） */
  code: string;
  /** 點燈管會閃、裂、破（預設 true）；false＝點了沒有反應 */
  breakable?: boolean;
}>();
const root = ref<HTMLElement>();
let art: ErrorArt | null = null;
onMounted(() => { if (root.value) art = mountErrorArt(root.value, { code: props.code, breakable: props.breakable !== false }); });
watch(() => props.code, (c) => art?.show(c));
onBeforeUnmount(() => { art?.destroy(); art = null; });
</script>

<template>
  <div ref="root" class="ly-error-art" aria-hidden="true"><slot /></div>
</template>
