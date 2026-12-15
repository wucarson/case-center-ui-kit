---
"@wucarson/amoebic-core": patch
"@wucarson/amoebic-react": patch
"@wucarson/amoebic-vue": patch
"@wucarson/amoebic-angular": patch
"@wucarson/amoebic-styles": patch
---

版型修正：
- 頂部列的圖示按鈕與搜尋改用「內圓角＝外圓角－間距」（桌面 20−12、手機 16−8，都是 8px）。
- 頁首的期間選擇器：日期文字與選擇器右緣對齊；540px 以下換到下一列並撐滿整列。
- 期間選擇器寬度改變時重新定位選中片（core 新增 `watchPeriodPill`）。
