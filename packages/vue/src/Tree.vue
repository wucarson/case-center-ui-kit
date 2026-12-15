<script lang="ts">
import { computed, defineComponent, h, ref, watch, type PropType, type VNode } from 'vue';
import { ICONS } from '@wucarson/amoebic-core/icons';
import {
  TREE_STATUS, ariaChecked, checkClass, checkState, isBranch, toggleCheck, treeDotClass, treeKey, treeTabStop, visibleRows, type TreeNode,
} from '@wucarson/amoebic-core/tree';
import Icon from './Icon.vue';

/** 樹狀清單：多層的案場、設備、分類。單選（v-model:selected）或勾選（checkable＋v-model:checked）；鍵盤照 WAI-ARIA tree。規則在 core/tree.ts。 */
export default defineComponent({
  name: 'Tree',
  props: {
    items: { type: Array as PropType<TreeNode[]>, required: true },
    /** 整棵樹的名稱（讀屏），例：案場 */
    label: { type: String, required: true },
    selected: { type: String as PropType<string | null>, default: undefined },
    defaultSelected: { type: String as PropType<string | null>, default: null },
    /** 展開的分支 id */
    expanded: { type: Array as PropType<string[]>, default: undefined },
    defaultExpanded: { type: Array as PropType<string[]>, default: () => [] },
    /** 勾選樹：每列有核取方塊，上層＝子層的總和 */
    checkable: Boolean,
    /** 勾選的「葉節點」id */
    checked: { type: Array as PropType<string[]>, default: undefined },
    defaultChecked: { type: Array as PropType<string[]>, default: () => [] },
    /** 正在載入子層的 id（顯示轉圈） */
    loading: { type: Array as PropType<string[]>, default: () => [] },
  },
  emits: { 'update:selected': (_: string | null) => true, 'update:expanded': (_: string[]) => true, 'update:checked': (_: string[]) => true, load: (_: string) => true },
  setup(props, { emit }) {
    const sel = ref(props.selected ?? props.defaultSelected), exp = ref<string[]>(props.expanded ?? props.defaultExpanded), ck = ref<string[]>(props.checked ?? props.defaultChecked);
    watch(() => props.selected, (v) => { if (v !== undefined) sel.value = v; });
    watch(() => props.expanded, (v) => { if (v) exp.value = v; });
    watch(() => props.checked, (v) => { if (v) ck.value = v; });
    const focus = ref<string | null>(null), els = new Map<string, HTMLElement>();
    const expSet = computed(() => new Set(exp.value)), ckSet = computed(() => new Set(ck.value)), busy = computed(() => new Set(props.loading));
    const find = (id: string, ns: TreeNode[] = props.items): TreeNode | undefined => { for (const n of ns) { if (n.id === id) return n; const k = n.children && find(id, n.children); if (k) return k; } };
    const move = (id: string) => { focus.value = id; els.get(id)?.focus({ preventScroll: true }); };
    const toggle = (n: TreeNode, open = !expSet.value.has(n.id)) => {
      if (!isBranch(n) || n.disabled || busy.value.has(n.id)) return;
      exp.value = open ? [...exp.value, n.id] : exp.value.filter((x) => x !== n.id);
      emit('update:expanded', exp.value);
      if (open && n.lazy && !n.children?.length) emit('load', n.id);
    };
    const act = (n: TreeNode) => {
      if (n.disabled) return;
      if (props.checkable) { ck.value = [...toggleCheck(n, ckSet.value)]; emit('update:checked', ck.value); }
      else { sel.value = n.id; emit('update:selected', n.id); }
    };
    const onKey = (e: KeyboardEvent) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>('.tr-i')?.dataset.id;
      if (!id) return;
      const r = treeKey(e.key, id, visibleRows(props.items, expSet.value), expSet.value);
      if (!r) return;
      e.preventDefault();
      if (r.focus) move(r.focus);
      if (r.expand) toggle(find(r.expand)!, true);
      if (r.collapse) toggle(find(r.collapse)!, false);
      if (r.activate) act(find(r.activate)!);
    };
    const node = (n: TreeNode, level: number, tab: string | null): VNode => {
      const br = isBranch(n), ld = busy.value.has(n.id), st = props.checkable ? checkState(n, ckSet.value) : false;
      return h('li', {
        key: n.id, ref: (el: unknown) => { if (el) els.set(n.id, el as HTMLElement); else els.delete(n.id); }, 'data-id': n.id, class: 'tr-i', role: 'treeitem', 'aria-level': level,
        'aria-expanded': br ? (expSet.value.has(n.id) && !ld ? 'true' : 'false') : undefined, 'aria-busy': ld ? 'true' : undefined,
        'aria-checked': props.checkable ? ariaChecked(st) : undefined, 'aria-selected': !props.checkable && sel.value === n.id ? 'true' : undefined,
        'aria-disabled': n.disabled ? 'true' : undefined, tabindex: tab === n.id ? 0 : -1,
        onFocus: (e: FocusEvent) => { if (e.target === e.currentTarget) focus.value = n.id; },
      }, [
        h('div', {
          class: 'tr-r',
          onClick: (e: MouseEvent) => { move(n.id); if ((e.target as HTMLElement).closest('.tr-c')) toggle(n); else act(n); },
          onDblclick: (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.tr-c')) toggle(n); },
        }, [
          h('span', { class: 'tr-c' }, ld ? [h('span', { class: 'spn sm', 'aria-hidden': 'true' })] : br ? [h(Icon, { name: 'chevronRight' })] : []),
          props.checkable ? h('span', { class: checkClass(st), 'aria-hidden': 'true' }, [h('i', [h('svg', { class: 'ic chk', viewBox: '0 0 24 24', innerHTML: ICONS.check }), h('svg', { class: 'ic dash', viewBox: '0 0 24 24', innerHTML: ICONS.dash })])]) : null,
          n.icon ? h(Icon, { name: n.icon }) : null,
          h('span', { class: 'tr-t' }, n.label),
          n.status ? h('span', { class: treeDotClass(n.status) }, [h('span', { class: 'sr-t' }, TREE_STATUS[n.status])]) : null,
          n.count != null ? h('span', { class: 'tr-n' }, String(n.count)) : null,
        ]),
        n.children ? h('ul', { class: 'tr-g', role: 'group' }, n.children.map((k) => node(k, level + 1, tab))) : null,
      ]);
    };
    return () => {
      const tab = treeTabStop(props.items, focus.value, props.checkable ? null : sel.value);
      return h('ul', { class: 'tree', role: 'tree', 'aria-label': props.label, 'aria-multiselectable': props.checkable ? 'true' : undefined, onKeydown: onKey }, props.items.map((n) => node(n, 1, tab)));
    };
  },
});
</script>
