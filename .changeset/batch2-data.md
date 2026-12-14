---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增 8 個資料呈現元件（三框架）：
- 描述清單（`DataList`）：「欄位：值」；沒有值顯示「—」；容器窄時改上下排。
- 運作狀況條（`Uptime`）：一天一根，正常用中性灰、異常才上色；滑過顯示那天的狀況。
- 熱度格（`Heatmap`）：日曆格、時段格，5 級深淺附圖例；`calendarCells()` 產生日曆資料。元件牆原本的熱度表改名 `heat-table`。
- 倒數（`Countdown`）：標準、方塊、行內；快到期琥珀色、結束變淡。
- 跳動數字（`Odometer`）：數字更新時每位數滾到新值；讀屏只念完整數字。
- 複製（`Copy`）：圖示變勾、提示「已複製」2 秒；不支援剪貼簿時改成選取文字。
- 按鍵（`Kbd`）：`mod` 依系統顯示 ⌘ 或 Ctrl。
- 標記（`Mark`、`Highlight`）：預設淡琥珀、主色、底線；多筆時目前這筆用實色。
