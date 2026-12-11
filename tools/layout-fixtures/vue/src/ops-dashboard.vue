<!-- @layout dashboard -->
<!-- 用套件版型的儀表板：數字卡直接放在頁面上，沒有包在 .ly-kpi -->
<script setup lang="ts">
import { BarChart, StatRow } from '@wucarson/amoebic-vue';
</script>

<template>
  <div class="ly-page" data-layout="dashboard">
    <header class="ly-head"><h1>營運</h1></header>
    <section class="ly-body">
      <StatRow :items="[{ label: '進行中', value: 42 }]" /> <!-- @expect layout:kpi-same-level -->
      <section class="ly-panel"><h2>趨勢</h2><BarChart :data="[]" /></section>
    </section>
  </div>
</template>
