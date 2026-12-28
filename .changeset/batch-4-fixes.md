---
'@wucarson/amoebic-core': minor
'@wucarson/amoebic-react': minor
'@wucarson/amoebic-vue': minor
'@wucarson/amoebic-angular': minor
'@wucarson/amoebic-styles': minor
'@wucarson/amoebic-tokens': minor
---

多選欄位可以打開、描述清單數值放大、標題字級補齊

- 多選下拉：放在表單欄位（FormField）裡可以打開了，並顯示已選數量；不用再給 `inField`。
- 描述清單：新增 `valueSize`（`lg` 16px、`xl` 20px），重點數值比欄位名稱明顯。
- 堆疊圖：新增 `height`，同一列卡片可以等高。
- 儀表、量表：沒給門檻時只顯示數值，不再寫「正常」。
- 資料表格：手機上不再藏掉第 3 欄；自己給欄寬（`cols`）的表格保留所有欄位。
- Token：新增 `--text-heading-sm`（16px）、`--text-heading-md`（20px）、`--text-heading-lg`（24px）。
- 樣式檔移除元件牆更新紀錄頁的樣式。
