<!-- @layout list-page  @expect layout:empty-state -->
<!-- 不符合 UX 的清單頁（原生列表，不是表格）：主要按鈕在列表下方、沒有空狀態 -->
<script setup lang="ts">
defineProps<{ items: { id: string; title: string }[] }>();
</script>

<template>
  <main>
    <h1>通知</h1>
    <input type="search" placeholder="搜尋通知" aria-label="搜尋通知" />
    <ul>
      <li v-for="n in items" :key="n.id">{{ n.title }}</li>
    </ul>
    <button class="btn btn-primary">全部標為已讀</button> <!-- @expect layout:primary-in-head -->
  </main>
</template>
