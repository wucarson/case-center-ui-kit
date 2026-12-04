---
name: amoebic-ui
description: 在用 Amoebic UI（@wucarson/amoebic-react／vue／angular）的專案裡寫介面時使用：挑元件、引入方式、用 token 調外觀、做套件沒有的元件。專案的 package.json 有 @wucarson/amoebic-* 時就用這份。
---

# Amoebic UI

## 先做
1. 看 `package.json` 用哪個框架套件：`@wucarson/amoebic-react`、`-vue` 或 `-angular`。`@wucarson/amoebic-styles`、`@wucarson/amoebic-tokens` 也要列在 package.json，沒有就一起裝。
2. 讀 `node_modules/@wucarson/amoebic-<框架>/AI.md`：規則、範例、35 個元件清單與「不適合時改用」。
3. 用到某個元件時，查 `node_modules/@wucarson/amoebic-styles/contracts/<元件>.json`：
   - `states`：狀態怎麼標（例：選中 `.on`＋`aria-selected="true"`）
   - `keyboard`：要支援的按鍵
   - `properties`：這個元件讀哪些 token
   - `form`：表單值型別與綁定方式

## 規則
- **清單裡有的元件一律用套件**，不要自己刻，也不要用其他 UI 函式庫或 Tailwind 重做。
- 入口各引入一次 `@wucarson/amoebic-tokens/tokens.css` 和 `@wucarson/amoebic-styles`；**不要覆寫元件 class**。
- 版面與自訂樣式用 token（`--color-*`、`--radius-*`、`--space-*`、`--text-*`、`--shadow-*`），**不寫死色碼與數值**。
- 要改外觀就改 token：
  - 全站：在 `:root` 改。
  - 局部：在元件外層改。
  - 狀態用 `--state-*`，尺寸用 `--control-*`，改一次所有元件一起變。
- 必填的 `label`／`aria-label` 一定要給。
- 單選、勾選清單、日期要標籤或錯誤訊息：用表單欄位的群組用法（`group`），不要自己拼標籤。
- 表格儲存格要放徽章等元件：用 DataTable 的自訂儲存格（React `cells`、Vue `#cell-欄位`、Angular `ccCell`），不要自己做表格。

## 套件沒有的元件
- 用同一套 token：
  - 底色 `--color-surface`
  - 框線 `--color-line`
  - 選中 `--state-selected-bg`／`--state-selected-fg`
  - 停用 `--state-disabled-*`
  - 聚焦 `--state-focus-ring`
  - 高度 `--control-height-md`
  - 圓角 `--control-radius`
- 狀態 class 照慣例：`.on` 選中、`.open` 展開、`.dis` 停用、`.bad` 錯誤；滑過與聚焦用 `:hover`、`:focus-visible`。
- 先看 `COMPONENTS.md` 有沒有相近元件的 HTML 結構可以照著排。

## 完成前檢查
- 沒有手寫的按鈕、下拉、表格、對話框等清單裡已有的元件。
- 沒有新的色碼（`#xxxxxx`、`rgb()`），除非是資料本身的顏色。
- 表單元件都綁好值，並有 label。
