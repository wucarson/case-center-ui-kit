<!-- @layout list-page  @expect layout:empty-state -->
<!-- 不符合 UX 的清單頁（原生元素）：主要按鈕兩個且在表格下方、篩選在表格下方、沒有空狀態 -->
<script setup lang="ts">
defineProps<{ rows: { id: string; name: string }[] }>();
</script>

<template>
  <main>
    <h1>訂單</h1>
    <table>
      <thead><tr><th>名稱</th></tr></thead>
      <tbody><tr v-for="r in rows" :key="r.id"><td>{{ r.name }}</td></tr></tbody>
    </table>
    <input type="search" placeholder="搜尋訂單" aria-label="搜尋訂單" /> <!-- @expect layout:filters-above -->
    <button class="btn btn-primary">新增訂單</button> <!-- @expect layout:one-primary layout:primary-in-head -->
    <button class="btn btn-primary">匯出</button>
  </main>
</template>
