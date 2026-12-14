---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增第一次顯示的動態（預設關閉）：統計卡、趨勢統計卡、分段統計條、長條圖、堆疊圖、圓餅圖、折線圖、儀表、量表、迷你趨勢線給 `animate` 時，數字從 0 滾上來、長條由 0 長出來、折線由左往右畫出、圓環轉開；之後換值照舊滾動更新。數字滾動保留小數位數（6,428.6 不再滾成 6,429）。整頁進場（飛入，和元件展示牆同一套）：React `usePageEnter(ref)`、Vue `v-enter`、Angular `ccEnter`，數字卡、摘要、內容區塊依位置飛入，標題列淡入。堆疊圖新增 `valueLabels="peak"`：只標最高的一根，其他滑過才顯示（一個月 31 天時數字不再疊在一起）。儀表數值弧改變時有過渡。減少動態效果時都不播。
