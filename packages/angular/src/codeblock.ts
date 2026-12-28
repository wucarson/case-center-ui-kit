import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, DestroyRef, Directive, ElementRef, inject, input, output, signal, viewChild, type OnInit } from '@angular/core';
import { CODE_COPY_FAIL, codeClass, codeLines, codeName } from '@wucarson/amoebic-core/codeblock';
import { COPY_DONE_MS, COPY_DONE_TEXT, copyLabel, copyText } from '@wucarson/amoebic-core/copy';
import { Icon } from './icon';

/** 句中的程式碼：<code ccCode>staleAfter</code> */
@Directive({ selector: 'code[ccCode]', host: { class: 'cod-i' } })
export class Code {}

/**
 * 程式碼區塊：程式碼、設定或指令，可以一鍵複製。規則在 core/codeblock.ts。
 *   <div ccCodeBlock title="watch.ts" lineNumbers [code]="code"></div>
 */
@Component({
  selector: '[ccCodeBlock]',
  imports: [Icon, NgTemplateOutlet],
  host: { '[class]': 'cls()', '[attr.title]': 'null' },
  template: `<ng-template #copyBtn><span class="cod-c"><button [class]="done() ? 'b2 ico gh cpy done' : 'b2 ico gh cpy'" type="button" [attr.aria-label]="btnLabel(name())" (click)="copy()"><svg ccIcon="copy" class="cpy-i"></svg><svg ccIcon="check" class="cpy-ok"></svg></button><output class="cpy-s sr-t">{{ said() }}</output></span></ng-template>@if (title()) {<div class="cod-h"><span>{{ title() }}</span><ng-container [ngTemplateOutlet]="copyBtn" /></div>}@if (command()) {<span class="cod-s" aria-hidden="true">$</span>}<pre class="cod-p" tabindex="0" role="region" [attr.aria-label]="name()"><code #el>@for (l of lines(); track $index) {<span [class]="l.cls">{{ l.text }}</span>}</code></pre>@if (!title()) {<ng-container [ngTemplateOutlet]="copyBtn" />}`,
})
export class CodeBlock implements OnInit {
  readonly code = input.required<string>();
  /** 檔名：顯示檔名列 */
  readonly title = input<string>();
  readonly lineNumbers = input(false, { transform: booleanAttribute });
  /** 要標示的行（從 1 開始） */
  readonly highlight = input<number[]>();
  /** 行首 +、- 用增減底色 */
  readonly diff = input(false, { transform: booleanAttribute });
  /** 單行指令：開頭加 $（不會被複製） */
  readonly command = input(false, { transform: booleanAttribute });
  /** 一開始就是「已複製」（展示、截圖用） */
  readonly defaultCopied = input(false, { transform: booleanAttribute });
  readonly copied = output<boolean>();
  private readonly el = viewChild<ElementRef<HTMLElement>>('el');
  private readonly look = computed(() => ({ lineNumbers: this.lineNumbers(), highlight: this.highlight(), diff: this.diff(), command: this.command() }));
  protected readonly cls = computed(() => codeClass(this.look()));
  protected readonly lines = computed(() => codeLines(this.code(), this.look()));
  protected readonly name = computed(() => codeName(this.title(), this.command()));
  protected readonly done = signal(false);
  protected readonly said = signal('');
  protected readonly btnLabel = copyLabel;
  private timer?: ReturnType<typeof setTimeout>;
  constructor() { inject(DestroyRef).onDestroy(() => clearTimeout(this.timer)); }
  ngOnInit() { if (this.defaultCopied()) { this.done.set(true); this.said.set(COPY_DONE_TEXT); } }
  protected async copy() {
    const ok = await copyText(this.code(), this.el()?.nativeElement);
    this.copied.emit(ok); this.done.set(ok); this.said.set(ok ? COPY_DONE_TEXT : CODE_COPY_FAIL);
    clearTimeout(this.timer); this.timer = setTimeout(() => { this.done.set(false); this.said.set(''); }, COPY_DONE_MS);
  }
}
