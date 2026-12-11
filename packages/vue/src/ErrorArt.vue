<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { mountErrorArt, type ErrorArt } from '@wucarson/amoebic-core/error-art';

/** 錯誤頁主視覺：光點聚成狀態碼或圖示，換 code 時炸散再重組。純裝飾（aria-hidden）。插槽放不支援 WebGL 時的文字狀態碼或圖示。規則在 core/error-art.ts。 */
const props = defineProps<{
  /** 狀態碼（'404'）或圖示情況（'401'、'maintenance'、'offline'、'browser'） */
  code: string;
}>();
const root = ref<HTMLElement>();
let art: ErrorArt | null = null;
onMounted(() => { if (root.value) art = mountErrorArt(root.value, { code: props.code }); });
watch(() => props.code, (c) => art?.show(c));
onBeforeUnmount(() => { art?.destroy(); art = null; });
</script>

<template>
  <div ref="root" class="ly-error-art" aria-hidden="true"><slot /></div>
</template>
