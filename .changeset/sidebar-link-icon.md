---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": patch
---

側邊選單：項目給 `href` 時畫成真正的連結 `<a>`（可中鍵、⌘／Ctrl＋點擊開新分頁、右鍵複製連結；這些點擊交給瀏覽器、不選中），換頁事件帶點擊事件，單頁應用可 `preventDefault()` 後自己換頁。圖示可由專案自己畫（React `renderIcon`、Vue `#icon` 插槽、Angular `iconTemplate`），例：`@wucarson/amoebic-icons` 的線條版＋填滿版；`icon` 改為選填。（#44）
