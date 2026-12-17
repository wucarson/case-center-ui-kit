import { Component, computed, input, model, output } from '@angular/core';
import { BANNER_CLOSE_LABEL, BANNER_ICON, bannerClass, bannerDismissible, bannerRole, bannerWrapClass, type BannerTone } from '@wucarson/amoebic-core/banner';
import { Icon } from './icon';

/**
 * 全寬公告條：頁面頂端一整條的系統公告（維護、版本、通訊中斷）。頁面內的提示請用 ccCallout，操作結果請用 Toast。規則在 core/banner.ts。
 *   <div ccBanner tone="warn" heading="系統維護" action="查看公告" [dismissible]="true" (act)="open()">12/20（六）02:00–04:00 暫停服務</div>
 */
@Component({
  selector: '[ccBanner]',
  imports: [Icon],
  host: { '[class]': 'wrap()', '[attr.inert]': 'open() ? null : ""', '[attr.aria-hidden]': 'open() ? null : "true"' },
  template: `<div [class]="cls()" [attr.role]="role()"><svg [ccIcon]="icon()"></svg><p class="bnr-t">@if (heading()) {<strong>{{ heading() }}</strong>}<ng-content /></p>@if (action(); as a) {<button type="button" class="bnr-a" (click)="act.emit()">{{ a }}</button>}@if (canClose()) {<button type="button" class="bnr-x" [attr.aria-label]="closeLabel" (click)="close()"><svg ccIcon="x"></svg></button>}</div>`,
})
export class Banner {
  readonly tone = input<BannerTone>('info');
  /** 粗體開頭，例：系統維護 */
  readonly heading = input<string>();
  /** 一個操作的文字（按下觸發 act），例：查看公告 */
  readonly action = input<string>();
  /** 可關閉（危險類一律不給關） */
  readonly dismissible = input(false);
  /** 顯示中（[(open)]）；關閉時高度收起 */
  readonly open = model(true);
  readonly act = output<void>();
  readonly closed = output<void>();
  protected readonly closeLabel = BANNER_CLOSE_LABEL;
  protected readonly wrap = computed(() => bannerWrapClass(this.open()));
  protected readonly cls = computed(() => bannerClass(this.tone()));
  protected readonly role = computed(() => bannerRole(this.tone()));
  protected readonly icon = computed(() => BANNER_ICON[this.tone()]);
  protected readonly canClose = computed(() => bannerDismissible(this.tone(), this.dismissible()));
  protected close() { this.open.set(false); this.closed.emit(); }
}
