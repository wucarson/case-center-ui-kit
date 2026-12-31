# 元件規格

狀態 class 慣例：`.on` 選中、`.open` 展開、`.hv` 滑過（示範用，實作改用 :hover）、`.dis` 停用、`.bad` 錯誤、`.focus` 聚焦（實作改用 :focus-visible）、`.done` 完成。

## 下拉選單（combo）

從固定清單選一個值，清單不長、不需要輸入。

- 實作來源（Angular 參考）：Combo・[ccCombo]
- 使用時機：選項 5–15 個的篩選或欄位
- 不要用：選項超過 15 個：改用可搜尋的多選下拉；只有 2–4 個互斥選項：改用分段切換
- 狀態：Closed、Open、Hover、Selected、Disabled
- 無障礙：方向鍵移動、Enter 選取、Esc 關閉；目前值要念得出來

### HTML 結構（class 對應 components.css）
```html
<div class="body t">
        <div class="dd open">
          <div class="dd-t"><span class="roll"><span>全部部門</span></span><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></div>
          <div class="dd-m"><div class="sel">全部部門<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>設計部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>研發部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>客服部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div><div>業務部<svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></div></div>
        </div>
      </div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Combo, FormField } from '@wucarson/amoebic-react';

{/* 表單欄位 In form field：包在表單欄位裡；提示字寫「請選擇＋欄位名」 */}
<FormField label="所屬專案" required htmlFor="proj">
  <Combo
    inField
    id="proj"
    label="所屬專案"
    placeholder="請選擇所屬專案"
    items={['變電站季度保養', '機房巡檢', '設備汰換']}
    value={project}
    onChange={setProject}
  />
</FormField>

{/* 錯誤 Invalid：錯誤訊息交給表單欄位顯示 */}
<FormField label="所屬專案" required htmlFor="proj" error="請選擇所屬專案">
  <Combo
    inField
    invalid
    id="proj"
    label="所屬專案"
    placeholder="請選擇所屬專案"
    items={['變電站季度保養', '機房巡檢', '設備汰換']}
    value={project}
    onChange={setProject}
  />
</FormField>

{/* 無可見標籤 Self-labelled：表格內放不下標籤時才用 */}
<Combo
  selfLabelled
  label="工作類型"
  items={['機房巡檢', '設備汰換', '季度保養']}
  value={type}
  onChange={setType}
/>

{/* 帶編號 With id：畫面顯示名稱，選取後回傳編號 */}
<Combo
  selfLabelled
  label="所屬專案"
  items={[
    { value: 'P-101', label: '變電站季度保養' },
    { value: 'P-102', label: '機房巡檢' },
  ]}
  value={projectId}
  onChange={setProjectId}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `Option[]` | `—（必填）` | 選項：文字，或 { value, label }（顯示名稱、回傳編號） |
| `value` | `string` | `—` | 選中的值。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: string) => void` | `—` | 選取後呼叫 |
| `placeholder` | `string` | `—` | 還沒選時的提示字 |
| `label` | `string` | `—（必填）` | 名稱，給讀屏念 |
| `selfLabelled` | `boolean` | `false` | 旁邊沒有可見名稱時打開 |
| `invalid` | `boolean` | `false` | 錯誤外框 |
| `inField` | `boolean` | `false` | 放在 FormField 裡時打開；Angular 自動判斷 |
| `inlineMenu` | `boolean` | `false` | 清單接在下方不浮起，用在對話框、面板 |
| `defaultOpen` | `boolean` | `false` | 一開始就展開 |
| `defaultQuery` | `string` | `—` | 一開始的搜尋字 |
| `id` | `string` | `—` | 輸入框 id，和 FormField 的 htmlFor 相同 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 搜尋與標籤建議（tag-search）

邊打字邊列出相符的標籤或標題，可直接選建議。

- 實作來源（Angular 參考）：TagSearch・[ccTagSearch]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { TagSearch } from '@wucarson/amoebic-react';

{/* 標準 Default：邊打字邊列出相符的標籤；方向鍵瀏覽、Enter 選取 */}
<TagSearch
  label="搜尋公告"
  tags={[
    { label: '系統維護', count: '8 篇' },
    { label: '系統升級', count: '3 篇' },
  ]}
  value={query}
  onChange={setQuery}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tags` | `TagSuggestion[]` | `—（必填）` | 可建議的標籤：label 名稱、count 右側補充 |
| `value` | `string` | `—` | 輸入的文字。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: string) => void` | `—` | 文字變更時呼叫 |
| `onPick` | `(tag: TagSuggestion) => void` | `—` | 選了某個建議時呼叫 |
| `label` | `string` | `—（必填）` | 名稱，給讀屏念 |
| `placeholder` | `string` | `'搜尋公告標題或標籤'` | 還沒輸入時的提示字 |
| `max` | `number` | `—` | 最多列幾個建議，沒給是 5 個 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 按鈕（button）

觸發動作。主要鈕一個畫面只放一個，其餘用次要或圖示鈕。

- 實作來源（Angular 參考）：Button・button[ccButton]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Button } from '@wucarson/amoebic-react';

{/* 主要 Primary：畫面最重要的一個動作，一頁只放一個 */}
<Button>儲存變更</Button>

{/* 次要 Outline：取消、返回、其餘一般動作 */}
<Button variant="outline" size="lg">取消</Button>

{/* 刪除 Destructive：不可復原的動作，按下後再確認 */}
<Button variant="destructive" size="lg" icon="trash">刪除</Button>

{/* 低調 Ghost：工具列、表格列內的輔助動作 */}
<Button variant="ghost" size="lg" icon="plus">新增欄位</Button>

{/* 圖示 Icon：空間不足時；必須有 aria-label */}
<Button variant="outline" size="lg" icon="trash" aria-label="刪除" />

{/* 大小 Size：48＝表單送出、頁首；32＝工具列、卡片內 */}
<Button variant="outline" size="lg">取消</Button>
<Button variant="outline" size="sm">取消</Button>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `variant` | `'primary' | 'outline' | 'destructive' | 'ghost'` | `'primary'` | 樣式。primary 一個畫面只放一個；ghost 用在工具列、表格內 |
| `size` | `'lg' | 'sm'` | `—` | 高度：lg＝48、sm＝32。沒給時 primary 用 lg，其餘用 sm |
| `icon` | `IconName` | `—` | 文字前的圖示。只有圖示、沒有文字時一定要給 aria-label |
| `loading` | `boolean` | `false` | 送出中：轉圈並停用，自動加 aria-busy |
| `done` | `boolean` | `false` | 完成：轉成成功色 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能點 |

---

## 分段切換（segmented）

2–4 個互斥的檢視切換，選中片會滑過去。

- 實作來源（Angular 參考）：Segmented・[ccSegmented]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Segmented } from '@wucarson/amoebic-react';

{/* 標準 Default：2–4 個互斥檢視 */}
<Segmented aria-label="期間" options={['日', '週', '月']} value={period} onChange={setPeriod} />

{/* 小號帶數量 sm：對話框、卡片內；選項可帶數量 */}
<Segmented size="sm" aria-label="案件範圍" options={['全部 12', '已選 3']} value={scope} onChange={setScope} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `options` | `string[]` | `—（必填）` | 2–4 個互斥選項；數量直接寫在文字裡 |
| `value` | `number` | `—` | 選中第幾個，從 0 開始。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `number` | `—` | 初始選第幾個；不需要自己存狀態時用 |
| `onChange` | `(index: number) => void` | `—` | 切換後呼叫，帶入第幾個 |
| `size` | `'md' | 'sm'` | `'md'` | sm＝對話框、卡片內 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 開關（switch）

立即生效的開或關，不用再按儲存。

- 實作來源（Angular 參考）：Switch・[ccSwitch]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Switch } from '@wucarson/amoebic-react';

{/* 標準 Default：設定列：標籤在左、開關在右 */}
<Switch label="到期前提醒" checked={notify} onChange={setNotify} />

{/* 小號 sm：欄位面板、表格內 */}
<Switch size="sm" label="顯示負責人" checked={showOwner} onChange={setShowOwner} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `checked` | `boolean` | `false` | 目前開或關。Vue 用 v-model、Angular 用 [(checked)] |
| `defaultChecked` | `boolean` | `false` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(checked: boolean) => void` | `—` | 切換後立即呼叫，不用再按儲存 |
| `label` | `string` | `—` | 名稱，放在開關左邊；沒有時要給 aria-label |
| `size` | `'md' | 'sm'` | `'md'` | md＝設定列；sm＝欄位面板、表格內 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 按住確認（hold-to-confirm）

按住一段時間才送出，防止誤觸不可復原的動作。

- 實作來源（Angular 參考）：HoldConfirm・[ccHoldConfirm]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { HoldConfirm } from '@wucarson/amoebic-react';

{/* 標準 Default：不可逆、但不需要輸入資訊的動作；下方寫出要按多久 */}
<HoldConfirm label="結案" onConfirm={closeCase} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 動作名稱，例：結案；按鈕會寫「按住結案」 |
| `onConfirm` | `() => void` | `—` | 按滿時間才呼叫 |
| `duration` | `number` | `1500` | 要按住多久（毫秒） |
| `hint` | `string` | `—` | 按鈕下方的說明，沒給會自動寫要按幾秒 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `progress` | `number` | `—` | 固定顯示進度 0–1，展示用 |
| `done` | `boolean` | `false` | 固定顯示完成，展示用 |

---

## 拖移排序（drag-sort）

拖握把調整順序，其他列滑開讓位，原位留虛線空位。

- 實作來源（Angular 參考）：DragSort・[ccDragSort]
- 使用時機：欄位顯示順序、覆核順序
- 不要用：跨群組移動：用「移動到…」選單比拖移好找
- 狀態：Handle hover、Lifted、Reflow、Dropped、Locked
- 無障礙：握把可聚焦，上下鍵移動；移動後告知目前第幾個

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="drg" role="list"><i class="drg-ph"></i><div class="drg-r vis" role="listitem" style="transform: translateY(0px);"><span class="drg-h lk" title="固定欄位"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm59a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3" class="icx-ko"></path></mask><mask id="icm59b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5" y="11" width="14" height="9.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><rect x="5" y="11" width="14" height="9.5" rx="2" class="icx-o icx-b"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm59a)"><rect x="5" y="11" width="14" height="9.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm59b)"><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></g></svg></span><span class="drg-n">名稱</span><button class="drg-s" type="button" role="switch" aria-checked="true" aria-label="名稱" disabled=""><span class="tg"><i></i></span></button></div><div class="drg-r vis" role="listitem" style="transform: translateY(32px);"><button class="drg-h" type="button" aria-label="拖移排序" title="拖移排序"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm60a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm60b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="9" cy="6" r="1" class="icx-kc"></circle><circle cx="15" cy="6" r="1" class="icx-kc"></circle><circle cx="9" cy="12" r="1" class="icx-kc"></circle><circle cx="15" cy="12" r="1" class="icx-kc"></circle><circle cx="9" cy="18" r="1" class="icx-kc"></circle><circle cx="15" cy="18" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><circle cx="9" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="18" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="18" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm60a)"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm60b)"></g></svg></button><span class="drg-n">狀態</span><button class="drg-s" type="button" role="switch" aria-checked="true" aria-label="狀態"><span class="tg"><i></i></span></button></div><div class="drg-r vis" role="listitem" style="transform: translateY(64px);"><button class="drg-h" type="button" aria-label="拖移排序" title="拖移排序"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm61a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm61b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="9" cy="6" r="1" class="icx-kc"></circle><circle cx="15" cy="6" r="1" class="icx-kc"></circle><circle cx="9" cy="12" r="1" class="icx-kc"></circle><circle cx="15" cy="12" r="1" class="icx-kc"></circle><circle cx="9" cy="18" r="1" class="icx-kc"></circle><circle cx="15" cy="18" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><circle cx="9" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="18" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="18" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm61a)"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm61b)"></g></svg></button><span class="drg-n">負責人</span><button class="drg-s" type="button" role="switch" aria-checked="true" aria-label="負責人"><span class="tg"><i></i></span></button></div><div class="drg-r" role="listitem" style="transform: translateY(96px);"><button class="drg-h" type="button" aria-label="拖移排序" title="拖移排序"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm62a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm62b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="9" cy="6" r="1" class="icx-kc"></circle><circle cx="15" cy="6" r="1" class="icx-kc"></circle><circle cx="9" cy="12" r="1" class="icx-kc"></circle><circle cx="15" cy="12" r="1" class="icx-kc"></circle><circle cx="9" cy="18" r="1" class="icx-kc"></circle><circle cx="15" cy="18" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><circle cx="9" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="6" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="9" cy="18" r="1" class="icx-o icx-b"></circle><circle cx="15" cy="18" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm62a)"><circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm62b)"></g></svg></button><span class="drg-n">到期日</span><button class="drg-s" type="button" role="switch" aria-checked="false" aria-label="到期日"><span class="tg"><i></i></span></button></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { DragSort } from '@wucarson/amoebic-react';

{/* 欄位面板：第一列固定（鎖頭）；其餘拖握把調整順序，開關控制顯示 */}
<DragSort aria-label="欄位顯示順序" items={columns} onChange={setColumns} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `SortItem[]` | `—（必填）` | 每一列：key、label 名稱、locked 固定在最上面、visible 開關。Vue 用 v-model:items、Angular 用 [(items)] |
| `onChange` | `(items: SortItem[]) => void` | `—` | 放下或切換開關後呼叫，帶入新順序 |
| `'aria-label'` | `string` | `—` | 清單名稱，給讀屏念 |

---

## 表單欄位（form-field）

標籤＋輸入框＋說明／錯誤的外框；錯誤訊息佔位不跳動。

- 實作來源（Angular 參考）：FormField・TextField・[ccFormField]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { TextField, FormField, RadioGroup } from '@wucarson/amoebic-react';

{/* 必填 Required：星號＋讀屏念「必填」；未填時顯示「尚未填寫」 */}
<TextField
  label="工單名稱"
  required
  empty={!name}
  maxLength={50}
  showCount
  placeholder="例如：機房巡檢"
  help="顯示在工單列表與通知"
  value={name}
  onChange={(e) => setName(e.target.value)}
/>

{/* 選填 Optional：標「（選填）」，不標星號 */}
<TextField
  label="備註"
  optional
  placeholder="補充說明"
  help="只有內部成員看得到"
  value={note}
  onChange={(e) => setNote(e.target.value)}
/>

{/* 多行 Textarea：描述類欄位；字數放說明列右側 */}
<TextField
  label="專案描述"
  optional
  multiline
  maxLength={500}
  showCount
  placeholder="可補充背景與執行限制"
  value={desc}
  onChange={(e) => setDesc(e.target.value)}
/>

{/* 帶單位 Suffix：單位放框內右側，不寫進標籤 */}
<TextField
  label="預估工時"
  required
  suffix="小時"
  value={hours}
  onChange={(e) => setHours(e.target.value)}
/>

{/* 帶圖示 Prefix：只給有固定意義的圖示，例如搜尋 */}
<TextField
  label="指派對象"
  required
  prefix="search"
  placeholder="搜尋姓名或部門"
  value={owner}
  onChange={(e) => setOwner(e.target.value)}
/>

{/* 唯讀 Read-only：系統帶入：不標必填也不標選填，附鎖頭 */}
<TextField
  label="所屬專案"
  readOnly
  value="變電站季度保養"
  help="由所屬案件帶入"
/>

{/* 群組 Group：單選、勾選清單、日期這類自己有框或沒有輸入框的元件：只借標籤、說明與錯誤，不再包一層框 */}
<FormField label="分組方式" required group help="列表依這個欄位分組">
  <RadioGroup
    aria-label="分組方式"
    value={groupBy}
    onChange={setGroupBy}
    options={[{ value: 'dept', label: '依部門' }, { value: 'project', label: '依專案' }, { value: 'member', label: '依成員' }]}
  />
</FormField>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 名稱，顯示在輸入框上方 |
| `required` | `boolean` | `false` | 必填：名稱後加星號，讀屏念「必填」 |
| `optional` | `boolean` | `false` | 選填：名稱後加「（選填）」 |
| `readOnly` | `boolean` | `false` | 系統帶入：不標必填也不標選填 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `empty` | `boolean` | `false` | 必填還沒填時，名稱旁顯示「尚未填寫」 |
| `emptyLabel` | `string` | `'尚未填寫'` | 換掉「尚未填寫」的文字 |
| `help` | `ReactNode` | `—` | 輸入框下方的說明；有錯誤時改顯示錯誤 |
| `counter` | `string` | `—` | 字數，例：4 / 50 |
| `error` | `string` | `—` | 錯誤訊息；位置先留好，出現時欄位不跳動 |
| `multiline` | `boolean` | `false` | 多行輸入 |
| `htmlFor` | `string` | `—` | 裡面輸入框的 id；TextField 會自動處理 |
| `group` | `boolean` | `false` | 放單選、勾選、日期：不包輸入框外框 |
| `prefix` | `IconName` | `—` | 前面的圖示（TextField） |
| `suffix` | `string` | `—` | 右側的單位（TextField） |
| `showCount` | `boolean` | `false` | 有 maxLength 時自動顯示字數（TextField） |

---

## 多選下拉（multi-select）

從清單勾選多個；沒選＝全部。按鈕列出已選名稱和數量。

- 實作來源（Angular 參考）：MultiSelect・[ccMultiSelect]
- 使用時機：部門、成員這類多選篩選
- 不要用：只能選一個：用下拉選單
- 狀態：None、Hover、Selected (N)、Searchable、Clear
- 無障礙：勾選項用 aria-selected；數量變化要告知

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="ms open">
        <div class="ms-t"><span class="roll none"><span>全部部門</span></span><span class="ms-n off"><span class="roll num"><span>0</span></span></span><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></div>
        <div class="ms-p">
          <div class="ms-s"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm6a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm6b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm6a)"></g><g class="icx-fl icx-lin" mask="url(#icm6b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg>搜尋部門</div>
          <div class="ms-l"><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>設計部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>研發部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>客服部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>業務部</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><span>財務部</span></div></div>
          <div class="ms-f"><span class="roll"><span>未選＝全部部門</span></span><u>清除</u></div>
        </div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { MultiSelect, FormField } from '@wucarson/amoebic-react';

{/* 工具列 sm：頁首篩選；沒選＝全部 */}
<MultiSelect
  noun="部門"
  options={['設計部', '研發部', '客服部']}
  value={depts}
  onChange={setDepts}
/>

{/* 表單欄位 field：篩選面板內，跟欄位同寬 */}
<FormField label="部門">
  <MultiSelect
    noun="部門"
    options={['設計部', '研發部', '客服部']}
    value={depts}
    onChange={setDepts}
  />
</FormField>

{/* 單選 Single：選一個就生效並關閉 */}
<MultiSelect
  noun="成員"
  single
  options={['王小明', '李小美', '陳大文']}
  value={member}
  onChange={setMember}
/>

{/* 帶編號 With id：畫面顯示名稱，選取後回傳編號 */}
<MultiSelect
  noun="部門"
  options={[
    { value: 'D01', label: '設計部' },
    { value: 'D02', label: '研發部' },
  ]}
  value={deptIds}
  onChange={setDeptIds}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `options` | `Option[]` | `—（必填）` | 選項：文字，或 { value, label }（顯示名稱、回傳編號） |
| `value` | `string[]` | `—` | 已選的值，空陣列就是全部。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string[]` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: string[]) => void` | `—` | 勾選變更時呼叫 |
| `noun` | `string` | `—（必填）` | 選的是什麼，例：部門；按鈕字、搜尋提示都用它 |
| `unit` | `string` | `'個'` | 量詞，例：客戶用「家」 |
| `single` | `boolean` | `false` | 單選：選一個就生效並關閉 |
| `inField` | `boolean` | `false` | 不用再給，放進 FormField 會自動判斷 |
| `inlineMenu` | `boolean` | `false` | 清單接在下方不浮起，用在對話框、面板 |
| `defaultOpen` | `boolean` | `false` | 一開始就展開 |
| `defaultQuery` | `string` | `—` | 一開始的搜尋字 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 操作選單（menu）

⋯ 收起次要動作；單行項目，刪除類放最後用紅字。

- 實作來源（Angular 參考）：Menu・[ccMenu]
- 使用時機：詳情頁、列表列的更多動作
- 不要用：常用動作：直接放成按鈕，不要藏
- 狀態：Open、Hover、Disabled with reason、Destructive
- 無障礙：role=menu／menuitem，方向鍵移動；Esc 關閉後焦點回到 ⋯

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="mn open">
        <div class="mn-h"><b>現場設備異常排查</b><span class="b2 ico on"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm7a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm7b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="5.5" cy="12" r="1" class="icx-kc"></circle><circle cx="12" cy="12" r="1" class="icx-kc"></circle><circle cx="18.5" cy="12" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><circle cx="5.5" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="12" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="18.5" cy="12" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm7a)"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm7b)"></g></svg></span></div>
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Menu } from '@wucarson/amoebic-react';

{/* 一般 Default：⋯ 鈕開啟；單行項目、圖示在前 */}
<Menu
  label="更多操作"
  items={[
    { label: '複製', icon: 'copy' },
    { label: '設定相依', icon: 'link' },
  ]}
/>

{/* 停用附原因 Disabled with reason：不要藏起來，寫出為什麼不能用 */}
<Menu
  label="更多操作"
  items={[
    { label: '建立排程規則', icon: 'repeat', disabledReason: '這張案件沒有對應的專案' },
  ]}
/>

{/* 刪除類 Destructive：放最後，前面加分隔線 */}
<Menu
  label="更多操作"
  items={[
    { label: '複製', icon: 'copy' },
    { separator: true },
    { label: '取消案件', icon: 'x', danger: true },
  ]}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `MenuItem[]` | `—（必填）` | 每一項：label 名稱、icon 圖示、onSelect 點選時執行、danger 紅字、disabledReason 停用原因、count 數量；分隔線用 separator |
| `label` | `string` | `—（必填）` | 觸發鈕的名稱，給讀屏念，例：更多操作 |
| `defaultOpen` | `boolean` | `false` | 一開始就展開；Angular 用 [(open)] |

---

## 頁籤（tabs）

同一頁內切換平行內容，可帶數量徽章；超出寬度的收進「更多」。

- 實作來源（Angular 參考）：Tabs・[ccTabs]
- 使用時機：列表的分類切換
- 不要用：切換後網址要能分享：用詳情頁籤
- 狀態：Selected、Hover、Count badge、Overflow menu
- 無障礙：role=tablist，左右鍵切換；超出寬度：左右鍵可移到「更多」，Enter 打開、Esc 關閉

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="tabs end"><i style="width: 52px; transform: translateX(0px);"></i>
          <span class="tab on">概覽</span><span class="tab">工單<b>12</b></span><span class="tab">文件<b>5</b></span><span class="tab">歷程<b>28</b></span><span class="tab">成員<b>8</b></span><span class="tab">設備<b>36</b></span><span class="tab">設定</span>
        </div>
        <label class="tabs-w"><span>容器寬度</span><input type="range" class="sld" min="30" max="100" value="100" style="--v:1" aria-label="容器寬度"><output>100%</output></label>
        <div class="tab-p"><span class="roll"><span>專案進度 68%，本週新增 3 件工單。</span></span></div>
      </div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Tabs } from '@wucarson/amoebic-react';

{/* 標準 Default：列表的分類切換 */}
<Tabs
  aria-label="通知分類"
  tabs={[
    { key: 'all', label: '全部' },
    { key: 'todo', label: '待處理' },
  ]}
  value={tab} onChange={setTab}
/>

{/* 帶數量 Count：數量要有意義才寫；「全部」通常不寫 */}
<Tabs
  aria-label="通知分類"
  tabs={[
    { key: 'all', label: '全部' },
    { key: 'todo', label: '待處理', count: 12 },
  ]}
  value={tab} onChange={setTab}
/>

{/* 超出寬度 Overflow：自動收進「更多」；選中的一定看得到 */}
<Tabs
  aria-label="專案內容"
  tabs={[
    { key: 'all', label: '概覽' },
    { key: 'orders', label: '工單', count: 12 },
    { key: 'files', label: '文件', count: 5 },
  ]}
  value={tab} onChange={setTab}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tabs` | `TabItem[]` | `—（必填）` | 每個頁籤：key、label 名稱、count 數量 |
| `value` | `string` | `—（必填）` | 選中的 key。Vue 用 v-model:value、Angular 用 [(value)] |
| `onChange` | `(key: string) => void` | `—` | 切換頁籤時呼叫 |
| `'aria-label'` | `string` | `—` | 這組頁籤的名稱，給讀屏念 |

---

## 詳情頁籤（detail-tabs）

詳情頁的頁籤列：圖示＋數量，選中片滑動，選中時圖示填滿；超出寬度的收進「更多」。

- 實作來源（Angular 參考）：DetailTabs・[ccDetailTabs]
- 使用時機：案件、工單、專案詳情
- 不要用：頁籤超過 9 個：重新分組
- 狀態：Selected (filled icon)、Hover、Count badge、Group divider、Overflow menu
- 無障礙：?tab= 寫進網址；左右鍵切換、Home／End

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="dt end"><i class="ind" style="width: 71px; transform: translateX(8px);"></i><span class="dtab on"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm64a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm64b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><g class="icx-rim"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-sol" mask="url(#icm64a)"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-lin" mask="url(#icm64b)"></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></svg>概覽</span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm65a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2" class="icx-ko"></path></mask><mask id="icm65b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="8.5" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="8.5"></circle></g><circle cx="12" cy="12" r="8.5" class="icx-o icx-b"></circle><path d="M12 7.5V12l3 2" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm65a)"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-lin" mask="url(#icm65b)"><path d="M12 7.5V12l3 2"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path class="k" d="M12 7.5V12l3 2"></path></svg>里程碑<b>5</b></span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm66a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-ko"></path></mask><mask id="icm66b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-o icx-b"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-o icx-d"></path><g class="icx-rim"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm66a)"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm66b)"><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect><path fill="none" d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path><path class="k" d="M3.5 12.5h17"></path></svg>案件<b>256</b></span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm67a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-ko"></path></mask><mask id="icm67b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-o icx-b"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm67a)"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm67b)"><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect><path fill="none" d="M9 4.5V3.5h6v1"></path><path class="k" d="M9 13l2 2 4-4"></path></svg>工單<b>575</b></span><span class="sep" aria-hidden="true"></span><span class="dtab"><svg class="ic ln icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm68a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-ko"></path></mask><mask id="icm68b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm68a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm68b)"><path d="M14 3v5h5M9 13h6M9 17h4"></path></g></svg><svg class="ic fl" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path class="k" d="M14 3v5h5M9 13h6M9 17h4"></path></svg>文件<b>2</b></span></div>
        <div class="dt-p"><span class="roll"><span>變電站季度例行保養・維護中・負責人 王小明</span></span></div>
      </div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { DetailTabs } from '@wucarson/amoebic-react';

{/* 標準 Default：圖示＋名稱＋數量；選中片滑動 */}
<DetailTabs
  label="專案內容"
  tabs={[
    { key: 'overview', label: '概覽', icon: 'overview' },
    { key: 'cases', label: '案件', icon: 'cases', count: 256 },
  ]}
  value={section} onChange={setSection}
/>

{/* 分組 Group divider：性質不同的頁籤用分隔線隔開 */}
<DetailTabs
  label="專案內容"
  tabs={[
    { key: 'overview', label: '概覽', icon: 'overview' },
    { key: 'cases', label: '案件', icon: 'cases', count: 256 },
    { key: 'docs', label: '文件', icon: 'docs', count: 2 },
  ]}
  groupStarts={['docs']}
  value={section} onChange={setSection}
/>

{/* 讀屏數量 srCount：數量的意思不明顯時補一句 */}
<DetailTabs
  label="專案內容"
  tabs={[
    { key: 'overview', label: '概覽', icon: 'overview' },
    { key: 'cases', label: '案件', icon: 'cases', count: 3, srCount: '3 件未結' },
  ]}
  value={section} onChange={setSection}
/>

{/* 超出寬度 Overflow：自動收進「更多」，選單保留圖示與數量 */}
<DetailTabs
  label="專案內容"
  tabs={[
    { key: 'overview', label: '概覽', icon: 'overview' },
    { key: 'cases', label: '案件', icon: 'cases', count: 256 },
    { key: 'docs', label: '文件', icon: 'docs', count: 2 },
  ]}
  value={section} onChange={setSection}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tabs` | `DetailTabItem[]` | `—（必填）` | 每個頁籤：key、label 名稱、icon 圖示、count 數量、srCount 讀屏念的數量說法 |
| `value` | `string` | `—（必填）` | 選中的 key。Vue 用 v-model:value、Angular 用 [(value)] |
| `onChange` | `(key: string) => void` | `—` | 切換頁籤時呼叫 |
| `groupStarts` | `string[]` | `[]` | 從這些 key 開始新的一組，前面畫分隔線 |
| `label` | `string` | `—` | 這組頁籤的名稱，給讀屏念 |

---

## 側邊選單（sidebar）

全站導覽；選中＝淡主色底，可收合成圖示列。

- 實作來源（Angular 參考）：Sidebar・[ccSidebar]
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
          <div class="sd-me"><i class="av">王</i><span>王小明</span></div>
        </nav>
        <div class="sd-main" aria-hidden="true"><i style="width:60%"></i><i class="blk"></i><i style="width:85%"></i><i style="width:45%"></i></div>
        <span class="sd-tip" aria-hidden="true"></span>
      </div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Sidebar } from '@wucarson/amoebic-react';

{/* 展開 Expanded：群組標題、數量；選中＝淡主色底＋填滿圖示 */}
<Sidebar
  groups={nav}
  value={page} onChange={setPage}
  brand={{ logo: '案', name: '案管中心' }}
  user={{ name: '王小明', initial: '王' }}
/>

{/* 收合 Collapsed：只剩圖示；滑過顯示名稱 */}
<Sidebar
  groups={nav}
  value={page} onChange={setPage}
  collapsed={mini} onCollapsedChange={setMini}
  brand={{ logo: '案', name: '案管中心' }}
  user={{ name: '王小明', initial: '王' }}
/>

{/* 連結 Link：項目給網址（href）時是真正的連結：可中鍵開新分頁、右鍵複製連結；外觀不變 */}
<Sidebar
  groups={[
    {
      label: '工作',
      items: [
        { key: 'home', label: '首頁', icon: 'home', href: '/' },
        { key: 'cases', label: '案件', icon: 'cases', href: '/cases', count: 43 },
      ],
    },
  ]}
  value={page} onChange={setPage}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `groups` | `SidebarGroup[]` | `—（必填）` | 每一組：label 標題、items 項目、collapsible 可收合、defaultOpen 一開始展開。項目：key、label、icon、href、count |
| `value` | `string` | `—` | 目前頁的 key。Vue 用 v-model:value、Angular 用 [(value)] |
| `onChange` | `(key: string, event?: MouseEvent<HTMLElement>) => void` | `—` | 選了項目時呼叫；有網址時可攔下來自己換頁 |
| `renderIcon` | `(item: SidebarItem, selected: boolean) => ReactNode` | `—` | 換成自己的圖示；Vue 用 icon 插槽、Angular 用 iconTemplate |
| `linkAs` | `ElementType` | `'a'` | 連結改用路由的元件，例：Link；Angular 沒有 |
| `collapsed` | `boolean` | `false` | 收合成一排圖示 |
| `onCollapsedChange` | `(collapsed: boolean) => void` | `—` | 點品牌列切換收合時呼叫；Vue、Angular 要加 collapsible |
| `brand` | `{ logo: string; name: string }` | `—` | 最上面的品牌：logo 一個字、name 名稱 |
| `user` | `{ name: string; initial: string }` | `—` | 最下面的使用者：name 姓名、initial 頭像文字 |
| `'aria-label'` | `string` | `—` | 導覽的名稱，給讀屏念 |

---

## 提示訊息（callout）

頁面內的提示框，有五種語氣。

- 實作來源（Angular 參考）：Callout・[ccCallout]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Callout } from '@wucarson/amoebic-react';

{/* 標準 Default：標題一句話講完，內文補細節 */}
<Callout tone="info" heading="報表每小時更新一次">目前顯示最近一次的資料。</Callout>

{/* 帶圖示 Icon：需要更醒目時 */}
<Callout tone="warn" heading="有工單即將到期" icon>請提早完成。</Callout>

{/* 播報 Live：操作後才出現、要讓讀屏念出來 */}
<Callout tone="success" heading="案件已建立" live>已一併開立工單。</Callout>

{/* 附動作 Action：提示有明確的下一步時 */}
<Callout
  tone="danger"
  heading="資料載入失敗"
  action={{ label: '重試', onClick: reload }}
/>

{/* 緊湊 Compact：彈窗底部等空間有限處 */}
<Callout tone="neutral" heading="權重依工時比例自動計算" compact />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tone` | `CalloutTone` | `—（必填）` | 語氣：info、success、warn、danger、neutral |
| `heading` | `string` | `—（必填）` | 標題，一句話講完 |
| `icon` | `boolean` | `false` | 標題前加圖示 |
| `compact` | `boolean` | `false` | 上下間距較小 |
| `action` | `{ label: string; onClick: () => void }` | `—` | 右側按鈕；Vue 用 @action、Angular 用 (act) |
| `live` | `boolean` | `false` | 出現時讓讀屏念出來；danger 一定會念 |

---

## 歷程（timeline）

依時間列出的異動紀錄，新的從上方滑入。

- 實作來源（Angular 參考）：Timeline・[ccTimeline]
- 使用時機：案件、工單的歷程
- 不要用：需要處理的待辦：用通知中心
- 狀態：Enter、Edit、Complete、Due change
- 無障礙：時間用 <time> 標記

### HTML 結構（class 對應 components.css）
```html
<div class="nts"><div class="nt"><i class="b"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><div><p>陳大文 完成工單 D-2207</p><small>2 分鐘前</small></div></div><div class="nt"><i class="c"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm40a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm40b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm40a)"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm40b)"></g></svg></i><div><p>林小華 將到期日改為 11-20</p><small>10 分鐘前</small></div></div><div class="nt"><i class="a"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm41a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm41b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm41a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm41b)"></g></svg></i><div><p>張大同 新增附件 2 份</p><small>18 分鐘前</small></div></div><div class="nt"><i class="b"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><div><p>黃小玲 通過審核</p><small>1 小時前</small></div></div><div class="nt"><i class="a"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm42a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm42b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm42a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm42b)"></g></svg></i><div><p>李小美 變更狀態為「進行中」</p><small>剛剛</small></div></div><div class="nt"><i class="b"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></i><div><p>陳大文 完成工單 D-2207</p><small>2 分鐘前</small></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Timeline } from '@wucarson/amoebic-react';

{/* 標準 Default：最新的在最上面；人名＋動作，時間用相對 */}
<Timeline
  items={[
    { type: 'edit', text: '李小美 變更狀態', time: '剛剛' },
    { type: 'done', text: '陳大文 完成工單', time: '10:24' },
    { type: 'due', text: '林小華 改到期日', time: '09:12' },
  ]}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `TimelineItem[]` | `—（必填）` | 每一筆：type 類型（edit、done、due）、text 誰做了什麼、time 時間 |
| `'aria-label'` | `string` | `—` | 這組紀錄的名稱，給讀屏念 |

---

## 資料表格（data-table）

可排序的資料列表，到期欄會標逾期與即將到期；可勾選多列做批次處理。

- 實作來源（Angular 參考）：DataTable・[ccDataTable]・DueCell・[ccDueCell]
- 使用時機：案件、工單、專案列表
- 不要用：少於 5 筆且欄位少：用卡片清單
- 狀態：Sort asc、Sort desc、Hover、Overdue、Today、Due soon
- 無障礙：排序欄 aria-sort；列表要有標題

### HTML 結構（class 對應 components.css）
```html
<div class="tb sel">
        <div class="tr hd">
          <div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="全選本頁"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div>
          <span><span class="th" data-k="id" data-s="none">案號<svg viewBox="0 0 12 14"><path class="up" d="M6 1l4 5H2z"></path><path class="dn" d="M6 13l4-5H2z"></path></svg></span></span>
          <span class="nm">名稱</span><span>狀態</span>
          <span><span class="th" data-k="d" data-s="asc">到期日<svg viewBox="0 0 12 14"><path class="up" d="M6 1l4 5H2z"></path><path class="dn" d="M6 13l4-5H2z"></path></svg></span></span>
        </div>
        <div class="tb-b"><div class="tr"><div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="選取 C-1029"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div><span class="id">C-1029</span><span class="nm">資料遷移</span><span><span class="bdg t-c"><i></i>已結案</span></span><span class="due">11-05</span></div><div class="tr"><div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="選取 C-1038"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div><span class="id">C-1038</span><span class="nm">會員系統升級</span><span><span class="bdg t-p"><i></i>暫停</span></span><span class="due">11-09<span class="tagx d">逾期 3 天</span></span></div><div class="tr"><div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="選取 C-1047"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div><span class="id">C-1047</span><span class="nm">行動版調整</span><span><span class="bdg t-a"><i></i>進行中</span></span><span class="due">11-12<span class="tagx w">今天</span></span></div><div class="tr"><div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="選取 C-1042"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div><span class="id">C-1042</span><span class="nm">官網改版</span><span><span class="bdg t-a"><i></i>進行中</span></span><span class="due">11-14<span class="tagx w">2 天內</span></span></div><div class="tr"><div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="選取 C-1055"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div><span class="id">C-1055</span><span class="nm">權限重構</span><span><span class="bdg t-q"><i></i>規劃中</span></span><span class="due">11-20</span></div><div class="tr"><div class="tb-ck"><div class="ck" role="checkbox" aria-checked="false" tabindex="0" aria-label="選取 C-1051"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i></div></div><span class="id">C-1051</span><span class="nm">報表模組</span><span><span class="bdg t-q"><i></i>規劃中</span></span><span class="due">11-28</span></div></div>
      </div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { DataTable, DueCell, Label } from '@wucarson/amoebic-react';

{/* 排序表頭 Sort header：點表頭切換升冪／降冪 */}
<DataTable
  label="案件列表"
  columns={cols}
  rows={cases}
  sort={sort} onSortChange={setSort}
/>

{/* 到期欄 Due cell：逾期紅、3 天內與今天琥珀；已結案只顯示日期 */}
<DueCell due="2026-11-14" />

{/* 自訂儲存格 Custom cell：儲存格放元件（例：狀態徽章）；其他欄照常顯示文字 */}
<DataTable
  label="案件列表"
  columns={cols}
  rows={cases}
  cells={{ status: (row) => <Label>{row.status}</Label> }}
/>

{/* 勾選 Select：第一欄勾選、表頭全選本頁（部分選取為半選）；選中列淡主色底；有勾選時表格上方出現批次列（bulk-bar 積木） */}
<DataTable
  label="案件列表"
  columns={cols}
  rows={cases}
  selectable
  selected={picked} onSelectedChange={setPicked}
/>

{/* 載入中 Loading：第一次載入顯示骨架；loadingRows 給平常的筆數，高度就不會跳 */}
<DataTable label="案件列表" columns={cols} rows={[]} loading />

{/* 更新中 Refreshing：保留原本的資料，表頭下緣跑一條細線 */}
<DataTable label="案件列表" columns={cols} rows={cases} loading />

{/* 沒有資料 Empty：rows 是空的就自動顯示；emptyText 改文字，空字串不顯示 */}
<DataTable
  label="案件列表"
  columns={cols}
  rows={[]}
  emptyText="目前沒有案件"
/>

{/* 載入失敗 Error：還沒有資料：說明加「重試」 */}
<DataTable
  label="案件列表"
  columns={cols}
  rows={[]}
  error
  onRetry={reload}
/>

{/* 更新失敗 Stale：保留原本的資料，下方一行提示 */}
<DataTable
  label="案件列表"
  columns={cols}
  rows={cases}
  error
  onRetry={reload}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 表格名稱，給讀屏念 |
| `columns` | `TableColumn[]` | `—（必填）` | 每一欄：key、label 名稱、sortable 可排序、cell 樣式（id 案號、nm 名稱、due 到期日） |
| `rows` | `TableRow[]` | `—（必填）` | 每一列：欄位 key 對應的值；key 是勾選用的代號 |
| `sort` | `TableSort` | `—` | 排序的欄位與方向；沒給由表格自己記 |
| `onSortChange` | `(sort: TableSort) => void` | `—` | 點表頭時呼叫；Vue 用 v-model:sort、Angular 用 [(sort)] |
| `cells` | `Record<string, (row: TableRow) => ReactNode>` | `—` | 自訂儲存格；Vue 用 #cell-欄位 插槽、Angular 用 ccCell |
| `selectable` | `boolean` | `false` | 第一欄加核取方塊，表頭可全選本頁 |
| `selected` | `string[]` | `—` | 勾選列的 key；Vue 用 v-model:selected、Angular 用 [(selected)] |
| `defaultSelected` | `string[]` | `—` | 一開始勾選的列（只有 React） |
| `onSelectedChange` | `(keys: string[]) => void` | `—` | 勾選改變時呼叫 |
| `cols` | `string` | `—` | 欄寬，寫法同 grid-template-columns |
| `header` | `boolean` | `true` | 顯示表頭列 |
| `loadingRows` | `number` | `5` | 骨架的列數；給平常的筆數，載入後高度不會跳 |
| `loading` | `boolean` | `false` | 載入中：沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 |
| `error` | `boolean | string` | `—` | 載入失敗，可給說明文字；已有資料時保留資料，下方加一行提示 |
| `emptyText` | `string` | `—` | 沒有資料時的文字；空字串＝不顯示 |
| `onRetry` | `() => void` | `—` | 按「重試」（Vue：@retry；Angular：(retry)） |
| `today` | `string` | `—` | 今天的日期，測試時才需要改 |
| `due` | `string` | `—（必填）` | 到期日，例：2026-11-14（DueCell） |
| `closed` | `boolean` | `false` | 已結案：只顯示日期（DueCell） |
| `inRow` | `boolean` | `false` | 放在自己寫的表格列裡（DueCell） |

---

## 狀態徽章（status-badge）

用顏色＋圓點表示狀態，文字一定要寫出來。

- 實作來源（Angular 參考）：StatusBadge・span[ccStatusBadge]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { StatusBadge } from '@wucarson/amoebic-react';

{/* 實心 Filled：預設；列表的狀態欄 */}
<StatusBadge label="進行中" tone="active" />

{/* 框線 Outline： */}
<StatusBadge label="進行中" tone="active" appearance="outline" />

{/* 純文字 Plain：空間很小、或不需要強調時 */}
<StatusBadge
  label="未指派"
  tone="none"
  appearance="plain"
  showIndicator={false}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 狀態文字，一定要寫出來 |
| `tone` | `BadgeTone` | `—（必填）` | 顏色：plan、active、pause、closed、danger、none |
| `appearance` | `'filled' | 'outline' | 'plain'` | `'filled'` | 外觀：實心、框線、純文字 |
| `showIndicator` | `boolean` | `—` | 前面的圓點；沒給時 none 不顯示、其他顯示 |

---

## 追蹤星號（star-toggle）

追蹤或取消追蹤，點了立即生效。

- 實作來源（Angular 參考）：StarToggle・span[ccStarToggle]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { StarToggle } from '@wucarson/amoebic-react';

{/* 未追蹤 Off：點一下追蹤 */}
<StarToggle label="追蹤案件" on={starred} onChange={setStarred} />

{/* 已追蹤 On：填滿＋星光 */}
<StarToggle label="追蹤案件" on />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `on` | `boolean` | `—（必填）` | 是否追蹤。Vue 用 v-model:on、Angular 用 [(on)] |
| `onChange` | `(on: boolean) => void` | `—` | 切換時呼叫 |
| `label` | `string` | `—（必填）` | 寫出追蹤什麼，給讀屏念，例：追蹤案件 |

---

## 圖示（icon）

共用 24×24 圖示造型，提供 Outline／Filled／Duotone 三種樣式；不適合填色的圖示保留線條呈現。

- 實作來源（Angular 參考）：Icon・svg[ccIcon]
- 使用時機：按鈕、選單、頁籤、提示框、工具列的圖示
- 不要用：說明流程或情境的插圖：改用插圖；元件縮圖：用元件示意圖
- 狀態：Outline、Filled、Duotone
- 無障礙：圖示一律 aria-hidden；只有圖示的按鈕要有 aria-label，例：「刪除」

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="icg" role="list" aria-label="圖示庫"><span role="listitem" title="搜尋" aria-label="搜尋"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="search" data-form="outline" data-ic-preserve="true"><g></g><circle cx="10.25" cy="10.25" r="6.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle><path d="M15.25 15.25L20.5 20.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="關閉" aria-label="關閉"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="x" data-form="outline" data-ic-preserve="true"><g></g><path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="完成" aria-label="完成"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="check" data-form="outline" data-ic-preserve="true"><g></g><path d="M5 12.25L9.5 16.5L19.25 6.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="新增" aria-label="新增"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="plus" data-form="outline" data-ic-preserve="true"><g></g><path d="M12 4.75V19.25M4.75 12H19.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="展開" aria-label="展開"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="chevron-down" data-form="outline" data-ic-preserve="true"><g></g><path d="M6.25 9.25L12 15L17.75 9.25" transform="rotate(0 12 12)" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="刪除" aria-label="刪除"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="trash" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 8.25H18.75V18.5Q18.75 20.5 16.75 20.5H7.25Q5.25 20.5 5.25 18.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M4.25 5.75H19.75M9 5.75V3.5H15V5.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M9.5 11.5V17M14.5 11.5V17" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="編輯" aria-label="編輯"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="edit" data-form="outline" data-ic-preserve="true"><g><path d="M4.25 16.25L15.75 4.75Q16.75 3.75 17.75 4.75L19.25 6.25Q20.25 7.25 19.25 8.25L7.75 19.75L3.75 20.25Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M14.25 7.25L16.75 9.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="複製" aria-label="複製"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="copy" data-form="outline" data-ic-preserve="true"><g><rect x="8" y="8" width="12.25" height="12.75" rx="1.75" ry="1.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M15.25 5.25V4.75Q15.25 3 13.5 3H5Q3 3 3 5V13.5Q3 15.25 4.75 15.25H5.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="連結" aria-label="連結"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="link" data-form="outline" data-ic-preserve="true"><g></g><path d="M9.25 7.25L11 5.5A5 5 0 0 1 18.5 12L16.75 13.75M7.25 9.25L5.5 11A5 5 0 0 0 13 18.5L14.75 16.75M8.75 15.25L15.25 8.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="下載" aria-label="下載"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="download" data-form="outline" data-ic-preserve="true"><g></g><path d="M12 3.75V14.75M7.5 10.25L12 14.75L16.5 10.25M4.25 16.75V18.75Q4.25 20.5 6 20.5H18Q19.75 20.5 19.75 18.75V16.75" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="重設" aria-label="重設"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="refresh" data-form="outline" data-ic-preserve="true"><g></g><path d="M4.75 9.75A7.75 7.75 0 1 1 5 16.75M4.75 4.5V9.75H10" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="更多" aria-label="更多"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="dots" data-form="outline" data-ic-preserve="true"><g></g><circle cx="5.25" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle><circle cx="12" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle><circle cx="18.75" cy="12" r="1.25" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="說明" aria-label="說明"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="info" data-form="outline" data-ic-preserve="true"><g><circle cx="12" cy="12" r="8.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M12 10.75V16.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="7.5" r="0.8" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="成功" aria-label="成功"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="ok" data-form="outline" data-ic-preserve="true"><g><circle cx="12" cy="12" r="8.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M7.75 12.25L10.5 15L16.5 9" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="注意" aria-label="注意"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="warn" data-form="outline" data-ic-preserve="true"><g><path d="M10.25 4.5Q12 1.5 13.75 4.5L21 17.5Q22.5 20 19.5 20H4.5Q1.5 20 3 17.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M12 9.25V13.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="17" r="0.85" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="鎖定" aria-label="鎖定"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="lock" data-form="outline" data-ic-preserve="true"><g><rect x="5" y="10.5" width="14" height="10" rx="2.25" ry="2.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M8 10.5V7.25A4 4 0 0 1 16 7.25V10.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="12" cy="14.25" r="0.85" style="fill:currentColor;stroke:none"></circle><path d="M12 15V17" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(0.6666666666666666 * var(--icp-sw,1.8))"></path></svg></span><span role="listitem" title="首頁" aria-label="首頁"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="home" data-form="outline" data-ic-preserve="true"><g><path d="M3.75 10.75L10.75 4.5Q12 3.5 13.25 4.5L20.25 10.75V18.5Q20.25 20.5 18.25 20.5H14.5V14.75H9.5V20.5H5.75Q3.75 20.5 3.75 18.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g></svg></span><span role="listitem" title="案件" aria-label="案件"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="cases" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 5.5H8V3.5H13V5.5H18.75Q20.75 5.5 20.75 7.5V18.5Q20.75 20.5 18.75 20.5H5.25Q3.25 20.5 3.25 18.5V7.5Q3.25 5.5 5.25 5.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M7.25 9.25V16.75M11.25 10H16.75M11.25 14H15.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="工單" aria-label="工單"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="dispatch" data-form="outline" data-ic-preserve="true"><g><path d="M7 3.5H16.5Q18.5 3.5 18.5 5.5V8.5H15.5Q13 8.5 13 11.5Q13 14.5 15.5 14.5H18.5V18.5Q18.5 20.5 16.5 20.5H7Q5 20.5 5 18.5V5.5Q5 3.5 7 3.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.25 7H11M8.25 17H11" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M16 11.5H21.75M19.25 9L21.75 11.5L19.25 14" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="專案" aria-label="專案"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="folder" data-form="outline" data-ic-preserve="true"><g><path d="M5.25 4.5H9.5L12 7H18.75Q20.75 7 20.75 9V18.5Q20.75 20.5 18.75 20.5H5.25Q3.25 20.5 3.25 18.5V6.5Q3.25 4.5 5.25 4.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.85 14H10.65M13.35 14H15.15" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round;stroke-width:calc(0.6111111111111112 * var(--icp-sw,1.8))"></path><circle cx="7.5" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle><circle cx="12" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle><circle cx="16.5" cy="14" r="1.35" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="報表" aria-label="報表"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="docs" data-form="outline" data-ic-preserve="true"><g><path d="M7 3.5H17Q19 3.5 19 5.5V18.5Q19 20.5 17 20.5H7Q5 20.5 5 18.5V5.5Q5 3.5 7 3.5Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></g><path d="M8.5 7.5H15.5M9 16V12.5M14.5 16V10.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="績效" aria-label="績效"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="chart" data-form="outline" data-ic-preserve="true"><g><circle cx="18.5" cy="6.5" r="2.5" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g><path d="M4.5 15.5L9 11L12.5 13L16.75 8.25M4 20H20" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path></svg></span><span role="listitem" title="日期" aria-label="日期"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="calendar" data-form="outline" data-ic-preserve="true"><g><rect x="3.5" y="5.25" width="17" height="15.25" rx="2" ry="2" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></rect></g><path d="M8 3.25V7M16 3.25V7" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><path d="M4.75 10H19.25" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="8.25" cy="14.5" r="1" style="fill:currentColor;stroke:none"></circle><circle cx="14.75" cy="14.5" r="1" style="fill:currentColor;stroke:none"></circle></svg></span><span role="listitem" title="AI" aria-label="AI"><svg xmlns="http://www.w3.org/2000/svg" class="ic icp-glyph" viewBox="0 0 24 24" aria-hidden="true" data-icon-key="ai" data-form="outline" data-ic-preserve="true"><g><path d="M10.5 3L12.5 8L17.5 10L12.5 12L10.5 17L8.5 12L3.5 10L8.5 8Z" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></path><circle cx="18.5" cy="18.5" r="2" style="fill:none;stroke:currentColor;stroke-width:var(--icp-sw,1.8);stroke-linecap:round;stroke-linejoin:round"></circle></g></svg></span></div><button type="button" class="icg-all">查看全部圖示</button></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Icon } from '@wucarson/amoebic-react';

{/* 整套圖示：共用固定造型；點一下複製 Outline SVG（線寬 2、currentColor） */}
<Icon name="search" />

{/* 線條 Outline： */}
<Icon name="home" />

{/* 填滿 Filled： */}
<Icon name="home" fill />

{/* 尺寸：16px 用在按鈕與表單，20px 用在選單與頁籤，24px 用在空狀態與大按鈕 */}
<Icon name="cases" className="icon-16" />
<Icon name="cases" className="icon-24" />

{/* 雙色：還沒做進套件 */}
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `name` | `IconName` | `—（必填）` | 圖示名稱，例：search、home、cases |
| `fill` | `boolean` | `false` | 填滿版，用在選中；只有部分圖示有 |

---

## 統計卡（stat-row）

一列重點數字，數字變動時滾動更新。

- 實作來源（Angular 參考）：StatRow・[ccStatRow]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { StatRow } from '@wucarson/amoebic-react';

{/* 三個指標：第一個是重點數字（主色） */}
<StatRow
  items={[
    { label: '進行中案件', value: 42, unit: '件', hot: true },
    { label: '本週工時', value: 316, unit: '小時' },
    { label: '逾期工單', value: 7, unit: '件' },
  ]}
/>

{/* 兩個指標： */}
<StatRow
  items={[
    { label: '本週工時', value: 316, unit: '小時' },
    { label: '逾期工單', value: 7, unit: '件' },
  ]}
/>

{/* 放在卡片裡：卡片（ly-panel）裡自動改扁平淡底：無框線、無陰影，避免卡片裡放卡片 */}
<div className="ly-panel">
  <StatRow
    items={[
      { label: '本週工時', value: 316, unit: '小時' },
      { label: '逾期工單', value: 7, unit: '件' },
    ]}
  />
</div>

{/* 加圖示 Icon：一排很多張、標題相近時用：右上角 32px 淡色底塊＋18px 圖示；重點卡用淡主色；同一排全部都加 */}
<StatRow
  items={[
    { label: '進行中案件', value: 42, unit: '件', icon: 'cases' },
    { label: '逾期工單', value: 7, unit: '件', icon: 'warn' },
  ]}
/>

{/* 總數在前 Lead：第一張是總數、後面是組成時用：放不下一排時總數佔滿一列，組成在下面並排（依卡片最小寬自動判斷） */}
<StatRow
  items={[
    { label: '本月工時', value: 1240, unit: '小時', hot: true },
    { label: '設計部', value: 760, unit: '小時' },
    { label: '工程部', value: 480, unit: '小時' },
  ]}
  lead
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `StatItem[]` | `—（必填）` | 2–4 個數字：label 名稱、value 數值、unit 單位、hot 重點（主色）、icon 圖示 |
| `lead` | `boolean` | `false` | 第一張是總數、後面是組成；放不下一排時總數佔滿一列 |
| `animate` | `boolean` | `false` | 第一次顯示時數字滾上來，之後數字變動時滾動更新 |

---

## 分段統計條（segmented-bar）

一條橫條呈現各狀態的比例，下方附圖例與數量。

- 實作來源（Angular 參考）：SegmentedBar・[ccSegmentedBar]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { SegmentedBar } from '@wucarson/amoebic-react';

{/* 四個狀態：總數＋比例條＋圖例數字 */}
<SegmentedBar
  segments={[
    { label: '進行中', value: 43 },
    { label: '待審核', value: 18 },
    { label: '已完成', value: 55 },
    { label: '未開始', value: 12 },
  ]}
  unit="件工單"
/>

{/* 兩個狀態： */}
<SegmentedBar
  segments={[
    { label: '已完成', value: 32, color: 'var(--success)' },
    { label: '未開始', value: 8, color: 'var(--line-strong)' },
  ]}
  unit="件工單"
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `segments` | `BarSegment[]` | `—（必填）` | 每一段：label 名稱、value 數量、color 顏色（沒給依序用預設色） |
| `unit` | `string` | `'件'` | 總數後的單位 |
| `animate` | `boolean` | `false` | 第一次顯示時數字滾上來，之後數字變動時滾動更新 |

---

## 流程步驟（stepper）

流程階段：完成打勾、目前加框、未開始虛線。

- 實作來源（Angular 參考）：Stepper・[ccStepper]
- 使用時機：案件、工單的處理階段
- 不要用：可任意跳的步驟：用頁籤
- 狀態：Done、Current、Upcoming
- 無障礙：目前階段 aria-current=step

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="fl" style="width:100%"><div class="fs done"><p><svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>待指派</p><small>11-04 完成</small></div><div class="fs cur"><p><svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>處理中</p><small>李小美・進行中</small></div><div class="fs todo"><p><svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>待審核</p><small>未開始</small></div><div class="fs todo"><p><svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>已結案</p><small>未開始</small></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Stepper } from '@wucarson/amoebic-react';

{/* 標準 Default：完成打勾、目前加框、未開始虛線 */}
<Stepper
  current={1}
  steps={[
    { label: '待指派', note: '11-04 完成' },
    { label: '處理中', note: '李小美・進行中' },
    { label: '待審核' },
    { label: '已結案' },
  ]}
/>

{/* 圓點細線、節點連線：還沒做進套件 */}
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `steps` | `StepperStep[]` | `—（必填）` | 每一步：label 名稱、note 補充（完成日、負責人）；未開始可省略 note |
| `current` | `number` | `—（必填）` | 目前是第幾步，從 0 開始；之前的都算完成，-1＝都還沒開始 |

---

## 核取方塊（checkbox）

多選、要按儲存才生效；全選有半選狀態。

- 實作來源（Angular 參考）：Checkbox・[ccCheckbox]
- 使用時機：批次選取、表單多選
- 不要用：立即生效的開關：用開關
- 狀態：Unchecked、Checked、Indeterminate、Disabled
- 無障礙：原生 checkbox，半選用 indeterminate

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="cks"><div class="ck all some"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>全選</span></div><div class="ck on"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>官網改版</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>會員系統升級</span></div><div class="ck"><i><svg class="ic chk icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg><svg class="ic dash icx" viewBox="0 0 24 24"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></i><span>報表模組</span></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Checkbox } from '@wucarson/amoebic-react';

{/* 單一 Single：點標籤也能勾 */}
<Checkbox label="同步通知負責人" checked={sync} onChange={setSync} />

{/* 全選 Select all：部分選取時顯示半選 */}
<Checkbox label="全部成員" selectAll checked={all} indeterminate={some} onChange={setAll} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `checked` | `boolean` | `false` | 是否勾選。Vue 用 v-model、Angular 用 [(checked)] |
| `defaultChecked` | `boolean` | `false` | 初始值；不需要自己存狀態時用 |
| `indeterminate` | `boolean` | `false` | 部分勾選，用在「全選」 |
| `onChange` | `(checked: boolean) => void` | `—` | 勾選或取消時呼叫 |
| `label` | `string` | `—` | 名稱；沒有時要給 aria-label |
| `selectAll` | `boolean` | `false` | 全選列：粗體、下方分隔線 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 單選清單（radio-group）

從少數互斥選項選一個，選項都看得到。

- 實作來源（Angular 參考）：RadioGroup・[ccRadioGroup]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { RadioGroup } from '@wucarson/amoebic-react';

{/* 清單 List：選項短、不需說明 */}
<RadioGroup
  aria-label="分組方式"
  value={groupBy}
  onChange={setGroupBy}
  options={[
    { value: 'dept', label: '依部門' },
    { value: 'project', label: '依專案' },
    { value: 'member', label: '依成員' },
  ]}
/>

{/* 帶說明 With description：選項要比較差異時 */}
<RadioGroup
  aria-label="開始方式"
  value={mode}
  onChange={setMode}
  options={[
    { value: 'after', label: '完成後開始', description: '前一個完成才開始' },
    { value: 'same', label: '同時進行', description: '可以一起做' },
  ]}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `options` | `RadioOption[]` | `—（必填）` | 2–5 個選項：value、label，可加 description 說明、disabled 停用 |
| `value` | `string` | `—` | 選中的值。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: string) => void` | `—` | 選取後呼叫 |
| `single` | `boolean` | `false` | 只有一個選項，不包外層清單 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 長條圖（bar-chart）

比較各類別的數量，滑過顯示數值。

- 實作來源（Angular 參考）：BarChart・Angular：ccBarChart
- 使用時機：每天告警數、各站點件數
- 不要用：看趨勢：用折線圖
- 狀態：Grow、Hover、Peak
- 無障礙：label 必填：讀屏念出名稱與每個數值

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="bars"><div class="bar" style="--k:0"><div><i style="--h: 42%;"></i></div>一</div><div class="bar" style="--k:1"><div><i style="--h: 58%;"></i></div>二</div><div class="bar" style="--k:2"><div><i style="--h: 75%;"></i></div>三</div><div class="bar max" style="--k:3"><div><i style="--h: 96%;"></i></div>四</div><div class="bar" style="--k:4"><div><i style="--h: 64%;"></i></div>五</div><div class="bar" style="--k:5"><div><i style="--h: 30%;"></i></div>六</div><div class="bar" style="--k:6"><div><i style="--h: 22%;"></i></div>日</div></div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 圖表名稱，讀屏會念出名稱與每個數值 |
| `items` | `{ label, value }[]` | `—（必填）` | 3–12 個類別；最高的一根用主色 |
| `unit` | `string` | `''` | 數值單位，例：件 |
| `max` | `number` | `—` | 長條的上限；沒給用最大值 |
| `loading` | `boolean` | `false` | 載入中：沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 |
| `error` | `boolean | string` | `false` | 載入失敗，可給說明文字；已有資料時保留資料，下方加一行提示 |
| `emptyText` | `string` | `'目前沒有資料'` | 沒有資料時的文字；空字串＝不顯示 |
| `onRetry` | `() => void` | `—` | 按「重試」（Vue：@retry；Angular：(retry)） |

---

## 圓餅圖（pie-chart）

整體的組成比例，中央顯示目前項目。

- 實作來源（Angular 參考）：PieChart・Angular：ccPieChart
- 使用時機：各類告警佔比
- 不要用：類別超過 5 個或比例接近：用長條圖
- 狀態：Hover、Focus、Center value
- 無障礙：圖例列出數值與百分比；圖例列可用 Tab 聚焦，中央顯示佔比

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="pie">
        <div class="pie-c"><svg viewBox="0 0 120 120"><defs><linearGradient id="pg0" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c1) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c1)"></stop></linearGradient><linearGradient id="pg1" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c3) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c3)"></stop></linearGradient><linearGradient id="pg2" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c2) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c2)"></stop></linearGradient><linearGradient id="pg3" gradientUnits="userSpaceOnUse" x1="12" y1="12" x2="108" y2="108"><stop offset="0" style="stop-color:color-mix(in srgb, var(--c4) 55%, #fff)"></stop><stop offset="1" style="stop-color:var(--c4)"></stop></linearGradient></defs><path class="sg" fill="url(#pg0)" style="--c:var(--c1)" d="M114.98 61.50A55 55 0 0 1 16.40 93.53L27.73 85.30A41 41 0 0 0 100.97 61.50Z"></path><path class="sg" fill="url(#pg1)" style="--c:var(--c3)" d="M14.64 91.10A55 55 0 0 1 31.21 13.14L38.21 25.27A41 41 0 0 0 25.97 82.87Z"></path><path class="sg" fill="url(#pg2)" style="--c:var(--c2)" d="M33.81 11.64A55 55 0 0 1 95.67 18.14L86.30 28.55A41 41 0 0 0 40.81 23.77Z"></path><path class="sg" fill="url(#pg3)" style="--c:var(--c4)" d="M97.90 20.15A55 55 0 0 1 114.98 58.50L100.97 58.50A41 41 0 0 0 88.53 30.56Z"></path></svg><div class="pie-m"><b class="roll num"><span>120</span></b><small class="roll"><span>本月告警</span></small></div></div>
        <div class="pie-l"><div class="pie-r"><i style="--c:var(--c1)"></i><span>設備異常</span><b>48</b><em>40%</em></div><div class="pie-r"><i style="--c:var(--c3)"></i><span>通訊中斷</span><b>32</b><em>27%</em></div><div class="pie-r"><i style="--c:var(--c2)"></i><span>電力</span><b>24</b><em>20%</em></div><div class="pie-r"><i style="--c:var(--c4)"></i><span>環境</span><b>16</b><em>13%</em></div></div>
      </div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 圖表名稱，讀屏會念出名稱與每個數值 |
| `items` | `{ label, value, color? }[]` | `—（必填）` | 2–5 個部分；沒給顏色依序用系列色 |
| `unit` | `string` | `''` | 數值單位，例：件 |
| `totalLabel` | `string` | `'總計'` | 中央總數下方的說明 |
| `loading` | `boolean` | `false` | 載入中：沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 |
| `error` | `boolean | string` | `false` | 載入失敗，可給說明文字；已有資料時保留資料，下方加一行提示 |
| `emptyText` | `string` | `'目前沒有資料'` | 沒有資料時的文字；空字串＝不顯示 |
| `onRetry` | `() => void` | `—` | 按「重試」（Vue：@retry；Angular：(retry)） |

---

## 折線圖（line-chart）

看隨時間的趨勢，可疊去年虛線比較；單位不同的量可同圖（最多 4 條線、3 個 Y 軸）。

- 實作來源（Angular 參考）：LineChart・Angular：ccLineChart
- 使用時機：每月告警數、每小時負載
- 不要用：類別比較：用長條圖
- 狀態：Draw、Hover cursor、Legend toggle（淡出／畫出、軸跟著變形）、Multi-axis
- 無障礙：label 必填：讀屏念出名稱與每個數值；方向鍵逐點看數值，Home／End 跳到頭尾

### HTML 結構（class 對應 components.css）
```html
<div class="lg cell-lg" role="group" aria-label="圖例：點選顯示或隱藏"><button type="button" aria-pressed="true"><i class="ln grd"></i>今年</button><button type="button" aria-pressed="true"><i class="ln dsh" style="--c:var(--line-strong)"></i>去年</button></div>
      <div class="lc"><svg viewBox="0 0 714 320"><defs><linearGradient id="lgA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--c2)"></stop><stop offset=".55" style="stop-color:var(--c1)"></stop><stop offset="1" style="stop-color:var(--c3)"></stop></linearGradient><linearGradient id="lgArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c1);stop-opacity:.32"></stop><stop offset="1" style="stop-color:var(--c1);stop-opacity:0"></stop></linearGradient></defs><g class="grid"><line class="gl" x1="30" x2="702" y1="296" y2="296"></line><text x="24" y="300" text-anchor="end">0</text><line class="gl" x1="30" x2="702" y1="225" y2="225"></line><text x="24" y="229" text-anchor="end">30</text><line class="gl" x1="30" x2="702" y1="154" y2="154"></line><text x="24" y="158" text-anchor="end">60</text><line class="gl" x1="30" x2="702" y1="83" y2="83"></line><text x="24" y="87" text-anchor="end">90</text><line class="gl" x1="30" x2="702" y1="12" y2="12"></line><text x="24" y="16" text-anchor="end">120</text><text x="30" y="314" text-anchor="middle">1月</text><text x="91.0909090909091" y="314" text-anchor="middle">2月</text><text x="152.1818181818182" y="314" text-anchor="middle">3月</text><text x="213.27272727272728" y="314" text-anchor="middle">4月</text><text x="274.3636363636364" y="314" text-anchor="middle">5月</text><text x="335.45454545454544" y="314" text-anchor="middle">6月</text><text x="396.54545454545456" y="314" text-anchor="middle">7月</text><text x="457.6363636363636" y="314" text-anchor="middle">8月</text><text x="518.7272727272727" y="314" text-anchor="middle">9月</text><text x="579.8181818181819" y="314" text-anchor="middle">10月</text><text x="640.9090909090909" y="314" text-anchor="middle">11月</text><text x="702" y="314" text-anchor="middle">12月</text></g><path class="ar" d="M30,196.6 C40.99636363636364,194.04399999999998 69.09818181818181,183.678 91.0909090909091,182.4 C113.08363636363637,181.122 130.1890909090909,193.76 152.1818181818182,189.5 C174.17454545454547,185.24 191.28,165.9753333333333 213.27272727272728,158.73333333333332 C235.26545454545456,151.49133333333333 252.3709090909091,147.98866666666666 274.3636363636364,149.26666666666665 C296.35636363636365,150.54466666666664 313.46181818181816,169.24133333333333 335.45454545454544,165.83333333333334 C357.4472727272727,162.42533333333336 374.5527272727273,139.2793333333333 396.54545454545456,130.33333333333331 C418.53818181818184,121.38733333333332 435.64363636363635,116.98533333333333 457.6363636363636,116.13333333333334 C479.6290909090909,115.28133333333335 496.73454545454547,129.008 518.7272727272727,125.60000000000001 C540.72,122.19200000000001 557.8254545454546,104.86800000000002 579.8181818181819,97.20000000000002 C601.8109090909091,89.53200000000001 618.9163636363636,88.11200000000001 640.9090909090909,83 C662.9018181818182,77.88799999999999 691.0036363636364,71.35599999999998 702,68.79999999999998 L702,296 L30,296 Z" style="opacity: 0;"></path><path class="lb" d="M30,220.26666666666668 C40.99636363636364,218.9886666666667 69.09818181818181,215.72266666666667 91.0909090909091,213.16666666666666 C113.08363636363637,210.61066666666665 130.1890909090909,208.19666666666666 152.1818181818182,206.06666666666666 C174.17454545454547,203.93666666666667 191.28,203.88933333333335 213.27272727272728,201.33333333333334 C235.26545454545456,198.77733333333333 252.3709090909091,194.42266666666666 274.3636363636364,191.86666666666665 C296.35636363636365,189.31066666666663 313.46181818181816,189.68933333333337 335.45454545454544,187.13333333333335 C357.4472727272727,184.57733333333334 374.5527272727273,180.22266666666667 396.54545454545456,177.66666666666666 C418.53818181818184,175.11066666666665 435.64363636363635,175.06333333333333 457.6363636363636,172.93333333333334 C479.6290909090909,170.80333333333334 496.73454545454547,168.38933333333335 518.7272727272727,165.83333333333334 C540.72,163.27733333333333 557.8254545454546,161.28933333333333 579.8181818181819,158.73333333333332 C601.8109090909091,156.1773333333333 618.9163636363636,154.18933333333337 640.9090909090909,151.63333333333335 C662.9018181818182,149.07733333333334 691.0036363636364,145.81133333333332 702,144.53333333333333"></path><path class="la" d="M30,196.6 C40.99636363636364,194.04399999999998 69.09818181818181,183.678 91.0909090909091,182.4 C113.08363636363637,181.122 130.1890909090909,193.76 152.1818181818182,189.5 C174.17454545454547,185.24 191.28,165.9753333333333 213.27272727272728,158.73333333333332 C235.26545454545456,151.49133333333333 252.3709090909091,147.98866666666666 274.3636363636364,149.26666666666665 C296.35636363636365,150.54466666666664 313.46181818181816,169.24133333333333 335.45454545454544,165.83333333333334 C357.4472727272727,162.42533333333336 374.5527272727273,139.2793333333333 396.54545454545456,130.33333333333331 C418.53818181818184,121.38733333333332 435.64363636363635,116.98533333333333 457.6363636363636,116.13333333333334 C479.6290909090909,115.28133333333335 496.73454545454547,129.008 518.7272727272727,125.60000000000001 C540.72,122.19200000000001 557.8254545454546,104.86800000000002 579.8181818181819,97.20000000000002 C601.8109090909091,89.53200000000001 618.9163636363636,88.11200000000001 640.9090909090909,83 C662.9018181818182,77.88799999999999 691.0036363636364,71.35599999999998 702,68.79999999999998" style="stroke-dasharray: 709.627; stroke-dashoffset: 709.627;"></path></svg><i class="lc-g"></i><i class="lc-d"></i><div class="lc-t"></div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 圖表名稱，讀屏會念出名稱與每個數值 |
| `labels` | `string[]` | `—（必填）` | X 軸標籤，例：月份 |
| `series` | `{ name, values }[]` | `—（必填）` | 第一個是主系列；第二個是比較用的虛線 |
| `unit` | `string` | `''` | 數值單位，例：件 |
| `max` | `number` | `—` | 縱軸上限；沒給依資料取整 |
| `height` | `number` | `220` | 圖的高度（px） |
| `loading` | `boolean` | `false` | 載入中：沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 |
| `error` | `boolean | string` | `false` | 載入失敗，可給說明文字；已有資料時保留資料，下方加一行提示 |
| `emptyText` | `string` | `'目前沒有資料'` | 沒有資料時的文字；空字串＝不顯示 |
| `onRetry` | `() => void` | `—` | 按「重試」（Vue：@retry；Angular：(retry)） |

---

## 堆疊圖（stacked-chart）

同時看總量與各狀態組成。

- 實作來源（Angular 參考）：StackedChart・Angular：ccStackedChart
- 使用時機：各區告警依等級
- 不要用：只看單一指標：用長條圖
- 狀態：Grow、Hover segment、Legend toggle（點圖例隱藏）、Peak label＋縱軸（類別多時只標最高的一根）
- 無障礙：圖例與數值要能讀；滑過圖例只看那個系列

### HTML 結構（class 對應 components.css）
```html
<div class="lg cell-lg" role="group" aria-label="圖例：點選顯示或隱藏"><button type="button" aria-pressed="true"><i style="--c:var(--primary)"></i>緊急</button><button type="button" aria-pressed="true"><i style="--c:color-mix(in srgb, var(--primary) 58%, var(--surface))"></i>重要</button><button type="button" aria-pressed="true"><i style="--c:color-mix(in srgb, var(--primary) 28%, var(--surface))"></i>一般</button></div>
      <div class="body"><div class="stk"><div class="stk-c" style="--k:0"><div class="stk-p"><div class="stk-bar" style="--h: 68.18181818181817%;"><b class="roll num" data-v="30"><span>30</span></b><i style="--c: var(--primary); --f: 4;"></i><i style="--c: color-mix(in srgb, var(--primary) 58%, var(--surface)); --f: 8;"></i><i style="--c: color-mix(in srgb, var(--primary) 28%, var(--surface)); --f: 18;"></i></div></div><span>北區</span></div><div class="stk-c" style="--k:1"><div class="stk-p"><div class="stk-bar" style="--h: 90.9090909090909%;"><b class="roll num" data-v="40"><span>40</span></b><i style="--c: var(--primary); --f: 6;"></i><i style="--c: color-mix(in srgb, var(--primary) 58%, var(--surface)); --f: 12;"></i><i style="--c: color-mix(in srgb, var(--primary) 28%, var(--surface)); --f: 22;"></i></div></div><span>中區</span></div><div class="stk-c" style="--k:2"><div class="stk-p"><div class="stk-bar" style="--h: 61.36363636363637%;"><b class="roll num" data-v="27"><span>27</span></b><i style="--c: var(--primary); --f: 9;"></i><i style="--c: color-mix(in srgb, var(--primary) 58%, var(--surface)); --f: 6;"></i><i style="--c: color-mix(in srgb, var(--primary) 28%, var(--surface)); --f: 12;"></i></div></div><span>南區</span></div><div class="stk-c" style="--k:3"><div class="stk-p"><div class="stk-bar" style="--h: 52.27272727272727%;"><b class="roll num" data-v="23"><span>23</span></b><i style="--c: var(--primary); --f: 3;"></i><i style="--c: color-mix(in srgb, var(--primary) 58%, var(--surface)); --f: 5;"></i><i style="--c: color-mix(in srgb, var(--primary) 28%, var(--surface)); --f: 15;"></i></div></div><span>東區</span></div><div class="stk-c" style="--k:4"><div class="stk-p"><div class="stk-bar" style="--h: 29.545454545454547%;"><b class="roll num" data-v="13"><span>13</span></b><i style="--c: var(--primary); --f: 2;"></i><i style="--c: color-mix(in srgb, var(--primary) 58%, var(--surface)); --f: 3;"></i><i style="--c: color-mix(in srgb, var(--primary) 28%, var(--surface)); --f: 8;"></i></div></div><span>離島</span></div></div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 圖表名稱，讀屏會念出名稱與每個數值 |
| `labels` | `string[]` | `—（必填）` | 每根長條的類別 |
| `series` | `{ name, values, color? }[]` | `—（必填）` | 2–4 個系列（每根長條的分段） |
| `unit` | `string` | `''` | 數值單位，例：件 |
| `max` | `number` | `—` | 縱軸上限；沒給依資料取整 |
| `height` | `number` | `130` | 高度（px）；同一列卡片要等高時用 |
| `loading` | `boolean` | `false` | 載入中：沒有資料時顯示骨架；已有資料時保留資料，上緣跑一條細線 |
| `error` | `boolean | string` | `false` | 載入失敗，可給說明文字；已有資料時保留資料，下方加一行提示 |
| `emptyText` | `string` | `'目前沒有資料'` | 沒有資料時的文字；空字串＝不顯示 |
| `onRetry` | `() => void` | `—` | 按「重試」（Vue：@retry；Angular：(retry)） |

---

## 趨勢統計卡（stat-trend）

統計卡加上和前期比較的變化（箭頭是增減、顏色是好壞），以及迷你趨勢線或目標進度。

- 實作來源（Angular 參考）：StatTrend・[ccStatTrend]
- 使用時機：戰情室最上方的重點數字
- 不要用：只要數字、不用比較：用統計卡；沒有好壞之分的數字：變化用中性灰
- 狀態：Count up、Delta、Neutral、Sparkline、Target
- 無障礙：箭頭不念；讀屏念「比昨日增加 15%，變差」；比例的變化寫「個百分點」，不寫 %

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="stats">
        <div class="stat"><span>未處理告警</span><div class="st-m"><p><b class="num">23</b><small>件</small></p><div class="spk"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><line class="spk-bl" x1="0" x2="100" y1="16.56" y2="16.56"></line><g><path fill="url(#spk1)" d="M0.00,22.16L9.09,19.92L18.18,21.04L27.27,18.80L36.36,16.56L45.45,17.68L54.55,15.44L63.64,13.20L72.73,14.32L81.82,12.08L90.91,13.20L100.00,9.84L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,22.16L9.09,19.92L18.18,21.04L27.27,18.80L36.36,16.56L45.45,17.68L54.55,15.44L63.64,13.20L72.73,14.32L81.82,12.08L90.91,13.20L100.00,9.84"></path></g></svg><i class="spk-d" style="top: 30.75%;"></i></div></div><p class="st-dr"><strong class="st-d up bad" aria-hidden="true"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.5l4.2 6.5H.8z"></path></svg><i class="num">15%</i></strong><em aria-hidden="true">較昨日</em><em class="st-sr">比昨日增加 15%，變差</em></p></div>
        <div class="stat"><span>平均處理時間</span><div class="st-m"><p><b class="num">18</b><small>分鐘</small></p><div class="spk"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><line class="spk-bl" x1="0" x2="100" y1="13.20" y2="13.20"></line><g><path fill="url(#spk2)" d="M0.00,7.60L9.09,9.00L18.18,7.60L27.27,10.40L36.36,11.80L45.45,11.80L54.55,13.20L63.64,14.60L72.73,16.00L81.82,16.00L90.91,17.40L100.00,18.80L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,7.60L9.09,9.00L18.18,7.60L27.27,10.40L36.36,11.80L45.45,11.80L54.55,13.20L63.64,14.60L72.73,16.00L81.82,16.00L90.91,17.40L100.00,18.80"></path></g></svg><i class="spk-d" style="top: 58.75%;"></i></div></div><p class="st-dr"><strong class="st-d down good" aria-hidden="true"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.5l4.2 6.5H.8z"></path></svg><i class="num">8%</i></strong><em aria-hidden="true">較昨日</em><em class="st-sr">比昨日減少 8%，變好</em></p></div>
        <div class="stat"><span>本月結案</span><div class="st-m"><p><b class="num">842</b><small>件</small></p></div><div class="st-t" style="--p:84.2%"><i></i><p class="st-tc"><strong class="num">84%</strong><em>已達成</em><em class="r">目標</em><strong class="num">1,000</strong></p></div></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { StatTrend } from '@wucarson/amoebic-react';

{/* 加圖示：右上角 32px 淡色底塊＋18px 圖示；紅綠只留給變化值 */}
<StatTrend
  items={[{
    label: '未處理告警', value: 23, unit: '件',
    icon: 'bell',
    delta: 15, better: 'down',
    trend: [12, 15, 17, 20, 23],
  }]}
/>

{/* 變差：增加是壞事（告警、延遲）：紅 */}
<StatTrend
  items={[{
    label: '未處理告警', value: 23, unit: '件',
    delta: 15, better: 'down',
    trend: [12, 15, 17, 20, 23],
  }]}
/>

{/* 變好：減少是好事：綠 */}
<StatTrend
  items={[{
    label: '平均處理時間', value: 18, unit: '分鐘',
    delta: -8, better: 'down',
    trend: [26, 24, 22, 20, 18],
  }]}
/>

{/* 中性：沒有好壞之分：灰 */}
<StatTrend
  items={[{
    label: '在線設備', value: 1204, unit: '台',
    delta: 2,
  }]}
/>

{/* 百分點：比例的變化寫「個百分點」 */}
<StatTrend
  items={[{
    label: '設備妥善率', value: 92, unit: '%',
    delta: 3, deltaUnit: 'pt', better: 'up',
  }]}
/>

{/* 目標進度：進度條＋達成率與目標 */}
<StatTrend
  items={[{
    label: '本月結案', value: 842, unit: '件',
    target: 1000,
  }]}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `TrendStat[]` | `—（必填）` | 2–4 個數字：統計卡的欄位，加上 delta 變化、deltaUnit 單位、better 哪個方向是變好、compare 比較對象、trend 走勢、baseline 平均線、target 目標 |
| `animate` | `boolean` | `false` | 第一次顯示時數字滾上來，之後數字變動時滾動更新 |

---

## 迷你趨勢線（sparkline）

沒有座標軸的小折線，放在表格、清單、統計卡或句子裡看走勢；可加門檻（超過整列轉紅）或基準線（平均、目標、上期）。

- 實作來源（Angular 參考）：Sparkline・Angular：ccSparkline
- 使用時機：各站點負載、近 24 小時走勢
- 不要用：要讀精確數值或比較多條線：用折線圖
- 狀態：Live、Threshold、Baseline、Inline
- 無障礙：旁邊有數值時隱藏；單獨使用時用 role="img" 寫出走勢，例：持續上升

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="spl">
        <div class="spr"><span>北區負載</span><div class="spk"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><line class="spk-th" x1="0" x2="100" y1="5.77" y2="5.77"></line><g><path fill="url(#spk3)" d="M0.00,18.15L4.35,14.38L8.70,11.15L13.04,11.69L17.39,10.62L21.74,13.85L26.09,14.92L30.43,16.00L34.78,20.31L39.13,21.38L43.48,24.08L47.83,23.00L52.17,20.31L56.52,19.77L60.87,16.00L65.22,14.92L69.57,12.23L73.91,10.08L78.26,12.23L82.61,12.23L86.96,16.00L91.30,17.62L95.65,19.23L100.00,22.46L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,18.15L4.35,14.38L8.70,11.15L13.04,11.69L17.39,10.62L21.74,13.85L26.09,14.92L30.43,16.00L34.78,20.31L39.13,21.38L43.48,24.08L47.83,23.00L52.17,20.31L56.52,19.77L60.87,16.00L65.22,14.92L69.57,12.23L73.91,10.08L78.26,12.23L82.61,12.23L86.96,16.00L91.30,17.62L95.65,19.23L100.00,22.46"></path></g></svg><i class="spk-d" style="top: 70.19%;"></i></div><b class="num">54%</b></div>
        <div class="spr"><span>中區負載</span><div class="spk"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><line class="spk-th" x1="0" x2="100" y1="5.77" y2="5.77"></line><g><path fill="url(#spk4)" d="M0.00,14.92L4.35,17.08L8.70,17.62L13.04,18.69L17.39,22.46L21.74,23.54L26.09,26.23L30.43,25.15L34.78,23.00L39.13,23.00L43.48,19.77L47.83,19.23L52.17,16.54L56.52,14.38L60.87,16.00L65.22,16.00L69.57,19.23L73.91,20.31L78.26,21.38L82.61,24.62L86.96,24.62L91.30,26.23L95.65,24.08L100.00,21.38L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,14.92L4.35,17.08L8.70,17.62L13.04,18.69L17.39,22.46L21.74,23.54L26.09,26.23L30.43,25.15L34.78,23.00L39.13,23.00L43.48,19.77L47.83,19.23L52.17,16.54L56.52,14.38L60.87,16.00L65.22,16.00L69.57,19.23L73.91,20.31L78.26,21.38L82.61,24.62L86.96,24.62L91.30,26.23L95.65,24.08L100.00,21.38"></path></g></svg><i class="spk-d" style="top: 66.83%;"></i></div><b class="num">56%</b></div>
        <div class="spr"><span>南區負載</span><div class="spk"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><line class="spk-th" x1="0" x2="100" y1="5.77" y2="5.77"></line><g><path fill="url(#spk5)" d="M0.00,14.38L4.35,13.85L8.70,15.46L13.04,13.85L17.39,11.15L21.74,11.15L26.09,7.92L30.43,7.92L34.78,5.23L39.13,4.15L43.48,6.31L47.83,6.85L52.17,10.62L56.52,12.23L60.87,13.31L65.22,16.54L69.57,16.54L73.91,18.15L78.26,16.54L82.61,13.85L86.96,13.85L91.30,10.62L95.65,10.62L100.00,8.46L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,14.38L4.35,13.85L8.70,15.46L13.04,13.85L17.39,11.15L21.74,11.15L26.09,7.92L30.43,7.92L34.78,5.23L39.13,4.15L43.48,6.31L47.83,6.85L52.17,10.62L56.52,12.23L60.87,13.31L65.22,16.54L69.57,16.54L73.91,18.15L78.26,16.54L82.61,13.85L86.96,13.85L91.30,10.62L95.65,10.62L100.00,8.46"></path></g></svg><i class="spk-d" style="top: 26.44%;"></i></div><b class="num">80%</b></div>
        <div class="spr"><span>東區負載</span><div class="spk"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><line class="spk-th" x1="0" x2="100" y1="5.77" y2="5.77"></line><g><path fill="url(#spk6)" d="M0.00,25.15L4.35,25.69L8.70,23.00L13.04,23.00L17.39,19.77L21.74,17.62L26.09,18.69L30.43,18.15L34.78,20.85L39.13,21.38L43.48,22.46L47.83,25.69L52.17,25.69L56.52,27.85L60.87,26.23L65.22,24.08L69.57,24.08L73.91,20.85L78.26,20.85L82.61,18.69L86.96,17.08L91.30,19.23L95.65,19.23L100.00,23.00L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,25.15L4.35,25.69L8.70,23.00L13.04,23.00L17.39,19.77L21.74,17.62L26.09,18.69L30.43,18.15L34.78,20.85L39.13,21.38L43.48,22.46L47.83,25.69L52.17,25.69L56.52,27.85L60.87,26.23L65.22,24.08L69.57,24.08L73.91,20.85L78.26,20.85L82.61,18.69L86.96,17.08L91.30,19.23L95.65,19.23L100.00,23.00"></path></g></svg><i class="spk-d" style="top: 71.88%;"></i></div><b class="num">53%</b></div>
      </div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `values` | `number[]` | `—（必填）` | 數值（舊→新），8–30 個點 |
| `label` | `string` | `—` | 單獨使用時給：讀屏念出走勢與目前值；旁邊已有數字時不給 |
| `threshold` | `number` | `—` | 門檻（灰色虛線） |
| `baseline` | `number` | `—` | 基準線（灰色點線）：平均、目標、上期 |
| `min／max` | `number` | `依資料` | 縱軸範圍 |
| `tone` | `'ok' | 'warn' | 'bad'` | `主色` | 線色；超過門檻時改 bad |
| `size` | `'sm' | 'md'` | `'md'` | sm：放在句子裡 |

---

## 儀表（gauge）

半環儀表看目前值落在哪個區間；外圈標出警告、危險門檻，跨過門檻整個儀表換色並寫出區間；危險時末端光暈一亮一暗。

- 實作來源（Angular 參考）：Gauge・Angular：ccGauge
- 使用時機：CPU、溫度、負載率等有上下限的即時值
- 不要用：沒有上限或要看變化：用統計卡或迷你趨勢線；表格列或空間有限：用量表
- 狀態：Live、Warn、Danger、S／M／L
- 無障礙：role="meter"，aria-valuetext 念出數值、單位與區間，例：31 °C，警告

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="gauges"><div class="gg" role="meter" aria-label="CPU 負載" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64 %，正常"><div class="gg-c"><svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="ggl0" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="106" y2="0"><stop offset="0" style="stop-color:color-mix(in srgb, var(--gg-c) 45%, #fff)"></stop><stop offset="1" style="stop-color:var(--gg-c)"></stop></linearGradient></defs><path class="gg-tr" d="M20.16 83.00A46 46 0 1 1 99.84 83.00"></path><circle class="gg-h" r="10" cx="85.46" cy="21.69"></circle><path class="gg-v" d="M20.16 83.00A46 46 0 1 1 99.84 83.00" pathLength="100" style="stroke: url(&quot;#ggl0&quot;); stroke-dasharray: 64, 200;"></path><circle class="gg-k" cx="94.18" cy="29.22" r="2.6"></circle><circle class="gg-k" cx="105.75" cy="64.81" r="2.6"></circle><text x="20.16" y="97" text-anchor="middle">0</text><text x="99.84" y="97" text-anchor="middle">100</text></svg><div class="gg-m"><b class="num">64</b><small>%</small><em class="gg-s"><i>正常</i><i>警告</i><i>危險</i></em></div></div><p class="gg-l">CPU 負載</p></div><div class="gg" role="meter" aria-label="機房溫度" aria-valuemin="15" aria-valuemax="40" aria-valuenow="26" aria-valuetext="26 °C，正常"><div class="gg-c"><svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="ggl1" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="106" y2="0"><stop offset="0" style="stop-color:color-mix(in srgb, var(--gg-c) 45%, #fff)"></stop><stop offset="1" style="stop-color:var(--gg-c)"></stop></linearGradient></defs><path class="gg-tr" d="M20.16 83.00A46 46 0 1 1 99.84 83.00"></path><circle class="gg-h" r="10" cx="48.56" cy="15.45"></circle><path class="gg-v" d="M20.16 83.00A46 46 0 1 1 99.84 83.00" pathLength="100" style="stroke: url(&quot;#ggl1&quot;); stroke-dasharray: 44, 200;"></path><circle class="gg-k" cx="78.71" cy="17.98" r="2.6"></circle><circle class="gg-k" cx="103.75" cy="45.79" r="2.6"></circle><text x="20.16" y="97" text-anchor="middle">15</text><text x="99.84" y="97" text-anchor="middle">40</text></svg><div class="gg-m"><b class="num">26</b><small>°C</small><em class="gg-s"><i>正常</i><i>警告</i><i>危險</i></em></div></div><p class="gg-l">機房溫度</p></div><div class="gg" role="meter" aria-label="UPS 負載" aria-valuemin="0" aria-valuemax="100" aria-valuenow="45" aria-valuetext="45 %，正常"><div class="gg-c"><svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="ggl2" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="106" y2="0"><stop offset="0" style="stop-color:color-mix(in srgb, var(--gg-c) 45%, #fff)"></stop><stop offset="1" style="stop-color:var(--gg-c)"></stop></linearGradient></defs><path class="gg-tr" d="M20.16 83.00A46 46 0 1 1 99.84 83.00"></path><circle class="gg-h" r="10" cx="50.44" cy="15.01"></circle><path class="gg-v" d="M20.16 83.00A46 46 0 1 1 99.84 83.00" pathLength="100" style="stroke: url(&quot;#ggl2&quot;); stroke-dasharray: 45, 200;"></path><circle class="gg-k" cx="99.84" cy="37.00" r="2.6"></circle><circle class="gg-k" cx="105.75" cy="64.81" r="2.6"></circle><text x="20.16" y="97" text-anchor="middle">0</text><text x="99.84" y="97" text-anchor="middle">100</text></svg><div class="gg-m"><b class="num">45</b><small>%</small><em class="gg-s"><i>正常</i><i>警告</i><i>危險</i></em></div></div><p class="gg-l">UPS 負載</p></div></div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 名稱，顯示在下方，也是讀屏名稱 |
| `value` | `number` | `—（必填）` | 目前值 |
| `min／max` | `number` | `0／100` | 範圍 |
| `warn／danger` | `number` | `—` | 門檻：軌道上的小點；跨過時整個儀表換色；都沒給就只顯示數值 |
| `unit` | `string` | `''` | 單位，例：%、°C |
| `decimals` | `number` | `0` | 小數位數；功率因數 0.92 給 2 |
| `goodHigh` | `boolean` | `false` | 越大越好（電池電量、良率）：低於門檻才警告 |
| `size` | `'sm' | 'md' | 'lg'` | `'md'` | sm：表格、側欄；lg：大螢幕的主角 |

---

## 怎麼選（chart-choice）

同一筆資料分別用儀表、量表、迷你趨勢線畫出來，看該選哪一個：看現在離上限多遠用儀表；多個項目並排比較用量表；看這段時間怎麼變化用迷你趨勢線。

- 實作來源（Angular 參考）：說明卡
- 使用時機：不確定要用儀表、量表還是迷你趨勢線時
- 不要用：這是說明卡，不是元件，不要放進頁面
- 狀態：靜態
- 無障礙：三個範例各自有 role 與文字說明

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="cmp">
        <figure><div class="cmp-v"><div class="gg gg-sm" role="meter" aria-label="CPU 負載" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64 %，正常"><div class="gg-c"><svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="ggs1" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="106" y2="0"><stop offset="0" style="stop-color:color-mix(in srgb, var(--gg-c) 45%, #fff)"></stop><stop offset="1" style="stop-color:var(--gg-c)"></stop></linearGradient></defs><path class="gg-tr" d="M20.16 83.00A46 46 0 1 1 99.84 83.00"></path><path class="gg-v" d="M20.16 83.00A46 46 0 1 1 99.84 83.00" pathLength="100" style="stroke:url(#ggs1);stroke-dasharray:64.00 200"></path><circle class="gg-k" cx="94.19" cy="29.22" r="2.6"></circle><circle class="gg-k" cx="105.75" cy="64.81" r="2.6"></circle></svg><div class="gg-m"><b class="num">64</b><small>%</small></div></div></div></div><figcaption><b>儀表</b>現在離上限多遠</figcaption></figure>
        <figure><div class="cmp-v"><div class="mt" role="meter" aria-label="CPU 負載" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64%，正常"><span>CPU 負載</span><b><i class="num">64%</i></b><div class="mt-b" style="--p:64%"><i></i><u style="--at:70%"></u><u style="--at:90%"></u></div></div></div><figcaption><b>量表</b>多個項目並排比較</figcaption></figure>
        <figure><div class="cmp-v"><div class="spk" role="img" aria-label="近 24 小時 CPU 負載，目前 64%"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="spk7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c);stop-opacity:.26"></stop><stop offset="1" style="stop-color:var(--c);stop-opacity:0"></stop></linearGradient></defs><g><path fill="url(#spk7)" d="M0.00,21.20L9.09,20.00L18.18,20.80L27.27,18.80L36.36,17.60L45.45,19.20L54.55,18.00L63.64,16.80L72.73,18.40L81.82,17.20L90.91,15.60L100.00,16.40L100.00,32L0,32Z"></path><path class="spk-l" d="M0.00,21.20L9.09,20.00L18.18,20.80L27.27,18.80L36.36,17.60L45.45,19.20L54.55,18.00L63.64,16.80L72.73,18.40L81.82,17.20L90.91,15.60L100.00,16.40"></path></g></svg><i class="spk-d" style="top: 51.25%;"></i></div><p class="cmp-n num">64%</p></div><figcaption><b>迷你趨勢線</b>這段時間怎麼變化</figcaption></figure>
      </div></div>
```

---

## 量表（meter）

橫條顯示數值在已知範圍內的位置；門檻刻在軌道上，跨過時換色並寫出狀態。分段版用在等級（訊號、強度）。

- 實作來源（Angular 參考）：Meter・Angular：ccMeter
- 使用時機：磁碟、記憶體、頻寬等使用量；表格列裡的負載
- 不要用：數字本身是重點：用儀表；工作完成多少：用進度，不用量表
- 狀態：Live、Warn、Danger、Segmented
- 無障礙：role="meter"，aria-valuetext 念出數值與狀態，例：78%，偏高

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="mts">
        <div class="mt" role="meter" aria-label="磁碟空間" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" aria-valuetext="62%，正常"><span>磁碟空間</span><b><em class="mt-s"><i>正常</i><i>偏高</i><i>過高</i></em><i class="num">62%</i></b><div class="mt-b" style="--p:62%"><i></i><u style="--at:75%"></u><u style="--at:90%"></u></div></div>
        <div class="mt warn" role="meter" aria-label="記憶體" aria-valuemin="0" aria-valuemax="100" aria-valuenow="78" aria-valuetext="78%，偏高"><span>記憶體</span><b><em class="mt-s"><i>正常</i><i>偏高</i><i>過高</i></em><i class="num">78%</i></b><div class="mt-b" style="--p:78%"><i></i><u style="--at:75%"></u><u style="--at:90%"></u></div></div>
        <div class="mt bad" role="meter" aria-label="頻寬使用" aria-valuemin="0" aria-valuemax="100" aria-valuenow="93" aria-valuetext="93%，過高"><span>頻寬使用</span><b><em class="mt-s"><i>正常</i><i>偏高</i><i>過高</i></em><i class="num">93%</i></b><div class="mt-b" style="--p:93%"><i></i><u style="--at:75%"></u><u style="--at:90%"></u></div></div>
        <div class="mt" role="meter" aria-label="CPU 負載" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64" aria-valuetext="64%，正常"><span>CPU 負載</span><b><em class="mt-s"><i>正常</i><i>偏高</i><i>過高</i></em><i class="num">64%</i></b><div class="mt-b blocks"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i></div></div>
      </div></div>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 名稱，也是讀屏名稱 |
| `value` | `number` | `—（必填）` | 目前值；分段版是亮幾格 |
| `min／max` | `number` | `0／100` | 範圍 |
| `warn／danger` | `number` | `—` | 門檻：軌道上的刻線；跨過時換色並寫出狀態 |
| `unit` | `string` | `'%'` | 單位 |
| `steps` | `number` | `—` | 分段版：格數（訊號、強度等級） |
| `goodHigh` | `boolean` | `分段版是` | 越大越好：門檻改成小於等於 |
| `decimals` | `number` | `最多 1 位` | 固定小數位數 |
| `words` | `string[]` | `正常／偏高／過高` | 三個區間的文字；goodHigh 時預設：正常／偏低／過低 |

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
<div class="lg cell-lg"><span><i style="--c:var(--success)"></i>正常</span><span><i style="--c:var(--warn)"></i>接近上限</span><span><i style="--c:var(--danger)"></i>過載</span></div>
      <div class="pf" role="img" aria-label="電力潮流：發電廠到變電站 92 MW、負載 51%（正常）；變電站到工業區 44 MW、負載 55%（正常）；變電站到住宅區 48 MW、負載 64%（正常）。母線電壓：發電廠 1.02 pu、儲能 1.00 pu、變電站 1.01 pu、工業區 1.00 pu、住宅區 0.99 pu。過載 0、電壓越限 0"><svg aria-hidden="true" viewBox="0 0 714 320"><g class="pf-w ok" style="--sw: 3.54px;"><path class="g" d="M142,72.5 C214.5,72.5 214.5,160 287,160"></path><path class="c" d="M142,72.5 C214.5,72.5 214.5,160 287,160"></path><path class="k" d="M142,72.5 C214.5,72.5 214.5,160 287,160" style="stroke-dasharray: 46, 222.359;"></path><path class="kh" d="M142,72.5 C214.5,72.5 214.5,160 287,160" style="stroke-dasharray: 10, 222.359;"></path><circle class="pt" r="4" cx="142" cy="72.5"></circle><circle class="pt" r="4" cx="287" cy="160"></circle><path class="h" d="M142,72.5 C214.5,72.5 214.5,160 287,160"></path></g><g class="pf-w ok" style="--sw: 2.48px;"><path class="g" d="M427,160 C499.5,160 499.5,72.5 572,72.5"></path><path class="c" d="M427,160 C499.5,160 499.5,72.5 572,72.5"></path><path class="k" d="M427,160 C499.5,160 499.5,72.5 572,72.5" style="stroke-dasharray: 46, 222.359;"></path><path class="kh" d="M427,160 C499.5,160 499.5,72.5 572,72.5" style="stroke-dasharray: 10, 222.359;"></path><circle class="pt" r="4" cx="427" cy="160"></circle><circle class="pt" r="4" cx="572" cy="72.5"></circle><path class="h" d="M427,160 C499.5,160 499.5,72.5 572,72.5"></path></g><g class="pf-w ok" style="--sw: 2.57px;"><path class="g" d="M427,160 C499.5,160 499.5,256 572,256"></path><path class="c" d="M427,160 C499.5,160 499.5,256 572,256"></path><path class="k" d="M427,160 C499.5,160 499.5,256 572,256" style="stroke-dasharray: 46, 227.746;"></path><path class="kh" d="M427,160 C499.5,160 499.5,256 572,256" style="stroke-dasharray: 10, 227.746;"></path><circle class="pt" r="4" cx="427" cy="160"></circle><circle class="pt" r="4" cx="572" cy="256"></circle><path class="h" d="M427,160 C499.5,160 499.5,256 572,256"></path></g><g class="pf-w off ok" style="--sw: 1.50px;"><path class="g" d="M142,256 C357,256 357,256 572,256"></path><path class="c" d="M142,256 C357,256 357,256 572,256"></path><path class="k" d="M142,256 C357,256 357,256 572,256" style="stroke-dasharray: 46, 476;"></path><path class="kh" d="M142,256 C357,256 357,256 572,256" style="stroke-dasharray: 10, 476;"></path><circle class="pt" r="4" cx="142" cy="256"></circle><circle class="pt" r="4" cx="572" cy="256"></circle><path class="h" d="M142,256 C357,256 357,256 572,256"></path></g></svg><div class="pf-s" data-h="&lt;span&gt;60.00 Hz&lt;/span&gt;&lt;span class=&quot;&quot;&gt;過載 0&lt;/span&gt;&lt;span class=&quot;&quot;&gt;電壓越限 0&lt;/span&gt;&lt;span&gt;17:16:21&lt;/span&gt;"><span>60.00 Hz</span><span class="">過載 0</span><span class="">電壓越限 0</span><span>17:16:21</span></div><div class="pf-t"></div><div class="pf-n" data-n="gen" style="transform: translate(2px, 30px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"></path></svg></b><span>發電廠</span><small class="pq num">92 MW／20 MVar</small><small class="v num ok" data-h="351.9 kV・1.02 pu">351.9 kV・1.02 pu</small><i></i></div><div class="pf-n" data-n="sto" style="transform: translate(2px, 213.5px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M4 6h13a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Zm2 3v6h2V9H6Zm5 0v6h2V9h-2Z"></path><rect x="21" y="9" width="2" height="6" rx="1"></rect></svg></b><span>儲能</span><small class="pq num">待命</small><small class="v num ok" data-h="22.8 kV・1.00 pu">22.8 kV・1.00 pu</small><i></i></div><div class="pf-n" data-n="sub" style="transform: translate(287px, 126.5px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="8" rx="2"></rect><rect x="2" y="14" width="8" height="8" rx="2"></rect><rect x="14" y="14" width="8" height="8" rx="2"></rect><path d="M11 9h2v2h6v4h-2v-2H7v2H5v-4h6Z"></path></svg></b><span>變電站</span><small class="pq num"></small><small class="v num ok" data-h="162.6 kV・1.01 pu">162.6 kV・1.01 pu</small><i></i></div><div class="pf-n" data-n="ind" style="transform: translate(572px, 30px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3 21V11l5 3v-3l5 3V7l8 4v10H3Zm3-4v2h3v-2H6Zm5 0v2h3v-2h-3Zm5 0v2h3v-2h-3Z"></path></svg></b><span>工業區</span><small class="pq num">44 MW／14 MVar</small><small class="v num ok" data-h="161.1 kV・1.00 pu">161.1 kV・1.00 pu</small><i></i></div><div class="pf-n" data-n="res" style="transform: translate(572px, 213.5px);"><b><svg class="ic pf-glyph" data-ic-preserve="true" data-form="filled" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 10 9-1.4 1.5L19 11v10h-5v-6h-4v6H5V11l-1.6 1.5L2 11Z"></path></svg></b><span>住宅區</span><small class="pq num">47 MW／15 MVar</small><small class="v num ok" data-h="159.4 kV・0.99 pu">159.4 kV・0.99 pu</small><i></i></div><span class="pf-l ok" data-h="92 MW" style="transform: translate(189.5px, 107.25px);">92 MW</span><span class="pf-l ok" data-h="44 MW" style="transform: translate(474.5px, 107.25px);">44 MW</span><span class="pf-l ok" data-h="48 MW" style="transform: translate(474.5px, 199px);">48 MW</span><span class="pf-l off" data-h="" style="transform: translate(350px, 256px);"></span></div>
```

---

## 天氣（weather）

外勤地點的現在天氣，可切換當日逐時（時間、溫度、降雨率）與當週圖表（降雨面積＋溫度折線，每天早／午／晚）。右側的高鐵車窗用 WebGL 畫出當地天氣景象，切換地點時拉窗簾換景。

- 實作來源（Angular 參考）：.wx
- 使用時機：工單、案件旁：排外勤前看現場天氣；色帶看出今天哪段時間適合出門
- 不要用：地圖、雷達、空氣品質：用專門的天氣服務；只要溫度一個數字：用標籤
- 狀態：OK、Warn、Danger；景象：晴、多雲、雨、高溫、低溫、颱風
- 無障礙：逐時每格、當週圖表都有完整文字說明；當日／當週用 tablist／tab；車窗是裝飾（aria-hidden），減少動態時停止移動

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="wx"><div class="wx-top"><div class="wx-pick"><button type="button" class="wx-site" aria-haspopup="listbox" aria-expanded="false" aria-label="外勤地點：變電站 A，台中市西屯區"><svg viewBox="0 0 24 24" aria-hidden="true" class="icx icx-c"><defs><mask id="icm43a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="10" r="2.3" class="icx-kc"></circle></mask><mask id="icm43b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"></path></g><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" class="icx-o icx-b"></path><circle cx="12" cy="10" r="2.3" class="icx-o icx-d"></circle><g class="icx-rim"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"></path></g><g class="icx-fl icx-sol" mask="url(#icm43a)"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"></path></g><g class="icx-fl icx-lin" mask="url(#icm43b)"></g></svg><span>變電站 A</span><small>台中市西屯區</small><svg viewBox="0 0 24 24" aria-hidden="true" class="icx"><path d="M7 10l5 5 5-5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M7 10l5 5 5-5"></path></g></svg></button>
        <div class="wx-menu" role="listbox" aria-label="外勤地點" hidden=""><button type="button" role="option" data-i="0" aria-selected="true"><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><span>變電站 A</span><small>台中市西屯區</small></button><button type="button" role="option" data-i="1" aria-selected="false"><svg class="wxi" data-k="cloud" viewBox="0 0 24 24" aria-hidden="true"><path class="cl" d="M7 19h10.2a4.3 4.3 0 0 0 .5-8.57A6.2 6.2 0 0 0 5.9 11.6 3.75 3.75 0 0 0 7 19z"></path></svg><span>辦公室 E</span><small>台北市信義區</small></button><button type="button" role="option" data-i="2" aria-selected="false"><svg class="wxi" data-k="rain" viewBox="0 0 24 24" aria-hidden="true"><path class="cl" d="M7 15h10.2a4.1 4.1 0 0 0 .5-8.17A6 6 0 0 0 5.9 7.9 3.6 3.6 0 0 0 7 15z"></path><path class="dr" d="M8.6 17.6l-.9 2.6M12.6 17.6l-.9 2.6M16.6 17.6l-.9 2.6"></path></svg><span>機房 B</span><small>新北市板橋區</small></button><button type="button" role="option" data-i="3" aria-selected="false"><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><span>基地台 C</span><small>高雄市楠梓區</small></button><button type="button" role="option" data-i="4" aria-selected="false"><svg class="wxi" data-k="cloud" viewBox="0 0 24 24" aria-hidden="true"><path class="cl" d="M7 19h10.2a4.3 4.3 0 0 0 .5-8.57A6.2 6.2 0 0 0 5.9 11.6 3.75 3.75 0 0 0 7 19z"></path></svg><span>中繼站 D</span><small>南投縣仁愛鄉（合歡山）</small></button><button type="button" role="option" data-i="5" aria-selected="false"><svg class="wxi" data-k="typhoon" viewBox="0 0 24 24" aria-hidden="true"><path class="ty" fill-rule="evenodd" d="M12 7.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zm0 2.6a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"></path><path class="ty" d="M15.2 3.4C9.6 2.2 4.6 5.4 3.8 11.2l2.6-.2C7.3 7.6 10 5.7 13.4 5.9z"></path><path class="ty" d="M8.8 20.6c5.6 1.2 10.6-2 11.4-7.8l-2.6.2c-.9 3.4-3.6 5.3-7 5.1z"></path></svg><span>港區站 F</span><small>基隆市中正區</small></button></div></div><small class="wx-upd">10:00 更新</small></div><div class="wx-now" role="group" aria-label="變電站 A，現在 晴，28 度，最高 31 度、最低 22 度"><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><b class="num" aria-hidden="true">28</b><span aria-hidden="true">°C</span>
      <div class="wx-ns" aria-hidden="true"><b>晴</b><span>高 31° · 低 22°</span></div></div><div class="wx-tabs" role="tablist" aria-label="時段"><button type="button" role="tab" data-v="day" aria-selected="true">當日</button><button type="button" role="tab" data-v="week" aria-selected="false">當週</button></div><p class="wx-sum">今天降雨機率低，適合外勤</p><div class="wx-pane" role="tabpanel"><div class="wx-dc"><i class="wx-nowcol" style="--n:0" aria-hidden="true"></i>
      <div class="wx-dt" aria-hidden="true"><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span><span><svg class="wxi" data-k="sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="su" cx="12" cy="12" r="5"></circle><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"></path></svg><small class="wx-rp"></small></span></div>
      <div class="wx-plot">
        <svg viewBox="0 0 70 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wxd1" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="65" y2="0"><stop offset="0.000" style="stop-color:color-mix(in oklab, var(--danger) 63%, var(--warn))"></stop><stop offset="0.167" style="stop-color:color-mix(in oklab, var(--danger) 75%, var(--warn))"></stop><stop offset="0.333" style="stop-color:color-mix(in oklab, var(--danger) 63%, var(--warn))"></stop><stop offset="0.500" style="stop-color:color-mix(in oklab, var(--danger) 38%, var(--warn))"></stop><stop offset="0.667" style="stop-color:color-mix(in oklab, var(--warn) 88%, var(--success))"></stop><stop offset="0.833" style="stop-color:color-mix(in oklab, var(--warn) 63%, var(--success))"></stop><stop offset="1.000" style="stop-color:color-mix(in oklab, var(--warn) 63%, var(--success))"></stop></linearGradient></defs><path fill="url(#wxd1)" fill-opacity=".14" d="M5 17.1 L15 14.0 L25 17.1 L35 23.3 L45 35.8 L55 42.0 L65 42.0 L65 58 L5 58 Z"></path><path class="tl" stroke="url(#wxd1)" d="M5 17.1 L15 14.0 L25 17.1 L35 23.3 L45 35.8 L55 42.0 L65 42.0"></path></svg>
        <b class="wx-pv" style="left:7.14%;top:28.5%;--k:0">30°</b><i class="wx-dot" style="left:7.14%;top:28.5%;--k:0;background:color-mix(in oklab, var(--danger) 63%, var(--warn))"></i><b class="wx-pv" style="left:21.43%;top:23.3%;--k:1">31°</b><i class="wx-dot" style="left:21.43%;top:23.3%;--k:1;background:color-mix(in oklab, var(--danger) 75%, var(--warn))"></i><b class="wx-pv" style="left:35.71%;top:28.5%;--k:2">30°</b><i class="wx-dot" style="left:35.71%;top:28.5%;--k:2;background:color-mix(in oklab, var(--danger) 63%, var(--warn))"></i><b class="wx-pv" style="left:50.00%;top:38.9%;--k:3">28°</b><i class="wx-dot" style="left:50.00%;top:38.9%;--k:3;background:color-mix(in oklab, var(--danger) 38%, var(--warn))"></i><b class="wx-pv" style="left:64.29%;top:59.6%;--k:4">24°</b><i class="wx-dot" style="left:64.29%;top:59.6%;--k:4;background:color-mix(in oklab, var(--warn) 88%, var(--success))"></i><b class="wx-pv" style="left:78.57%;top:70.0%;--k:5">22°</b><i class="wx-dot" style="left:78.57%;top:70.0%;--k:5;background:color-mix(in oklab, var(--warn) 63%, var(--success))"></i><b class="wx-pv" style="left:92.86%;top:70.0%;--k:6">22°</b><i class="wx-dot" style="left:92.86%;top:70.0%;--k:6;background:color-mix(in oklab, var(--warn) 63%, var(--success))"></i>
      </div>
      <div class="wx-days" role="list" aria-label="當日天氣（每 2 小時）"><span role="listitem" class="" aria-label="現在，晴，30 度，降雨機率 5%">現在</span><span role="listitem" class="" aria-label="12 時，晴，31 度，降雨機率 10%">12時</span><span role="listitem" class="" aria-label="14 時，晴，30 度，降雨機率 5%">14時</span><span role="listitem" class="" aria-label="16 時，晴，28 度，降雨機率 0%">16時</span><span role="listitem" class="" aria-label="18 時，晴，24 度，降雨機率 0%">18時</span><span role="listitem" class="" aria-label="20 時，晴，22 度，降雨機率 0%">20時</span><span role="listitem" class="" aria-label="22 時，晴，22 度，降雨機率 0%">22時</span></div></div></div><div class="wx-win" aria-hidden="true"><div class="wx-glass"><canvas width="468" height="220"></canvas><i class="wx-shade"><b></b></i></div></div></div></div>
```

---

## 熱度表（heat-table）

人×時間的矩陣，用深淺看高低。

- 實作來源（Angular 參考）：.ht・.hc
- 使用時機：成員每週達成率
- 不要用：精確數字比較：用表格；每天、每小時的量：用熱度格
- 狀態：Scale (5 levels)、Hover row／column
- 無障礙：格子內要有數字

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ht"><span></span><span>W40</span><span>W41</span><span>W42</span><span>W43</span><span>W44</span><span>W45</span><span>W46</span><span>W47</span><b>李小美</b><span class="hc" style="--v: 50.00;">50</span><span class="hc hi" style="--v: 80.00;">80</span><span class="hc hi" style="--v: 92.00;">92</span><span class="hc hi" style="--v: 78.00;">78</span><span class="hc" style="--v: 48.00;">48</span><span class="hc" style="--v: 18.00;">18</span><span class="hc" style="--v: 8.00;">8</span><span class="hc" style="--v: 23.00;">23</span><b>陳大文</b><span class="hc hi" style="--v: 92.00;">92</span><span class="hc hi" style="--v: 75.00;">75</span><span class="hc" style="--v: 43.00;">43</span><span class="hc" style="--v: 16.00;">16</span><span class="hc" style="--v: 9.00;">9</span><span class="hc" style="--v: 27.00;">27</span><span class="hc" style="--v: 59.00;">59</span><span class="hc hi" style="--v: 86.00;">86</span><b>林小華</b><span class="hc" style="--v: 39.00;">39</span><span class="hc" style="--v: 13.00;">13</span><span class="hc" style="--v: 10.00;">10</span><span class="hc" style="--v: 30.00;">30</span><span class="hc" style="--v: 63.00;">63</span><span class="hc hi" style="--v: 88.00;">88</span><span class="hc hi" style="--v: 90.00;">90</span><span class="hc" style="--v: 67.00;">67</span><b>張大同</b><span class="hc" style="--v: 11.00;">11</span><span class="hc" style="--v: 34.00;">34</span><span class="hc" style="--v: 67.00;">67</span><span class="hc hi" style="--v: 89.00;">89</span><span class="hc hi" style="--v: 88.00;">88</span><span class="hc" style="--v: 63.00;">63</span><span class="hc" style="--v: 31.00;">31</span><span class="hc" style="--v: 10.00;">10</span></div></div>
```

---

## 分頁（pagination）

分頁切換，顯示目前範圍。

- 實作來源（Angular 參考）：Pagination・[ccPagination]
- 使用時機：報表、列表超過一頁
- 不要用：資料不多：一次顯示完
- 狀態：Current、Previous／Next、Disabled
- 無障礙：nav 加 aria-label，目前頁 aria-current

### HTML 結構（class 對應 components.css）
```html
<div class="body">
        <div class="pg">
          <span>每頁<span class="sel">20<svg class="ic icx" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></span>筆，共 <b class="num">128</b> 筆</span>
          <nav><i style="transform: translateX(36px);"></i><span>‹</span><span class="on">1</span><span class="ell" aria-hidden="true" hidden="">…</span><span>2</span><span class="far">3</span><span class="far">4</span><span class="far">5</span><span class="far">6</span><span class="ell" aria-hidden="true">…</span><span>7</span><span>›</span></nav>
        </div>
        <div class="pg-s"><span class="roll num"><span>顯示第 1–20 筆</span></span></div>
      </div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Pagination } from '@wucarson/amoebic-react';

{/* 標準 Default：左邊每頁筆數與總數，右邊頁碼 */}
<Pagination
  total={56}
  page={page} onPageChange={setPage}
  pageSize={size} onPageSizeChange={setSize}
/>

{/* 頁數多 Ellipsis：頭尾固定，中間收成 … */}
<Pagination
  total={240}
  page={page} onPageChange={setPage}
  pageSize={size} onPageSizeChange={setSize}
  showSize={false}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `total` | `number` | `—（必填）` | 總筆數 |
| `page` | `number` | `—（必填）` | 目前第幾頁，從 1 開始。Vue 用 v-model:page、Angular 用 [(page)] |
| `pageSize` | `number` | `—（必填）` | 每頁幾筆。Vue 用 v-model:pageSize、Angular 用 [(pageSize)] |
| `sizes` | `number[]` | `[20, 50]` | 每頁筆數的選項 |
| `unit` | `string` | `'筆'` | 單位，例：成員列表用「人」 |
| `label` | `string` | `'分頁'` | 頁碼區的名稱，給讀屏念 |
| `showSize` | `boolean` | `true` | 左邊顯示每頁筆數和總數 |
| `onPageChange` | `(page: number) => void` | `—` | 換頁時呼叫 |
| `onPageSizeChange` | `(size: number) => void` | `—` | 改每頁筆數時呼叫 |

---

## 檔案上傳（upload）

上傳附件，顯示進度、完成與檔案類型。

- 實作來源（Angular 參考）：Upload・[ccUpload]
- 使用時機：案件、工單附件
- 不要用：大量檔案管理：用文件頁籤
- 狀態：Drag over、Uploading、Complete、Failed
- 無障礙：進度用 progressbar；上傳結果要告知

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="up done" style="margin-bottom:16px">
        <span class="up-i" style="--tone:var(--g3)"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm26a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5" class="icx-ko"></path></mask><mask id="icm26b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm26a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm26b)"><path d="M14 3v5h5"></path></g></svg></span>
        <div class="up-m">
          <div class="up-r"><span class="nm">首頁視覺稿.fig</span><span class="st num">上傳完成</span></div>
          <div class="up-b"><i style="width:100%"></i></div>
        </div>
      </div><div class="up">
        <span class="up-i"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm27a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5" class="icx-ko"></path></mask><mask id="icm27b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm27a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm27b)"><path d="M14 3v5h5"></path></g></svg></span>
        <div class="up-m">
          <div class="up-r"><span class="roll nm"><span>設計規範_v3.pdf</span></span><span class="st num">0%</span></div>
          <div class="up-b"><i></i></div>
        </div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Upload } from '@wucarson/amoebic-react';

{/* PDF：圖示顏色依檔案類型 */}
<Upload name="設計規範_v3.pdf" status="done" />

{/* Figma： */}
<Upload name="首頁視覺稿.fig" status="done" />

{/* Word： */}
<Upload name="訪談紀錄_1112.docx" status="done" />

{/* Excel： */}
<Upload name="工時統計_11月.xlsx" status="done" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `name` | `string` | `—（必填）` | 檔名；圖示顏色依副檔名決定 |
| `status` | `UploadStatus` | `—（必填）` | 狀態：uploading、done、failed |
| `progress` | `number` | `0` | 上傳進度 0–100 |
| `size` | `number` | `—` | 檔案大小（MB）；有給就顯示「1.1 / 2.4 MB」 |

---

## 篩選標籤（filter-chips）

目前套用的篩選條件，可逐一移除。圓角預設跟著全站（外觀 → 圓角 → 標籤形狀），也可單獨指定膠囊、圓角、小圓角。

- 實作來源（Angular 參考）：FilterChips・[ccFilterChips]
- 使用時機：列表頁的篩選列
- 不要用：選擇條件本身：用下拉或多選
- 狀態：Added、Removed
- 無障礙：移除鈕 aria-label 寫出條件名稱

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="chips"><span class="chip">狀態：進行中<u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 6l12 12M18 6L6 18"></path></g></svg></u></span><span class="chip">設計部<u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 6l12 12M18 6L6 18"></path></g></svg></u></span><span class="chip">本月到期<u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 6l12 12M18 6L6 18"></path></g></svg></u></span></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { FilterChips } from '@wucarson/amoebic-react';

{/* 預設 Default：跟著外觀的標籤形狀 */}
<FilterChips items={filters} onChange={setFilters} />

{/* 一個條件： */}
<FilterChips items={single} onChange={setSingle} />

{/* 膠囊 Pill：條件少、單獨一排時 */}
<FilterChips shape="pill" items={filters} onChange={setFilters} />

{/* 圓角 Rounded：和搜尋框、下拉、按鈕並排時 */}
<FilterChips shape="rounded" items={filters} onChange={setFilters} />

{/* 小圓角 Square：條件多、表格上方較密的畫面 */}
<FilterChips shape="square" items={filters} onChange={setFilters} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `string[]` | `—（必填）` | 目前套用的條件。Vue 用 v-model:items、Angular 用 [(items)] |
| `onChange` | `(items: string[]) => void` | `—` | 移除條件後呼叫，帶入剩下的條件 |
| `shape` | `ChipShape` | `—` | 圓角：pill、rounded、square；沒給就跟著外觀 |
| `'aria-label'` | `string` | `—` | 這排條件的名稱，給讀屏念 |

---

## 時間選擇器（time-picker）

選時間，時與分可分別上下調。

- 實作來源（Angular 參考）：TimePicker・[ccTimePicker]
- 使用時機：工時起訖、提醒時間
- 不要用：只需要日期：用日期選擇
- 狀態：Open、Adjust
- 無障礙：可直接輸入，上下鍵調整

### HTML 結構（class 對應 components.css）
```html
<div class="body c"><div class="tp">
        <div class="tp-f"><span class="roll"><span>09:30</span></span><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm28a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2" class="icx-ko"></path></mask><mask id="icm28b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="8.5" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="8.5"></circle></g><circle cx="12" cy="12" r="8.5" class="icx-o icx-b"></circle><path d="M12 7.5V12l3 2" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm28a)"><circle cx="12" cy="12" r="8.5"></circle></g><g class="icx-fl icx-lin" mask="url(#icm28b)"><path d="M12 7.5V12l3 2"></path></g></svg></div>
        <div class="tp-c">
          <div class="tp-col"><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 15l6-6 6 6"></path></g></svg></u><span class="v"><span class="roll"><span>09</span></span></span><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></u></div>
          <b>:</b>
          <div class="tp-col"><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 15l6-6 6 6"></path></g></svg></u><span class="v"><span class="roll"><span>30</span></span></span><u><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></u></div>
        </div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { TimePicker } from '@wucarson/amoebic-react';

{/* 標準 Default：欄位＋時、分各自上下調 */}
<TimePicker label="開始時間" step={5} value={start} onChange={setStart} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `value` | `string` | `—` | 時間，格式 HH:mm。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: string) => void` | `—` | 時間變更時呼叫 |
| `label` | `string` | `—（必填）` | 名稱，給讀屏念 |
| `step` | `number` | `5` | 分鐘每次調整幾分 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 日期選擇（date-picker）

選單一日期，附快捷（今天、明天、一週後、月底）。

- 實作來源（Angular 參考）：DatePicker・[ccDatePicker]
- 使用時機：到期日、開始日
- 不要用：選一段期間：用期間選擇
- 狀態：Hover、Open、Preset、Selected、Close
- 無障礙：月曆用方向鍵移動，Enter 選取

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="dp open">
        <div class="dp-f"><span class="roll"><span>2026-11-20（五）</span></span><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm29a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 10h17M8 3v4M16 3v4" class="icx-ko"></path></mask><mask id="icm29b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="3.5" y="5" width="17" height="15" rx="2.5" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="3.5" y="5" width="17" height="15" rx="2.5"></rect></g><rect x="3.5" y="5" width="17" height="15" rx="2.5" class="icx-o icx-b"></rect><path d="M3.5 10h17M8 3v4M16 3v4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="3.5" y="5" width="17" height="15" rx="2.5"></rect></g><g class="icx-fl icx-sol" mask="url(#icm29a)"><rect x="3.5" y="5" width="17" height="15" rx="2.5"></rect></g><g class="icx-fl icx-lin" mask="url(#icm29b)"><path d="M3.5 10h17M8 3v4M16 3v4"></path></g></svg></div>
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { DatePicker } from '@wucarson/amoebic-react';

{/* 欄位 Field：值與說明；點了打開月曆 */}
<DatePicker label="結束日期" help="預設為一週後" value={due} onChange={setDue} />

{/* 展開 Open：左側快捷、右側月曆；選了就生效 */}
<DatePicker
  label="結束日期"
  defaultOpen
  help="預設為一週後"
  value={due}
  onChange={setDue}
/>

{/* 限制範圍 Range：min、max：範圍外的日期、快捷和換月都不能按 */}
<DatePicker
  label="結束日期"
  min="2026-11-13"
  max="2026-11-27"
  help="預設為一週後"
  value={due}
  onChange={setDue}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `value` | `string` | `—` | 日期，格式 YYYY-MM-DD；空字串是還沒選。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: string) => void` | `—` | 選了日期後呼叫 |
| `label` | `string` | `—（必填）` | 名稱，給讀屏念 |
| `help` | `string` | `—` | 欄位下方的說明 |
| `min` | `string` | `—` | 最早可選的日期 |
| `max` | `string` | `—` | 最晚可選的日期 |
| `today` | `string` | `todayISO()` | 今天是哪一天，測試時才需要改 |
| `defaultOpen` | `boolean` | `false` | 一開始就展開；Angular 用 [(open)] |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 期間選擇（period-picker）

選報表期間：本月、近 30 天、近 90 天或自訂。

- 實作來源（Angular 參考）：PeriodPicker・[ccPeriodPicker]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { PeriodPicker } from '@wucarson/amoebic-react';

{/* 標準 Default：快捷期間＋範圍文字 */}
<PeriodPicker value={period} onChange={setPeriod} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `value` | `PeriodKey` | `—` | 期間：month、30d、90d、custom。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `PeriodKey` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(value: PeriodKey) => void` | `—` | 切換期間時呼叫 |
| `custom` | `[string, string]` | `—` | 「自訂」的起訖日期 |
| `today` | `string` | `todayISO()` | 今天是哪一天，測試時才需要改 |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 成員頭像群組（avatar-group）

顯示負責人與參與者，最多 3 位，其餘收成 +N。

- 實作來源（Angular 參考）：AvatarGroup・[ccAvatarGroup]
- 使用時機：指派對象、成員清單
- 不要用：需要完整名單：用列表
- 狀態：Stacked、Overflow (+N)、Expanded
- 無障礙：+N 要能讀出完整名單

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ppl">
        <div class="ppl-r"><em>負責人</em><span class="av" style="--a:var(--cat1)">李</span><span class="ppl-n"><b>李小美</b><small>專案經理</small></span></div>
        <div class="ppl-r"><em>指派給</em><div class="stack"><span class="av" style="--a:var(--cat2)">陳</span><span class="av" style="--a:var(--cat4)">林</span><span class="av gone" style="--a:var(--cat3)">張</span><span class="av more gone"><span class="roll num"><span>+1</span></span></span><span class="tip"></span></div><span class="ppl-c roll"><span>共 2 位</span></span></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { AvatarGroup } from '@wucarson/amoebic-react';

{/* 標準 Default：3 位以內全部顯示 */}
<AvatarGroup people={members} />

{/* 超過 Overflow：最多顯示 3 位，其餘收成 +N */}
<AvatarGroup people={members} max={3} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `people` | `AvatarPerson[]` | `—（必填）` | 每一位：name 姓名、initial 頭像文字、color 分類色 1–4 |
| `max` | `number` | `3` | 最多顯示幾位，其餘收成 +N |

---

## Toast 通知（toast）

操作結果的短暫回饋，幾秒後自動消失。

- 實作來源（Angular 參考）：Toast・toast()・[ccToaster]
- 使用時機：已儲存、已複製連結
- 不要用：需要使用者決定的事：用對話框
- 狀態：Enter、Stacked、Dismiss、Undo
- 無障礙：用 aria-live=polite

### HTML 結構（class 對應 components.css）
```html
<div class="toasts"><div class="toast-bg"><b></b><b></b><b></b></div><div class="toast ok"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm58a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm58b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6"></path></g><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6"></path></g><g class="icx-fl icx-sol" mask="url(#icm58a)"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6"></path></g><g class="icx-fl icx-lin" mask="url(#icm58b)"></g></svg><span>已儲存變更</span><em>復原</em></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Button, Toaster, toast } from '@wucarson/amoebic-react';

{/* 一般 Plain：只告知結果，3.2 秒消失 */}
<Toaster />
<Button onClick={() => toast({ title: '已儲存' })}>
  儲存
</Button>

{/* 附補述 Detail：補一句接下來會發生什麼 */}
<Button onClick={() => toast({ title: '已送出審核', detail: '等待主管覆核' })}>
  送出審核
</Button>

{/* 可復原 Undo：可逆動作直接做，不先問；停留 5 秒（手機 8 秒） */}
<Button onClick={() => toast({
    title: '已移除成員',
    detail: '王小明',
    action: { label: '復原', onClick: restore },
  })}>
  移除
</Button>

{/* 自訂動作 Action：結果之後的延伸動作 */}
<Button onClick={() => toast({
    title: '已儲存',
    action: { label: '立即同步', onClick: sync },
  })}>
  儲存
</Button>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `title` | `string` | `—（必填）` | 主訊息，寫結果，例：已儲存 |
| `detail` | `string` | `—` | 第二行補述 |
| `tone` | `ToastTone` | `'ok'` | 圖示與顏色：ok、info、warn |
| `action` | `{ label: string; onClick?: () => void }` | `—` | 右側動作；有動作時停留 5 秒，沒有是 3.2 秒 |
| `id` | `string` | `—` | 相同 id 會更新同一則，不會重複跳出 |
| `onAction` | `() => void` | `—` | 直接放 <Toast /> 時，點動作會呼叫；Angular 用 (act) |

---

## 對話框（dialog）

需要確認才繼續；破壞性動作確認鈕紅底、焦點先在取消。

- 實作來源（Angular 參考）：ConfirmDialog・[ccConfirmDialog]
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

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { ConfirmDialog } from '@wucarson/amoebic-react';

{/* 一般 Default：標題與觸發按鈕同名；焦點在確認鈕 */}
<ConfirmDialog
  open={open}
  title="確認結案"
  body="案件將標記為已結案"
  onConfirm={save}
  onCancel={close}
/>

{/* 破壞性 Destructive：確認鈕紅底；焦點先在取消 */}
<ConfirmDialog
  open={open}
  title="刪除里程碑"
  body="現場勘查將從這個專案移除"
  destructive
  onConfirm={save}
  onCancel={close}
/>

{/* 附補充 Note：影響範圍用較弱字色補一句 */}
<ConfirmDialog
  open={open}
  title="刪除里程碑"
  body="現場勘查將從這個專案移除"
  note="關聯案件與工單不會被刪除"
  destructive
  onConfirm={save}
  onCancel={close}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `open` | `boolean` | `—（必填）` | 是否打開 |
| `title` | `string` | `—（必填）` | 標題，和觸發按鈕同名 |
| `body` | `ReactNode` | `—（必填）` | 說明會發生什麼 |
| `note` | `string` | `—` | 較淡的補充，例：影響範圍 |
| `confirmLabel` | `string` | `title` | 確認鈕文字，沒給就用標題 |
| `cancelLabel` | `string` | `'取消'` | 取消鈕文字 |
| `destructive` | `boolean` | `false` | 確認鈕用紅底，焦點先停在取消 |
| `onConfirm` | `() => void` | `—` | 按確認時呼叫 |
| `onCancel` | `() => void` | `—` | 按取消、Esc 或點遮罩時呼叫 |
| `inline` | `boolean` | `false` | 只顯示對話框本體，不浮起 |
| `initialFocus` | `DialogFocus` | `—` | 一開始聚焦的按鈕：confirm、cancel、none |

---

## 列表項目（list-item）

一列一筆：圖示＋標題＋說明＋時間或一個操作；未讀用淡底加圓點。

- 實作來源（Angular 參考）：ListItem・li[ccListItem]
- 使用時機：通知、公告、活動紀錄；一列一則訊息，不需要欄位
- 不要用：欄位多、要排序比對：用表格；案件的變更紀錄：用歷程
- 狀態：Default、Hover、Focus、Unread、Selected、Disabled
- 無障礙：整列可點時 Tab 依序停在每一列，Enter 開啟；有操作按鈕時整列不可點，Tab 停在按鈕；列表用 ul／li，讀屏會念出共幾項；未讀圓點 role=img、aria-label=「未讀」；選中加 aria-current

### HTML 結構（class 對應 components.css）
```html
<div class="body"><ul class="lst">
        <li><a class="lit new" href="#list-item"><span class="lit-m info" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm30a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm30b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm30a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm30b)"></g></svg></span><span class="lit-b"><b>王小明 指派工單 D-1024 給你</b><small>機房設備巡檢・明天 10:00 前完成</small></span><span class="lit-t">剛剛</span><i class="lit-d" role="img" aria-label="未讀"></i></a></li>
        <li><a class="lit" href="#list-item"><span class="lit-m ok" aria-hidden="true"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></span><span class="lit-b"><b>案件 C-2087 已結案</b><small>陳大文 完成驗收</small></span><span class="lit-t">10:24</span></a></li>
        <li><a class="lit" href="#list-item"><span class="lit-m warn" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm31a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm31b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm31a)"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm31b)"></g></svg></span><span class="lit-b"><b>工單 D-0998 明天到期</b><small>李小美 負責</small></span><span class="lit-t">昨天</span></a></li>
        <li><a class="lit" href="#list-item"><span class="lit-m" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm32a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm32b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm32a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm32b)"></g></svg></span><span class="lit-b"><b>張大同 新增附件 2 份</b></span><span class="lit-t">昨天</span></a></li>
        <li><a class="lit" href="#list-item"><span class="lit-m ok" aria-hidden="true"><svg class="ic icx" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></span><span class="lit-b"><b>黃小玲 通過審核</b></span><span class="lit-t">昨天</span></a></li>
      </ul></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { ListItem } from '@wucarson/amoebic-react';

{/* 通知 Notification：圖示＋標題＋說明＋時間；未讀＝淡底＋圓點 */}
<ul className="lst">
  <ListItem
    heading="案件已結案"
    text="陳大文完成驗收"
    time="剛剛"
    icon="check"
    tone="ok"
    href="/notices/12"
  />
</ul>

{/* 公告 Plain：不放圖示；說明最多 2 行 */}
<ul className="lst">
  <ListItem
    heading="系統維護公告"
    text="請提早完成作業"
    time="12-05"
    href="/news/3"
  />
</ul>

{/* 有操作 Action：一列一個次要操作；有按鈕時整列不可點 */}
<ul className="lst">
  <ListItem
    heading="陳大文邀請你加入專案"
    time="剛剛"
    action="接受" onAction={accept}
  />
</ul>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `heading` | `string` | `—（必填）` | 標題；單行，太長會省略 |
| `text` | `string` | `—` | 說明，最多兩行 |
| `time` | `string` | `—` | 右側的時間 |
| `icon` | `IconName` | `—` | 前面的圖示 |
| `tone` | `ListTone` | `—` | 圖示底色：neutral、info、ok、warn、danger |
| `lead` | `ReactNode` | `—` | 換成自己的內容，例：頭像；Vue 用 lead 插槽、Angular 用 lead 屬性 |
| `href` | `string` | `—` | 整列可點時的連結；有 action 時整列不可點 |
| `onClick` | `(e: MouseEvent<HTMLAnchorElement>) => void` | `—` | 點整列時呼叫 |
| `action` | `string` | `—` | 右側按鈕的文字 |
| `onAction` | `() => void` | `—` | 按右側按鈕時呼叫；Vue 用 @action、Angular 用 (act) |
| `unread` | `boolean` | `false` | 未讀：淡底色、圓點，標題加粗 |
| `selected` | `boolean` | `false` | 目前打開的那一筆 |
| `disabled` | `boolean` | `false` | 停用：不能點 |

---

## 空狀態（empty-state）

沒有內容時說明原因並給下一步。

- 實作來源（Angular 參考）：EmptyState・[ccEmptyState]
- 使用時機：空列表、篩選無結果、載入失敗
- 不要用：欄位沒有值：顯示「—」即可
- 狀態：No data、No results、Error
- 無障礙：標題用正確層級的 heading

### HTML 結構（class 對應 components.css）
```html
<div class="body c"><div class="es info"><span class="es-m"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm63a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4" class="icx-ko"></path></mask><mask id="icm63b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-o icx-b"></rect><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm63a)"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm63b)"><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4"></path></g></svg></span><b>還沒有工單</b><p>建立第一張工單開始派工</p><span class="b2">新增工單</span></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { EmptyState } from '@wucarson/amoebic-react';

{/* 無資料 Empty：還沒有內容：說明下一步 */}
<EmptyState
  tone="info"
  heading="還沒有工單"
  text="建立第一張工單開始派工"
  action="新增工單" onAction={create}
/>

{/* 查無結果 No results：篩選後沒有符合：給放寬的方法 */}
<EmptyState
  tone="warn"
  heading="找不到符合的案件"
  text="試試放寬篩選條件"
  action="清除篩選" onAction={clear}
/>

{/* 載入失敗 Error：說原因、給重試 */}
<EmptyState
  tone="danger"
  heading="載入失敗"
  text="請稍後再試"
  action="重試" onAction={reload}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tone` | `EmptyTone` | `—（必填）` | 圖示與顏色：info、warn、danger |
| `heading` | `string` | `—（必填）` | 標題，說明目前的狀況 |
| `text` | `string` | `—（必填）` | 原因或下一步 |
| `action` | `string` | `—` | 按鈕文字；沒給就沒有按鈕 |
| `onAction` | `() => void` | `—` | 點按鈕時呼叫；Vue 用 @action、Angular 用 (act) |

---

## 進度條（progress）

已知完成比例的工作：上傳、匯出、步驟；數字寫在標籤旁，完成或失敗要配文字。

- 實作來源（Angular 參考）：Progress・[ccProgress]・ProgressRing・[ccProgressRing]
- 使用時機：上傳、匯出、批次處理；步驟進度（分段）
- 不要用：不知道要多久：用載入中；已知範圍的量測值（容量、分數）：用量表
- 狀態：進行中、不確定、完成、失敗、分段、圓環
- 無障礙：role="progressbar"，aria-valuenow／max；aria-valuetext 念完整句（例：3／5 個檔案）；不確定進度不給 aria-valuenow

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="prg-demo">
        <div class="prg" id="pr-a"><span>上傳 <i class="pr-n">3</i>／5 個檔案</span><b>60%</b><div class="prg-t" role="progressbar" aria-label="上傳檔案" aria-valuemin="0" aria-valuemax="5" aria-valuenow="3" aria-valuetext="3／5 個檔案"><i style="--p:60%"></i></div></div>
        <div class="prg sm"><span>匯出報表</span><b>處理中</b><div class="prg-t ind" role="progressbar" aria-label="匯出報表"><i></i></div></div>
        <span class="prg-r lg" id="pr-r" role="progressbar" aria-label="同步進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" style="--p:40">40%</span>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Progress, ProgressRing } from '@wucarson/amoebic-react';

{/* 標準 Default：數字寫在標籤旁，和條用同一單位 */}
<Progress label="上傳檔案" value={3} max={5} valueText="五個檔案完成三個" />

{/* 尺寸 Size：sm 4px、預設 6px、lg 8px */}
<Progress label="上傳檔案" value={40} size="sm" />

{/* 不確定 Indeterminate：不知道比例時等速來回；減少動態時改成靜止淡色 */}
<Progress label="匯出報表" indeterminate />

{/* 分段 Steps：步驟進度：一段一步 */}
<Progress label="填寫資料" value={2} steps={4} />

{/* 圓環 Ring：空間小或放在卡片角落；預設 40px、lg 64px */}
<ProgressRing label="同步進度" value={72} size="lg" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 左上方的文字；圓環只給讀屏念 |
| `value` | `number` | `—` | 目前的數值 |
| `max` | `number` | `—` | 最大值，沒給是 100 |
| `steps` | `number` | `—` | 分成幾段，value 是完成幾段；圓環沒有 |
| `indeterminate` | `boolean` | `false` | 不知道比例時來回移動 |
| `detail` | `string` | `—` | 右邊的文字；沒給就寫百分比 |
| `valueText` | `string` | `—` | 給讀屏念的完整句子 |
| `size` | `'sm' | 'md' | 'lg'` | `—` | 粗細；圓環只有 md、lg |
| `tone` | `ProgressTone` | `—` | ok 完成、bad 失敗，要一起寫出文字 |

---

## 載入中（spinner）

不知道要多久的等待：按鈕、文字旁的轉圈；已有內容重新載入時整塊蓋上半透明。

- 實作來源（Angular 參考）：Spinner・[ccSpinner]・Busy・[ccBusy]
- 使用時機：按鈕送出中、檢查中；卡片、表格重新抓資料
- 不要用：知道比例：用進度條；第一次載入、還沒有內容：用骨架
- 狀態：4 種尺寸、文字旁、按鈕內、區域重新載入（可帶文字）
- 無障礙：旁邊有文字時轉圈 aria-hidden，文字 role="status"；區域重新載入：aria-busy＋inert，延遲 160ms 才出現

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="spn-demo">
        <div class="spn-row"><span class="btn sm" aria-busy="true"><span class="spn" aria-hidden="true"></span>儲存中</span><span class="spn-t" role="status"><span class="spn" aria-hidden="true"></span>正在同步 3 筆資料…</span></div>
        <div class="spn-box busy" id="spn-b" aria-label="本月工單"><div><span>新增</span><b>128</b></div><div><span>結案</span><b>96</b></div><span class="busy-l" role="status"><span class="spn" aria-hidden="true"></span>更新中</span></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Button, Busy, Spinner } from '@wucarson/amoebic-react';

{/* 尺寸 Size：12、16、24、36px；顏色跟著文字 */}
<Spinner size="lg" />

{/* 文字旁 With text：有文字時轉圈不讀出，文字 role="status" */}
<Spinner>正在同步資料</Spinner>

{/* 按鈕內 In button：按鈕送出中（Button 的 loading） */}
<Button loading>儲存中</Button>

{/* 區域載入 Busy： */}
<Busy busy={loading} label="本月工單"><p>本月工單</p></Busy>

{/* 區域載入加文字 Busy text： */}
<Busy busy={loading} label="本月工單" text="更新中"><p>本月工單</p></Busy>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `size` | `SpinnerSize` | `—` | Spinner 大小：sm、md、lg、xl |
| `label` | `string` | `'載入中'` | 給讀屏念的名稱；Busy 是區塊名稱 |
| `busy` | `boolean` | `false` | Busy 正在重新載入，會擋住操作 |
| `text` | `string` | `—` | Busy 轉圈旁的文字 |

---

## 麵包屑（breadcrumb）

目前頁面在第幾層；每層可回上層，最後一層是目前頁面（不可點）。

- 實作來源（Angular 參考）：Breadcrumb・[ccBreadcrumb]
- 使用時機：兩層以上的頁面：詳情頁、設定子頁
- 不要用：只有一層：不放；同層切換：用頁籤
- 狀態：標準、中間收合、長名稱截斷、手機只顯示上一層
- 無障礙：nav 加 aria-label，清單用 ol；最後一層 aria-current="page"；分隔符號不讀出

### HTML 結構（class 對應 components.css）
```html
<div class="body" style="justify-content:flex-start"><nav aria-label="位置" style="width:100%;margin-top:6px"><ol class="bc">
        <li><a href="#">首頁</a></li>
        <li><button class="bc-more" type="button" aria-label="顯示 3 個上層" aria-expanded="false" aria-haspopup="true"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm33a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm33b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="5.5" cy="12" r="1" class="icx-kc"></circle><circle cx="12" cy="12" r="1" class="icx-kc"></circle><circle cx="18.5" cy="12" r="1" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><circle cx="5.5" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="12" cy="12" r="1" class="icx-o icx-b"></circle><circle cx="18.5" cy="12" r="1" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><g class="icx-fl icx-sol" mask="url(#icm33a)"><circle cx="5.5" cy="12" r="1"></circle><circle cx="12" cy="12" r="1"></circle><circle cx="18.5" cy="12" r="1"></circle></g><g class="icx-fl icx-lin" mask="url(#icm33b)"></g></svg></button><ul class="bc-m"><li><a href="#">專案</a></li><li><a href="#">資訊部</a></li><li><a href="#">工單</a></li></ul></li>
        <li class="up"><a href="#">官網改版</a></li>
        <li><span aria-current="page">D-0998</span></li>
      </ol></nav></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Breadcrumb } from '@wucarson/amoebic-react';

{/* 標準 Default：最後一層是目前頁面（不可點） */}
<Breadcrumb
  items={[
    { label: '首頁', href: '/' },
    { label: '官網改版', href: '/projects/12' },
    { label: '工單', href: '/orders' },
    { label: 'D-0998' },
  ]}
/>

{/* 收合 Collapsed：超過 max（預設 4）層時，中間收成「…」選單 */}
<Breadcrumb items={crumbs} max={4} />

{/* 長名稱 Long：每層最寬 16rem，超過加 … */}
<Breadcrumb items={crumbs} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `Crumb[]` | `—（必填）` | 每一層：label 名稱、href 網址；最後一層是目前頁面、不用網址 |
| `max` | `number` | `—` | 最多顯示幾層，超過就收成選單；沒給是 4 |
| `onNavigate` | `(item: Crumb, e: MouseEvent<HTMLAnchorElement>) => void` | `—` | 點連結時呼叫，可攔下來自己換頁 |
| `label` | `string` | `'位置'` | 導覽的名稱，給讀屏念 |
| `defaultOpen` | `boolean` | `false` | 一開始就打開選單，展示用 |

---

## 摺疊面板（accordion）

一列一個標題，點開看內容；可設定一次只開一列。

- 實作來源（Angular 參考）：Accordion・[ccAccordion]
- 使用時機：常見問題、設定分組；次要、不必一次看完的內容
- 不要用：每列都要看：直接展開寫在頁面上；切換不同內容：用頁籤
- 狀態：Closed、Hover、Focus、Open、Disabled
- 無障礙：原生 details／summary：Enter、Space 開合，頁內搜尋會自動展開；停用列 aria-disabled

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="acc">
        <details class="acc-i" name="faq" open=""><summary class="acc-h">什麼時候會收到到期提醒？<svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></summary><div class="acc-c">到期前 3 天與當天早上 9 點各通知一次；逾期後每天提醒負責人。</div></details>
        <details class="acc-i" name="faq"><summary class="acc-h">可以一次指派給多人嗎？<svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></summary><div class="acc-c">可以。第一位是主要負責人，其他人會收到副本通知。</div></details>
        <details class="acc-i" name="faq"><summary class="acc-h">刪除的案件能復原嗎？<svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></summary><div class="acc-c">30 天內可以在「已刪除」裡復原，之後會永久刪除。</div></details>
        <details class="acc-i dis"><summary class="acc-h" aria-disabled="true" tabindex="-1">匯入歷史資料（管理員才能使用）<svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></summary><div class="acc-c"></div></details>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Accordion } from '@wucarson/amoebic-react';

{/* 一次開一列 Single：同一組 name 相同：開一列會收起其他列 */}
<Accordion
  single
  items={[
    { title: '什麼時候會收到到期提醒？', content: '到期前 3 天通知' },
  ]}
/>

{/* 可同時展開 Multiple：不設 single：每列各自開合 */}
<Accordion items={faq} />

{/* 停用 Disabled：沒有權限的分組：不能展開，寫出原因 */}
<Accordion
  items={[
    { title: '匯入歷史資料（管理員才能使用）', disabled: true },
  ]}
/>

{/* 標題層級 Heading：頁面大綱需要時，標題包 h2／h3 */}
<Accordion items={faq} level={3} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `AccordionItem[]` | `—（必填）` | 每一列：title 標題、content 內容、open 一開始展開、disabled 停用 |
| `single` | `boolean` | `false` | 一次只開一列 |
| `level` | `2 | 3 | 4` | `—` | 標題層級，要列入頁面大綱時才給 |

---

## 側邊抽屜（drawer）

從側邊滑出的面板：看詳情、填篩選，不離開目前頁面。

- 實作來源（Angular 參考）：Drawer・[ccDrawer]
- 使用時機：列表點一列看詳情；手機的篩選面板
- 不要用：必須先決定才能繼續：用對話框；只是補充說明：用說明氣泡
- 狀態：右側、左側、有操作列、手機滿寬
- 無障礙：role="dialog" aria-modal，標題 aria-labelledby；打開時焦點移進抽屜、留在裡面；Esc、點遮罩關閉，焦點回到原按鈕

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="dw open">
        <div class="dw-pg">
          <div class="dw-r" role="button" tabindex="0"><span>D-0998 首頁輪播圖更新</span><small>李小美</small></div>
          <div class="dw-r" role="button" tabindex="0"><span>D-1001 會員頁載入變慢</span><small>陳大文</small></div>
          <div class="dw-r" role="button" tabindex="0"><span>D-1003 匯出格式調整</span><small>林小華</small></div>
        </div>
        <i class="dw-bd"></i>
        <div class="dw-p" role="dialog" aria-modal="true" aria-labelledby="dw-t">
          <div class="dw-h"><h2 id="dw-t">D-1001 會員頁載入變慢</h2><span class="b2 ico gh dw-x" role="button" tabindex="0" aria-label="關閉"><svg class="ic icx" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M18 6L6 18M6 6l12 12"></path></g></svg></span></div>
          <div class="dw-b"><dl class="dw-kv"><dt>負責人</dt><dd>李小美</dd><dt>到期日</dt><dd>11 月 20 日</dd><dt>狀態</dt><dd>進行中</dd></dl></div>
          <div class="dw-f"><span class="b2">取消</span><span class="btn sm">儲存</span></div>
        </div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Button, Drawer } from '@wucarson/amoebic-react';

{/* 右側 Right：標題、內容、底部操作列；點遮罩、Esc 關閉 */}
<Drawer
  open={open} onClose={close}
  title="工單內容"
  footer={<Button>儲存</Button>}
>
  負責人與到期日
</Drawer>

{/* 左側 Left：篩選面板等從左邊出來 */}
<Drawer
  open={open} onClose={close}
  title="篩選"
  side="left"
  footer={<Button>儲存</Button>}
>
  選擇篩選條件
</Drawer>

{/* 沒有操作列 No footer：只看資料、不用送出 */}
<Drawer open={open} onClose={close} title="工單內容">
  負責人與到期日
</Drawer>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `open` | `boolean` | `—（必填）` | 是否打開。Vue 用 v-model:open、Angular 用 [(open)] |
| `onClose` | `() => void` | `—` | 按關閉、Esc 或點遮罩時呼叫；Vue 用 @close、Angular 用 (closed) |
| `title` | `string` | `—（必填）` | 標題 |
| `side` | `DrawerSide` | `—` | 從哪一邊出來：right、left；沒給是 right |
| `footer` | `ReactNode` | `—` | 底部操作列；Vue 用 footer 插槽、Angular 用 ccDrawerFooter |
| `inline` | `boolean` | `false` | 畫在原地、不浮起，展示用 |

---

## 滑桿（slider）

拖曳調整數值或區間；位置比精確數字重要時用，數字寫在旁邊。

- 實作來源（Angular 參考）：Slider・RangeSlider・[ccSlider]・[ccRangeSlider]
- 使用時機：透明度、音量、縮放；價格、日期等區間篩選
- 不要用：單一值要輸入精確數字：用數字輸入；只有幾個選項：用分段切換
- 狀態：Default、Hover、Focus、Pressed、Disabled
- 無障礙：原生 range：方向鍵、Home／End、PageUp／Down 內建；區間兩點各有名稱（例：最低價格、最高價格），aria-valuetext 念單位；區間開 inputs：兩個輸入框各有名稱，調整原因用文字說明（aria-live）

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="sld-demo">
        <label class="sld-w"><span>透明度</span><b class="sl-o">60%</b><input class="sld" type="range" min="0" max="100" step="5" value="60" style="--v:.6"></label>
        <div class="sld-w" role="group" aria-label="價格區間" data-unit=""><span>價格</span><b class="sl-r">$120 – $380</b><div class="rng" style="--a:.24;--b:.76"><input class="sld" type="range" min="0" max="500" step="10" value="120" aria-label="最低價格" aria-valuetext="$120"><input class="sld" type="range" min="0" max="500" step="10" value="380" aria-label="最高價格" aria-valuetext="$380"></div><div class="rng-in"><div class="numin sm" style="--num-w:5ch"><button type="button" class="num-b dec" tabindex="-1" aria-label="減少"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></button><label class="num-f"><input type="text" inputmode="decimal" role="spinbutton" autocomplete="off" value="120" aria-label="最低價格" aria-valuemin="0" aria-valuemax="500" aria-valuenow="120" data-step="10"></label><button type="button" class="num-b inc" tabindex="-1" aria-label="增加"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 5v14M5 12h14"></path></g></svg></button></div><i aria-hidden="true"></i><div class="numin sm" style="--num-w:5ch"><button type="button" class="num-b dec" tabindex="-1" aria-label="減少"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></button><label class="num-f"><input type="text" inputmode="decimal" role="spinbutton" autocomplete="off" value="380" aria-label="最高價格" aria-valuemin="0" aria-valuemax="500" aria-valuenow="380" data-step="10"></label><button type="button" class="num-b inc" tabindex="-1" aria-label="增加"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 5v14M5 12h14"></path></g></svg></button></div></div><div class="rng-n" aria-live="polite"></div></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Slider, RangeSlider } from '@wucarson/amoebic-react';

{/* 單一值 Single：數值寫在標籤旁 */}
<Slider
  label="透明度"
  step={5}
  format={(v) => v + '%'}
  value={opacity}
  onChange={setOpacity}
/>

{/* 區間 Range：兩點各有名稱，至少差一個 step */}
<RangeSlider
  label="價格"
  max={500}
  step={10}
  names={['最低價格', '最高價格']}
  format={(v) => '$' + v}
  value={price}
  onChange={setPrice}
/>

{/* 區間＋輸入框 Inputs：要輸入精確數字時開：拖動時輸入框跟著變，輸入後 Enter 或離開欄位才更新滑桿 */}
<RangeSlider
  label="告警門檻"
  inputs
  step={5}
  unit="%"
  value={limits}
  onChange={setLimits}
/>

{/* 超出範圍 Clamped：輸入超出範圍或兩點太近：自動調整並用文字說明 */}
<RangeSlider
  label="告警門檻"
  inputs
  max={100}
  step={5}
  unit="%"
  value={limits}
  onChange={setLimits}
/>

{/* 不顯示數值 No value：位置就夠清楚時 */}
<Slider
  label="音量"
  showValue={false}
  value={volume}
  onChange={setVolume}
/>

{/* 停用 Disabled： */}
<Slider
  label="透明度"
  disabled
  format={(v) => v + '%'}
  value={opacity}
  onChange={setOpacity}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 名稱，顯示在滑桿上方 |
| `value` | `number` | `—（必填）` | 目前的數字；區間用 [最低, 最高]。Vue 用 v-model、Angular 用 [(value)] |
| `onChange` | `(v: number) => void` | `—` | 拖動時呼叫；區間會帶入兩個數字 |
| `min` | `number` | `0` | 最小值 |
| `max` | `number` | `100` | 最大值 |
| `step` | `number` | `1` | 每格多少 |
| `format` | `(v: number) => string` | `—` | 數值的顯示格式，讀屏也念這個 |
| `showValue` | `boolean` | `true` | 名稱右邊顯示數值 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `names` | `[string, string]` | `—` | 兩點各自的名稱，給讀屏念（RangeSlider） |
| `gap` | `number` | `step` | 兩點至少差多少（RangeSlider） |
| `inputs` | `boolean` | `false` | 加兩個數字輸入框（RangeSlider） |
| `unit` | `string` | `—` | 單位，例：%（RangeSlider） |

---

## 描述清單（data-list）

一件事的「欄位：值」：詳情頁、抽屜裡的基本資料。

- 實作來源（Angular 參考）：DataList・dl[ccDataList]
- 使用時機：案件、工單、帳號的基本資料；抽屜、說明氣泡裡的摘要
- 不要用：很多筆資料比較同樣欄位：用表格；一個重點數字和變化：用統計卡
- 狀態：標準、分隔線、多欄堆疊、沒有值、窄容器
- 無障礙：原生 dl／dt／dd，每組包在 div 裡；沒有值顯示「—」，讀屏念「未填」

### HTML 結構（class 對應 components.css）
```html
<div class="body"><dl class="dli">
        <div><dt>案件編號</dt><dd>C-2087</dd></div>
        <div><dt>負責人</dt><dd>李小美</dd></div>
        <div><dt>預算</dt><dd>NT$ 1,280,000</dd></div>
        <div><dt>備註</dt><dd class="none"><span aria-hidden="true">—</span><span class="sr-t">未填</span></dd></div>
      </dl></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { DataList } from '@wucarson/amoebic-react';

{/* 標準 Default：欄位寬 128px；值用等寬數字，長值可以斷行 */}
<DataList
  items={[
    { label: '案件編號', value: 'C-2087' },
    { label: '負責人', value: '李小美' },
  ]}
/>

{/* 分隔線 Ruled：每列之間一條細線，首尾也有 */}
<DataList items={facts} ruled />

{/* 多欄堆疊 Stacked：欄位在上、值在下，依寬度自動分欄（每欄至少 128px） */}
<DataList items={facts} stacked />

{/* 沒有值 Empty：顯示「—」，讀屏念「未填」 */}
<DataList
  items={[
    { label: '負責人', value: '李小美' },
    { label: '備註', value: null },
  ]}
/>

{/* 窄容器 Narrow：容器窄於 240px 時改成上下排 */}
<DataList
  items={[
    { label: '地址', value: '台北市信義區松仁路' },
  ]}
/>

{/* 大數值： */}
<DataList
  items={[
    { label: '今日發電', value: '3,482', unit: 'kWh' },
  ]}
  valueSize="lg"
/>

{/* 特大數值： */}
<DataList items={facts} stacked valueSize="xl" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `DataListItem[]` | `—（必填）` | 每一項：label 欄位、value 值、unit 單位；沒有值時顯示橫線，讀屏念「未填」 |
| `ruled` | `boolean` | `false` | 每一列之間加細線 |
| `stacked` | `boolean` | `false` | 欄位在上、值在下，依寬度自動分欄 |
| `valueSize` | `DataValueSize` | `—` | 數值放大：lg 16px、xl 20px |

---

## 運作狀況條（uptime）

一個服務過去 N 天的狀態，一天一根；旁邊一定附文字摘要。

- 實作來源（Angular 參考）：Uptime・[ccUptime]
- 使用時機：服務狀態頁、戰情室的系統可用率；表格裡每個服務一列
- 不要用：只有目前狀態：用狀態標籤；事件與時間：用時間軸；每格是數量：用熱度格
- 狀態：正常、降級、中斷、無資料、Hover、小尺寸
- 無障礙：ol 加 aria-label（服務名稱＋天數）；每天都有讀屏文字（例：10/24・中斷 18 分鐘），不只靠顏色

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="b2-demo" id="upt-d"><div class="upt-w"><div class="upt-h"><b>官網 API</b><span>可用率 99.92%・目前正常</span></div><ol class="upt" aria-label="官網 API 近 90 天運作狀況"><li class="none"><span class="sr-t">9/16・無資料</span></li><li class="none"><span class="sr-t">9/17・無資料</span></li><li class="none"><span class="sr-t">9/18・無資料</span></li><li><span class="sr-t">9/19・正常</span></li><li><span class="sr-t">9/20・正常</span></li><li><span class="sr-t">9/21・正常</span></li><li><span class="sr-t">9/22・正常</span></li><li><span class="sr-t">9/23・正常</span></li><li><span class="sr-t">9/24・正常</span></li><li><span class="sr-t">9/25・正常</span></li><li><span class="sr-t">9/26・正常</span></li><li><span class="sr-t">9/27・正常</span></li><li><span class="sr-t">9/28・正常</span></li><li><span class="sr-t">9/29・正常</span></li><li><span class="sr-t">9/30・正常</span></li><li><span class="sr-t">10/01・正常</span></li><li><span class="sr-t">10/02・正常</span></li><li><span class="sr-t">10/03・正常</span></li><li class="deg"><span class="sr-t">10/04・回應變慢 40 分鐘</span></li><li><span class="sr-t">10/05・正常</span></li><li><span class="sr-t">10/06・正常</span></li><li><span class="sr-t">10/07・正常</span></li><li><span class="sr-t">10/08・正常</span></li><li><span class="sr-t">10/09・正常</span></li><li><span class="sr-t">10/10・正常</span></li><li><span class="sr-t">10/11・正常</span></li><li><span class="sr-t">10/12・正常</span></li><li><span class="sr-t">10/13・正常</span></li><li><span class="sr-t">10/14・正常</span></li><li><span class="sr-t">10/15・正常</span></li><li><span class="sr-t">10/16・正常</span></li><li><span class="sr-t">10/17・正常</span></li><li><span class="sr-t">10/18・正常</span></li><li><span class="sr-t">10/19・正常</span></li><li><span class="sr-t">10/20・正常</span></li><li><span class="sr-t">10/21・正常</span></li><li><span class="sr-t">10/22・正常</span></li><li class="deg"><span class="sr-t">10/23・回應變慢 2 小時</span></li><li><span class="sr-t">10/24・正常</span></li><li><span class="sr-t">10/25・正常</span></li><li><span class="sr-t">10/26・正常</span></li><li><span class="sr-t">10/27・正常</span></li><li><span class="sr-t">10/28・正常</span></li><li><span class="sr-t">10/29・正常</span></li><li><span class="sr-t">10/30・正常</span></li><li><span class="sr-t">10/31・正常</span></li><li><span class="sr-t">11/01・正常</span></li><li><span class="sr-t">11/02・正常</span></li><li><span class="sr-t">11/03・正常</span></li><li><span class="sr-t">11/04・正常</span></li><li><span class="sr-t">11/05・正常</span></li><li><span class="sr-t">11/06・正常</span></li><li><span class="sr-t">11/07・正常</span></li><li><span class="sr-t">11/08・正常</span></li><li><span class="sr-t">11/09・正常</span></li><li><span class="sr-t">11/10・正常</span></li><li><span class="sr-t">11/11・正常</span></li><li><span class="sr-t">11/12・正常</span></li><li><span class="sr-t">11/13・正常</span></li><li><span class="sr-t">11/14・正常</span></li><li><span class="sr-t">11/15・正常</span></li><li><span class="sr-t">11/16・正常</span></li><li><span class="sr-t">11/17・正常</span></li><li><span class="sr-t">11/18・正常</span></li><li><span class="sr-t">11/19・正常</span></li><li><span class="sr-t">11/20・正常</span></li><li class="down"><span class="sr-t">11/21・中斷 18 分鐘</span></li><li><span class="sr-t">11/22・正常</span></li><li><span class="sr-t">11/23・正常</span></li><li><span class="sr-t">11/24・正常</span></li><li><span class="sr-t">11/25・正常</span></li><li><span class="sr-t">11/26・正常</span></li><li><span class="sr-t">11/27・正常</span></li><li><span class="sr-t">11/28・正常</span></li><li><span class="sr-t">11/29・正常</span></li><li><span class="sr-t">11/30・正常</span></li><li><span class="sr-t">12/01・正常</span></li><li><span class="sr-t">12/02・正常</span></li><li><span class="sr-t">12/03・正常</span></li><li><span class="sr-t">12/04・正常</span></li><li><span class="sr-t">12/05・正常</span></li><li><span class="sr-t">12/06・正常</span></li><li><span class="sr-t">12/07・正常</span></li><li><span class="sr-t">12/08・正常</span></li><li><span class="sr-t">12/09・正常</span></li><li><span class="sr-t">12/10・正常</span></li><li><span class="sr-t">12/11・正常</span></li><li><span class="sr-t">12/12・正常</span></li><li><span class="sr-t">12/13・正常</span></li><li><span class="sr-t">12/14・正常</span></li></ol><div class="upt-f" aria-hidden="true"><span>90 天前</span><span>今天</span></div></div><div class="upt-w"><div class="upt-h"><b>會員服務</b><span>可用率 99.99%・目前正常</span></div><ol class="upt sm" aria-label="會員服務 近 90 天運作狀況"><li><span class="sr-t">9/16・正常</span></li><li><span class="sr-t">9/17・正常</span></li><li><span class="sr-t">9/18・正常</span></li><li><span class="sr-t">9/19・正常</span></li><li><span class="sr-t">9/20・正常</span></li><li><span class="sr-t">9/21・正常</span></li><li><span class="sr-t">9/22・正常</span></li><li><span class="sr-t">9/23・正常</span></li><li><span class="sr-t">9/24・正常</span></li><li><span class="sr-t">9/25・正常</span></li><li><span class="sr-t">9/26・正常</span></li><li><span class="sr-t">9/27・正常</span></li><li><span class="sr-t">9/28・正常</span></li><li><span class="sr-t">9/29・正常</span></li><li><span class="sr-t">9/30・正常</span></li><li><span class="sr-t">10/01・正常</span></li><li><span class="sr-t">10/02・正常</span></li><li><span class="sr-t">10/03・正常</span></li><li><span class="sr-t">10/04・正常</span></li><li><span class="sr-t">10/05・正常</span></li><li><span class="sr-t">10/06・正常</span></li><li><span class="sr-t">10/07・正常</span></li><li><span class="sr-t">10/08・正常</span></li><li><span class="sr-t">10/09・正常</span></li><li><span class="sr-t">10/10・正常</span></li><li><span class="sr-t">10/11・正常</span></li><li><span class="sr-t">10/12・正常</span></li><li><span class="sr-t">10/13・正常</span></li><li><span class="sr-t">10/14・正常</span></li><li><span class="sr-t">10/15・正常</span></li><li><span class="sr-t">10/16・正常</span></li><li><span class="sr-t">10/17・正常</span></li><li><span class="sr-t">10/18・正常</span></li><li><span class="sr-t">10/19・正常</span></li><li><span class="sr-t">10/20・正常</span></li><li><span class="sr-t">10/21・正常</span></li><li><span class="sr-t">10/22・正常</span></li><li><span class="sr-t">10/23・正常</span></li><li><span class="sr-t">10/24・正常</span></li><li><span class="sr-t">10/25・正常</span></li><li><span class="sr-t">10/26・正常</span></li><li><span class="sr-t">10/27・正常</span></li><li><span class="sr-t">10/28・正常</span></li><li><span class="sr-t">10/29・正常</span></li><li><span class="sr-t">10/30・正常</span></li><li><span class="sr-t">10/31・正常</span></li><li><span class="sr-t">11/01・正常</span></li><li><span class="sr-t">11/02・正常</span></li><li><span class="sr-t">11/03・正常</span></li><li class="deg"><span class="sr-t">11/04・回應變慢 25 分鐘</span></li><li><span class="sr-t">11/05・正常</span></li><li><span class="sr-t">11/06・正常</span></li><li><span class="sr-t">11/07・正常</span></li><li><span class="sr-t">11/08・正常</span></li><li><span class="sr-t">11/09・正常</span></li><li><span class="sr-t">11/10・正常</span></li><li><span class="sr-t">11/11・正常</span></li><li><span class="sr-t">11/12・正常</span></li><li><span class="sr-t">11/13・正常</span></li><li><span class="sr-t">11/14・正常</span></li><li><span class="sr-t">11/15・正常</span></li><li><span class="sr-t">11/16・正常</span></li><li><span class="sr-t">11/17・正常</span></li><li><span class="sr-t">11/18・正常</span></li><li><span class="sr-t">11/19・正常</span></li><li><span class="sr-t">11/20・正常</span></li><li><span class="sr-t">11/21・正常</span></li><li><span class="sr-t">11/22・正常</span></li><li><span class="sr-t">11/23・正常</span></li><li><span class="sr-t">11/24・正常</span></li><li><span class="sr-t">11/25・正常</span></li><li><span class="sr-t">11/26・正常</span></li><li><span class="sr-t">11/27・正常</span></li><li><span class="sr-t">11/28・正常</span></li><li><span class="sr-t">11/29・正常</span></li><li><span class="sr-t">11/30・正常</span></li><li><span class="sr-t">12/01・正常</span></li><li><span class="sr-t">12/02・正常</span></li><li><span class="sr-t">12/03・正常</span></li><li><span class="sr-t">12/04・正常</span></li><li><span class="sr-t">12/05・正常</span></li><li><span class="sr-t">12/06・正常</span></li><li><span class="sr-t">12/07・正常</span></li><li><span class="sr-t">12/08・正常</span></li><li><span class="sr-t">12/09・正常</span></li><li><span class="sr-t">12/10・正常</span></li><li><span class="sr-t">12/11・正常</span></li><li><span class="sr-t">12/12・正常</span></li><li><span class="sr-t">12/13・正常</span></li><li><span class="sr-t">12/14・正常</span></li></ol></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Uptime } from '@wucarson/amoebic-react';

{/* 標準 Default：近 90 天，一天一根；正常用中性灰，異常才跳出來；要附文字摘要 */}
<Uptime label="官網" days={days} summary="目前正常" />

{/* 一個月 days： */}
<Uptime label="官網" days={days} summary="目前正常" />

{/* 小尺寸 Small：放在表格列裡：高 16px、間距 1px，不顯示頭尾日期 */}
<Uptime label="會員服務" days={days} summary="目前正常" size="sm" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 服務名稱 |
| `days` | `UptimeDay[]` | `—（必填）` | 由舊到新，一天一筆：date 日期、status 狀態（ok、degraded、down、none）、note 說明 |
| `summary` | `string` | `—（必填）` | 文字摘要，例：可用率與目前狀況 |
| `size` | `'sm' | 'md'` | `—` | sm 放在表格列裡 |
| `showRange` | `boolean` | `true` | 顯示頭尾日期 |

---

## 狀態燈格（status-grid）

一格一台設備的目前狀態：位置固定，正常安靜、異常才搶眼。

- 實作來源（Angular 參考）：StatusGrid・[ccStatusGrid]
- 使用時機：戰情室看所有設備、案場、機櫃；設備很多，要先找到哪台異常
- 不要用：過去每天的狀態：用運作狀況條；每格是數量：用熱度格；要比較很多欄位：用表格
- 狀態：正常、注意、異常、離線、篩選中、選中、三種尺寸
- 無障礙：每格都有讀屏文字（名稱・狀態・數值），符號形狀也不同，不只靠顏色；整組一個 Tab 停留點，方向鍵、Home／End 移動；數量按鈕用 aria-pressed；被篩掉的格子停用

### HTML 結構（class 對應 components.css）
```html
<div class="body" id="sgd-d"><div class="sgd-w"><div class="sgd-f" role="group" aria-label="依狀態篩選"><button type="button" class="sgd-b" aria-pressed="false" data-s="bad"><i class="stm bad" aria-hidden="true"></i>異常<b>1</b></button><button type="button" class="sgd-b" aria-pressed="false" data-s="warn"><i class="stm warn" aria-hidden="true"></i>注意<b>1</b></button><button type="button" class="sgd-b" aria-pressed="false" data-s="off"><i class="stm off" aria-hidden="true"></i>離線<b>1</b></button><button type="button" class="sgd-b" aria-pressed="false" data-s="ok"><i class="stm" aria-hidden="true"></i>正常<b>21</b></button></div><ul class="sgd" aria-label="逆變器狀態"><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-01" tabindex="0"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-01</span><span class="sr-t">・正常・41°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-02" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-02</span><span class="sr-t">・正常・48°C</span></button></li><li><button type="button" class="sgd-c bad" aria-pressed="false" data-n="INV-03" tabindex="-1"><i class="stm bad" aria-hidden="true"></i><span class="sgd-n">INV-03</span><span class="sr-t">・異常・86°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-04" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-04</span><span class="sr-t">・正常・44°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-05" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-05</span><span class="sr-t">・正常・42°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-06" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-06</span><span class="sr-t">・正常・49°C</span></button></li><li><button type="button" class="sgd-c warn" aria-pressed="false" data-n="INV-07" tabindex="-1"><i class="stm warn" aria-hidden="true"></i><span class="sgd-n">INV-07</span><span class="sr-t">・注意・72°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-08" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-08</span><span class="sr-t">・正常・45°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-09" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-09</span><span class="sr-t">・正常・43°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-10" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-10</span><span class="sr-t">・正常・41°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-11" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-11</span><span class="sr-t">・正常・48°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-12" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-12</span><span class="sr-t">・正常・46°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-13" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-13</span><span class="sr-t">・正常・44°C</span></button></li><li><button type="button" class="sgd-c off" aria-pressed="false" data-n="INV-14" tabindex="-1"><i class="stm off" aria-hidden="true"></i><span class="sgd-n">INV-14</span><span class="sr-t">・離線</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-15" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-15</span><span class="sr-t">・正常・49°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-16" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-16</span><span class="sr-t">・正常・47°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-17" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-17</span><span class="sr-t">・正常・45°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-18" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-18</span><span class="sr-t">・正常・43°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-19" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-19</span><span class="sr-t">・正常・41°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-20" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-20</span><span class="sr-t">・正常・48°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-21" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-21</span><span class="sr-t">・正常・46°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-22" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-22</span><span class="sr-t">・正常・44°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-23" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-23</span><span class="sr-t">・正常・42°C</span></button></li><li><button type="button" class="sgd-c" aria-pressed="false" data-n="INV-24" tabindex="-1"><i class="stm" aria-hidden="true"></i><span class="sgd-n">INV-24</span><span class="sr-t">・正常・49°C</span></button></li></ul></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { StatusGrid } from '@wucarson/amoebic-react';

{/* 名稱格 Default：20–100 台：符號＋名稱；正常安靜，異常才有底色。上方數量可以點來篩選 */}
<StatusGrid label="逆變器狀態" items={devices} />

{/* 小方格 Small：100 台以上：只有符號，滑過或移到時顯示名稱與數值 */}
<StatusGrid label="逆變器狀態" items={devices} size="sm" />

{/* 數值格 Large：20 台以下：名稱加一個數值；沒有資料顯示「—」 */}
<StatusGrid label="逆變器狀態" items={devices} size="lg" />

{/* 篩選中 Filtered：只留異常；其他變淡但留在原位，不會換位置 */}
<StatusGrid
  label="逆變器狀態"
  items={devices}
  filter={status} onFilterChange={setStatus}
/>

{/* 異常排前面 Sorted：預設照原順序；要先看異常時才開 */}
<StatusGrid label="逆變器狀態" items={devices} sort="severity" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 這組設備的名稱，給讀屏念 |
| `items` | `StatusGridItem[]` | `—（必填）` | 每一台：id、name 名稱、status 狀態（ok、warn、bad、off）、value 數值 |
| `size` | `StatusGridSize` | `—` | sm 只有符號、md 名稱、lg 名稱加數值 |
| `filter` | `DeviceStatus | null` | `—` | 篩選中的狀態。Vue 用 v-model:filter、Angular 用 [(filter)] |
| `defaultFilter` | `DeviceStatus | null` | `—` | 一開始的篩選（只有 React） |
| `onFilterChange` | `(filter: DeviceStatus | null) => void` | `—` | 改變篩選時呼叫 |
| `selected` | `string | null` | `—` | 選中的設備 id |
| `onSelect` | `(item: StatusGridItem) => void` | `—` | 點一格時呼叫 |
| `sort` | `'severity'` | `—` | 異常排前面；沒給就照原順序 |
| `showCounts` | `boolean` | `true` | 上方的狀態數量 |

---

## 告警清單（alert-list）

需要有人處理的告警：未確認在前，確認後變安靜。

- 實作來源（Angular 參考）：AlertList・[ccAlertList]
- 使用時機：戰情室、監控頁的即時告警；要知道誰確認、是否已恢復
- 不要用：一般通知、公告：用列表項目；操作後的結果：用 Toast 通知；全站性的問題：用全寬公告條
- 狀態：未確認、已確認、已恢復、有新告警、兩行、單行
- 無障礙：新告警用 role="status" 唸一次，不逐秒更新；確認按鈕的名稱包含告警內容；確認後焦點移到下一筆未確認；新告警只淡出底色一次，不閃爍

### HTML 結構（class 對應 components.css）
```html
<div class="body" id="alm-d"><div class="alm-w"><ul class="alm" aria-label="即時告警"><li class="alm-i bad" data-k="a1"><span class="alm-m"><i class="stm bad" aria-hidden="true"></i><span class="sr-t">異常</span></span><div class="alm-b"><b>通訊中斷<span class="alm-x"><span aria-hidden="true">×12</span><span class="sr-t">重複 12 次</span></span></b><small><span>南區案場・INV-03</span></small></div><span class="alm-t">6 分鐘前</span><span class="alm-a"><button type="button" class="b2" data-ack="" aria-label="確認：通訊中斷">確認</button></span></li><li class="alm-i warn" data-k="a2"><span class="alm-m"><i class="stm warn" aria-hidden="true"></i><span class="sr-t">注意</span></span><div class="alm-b"><b>饋線 F-12 負載 91%</b><small><span>一號變電站</span></small></div><span class="alm-t">9 分鐘前</span><span class="alm-a"><button type="button" class="b2" data-ack="" aria-label="確認：饋線 F-12 負載 91%">確認</button></span></li><li class="alm-i warn ack" data-k="a3"><span class="alm-m"><i class="stm warn" aria-hidden="true"></i><span class="sr-t">注意</span></span><div class="alm-b"><b>逆變器效率偏低</b><small><span>三號太陽能場・INV-07・</span><span>李小美 確認</span></small></div><span class="alm-t">18 分鐘前</span><span class="alm-a">已確認</span></li><li class="alm-i bad rst" data-k="a4"><span class="alm-m"><i class="stm" aria-hidden="true"></i><span class="sr-t">異常</span></span><div class="alm-b"><b>電池櫃 B-01 溫度過高</b><small><span>二號儲能站・</span><span>王小明 確認・</span><span>14:12 恢復</span></small></div><span class="alm-t">42 分鐘前</span><span class="alm-a">已恢復</span></li></ul><span class="sr-t" role="status"></span></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { AlertList } from '@wucarson/amoebic-react';

{/* 兩行 Default：未確認在前（粗字＋淡底），再依等級；重複的合併成一列，寫出次數 */}
<AlertList label="即時告警" items={alerts} onAcknowledge={confirm} />

{/* 單行 Compact：大螢幕一次看更多筆 */}
<AlertList
  label="即時告警"
  items={alerts}
  size="sm"
  onAcknowledge={confirm}
/>

{/* 有新告警 New：正在往下看時不跳動，改顯示這顆按鈕；點了回到最上面 */}
<AlertList label="即時告警" items={alerts} onAcknowledge={confirm} />

{/* 已恢復但沒人確認 Restored：仍要確認：保留在未確認，寫出恢復時間 */}
<AlertList
  label="即時告警"
  items={[
    { id: 'a1', level: 'bad', title: '通訊中斷', time: '14:02', restoredAt: '14:31' },
  ]}
  onAcknowledge={confirm}
/>

{/* 窄容器 Narrow：時間移到內容下面 */}
<AlertList label="即時告警" items={alerts} onAcknowledge={confirm} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 清單名稱，給讀屏念 |
| `items` | `AlertItem[]` | `—（必填）` | 每一筆：id、level 等級（bad、warn）、title、time、source 位置、count 重複次數、ackedBy 確認的人、restoredAt 恢復時間 |
| `size` | `'sm' | 'md'` | `—` | sm 單行 |
| `onAcknowledge` | `(item: AlertItem) => void` | `—` | 按「確認」時呼叫，由你更新 ackedBy；Vue、Angular 用 acknowledge |
| `onNew` | `(items: AlertItem[]) => void` | `—` | 有新告警時呼叫；Vue、Angular 用 new |
| `sound` | `boolean` | `false` | 新告警響一次；音量與音色由使用者設定 |
| `soundRepeat` | `number` | `—` | 還有異常沒確認時，每隔幾分鐘再響一次 |

---

## 音效開關（sound-toggle）

點喇叭打開面板：靜音、音量、音色；全站共用一份設定。

- 實作來源（Angular 參考）：SoundToggle・[ccSoundToggle]・SoundSettings・[ccSoundSettings]
- 使用時機：會發出告警的系統，放在頂部列；和告警清單的 sound 一起用
- 不要用：一般操作的回饋音：不需要聲音；只用聲音提醒：畫面一定要有對應的告警
- 狀態：開啟、靜音、待啟用（要先點過頁面）
- 無障礙：按鈕名稱帶狀態，例：「音效：已關閉」；面板是 dialog：Esc、點面板外關閉，焦點回到按鈕；音色用方向鍵切換，選了就試聽

### HTML 結構（class 對應 components.css）
```html
<div class="body t" id="snd-d"><div class="snd-demo">
        <div class="snd-row"><button type="button" class="b2" data-sim="warn">注意</button><button type="button" class="b2" data-sim="bad">異常</button><button type="button" class="b2" data-sim="mix">同時 5 筆</button></div>
        <p class="snd-out" role="status">按上方按鈕模擬新告警</p></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { SoundSettings, SoundToggle } from '@wucarson/amoebic-react';

{/* 按鈕 Button：放在頂部列；點了打開面板 */}
<SoundToggle />

{/* 面板 Panel：改了立即生效，記在這台電腦，其他分頁同步 */}
<SoundSettings />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `inline` | `boolean` | `false` | 只顯示面板內容，不浮起 |
| `status` | `SoundStatus` | `—` | 固定顯示某個狀態，展示用：on、off、wait |
| `sound.alert` | `(level: 'bad' | 'warn') => Promise<boolean>` | `—` | 自己的通知也要出聲時呼叫；回傳是否真的響了 |
| `sound.set` | `(config: Partial<SoundConfig>) => void` | `—` | 直接改設定：on 開關、volume 音量 0–1、bad 與 warn 音色 |

---

## 帳號選單（account-menu）

頂部列最右的帳號；手機把音效、深色模式、語言一起收進來。

- 實作來源（Angular 參考）：AccountMenu・[ccAccountMenu]
- 使用時機：有登入的系統
- 不要用：頁面自己的更多動作：用選單；主要導覽：用側邊選單
- 狀態：電腦、手機、音效已關閉
- 無障礙：面板是 dialog：Esc 先回上一層，再關閉；焦點留在面板裡，關閉後回到頭像；開關列用 role="switch"

### HTML 結構（class 對應 components.css）
```html
<div class="body" id="acm-d"><div class="acm-p pin" role="group" aria-label="帳號選單"><div class="acm-h"><i class="acm-a" aria-hidden="true">王</i><div><b>王小明</b><small>專案經理</small></div><button type="button" class="acm-x end" data-x="" aria-label="關閉"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M18 6L6 18M6 6l12 12"></path></g></svg></button></div><div class="acm-m"><button type="button" class="acm-i" role="switch" aria-checked="true" data-mute=""><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm184a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm184b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"></path></g><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"></path></g><g class="icx-fl icx-sol" mask="url(#icm184a)"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"></path></g><g class="icx-fl icx-lin" mask="url(#icm184b)"></g></svg><span>音效</span><span class="tg"><i></i></span></button><button type="button" class="acm-i" data-to="sound"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm185a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 8h9M17 8h3M4 16h3M11 16h9" class="icx-ko"></path></mask><mask id="icm185b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="15" cy="8" r="2" class="icx-kc"></circle><circle cx="9" cy="16" r="2" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="15" cy="8" r="2"></circle><circle cx="9" cy="16" r="2"></circle></g><path d="M4 8h9M17 8h3M4 16h3M11 16h9" class="icx-o icx-d"></path><circle cx="15" cy="8" r="2" class="icx-o icx-b"></circle><circle cx="9" cy="16" r="2" class="icx-o icx-b"></circle><g class="icx-rim"><circle cx="15" cy="8" r="2"></circle><circle cx="9" cy="16" r="2"></circle></g><g class="icx-fl icx-sol" mask="url(#icm185a)"><circle cx="15" cy="8" r="2"></circle><circle cx="9" cy="16" r="2"></circle></g><g class="icx-fl icx-lin" mask="url(#icm185b)"><path d="M4 8h9M17 8h3M4 16h3M11 16h9"></path></g></svg><span>音量與音色</span><small>警報、布穀</small><svg class="ic go icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></button><button type="button" class="acm-i" role="switch" aria-checked="true" data-dark=""><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm186a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm186b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"></path></g><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"></path></g><g class="icx-fl icx-sol" mask="url(#icm186a)"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"></path></g><g class="icx-fl icx-lin" mask="url(#icm186b)"></g></svg><span>深色模式</span><span class="tg"><i></i></span></button><button type="button" class="acm-i" data-to="lang"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm187a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm187b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="8.5" class="icx-kc"></circle><path d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.1-3.5-8.5s1.2-6.2 3.5-8.5z" class="icx-kc"></path></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="8.5"></circle><path d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.1-3.5-8.5s1.2-6.2 3.5-8.5z"></path></g><circle cx="12" cy="12" r="8.5" class="icx-o icx-b"></circle><path d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.1-3.5-8.5s1.2-6.2 3.5-8.5z" class="icx-o icx-b"></path><g class="icx-rim"><circle cx="12" cy="12" r="8.5"></circle><path d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.1-3.5-8.5s1.2-6.2 3.5-8.5z"></path></g><g class="icx-fl icx-sol" mask="url(#icm187a)"><circle cx="12" cy="12" r="8.5"></circle><path d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.1 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.1-3.5-8.5s1.2-6.2 3.5-8.5z"></path></g><g class="icx-fl icx-lin" mask="url(#icm187b)"></g></svg><span>語言</span><small>繁體中文</small><svg class="ic go icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></button></div><div class="acm-n"><button type="button" class="acm-i" data-x=""><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm188a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M5 20a7 7 0 0 1 14 0" class="icx-ko"></path></mask><mask id="icm188b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="8" r="3.5" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="8" r="3.5"></circle></g><circle cx="12" cy="8" r="3.5" class="icx-o icx-b"></circle><path d="M5 20a7 7 0 0 1 14 0" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="8" r="3.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm188a)"><circle cx="12" cy="8" r="3.5"></circle></g><g class="icx-fl icx-lin" mask="url(#icm188b)"><path d="M5 20a7 7 0 0 1 14 0"></path></g></svg><span>個人設定</span></button><button type="button" class="acm-i dng" data-x=""><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h4M15 8l4 4-4 4M19 12H9.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M10 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h4M15 8l4 4-4 4M19 12H9.5"></path></g></svg><span>登出</span></button></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { AccountMenu } from '@wucarson/amoebic-react';

{/* 按鈕 Button：1024px 以下只留頭像 */}
<AccountMenu name="王小明" role="專案經理" items={items} />

{/* 電腦 Desktop：音效、深淺色、語言留在頂部列，這裡只放帳號 */}
<AccountMenu name="王小明" role="專案經理" items={items} />

{/* 手機 Mobile：從底部滑出，放不下的收進來 */}
<AccountMenu
  name="王小明"
  role="專案經理"
  items={items}
  sound
  dark={dark} onDarkChange={setDark}
  languages={langs}
  language={lang} onLanguageChange={setLang}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `name` | `string` | `—（必填）` | 姓名 |
| `role` | `string` | `—` | 職稱；Angular 用 jobTitle |
| `initial` | `string` | `—` | 頭像文字，沒給就用姓名第一個字 |
| `items` | `AccountItem[]` | `—（必填）` | 每一項：label 名稱、icon 圖示、onSelect 點選時執行、danger 紅字 |
| `sound` | `boolean` | `false` | 手機選單放音效開關和設定 |
| `dark` | `boolean` | `—` | 手機選單放深色模式；沒給就不顯示 |
| `onDarkChange` | `(dark: boolean) => void` | `—` | 切換深色模式時呼叫 |
| `languages` | `AccountLanguage[]` | `—` | 手機選單放語言；沒給就不顯示 |
| `language` | `string` | `—` | 目前的語言 |
| `onLanguageChange` | `(value: string) => void` | `—` | 換語言時呼叫 |
| `inline` | `boolean` | `false` | 只顯示面板、不浮起，展示用 |

---

## 自動更新指示（refresh-status）

資料多久前更新、是否還連著；太久沒更新或斷線才搶眼。

- 實作來源（Angular 參考）：RefreshStatus・[ccRefreshStatus]
- 使用時機：自動更新的儀表板、戰情室頁首；單張即時資料卡片
- 不要用：第一次載入：用骨架；服務過去的狀態：用運作狀況條
- 狀態：正常、更新中、太久沒更新、連線中斷、已暫停
- 無障礙：秒數變動不唸；只有狀態改變時用 role="status" 唸一次；每種狀態都有文字和不同符號

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="frs-demo"><span>即時用電</span><p><b class="num" id="frs-v">482</b><small>kW</small></p><div id="frs-d" data-st="ok"><div class="frs"><span class="frs-i"><i class="stm" aria-hidden="true"></i></span><span class="frs-c"><span class="frs-t">3 秒前更新</span></span><span class="sr-t" role="status"></span></div></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { RefreshStatus } from '@wucarson/amoebic-react';

{/* 正常 Live：一分鐘內顯示秒，之後顯示分鐘 */}
<RefreshStatus updatedAt={updated} />

{/* 更新中 Updating：只有圖示轉動，文字不變 */}
<RefreshStatus updatedAt={updated} loading />

{/* 太久沒更新 Stale：超過 staleAfter 秒（預設 120，由專案設定） */}
<RefreshStatus
  updatedAt={updated}
  staleAfter={120}
  onRetry={reload}
/>

{/* 連線中斷 Offline：倒數到下次重試，也可以馬上重試 */}
<RefreshStatus
  online={false}
  retryAt={retryTime}
  onRetry={reload}
/>

{/* 已暫停 Paused：使用者自己停下來 */}
<RefreshStatus paused onResume={resume} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `updatedAt` | `Moment | null` | `—` | 最後更新的時間，元件會自己計時 |
| `staleAfter` | `number` | `120` | 超過幾秒算太久沒更新 |
| `loading` | `boolean` | `false` | 正在更新 |
| `online` | `boolean` | `true` | 是否連線中 |
| `retryAt` | `Moment | null` | `—` | 下次自動重試的時間，斷線時會倒數 |
| `paused` | `boolean` | `false` | 已暫停更新 |
| `age` | `number` | `—` | 直接給幾秒前，展示用 |
| `retryIn` | `number` | `—` | 直接給幾秒後重試，展示用 |
| `onRetry` | `() => void` | `—` | 按「立即更新」或「立即重試」時呼叫；Vue、Angular 用 retry |
| `onResume` | `() => void` | `—` | 按「繼續」時呼叫；Vue、Angular 用 resume |

---

## 卡片（card）

包住一組相關內容；可以整張點開，或從一組裡挑選。

- 實作來源（Angular 參考）：Card・[ccCard]
- 使用時機：案場、專案、報表的入口；一組內容要和其他內容分開
- 不要用：一頁只有一塊內容：直接放版型區塊；很多筆、要比較欄位：用表格；卡片裡再放卡片：用間距或淡底分區
- 狀態：一般、整張可點、可選取、圖文並排、停用
- 無障礙：主連結放在標題，讀屏只念一次標題；整張可點時裡面不放其他按鈕；可選取用原生核取方塊，Space 切換

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="crd-d"><article class="crd go"><div class="crd-p"><img src="…" alt="太陽能板" width="640" height="360"></div><div class="crd-c"><div class="crd-h"><h3 class="crd-t"><a href="#">桃園觀音二期</a></h3><p class="crd-d">屋頂型・499 kW</p></div><div class="crd-b">今日發電 <b class="num">1,284</b> kWh</div></div></article></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Button, Card } from '@wucarson/amoebic-react';

{/* 一般 Default：標題列、內容、底部操作都可以省略；標題右側放一個操作 */}
<Card
  title="本月發電"
  description="統計到昨天"
  actions={<Button variant="outline">匯出</Button>}
  footer={<Button variant="outline">查看詳情</Button>}
>
  發電量比上個月多
</Card>

{/* 長文字 Long text：標題與說明換行，不截斷 */}
<Card title="桃園市觀音區第二期屋頂型太陽能發電系統與儲能整合案場" description="由北區維運中心負責" />

{/* 整張可點 Link：主連結放在標題，整張都能點；裡面不能再放其他按鈕 */}
<Card
  title="桃園觀音二期"
  description="屋頂型"
  href="/sites/12"
  image="/photos/site.jpg"
/>

{/* 可選取 Selectable：從一組卡片挑幾張；選中有外框和打勾 */}
<Card
  title="日報"
  description="每天寄出"
  selectable
  selected={daily} onSelectedChange={setDaily}
/>

{/* 圖文並排 Split：寬度不夠時自動改成上下 */}
<Card
  title="桃園觀音二期"
  description="屋頂型"
  layout="split"
  image="/photos/site.jpg"
>
  三月併網
</Card>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `title` | `string` | `—（必填）` | 標題；整張可點時是主連結 |
| `description` | `string` | `—` | 標題下的說明 |
| `href` | `string` | `—` | 整張可點，裡面不要再放其他按鈕 |
| `onNavigate` | `(e: MouseEvent<HTMLAnchorElement>) => void` | `—` | 點連結時呼叫；Vue、Angular 用 navigate |
| `image` | `string` | `—` | 圖片網址 |
| `imageAlt` | `string` | `''` | 圖片說明；純裝飾時留空 |
| `layout` | `CardLayout` | `—` | stack 上下、split 圖文並排；沒給是 stack |
| `selectable` | `boolean` | `false` | 可以選取；Angular 要放在 label 上 |
| `selected` | `boolean` | `—` | 是否選取。Vue 用 v-model:selected、Angular 用 [(selected)] |
| `defaultSelected` | `boolean` | `false` | 一開始就選取（只有 React） |
| `onSelectedChange` | `(selected: boolean) => void` | `—` | 選取改變時呼叫 |
| `disabled` | `boolean` | `false` | 停用：不能點、不能選 |
| `level` | `CardLevel` | `3` | 標題層級，2–4 |
| `actions` | `ReactNode` | `—` | 標題右側的操作；Vue 用 actions 插槽、Angular 用 ccCardActions |
| `footer` | `ReactNode` | `—` | 底部操作；Vue 用 footer 插槽、Angular 用 ccCardFooter |

---

## 文字連結（link）

前往其他頁的文字；文章內有底線，清單、頁尾用低調版。

- 實作來源（Angular 參考）：Link・[ccLink]
- 使用時機：文章、說明裡的連結；頁尾、清單裡的導覽
- 不要用：主要動作：用按鈕；低調版放在文章裡：看不出是連結
- 狀態：有底線、低調、另開分頁、句中的動作、停用
- 無障礙：文字寫清楚去哪裡，不寫「點這裡」；換頁用 a，動作用 button；不只靠顏色：文章內一定有底線

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="lnk-demo"><p>先看<a class="lnk" href="#">停機作業流程</a>，再通知變電站。</p><a class="lnk quiet" href="#">設備清單</a><a class="lnk" href="#" target="_blank" rel="noopener">即時雨量<svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4" class="icx-o icx-d"></path><g class="icx-hl"><path d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"></path></g></svg><span class="sr-t">（另開分頁）</span></a></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Link } from '@wucarson/amoebic-react';

{/* 有底線 Default：放在文章裡，一眼看得出是連結；文字寫清楚去哪裡 */}
<Link href="/docs/shutdown">停機作業流程</Link>

{/* 低調 Quiet：只用在清單、頁尾；滑過才有底線 */}
<Link href="/sites" quiet>案場管理</Link>

{/* 另開分頁 External：自動加箭頭，讀屏會念出「另開分頁」 */}
<Link href="https://example.com" external>氣象署即時雨量</Link>

{/* 句中的動作 Action：不換頁、只做一件事：用 button */}
<Link onClick={undo}>復原</Link>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `href` | `string` | `—` | 要去的網址；沒給就是動作（button） |
| `quiet` | `boolean` | `false` | 平時沒有底線，滑過才有 |
| `external` | `boolean` | `false` | 另開分頁，自動加箭頭與讀屏文字 |
| `disabled` | `boolean` | `false` | 停用：不能點 |
| `onClick` | `MouseEventHandler<HTMLElement>` | `—` | 點了呼叫；Vue 用 @click、Angular 用 (click) |

---

## 頭像（avatar）

一個人或一個團隊；沒有照片時顯示姓名首字。

- 實作來源（Angular 參考）：Avatar・[ccAvatar]
- 使用時機：負責人、留言者、個人選單
- 不要用：多位成員：用成員頭像群組；只有頭像沒有名字：讓人猜是誰
- 狀態：五種尺寸、照片、團隊、狀態、可點
- 無障礙：讀屏念出姓名與狀態，照片不重複念；狀態的形狀不同，不只靠顏色；可點的頭像用 button，可點範圍至少 44px

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="ava-d"><div class="ava-r"><button class="av xl" style="--a:var(--cat1)" type="button" aria-label="李小美，在線上"><span aria-hidden="true">李</span><img class="av-i" src="…" alt=""><span class="av-s" aria-hidden="true"></span></button><span class="ppl-n"><b>李小美</b><small>在線上</small></span></div><div class="ava-r"><span class="av lg" style="--a:var(--cat2)" role="img" aria-label="王小明"><span aria-hidden="true">王</span><img class="av-i" src="…" alt=""></span><span class="av lg" style="--a:var(--cat4)" role="img" aria-label="Amy Chen"><span aria-hidden="true">AC</span></span><span class="av lg sq" style="--a:var(--cat3)" role="img" aria-label="維運組"><span aria-hidden="true">維</span></span></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Avatar } from '@wucarson/amoebic-react';

{/* 尺寸 Sizes：20、24、32、40、56px；最小的只放一個字 */}
<Avatar name="李小美" size="lg" />

{/* 照片 Photo：載入前和載入失敗都顯示姓名首字 */}
<Avatar name="李小美" size="lg" src="/photos/li.jpg" />

{/* 團隊 Team：圓角方形，和人分開 */}
<Avatar name="維運組" size="lg" shape="square" />

{/* 狀態 Status：在線上、忙碌、離開；形狀不同，名稱也會念出狀態 */}
<Avatar name="李小美" size="lg" status="online" />

{/* 可點 Button：打開個人選單；可點範圍至少 44px */}
<Avatar name="李小美" size="lg" onClick={openMenu} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `name` | `string` | `—（必填）` | 姓名或團隊名稱；顯示首字，讀屏念全名 |
| `src` | `string` | `—` | 照片網址；載入失敗時顯示首字 |
| `size` | `AvatarSize` | `—` | xs、sm、md、lg、xl；沒給是 md（32px） |
| `shape` | `'circle' | 'square'` | `—` | square 給團隊用；沒給是 circle |
| `status` | `AvatarStatus` | `—` | online 在線上、busy 忙碌、away 離開 |
| `color` | `AvatarColor` | `—` | 首字的分類色 1–4 |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | `—` | 有給就變成按鈕；Angular 用 button[ccAvatar] |

---

## 檔案項目（file-list）

附件或下載清單；寫出類型、大小與時間。

- 實作來源（Angular 參考）：FileList・[ccFileList]
- 使用時機：案件附件、報表下載；輸入框上方的已選檔案
- 不要用：正在上傳：用檔案上傳；很多欄位要排序：用表格
- 狀態：一般、單行、縮圖、整列可點、失敗、停用
- 無障礙：清單用 ul／li，讀屏會念出共幾項；按鈕名稱包含檔名，例：下載 單線圖_v3.pdf；失敗寫出原因，不只變紅

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="fli-d"><ul class="fli-l" aria-label="附件"><li class="fli go"><span class="fli-i" style="--tone:var(--danger-fg)" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm44a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5" class="icx-ko"></path></mask><mask id="icm44b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm44a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm44b)"><path d="M14 3v5h5"></path></g></svg></span><span class="fli-b"><span class="fli-n"><a href="#"><span>單線圖_v3</span><span>.pdf</span></a></span><small>PDF・2.4 MB・今天 09:20</small></span><span class="fli-a"><button type="button" class="b2 ico gh" data-act="down" aria-label="下載 單線圖_v3.pdf"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"></path></g></svg></button></span></li><li class="fli go"><span class="fli-i" style="--tone:var(--ok-fg)" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm45a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5" class="icx-ko"></path></mask><mask id="icm45b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm45a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm45b)"><path d="M14 3v5h5"></path></g></svg></span><span class="fli-b"><span class="fli-n"><a href="#"><span>發電月報_2026-11</span><span>.xlsx</span></a></span><small>Excel・318 KB・12/02</small></span><span class="fli-a"><button type="button" class="b2 ico gh" data-act="down" aria-label="下載 發電月報_2026-11.xlsx"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"></path></g></svg></button></span></li></ul></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { FileList } from '@wucarson/amoebic-react';

{/* 一般 Default：檔名、類型、大小；按鈕名稱包含檔名 */}
<FileList
  label="附件"
  items={files}
  actions={['download']}
  onAction={run}
/>

{/* 單行 Compact：輸入框上方的附件；太長時省略中段，副檔名一定看得到 */}
<FileList
  label="附件"
  items={files}
  size="sm"
  actions={['remove']}
  onAction={run}
/>

{/* 圖片縮圖 Thumbnail：圖片用縮圖取代檔案圖示 */}
<FileList
  label="附件"
  items={[
    { id: 'photo', name: '現場照片.jpg', thumbnail: '/thumb/site.jpg' },
  ]}
  actions={['download']}
  onAction={run}
/>

{/* 整列可點 Link：點檔名或整列打開；右邊仍可放操作 */}
<FileList
  label="附件"
  items={[
    { id: 'plan', name: '單線圖.pdf', href: '/files/plan' },
  ]}
  actions={['download']}
  onAction={run}
/>

{/* 失敗 Failed：寫出原因，並提供重試 */}
<FileList
  label="附件"
  items={[
    { id: 'report', name: '發電月報.xlsx', error: '連線中斷' },
  ]}
  actions={['retry']}
  onAction={run}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `FileItem[]` | `—（必填）` | 每一筆：id、name 檔名、meta 大小與時間、href 連結、thumbnail 縮圖、error 失敗原因、disabled 停用 |
| `label` | `string` | `'附件'` | 清單名稱，給讀屏念 |
| `size` | `'sm' | 'md'` | `—` | sm 單行；沒給是 md |
| `actions` | `FileAction[]` | `—` | 每列的操作：download、remove、retry；retry 只在失敗時出現 |
| `onAction` | `(action: FileAction, item: FileItem) => void` | `—` | 按操作時呼叫；Vue、Angular 用 action |
| `onNavigate` | `(item: FileItem, e: MouseEvent<HTMLAnchorElement>) => void` | `—` | 點檔名時呼叫；Vue、Angular 用 navigate |

---

## 程式碼區塊（code-block）

顯示程式碼、設定或指令，可以一鍵複製。

- 實作來源（Angular 參考）：CodeBlock・[ccCodeBlock]・Code・code[ccCode]
- 使用時機：安裝說明、API 文件、設定檔
- 不要用：編號、金鑰這類單一值：用複製；快捷鍵：用按鍵
- 狀態：多行、標示行、增減、單行指令、句中
- 無障礙：程式碼區可以用 Tab 移到、方向鍵左右捲動；行號不會被念出，也不會被複製；複製後用 output 念一次「已複製」

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="cod-d"><div class="cod one"><span class="cod-s" aria-hidden="true">$</span><pre class="cod-p" tabindex="0" role="region" aria-label="指令"><code><span class="cod-n">npm i @wucarson/amoebic-react</span></code></pre><span class="cod-c"><button class="b2 ico gh cpy" type="button" aria-label="複製指令"><svg class="ic cpy-i icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm46a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-ko"></path></mask><mask id="icm46b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="8" y="8" width="12" height="12" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><rect x="8" y="8" width="12" height="12" rx="2" class="icx-o icx-b"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-o icx-d"></path><g class="icx-rim"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm46a)"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm46b)"><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></g></svg><svg class="ic cpy-ok icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></button><output class="cpy-s sr-t"></output></span></div><div class="cod num"><div class="cod-h"><span>Site.tsx</span><span class="cod-c"><button class="b2 ico gh cpy" type="button" aria-label="複製Site.tsx"><svg class="ic cpy-i icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm47a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-ko"></path></mask><mask id="icm47b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="8" y="8" width="12" height="12" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><rect x="8" y="8" width="12" height="12" rx="2" class="icx-o icx-b"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-o icx-d"></path><g class="icx-rim"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm47a)"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm47b)"><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></g></svg><svg class="ic cpy-ok icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></button><output class="cpy-s sr-t"></output></span></div><pre class="cod-p" tabindex="0" role="region" aria-label="Site.tsx"><code><span class="cod-n">import { Card } from "@wucarson/amoebic-react";</span><span class="cod-n"></span><span class="cod-n">&lt;Card title="桃園觀音二期" href="/sites/12"&gt;</span><span class="cod-n">  屋頂型・499 kW</span><span class="cod-n">&lt;/Card&gt;</span></code></pre></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Code, CodeBlock } from '@wucarson/amoebic-react';

{/* 多行 Block：檔名列加複製鈕；太長時左右捲動，不換行 */}
<CodeBlock code={code} title="watch.ts" lineNumbers />

{/* 標示行 Highlight：用淡底色標出要看的行 */}
<CodeBlock code={code} lineNumbers highlight={[3]} />

{/* 增減 Diff：保留 + 和 -，不只靠顏色 */}
<CodeBlock code={code} title="config.yml" diff />

{/* 單行指令 Command：開頭的 $ 不會被複製 */}
<CodeBlock code="npm i @wucarson/amoebic-react" command />

{/* 句中 Inline：檔名、欄位名、短指令 */}
<Code>staleAfter</Code>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `code` | `string` | `—（必填）` | 程式碼內容 |
| `title` | `string` | `—` | 檔名；有給才顯示檔名列 |
| `lineNumbers` | `boolean` | `false` | 顯示行號；不會被複製 |
| `highlight` | `number[]` | `—` | 要標示的行，從 1 開始 |
| `diff` | `boolean` | `false` | 行首的 + 和 - 用增減底色 |
| `command` | `boolean` | `false` | 單行指令，開頭加 $；不會被複製 |
| `defaultCopied` | `boolean` | `false` | 一開始就是已複製，展示用 |
| `onCopy` | `(ok: boolean) => void` | `—` | 複製後呼叫；Vue 用 copy、Angular 用 copied |

---

## 本頁目錄（toc）

長頁面的段落清單，捲動時標出目前讀到哪裡。

- 實作來源（Angular 參考）：Toc・[ccToc]
- 使用時機：說明文件、更新紀錄、很長的詳情頁
- 不要用：頁面不到三段：不需要；切換不同頁面：用側邊選單
- 狀態：一層、兩層、目前段落
- 無障礙：用 nav 加名稱，和主選單分開；目前段落用 aria-current="location"；點了平滑捲動；減少動態時直接跳到

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="toc-d"><nav class="toc" aria-label="本頁目錄"><div class="toc-l"><i class="toc-i show" aria-hidden="true" style="transform: translateY(0px); height: 32px;"></i><ol><li><a href="#" class="on" aria-current="location">設備清單</a><ol><li><a href="#">逆變器</a></li><li><a href="#">電表</a></li></ol></li><li><a href="#">維運紀錄</a></li></ol></div></nav><div class="toc-art" tabindex="0" role="region" aria-label="文章"><section><b>設備清單</b><i></i><i></i><i></i></section><section class="sub"><b>逆變器</b><i></i><i></i><i></i></section><section class="sub"><b>電表</b><i></i><i></i><i></i></section><section><b>維運紀錄</b><i></i><i></i><i></i></section></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Toc } from '@wucarson/amoebic-react';

{/* 一層 One level：捲動時自動標出目前段落；點了捲到那一段 */}
<Toc
  items={[
    { id: 'basic', title: '基本資料' },
    { id: 'devices', title: '設備清單' },
  ]}
/>

{/* 兩層 Two levels：子項目較小、較淡並內縮；最多兩層，需要第三層代表頁面該拆開 */}
<Toc
  items={[
    { id: 'basic', title: '基本資料' },
    { id: 'devices', title: '設備清單', children: [{ id: 'meter', title: '電表' }] },
  ]}
/>

{/* 長標題 Long titles：換行，不截斷 */}
<Toc
  items={[
    { id: 'basic', title: '基本資料' },
    { id: 'devices', title: '桃園市觀音區第二期屋頂型太陽能發電系統設備清單' },
  ]}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `TocItem[]` | `—（必填）` | 每一段：id 段落標題的 id、title、children 子項目；最多兩層 |
| `label` | `string` | `'本頁目錄'` | 標題，也是讀屏名稱 |
| `showLabel` | `boolean` | `true` | 顯示標題；關掉時只給讀屏念 |
| `active` | `string` | `—` | 目前段落的 id；沒給就依捲動位置判斷 |
| `onActiveChange` | `(id: string) => void` | `—` | 目前段落改變時呼叫；Vue 用 v-model:active、Angular 用 [(active)] |

---

## 上一頁／下一頁（pager）

有順序的頁面，往前或往後一頁。

- 實作來源（Angular 參考）：Pager・[ccPager]
- 使用時機：說明文件、教學步驟；逐筆看案件
- 不要用：清單分頁：用分頁；流程進度：用流程步驟
- 狀態：兩側、第一頁、最後一頁、窄版
- 無障礙：畫面只寫頁名；讀屏名稱包含方向，例如「上一頁：建立案場」；用 rel="prev"、rel="next"；沒有的那一側不顯示，不留空

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="pgr-d"><nav class="pgr" aria-label="上一頁與下一頁"><div class="pgr-l"><a class="pgr-a" rel="prev" href="#" aria-label="上一頁：建立案場"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M15 6l-6 6 6 6"></path></g></svg><b>建立案場</b></a><a class="pgr-a next" rel="next" href="#" aria-label="下一頁：設定告警"><b>設定告警</b><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></a></div></nav></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Pager } from '@wucarson/amoebic-react';

{/* 兩側 Default：箭頭表示方向，文字只寫頁名 */}
<Pager
  prev={{ href: '/docs/create', title: '建立案場' }}
  next={{ href: '/docs/alert', title: '設定告警' }}
/>

{/* 第一頁 First：沒有上一頁就不顯示；下一頁留在右邊 */}
<Pager next={{ href: '/docs/create', title: '建立案場' }} />

{/* 最後一頁 Last：只有上一頁 */}
<Pager prev={{ href: '/docs/alert', title: '設定告警' }} />

{/* 沒有頁名 No title：改顯示「上一頁」「下一頁」，不會只剩箭頭 */}
<Pager prev={{ href: '/cases/11' }} next={{ href: '/cases/13' }} />

{/* 窄容器 Narrow：上下排列，上一頁在上 */}
<Pager
  prev={{ href: '/docs/create', title: '建立案場' }}
  next={{ href: '/docs/alert', title: '設定告警' }}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `prev` | `PagerLink | null` | `—` | 上一頁：href、title 頁名；沒有就不給 |
| `next` | `PagerLink | null` | `—` | 下一頁：href、title 頁名；沒有就不給 |
| `label` | `string` | `'上一頁與下一頁'` | 整組的讀屏名稱 |
| `onNavigate` | `(direction: PagerDirection, e: MouseEvent<HTMLAnchorElement>) => void` | `—` | 點連結時呼叫；Vue、Angular 用 navigate |

---

## 熱度格（heatmap）

很多小數字排成格子，越深越多：看每天、每小時的量。

- 實作來源（Angular 參考）：Heatmap・[ccHeatmap]
- 使用時機：每日工單量（日曆）；一週各時段的忙碌程度
- 不要用：幾個數字要分清楚：用圖表；要比精確數字：用表格；開／關狀態：用運作狀況條
- 狀態：日曆格、時段格、大尺寸、Hover
- 無障礙：ol 加 aria-label（量什麼、哪段期間）；每格都有讀屏文字（日期＋數量）；圖例不讀出

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div id="hm-d" style="width:100%"><div class="hm-w"><div class="hm-g"><div class="hm-y" aria-hidden="true"><span>一</span><span></span><span>三</span><span></span><span>五</span><span></span><span></span></div><div class="hm-s"><div class="hm-x" aria-hidden="true"><span style="grid-column:2">6月</span><span style="grid-column:7">7月</span><span style="grid-column:11">8月</span><span style="grid-column:16">9月</span><span style="grid-column:20">10月</span><span style="grid-column:24">11月</span><span style="grid-column:29">12月</span></div><ol class="hm" aria-label="近 30 週每日工單量"><li class="l3"><span class="sr-t">5/25（一）・25 件</span></li><li class="l2"><span class="sr-t">5/26（二）・19 件</span></li><li class="l1"><span class="sr-t">5/27（三）・4 件</span></li><li class="l1"><span class="sr-t">5/28（四）・11 件</span></li><li class="l2"><span class="sr-t">5/29（五）・17 件</span></li><li><span class="sr-t">5/30（六）・0 件</span></li><li><span class="sr-t">5/31（日）・0 件</span></li><li class="l3"><span class="sr-t">6/01（一）・28 件</span></li><li class="l3"><span class="sr-t">6/02（二）・24 件</span></li><li class="l3"><span class="sr-t">6/03（三）・24 件</span></li><li class="l4"><span class="sr-t">6/04（四）・41 件</span></li><li class="l4"><span class="sr-t">6/05（五）・40 件</span></li><li class="l1"><span class="sr-t">6/06（六）・9 件</span></li><li class="l2"><span class="sr-t">6/07（日）・18 件</span></li><li class="l4"><span class="sr-t">6/08（一）・41 件</span></li><li class="l3"><span class="sr-t">6/09（二）・24 件</span></li><li class="l2"><span class="sr-t">6/10（三）・23 件</span></li><li class="l3"><span class="sr-t">6/11（四）・28 件</span></li><li class="l2"><span class="sr-t">6/12（五）・13 件</span></li><li><span class="sr-t">6/13（六）・0 件</span></li><li><span class="sr-t">6/14（日）・0 件</span></li><li class="l2"><span class="sr-t">6/15（一）・12 件</span></li><li class="l1"><span class="sr-t">6/16（二）・4 件</span></li><li class="l2"><span class="sr-t">6/17（三）・19 件</span></li><li class="l3"><span class="sr-t">6/18（四）・26 件</span></li><li class="l2"><span class="sr-t">6/19（五）・18 件</span></li><li class="l1"><span class="sr-t">6/20（六）・8 件</span></li><li class="l2"><span class="sr-t">6/21（日）・21 件</span></li><li class="l3"><span class="sr-t">6/22（一）・33 件</span></li><li class="l3"><span class="sr-t">6/23（二）・33 件</span></li><li class="l4"><span class="sr-t">6/24（三）・44 件</span></li><li class="l4"><span class="sr-t">6/25（四）・35 件</span></li><li class="l2"><span class="sr-t">6/26（五）・22 件</span></li><li class="l1"><span class="sr-t">6/27（六）・8 件</span></li><li class="l1"><span class="sr-t">6/28（日）・4 件</span></li><li class="l1"><span class="sr-t">6/29（一）・8 件</span></li><li class="l2"><span class="sr-t">6/30（二）・12 件</span></li><li class="l2"><span class="sr-t">7/01（三）・18 件</span></li><li class="l1"><span class="sr-t">7/02（四）・5 件</span></li><li class="l1"><span class="sr-t">7/03（五）・8 件</span></li><li class="l1"><span class="sr-t">7/04（六）・3 件</span></li><li><span class="sr-t">7/05（日）・0 件</span></li><li class="l2"><span class="sr-t">7/06（一）・18 件</span></li><li class="l4"><span class="sr-t">7/07（二）・36 件</span></li><li class="l4"><span class="sr-t">7/08（三）・38 件</span></li><li class="l3"><span class="sr-t">7/09（四）・29 件</span></li><li class="l4"><span class="sr-t">7/10（五）・39 件</span></li><li class="l2"><span class="sr-t">7/11（六）・23 件</span></li><li class="l1"><span class="sr-t">7/12（日）・7 件</span></li><li class="l3"><span class="sr-t">7/13（一）・27 件</span></li><li class="l3"><span class="sr-t">7/14（二）・33 件</span></li><li class="l2"><span class="sr-t">7/15（三）・18 件</span></li><li class="l1"><span class="sr-t">7/16（四）・8 件</span></li><li class="l2"><span class="sr-t">7/17（五）・18 件</span></li><li><span class="sr-t">7/18（六）・0 件</span></li><li><span class="sr-t">7/19（日）・0 件</span></li><li class="l2"><span class="sr-t">7/20（一）・15 件</span></li><li class="l2"><span class="sr-t">7/21（二）・22 件</span></li><li class="l2"><span class="sr-t">7/22（三）・14 件</span></li><li class="l3"><span class="sr-t">7/23（四）・24 件</span></li><li class="l4"><span class="sr-t">7/24（五）・39 件</span></li><li class="l1"><span class="sr-t">7/25（六）・11 件</span></li><li class="l1"><span class="sr-t">7/26（日）・10 件</span></li><li class="l4"><span class="sr-t">7/27（一）・45 件</span></li><li class="l4"><span class="sr-t">7/28（二）・38 件</span></li><li class="l3"><span class="sr-t">7/29（三）・26 件</span></li><li class="l3"><span class="sr-t">7/30（四）・33 件</span></li><li class="l3"><span class="sr-t">7/31（五）・30 件</span></li><li><span class="sr-t">8/01（六）・0 件</span></li><li><span class="sr-t">8/02（日）・0 件</span></li><li class="l2"><span class="sr-t">8/03（一）・20 件</span></li><li class="l1"><span class="sr-t">8/04（二）・6 件</span></li><li class="l1"><span class="sr-t">8/05（三）・5 件</span></li><li class="l2"><span class="sr-t">8/06（四）・20 件</span></li><li class="l2"><span class="sr-t">8/07（五）・16 件</span></li><li><span class="sr-t">8/08（六）・0 件</span></li><li class="l1"><span class="sr-t">8/09（日）・9 件</span></li><li class="l4"><span class="sr-t">8/10（一）・36 件</span></li><li class="l3"><span class="sr-t">8/11（二）・27 件</span></li><li class="l4"><span class="sr-t">8/12（三）・37 件</span></li><li class="l4"><span class="sr-t">8/13（四）・46 件</span></li><li class="l3"><span class="sr-t">8/14（五）・32 件</span></li><li class="l1"><span class="sr-t">8/15（六）・9 件</span></li><li class="l2"><span class="sr-t">8/16（日）・16 件</span></li><li class="l3"><span class="sr-t">8/17（一）・24 件</span></li><li class="l2"><span class="sr-t">8/18（二）・12 件</span></li><li class="l2"><span class="sr-t">8/19（三）・21 件</span></li><li class="l2"><span class="sr-t">8/20（四）・16 件</span></li><li class="l1"><span class="sr-t">8/21（五）・2 件</span></li><li><span class="sr-t">8/22（六）・0 件</span></li><li><span class="sr-t">8/23（日）・0 件</span></li><li class="l1"><span class="sr-t">8/24（一）・10 件</span></li><li class="l2"><span class="sr-t">8/25（二）・18 件</span></li><li class="l3"><span class="sr-t">8/26（三）・34 件</span></li><li class="l3"><span class="sr-t">8/27（四）・29 件</span></li><li class="l3"><span class="sr-t">8/28（五）・28 件</span></li><li class="l2"><span class="sr-t">8/29（六）・23 件</span></li><li class="l2"><span class="sr-t">8/30（日）・20 件</span></li><li class="l3"><span class="sr-t">8/31（一）・29 件</span></li><li class="l4"><span class="sr-t">9/01（二）・36 件</span></li><li class="l4"><span class="sr-t">9/02（三）・36 件</span></li><li class="l2"><span class="sr-t">9/03（四）・18 件</span></li><li class="l2"><span class="sr-t">9/04（五）・17 件</span></li><li class="l1"><span class="sr-t">9/05（六）・2 件</span></li><li><span class="sr-t">9/06（日）・0 件</span></li><li class="l1"><span class="sr-t">9/07（一）・4 件</span></li><li class="l2"><span class="sr-t">9/08（二）・17 件</span></li><li class="l2"><span class="sr-t">9/09（三）・14 件</span></li><li class="l1"><span class="sr-t">9/10（四）・8 件</span></li><li class="l3"><span class="sr-t">9/11（五）・25 件</span></li><li class="l1"><span class="sr-t">9/12（六）・11 件</span></li><li class="l1"><span class="sr-t">9/13（日）・3 件</span></li><li class="l3"><span class="sr-t">9/14（一）・34 件</span></li><li class="l4"><span class="sr-t">9/15（二）・45 件</span></li><li class="l3"><span class="sr-t">9/16（三）・34 件</span></li><li class="l3"><span class="sr-t">9/17（四）・32 件</span></li><li class="l4"><span class="sr-t">9/18（五）・41 件</span></li><li class="l1"><span class="sr-t">9/19（六）・9 件</span></li><li><span class="sr-t">9/20（日）・0 件</span></li><li class="l3"><span class="sr-t">9/21（一）・24 件</span></li><li class="l2"><span class="sr-t">9/22（二）・20 件</span></li><li class="l1"><span class="sr-t">9/23（三）・4 件</span></li><li class="l1"><span class="sr-t">9/24（四）・10 件</span></li><li class="l2"><span class="sr-t">9/25（五）・18 件</span></li><li><span class="sr-t">9/26（六）・0 件</span></li><li><span class="sr-t">9/27（日）・0 件</span></li><li class="l3"><span class="sr-t">9/28（一）・29 件</span></li><li class="l3"><span class="sr-t">9/29（二）・25 件</span></li><li class="l3"><span class="sr-t">9/30（三）・24 件</span></li><li class="l4"><span class="sr-t">10/01（四）・40 件</span></li><li class="l4"><span class="sr-t">10/02（五）・41 件</span></li><li class="l1"><span class="sr-t">10/03（六）・9 件</span></li><li class="l2"><span class="sr-t">10/04（日）・17 件</span></li><li class="l4"><span class="sr-t">10/05（一）・41 件</span></li><li class="l2"><span class="sr-t">10/06（二）・23 件</span></li><li class="l2"><span class="sr-t">10/07（三）・21 件</span></li><li class="l3"><span class="sr-t">10/08（四）・27 件</span></li><li class="l2"><span class="sr-t">10/09（五）・13 件</span></li><li><span class="sr-t">10/10（六）・0 件</span></li><li><span class="sr-t">10/11（日）・0 件</span></li><li class="l2"><span class="sr-t">10/12（一）・13 件</span></li><li class="l1"><span class="sr-t">10/13（二）・5 件</span></li><li class="l2"><span class="sr-t">10/14（三）・19 件</span></li><li class="l3"><span class="sr-t">10/15（四）・27 件</span></li><li class="l2"><span class="sr-t">10/16（五）・20 件</span></li><li class="l1"><span class="sr-t">10/17（六）・8 件</span></li><li class="l2"><span class="sr-t">10/18（日）・22 件</span></li><li class="l3"><span class="sr-t">10/19（一）・34 件</span></li><li class="l3"><span class="sr-t">10/20（二）・32 件</span></li><li class="l4"><span class="sr-t">10/21（三）・44 件</span></li><li class="l4"><span class="sr-t">10/22（四）・35 件</span></li><li class="l2"><span class="sr-t">10/23（五）・21 件</span></li><li class="l1"><span class="sr-t">10/24（六）・7 件</span></li><li class="l1"><span class="sr-t">10/25（日）・4 件</span></li><li class="l1"><span class="sr-t">10/26（一）・7 件</span></li><li class="l1"><span class="sr-t">10/27（二）・11 件</span></li><li class="l2"><span class="sr-t">10/28（三）・18 件</span></li><li class="l1"><span class="sr-t">10/29（四）・6 件</span></li><li class="l1"><span class="sr-t">10/30（五）・8 件</span></li><li class="l1"><span class="sr-t">10/31（六）・3 件</span></li><li><span class="sr-t">11/01（日）・0 件</span></li><li class="l2"><span class="sr-t">11/02（一）・19 件</span></li><li class="l4"><span class="sr-t">11/03（二）・36 件</span></li><li class="l4"><span class="sr-t">11/04（三）・40 件</span></li><li class="l3"><span class="sr-t">11/05（四）・30 件</span></li><li class="l4"><span class="sr-t">11/06（五）・38 件</span></li><li class="l2"><span class="sr-t">11/07（六）・23 件</span></li><li class="l1"><span class="sr-t">11/08（日）・7 件</span></li><li class="l3"><span class="sr-t">11/09（一）・25 件</span></li><li class="l3"><span class="sr-t">11/10（二）・32 件</span></li><li class="l2"><span class="sr-t">11/11（三）・18 件</span></li><li class="l1"><span class="sr-t">11/12（四）・8 件</span></li><li class="l2"><span class="sr-t">11/13（五）・17 件</span></li><li><span class="sr-t">11/14（六）・0 件</span></li><li><span class="sr-t">11/15（日）・0 件</span></li><li class="l2"><span class="sr-t">11/16（一）・14 件</span></li><li class="l2"><span class="sr-t">11/17（二）・23 件</span></li><li class="l2"><span class="sr-t">11/18（三）・15 件</span></li><li class="l2"><span class="sr-t">11/19（四）・23 件</span></li><li class="l4"><span class="sr-t">11/20（五）・39 件</span></li><li class="l2"><span class="sr-t">11/21（六）・12 件</span></li><li class="l1"><span class="sr-t">11/22（日）・10 件</span></li><li class="l4"><span class="sr-t">11/23（一）・44 件</span></li><li class="l4"><span class="sr-t">11/24（二）・39 件</span></li><li class="l3"><span class="sr-t">11/25（三）・26 件</span></li><li class="l3"><span class="sr-t">11/26（四）・32 件</span></li><li class="l3"><span class="sr-t">11/27（五）・30 件</span></li><li><span class="sr-t">11/28（六）・0 件</span></li><li><span class="sr-t">11/29（日）・0 件</span></li><li class="l2"><span class="sr-t">11/30（一）・19 件</span></li><li class="l1"><span class="sr-t">12/01（二）・7 件</span></li><li class="l1"><span class="sr-t">12/02（三）・5 件</span></li><li class="l2"><span class="sr-t">12/03（四）・20 件</span></li><li class="l2"><span class="sr-t">12/04（五）・18 件</span></li><li><span class="sr-t">12/05（六）・0 件</span></li><li class="l1"><span class="sr-t">12/06（日）・9 件</span></li><li class="l4"><span class="sr-t">12/07（一）・37 件</span></li><li class="l3"><span class="sr-t">12/08（二）・28 件</span></li><li class="l4"><span class="sr-t">12/09（三）・37 件</span></li><li class="l4"><span class="sr-t">12/10（四）・46 件</span></li><li class="l3"><span class="sr-t">12/11（五）・32 件</span></li><li class="l1"><span class="sr-t">12/12（六）・8 件</span></li><li class="l2"><span class="sr-t">12/13（日）・16 件</span></li><li class="l3"><span class="sr-t">12/14（一）・24 件</span></li></ol></div></div><div class="hm-lg" aria-hidden="true"><span>少</span><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>多</span></div></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Heatmap } from '@wucarson/amoebic-react';

{/* 時段格 Hours：一列一天、一欄一小時；撐滿寬度（fill） */}
<Heatmap
  label="各時段平均工單量"
  cells={cells}
  rowLabels={days}
  colLabels={hours}
  fill
  unit="件"
/>

{/* 日曆格 Calendar：一欄一週（一到日），最後一欄到今天；5 級深淺附圖例 */}
<Heatmap
  label="每日工單量"
  cells={cells}
  rowLabels={days}
  colLabels={months}
  unit="件"
/>

{/* 大尺寸 Large：格子 20px：資料少、要放在顯眼處 */}
<Heatmap label="每日工單量" cells={cells} size="lg" unit="件" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 量什麼、哪段期間，給讀屏念 |
| `cells` | `HeatCell[]` | `—（必填）` | 每一格：label 名稱、value 數量；一欄一欄由上往下排，日曆可用 calendarCells() 產生 |
| `rows` | `number` | `7` | 每一欄幾格 |
| `rowLabels` | `string[]` | `[]` | 左側的列名稱 |
| `colLabels` | `string[]` | `—` | 上方的欄名稱；空字串不顯示 |
| `max` | `number` | `—` | 最深那一級的值；沒給用最大值 |
| `unit` | `string` | `—` | 數量的單位 |
| `size` | `'md' | 'lg'` | `—` | lg 格子較大 |
| `fill` | `boolean` | `false` | 撐滿整個寬度 |

---

## 倒數（countdown）

距離某個時間還剩多久：天、時、分、秒。

- 實作來源（Angular 參考）：Countdown・time[ccCountdown]
- 使用時機：系統升級、報名截止、活動開始；維護時段倒數
- 不要用：一連串事件：用時間軸；一個會變的數字：用跳動數字；工作進度：用進度條
- 狀態：標準、方塊、行內、Warn、Ended
- 無障礙：用 <time datetime> 標示剩餘時間；不是即時讀報區：讀屏讀到時才念，不會每秒念

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="cd-demo">
        <span>距離系統升級</span>
        <time class="cd tiles" id="cd-a" datetime="P2DT14H5M30S"><span class="cd-u"><b class="cd-v"><span class="odo"><span class="odo-v sr-t">02</span><span class="odo-f" aria-hidden="true"><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span></span></span></b><small class="cd-l">天</small></span><span class="cd-u"><b class="cd-v"><span class="odo"><span class="odo-v sr-t">14</span><span class="odo-f" aria-hidden="true"><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span></span></span></b><small class="cd-l">時</small></span><span class="cd-u"><b class="cd-v"><span class="odo"><span class="odo-v sr-t">05</span><span class="odo-f" aria-hidden="true"><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span></span></span></b><small class="cd-l">分</small></span><span class="cd-u"><b class="cd-v"><span class="odo"><span class="odo-v sr-t">30</span><span class="odo-f" aria-hidden="true"><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span></span></span></b><small class="cd-l">秒</small></span></time>
        <span>報名截止還有 <time class="cd inline" datetime="PT3H12M"><span class="cd-u"><b class="cd-v">3</b><small class="cd-l">小時</small></span><span class="cd-u"><b class="cd-v">12</b><small class="cd-l">分</small></span></time></span>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Countdown } from '@wucarson/amoebic-react';

{/* 標準 Default：大數字＋冒號；不是即時讀報區，讀屏不會每秒念 */}
<Countdown to="2026-12-20T09:00:00+08:00" onEnd={reload} />

{/* 方塊 Tiles：每個單位一格、標籤在下；沒有冒號 */}
<Countdown to="2026-12-20T09:00:00+08:00" variant="tiles" />

{/* 行內 Inline：放在句子裡，跟著文字大小 */}
<p>
  報名截止還有
  <Countdown
    to="2026-12-20T09:00:00+08:00"
    variant="inline"
    units="hm"
  />
</p>

{/* 單位 Units：只顯示需要的單位（例：時、分、秒） */}
<Countdown to="2026-12-20T09:00:00+08:00" units="hms" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `to` | `string | number | Date` | `—` | 目標時間 |
| `remaining` | `number` | `—` | 直接給剩餘秒數，不會自己倒數；展示用 |
| `units` | `string` | `'dhms'` | 顯示哪些單位：d 天、h 時、m 分、s 秒 |
| `variant` | `CountdownVariant` | `'default'` | default 大數字、tiles 方塊、inline 放在句子裡 |
| `warnWithin` | `number` | `—` | 剩下幾秒內變成琥珀色 |
| `onEnd` | `() => void` | `—` | 時間到時呼叫；Vue 用 @end、Angular 用 (end) |

---

## 跳動數字（odometer）

數字更新時，每位數像里程表一樣滾到新值。

- 實作來源（Angular 參考）：Odometer・[ccOdometer]
- 使用時機：看的時候會變的數字：今日工單、線上人數；倒數的數字
- 不要用：看一次、不會變的數字：用統計卡
- 狀態：整數、百分比、放在句子裡
- 無障礙：讀屏只念一次完整數字；畫出來的位數 aria-hidden；減少動態時直接換成新值

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="odo-demo">
        <span>今日新增工單</span>
        <b><span class="odo" id="odo-a"><span class="odo-v sr-t">1,284</span><span class="odo-f" aria-hidden="true"><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-s">,</span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span></span></span><small>件</small></b>
        <em>可用率 <span class="odo" id="odo-b"><span class="odo-v sr-t">99.92%</span><span class="odo-f" aria-hidden="true"><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-s">.</span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-d"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span><span class="odo-s">%</span></span></span></em>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Odometer } from '@wucarson/amoebic-react';

{/* 整數 Number：千分位逗號不滾；個位數先動，往左每位晚 24ms */}
<Odometer value={total} />

{/* 百分比 Percent：用 format 決定文字；小數點、% 不滾 */}
<Odometer
  value={0.9992}
  format={(v) => (v * 100).toFixed(2) + '%'}
/>

{/* 跟著字型 Inherit：沒有自己的外框，字型跟著所在位置 */}
<p>本月結案 <Odometer value={96} /> 件</p>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `value` | `number | string` | `—（必填）` | 目前的數字；改變時滾到新的數字 |
| `format` | `(v: number) => string` | `—` | 數字怎麼變成文字；沒給就加千分位 |

---

## 複製（copy）

把值複製到剪貼簿，圖示變勾、提示「已複製」2 秒。

- 實作來源（Angular 參考）：Copy・[ccCopy]
- 使用時機：案件編號、網址、API 金鑰
- 不要用：讓人改的值：用輸入欄位
- 狀態：Default、Hover、Focus、Copied、只有按鈕
- 無障礙：按鈕名稱寫要複製什麼（例：複製案件編號）；複製後讀屏念「已複製」；焦點留在按鈕上；不支援剪貼簿時改成選取文字

### HTML 結構（class 對應 components.css）
```html
<div class="body"><dl class="dli">
        <div><dt>案件編號</dt><dd><span class="cpy-f"><code id="cpy-v1">C-2087</code><button class="b2 ico gh cpy" type="button" aria-label="複製案件編號" data-copy="cpy-v1"><svg class="ic cpy-i icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm18a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-ko"></path></mask><mask id="icm18b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="8" y="8" width="12" height="12" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><rect x="8" y="8" width="12" height="12" rx="2" class="icx-o icx-b"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-o icx-d"></path><g class="icx-rim"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm18a)"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm18b)"><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></g></svg><svg class="ic cpy-ok icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></button><output class="cpy-s sr-t"></output><span class="tt" aria-hidden="true">已複製</span></span></dd></div>
        <div><dt>API 金鑰</dt><dd><span class="cpy-f"><code id="cpy-v2">ak_live_7f3c9e21b04d</code><button class="b2 ico gh cpy" type="button" aria-label="複製 API 金鑰" data-copy="cpy-v2"><svg class="ic cpy-i icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm19a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-ko"></path></mask><mask id="icm19b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="8" y="8" width="12" height="12" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><rect x="8" y="8" width="12" height="12" rx="2" class="icx-o icx-b"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" class="icx-o icx-d"></path><g class="icx-rim"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm19a)"><rect x="8" y="8" width="12" height="12" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm19b)"><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></g></svg><svg class="ic cpy-ok icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M5 12.5l4.5 4.5L19 7.5"></path></g></svg></button><output class="cpy-s sr-t"></output><span class="tt" aria-hidden="true">已複製</span></span></dd></div>
      </dl></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Copy } from '@wucarson/amoebic-react';

{/* 值＋按鈕 Value：值照常顯示，旁邊放小圖示鈕；按鈕名稱寫要複製什麼 */}
<Copy value="C-2087" label="案件編號" />

{/* 只有按鈕 Button only：值已經在旁邊（例：表格欄位） */}
<Copy value="C-2087" label="案件編號" showValue={false} />

{/* 長值 Long：超過寬度加 …，複製時仍是完整的值 */}
<Copy value={apiKey} label="API 金鑰" />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `value` | `string` | `—（必填）` | 要複製的內容 |
| `label` | `string` | `—（必填）` | 複製的是什麼，例：案件編號；按鈕名稱會用到 |
| `showValue` | `boolean` | `true` | 顯示值；關掉就只有按鈕 |
| `defaultCopied` | `boolean` | `false` | 一開始就顯示已複製，展示用 |
| `onCopy` | `(ok: boolean) => void` | `—` | 複製後呼叫，帶入是否成功；Angular 用 (copied) |

---

## 按鍵（kbd）

快捷鍵的按鍵：放在文字、選單、提示裡。

- 實作來源（Angular 參考）：Kbd・[ccKbd]
- 使用時機：快捷鍵說明；選單、提示旁的快捷鍵
- 不要用：指令、檔名等文字：用 code
- 狀態：行內、凸起、Pressed
- 無障礙：原生 kbd，一個按鍵一個；mod 依系統顯示 ⌘ 或 Ctrl

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="kbd-demo">
        <span>按 <span class="kbds"><kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd></span> 開啟搜尋</span>
        <span class="kbds" id="kbd-r"><kbd class="kbd raised">Ctrl</kbd><kbd class="kbd raised">Shift</kbd><kbd class="kbd raised">P</kbd></span>
        <span>按 <kbd class="kbd">Esc</kbd> 關閉視窗</span>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Kbd } from '@wucarson/amoebic-react';

{/* 行內 Inline：放在文字、選單、提示裡；一個按鍵一個 kbd */}
<Kbd keys="mod+K" />

{/* 凸起 Raised：教學、說明頁用 */}
<Kbd keys="ctrl+shift+P" raised />

{/* Mac／Windows：mod、alt、shift 依系統換符號 */}
<Kbd keys="mod+shift+S" mac={false} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `keys` | `string` | `—（必填）` | 按鍵組合，用 + 連接；mod 在 Mac 是 ⌘、其他是 Ctrl |
| `raised` | `boolean` | `false` | 凸起的樣式 |
| `mac` | `boolean` | `—` | 強制用或不用 Mac 符號；沒給依系統判斷 |
| `pressed` | `number` | `—` | 第幾個鍵按著，從 0 開始；教學動畫用 |

---

## 標籤（label）

分類、類型、數量的小標籤；預設中性，不帶狀態意義。

- 實作來源（Angular 參考）：Label・span[ccLabel]
- 使用時機：分類、類型、版本；更新紀錄的新增／改進／修正；旁邊帶數量
- 不要用：案件、工單狀態：用狀態徽章；要點選來篩選：用篩選標籤
- 狀態：中性、主色、成功、警告、危險；淡底、外框；小
- 無障礙：純文字，不能操作；截斷時 title 帶完整文字；顏色不是唯一的訊息：文字本身要說清楚

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="lbl-demo">
        <div class="lbls"><span class="lbl"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm15a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="8.5" cy="8.5" r="1.3" class="icx-kc"></circle></mask><mask id="icm15b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 4h7l9 9-7 7-9-9z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><path d="M4 4h7l9 9-7 7-9-9z" class="icx-o icx-b"></path><circle cx="8.5" cy="8.5" r="1.3" class="icx-o icx-d"></circle><g class="icx-rim"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><g class="icx-fl icx-sol" mask="url(#icm15a)"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><g class="icx-fl icx-lin" mask="url(#icm15b)"></g></svg><span>前端</span><b id="lbl-n">12</b></span><span class="lbl"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm16a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="8.5" cy="8.5" r="1.3" class="icx-kc"></circle></mask><mask id="icm16b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 4h7l9 9-7 7-9-9z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><path d="M4 4h7l9 9-7 7-9-9z" class="icx-o icx-b"></path><circle cx="8.5" cy="8.5" r="1.3" class="icx-o icx-d"></circle><g class="icx-rim"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><g class="icx-fl icx-sol" mask="url(#icm16a)"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><g class="icx-fl icx-lin" mask="url(#icm16b)"></g></svg><span>後端</span><b>8</b></span><span class="lbl"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm17a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="8.5" cy="8.5" r="1.3" class="icx-kc"></circle></mask><mask id="icm17b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 4h7l9 9-7 7-9-9z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><path d="M4 4h7l9 9-7 7-9-9z" class="icx-o icx-b"></path><circle cx="8.5" cy="8.5" r="1.3" class="icx-o icx-d"></circle><g class="icx-rim"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><g class="icx-fl icx-sol" mask="url(#icm17a)"><path d="M4 4h7l9 9-7 7-9-9z"></path></g><g class="icx-fl icx-lin" mask="url(#icm17b)"></g></svg><span>設計</span><b>5</b></span></div>
        <div class="lbls"><span class="lbl pri">新增</span><span class="lbl ok">改進</span><span class="lbl warn">修正</span><span class="lbl bad">移除</span></div>
        <div class="lbls"><span class="lbl ol pill sm">v0.15.0</span><span class="lbl ol pri pill sm">Beta</span><span class="lbl sm" title="桃園觀音二期太陽能案場（屋頂型）" style="max-width:150px"><span>桃園觀音二期太陽能案場（屋頂型）</span></span></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Label } from '@wucarson/amoebic-react';

{/* 中性 Neutral：預設：分類、類型；可帶圖示與數量 */}
<Label icon="tag" count={12}>前端</Label>

{/* 語氣 Tone：主色、成功、警告、危險：例如更新紀錄的新增、改進、修正、移除 */}
<Label tone="brand">新增</Label>

{/* 框線 Outline： */}
<Label variant="outline" tone="danger">停產</Label>

{/* 小、圓角 Small／Pill：空間很小時；版本、型號 */}
<Label size="sm" pill>測試版</Label>

{/* 長文字 Truncate：超過寬度以省略號截斷，滑過看完整文字 */}
<Label maxWidth={160}>桃園觀音二期太陽能案場</Label>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tone` | `LabelTone` | `—` | 語氣：neutral、brand、success、warning、danger；沒給是 neutral |
| `variant` | `'soft' | 'outline'` | `—` | 淡底或框線；沒給是 soft |
| `size` | `'md' | 'sm'` | `—` | 大小；沒給是 md |
| `pill` | `boolean` | `false` | 兩端全圓 |
| `icon` | `IconName` | `—` | 前面的圖示 |
| `count` | `number | string` | `—` | 後面的數量 |
| `maxWidth` | `number` | `—` | 最大寬度（px），超過會截斷 |

---

## 卡片分區（card-sections）

卡片裡的分組：小標＋內容；樣式設在外層，一張卡片只用一種。

- 實作來源（Angular 參考）：CardSections・CardSection
- 使用時機：一張卡片有兩組以上的資料；淡底：來源不同、各自獨立；細線：同一來源、連續的分組；只留間距：組數與項目都少
- 不要用：只有一組資料：直接放在卡片裡；分區裡再放分區：最多卡片 → 分區兩層；用陰影卡片包在卡片裡
- 狀態：淡底、細線、只留間距
- 無障礙：小標是標題，可以用標題瀏覽；小標層級接在卡片標題之後（預設 h3）；分區不做成地標，避免一次念出太多區域

### HTML 結構（class 對應 components.css）
```html
<div class="body t" id="sect-d"><div class="sect-demo"><div class="sect soft" data-cols="2"><section class="sect-i"><dl class="dli dli-cols dli-lg" style="--dli-col:88px"><div><dt>目前功率</dt><dd>426 <small>kW</small></dd></div><div><dt>發電量</dt><dd>1,284 <small>kWh</small></dd></div></dl></section><section class="sect-i"><dl class="dli dli-cols dli-lg" style="--dli-col:88px"><div><dt>剩餘電量</dt><dd>78 <small>%</small></dd></div><div><dt>充電功率</dt><dd>120 <small>kW</small></dd></div></dl></section><section class="sect-i"><dl class="dli dli-cols dli-lg" style="--dli-col:88px"><div><dt>日射量</dt><dd>812 <small>W/m²</small></dd></div><div><dt>模組溫度</dt><dd>46.2 <small>°C</small></dd></div></dl></section><section class="sect-i"><dl class="dli dli-cols dli-lg" style="--dli-col:88px"><div><dt>氣溫</dt><dd>31.5 <small>°C</small></dd></div><div><dt>風速</dt><dd>3.2 <small>m/s</small></dd></div></dl></section></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 淡底 Soft：來源不同、各自獨立；卡片還有空間。React／Vue -->
<CardSections variant="soft" :cols="2">
  <CardSection heading="發電" extra="今日">…</CardSection>
  <CardSection heading="儲能" extra="電池 A">…</CardSection>
</CardSections>

<!-- Angular -->
<div ccCardSections variant="soft" [cols]="2">
  <section ccCardSection heading="發電" extra="今日">…</section>
</div>

<!-- 細線 Line：同一來源、連續的分組；卡片已經很滿 -->
<CardSections variant="line">…</CardSections>

<!-- 只留間距 Plain：組數與項目都少，先試這個 -->
<CardSections variant="plain">…</CardSections>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `variant` | `'soft' | 'line' | 'plain'` | `'plain'` | soft 淡底、line 細線、plain 只留間距；一張卡片只用一種 |
| `cols` | `1 | 2 | 3` | `1` | 最多幾欄；每欄至少 220px（--sect-min），放不下自動換行 |
| `CardSection：heading` | `string` | `—（必填）` | 小標 |
| `CardSection：extra` | `string（可用插槽放操作）` | `—` | 右側：來源、單位或一個操作 |
| `CardSection：level` | `2 | 3 | 4 | 5` | `3` | 小標層級，接在卡片標題之後 |

---

## 分隔線（divider）

區塊之間的細線；先用間距分組，不夠才用線。

- 實作來源（Angular 參考）：Divider・Angular：ccDivider
- 使用時機：表單、詳情的分段；一排數字之間（直向）；「或」等替代選項之間
- 不要用：卡片裡的子區塊：用卡片分區；只是要空一點：加間距
- 狀態：橫向、直向、帶文字
- 無障礙：用 hr 或 role="separator"；只是裝飾的直線加 aria-hidden；帶文字的分隔線不一定會被念出：兩側內容要自己說得清楚

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="dvd-demo">
        <div class="dvd-g"><b>基本資料</b><span>桃園觀音二期・屋頂型</span></div>
        <hr class="dvd">
        <div class="dvd-g"><b>聯絡方式</b><span>王小明・03-1234567</span></div>
        <p class="dvd-t" role="separator">或</p>
        <div class="dvd-r"><span>今日發電 <b>1,284 kWh</b></span><i class="dvd v" aria-hidden="true"></i><span>可用率 <b>99.2%</b></span></div>
      </div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 橫向 Horizontal：區塊之間；先試著只用間距。React／Vue -->
<Divider />

<!-- Angular -->
<hr ccDivider>

<!-- 直向 Vertical：一排數字或按鈕之間；只是裝飾時 aria-hidden -->
<Divider vertical />

<!-- 帶文字 Label：「或」等替代選項之間；文字長會換行，兩側保留線 -->
<Divider label="或" />
```

---

## 行內編輯（editable）

平常是文字，點一下就地變成欄位；一次改一個值。

- 實作來源（Angular 參考）：Editable・span[ccEditable]
- 使用時機：詳情頁的名稱、備註；表格裡的單一欄位
- 不要用：好幾個欄位一起存：用表單和儲存按鈕；值很少改又很重要：放到編輯頁
- 狀態：Default、Hover、Focus、Editing、Saving、Error、Disabled
- 無障礙：平常是按鈕：念「欄位名稱、目前的值、按鈕」；Enter 存、Esc 取消、離開欄位存；多行用 Ctrl／⌘＋Enter；錯誤用文字說明（role="alert"），不只靠紅框

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="edt-demo">
        <div class="edt-row"><span class="edt-l" id="edt-l1">案場名稱</span><span class="edt" id="edt-1"><button type="button" class="edt-p" aria-labelledby="edt-l1 edt-v1"><span id="edt-v1">桃園觀音二期</span><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm24a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm24b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm24a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm24b)"></g></svg></button><input class="edt-f" type="text" value="桃園觀音二期" aria-labelledby="edt-l1" required="" maxlength="30" tabindex="-1"></span></div>
        <div class="edt-row"><span class="edt-l" id="edt-l2">備註</span><span class="edt" id="edt-2" data-ph="加上備註"><button type="button" class="edt-p" aria-labelledby="edt-l2 edt-v2"><span id="edt-v2" class="edt-ph">加上備註</span><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm25a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm25b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-sol" mask="url(#icm25a)"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"></path></g><g class="icx-fl icx-lin" mask="url(#icm25b)"></g></svg></button><textarea class="edt-f" rows="1" aria-labelledby="edt-l2" maxlength="200" tabindex="-1"></textarea></span></div>
        <div class="edt-row"><span class="edt-l" id="edt-l3">案場編號</span><span class="edt"><button type="button" class="edt-p" disabled="" aria-labelledby="edt-l3 edt-v3"><span id="edt-v3">TY-0428</span></button></span></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Editable } from '@wucarson/amoebic-react';

{/* 單行 Single line：Enter 存、Esc 取消、離開欄位存 */}
<Editable
  label="案場名稱"
  value={siteName}
  onChange={setSiteName}
/>

{/* 多行 Multiline：Enter 換行，Ctrl／⌘＋Enter 存；空白時顯示提示字 */}
<Editable
  label="備註" multiline placeholder="加上備註"
  value={note}
  onChange={setNote}
/>

{/* 離開時取消 Cancel on blur：離開欄位不存，只有 Enter 才存 */}
<Editable
  label="案場名稱" blur="cancel"
  value={siteName}
  onChange={setSiteName}
/>

{/* 不能編輯 Disabled：就是一般文字，沒有鉛筆 */}
<Editable label="案場編號" value={siteCode} disabled />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 欄位名稱，給讀屏念 |
| `value` | `string` | `—` | 目前的文字。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `string` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(v: string) => void` | `—` | 存檔時呼叫，文字有變才會呼叫 |
| `placeholder` | `string` | `—` | 空白時的提示字 |
| `multiline` | `boolean` | `false` | 多行輸入；換行後按 Ctrl＋Enter 存檔 |
| `required` | `boolean` | `false` | 不能空白 |
| `maxLength` | `number` | `—` | 最多幾個字 |
| `validate` | `(v: string) => string | null | undefined` | `—` | 檢查內容：有問題就回傳錯誤訊息 |
| `blur` | `'save' | 'cancel'` | `'save'` | 離開欄位時：save 存檔、cancel 還原 |
| `saving` | `boolean` | `false` | 儲存中：變淡、不能再點 |
| `error` | `string` | `—` | 外部的錯誤訊息，例：伺服器拒絕 |
| `disabled` | `boolean` | `false` | 停用：只顯示文字 |
| `defaultEditing` | `boolean` | `false` | 一開始就在編輯，展示用 |
| `defaultDraft` | `string` | `—` | 編輯中的初始文字，展示用 |

---

## 工具列（toolbar）

一排低調按鈕，作用在旁邊的表格、圖表或選取的項目上。

- 實作來源（Angular 參考）：Toolbar・ToolbarButton・[ccToolbar]・button[ccToolbarButton]
- 使用時機：表格、圖表上方的重新整理、匯出、欄位；選取多筆時浮出的操作列；畫布旁的直向工具
- 不要用：網站導覽：用頂部列、側邊選單；只有一兩個動作：直接放按鈕
- 狀態：Default、Hover、Focus、Pressed（切換）、Disabled；浮動、直向
- 無障礙：role="toolbar" 加名稱；只有一個按鈕在 Tab 順序裡；方向鍵移動、Home／End 到頭尾；切換鈕用 aria-pressed；停用用 aria-disabled（方向鍵還走得到）；只有圖示的按鈕要有 aria-label

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="tbar-demo">
        <div class="tbar" role="toolbar" aria-label="告警列表" id="tbar-1"><span class="b2 ico" role="button" tabindex="-1" aria-label="重新整理"><svg class="ic icx" viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" class="icx-o icx-d"></path><g class="icx-hl"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"></path></g></svg></span><span class="b2 ico" role="button" tabindex="-1" aria-label="匯出"><svg class="ic icx" viewBox="0 0 24 24"><path d="M12 4v11M7.5 8.5L12 4l4.5 4.5" class="icx-o icx-d"></path><path d="M5 14v5h14v-5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 4v11M7.5 8.5L12 4l4.5 4.5"></path><path d="M5 14v5h14v-5"></path></g></svg></span><span class="b2 ico" role="button" tabindex="-1" aria-label="欄位"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm20a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M10 5v14M15 5v14" class="icx-ko"></path></mask><mask id="icm20b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="4" y="5" width="16" height="14" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="4" y="5" width="16" height="14" rx="2"></rect></g><rect x="4" y="5" width="16" height="14" rx="2" class="icx-o icx-b"></rect><path d="M10 5v14M15 5v14" class="icx-o icx-d"></path><g class="icx-rim"><rect x="4" y="5" width="16" height="14" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm20a)"><rect x="4" y="5" width="16" height="14" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm20b)"><path d="M10 5v14M15 5v14"></path></g></svg></span><i class="tbar-s" aria-hidden="true"></i><span class="b2 ico" role="button" tabindex="-1" aria-label="列表檢視" aria-pressed="true" data-group="view"><svg class="ic icx" viewBox="0 0 24 24"><path d="M9 7h11M9 12h11M9 17h11" class="icx-o icx-d"></path><path d="M4.5 7h.01M4.5 12h.01M4.5 17h.01" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 7h11M9 12h11M9 17h11"></path><path d="M4.5 7h.01M4.5 12h.01M4.5 17h.01"></path></g></svg></span><span class="b2 ico" role="button" tabindex="-1" aria-label="卡片檢視" aria-pressed="false" data-group="view"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm21a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm21b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><g class="icx-rim"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-sol" mask="url(#icm21a)"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-lin" mask="url(#icm21b)"></g></svg></span><i class="tbar-s" aria-hidden="true"></i><span class="b2 ico" role="button" tabindex="-1" aria-label="全螢幕" aria-disabled="true"><svg class="ic icx" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path></g></svg></span></div>
        <div class="tbar fl" role="toolbar" aria-label="已選取的告警" id="tbar-2"><span class="tbar-t" id="tbar-n">已選 3 筆</span><i class="tbar-s" aria-hidden="true"></i><span class="b2" role="button" tabindex="0"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm22a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M5 20a7 7 0 0 1 14 0" class="icx-ko"></path></mask><mask id="icm22b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="8" r="3.5" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="8" r="3.5"></circle></g><circle cx="12" cy="8" r="3.5" class="icx-o icx-b"></circle><path d="M5 20a7 7 0 0 1 14 0" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="8" r="3.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm22a)"><circle cx="12" cy="8" r="3.5"></circle></g><g class="icx-fl icx-lin" mask="url(#icm22b)"><path d="M5 20a7 7 0 0 1 14 0"></path></g></svg>指派</span><span class="b2 ico" role="button" tabindex="-1" aria-label="匯出"><svg class="ic icx" viewBox="0 0 24 24"><path d="M12 4v11M7.5 8.5L12 4l4.5 4.5" class="icx-o icx-d"></path><path d="M5 14v5h14v-5" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 4v11M7.5 8.5L12 4l4.5 4.5"></path><path d="M5 14v5h14v-5"></path></g></svg></span><span class="b2 ico dng" role="button" tabindex="-1" aria-label="刪除"><svg class="ic icx icx-a-flat" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" class="icx-o icx-d"></path><g class="icx-alt icx-alt-flat"><path fill="currentColor" d="M9 3h6a1.2 1.2 0 0 1 1.2 1.2V6H20a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2h3.8V4.2A1.2 1.2 0 0 1 9 3zm1.2 1.8V6h3.6V4.8z"></path><path fill="currentColor" fill-rule="evenodd" d="M5.6 9.4h12.8l-1 10.8A2 2 0 0 1 15.4 22H8.6a2 2 0 0 1-2-1.8zM10 12a1 1 0 0 0-1 1v5a1 1 0 0 0 2 0v-5a1 1 0 0 0-1-1zm4 0a1 1 0 0 0-1 1v5a1 1 0 0 0 2 0v-5a1 1 0 0 0-1-1z"></path></g><g class="icx-hl"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path></g></svg></span></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarText } from '@wucarson/amoebic-react';

{/* 一般 Default：表格、圖表上方；用分隔線分組 */}
<Toolbar label="告警列表">
  <ToolbarButton icon="refresh" label="重新整理" onClick={reload} />
  <ToolbarButton icon="export" label="匯出" onClick={exportList} />
  <ToolbarButton icon="columns" label="欄位" onClick={pickColumns} />
  <ToolbarSeparator />
  <ToolbarButton
    icon="list" label="列表檢視"
    pressed={view === 'list'}
    onPressedChange={() => setView('list')}
  />
  <ToolbarButton
    icon="grid" label="卡片檢視"
    pressed={view === 'grid'}
    onPressedChange={() => setView('grid')}
  />
  <ToolbarSeparator />
  <ToolbarButton icon="fullscreen" label="全螢幕" disabled />
</Toolbar>

{/* 浮動 Floating：選取多筆時浮出；最前面寫選了幾筆 */}
<Toolbar label="已選取的告警" floating>
  <ToolbarText>已選 3 筆</ToolbarText>
  <ToolbarSeparator />
  <ToolbarButton icon="user" label="指派" showLabel onClick={assign} />
  <ToolbarButton icon="export" label="匯出" showLabel onClick={exportList} />
  <ToolbarButton icon="trash" label="刪除" danger onClick={remove} />
</Toolbar>

{/* 直向 Vertical：畫布、地圖旁；方向鍵改用上下 */}
<Toolbar label="告警列表" vertical>
  <ToolbarButton icon="refresh" label="重新整理" onClick={reload} />
  <ToolbarButton icon="export" label="匯出" onClick={exportList} />
  <ToolbarButton icon="columns" label="欄位" onClick={pickColumns} />
  <ToolbarSeparator />
  <ToolbarButton
    icon="list" label="列表檢視"
    pressed={view === 'list'}
    onPressedChange={() => setView('list')}
  />
  <ToolbarButton
    icon="grid" label="卡片檢視"
    pressed={view === 'grid'}
    onPressedChange={() => setView('grid')}
  />
  <ToolbarSeparator />
  <ToolbarButton icon="fullscreen" label="全螢幕" disabled />
</Toolbar>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 工具列或按鈕的名稱；按鈕預設只給讀屏念 |
| `floating` | `boolean` | `false` | 浮動：選取多筆時的操作列 |
| `vertical` | `boolean` | `false` | 直向：方向鍵改用上下 |
| `icon` | `IconName` | `—` | 按鈕圖示（ToolbarButton） |
| `showLabel` | `boolean` | `false` | 圖示旁也顯示名稱（ToolbarButton） |
| `pressed` | `boolean` | `—` | 切換鈕：給了就有按下狀態（ToolbarButton） |
| `onPressedChange` | `(v: boolean) => void` | `—` | 切換時呼叫（ToolbarButton） |
| `danger` | `boolean` | `false` | 不能復原的動作，例：刪除（ToolbarButton） |
| `disabled` | `boolean` | `false` | 停用：不能點，方向鍵仍可移過去（ToolbarButton） |

---

## 展開全文（expand）

長文字先顯示幾行，點了才展開全文。

- 實作來源（Angular 參考）：Expand・[ccExpand]
- 使用時機：案場說明、備註、事件描述；卡片裡長短不一的文字
- 不要用：分好段的內容：用摺疊面板；重要的警示：全部顯示
- 狀態：Collapsed、Expanded、Hover、Focus
- 無障礙：按鈕用 aria-expanded、aria-controls；文字沒超過行數就不顯示按鈕；減少動態時直接切換

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="xpd over" id="xpd-1"><div class="xpd-c" id="xpd-c1" data-ro="1">案場位於桃園觀音工業區，屋頂型太陽能共 1.2 MWp，分三期併網。二期於 11 月完成逆變器汰換，改用 12 台 100 kW 機型，並加裝日照計與風速計各一組。巡檢週期為每月一次，雨季前加做一次直流側絕緣量測；遇颱風警報時，依應變流程先關閉逆變器並回報監控中心。</div><button type="button" class="xpd-b" aria-expanded="false" aria-controls="xpd-c1"><span>展開全文</span><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></button></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Expand } from '@wucarson/amoebic-react';

{/* 三行 Default：預設先顯示 3 行；沒超過就不顯示按鈕 */}
<Expand>{note}</Expand>

{/* 兩行 Lines：卡片裡空間小時 */}
<Expand lines={2}>{note}</Expand>

{/* 已展開 Expanded：按鈕改成「收合」 */}
<Expand open={opened} onOpenChange={setOpened}>{note}</Expand>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `lines` | `number` | `—` | 先顯示幾行；沒給是 3 行 |
| `open` | `boolean` | `—` | 是否展開；Vue 用 v-model:open、Angular 用 [(open)] |
| `defaultOpen` | `boolean` | `—` | 一開始就展開（只有 React） |
| `onOpenChange` | `(open: boolean) => void` | `—` | 展開或收合時呼叫 |
| `moreText` | `string` | `'展開全文'` | 展開按鈕的文字 |
| `lessText` | `string` | `'收合'` | 收合按鈕的文字 |

---

## 返回頂端（back-to-top）

長頁捲過約兩個畫面才浮出，點了回到頂端。

- 實作來源（Angular 參考）：BackToTop・button[ccBackToTop]
- 使用時機：長列表、長表單、文件頁；可捲動的區塊（貼在區塊右下角）
- 不要用：一兩個畫面高的頁面：不用加
- 狀態：Hidden、Shown、Hover、Focus
- 無障礙：看不到時移出 Tab 順序（tabindex=-1、aria-hidden）；回到頂端後焦點放回捲動區或頁面開頭；減少動態時直接跳，不平滑捲動

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="tt-box" id="top-box"><div class="tt-sc" id="top-sc" tabindex="0" aria-label="告警紀錄"><ol class="top-li"><li>A-1042 逆變器溫度過高</li><li>A-1041 通訊中斷 3 分鐘</li><li>A-1040 日照計讀值異常</li><li>A-1039 電表回傳延遲</li><li>A-1038 逆變器重新啟動</li><li>A-1037 直流側絕緣偏低</li><li>A-1036 排程巡檢完成</li><li>A-1035 監控主機更新</li><li>A-1034 風速計校正完成</li><li>A-1033 告警門檻調整</li><li>A-1032 電池櫃溫度回穩</li><li>A-1031 每日報表產出</li><li>A-1030 案場連線恢復</li><li>A-1029 逆變器韌體更新</li></ol></div><button type="button" class="to-top in" aria-label="回到頂端" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5l7 7-1.4 1.4-4.6-4.6v11.2h-2V8.3l-4.6 4.6L5 11.5z"></path></svg></button></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { BackToTop } from '@wucarson/amoebic-react';

{/* 頁面 Page：捲過約兩個畫面才浮出；右下角，手機避開安全區域 */}
<BackToTop />

{/* 捲動區 In region：貼在可捲動區塊的右下角，捲過一個區塊高度出現 */}
<BackToTop target={list} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `target` | `RefObject<HTMLElement | null>` | `—` | 捲動區；沒給就是整頁 |
| `threshold` | `number` | `target ? 1 : 2` | 捲過幾個畫面高才出現：整頁 2、捲動區 1 |
| `show` | `boolean` | `—` | 固定顯示或隱藏；沒給就依捲動位置 |
| `label` | `string` | `'回到頂端'` | 按鈕名稱，給讀屏念 |

---

## 標記（mark）

標出和目前情境相關的字，例如搜尋結果裡符合關鍵字的部分。

- 實作來源（Angular 參考）：Mark・mark[ccMark]・Highlight・[ccHighlight]
- 使用時機：搜尋結果、篩選後的清單；一頁的重點詞
- 不要用：強調重要：用粗體；人、團隊：用提及；狀態、數量：用狀態標籤
- 狀態：預設、主色、底線、Current
- 無障礙：原生 mark；多筆符合時，目前這筆加 aria-current="true"

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="mk-demo">
        <div class="mk-q"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm23a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm23b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm23a)"></g><g class="icx-fl icx-lin" mask="url(#icm23b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg><b>官網</b><small id="mk-n">1／2</small></div>
        <ul class="mk-r" id="mk-r">
          <li><mark class="mk" aria-current="true">官網</mark>改版第二期</li>
          <li>行動版<mark class="mk">官網</mark>效能調整</li>
        </ul>
        <p class="mk-p">重點：<mark class="mk brand">續約率</mark>、<mark class="mk line">回覆時間</mark></p>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Highlight, Mark } from '@wucarson/amoebic-react';

{/* 預設 Default：淡琥珀，像螢光筆：標出和目前情境相關的字 */}
<Highlight text="官網首頁改版" query="官網" />

{/* 主色 Brand：整頁只標一個重點詞 */}
<Mark tone="brand">會員續約率</Mark>

{/* 底線 Underline：不想蓋住文字時 */}
<Mark tone="line">客服回覆時間</Mark>

{/* 目前這筆 Current：多筆符合時，目前切到的那筆用實色（aria-current） */}
<Highlight text="官網首頁改版" query="官網" current={0} />
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tone` | `MarkTone` | `—` | default 淡黃、brand 主色、line 底線 |
| `current` | `boolean` | `—` | 目前切到的那一筆；Highlight 給第幾筆，從 0 開始 |
| `text` | `string` | `—（必填）` | 整段文字（Highlight） |
| `query` | `string` | `—` | 要標出的字（Highlight） |

---

## 樹狀清單（tree）

一層層的資料：展開瀏覽、選一個或勾多個。

- 實作來源（Angular 參考）：Tree・ul[ccTree]
- 使用時機：案場 → 區域 → 設備；文件分類、組織架構
- 不要用：只有一層：用清單；兩、三層的導覽：用側邊選單；要比較欄位：用表格
- 狀態：標準、勾選、只有名稱、Hover、Focus、Selected、Expanded、Loading、Disabled
- 無障礙：role="tree"＋treeitem，整棵樹只停一次 Tab；上下移動、右展開／進子層、左收合／回上層、Home／End、打字跳列；狀態點有讀屏文字，不只靠顏色

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="b3-tree" id="tree-d"><ul class="tree" role="tree" aria-label="案場"><li class="tr-i" role="treeitem" aria-level="1" aria-expanded="true" tabindex="-1"><div class="tr-r"><span class="tr-c"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm48a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm48b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm48a)"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm48b)"></g></svg><span class="tr-t">北區案場</span><span class="tr-n">3</span></div><ul class="tr-g" role="group"><li class="tr-i" role="treeitem" aria-level="2" aria-expanded="true" tabindex="-1"><div class="tr-r"><span class="tr-c"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span><span class="tr-t">一號變電站</span><span class="tr-dot"><span class="sr-t">正常</span></span></div><ul class="tr-g" role="group"><li class="tr-i" role="treeitem" aria-level="3" aria-selected="true" tabindex="0"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">主變壓器 TR-1</span><span class="tr-dot"><span class="sr-t">正常</span></span></div></li><li class="tr-i" role="treeitem" aria-level="3" tabindex="-1"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">饋線 F-12</span><span class="tr-dot warn"><span class="sr-t">注意</span></span></div></li></ul></li><li class="tr-i" role="treeitem" aria-level="2" aria-expanded="false" tabindex="-1"><div class="tr-r"><span class="tr-c"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span><span class="tr-t">二號儲能站</span><span class="tr-dot bad"><span class="sr-t">異常</span></span></div><ul class="tr-g" role="group"><li class="tr-i" role="treeitem" aria-level="3" tabindex="-1"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">電池櫃 B-01</span><span class="tr-dot bad"><span class="sr-t">異常</span></span></div></li><li class="tr-i" role="treeitem" aria-level="3" tabindex="-1"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">PCS-1</span><span class="tr-dot"><span class="sr-t">正常</span></span></div></li></ul></li><li class="tr-i" role="treeitem" aria-level="2" aria-expanded="false" tabindex="-1"><div class="tr-r"><span class="tr-c"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span><span class="tr-t">三號太陽能場</span><span class="tr-dot"><span class="sr-t">正常</span></span></div><ul class="tr-g" role="group"><li class="tr-i" role="treeitem" aria-level="3" tabindex="-1"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">逆變器 INV-3</span><span class="tr-dot"><span class="sr-t">正常</span></span></div></li></ul></li></ul></li><li class="tr-i" role="treeitem" aria-level="1" aria-expanded="false" tabindex="-1"><div class="tr-r"><span class="tr-c"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm49a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm49b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm49a)"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm49b)"></g></svg><span class="tr-t">中區案場</span><span class="tr-n">5</span></div><ul class="tr-g" role="group"><li class="tr-i" role="treeitem" aria-level="2" tabindex="-1"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">四號變電站</span><span class="tr-dot"><span class="sr-t">正常</span></span></div></li><li class="tr-i" role="treeitem" aria-level="2" tabindex="-1"><div class="tr-r"><span class="tr-c"></span><span class="tr-t">五號儲能站</span><span class="tr-dot off"><span class="sr-t">離線</span></span></div></li></ul></li><li class="tr-i" role="treeitem" aria-level="1" aria-expanded="false" aria-busy="true" tabindex="-1"><div class="tr-r"><span class="tr-c"><span class="spn sm" aria-hidden="true"></span></span><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm50a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm50b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm50a)"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm50b)"></g></svg><span class="tr-t">南區案場</span></div></li><li class="tr-i" role="treeitem" aria-level="1" aria-expanded="false" aria-disabled="true" tabindex="-1"><div class="tr-r"><span class="tr-c"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M9 6l6 6-6 6"></path></g></svg></span><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm51a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm51b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm51a)"><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm51b)"></g></svg><span class="tr-t">東區案場（建置中）</span></div><ul class="tr-g" role="group"></ul></li></ul></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Tree } from '@wucarson/amoebic-react';

{/* 標準 Default：每層縮排 16px；分支有箭頭，列上可放圖示、狀態點、數量；選中用淡底色 */}
<Tree
  label="案場"
  items={sites}
  selected={current} onSelect={setCurrent}
  expanded={opened} onExpandedChange={setOpened}
/>

{/* 勾選 Checkbox：勾上層＝全部子層；子層只勾一部分時上層顯示「—」（aria-checked="mixed"） */}
<Tree
  label="巡檢範圍"
  items={sites}
  checkable
  checked={picked} onCheckedChange={setPicked}
/>

{/* 只有名稱 Plain：沒有圖示、狀態時就只放名稱 */}
<Tree
  label="文件分類"
  items={docs}
  selected={current} onSelect={setCurrent}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `items` | `TreeNode[]` | `—（必填）` | 每一項：id、label 名稱、icon 圖示、status 狀態點、count 數量、children 下一層、disabled 停用、lazy 展開時才載入 |
| `label` | `string` | `—（必填）` | 整個清單的名稱，給讀屏念 |
| `selected` | `string | null` | `—` | 選中的 id；Vue 用 v-model:selected、Angular 用 [(selected)] |
| `defaultSelected` | `string | null` | `—` | 一開始選中的 id（只有 React） |
| `onSelect` | `(id: string | null) => void` | `—` | 選了項目時呼叫 |
| `expanded` | `string[]` | `—` | 展開的 id；Vue 用 v-model:expanded、Angular 用 [(expanded)] |
| `defaultExpanded` | `string[]` | `—` | 一開始展開的 id（只有 React） |
| `onExpandedChange` | `(ids: string[]) => void` | `—` | 展開或收合時呼叫 |
| `checkable` | `boolean` | `false` | 每一項前面加核取方塊 |
| `checked` | `string[]` | `—` | 勾選的最下層 id；Vue 用 v-model:checked、Angular 用 [(checked)] |
| `defaultChecked` | `string[]` | `—` | 一開始勾選的 id（只有 React） |
| `onCheckedChange` | `(ids: string[]) => void` | `—` | 勾選改變時呼叫 |
| `loading` | `string[]` | `—` | 正在載入下一層的 id，顯示轉圈 |
| `onLoad` | `(id: string) => void` | `—` | 第一次展開 lazy 項目時呼叫；Vue、Angular 用 load |

---

## 指令面板（command-palette）

按 ⌘K／Ctrl+K 打開，用鍵盤找頁面、案件、執行動作。

- 實作來源（Angular 參考）：CommandPalette・[ccCommandPalette]
- 使用時機：常用的人快速跳頁、找案件；把動作集中成一個入口
- 不要用：只搜尋一種資料：用搜尋欄位；唯一的入口：每個指令畫面上都要有其他地方能做到
- 狀態：標準、篩選、載入中、找不到、Active、Pressed
- 無障礙：輸入框 role="combobox"、結果 role="listbox"、目前這項用 aria-activedescendant；Esc 先清掉輸入，再按一次關閉；焦點回到原位；小螢幕全螢幕

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="b3-cmd" id="cmdp-d"><div class="cmdp"><div class="cmdp-q"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm52a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm52b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm52a)"></g><g class="icx-fl icx-lin" mask="url(#icm52b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg><input role="combobox" aria-expanded="true" aria-controls="b3c1-l" aria-autocomplete="list" aria-activedescendant="b3c1-o0" aria-label="搜尋指令" placeholder="搜尋頁面、案件或動作…" value=""></div><div class="cmdp-l" role="listbox" id="b3c1-l" aria-label="結果"><div class="cmdp-g" role="group" aria-labelledby="b3c1-g0"><div class="cmdp-h" id="b3c1-g0">最近使用</div><div class="cmdp-o hl" role="option" id="b3c1-o0" aria-selected="true"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm53a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-ko"></path></mask><mask id="icm53b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><rect x="3.5" y="7" width="17" height="12.5" rx="2" class="icx-o icx-b"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" class="icx-o icx-d"></path><g class="icx-rim"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm53a)"><rect x="3.5" y="7" width="17" height="12.5" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm53b)"><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path></g></svg><span class="cmdp-t">C-2087 官網改版第二期</span><span class="cmdp-d">案件・資訊部</span></div><div class="cmdp-o" role="option" id="b3c1-o1" aria-selected="false"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm54a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-ko"></path></mask><mask id="icm54b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><rect x="5.5" y="4.5" width="13" height="16" rx="2" class="icx-o icx-b"></rect><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4" class="icx-o icx-d"></path><g class="icx-rim"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-sol" mask="url(#icm54a)"><rect x="5.5" y="4.5" width="13" height="16" rx="2"></rect></g><g class="icx-fl icx-lin" mask="url(#icm54b)"><path d="M9 4.5V3.5h6v1M9 13l2 2 4-4"></path></g></svg><span class="cmdp-t">D-0998 首頁輪播圖更新</span><span class="cmdp-d">工單・李小美</span></div></div><div class="cmdp-g" role="group" aria-labelledby="b3c1-g1"><div class="cmdp-h" id="b3c1-g1">頁面</div><div class="cmdp-o" role="option" id="b3c1-o2" aria-selected="false"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm55a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm55b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-kc"></rect></mask></defs><g class="icx-gl"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><rect x="4" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="4" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="4" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><rect x="13" y="13" width="7" height="7" rx="1.5" class="icx-o icx-b"></rect><g class="icx-rim"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-sol" mask="url(#icm55a)"><rect x="4" y="4" width="7" height="7" rx="1.5"></rect><rect x="13" y="4" width="7" height="7" rx="1.5"></rect><rect x="4" y="13" width="7" height="7" rx="1.5"></rect><rect x="13" y="13" width="7" height="7" rx="1.5"></rect></g><g class="icx-fl icx-lin" mask="url(#icm55b)"></g></svg><span class="cmdp-t">總覽</span><span class="kbds"><kbd class="kbd">G</kbd><kbd class="kbd">O</kbd></span></div><div class="cmdp-o" role="option" id="b3c1-o3" aria-selected="false"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" class="icx-o icx-d"></path><g class="icx-hl"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></g></svg><span class="cmdp-t">成員績效</span><span class="kbds"><kbd class="kbd">G</kbd><kbd class="kbd">P</kbd></span></div></div><div class="cmdp-g" role="group" aria-labelledby="b3c1-g2"><div class="cmdp-h" id="b3c1-g2">動作</div><div class="cmdp-o" role="option" id="b3c1-o4" aria-selected="false"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 5v14M5 12h14"></path></g></svg><span class="cmdp-t">新增案件</span><span class="kbds"><kbd class="kbd">⌘</kbd><kbd class="kbd">⇧</kbd><kbd class="kbd">N</kbd></span></div><div class="cmdp-o" role="option" id="b3c1-o5" aria-selected="false"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" class="icx-o icx-d"></path><g class="icx-hl"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"></path></g></svg><span class="cmdp-t">重新整理資料</span><span class="kbds"><kbd class="kbd">R</kbd></span></div><div class="cmdp-o dis" role="option" id="b3c1-o6" aria-selected="false" aria-disabled="true"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm56a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-ko"></path></mask><mask id="icm56b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" class="icx-o icx-b"></path><path d="M14 3v5h5M9 13h6M9 17h4" class="icx-o icx-d"></path><g class="icx-rim"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-sol" mask="url(#icm56a)"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path></g><g class="icx-fl icx-lin" mask="url(#icm56b)"><path d="M14 3v5h5M9 13h6M9 17h4"></path></g></svg><span class="cmdp-t">匯出報表</span><span class="cmdp-d">需要管理員權限</span></div></div></div><div class="cmdp-f" aria-hidden="true"><span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd>移動</span><span><kbd class="kbd">↵</kbd>開啟</span><span><kbd class="kbd">Esc</kbd>關閉</span></div></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { CommandPalette } from '@wucarson/amoebic-react';

{/* 標準 Default：⌘K／Ctrl+K 打開；還沒輸入時列出最近使用、頁面、動作；右邊是快捷鍵 */}
<CommandPalette groups={commands} recent={recent} onSelect={run} />

{/* 篩選 Filtered：輸入時篩選名稱與說明，相符的字用標記標出；第一筆自動成為目前這項 */}
<CommandPalette
  groups={commands}
  defaultQuery="官網"
  onSelect={run}
/>

{/* 載入中 Loading：搜尋遠端資料時顯示「搜尋中…」 */}
<CommandPalette
  groups={commands}
  onSearch={search}
  loading={busy}
  onSelect={run}
/>

{/* 找不到 Empty：沒有結果時說明下一步 */}
<CommandPalette
  groups={commands}
  emptyText="換個關鍵字試試"
  onSelect={run}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `groups` | `CommandGroup[]` | `—（必填）` | 每一組：label 標題、items 項目。項目：id、label、icon、description 說明、shortcut 快捷鍵、disabled |
| `recent` | `CommandItem[]` | `—` | 最近使用，還沒輸入時列在最前面 |
| `open` | `boolean` | `false` | 是否打開。Vue 用 v-model:open、Angular 用 [(open)] |
| `defaultOpen` | `boolean` | `false` | 一開始就打開 |
| `onOpenChange` | `(open: boolean) => void` | `—` | 打開或關閉時呼叫 |
| `onSelect` | `(item: CommandItem) => void` | `—` | 選了項目時呼叫 |
| `hotkey` | `string | false` | `'mod+k'` | 打開的快捷鍵；給 false 就不綁 |
| `inline` | `boolean` | `false` | 直接放在頁面裡，不是對話框 |
| `query` | `string` | `—` | 由外部控制搜尋字（只有 React） |
| `defaultQuery` | `string` | `—` | 一開始的搜尋字 |
| `onSearch` | `(q: string) => void` | `—` | 改成搜尋遠端資料；Vue、Angular 要加 remote |
| `loading` | `boolean` | `false` | 顯示「搜尋中…」 |
| `emptyText` | `string` | `'換個關鍵字，或用案件編號搜尋'` | 找不到時的第二行說明 |
| `footer` | `boolean` | `true` | 底部顯示按鍵說明 |
| `mac` | `boolean` | `—` | 快捷鍵用 Mac 符號；沒給就依系統 |

---

## 分隔欄（splitter）

兩欄之間的把手：拖曳調整寬度（或高度）。

- 實作來源（Angular 參考）：Splitter・Angular：ccSplitter
- 使用時機：清單＋詳情；地圖＋清單
- 不要用：寬度固定就好：用版型；要收起一側：用抽屜
- 狀態：左右、上下、Default、Hover、Focus、Dragging、Disabled
- 無障礙：把手 role="separator"，aria-valuenow＝第一欄的比例；方向鍵每次 10%，Home／End 到最小、最大，Enter 或雙擊回到預設；觸控時可抓範圍 24px

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="b3-split" id="split-d"><div class="split" style="--split:40%"><div class="split-p" id="b3s2"><div class="b3-pane"><b>案件清單</b><i style="width:88%"></i><i style="width:64%"></i><i style="width:76%"></i><i style="width:52%"></i></div></div><div class="split-h" role="separator" tabindex="0" aria-orientation="vertical" aria-valuenow="40" aria-valuemin="25" aria-valuemax="75" aria-label="調整案件清單寬度" aria-controls="b3s2"><i></i></div><div class="split-p"><div class="b3-pane"><b>C-2087 官網改版第二期</b><i style="width:88%"></i><i style="width:64%"></i><i style="width:76%"></i></div></div></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 左右 Horizontal：把手平常是細線，滑過出現握把；每邊有最小寬度；雙擊回到預設比例。React／Vue -->
<Splitter v-model="width" :default="40" :min="25" :max="75" label="調整案件清單寬度" persist="cases-split">
  <template #first>…清單…</template>
  <template #second>…詳情…</template>
</Splitter>
<!-- Angular：兩欄用 ccSplitFirst、ccSplitSecond 標示 -->
<div ccSplitter [(value)]="width" [default]="40" label="調整案件清單寬度"><div ccSplitFirst>…</div><div ccSplitSecond>…</div></div>

<!-- 上下 Vertical：direction="vertical"：上下堆疊（例：地圖＋清單） -->
<Splitter direction="vertical" :default="60" label="調整地圖高度">…</Splitter>
```

---

## 全寬公告條（banner）

頁面頂端一整條：全站都要知道的消息、維護預告、正在發生的問題。

- 實作來源（Angular 參考）：Banner・[ccBanner]
- 使用時機：系統維護預告、新版本上線；影響全站的異常（通訊中斷、資料延遲）
- 不要用：只和某個區塊有關：用提示訊息；操作結果：用 Toast；要使用者決定：用對話框
- 狀態：資訊、成功、警告、危險、Default、Hover、Focus、Pressed、不可關閉
- 無障礙：警告、危險用 role="alert"，其他用 role="status"；語氣用圖示＋文字表達，不只靠顏色；關閉鈕有名稱「關閉公告」；關閉後焦點移到下一個可操作的地方

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="b4-bnr" id="bnr-d"><div class="bnr-w"><div class="bnr warn" role="alert"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm57a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 10v4.5M12 17.5v.5" class="icx-ko"></path></mask><mask id="icm57b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 3.5l9.5 16.5h-19z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 3.5l9.5 16.5h-19z"></path></g><path d="M12 3.5l9.5 16.5h-19z" class="icx-o icx-b"></path><path d="M12 10v4.5M12 17.5v.5" class="icx-o icx-d"></path><g class="icx-rim"><path d="M12 3.5l9.5 16.5h-19z"></path></g><g class="icx-fl icx-sol" mask="url(#icm57a)"><path d="M12 3.5l9.5 16.5h-19z"></path></g><g class="icx-fl icx-lin" mask="url(#icm57b)"><path d="M12 10v4.5M12 17.5v.5"></path></g></svg><p class="bnr-t"><strong>系統維護</strong>12/20（六）02:00–04:00 暫停服務</p><button type="button" class="bnr-a">查看公告</button><button type="button" class="bnr-x" aria-label="關閉公告"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M18 6L6 18M6 6l12 12"></path></g></svg></button></div></div><div class="b4-page"><i></i><i></i><i></i></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Banner } from '@wucarson/amoebic-react';

{/* 資訊 Info：全站都要知道的消息：新版本、功能異動；可關閉 */}
<Banner
  tone="info"
  heading="新版本"
  action={{ label: '看更新內容', onClick: openNotes }}
  dismissible
>
  告警可依案場篩選
</Banner>

{/* 警告 Warning：事先預告會影響使用的事：維護、即將到期 */}
<Banner
  tone="warn"
  heading="系統維護"
  action={{ label: '查看公告', onClick: openNotes }}
  dismissible
>
  週六凌晨暫停服務
</Banner>

{/* 危險 Danger：正在發生、影響全站的問題；問題解決前不給關閉 */}
<Banner
  tone="danger"
  heading="通訊中斷"
  action={{ label: '查看案場', onClick: openNotes }}
>
  南區案場沒有回傳資料
</Banner>

{/* 成功 Success：問題解決的通知；看過即可關閉 */}
<Banner tone="success" heading="已恢復" dismissible>資料已補齊</Banner>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `tone` | `BannerTone` | `'info'` | 語氣：info、success、warn、danger |
| `heading` | `string` | `—` | 前面的粗體標題 |
| `action` | `{ label: string; onClick: () => void }` | `—` | 一個操作；Vue 用 @action、Angular 用 (act) |
| `dismissible` | `boolean` | `false` | 可以關閉；danger 一律不給關閉 |
| `open` | `boolean` | `—` | 由外部控制顯示。Vue 用 v-model:open、Angular 用 [(open)] |
| `onClose` | `() => void` | `—` | 關閉時呼叫；Vue 用 @close、Angular 用 (closed) |

---

## 數字輸入（number-input）

輸入數字：兩側減、加按鈕，可長按連續加減，也能直接輸入。

- 實作來源（Angular 參考）：NumberInput・[ccNumberInput]
- 使用時機：門檻、更新頻率、數量等有範圍的數字；常在目前值附近微調
- 不要用：範圍大、精確值不重要：用滑桿；金額、電話等不會加減的數字：用一般輸入框
- 狀態：Default、Hover、Focus、Pressed、到上限、Invalid、Disabled、Read-only
- 無障礙：輸入框 role="spinbutton"，帶 aria-valuenow／min／max，有單位時 aria-valuetext 含單位；上下鍵 ±1 格、PageUp／Down ±10 格、Home／End 到上下限；加減按鈕不在 Tab 順序裡（鍵盤用上下鍵）

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="b4-num" id="num-d"><div class="ff"><div class="ff-l">告警門檻</div><div class="numin"><button type="button" class="num-b dec" tabindex="-1" aria-label="減少"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 12h12"></path></g></svg></button><label class="num-f"><input type="text" inputmode="decimal" role="spinbutton" autocomplete="off" value="90" aria-label="告警門檻" aria-valuemin="50" aria-valuemax="100" aria-valuenow="90" aria-valuetext="90 %" data-step="1"><span class="num-u">%</span></label><button type="button" class="num-b inc" tabindex="-1" aria-label="增加"><svg class="ic icx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 5v14M5 12h14"></path></g></svg></button></div><div class="ff-h"><span>50–100%，超過就發出告警</span></div></div></div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { NumberInput, FormField } from '@wucarson/amoebic-react';

{/* 標準 Default：減、加按鈕夾著數字；長按連續加減；到上下限那顆按鈕停用；單位寫在數字旁 */}
<NumberInput
  label="更新頻率"
  min={5}
  max={300}
  step={5}
  unit="秒"
  value={seconds}
  onChange={setSeconds}
/>

{/* 表單欄位 Field：放進表單欄位：標籤、說明、錯誤訊息照表單欄位 */}
<FormField label="告警門檻" help="超過就發出告警" group>
  <NumberInput
    label="告警門檻"
    min={50}
    max={100}
    unit="%"
    value={limit}
    onChange={setLimit}
  />
</FormField>

{/* 小數 Decimal：step 決定小數位數；直接輸入時離開欄位會夾回範圍、對齊間距 */}
<NumberInput
  label="功率"
  min={0}
  max={10}
  step={0.5}
  unit="kW"
  value={power}
  onChange={setPower}
/>

{/* 精簡 Small：放在工具列、表格裡，高 32px */}
<NumberInput
  size="sm"
  label="每頁筆數"
  min={10}
  max={100}
  step={10}
  value={pageSize}
  onChange={setPageSize}
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `value` | `number` | `—` | 目前的數字。Vue 用 v-model、Angular 用 [(value)] |
| `defaultValue` | `number` | `—` | 初始值；不需要自己存狀態時用 |
| `onChange` | `(v: number) => void` | `—` | 數字變更時呼叫 |
| `onAdjust` | `(raw: number, value: number) => void` | `—` | 超出範圍被自動調整時呼叫，帶入原本和調整後的數字 |
| `min` | `number` | `—` | 最小值 |
| `max` | `number` | `—` | 最大值 |
| `step` | `number` | `1` | 每次加減多少，也決定小數位數 |
| `unit` | `string` | `—` | 單位，例：秒、%、kW |
| `label` | `string` | `—（必填）` | 名稱，給讀屏念 |
| `size` | `NumSize` | `—` | 沒給是 md；sm 用在工具列、表格內 |
| `width` | `number` | `—` | 數字寬度（字元數），沒給是 4 |
| `invalid` | `boolean` | `false` | 錯誤外框 |
| `disabled` | `boolean` | `false` | 停用：灰底、不能操作 |
| `readOnly` | `boolean` | `false` | 唯讀：看得到、不能改 |
| `id` | `string` | `—` | 輸入框 id |
| `name` | `string` | `—` | 表單欄位名稱；有給才會隨原生表單送出 |
| `onBlur` | `() => void` | `—` | 焦點離開整個元件時呼叫 |

---

## 捲動區（scroll-area）

固定高度（或寬度）的捲動區：還有內容的那一端淡出。

- 實作來源（Angular 參考）：ScrollArea・Angular：ccScrollArea
- 使用時機：告警、事件清單放在固定高度的面板；一排篩選標籤超出寬度
- 不要用：整頁捲動：不用包；資料很多要翻頁：用分頁
- 狀態：超出（還有內容的一端淡出）、不需捲動、Focus
- 無障礙：role="region"＋名稱，內容超出時 tabindex=0 可用鍵盤捲；用原生捲軸，不自己畫；淡出只是提示，捲到底一定看得到最後一筆

### HTML 結構（class 對應 components.css）
```html
<div class="body t" id="scra-d"><div class="scra"><div class="scra-v fb" role="region" tabindex="0" aria-label="即時告警"><ul class="b4-al"><li><i class="b4-dot bad"><span class="sr-t">異常</span></i><div><b>二號儲能站</b><span>PCS-1 溫度 78°C，超過上限</span></div><time>14:32</time></li><li><i class="b4-dot warn"><span class="sr-t">注意</span></i><div><b>一號變電站</b><span>饋線 F-12 負載 91%</span></div><time>14:28</time></li><li><i class="b4-dot bad"><span class="sr-t">異常</span></i><div><b>南區案場</b><span>通訊中斷 6 分鐘</span></div><time>14:25</time></li><li><i class="b4-dot warn"><span class="sr-t">注意</span></i><div><b>三號太陽能場</b><span>逆變器 INV-3 效率偏低</span></div><time>14:19</time></li><li><i class="b4-dot ok"><span class="sr-t">正常</span></i><div><b>北區案場</b><span>電池櫃 B-01 已恢復正常</span></div><time>14:12</time></li><li><i class="b4-dot warn"><span class="sr-t">注意</span></i><div><b>中區案場</b><span>空調 AC-2 濾網需更換</span></div><time>14:05</time></li><li><i class="b4-dot ok"><span class="sr-t">正常</span></i><div><b>一號變電站</b><span>主變壓器 TR-1 巡檢完成</span></div><time>13:58</time></li><li><i class="b4-dot warn"><span class="sr-t">注意</span></i><div><b>二號儲能站</b><span>SOC 低於 20%</span></div><time>13:51</time></li></ul></div></div></div>
```

### 變體（Angular 寫法，換成 React／Vue 時保留同樣的 class 與 aria）
```html
<!-- 直向 Vertical：還有內容的那一端淡出；捲到底那端就不淡。用原生捲動，可用鍵盤捲。React／Vue：高度由外層決定（或給 maxHeight） -->
<ScrollArea label="即時告警" :max-height="320"><AlertList … /></ScrollArea>
<!-- Angular -->
<div ccScrollArea label="即時告警" [maxHeight]="320">…</div>

<!-- 橫向 Horizontal：一排標籤、卡片超出寬度時左右淡出 -->
<ScrollArea direction="horizontal" label="案場篩選"><FilterChips … /></ScrollArea>
```

---

## 提示（tooltip）

只有圖示的按鈕、縮寫旁的幾個字說明；可帶快捷鍵。

- 實作來源（Angular 參考）：Tooltip・[ccTooltip]
- 使用時機：只有圖示的按鈕；縮寫、被截斷的文字
- 不要用：要點的內容或一句以上：用說明氣泡；必讀資訊：直接寫在畫面上
- 狀態：Hidden、Hover、Focus、Below
- 無障礙：按鈕仍要有 aria-label（觸控要長按才看得到）；aria-describedby 連到提示，讀屏念成描述；Esc 關閉

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="ttb" role="toolbar" aria-label="列表工具">
        <span class="tt-w"><span class="b2 ico" role="button" tabindex="0" aria-label="搜尋" aria-describedby="tt-1"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm34a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm34b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm34a)"></g><g class="icx-fl icx-lin" mask="url(#icm34b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg></span><span class="tt" id="tt-1" role="tooltip">搜尋<kbd>/</kbd></span></span><span class="tt-w"><span class="b2 ico" role="button" tabindex="0" aria-label="篩選" aria-describedby="tt-2"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm35a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm35b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M4 5h16l-6 8v5l-4 2v-7z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M4 5h16l-6 8v5l-4 2v-7z"></path></g><path d="M4 5h16l-6 8v5l-4 2v-7z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M4 5h16l-6 8v5l-4 2v-7z"></path></g><g class="icx-fl icx-sol" mask="url(#icm35a)"><path d="M4 5h16l-6 8v5l-4 2v-7z"></path></g><g class="icx-fl icx-lin" mask="url(#icm35b)"></g></svg></span><span class="tt" id="tt-2" role="tooltip">篩選<kbd>F</kbd></span></span><span class="tt-w"><span class="b2 ico" role="button" tabindex="0" aria-label="匯出" aria-describedby="tt-3"><svg class="ic icx" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" class="icx-o icx-d"></path><g class="icx-hl"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></g></svg></span><span class="tt" id="tt-3" role="tooltip">匯出 Excel</span></span><span class="tt-w"><span class="b2 ico" role="button" tabindex="0" aria-label="重新整理" aria-describedby="tt-4"><svg class="ic icx" viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" class="icx-o icx-d"></path><g class="icx-hl"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"></path></g></svg></span><span class="tt" id="tt-4" role="tooltip">重新整理<kbd>R</kbd></span></span>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Button, Tooltip } from '@wucarson/amoebic-react';

{/* 標準 Default：只有圖示的按鈕：停留 0.5 秒出現在上方，只寫幾個字 */}
<Tooltip label="複製連結">
  <Button variant="outline" icon="copy" aria-label="複製" />
</Tooltip>

{/* 快捷鍵 Shortcut：名稱後面帶按鍵 */}
<Tooltip label="搜尋" shortcut="/">
  <Button variant="outline" icon="search" aria-label="搜尋" />
</Tooltip>

{/* 翻到下方 Below：上方空間不夠（頁首工具列）時自動翻到下方 */}
<Tooltip label="重新整理" shortcut="R" side="bottom">
  <Button variant="outline" icon="refresh" aria-label="重新整理" />
</Tooltip>

{/* 換行 Wrap：最寬 16rem，超過才換行並平均分行 */}
<Tooltip label="依里程碑權重加總並平均分配剩下的比例">
  <Button variant="outline" icon="eye" aria-label="預覽" />
</Tooltip>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 提示文字；Angular 寫在 ccTooltip |
| `shortcut` | `string` | `—` | 後面顯示的快捷鍵 |
| `side` | `TooltipSide` | `'top'` | 出現的位置：top、bottom；放不下會自動換邊 |
| `delay` | `number` | `500` | 滑過多久才出現（毫秒） |
| `defaultOpen` | `boolean` | `false` | 一開始就顯示 |

---

## 說明氣泡（info-popover）

ⓘ 補充說明，只寫重點，不放操作。

- 實作來源（Angular 參考）：InfoPopover・[ccInfoPopover]
- 使用時機：指標算法、欄位定義
- 不要用：必讀資訊：直接寫在畫面上
- 狀態：Hover、Focus、Open、Close
- 無障礙：觸發鈕可聚焦，Esc 關閉

### HTML 結構（class 對應 components.css）
```html
<div class="body t"><div class="ip">
        <div class="ip-l">加權進度<span class="ip-b"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm36a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 11v5M12 7.5v.5" class="icx-ko"></path></mask><mask id="icm36b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><circle cx="12" cy="12" r="9" class="icx-kc"></circle></mask></defs><g class="icx-gl"><circle cx="12" cy="12" r="9"></circle></g><circle cx="12" cy="12" r="9" class="icx-o icx-b"></circle><path d="M12 11v5M12 7.5v.5" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="12" cy="12" r="9"></circle></g><g class="icx-fl icx-sol" mask="url(#icm36a)"><circle cx="12" cy="12" r="9"></circle></g><g class="icx-fl icx-lin" mask="url(#icm36b)"><path d="M12 11v5M12 7.5v.5"></path></g></svg></span></div>
        <div class="ip-v">68%<small>3 / 5 個里程碑</small></div>
        <div class="ip-p" role="tooltip" style="--ax: 63px;">依里程碑權重加總；沒設權重的平均分配。</div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { InfoPopover } from '@wucarson/amoebic-react';

{/* 收起時： */}
<InfoPopover label="加權進度" value="68%">依里程碑權重加總</InfoPopover>

{/* 打開時： */}
<InfoPopover label="加權進度" value="68%" defaultOpen>
  依里程碑權重加總
</InfoPopover>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `label` | `string` | `—（必填）` | 標籤文字，圖示放在它後面 |
| `value` | `ReactNode` | `—` | 下方的數值，例：68% |
| `valueNote` | `ReactNode` | `—` | 數值旁的補充 |
| `defaultOpen` | `boolean` | `false` | 一開始就打開 |
| `openDelay` | `number` | `150` | 滑過多久才打開（毫秒） |

---

## 骨架載入（skeleton）

載入時用灰色骨架佔住版面，載完淡入真內容。

- 實作來源（Angular 參考）：Skeleton・[ccSkeleton]
- 使用時機：列表、詳情首次載入
- 不要用：很快完成的動作：不用骨架
- 狀態：Shimmer、Fade in
- 無障礙：容器 aria-busy=true

### HTML 結構（class 對應 components.css）
```html
<div class="body"><div class="sk">
        <div class="ghost"><span class="av shim"></span><span class="ls"><b class="shim"></b><b class="shim"></b></span></div>
        <div class="real"><span class="av" style="background: var(--cat1);">王</span><div><p>李小美</p><small>設計師</small></div></div>
      </div><div class="sk" style="margin-top:12px">
        <div class="ghost"><span class="av shim"></span><span class="ls"><b class="shim"></b><b class="shim"></b></span></div>
        <div class="real"><span class="av" style="background: var(--cat2);">陳</span><div><p>陳大文</p><small>前端工程師</small></div></div>
      </div></div>
```

### 變體（React 寫法；Vue、Angular 的寫法見展示牆規格頁）
```html
import { Skeleton } from '@wucarson/amoebic-react';

{/* 載入中 Loading：形狀照實際內容，避免載入後跳動 */}
<Skeleton
  loading={loading}
  avatar={{ initial: '李', color: 1 }}
  title="李小美"
  subtitle="設計師"
/>

{/* 載入完成 Loaded：淡入實際內容 */}
<Skeleton
  loading={false}
  avatar={{ initial: '李', color: 1 }}
  title="李小美"
  subtitle="設計師"
/>
```

### 參數
| 參數 | 型別 | 預設 | 說明 |
|---|---|---|---|
| `loading` | `boolean` | `—（必填）` | true 顯示骨架；false 顯示內容 |
| `avatar` | `{ initial: string; color: 1 | 2 | 3 | 4 }` | `—（必填）` | 頭像：initial 文字、color 分類色 |
| `title` | `string` | `—（必填）` | 第一行，例：姓名 |
| `subtitle` | `string` | `—` | 第二行，例：職稱 |

---

## 積木（blocks）

畫面像拼積木：版型 → 組合積木 → 排列積木 → 元件。一般頁面不寫自訂 CSS，外觀就和元件庫一致。

- 實作來源（Angular 參考）：blocks/*.json・npx amoebic explain 堆疊・npx amoebic explain 篩選列 --code
- 使用時機：區域裡要排列、做卡片、放常見的元件組合時
- 不要用：
- 狀態：
- 無障礙：

### HTML 結構（class 對應 components.css）
```html
<div class="lym" data-ly="blocks" style="--lz: 0.6375; --lh: 540px;"><div class="lym-z" aria-hidden="true"><div class="ly-page"><div class="ly-filters" data-r=".ly-filters"><div class="search" style="width:260px"><svg class="ic icx icx-c" viewBox="0 0 24 24"><defs><mask id="icm226a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M16 16l4 4" class="icx-ko"></path></mask><mask id="icm226b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask></defs><g class="icx-gl"><circle cx="11" cy="11" r="6.5"></circle></g><circle cx="11" cy="11" r="6.5" class="icx-o icx-b icx-ring"></circle><path d="M16 16l4 4" class="icx-o icx-d"></path><g class="icx-rim"><circle cx="11" cy="11" r="6.5"></circle></g><g class="icx-fl icx-sol" mask="url(#icm226a)"></g><g class="icx-fl icx-lin" mask="url(#icm226b)"><path d="M16 16l4 4"></path><circle cx="11" cy="11" r="6.5"></circle></g></svg><span class="ph">搜尋案號、名稱</span></div><div class="ms"><div class="ms-t"><span class="">設計部、研發部</span><span class="ms-n">2</span><svg class="ic icx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" class="icx-o icx-d"></path><g class="icx-hl"><path d="M6 9l6 6 6-6"></path></g></svg></div></div><div class="ly-tools"><div class="seg sm" style="grid-template-columns:repeat(2,1fr)"><i style="width:calc((100% - 6px) / 2)"></i><span class="on">清單</span><span>看板</span></div></div></div><div class="ly-row" data-r=".ly-row"><span>已選 3 筆</span><div class="ly-tools"><span class="b2">指派</span><span class="b2 dng">刪除</span></div></div><div class="ly-grid" data-r=".ly-grid" data-cols="3"><section class="ly-panel"><p style="margin:0">王小明・12-20 到期</p></section><section class="ly-panel"><ul class="lst" style="width:100%"><li><a class="lit" href="#list-item"><span class="lit-m warn" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm228a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm228b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm228a)"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm228b)"></g></svg></span><span class="lit-b"><b title="工單 D-0998 明天到期">工單 D-0998 明天到期</b><small>李小美 負責</small></span><span class="lit-t">12-08</span></a></li><li><a class="lit" href="#list-item"><span class="lit-m warn" aria-hidden="true"><svg class="ic icx icx-c" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="icm229a" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect></mask><mask id="icm229b" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"></rect><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-kc"></path></mask></defs><g class="icx-gl"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" class="icx-o icx-b"></path><g class="icx-rim"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-sol" mask="url(#icm229a)"><path d="M12 7.5V12l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"></path></g><g class="icx-fl icx-lin" mask="url(#icm229b)"></g></svg></span><span class="lit-b"><b title="工單 D-1003 後天到期">工單 D-1003 後天到期</b><small>王小明 負責</small></span><span class="lit-t">12-09</span></a></li></ul></section><section class="ly-panel"><h2>快速新增</h2><div class="ly-stack" data-r=".ly-stack" data-gap="3"><div class="ff ">
      <div class="ff-l">工單名稱<span class="req">*</span><span class="ff-e">尚未填寫</span></div>
      <div class="ff-i"><span class="ph">例如：機房巡檢</span></div>
      <div class="ff-h"><span>顯示在工單列表與通知</span><span class="cnt">0 / 50</span></div>
      <div class="ff-x"></div></div><div class="ff ">
      <div class="ff-l">備註<span class="opt">（選填）</span></div>
      <div class="ff-i"><span class="ph">補充說明</span></div>
      <div class="ff-h"><span>只有內部成員看得到</span></div>
      <div class="ff-x"></div></div></div><footer class="ly-actions" data-r=".ly-actions"><span class="b2">取消</span><span class="btn sm">建立</span></footer></section></div></div></div></div>
```
