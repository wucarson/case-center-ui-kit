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
樣式都讀 CSS 變數（沒設時用內建預設值），在 `:root` 或元件外層改值即可，不要覆寫元件 class。從元件牆下載的自訂外觀套件已鎖定，不能這樣改（見下方「下載包的外觀鎖定」）。自己的版面要用同一套變數時，另外引入 `@wucarson/amoebic-tokens/tokens.css`。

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
npx amoebic missing            # 列出元件草稿（套件沒有的元件）
```

| 規則 | 抓什麼 |
|---|---|
| `hand-made` | 原生 `<button>`、`<select>`、`<table>`、`<input type=checkbox…>`、`role="switch…"` 等，套件已有對應元件；依內容建議（例：`<select>` 3 個選項 → RadioGroup、超過 5 個 → Combo、同一組勾選框 → CheckboxList） |
| `hard-coded` | 寫死的色碼、圓角、陰影；完全等於 token 時給 token 名稱（可 `--fix`），相近時列出最接近的。token 依專案實際裝的 tokens.css，加上專案自己在 `:root` 改的值 |
| `class-override` | 專案樣式覆寫元件 class（只改位置大小的 `width`、`margin`、`flex`… 不算） |
| `markup` | 自己用套件 class 拼的結構不符 `contracts/*.json`：標籤、class、必要屬性、`.on` 與 `aria-*` 同步 |
| `a11y-name` | 開關、勾選、只有圖示的按鈕、必填 `label` 的元件沒有讀屏名稱 |
| `pattern`（警告） | 單選／勾選清單／日期放 `FormField` 沒加 `group`；表格儲存格塞 HTML 字串 |
| `imports` | 元件樣式、tokens.css 沒引入或重複引入；用到的套件沒列在 package.json |
| `appearance` | 只在下載包啟用：改了套件的 token、`data-ui` 等風格屬性、套件樣式檔 |
| `custom` | 元件草稿 `amoebic-custom/*.json` 寫不完整：缺欄位、沒寫 `considered`、用到套件的 class、與套件元件同名 |

- 輸出一行一個問題，同檔案同問題合併成一行，`→` 後面是修法。結束代碼：0 沒有錯誤、1 無法執行、2 有錯誤。
- 例外：在那一行或上一行寫 `// amoebic-ignore <規則>: 原因`（CSS 用 `/* */`、HTML 用 `<!-- -->`），原因必填；整個檔案用 `amoebic-ignore-file`。`--report-unused-ignores` 列出沒擋到問題的例外。
- 不檢查：`node_modules`、`dist` 等輸出資料夾，`*.generated.*`、`*.spec.*`、`*.test.*`、`*.stories.*`、`*.min.*`。
- 其他參數：`--json`（給程式讀）。

## 套件沒有的元件：草稿 → 回報 → 確認
1. 專案根目錄寫 `amoebic-custom/<名稱>.json`，格式同 `contracts/*.json`（不需要 `tier`），多寫 `considered`：考慮過哪些套件元件、為什麼不適合。
2. 照草稿做元件：class 用專案前綴（`x-`），狀態 class 沿用 `.on`、`.open`、`.dis`、`.bad`。`check` 會用草稿檢查結構、狀態同步、讀屏名稱；草稿的 class 不算覆寫元件、也不算手刻。
3. `npx amoebic missing` 列出草稿：用途、考慮過的元件、用在幾處。
4. 使用者確認要提需求後，`npx amoebic missing --issue <名稱>` 印出 GitHub issue 內文（只含草稿內容，不含路徑與專案名稱），看過再送出。收進元件牆後才會變成套件元件。

## 下載包的外觀鎖定
元件牆下載的套件在 `appearance.json` 記下載時的外觀；有這個檔且 `locked: true` 時，`appearance` 規則會擋下改外觀的寫法。一般 npm 安裝沒有這個檔，照舊可以改 token。

```json
{ "schemaVersion": 1, "locked": true, "source": "元件展示牆下載", "exportedAt": "2026-12-04",
  "attributes": { "data-ui": "flat" },
  "sha256": { "components.css": "<sha256>", "tokens.css": "<sha256>" } }
```

| 欄位 | 說明 |
|---|---|
| `attributes` | 下載時 `<html>` 上的風格屬性；專案的 `<html>` 要一樣，JS 不能改成別的值。深色模式 `data-theme` 不要放進來 |
| `sha256` | 套件樣式檔的雜湊；`tokens.css` 指 `@wucarson/amoebic-tokens/tokens.css`，其他檔名指 `@wucarson/amoebic-styles/` 下的檔案 |

- 會擋：在 `:root`／`html`／`body`／`[data-theme]` 或用寫死的值重新定義套件 token；`setProperty('--token')`；改 `data-ui`、`data-density`、`data-tabs`、`data-ic`；`<html>` 少了鎖定的屬性；套件樣式檔被改過。
- 不擋：只用 `var()` 的局部覆寫（`.danger-zone { --state-checked: var(--color-danger) }`）、專案自己新增的變數。
- 檢查時 token 也只用下載包的值，不算專案自己改的。

**給下載功能（portable）的對接**：
- 瀏覽器組下載包時，在 `packages/styles/appearance.json` 寫入上面的格式；`sha256` 用最後寫進 ZIP 的 `components.css`、`tokens.css` 內容計算。
- 鎖定的風格屬性直接寫在入口 `index.html` 的 `<html>` 上；動態設定屬性的程式（例：`theme/theme.js`）改名 `*.generated.js`，或只設定固定值。
- `tools/portable.mjs` 收集檔案時要包含 `.mjs`（`bin/amoebic.mjs`、`check/*.mjs`），ZIP 裡 styles 的 `package.json` 保留 `bin`、`files`。

## 內容
| 檔案 | 內容 |
|---|---|
| `components.css` | 全部元件樣式（含預設 token、深色模式、動畫） |
| `contracts/*.json` | 每個元件的規格：結構、狀態、鍵盤、可調 token、表單值（[schema](contracts/contract.schema.json)） |
| `COMPONENTS.md` | 每個元件的說明、HTML 結構、參數 |
| `bin/`、`check/` | `npx amoebic` 專案檢查（`check/index.json` 由規格檔產生；token、元件 class 檢查時讀實際安裝的檔案） |
| `appearance.json` | 只有下載包有：鎖定的外觀 |
