---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
"@wucarson/amoebic-styles": minor
---

量測元件（戰情室第 2 階段之二）：
- 新元件 StatTrend（趨勢統計卡）、Sparkline（迷你趨勢線）、Gauge（儀表）、Meter（量表，含分段版）；Angular 是 ccStatTrend、ccSparkline、ccGauge、ccMeter 屬性。外觀照元件牆。
- 顏色：平常只用主色，門檻用中性色；數值跨過門檻才換警示色或危險色，並寫出狀態文字。趨勢統計卡的變化：箭頭是增減、顏色是好壞。
- 儀表的門檻是軌道上的小點，數值越過時填背景色；狀態寫在數字下方。
- 讀屏：儀表、量表用 role="meter" 與 aria-valuetext（例：78%，偏高）；變化念「比昨日增加 15%，變差」。
- 儀表板版型列入新元件；`amoebic layout` 認得 StatTrend、Gauge、Meter、Sparkline。
