<script setup lang="ts">
import { ref } from 'vue';
import { Button, Sidebar, TagSearch } from '@wucarson/amoebic-vue';
import { CASE_TAGS, SHELL } from '../../../shared/pages';
import Dashboard from './dashboard.vue';

/** 外框：側欄（帳號在底部）＋頂部列（768px 以下的選單鈕｜系統狀態 → 搜尋 → 通知）＋內容區。 */
const page = ref('home');
const open = ref(false);
const go = (k: string) => { page.value = k; open.value = false; };
</script>

<template>
  <div class="ly-shell">
    <aside :class="['ly-nav', open && 'open']">
      <Sidebar :groups="SHELL.groups" :value="page" :brand="SHELL.brand" :user="SHELL.user" aria-label="主選單" @update:value="go" />
    </aside>
    <header class="ly-top">
      <div class="ly-top-start">
        <Button variant="ghost" icon="menu" class="ly-top-menu" :aria-label="open ? '關閉選單' : '開啟選單'" :aria-expanded="open" @click="open = !open" />
      </div>
      <div class="ly-top-end">
        <span class="ly-top-status"><span>連線正常</span></span>
        <TagSearch :tags="CASE_TAGS" label="搜尋案件、工單" placeholder="搜尋（⌘K）" class="ly-top-search" />
        <Button variant="ghost" icon="bell" class="ly-top-bell" :data-count="SHELL.notices" :aria-label="`通知 ${SHELL.notices} 則`" />
      </div>
    </header>
    <main class="ly-main"><Dashboard /></main>
  </div>
</template>
