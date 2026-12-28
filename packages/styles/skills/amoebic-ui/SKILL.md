---
name: amoebic-ui
description: 在用 Amoebic UI（@wucarson/amoebic-react／vue／angular）的專案裡寫介面時使用：用版型、積木、元件拼出畫面（不寫自訂 CSS）、引入方式、用 token 調外觀、做套件沒有的元件、完成前用 npx amoebic check 檢查。專案的 package.json 有 @wucarson/amoebic-* 時就用這份。
---

# Amoebic UI

畫面像拼積木：**版型**（整頁區域）→ **組合積木**（常見元件組合的固定拼法）→ **排列積木**（區域裡怎麼排）→ **元件**。照這個順序挑，一般頁面不需要寫任何自訂 CSS，外觀就和元件庫一致。

這份 skill 隨 `@wucarson/amoebic-styles` 發佈；專案跑 `npx skills sync -y` 會連結到 AI 工具的 skill 資料夾，套件升級時跟著更新。

## 專案狀態

!`npx amoebic info`

上面是框架、套件版本、引入、skill、已用元件與版型。沒有看到輸出就自己跑 `npx amoebic info`；套件沒裝或沒引入，先照它的 `→` 補好。

## 先做
1. 讀 `node_modules/@wucarson/amoebic-<框架>/AI.md`：規則、範例、元件清單與「不適合時改用」。
2. 用到某個元件時，先跑 `npx amoebic explain <元件>`（例：`Switch`、`ccCombo`、`開關`）：十行內列出用法、改用時機、讀屏名稱、表單值、鍵盤。不夠再查 `node_modules/@wucarson/amoebic-styles/contracts/<元件>.json`（`states` 狀態怎麼標、`properties` 讀哪些 token）。

## 依工作讀對應說明（只讀需要的）
| 要做什麼 | 讀 |
|---|---|
| 新頁面、改既有頁面的版面 | [references/layout.md](references/layout.md)：版型 → 組合積木 → 排列積木 |
| 改外觀（顏色、尺寸、圓角、密度） | [references/customizing.md](references/customizing.md)：由低到高五級，先試低的 |
| 套件沒有的元件 | [references/missing-component.md](references/missing-component.md)：先記錄回報，不自己加進套件 |

## 規則
- **清單裡有的元件一律用套件**，不要自己刻，也不要用其他 UI 函式庫或 Tailwind 重做。
- **不寫自訂排版與卡片 CSS**：排列用排列積木（`.ly-stack`、`.ly-row`、`.ly-grid`，間距用 `data-gap`），卡片用 `.ly-panel`＋`.ly-panel-head`。真的要寫樣式，先跟使用者說明原因。
- 入口各引入一次 token 和元件樣式：JS 寫 `import '@wucarson/amoebic-tokens/tokens.css'`、`import '@wucarson/amoebic-styles/components.css'`；Angular 的 styles.css 寫 `@import '@wucarson/amoebic-tokens/tokens.css'`、`@import '@wucarson/amoebic-styles'`；**不要覆寫元件 class**。
- 自訂樣式用 token（`--color-*`、`--radius-*`、`--space-*`、`--text-*`、`--shadow-*`），**不寫死色碼、間距、字級**（檢查會抓 margin、padding、gap、font-size 的 px）。
- 必填的 `label`／`aria-label` 一定要給。
- 單選、勾選清單、日期要標籤或錯誤訊息：用表單欄位的群組用法（`group`），不要自己拼標籤。
- 表格儲存格要放徽章等元件：用 DataTable 的自訂儲存格（React `cells`、Vue `#cell-欄位`、Angular `ccCell`），不要自己做表格。
- 一頁只有一個主要按鈕，放在頁面標題列右側；卡片、區塊裡的按鈕用 outline 或 ghost。

## 完成前檢查
1. 跑 `npx amoebic check --changed`（只列這次改過的檔案；整個專案用 `npx amoebic check`）。
2. 有錯誤就照訊息 `→` 後面的修法改；寫死的值完全等於 token 時，`npx amoebic check --fix` 會自動換。警告也要處理：`layout-css`（自己寫排列或卡片 → 改用積木）、`pattern`（組合積木拼錯）。
3. 新頁面或改了版面：跑 `npx amoebic layout <頁面>`，確認判成要的版型且沒有不符。
4. 看不懂某條規則：`npx amoebic explain <規則>`，不要去讀整份文件。
5. 真的要例外（例：資料本身的顏色），在那一行或上一行寫原因：`// amoebic-ignore hard-coded: 使用者自選的標籤色`。沒寫原因不算數。
6. 重跑到 `✓ 沒有問題` 才算完成。
7. 回報時說明這次寫了哪些自訂樣式、為什麼積木做不到（沒有就寫「沒有自訂樣式」）。
