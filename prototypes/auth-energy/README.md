# 登入頁原型：能流（auth-energy）

獨立的登入頁（不屬於元件庫版型）：置中液態玻璃卡片＋WebGL 抽象能源背景，主色藍，深淺色皆可，登入成功後轉場進入戰情室示範。工程師可直接拿這個資料夾的程式來用。

## 開啟

```bash
node serve.cjs            # http://127.0.0.1:4318/?scene=flow
```

示範帳號：`energy`／`demo1234`。網址加 `?tools` 顯示場景與設定工具。

## 深淺色

- 右上角太陽／月亮鈕切換；預設跟系統，切換過就記住（localStorage `energy-theme`）；切換時整頁交叉淡化約 0.5 秒（View Transitions，減少動態時直接切）
- 淺色時登入鈕停用為中性灰，兩欄填好才變藍
- 主色藍（`#1a66f0`）；深色時控制項用調亮的藍，淺色時直接用主色
- 背景：淺色把深色畫面的光換算成淺底上的深藍線（`renderer.js` 的 `toTheme`），線路畫布反相後疊加

## 登入行為

- 頁面標題（h1）是系統名稱；卡片內用 h2
- 帳號、密碼都填好才可按登入；送出中顯示載入並停用
- 錯誤「帳號或密碼錯誤」放卡片最上方、讀屏立即念出；保留帳號、清空密碼、焦點回密碼欄
- 連續失敗 5 次鎖定：「帳號已鎖定，請聯絡管理員。」，不顯示倒數或剩餘次數
- autocomplete、Enter 送出、只有一個主要按鈕、不放導覽

## 工程師導入清單

整個資料夾是純 HTML／CSS／JS，不需框架，直接用畫面就一模一樣。下列是原型裡的示範邏輯，上線前要換掉。

**必改**

- [ ] **登入驗證**：`app.js` 的 `#login` 送出處，刪掉 `wait(450)` 與寫死的示範帳密，改呼叫登入 API；成功才呼叫 `enter()`，失敗沿用現有錯誤訊息
- [ ] **帳號鎖定**：改由後端判斷；前端的 `attempts` 只是示範，重新整理就歸零。收到鎖定回應時顯示「帳號已鎖定，請聯絡管理員。」
- [ ] **忘記密碼**：`#recovery` 送出處改呼叫寄信 API，並拿掉訊息裡的「示範：」
- [ ] **登入後去向**：原型會進入戰情室示範（`#workspace`）。改成轉到系統首頁，並刪除 `#workspace`、`amoebic.generated.css`；不要進場動畫的話，`flow-journey.js` 也可刪

**依需求決定**

- [ ] **記住帳號**：存在 localStorage `energy-account`，依資安政策保留或移除
- [ ] **設計工具**：場景切換、主色等只在網址加 `?tools` 時出現，正式環境可刪 `.scene-switch`、`.settings`

**放進現有系統**

- [ ] 建議做成獨立的登入頁（或獨立路由），登入成功再轉進主系統；不建議拆進 Angular／Vue／React 元件，JS 是依序載入的全域 script（`locale` → `circuit-board` → `beam-gate` → `renderer` → `flow-journey` → `app`）

**驗收**

- [ ] `node verify.cjs`、`node verify-flow.cjs` 通過
- [ ] 深淺色、減少動態、無 WebGL 時的替代畫面都正常

## 檔案

| 檔案 | 內容 |
|---|---|
| `renderer.js`、`beam-gate.js`、`circuit-board.js`、`flow-journey.js` | WebGL 背景（能流、電路、卡片光帶） |
| `app.js`、`locale.js` | 登入流程、語言切換（繁中／英／日） |
| `amoebic.generated.css` | 戰情室樣式，由 `node tools/build-amoebic.cjs` 從本 repo 的 tokens＋styles 產生 |
| `verify.cjs`、`verify-flow.cjs` | 行為檢查（`npm i --no-save jsdom` 後 `node verify.cjs`） |

減少動態、強制色彩、無 WebGL 時都有替代畫面。
