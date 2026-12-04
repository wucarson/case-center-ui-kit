<script setup lang="ts">
import { ref } from 'vue';
import { Button, Combo, DataTable, DatePicker, FormField, RadioGroup, StatusBadge, Switch, TextField } from '@wucarson/amoebic-vue';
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

    <!-- ── 不該抓的 ── -->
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
    <div class="seg" role="radiogroup" aria-label="期間"><i></i><span :class="{ on }" role="radio" :aria-checked="on" tabindex="0">日</span></div>
    <div :style="{ width: '100%', padding: 8 }">{{ on ? 'a < b' : '' }}</div>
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
// SCSS 單行註解裡的 .btn { color: red } 不算
.wrap > .ff { width: 100%; }
</style>
