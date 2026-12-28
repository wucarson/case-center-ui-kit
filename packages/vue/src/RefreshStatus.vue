<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { REFRESH_ACTION, REFRESH_PAUSE, ageSeconds, refreshAnnounce, refreshClass, refreshMark, refreshSettled, refreshState, refreshText, untilSeconds, type Moment } from '@wucarson/amoebic-core/refreshstatus';
import { statusMarkClass } from '@wucarson/amoebic-core/statusgrid';

/** 自動更新指示：資料多久前更新、是否還連著。規則在 core/refreshstatus.ts。 */
const props = withDefaults(defineProps<{
  /** 最後更新的時間 */
  updatedAt?: Moment | null;
  /** 超過幾秒算太久沒更新 */
  staleAfter?: number;
  /** 正在更新 */
  loading?: boolean;
  /** 是否連著 */
  online?: boolean;
  /** 下次自動重試的時間（斷線時顯示倒數） */
  retryAt?: Moment | null;
  paused?: boolean;
  /** 直接給幾秒前（不會自己計時；展示、測試用） */
  age?: number;
  /** 直接給幾秒後重試（不會自己倒數；展示、測試用） */
  retryIn?: number;
}>(), { staleAfter: 120, online: true });
/** retry：按「立即更新」「立即重試」；resume：按「繼續」 */
const emit = defineEmits<{ retry: []; resume: [] }>();
const now = ref(Date.now()), root = ref<HTMLDivElement>(), said = ref('');
let timer: ReturnType<typeof setInterval> | undefined;
// 換了時間就重新對齊，秒數才會準時跳
const start = () => { clearInterval(timer); now.value = Date.now(); timer = setInterval(() => { if (props.age == null) now.value = Date.now(); }, 1000); };
onMounted(start);
onBeforeUnmount(() => clearInterval(timer));
watch(() => [props.updatedAt, props.retryAt], () => { if (timer) start(); });
const o = computed(() => ({ age: props.age ?? ageSeconds(props.updatedAt, now.value), staleAfter: props.staleAfter, loading: props.loading, online: props.online, paused: props.paused, retryIn: props.retryIn ?? untilSeconds(props.retryAt, now.value) }));
const st = computed(() => refreshState(o.value)), text = computed(() => refreshText(o.value));
let prev = st.value;
watch(st, (s) => { const t = refreshAnnounce(prev, s, text.value); prev = refreshSettled(prev, s); if (t) said.value = t; });
// 按了之後按鈕會消失：焦點先移到整個元件，不會掉回頁首
const press = () => { root.value?.focus({ preventScroll: true }); if (st.value === 'paused') emit('resume'); else emit('retry'); };
</script>

<template>
  <div ref="root" :class="refreshClass(st)" tabindex="-1"><span class="frs-i"><i v-if="st === 'busy'" class="spn sm" aria-hidden="true"></i><svg v-else-if="st === 'paused'" class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="REFRESH_PAUSE"></svg><i v-else :class="statusMarkClass(refreshMark(st))" aria-hidden="true"></i></span><span class="frs-c"><span class="frs-t">{{ text }}</span><button v-if="REFRESH_ACTION[st]" type="button" class="frs-b" @click="press">{{ REFRESH_ACTION[st] }}</button></span><span class="sr-t" role="status">{{ said }}</span></div>
</template>
