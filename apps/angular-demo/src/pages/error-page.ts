import { Component } from '@angular/core';
import { Button, Icon } from '@wucarson/amoebic-angular';
import { ERRORS, ERROR_TRACE, type ErrorAction, type ErrorCode } from '../../../shared/pages';

/** 錯誤頁：狀態碼（淡、讀屏不念）→ 標題 → 說明 → 一個主要＋一個次要 → 追蹤編號。?code=404｜403｜500｜maintenance｜offline */
@Component({
  selector: 'app-error-page',
  imports: [Button, Icon],
  templateUrl: './error-page.html',
})
export class ErrorPage {
  private readonly code = (new URLSearchParams(location.search).get('code') || '404') as ErrorCode;
  protected readonly e = ERRORS[this.code] || ERRORS['404'];
  protected readonly trace = ERROR_TRACE;
  /** 維護中、離線：還沒進系統，整頁置中；其他放在外框的內容區 */
  protected readonly full = this.code === 'maintenance' || this.code === 'offline';
  protected run(a: ErrorAction) { if (a.act === 'back') history.back(); else if (a.act === 'reload') location.reload(); else location.assign(a.href || '/'); }
}
