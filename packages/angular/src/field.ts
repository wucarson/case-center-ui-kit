import { Component, Directive, ElementRef, InjectionToken, computed, contentChild, effect, inject, input, signal } from '@angular/core';
import { NgControl, Validators } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { SR_ONLY_STYLE, fieldClass, fieldInputClass, fieldMark, leftField } from '@wucarson/amoebic-core/field';

/** 自己就是輸入框區（.ff-i）的元件（放在欄位裡的下拉、多選）：欄位外框就不再包一層 */
export const FIELD_BOX = new InjectionToken<unknown>('FIELD_BOX');
let seq = 0;

/**
 * 表單欄位外框：標籤＋輸入框＋說明／錯誤。輸入框聚焦時整框換主色並加光圈。
 * 輸入框放在裡面；文字輸入加 ccFieldControl，必填、錯誤、唯讀、停用會自動帶到輸入框上。
 *   <div ccFormField label="工單名稱" required help="顯示在工單列表與通知" [counter]="count" htmlFor="name">
 *     <input ccFieldControl id="name" [(ngModel)]="name" maxlength="50">
 *   </div>
 * 下拉、多選直接放進來（它們自己就是輸入框區）：
 *   <div ccFormField label="所屬專案" required><div ccCombo [items]="projects" label="所屬專案"></div></div>
 * 單選、勾選清單、日期等元件加 group：不包輸入框外框，外框改 role="group"：
 *   <div ccFormField label="分組方式" [required]="true" [group]="true"><div ccRadioGroup [options]="groups" aria-label="分組方式"></div></div>
 * 裡面的控制項接了表單（formControlName／ngModel）時，自動帶入：
 *   停用（control.disable()）、錯誤樣式（驗證不通過且碰過）、必填星號（有 Validators.required）。
 *   錯誤訊息文字仍由 error 給：<div ccFormField label="名稱" [error]="f.controls.name.invalid && f.controls.name.touched ? '請輸入名稱' : ''">
 */
@Component({
  selector: '[ccFormField]',
  imports: [NgTemplateOutlet],
  host: { '[class]': 'cls()', '[attr.role]': "group() ? 'group' : null", '[attr.aria-labelledby]': 'group() ? lid : null', '[attr.aria-describedby]': 'group() && error() ? xid : null', '(focusin)': 'focus.set(true)', '(focusout)': 'onOut($event)' },
  template: `<ng-template #content><ng-content /></ng-template><ng-template #mk>{{ label() }}@if (mark() === 'req') {<span class="req" aria-hidden="true">*</span>} @else if (mark() === 'opt') {<span class="opt">（選填）</span>}@if (isRequired()) {<span class="sr-only" [style]="srOnly">必填</span>}@if (empty()) {<span class="ff-e">{{ emptyLabel() }}</span>}</ng-template>@if (group()) {<span class="ff-l" [id]="lid"><ng-container *ngTemplateOutlet="mk" /></span>} @else {<label class="ff-l" [attr.for]="htmlFor() ?? null"><ng-container *ngTemplateOutlet="mk" /></label>}@if (box() || group()) {<ng-container *ngTemplateOutlet="content" />} @else {<div [class]="boxCls()"><ng-container *ngTemplateOutlet="content" /></div>}@if (!error()) {<div class="ff-h"><span>{{ help() }}</span>@if (counter()) {<span class="cnt" aria-live="polite">{{ counter() }}</span>}</div>}<div class="ff-x" [attr.id]="group() ? xid : null" [attr.role]="error() ? 'alert' : null">{{ error() }}</div>`,
})
export class FormField {
  readonly label = input.required<string>();
  /** 必填：標籤後加紅色星號 */
  readonly required = input(false);
  /** 選填：標籤後加「（選填）」 */
  readonly optional = input(false);
  /** 唯讀（系統帶入）：不標必填也不標選填 */
  readonly readOnly = input(false);
  readonly disabled = input(false);
  /** 必填且尚未填寫：標籤旁顯示「尚未填寫」 */
  readonly empty = input(false);
  readonly emptyLabel = input('尚未填寫');
  readonly help = input<string>();
  /** 字數，例：'4 / 50'（可用 core/field.ts 的 fieldCount 算） */
  readonly counter = input<string>();
  /** 錯誤訊息：位置先留好，出現時欄位不跳動 */
  readonly error = input<string>();
  /** 多行（輸入框較高、文字靠上） */
  readonly multiline = input(false);
  /** 給 label 對應的輸入框 id */
  readonly htmlFor = input<string>();
  /** 群組：放單選、勾選清單、日期等元件，不包輸入框外框；外框改 role="group"，標籤用 aria-labelledby 對應 */
  readonly group = input(false);

  private readonly id = `cc-ff-${++seq}`;
  protected readonly lid = this.id + 'l';
  protected readonly xid = this.id + 'x';
  protected readonly focus = signal(false);
  protected readonly srOnly = SR_ONLY_STYLE;
  protected readonly box = contentChild(FIELD_BOX);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** 裡面接了表單的控制項：狀態轉成 signal */
  private readonly control = contentChild(NgControl, { descendants: true });
  private readonly ctlDisabled = signal(false);
  private readonly ctlInvalid = signal(false);
  private readonly ctlRequired = signal(false);
  /** 停用、錯誤、必填：自己給的或表單的，任一成立 */
  readonly isDisabled = computed(() => this.disabled() || this.ctlDisabled());
  readonly hasError = computed(() => !!this.error() || this.ctlInvalid());
  readonly isRequired = computed(() => this.required() || this.ctlRequired());
  protected readonly cls = computed(() => fieldClass({ readOnly: this.readOnly(), disabled: this.isDisabled(), error: this.hasError(), focus: this.focus() && !this.group() }));

  constructor() {
    effect((onCleanup) => {
      const c = this.control()?.control;
      if (!c) return;
      const update = () => { this.ctlDisabled.set(c.disabled); this.ctlInvalid.set(c.invalid && c.touched); this.ctlRequired.set(c.hasValidator(Validators.required)); };
      update();
      const sub = c.events.subscribe(update);
      onCleanup(() => sub.unsubscribe());
    });
  }
  protected readonly boxCls = computed(() => fieldInputClass(this.multiline()));
  protected readonly mark = computed(() => fieldMark({ readOnly: this.readOnly(), required: this.isRequired(), optional: this.optional() }));
  protected onOut(e: FocusEvent) { if (leftField(this.host.nativeElement, e.relatedTarget)) this.focus.set(false); }
}

/** 欄位裡的文字輸入框：從外框帶入必填、錯誤、唯讀、停用 */
@Directive({
  selector: 'input[ccFieldControl], textarea[ccFieldControl]',
  host: {
    '[attr.readonly]': 'field?.readOnly() ? "" : null',
    '[disabled]': '!!field?.isDisabled() || !!ngControl?.disabled',
    '[attr.aria-invalid]': 'field?.hasError() ? "true" : null',
    '[attr.aria-required]': 'field?.isRequired() ? "true" : null',
  },
})
export class FieldControl {
  protected readonly field = inject(FormField, { optional: true });
  protected readonly ngControl = inject(NgControl, { self: true, optional: true });
}
