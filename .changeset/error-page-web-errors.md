---
"@wucarson/amoebic-styles": minor
---

錯誤頁版型補齊網頁錯誤：新增 400 連結有誤、401 登入逾時、429 操作太頻繁（倒數後才能重試）、502／504 伺服器沒回應、503 系統忙碌、不支援的瀏覽器；409、413、415、422 標明在原畫面提示、不換頁。新增靜態範本 `templates/unsupported-browser.html`（不靠框架，IE 11 可顯示）；`npx amoebic layout` 能辨識新的錯誤頁路徑。
