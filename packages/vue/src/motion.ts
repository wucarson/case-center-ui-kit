import { onBeforeUnmount, onMounted, ref, watch, type Directive, type Ref } from 'vue';
import { ENTER_TARGETS, flyIn, growIn, growStart, type GrowPhase } from '@wucarson/amoebic-core/motion';
import { countUp } from '@wucarson/amoebic-core/metrics';

export type { GrowPhase };

/** 第一次顯示的階段（animate 時 zero → grow → done；否則一開始就是 done）。ready＝資料到了才開始。規則在 core/motion.ts。 */
export function useGrow(animate?: boolean, ready: () => boolean = () => true): Ref<GrowPhase> {
  const p = ref<GrowPhase>(growStart(animate));
  let stop = () => {};
  onMounted(() => watch(ready, (r) => { stop(); stop = () => {}; if (r && p.value !== 'done') stop = growIn((v) => { p.value = v; }); }, { immediate: true, flush: 'post' }));
  onBeforeUnmount(() => stop());
  return p;
}

/**
 * 數字跑動：animate 時第一次顯示從 from 滾到 value，之後換值從舊值滾到新值；字串不滾。
 * el 是 <b class="num"> 的 ref。
 */
export function useCount(el: Ref<HTMLElement | undefined>, value: () => number | string, animate: () => boolean | undefined, from: () => number = () => 0, digits: () => number | undefined = () => undefined) {
  let stop = () => {};
  const run = (v: number | string, start: number | string) => {
    stop(); stop = () => {};
    if (animate() && el.value && typeof v === 'number' && typeof start === 'number') stop = countUp(el.value, start, v, undefined, digits());
  };
  onMounted(() => run(value(), from()));
  watch(value, (v, old) => run(v, old));
  onBeforeUnmount(() => stop());
}

const cancels = new WeakMap<Element, () => void>();

/**
 * 整頁進場（飛入）：放在頁面最外層（通常是 .ly-page）。第一次顯示時數字卡、摘要、內容區塊依位置飛入，標題列淡入；
 * 減少動態效果時不播。值給 false 不播；給字串改要飛入的區塊（預設 ENTER_TARGETS；任何元素加 data-enter 也會飛入）。
 *   <div v-enter class="ly-page" data-layout="dashboard">…</div>
 * 伺服器渲染（例：Nuxt）：.ly-page 加 data-entering，進場前不會先閃出內容（開始飛入時自動拿掉）。
 */
export const vEnter: Directive<Element, boolean | string | undefined> = {
  mounted(el, { value }) {
    if (value === false) return;
    cancels.set(el, flyIn(el, typeof value === 'string' ? value : ENTER_TARGETS));
  },
  unmounted(el) { cancels.get(el)?.(); cancels.delete(el); },
};
