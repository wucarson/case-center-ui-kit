<script setup lang="ts">
import { ref } from 'vue';
import { ListItem, PeriodPicker, SegmentedBar, StatRow } from '@wucarson/amoebic-vue';
import { NOTICES, SEGMENTS, STATS, TODAY } from '../../../shared/pages';

/** 儀表板：標題＋期間（影響整頁）→ 3–5 個重點數字 → 圖表與待處理清單。 */
const period = ref<'month' | '30d' | '90d' | 'custom'>('month');
</script>

<template>
  <div class="ly-page" data-layout="dashboard">
    <header class="ly-head">
      <h1>營運總覽</h1>
      <div class="ly-tools"><PeriodPicker v-model:value="period" :today="TODAY" /></div>
    </header>
    <section class="ly-kpi" aria-label="重點數字"><StatRow :items="STATS" /></section>
    <section class="ly-body">
      <section class="ly-panel ly-wide" aria-labelledby="seg-h"><h2 id="seg-h">工單狀態</h2><SegmentedBar :segments="SEGMENTS" unit="件工單" /></section>
      <section class="ly-panel" aria-labelledby="due-h">
        <h2 id="due-h">需要處理</h2>
        <ul class="lst"><ListItem v-for="n in NOTICES" :key="n.id" :heading="n.heading" :time="n.time" :icon="n.icon" :tone="n.tone" :unread="n.unread" :href="'#notice-' + n.id" /></ul>
      </section>
    </section>
  </div>
</template>
