---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

新增 3 個導覽與版面元件（三框架）：
- 樹狀清單（`Tree`）：多層的案場、設備、分類；每層縮排 16px，列上可放圖示、狀態點、數量；單選或勾選（`checkable`，上層顯示全勾／部分「—」／未勾）；整棵樹只停一次 Tab，鍵盤照 WAI-ARIA tree（上下、左右收合展開、Home／End、打字跳列）；`lazy` 分支展開時才載入（`load` 事件＋`loading`）。
- 指令面板（`CommandPalette`）：⌘K／Ctrl+K 打開，畫面上方 560px、小螢幕全螢幕；篩選名稱與說明並標出相符的字，右邊顯示快捷鍵；上下移動（到底繞回、跳過停用）、Enter 執行並關閉、Esc 先清掉輸入再關閉，焦點回到原位；`inline` 直接放在頁面裡；遠端搜尋用 `search` 事件＋`loading`。
- 分隔欄（`Splitter`）：左右或上下兩欄之間 8px 的把手；滑過出現握把、拖曳中變主色；`min`／`max` 限制比例；方向鍵每次 10%、Home／End、Enter 或雙擊回到預設；`persist` 記住比例。

統計卡、趨勢統計卡加選用的右上角圖示（`icon`）：32px 淡色底塊＋18px 圖示，重點卡用淡主色；不用紅綠（紅綠只留給變化值）；同一排全部都加。

Angular 用 `ccTree`、`ccCommandPalette`、`ccSplitter`（兩欄用 `ccSplitFirst`、`ccSplitSecond` 標示）。
