<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { AccountMenu, AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, SoundToggle, StatusGrid } from '@wucarson/amoebic-vue';
import { LIVE_LANGS, LIVE_CODE, LIVE_SECS, LIVE_START, LIVE_TOC, exposeLive, liveItems, liveFiles, liveLog } from '../../shared/live';

/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
const s = ref<any>(LIVE_START), sel = ref<string | null>(null);
onMounted(() => exposeLive((n) => { s.value = { ...s.value, ...n }; }));
const items = liveItems();
const ack = (a: { id: string }) => { liveLog('ack ' + a.id); s.value = { ...s.value, alerts: s.value.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) }; };
</script>

<template>
  <main style="padding:var(--layout-gap);display:grid;gap:var(--layout-gap);width:min(640px,100%)">
    <header class="ly-top"><div class="ly-top-end"><button type="button" class="b2 ico gh ly-top-lang" aria-label="語言" /><button type="button" class="b2 ico gh ly-top-theme" aria-label="深淺色" /><SoundToggle class="ly-top-snd" />
      <AccountMenu name="王小明" role="專案經理" :items="items" sound :dark="s.dark" :languages="LIVE_LANGS" :language="s.language" @update:dark="(v) => { liveLog('dark ' + v); s = { ...s, dark: v }; }" @update:language="(v) => { liveLog('lang ' + v); s = { ...s, language: v }; }" /></div></header>
    <RefreshStatus v-bind="s.refresh" @retry="liveLog('retry')" @resume="liveLog('resume')" />
    <StatusGrid label="設備" :items="s.grid" :selected="sel" @select="(i) => { sel = i.id; liveLog('select ' + i.id); }" @update:filter="(f) => liveLog('filter ' + f)" />
    <div id="box" tabindex="0" aria-label="告警" style="height:240px;overflow:auto"><AlertList label="即時告警" :items="s.alerts" :sound="s.sound" :sound-repeat="s.soundRepeat" @new="(l) => liveLog('new ' + l.map((a) => a.id))" @acknowledge="ack" /></div>
    <Card title="日報" selectable @update:selected="(v) => liveLog('card ' + v)" />
    <Card title="案場" href="#site" @navigate="(e) => { e.preventDefault(); liveLog('open'); }">整張可點</Card>
    <Link @click="liveLog('undo')">復原</Link>
    <FileList :items="s.files" :actions="['remove', 'retry']" @action="(a, f) => { liveLog(a + ' ' + f.id); s = { ...s, files: liveFiles(s.files, a, f.id) }; }" />
    <CodeBlock title="a.ts" line-numbers :code="LIVE_CODE" @copy="(ok) => liveLog('copy ' + ok)" />
    <Toc :items="LIVE_TOC" @update:active="(id) => liveLog('toc ' + id)" />
    <div id="doc" style="height:200px;overflow:auto"><h3 v-for="id in LIVE_SECS" :id="id" :key="id" style="height:160px;margin:0">{{ id }}</h3></div>
    <Pager :prev="{ href: '#p', title: '前' }" :next="{ href: '#n', title: '後' }" @navigate="(d, e) => { e.preventDefault(); liveLog('page ' + d); }" />
  </main>
</template>
