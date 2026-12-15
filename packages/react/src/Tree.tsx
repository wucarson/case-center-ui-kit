import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { ICONS } from '@wucarson/amoebic-core/icons';
import {
  TREE_STATUS, ariaChecked, checkClass, checkState, isBranch, toggleCheck, treeDotClass, treeKey, treeTabStop, visibleRows, type TreeNode,
} from '@wucarson/amoebic-core/tree';
import { useControlled } from './form';
import { Icon } from './Icon';
import { cx, styleOf } from './util';

export type { TreeNode };
export interface TreeProps {
  items: TreeNode[];
  /** 整棵樹的名稱（讀屏），例：案場 */
  label: string;
  /** 單選：選中的 id */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  /** 展開的分支 id */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** 勾選樹：每列有核取方塊，上層＝子層的總和 */
  checkable?: boolean;
  /** 勾選的「葉節點」id */
  checked?: string[];
  defaultChecked?: string[];
  onCheckedChange?: (ids: string[]) => void;
  /** 正在載入子層的 id（顯示轉圈） */
  loading?: string[];
  /** lazy 分支第一次展開：去載入子層 */
  onLoad?: (id: string) => void;
  className?: string;
  style?: string | CSSProperties;
}

/** 樹狀清單：多層的案場、設備、分類。單選或勾選；鍵盤照 WAI-ARIA tree。規則在 core/tree.ts。 */
export function Tree({ items, label, selected, defaultSelected, onSelect, expanded, defaultExpanded, onExpandedChange, checkable, checked, defaultChecked, onCheckedChange, loading, onLoad, className, style }: TreeProps) {
  const [sel, setSel] = useControlled(selected, defaultSelected, onSelect, null);
  const [exp, setExp] = useControlled(expanded, defaultExpanded, onExpandedChange, [] as string[]);
  const [ck, setCk] = useControlled(checked, defaultChecked, onCheckedChange, [] as string[]);
  const [focus, setFocus] = useState<string | null>(null);
  const els = useRef(new Map<string, HTMLLIElement>());
  const expSet = useMemo(() => new Set(exp), [exp]), ckSet = useMemo(() => new Set(ck), [ck]), busy = useMemo(() => new Set(loading ?? []), [loading]);
  const tab = treeTabStop(items, focus, checkable ? null : sel);

  const find = (id: string, ns: TreeNode[] = items): TreeNode | undefined => { for (const n of ns) { if (n.id === id) return n; const k = n.children && find(id, n.children); if (k) return k; } };
  const move = (id: string) => { setFocus(id); els.current.get(id)?.focus({ preventScroll: true }); };
  const toggle = (n: TreeNode, open = !expSet.has(n.id)) => {
    if (!isBranch(n) || n.disabled || busy.has(n.id)) return;
    setExp(open ? [...exp, n.id] : exp.filter((x) => x !== n.id));
    if (open && n.lazy && !n.children?.length) onLoad?.(n.id);
  };
  const act = (n: TreeNode) => { if (n.disabled) return; if (checkable) setCk([...toggleCheck(n, ckSet)]); else setSel(n.id); };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const li = (e.target as HTMLElement).closest<HTMLLIElement>('.tr-i'), id = li?.dataset.id;
    if (!id) return;
    const r = treeKey(e.key, id, visibleRows(items, expSet), expSet);
    if (!r) return;
    e.preventDefault();
    if (r.focus) move(r.focus);
    if (r.expand) toggle(find(r.expand)!, true);
    if (r.collapse) toggle(find(r.collapse)!, false);
    if (r.activate) act(find(r.activate)!);
  };
  const onClick = (n: TreeNode) => (e: MouseEvent) => { move(n.id); if ((e.target as HTMLElement).closest('.tr-c')) toggle(n); else act(n); };
  const onDbl = (n: TreeNode) => (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.tr-c')) toggle(n); };

  const node = (n: TreeNode, level: number): JSX.Element => {
    const br = isBranch(n), ld = busy.has(n.id), st = checkable ? checkState(n, ckSet) : false;
    return (
      <li key={n.id} ref={(el) => { if (el) els.current.set(n.id, el); else els.current.delete(n.id); }} data-id={n.id} className="tr-i" role="treeitem" aria-level={level}
        aria-expanded={br ? (expSet.has(n.id) && !ld ? 'true' : 'false') : undefined} aria-busy={ld ? 'true' : undefined}
        aria-checked={checkable ? ariaChecked(st) : undefined} aria-selected={!checkable && sel === n.id ? 'true' : undefined}
        aria-disabled={n.disabled ? 'true' : undefined} tabIndex={tab === n.id ? 0 : -1}
        onFocus={(e) => { if (e.target === e.currentTarget) setFocus(n.id); }}>
        <div className="tr-r" onClick={onClick(n)} onDoubleClick={onDbl(n)}>
          <span className="tr-c">{ld ? <span className="spn sm" aria-hidden="true" /> : br ? <Icon name="chevronRight" /> : null}</span>
          {checkable && <span className={checkClass(st)} aria-hidden="true"><i><svg className="ic chk" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS.check }} /><svg className="ic dash" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS.dash }} /></i></span>}
          {n.icon && <Icon name={n.icon} />}<span className="tr-t">{n.label}</span>
          {n.status && <span className={treeDotClass(n.status)}><span className="sr-t">{TREE_STATUS[n.status]}</span></span>}
          {n.count != null && <span className="tr-n">{n.count}</span>}
        </div>
        {n.children && <ul className="tr-g" role="group">{n.children.map((k) => node(k, level + 1))}</ul>}
      </li>
    );
  };
  return (
    <ul className={cx('tree', className)} role="tree" aria-label={label} aria-multiselectable={checkable ? 'true' : undefined} style={styleOf(style)} onKeyDown={onKey}>
      {items.map((n) => node(n, 1))}
    </ul>
  );
}
