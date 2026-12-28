<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { CARD_CHECK, cardClass, cardLink, type CardLayout, type CardLevel } from '@wucarson/amoebic-core/card';

/** 卡片：包住一組相關內容；可以整張點開，或從一組裡挑選。插槽：預設（內容）、actions（標題右側）、footer（底部）。規則在 core/card.ts。 */
const p = withDefaults(defineProps<{
  title: string;
  description?: string;
  /** 標題層級（預設 3＝h3） */
  level?: CardLevel;
  /** 整張可點時的連結；裡面不要再放其他按鈕 */
  href?: string;
  image?: string;
  /** 圖片說明；純裝飾時留空 */
  imageAlt?: string;
  /** split＝圖文並排，寬度不夠時自動上下 */
  layout?: CardLayout;
  /** 可選取（原生核取方塊） */
  selectable?: boolean;
  /** 是否選取（v-model:selected） */
  selected?: boolean;
  disabled?: boolean;
}>(), { level: 3, imageAlt: '', selected: undefined });
/** navigate：點連結時（單頁應用自己換頁：呼叫 e.preventDefault()） */
const emit = defineEmits<{ navigate: [e: MouseEvent]; 'update:selected': [selected: boolean] }>();
const on = ref(!!p.selected), link = computed(() => cardLink(p));
watch(() => p.selected, (v) => { if (v !== undefined) on.value = v; });
const pick = (e: Event) => { const el = e.target as HTMLInputElement, v = el.checked; if (p.selected === undefined) on.value = v; else el.checked = p.selected; emit('update:selected', v); };
</script>

<template>
  <component :is="selectable ? 'label' : 'article'" :class="cardClass(p)"><template v-if="selectable"><input type="checkbox" class="sr-t" :checked="on" :disabled="disabled" @change="pick"><span class="crd-k" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="CARD_CHECK"></svg></span></template><div v-if="image" class="crd-p"><img :src="image" :alt="imageAlt"></div><div class="crd-c"><div class="crd-h"><component :is="selectable ? 'span' : 'h' + level" class="crd-t"><a v-if="link" :href="link" @click="emit('navigate', $event)">{{ title }}</a><template v-else>{{ title }}</template></component><component :is="selectable ? 'span' : 'p'" v-if="description" class="crd-d">{{ description }}</component><div v-if="$slots.actions" class="crd-a"><slot name="actions" /></div></div><div v-if="$slots.default" class="crd-b"><slot /></div><div v-if="$slots.footer" class="crd-f"><slot name="footer" /></div></div></component>
</template>
