import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, Directive, input, model, numberAttribute, output } from '@angular/core';
import { CARD_CHECK, cardClass, cardLink, type CardLayout } from '@wucarson/amoebic-core/card';
import { SvgPath } from './icon';

/** 卡片標題右側的操作：<div ccCardActions>…</div>（放在 ccCard 裡） */
@Directive({ selector: '[ccCardActions]', host: { class: 'crd-a' } })
export class CardActions {}
/** 卡片底部操作：<div ccCardFooter>…</div>（放在 ccCard 裡） */
@Directive({ selector: '[ccCardFooter]', host: { class: 'crd-f' } })
export class CardFooter {}

/**
 * 卡片：包住一組相關內容；可以整張點開，或從一組裡挑選。規則在 core/card.ts。
 *   <article ccCard title="本月發電" description="統計到昨天">…</article>
 *   <article ccCard title="桃園觀音二期" href="/sites/12" image="…"></article>
 *   <label ccCard title="日報" selectable [(selected)]="daily"></label>（可選取用 label）
 */
@Component({
  selector: 'article[ccCard], label[ccCard]',
  imports: [NgTemplateOutlet, SvgPath],
  host: { '[class]': 'cls()', '[attr.title]': 'null' },
  template: `<ng-template #name>@if (link(); as h) {<a [attr.href]="h" (click)="navigate.emit($event)">{{ title() }}</a>} @else {{{ title() }}}</ng-template>@if (selectable()) {<input type="checkbox" class="sr-t" [checked]="selected()" [disabled]="disabled()" (change)="selected.set($any($event.target).checked)"><span class="crd-k" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="check"></svg></span>}@if (image()) {<div class="crd-p"><img [src]="image()" [alt]="imageAlt()"></div>}<div class="crd-c"><div class="crd-h">@if (selectable()) {<span class="crd-t"><ng-container [ngTemplateOutlet]="name" /></span>} @else if (level() === 2) {<h2 class="crd-t"><ng-container [ngTemplateOutlet]="name" /></h2>} @else if (level() === 4) {<h4 class="crd-t"><ng-container [ngTemplateOutlet]="name" /></h4>} @else {<h3 class="crd-t"><ng-container [ngTemplateOutlet]="name" /></h3>}@if (description()) {@if (selectable()) {<span class="crd-d">{{ description() }}</span>} @else {<p class="crd-d">{{ description() }}</p>}}<ng-content select="[ccCardActions]" /></div><div class="crd-b"><ng-content /></div><ng-content select="[ccCardFooter]" /></div>`,
})
export class Card {
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** 標題層級 2–4（預設 3＝h3） */
  readonly level = input(3, { transform: numberAttribute });
  /** 整張可點時的連結；裡面不要再放其他按鈕 */
  readonly href = input<string>();
  readonly image = input<string>();
  /** 圖片說明；純裝飾時留空 */
  readonly imageAlt = input('');
  /** split＝圖文並排，寬度不夠時自動上下 */
  readonly layout = input<CardLayout>('stack');
  /** 可選取（原生核取方塊） */
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly selected = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** 點連結時（單頁應用自己換頁：呼叫 event.preventDefault()） */
  readonly navigate = output<MouseEvent>();
  private readonly look = computed(() => ({ href: this.href(), selectable: this.selectable(), layout: this.layout(), disabled: this.disabled() }));
  protected readonly cls = computed(() => cardClass(this.look()));
  protected readonly link = computed(() => cardLink(this.look()));
  protected readonly check = CARD_CHECK;
}
