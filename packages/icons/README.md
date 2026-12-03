# Amoebic Icons 工程師懶人包

能源監控與專案管理共用的 SVG 圖示工具箱。保留 46 個「案卷與流轉」專屬造型，整合 PulsoIcon 6.2.1 的領域適用圖示與逐圖形動畫。數量與分類由 `provenance.json`、`catalog` 產生，品牌商標圖示不納入。

圖示展示直接整合於元件展示牆的 `#/icons`，共用深淺色、主色、字型、圓角、密度與動態偏好。舊 `/icons/` 網址會導向同一頁。

## 1. 安裝

套件發佈在 GitHub Packages，跟其他 Amoebic 套件相同：專案根目錄放 `.npmrc`（見 repo 的 `.npmrc.example`），環境變數 `GITHUB_TOKEN` 要有 `read:packages`。

```sh
npm i @wucarson/amoebic-icons
```

不想設定 token：改裝網站上的安裝檔 `npm i https://wucarson.github.io/case-center-ui-kit/icons/downloads/amoebic-icons-0.3.0.tgz`。

React 18+、Vue 3.5+、Angular 22+；使用 ESM；不需引入 UI Kit 的 CSS。

## 2. 選框架

React：

```tsx
import { AmoebicIcon } from '@wucarson/amoebic-icons/react';
import { BatteryCharging } from '@wucarson/amoebic-icons/icons/battery-charging';

export function StorageStatus() {
  return <button type="button"><AmoebicIcon icon={BatteryCharging} size={24} /> 儲能狀態</button>;
}
```

Vue：

```vue
<script setup lang="ts">
import { AmoebicIcon } from '@wucarson/amoebic-icons/vue';
import { BatteryCharging } from '@wucarson/amoebic-icons/icons/battery-charging';
</script>
<template>
  <button type="button"><AmoebicIcon :icon="BatteryCharging" :size="24" /> 儲能狀態</button>
</template>
```

Angular：

```ts
import { Component } from '@angular/core';
import { AmoebicIcon } from '@wucarson/amoebic-icons/angular';
import { BatteryCharging } from '@wucarson/amoebic-icons/icons/battery-charging';

@Component({
  selector: 'app-storage',
  imports: [AmoebicIcon],
  template: `<button type="button"><amoebic-icon [icon]="battery" [size]="24" /> 儲能狀態</button>`,
})
export class StorageStatus { readonly battery = BatteryCharging; }
```

## 3. 共用規則

| 屬性 | 預設 | 用途 |
| --- | --- | --- |
| `icon` | 必填 | 單個圖示資料；三框架共用 |
| `variant` | `outline` | `outline`／`filled`／`duotone` |
| `size` | `24` | 16、20、24、32 等像素尺寸 |
| `strokeWidth` | `1.8` | 24×24 座標下的線寬 |
| `color` | `currentColor` | 跟隨文字色彩 |
| `animated` | `true` | 關閉時保持靜態 |
| `autoAnimated` | `true` | 最近按鈕／連結的滑過、聚焦觸發 |
| `play` | 未設定 | `true` 播放一次；`false` 回到靜止 |
| `label` | 未設定 | 提供時變成有名稱的 `role="img"`；否則對讀屏隱藏 |

不支援 Filled／Duotone 的圖示會保留 Outline。不是把所有路徑硬填色；支援範圍可從 `supportedVariants(icon)` 或圖示詳情查詢。Duotone 使用 18% 底色與清楚輪廓，沒有重複描邊。所有框架使用相同 `makeFrame`，SVG 下載也是相同造型。

動畫按操作觸發，不自動無限循環；遵循 `prefers-reduced-motion`，離開元件會移除監聽與停止動畫。Motion 在第一次觸發時才載入。電流、電量、告警程度等真實資訊仍需文字或數值，不能靠裝飾動畫推算。

## 4. 效能與可及性

- **正式畫面**：單圖示匯入，讓打包工具移除沒用的資料。不要在一般頁面匯入整個 `catalog` 或 PulsoIcon `/all`。
- **圖示挑選器**：`@wucarson/amoebic-icons/catalog` 提供 `CATALOG` 與 `loadIcon(key)`，刻意載入全部名稱與延遲載入表，應放在獨立 route/chunk。展示網站將 4,031 個圖示分成 10 頁，列表每頁最多掛載 404 個圖示；動畫引擎只在互動時載入。尺寸與線寬可即時調整，詳情的預覽尺寸與匯出尺寸分開設定。
- **只有圖示的按鈕**：`<button aria-label="刪除案件">…</button>`。旁邊有文字時圖示不需要重複 label。
- **SSR**：React／Vue 輸出靜態 SVG；動態只在掛載後初始化。Angular 使用 Partial Ivy 格式，該元件跳過 hydration 後重建 SVG。多個 Vue app 同頁時設定不同的 `app.config.idPrefix`。
- **不接受使用者 SVG**：元件的 `icon` 應來自本套件受信任資料；不要將 API 回傳任意內容直接當作圖示。

## 5. 80% 領域覆蓋怎麼驗收

`coverage.json` 整理能源監控 50 項、專案管理 50 項的候選圖示。每項都檢查 key 是否存在；這只能證明「有候選圖示」，不是實際介面的涵蓋率。請由產品與工程師對照真實系統需求，標記「可直接使用／需調整／缺少」，以可直接使用的必要情境數除以必要情境總數，確認是否達到 80%。

## 6. 維護與來源

```sh
npm ci
npm run build
npm test
npm run site
npm run pack:check
```

`tools/generate.mjs` 使用固定 `pulsoicon-core@6.2.1` 與 Repo 中的 `design/masters.json` 產生圖示模組與中文分類；`tools/coverage.mjs` 產生需求對照。更新來源後必須重跑產生、建置與驗證；不要手改產生檔。新套件獨立於既有 `amoebic-react/vue/angular` 的 `Icon`，不改既有系統的預設造型。

來源：[PulsoIcon-Package](https://github.com/CityPulso/PulsoIcon-Package)，固定檢視 commit `23eb9bed3173e3b19e60b680b47967b4665c9072`。來源的 ISC 與各上游授權完整保留於 `THIRD_PARTY_NOTICES`。將該文件隨應用程式散布；整合不代表這些開源造型是 Amoebic 原創。

## 7. 商用授權與來源

### 這套圖示的來源

- **46 個 Amoebic 客製造型**：依案管中心需求繪製、重繪及調整。
- **3,985 個 PulsoIcon 開源圖示**：採用 PulsoIcon 6.2.1 的造型與動畫資料，並包含其上游圖示來源。
- **動態引擎與依賴**：PulsoIcon、Motion、Framer Motion、motion-dom、motion-utils 與 tslib；實際版本、授權及原文檔案對照位於 `LICENSES.json`。

這是「Amoebic 客製圖示＋開源整合套件」，不能標示為 4,031 個全原創圖示。

### 哪些內容可以商用

PulsoIcon 的 ISC 及所列上游 MIT 授權，允許商業使用、修改、整合與散布，可用於公司內部系統、商業網站、收費 SaaS 與閉源產品。ISC／MIT 的主要條件是保留著作權及授權聲明。Motion 等依賴的 MIT 授權與 tslib 的 0BSD 原文，也完整附在下載包內。

上述許可是第三方內容的授權。46 個客製造型與 Amoebic 整合程式，仍沿用本 Repo 的 `LICENSE`；此節不另授予第三方使用 Amoebic 客製內容的權利。`package.json` 的 `UNLICENSED` 也不會取消第三方原有的開源許可。

品牌 Logo 的商標權與品牌規範需另外遵守。本工具箱已排除品牌圖示，但依 PulsoIcon 的要求，仍保留它原附的完整聲明，不刪減其中的品牌或上游授權段落。

### 下載時會自動附上的文件

- `LICENSE`：Amoebic 自有內容的授權範圍。
- `LICENSES.md`：第三方商用條件、來源與交付說明。
- `LICENSES.json`：執行期依賴的實際版本、授權檔案路徑與 SHA-256。
- `THIRD_PARTY_NOTICES`：PulsoIcon 完整原文與其他執行期依賴的完整授權合併版。
- `licenses/`：保留各依賴原始檔名、版本及完整內容的授權文件，包含著作權聲明。
- `provenance.json`：46／3,985 的來源比例、PulsoIcon 版本及來源 commit。

點展示牆的「下載套件」或使用安裝指令，取得的 TGZ 都自動包含上述文件，不必另行下載。`npm pack` 的 `prepack` 步驟會產生授權包；`npm run pack:check` 會解讀真正的 TGZ，逐份比對文件內容，缺漏或被截短就會失敗。

### 工程師交付產品時

把完整 `THIRD_PARTY_NOTICES` 隨網站或應用程式交付，例如放在產品的「開源授權」頁或交付包的第三方聲明。再次散布圖示套件時，保留上述完整授權文件與 `licenses/` 目錄；不能只留在開發用 Repo。產品另外使用的框架、套件、圖片與其他素材，仍依各自授權處理。

### 官方來源

- [PulsoIcon 原始碼](https://github.com/CityPulso/PulsoIcon-Package)
- [PulsoIcon 授權與第三方聲明](https://github.com/CityPulso/PulsoIcon-Package/blob/main/LICENSE)
- [PulsoIcon 品牌圖示規範](https://github.com/CityPulso/PulsoIcon-Package#brand-logos)
- [Motion 原始碼與授權](https://github.com/motiondivision/motion)
- [tslib 原始碼與授權](https://github.com/microsoft/tslib)
