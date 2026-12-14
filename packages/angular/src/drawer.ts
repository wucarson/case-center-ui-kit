import { Component, Directive, ElementRef, afterNextRender, afterRenderEffect, computed, inject, input, model, output, untracked, viewChild } from '@angular/core';
import { drawerClass, drawerKey, drawerOverlayStyle, drawerTitleId, focusDrawer, lockScroll, type DrawerSide } from '@wucarson/amoebic-core/drawer';
import { Button } from './button';

export type { DrawerSide };

/** 抽屜底部操作列：<div ccDrawerFooter>…按鈕…</div>（放在 ccDrawer 裡） */
@Directive({ selector: '[ccDrawerFooter]', host: { class: 'dw-f' } })
export class DrawerFooter {}

/**
 * 側邊抽屜：看詳情、填篩選，不離開目前頁面。Esc、點遮罩關閉；焦點留在抽屜裡。規則在 core/drawer.ts。
 *   <div ccDrawer [(open)]="open" title="D-0998 首頁輪播圖更新">…<div ccDrawerFooter>…</div></div>
 * 浮起時元件會移到 <body> 底下；inline＝畫在原地（展示、文件用；外層要給高度）。
 */
@Component({
  selector: '[ccDrawer]',
  imports: [Button],
  host: { '[class]': 'cls()', '[style]': 'hostStyle()' },
  template: `<i class="dw-bd" (click)="close()"></i><div #panel class="dw-p" role="dialog" [attr.aria-modal]="inline() ? null : 'true'" [attr.aria-labelledby]="titleId" (keydown)="onKey($event)"><div class="dw-h"><h2 [id]="titleId">{{ title() }}</h2><button ccButton variant="ghost" icon="x" aria-label="關閉" (click)="close()"></button></div><div class="dw-b"><ng-content /></div><ng-content select="[ccDrawerFooter]" /></div>`,
})
export class Drawer {
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly side = input<DrawerSide>('right');
  readonly inline = input(false);
  readonly closed = output<void>();

  protected readonly titleId = drawerTitleId();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  protected readonly cls = computed(() => drawerClass(this.open(), this.side()));
  protected readonly hostStyle = computed(() => (this.inline() ? null : drawerOverlayStyle(this.open())));

  constructor() {
    afterNextRender(() => { if (!this.inline()) document.body.appendChild(this.host.nativeElement); });
    let prev: HTMLElement | null = null, unlock: (() => void) | null = null;
    afterRenderEffect(() => {
      const open = this.open();
      if (this.inline()) return;
      untracked(() => {
        if (open && !unlock) { prev = document.activeElement as HTMLElement | null; unlock = lockScroll(); focusDrawer(this.panel()?.nativeElement); }
        else if (!open && unlock) { unlock(); unlock = null; prev?.focus?.(); prev = null; }
      });
    });
  }
  protected close() { this.open.set(false); this.closed.emit(); }
  protected onKey(e: KeyboardEvent) { if ((!this.inline() || e.key === 'Escape') && drawerKey(this.panel()?.nativeElement, e, () => this.close())) e.preventDefault(); }
}
