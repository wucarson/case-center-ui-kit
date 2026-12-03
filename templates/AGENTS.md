# AI 寫程式規則

本專案的介面用 **Amoebic UI**。寫任何畫面前，先讀：

- `node_modules/@wucarson/amoebic-react/AI.md`（Vue、Angular 專案改成 `amoebic-vue`、`amoebic-angular`）

重點：
1. 元件一律從 Amoebic 套件引入，清單裡有的不要自己刻，也不要用其他 UI 函式庫或 Tailwind 重做。
2. 樣式在入口引入一次 `@wucarson/amoebic-styles`，不要覆寫元件 class。
3. 顏色、尺寸用 token（`--color-*`、`--radius-*`、`--space-*`、`--text-*`），不寫死色碼；變數來自 `@wucarson/amoebic-tokens/tokens.css`（入口引入一次）。
4. 要改外觀就改 token（`--state-*`、`--control-*`），不要改元件樣式。
5. 套件沒有的元件，用同一套 token 做，狀態 class 照 `.on`、`.open`、`.dis`、`.bad`。
6. 元件細節（狀態、鍵盤、表單值）查 `node_modules/@wucarson/amoebic-styles/contracts/<元件>.json`。
