import { NgTemplateOutlet } from '@angular/common';
import { afterRenderEffect, Component, computed, DestroyRef, ElementRef, inject, input, output } from '@angular/core';
import { FILE_ACTION_ICON, FILE_DOC, FileFocus, fileActionLabel, fileActions, fileClass, fileNote, fileParts, fileTone, type FileAction, type FileItem } from '@wucarson/amoebic-core/filelist';
import { SvgPath } from './icon';

export type { FileAction, FileItem };

/**
 * 檔案項目：附件或下載清單。規則在 core/filelist.ts。
 *   <ul ccFileList label="附件" [items]="files" [actions]="['download']" (action)="run($event.action, $event.item)"></ul>
 */
@Component({
  selector: 'ul[ccFileList]',
  imports: [NgTemplateOutlet, SvgPath],
  host: { class: 'fli-l', '[attr.aria-label]': 'label()' },
  template: `@for (r of rows(); track r.item.id; let i = $index) {<li [class]="r.cls"><ng-template #name><span>{{ r.parts[0] }}</span>@if (r.parts[1]) {<span>{{ r.parts[1] }}</span>}</ng-template><span class="fli-i" [style.--tone]="r.tone" aria-hidden="true">@if (r.item.thumbnail) {<img [src]="r.item.thumbnail" alt="">} @else {<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="doc"></svg>}</span><span class="fli-b"><span class="fli-n" [attr.title]="size() === 'sm' ? r.item.name : null">@if (r.item.href && !r.item.disabled) {<a [attr.href]="r.item.href" (click)="navigate.emit({ item: r.item, event: $event })"><ng-container [ngTemplateOutlet]="name" /></a>} @else {<ng-container [ngTemplateOutlet]="name" />}</span><small>{{ r.note }}</small></span>@if (r.acts.length) {<span class="fli-a">@for (a of r.acts; track a) {<button type="button" class="b2 ico gh" [attr.aria-label]="actionLabel(a, r.item)" [disabled]="!!r.item.disabled" (click)="press(i, a, r.item)"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" [ccPath]="icon[a]"></svg></button>}</span>}</li>}`,
})
export class FileList {
  readonly items = input.required<FileItem[]>();
  /** 清單名稱（讀屏） */
  readonly label = input('附件');
  /** sm＝單行；太長時省略中段，副檔名一定看得到 */
  readonly size = input<'sm' | 'md'>('md');
  /** 每列的操作；retry 只出現在失敗的項目 */
  readonly actions = input<FileAction[]>([]);
  readonly action = output<{ action: FileAction; item: FileItem }>();
  /** 點檔名時（單頁應用自己換頁：呼叫 event.preventDefault()） */
  readonly navigate = output<{ item: FileItem; event: MouseEvent }>();
  protected readonly rows = computed(() => this.items().map((item) => ({ item, cls: fileClass(item, this.size()), parts: fileParts(item.name), tone: fileTone(item.name), note: fileNote(item, this.size()), acts: fileActions(item, this.actions()) })));
  protected readonly doc = FILE_DOC;
  protected readonly icon = FILE_ACTION_ICON;
  protected readonly actionLabel = fileActionLabel;
  private readonly focus = new FileFocus(((el) => () => el)(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement));
  constructor() { afterRenderEffect(() => { this.items(); this.focus.settle(); }); inject(DestroyRef).onDestroy(() => { if (typeof document !== 'undefined') this.focus.destroy(); }); }
  protected press(i: number, action: FileAction, item: FileItem) { this.focus.press(i); this.action.emit({ action, item }); }
}
