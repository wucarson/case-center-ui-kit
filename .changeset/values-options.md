---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
---

選項帶編號、日期上限、儀表小數

- 下拉選單、多選下拉：選項可以是 `{ value, label }`，畫面顯示名稱、回傳編號；只給文字的用法不變。
- 日期選擇：新增 `max`（最晚可選）；範圍外的日期、快捷和換月箭頭都不能按。
- 儀表、量表：新增 `decimals`（固定小數位數）；儀表新增 `goodHigh`（越大越好，低於門檻才警告）。
- 修正：量表 `goodHigh` 低於門檻時誤寫「偏高／過高」，改為「偏低／過低」。
- 修正：下拉選單放在表單欄位裡時看不到清單；現在會顯示，點外面或按 Tab 離開會收起。
