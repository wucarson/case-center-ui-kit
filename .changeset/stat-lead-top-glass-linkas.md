---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-styles": minor
"@wucarson/amoebic-react": minor
"@wucarson/amoebic-vue": minor
"@wucarson/amoebic-angular": minor
---

統計列加 lead（總數在前）：第一張是總數、後面是組成時，放不下一排就讓總數佔滿一列、組成在下面並排，換排的寬度依卡片最小寬自動算。頂部列層次：改成更透的毛玻璃，內容在碰到頂部列前先淡出，往下捲時陰影加深像浮起來（淡出範圍改用新變數 --top-fade，修正原本只到 60px、比頂部列短的問題）。側邊選單 React／Vue 加 linkAs，可換成 Next.js Link、React Router Link、RouterLink、NuxtLink，換頁和預先載入交給框架；Angular 補上用 navigate 交給 Router 的寫法。
