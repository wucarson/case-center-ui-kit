<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { FILE_ACTION_ICON, FILE_DOC, FileFocus, fileActionLabel, fileActions, fileClass, fileNote, fileParts, fileTone, type FileAction, type FileItem } from '@wucarson/amoebic-core/filelist';

/** 檔案項目：附件或下載清單。規則在 core/filelist.ts。 */
const p = withDefaults(defineProps<{
  items: FileItem[];
  /** 清單名稱（讀屏） */
  label?: string;
  /** sm＝單行；太長時省略中段，副檔名一定看得到 */
  size?: 'sm' | 'md';
  /** 每列的操作；retry 只出現在失敗的項目 */
  actions?: FileAction[];
}>(), { label: '附件' });
/** navigate：點檔名時（單頁應用自己換頁：呼叫 e.preventDefault()） */
const emit = defineEmits<{ action: [action: FileAction, item: FileItem]; navigate: [item: FileItem, e: MouseEvent] }>();
const root = ref<HTMLUListElement>(), focus = new FileFocus(() => root.value);
watch(() => p.items, () => focus.settle(), { deep: true, flush: 'post' });
onBeforeUnmount(() => focus.destroy());
const press = (i: number, a: FileAction, f: FileItem) => { focus.press(i); emit('action', a, f); };
</script>

<template>
  <ul ref="root" class="fli-l" :aria-label="label"><li v-for="(f, i) in items" :key="f.id" :class="fileClass(f, size)"><span class="fli-i" :style="{ '--tone': fileTone(f.name) }" aria-hidden="true"><img v-if="f.thumbnail" :src="f.thumbnail" alt=""><svg v-else class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="FILE_DOC"></svg></span><span class="fli-b"><span class="fli-n" :title="size === 'sm' ? f.name : undefined"><a v-if="f.href && !f.disabled" :href="f.href" @click="emit('navigate', f, $event)"><span>{{ fileParts(f.name)[0] }}</span><span v-if="fileParts(f.name)[1]">{{ fileParts(f.name)[1] }}</span></a><template v-else><span>{{ fileParts(f.name)[0] }}</span><span v-if="fileParts(f.name)[1]">{{ fileParts(f.name)[1] }}</span></template></span><small>{{ fileNote(f, size) }}</small></span><span v-if="fileActions(f, actions).length" class="fli-a"><button v-for="a in fileActions(f, actions)" :key="a" type="button" class="b2 ico gh" :aria-label="fileActionLabel(a, f)" :disabled="f.disabled" @click="press(i, a, f)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="FILE_ACTION_ICON[a]"></svg></button></span></li></ul>
</template>
