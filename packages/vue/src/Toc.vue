<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { TOC_LABEL, TocSpy, tocIds, type TocItem } from '@wucarson/amoebic-core/toc';

/** 本頁目錄：捲動時標出目前段落，點了捲到那一段。規則在 core/toc.ts。 */
const p = withDefaults(defineProps<{
  /** id＝段落標題的 id；children 最多一層 */
  items: TocItem[];
  /** 標題與 nav 名稱 */
  label?: string;
  /** 顯示標題（false：只當讀屏名稱） */
  showLabel?: boolean;
  /** 目前段落的 id（v-model:active）；不給就依捲動位置自動判斷 */
  active?: string;
}>(), { label: TOC_LABEL, showLabel: true });
const emit = defineEmits<{ 'update:active': [id: string] }>();
const nav = ref<HTMLElement>(), own = ref<string>(), cur = computed(() => p.active ?? own.value);
let spy: TocSpy | undefined;
onMounted(() => { spy = new TocSpy(nav.value!, () => tocIds(p.items), (id) => { if (id === cur.value) return; own.value = id; emit('update:active', id); }); spy.mark(); });
onBeforeUnmount(() => spy?.destroy());
watch([cur, () => p.items], () => nextTick(() => spy?.mark()));
const go = (e: MouseEvent, id: string) => spy?.go(e, id);
</script>

<template>
  <nav ref="nav" class="toc" :aria-label="label"><p v-if="showLabel" class="toc-t">{{ label }}</p><div class="toc-l"><i class="toc-i" aria-hidden="true"></i><ol><li v-for="i in items" :key="i.id"><a :href="'#' + i.id" :class="{ on: i.id === cur }" :aria-current="i.id === cur ? 'location' : undefined" @click="go($event, i.id)">{{ i.title }}</a><ol v-if="i.children?.length"><li v-for="c in i.children" :key="c.id"><a :href="'#' + c.id" :class="{ on: c.id === cur }" :aria-current="c.id === cur ? 'location' : undefined" @click="go($event, c.id)">{{ c.title }}</a></li></ol></li></ol></div></nav>
</template>
