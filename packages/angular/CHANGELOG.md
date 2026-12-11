# @wucarson/amoebic-angular

## 0.11.0

### Minor Changes

- 981431c: 錯誤頁主視覺：新增 `ErrorArt`（React／Vue／Angular）與 `core/error-art`。WebGL 光點聚成狀態碼或圖示，換情況時炸散再重組，游標靠近會推開；減少動態時停在組好的畫面，不支援 WebGL 時顯示裡面的文字狀態碼或圖示。錯誤頁窄版改看頁面本身寬度（容器查詢，440px 以下），放在外框內容區、手機都一致。
- ecd0a03: 儀表（Gauge）危險時，數值弧末端光暈一亮一暗（1.6 秒一輪；減少動態時固定不閃）。趨勢統計卡（StatTrend）新增 `deltaUnit: 'pt'`，比例的變化寫「個百分點」；統計數字加千分位（1,204）。量測元件補上三框架比對案例。
- 2a93204: 圖表元件（戰情室第 2 階段之一）：
  - 新元件 BarChart、LineChart、PieChart、StackedChart（Angular：ccBarChart 等屬性），外觀照元件牆；自製 SVG，不需圖表函式庫。
  - 讀屏：label 必填，會念出每個數值；折線圖可用方向鍵逐點看，圓餅圖圖例可用 Tab 聚焦。
  - 同頁多張圖表不會互相干擾（漸層各自命名）；折線圖寬度跟著容器，窄螢幕自動減少軸標。
  - 儀表板版型列入四種圖表；`amoebic layout` 認得套件圖表。
  - 修正：components.css 補上第 4 個系列色 `--c4`；長條圖、堆疊圖的成長動畫恢復。
- dce3330: 量測元件（戰情室第 2 階段之二）：
  - 新元件 StatTrend（趨勢統計卡）、Sparkline（迷你趨勢線）、Gauge（儀表）、Meter（量表，含分段版）；Angular 是 ccStatTrend、ccSparkline、ccGauge、ccMeter 屬性。外觀照元件牆。
  - 顏色：平常只用主色，門檻用中性色；數值跨過門檻才換警示色或危險色，並寫出狀態文字。趨勢統計卡的變化：箭頭是增減、顏色是好壞。
  - 儀表的門檻是軌道上的小點，數值越過時填背景色；狀態寫在數字下方。
  - 讀屏：儀表、量表用 role="meter" 與 aria-valuetext（例：78%，偏高）；變化念「比昨日增加 15%，變差」。
  - 儀表板版型列入新元件；`amoebic layout` 認得 StatTrend、Gauge、Meter、Sparkline。

### Patch Changes

- 6c90da2: 錯誤頁主視覺改成霓虹燈管：狀態碼或圖示由一筆彎成的燈管組成（玻璃管、發光芯、光暈、管壁反光，兩端小金屬頭），顏色一律跟隨主色。游標靠近那段燈管變亮、光灑在頁面上（手機點一下也會亮）；換情況時舊字熄滅、新字一支支閃兩下後點亮。各情況用動態區分：偶爾有一段接觸不良閃一下（5xx 較急）、429／503 慢慢呼吸、維護中時鐘外圈有亮光繞圈。交叉處看得出前後；管徑跟著字的大小，手機上較細。API 不變；減少動態時完整點亮不閃。主視覺開啟後尺寸改為 380×170。
- Updated dependencies [6c90da2]
- Updated dependencies [981431c]
- Updated dependencies [787d36c]
- Updated dependencies [ecd0a03]
- Updated dependencies [aad8878]
- Updated dependencies [fcddfb5]
- Updated dependencies [2eabc4d]
- Updated dependencies [f9b26ae]
- Updated dependencies [591035e]
- Updated dependencies [2a93204]
- Updated dependencies [dce3330]
  - @wucarson/amoebic-core@0.11.0
  - @wucarson/amoebic-styles@0.11.0

## 0.10.0

### Minor Changes

- 新增第 6 種版型「錯誤頁」（error-page）：404、403、500、維護中、離線五種情況，`.ly-error*` class、規格 `layouts/error-page.json`，工具會檢查標題、主要按鈕數與有沒有出路（not-found、500 等頁面不再標「不適用」）。外框補上頂部列：`.ly-top-start`／`.ly-top-end` 左右兩組、系統狀態、通知數字，工具會檢查頂部列圖示按鈕的名稱。登入頁、註冊頁等不在版型範圍，工具標「不適用」。圖示新增 `eye`、`eyeOff`、`menu`、`bell`、`refresh`、`wifiOff`。Vue `TextField` 的 `name`、`type`、`autocomplete` 等屬性改放到輸入框上（同 React），`class` 仍在外框。

### Patch Changes

- Updated dependencies
  - @wucarson/amoebic-core@0.10.0
  - @wucarson/amoebic-styles@0.10.0

## 0.9.1

### Patch Changes

- 修正外框版型放進專案後跑版（#26）：外框當整頁用時去掉瀏覽器預設的 body 邊距，四周不再露出白邊；`.ly-nav` 改成直排 flex，側邊選單撐滿整個高度。React 套件入口加上 `'use client'`（#24），Next.js App Router 的 Server Component 可以直接引入，不用再自己包一層；Vite 等其他打包工具會忽略這行（可能出現一則可忽略的提示）。
- Updated dependencies
  - @wucarson/amoebic-core@0.9.1
  - @wucarson/amoebic-styles@0.9.1

## 0.9.0

### Minor Changes

- 新增版型與列表項目：五種版型（外框、清單頁、詳情頁、表單頁、儀表板）的規格隨 styles 發佈到 `layouts/`，components.css 加 `.ly-*` 版面 class，tokens 加 `--layout-gutter`、`--layout-gap`、`--layout-max`；新指令 `npx amoebic layout [路徑]` 判斷每頁的版型並列出不符的規則（`--review` 人工驗收、`--json`），`npx amoebic explain 清單頁` 十行內說明版型；錯誤頁、展示頁標「不適用」。新元件列表項目（React／Vue `ListItem`、Angular `li[ccListItem]`）：通知、公告這類一列一則訊息，未讀用淡底加圓點。示範專案加四個版型範例頁（`?page=list-page` 等）。

### Patch Changes

- Updated dependencies
  - @wucarson/amoebic-core@0.9.0
  - @wucarson/amoebic-styles@0.9.0

## 0.8.0

### Minor Changes

- 跟著 styles 0.8.0：AI.md 的「套件沒有的元件」改成先寫草稿、完成時 `npx amoebic missing` 回報，使用者同意前不送 issue。

## 0.7.0

### Minor Changes

- 跟著 styles 0.7.0：AI.md 加「下載包的外觀已鎖定，要換外觀回元件牆重新下載」。

## 0.6.0

### Minor Changes

- 跟著 styles 0.6.0：AI.md 加「完成前跑 `npx amoebic check --changed`」，查元件改用 `npx amoebic explain`，COMPONENTS.md 只搜尋需要的段落。

## 0.5.1

### Patch Changes

- 跟著 styles 0.5.1：主色對比達 WCAG AA。

## 0.5.0

### Minor Changes

- 表單欄位加群組用法（group）：放單選、勾選清單、日期等元件，不包輸入框外框，外框改 role="group"、標籤用 aria-labelledby 對應（`[group]="true"`）；資料表格加自訂儲存格：`<ng-template ccCell="欄位" let-row>`（新指令 TableCell）。

## 0.4.0

### Minor Changes

- 附 `AI.md`（給 AI 的使用規則與元件清單）；README 改寫。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0

### Minor Changes

- 04cb7d0: Angular 表單整合：11 個會產生值的元件（文字欄位、下拉、多選、日期、期間、時間、勾選、單選、開關、分段切換、標籤搜尋）支援 `formControlName`、`formControl`、`ngModel`。

  - 表單停用（`disable()`）時元件不能操作；勾選、單選、開關、欄位外框顯示停用樣式
  - 驗證不通過且碰過（touched）時，下拉與欄位外框自動顯示錯誤樣式
  - 欄位外框自動帶入必填星號（`Validators.required`）
  - 多選、日期、期間、時間的 `value` 不再是必填輸入（接表單時不用另給 `[value]`）
  - `selfLabelled`、`inlineMenu`、`single`、`invalid` 可寫成 HTML 屬性
  - 新增 peer 依賴 `@angular/forms`

- 349787d: 停用樣式：下拉、多選、日期、時間、標籤搜尋、分段切換、期間選擇停用時顯示同表單欄位的停用樣式（淡灰底、淡邊框、無陰影、文字改次要色），根元素加 `.dis`。

  - Angular：這 7 個元件與單選新增 `disabled` 輸入（不用表單時也能停用）
  - 契約：7 個元件加 `dis` class；分段切換、期間、時間的 `.dis` 與 `aria-disabled` 同步

### Patch Changes

- Updated dependencies [04cb7d0]
- Updated dependencies [349787d]
  - @wucarson/amoebic-core@0.2.0
  - @wucarson/amoebic-styles@0.2.0
