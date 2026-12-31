import { Component, DestroyRef, ElementRef, Injector, afterNextRender, booleanAttribute, computed, inject, input, model, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { accountButtonClass, accountHas, accountInitial, accountItemClass, accountLabel, accountPanelClass, type AccountItem, type AccountLanguage, type AccountView } from '@wucarson/amoebic-core/account';
import { PanelControl, focusPanel } from '@wucarson/amoebic-core/panel';
import { sound, soundSummary } from '@wucarson/amoebic-core/sound';
import { Icon } from './icon';
import { SoundSettings, injectSound } from './sound';

export type { AccountItem, AccountLanguage };

/**
 * 帳號選單：電腦是頭像下方的選單；手機從底部滑出，並收進音效、深色模式、語言。規則在 core/account.ts。
 *   <div ccAccountMenu name="王小明" jobTitle="專案經理" [items]="items" sound [(dark)]="dark" [languages]="langs" [(language)]="lang"></div>
 */
@Component({
  selector: '[ccAccountMenu]',
  imports: [Icon, NgTemplateOutlet, SoundSettings],
  host: { '[class]': 'hostCls()', '[attr.data-has]': 'has()', '[attr.role]': 'inline() ? "group" : null', '[attr.aria-label]': 'inline() ? "帳號選單" : null' },
  template: `@if (inline()) {<ng-container [ngTemplateOutlet]="body"></ng-container>} @else {<button #btn type="button" [class]="btnCls()" [attr.aria-label]="label()" aria-haspopup="dialog" [attr.aria-expanded]="open()" (click)="toggle()"><i aria-hidden="true">{{ avatar() }}</i><span>{{ name() }}</span></button><dialog #dlg [class]="panelCls" aria-label="帳號選單"><ng-container [ngTemplateOutlet]="body"></ng-container></dialog>}
<ng-template #body>@if (view() === 'main') {<div class="acm-h"><i class="acm-a" aria-hidden="true">{{ avatar() }}</i><div><b>{{ name() }}</b>@if (jobTitle()) {<small>{{ jobTitle() }}</small>}</div><button type="button" class="acm-x end" aria-label="關閉" (click)="close()"><svg ccIcon="x"></svg></button></div>@if (sound() || dark() !== undefined || languages()) {<div class="acm-m">@if (sound()) {<button type="button" class="acm-i" role="switch" [attr.aria-checked]="s().on" (click)="setOn(!s().on)"><svg ccIcon="volume"></svg><span>音效</span><span class="tg"><i></i></span></button><button type="button" class="acm-i" data-to="sound" (click)="go('sound')"><svg ccIcon="tune"></svg><span>音量與音色</span><small>{{ summary() }}</small><svg ccIcon="chevronRight" class="go"></svg></button>}@if (dark() !== undefined) {<button type="button" class="acm-i" role="switch" [attr.aria-checked]="dark()" (click)="dark.set(!dark())"><svg ccIcon="moon"></svg><span>深色模式</span><span class="tg"><i></i></span></button>}@if (languages()) {<button type="button" class="acm-i" data-to="lang" (click)="go('lang')"><svg ccIcon="globe"></svg><span>語言</span><small>{{ langName() }}</small><svg ccIcon="chevronRight" class="go"></svg></button>}</div>}<div class="acm-n">@for (it of items(); track it.label) {<button type="button" [class]="itemCls(it.danger)" (click)="run(it)">@if (it.icon) {<svg [ccIcon]="it.icon"></svg>}<span>{{ it.label }}</span></button>}</div>} @else {<div class="acm-h"><button type="button" class="acm-x" aria-label="返回" (click)="go('main')"><svg ccIcon="chevronLeft"></svg></button><div><b>{{ view() === 'sound' ? '音量與音色' : '語言' }}</b></div><button type="button" class="acm-x end" aria-label="關閉" (click)="close()"><svg ccIcon="x"></svg></button></div>@if (view() === 'sound') {<div ccSoundSettings bare></div>} @else {<div role="radiogroup" aria-label="語言">@for (l of languages(); track l.value) {<button type="button" class="acm-i" role="radio" [attr.aria-checked]="l.value === language()" (click)="pickLang(l.value)"><span>{{ l.label }}</span><svg ccIcon="check"></svg></button>}</div>}}</ng-template>`,
})
export class AccountMenu {
  readonly name = input.required<string>();
  /** 職稱或角色 */
  readonly jobTitle = input<string>();
  /** 頭像文字；預設姓名第一個字 */
  readonly initial = input<string>();
  /** 個人設定、登出等 */
  readonly items = input.required<AccountItem[]>();
  /** 手機選單放音效（頂部列有 ccSoundToggle 時開） */
  readonly sound = input(false, { transform: booleanAttribute });
  /** 手機選單放深色模式：目前是否深色；不給就不顯示 */
  readonly dark = model<boolean>();
  /** 手機選單放語言；不給就不顯示 */
  readonly languages = input<AccountLanguage[]>();
  readonly language = model<string>();
  /** 只畫面板，不浮起（展示用） */
  readonly inline = input(false, { transform: booleanAttribute });

  protected readonly s = injectSound();
  protected readonly open = signal(false);
  protected readonly view = signal<AccountView>('main');
  protected readonly itemCls = accountItemClass;
  protected readonly panelCls = accountPanelClass();
  private readonly muted = computed(() => this.sound() && !this.s().on);
  protected readonly hostCls = computed(() => (this.inline() ? accountPanelClass(true) : 'acm'));
  protected readonly has = computed(() => (this.inline() ? null : accountHas(this.sound(), this.dark(), this.languages())));
  protected readonly btnCls = computed(() => accountButtonClass(this.muted()));
  protected readonly label = computed(() => accountLabel(this.name(), this.muted()));
  protected readonly avatar = computed(() => accountInitial(this.name(), this.initial()));
  protected readonly summary = computed(() => soundSummary(this.s()));
  protected readonly langName = computed(() => this.languages()?.find((l) => l.value === this.language())?.label);
  private readonly btn = viewChild<ElementRef<HTMLButtonElement>>('btn');
  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');
  private readonly injector = inject(Injector);
  private ctl?: PanelControl;
  constructor() { inject(DestroyRef).onDestroy(() => this.ctl?.destroy()); }

  protected toggle() {
    this.ctl ??= new PanelControl(this.dlg()!.nativeElement, this.btn()!.nativeElement, { sheet: true, change: (o) => { if (o) this.view.set('main'); this.open.set(o); }, back: () => { if (this.view() === 'main') return false; this.go('main'); return true; } });
    this.ctl.toggle();
  }
  protected close() { this.ctl?.close(); }
  /** 換層後焦點：進下一層＝返回鈕；回上一層＝剛才那一列 */
  protected go(v: AccountView) {
    const was = this.view();
    this.view.set(v);
    if (this.open()) afterNextRender(() => (v === 'main' ? focusPanel(this.dlg()?.nativeElement, `[data-to="${was}"]`) : focusPanel(this.dlg()?.nativeElement)), { injector: this.injector });
  }
  protected setOn(on: boolean) { sound.set({ on }); }
  protected run(it: AccountItem) { this.close(); it.onSelect?.(); }
  protected pickLang(v: string) { this.language.set(v); this.go('main'); }
}
