<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { SOUND_LEVELS, SOUND_TONES, onVolumeCommit, percent, sound, soundLevelTexts, toneKey, type SoundTone } from '@wucarson/amoebic-core/sound';
import Segmented from './Segmented.vue';
import Slider from './Slider.vue';
import Switch from './Switch.vue';
import { useSound } from './useSound';

/** 音效設定的內容：開關、音量、兩級各自的音色。bare＝不含開關（開關在別處） */
defineProps<{ bare?: boolean }>();
const s = useSound(), level = ref(0), root = ref<HTMLDivElement>();
const key = computed(() => SOUND_LEVELS[level.value][0]);
let off: (() => void) | undefined;
onMounted(() => { off = onVolumeCommit(root.value!, () => { void sound.preview(key.value); }); });
onBeforeUnmount(() => off?.());
const pick = (t: SoundTone) => { sound.set({ [key.value]: t }); void sound.preview(key.value); };
const onKey = (e: KeyboardEvent, i: number) => { const n = toneKey(e.key, i); if (n === null) return; e.preventDefault(); pick(SOUND_TONES[n][0]); ((e.currentTarget as HTMLElement).parentElement!.children[n] as HTMLElement).focus(); };
</script>

<template>
  <div ref="root" class="snd-f"><Switch v-if="!bare" label="音效" :checked="s.on" @update:checked="(on) => sound.set({ on })" /><Slider label="音量" :min="10" :max="100" :step="10" :value="Math.round(s.volume * 100)" :format="percent" @update:value="(v) => sound.set({ volume: v / 100 })" /><div class="snd-g"><Segmented aria-label="告警等級" :options="soundLevelTexts(s)" :value="level" @update:value="(i) => { level = i; }" /><div class="snd-o" role="radiogroup" :aria-label="`${SOUND_LEVELS[level][1]}的音色`"><button v-for="([t, name], i) in SOUND_TONES" :key="t" type="button" class="b2" role="radio" :aria-checked="s[key] === t" :tabindex="s[key] === t ? 0 : -1" @click="pick(t)" @keydown="onKey($event, i)">{{ name }}</button></div></div></div>
</template>
