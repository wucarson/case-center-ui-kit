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

## 專案檢查：`npx amoebic check`
檢查專案有沒有照規則用套件。純 Node（18 以上），不開瀏覽器、不需建置、沒有相依套件；一千多個檔案約 0.7 秒，有快取約 0.1 秒。

```sh
npx amoebic check              # 整個專案
npx amoebic check --changed    # 只列 git 有改動的檔案（AI 改完程式後用這個）
npx amoebic check --fix        # 寫死的值完全等於 token 時自動換
npx amoebic explain Switch     # 規則或元件的重點說明（十行內）
```

| 規則 | 抓什麼 |
|---|---|
| `hand-made` | 原生 `<button>`、`<select>`、`<table>`、`<input type=checkbox…>`、`role="switch…"` 等，套件已有對應元件；依內容建議（例：`<select>` 3 個選項 → RadioGroup、超過 5 個 → Combo、同一組勾選框 → CheckboxList） |
| `hard-coded` | 寫死的色碼、圓角、陰影；完全等於 token 時給 token 名稱（可 `--fix`），相近時列出最接近的 |
| `class-override` | 專案樣式覆寫元件 class（只改位置大小的 `width`、`margin`、`flex`… 不算） |
| `markup` | 自己用套件 class 拼的結構不符 `contracts/*.json`：標籤、class、必要屬性、`.on` 與 `aria-*` 同步 |
| `a11y-name` | 開關、勾選、只有圖示的按鈕、必填 `label` 的元件沒有讀屏名稱 |
| `pattern`（警告） | 單選／勾選清單／日期放 `FormField` 沒加 `group`；表格儲存格塞 HTML 字串 |
| `imports` | 元件樣式、tokens.css 沒引入或重複引入；用到的套件沒列在 package.json |

- 輸出一行一個問題，同檔案同問題合併成一行，`→` 後面是修法。結束代碼：0 沒有錯誤、1 無法執行、2 有錯誤。
- 例外：在那一行或上一行寫 `// amoebic-ignore <規則>: 原因`（CSS 用 `/* */`、HTML 用 `<!-- -->`），原因必填；整個檔案用 `amoebic-ignore-file`。`--report-unused-ignores` 列出沒擋到問題的例外。
- 不檢查：`node_modules`、`dist` 等輸出資料夾，`*.generated.*`、`*.spec.*`、`*.test.*`、`*.stories.*`、`*.min.*`。
- 其他參數：`--json`（給程式讀）。

## 內容
| 檔案 | 內容 |
|---|---|
| `components.css` | 全部元件樣式（含預設 token、深色模式、動畫） |
| `contracts/*.json` | 每個元件的規格：結構、狀態、鍵盤、可調 token、表單值（[schema](contracts/contract.schema.json)） |
| `COMPONENTS.md` | 每個元件的說明、HTML 結構、參數 |
| `bin/`、`check/` | `npx amoebic` 專案檢查（`check/index.json` 由規格檔、token、元件樣式產生） |
