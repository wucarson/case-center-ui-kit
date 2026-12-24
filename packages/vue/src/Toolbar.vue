<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { bindToolbar, toolbarClass } from '@wucarson/amoebic-core/toolbar';

/** 工具列：只佔一次 Tab，方向鍵移動、Home／End 到頭尾。按鈕放預設插槽。規則在 core/toolbar.ts。 */
defineProps<{
  /** 作用在什麼內容上（讀屏），例：告警列表 */
  label: string;
  /** 浮動：選取多筆時的操作列 */
  floating?: boolean;
  /** 直向：方向鍵改用上下 */
  vertical?: boolean;
}>();
const root = ref<HTMLElement>();
let off: (() => void) | undefined;
onMounted(() => (off = bindToolbar(root.value!)));
onBeforeUnmount(() => off?.());
</script>

<template>
  <div ref="root" :class="toolbarClass({ floating, vertical })" role="toolbar" :aria-label="label" :aria-orientation="vertical ? 'vertical' : undefined"><slot /></div>
</template>
