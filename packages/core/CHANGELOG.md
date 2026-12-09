# @wucarson/amoebic-core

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

- 版本對齊（無變更）。

## 0.7.0

### Minor Changes

- 版本對齊（無變更）。

## 0.6.0

### Minor Changes

- 版本對齊（無變更）。

## 0.5.1

### Patch Changes

- 版本對齊（無變更）。

## 0.5.0

### Minor Changes

- 版本對齊（無變更）。

## 0.4.0

### Minor Changes

- README。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0

### Minor Changes

- 04cb7d0: Angular 表單整合：11 個會產生值的元件（文字欄位、下拉、多選、日期、期間、時間、勾選、單選、開關、分段切換、標籤搜尋）支援 `formControlName`、`formControl`、`ngModel`。

  - 表單停用（`disable()`）時元件不能操作；勾選、單選、開關、欄位外框顯示停用樣式
  - 驗證不通過且碰過（touched）時，下拉與欄位外框自動顯示錯誤樣式
  - 欄位外框自動帶入必填星號（`Validators.required`）
  - 多選、日期、期間、時間的 `value` 不再是必填輸入（接表單時不用另給 `[value]`）
  - `selfLabelled`、`inlineMenu`、`single`、`invalid` 可寫成 HTML 屬性
  - 新增 peer 依賴 `@angular/forms`
