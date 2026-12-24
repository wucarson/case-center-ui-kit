<script setup lang="ts">
import { RETRY_LABEL, noteText } from '@wucarson/amoebic-core/state';
import Button from './Button.vue';

/** 更新失敗：保留原資料，下方一行提示（內部使用） */
defineProps<{ error?: boolean | string; inTable?: boolean; onRetry?: () => void }>();
</script>

<template>
  <div class="dst-n" :role="inTable ? 'row' : undefined"><div :role="inTable ? 'cell' : undefined"><span role="alert">{{ noteText(error) }}</span><Button v-if="onRetry" variant="outline" @click="onRetry()">{{ RETRY_LABEL }}</Button></div></div>
</template>
