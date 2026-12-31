<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ALERT_ACK, ALERT_UP, AlertListControl, alertAckLabel, alertClass, alertListClass, alertMark, alertMeta, alertStateText, newAlertsText, sortAlerts, type AlertItem } from '@wucarson/amoebic-core/alertlist';
import { AlertSound } from '@wucarson/amoebic-core/sound';
import { STATUS_WORD, statusMarkClass } from '@wucarson/amoebic-core/statusgrid';

/** 告警清單：未確認在前，確認後變安靜；新告警不打斷正在看的位置。規則在 core/alertlist.ts。 */
const props = defineProps<{
  /** 清單名稱（讀屏），例：即時告警 */
  label: string;
  items: AlertItem[];
  /** sm：單行（大螢幕一次看更多筆） */
  size?: 'sm' | 'md';
  /** 新告警響一次（預設關閉）；音量與音色由 SoundToggle 設定 */
  sound?: boolean;
  /** 還有異常沒確認時，每隔幾分鐘再響一次；0＝不重複（預設） */
  soundRepeat?: number;
}>();
/** acknowledge：按「確認」，由你更新這一筆的 ackedBy；new：有新告警進來（例：播放音效、送通知） */
const emit = defineEmits<{ acknowledge: [item: AlertItem]; new: [items: AlertItem[]] }>();
const root = ref<HTMLDivElement>(), pending = ref(0);
let ctl: AlertListControl | undefined;
onMounted(() => { ctl = new AlertListControl(root.value!, { pending: (n) => { pending.value = n; }, fresh: (l) => emit('new', l) }); ctl.update(props.items); });
watch(() => props.items, (v) => ctl?.update(v), { flush: 'post', deep: true });
let bell: AlertSound | undefined;
const ring = () => bell?.update(props.items, props.sound, props.soundRepeat);
onMounted(() => { bell = new AlertSound(); ring(); });
watch(() => [props.items, props.sound, props.soundRepeat], ring, { deep: true });
onBeforeUnmount(() => { ctl?.destroy(); bell?.destroy(); });
const toTop = () => ctl?.toTop();
</script>

<template>
  <div ref="root" class="alm-w"><button v-if="pending > 0" type="button" class="alm-new" @click="toTop"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" v-html="ALERT_UP"></svg>{{ newAlertsText(pending) }}</button><ul :class="alertListClass(size)" :aria-label="label"><li v-for="a in sortAlerts(items)" :key="a.id" :class="alertClass(a)" :data-k="a.id"><span class="alm-m"><i :class="statusMarkClass(alertMark(a))" aria-hidden="true"></i><span class="sr-t">{{ STATUS_WORD[a.level] }}</span></span><div class="alm-b"><b>{{ a.title }}<span v-if="(a.count ?? 1) > 1" class="alm-x"><span aria-hidden="true">×{{ a.count }}</span><span class="sr-t">重複 {{ a.count }} 次</span></span></b><small><span v-for="(x, i) in alertMeta(a)" :key="i">{{ x }}</span></small></div><span class="alm-t">{{ a.time }}</span><span class="alm-a"><template v-if="a.ackedBy">{{ alertStateText(a) }}</template><button v-else type="button" class="b2" data-ack="" :aria-label="alertAckLabel(a)" @click="emit('acknowledge', a)">{{ ALERT_ACK }}</button></span></li></ul><span class="sr-t" role="status"></span></div>
</template>
