# 電力潮流圖下載包驗證

2026-12-07。從本機元件牆的電力潮流詳情頁，使用「分享 → 下載所有格式」實際下載標準、扁平、Swiss 三個 ZIP。

## 驗證結果

- React、Vue 的 COMPONENTS.md 均包含五個 `data-form="filled"` SVG，使用鏤空細節及 `data-ic-preserve`。
- 圖示桌面 20px、窄版 18px；hover 背景、邊框、圖示及位移使用 180ms 過渡，遵循動態倍率與減少動態效果規則。
- 自訂橘色主色的淺色 `#ea580c`、深色 `#fc8557`，以及警示／危險色均保留在包內。
- 扁平、Swiss 的卡片有 1px 實體邊框，畫布與卡片底色分開，且無投影、無上浮。
- Swiss 的畫布、設備、圖示底座、標籤與提示框透過匯出 token 保留 0px 直角。
- 僅使用 ZIP 裡的 HTML 與 CSS 獨立渲染：React／Vue × 三風格 × 深淺色，共 12 組通過。
- 實際 hover 確認邊框為下載包主色、淡底生效、過渡為 180ms；不依賴展示牆專用樣式。

## 修正的匯出缺口

1. 詳情頁會把目前元件搬出 `#wall`；原匯出只查主牆直接子元素，可能漏掉正在檢視的元件。現在依元件目錄取得節點。
2. Swiss 原以展示牆全域規則強制直角，匯出後回到 4px。現在以 `--pf-radius` 明確攜帶直角設定。

## 重跑檢查

先從元件牆詳情頁下載並解壓所需風格的 ZIP，再執行：

```sh
node tools/check-power-flow-export.mjs /path/to/standard /path/to/flat /path/to/swiss
```

該工具直接檢查下載檔的 Filled SVG、尺寸、動態、主色／狀態色及風格 token。畫面與 hover 應另以瀏覽器檢查。

本次驗證範圍是現有 React／Vue 規格包的 HTML 與共用 CSS；電力潮流仍屬提案圖表，未新增三框架正式 PowerFlow API。Angular 分享項目沿用原本的案管樣式覆寫檔。
