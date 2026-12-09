import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { Button, Callout, Checkbox, FieldControl, FormField } from '@wucarson/amoebic-angular';

/** 登入頁：品牌 → 卡片（錯誤、帳號、密碼、記住我＋忘記密碼、登入）→ 版本。示範：密碼不是 demo 就顯示錯誤；送出中 1 秒。 */
@Component({
  selector: 'app-auth-page',
  imports: [Button, Callout, Checkbox, FieldControl, FormField],
  templateUrl: './auth-page.html',
})
export class AuthPage {
  protected readonly account = signal('');
  protected readonly password = signal('');
  protected readonly show = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal(false);
  protected readonly remember = signal(false);
  private readonly pw = viewChild<ElementRef<HTMLInputElement>>('pw');
  protected val(e: Event) { return (e.target as HTMLInputElement).value; }
  protected submit(e: Event) {
    e.preventDefault();
    this.busy.set(true);
    setTimeout(() => {
      this.busy.set(false);
      const ok = this.password() === 'demo';
      this.error.set(!ok);
      if (!ok) { this.password.set(''); this.pw()?.nativeElement.focus(); }
    }, 1000);
  }
}
