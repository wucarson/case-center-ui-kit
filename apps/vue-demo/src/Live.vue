<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { AlertList, RefreshStatus, StatusGrid } from '@wucarson/amoebic-vue';
import { LIVE_START, exposeLive, liveLog } from '../../shared/live';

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
  </main>
</template>
