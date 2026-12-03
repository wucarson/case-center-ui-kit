# @wucarson/amoebic-styles

Amoebic UI 的元件樣式，React、Vue、Angular 共用；框架套件會自動帶入，入口引入一次即可。

```ts
import '@wucarson/amoebic-styles/components.css';
```
```css
/* Angular：styles.css */
@import '@wucarson/amoebic-styles';
```

## 改外觀：改 token
樣式都讀 CSS 變數（沒設時用內建預設值），在 `:root` 或元件外層改值即可，不要覆寫元件 class。自己的版面要用同一套變數時，另外引入 `@wucarson/amoebic-tokens/tokens.css`。

```css
:root {
  --color-primary: #7c3aed;          /* 主色 */
  --radius-control: 8px;             /* 輸入框、按鈕圓角 */
  --state-selected-bg: #f3e8ff;      /* 所有元件的選中底色 */
  --control-height-md: 36px;         /* 欄位高度 */
}
```

## 內容
| 檔案 | 內容 |
|---|---|
| `components.css` | 全部元件樣式（含預設 token、深色模式、動畫） |
| `contracts/*.json` | 每個元件的規格：結構、狀態、鍵盤、可調 token、表單值（[schema](contracts/contract.schema.json)） |
| `COMPONENTS.md` | 每個元件的說明、HTML 結構、參數 |
