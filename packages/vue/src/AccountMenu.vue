<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { accountButtonClass, accountHas, accountInitial, accountItemClass, accountLabel, accountPanelClass, type AccountItem, type AccountLanguage, type AccountView } from '@wucarson/amoebic-core/account';
import { PanelControl, focusPanel } from '@wucarson/amoebic-core/panel';
import { sound as store, soundSummary } from '@wucarson/amoebic-core/sound';
import Icon from './Icon.vue';
import SoundSettings from './SoundSettings.vue';
import { useSound } from './useSound';

/** 帳號選單：電腦是頭像下方的選單；手機從底部滑出，並收進音效、深色模式、語言。規則在 core/account.ts。 */
const props = withDefaults(defineProps<{
  name: string;
  /** 職稱或角色 */
  role?: string;
  /** 頭像文字；預設姓名第一個字 */
  initial?: string;
  /** 個人設定、登出等 */
  items: AccountItem[];
  /** 手機選單放音效（頂部列有 SoundToggle 時開） */
  sound?: boolean;
  /** 手機選單放深色模式：目前是否深色；不給就不顯示 */
  dark?: boolean;
  /** 手機選單放語言；不給就不顯示 */
  languages?: AccountLanguage[];
  language?: string;
  /** 只畫面板，不浮起（展示用） */
  inline?: boolean;
}>(), { dark: undefined });
const emit = defineEmits<{ 'update:dark': [boolean]; 'update:language': [string] }>();
const s = useSound(), open = ref(false), view = ref<AccountView>('main');
const btn = ref<HTMLButtonElement>(), dlg = ref<HTMLDialogElement>();
const muted = computed(() => props.sound && !s.value.on), a = computed(() => accountInitial(props.name, props.initial));
let ctl: PanelControl | undefined;
// 換層後焦點：進下一層＝返回鈕；回上一層＝剛才那一列
async function go(v: AccountView) { const was = view.value; view.value = v; await nextTick(); if (!open.value) return; if (v === 'main') focusPanel(dlg.value, `[data-to="${was}"]`); else focusPanel(dlg.value); }
onMounted(() => { if (dlg.value) ctl = new PanelControl(dlg.value, btn.value!, { sheet: true, change: (o) => { if (o) view.value = 'main'; open.value = o; }, back: () => { if (view.value === 'main') return false; void go('main'); return true; } }); });
onBeforeUnmount(() => ctl?.destroy());
const toggle = () => ctl?.toggle(), close = () => ctl?.close();
const run = (it: AccountItem) => { close(); it.onSelect?.(); };
const pickLang = (v: string) => { emit('update:language', v); void go('main'); };
</script>

<template>
  <div :class="inline ? accountPanelClass(true) : 'acm'" :data-has="inline ? undefined : accountHas(sound, dark, languages)" :role="inline ? 'group' : undefined" :aria-label="inline ? '帳號選單' : undefined"><button v-if="!inline" ref="btn" type="button" :class="accountButtonClass(muted)" :aria-label="accountLabel(name, muted)" aria-haspopup="dialog" :aria-expanded="open" @click="toggle"><i aria-hidden="true">{{ a }}</i><span>{{ name }}</span></button><component :is="inline ? 'div' : 'dialog'" ref="dlg" :class="inline ? 'acm-v' : accountPanelClass()" :aria-label="inline ? undefined : '帳號選單'">
    <template v-if="view === 'main'"><div class="acm-h"><i class="acm-a" aria-hidden="true">{{ a }}</i><div><b>{{ name }}</b><small v-if="role">{{ role }}</small></div><button type="button" class="acm-x end" aria-label="關閉" @click="close"><Icon name="x" /></button></div>
      <div v-if="sound || dark !== undefined || languages" class="acm-m"><template v-if="sound"><button type="button" class="acm-i" role="switch" :aria-checked="s.on" @click="store.set({ on: !s.on })"><Icon name="volume" /><span>音效</span><span class="tg"><i /></span></button><button type="button" class="acm-i" data-to="sound" @click="go('sound')"><Icon name="tune" /><span>音量與音色</span><small>{{ soundSummary(s) }}</small><Icon name="chevronRight" class="go" /></button></template><button v-if="dark !== undefined" type="button" class="acm-i" role="switch" :aria-checked="dark" @click="emit('update:dark', !dark)"><Icon name="moon" /><span>深色模式</span><span class="tg"><i /></span></button><button v-if="languages" type="button" class="acm-i" data-to="lang" @click="go('lang')"><Icon name="globe" /><span>語言</span><small>{{ languages.find((l) => l.value === language)?.label }}</small><Icon name="chevronRight" class="go" /></button></div>
      <div class="acm-n"><button v-for="it in items" :key="it.label" type="button" :class="accountItemClass(it.danger)" @click="run(it)"><Icon v-if="it.icon" :name="it.icon" /><span>{{ it.label }}</span></button></div></template>
    <template v-else><div class="acm-h"><button type="button" class="acm-x" aria-label="返回" @click="go('main')"><Icon name="chevronLeft" /></button><div><b>{{ view === 'sound' ? '音量與音色' : '語言' }}</b></div><button type="button" class="acm-x end" aria-label="關閉" @click="close"><Icon name="x" /></button></div>
      <SoundSettings v-if="view === 'sound'" bare /><div v-else role="radiogroup" aria-label="語言"><button v-for="l in languages" :key="l.value" type="button" class="acm-i" role="radio" :aria-checked="l.value === language" @click="pickLang(l.value)"><span>{{ l.label }}</span><Icon name="check" /></button></div></template>
  </component></div>
</template>
