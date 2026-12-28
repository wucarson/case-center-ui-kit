import { Component, computed, ElementRef, inject, input, linkedSignal } from '@angular/core';
import { avatarClass, avatarColor, avatarInitial, avatarLabel, avatarStatusClass, type AvatarColor, type AvatarSize, type AvatarStatus } from '@wucarson/amoebic-core/avatar';

export type { AvatarColor, AvatarSize, AvatarStatus };

/**
 * 頭像：一個人或一個團隊；沒有照片時顯示首字。可點時放在 button 上。規則在 core/avatar.ts。
 *   <span ccAvatar name="李小美" size="lg"></span>
 *   <button ccAvatar name="李小美" (click)="openMenu()"></button>
 */
@Component({
  selector: 'span[ccAvatar], button[ccAvatar]',
  host: { '[class]': 'cls()', '[style.--a]': 'tint()', '[attr.role]': "button ? null : 'img'", '[attr.type]': "button ? 'button' : null", '[attr.aria-label]': 'text()' },
  template: `<span aria-hidden="true">{{ initial() }}</span>@if (src() && !bad()) {<img class="av-i" [src]="src()" alt="" (error)="bad.set(true)">}@if (statusCls(); as s) {<span [class]="s" aria-hidden="true"></span>}`,
})
export class Avatar {
  /** 姓名或團隊名稱：顯示首字，讀屏念全名 */
  readonly name = input.required<string>();
  /** 照片；載入失敗時顯示首字 */
  readonly src = input<string>();
  /** 20、24、32（預設）、40、56px */
  readonly size = input<AvatarSize>('md');
  /** square＝團隊 */
  readonly shape = input<'circle' | 'square'>('circle');
  readonly status = input<AvatarStatus>();
  /** 分類色 1–4 */
  readonly color = input<AvatarColor>(1);
  protected readonly button = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';
  protected readonly bad = linkedSignal({ source: this.src, computation: () => false });
  protected readonly cls = computed(() => avatarClass({ size: this.size(), shape: this.shape() }));
  protected readonly tint = computed(() => avatarColor(this.color()));
  protected readonly text = computed(() => avatarLabel(this.name(), this.status()));
  protected readonly initial = computed(() => avatarInitial(this.name(), this.size()));
  protected readonly statusCls = computed(() => { const s = this.status(); return s && avatarStatusClass(s); });
}
