---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
---

新增七個內容與導覽元件：卡片、文字連結、頭像、檔案項目、程式碼區塊、本頁目錄、上一頁／下一頁

- **卡片** `Card`：整張可點（主連結放在標題）、可選取、圖文並排。
- **文字連結** `Link`：文章內有底線、清單用低調版；另開分頁自動加箭頭與讀屏文字。
- **頭像** `Avatar`：五種尺寸、照片（載入失敗顯示首字）、團隊、狀態、可點。
- **檔案項目** `FileList`：檔名、類型、大小；失敗寫出原因並可重試；太長時副檔名一定看得到。
- **程式碼區塊** `CodeBlock`、`Code`：行號、標示行、增減、單行指令，一鍵複製。
- **本頁目錄** `Toc`：捲動時標出目前段落，點了平滑捲過去；兩層的母子項目用字級、粗細與縮排區分。
- **上一頁／下一頁** `Pager`：箭頭加頁名，讀屏名稱包含方向。
- **成員頭像群組** `AvatarGroup`：首字加深，淺色底也清楚。
