# 登入頁原型：能流（auth-energy）

登入頁的視覺方向參考：置中液態玻璃卡片＋WebGL 抽象能源背景，登入成功後轉場進入戰情室示範。
標準版型請照 `layouts/auth-page.json`（auth-page）；這裡只示範視覺與互動，不是可直接套用的元件。

## 開啟

```bash
node serve.cjs            # http://127.0.0.1:4318/?scene=flow
```

示範帳號：`energy`／`demo1234`。網址加 `?tools` 顯示場景與設定工具。

## 與 auth-page 規格一致的地方

- 頁面標題（h1）是系統名稱；卡片內用 h2
- 帳號、密碼都填好才可按登入；送出中顯示載入並停用
- 錯誤「帳號或密碼錯誤」放卡片最上方、讀屏立即念出；保留帳號、清空密碼、焦點回密碼欄
- 連續失敗 5 次鎖定：「帳號已鎖定，請聯絡管理員。」，不顯示倒數或剩餘次數
- autocomplete、Enter 送出、只有一個主要按鈕、不放導覽

## 檔案

| 檔案 | 內容 |
|---|---|
| `renderer.js`、`beam-gate.js`、`circuit-board.js`、`flow-journey.js` | WebGL 背景（能流、電路、卡片光帶） |
| `app.js`、`locale.js` | 登入流程、語言切換（繁中／英／日） |
| `amoebic.generated.css` | 戰情室樣式，由 `node tools/build-amoebic.cjs` 從本 repo 的 tokens＋styles 產生 |
| `verify.cjs`、`verify-flow.cjs` | 行為檢查（`npm i --no-save jsdom` 後 `node verify.cjs`） |

減少動態、強制色彩、無 WebGL 時都有替代畫面。
