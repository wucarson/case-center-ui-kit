<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { COPY_DONE_MS, COPY_DONE_TEXT, copyLabel, copyText } from '@wucarson/amoebic-core/copy';
import Icon from './Icon.vue';

/** 複製：圖示變勾、提示「已複製」2 秒；不支援剪貼簿時改成選取文字。規則在 core/copy.ts。 */
const props = withDefaults(defineProps<{
  value: string;
  /** 要複製什麼（按鈕名稱：複製＋label） */
  label: string;
  /** 顯示值（false：只有按鈕） */
  showValue?: boolean;
  /** 一開始就是「已複製」（展示、截圖用） */
  defaultCopied?: boolean;
}>(), { showValue: true });
const emit = defineEmits<{ copy: [ok: boolean] }>();
const done = ref(!!props.defaultCopied), code = ref<HTMLElement>();
let t: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(t));
const copy = async () => {
  const ok = await copyText(props.value, code.value);
  emit('copy', ok);
  if (!ok) return;
  done.value = true; clearTimeout(t); t = setTimeout(() => (done.value = false), COPY_DONE_MS);
};
</script>

<template>
  <span class="cpy-f"><code v-if="showValue" ref="code">{{ value }}</code><button :class="['b2 ico gh cpy', done && 'done']" type="button" :aria-label="copyLabel(label)" @click="copy"><Icon name="copy" class="cpy-i" /><Icon name="check" class="cpy-ok" /></button><output class="cpy-s sr-t">{{ done ? COPY_DONE_TEXT : '' }}</output><span :class="['tt', done && 'show']" aria-hidden="true">{{ COPY_DONE_TEXT }}</span></span>
</template>
