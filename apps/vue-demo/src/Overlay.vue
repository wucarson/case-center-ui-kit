<script setup lang="ts">
import { ref } from 'vue';
import { Button, CommandPalette, Drawer, type CommandGroup } from '@wucarson/amoebic-vue';
const CMDS: CommandGroup[] = [{ label: '頁面', items: [{ id: 'overview', icon: 'overview', label: '總覽' }, { id: 'perf', icon: 'chart', label: '成員績效' }] }];
const ran = ref('');
/** ?drawer：浮起抽屜、指令面板的整合測試頁（焦點移入與回到原按鈕、Esc、點遮罩、鎖住捲動；⌘K／Ctrl+K） */
const open = ref(false);
</script>

<template>
  <main style="padding:var(--layout-gap);height:200vh"><Button id="dw-open" variant="outline" @click="open = true">開啟抽屜</Button><Drawer v-model:open="open" title="D-0998 首頁輪播圖更新"><input id="dw-in" aria-label="備註"><template #footer><Button variant="outline" @click="open = false">取消</Button><Button size="sm">儲存</Button></template></Drawer><output id="cp-out">{{ ran }}</output><CommandPalette :groups="CMDS" @select="ran = $event.id" /></main>
</template>
