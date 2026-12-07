import { Component, signal } from '@angular/core';
import { Button, FieldControl, FormField } from '@wucarson/amoebic-angular';

@Component({
  selector: 'app-form-page',
  imports: [Button, FieldControl, FormField],
  templateUrl: './form-page.html',
})
export class FormPage {
  protected readonly title = signal('');
  protected readonly note = signal('');
  protected readonly error = signal<string | undefined>(undefined);
  protected val(e: Event) { return (e.target as HTMLInputElement).value; }
  protected submit(e: Event) { e.preventDefault(); this.error.set(this.title() ? undefined : '請填寫工單名稱'); }
}
