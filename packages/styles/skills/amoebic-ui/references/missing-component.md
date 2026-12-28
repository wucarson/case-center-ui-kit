# 套件沒有的元件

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
