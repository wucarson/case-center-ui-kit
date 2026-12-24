---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
---

表格與圖表的資料狀態

- 資料表格、折線圖、長條圖、堆疊圖、圓餅圖：新增 `loading`、`error`、`emptyText` 和重試（React `onRetry`、Vue `@retry`、Angular `(retry)`）。
- 還沒有資料：載入中顯示骨架，失敗顯示說明與「重試」。
- 已有資料：更新中保留資料，上緣跑一條細線；更新失敗也保留資料，下方加一行提示。
- 沒有資料時會自動顯示「目前沒有資料」；頁面已經自己處理空狀態的，給 `emptyText=""` 關掉。
- 資料表格新增 `loadingRows`（骨架列數）。
- 圖表的第一次顯示動畫改成資料到了才播。
