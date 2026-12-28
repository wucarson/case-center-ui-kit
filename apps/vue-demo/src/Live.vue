<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { AlertList, Card, CodeBlock, FileList, Link, Pager, Toc, RefreshStatus, StatusGrid } from '@wucarson/amoebic-vue';
import { LIVE_CODE, LIVE_SECS, LIVE_START, LIVE_TOC, exposeLive, liveFiles, liveLog } from '../../shared/live';

/** ?live：戰情室元件的整合測試頁（tools/live-check.mjs） */
const s = ref<any>(LIVE_START), sel = ref<string | null>(null);
onMounted(() => exposeLive((n) => { s.value = { ...s.value, ...n }; }));
const ack = (a: { id: string }) => { liveLog('ack ' + a.id); s.value = { ...s.value, alerts: s.value.alerts.map((x: any) => (x.id === a.id ? { ...x, ackedBy: '王小明' } : x)) }; };
</script>

<template>
  <main style="padding:var(--layout-gap);display:grid;gap:var(--layout-gap);width:640px">
    <RefreshStatus v-bind="s.refresh" @retry="liveLog('retry')" @resume="liveLog('resume')" />
    <StatusGrid label="設備" :items="s.grid" :selected="sel" @select="(i) => { sel = i.id; liveLog('select ' + i.id); }" @update:filter="(f) => liveLog('filter ' + f)" />
    <div id="box" tabindex="0" aria-label="告警" style="height:240px;overflow:auto"><AlertList label="即時告警" :items="s.alerts" @new="(l) => liveLog('new ' + l.map((a) => a.id))" @acknowledge="ack" /></div>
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
