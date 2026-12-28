<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { CODE_COPY_FAIL, codeClass, codeLines, codeName } from '@wucarson/amoebic-core/codeblock';
import { COPY_DONE_MS, COPY_DONE_TEXT, copyLabel, copyText } from '@wucarson/amoebic-core/copy';
import Icon from './Icon.vue';

/** 程式碼區塊：程式碼、設定或指令，可以一鍵複製。規則在 core/codeblock.ts。 */
const p = defineProps<{
  code: string;
  /** 檔名：顯示檔名列 */
  title?: string;
  lineNumbers?: boolean;
  /** 要標示的行（從 1 開始） */
  highlight?: number[];
  /** 行首 +、- 用增減底色 */
  diff?: boolean;
  /** 單行指令：開頭加 $（不會被複製） */
  command?: boolean;
  /** 一開始就是「已複製」（展示、截圖用） */
  defaultCopied?: boolean;
}>();
const emit = defineEmits<{ copy: [ok: boolean] }>();
const el = ref<HTMLElement>(), done = ref(!!p.defaultCopied), said = ref(p.defaultCopied ? COPY_DONE_TEXT : ''), name = computed(() => codeName(p.title, p.command));
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
const copy = async () => {
  const ok = await copyText(p.code, el.value);
  emit('copy', ok); done.value = ok; said.value = ok ? COPY_DONE_TEXT : CODE_COPY_FAIL;
  clearTimeout(timer); timer = setTimeout(() => { done.value = false; said.value = ''; }, COPY_DONE_MS);
};
</script>

<template>
  <div :class="codeClass(p)"><div v-if="title" class="cod-h"><span>{{ title }}</span><span class="cod-c"><button :class="['b2 ico gh cpy', done && 'done']" type="button" :aria-label="copyLabel(name)" @click="copy"><Icon name="copy" class="cpy-i" /><Icon name="check" class="cpy-ok" /></button><output class="cpy-s sr-t">{{ said }}</output></span></div><span v-if="command" class="cod-s" aria-hidden="true">$</span><pre class="cod-p" tabindex="0" role="region" :aria-label="name"><code ref="el"><span v-for="(l, i) in codeLines(code, p)" :key="i" :class="l.cls">{{ l.text }}</span></code></pre><span v-if="!title" class="cod-c"><button :class="['b2 ico gh cpy', done && 'done']" type="button" :aria-label="copyLabel(name)" @click="copy"><Icon name="copy" class="cpy-i" /><Icon name="check" class="cpy-ok" /></button><output class="cpy-s sr-t">{{ said }}</output></span></div>
</template>
