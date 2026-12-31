---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
---

新增音效開關、帳號選單；告警清單可以出聲

- **音效開關** `SoundToggle`：點喇叭打開面板，可以靜音、調音量，「異常」「注意」各自從六款音色選；設定全站共用、記在這台電腦、多個分頁同步。自己的通知也能用 `sound.alert('bad')`。
- **帳號選單** `AccountMenu`：769px 以上是頭像下方的選單；768px 以下從底部滑出，並收進音效、深色模式、語言，頂部列對應的按鈕自動隱藏。
- **告警清單** `AlertList`：`sound` 新告警響一次（預設關閉）；同時多筆只響最嚴重的一次、10 秒內不重複、多個分頁只響一次。`soundRepeat` 還有異常沒確認時每隔幾分鐘再響（預設不重複）。
- 圖示新增 `volume`、`volumeOff`、`tune`、`logout`。
- 頂部列的通知數字移到鈴鐺右上角外側，不再蓋住圖示。
- 修正 `npx amoebic check`：按鈕加上頂部列的位置 class（例：`ly-top-menu`、`ly-top-lang`）會被誤報。
