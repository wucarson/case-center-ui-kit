<script setup lang="ts">
import { kbdClass, shortcutKeys } from '@wucarson/amoebic-core/kbd';

/** 按鍵：一個按鍵一個 kbd；mod：Mac ⌘、其他 Ctrl。規則在 core/kbd.ts。 */
defineProps<{
  /** 例：'mod+K' */
  keys: string;
  /** 凸起樣式（教學用） */
  raised?: boolean;
  /** 強制用 Mac 符號（預設依系統） */
  mac?: boolean;
  /** 第幾個鍵按下中（教學動畫用） */
  pressed?: number;
}>();
</script>

<template>
  <span class="kbds"><kbd v-for="(k, i) in shortcutKeys(keys, mac)" :key="i" :class="kbdClass(raised, pressed === i)">{{ k }}</kbd></span>
</template>
