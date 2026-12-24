---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增 6 個元件（三框架）：
- 標籤（`Label`）：分類、類型、數量；預設中性，另有主色、成功、警告、危險；外框、小、圓角；文字太長以省略號截斷，滑過看完整文字。
- 分隔線（`Divider`）：橫向、直向、帶文字（例：「或」）。
- 行內編輯（`Editable`）：點一下就地變成欄位；Enter 存、Esc 取消、離開欄位存（可改成取消）；單行、多行；必填與自訂檢查，錯誤用文字說明；儲存中狀態。
- 工具列（`Toolbar`、`ToolbarButton`、`ToolbarSeparator`、`ToolbarText`）：一般、浮動、直向；只佔一次 Tab，方向鍵移動；切換鈕；停用的按鈕走得到但按了沒反應。
- 展開全文（`Expand`）：先顯示幾行，超過才出現按鈕；高度平滑變化。
- 返回頂端（`BackToTop`）：整頁或捲動區；捲過一段才浮出。

區間滑桿（`RangeSlider`）加 `inputs`、`unit`：兩個數字輸入框和滑桿同步，超出範圍自動調整並說明原因。
數字輸入（`NumberInput`）加「輸入被自動調整」事件：React `onAdjust`、Vue `@adjust`、Angular `(adjusted)`。
圖示新增：tag、export、columns、list、grid、fullscreen、user。

Angular 用 `ccLabel`、`ccDivider`、`ccEditable`、`ccToolbar`、`ccExpand`、`ccBackToTop`。
