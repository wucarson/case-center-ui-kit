<script setup lang="ts">
import { LINK_EXTERNAL, LINK_EXTERNAL_TEXT, linkClass } from '@wucarson/amoebic-core/link';

/** 文字連結：文章內有底線，清單、頁尾用低調版；沒有 href 就是動作（輸出 button）。規則在 core/link.ts。 */
defineProps<{
  href?: string;
  /** 平時沒有底線：只用在清單、頁尾 */
  quiet?: boolean;
  /** 另開分頁：自動加箭頭與讀屏文字 */
  external?: boolean;
  disabled?: boolean;
}>();
</script>

<template>
  <button v-if="href === undefined" type="button" :class="linkClass({ quiet })" :disabled="disabled"><slot /></button>
  <a v-else :class="linkClass({ quiet })" :href="disabled ? undefined : href" :role="disabled ? 'link' : undefined" :aria-disabled="disabled || undefined" :target="external ? '_blank' : undefined" :rel="external ? 'noopener' : undefined"><slot /><template v-if="external"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="LINK_EXTERNAL"></svg><span class="sr-t">{{ LINK_EXTERNAL_TEXT }}</span></template></a>
</template>
