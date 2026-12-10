---
"@wucarson/amoebic-styles": minor
---

積木：畫面用「版型 → 組合積木 → 排列積木 → 元件」拼出來，不寫自訂 CSS。
- 排列積木（class）：`.ly-stack`、`.ly-row`、`.ly-grid`（`data-cols`、`data-gap`）、`.ly-panel-head`；`.ly-panel` 列為區塊卡片。
- 組合積木規格 `blocks/*.json`：篩選列、表格批次列、卡片頁首、區塊標題＋動作、表單操作列，附 React／Vue／Angular 範例（`npx amoebic explain 篩選列 --code`）。
- 檢查：寫死的間距（margin、padding、gap）與字級（font-size）也會抓、可 `--fix`；新規則 `layout-css`（自己寫排列或卡片樣式）；`pattern` 加組合積木拼錯、表單操作列按鈕一大一小。
- AI skill 隨套件發佈（`skills/amoebic-ui`），專案執行 `npx skills sync -y` 連結。
- 修正：次要按鈕撐寬時文字置中；`.ly-actions` 只有直接放在頁面時才在窄螢幕固定到底部（卡片、對話框裡維持原位）。
