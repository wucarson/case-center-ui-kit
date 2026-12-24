import { afterNextRender, booleanAttribute, Component, computed, ElementRef, inject, Injector, input, model, signal, viewChild, type OnInit } from '@angular/core';
import { editableClass, editableName, editError, editKey } from '@wucarson/amoebic-core/editable';
import { Icon } from './icon';

/**
 * 行內編輯：平常是文字，點一下就地變成欄位；一次改一個值。規則在 core/editable.ts。
 *   <span ccEditable label="案場名稱" [(value)]="name" required [maxlength]="30"></span>
 */
@Component({
  selector: 'span[ccEditable]',
  imports: [Icon],
  host: { '[class]': 'cls()', '[attr.aria-busy]': 'saving() || null' },
  template: `<button #btn type="button" class="edt-p" [attr.aria-label]="name()" [disabled]="disabled()" (click)="open()"><span [class]="value() ? '' : 'edt-ph'">{{ value() || placeholder() }}</span>@if (!disabled()) {<svg ccIcon="edit"></svg>}</button>@if (multiline()) {<textarea #field class="edt-f" rows="2" [value]="draft()" [attr.aria-label]="label()" [required]="required()" [attr.maxlength]="maxlength() ?? null" [tabIndex]="on() ? 0 : -1" [attr.aria-invalid]="msg() ? 'true' : null" (input)="type($event)" (keydown)="key($event)" (blur)="close(blur() === 'save', false)"></textarea>} @else {<input #field class="edt-f" type="text" [value]="draft()" [attr.aria-label]="label()" [required]="required()" [attr.maxlength]="maxlength() ?? null" [tabIndex]="on() ? 0 : -1" [attr.aria-invalid]="msg() ? 'true' : null" (input)="type($event)" (keydown)="key($event)" (blur)="close(blur() === 'save', false)">}@if (msg()) {<span class="edt-x" role="alert">{{ msg() }}</span>}`,
})
export class Editable implements OnInit {
  /** 欄位名稱（讀屏），例：案場名稱 */
  readonly label = input.required<string>();
  readonly value = model('');
  /** 空白時的提示字，例：加上備註 */
  readonly placeholder = input<string>();
  /** 多行：Enter 換行，Ctrl／⌘＋Enter 存 */
  readonly multiline = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly maxlength = input<number>();
  /** 檢查內容；回傳錯誤說明，沒問題回傳空值 */
  readonly validate = input<(v: string) => string | null | undefined>();
  /** 離開欄位時：save 存（預設）、cancel 還原 */
  readonly blur = input<'save' | 'cancel'>('save');
  /** 儲存中：淡化、不能再點 */
  readonly saving = input(false, { transform: booleanAttribute });
  /** 外部錯誤（例：伺服器拒絕），顯示在下方 */
  readonly error = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** 一開始就在編輯中，與草稿內容（展示、截圖用） */
  readonly defaultEditing = input(false, { transform: booleanAttribute });
  readonly defaultDraft = input<string>();
  private readonly injector = inject(Injector);
  private readonly btn = viewChild.required<ElementRef<HTMLButtonElement>>('btn');
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly on = signal(false);
  protected readonly draft = signal('');
  private readonly err = signal('');
  protected readonly msg = computed(() => (this.on() && this.err()) || this.error() || '');
  protected readonly cls = computed(() => editableClass({ editing: this.on(), error: this.msg() }));
  protected readonly name = computed(() => editableName(this.label(), this.value(), this.placeholder()));
  ngOnInit() { this.on.set(this.defaultEditing()); this.draft.set(this.defaultDraft() ?? this.value()); }
  protected open() {
    if (this.disabled() || this.saving()) return;
    this.draft.set(this.value()); this.err.set(''); this.on.set(true);
    this.field().nativeElement.value = this.value();   // 草稿和上次相同時綁定不會更新畫面：直接寫回欄位
    afterNextRender(() => { const f = this.field().nativeElement; f.focus(); f.select(); }, { injector: this.injector });
  }
  protected close(save: boolean, back: boolean) {
    if (!this.on()) return;
    if (save) {
      const m = editError(this.draft(), { required: this.required(), validate: this.validate() });
      if (m && back) { this.err.set(m); return; }
      if (!m && this.draft() !== this.value()) this.value.set(this.draft());
    }
    this.err.set(''); this.on.set(false);
    if (back) afterNextRender(() => this.btn().nativeElement.focus({ preventScroll: true }), { injector: this.injector });
  }
  protected type(e: Event) { this.draft.set((e.target as HTMLInputElement).value); this.err.set(''); }
  protected key(e: KeyboardEvent) { const k = editKey(e, this.multiline()); if (!k) return; e.preventDefault(); e.stopPropagation(); this.close(k === 'save', true); }
}
