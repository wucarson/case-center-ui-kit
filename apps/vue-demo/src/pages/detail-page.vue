<script setup lang="ts">
import { ref } from 'vue';
import { Button, DetailTabs, StatusBadge, Timeline } from '@wucarson/amoebic-vue';
import { DETAIL } from '../../../shared/pages';

/** 詳情頁：名稱＋狀態＋唯一主要操作 → 摘要 → 頁籤 → 內容區塊。 */
const tab = ref('overview');
</script>

<template>
  <div class="ly-page" data-layout="detail-page">
    <header class="ly-head">
      <h1>{{ DETAIL.id }} {{ DETAIL.name }}</h1>
      <StatusBadge :label="DETAIL.status" :tone="DETAIL.tone" appearance="outline" />
      <div class="ly-tools"><Button variant="outline">更多</Button><Button>編輯</Button></div>
    </header>
    <dl class="ly-summary">
      <div v-for="[k, v] in DETAIL.summary" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
    </dl>
    <nav class="ly-tabs" aria-label="內容分區"><DetailTabs v-model:value="tab" :tabs="DETAIL.tabs" /></nav>
    <section class="ly-body">
      <section class="ly-panel" aria-labelledby="history-h">
        <h2 id="history-h">歷程</h2>
        <Timeline :items="DETAIL.history" aria-label="案件歷程" />
      </section>
    </section>
  </div>
</template>
