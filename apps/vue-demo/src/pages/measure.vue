<script setup lang="ts">
import { Gauge, Meter, Sparkline, StatTrend } from '@wucarson/amoebic-vue';
import { MEASURE as M } from '../../../shared/pages';
const last = (v: number[]) => v[v.length - 1];
</script>

<!-- 量測範例：趨勢統計卡、儀表、量表、迷你趨勢線，戰情室情境。平常只用主色，跨過門檻才換色。 -->
<template>
  <div class="ly-page" data-layout="dashboard">
    <header class="ly-head"><h1>量測</h1></header>
    <section class="ly-kpi" aria-label="重點數字"><StatTrend :items="M.stats" /></section>
    <section class="ly-body">
      <section class="ly-panel ly-wide" aria-labelledby="ms-gg"><h2 id="ms-gg">即時負載</h2><div class="gauges"><Gauge v-for="g in M.gauges" :key="g.label" v-bind="g" /></div></section>
      <section class="ly-panel" aria-labelledby="ms-mt"><h2 id="ms-mt">使用量</h2><div class="mts"><Meter v-for="m in M.meters" :key="m.label" v-bind="m" /><Meter v-bind="M.blocks" /><Meter v-bind="M.signal" /></div></section>
      <section class="ly-panel ly-wide" aria-labelledby="ms-sp"><h2 id="ms-sp">各區負載・近 24 小時</h2>
        <div class="spl"><div v-for="l in M.loads" :key="l.label" :class="last(l.values) >= M.threshold ? 'spr hi' : 'spr'"><span>{{ l.label }}</span><Sparkline :values="l.values" :min="40" :max="92" :threshold="M.threshold" /><b class="num">{{ last(l.values) }}%</b></div></div>
      </section>
    </section>
  </div>
</template>
