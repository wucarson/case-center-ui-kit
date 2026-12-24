import { onBeforeUnmount, onMounted, onUpdated, shallowRef, type Ref } from 'vue';
import { watchTabs, type TabsFit } from '@wucarson/amoebic-core/tabs';

/** 盯著頁籤列的寬度，回傳哪些放不下（全部放得下是 null） */
export function useTabsFit(root: Ref<HTMLElement | undefined>, input: () => { sel: number; starts: boolean[] }) {
  const fit = shallowRef<TabsFit | null>(null);
  let w: ReturnType<typeof watchTabs> | null = null;
  onMounted(() => { if (!root.value) return; w = watchTabs(root.value, input, (f) => { fit.value = f; }); w.update(); });
  onUpdated(() => w?.update());
  onBeforeUnmount(() => w?.stop());
  return fit;
}
