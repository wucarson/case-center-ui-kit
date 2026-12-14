import { Component, signal } from '@angular/core';
import { Button, Drawer, DrawerFooter } from '@wucarson/amoebic-angular';

/** ?drawer：浮起抽屜的整合測試頁（焦點移入與回到原按鈕、Esc、點遮罩、鎖住捲動） */
@Component({
  selector: 'cc-demo',
  imports: [Button, Drawer, DrawerFooter],
  template: `<main style="padding:var(--layout-gap);height:200vh"><button ccButton id="dw-open" variant="outline" (click)="open.set(true)">開啟抽屜</button><div ccDrawer [(open)]="open" title="D-0998 首頁輪播圖更新"><input id="dw-in" aria-label="備註"><div ccDrawerFooter><button ccButton variant="outline" (click)="open.set(false)">取消</button><button ccButton size="sm">儲存</button></div></div></main>`,
})
export class DrawerDemo { protected readonly open = signal(false); }
