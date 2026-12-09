# @wucarson/amoebic-styles

## 0.10.0

### Minor Changes

- 新增第 6、7 種版型「登入頁」（auth-page）與「錯誤頁」（error-page）。登入頁：整頁置中一張卡片，`.ly-auth*` class、規格 `layouts/auth-page.json`，帳密都填好才可按登入，`npx amoebic layout` 會檢查 autocomplete、導覽與主要按鈕。錯誤頁：404、403、500、維護中、離線五種情況，`.ly-error*` class、規格 `layouts/error-page.json`，工具會檢查標題、主要按鈕數與有沒有出路（not-found、500 等頁面不再標「不適用」）。外框補上頂部列：`.ly-top-start`／`.ly-top-end` 左右兩組、系統狀態、通知數字，工具會檢查頂部列圖示按鈕的名稱。圖示新增 `eye`、`eyeOff`、`menu`、`bell`、`refresh`、`wifiOff`。Vue `TextField` 的 `name`、`type`、`autocomplete` 等屬性改放到輸入框上（同 React），`class` 仍在外框。

## 0.9.1

### Patch Changes

- 修正外框版型放進專案後跑版（#26）：外框當整頁用時去掉瀏覽器預設的 body 邊距，四周不再露出白邊；`.ly-nav` 改成直排 flex，側邊選單撐滿整個高度。React 套件入口加上 `'use client'`（#24），Next.js App Router 的 Server Component 可以直接引入，不用再自己包一層；Vite 等其他打包工具會忽略這行（可能出現一則可忽略的提示）。

## 0.9.0

### Minor Changes

- 新增版型與列表項目：五種版型（外框、清單頁、詳情頁、表單頁、儀表板）的規格隨 styles 發佈到 `layouts/`，components.css 加 `.ly-*` 版面 class，tokens 加 `--layout-gutter`、`--layout-gap`、`--layout-max`；新指令 `npx amoebic layout [路徑]` 判斷每頁的版型並列出不符的規則（`--review` 人工驗收、`--json`），`npx amoebic explain 清單頁` 十行內說明版型；錯誤頁、展示頁標「不適用」。新元件列表項目（React／Vue `ListItem`、Angular `li[ccListItem]`）：通知、公告這類一列一則訊息，未讀用淡底加圓點。示範專案加四個版型範例頁（`?page=list-page` 等）。

## 0.8.0

### Minor Changes

- 套件沒有的元件改成「草稿 → 回報 → 確認」：專案寫 `amoebic-custom/<名稱>.json`（格式同規格檔，多 `considered`：考慮過哪些元件、為什麼不適合），`npx amoebic check` 用草稿檢查結構、狀態同步、讀屏名稱，新規則 `custom` 檢查草稿本身；新指令 `npx amoebic missing` 列出草稿，`--issue <名稱>` 產生不含路徑與專案名稱的 issue 內文。`explain` 名稱比對先找完全相同（segmented 不再對到 segmented-bar）。

## 0.7.0

### Minor Changes

- `npx amoebic check` 跟著專案實際的外觀：寫死的值改用專案已安裝的 tokens.css（加上專案自己在 `:root` 改的值）比對，下載紫色主色、14px 圓角時建議與 `--fix` 都換對；元件 class 也改讀已安裝的 components.css。新增 `appearance` 規則：下載包附 `appearance.json`（`locked: true`）時，擋下重新定義套件 token、改 `data-ui` 等風格屬性、`<html>` 少了下載時的風格、改過套件樣式檔；一般 npm 安裝不受影響。

## 0.6.0

### Minor Changes

- 新增專案檢查 `npx amoebic check`：抓手刻元件（依內容建議元件：選項數量、可否複選、是否一段期間）、寫死的色碼與圓角陰影、覆寫元件 class、自拼結構不符規格、缺讀屏名稱、群組欄位沒加 group、引入錯誤；看得懂 React／Vue／Angular 元件寫法，純 Node、不開瀏覽器；`--changed` 只列改過的檔案、`--fix` 自動換成 token、`npx amoebic explain <規則或元件>` 十行內說明。

## 0.5.1

### Patch Changes

- 主色由 `#1f6fff` 微調為 `#1a66f0`：白字對比 4.4:1 → 5.0:1，達 WCAG AA（主要按鈕、選中狀態、焦點框、光暈跟著變）。
- 熱度格數字對比都 ≥ 4.5：淺格用深字、深格用白字，底色跳過兩種字色都不夠清楚的中間色。

## 0.5.0

### Minor Changes

- 規格檔：form-field 加群組標籤（group-label），data-table 說明自訂儲存格；COMPONENTS.md 加兩個變體。

## 0.4.0

### Minor Changes

- 元件樣式接上公開 token（`--color-*`、`--radius-*`、`--state-*`、`--control-*`），改 token 外觀跟著變（預設外觀不變）；附規格檔 `contracts/*.json`（新增 `states`、`properties`）與 `COMPONENTS.md`；README。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0

### Minor Changes

- 349787d: 停用樣式：下拉、多選、日期、時間、標籤搜尋、分段切換、期間選擇停用時顯示同表單欄位的停用樣式（淡灰底、淡邊框、無陰影、文字改次要色），根元素加 `.dis`。

  - Angular：這 7 個元件與單選新增 `disabled` 輸入（不用表單時也能停用）
  - 契約：7 個元件加 `dis` class；分段切換、期間、時間的 `.dis` 與 `aria-disabled` 同步
