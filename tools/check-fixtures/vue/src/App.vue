<script setup lang="ts">
import { ref } from 'vue';
import { Button, Checkbox, Combo, DataTable, Tooltip, DatePicker, FormField, RadioGroup, StatusBadge, Switch, TagSearch, TextField } from '@wucarson/amoebic-vue';
import { tokens } from '@wucarson/amoebic-tokens'; // @expect imports

const on = ref(false);
const p = { label: '通知' };
const rows = ref<Array<{ id: number; status: string }>>([]);
const cols = [{ key: 'status', label: '狀態' }];
</script>

<template>
  <main>
    <!-- ── 該抓的 ── -->
    <button @click="on = !on">儲存</button> <!-- @expect hand-made -->
    <table><tr><td>1</td></tr></table> <!-- @expect hand-made -->
    <input type="date" /> <!-- @expect hand-made:<DatePicker> -->
    <div><input type="date" name="from" /> <!-- @expect hand-made:<PeriodPicker> -->
      <input type="date" name="to" /></div>
    <label v-for="o in ['A', 'B']" :key="o"><input type="checkbox" name="opt" :value="o" />{{ o }}</label> <!-- @expect hand-made:<CheckboxList> -->
    <select><option v-for="o in ['A', 'B']" :key="o">{{ o }}</option></select> <!-- @expect hand-made:<Combo> -->
    <div role="tablist">頁籤</div> <!-- @expect hand-made -->
    <div style="color: #0f4fd0; border-radius: 12px">卡片</div> <!-- @expect hard-coded -->
    <div :style="{ color: '#ef3340' }">紅字</div> <!-- @expect hard-coded -->
    <div class="seg" role="radiogroup" aria-label="期間"><i></i><span class="on" role="radio" aria-checked="false" tabindex="0">日</span></div> <!-- @expect markup -->
    <div class="tabs tabs-lg" role="tablist" aria-label="頁籤">頁籤</div> <!-- @expect markup -->
    <Switch v-model:checked="on" /> <!-- @expect a11y-name -->
    <Button icon="trash" variant="ghost" /> <!-- @expect a11y-name -->
    <date-picker :value="''" /> <!-- @expect a11y-name -->
    <FormField label="期限"> <!-- @expect pattern -->
      <DatePicker label="期限" />
    </FormField>
    <DataTable label="案件" :columns="cols" :rows="rows">
      <template #cell-status="{ row }"><span v-html="row.status" /></template> <!-- @expect pattern -->
    </DataTable>

    <div :style="{ marginTop: '24px' }">間距</div> <!-- @expect hard-coded:var(--space-6) -->
    <div class="ly-filters">
      <TagSearch label="搜尋" />
      <TagSearch label="再一個" /> <!-- @expect pattern:一個 .ly-filters -->
    </div>
    <header class="ly-panel-head"><h2>工單</h2><Button variant="primary">新增</Button></header> <!-- @expect pattern:區塊標題列 -->
    <footer class="ly-actions">
      <Button type="submit">送出</Button> <!-- @expect pattern:不在最後 -->
      <Button variant="outline">取消</Button> <!-- @expect pattern:一大一小 -->
    </footer>

    <header class="ly-head"><h1>案件</h1><Button>編輯</Button></header>
    <form class="ly-panel">
      <footer class="ly-actions"><Button variant="outline" size="lg">取消</Button><Button size="lg">儲存</Button></footer> <!-- @expect pattern:已有主要按鈕 -->
    </form>

    <!-- ── 不該抓的 ── -->
    <div class="ly-filters"><TagSearch label="搜尋" /></div>
    <header class="ly-panel-head"><h2>工單</h2><div class="ly-tools"><Button variant="ghost" size="sm">新增</Button></div></header>
    <footer class="ly-actions"><Button variant="outline" size="lg">取消</Button><Button type="submit" size="lg">送出</Button></footer>
    <Button>儲存</Button>
    <Button icon="trash" aria-label="刪除" variant="ghost" />
    <Switch label="通知" v-model:checked="on" />
    <Switch :aria-label="p.label" v-model:checked="on" />
    <Switch v-bind="p" v-model:checked="on" />
    <TextField label="名稱" v-model="p.label" />
    <FormField label="分組方式" group>
      <RadioGroup aria-label="分組方式" :options="['A', 'B']" />
    </FormField>
    <FormField label="所屬專案" required>
      <Combo in-field label="所屬專案" :items="['A']" />
    </FormField>
    <DataTable label="案件" :columns="cols" :rows="rows">
      <template #cell-status="{ row }"><StatusBadge :label="row.status" tone="ok" /></template>
    </DataTable>
    <DataTable label="勾選" :columns="cols" :rows="rows">
      <template #cell-pick="{ row }"><Checkbox :aria-label="row.id" /></template> <!-- @expect pattern:selectable -->
    </DataTable>
    <DataTable label="勾選" :columns="cols" :rows="rows" selectable />
    <Button variant="outline" icon="search" aria-label="搜尋" title="搜尋" /> <!-- @expect pattern:Tooltip -->
    <Tooltip label="搜尋"><Button variant="outline" icon="search" aria-label="搜尋" /></Tooltip>
    <div class="seg" role="radiogroup" aria-label="期間"><i></i><span :class="{ on }" role="radio" :aria-checked="on" tabindex="0">日</span></div>
    <div :style="{ width: '100%', padding: '2px' }">{{ on ? 'a < b' : '' }}</div>
    <!-- amoebic-ignore hand-made: 第三方地圖的縮放按鈕 -->
    <button type="button">＋</button>
  </main>
</template>

<style scoped lang="scss">
.card { background: #ffffff; } /* @expect hard-coded */
.card {
  .tgr { border-radius: 4px; } /* @expect class-override hard-coded */
  &:hover .btn { opacity: .8; } /* @expect class-override */
}
.layout { gap: var(--space-4); } /* @expect imports */
.list { margin-top: 16px; } /* @expect hard-coded:var(--space-4) */
.title { font-size: 14px; } /* @expect hard-coded:var(--text-body) */
.box { padding: 10px 6px; } /* @expect hard-coded:≈ var(--space- */
.box-2 { gap: 9px; } /* @expect hard-coded:--fix 會換成 var(--space-2) */
.toolbar-x { display: flex; gap: var(--space-2); align-items: center; } /* @expect layout-css:ly-row */
.cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-4); } /* @expect layout-css:ly-grid */
.my-card { background: var(--color-surface); border-radius: var(--radius-lg); padding: var(--space-5); } /* @expect layout-css:ly-panel */
.hair { margin-top: -1px; padding: 2px; }
.calc { padding: calc(var(--space-4) + 2px); }
.stack-x { display: flex; flex-direction: column; gap: var(--space-3); color: var(--color-ink); }
.chip-x { display: inline-flex; gap: var(--space-1); }
.wide { padding: var(--space-4); width: 50%; }
// SCSS 單行註解裡的 .btn { color: red } 不算
.wrap > .ff { width: 100%; }
</style>
