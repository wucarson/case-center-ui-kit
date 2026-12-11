<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { Button, Sidebar, TagSearch } from '@wucarson/amoebic-vue';
import { CASE_TAGS, SHELL, currentTheme, setTheme, shellPageLabel, watchShellSize } from '../../../shared/pages';
import Dashboard from './dashboard.vue';

/** 外框：側欄（可收成圖示列；769–1024px 預設收合）＋頂部列區塊（側欄鈕、麵包屑｜系統狀態 → 搜尋 → 語言 → 深淺色 → 通知 → 帳號；768px 以下搜尋收成圖示鈕）＋內容區。 */
const page = ref('home');
const open = ref(false);
const find = ref(false);
const mini = ref(false);
const phone = ref(false);
const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') open.value = false; };
addEventListener('keydown', esc);
onBeforeUnmount(() => removeEventListener('keydown', esc));
onBeforeUnmount(watchShellSize((v) => (mini.value = v), (v) => (phone.value = v)));
const menu = () => { if (phone.value) open.value = !open.value; else mini.value = !mini.value; };
const theme = ref(currentTheme());
const flip = () => { theme.value = theme.value === 'dark' ? 'light' : 'dark'; setTheme(theme.value); };
const go = (k: string) => { page.value = k; open.value = false; };
</script>

<template>
  <div class="ly-shell">
    <aside :class="['ly-nav', open && 'open']">
      <Sidebar :groups="SHELL.groups" :value="page" :collapsed="mini && !phone" :collapsible="!phone" :brand="SHELL.brand" aria-label="主選單" @update:value="go" @update:collapsed="(v: boolean) => (mini = v)" />
    </aside>
    <div class="ly-scrim" aria-hidden="true" @click="open = false" />
    <header :class="['ly-top', find && 'is-search']">
      <div class="ly-top-start">
        <Button variant="ghost" icon="menu" class="ly-top-menu" :aria-label="phone ? (open ? '關閉選單' : '開啟選單') : mini ? '展開側欄' : '收合側欄'" :aria-expanded="phone ? open : !mini" @click="menu" />
        <nav class="ly-crumb" aria-label="麵包屑"><a href="#">{{ SHELL.brand.name }}</a><span aria-hidden="true">/</span><span aria-current="page">{{ shellPageLabel(page) }}</span></nav>
      </div>
      <div class="ly-top-end">
        <span class="ly-top-status"><span>連線正常</span></span>
        <TagSearch :tags="CASE_TAGS" label="搜尋案件、工單" placeholder="搜尋（⌘K）" class="ly-top-search" />
        <Button variant="ghost" :icon="find ? 'x' : 'search'" class="ly-top-find" :aria-label="find ? '關閉搜尋' : '搜尋'" :aria-expanded="find" @click="find = !find" />
        <Button variant="ghost" icon="globe" class="ly-top-lang" aria-haspopup="menu" aria-label="語言：繁體中文" />
        <Button variant="ghost" :icon="theme === 'dark' ? 'sun' : 'moon'" class="ly-top-theme" :aria-label="theme === 'dark' ? '切換成淺色模式' : '切換成深色模式'" @click="flip" />
        <Button variant="ghost" icon="bell" class="ly-top-bell" :data-count="SHELL.notices" :aria-label="`通知 ${SHELL.notices} 則`" />
        <Button variant="ghost" class="ly-top-user" aria-haspopup="menu" :aria-label="`帳號：${SHELL.user.name}`"><i>{{ SHELL.user.initial }}</i><span>{{ SHELL.user.name }}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></Button>
      </div>
    </header>
    <main class="ly-main"><Dashboard /></main>
  </div>
</template>
