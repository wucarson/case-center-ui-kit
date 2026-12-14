---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

資料表格（DataTable）新增勾選：`selectable`＋`selected`（React `onSelectedChange`、Vue `v-model:selected`、Angular `[(selected)]`）。第一欄核取方塊、表頭全選本頁（部分勾選為半選，讀屏念「已選 2／4」）、選中列淡主色底；全選只動本頁，其他頁的勾選保留。`amoebic check` 發現表格儲存格裡自己放核取方塊時，提示改用 `selectable`。
