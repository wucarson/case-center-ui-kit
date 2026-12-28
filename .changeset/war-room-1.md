---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
---

新增三個戰情室元件：狀態燈格、告警清單、自動更新指示

- **狀態燈格** `StatusGrid`：一格一台設備，正常安靜、異常才搶眼；三種尺寸（符號、名稱、名稱＋數值），點數量可篩選，方向鍵移動。
- **告警清單** `AlertList`：未確認在前，可以確認；重複的合併成一列。正在往下看時不跳動，改顯示「有 N 筆新告警」；新告警會觸發 `onNew`（Vue、Angular：`new`），可用來播放音效或送通知。
- **自動更新指示** `RefreshStatus`：顯示資料多久前更新；太久沒更新、連線中斷時變明顯，可以立即重試。
