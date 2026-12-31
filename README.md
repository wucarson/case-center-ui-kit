# Amoebic UI

元件、顏色、狀態與動態整理成單一 HTML 頁面（元件展示牆），並打包成 React／Vue／Angular 套件。新元件的樣式一律以這面展示牆為準。

## 使用方式

直接用瀏覽器開啟 `index.html`，不需要安裝或建置。

## 內容

- 41 組元件：按鈕、列表項目、分段切換、頁籤、詳情頁籤、下拉選單、多選下拉、搜尋、表單欄位、勾選、單選、開關、拖移排序、操作選單、對話框、說明氣泡、空狀態、徽章、提示框、通知、Toast、日期／時間選擇、上傳、分頁、頭像、骨架屏、圖表等
- 繁中、英、日、泰、德五種語言，外文版另有短字與欄寬調整，避免跑版
- 元件詳細頁：點卡片進入，含互動示範（可單獨暫停；按鈕、表單欄位暫停後可直接操作）、使用時機、禁止使用、無障礙、repo 對應；每個元件有自己的網址（例如 `#form-field`），可複製連結分享
- 按鈕、表單欄位另有「規格」頁籤（`#button/specs`）：變體預覽／程式碼、狀態對照、參數表
- 搜尋：⌘K／Ctrl+K 或 `/`，可用中文、英文、程式名稱找元件
- 版型：外框、清單頁、詳情頁、表單頁、儀表板、錯誤頁六種整頁排法（分類「版型」），詳細頁列出區域、規則、驗收清單與骨架程式碼（例如 `#list-page`）
- 字型七級：display、headline、title、body、label、caption、numeric；標題中間級距：heading-sm 16px（卡片）、heading-md 20px（區塊、重點數值）、heading-lg 24px（頁面）
- 淺色／深色主題、多國語言切換
- 自訂面板（基本／進階／顯示）：調整風格、字型、主色、圓角、動畫，並匯出 `case-center.css`

## 套件

展示牆的元件與圖示打包成 7 個 npm 套件，統稱 **Amoebic UI**，React、Vue、Angular 專案直接安裝使用。外觀以展示牆為準，用逐像素比對驗證一致。

| 套件 | 內容 |
| --- | --- |
| `@wucarson/amoebic-styles` | 元件樣式（含預設 token），三個框架都要引入 |
| `@wucarson/amoebic-tokens` | 設計 token：TS 物件與 CSS 變數（圖表、行內樣式用） |
| `@wucarson/amoebic-core` | 共用邏輯（class、aria、鍵盤規則、圖示），不依賴框架；框架套件會自動帶入 |
| `@wucarson/amoebic-react` | React 18 以上 |
| `@wucarson/amoebic-vue` | Vue 3.3 以上 |
| `@wucarson/amoebic-angular` | Angular 22（standalone 元件，屬性選擇器 `<button ccButton>`） |
| `@wucarson/amoebic-icons` | 4,031 個圖示，React／Vue／Angular 共用（見下方「Amoebic Icons」） |

> 0.3.0 起由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變；舊套件停在 0.2.0，不再更新。

### 環境需求

| 項目 | 版本 |
| --- | --- |
| Node.js | 22 以上（CI 以 22 驗證） |
| React | 18 以上（含 react-dom） |
| Vue | 3.3 以上 |
| Angular | 22（core、common、forms、platform-browser） |

### 安裝

套件發佈在 GitHub Packages，下載要用 GitHub token（套件公開，任何 GitHub 帳號都能自己產生，不用跟維護者申請）。

1. **產生 token**：GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token，只勾 `read:packages`。
2. **設環境變數** `GITHUB_TOKEN`（設完重開終端機）：
   ```sh
   setx GITHUB_TOKEN "ghp_你的token"                         # Windows
   echo 'export GITHUB_TOKEN=ghp_你的token' >> ~/.zshrc      # macOS
   ```
3. **加 `.npmrc`**：把本 repo 的 [`.npmrc.example`](.npmrc.example) 複製到專案根目錄，改名 `.npmrc`。
4. **安裝**：
   ```sh
   npm i @wucarson/amoebic-react @wucarson/amoebic-styles @wucarson/amoebic-tokens   # Vue、Angular 換第一個
   ```

CI 也一樣：`actions/setup-node` 設 `registry-url: https://npm.pkg.github.com`、`scope: '@wucarson'`，並把 `NODE_AUTH_TOKEN` 設為有 `read:packages` 的 token。

#### 安裝常見錯誤

| 訊息 | 原因 | 處理 |
| --- | --- | --- |
| `401 Unauthorized` | 沒帶到 token，或 token 過期 | 確認 `GITHUB_TOKEN` 有值（Windows：`echo %GITHUB_TOKEN%`；macOS：`echo $GITHUB_TOKEN`）；過期就重新產生 |
| `403 Forbidden` | token 沒勾 `read:packages` | 重新產生 token，勾 `read:packages` |
| `404 Not Found`（網址是 registry.npmjs.org） | 沒讀到 `.npmrc`，跑去公開 npm 找 | `.npmrc` 要放專案根目錄（和 `package.json` 同層），檔名不能有 `.example` |
| `ERESOLVE`（peer dependency） | 框架版本不符 | 對照上方「環境需求」，Angular 必須是 22 |
| 元件沒有樣式 | 沒引入 CSS | 見下方「使用」的 CSS 引入 |

### 使用

```ts
// React
import '@wucarson/amoebic-styles/components.css';
import { Button, DataTable } from '@wucarson/amoebic-react';

// Vue
import '@wucarson/amoebic-styles/components.css';
import { Button, DataTable } from '@wucarson/amoebic-vue';
```

```css
/* Angular：styles.css */
@import '@wucarson/amoebic-styles';
```

```ts
// Angular：元件裡
import { Button, DataTable } from '@wucarson/amoebic-angular';
@Component({ imports: [Button, DataTable], template: `<button ccButton variant="outline">取消</button>` })
```

### 改外觀

樣式都讀 CSS 變數，改 token 就好，不要覆寫元件 class：

```css
:root {
  --color-primary: #7c3aed;       /* 主色 */
  --state-selected-bg: #f3e8ff;   /* 所有元件的選中底色 */
  --control-height-md: 36px;      /* 欄位高度 */
}
```

可調的 token 列在各元件規格檔的 `properties`。

### 版型

整頁怎麼排有六種版型，規格在 [`layouts/`](layouts/)（隨 `@wucarson/amoebic-styles` 發佈到 `layouts/`）：外框（shell）、清單頁（list-page）、詳情頁（detail-page）、表單頁（form-page）、儀表板（dashboard）、錯誤頁（error-page，404、403、500、維護中、離線）。外框與區域用 components.css 的 `.ly-*` class，間距用 `--layout-gutter`、`--layout-gap`、`--layout-max`：

```html
<div class="ly-page" data-layout="list-page">
  <header class="ly-head"><h1>案件</h1><div class="ly-tools"><!-- 主要按鈕 --></div></header>
  <div class="ly-filters"><!-- TagSearch、FilterChips --></div>
  <section class="ly-body"><!-- DataTable＋Pagination；一列一則訊息改用 ListItem --></section>
</div>
```

- 專案狀態：`npx amoebic info`（框架、套件版本、引入、skill 是否和套件一致、已用元件與版型；`--json` 給工具用）
- 新頁面：`npx amoebic explain 清單頁`（十行內：區域、必守規則、改法、窄螢幕）
- 既有頁面：`npx amoebic layout [路徑]` 判斷每頁是哪種版型、列出不符的規則；`--review` 列人工驗收項目，`--json` 給工具用。只報告、不擋建置。
- 實際量版面：`npx amoebic measure <網址…>` 用 Chrome 在 1920／1440／1024／900／768／390 打開頁面，量外框切齊、文字對齊、同列同高、內外圓角、同層同樣式、陰影裁切、手機抽屜能否關閉；只出報告與改法，`--strict` 有問題時結束代碼 2（CI 用），找不到 Chrome 時設 `CHROME=<執行檔>`。
- 範例：三個示範專案的 `src/pages/`，開 `?page=list-page`（或 `detail-page`、`form-page`、`dashboard`）
- 積木：區域裡怎麼排用排列積木（`.ly-stack`、`.ly-row`、`.ly-grid`、`.ly-panel`、`.ly-panel-head`，間距 `data-gap`）；常見組合（篩選列、卡片頁首、區塊標題＋動作、表單操作列、表格批次列）照 `blocks/*.json` 的固定拼法。`npx amoebic explain 篩選列 --code` 印出專案框架的範例；範例頁 `?page=blocks`

### 給 AI

讓 AI 直接用套件元件、不要重刻：

- AI skill 隨 `@wucarson/amoebic-styles` 發佈：專案執行 `npx skills sync -y`（[skills](https://github.com/vercel-labs/skills) 工具；只給 Claude Code 用加 `-a claude-code`），會把 [`skills/amoebic-ui/`](skills/amoebic-ui/SKILL.md) 連結到 `.claude/skills/` 等資料夾，套件升級時跟著更新。想每次安裝後自動同步，在 `package.json` 的 `prepare` 加 `skills sync -y`
- 不用 skill 的工具：把 [`templates/AGENTS.md`](templates/AGENTS.md) 複製到專案根目錄
- 套件內附 `AI.md`（規則、積木、元件清單、什麼時候改用別的元件）；`@wucarson/amoebic-styles` 內附規格檔 `contracts/`、`blocks/` 與 `COMPONENTS.md`
- 網站根目錄有 [`llms.txt`](https://wucarson.github.io/case-center-ui-kit/llms.txt)

這些檔案由 `tools/ai-docs.mjs` 從規格檔與套件原始碼產生（`npm run build:packages` 會先跑）。

### 表單

會產生值的元件（文字欄位、下拉、多選、日期、期間、時間、勾選、單選、開關、分段切換、標籤搜尋）直接接框架的表單。值的型別寫在各元件的契約（`contracts/*.json` 的 `form`）：開／關用 `checked`，其餘用 `value`。

```html
<!-- Angular：formControlName、formControl、ngModel 都可以 -->
<form [formGroup]="form">
  <div ccFormField label="工單名稱"><input ccFieldControl formControlName="title" /></div>
  <div ccFormField label="工作類型"><div ccCombo formControlName="kind" [items]="kinds" label="工作類型"></div></div>
  <div ccSwitch formControlName="remind" label="到期前提醒"></div>
</form>
```

- `disable()`：元件不能操作；欄位外框、勾選、單選、開關顯示停用樣式
- 驗證不通過且碰過（touched）：欄位外框、下拉自動顯示錯誤樣式；錯誤文字用欄位的 `error` 給
- 欄位外框裡的控制項有 `Validators.required` 時，自動加必填星號
- 勾選必填用 `Validators.requiredTrue`
- 原本的 `[(value)]`、`[(checked)]` 寫法照常可用

```html
<!-- Vue：標準 v-model；停用用 disabled，碰過用 @blur（例：VeeValidate 的 handleBlur） -->
<TextField v-model="form.title" label="工單名稱" :error="errors.title" @blur="touch('title')" />
<Combo v-model="form.kind" :items="kinds" label="工作類型" :disabled="locked" />
<Switch v-model="form.remind" label="到期前提醒" />
```

- 原本的 `v-model:value`、`v-model:checked` 照常可用

```tsx
// React：受控（value＋onChange）或非受控（defaultValue＋name）；name 會輸出隱藏欄位，原生 <form> 送得出去
<form action="/save">
  <TextField name="title" label="工單名稱" defaultValue="設備巡檢" />
  <Combo name="kind" items={kinds} label="工作類型" defaultValue="巡檢" />
  <Switch name="remind" label="到期前提醒" defaultChecked />
</form>

// React Hook Form：用 Controller，field 直接展開（value、onChange、onBlur、name、ref 都對得上）
<Controller name="kind" control={control} render={({ field }) => <Combo {...field} items={kinds} label="工作類型" />} />
```

- `ref` 指向可聚焦的元素（錯誤時自動聚焦）；`onBlur` 在焦點離開整個元件時呼叫

### 開發

```sh
npm install                # 根目錄，一次裝好全部（npm workspaces）
npm run build:packages     # 建置 6 個元件套件（圖示：npm run icons:build）
npm run build:apps         # 建置三個展示頁（比對工具截圖用）
npm run pack:check         # 安裝測試：打包後裝進全新專案，檢查載入與 React／Vue／Angular 型別
node tools/spec-pages.mjs  # 規格頁有沒有照規範（docs/spec-page.md）；新元件沒照就不通過
cd tools && node export.mjs          # 展示牆改了之後：匯出樣式、token、比對樣本到套件
cd tools && node compare.mjs react   # 逐像素比對（react｜vue｜angular）
cd tools && node form-check.mjs react     # 表單整合（react｜vue｜angular）：綁定、改值、寫入、停用、碰過、重設、送出
cd tools && node live-check.mjs react     # 戰情室元件操作：篩選、方向鍵、確認後焦點、新告警不跳動、自動更新狀態
cd tools && node sound-check.mjs react    # 音效與帳號選單操作：何時響、設定記憶、多分頁、焦點、手機面板
```

新增元件的規格頁照 [`docs/spec-page.md`](docs/spec-page.md) 做。

### 更新紀錄

- **改到元件**（樣式、狀態、動態、標記、aria）：一律 `npm run changeset` 加一筆。各套件的 `CHANGELOG.md` 就是案管中心網站要同步的清單，以 `packages/styles/CHANGELOG.md` 為主
- **只改展示**（轉場、天氣卡、卡片滑過、外觀面板、詳細頁、搜尋）：不加 changeset，寫在 commit 訊息即可

## 檔案

| 路徑 | 說明 |
| --- | --- |
| `index.html` | 展示牆本體，CSS 與 JS 都在檔案內 |
| `packages/` | 7 個套件的原始碼（含 icons） |
| `apps/` | 三個框架的展示頁與共用測試案例（`apps/shared`） |
| `contracts/` | JSON 契約：每個元件的標籤、class、aria、鍵盤、狀態、可調 token |
| `skills/`、`templates/`、`llms.txt` | 給 AI 的 skill、AGENTS.md 範本、不支援瀏覽器的靜態錯誤頁範本、網站索引 |
| `release-summaries.json` | 面向 PM 與工程師的版本標題、摘要與重點；新增版本時補上，避免把工程細節塞進摘要 |
| `releases.json` | 網站版本與更新紀錄；由 `tools/releases.mjs` 合併摘要及各套件完整 CHANGELOG 原文（`npm run build:packages` 會跟著更新），請勿直接編輯 |
| `tools/` | 匯出、像素比對、契約檢查、安裝測試 |

## 備註

- 畫面上的人名、案件、數字都是虛構的示範資料。
- 外部資源只有 Google Fonts 與 cdnjs 上的 JSZip（匯出用）。

## Amoebic Icons 圖示工具箱

4,031 個共用圖示（46 個專屬造型與 3,985 個 PulsoIcon 開源圖示），支援 React 18+、Vue 3.5+、Angular 22+，提供動態與 Outline／Filled／Duotone；不支援填色的圖示保留原造型。

- [展示牆圖示頁](https://wucarson.github.io/case-center-ui-kit/#/icons)：完整圖示庫直接整合原頁，共用外觀設定；支援中文與英文搜尋、12 類分類、動態預覽、複製程式碼及 SVG／PNG 下載。
- [工程師懶人包](./packages/icons/README.md)：安裝指令、三框架範例、效能與無障礙規則。
- [100 項情境對照](./icons/coverage.html)：候選圖示盤點；實際 80% 覆蓋率仍須依目標系統需求驗收。

本機預覽：`npm run icons:preview`，開啟 `http://127.0.0.1:8774/#/icons`。重建：`npm run icons:install` 後執行 `npm run icons:build`。安裝：`npm i @wucarson/amoebic-icons`（設定同其他套件）；不想設定 token 也可改裝網站上的 TGZ。
