---
"@wucarson/amoebic-core": minor
"@wucarson/amoebic-styles": minor
"@wucarson/amoebic-react": patch
"@wucarson/amoebic-vue": patch
"@wucarson/amoebic-angular": patch
---

錯誤頁主視覺改成霓虹燈管：狀態碼或圖示由一筆彎成的燈管組成（玻璃管、發光芯、光暈、管壁反光，兩端小金屬頭），顏色一律跟隨主色。游標靠近那段燈管變亮、光灑在頁面上（手機點一下也會亮）；換情況時舊字熄滅、新字一支支閃兩下後點亮。各情況用動態區分：偶爾有一段接觸不良閃一下（5xx 較急）、429／503 慢慢呼吸、維護中時鐘外圈有亮光繞圈。交叉處看得出前後；管徑跟著字的大小，手機上較細。API 不變；減少動態時完整點亮不閃。主視覺開啟後尺寸改為 380×170。
