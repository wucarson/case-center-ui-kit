<script setup lang="ts">
import { ref } from 'vue';
import { Button, TextField } from '@wucarson/amoebic-vue';

/** 表單頁：標題 → 分組欄位 → 送出列（取消在左、主要按鈕在右）；送出鈕不預先停用，按下才驗證。 */
const title = ref('');
const note = ref('');
const error = ref('');
const submit = () => { error.value = title.value ? '' : '請填寫工單名稱'; };
</script>

<template>
  <form class="ly-page" data-layout="form-page" novalidate @submit.prevent="submit">
    <header class="ly-head"><h1>新增工單</h1></header>
    <div class="ly-body">
      <fieldset class="ly-panel">
        <legend>基本資料</legend>
        <TextField v-model:value="title" label="工單名稱" required placeholder="例如：機房巡檢" help="顯示在工單列表與通知" :max-length="50" show-count :error="error || undefined" />
        <TextField label="地點" optional placeholder="例如：北區機房" />
        <TextField v-model:value="note" label="備註" optional multiline placeholder="補充說明" />
      </fieldset>
    </div>
    <footer class="ly-actions">
      <Button variant="outline" size="lg">取消</Button>
      <Button type="submit" size="lg">建立工單</Button>
    </footer>
  </form>
</template>
