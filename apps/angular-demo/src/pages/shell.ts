import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Breadcrumb, Button, Sidebar, TagSearch } from '@wucarson/amoebic-angular';
import { CASE_TAGS, SHELL, currentTheme, setTheme, shellPageLabel, watchShellSize } from '../../../shared/pages';
import { Dashboard } from './dashboard';

/** 外框：側欄（可收成圖示列；769–1024px 預設收合）＋頂部列區塊（側欄鈕、麵包屑｜系統狀態 → 搜尋 → 語言 → 深淺色 → 通知 → 帳號；768px 以下搜尋收成圖示鈕）＋內容區。 */
@Component({
  selector: 'app-shell',
  imports: [Breadcrumb, Button, Sidebar, TagSearch, Dashboard],
  templateUrl: './shell.html',
  host: { '(document:keydown.escape)': 'open.set(false)' },
})
export class Shell {
  protected readonly shell = SHELL;
  protected readonly tags = CASE_TAGS;
  protected readonly page = signal('home');
  protected readonly open = signal(false);
  protected readonly find = signal(false);
  protected readonly mini = signal(false);
  protected readonly phone = signal(false);
  constructor() { inject(DestroyRef).onDestroy(watchShellSize((v) => this.mini.set(v), (v) => this.phone.set(v))); }
  protected menu() { if (this.phone()) this.open.set(!this.open()); else this.mini.set(!this.mini()); }
  protected readonly theme = signal(currentTheme());
  protected flip() { const t = this.theme() === 'dark' ? 'light' : 'dark'; setTheme(t); this.theme.set(t); }
  protected readonly label = shellPageLabel;
  protected readonly crumbs = computed(() => [{ label: SHELL.brand.name, href: '#' }, { label: shellPageLabel(this.page()) }]);
  protected home(e: MouseEvent) { e.preventDefault(); this.go('home'); }
  protected go(k: string | undefined) { this.page.set(k || 'home'); this.open.set(false); }
}
