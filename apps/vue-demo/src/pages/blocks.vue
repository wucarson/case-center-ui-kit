<script setup lang="ts">
import { ref } from 'vue';
import { Button, FilterChips, ListItem, Menu, MultiSelect, Segmented, StatusBadge, TagSearch, TextField } from '@wucarson/amoebic-vue';
import { BLOCK, CASE_FILTERS, CASE_TAGS } from '../../../shared/pages';

/** 積木範例：組合積木（blocks/*.json）用元件＋排列積木拼成，不寫自訂 CSS。@block 標記之間是給 AI 的範例。 */
const q = ref('');
const depts = ref<string[]>([]);
const view = ref(0);
const filters = ref(CASE_FILTERS);
</script>

<template>
  <div class="ly-page">
    <header class="ly-head"><h1>積木範例</h1></header>
    <section class="ly-body">
      <!-- @block filter-bar -->
      <div class="ly-filters">
        <TagSearch v-model:value="q" label="搜尋案件" placeholder="搜尋案號、名稱" :tags="CASE_TAGS" />
        <MultiSelect v-model="depts" noun="部門" :options="BLOCK.depts" />
        <FilterChips v-model:items="filters" aria-label="已套用的篩選" />
        <div class="ly-tools"><Segmented v-model="view" aria-label="檢視方式" :options="BLOCK.views" size="sm" /></div>
      </div>
      <!-- @end -->
      <!-- @block bulk-bar -->
      <div class="ly-row" role="region" aria-label="批次操作">
        <span>已選 3 筆</span>
        <div class="ly-tools"><Button variant="outline" size="sm">指派</Button><Button variant="destructive" size="sm">刪除</Button></div>
      </div>
      <!-- @end -->
      <div class="ly-grid" data-cols="3">
        <!-- @block card-head -->
        <section class="ly-panel" aria-labelledby="card-h">
          <header class="ly-panel-head">
            <h2 id="card-h">C-2087 北區機房巡檢</h2>
            <StatusBadge label="進行中" tone="active" />
            <div class="ly-tools"><Menu label="更多操作" :items="BLOCK.menu" /></div>
          </header>
          <p>王小明・12-20 到期</p>
        </section>
        <!-- @end -->
        <!-- @block section-actions -->
        <section class="ly-panel" aria-labelledby="due-h">
          <header class="ly-panel-head">
            <h2 id="due-h">即將到期</h2>
            <div class="ly-tools"><Button variant="outline" size="sm">查看全部</Button></div>
            <p>7 天內到期的工單</p>
          </header>
          <ul class="lst">
            <ListItem v-for="d in BLOCK.due" :key="d.id" :heading="d.heading" :text="d.text" :time="d.time" :icon="d.icon" :tone="d.tone" />
          </ul>
        </section>
        <!-- @end -->
        <!-- @block form-actions -->
        <form class="ly-panel" aria-labelledby="form-h" novalidate @submit.prevent>
          <h2 id="form-h">快速新增</h2>
          <div class="ly-stack" data-gap="3">
            <TextField label="工單名稱" required placeholder="例如：機房巡檢" />
            <TextField label="地點" optional placeholder="例如：北區機房" />
          </div>
          <footer class="ly-actions">
            <Button variant="outline" size="lg">取消</Button>
            <Button type="submit" size="lg">建立</Button>
          </footer>
        </form>
        <!-- @end -->
      </div>
    </section>
  </div>
</template>
