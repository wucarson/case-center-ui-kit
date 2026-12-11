import { Component, signal } from '@angular/core';
import { Button, Sidebar, TagSearch } from '@wucarson/amoebic-angular';
import { CASE_TAGS, SHELL, shellPageLabel } from '../../../shared/pages';
import { Dashboard } from './dashboard';

/** 外框：側欄（帳號在底部）＋頂部列（768px 以下的選單鈕｜系統狀態 → 搜尋 → 通知）＋內容區。 */
@Component({
  selector: 'app-shell',
  imports: [Button, Sidebar, TagSearch, Dashboard],
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly shell = SHELL;
  protected readonly tags = CASE_TAGS;
  protected readonly page = signal('home');
  protected readonly open = signal(false);
  protected readonly find = signal(false);
  protected readonly label = shellPageLabel;
  protected go(k: string | undefined) { this.page.set(k || 'home'); this.open.set(false); }
}
