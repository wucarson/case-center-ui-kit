import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Button, ErrorArt, Icon } from '@wucarson/amoebic-angular';
import { ERRORS, ERROR_TRACE, copyPageUrl, isFullPageError, type ErrorAction, type ErrorCode } from '../../../shared/pages';

/** 錯誤頁：狀態碼（淡、讀屏不念）→ 標題 → 說明 → 一個主要＋一個次要 → 追蹤編號。?code=見 ERROR_CODES */
@Component({
  selector: 'app-error-page',
  imports: [Button, ErrorArt, Icon],
  templateUrl: './error-page.html',
})
export class ErrorPage {
  protected readonly code = (new URLSearchParams(location.search).get('code') || '404') as ErrorCode;
  protected readonly e = ERRORS[this.code] || ERRORS['404'];
  protected readonly trace = ERROR_TRACE;
  /** 還沒進系統或整個服務停擺：整頁置中；其他放在外框的內容區 */
  protected readonly full = isFullPageError(this.code);
  /** 429：倒數結束才能重試；複製網址：按下後改成「已複製」 */
  protected readonly left = signal(this.e.wait ?? 0);
  protected readonly copied = signal(false);
  protected readonly primaryLabel = computed(() => {
    const p = this.e.primary;
    if (!p) return '';
    return this.left() > 0 ? `${p.label}（${this.left()} 秒）` : this.copied() ? '已複製網址' : p.label;
  });

  constructor() {
    if (this.left() <= 0) return;
    const timer = setInterval(() => {
      this.left.update((n) => n - 1);
      if (this.left() <= 0) clearInterval(timer);
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected run(a: ErrorAction) {
    if (a.act === 'back') history.back();
    else if (a.act === 'reload') location.reload();
    else if (a.act === 'copy') copyPageUrl().then(() => this.copied.set(true), () => {});
    else location.assign(a.href || '/');
  }
}
