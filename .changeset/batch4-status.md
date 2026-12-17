---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增 3 個元件（三框架）：
- 全寬公告條（`Banner`）：頁面頂端一整條的系統公告；資訊、成功、警告、危險四種語氣（底色＋圖示＋文字）；可帶一個操作、可關閉（高度收起）；危險一律不給關閉；警告、危險讀屏立刻念。
- 捲動區（`ScrollArea`）：原生捲動，還有內容的那一端淡出，捲到底就不淡；直向、橫向；內容超出才可用鍵盤聚焦，內容變多會自動重算。
- 數字輸入（`NumberInput`）：減、加按鈕夾著數字（spinbutton）；值夾在範圍內並對齊間距；上下鍵、PageUp／Down、Home／End；長按 0.4 秒後連續加減、越按越快；到上下限按鈕停用；可直接輸入，Enter 或離開時才夾回範圍。

區域重新載入（`Busy`）加 `text`：轉圈＋文字放在浮起的小膠囊，例：「更新中」。

Angular 用 `ccBanner`、`ccScrollArea`、`ccNumberInput`（可用 ngModel、formControl）；`ccBusy` 加 `text`。
