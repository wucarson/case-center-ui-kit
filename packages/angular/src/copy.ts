import { booleanAttribute, Component, DestroyRef, ElementRef, inject, input, output, signal, viewChild, type OnInit } from '@angular/core';
import { COPY_DONE_MS, COPY_DONE_TEXT, copyLabel, copyText } from '@wucarson/amoebic-core/copy';
import { Icon } from './icon';

/**
 * 複製：圖示變勾、提示「已複製」2 秒；不支援剪貼簿時改成選取文字。規則在 core/copy.ts。
 *   <span ccCopy value="C-2087" label="案件編號"></span>
 */
@Component({
  selector: '[ccCopy]',
  imports: [Icon],
  host: { class: 'cpy-f' },
  template: `@if (showValue()) {<code #code>{{ value() }}</code>}<button [class]="done() ? 'b2 ico gh cpy done' : 'b2 ico gh cpy'" type="button" [attr.aria-label]="btnLabel(label())" (click)="copy()"><svg ccIcon="copy" class="cpy-i"></svg><svg ccIcon="check" class="cpy-ok"></svg></button><output class="cpy-s sr-t">{{ done() ? doneText : '' }}</output><span [class]="done() ? 'tt show' : 'tt'" aria-hidden="true">{{ doneText }}</span>`,
})
export class Copy implements OnInit {
  readonly value = input.required<string>();
  /** 要複製什麼（按鈕名稱：複製＋label） */
  readonly label = input.required<string>();
  /** 顯示值（false：只有按鈕） */
  readonly showValue = input(true, { transform: booleanAttribute });
  /** 一開始就是「已複製」（展示、截圖用） */
  readonly defaultCopied = input(false, { transform: booleanAttribute });
  readonly copied = output<boolean>();
  private readonly code = viewChild<ElementRef<HTMLElement>>('code');
  protected readonly done = signal(false);
  protected readonly doneText = COPY_DONE_TEXT;
  protected readonly btnLabel = copyLabel;
  private t?: ReturnType<typeof setTimeout>;
  constructor() { inject(DestroyRef).onDestroy(() => clearTimeout(this.t)); }
  ngOnInit() { if (this.defaultCopied()) this.done.set(true); }
  protected async copy() {
    const ok = await copyText(this.value(), this.code()?.nativeElement);
    this.copied.emit(ok);
    if (!ok) return;
    this.done.set(true); clearTimeout(this.t); this.t = setTimeout(() => this.done.set(false), COPY_DONE_MS);
  }
}
