---
"@wucarson/amoebic-styles": minor
---

AI 流程：
- 新指令 `npx amoebic info`：框架、套件版本、引入、skill 是否和套件一致、已用元件、版面 class 與宣告的版型（`--json` 給工具用）。skill 載入時自動執行。
- skill 拆成入口＋分主題說明（版面、改外觀、套件沒有的元件），只讀需要的部分；新增「改外觀五級」：元件參數 → 積木參數 → 局部 token → 全站 token → 回報缺少的用法。
- `npx amoebic layout` 最後的說明行改列出這次出現的版型。
