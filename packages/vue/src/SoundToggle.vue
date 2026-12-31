<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { PanelControl } from '@wucarson/amoebic-core/panel';
import { soundButtonClass, soundIcon, soundLabel, type SoundStatus } from '@wucarson/amoebic-core/sound';
import Icon from './Icon.vue';
import SoundSettings from './SoundSettings.vue';
import { useSound } from './useSound';

/** 音效開關：點喇叭打開面板，可以靜音、調音量、選音色；設定全站共用並記在這台電腦。規則在 core/sound.ts。 */
const props = defineProps<{
  /** 只畫面板內容，不浮起（展示、設定頁用） */
  inline?: boolean;
  /** 固定顯示某個狀態（展示用） */
  status?: SoundStatus;
}>();
const s = useSound(), st = computed(() => props.status ?? s.value.status), open = ref(false);
const btn = ref<HTMLButtonElement>(), dlg = ref<HTMLDialogElement>();
let ctl: PanelControl | undefined;
onMounted(() => { if (dlg.value) ctl = new PanelControl(dlg.value, btn.value!, { change: (o) => { open.value = o; } }); });
onBeforeUnmount(() => ctl?.destroy());
const toggle = () => ctl?.toggle();
</script>

<template>
  <div v-if="inline" class="snd-p pin" role="group" aria-label="音效"><SoundSettings /></div>
  <div v-else class="snd"><button ref="btn" type="button" :class="soundButtonClass(st)" :aria-label="soundLabel(st)" aria-haspopup="dialog" :aria-expanded="open" @click="toggle"><Icon :name="soundIcon(st)" /></button><dialog ref="dlg" class="snd-p" aria-label="音效"><SoundSettings /></dialog></div>
</template>
