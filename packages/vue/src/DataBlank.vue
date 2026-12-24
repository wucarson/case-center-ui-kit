<script setup lang="ts">
import { BONES, LOADING_LABEL, RETRY_LABEL, blankClass, blankText, boneShim, bonesClass, type DataKind, type DataState } from '@wucarson/amoebic-core/state';
import EmptyState from './EmptyState.vue';

/** 骨架、沒有資料、載入失敗（表格與圖表共用；內部使用） */
defineProps<{ state: DataState; kind: DataKind; error?: boolean | string; emptyText?: string; onRetry?: () => void }>();
</script>

<template>
  <div v-if="state.view === 'load' && kind !== 'table'" :class="bonesClass(kind)" role="status" :aria-label="LOADING_LABEL"><i v-for="k in BONES[kind].i" :key="k" :class="boneShim(kind)" /><u v-for="k in BONES[kind].u" :key="k" /><b v-if="BONES[kind].b" class="shim" /></div>
  <div v-else :class="blankClass(kind)" :role="kind === 'table' ? 'row' : undefined"><div :role="kind === 'table' ? 'cell' : undefined"><EmptyState v-bind="blankText(state.view, error, emptyText)" :action="state.view === 'fail' && onRetry ? RETRY_LABEL : undefined" @action="onRetry?.()" /></div></div>
</template>
