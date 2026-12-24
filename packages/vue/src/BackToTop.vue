<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { scrollToTop, TOP_ICON, TOP_LABEL, toTopClass, watchToTop } from '@wucarson/amoebic-core/totop';

/** 返回頂端：捲過一段才浮出，點了平滑捲回。規則在 core/totop.ts。 */
const props = withDefaults(defineProps<{
  /** 捲動區元素；不給就是整頁。給了就貼在區塊右下角（和捲動區放在同一個 position: relative 的外框裡） */
  target?: HTMLElement | null;
  /** 捲過幾個畫面高（捲動區＝區塊高）才出現；預設整頁 2、捲動區 1 */
  threshold?: number;
  /** 強制顯示／隱藏（預設依捲動位置） */
  show?: boolean;
  label?: string;
}>(), { target: undefined, threshold: undefined, show: undefined, label: TOP_LABEL });
const auto = ref(false), on = computed(() => props.show ?? auto.value), inside = computed(() => props.target !== undefined);
let off: (() => void) | undefined;
const start = () => { off?.(); off = watchToTop(props.target, props.threshold ?? (inside.value ? 1 : 2), (x) => (auto.value = x)); };
onMounted(start);
watch(() => [props.target, props.threshold], start);
onBeforeUnmount(() => off?.());
</script>

<template>
  <button type="button" :class="toTopClass({ inside, show: on })" :aria-label="label" :tabindex="on ? undefined : -1" :aria-hidden="on ? undefined : true" @click="scrollToTop(target)"><svg viewBox="0 0 24 24" aria-hidden="true" v-html="TOP_ICON" /></button>
</template>
