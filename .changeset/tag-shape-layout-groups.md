---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
'@wucarson/amoebic-tokens': minor
---

篩選標籤可以選圓角，標籤與狀態徽章預設改成 8px 圓角

- **外觀改變**：篩選標籤、狀態徽章、數字卡漲跌標籤、欄位旁提示標籤的預設圓角從膠囊（999px）改成 8px。要維持膠囊，在 `:root` 設 `--radius-tag: 999px`。
- 篩選標籤：新增 `shape`（`pill` 膠囊、`rounded` 圓角、`square` 小圓角）；不給就跟著全站設定。
- Token：新增 `--radius-tag`，只管標籤與徽章；原本用 `--radius-pill` 改標籤圓角的專案，請改設 `--radius-tag`。開關、數量圓點仍用 `--radius-pill`。
- 詳情頁摘要：左右內距和標題、區塊內文對齊。
- 32px 以下的小按鈕、欄位與標籤有圓角上限（8–12px），圓角調大時不會變成膠囊；要膠囊時把圓角 token 設成 999px 仍有效。
- Token：新增 `--radius-line`，設成 `999px` 時，按鈕、輸入框、下拉、分段切換、頁碼、頁籤與選單選項都變成膠囊；沒設定就維持原本圓角。卡片、面板、表格、多行輸入框不受影響。
