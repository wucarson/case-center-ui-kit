---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

圖例開關：堆疊圖、折線圖的圖例改成按鈕，點一下隱藏或顯示那個系列（至少留一個；堆疊圖總數跟著重算，讀屏只念看得到的系列）。折線圖多系列：任一系列給 `unit`／`color`／`dashed` 或超過 2 條時，每條一個系列色，單位不同各用一個 Y 軸（最多 4 條線、3 個軸：左 1、右 2；圖寬 520px 以下右邊只畫第一個軸），提示框放在游標旁並列出每條的值；點圖例時隱藏的線淡出、顯示的線由左往右畫出，其餘線、刻度、軸寬一起平順變形（減少動態效果時直接切換）。堆疊圖 `valueLabels="peak"` 時左側加縱軸（刻度 3 等分的整數，對齊格線；手機寬度簡寫成 4k），沒有數字的長條也讀得出大約多少。原本「主線＋比較虛線」的用法不變。圖表數值的單位是 % 時緊接數字（87%）。
