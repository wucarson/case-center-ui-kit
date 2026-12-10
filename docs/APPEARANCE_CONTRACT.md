# 第 0 批：下載包外觀契約

## 整合基準

工作分支 `codex/appearance-contract` 由主線 `8666a32` 建立，先納入 Claude 在 `feat/rail`、`5e3c358` 之上的未提交更新（ListItem 三框架實作、契約與列表／詳情／表單／儀表板規則），再納入既有 portable 匯出實驗。原工作目錄保留，案管中心產品介面未修改。

## 固定與可切換

| 項目 | 契約 |
|---|---|
| 色版 | 每個 React／Vue／Angular 框架包均含 light、dark、gray，可自由切換；gray 指深色中性灰階基底 |
| 品牌與語意 | 保留主色、深色主色推導方式、成功／提醒／錯誤／資訊色、圖表分類色；灰階不消除這些顏色 |
| 共用外觀 | 固定風格、字型與字級、圓角、陰影、密度、動態及頁籤樣式 |
| 版面 | 固定間距與密度規則；AI 仍可依系統功能安排區塊、欄寬與響應式排列 |
| 色覺友善 | 保留選取與焦點提示，並交付圖表標記、線型、直接標籤的整合規則 |

匯入 `@wucarson/amoebic-styles/appearance.generated.js` 後，呼叫 `window.AmoebicTheme.setMode('light' | 'dark' | 'gray' | 'system')`。`system` 在系統深色時採下載當下選定的深色基底。切換色版不更動鎖定的外觀；使用者的模式偏好由目標系統決定是否儲存。

## 下載內容與防止漂移

- `packages/styles/appearance.json`：完整設定、三套實際色票、來源版本、模式偏好、對比報告、固定屬性與檔案 SHA-256。
- `appearanceId`：契約內容的穩定指紋；不同設定應產生不同指紋。
- `appearance.generated.js`：初始化固定屬性及三色版切換。
- `accessibility.json`、`theme/chart.ts`：色覺友善規則與實作範圍說明。
- `delivery.json`：來源、四套件版本、契約指紋及尚缺框架元件／展示案例的清單。
- ZIP 包含檢查器的 `.mjs`、版面規則及驗證指令；打成 `.tgz` 後也保留契約與切換工具。

先 `npm install`，再執行 `npm run verify:appearance`、`npm run check:usage`、`npm run build`。既有系統執行 `npm run pack:integration` 後，須安裝同次產出的 Core、Tokens、Styles 與框架四包。AI 不可在系統端重寫 token 或複刻元件 CSS；修改外觀須回元件牆重新下載。

檔案指紋用於偵測誤改與交付混用，並非來源簽章或防止惡意竄改的安全機制。

## 驗收界線

1. 實際下載 ZIP，確認三套色票、完整設定及來源指紋存在。
2. ZIP 在空目錄安裝、建置；四個安裝包另裝入獨立目錄，核對契約與內容。
3. 切換淺色、深色、灰階，驗證底色、品牌、狀態、分類色與原設定一致，操作元件仍可使用。
4. 改動 CSS、token、切換程式、友善設定或契約時，驗證必須失敗；切換色版及合法版面配置應通過。
5. 對比報告僅檢查列出的實色配對。透明合成、完整圖表、焦點可見性、鍵盤流程、色覺模擬與資料替代呈現須另外驗收，不宣稱已全數符合 WCAG。
