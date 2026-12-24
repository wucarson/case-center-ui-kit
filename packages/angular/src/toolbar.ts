import { afterNextRender, booleanAttribute, Component, computed, DestroyRef, ElementRef, inject, input, model } from '@angular/core';
import type { IconName } from '@wucarson/amoebic-core/icons';
import { bindToolbar, toolbarButtonClass, toolbarClass } from '@wucarson/amoebic-core/toolbar';
import { Icon } from './icon';

/**
 * 工具列：只佔一次 Tab，方向鍵移動、Home／End 到頭尾。規則在 core/toolbar.ts。
 *   <div ccToolbar label="告警列表">
 *     <button ccToolbarButton icon="refresh" label="重新整理" (click)="reload()"></button>
 *     <i ccToolbarSeparator></i>
 *     <button ccToolbarButton icon="list" label="列表檢視" [(pressed)]="isList"></button>
 *   </div>
 */
@Component({
  selector: '[ccToolbar]',
  host: { role: 'toolbar', '[class]': 'cls()', '[attr.aria-label]': 'label()', '[attr.aria-orientation]': 'vertical() ? "vertical" : null' },
  template: `<ng-content />`,
})
export class Toolbar {
  /** 作用在什麼內容上（讀屏），例：告警列表 */
  readonly label = input.required<string>();
  /** 浮動：選取多筆時的操作列 */
  readonly floating = input(false, { transform: booleanAttribute });
  /** 直向：方向鍵改用上下 */
  readonly vertical = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => toolbarClass({ floating: this.floating(), vertical: this.vertical() }));
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let off: (() => void) | undefined;
    afterNextRender(() => (off = bindToolbar(el)));
    inject(DestroyRef).onDestroy(() => off?.());
  }
}

/** 工具列按鈕：停用用 aria-disabled，方向鍵還走得到；切換鈕用 [(pressed)]。 */
@Component({
  selector: 'button[ccToolbarButton]',
  imports: [Icon],
  host: { type: 'button', tabindex: '-1', '[class]': 'cls()', '[attr.aria-label]': 'text() ? null : label()', '[attr.aria-pressed]': 'pressed() ?? null', '[attr.aria-disabled]': 'disabled() || null', '(click)': 'toggle()' },
  template: `@if (icon(); as n) {<svg [ccIcon]="n"></svg>}@if (text()) {<ng-container>{{ label() }}</ng-container>}`,
})
export class ToolbarButton {
  /** 按鈕名稱；預設只給讀屏，showLabel 時也顯示 */
  readonly label = input.required<string>();
  readonly icon = input<IconName>();
  readonly showLabel = input(false, { transform: booleanAttribute });
  /** 切換鈕：給 true／false 就有按下狀態 */
  readonly pressed = model<boolean>();
  /** 不可復原的動作（例：刪除） */
  readonly danger = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly text = computed(() => this.showLabel() || !this.icon());
  protected readonly cls = computed(() => toolbarButtonClass({ iconOnly: !this.text(), danger: this.danger() }));
  protected toggle() { const p = this.pressed(); if (!this.disabled() && p !== undefined) this.pressed.set(!p); }
}

/** 工具列分組線：<i ccToolbarSeparator></i> */
@Component({ selector: 'i[ccToolbarSeparator]', host: { class: 'tbar-s', 'aria-hidden': 'true' }, template: '' })
export class ToolbarSeparator {}

/** 工具列文字：<span ccToolbarText>已選 3 筆</span> */
@Component({ selector: 'span[ccToolbarText]', host: { class: 'tbar-t' }, template: '<ng-content />' })
export class ToolbarText {}
