---
"@wucarson/amoebic-styles": minor
---

新增 `npx amoebic measure <網址…>`：用 Chrome 在 1920／1440／1024／900／768／390 實際打開頁面量版面，列出不符的規則與改法（不改檔；`--strict` 有問題時結束代碼 2）。量的規則：外框邊緣切齊（frame-edges）、頁寬依類型（page-width）、文字對齊線（text-line）、頂部列同高（bar-heights）、內外圓角（nested-radius）、同層同樣式（same-level-style、kpi-same-level）、落單區塊（no-orphan）、平板側欄收合（rail）、捲動區陰影裁切（scroll-shadow）、手機抽屜點外面與 Esc 能否關閉（drawer-close）。不需額外套件（Node 22 以上，直接用 Chrome DevTools Protocol）。

`npx amoebic layout` 新增兩條讀原始碼的規則：外框有選單鈕卻沒有抽屜遮罩（drawer-close）、數字卡沒包在 .ly-kpi（kpi-same-level）。`npx amoebic check --fix` 的間距：只差 2px 且最接近的 token 只有一個時也自動換（例：9px → var(--space-2)），剛好在兩個中間只列建議。

修正詳情頁頁籤列（.ly-tabs）的陰影被捲動區裁切。
