---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

圖表元件（戰情室第 2 階段之一）：
- 新元件 BarChart、LineChart、PieChart、StackedChart（Angular：ccBarChart 等屬性），外觀照元件牆；自製 SVG，不需圖表函式庫。
- 讀屏：label 必填，會念出每個數值；折線圖可用方向鍵逐點看，圓餅圖圖例可用 Tab 聚焦。
- 同頁多張圖表不會互相干擾（漸層各自命名）；折線圖寬度跟著容器，窄螢幕自動減少軸標。
- 儀表板版型列入四種圖表；`amoebic layout` 認得套件圖表。
- 修正：components.css 補上第 4 個系列色 `--c4`；長條圖、堆疊圖的成長動畫恢復。
