# 版面：版型＋積木

整頁怎麼排有六種版型：外框（shell）、清單頁、詳情頁、表單頁、儀表板、錯誤頁（404、403、500、維護中、離線）。

## 新頁面
1. **版型**：`npx amoebic explain 清單頁`（換成要做的版型），照「區域」由上到下排。外框與區域用 `.ly-*` class：`ly-page`＋`data-layout="<版型>"`、`ly-head`、`ly-filters`、`ly-body`…。`data-layout` 一定要寫，`npx amoebic layout` 照它檢查。
2. **組合積木**：區域裡有常見組合就照固定拼法，`npx amoebic explain <組合> --code` 印出專案框架的範例：
   - 篩選列（filter-bar）：搜尋＋多選篩選＋已套用條件＋檢視切換
   - 表格批次列（bulk-bar）：已選幾筆＋批次動作
   - 卡片頁首（card-head）：標題＋狀態徽章＋操作選單
   - 區塊標題＋動作（section-actions）：標題＋outline 小按鈕
   - 表單操作列（form-actions）：取消在前、送出在最後；整頁表單、對話框的送出用主要按鈕，卡片裡的小表單（頁面標題列已有主要按鈕）用 outline
3. **排列積木**：其餘的排列用 class，`npx amoebic explain 堆疊` 看參數：
   - `.ly-stack` 直向、`.ly-row` 橫向可換行、`.ly-grid data-cols="2|3|4"` 等寬格線（窄時自動減欄，不寫 @media）
   - 間距 `data-gap="1–8"`（--space-* 級距）；右側一組包 `.ly-tools`
   - 卡片 `<section class="ly-panel">`，標題列 `<header class="ly-panel-head">`（h2、狀態、`.ly-tools`、說明 p）
4. **元件**：積木裡放套件元件。

## 改既有頁面
先跑 `npx amoebic layout <頁面或資料夾>`，看判成哪種版型、哪幾條不符，照訊息與規格的 `migrate` 步驟改；人工驗收項目用 `--review` 列出。

## 挑元件的提醒
- 一列一則訊息（通知、公告）用列表項目 `ListItem`；欄位多、要排序比對用 `DataTable`。
- 搜尋框用 `TagSearch`（搜尋文字；`tags` 放常用搜尋詞，沒有就給空陣列）；依固定欄位篩選用 `MultiSelect`。

## 規格檔
- 版型：`node_modules/@wucarson/amoebic-styles/layouts/<版型>.json`
- 積木：`node_modules/@wucarson/amoebic-styles/blocks/<名稱>.json`（組合積木的 `examples` 有三個框架的完整範例）
