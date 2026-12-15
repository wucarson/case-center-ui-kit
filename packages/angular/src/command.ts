import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, ElementRef, computed, effect, input, model, output, signal, untracked, viewChild, type OnDestroy, type OnInit } from '@angular/core';
import { COMMAND_TEXT, commandEmpty, filterCommands, firstEnabled, flatCommands, isHotkey, moveActive, type CommandGroup, type CommandItem } from '@wucarson/amoebic-core/command';
import { highlightParts, markClass } from '@wucarson/amoebic-core/mark';
import { Icon } from './icon';
import { Kbd } from './kbd';

export type { CommandGroup, CommandItem };
let uid = 0;

/**
 * 指令面板：⌘K／Ctrl+K 搜尋頁面、案件、動作並直接執行。規則在 core/command.ts。
 *   <div ccCommandPalette [(open)]="open" [groups]="commands" (select)="run($event)"></div>
 *   inline：直接放在頁面裡（不是對話框）
 */
@Component({
  selector: '[ccCommandPalette]',
  imports: [Icon, Kbd, NgTemplateOutlet],
  host: { '[class.cmdp]': 'inline()' },
  template: `@if (inline()) {<ng-container *ngTemplateOutlet="panel" />} @else {<dialog #dlg class="cmdp-dl" [attr.aria-label]="t.dialog" (cancel)="$event.preventDefault(); esc()" (click)="$event.target === $event.currentTarget && close()">@if (open()) {<div class="cmdp"><ng-container *ngTemplateOutlet="panel" /></div>}</dialog>}
<ng-template #panel><div class="cmdp-q"><svg ccIcon="search"></svg><input #input role="combobox" aria-expanded="true" [attr.aria-controls]="id + '-l'" aria-autocomplete="list" [attr.aria-activedescendant]="act() >= 0 ? id + '-o' + act() : null" [attr.aria-label]="t.input" [placeholder]="t.placeholder" [value]="q()" (input)="search($any($event.target).value)" (keydown)="onKey($event)"></div>@if (loading()) {<div class="cmdp-s" role="status"><span class="spn sm" aria-hidden="true"></span>{{ t.loading }}</div>}<div class="cmdp-l" role="listbox" [id]="id + '-l'" [attr.aria-label]="t.results">@for (g of shown(); track g.label; let gi = $index) {<div class="cmdp-g" role="group" [attr.aria-labelledby]="id + '-g' + gi"><div class="cmdp-h" [id]="id + '-g' + gi">{{ g.label }}</div>@for (it of g.items; track it.id; let j = $index) {@let k = offset(gi) + j;<div [class]="optCls(k, it)" role="option" [id]="id + '-o' + k" [attr.aria-selected]="k === act()" [attr.aria-disabled]="it.disabled ? 'true' : null" (mousemove)="hover(k, it)" (pointerdown)="down($event, k, it)" (pointerup)="press.set(-1)" (pointerleave)="press.set(-1)" (click)="run(it)">@if (it.icon) {<svg [ccIcon]="it.icon"></svg>}<span class="cmdp-t">@for (p of parts(it.label); track $index) {@if (p.match) {<mark [class]="mk">{{ p.text }}</mark>} @else {{{ p.text }}}}</span>@if (it.description) {<span class="cmdp-d">{{ it.description }}</span>}@if (it.shortcut) {<span ccKbd [keys]="it.shortcut" [mac]="mac()"></span>}</div>}</div>}</div>@if (!loading() && q().trim() && !flat().length) {<div class="cmdp-e" role="status"><b>{{ empty(q().trim()) }}</b>{{ emptyText() }}</div>}@if (footer()) {<div class="cmdp-f" aria-hidden="true"><span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd>移動</span><span><kbd class="kbd">↵</kbd>開啟</span><span><kbd class="kbd">Esc</kbd>關閉</span></div>}</ng-template>`,
})
export class CommandPalette implements OnInit, OnDestroy {
  readonly groups = input.required<CommandGroup[]>();
  /** 最近使用：還沒輸入時列在最前面 */
  readonly recent = input<CommandItem[]>();
  readonly open = model(false);
  /** 快捷鍵（預設 mod+k：Mac ⌘K、其他 Ctrl+K）；'' 或 false＝不綁 */
  readonly hotkey = input<string | false>('mod+k');
  /** 直接放在頁面裡（不是對話框） */
  readonly inline = input(false, { transform: booleanAttribute });
  /** 一開始輸入框裡的字 */
  readonly defaultQuery = input('');
  /** 遠端搜尋：不在本地篩選，groups 就是結果（搭配 (search)） */
  readonly remote = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  /** 找不到時的第二行說明 */
  readonly emptyText = input(COMMAND_TEXT.emptyHint);
  /** 底部的按鍵說明 */
  readonly footer = input(true, { transform: booleanAttribute });
  /** 快捷鍵用 Mac 符號（預設依系統） */
  readonly mac = input<boolean>();
  readonly select = output<CommandItem>();
  readonly searchChange = output<string>({ alias: 'search' });

  protected readonly t = COMMAND_TEXT;
  protected readonly mk = markClass();
  protected readonly empty = commandEmpty;
  protected readonly id = 'cc-cmdp-' + ++uid;
  protected readonly q = signal('');
  private readonly at = signal(-1);
  protected readonly press = signal(-1);
  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');
  private back: HTMLElement | null = null;
  protected readonly shown = computed(() => {
    const r = this.recent(), all = r?.length ? [{ label: '最近使用', items: r }, ...this.groups()] : this.groups();
    return this.remote() ? this.groups() : this.q().trim() ? filterCommands(all, this.q()) : all;
  });
  protected readonly flat = computed(() => flatCommands(this.shown()));
  protected readonly act = computed(() => { const f = this.flat(), a = this.at(); return a >= 0 && a < f.length ? a : f.length ? firstEnabled(f) : -1; });
  private readonly onHot = (e: KeyboardEvent) => { const h = this.hotkey(); if (h && isHotkey(e, h)) { e.preventDefault(); this.open.set(!this.open()); } };

  constructor() {
    effect(() => {
      const on = this.open(), d = this.dlg()?.nativeElement;
      if (!d) return;
      untracked(() => {
        if (on && !d.open) { this.back = document.activeElement as HTMLElement | null; d.showModal(); queueMicrotask(() => this.input()?.nativeElement.focus()); }
        if (!on && d.open) { d.close(); this.back?.focus?.(); }
      });
    });
  }
  ngOnInit() { this.q.set(this.defaultQuery()); if (!this.inline()) window.addEventListener('keydown', this.onHot); }
  ngOnDestroy() { window.removeEventListener('keydown', this.onHot); }

  protected offset(gi: number) { return this.shown().slice(0, gi).reduce((a, g) => a + g.items.length, 0); }
  protected parts(label: string) { return highlightParts(label, this.q().trim()); }
  protected optCls(k: number, it: CommandItem) { const on = k === this.act(); return ['cmdp-o', on && 'hl', on && this.press() === k && 'is-press', it.disabled && 'dis'].filter(Boolean).join(' '); }
  protected hover(k: number, it: CommandItem) { if (!it.disabled && k !== this.act()) this.at.set(k); }
  protected down(e: PointerEvent, k: number, it: CommandItem) { e.preventDefault(); if (!it.disabled) { this.at.set(k); this.press.set(k); } }
  protected search(v: string) { this.q.set(v); this.at.set(-1); this.searchChange.emit(v); }
  protected close() { if (!this.inline()) { this.open.set(false); this.search(''); } }
  protected run(it?: CommandItem) { if (!it || it.disabled) return; this.select.emit(it); this.close(); }
  protected esc() { if (this.q()) this.search(''); else this.close(); }
  protected onKey(e: KeyboardEvent) {
    const k = e.key, f = this.flat();
    if (k === 'ArrowDown' || k === 'ArrowUp') this.at.set(moveActive(f, this.act(), k === 'ArrowDown' ? 1 : -1));
    else if (k === 'Home' || k === 'End') this.at.set(k === 'Home' ? moveActive(f, -1, 1) : moveActive(f, 0, -1));
    else if (k === 'Enter') this.run(f[this.act()]);
    else if (k === 'Escape') this.esc();
    else return;
    e.preventDefault();
  }
}
