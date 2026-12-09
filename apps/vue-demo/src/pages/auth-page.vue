<script setup lang="ts">
import { ref } from 'vue';
import { Button, Callout, Checkbox, FormField, TextField } from '@wucarson/amoebic-vue';

/** 登入頁：品牌 → 卡片（錯誤、帳號、密碼、記住我＋忘記密碼、登入）→ 版本。示範：密碼不是 demo 就顯示錯誤；送出中 1 秒。 */
const account = ref('');
const password = ref('');
const show = ref(false);
const busy = ref(false);
const error = ref(false);
const remember = ref(false);
const pw = ref<HTMLInputElement>();
const submit = () => {
  busy.value = true;
  setTimeout(() => {
    busy.value = false;
    error.value = password.value !== 'demo';
    if (error.value) { password.value = ''; pw.value?.focus(); }
  }, 1000);
};
</script>

<template>
  <main class="ly-auth" data-layout="auth-page">
    <div class="ly-auth-box">
      <header class="ly-auth-brand"><span class="ly-auth-logo" aria-hidden="true">案</span><h1>案管中心</h1><p>正式環境</p></header>
      <form class="ly-auth-card" @submit.prevent="submit">
        <Callout v-if="error" tone="danger" heading="帳號或密碼錯誤" icon />
        <TextField v-model:value="account" label="帳號" name="username" autocomplete="username" />
        <FormField label="密碼" html-for="pw">
          <input id="pw" ref="pw" v-model="password" name="password" :type="show ? 'text' : 'password'" autocomplete="current-password" />
          <Button variant="ghost" :icon="show ? 'eyeOff' : 'eye'" class="ly-auth-reveal" :aria-pressed="show" aria-label="顯示密碼" @click="show = !show" />
        </FormField>
        <div class="ly-auth-row"><Checkbox v-model:checked="remember" label="記住我" /><a href="#forgot">忘記密碼？</a></div>
        <Button type="submit" size="lg" :loading="busy" :disabled="!account.trim() || !password">登入</Button>
      </form>
      <p class="ly-auth-foot">v2.4.0・客服 02-1234-5678</p>
    </div>
  </main>
</template>
