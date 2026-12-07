<script setup lang="ts">
import { computed } from 'vue';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { listItemClass, listItemLink, listMarkClass, type ListTone } from '@wucarson/amoebic-core/display';
import Button from './Button.vue';
import Icon from './Icon.vue';
import type { StyleProp } from './util';

/**
 * 列表項目：一列一筆（通知、公告、活動），放在 <ul class="lst"> 裡。
 * 自訂前置內容（例：頭像）用 #lead 插槽；點操作按鈕發出 action。
 */
const p = defineProps<{
  /** 標題：單行，太長截斷（全文放 title） */
  heading: string;
  /** 說明：最多 2 行 */
  text?: string;
  /** 時間，例：「剛剛」「10:24」「昨天」 */
  time?: string;
  /** 前置圖示 */
  icon?: IconName;
  /** 前置圖示底色 */
  tone?: ListTone;
  /** 整列可點時的連結；有 action 時整列不可點 */
  href?: string;
  /** 一個次要操作（按鈕文字），例：「接受」 */
  action?: string;
  unread?: boolean;
  /** 目前開啟的那一筆 */
  selected?: boolean;
  disabled?: boolean;
  style?: StyleProp;
}>();
const emit = defineEmits<{ action: [] }>();
const link = computed(() => listItemLink(p.href, p.action));
const cls = computed(() => listItemClass({ unread: p.unread, selected: p.selected, disabled: p.disabled }));
</script>

<template>
  <li><component :is="link ? 'a' : 'div'" :class="cls" :style="style" :href="link && !disabled ? href : undefined" :aria-current="selected ? 'true' : undefined" :aria-disabled="disabled || undefined"><slot name="lead"><span v-if="icon" :class="listMarkClass(tone)" aria-hidden="true"><Icon :name="icon" /></span></slot><span class="lit-b"><b :title="heading">{{ heading }}</b><small v-if="text">{{ text }}</small></span><span v-if="time" class="lit-t">{{ time }}</span><i v-if="unread" class="lit-d" role="img" aria-label="未讀"></i><Button v-if="action" variant="outline" :disabled="disabled" @click="emit('action')">{{ action }}</Button></component></li>
</template>
