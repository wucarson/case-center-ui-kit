<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { Button, ErrorArt, Icon } from '@wucarson/amoebic-vue';
import { ERRORS, ERROR_TRACE, copyPageUrl, isFullPageError, type ErrorAction, type ErrorCode } from '../../../shared/pages';

/** 錯誤頁：主視覺（霓虹燈管彎成狀態碼或圖示，讀屏不念）→ 標題 → 說明 → 一個主要＋一個次要 → 追蹤編號。?code=見 ERROR_CODES */
const code = (new URLSearchParams(location.search).get('code') || '404') as ErrorCode;
const e = ERRORS[code] || ERRORS['404'];
// 還沒進系統或整個服務停擺：整頁置中；其他放在外框的內容區
const full = isFullPageError(code);
// 429：倒數結束才能重試；複製網址：按下後改成「已複製」
const left = ref(e.wait ?? 0);
const copied = ref(false);
const timer = left.value > 0 ? setInterval(() => { if (--left.value <= 0) clearInterval(timer); }, 1000) : undefined;
onUnmounted(() => clearInterval(timer));
const primaryLabel = computed(() => e.primary && (left.value > 0 ? `${e.primary.label}（${left.value} 秒）` : copied.value ? '已複製網址' : e.primary.label));
const run = (a: ErrorAction) => {
  if (a.act === 'back') history.back();
  else if (a.act === 'reload') location.reload();
  else if (a.act === 'copy') copyPageUrl().then(() => { copied.value = true; }, () => {});
  else location.assign(a.href || '/');
};
</script>

<template>
  <main :class="full ? 'ly-error-page' : 'ly-main'">
    <div class="ly-page ly-error" data-layout="error-page">
      <ErrorArt :code="code">
        <p v-if="e.code" class="ly-error-code">{{ e.code }}</p>
        <span v-else-if="e.icon" class="ly-error-icon"><Icon :name="e.icon" /></span>
      </ErrorArt>
      <h1 class="ly-error-title">{{ e.title }}</h1>
      <p class="ly-error-msg">{{ e.msg }}</p>
      <div v-if="e.primary || e.secondary || e.link" class="ly-error-actions">
        <Button v-if="e.secondary" variant="outline" size="lg" @click="run(e.secondary)">{{ e.secondary.label }}</Button>
        <a v-if="e.link" :href="e.link.href">{{ e.link.label }}</a>
        <Button v-if="e.primary" size="lg" :icon="copied ? 'check' : e.primary.icon" :disabled="left > 0" @click="run(e.primary)">{{ primaryLabel }}</Button>
      </div>
      <p v-if="e.trace" class="ly-error-foot">追蹤編號 <code>{{ ERROR_TRACE.id }}</code>・{{ ERROR_TRACE.time }}</p>
    </div>
  </main>
</template>
