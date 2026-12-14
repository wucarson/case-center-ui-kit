<script setup lang="ts">
import { ref } from 'vue';
import { Button, Drawer } from '@wucarson/amoebic-vue';
/** ?drawer：浮起抽屜的整合測試頁（焦點移入與回到原按鈕、Esc、點遮罩、鎖住捲動） */
const open = ref(false);
</script>

<template>
  <main style="padding:var(--layout-gap);height:200vh"><Button id="dw-open" variant="outline" @click="open = true">開啟抽屜</Button><Drawer v-model:open="open" title="D-0998 首頁輪播圖更新"><input id="dw-in" aria-label="備註"><template #footer><Button variant="outline" @click="open = false">取消</Button><Button size="sm">儲存</Button></template></Drawer></main>
</template>
