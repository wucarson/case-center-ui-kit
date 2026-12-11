---
"@wucarson/amoebic-styles": minor
---

積木：畫面用「版型 → 組合積木 → 排列積木 → 元件」拼出來，不寫自訂 CSS。
- 排列積木（class）：`.ly-stack`、`.ly-row`、`.ly-grid`（`data-cols`、`data-gap`）、`.ly-panel-head`；`.ly-panel` 列為區塊卡片。
- 組合積木規格 `blocks/*.json`：篩選列、表格批次列、卡片頁首、區塊標題＋動作、表單操作列，附 React／Vue／Angular 範例（`npx amoebic explain 篩選列 --code`）。
- 檢查：寫死的間距（margin、padding、gap）與字級（font-size）也會抓、可 `--fix`；新規則 `layout-css`（自己寫排列或卡片樣式）；`pattern` 加組合積木拼錯、表單操作列按鈕一大一小。
- AI skill 隨套件發佈（`skills/amoebic-ui`），專案執行 `npx skills sync -y` 連結。
- 修正：次要按鈕撐寬時文字置中；`.ly-actions` 只有直接放在頁面時才在窄螢幕固定到底部（卡片、對話框裡維持原位）。
- 檢查：頁面標題列已有主要按鈕時，卡片裡表單的送出也用主要按鈕 → 警告（表單操作列規則補上這個情況）。
- 版型診斷：頁面寫了 `data-layout` 就照宣告的版型檢查（照規格做的詳情頁不再「判斷不出」）。
- 文件：skill 的樣式引入寫法和其他文件一致；搜尋與標籤建議（TagSearch）說明改為清單也適用，篩選列寫清楚 tags 放什麼。
