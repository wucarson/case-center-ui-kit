<script setup lang="ts">
import { ref, watch } from 'vue';
import { BANNER_CLOSE_LABEL, BANNER_ICON, bannerClass, bannerDismissible, bannerRole, bannerWrapClass, type BannerTone } from '@wucarson/amoebic-core/banner';
import Icon from './Icon.vue';

/** 全寬公告條：頁面頂端一整條的系統公告（維護、版本、通訊中斷）；內容放預設插槽。頁面內的提示請用 Callout，操作結果請用 Toast。規則在 core/banner.ts。 */
const props = withDefaults(defineProps<{
  tone?: BannerTone;
  /** 粗體開頭，例：系統維護 */
  heading?: string;
  /** 一個操作的文字（按下觸發 action 事件），例：查看公告 */
  action?: string;
  /** 可關閉（危險類一律不給關） */
  dismissible?: boolean;
  /** 顯示中（v-model:open）；關閉時高度收起 */
  open?: boolean;
}>(), { tone: 'info', heading: undefined, action: undefined, open: undefined });
const emit = defineEmits<{ 'update:open': [boolean]; close: []; action: [] }>();
const shown = ref(props.open ?? true);
watch(() => props.open, (v) => { if (v !== undefined) shown.value = v; });
const close = () => { shown.value = false; emit('update:open', false); emit('close'); };
</script>

<template>
  <div :class="bannerWrapClass(shown)" :inert="!shown || undefined" :aria-hidden="shown ? undefined : 'true'"><div :class="bannerClass(tone)" :role="bannerRole(tone)"><Icon :name="BANNER_ICON[tone]" /><p class="bnr-t"><strong v-if="heading">{{ heading }}</strong><slot /></p><button v-if="action" type="button" class="bnr-a" @click="emit('action')">{{ action }}</button><button v-if="bannerDismissible(tone, dismissible)" type="button" class="bnr-x" :aria-label="BANNER_CLOSE_LABEL" @click="close"><Icon name="x" /></button></div></div>
</template>
