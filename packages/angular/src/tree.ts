import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, ElementRef, computed, inject, input, model, output, signal } from '@angular/core';
import { ICONS } from '@wucarson/amoebic-core/icons';
import {
  TREE_STATUS, ariaChecked, checkClass, checkState, isBranch, toggleCheck, treeDotClass, treeKey, treeTabStop, visibleRows, type TreeNode,
} from '@wucarson/amoebic-core/tree';
import { Icon, SvgPath } from './icon';

export type { TreeNode };

/**
 * 樹狀清單：多層的案場、設備、分類。單選（[(selected)]）或勾選（checkable＋[(checked)]）；鍵盤照 WAI-ARIA tree。規則在 core/tree.ts。
 *   <ul ccTree label="案場" [items]="sites" [(selected)]="current" [(expanded)]="open" (load)="loadChildren($event)"></ul>
 */
@Component({
  selector: 'ul[ccTree]',
  imports: [Icon, SvgPath, NgTemplateOutlet],
  host: { class: 'tree', role: 'tree', '[attr.aria-label]': 'label()', '[attr.aria-multiselectable]': "checkable() ? 'true' : null", '(keydown)': 'onKey($event)' },
  template: `@for (n of items(); track n.id) {<ng-container *ngTemplateOutlet="row; context: { $implicit: n, level: 1 }" />}
<ng-template #row let-n let-level="level"><li [attr.data-id]="n.id" class="tr-i" role="treeitem" [attr.aria-level]="level" [attr.aria-expanded]="expandedAttr(n)" [attr.aria-busy]="busy(n) ? 'true' : null" [attr.aria-checked]="checkable() ? ariaChecked(state(n)) : null" [attr.aria-selected]="!checkable() && selected() === n.id ? 'true' : null" [attr.aria-disabled]="n.disabled ? 'true' : null" [attr.tabindex]="tab() === n.id ? 0 : -1" (focus)="onFocus($event, n)"><div class="tr-r" (click)="onClick($event, n)" (dblclick)="onDbl($event, n)"><span class="tr-c">@if (busy(n)) {<span class="spn sm" aria-hidden="true"></span>} @else if (branch(n)) {<svg ccIcon="chevronRight"></svg>}</span>@if (checkable()) {<span [class]="checkClass(state(n))" aria-hidden="true"><i><svg class="ic chk" viewBox="0 0 24 24" [ccPath]="chk"></svg><svg class="ic dash" viewBox="0 0 24 24" [ccPath]="dash"></svg></i></span>}@if (n.icon) {<svg [ccIcon]="n.icon"></svg>}<span class="tr-t">{{ n.label }}</span>@if (n.status) {<span [class]="dot(n.status)"><span class="sr-t">{{ status(n) }}</span></span>}@if (n.count != null) {<span class="tr-n">{{ n.count }}</span>}</div>@if (n.children) {<ul class="tr-g" role="group">@for (k of n.children; track k.id) {<ng-container *ngTemplateOutlet="row; context: { $implicit: k, level: level + 1 }" />}</ul>}</li></ng-template>`,
})
export class Tree {
  readonly items = input.required<TreeNode[]>();
  /** 整棵樹的名稱（讀屏），例：案場 */
  readonly label = input.required<string>();
  readonly selected = model<string | null>(null);
  /** 展開的分支 id */
  readonly expanded = model<string[]>([]);
  /** 勾選樹：每列有核取方塊，上層＝子層的總和 */
  readonly checkable = input(false, { transform: booleanAttribute });
  /** 勾選的「葉節點」id */
  readonly checked = model<string[]>([]);
  /** 正在載入子層的 id（顯示轉圈） */
  readonly loading = input<string[]>([]);
  /** lazy 分支第一次展開：去載入子層 */
  readonly load = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly focusId = signal<string | null>(null);
  private readonly expSet = computed(() => new Set(this.expanded()));
  private readonly ckSet = computed(() => new Set(this.checked()));
  private readonly busySet = computed(() => new Set(this.loading()));
  protected readonly tab = computed(() => treeTabStop(this.items(), this.focusId(), this.checkable() ? null : this.selected()));
  protected readonly chk = ICONS.check;
  protected readonly dash = ICONS.dash;
  protected status(n: TreeNode) { return n.status ? TREE_STATUS[n.status] : ''; }
  protected readonly ariaChecked = ariaChecked;
  protected readonly checkClass = checkClass;
  protected readonly dot = treeDotClass;
  protected branch(n: TreeNode) { return isBranch(n); }
  protected busy(n: TreeNode) { return this.busySet().has(n.id); }
  protected state(n: TreeNode) { return checkState(n, this.ckSet()); }
  protected expandedAttr(n: TreeNode) { return isBranch(n) ? (this.expSet().has(n.id) && !this.busy(n) ? 'true' : 'false') : null; }

  private find(id: string, ns: TreeNode[] = this.items()): TreeNode | undefined { for (const n of ns) { if (n.id === id) return n; const k = n.children && this.find(id, n.children); if (k) return k; } return undefined; }
  private move(id: string) { this.focusId.set(id); this.host.nativeElement.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); }
  private toggle(n: TreeNode, open = !this.expSet().has(n.id)) {
    if (!isBranch(n) || n.disabled || this.busy(n)) return;
    this.expanded.set(open ? [...this.expanded(), n.id] : this.expanded().filter((x) => x !== n.id));
    if (open && n.lazy && !n.children?.length) this.load.emit(n.id);
  }
  private act(n: TreeNode) { if (n.disabled) return; if (this.checkable()) this.checked.set([...toggleCheck(n, this.ckSet())]); else this.selected.set(n.id); }
  protected onFocus(e: FocusEvent, n: TreeNode) { if (e.target === e.currentTarget) this.focusId.set(n.id); }
  protected onClick(e: MouseEvent, n: TreeNode) { this.move(n.id); if ((e.target as HTMLElement).closest('.tr-c')) this.toggle(n); else this.act(n); }
  protected onDbl(e: MouseEvent, n: TreeNode) { if (!(e.target as HTMLElement).closest('.tr-c')) this.toggle(n); }
  protected onKey(e: KeyboardEvent) {
    const id = (e.target as HTMLElement).closest<HTMLElement>('.tr-i')?.dataset['id'];
    if (!id) return;
    const r = treeKey(e.key, id, visibleRows(this.items(), this.expSet()), this.expSet());
    if (!r) return;
    e.preventDefault();
    if (r.focus) this.move(r.focus);
    if (r.expand) this.toggle(this.find(r.expand)!, true);
    if (r.collapse) this.toggle(this.find(r.collapse)!, false);
    if (r.activate) this.act(this.find(r.activate)!);
  }
}
