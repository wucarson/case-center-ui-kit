---
"@wucarson/amoebic-core": patch
"@wucarson/amoebic-styles": patch
---

整頁進場支援伺服器渲染：`.ly-page` 加 `data-entering` 時，要飛入的區塊在 JS 開始飛入前先透明，進場函式開始飛入（或決定不播）時自動拿掉，不會先閃出內容。減少動態效果時不藏；JS 沒載入或出錯時 3 秒後一定出現。（#56）
