import { Component, signal } from '@angular/core';
import { Button, Sidebar, TagSearch } from '@wucarson/amoebic-angular';
import { CASE_TAGS, SHELL, currentTheme, setTheme, shellPageLabel } from '../../../shared/pages';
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
  protected readonly theme = signal(currentTheme());
  protected flip() { const t = this.theme() === 'dark' ? 'light' : 'dark'; setTheme(t); this.theme.set(t); }
  protected readonly label = shellPageLabel;
  protected go(k: string | undefined) { this.page.set(k || 'home'); this.open.set(false); }
}
