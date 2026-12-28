---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
---

新增卡片分區；卡片標題改為 16px、描述清單可以標單位

- **卡片分區** `CardSections`、`CardSection`：卡片裡的分組，有淡底、細線、只留間距三種樣式；樣式設在外層，一張卡片只用一種。可以設最多 2–3 欄，放不下自動換行。
- **描述清單** `DataList`：每筆資料可以加 `unit`，單位用 12px 灰字接在值後面。
- **卡片標題**：`.ly-panel` 的標題由 14px 改為 16px，和分區小標（14px）分出層級。
- 修正 React：`style` 用字串寫 CSS 變數（例：`style="--dli-w:96px"`）沒有作用。
