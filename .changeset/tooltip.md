---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增提示（Tooltip）：圖示按鈕、縮寫旁的幾個字說明。停留 500ms 出現在上方（放不下換到下方、貼邊往內推），移到隔壁免等，Esc 只關提示，鍵盤聚焦才顯示，觸控長按；可帶快捷鍵（`shortcut`）。React／Vue `<Tooltip label>` 包住觸發元素，Angular `<span ccTooltip="…">`；觸發元素自動加 `aria-describedby`。`amoebic check` 發現按鈕用 `title` 當提示時，提示改用 Tooltip。
