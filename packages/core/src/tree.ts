/**
 * 樹狀清單 tree（contracts/tree.json）：ul[role=tree] > li[role=treeitem]；focus 在 li（整棵樹只停一次 Tab，其他 tabindex=-1），樣式畫在列 .tr-r。
 * 單選：選中的 li 加 aria-selected="true"；勾選（checkable）：每個 li 都有 aria-checked（true／false／mixed），上層的狀態由子層算出。
 * 鍵盤：上下移動、右展開／進第一個子層、左收合／回上層、Home／End、打字跳到開頭相符的列、Enter／空白選取或勾選。
 */
import { cx } from './dom';
import type { IconName } from './icons';

export type TreeStatus = 'ok' | 'warn' | 'bad' | 'off';
export interface TreeNode {
  id: string;
  label: string;
  icon?: IconName;
  /** 狀態點（有讀屏文字）：ok 正常、warn 注意、bad 異常、off 離線 */
  status?: TreeStatus;
  /** 列尾的數量 */
  count?: number | string;
  /** 子層；給空陣列＝分支但目前沒有子項 */
  children?: TreeNode[];
  /** 子層要展開時才載入（展開時發出 load） */
  lazy?: boolean;
  disabled?: boolean;
}
export const TREE_STATUS: Record<TreeStatus, string> = { ok: '正常', warn: '注意', bad: '異常', off: '離線' };
export const treeDotClass = (s: TreeStatus) => cx('tr-dot', s !== 'ok' && s);
export const isBranch = (n: TreeNode) => n.children !== undefined || !!n.lazy;

export interface TreeRow { node: TreeNode; level: number; parent?: TreeNode }
/** 看得到的列（收合的分支底下不算），依畫面順序 */
export function visibleRows(nodes: TreeNode[], expanded: ReadonlySet<string>, level = 1, parent?: TreeNode, out: TreeRow[] = []): TreeRow[] {
  for (const node of nodes) {
    out.push({ node, level, parent });
    if (node.children?.length && expanded.has(node.id)) visibleRows(node.children, expanded, level + 1, node, out);
  }
  return out;
}
export const allNodes = (nodes: TreeNode[]): TreeNode[] => nodes.flatMap((n) => [n, ...(n.children ? allNodes(n.children) : [])]);
/** 整棵樹唯一停 Tab 的那一列：目前聚焦的、選中的，或第一列 */
export const treeTabStop = (nodes: TreeNode[], focus?: string | null, selected?: string | null) => {
  const ids = new Set(allNodes(nodes).map((n) => n.id));
  return (focus && ids.has(focus) ? focus : selected && ids.has(selected) ? selected : nodes[0]?.id) ?? null;
};

/* ---- 勾選：checked 只存「葉節點」的 id；分支的狀態由底下的葉節點算出（停用的不算） ---- */
const leaves = (n: TreeNode): TreeNode[] => (n.children?.length ? n.children.flatMap(leaves) : [n]);
export function checkState(n: TreeNode, checked: ReadonlySet<string>): boolean | 'mixed' {
  const ls = leaves(n).filter((l) => !l.disabled || l === n);
  if (!ls.length) return false;
  const on = ls.filter((l) => checked.has(l.id)).length;
  return on === 0 ? false : on === ls.length ? true : 'mixed';
}
/** 勾或取消一列：分支＝底下全部葉節點跟著變（全勾時取消，其他時候全勾） */
export function toggleCheck(n: TreeNode, checked: ReadonlySet<string>): Set<string> {
  const next = new Set(checked), on = checkState(n, checked) !== true;
  for (const l of leaves(n)) if (!l.disabled) (on ? next.add(l.id) : next.delete(l.id));
  return next;
}
export const ariaChecked = (v: boolean | 'mixed'): 'true' | 'false' | 'mixed' => (v === 'mixed' ? 'mixed' : v ? 'true' : 'false');
export const checkClass = (v: boolean | 'mixed') => cx('ck', v === true && 'on', v === 'mixed' && 'some');

/* ---- 鍵盤 ---- */
export type TreeAction = { focus?: string; expand?: string; collapse?: string; activate?: string } | null;
/** 按鍵 → 要做什麼（外殼照做：移焦點、展開、收合、選取或勾選） */
export function treeKey(key: string, id: string, rows: TreeRow[], expanded: ReadonlySet<string>): TreeAction {
  const i = rows.findIndex((r) => r.node.id === id);
  if (i < 0) return null;
  const r = rows[i], n = r.node, br = isBranch(n), open = expanded.has(n.id);
  switch (key) {
    case 'ArrowDown': return rows[i + 1] ? { focus: rows[i + 1].node.id } : {};
    case 'ArrowUp': return rows[i - 1] ? { focus: rows[i - 1].node.id } : {};
    case 'Home': return { focus: rows[0].node.id };
    case 'End': return { focus: rows[rows.length - 1].node.id };
    case 'ArrowRight': return br && !n.disabled ? (open ? (n.children?.[0] ? { focus: n.children[0].id } : {}) : { expand: n.id }) : {};
    case 'ArrowLeft': return br && open ? { collapse: n.id } : r.parent ? { focus: r.parent.id } : {};
    case 'Enter': case ' ': return n.disabled ? {} : { activate: n.id };
  }
  if (key.length === 1 && /\S/.test(key)) {
    const k = key.toLowerCase();
    for (let j = 1; j <= rows.length; j++) { const x = rows[(i + j) % rows.length]; if (x.node.label.toLowerCase().startsWith(k)) return { focus: x.node.id }; }
    return {};
  }
  return null;
}
