# AI 寫程式規則

本專案的介面用 **Amoebic UI**。寫任何畫面前，先讀：

- `node_modules/@wucarson/amoebic-react/AI.md`（Vue、Angular 專案改成 `amoebic-vue`、`amoebic-angular`）

安裝：`npm i @wucarson/amoebic-react @wucarson/amoebic-styles @wucarson/amoebic-tokens`（Vue、Angular 換第一個；三個都要列在 package.json）。

重點：
1. 元件一律從 Amoebic 套件引入，清單裡有的不要自己刻，也不要用其他 UI 函式庫或 Tailwind 重做。
2. 入口各引入一次 token 和元件樣式：JS 寫 `import '@wucarson/amoebic-tokens/tokens.css'`、`import '@wucarson/amoebic-styles/components.css'`；Angular 的 styles.css 寫 `@import '@wucarson/amoebic-tokens/tokens.css'`、`@import '@wucarson/amoebic-styles'`，不要覆寫元件 class。
3. 顏色、間距、字級用 token（`--color-*`、`--radius-*`、`--space-*`、`--text-*`），不寫死色碼與 px。
4. 要改外觀就改 token（`--state-*`、`--control-*`），不要改元件樣式。下載包（`node_modules/@wucarson/amoebic-styles/appearance.json` 寫 `locked: true`）的外觀已鎖定：不要改 token、`data-ui`、套件樣式檔；要換外觀回元件牆調好再下載。
5. 單選、勾選清單、日期要標籤或錯誤訊息：用表單欄位的群組用法（group）；表格儲存格放徽章等元件：用 DataTable 的自訂儲存格。
6. 套件沒有的元件：先寫草稿 `amoebic-custom/<名稱>.json`（格式同規格檔，多寫 `considered`：考慮過哪些元件、為什麼不適合），照草稿用同一套 token 做，狀態 class 照 `.on`、`.open`、`.dis`、`.bad`；完成時跑 `npx amoebic missing` 回報給使用者，使用者同意前不要送 issue。
7. 開始前先跑 `npx amoebic info`（框架、版本、引入、已用元件）；查元件：`npx amoebic explain <元件>`（十行內的重點）；細節再查 `node_modules/@wucarson/amoebic-styles/contracts/<元件>.json`。
8. 版面：新頁面先看 `npx amoebic explain 清單頁`（或詳情頁、表單頁、儀表板、錯誤頁、外框），照區域用 `.ly-*` class 排；改既有頁面前先跑 `npx amoebic layout <頁面>`，照報告和 `migrate` 步驟改，不另外寫版面樣式。
9. 畫面用拼的：版型 → 組合積木（篩選列、卡片頁首、區塊標題＋動作、表單操作列、表格批次列；`npx amoebic explain 篩選列 --code` 印範例）→ 排列積木（`.ly-stack`、`.ly-row`、`.ly-grid`、`.ly-panel`、`.ly-panel-head`，間距 `data-gap`）→ 元件。不寫自訂排版、卡片 CSS，間距、字級不寫死 px。

完成前：跑 `npx amoebic check --changed`，照訊息修到 `✓ 沒有問題`（`--fix` 自動換成 token；看不懂規則用 `npx amoebic explain <規則>`）。
