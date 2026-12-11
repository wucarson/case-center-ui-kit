<!-- @layout shell -->
<!-- 外框：頂部列的通知鈕只有圖示、沒有名稱；有選單鈕卻沒有抽屜遮罩 -->
<template>
  <div class="ly-shell">
    <aside class="ly-nav"><nav><a href="/" aria-current="page">首頁</a></nav></aside>
    <header class="ly-top">
      <div class="ly-top-end">
        <button type="button" class="b2 ico ly-top-menu" aria-label="開啟選單"><svg viewBox="0 0 24 24"></svg></button> <!-- @expect layout:drawer-close -->
        <button type="button" class="b2 ico" aria-label="搜尋"><svg viewBox="0 0 24 24"></svg></button>
        <button type="button" class="b2 ico"><svg viewBox="0 0 24 24"></svg></button> <!-- @expect layout:top-icon-labels -->
      </div>
    </header>
    <main class="ly-main"><router-view /></main>
  </div>
</template>
