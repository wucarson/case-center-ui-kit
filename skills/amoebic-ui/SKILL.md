---
name: amoebic-ui
description: 在用 Amoebic UI（@wucarson/amoebic-react／vue／angular）的專案裡寫介面時使用：挑元件、引入方式、用 token 調外觀、做套件沒有的元件、完成前用 npx amoebic check 檢查。專案的 package.json 有 @wucarson/amoebic-* 時就用這份。
---

# Amoebic UI

## 先做
1. 看 `package.json` 用哪個框架套件：`@wucarson/amoebic-react`、`-vue` 或 `-angular`。`@wucarson/amoebic-styles`、`@wucarson/amoebic-tokens` 也要列在 package.json，沒有就一起裝。
2. 讀 `node_modules/@wucarson/amoebic-<框架>/AI.md`：規則、範例、36 個元件清單與「不適合時改用」。
3. 用到某個元件時，先跑 `npx amoebic explain <元件>`（例：`Switch`、`ccCombo`、`開關`）：十行內列出用法、改用時機、讀屏名稱、表單值、鍵盤。不夠再查 `node_modules/@wucarson/amoebic-styles/contracts/<元件>.json`：
   - `states`：狀態怎麼標（例：選中 `.on`＋`aria-selected="true"`）
   - `properties`：這個元件讀哪些 token

## 規則
- **清單裡有的元件一律用套件**，不要自己刻，也不要用其他 UI 函式庫或 Tailwind 重做。
- 入口各引入一次 `@wucarson/amoebic-tokens/tokens.css` 和 `@wucarson/amoebic-styles`；**不要覆寫元件 class**。
- 版面與自訂樣式用 token（`--color-*`、`--radius-*`、`--space-*`、`--text-*`、`--shadow-*`），**不寫死色碼與數值**。
- 要改外觀就改 token：
  - 全站：在 `:root` 改。
  - 局部：在元件外層改。
  - 狀態用 `--state-*`，尺寸用 `--control-*`，改一次所有元件一起變。
  - 下載包（`node_modules/@wucarson/amoebic-styles/appearance.json` 寫 `locked: true`）的外觀已鎖定：不要改 token、`data-ui`、套件樣式檔；要換外觀回元件牆調好再下載。
- 必填的 `label`／`aria-label` 一定要給。
- 單選、勾選清單、日期要標籤或錯誤訊息：用表單欄位的群組用法（`group`），不要自己拼標籤。
- 表格儲存格要放徽章等元件：用 DataTable 的自訂儲存格（React `cells`、Vue `#cell-欄位`、Angular `ccCell`），不要自己做表格。

## 版面（版型）
整頁怎麼排有七種版型：外框（shell）、清單頁、詳情頁、表單頁、儀表板、登入頁（不放外框）、錯誤頁（404、403、500、維護中、離線）。
1. **新頁面**：先跑 `npx amoebic explain 清單頁`（換成要做的版型），照「區域」由上到下排，外框與區域用 `.ly-*` class（`ly-page`＋`data-layout`、`ly-head`、`ly-filters`、`ly-body`…），區域裡放套件元件；不另外寫版面樣式，間距用 `--layout-gap`、`--layout-gutter`。
2. **改既有頁面**：先跑 `npx amoebic layout <頁面或資料夾>`，看判成哪種版型、哪幾條不符，照訊息與規格的 `migrate` 步驟改；人工驗收項目用 `--review` 列出。
3. 一列一則訊息（通知、公告）用列表項目 `ListItem`；欄位多、要排序比對用 `DataTable`。
4. 規格在 `node_modules/@wucarson/amoebic-styles/layouts/<版型>.json`（區域、規則、窄螢幕、狀態、骨架）。

## 套件沒有的元件
先記錄、回報，使用者確認後才會加進元件庫；不要自己把元件加進套件或元件牆。
1. **確認真的沒有**：`npx amoebic explain <相近的元件>` 看使用時機與「不適合時改用」。
2. **寫草稿**：專案根目錄（`package.json` 旁）`amoebic-custom/<名稱>.json`，格式同 `node_modules/@wucarson/amoebic-styles/contracts/*.json`，多寫 `considered`（考慮過哪些套件元件、為什麼不適合）：
   ```json
   { "name": "rating", "title": "評分", "status": "draft", "use": "給 1–5 顆星的評分。",
     "considered": [{ "use": "segmented", "reason": "要能半顆星，分段切換做不到" }],
     "parts": [{ "name": "root", "selector": ".x-rating", "element": "div",
                 "classes": { "x-rating": "外層", "dis": "停用" },
                 "attrs": { "role": { "values": ["slider"], "required": true }, "aria-valuenow": { "required": true }, "aria-label": {} },
                 "sync": [{ "class": "dis", "attr": "aria-disabled", "value": "true" }], "label": "沒有可見標籤時要給 aria-label" }],
     "keyboard": [{ "keys": "←→", "action": "減少／增加" }] }
   ```
3. **照草稿做**：class 用專案前綴（`x-`），不能用套件的 class；狀態 class 照慣例：`.on` 選中、`.open` 展開、`.dis` 停用、`.bad` 錯誤；滑過與聚焦用 `:hover`、`:focus-visible`。只用 token：
   - 底色 `--color-surface`、框線 `--color-line`
   - 選中 `--state-selected-bg`／`--state-selected-fg`、停用 `--state-disabled-*`、聚焦 `--state-focus-ring`
   - 高度 `--control-height-md`、圓角 `--control-radius`
   - 要參考相近元件的 HTML 結構：在 `node_modules/@wucarson/amoebic-styles/COMPONENTS.md` 搜尋標題（例：`## 開關`），只讀那一段，不要整份讀（約 15 萬字）。
4. **檢查**：`npx amoebic check` 會用草稿檢查結構、狀態同步、讀屏名稱，草稿本身寫不完整也會報錯。
5. **回報**：完成時跑 `npx amoebic missing`，把清單告訴使用者。使用者同意送需求後，才用 `npx amoebic missing --issue <名稱>` 產生 issue 內文，給使用者看過再送出；沒有同意不要送。

## 完成前檢查
1. 跑 `npx amoebic check --changed`（只列這次改過的檔案；整個專案用 `npx amoebic check`）。
2. 有錯誤就照訊息 `→` 後面的修法改；寫死的值完全等於 token 時，`npx amoebic check --fix` 會自動換。
3. 看不懂某條規則：`npx amoebic explain <規則>`，不要去讀整份文件。
4. 真的要例外（例：資料本身的顏色），在那一行或上一行寫原因：`// amoebic-ignore hard-coded: 使用者自選的標籤色`。沒寫原因不算數。
5. 重跑到 `✓ 沒有問題` 才算完成。
