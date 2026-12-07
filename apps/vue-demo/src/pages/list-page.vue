<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button, DataTable, EmptyState, FilterChips, ListItem, Pagination, StatusBadge, TagSearch } from '@wucarson/amoebic-vue';
import { type CaseRow, CASE_COLS, CASE_FILTERS, CASE_ROWS, CASE_TAGS, NOTICES, TODAY } from '../../../shared/pages';

/** 清單頁：標題列（唯一主要操作）→ 篩選 → 表格＋分頁；篩選沒結果給「清除篩選」。下方另示範一列一則訊息用列表項目。 */
const q = ref('');
const filters = ref([...CASE_FILTERS]);
const sort = ref({ key: 'due' as string | null, dir: 'asc' as const });
const page = ref(1);
const rows = computed(() => CASE_ROWS.filter((r) => !q.value || r.nm.includes(q.value) || r.id.includes(q.value)));
const clear = () => { q.value = ''; filters.value = []; };
</script>

<template>
  <div class="ly-page" data-layout="list-page">
    <header class="ly-head">
      <h1>案件</h1>
      <div class="ly-tools"><Button variant="outline">匯出</Button><Button>新增案件</Button></div>
    </header>
    <div class="ly-filters">
      <TagSearch v-model:value="q" label="搜尋案件" placeholder="搜尋案號、名稱" :tags="CASE_TAGS" />
      <FilterChips v-model:items="filters" aria-label="已套用的篩選" />
    </div>
    <section class="ly-body">
      <template v-if="rows.length">
        <DataTable v-model:sort="sort" label="案件列表" :columns="CASE_COLS" :rows="rows" :today="TODAY">
          <template #cell-status="{ row }"><StatusBadge :label="String(row.status)" :tone="(row as CaseRow).tone" /></template>
        </DataTable>
        <Pagination v-model:page="page" :total="56" :page-size="20" />
      </template>
      <EmptyState v-else tone="warn" heading="找不到符合的案件" text="試試放寬篩選條件" action="清除篩選" @action="clear" />
      <section class="ly-panel" aria-labelledby="notice-h">
        <h2 id="notice-h">最新通知</h2>
        <ul class="lst">
          <ListItem v-for="n in NOTICES" :key="n.id" :heading="n.heading" :text="n.text" :time="n.time" :icon="n.icon" :tone="n.tone" :unread="n.unread" :href="'#notice-' + n.id" />
        </ul>
      </section>
    </section>
  </div>
</template>
