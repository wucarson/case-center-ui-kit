<script setup lang="ts">
import { computed } from 'vue';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { toolbarButtonClass } from '@wucarson/amoebic-core/toolbar';
import Icon from './Icon.vue';

/** 工具列按鈕：停用用 aria-disabled，方向鍵還走得到；切換鈕用 v-model:pressed。 */
const props = withDefaults(defineProps<{
  /** 按鈕名稱；預設只給讀屏，showLabel 時也顯示 */
  label: string;
  icon?: IconName;
  showLabel?: boolean;
  /** 切換鈕：給 true／false 就有按下狀態 */
  pressed?: boolean;
  /** 不可復原的動作（例：刪除） */
  danger?: boolean;
  disabled?: boolean;
}>(), { icon: undefined, pressed: undefined });
const emit = defineEmits<{ 'update:pressed': [boolean] }>();
const text = computed(() => props.showLabel || !props.icon);
const toggle = () => { if (!props.disabled && props.pressed !== undefined) emit('update:pressed', !props.pressed); };
</script>

<template>
  <button type="button" tabindex="-1" :class="toolbarButtonClass({ iconOnly: !text, danger })" :aria-label="text ? undefined : label" :aria-pressed="pressed" :aria-disabled="disabled || undefined" @click="toggle"><Icon v-if="icon" :name="icon" /><template v-if="text">{{ label }}</template></button>
</template>
