import { Component, signal } from '@angular/core';
import { Button, Checkbox, Combo, DataTable, FieldControl, FormField, RadioGroup, Switch, TableCell, Tooltip } from '@wucarson/amoebic-angular';

@Component({
  selector: 'app-root',
  imports: [Tooltip, Button, Checkbox, Combo, DataTable, FieldControl, FormField, RadioGroup, Switch, TableCell],
  template: `
    <!-- ── 該抓的 ── -->
    <button (click)="save()">儲存</button> <!-- @expect hand-made -->
    <div role="alertdialog" aria-modal="true">確定刪除？</div> <!-- @expect hand-made -->
    <input type="radio" name="g" /> <!-- @expect hand-made:<div ccRadioGroup> -->
    <div><label><input type="radio" name="city" />台北</label><label><input type="radio" name="city" />新北</label><label><input type="radio" name="city" />桃園</label> <!-- @expect hand-made:<div ccCombo> -->
      <label><input type="radio" name="city" />台中</label><label><input type="radio" name="city" />台南</label><label><input type="radio" name="city" />高雄</label></div>
    <ul role="listbox" aria-multiselectable="true" aria-label="部門"><li role="option">業務</li></ul> <!-- @expect hand-made:<div ccMultiSelect> -->
    <select>@for (c of items; track c) {<option>{{ c }}</option>}</select> <!-- @expect hand-made:<div ccCombo> -->
    <div style="box-shadow: 0 1px 2px rgb(16 24 40 / .1)">卡片</div> <!-- @expect hard-coded -->
    <div class="tgr" role="switch" aria-checked="maybe" tabindex="0" aria-label="通知"><span class="tg"><i></i></span></div> <!-- @expect markup -->
    <div ccSwitch [(checked)]="on"></div> <!-- @expect a11y-name -->
    <button ccButton icon="trash" variant="ghost"></button> <!-- @expect a11y-name -->
    <button ccButton icon="search" variant="outline" aria-label="搜尋" title="搜尋"></button> <!-- @expect pattern:ccTooltip -->
    <div ccCombo [items]="items"></div> <!-- @expect a11y-name -->
    <div ccFormField label="分組方式"> <!-- @expect pattern -->
      <div ccRadioGroup aria-label="分組方式" [options]="items"></div>
    </div>
    <div ccDataTable label="案件" [columns]="cols" [rows]="rows">
      <ng-template ccCell="status" let-row><span [innerHTML]="row.status"></span></ng-template> <!-- @expect pattern -->
      <ng-template ccCell="pick" let-row><div ccCheckbox [attr.aria-label]="row.id"></div></ng-template> <!-- @expect pattern:selectable -->
    </div>

    <div style="margin-top: 24px">間距</div> <!-- @expect hard-coded:var(--space-6) -->
    <div class="ly-filters">
      <div ccTagSearch label="搜尋"></div>
      <div ccTagSearch label="再一個"></div> <!-- @expect pattern:一個 .ly-filters -->
    </div>
    <header class="ly-panel-head"><h2>工單</h2><button ccButton>新增</button></header> <!-- @expect pattern:區塊標題列 -->
    <footer class="ly-actions">
      <button ccButton type="submit">送出</button> <!-- @expect pattern:不在最後 -->
      <button ccButton variant="outline" type="button">取消</button> <!-- @expect pattern:一大一小 -->
    </footer>

    <header class="ly-head"><h1>案件</h1><button ccButton type="button">編輯</button></header>
    <form class="ly-panel">
      <footer class="ly-actions"><button ccButton variant="outline" size="lg" type="button">取消</button><button ccButton size="lg" type="submit">儲存</button></footer> <!-- @expect pattern:已有主要按鈕 -->
    </form>

    <!-- ── 不該抓的 ── -->
    <span ccTooltip="搜尋" shortcut="/"><button ccButton icon="search" variant="outline" aria-label="搜尋"></button></span>
    <div class="ly-filters"><div ccTagSearch label="搜尋"></div></div>
    <header class="ly-panel-head"><h2>工單</h2><div class="ly-tools"><button ccButton variant="outline" size="sm">新增</button></div></header>
    <footer class="ly-actions"><button ccButton variant="outline" size="lg" type="button">取消</button><button ccButton type="submit">送出</button></footer>
    <button ccButton (click)="save()">儲存</button>
    <button ccButton icon="trash" variant="ghost" [attr.aria-label]="'刪除'"></button>
    <div ccSwitch label="通知" [(checked)]="on"></div>
    <div ccSwitch [label]="name" [(checked)]="on"></div>
    <div ccFormField label="名稱" htmlFor="n"><input ccFieldControl id="n" /></div>
    <div ccFormField label="分組方式" [group]="true">
      <div ccRadioGroup aria-label="分組方式" [options]="items"></div>
    </div>
    <div ccCombo label="專案" [items]="items"></div>
    <div class="tgr" [class.on]="on()" role="switch" [attr.aria-checked]="on()" tabindex="0" aria-label="通知"><span class="tg"><i></i></span></div>
    @if (items.length > 0) { <span>{{ items.length }}</span> }
    <dialog open>一般表單彈窗（套件只有確認對話框，不要求換）</dialog>
    <div role="dialog" aria-modal="true" aria-label="編輯">一般彈窗</div>
  `,
  styles: [`
    .card { color: #111a2b; } /* @expect hard-coded */
    .wrap { --state-hover-bg: var(--color-soft); }
  `],
})
export class App {
  on = signal(false);
  name = '通知';
  items = ['A', 'B'];
  cols = [{ key: 'status', label: '狀態' }];
  rows: Array<{ status: string }> = [];
  save() {}
}
