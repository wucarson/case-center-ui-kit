import { Component, signal } from '@angular/core';
import { Button, CommandPalette, Drawer, DrawerFooter, type CommandGroup } from '@wucarson/amoebic-angular';

/** ?drawer：浮起抽屜、指令面板的整合測試頁（焦點移入與回到原按鈕、Esc、點遮罩、鎖住捲動；⌘K／Ctrl+K） */
@Component({
  selector: 'cc-demo',
  imports: [Button, CommandPalette, Drawer, DrawerFooter],
  template: `<main style="padding:var(--layout-gap);height:200vh"><button ccButton id="dw-open" variant="outline" (click)="open.set(true)">開啟抽屜</button><div ccDrawer [(open)]="open" title="D-0998 首頁輪播圖更新"><input id="dw-in" aria-label="備註"><div ccDrawerFooter><button ccButton variant="outline" (click)="open.set(false)">取消</button><button ccButton size="sm">儲存</button></div></div><output id="cp-out">{{ ran() }}</output><div ccCommandPalette [groups]="cmds" (select)="ran.set($event.id)"></div></main>`,
})
export class DrawerDemo {
  protected readonly open = signal(false);
  protected readonly ran = signal('');
  protected readonly cmds: CommandGroup[] = [{ label: '頁面', items: [{ id: 'overview', icon: 'overview', label: '總覽' }, { id: 'perf', icon: 'chart', label: '成員績效' }] }];
}
