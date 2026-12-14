---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增 6 個基本元件（三框架）：
- 進度條（`Progress`、`ProgressRing`）：數字寫在標籤旁；不確定、分段、圓環；完成／失敗配文字。
- 載入中（`Spinner`、`Busy`）：4 種尺寸、文字旁；區域重新載入蓋半透明＋轉圈（160ms 後才出現，並擋住操作）。按鈕的轉圈改成同一款。
- 麵包屑（`Breadcrumb`）：超過 `max` 層時中間收成「…」選單；長名稱截斷；手機只顯示上一層。
- 摺疊面板（`Accordion`）：原生 details／summary；`single` 一次只開一列；停用列；標題層級。
- 側邊抽屜（`Drawer`）：右／左側滑出的浮起面板；Esc、點遮罩關閉；焦點留在抽屜裡、關閉後回到原按鈕；鎖住背景捲動。
- 滑桿（`Slider`、`RangeSlider`）：原生 range；數值格式 `format`；區間兩點至少差一個 step。

Angular 用 `ccProgress`、`ccProgressRing`、`ccSpinner`、`ccBusy`、`ccBreadcrumb`、`ccAccordion`、`ccDrawer`（底部 `ccDrawerFooter`）、`ccSlider`、`ccRangeSlider`。

修正：
- 補上漏掉的色票 `--g1`～`--g3`：分段條「進行中」那段與圖例點、上傳的檔案圖示原本看不到顏色。
- 外框頂部列改用麵包屑元件（`.ly-top .bc`，768px 以下只顯示目前頁面）；`.ly-crumb` 保留給舊寫法。
