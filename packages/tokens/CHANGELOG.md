# @wucarson/amoebic-tokens

## 0.23.0

## 0.22.0

## 0.21.0

## 0.20.0

## 0.19.0

### Minor Changes

- 482b705: 篩選標籤可以選圓角，標籤與狀態徽章預設改成 8px 圓角

  - **外觀改變**：篩選標籤、狀態徽章、數字卡漲跌標籤、欄位旁提示標籤的預設圓角從膠囊（999px）改成 8px。要維持膠囊，在 `:root` 設 `--radius-tag: 999px`。
  - 篩選標籤：新增 `shape`（`pill` 膠囊、`rounded` 圓角、`square` 小圓角）；不給就跟著全站設定。
  - Token：新增 `--radius-tag`，只管標籤與徽章；原本用 `--radius-pill` 改標籤圓角的專案，請改設 `--radius-tag`。開關、數量圓點仍用 `--radius-pill`。
  - 詳情頁摘要：左右內距和標題、區塊內文對齊。
  - 32px 以下的小按鈕、欄位與標籤有圓角上限（8–12px），圓角調大時不會變成膠囊；要膠囊時把圓角 token 設成 999px 仍有效。
  - Token：新增 `--radius-line`，設成 `999px` 時，按鈕、輸入框、下拉、分段切換、頁碼、頁籤與選單選項都變成膠囊；沒設定就維持原本圓角。卡片、面板、表格、多行輸入框不受影響。

## 0.18.0

### Minor Changes

- bbad79a: 多選欄位可以打開、描述清單數值放大、標題字級補齊

  - 多選下拉：放在表單欄位（FormField）裡可以打開了，並顯示已選數量；不用再給 `inField`。
  - 描述清單：新增 `valueSize`（`lg` 16px、`xl` 20px），重點數值比欄位名稱明顯。
  - 堆疊圖：新增 `height`，同一列卡片可以等高。
  - 儀表、量表：沒給門檻時只顯示數值，不再寫「正常」。
  - 資料表格：手機上不再藏掉第 3 欄；自己給欄寬（`cols`）的表格保留所有欄位。
  - Token：新增 `--text-heading-sm`（16px）、`--text-heading-md`（20px）、`--text-heading-lg`（24px）。
  - 樣式檔移除元件牆更新紀錄頁的樣式。

## 0.17.0

## 0.16.0

## 0.15.0

## 0.14.1

## 0.14.0

## 0.13.0

## 0.12.1

## 0.12.0

## 0.11.0

## 0.10.0

### Minor Changes

- 新增第 6 種版型「錯誤頁」（error-page）：404、403、500、維護中、離線五種情況，`.ly-error*` class、規格 `layouts/error-page.json`，工具會檢查標題、主要按鈕數與有沒有出路（not-found、500 等頁面不再標「不適用」）。外框補上頂部列：`.ly-top-start`／`.ly-top-end` 左右兩組、系統狀態、通知數字，工具會檢查頂部列圖示按鈕的名稱。登入頁、註冊頁等不在版型範圍，工具標「不適用」。圖示新增 `eye`、`eyeOff`、`menu`、`bell`、`refresh`、`wifiOff`。Vue `TextField` 的 `name`、`type`、`autocomplete` 等屬性改放到輸入框上（同 React），`class` 仍在外框。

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

- 主色由 `#1f6fff` 微調為 `#1a66f0`：白字對比 4.4:1 → 5.0:1，達 WCAG AA（主要按鈕、選中狀態、焦點框、光暈跟著變）。

## 0.5.0

### Minor Changes

- 版本對齊（無變更）。

## 0.4.0

### Minor Changes

- 元件共用 token：狀態 `--state-*`、控制項 `--control-*`（CSS 與 `componentVars`）；README。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0
