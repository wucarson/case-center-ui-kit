# 元件規格

狀態 class 慣例：`.on` 選中、`.open` 展開、`.hv` 滑過（示範用，實作改用 :hover）、`.dis` 停用、`.bad` 錯誤、`.focus` 聚焦（實作改用 :focus-visible）、`.done` 完成。

## 下拉選單（combo）

從固定清單選一個值，清單不長、不需要輸入。

- 實作來源（Angular 參考）：app-combo・shared/components/combo.ts
- 使用時機：選項 5–15 個的篩選或欄位
- 不要用：選項超過 15 個：改用可搜尋的多選下拉；只有 2–4 個互斥選項：改用分段切換
- 狀態：Closed、Open、Hover、Selected、Disabled
- 無障礙：方向鍵移動、Enter 選取、Esc 關閉；目前值要念得出來

### HTML 結構（class 對應 components.css）
```html
<div class="body t">
        <div class="dd">
          <div class="dd-t"><span class="roll"><span>全部部門</span></span><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></div>
          <div class="dd-m"><div class="sel">全部部門<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>設計部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>研發部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>客服部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>業務部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div></div>
        </div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 表單欄位 In form field：包在 app-form-field 裡；提示字寫「請選擇＋欄位名」 -->
<app-form-field label="所屬專案" for="c-proj" [required]="true">
  <app-combo inputId="c-proj" label="所屬專案"
    placeholder="請選擇所屬專案"
    [items]="projectOptions()" [(value)]="projectPick" />
</app-form-field>

<!-- 錯誤 Invalid：錯誤訊息交給 app-form-field 顯示 -->
<app-form-field label="所屬專案" for="c-proj" [required]="true"
  [error]="errorFor('c-proj')">
  <app-combo inputId="c-proj" label="所屬專案"
    placeholder="請選擇所屬專案"
    [items]="projectOptions()" [(value)]="projectPick"
    [invalid]="!!errorFor('c-proj')" />
</app-form-field>

<!-- 無可見標籤 Self-labelled：表格內放不下標籤時才用。包在 form-field 裡不要開：aria-label 會蓋掉「必填」 -->
<app-combo inputId="row-3-type" label="工作類型"
  [selfLabelled]="true"
  [items]="types" [(value)]="row.type" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `inputId` | `string` | `—（必填）` | 輸入框 id；外層 app-form-field 的 for 要對上 |
| `label` | `string` | `—（必填）` | 欄位名稱，給展開鈕與清單念；不會命名輸入框 |
| `items` | `readonly string[]` | `—（必填）` | 選項 |
| `[(value)]` | `string` | `''` | 目前值，雙向綁定 |
| `placeholder` | `string` | `''` | 未選時的提示，寫「請選擇＋欄位名」 |
| `invalid` | `boolean` | `false` | 錯誤外框＋aria-invalid；訊息由 app-form-field 顯示 |
| `selfLabelled` | `boolean` | `false` | 沒有外部標籤時才開，改用 label 命名輸入框 |

---

## 搜尋與標籤建議（tag-search）

邊打字邊列出相符的標籤或標題，可直接選建議。

- 實作來源（Angular 參考）：app-tag-search・shared/components/tag-search.ts
- 使用時機：清單、公告、知識庫的關鍵字搜尋（案號、名稱、標題），打字時建議常用標籤
- 不要用：結構化篩選（部門、狀態）：用下拉或篩選標籤
- 狀態：Empty、Hover、Typing、Suggestions、No results
- 無障礙：建議清單用方向鍵瀏覽；結果數量要告知讀屏

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="search"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm4a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm4b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm4a)"></g><g class="icx-fl icx-lin" mask="url(#icm4b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg><span class="q"></span><i class="caret" hidden=""></i><span class="ph">搜尋公告標題或標籤</span></div>
        <div class="results"><div class="res hl"><span></span><em></em></div><div class="res"><span></span><em></em></div></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：邊打字邊列出相符的標籤；方向鍵瀏覽、Enter 選取 -->
<app-tag-search inputId="q" label="搜尋公告"
                placeholder="搜尋公告標題或標籤"
                [options]="tags" [(value)]="q"
                (tagPicked)="pick($event)" />
```

---

## 按鈕（button）

觸發動作。主要鈕一個畫面只放一個，其餘用次要或圖示鈕。

- 實作來源（Angular 參考）：button[hlmBtn]・shared/ui/button
- 使用時機：送出表單、儲存、確認對話框；觸發會改變資料的動作：新增、指派、刪除；頁首與表單底部用 48，卡片、表格、工具列內用 32
- 不要用：一個畫面放兩個以上的主要鈕：看不出哪個才是重點；刪除用主要鈕：改用紅字外框，按下後再確認；只是換頁：用連結，讀屏才不會念成「按鈕」
- 狀態：Default、Hover、Pressed、Loading、Success、Disabled
- 無障礙：Tab 移到按鈕，Enter 或 Space 觸發；焦點框不可拿掉；圖示鈕一定要有 aria-label；送出中加 aria-busy，讀屏才知道正在處理；手機上 32px 按鈕的可點範圍會自動撐到 44×44，不需另外處理

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="btn wide"><span class="roll"><span>儲存變更</span></span></div>
        <div class="btns">
          <span class="b2">取消</span><span class="b2 dng">刪除</span>
          <span class="b2 ico"><svg class="ic icx icx-a-flat" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" class="icx-o icx-d"></path><g class="icx-alt icx-alt-flat"><path fill="currentColor" d="M9 3h6a1.2 1.2 0 0 1 1.2 1.2V6H20a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2h3.8V4.2A1.2 1.2 0 0 1 9 3zm1.2 1.8V6h3.6V4.8z"></path><path fill="currentColor" fill-rule="evenodd" d="M5.6 9.4h12.8l-1 10.8A2 2 0 0 1 15.4 22H8.6a2 2 0 0 1-2-1.8zM10 12a1 1 0 0 0-1 1v5a1 1 0 0 0 2 0v-5a1 1 0 0 0-1-1zm4 0a1 1 0 0 0-1 1v5a1 1 0 0 0 2 0v-5a1 1 0 0 0-1-1z"></path></g><g class="icx-hl"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path></g></svg></span>
        </div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 主要 Primary：畫面最重要的一個動作，一頁只放一個。送出中：停用＋aria-busy，文字改進行式 -->
<button hlmBtn size="lg" type="submit"
        [disabled]="saving()" [attr.aria-busy]="saving()">
  {{ saving() ? '儲存中' : '儲存變更' }}
</button>

<!-- 次要 Outline：取消、返回、其餘一般動作 -->
<button hlmBtn variant="outline" size="lg"
        type="button" (click)="cancel()">
  取消
</button>

<!-- 刪除 Destructive：不可復原的動作，按下後再確認。只開確認對話框，不直接刪 -->
<button hlmBtn variant="destructive" size="lg"
        type="button" (click)="confirmDelete()">
  <ng-icon name="lucideTrash2" size="16" aria-hidden="true" />
  刪除
</button>

<!-- 低調 Ghost：工具列、表格列內的輔助動作 -->
<button hlmBtn variant="ghost" type="button"
        (click)="addField()">
  <ng-icon name="lucidePlus" size="16" aria-hidden="true" />
  新增欄位
</button>

<!-- 圖示 Icon：空間不足時；必須有 aria-label -->
<button hlmBtn variant="outline" size="icon-lg"
        type="button" aria-label="刪除">
  <ng-icon name="lucideTrash2" size="16" aria-hidden="true" />
</button>

<!-- 大小 Size：48＝表單送出、頁首；32＝工具列、卡片內 -->
<button hlmBtn size="lg">儲存</button>  <!-- 48 -->
<button hlmBtn>儲存</button>            <!-- 32（預設） -->
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `variant` | `'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link'` | `'default'` | 外觀。default＝主要（實心主色），一個畫面只放一個 |
| `size` | `'default' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'` | `'default'` | 高度只用兩級：default＝32、lg＝48；icon＝32 方形、icon-lg＝48 方形。xs／icon-xs（24）不在控件規範內，不要用 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能點。送出中也要停用，並加 aria-busy |

---

## 分段切換（segmented）

2–4 個互斥的檢視切換，選中片會滑過去。

- 實作來源（Angular 參考）：.cc-segmented・[appSlideIndicator]
- 使用時機：日／週／月、清單／看板
- 不要用：超過 4 個選項：改用頁籤或下拉
- 狀態：Selected、Hover、Pressed
- 無障礙：用 role=radiogroup 或 tablist；左右鍵切換

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="seg"><i></i><span class="on">日</span><span>週</span><span>月</span></div>
        <div class="seg-p"><b class="roll num"><span>7.5</span></b><span class="roll"><span>小時・今日工時</span></span></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：2–4 個互斥檢視 -->
<div class="cc-segmented" role="group" aria-label="期間">
  @for (p of periods; track p) {
    <button type="button" class="cc-segmented-item"
            [attr.aria-pressed]="period() === p"
            (click)="period.set(p)">{{ p }}</button>
  }
</div>

<!-- 小號帶數量 sm：對話框、卡片內；選項可帶數量 -->
<div class="cc-segmented cc-segmented-sm" role="group" aria-label="案件清單範圍">
  <button type="button" class="cc-segmented-item"
          [attr.aria-pressed]="scope() === 'all'"
          (click)="scope.set('all')">全部 {{ total }}</button>
  <button type="button" class="cc-segmented-item"
          [attr.aria-pressed]="scope() === 'selected'"
          (click)="scope.set('selected')">已選 {{ picked().length }}</button>
</div>
```

---

## 開關（switch）

立即生效的開或關，不用再按儲存。

- 實作來源（Angular 參考）：input[appSwitch]・shared/components/switch.ts
- 使用時機：篩選條件、通知設定
- 不要用：要按儲存才生效的表單：用核取方塊
- 狀態：On、Off、Disabled、Locked
- 無障礙：用 role=switch 與 aria-checked；標籤要說明「開」代表什麼

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="tgs">
        <div class="tgr on"><span>只看需注意</span><span class="tg"><i></i></span></div>
        <div class="tgr"><span>顯示已結案</span><span class="tg"><i></i></span></div>
        <div class="tgr on"><span>到期前提醒</span><span class="tg"><i></i></span></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：設定列：標籤在左、開關在右 -->
<label for="set-notify-on">到期前提醒</label>
<input appSwitch id="set-notify-on"
       [checked]="notify()" (checkedChange)="notify.set($event)" />

<!-- 小號 sm：欄位面板、表格內。沒有可見標籤：aria-label 寫出控制的對象 -->
<input appSwitch="sm" [checked]="col.shown"
       [attr.aria-label]="'顯示' + col.name"
       (checkedChange)="toggle(col, $event)" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `appSwitch` | `'' | 'sm'` | `''` | 空＝標準 44×20；sm＝欄位面板用 32×16 |
| `checked` | `boolean` | `false` | 原生屬性 |
| `(checkedChange)` | `boolean` | `—` | 切換後的值；立即生效，不用再按儲存 |
| `disabled` | `boolean` | `false` | 原生屬性 |

---

## 按住確認（hold-to-confirm）

按住一段時間才送出，防止誤觸不可復原的動作。

- 實作來源（Angular 參考）：app-hold-to-confirm・shared/components/hold-to-confirm.ts
- 使用時機：結案、批次作廢這類重大且常做的動作
- 不要用：偶爾才做的刪除：用確認對話框比較清楚
- 狀態：Default、Holding、Complete
- 無障礙：鍵盤可按住空白鍵；提示要寫出要按多久

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="btn wide hold"><i class="fill"></i><i class="bar"></i><span class="roll"><span>按住結案</span></span></div>
        <div class="sub">按住 1.5 秒才會送出</div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：不可逆、但不需要輸入資訊的動作；下方寫出要按多久 -->
<app-hold-to-confirm label="結案"
                     consequence="按住 1.5 秒才會送出"
                     (confirmed)="close()" />
```

---

## 拖移排序（drag-sort）

拖握把調整順序，其他列滑開讓位，原位留虛線空位。

- 實作來源（Angular 參考）：cdkDrag・shared/data-list（欄位面板）
- 使用時機：欄位顯示順序、覆核順序
- 不要用：跨群組移動：用「移動到…」選單比拖移好找
- 狀態：Handle hover、Lifted、Reflow、Dropped、Locked
- 無障礙：握把可聚焦，上下鍵移動；移動後告知目前第幾個

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="drg" role="list"><i class="drg-ph"></i><div class="drg-r vis" role="listitem" style="transform: translateY(0px);"><span class="drg-h lk" title="固定欄位"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm29a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3" class="icx-ko"></path></mask><mask id="icm29b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5" y="11" width="14" height="9.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><rect x="5" y="11" width="14" height="9.5" rx="2" class="icx-o icx-b"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm29a)"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm29b)"><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></g></svg></span><span class="drg-n">名稱</span><button class="drg-s" type="button" role="switch" aria-checked="true" aria-label="名稱" disabled=""><span class="tg"><i></i></span></button></div><div class="drg-r vis" role="listitem" style="transform: translateY(32px);"><button class="drg-h" type="button" aria-label="拖移排序" title="拖移排序"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm30a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm30b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="9" cy="6" r="1" class="icx-kc"></circle><circle cx="15" cy="6" r="1" class="icx-kc"></circle><circle cx="9" cy="12" r="1" class="icx-kc"></circle><circle cx="15" cy="12" r="1" class="icx-kc"></circle><circle cx="9" cy="18" r="1" class="icx-kc"></circle><circle cx="15" cy="18" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><circle cx="9" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="18" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="18" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm30a)"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm30b)"></g></svg></button><span class="drg-n">狀態</span><button class="drg-s" type="button" role="switch" aria-checked="true" aria-label="狀態"><span class="tg"><i></i></span></button></div><div class="drg-r vis" role="listitem" style="transform: translateY(64px);"><button class="drg-h" type="button" aria-label="拖移排序" title="拖移排序"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm31a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm31b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="9" cy="6" r="1" class="icx-kc"></circle><circle cx="15" cy="6" r="1" class="icx-kc"></circle><circle cx="9" cy="12" r="1" class="icx-kc"></circle><circle cx="15" cy="12" r="1" class="icx-kc"></circle><circle cx="9" cy="18" r="1" class="icx-kc"></circle><circle cx="15" cy="18" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><circle cx="9" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="18" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="18" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm31a)"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm31b)"></g></svg></button><span class="drg-n">負責人</span><button class="drg-s" type="button" role="switch" aria-checked="true" aria-label="負責人"><span class="tg"><i></i></span></button></div><div class="drg-r" role="listitem" style="transform: translateY(96px);"><button class="drg-h" type="button" aria-label="拖移排序" title="拖移排序"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm32a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm32b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="9" cy="6" r="1" class="icx-kc"></circle><circle cx="15" cy="6" r="1" class="icx-kc"></circle><circle cx="9" cy="12" r="1" class="icx-kc"></circle><circle cx="15" cy="12" r="1" class="icx-kc"></circle><circle cx="9" cy="18" r="1" class="icx-kc"></circle><circle cx="15" cy="18" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><circle cx="9" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="18" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="18" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm32a)"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm32b)"></g></svg></button><span class="drg-n">到期日</span><button class="drg-s" type="button" role="switch" aria-checked="false" aria-label="到期日"><span class="tg"><i></i></span></button></div></div></div>
```

---

## 表單欄位（form-field）

標籤＋輸入框＋說明／錯誤的外框；錯誤訊息佔位不跳動。

- 實作來源（Angular 參考）：app-form-field・shared/components/form-field.ts
- 使用時機：需要使用者輸入或修改值的欄位；系統帶入、但要讓人看到的值（唯讀）；同一張表單的欄位都用它包，標籤、說明、錯誤的位置才會一致
- 不要用：只用 placeholder 當標籤：打字後就看不到這格要填什麼；錯誤訊息只寫「格式錯誤」：要說明怎麼修正；系統帶入的值標「選填」：改用唯讀，讓人知道不能改
- 狀態：Required、Optional、Read-only、Empty、Hover、Focus、Error、Counter
- 無障礙：Tab 移到輸入框；點標籤也會聚焦（label 的 for 對應輸入框 id）；必填念得出來：星號對讀屏隱藏，另外念「必填」；錯誤訊息用 role=alert，出現時自動念出；字數用 aria-live

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ffs">
        <div class="ff" id="ff-a">
          <div class="ff-l">工單名稱<span class="req">*</span><span class="ff-e">尚未填寫</span></div>
          <div class="ff-i"><span class="q"></span><i class="caret" hidden=""></i><span class="ph">例如：機房巡檢</span></div>
          <div class="ff-h"><span>顯示在工單列表與通知</span><span class="cnt roll"><span>0 / 50</span></span></div>
          <div class="ff-x">請輸入工單名稱</div>
        </div>
        <div class="ff ro">
          <div class="ff-l">所屬專案</div>
          <div class="ff-i"><span>變電站季度保養</span><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm5a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3" class="icx-ko"></path></mask><mask id="icm5b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5" y="11" width="14" height="9.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><rect x="5" y="11" width="14" height="9.5" rx="2" class="icx-o icx-b"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm5a)"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm5b)"><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></g></svg></div>
          <div class="ff-h"><span>由所屬案件帶入</span></div>
        </div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 必填 Required：星號＋讀屏念「必填」；未填時顯示「尚未填寫」 -->
<app-form-field label="工單名稱" for="wo-name"
  [required]="true" help="顯示在工單列表與通知"
  [empty]="!name().trim()" [error]="errorFor('wo-name')">
  <input id="wo-name" [attr.maxlength]="50"
         placeholder="例如：機房巡檢"
         aria-describedby="wo-name-count" />
  <p id="wo-name-count" fieldCounter aria-live="polite">
    {{ name().length }} / 50
  </p>
</app-form-field>

<!-- 選填 Optional：標「（選填）」，不標星號。不給 required，自動標「（選填）」 -->
<app-form-field label="備註" for="wo-note"
  help="只有內部成員看得到">
  <input id="wo-note" placeholder="補充說明" />
</app-form-field>

<!-- 多行 Textarea：描述類欄位；字數放說明列右側 -->
<app-form-field label="專案描述" for="p-desc">
  <textarea id="p-desc" rows="3" [attr.maxlength]="500"
            placeholder="可補充背景與執行限制"
            aria-describedby="p-desc-count"></textarea>
  <p id="p-desc-count" fieldCounter aria-live="polite">
    {{ desc().length }} / 500
  </p>
</app-form-field>

<!-- 帶單位 Suffix：單位放框內右側，不寫進標籤 -->
<app-form-field label="預估工時" for="wo-hours" [required]="true">
  <div hlmInputGroup>
    <input hlmInputGroupInput id="wo-hours"
           type="number" inputmode="decimal" />
    <span hlmInputGroupAddon align="inline-end">小時</span>
  </div>
</app-form-field>

<!-- 帶圖示 Prefix：只給有固定意義的圖示，例如搜尋 -->
<app-form-field label="指派對象" for="wo-owner" [required]="true">
  <div hlmInputGroup>
    <span hlmInputGroupAddon>
      <ng-icon name="lucideSearch" size="16" aria-hidden="true" />
    </span>
    <input hlmInputGroupInput id="wo-owner"
           placeholder="搜尋姓名或部門" />
  </div>
</app-form-field>

<!-- 唯讀 Read-only：系統帶入：不標必填也不標選填，附鎖頭。值由系統決定：readonly 取代 required／選填 -->
<app-form-field label="所屬專案" for="wo-proj"
  [readonly]="true" help="由所屬案件帶入">
  <input id="wo-proj" readonly [value]="project().name" />
</app-form-field>

<!-- 群組 Group：單選、勾選清單、日期這類自己有框或沒有輸入框的元件：只借標籤、說明與錯誤，不再包一層框。group：外框變成 role="group"，標籤用 aria-labelledby 對應 -->
<div ccFormField label="分組方式" [required]="true" [group]="true"
     help="列表依這個欄位分組" [error]="groupError">
  <div ccRadioGroup [options]="groups" [(value)]="groupBy"
       aria-label="分組方式"></div>
</div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 標籤文字，顯示在輸入框上方 |
| `for` | `string` | `''` | 輸入框的 id；點標籤會聚焦到輸入框 |
| `required` | `boolean` | `false` | 顯示星號，讀屏念「必填」；沒給就標「（選填）」 |
| `readonly` | `boolean` | `false` | 值由系統帶入：不標必填也不標選填 |
| `empty` | `boolean` | `false` | 必填且尚未填寫時，標籤旁顯示「尚未填寫」 |
| `emptyLabel` | `string` | `'尚未填寫'` | 換掉「尚未填寫」的文字，例如下拉用「尚未選擇」 |
| `help` | `string` | `''` | 說明文字；出現錯誤時隱藏 |
| `error` | `string` | `''` | 錯誤訊息，role=alert；位置先留好，出現時欄位不跳動 |
| `group` | `boolean` | `false` | 放單選、勾選清單、日期等元件：不包輸入框外框，外框改 role="group" |
| `[fieldCounter]` | `內容投影` | `—` | 字數，放在說明列右側；加 aria-live="polite" |

---

## 多選下拉（multi-select）

從清單勾選多個；沒選＝全部。按鈕列出已選名稱和數量。

- 實作來源（Angular 參考）：app-multi-select・shared/components/multi-select.ts
- 使用時機：部門、成員這類多選篩選
- 不要用：只能選一個：用下拉選單
- 狀態：None、Hover、Selected (N)、Searchable、Clear
- 無障礙：勾選項用 aria-selected；數量變化要告知

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="ms">
        <div class="ms-t"><span class="roll none"><span>全部部門</span></span><span class="ms-n off"><span class="roll num"><span>0</span></span></span><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></div>
        <div class="ms-p">
          <div class="ms-s"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm6a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm6b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm6a)"></g><g class="icx-fl icx-lin" mask="url(#icm6b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg>搜尋部門</div>
          <div class="ms-l"><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>設計部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>研發部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>客服部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>業務部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>財務部</span></div></div>
          <div class="ms-f"><span class="roll"><span>未選＝全部部門</span></span><u>清除</u></div>
        </div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 工具列 sm：頁首篩選；沒選＝全部 -->
<app-multi-select noun="部門" [options]="depts"
  [selected]="deptFilter()" (changed)="deptFilter.set($event)" />

<!-- 表單欄位 field：篩選面板內，跟欄位同寬 -->
<app-form-field label="部門" for="f-dept">
  <app-multi-select size="field" buttonId="f-dept" noun="部門"
    [options]="depts" [selected]="dept()" (changed)="dept.set($event)" />
</app-form-field>

<!-- 單選 Single：選一個就生效並關閉 -->
<app-multi-select noun="成員" [single]="true"
  [options]="members" [selected]="member()" (changed)="member.set($event)" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `options` | `readonly string[]` | `—（必填）` | 選項 |
| `selected` | `readonly string[]` | `[]` | 已選；空陣列＝全部 |
| `(changed)` | `string[]` | `—` | 選取變更 |
| `size` | `'sm' | 'field'` | `'sm'` | sm＝頁首工具列；field＝篩選面板，跟欄位同寬 |
| `noun` | `string` | `''` | 「部門」「客戶」；按鈕字與搜尋提示都用它 |
| `unit` | `string` | `'個'` | 量詞，例如客戶用「家」 |
| `anyLabel` | `string | null` | `null` | 沒選時的字；沒給就是「全部＋noun」 |
| `buttonId` | `string | null` | `null` | 給外面的 label[for] 對上 |
| `single` | `boolean` | `false` | 單選：選一個就生效並關閉 |

---

## 操作選單（menu）

⋯ 收起次要動作；單行項目，刪除類放最後用紅字。

- 實作來源（Angular 參考）：[appMenu]・shared/menu.directive.ts
- 使用時機：詳情頁、列表列的更多動作
- 不要用：常用動作：直接放成按鈕，不要藏
- 狀態：Open、Hover、Disabled with reason、Destructive
- 無障礙：role=menu／menuitem，方向鍵移動；Esc 關閉後焦點回到 ⋯

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="mn">
        <div class="mn-h"><b>現場設備異常排查</b><span class="b2 ico"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm7a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm7b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="5.5" cy="12" r="1" class="icx-kc"></circle><circle cx="12" cy="12" r="1" class="icx-kc"></circle><circle cx="18.5" cy="12" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><circle cx="5.5" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="12" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="18.5" cy="12" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm7a)"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm7b)"></g></svg></span></div>
        <div class="mn-p" role="menu">
          <div class="mn-i"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm8a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-ko"></path></mask><mask id="icm8b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="8" y="8" width="12" height="12" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><rect x="8" y="8" width="12" height="12" rx="2" class="icx-o icx-b"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-o icx-d"></path><g class="icx-rim"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm8a)"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm8b)"><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></g></svg>複製</div>
          <div class="mn-i"><svg class="ic icx" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" class="icx-o icx-d"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" class="icx-o icx-d"></path><g class="icx-hl"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"></path></g></svg>設定相依</div>
          <div class="mn-i dis"><svg class="ic icx" viewBox="0 0 24 24"><path d="M17 2l4 4-4 4" class="icx-o icx-d"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4" class="icx-o icx-d"></path><path d="M21 13v1a4 4 0 0 1-4 4H3" class="icx-o icx-d"></path><g class="icx-hl"><path d="M17 2l4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path></g></svg>建立排程規則<small>這張案件沒有對應的專案</small></div>
          <div class="mn-i"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm9a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm9b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"></path></g><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"></path></g><g class="icx-fl icx-sol" mask="url(#icm9a)"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"></path></g><g class="icx-fl icx-lin" mask="url(#icm9b)"></g></svg>儲存到知識庫</div>
          <div class="mn-sep"></div>
          <div class="mn-i dng"><svg class="ic icx" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M18 6L6 18M6 6l12 12"></path></g></svg>取消案件</div>
        </div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 一般 Default：⋯ 鈕開啟；單行項目、圖示在前 -->
<hlm-popover align="end" [sideOffset]="4">
  <button hlmPopoverTrigger type="button" class="cc-icon-button"
          [attr.aria-label]="'更多操作：' + c.title">
    <ng-icon name="lucideEllipsis" size="18" aria-hidden="true" />
  </button>
  <div hlmPopoverContent *hlmPopoverPortal appMenu
       class="w-48 gap-0 p-1" [attr.aria-label]="'更多操作：' + c.title">
    <button type="button" brnOverlayClose role="menuitem"
            class="cc-menu-item" (click)="copy()">
      <ng-icon name="lucideCopy" size="16" aria-hidden="true" />
      複製
    </button>
  </div>
</hlm-popover>

<!-- 停用附原因 Disabled with reason：不要藏起來，寫出為什麼不能用。aria-disabled 保留可聚焦，讀屏才念得到原因 -->
<div role="menuitem" class="cc-menu-item items-start py-2"
     tabindex="-1" aria-disabled="true">
  建立排程規則
  <small>這張案件沒有對應的專案</small>
</div>

<!-- 刪除類 Destructive：放最後，前面加分隔線 -->
<div class="cc-menu-separator" role="separator"></div>
<button type="button" brnOverlayClose role="menuitem"
        class="cc-menu-item cc-menu-item--danger" (click)="cancelCase()">
  <ng-icon name="lucideX" size="16" aria-hidden="true" />
  取消案件
</button>
```

---

## 頁籤（tabs）

同一頁內切換平行內容，可帶數量徽章。

- 實作來源（Angular 參考）：[hlmTabs]・shared/ui/tabs
- 使用時機：列表的分類切換
- 不要用：切換後網址要能分享：用詳情頁籤
- 狀態：Selected、Hover、Count badge
- 無障礙：role=tablist，左右鍵切換

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="tabs end"><i style="width: 52px; transform: translateX(0px);"></i>
          <span class="tab on">概覽</span><span class="tab">工單<b>12</b></span><span class="tab">文件<b>5</b></span><span class="tab">歷程<b>28</b></span>
        </div>
        <div class="tab-p"><span class="roll"><span>專案進度 68%，本週新增 3 件工單。</span></span></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：列表的分類切換 -->
<div role="group" aria-label="通知分類">
  @for (t of tabs; track t.key) {
    <button type="button" class="cc-tab-control cc-list-tab"
            [attr.aria-current]="tab() === t.key"
            (click)="setTab(t.key)">{{ t.label }}</button>
  }
</div>

<!-- 帶數量 Count：數量要有意義才寫；「全部」通常不寫 -->
<button type="button" class="cc-tab-control cc-list-tab"
        [attr.aria-current]="tab() === 'pending'"
        (click)="setTab('pending')">
  待處理
  @if (pendingCount()) { <em>{{ pendingCount() }}</em> }
</button>
```

---

## 詳情頁籤（detail-tabs）

詳情頁的頁籤列：圖示＋數量，選中片滑動，選中時圖示填滿。

- 實作來源（Angular 參考）：app-detail-tabs・shared/components/detail-tabs.ts
- 使用時機：案件、工單、專案詳情
- 不要用：頁籤超過 9 個：重新分組
- 狀態：Selected (filled icon)、Hover、Count badge、Group divider
- 無障礙：?tab= 寫進網址；左右鍵切換、Home／End

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="dt end"><i class="ind" style="width: 71px; transform: translateX(8px);"></i><span class="dtab on"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm34a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm34b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><g class="icx-rim"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-sol" mask="url(#icm34a)"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-lin" mask="url(#icm34b)"></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></svg>概覽</span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm35a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2" class="icx-ko"></path></mask><mask id="icm35b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="8.5" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="8.5"></circle></g><circle cx="12" cy="12" r="8.5" class="icx-o icx-b"></circle><path d="M12 7.5V12l3 2" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm35a)"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-lin" mask="url(#icm35b)"><path d="M12 7.5V12l3 2"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path class="k" d="M12 7.5V12l3 2"></path></svg>里程碑<b>5</b></span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm36a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-ko"></path></mask><mask id="icm36b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-o icx-b"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-o icx-d"></path><g class="icx-rim"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm36a)"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm36b)"><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect><path fill="none" d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path><path class="k" d="M3.5 12.5h17"></path></svg>案件<b>256</b></span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm37a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-ko"></path></mask><mask id="icm37b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-o icx-b"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm37a)"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm37b)"><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect><path fill="none" d="M9 4.5V3.5h6v1"></path><path class="k" d="M9 13l2 2 4-4"></path></svg>工單<b>575</b></span><span class="sep" aria-hidden="true"></span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm38a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-ko"></path></mask><mask id="icm38b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm38a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm38b)"><path d="M14 3v5h5M9 13h6M9 17h4"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path class="k" d="M14 3v5h5M9 13h6M9 17h4"></path></svg>文件<b>2</b></span></div>
        <div class="dt-p"><span class="roll"><span>變電站季度例行保養・維護中・負責人 王小明</span></span></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：圖示＋名稱＋數量；選中片滑動 -->
<app-detail-tabs label="專案內容"
  [tabs]="tabs()" [selected]="tab()"
  (selectedChange)="tab.set($event)" />

// tabs：count 給 null 就不顯示數量
tabs = computed<DetailTabItem[]>(() => [
  { key: 'overview', label: '概覽', count: null },
  { key: 'cases', label: '案件', count: this.cases().length },
]);

<!-- 分組 Group divider：性質不同的頁籤用分隔線隔開。groupStarts：從這幾個 key 開始新的一組，前面畫分隔線 -->
<app-detail-tabs label="專案內容"
  [tabs]="tabs()" [selected]="tab()"
  [groupStarts]="['docs']"
  (selectedChange)="tab.set($event)" />

<!-- 讀屏數量 srCount：數量的意思不明顯時補一句 -->
// 讀屏念「案件，3 件未結」，不是只念「3」
{ key: 'cases', label: '案件', count: open, srCount: `${open} 件未結` }
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tabs` | `readonly DetailTabItem[]` | `—（必填）` | { key, label, count, srCount? }；count 給 null 不顯示數量 |
| `selected` | `string` | `—（必填）` | 目前頁籤的 key |
| `(selectedChange)` | `string` | `—` | 切換頁籤 |
| `label` | `string` | `—（必填）` | 頁籤列的讀屏名稱，例如「專案內容」 |
| `groupStarts` | `readonly string[]` | `[]` | 從這些 key 開始新的一組，前面畫分隔線 |

---

## 側邊選單（sidebar）

全站導覽；選中＝淡主色底，可收合成圖示列。

- 實作來源（Angular 參考）：app-shell・layout/app-shell.html
- 使用時機：App 主導覽
- 不要用：頁內切換：用頁籤
- 狀態：Expanded、Collapsed、Selected、Group toggle、Count badge
- 無障礙：收合時圖示要有提示文字；目前頁 aria-current=page

### HTML 結構（class 對應 components.css）
```html
<div class="sd-app">
        <nav class="sd" aria-label="側邊選單示意">
          <div class="sd-brand"><i class="sd-logo">案</i><b>案管中心</b></div>
          <div class="sd-list"><i class="sd-ind" aria-hidden="true" style="height: 30px; transform: translateY(26px);"></i>
            <span class="sd-g">工作</span>
            <span class="sd-it on"><svg class="ic icx icx-c ln" viewBox="0 0 24 24"><defs><mask id="icm10a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm10b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"></path></g><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"></path></g><g class="icx-fl icx-sol" mask="url(#icm10a)"><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"></path></g><g class="icx-fl icx-lin" mask="url(#icm10b)"></g></svg><svg class="ic fl" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"></path></svg><span>首頁</span></span>
            <span class="sd-it"><svg class="ic icx icx-c ln" viewBox="0 0 24 24"><defs><mask id="icm11a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-ko"></path></mask><mask id="icm11b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-o icx-b"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-o icx-d"></path><g class="icx-rim"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm11a)"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm11b)"><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect><path fill="none" d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path><path class="k" d="M3.5 12.5h17"></path></svg><span>案件</span><b>43</b></span>
            <span class="sd-it"><svg class="ic icx icx-c ln" viewBox="0 0 24 24"><defs><mask id="icm12a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-ko"></path></mask><mask id="icm12b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-o icx-b"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm12a)"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm12b)"><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect><path fill="none" d="M9 4.5V3.5h6v1"></path><path class="k" d="M9 13l2 2 4-4"></path></svg><span>工單</span><b>12</b></span>
            <span class="sd-it"><svg class="ic icx icx-c ln" viewBox="0 0 24 24"><defs><mask id="icm13a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm13b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm13a)"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm13b)"></g></svg><svg class="ic fl" viewBox="0 0 24 24"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></svg><span>專案</span></span>
            <span class="sd-g sd-tg">管理<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="icx"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></span>
            <div class="sd-sub"><div>
              <span class="sd-it"><svg class="ic icx ln" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" class="icx-o icx-d"></path><g class="icx-hl"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="3" y="10" width="3.5" height="10" rx="1"></rect><rect x="10.25" y="4" width="3.5" height="16" rx="1"></rect><rect x="17.5" y="13" width="3.5" height="7" rx="1"></rect></svg><span>成員績效</span></span>
              <span class="sd-it"><svg class="ic icx icx-c ln" viewBox="0 0 24 24"><defs><mask id="icm14a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-ko"></path></mask><mask id="icm14b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm14a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm14b)"><path d="M14 3v5h5M9 13h6M9 17h4"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path class="k" d="M14 3v5h5M9 13h6M9 17h4"></path></svg><span>報表</span></span>
            </div></div>
          </div>
          <div class="sd-me"><i class="av">怡</i><span>王小明</span></div>
        </nav>
        <div class="sd-main" aria-hidden="true"><i style="width:60%"></i><i class="blk"></i><i style="width:85%"></i><i style="width:45%"></i></div>
        <span class="sd-tip" aria-hidden="true"></span>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 展開 Expanded：群組標題、數量；選中＝淡主色底＋填滿圖示。目前頁 aria-current="page" -->
<a class="sd-it" routerLink="/cases"
   routerLinkActive="on" ariaCurrentWhenActive="page">
  案件 <b>43</b>
</a>

<!-- 收合 Collapsed：只剩圖示；滑過顯示名稱 -->
<!-- 點品牌列收合；收合時每個項目要有提示文字 -->
```

---

## 提示訊息（callout）

頁面內的提示框：資訊、提醒、錯誤三種語氣。

- 實作來源（Angular 參考）：app-callout・shared/components/callout.ts
- 使用時機：需要注意但不擋操作的訊息
- 不要用：操作結果回饋：用 Toast
- 狀態：Info、Warning、Error、Dismissible
- 無障礙：錯誤用 role=alert，其他用 status

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="co info">
          <svg class="ic icx" viewBox="0 0 24 24"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5" class="icx-o icx-d"></path><g class="icx-hl"><path d=""></path></g></svg>
          <div><strong><span class="roll"><span>報表每小時更新一次</span></span></strong><p><span class="roll"><span>目前顯示的是 14:00 的資料。</span></span></p></div>
        </div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：標題一句話講完，內文補細節 -->
<app-callout tone="info" heading="報表每小時更新一次">
  <p>目前顯示的是 14:00 的資料。</p>
</app-callout>

<!-- 帶圖示 Icon：需要更醒目時 -->
<app-callout tone="warn" heading="有 3 張工單即將到期" [icon]="true">
  <p>請在 11-20 前完成。</p>
</app-callout>

<!-- 播報 Live：操作後才出現、要讓讀屏念出來 -->
<app-callout tone="success" heading="案件已建立" [live]="true">
  <p>已一併開立 2 筆工單。</p>
</app-callout>

<!-- 附動作 Action：提示有明確的下一步時 -->
<app-callout tone="danger" heading="資料載入失敗">
  <button hlmBtn variant="outline" calloutAction
          type="button" (click)="reload()">重試</button>
</app-callout>

<!-- 緊湊 Compact：彈窗底部等空間有限處 -->
<app-callout tone="neutral" heading="權重依工時比例自動計算"
  [compact]="true" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `heading` | `string` | `—（必填）` | 標題，一句話講完重點 |
| `tone` | `'info' | 'success' | 'warn' | 'danger' | 'neutral'` | `'info'` | 語氣 |
| `icon` | `boolean` | `false` | 標題前加圖示 |
| `live` | `boolean` | `false` | 操作後出現的提示給 true，讀屏會念出來 |
| `compact` | `boolean` | `false` | 緊湊版，給彈窗底部等空間有限處 |
| `[calloutAction]` | `內容投影` | `—` | 放在右側的動作按鈕 |

---

## 歷程（timeline）

依時間列出的異動紀錄，新的從上方滑入。

- 實作來源（Angular 參考）：app-timeline・shared/components/timeline.ts
- 使用時機：案件、工單的歷程
- 不要用：需要處理的待辦：用通知中心
- 狀態：Enter、Edit、Complete、Due change
- 無障礙：時間用 <time> 標記

### HTML 結構（class 對應 components.css）
```html
<div class="nts"><div class="nt"><i class="b"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><div><p>陳大文 完成工單 D-2207</p><small>2 分鐘前</small></div></div><div class="nt"><i class="c"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm24a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm24b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm24a)"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm24b)"></g></svg></i><div><p>林小華 將到期日改為 11-20</p><small>10 分鐘前</small></div></div><div class="nt"><i class="a"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm25a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm25b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm25a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm25b)"></g></svg></i><div><p>張大同 新增附件 2 份</p><small>18 分鐘前</small></div></div><div class="nt"><i class="b"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><div><p>黃小玲 通過審核</p><small>1 小時前</small></div></div><div class="nt"><i class="a"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm26a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm26b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm26a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm26b)"></g></svg></i><div><p>李小美 變更狀態為「進行中」</p><small>剛剛</small></div></div><div class="nt"><i class="b"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><div><p>陳大文 完成工單 D-2207</p><small>2 分鐘前</small></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：最新的在最上面；人名＋動作，時間用相對 -->
<app-timeline [items]="history()" />
```

---

## 資料表格（data-table）

可排序的資料列表，到期欄會標逾期與即將到期。

- 實作來源（Angular 參考）：app-data-list・th[appSortTh]・app-due-cell
- 使用時機：案件、工單、專案列表
- 不要用：少於 5 筆且欄位少：用卡片清單
- 狀態：Sort asc、Sort desc、Hover、Overdue、Today、Due soon
- 無障礙：排序欄 aria-sort；列表要有標題

### HTML 結構（class 對應 components.css）
```html
<div class="tb">
        <div class="tr hd">
          <span><span class="th" data-k="id" data-s="none">案號<svg viewBox="0 0 12 14"><path class="up" d="M6 1l4 5H2z"></path><path class="dn" d="M6 13l4-5H2z"></path></svg></span></span>
          <span class="nm">名稱</span><span>狀態</span>
          <span><span class="th" data-k="d" data-s="asc">到期日<svg viewBox="0 0 12 14"><path class="up" d="M6 1l4 5H2z"></path><path class="dn" d="M6 13l4-5H2z"></path></svg></span></span>
        </div>
        <div class="tb-b"><div class="tr"><span class="id">C-1029</span><span class="nm">資料遷移</span><span><span class="bdg t-c"><i></i>已結案</span></span><span class="due">11-05</span></div><div class="tr"><span class="id">C-1038</span><span class="nm">會員系統升級</span><span><span class="bdg t-p"><i></i>暫停</span></span><span class="due">11-09<span class="tagx d">逾期 3 天</span></span></div><div class="tr"><span class="id">C-1047</span><span class="nm">行動版調整</span><span><span class="bdg t-a"><i></i>進行中</span></span><span class="due">11-12<span class="tagx w">今天</span></span></div><div class="tr"><span class="id">C-1042</span><span class="nm">官網改版</span><span><span class="bdg t-a"><i></i>進行中</span></span><span class="due">11-14<span class="tagx w">2 天內</span></span></div><div class="tr"><span class="id">C-1055</span><span class="nm">權限重構</span><span><span class="bdg t-q"><i></i>規劃中</span></span><span class="due">11-20</span></div><div class="tr"><span class="id">C-1051</span><span class="nm">報表模組</span><span><span class="bdg t-q"><i></i>規劃中</span></span><span class="due">11-28</span></div></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 排序表頭 Sort header：點表頭切換升冪／降冪 -->
<th scope="col" appSortTh="no" [sort]="sort">案號</th>
<th scope="col">名稱</th>
<th scope="col" appSortTh="due" [sort]="sort">到期日</th>

<!-- 到期欄 Due cell：逾期紅、3 天內與今天琥珀；已結案只顯示日期 -->
<td>
  <app-due-cell [due]="c.due" [closed]="c.status === '已結案'" />
</td>

<!-- 自訂儲存格 Custom cell：儲存格放元件（例：狀態徽章）；其他欄照常顯示文字。欄位 key 對應一個範本；沒有範本的欄照常顯示文字 -->
<div ccDataTable label="案件列表" [columns]="cols" [rows]="cases">
  <ng-template ccCell="status" let-row>
    <span ccStatusBadge [label]="row.status" [tone]="row.tone"></span>
  </ng-template>
</div>
<!-- React：cells={{ status: (row) => <StatusBadge … /> }}
     Vue：<template #cell-status="{ row }"><StatusBadge … /></template> -->
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `appSortTh` | `string` | `—（必填）` | th 上的排序欄位 key |
| `sort` | `TableSort` | `—（必填）` | 排序狀態，同一張表的表頭共用 |
| `app-due-cell due` | `string` | `—（必填）` | 到期日 |
| `app-due-cell closed` | `boolean` | `false` | 已結案：只顯示日期，不標逾期 |
| `ccCell` | `ng-template` | `—` | 自訂儲存格：ccCell="欄位 key"，let-row 拿到整列（React：cells；Vue：#cell-欄位 key 插槽） |

---

## 狀態徽章（status-badge）

用顏色＋圓點表示狀態，文字一定要寫出來。

- 實作來源（Angular 參考）：app-status-badge・shared/components/status-badge.ts
- 使用時機：案件、工單狀態
- 不要用：不要只靠顏色區分
- 狀態：Closed、In progress、Paused、Planned、Cancelled
- 無障礙：顏色以外要有文字

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="bds">
        <div class="bdr"><span>C-1042</span><span class="bdg t-q"><i></i><span>規劃中</span></span></div>
        <div class="bdr"><span>C-1038</span><span class="bdg t-a"><i></i><span>進行中</span></span></div>
        <div class="bdr"><span>C-1029</span><span class="bdg t-c"><i></i><span>已結案</span></span></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 實心 Filled：預設；列表的狀態欄 -->
<app-status-badge [status]="c.status" [map]="CASE_STATUS" />

<!-- 外框 Outline：頁首、卡片上，搭配其他徽章時 -->
<app-status-badge [status]="p.status" [map]="PROJECT_STATUS"
  appearance="outline" />

<!-- 純文字 Plain：空間很小、或不需要強調時。不在對映表裡的值：直接給 tone -->
<app-status-badge status="未指派" tone="none"
  appearance="plain" [showIndicator]="false" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `status` | `string` | `—（必填）` | 狀態文字，也是查對映表的 key |
| `map` | `Record<string, StatusTone>` | `{}` | 狀態對色調的對映表，集中在 core/dictionaries.ts |
| `tone` | `'plan' | 'active' | 'pause' | 'closed' | 'danger' | 'none' | null` | `null` | 直接指定色調；不在對映表裡的值才用 |
| `label` | `string | null` | `null` | 顯示文字跟 status 不同時才給 |
| `appearance` | `'filled' | 'outline' | 'plain'` | `'filled'` | 外觀 |
| `showIndicator` | `boolean` | `true` | 前面的圓點 |

---

## 追蹤星號（star-toggle）

追蹤或取消追蹤，點了立即生效。

- 實作來源（Angular 參考）：app-star-toggle・shared/components/star-toggle.ts
- 使用時機：追蹤專案、案件
- 不要用：評分：這不是評分元件
- 狀態：Unfollowed、Followed
- 無障礙：aria-pressed，標籤寫「追蹤」

### HTML 結構（class 對應 components.css）
```html
<div class="body c">
        <div class="starb"><svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"></path></svg><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="sub"><span class="roll"><span>未追蹤</span></span></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 未追蹤 Off：點一下追蹤 -->
<app-star-toggle [(on)]="starred" label="追蹤案件" />

<!-- 已追蹤 On：填滿＋星光 -->
<!-- aria-pressed 表示是否已追蹤 -->
```

---

## 圖示（icon）

共用 24×24 圖示造型，提供 Outline／Filled／Duotone 三種樣式；不適合填色的圖示保留線條呈現。

- 實作來源（Angular 參考）：app-icon・shared/components/icon.ts
- 使用時機：按鈕、選單、頁籤、提示框、工具列的圖示
- 不要用：說明流程或情境的插圖：改用插圖；元件縮圖：用元件示意圖
- 狀態：Outline、Filled、Duotone
- 無障礙：圖示一律 aria-hidden；只有圖示的按鈕要有 aria-label，例：「刪除」

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="icg" role="list" aria-label="圖示庫"><span role="listitem" title="搜尋" aria-label="搜尋"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="search" data-form="outline" data-ic-preserve="true"><g></g><circle cx="10.25" cy="10.25" r="6.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle><path d="M15.25 15.25L20.5 20.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="關閉" aria-label="關閉"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="x" data-form="outline" data-ic-preserve="true"><g></g><path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="完成" aria-label="完成"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="check" data-form="outline" data-ic-preserve="true"><g></g><path d="M5 12.25L9.5 16.5L19.25 6.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="新增" aria-label="新增"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="plus" data-form="outline" data-ic-preserve="true"><g></g><path d="M12 4.75V19.25M4.75 12H19.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="展開" aria-label="展開"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="chevron-down" data-form="outline" data-ic-preserve="true"><g></g><path d="M6.25 9.25L12 15L17.75 9.25" transform="rotate(0 12 12)" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="刪除" aria-label="刪除"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="trash" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 8.25H18.75V18.5Q18.75 20.5 16.75 20.5H7.25Q5.25 20.5 5.25 18.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M4.25 5.75H19.75M9 5.75V3.5H15V5.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M9.5 11.5V17M14.5 11.5V17" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="編輯" aria-label="編輯"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="edit" data-form="outline" data-ic-preserve="true"><g><path d="M4.25 16.25L15.75 4.75Q16.75 3.75 17.75 4.75L19.25 6.25Q20.25 7.25 19.25 8.25L7.75 19.75L3.75 20.25Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M14.25 7.25L16.75 9.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="複製" aria-label="複製"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="copy" data-form="outline" data-ic-preserve="true"><g><rect x="8" y="8" width="12.25" height="12.75" rx="1.75" ry="1.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M15.25 5.25V4.75Q15.25 3 13.5 3H5Q3 3 3 5V13.5Q3 15.25 4.75 15.25H5.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="連結" aria-label="連結"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="link" data-form="outline" data-ic-preserve="true"><g></g><path d="M9.25 7.25L11 5.5A5 5 0 0 1 18.5 12L16.75 13.75M7.25 9.25L5.5 11A5 5 0 0 0 13 18.5L14.75 16.75M8.75 15.25L15.25 8.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="下載" aria-label="下載"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="download" data-form="outline" data-ic-preserve="true"><g></g><path d="M12 3.75V14.75M7.5 10.25L12 14.75L16.5 10.25M4.25 16.75V18.75Q4.25 20.5 6 20.5H18Q19.75 20.5 19.75 18.75V16.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="重設" aria-label="重設"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="refresh" data-form="outline" data-ic-preserve="true"><g></g><path d="M4.75 9.75A7.75 7.75 0 1 1 5 16.75M4.75 4.5V9.75H10" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="更多" aria-label="更多"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="dots" data-form="outline" data-ic-preserve="true"><g></g><circle cx="5.25" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle><circle cx="12" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle><circle cx="18.75" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="說明" aria-label="說明"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="info" data-form="outline" data-ic-preserve="true"><g><circle cx="12" cy="12" r="8.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M12 10.75V16.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="7.5" r="0.8" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="成功" aria-label="成功"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="ok" data-form="outline" data-ic-preserve="true"><g><circle cx="12" cy="12" r="8.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M7.75 12.25L10.5 15L16.5 9" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="注意" aria-label="注意"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="warn" data-form="outline" data-ic-preserve="true"><g><path d="M10.25 4.5Q12 1.5 13.75 4.5L21 17.5Q22.5 20 19.5 20H4.5Q1.5 20 3 17.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M12 9.25V13.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="17" r="0.85" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="鎖定" aria-label="鎖定"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="lock" data-form="outline" data-ic-preserve="true"><g><rect x="5" y="10.5" width="14" height="10" rx="2.25" ry="2.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M8 10.5V7.25A4 4 0 0 1 16 7.25V10.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="14.25" r="0.85" style="fill:currentColor;stroke:none"></circle><path d="M12 15V17" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(0.6666666666666666 * var(--icp-sw,1.8))"></path></svg></span><span role="listitem" title="首頁" aria-label="首頁"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="home" data-form="outline" data-ic-preserve="true"><g><path d="M3.75 10.75L10.75 4.5Q12 3.5 13.25 4.5L20.25 10.75V18.5Q20.25 20.5 18.25 20.5H14.5V14.75H9.5V20.5H5.75Q3.75 20.5 3.75 18.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g></svg></span><span role="listitem" title="案件" aria-label="案件"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="cases" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 5.5H8V3.5H13V5.5H18.75Q20.75 5.5 20.75 7.5V18.5Q20.75 20.5 18.75 20.5H5.25Q3.25 20.5 3.25 18.5V7.5Q3.25 5.5 5.25 5.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M7.25 9.25V16.75M11.25 10H16.75M11.25 14H15.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="工單" aria-label="工單"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="dispatch" data-form="outline" data-ic-preserve="true"><g><path d="M7 3.5H16.5Q18.5 3.5 18.5 5.5V8.5H15.5Q13 8.5 13 11.5Q13 14.5 15.5 14.5H18.5V18.5Q18.5 20.5 16.5 20.5H7Q5 20.5 5 18.5V5.5Q5 3.5 7 3.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.25 7H11M8.25 17H11" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M16 11.5H21.75M19.25 9L21.75 11.5L19.25 14" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="專案" aria-label="專案"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="folder" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 4.5H9.5L12 7H18.75Q20.75 7 20.75 9V18.5Q20.75 20.5 18.75 20.5H5.25Q3.25 20.5 3.25 18.5V6.5Q3.25 4.5 5.25 4.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.85 14H10.65M13.35 14H15.15" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(0.6111111111111112 * var(--icp-sw,1.8))"></path><circle cx="7.5" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle><circle cx="12" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle><circle cx="16.5" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="報表" aria-label="報表"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="docs" data-form="outline" data-ic-preserve="true"><g><path d="M7 3.5H17Q19 3.5 19 5.5V18.5Q19 20.5 17 20.5H7Q5 20.5 5 18.5V5.5Q5 3.5 7 3.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.5 7.5H15.5M9 16V12.5M14.5 16V10.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="績效" aria-label="績效"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="chart" data-form="outline" data-ic-preserve="true"><g><circle cx="18.5" cy="6.5" r="2.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M4.5 15.5L9 11L12.5 13L16.75 8.25M4 20H20" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="日期" aria-label="日期"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="calendar" data-form="outline" data-ic-preserve="true"><g><rect x="3.5" y="5.25" width="17" height="15.25" rx="2" ry="2" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M8 3.25V7M16 3.25V7" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M4.75 10H19.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="8.25" cy="14.5" r="1" style="fill:currentColor;stroke:none"></circle><circle cx="14.75" cy="14.5" r="1" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="AI" aria-label="AI"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="ai" data-form="outline" data-ic-preserve="true"><g><path d="M10.5 3L12.5 8L17.5 10L12.5 12L10.5 17L8.5 12L3.5 10L8.5 8Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="18.5" cy="18.5" r="2" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g></svg></span></div><button type="button" class="icg-all">查看全部圖示</button></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 整套圖示：共用固定造型；點一下複製 Outline SVG（線寬 2、currentColor） -->
<app-icon name="search" />
```

---

## 統計卡（stat-row）

一列重點數字，數字變動時滾動更新。

- 實作來源（Angular 參考）：app-stat-row・shared/components/stat-row.ts
- 使用時機：報表、總覽頁的 KPI
- 不要用：超過 4 個數字：分組或改用表格
- 狀態：Count up、Increase、Decrease
- 無障礙：數字與單位要一起念

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="stats">
        <div class="stat hot"><span>進行中案件</span><b class="num">42</b><small>件</small></div>
        <div class="stat"><span>本週工時</span><b class="num">316</b><small>小時</small></div>
        <div class="stat"><span>逾期工單</span><b class="num">7</b><small>件</small></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 三個指標：第一個是重點數字（主色） -->
<app-stat-row [items]="stats" />
```

---

## 分段統計條（segmented-bar）

一條橫條呈現各狀態的比例，下方附圖例與數量。

- 實作來源（Angular 參考）：app-segmented-bar・shared/components/segmented-bar.ts
- 使用時機：工單狀態分布
- 不要用：分類超過 5 個：改用長條圖
- 狀態：Resize、Hover
- 無障礙：圖例數字要能讀，不只看顏色

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="sb">
        <div class="sb-h"><b class="num">128</b><span>件工單</span></div>
        <div class="sb-b"><i style="--c: var(--g2); --f: 43;"></i><i style="--c: var(--warn); --f: 18;"></i><i style="--c: var(--success); --f: 55;"></i><i style="--c: var(--line-strong); --f: 12;"></i></div>
        <div class="sb-l"><span><i style="--c:var(--g2)"></i>進行中<b class="num">43</b></span><span><i style="--c:var(--warn)"></i>待審核<b class="num">18</b></span><span><i style="--c:var(--success)"></i>已完成<b class="num">55</b></span><span><i style="--c:var(--line-strong)"></i>未開始<b class="num">12</b></span></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 四個狀態：總數＋比例條＋圖例數字 -->
<app-segmented-bar [segments]="segments" unit="件工單" />
```

---

## 流程步驟（stepper）

流程階段：完成打勾、目前加框、未開始虛線。

- 實作來源（Angular 參考）：app-stepper・shared/components/stepper.ts
- 使用時機：案件、工單的處理階段
- 不要用：可任意跳的步驟：用頁籤
- 狀態：Done、Current、Upcoming
- 無障礙：目前階段 aria-current=step

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="fl"><div class="fs done"><p><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg>待指派</p><small><span class="roll" data-v="11-04 完成"><span>11-04 完成</span></span></small></div><div class="fs cur"><p><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg>處理中</p><small><span class="roll" data-v="李小美・進行中"><span>李小美・進行中</span></span></small></div><div class="fs todo"><p><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg>待審核</p><small><span class="roll"><span>未開始</span></span></small></div><div class="fs todo"><p><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg>已結案</p><small><span class="roll"><span>未開始</span></span></small></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：完成打勾、目前加框、未開始虛線 -->
<app-stepper [steps]="stages" [current]="1"
  aria-label="案件階段" />

<!-- 最後階段 Last：前面都完成，目前在最後一步 -->
<app-stepper [steps]="stages" [current]="3" />
```

---

## 核取方塊（checkbox）

多選、要按儲存才生效；全選有半選狀態。

- 實作來源（Angular 參考）：hlm-checkbox・input[type=checkbox]
- 使用時機：批次選取、表單多選
- 不要用：立即生效的開關：用開關
- 狀態：Unchecked、Checked、Indeterminate、Disabled
- 無障礙：原生 checkbox，半選用 indeterminate

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="cks"><div class="ck all some"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>全選</span></div><div class="ck on"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>官網改版</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>會員系統升級</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>報表模組</span></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 單一 Single：點標籤也能勾 -->
<label class="inline-flex min-h-ctl-sm items-center gap-2">
  <input type="checkbox" class="accent-cc-primary size-4"
         [checked]="notify()"
         (change)="notify.set($any($event.target).checked)" />
  同步通知負責人
</label>

<!-- 全選 Select all：部分選取時顯示半選。部分選取：indeterminate；讀屏念「部分勾選」 -->
<input type="checkbox" class="accent-cc-primary size-4"
       aria-label="全選"
       [checked]="allChecked()" [indeterminate]="someChecked()"
       (change)="toggleAll()" />
```

---

## 單選清單（radio-group）

從少數互斥選項選一個，選項都看得到。

- 實作來源（Angular 參考）：hlm-radio-group・shared/ui/radio-group
- 使用時機：2–5 個選項、需要比較說明時
- 不要用：選項很多：用下拉
- 狀態：Selected、Hover、Disabled
- 無障礙：role=radiogroup，方向鍵切換

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="rads">
        <div class="rad on"><i></i>依部門</div><div class="rad"><i></i>依專案</div><div class="rad"><i></i>依成員</div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 清單 List：選項短、不需說明 -->
<div role="radiogroup" aria-label="分組方式">
  @for (o of groups; track o) {
    <label class="flex min-h-ctl-sm items-center gap-2">
      <input type="radio" name="groupBy" class="accent-cc-primary size-4"
             [checked]="groupBy() === o" (change)="groupBy.set(o)" />
      {{ o }}
    </label>
  }
</div>

<!-- 帶說明 With description：選項要比較差異時。選項附說明：整張卡可點，方向鍵切換 -->
<div role="radiogroup" aria-labelledby="dep-mode-label">
  @for (t of types; track t) {
    <button type="button" role="radio"
            [attr.aria-checked]="type() === t"
            [attr.tabindex]="type() === t ? 0 : -1"
            (click)="setType(t)">
      <b>{{ label(t) }}</b><small>{{ hint(t) }}</small>
    </button>
  }
</div>
```

---

## 長條圖（bar-chart）

比較各類別的數量，滑過顯示數值。

- 實作來源（Angular 參考）：app-chart・shared/components/chart
- 使用時機：每週、每人完成件數
- 不要用：看趨勢：用折線圖
- 狀態：Grow、Hover、Peak
- 無障礙：提供數字表格或 aria 描述

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="bars"><div class="bar" style="--k:0"><div><i style="--h: 42%;"></i></div>一</div><div class="bar" style="--k:1"><div><i style="--h: 58%;"></i></div>二</div><div class="bar" style="--k:2"><div><i style="--h: 75%;"></i></div>三</div><div class="bar max" style="--k:3"><div><i style="--h: 96%;"></i></div>四</div><div class="bar" style="--k:4"><div><i style="--h: 64%;"></i></div>五</div><div class="bar" style="--k:5"><div><i style="--h: 30%;"></i></div>六</div><div class="bar" style="--k:6"><div><i style="--h: 22%;"></i></div>日</div></div></div>
```

---

## 圓餅圖（pie-chart）

整體的組成比例，中央顯示目前項目。

- 實作來源（Angular 參考）：app-chart・shared/components/chart
- 使用時機：各部門工時占比
- 不要用：類別超過 5 個或比例接近：用長條圖
- 狀態：Hover、Focus、Center value
- 無障礙：圖例列出數值與百分比

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="pie">
        <div class="pie-c"><svg viewBox="0 0 120 120"><defs><linearGradient id="pg0" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c1) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c1)"></stop></linearGradient><linearGradient id="pg1" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c3) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c3)"></stop></linearGradient><linearGradient id="pg2" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c2) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c2)"></stop></linearGradient><linearGradient id="pg3" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c4) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c4)"></stop></linearGradient></defs><path class="sg" fill="url(#pg0)" style="--c:var(--c1)" d="M114.98 61.50A55 55 0 0 1 20.83 98.61L31.07 89.05A41 41 0 0 0 100.97 61.50Z"></path><path class="sg" fill="url(#pg1)" style="--c:var(--c3)" d="M18.78 96.42A55 55 0 0 1 24.18 18.26L33.01 29.14A41 41 0 0 0 29.02 86.86Z"></path><path class="sg" fill="url(#pg2)" style="--c:var(--c2)" d="M26.51 16.37A55 55 0 0 1 82.67 9.89L76.55 22.49A41 41 0 0 0 35.34 27.25Z"></path><path class="sg" fill="url(#pg3)" style="--c:var(--c4)" d="M85.37 11.20A55 55 0 0 1 114.98 58.50L100.97 58.50A41 41 0 0 0 79.25 23.80Z"></path></svg><div class="pie-m"><b class="roll num"><span>820</span></b><small class="roll"><span>總工時</span></small></div></div>
        <div class="pie-l"><div class="pie-r"><i style="--c:var(--c1)"></i><span>設計部</span><b>312</b><em>38%</em></div><div class="pie-r"><i style="--c:var(--c3)"></i><span>研發部</span><b>214</b><em>26%</em></div><div class="pie-r"><i style="--c:var(--c2)"></i><span>客服部</span><b>148</b><em>18%</em></div><div class="pie-r"><i style="--c:var(--c4)"></i><span>業務部</span><b>146</b><em>18%</em></div></div>
      </div></div>
```

---

## 折線圖・案件完成數（line-chart）

看隨時間的趨勢，可疊去年虛線比較。

- 實作來源（Angular 參考）：app-chart・shared/components/chart
- 使用時機：每月完成件數
- 不要用：類別比較：用長條圖
- 狀態：Draw、Hover cursor、Legend
- 無障礙：提供重點數字摘要

### HTML 結構（class 對應 components.css）
```html
<div class="lc"><svg viewBox="0 0 714 344"><defs><linearGradient id="lgA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--c2)"></stop><stop offset=".55" style="stop-color:var(--c1)"></stop><stop offset="1" style="stop-color:var(--c3)"></stop></linearGradient><linearGradient id="lgArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c1);stop-opacity:.32"></stop><stop offset="1" style="stop-color:var(--c1);stop-opacity:0"></stop></linearGradient></defs><g class="grid"><line class="gl" x1="30" x2="702" y1="320" y2="320"></line><text x="24" y="324" text-anchor="end">0</text><line class="gl" x1="30" x2="702" y1="243" y2="243"></line><text x="24" y="247" text-anchor="end">30</text><line class="gl" x1="30" x2="702" y1="166" y2="166"></line><text x="24" y="170" text-anchor="end">60</text><line class="gl" x1="30" x2="702" y1="89" y2="89"></line><text x="24" y="93" text-anchor="end">90</text><line class="gl" x1="30" x2="702" y1="12" y2="12"></line><text x="24" y="16" text-anchor="end">120</text><text x="30" y="338" text-anchor="middle">1月</text><text x="91.0909090909091" y="338" text-anchor="middle">2月</text><text x="152.1818181818182" y="338" text-anchor="middle">3月</text><text x="213.27272727272728" y="338" text-anchor="middle">4月</text><text x="274.3636363636364" y="338" text-anchor="middle">5月</text><text x="335.45454545454544" y="338" text-anchor="middle">6月</text><text x="396.54545454545456" y="338" text-anchor="middle">7月</text><text x="457.6363636363636" y="338" text-anchor="middle">8月</text><text x="518.7272727272727" y="338" text-anchor="middle">9月</text><text x="579.8181818181819" y="338" text-anchor="middle">10月</text><text x="640.9090909090909" y="338" text-anchor="middle">11月</text><text x="702" y="338" text-anchor="middle">12月</text></g><path class="ar" d="M30,212.20000000000002 C40.99636363636364,209.428 69.09818181818181,198.18599999999998 91.0909090909091,196.79999999999998 C113.08363636363637,195.414 130.1890909090909,209.12 152.1818181818182,204.5 C174.17454545454547,199.88 191.28,178.98733333333334 213.27272727272728,171.13333333333333 C235.26545454545456,163.2793333333333 252.3709090909091,159.48066666666665 274.3636363636364,160.86666666666665 C296.35636363636365,162.25266666666664 313.46181818181816,182.52933333333334 335.45454545454544,178.83333333333334 C357.4472727272727,175.13733333333334 374.5527272727273,150.0353333333333 396.54545454545456,140.33333333333331 C418.53818181818184,130.63133333333332 435.64363636363635,125.85733333333333 457.6363636363636,124.93333333333334 C479.6290909090909,124.00933333333334 496.73454545454547,138.896 518.7272727272727,135.2 C540.72,131.504 557.8254545454546,112.71600000000002 579.8181818181819,104.40000000000002 C601.8109090909091,96.08400000000002 618.9163636363636,94.54400000000001 640.9090909090909,89 C662.9018181818182,83.45599999999999 691.0036363636364,76.372 702,73.6 L702,320 L30,320 Z" style="opacity: 0;"></path><path class="lb" d="M30,237.86666666666667 C40.99636363636364,236.48066666666668 69.09818181818181,232.93866666666665 91.0909090909091,230.16666666666666 C113.08363636363637,227.39466666666667 130.1890909090909,224.77666666666667 152.1818181818182,222.46666666666667 C174.17454545454547,220.15666666666667 191.28,220.10533333333333 213.27272727272728,217.33333333333334 C235.26545454545456,214.56133333333335 252.3709090909091,209.83866666666665 274.3636363636364,207.06666666666666 C296.35636363636365,204.29466666666667 313.46181818181816,204.70533333333333 335.45454545454544,201.93333333333334 C357.4472727272727,199.16133333333335 374.5527272727273,194.43866666666665 396.54545454545456,191.66666666666666 C418.53818181818184,188.89466666666667 435.64363636363635,188.84333333333333 457.6363636363636,186.53333333333333 C479.6290909090909,184.22333333333333 496.73454545454547,181.60533333333333 518.7272727272727,178.83333333333334 C540.72,176.06133333333335 557.8254545454546,173.90533333333332 579.8181818181819,171.13333333333333 C601.8109090909091,168.36133333333333 618.9163636363636,166.20533333333333 640.9090909090909,163.43333333333334 C662.9018181818182,160.66133333333335 691.0036363636364,157.11933333333334 702,155.73333333333335"></path><path class="la" d="M30,212.20000000000002 C40.99636363636364,209.428 69.09818181818181,198.18599999999998 91.0909090909091,196.79999999999998 C113.08363636363637,195.414 130.1890909090909,209.12 152.1818181818182,204.5 C174.17454545454547,199.88 191.28,178.98733333333334 213.27272727272728,171.13333333333333 C235.26545454545456,163.2793333333333 252.3709090909091,159.48066666666665 274.3636363636364,160.86666666666665 C296.35636363636365,162.25266666666664 313.46181818181816,182.52933333333334 335.45454545454544,178.83333333333334 C357.4472727272727,175.13733333333334 374.5527272727273,150.0353333333333 396.54545454545456,140.33333333333331 C418.53818181818184,130.63133333333332 435.64363636363635,125.85733333333333 457.6363636363636,124.93333333333334 C479.6290909090909,124.00933333333334 496.73454545454547,138.896 518.7272727272727,135.2 C540.72,131.504 557.8254545454546,112.71600000000002 579.8181818181819,104.40000000000002 C601.8109090909091,96.08400000000002 618.9163636363636,94.54400000000001 640.9090909090909,89 C662.9018181818182,83.45599999999999 691.0036363636364,76.372 702,73.6" style="stroke-dasharray: 715.859; stroke-dashoffset: 715.859;"></path></svg><i class="lc-g"></i><i class="lc-d"></i><div class="lc-t"></div></div>
```

---

## 堆疊圖（stacked-chart）

同時看總量與各狀態組成。

- 實作來源（Angular 參考）：app-chart・shared/components/chart
- 使用時機：每週各狀態件數
- 不要用：只看單一指標：用長條圖
- 狀態：Grow、Hover segment
- 無障礙：圖例與數值要能讀

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="stk"><div class="stk-c" style="--k:0"><div class="stk-p"><div class="stk-bar" style="--h: 68.18181818181817%;"><b class="roll num" data-v="30"><span>30</span></b><i style="--c: var(--c1); --f: 18;"></i><i style="--c: var(--c2); --f: 8;"></i><i style="--c: var(--c4); --f: 4;"></i></div></div><span>設計</span></div><div class="stk-c" style="--k:1"><div class="stk-p"><div class="stk-bar" style="--h: 90.9090909090909%;"><b class="roll num" data-v="40"><span>40</span></b><i style="--c: var(--c1); --f: 22;"></i><i style="--c: var(--c2); --f: 12;"></i><i style="--c: var(--c4); --f: 6;"></i></div></div><span>研發</span></div><div class="stk-c" style="--k:2"><div class="stk-p"><div class="stk-bar" style="--h: 61.36363636363637%;"><b class="roll num" data-v="27"><span>27</span></b><i style="--c: var(--c1); --f: 12;"></i><i style="--c: var(--c2); --f: 6;"></i><i style="--c: var(--c4); --f: 9;"></i></div></div><span>客服</span></div><div class="stk-c" style="--k:3"><div class="stk-p"><div class="stk-bar" style="--h: 52.27272727272727%;"><b class="roll num" data-v="23"><span>23</span></b><i style="--c: var(--c1); --f: 15;"></i><i style="--c: var(--c2); --f: 5;"></i><i style="--c: var(--c4); --f: 3;"></i></div></div><span>業務</span></div><div class="stk-c" style="--k:4"><div class="stk-p"><div class="stk-bar" style="--h: 29.545454545454547%;"><b class="roll num" data-v="13"><span>13</span></b><i style="--c: var(--c1); --f: 8;"></i><i style="--c: var(--c2); --f: 3;"></i><i style="--c: var(--c4); --f: 2;"></i></div></div><span>行政</span></div><div class="stk-c" style="--k:5"><div class="stk-p"><div class="stk-bar" style="--h: 79.54545454545455%;"><b class="roll num" data-v="35"><span>35</span></b><i style="--c: var(--c1); --f: 20;"></i><i style="--c: var(--c2); --f: 10;"></i><i style="--c: var(--c4); --f: 5;"></i></div></div><span>資訊</span></div></div></div>
```

---

## 電力潮流圖（power-flow）

節點與線路：彗星光表示流向、線寬表示流量、顏色表示負載率；線上標潮流 MW，節點標 P／Q 與母線電壓，越限加圖示，右上角彙總頻率、過載與電壓越限。

- 實作來源（Angular 參考）：app-power-flow・shared/components/chart
- 使用時機：電網、配電、能源監控的流向與負載；要一眼看出哪條線路快滿載
- 不要用：看隨時間的趨勢：用折線圖；比較各類別數量：用長條圖；節點超過 8 個：改用表格列出線路與負載
- 狀態：Flow、Warn、Overload、Voltage violation、Idle line、Hover wire、Hover node
- 無障礙：外層 role="img"，aria-label 寫出每條線的起訖與負載；不只靠顏色：過載另標文字，提示框寫出起訖與負載；減少動態效果時不流動，流向由左到右排列與讀屏摘要表示；附一份線路與負載的數值表格

### HTML 結構（class 對應 components.css）
```html
<div class="pf run" role="img" aria-label="電力潮流：發電廠到變電站 94 MW、負載 52%（正常）；變電站到工業區 44 MW、負載 55%（正常）；變電站到住宅區 50 MW、負載 66%（正常）。母線電壓：發電廠 1.02 pu、儲能 1.00 pu、變電站 1.01 pu、工業區 1.00 pu、住宅區 0.99 pu。過載 0、電壓越限 0"><svg aria-hidden="true" viewBox="0 0 574 344"><g class="pf-w ok" style="--sw: 3.58px;"><path class="g" d="M142,75.68 C179.5,75.68 179.5,172 217,172"></path><path class="c" d="M142,75.68 C179.5,75.68 179.5,172 217,172"></path><path class="k" d="M142,75.68 C179.5,75.68 179.5,172 217,172" style="stroke-dasharray: 46, 175.227; stroke-dashoffset: 41.1521;"></path><path class="kh" d="M142,75.68 C179.5,75.68 179.5,172 217,172" style="stroke-dasharray: 10, 175.227; stroke-dashoffset: 5.15206;"></path><circle class="pt" r="4" cx="142" cy="75.68"></circle><circle class="pt" r="4" cx="217" cy="172"></circle><path class="h" d="M142,75.68 C179.5,75.68 179.5,172 217,172"></path></g><g class="pf-w ok" style="--sw: 2.48px;"><path class="g" d="M357,172 C394.5,172 394.5,75.68 432,75.68"></path><path class="c" d="M357,172 C394.5,172 394.5,75.68 432,75.68"></path><path class="k" d="M357,172 C394.5,172 394.5,75.68 432,75.68" style="stroke-dasharray: 46, 175.227; stroke-dashoffset: -129.227;"></path><path class="kh" d="M357,172 C394.5,172 394.5,75.68 432,75.68" style="stroke-dasharray: 10, 175.227; stroke-dashoffset: -165.227;"></path><circle class="pt" r="4" cx="357" cy="172"></circle><circle class="pt" r="4" cx="432" cy="75.68"></circle><path class="h" d="M357,172 C394.5,172 394.5,75.68 432,75.68"></path></g><g class="pf-w ok" style="--sw: 2.60px;"><path class="g" d="M357,172 C394.5,172 394.5,275.2 432,275.2"></path><path class="c" d="M357,172 C394.5,172 394.5,275.2 432,275.2"></path><path class="k" d="M357,172 C394.5,172 394.5,275.2 432,275.2" style="stroke-dasharray: 46, 180.973; stroke-dashoffset: -134.973;"></path><path class="kh" d="M357,172 C394.5,172 394.5,275.2 432,275.2" style="stroke-dasharray: 10, 180.973; stroke-dashoffset: -170.973;"></path><circle class="pt" r="4" cx="357" cy="172"></circle><circle class="pt" r="4" cx="432" cy="275.2"></circle><path class="h" d="M357,172 C394.5,172 394.5,275.2 432,275.2"></path></g><g class="pf-w off ok" style="--sw: 1.50px;"><path class="g" d="M142,275.2 C287,275.2 287,275.2 432,275.2"></path><path class="c" d="M142,275.2 C287,275.2 287,275.2 432,275.2"></path><path class="k" d="M142,275.2 C287,275.2 287,275.2 432,275.2" style="stroke-dasharray: 46, 336; stroke-dashoffset: -290;"></path><path class="kh" d="M142,275.2 C287,275.2 287,275.2 432,275.2" style="stroke-dasharray: 10, 336; stroke-dashoffset: -326;"></path><circle class="pt" r="4" cx="142" cy="275.2"></circle><circle class="pt" r="4" cx="432" cy="275.2"></circle><path class="h" d="M142,275.2 C287,275.2 287,275.2 432,275.2"></path></g></svg><div class="pf-s" data-h="&lt;span&gt;60.00 Hz&lt;/span&gt;&lt;span class=&quot;&quot;&gt;過載 0&lt;/span&gt;&lt;span class=&quot;&quot;&gt;電壓越限 0&lt;/span&gt;&lt;span&gt;15:40:44&lt;/span&gt;"><span>60.00 Hz</span><span class="">過載 0</span><span class="">電壓越限 0</span><span>15:40:44</span></div><div class="pf-t"></div><div class="pf-n" data-n="gen" style="transform: translate(2px, 33.18px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"></path></svg></b><span>發電廠</span><small class="pq num">94 MW／21 MVar</small><small class="v num ok" data-h="351.9 kV・1.02 pu">351.9 kV・1.02 pu</small><i></i></div><div class="pf-n" data-n="sto" style="transform: translate(2px, 232.7px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M4 6h13a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Zm2 3v6h2V9H6Zm5 0v6h2V9h-2Z"></path><rect x="21" y="9" width="2" height="6" rx="1"></rect></svg></b><span>儲能</span><small class="pq num">待命</small><small class="v num ok" data-h="22.8 kV・1.00 pu">22.8 kV・1.00 pu</small><i></i></div><div class="pf-n" data-n="sub" style="transform: translate(217px, 138.5px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="8" rx="2"></rect><rect x="2" y="14" width="8" height="8" rx="2"></rect><rect x="14" y="14" width="8" height="8" rx="2"></rect><path d="M11 9h2v2h6v4h-2v-2H7v2H5v-4h6Z"></path></svg></b><span>變電站</span><small class="pq num"></small><small class="v num ok" data-h="162.5 kV・1.01 pu">162.5 kV・1.01 pu</small><i style="--wc: var(--success);"></i></div><div class="pf-n" data-n="ind" style="transform: translate(432px, 33.18px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3 21V11l5 3v-3l5 3V7l8 4v10H3Zm3-4v2h3v-2H6Zm5 0v2h3v-2h-3Zm5 0v2h3v-2h-3Z"></path></svg></b><span>工業區</span><small class="pq num">44 MW／14 MVar</small><small class="v num ok" data-h="161.1 kV・1.00 pu">161.1 kV・1.00 pu</small><i></i></div><div class="pf-n" data-n="res" style="transform: translate(432px, 232.7px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 10 9-1.4 1.5L19 11v10h-5v-6h-4v6H5V11l-1.6 1.5L2 11Z"></path></svg></b><span>住宅區</span><small class="pq num">49 MW／15 MVar</small><small class="v num ok" data-h="159.0 kV・0.99 pu">159.0 kV・0.99 pu</small><i style="--wc: var(--success);"></i></div><span class="pf-l ok" data-h="94 MW" style="transform: translate(154.5px, 114.84px);">94 MW</span><span class="pf-l ok" data-h="44 MW" style="transform: translate(369.5px, 114.84px);">44 MW</span><span class="pf-l ok" data-h="50 MW" style="transform: translate(369.5px, 214.6px);">50 MW</span><span class="pf-l off" data-h="" style="transform: translate(280px, 275.2px);"></span></div>
```

---

## 熱度表（heatmap）

人×時間的矩陣，用深淺看高低。

- 實作來源（Angular 參考）：reports/member-performance
- 使用時機：成員每週達成率
- 不要用：精確數字比較：用表格
- 狀態：Scale (5 levels)、Hover row／column
- 無障礙：格子內要有數字

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ht"><span></span><span>W40</span><span>W41</span><span>W42</span><span>W43</span><span>W44</span><span>W45</span><span>W46</span><span>W47</span><b>李小美</b><span class="hc" style="--v: 50.00;">50</span><span class="hc hi" style="--v: 80.00;">80</span><span class="hc hi" style="--v: 92.00;">92</span><span class="hc hi" style="--v: 78.00;">78</span><span class="hc" style="--v: 48.00;">48</span><span class="hc" style="--v: 18.00;">18</span><span class="hc" style="--v: 8.00;">8</span><span class="hc" style="--v: 23.00;">23</span><b>陳大文</b><span class="hc hi" style="--v: 92.00;">92</span><span class="hc hi" style="--v: 75.00;">75</span><span class="hc" style="--v: 43.00;">43</span><span class="hc" style="--v: 16.00;">16</span><span class="hc" style="--v: 9.00;">9</span><span class="hc" style="--v: 27.00;">27</span><span class="hc" style="--v: 59.00;">59</span><span class="hc hi" style="--v: 86.00;">86</span><b>林小華</b><span class="hc" style="--v: 39.00;">39</span><span class="hc" style="--v: 13.00;">13</span><span class="hc" style="--v: 10.00;">10</span><span class="hc" style="--v: 30.00;">30</span><span class="hc" style="--v: 63.00;">63</span><span class="hc hi" style="--v: 88.00;">88</span><span class="hc hi" style="--v: 90.00;">90</span><span class="hc" style="--v: 67.00;">67</span><b>張大同</b><span class="hc" style="--v: 11.00;">11</span><span class="hc" style="--v: 34.00;">34</span><span class="hc" style="--v: 67.00;">67</span><span class="hc hi" style="--v: 89.00;">89</span><span class="hc hi" style="--v: 88.00;">88</span><span class="hc" style="--v: 63.00;">63</span><span class="hc" style="--v: 31.00;">31</span><span class="hc" style="--v: 10.00;">10</span></div></div>
```

---

## 圖示（icon）

共用 24×24 圖示造型，提供 Outline／Filled／Duotone 三種樣式；不適合填色的圖示保留線條呈現。

- 實作來源（Angular 參考）：app-icon・shared/components/icon.ts
- 使用時機：按鈕、選單、頁籤、提示框、工具列的圖示
- 不要用：說明流程或情境的插圖：改用插圖；元件縮圖：用元件示意圖
- 狀態：Outline、Filled、Duotone
- 無障礙：圖示一律 aria-hidden；只有圖示的按鈕要有 aria-label，例：「刪除」

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="icg" role="list" aria-label="圖示庫"><span role="listitem" title="搜尋" aria-label="搜尋"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="search" data-form="outline" data-ic-preserve="true"><g></g><circle cx="10.25" cy="10.25" r="6.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle><path d="M15.25 15.25L20.5 20.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="關閉" aria-label="關閉"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="x" data-form="outline" data-ic-preserve="true"><g></g><path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="完成" aria-label="完成"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="check" data-form="outline" data-ic-preserve="true"><g></g><path d="M5 12.25L9.5 16.5L19.25 6.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="新增" aria-label="新增"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="plus" data-form="outline" data-ic-preserve="true"><g></g><path d="M12 4.75V19.25M4.75 12H19.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="展開" aria-label="展開"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="chevron-down" data-form="outline" data-ic-preserve="true"><g></g><path d="M6.25 9.25L12 15L17.75 9.25" transform="rotate(0 12 12)" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="刪除" aria-label="刪除"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="trash" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 8.25H18.75V18.5Q18.75 20.5 16.75 20.5H7.25Q5.25 20.5 5.25 18.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M4.25 5.75H19.75M9 5.75V3.5H15V5.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M9.5 11.5V17M14.5 11.5V17" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="編輯" aria-label="編輯"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="edit" data-form="outline" data-ic-preserve="true"><g><path d="M4.25 16.25L15.75 4.75Q16.75 3.75 17.75 4.75L19.25 6.25Q20.25 7.25 19.25 8.25L7.75 19.75L3.75 20.25Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M14.25 7.25L16.75 9.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="複製" aria-label="複製"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="copy" data-form="outline" data-ic-preserve="true"><g><rect x="8" y="8" width="12.25" height="12.75" rx="1.75" ry="1.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M15.25 5.25V4.75Q15.25 3 13.5 3H5Q3 3 3 5V13.5Q3 15.25 4.75 15.25H5.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="連結" aria-label="連結"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="link" data-form="outline" data-ic-preserve="true"><g></g><path d="M9.25 7.25L11 5.5A5 5 0 0 1 18.5 12L16.75 13.75M7.25 9.25L5.5 11A5 5 0 0 0 13 18.5L14.75 16.75M8.75 15.25L15.25 8.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="下載" aria-label="下載"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="download" data-form="outline" data-ic-preserve="true"><g></g><path d="M12 3.75V14.75M7.5 10.25L12 14.75L16.5 10.25M4.25 16.75V18.75Q4.25 20.5 6 20.5H18Q19.75 20.5 19.75 18.75V16.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="重設" aria-label="重設"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="refresh" data-form="outline" data-ic-preserve="true"><g></g><path d="M4.75 9.75A7.75 7.75 0 1 1 5 16.75M4.75 4.5V9.75H10" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="更多" aria-label="更多"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="dots" data-form="outline" data-ic-preserve="true"><g></g><circle cx="5.25" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle><circle cx="12" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle><circle cx="18.75" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="說明" aria-label="說明"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="info" data-form="outline" data-ic-preserve="true"><g><circle cx="12" cy="12" r="8.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M12 10.75V16.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="7.5" r="0.8" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="成功" aria-label="成功"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="ok" data-form="outline" data-ic-preserve="true"><g><circle cx="12" cy="12" r="8.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M7.75 12.25L10.5 15L16.5 9" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="注意" aria-label="注意"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="warn" data-form="outline" data-ic-preserve="true"><g><path d="M10.25 4.5Q12 1.5 13.75 4.5L21 17.5Q22.5 20 19.5 20H4.5Q1.5 20 3 17.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M12 9.25V13.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="17" r="0.85" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="鎖定" aria-label="鎖定"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="lock" data-form="outline" data-ic-preserve="true"><g><rect x="5" y="10.5" width="14" height="10" rx="2.25" ry="2.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M8 10.5V7.25A4 4 0 0 1 16 7.25V10.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="14.25" r="0.85" style="fill:currentColor;stroke:none"></circle><path d="M12 15V17" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(0.6666666666666666 * var(--icp-sw,1.8))"></path></svg></span><span role="listitem" title="首頁" aria-label="首頁"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="home" data-form="outline" data-ic-preserve="true"><g><path d="M3.75 10.75L10.75 4.5Q12 3.5 13.25 4.5L20.25 10.75V18.5Q20.25 20.5 18.25 20.5H14.5V14.75H9.5V20.5H5.75Q3.75 20.5 3.75 18.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g></svg></span><span role="listitem" title="案件" aria-label="案件"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="cases" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 5.5H8V3.5H13V5.5H18.75Q20.75 5.5 20.75 7.5V18.5Q20.75 20.5 18.75 20.5H5.25Q3.25 20.5 3.25 18.5V7.5Q3.25 5.5 5.25 5.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M7.25 9.25V16.75M11.25 10H16.75M11.25 14H15.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="工單" aria-label="工單"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="dispatch" data-form="outline" data-ic-preserve="true"><g><path d="M7 3.5H16.5Q18.5 3.5 18.5 5.5V8.5H15.5Q13 8.5 13 11.5Q13 14.5 15.5 14.5H18.5V18.5Q18.5 20.5 16.5 20.5H7Q5 20.5 5 18.5V5.5Q5 3.5 7 3.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.25 7H11M8.25 17H11" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M16 11.5H21.75M19.25 9L21.75 11.5L19.25 14" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="專案" aria-label="專案"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="folder" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 4.5H9.5L12 7H18.75Q20.75 7 20.75 9V18.5Q20.75 20.5 18.75 20.5H5.25Q3.25 20.5 3.25 18.5V6.5Q3.25 4.5 5.25 4.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.85 14H10.65M13.35 14H15.15" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(0.6111111111111112 * var(--icp-sw,1.8))"></path><circle cx="7.5" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle><circle cx="12" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle><circle cx="16.5" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="報表" aria-label="報表"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="docs" data-form="outline" data-ic-preserve="true"><g><path d="M7 3.5H17Q19 3.5 19 5.5V18.5Q19 20.5 17 20.5H7Q5 20.5 5 18.5V5.5Q5 3.5 7 3.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.5 7.5H15.5M9 16V12.5M14.5 16V10.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="績效" aria-label="績效"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="chart" data-form="outline" data-ic-preserve="true"><g><circle cx="18.5" cy="6.5" r="2.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M4.5 15.5L9 11L12.5 13L16.75 8.25M4 20H20" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="日期" aria-label="日期"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="calendar" data-form="outline" data-ic-preserve="true"><g><rect x="3.5" y="5.25" width="17" height="15.25" rx="2" ry="2" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M8 3.25V7M16 3.25V7" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M4.75 10H19.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="8.25" cy="14.5" r="1" style="fill:currentColor;stroke:none"></circle><circle cx="14.75" cy="14.5" r="1" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="AI" aria-label="AI"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="ai" data-form="outline" data-ic-preserve="true"><g><path d="M10.5 3L12.5 8L17.5 10L12.5 12L10.5 17L8.5 12L3.5 10L8.5 8Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="18.5" cy="18.5" r="2" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g></svg></span></div><button type="button" class="icg-all">查看全部圖示</button></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 整套圖示：共用固定造型；點一下複製 Outline SVG（線寬 2、currentColor） -->
<app-icon name="search" />
```

---

## 天氣（weather）

外勤地點的現在天氣，可切換當日逐時（時間、溫度、降雨率）與當週圖表（降雨面積＋溫度折線，每天早／午／晚）。右側的高鐵車窗用 WebGL 畫出當地天氣景象，切換地點時拉窗簾換景。

- 實作來源（Angular 參考）：app-weather・shared/components/weather.ts
- 使用時機：工單、案件旁：排外勤前看現場天氣；色帶看出今天哪段時間適合出門
- 不要用：地圖、雷達、空氣品質：用專門的天氣服務；只要溫度一個數字：用標籤
- 狀態：OK、Warn、Danger；景象：晴、多雲、雨、高溫、低溫、颱風
- 無障礙：逐時每格、當週圖表都有完整文字說明；當日／當週用 tablist／tab；車窗是裝飾（aria-hidden），減少動態時停止移動

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="wx"><div class="wx-top"><div class="wx-pick"><button type="button" class="wx-site" aria-haspopup="listbox" aria-expanded="false" aria-label="外勤地點：變電站 A，台中市西屯區"><svg viewBox="0 0 24 24" aria-hidden="true" class="icx icx-c"><defs><mask id="icm27a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="10" r="2.3" class="icx-kc"></circle></mask><mask id="icm27b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"></path></g><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" class="icx-o icx-b"></path><circle cx="12" cy="10" r="2.3" class="icx-o icx-d"></circle><g class="icx-rim"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"></path></g><g class="icx-fl icx-sol" mask="url(#icm27a)"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"></path></g><g class="icx-fl icx-lin" mask="url(#icm27b)"></g></svg><span>變電站 A</span><small>台中市西屯區</small><svg viewBox="0 0 24 24" aria-hidden="true" class="icx"><path d="M7 10l5 5 5-5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M7 10l5 5 5-5"></path></g></svg></button>
        <div class="wx-menu" role="listbox" aria-label="外勤地點" hidden=""><button type="button" role="option" data-i="0" aria-selected="true"><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><span>變電站 A</span><small>台中市西屯區</small></button><button type="button" role="option" data-i="1" aria-selected="false"><svg class="wxi" data-k="cloud" viewBox="0 0 24 24" aria-hidden="true"><path class="cl" d="M7 19h10.2a4.3 4.3 0 0 0 .5-8.57A6.2 6.2 0 0 0 5.9 11.6 3.75 3.75 0 0 0 7 19z"></path></svg><span>辦公室 E</span><small>台北市信義區</small></button><button type="button" role="option" data-i="2" aria-selected="false"><svg class="wxi" data-k="rain" viewBox="0 0 24 24" aria-hidden="true"><path class="cl" d="M7 15h10.2a4.1 4.1 0 0 0 .5-8.17A6 6 0 0 0 5.9 7.9 3.6 3.6 0 0 0 7 15z"></path><path class="dr" d="M8.6 17.6l-.9 2.6M12.6 17.6l-.9 2.6M16.6 17.6l-.9 2.6"></path></svg><span>機房 B</span><small>新北市板橋區</small></button><button type="button" role="option" data-i="3" aria-selected="false"><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><span>基地台 C</span><small>高雄市楠梓區</small></button><button type="button" role="option" data-i="4" aria-selected="false"><svg class="wxi" data-k="cloud" viewBox="0 0 24 24" aria-hidden="true"><path class="cl" d="M7 19h10.2a4.3 4.3 0 0 0 .5-8.57A6.2 6.2 0 0 0 5.9 11.6 3.75 3.75 0 0 0 7 19z"></path></svg><span>中繼站 D</span><small>南投縣仁愛鄉（合歡山）</small></button><button type="button" role="option" data-i="5" aria-selected="false"><svg class="wxi" data-k="typhoon" viewBox="0 0 24 24" aria-hidden="true"><path class="ty" fill-rule="evenodd" d="M12 7.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zm0 2.6a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"></path><path class="ty" d="M15.2 3.4C9.6 2.2 4.6 5.4 3.8 11.2l2.6-.2C7.3 7.6 10 5.7 13.4 5.9z"></path><path class="ty" d="M8.8 20.6c5.6 1.2 10.6-2 11.4-7.8l-2.6.2c-.9 3.4-3.6 5.3-7 5.1z"></path></svg><span>港區站 F</span><small>基隆市中正區</small></button></div></div><small class="wx-upd">10:00 更新</small></div><div class="wx-now" role="group" aria-label="變電站 A，現在 晴，28 度，最高 31 度、最低 22 度"><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><b class="num" aria-hidden="true">28</b><span aria-hidden="true">°C</span>
      <div class="wx-ns" aria-hidden="true"><b>晴</b><span>高 31° · 低 22°</span></div></div><div class="wx-tabs" role="tablist" aria-label="時段"><button type="button" role="tab" data-v="day" aria-selected="true">當日</button><button type="button" role="tab" data-v="week" aria-selected="false">當週</button></div><p class="wx-sum">今天降雨機率低，適合外勤</p><div class="wx-pane" role="tabpanel"><div class="wx-dc"><i class="wx-nowcol" style="--n:0" aria-hidden="true"></i>
      <div class="wx-dt" aria-hidden="true"><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span></div>
      <div class="wx-plot">
        <svg viewBox="0 0 70 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wxd1" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="65" y2="0"><stop offset="0.000" style="stop-color:color-mix(in oklab, var(--danger) 63%, var(--warn))"></stop><stop offset="0.167" style="stop-color:color-mix(in oklab, var(--danger) 75%, var(--warn))"></stop><stop offset="0.333" style="stop-color:color-mix(in oklab, var(--danger) 63%, var(--warn))"></stop><stop offset="0.500" style="stop-color:color-mix(in oklab, var(--danger) 38%, var(--warn))"></stop><stop offset="0.667" style="stop-color:color-mix(in oklab, var(--warn) 88%, var(--success))"></stop><stop offset="0.833" style="stop-color:color-mix(in oklab, var(--warn) 63%, var(--success))"></stop><stop offset="1.000" style="stop-color:color-mix(in oklab, var(--warn) 63%, var(--success))"></stop></linearGradient></defs><path fill="url(#wxd1)" fill-opacity=".14" d="M5 17.1 L15 14.0 L25 17.1 L35 23.3 L45 35.8 L55 42.0 L65 42.0 L65 58 L5 58 Z"></path><path class="tl" stroke="url(#wxd1)" d="M5 17.1 L15 14.0 L25 17.1 L35 23.3 L45 35.8 L55 42.0 L65 42.0"></path></svg>
        <b class="wx-pv" style="left:7.14%;top:28.5%;--k:0">30°</b><i class="wx-dot" style="left:7.14%;top:28.5%;--k:0;background:color-mix(in oklab, var(--danger) 63%, var(--warn))"></i><b class="wx-pv" style="left:21.43%;top:23.3%;--k:1">31°</b><i class="wx-dot" style="left:21.43%;top:23.3%;--k:1;background:color-mix(in oklab, var(--danger) 75%, var(--warn))"></i><b class="wx-pv" style="left:35.71%;top:28.5%;--k:2">30°</b><i class="wx-dot" style="left:35.71%;top:28.5%;--k:2;background:color-mix(in oklab, var(--danger) 63%, var(--warn))"></i><b class="wx-pv" style="left:50.00%;top:38.9%;--k:3">28°</b><i class="wx-dot" style="left:50.00%;top:38.9%;--k:3;background:color-mix(in oklab, var(--danger) 38%, var(--warn))"></i><b class="wx-pv" style="left:64.29%;top:59.6%;--k:4">24°</b><i class="wx-dot" style="left:64.29%;top:59.6%;--k:4;background:color-mix(in oklab, var(--warn) 88%, var(--success))"></i><b class="wx-pv" style="left:78.57%;top:70.0%;--k:5">22°</b><i class="wx-dot" style="left:78.57%;top:70.0%;--k:5;background:color-mix(in oklab, var(--warn) 63%, var(--success))"></i><b class="wx-pv" style="left:92.86%;top:70.0%;--k:6">22°</b><i class="wx-dot" style="left:92.86%;top:70.0%;--k:6;background:color-mix(in oklab, var(--warn) 63%, var(--success))"></i>
      </div>
      <div class="wx-days" role="list" aria-label="當日天氣（每 2 小時）"><span role="listitem" class="" aria-label="現在，晴，30 度，降雨機率 5%">現在</span><span role="listitem" class="" aria-label="12 時，晴，31 度，降雨機率 10%">12時</span><span role="listitem" class="" aria-label="14 時，晴，30 度，降雨機率 5%">14時</span><span role="listitem" class="" aria-label="16 時，晴，28 度，降雨機率 0%">16時</span><span role="listitem" class="" aria-label="18 時，晴，24 度，降雨機率 0%">18時</span><span role="listitem" class="" aria-label="20 時，晴，22 度，降雨機率 0%">20時</span><span role="listitem" class="" aria-label="22 時，晴，22 度，降雨機率 0%">22時</span></div></div></div><div class="wx-win" aria-hidden="true"><div class="wx-glass"><canvas width="468" height="220"></canvas><i class="wx-shade"><b></b></i></div></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 當日：現在天氣＋逐時（時間、溫度、降雨率）；現在那格淡底 -->
<app-weather [site]="site" view="day" />

<!-- 當週：降雨面積＋溫度折線，每天早／午／晚；標出每天最高溫 -->
<app-weather [site]="site" view="week" />

<!-- 精簡：不含車窗：放在工單旁 -->
<app-weather [site]="site" [window]="false" />
```

---

## 熱度表（heatmap）

人×時間的矩陣，用深淺看高低。

- 實作來源（Angular 參考）：reports/member-performance
- 使用時機：成員每週達成率
- 不要用：精確數字比較：用表格
- 狀態：Scale (5 levels)、Hover row／column
- 無障礙：格子內要有數字

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ht"><span></span><span>W40</span><span>W41</span><span>W42</span><span>W43</span><span>W44</span><span>W45</span><span>W46</span><span>W47</span><b>李小美</b><span class="hc" style="--v: 50.00;">50</span><span class="hc hi" style="--v: 80.00;">80</span><span class="hc hi" style="--v: 92.00;">92</span><span class="hc hi" style="--v: 78.00;">78</span><span class="hc" style="--v: 48.00;">48</span><span class="hc" style="--v: 18.00;">18</span><span class="hc" style="--v: 8.00;">8</span><span class="hc" style="--v: 23.00;">23</span><b>陳大文</b><span class="hc hi" style="--v: 92.00;">92</span><span class="hc hi" style="--v: 75.00;">75</span><span class="hc" style="--v: 43.00;">43</span><span class="hc" style="--v: 16.00;">16</span><span class="hc" style="--v: 9.00;">9</span><span class="hc" style="--v: 27.00;">27</span><span class="hc" style="--v: 59.00;">59</span><span class="hc hi" style="--v: 86.00;">86</span><b>林小華</b><span class="hc" style="--v: 39.00;">39</span><span class="hc" style="--v: 13.00;">13</span><span class="hc" style="--v: 10.00;">10</span><span class="hc" style="--v: 30.00;">30</span><span class="hc" style="--v: 63.00;">63</span><span class="hc hi" style="--v: 88.00;">88</span><span class="hc hi" style="--v: 90.00;">90</span><span class="hc" style="--v: 67.00;">67</span><b>張大同</b><span class="hc" style="--v: 11.00;">11</span><span class="hc" style="--v: 34.00;">34</span><span class="hc" style="--v: 67.00;">67</span><span class="hc hi" style="--v: 89.00;">89</span><span class="hc hi" style="--v: 88.00;">88</span><span class="hc" style="--v: 63.00;">63</span><span class="hc" style="--v: 31.00;">31</span><span class="hc" style="--v: 10.00;">10</span></div></div>
```

---

## 分頁（pagination）

分頁切換，顯示目前範圍。

- 實作來源（Angular 參考）：app-report-pager・shared/components/report-pager.ts
- 使用時機：報表、列表超過一頁
- 不要用：資料不多：一次顯示完
- 狀態：Current、Previous／Next、Disabled
- 無障礙：nav 加 aria-label，目前頁 aria-current

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="pg">
          <span>每頁<span class="sel">20<svg class="ic icx" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></span>筆，共 <b class="num">128</b> 筆</span>
          <nav><i style="transform: translateX(36px);"></i><span>‹</span><span class="on">1</span><span class="ell" aria-hidden="true" hidden="">…</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span class="ell" aria-hidden="true" hidden="">…</span><span>7</span><span>›</span></nav>
        </div>
        <div class="pg-s"><span class="roll num"><span>顯示第 1–20 筆</span></span></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：左邊每頁筆數與總數，右邊頁碼 -->
<app-report-pager [total]="rows().length"
  [page]="page()" [pageSize]="size()"
  (pageChange)="page.set($event)"
  (pageSizeChange)="size.set($event)" />

<!-- 頁數多 Ellipsis：頭尾固定，中間收成 …。單位不是「筆」時改 unit，例如「人」 -->
<app-report-pager [total]="members().length" unit="人"
  [page]="page()" [pageSize]="size()" [sizes]="[20, 50, 100]"
  (pageChange)="page.set($event)"
  (pageSizeChange)="size.set($event)" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `total` | `number` | `—（必填）` | 總筆數 |
| `page` | `number` | `—（必填）` | 目前頁，從 1 開始 |
| `pageSize` | `number` | `—（必填）` | 每頁筆數 |
| `sizes` | `readonly number[]` | `[20, 50]` | 每頁筆數的選項 |
| `unit` | `string` | `'筆'` | 單位，例如「人」 |
| `label` | `string` | `'分頁'` | 頁碼區的讀屏名稱 |
| `(pageChange)` | `number` | `—` | 換頁 |
| `(pageSizeChange)` | `number` | `—` | 換每頁筆數 |

---

## 檔案上傳（upload）

上傳附件，顯示進度、完成與檔案類型。

- 實作來源（Angular 參考）：app-doc-list・shared/components/doc-list.ts
- 使用時機：案件、工單附件
- 不要用：大量檔案管理：用文件頁籤
- 狀態：Drag over、Uploading、Complete、Failed
- 無障礙：進度用 progressbar；上傳結果要告知

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="up">
        <span class="up-i"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm15a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5" class="icx-ko"></path></mask><mask id="icm15b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm15a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm15b)"><path d="M14 3v5h5"></path></g></svg></span>
        <div class="up-m">
          <div class="up-r"><span class="roll nm"><span>設計規範_v3.pdf</span></span><span class="st num">0%</span></div>
          <div class="up-b"><i></i></div>
        </div>
      </div></div>
```

---

## 篩選標籤（filter-chips）

目前套用的篩選條件，可逐一移除。

- 實作來源（Angular 參考）：app-dept-chips・.cc-chip
- 使用時機：列表頁的篩選列
- 不要用：選擇條件本身：用下拉或多選
- 狀態：Added、Removed
- 無障礙：移除鈕 aria-label 寫出條件名稱

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="chips"><span class="chip">狀態：進行中<u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 6l12 12M18 6L6 18"></path></g></svg></u></span><span class="chip">設計部<u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 6l12 12M18 6L6 18"></path></g></svg></u></span><span class="chip">本月到期<u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 6l12 12M18 6L6 18"></path></g></svg></u></span></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 多個條件：目前套用的篩選，逐一移除 -->
<app-dept-chips [depts]="depts()" (changed)="depts.set($event)" />
```

---

## 時間選擇器（time-picker）

選時間，時與分可分別上下調。

- 實作來源（Angular 參考）：app-time-picker・shared/components/time-picker.ts
- 使用時機：工時起訖、提醒時間
- 不要用：只需要日期：用日期選擇
- 狀態：Open、Adjust
- 無障礙：可直接輸入，上下鍵調整

### HTML 結構（class 對應 components.css）
```html
<div class="body c"><div class="tp">
        <div class="tp-f"><span class="roll"><span>09:30</span></span><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm16a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2" class="icx-ko"></path></mask><mask id="icm16b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="8.5" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="8.5"></circle></g><circle cx="12" cy="12" r="8.5" class="icx-o icx-b"></circle><path d="M12 7.5V12l3 2" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm16a)"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-lin" mask="url(#icm16b)"><path d="M12 7.5V12l3 2"></path></g></svg></div>
        <div class="tp-c">
          <div class="tp-col"><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 15l6-6 6 6"></path></g></svg></u><span class="v"><span class="roll"><span>09</span></span></span><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></u></div>
          <b>:</b>
          <div class="tp-col"><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 15l6-6 6 6"></path></g></svg></u><span class="v"><span class="roll"><span>30</span></span></span><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></u></div>
        </div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：欄位＋時、分各自上下調 -->
<app-time-picker label="開始時間" [(value)]="start" />
```

---

## 日期選擇（date-picker）

選單一日期，附快捷（今天、明天、一週後、月底）。

- 實作來源（Angular 參考）：app-date-picker・shared/components/date-picker.ts
- 使用時機：到期日、開始日
- 不要用：選一段期間：用期間選擇
- 狀態：Hover、Open、Preset、Selected、Close
- 無障礙：月曆用方向鍵移動，Enter 選取

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="dp">
        <div class="dp-f"><span class="roll"><span>2026-11-20（五）</span></span><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm17a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 10h17M8 3v4M16 3v4" class="icx-ko"></path></mask><mask id="icm17b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="3.5" y="5" width="17" height="15" rx="2.5" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="3.5" y="5" width="17" height="15" rx="2.5"></rect></g><rect x="3.5" y="5" width="17" height="15" rx="2.5" class="icx-o icx-b"></rect><path d="M3.5 10h17M8 3v4M16 3v4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="3.5" y="5" width="17" height="15" rx="2.5"></rect></g><g class="icx-fl icx-sol" mask="url(#icm17a)"><rect x="3.5" y="5" width="17" height="15" rx="2.5"></rect></g><g class="icx-fl icx-lin" mask="url(#icm17b)"><path d="M3.5 10h17M8 3v4M16 3v4"></path></g></svg></div>
        <div class="dp-h">結束日期・預設為一週後</div>
        <div class="dp-p">
          <div class="dp-pre"><span>今天</span><span>明天</span><span class="on">一週後</span><span>月底</span></div>
          <div class="dp-c">
            <div class="dp-m"><span>2026 年 11 月</span><span><svg class="ic icx" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M15 6l-6 6 6 6"></path></g></svg><svg class="ic icx" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span></div>
            <div class="dp-g"><i class="dp-sel" style="transform: translate(182px, 93px);"></i><b>日</b><b>一</b><b>二</b><b>三</b><b>四</b><b>五</b><b>六</b><span class="off">1</span><span class="off">2</span><span class="off">3</span><span class="off">4</span><span class="off">5</span><span class="off">6</span><span class="off">7</span><span class="off">8</span><span class="off">9</span><span class="off">10</span><span class="off">11</span><span class="off">12</span><span class=" today">13</span><span class="">14</span><span class="">15</span><span class="">16</span><span class="">17</span><span class="">18</span><span class="">19</span><span class="on">20</span><span class="">21</span><span class="">22</span><span class="">23</span><span class="">24</span><span class="">25</span><span class="">26</span><span class="">27</span><span class="">28</span><span class="">29</span><span class="">30</span></div>
          </div>
        </div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 欄位 Field：值與說明；點了打開月曆 -->
<app-date-picker label="結束日期" [(value)]="due" help="預設為一週後" />

<!-- 展開 Open：左側快捷、右側月曆；選了就生效 -->
<!-- 快捷：今天、明天、一週後、月底（超出範圍的停用） -->
```

---

## 期間選擇（period-picker）

選報表期間：本月、近 30 天、近 90 天或自訂。

- 實作來源（Angular 參考）：app-period-picker・shared/components/period-picker.ts
- 使用時機：報表頁首
- 不要用：單一日期：用日期選擇
- 狀態：Preset、Custom range、Day count
- 無障礙：範圍要以文字顯示

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div><div class="ps end"><i style="width: 50px; transform: translateX(3px);"></i><span class="on">本月</span><span>近 30 天</span><span>近 90 天</span><span>自訂<svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></span></div></div>
        <div class="ps-r"><span class="roll"><span>2026-11-01 ～ 2026-11-13・共 13 天</span></span></div>
        <div class="ps-t"><i style="left: 75.4098%; width: 10.6557%;"></i><u style="left: calc(85.6557% - 1px);"></u></div>
        <div class="ps-l"><span style="left:0%">8 月</span><span style="left:25.40983606557377%">9 月</span><span style="left:50%">10 月</span><span style="left:75.40983606557377%">11 月</span></div>
      </div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：快捷期間＋範圍文字 -->
<app-period-picker [(value)]="period" />
```

---

## 成員頭像群組（avatar-group）

顯示負責人與參與者，最多 3 位，其餘收成 +N。

- 實作來源（Angular 參考）：app-people・shared/components/people.ts
- 使用時機：指派對象、成員清單
- 不要用：需要完整名單：用列表
- 狀態：Stacked、Overflow (+N)、Expanded
- 無障礙：+N 要能讀出完整名單

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ppl">
        <div class="ppl-r"><em>負責人</em><span class="av" style="--a:var(--cat1)">王</span><span class="ppl-n"><b>李小美</b><small>專案經理</small></span></div>
        <div class="ppl-r"><em>指派給</em><div class="stack"><span class="av" style="--a:var(--cat2)">陳</span><span class="av" style="--a:var(--cat4)">林</span><span class="av gone" style="--a:var(--cat3)">張</span><span class="av more gone"><span class="roll num"><span>+1</span></span></span><span class="tip"></span></div><span class="ppl-c roll"><span>共 2 位</span></span></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 標準 Default：3 位以內全部顯示 -->
<app-avatar-group [people]="assignees()" />

<!-- 超過 Overflow：最多顯示 3 位，其餘收成 +N -->
<app-avatar-group [people]="assignees()" [max]="3" />
```

---

## Toast 通知（toast）

操作結果的短暫回饋，幾秒後自動消失。

- 實作來源（Angular 參考）：hlm-toaster・core/services/toast.service.ts
- 使用時機：已儲存、已複製連結
- 不要用：需要使用者決定的事：用對話框
- 狀態：Enter、Stacked、Dismiss、Undo
- 無障礙：用 aria-live=polite

### HTML 結構（class 對應 components.css）
```html
<div class="toasts"><div class="toast-bg"><b></b><b></b><b></b></div><div class="toast ok"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm28a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm28b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6"></path></g><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6"></path></g><g class="icx-fl icx-sol" mask="url(#icm28a)"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6"></path></g><g class="icx-fl icx-lin" mask="url(#icm28b)"></g></svg><span>已儲存變更</span><em>復原</em></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 一般 Plain：只告知結果，3.2 秒消失 -->
this.toast.show('已儲存');

<!-- 附補述 Detail：補一句接下來會發生什麼 -->
this.toast.show('已送出審核', '等待 陳大文 覆核');

<!-- 可復原 Undo：可逆動作直接做，不先問；停留 5 秒（手機 8 秒） -->
// 第三個參數給函式＝顯示「復原」
this.toast.show('已移除成員', m.name, () => this.restore(m));

<!-- 自訂動作 Action：結果之後的延伸動作 -->
this.toast.show('已儲存', undefined, {
  label: '同步到 ERP', onClick: () => this.sync(),
});
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `title` | `string` | `—（必填）` | 主訊息，寫結果：「已儲存」 |
| `detail` | `string` | `—` | 補述，例如「等待 陳大文 覆核」 |
| `action` | `() => void | { label, onClick }` | `—` | 給函式＝「復原」；有動作時停留 5 秒（手機 8 秒），沒有 3.2 秒 |
| `options.id` | `string` | `—` | 同 id 就地更新同一條，連續觸發的動作才用 |

---

## 對話框（dialog）

需要確認才繼續；破壞性動作確認鈕紅底、焦點先在取消。

- 實作來源（Angular 參考）：app-confirm-dialog・shared/dialog/confirm-dialog.ts
- 使用時機：刪除、取消、送出審核
- 不要用：可復原的動作：直接做＋Toast 復原
- 狀態：Open、Focus on Cancel、Confirm、Destructive
- 無障礙：role=dialog、aria-modal，焦點鎖在框內；Esc 關閉，焦點回到觸發鈕

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="dl">
        <div class="dl-pg">
          <div class="dl-r"><span>現場勘查</span><span class="b2 dng">刪除</span></div>
          <div class="dl-r"><span>設備更換</span><span class="b2">送出</span></div>
          <div class="dl-r"><span>驗收</span></div>
        </div>
        <i class="dl-bd"></i>
        <div class="dl-d" role="dialog" aria-modal="true">
          <b class="roll"><span>刪除里程碑</span></b>
          <p><span class="dl-t1">「現場勘查」將從這個專案移除。</span><small class="dl-t2">關聯案件與工單不會被刪除。</small></p>
          <div class="dl-a"><span class="cancel">取消</span><span class="ok dng">刪除里程碑</span></div>
        </div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 一般 Default：標題與觸發按鈕同名；焦點在確認鈕 -->
this.dialog.open<boolean>(ConfirmDialog, {
  title: '確認結案',   // 與觸發按鈕同名
  body: [`案件「${c.title}」將標記為「已結案」。`],
  confirmLabel: '確認結案',
}).closed.subscribe((ok) => { if (ok) this.close(c); });

<!-- 破壞性 Destructive：確認鈕紅底；焦點先在取消 -->
this.dialog.open<boolean>(ConfirmDialog, {
  title: '刪除里程碑',
  body: [`「${m.name}」將從這個專案移除。`],
  confirmLabel: '刪除里程碑',
  destructive: true,   // 紅底確認鈕，預設焦點在取消
})

<!-- 附補充 Note：影響範圍用較弱字色補一句 -->
this.dialog.open<boolean>(ConfirmDialog, {
  title: '刪除里程碑',
  body: [`「${m.name}」將從這個專案移除。`],
  note: '關聯案件與工單不會被刪除。',
  confirmLabel: '刪除里程碑',
  destructive: true,
})
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `title` | `string` | `—（必填）` | 與觸發按鈕同名，不寫「確定要…嗎？」 |
| `body` | `readonly string[]` | `—（必填）` | 一段一行，寫短句 |
| `confirmLabel` | `string` | `—（必填）` | 確認鈕文字，通常與標題相同 |
| `cancelLabel` | `string` | `'取消'` | 取消鈕文字 |
| `destructive` | `boolean` | `false` | 紅底確認鈕，預設焦點改在取消 |
| `note` | `string` | `—` | 補充說明，較弱字色 |

---

## 列表項目（list-item）

一列一筆：圖示＋標題＋說明＋時間或一個操作；未讀用淡底加圓點。

- 實作來源（Angular 參考）：ccListItem・packages/*/ListItem
- 使用時機：通知、公告、活動紀錄；一列一則訊息，不需要欄位
- 不要用：欄位多、要排序比對：用表格；案件的變更紀錄：用歷程
- 狀態：Default、Hover、Focus、Unread、Selected、Disabled
- 無障礙：整列可點時 Tab 依序停在每一列，Enter 開啟；有操作按鈕時整列不可點，Tab 停在按鈕；列表用 ul／li，讀屏會念出共幾項；未讀圓點 role=img、aria-label=「未讀」；選中加 aria-current

### HTML 結構（class 對應 components.css）
```html
<div class="body"><ul class="lst">
        <li><a class="lit new" href="#list-item"><span class="lit-m info" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm18a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm18b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm18a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm18b)"></g></svg></span><span class="lit-b"><b>王小明 指派工單 D-1024 給你</b><small>機房設備巡檢・明天 10:00 前完成</small></span><span class="lit-t">剛剛</span><i class="lit-d" role="img" aria-label="未讀"></i></a></li>
        <li><a class="lit" href="#list-item"><span class="lit-m ok" aria-hidden="true"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></span><span class="lit-b"><b>案件 C-2087 已結案</b><small>陳大文 完成驗收</small></span><span class="lit-t">10:24</span></a></li>
        <li><a class="lit" href="#list-item"><span class="lit-m warn" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm19a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm19b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm19a)"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm19b)"></g></svg></span><span class="lit-b"><b>工單 D-0998 明天到期</b><small>李小美 負責</small></span><span class="lit-t">昨天</span></a></li>
      </ul></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 通知 Notification：圖示＋標題＋說明＋時間；未讀＝淡底＋圓點 -->
<ul class="lst">
  @for (n of notices(); track n.id) {
    <li ccListItem [heading]="n.title" [text]="n.text" [time]="n.time"
        [icon]="n.icon" [tone]="n.tone" [href]="'/notices/' + n.id" [unread]="!n.read"></li>
  }
</ul>

<!-- 公告 Plain：不放圖示；說明最多 2 行 -->
<li ccListItem heading="12 月系統維護公告" text="…" time="12-05" href="/news/12"></li>

<!-- 有操作 Action：一列一個次要操作；有按鈕時整列不可點 -->
<li ccListItem heading="陳大文 邀請你加入專案" time="剛剛" icon="edit" tone="info"
    action="接受" (act)="accept()"></li>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `heading` | `string` | `—（必填）` | 標題：單行，太長截斷，全文放 title |
| `text` | `string` | `—` | 說明：最多 2 行 |
| `time` | `string` | `—` | 時間，例：「剛剛」「10:24」「昨天」 |
| `icon` | `IconName` | `—` | 前置圖示；頭像等自訂內容放 lead（React：lead；Vue：#lead 插槽；Angular：加 lead 屬性投影） |
| `tone` | `'neutral' | 'info' | 'ok' | 'warn' | 'danger'` | `'neutral'` | 前置圖示底色 |
| `href` | `string` | `—` | 整列可點時的連結；有 action 時整列不可點 |
| `action` | `string` | `—` | 一個次要操作的按鈕文字；點了發出 act（React：onAction；Vue：@action） |
| `unread` | `boolean` | `false` | 未讀：淡主色底＋圓點，標題加粗 |
| `selected` | `boolean` | `false` | 目前開啟的那一筆（aria-current） |
| `disabled` | `boolean` | `false` | 停用：變淡、不能點 |

---

## 空狀態（empty-state）

沒有內容時說明原因並給下一步。

- 實作來源（Angular 參考）：app-empty-state・shared/components/empty-state.ts
- 使用時機：空列表、篩選無結果、載入失敗
- 不要用：欄位沒有值：顯示「—」即可
- 狀態：No data、No results、Error
- 無障礙：標題用正確層級的 heading

### HTML 結構（class 對應 components.css）
```html
<div class="body c"><div class="es info"><span class="es-m"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm33a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4" class="icx-ko"></path></mask><mask id="icm33b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-o icx-b"></rect><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm33a)"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm33b)"><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4"></path></g></svg></span><b>還沒有工單</b><p>建立第一張工單開始派工</p><span class="b2">新增工單</span></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 無資料 Empty：還沒有內容：說明下一步 -->
<app-empty-state tone="info" heading="還沒有工單"
  text="建立第一張工單開始派工" action="新增工單" (act)="create()" />

<!-- 查無結果 No results：篩選後沒有符合：給放寬的方法 -->
<app-empty-state tone="warn" heading="找不到符合的案件" ... />

<!-- 載入失敗 Error：說原因、給重試 -->
<app-empty-state tone="danger" heading="載入失敗" ... />
```

---

## 說明氣泡（info-popover）

ⓘ 補充說明，只寫重點，不放操作。

- 實作來源（Angular 參考）：app-info-popover・shared/components/info-popover.ts
- 使用時機：指標算法、欄位定義
- 不要用：必讀資訊：直接寫在畫面上
- 狀態：Hover、Focus、Open、Close
- 無障礙：觸發鈕可聚焦，Esc 關閉

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="ip">
        <div class="ip-l">加權進度<span class="ip-b"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm20a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 11v5M12 7.5v.5" class="icx-ko"></path></mask><mask id="icm20b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="9" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="9"></circle></g><circle cx="12" cy="12" r="9" class="icx-o icx-b"></circle><path d="M12 11v5M12 7.5v.5" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="12" r="9"></circle></g><g class="icx-fl icx-sol" mask="url(#icm20a)"><circle cx="12" cy="12" r="9"></circle></g><g class="icx-fl icx-lin" mask="url(#icm20b)"><path d="M12 11v5M12 7.5v.5"></path></g></svg></span></div>
        <div class="ip-v">68%<small>3 / 5 個里程碑</small></div>
        <div class="ip-p" role="tooltip" style="--ax: 63px;">依里程碑權重加總；沒設權重的平均分配。</div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 關閉 Closed：ⓘ 放在標籤後面 -->
<app-info-popover label="加權進度：算法">依里程碑權重加總；沒設權重的平均分配。</app-info-popover>

<!-- 展開 Open：滑過或點擊打開，只寫重點 -->
<!-- 滑過 150ms 打開；點擊釘住；Esc 關閉 -->
```

---

## 骨架載入（skeleton）

載入時用灰色骨架佔住版面，載完淡入真內容。

- 實作來源（Angular 參考）：app-list-skeleton・shared/components/skeletons.ts
- 使用時機：列表、詳情首次載入
- 不要用：很快完成的動作：不用骨架
- 狀態：Shimmer、Fade in
- 無障礙：容器 aria-busy=true

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="sk">
        <div class="ghost"><span class="av shim"></span><span class="ls"><b class="shim"></b><b class="shim"></b></span></div>
        <div class="real"><span class="av" style="background: var(--cat1);">王</span><div><p>李小美</p><small>設計師</small></div></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 載入中 Loading：形狀照實際內容，避免載入後跳動 -->
<app-skeleton [loading]="loading()">…</app-skeleton>

<!-- 載入完成 Loaded：淡入實際內容 -->
<!-- 內容就緒後 loading=false，骨架淡出、內容淡入 -->
```
