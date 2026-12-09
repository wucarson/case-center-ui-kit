<script setup lang="ts">
import { Button, Icon } from '@wucarson/amoebic-vue';
import { ERRORS, ERROR_TRACE, type ErrorAction, type ErrorCode } from '../../../shared/pages';

/** 錯誤頁：狀態碼（淡、讀屏不念）→ 標題 → 說明 → 一個主要＋一個次要 → 追蹤編號。?code=404｜403｜500｜maintenance｜offline */
const code = (new URLSearchParams(location.search).get('code') || '404') as ErrorCode;
const e = ERRORS[code] || ERRORS['404'];
// 維護中、離線：還沒進系統，整頁置中；其他放在外框的內容區
const full = code === 'maintenance' || code === 'offline';
const run = (a: ErrorAction) => (a.act === 'back' ? history.back() : a.act === 'reload' ? location.reload() : location.assign(a.href || '/'));
</script>

<template>
  <main :class="full ? 'ly-error-page' : 'ly-main'">
    <div class="ly-page ly-error" data-layout="error-page">
      <p v-if="e.code" class="ly-error-code" aria-hidden="true">{{ e.code }}</p>
      <span v-else-if="e.icon" class="ly-error-icon"><Icon :name="e.icon" /></span>
      <h1 class="ly-error-title">{{ e.title }}</h1>
      <p class="ly-error-msg">{{ e.msg }}</p>
      <div v-if="e.primary || e.secondary || e.link" class="ly-error-actions">
        <Button v-if="e.secondary" variant="outline" size="lg" @click="run(e.secondary)">{{ e.secondary.label }}</Button>
        <a v-if="e.link" :href="e.link.href">{{ e.link.label }}</a>
        <Button v-if="e.primary" size="lg" :icon="e.primary.icon" @click="run(e.primary)">{{ e.primary.label }}</Button>
      </div>
      <p v-if="e.trace" class="ly-error-foot">追蹤編號 <code>{{ ERROR_TRACE.id }}</code>・{{ ERROR_TRACE.time }}</p>
    </div>
  </main>
</template>
