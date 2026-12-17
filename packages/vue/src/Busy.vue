<script setup lang="ts">
/** 區域重新載入：已有內容重新抓資料時蓋上半透明＋轉圈（160ms 後才出現），並擋住操作；第一次載入改用骨架。 */
defineProps<{ busy?: boolean; /** 區塊名稱（報讀用） */ label?: string; /** 帶文字：轉圈＋文字放在浮起的小膠囊，例：更新中 */ text?: string }>();
</script>

<template>
  <div class="busy" :aria-label="label" :aria-busy="busy ? 'true' : undefined" :inert="busy || undefined"><slot /><span v-if="text" class="busy-l" role="status"><span class="spn" aria-hidden="true" />{{ text }}</span></div>
</template>
