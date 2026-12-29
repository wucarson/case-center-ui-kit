# @wucarson/amoebic-styles

## 0.22.0

### Minor Changes

- e2c4d14: 新增七個內容與導覽元件：卡片、文字連結、頭像、檔案項目、程式碼區塊、本頁目錄、上一頁／下一頁

  - **卡片** `Card`：整張可點（主連結放在標題）、可選取、圖文並排。
  - **文字連結** `Link`：文章內有底線、清單用低調版；另開分頁自動加箭頭與讀屏文字。
  - **頭像** `Avatar`：五種尺寸、照片（載入失敗顯示首字）、團隊、狀態、可點。
  - **檔案項目** `FileList`：檔名、類型、大小；失敗寫出原因並可重試；太長時副檔名一定看得到。
  - **程式碼區塊** `CodeBlock`、`Code`：行號、標示行、增減、單行指令，一鍵複製。
  - **本頁目錄** `Toc`：捲動時標出目前段落，點了平滑捲過去；兩層的母子項目用字級、粗細與縮排區分。
  - **上一頁／下一頁** `Pager`：箭頭加頁名，讀屏名稱包含方向。
  - **成員頭像群組** `AvatarGroup`：首字加深，淺色底也清楚。

## 0.21.0

### Minor Changes

- cf03959: 新增卡片分區；卡片標題改為 16px、描述清單可以標單位

  - **卡片分區** `CardSections`、`CardSection`：卡片裡的分組，有淡底、細線、只留間距三種樣式；樣式設在外層，一張卡片只用一種。可以設最多 2–3 欄，放不下自動換行。
  - **描述清單** `DataList`：每筆資料可以加 `unit`，單位用 12px 灰字接在值後面。
  - **卡片標題**：`.ly-panel` 的標題由 14px 改為 16px，和分區小標（14px）分出層級。
  - 修正 React：`style` 用字串寫 CSS 變數（例：`style="--dli-w:96px"`）沒有作用。

## 0.20.0

### Minor Changes

- 662d0ab: 新增三個戰情室元件：狀態燈格、告警清單、自動更新指示

  - **狀態燈格** `StatusGrid`：一格一台設備，正常安靜、異常才搶眼；三種尺寸（符號、名稱、名稱＋數值），點數量可篩選，方向鍵移動。
  - **告警清單** `AlertList`：未確認在前，可以確認；重複的合併成一列。正在往下看時不跳動，改顯示「有 N 筆新告警」；新告警會觸發 `onNew`（Vue、Angular：`new`），可用來播放音效或送通知。
  - **自動更新指示** `RefreshStatus`：顯示資料多久前更新；太久沒更新、連線中斷時變明顯，可以立即重試。

## 0.19.0

### Minor Changes

- 482b705: 篩選標籤可以選圓角，標籤與狀態徽章預設改成 8px 圓角

  - **外觀改變**：篩選標籤、狀態徽章、數字卡漲跌標籤、欄位旁提示標籤的預設圓角從膠囊（999px）改成 8px。要維持膠囊，在 `:root` 設 `--radius-tag: 999px`。
  - 篩選標籤：新增 `shape`（`pill` 膠囊、`rounded` 圓角、`square` 小圓角）；不給就跟著全站設定。
  - Token：新增 `--radius-tag`，只管標籤與徽章；原本用 `--radius-pill` 改標籤圓角的專案，請改設 `--radius-tag`。開關、數量圓點仍用 `--radius-pill`。
  - 詳情頁摘要：左右內距和標題、區塊內文對齊。
  - 32px 以下的小按鈕、欄位與標籤有圓角上限（8–12px），圓角調大時不會變成膠囊；要膠囊時把圓角 token 設成 999px 仍有效。
  - Token：新增 `--radius-line`，設成 `999px` 時，按鈕、輸入框、下拉、分段切換、頁碼、頁籤與選單選項都變成膠囊；沒設定就維持原本圓角。卡片、面板、表格、多行輸入框不受影響。

## 0.18.0

### Minor Changes

- bbad79a: 多選欄位可以打開、描述清單數值放大、標題字級補齊

  - 多選下拉：放在表單欄位（FormField）裡可以打開了，並顯示已選數量；不用再給 `inField`。
  - 描述清單：新增 `valueSize`（`lg` 16px、`xl` 20px），重點數值比欄位名稱明顯。
  - 堆疊圖：新增 `height`，同一列卡片可以等高。
  - 儀表、量表：沒給門檻時只顯示數值，不再寫「正常」。
  - 資料表格：手機上不再藏掉第 3 欄；自己給欄寬（`cols`）的表格保留所有欄位。
  - Token：新增 `--text-heading-sm`（16px）、`--text-heading-md`（20px）、`--text-heading-lg`（24px）。
  - 樣式檔移除元件牆更新紀錄頁的樣式。

## 0.17.0

### Minor Changes

- 5d9830a: 表格與圖表的資料狀態

  - 資料表格、折線圖、長條圖、堆疊圖、圓餅圖：新增 `loading`、`error`、`emptyText` 和重試（React `onRetry`、Vue `@retry`、Angular `(retry)`）。
  - 還沒有資料：載入中顯示骨架，失敗顯示說明與「重試」。
  - 已有資料：更新中保留資料，上緣跑一條細線；更新失敗也保留資料，下方加一行提示。
  - 沒有資料時會自動顯示「目前沒有資料」；頁面已經自己處理空狀態的，給 `emptyText=""` 關掉。
  - 資料表格新增 `loadingRows`（骨架列數）。
  - 圖表的第一次顯示動畫改成資料到了才播。

- 95e944e: 選項帶編號、日期上限、儀表小數

  - 下拉選單、多選下拉：選項可以是 `{ value, label }`，畫面顯示名稱、回傳編號；只給文字的用法不變。
  - 日期選擇：新增 `max`（最晚可選）；範圍外的日期、快捷和換月箭頭都不能按。
  - 儀表、量表：新增 `decimals`（固定小數位數）；儀表新增 `goodHigh`（越大越好，低於門檻才警告）。
  - 修正：量表 `goodHigh` 低於門檻時誤寫「偏高／過高」，改為「偏低／過低」。
  - 修正：下拉選單放在表單欄位裡時看不到清單；現在會顯示，點外面或按 Tab 離開會收起。

## 0.16.0

### Minor Changes

- 4c81347: 操作與判讀（只改樣式，用法不變）：
  - 點擊範圍：日期的上／下個月、篩選標籤 ✕、表格勾選與排序表頭、時間加減、說明氣泡、通知動作、麵包屑、滑桿、單獨的核取方塊，滑鼠至少 24px；觸控多數約 40px，滑桿圓點放大到 24px。
  - 狀態不只靠顏色：樹狀清單正常圓點、注意三角形、異常菱形、離線空心圓；運作狀況條降級只填滿下半截。
  - 運作狀況條手機版：每列 30 天（90 天＝ 3 列），小尺寸維持一列；名稱不會被摘要擠掉。
  - 儀表刻度字從 9px 加大到約 12px。
  - 支援 Windows 高對比模式：開關、勾選、選中項目、進度與圖表都看得見。
- 4dd7ea6: 新增 6 個元件（三框架）：

  - 標籤（`Label`）：分類、類型、數量；預設中性，另有主色、成功、警告、危險；外框、小、圓角；文字太長以省略號截斷，滑過看完整文字。
  - 分隔線（`Divider`）：橫向、直向、帶文字（例：「或」）。
  - 行內編輯（`Editable`）：點一下就地變成欄位；Enter 存、Esc 取消、離開欄位存（可改成取消）；單行、多行；必填與自訂檢查，錯誤用文字說明；儲存中狀態。
  - 工具列（`Toolbar`、`ToolbarButton`、`ToolbarSeparator`、`ToolbarText`）：一般、浮動、直向；只佔一次 Tab，方向鍵移動；切換鈕；停用的按鈕走得到但按了沒反應。
  - 展開全文（`Expand`）：先顯示幾行，超過才出現按鈕；高度平滑變化。
  - 返回頂端（`BackToTop`）：整頁或捲動區；捲過一段才浮出。

  區間滑桿（`RangeSlider`）加 `inputs`、`unit`：兩個數字輸入框和滑桿同步，超出範圍自動調整並說明原因。
  數字輸入（`NumberInput`）加「輸入被自動調整」事件：React `onAdjust`、Vue `@adjust`、Angular `(adjusted)`。
  圖示新增：tag、export、columns、list、grid、fullscreen、user。

  Angular 用 `ccLabel`、`ccDivider`、`ccEditable`、`ccToolbar`、`ccExpand`、`ccBackToTop`。

- 3a16c37: 頁籤、詳情頁籤超出寬度時，放不下的自動收進「更多」選單：
  - 不用設定。容器寬度、字級或數量改變時自動重算；選中的頁籤一定看得到。
  - 選單保留原順序、圖示、數量與分組線；左右鍵可移到「更多」，Enter 打開、Esc 關閉。
  - 詳情頁籤原本的左右滑動改由「更多」取代。
  - 操作選單的項目可帶數量（count）與讀屏說法（srLabel）；用鍵盤打開後直接按 Enter 就能選第一項。

## 0.15.0

### Patch Changes

- a191ef6: 修正熱度圖：捲動區加上定位，讀屏文字不再跑出裁切範圍、把手機頁面撐寬。

## 0.14.1

## 0.14.0

### Minor Changes

- 09e0918: 統計列加 lead（總數在前）：第一張是總數、後面是組成時，放不下一排就讓總數佔滿一列、組成在下面並排，換排的寬度依卡片最小寬自動算。頂部列層次：改成更透的毛玻璃，內容在碰到頂部列前先淡出，往下捲時陰影加深像浮起來（淡出範圍改用新變數 --top-fade，修正原本只到 60px、比頂部列短的問題）。側邊選單 React／Vue 加 linkAs，可換成 Next.js Link、React Router Link、RouterLink、NuxtLink，換頁和預先載入交給框架；Angular 補上用 navigate 交給 Router 的寫法。

## 0.13.0

### Minor Changes

- 7e15346: 新增 3 個元件（三框架）：

  - 全寬公告條（`Banner`）：頁面頂端一整條的系統公告；資訊、成功、警告、危險四種語氣（底色＋圖示＋文字）；可帶一個操作、可關閉（高度收起）；危險一律不給關閉；警告、危險讀屏立刻念。
  - 捲動區（`ScrollArea`）：原生捲動，還有內容的那一端淡出，捲到底就不淡；直向、橫向；內容超出才可用鍵盤聚焦，內容變多會自動重算。
  - 數字輸入（`NumberInput`）：減、加按鈕夾著數字（spinbutton）；值夾在範圍內並對齊間距；上下鍵、PageUp／Down、Home／End；長按 0.4 秒後連續加減、越按越快；到上下限按鈕停用；可直接輸入，Enter 或離開時才夾回範圍。

  區域重新載入（`Busy`）加 `text`：轉圈＋文字放在浮起的小膠囊，例：「更新中」。

  Angular 用 `ccBanner`、`ccScrollArea`、`ccNumberInput`（可用 ngModel、formControl）；`ccBusy` 加 `text`。

### Patch Changes

- 9232e1b: 整頁進場支援伺服器渲染：`.ly-page` 加 `data-entering` 時，要飛入的區塊在 JS 開始飛入前先透明，進場函式開始飛入（或決定不播）時自動拿掉，不會先閃出內容。減少動態效果時不藏；JS 沒載入或出錯時 3 秒後一定出現。（#56）
- f689077: 側邊選單：項目給 `href` 時畫成真正的連結 `<a>`（可中鍵、⌘／Ctrl ＋點擊開新分頁、右鍵複製連結；這些點擊交給瀏覽器、不選中），換頁事件帶點擊事件，單頁應用可 `preventDefault()` 後自己換頁。圖示可由專案自己畫（React `renderIcon`、Vue `#icon` 插槽、Angular `iconTemplate`），例：`@wucarson/amoebic-icons` 的線條版＋填滿版；`icon` 改為選填。（#44）
- 1ffd917: 統計卡（StatRow、StatTrend）放進卡片（.ly-panel）裡時改成扁平淡底：無框線、無陰影，內距 16px、卡與卡間距 8px，避免卡片裡放有陰影的卡片。獨立放在 KPI 列時維持原本浮起樣式。
- 7a5afeb: 統計卡列（StatRow、StatTrend）依寬度換行：最多 `--n` 欄，每張至少 `--st-min`（預設 140px），寬度不夠時減少欄數往下排，不再擠出卡片。手機上的數字卡列（`.ly-kpi`）也改為依寬度換行，不再橫向捲動。（#55）

## 0.12.1

### Patch Changes

- 59b276a: 分段切換：深色模式停用時，選中的滑塊改為平貼、淡框線、無陰影（原本深色滑塊樣式蓋掉停用樣式，看起來和可操作時一樣）。

## 0.12.0

### Minor Changes

- 4f9d1d2: 新增 3 個導覽與版面元件（三框架）：

  - 樹狀清單（`Tree`）：多層的案場、設備、分類；每層縮排 16px，列上可放圖示、狀態點、數量；單選或勾選（`checkable`，上層顯示全勾／部分「—」／未勾）；整棵樹只停一次 Tab，鍵盤照 WAI-ARIA tree（上下、左右收合展開、Home／End、打字跳列）；`lazy` 分支展開時才載入（`load` 事件＋`loading`）。
  - 指令面板（`CommandPalette`）：⌘K／Ctrl+K 打開，畫面上方 560px、小螢幕全螢幕；篩選名稱與說明並標出相符的字，右邊顯示快捷鍵；上下移動（到底繞回、跳過停用）、Enter 執行並關閉、Esc 先清掉輸入再關閉，焦點回到原位；`inline` 直接放在頁面裡；遠端搜尋用 `search` 事件＋`loading`。
  - 分隔欄（`Splitter`）：左右或上下兩欄之間 8px 的把手；滑過出現握把、拖曳中變主色；`min`／`max` 限制比例；方向鍵每次 10%、Home／End、Enter 或雙擊回到預設；`persist` 記住比例。

  統計卡、趨勢統計卡加選用的右上角圖示（`icon`）：32px 淡色底塊＋ 18px 圖示，重點卡用淡主色；不用紅綠（紅綠只留給變化值）；同一排全部都加。

  Angular 用 `ccTree`、`ccCommandPalette`、`ccSplitter`（兩欄用 `ccSplitFirst`、`ccSplitSecond` 標示）。

## 0.11.0

### Minor Changes

- bb07372: 新增 6 個基本元件（三框架）：

  - 進度條（`Progress`、`ProgressRing`）：數字寫在標籤旁；不確定、分段、圓環；完成／失敗配文字。
  - 載入中（`Spinner`、`Busy`）：4 種尺寸、文字旁；區域重新載入蓋半透明＋轉圈（160ms 後才出現，並擋住操作）。按鈕的轉圈改成同一款。
  - 麵包屑（`Breadcrumb`）：超過 `max` 層時中間收成「…」選單；長名稱截斷；手機只顯示上一層。
  - 摺疊面板（`Accordion`）：原生 details／summary；`single` 一次只開一列；停用列；標題層級。
  - 側邊抽屜（`Drawer`）：右／左側滑出的浮起面板；Esc、點遮罩關閉；焦點留在抽屜裡、關閉後回到原按鈕；鎖住背景捲動。
  - 滑桿（`Slider`、`RangeSlider`）：原生 range；數值格式 `format`；區間兩點至少差一個 step。

  Angular 用 `ccProgress`、`ccProgressRing`、`ccSpinner`、`ccBusy`、`ccBreadcrumb`、`ccAccordion`、`ccDrawer`（底部 `ccDrawerFooter`）、`ccSlider`、`ccRangeSlider`。

  修正：

  - 補上漏掉的色票 `--g1`～`--g3`：分段條「進行中」那段與圖例點、上傳的檔案圖示原本看不到顏色。
  - 外框頂部列改用麵包屑元件（`.ly-top .bc`，768px 以下只顯示目前頁面）；`.ly-crumb` 保留給舊寫法。

- 46cd875: 新增 8 個資料呈現元件（三框架）：
  - 描述清單（`DataList`）：「欄位：值」；沒有值顯示「—」；容器窄時改上下排。
  - 運作狀況條（`Uptime`）：一天一根，正常用中性灰、異常才上色；滑過顯示那天的狀況。
  - 熱度格（`Heatmap`）：日曆格、時段格，5 級深淺附圖例；`calendarCells()` 產生日曆資料。元件牆原本的熱度表改名 `heat-table`。
  - 倒數（`Countdown`）：標準、方塊、行內；快到期琥珀色、結束變淡。
  - 跳動數字（`Odometer`）：數字更新時每位數滾到新值；讀屏只念完整數字。
  - 複製（`Copy`）：圖示變勾、提示「已複製」2 秒；不支援剪貼簿時改成選取文字。
  - 按鍵（`Kbd`）：`mod` 依系統顯示 ⌘ 或 Ctrl。
  - 標記（`Mark`、`Highlight`）：預設淡琥珀、主色、底線；多筆時目前這筆用實色。
- 2c62728: 圖例開關：堆疊圖、折線圖的圖例改成按鈕，點一下隱藏或顯示那個系列（至少留一個；堆疊圖總數跟著重算，讀屏只念看得到的系列）。折線圖多系列：任一系列給 `unit`／`color`／`dashed` 或超過 2 條時，每條一個系列色，單位不同各用一個 Y 軸（最多 4 條線、3 個軸：左 1、右 2；圖寬 520px 以下右邊只畫第一個軸），提示框放在游標旁並列出每條的值；點圖例時隱藏的線淡出、顯示的線由左往右畫出，其餘線、刻度、軸寬一起平順變形（減少動態效果時直接切換）。堆疊圖 `valueLabels="peak"` 時左側加縱軸（刻度 3 等分的整數，對齊格線；手機寬度簡寫成 4k），沒有數字的長條也讀得出大約多少。原本「主線＋比較虛線」的用法不變。圖表數值的單位是 % 時緊接數字（87%）。
- 6c90da2: 錯誤頁主視覺改成霓虹燈管：狀態碼或圖示由一筆彎成的燈管組成（玻璃管、發光芯、光暈、管壁反光，兩端小金屬頭），顏色一律跟隨主色。游標靠近那段燈管變亮、光灑在頁面上（手機點一下也會亮）；換情況時舊字熄滅、新字一支支閃兩下後點亮。各情況用動態區分：偶爾有一段接觸不良閃一下（5xx 較急）、429／503 慢慢呼吸、維護中時鐘外圈有亮光繞圈。交叉處看得出前後；管徑跟著字的大小，手機上較細。API 不變；減少動態時完整點亮不閃。主視覺開啟後尺寸改為 380×170。
- 981431c: 錯誤頁主視覺：新增 `ErrorArt`（React／Vue／Angular）與 `core/error-art`。WebGL 光點聚成狀態碼或圖示，換情況時炸散再重組，游標靠近會推開；減少動態時停在組好的畫面，不支援 WebGL 時顯示裡面的文字狀態碼或圖示。錯誤頁窄版改看頁面本身寬度（容器查詢，440px 以下），放在外框內容區、手機都一致。
- 787d36c: 錯誤頁版型補齊網頁錯誤：新增 400 連結有誤、401 登入逾時、429 操作太頻繁（倒數後才能重試）、502／504 伺服器沒回應、503 系統忙碌、不支援的瀏覽器；409、413、415、422 標明在原畫面提示、不換頁。新增靜態範本 `templates/unsupported-browser.html`（不靠框架，IE 11 可顯示）；`npx amoebic layout` 能辨識新的錯誤頁路徑。
- ecd0a03: 儀表（Gauge）危險時，數值弧末端光暈一亮一暗（1.6 秒一輪；減少動態時固定不閃）。趨勢統計卡（StatTrend）新增 `deltaUnit: 'pt'`，比例的變化寫「個百分點」；統計數字加千分位（1,204）。量測元件補上三框架比對案例。
- aad8878: 新增 `npx amoebic measure <網址…>`：用 Chrome 在 1920／1440／1024／900／768／390 實際打開頁面量版面，列出不符的規則與改法（不改檔；`--strict` 有問題時結束代碼 2）。量的規則：外框邊緣切齊（frame-edges）、頁寬依類型（page-width）、文字對齊線（text-line）、頂部列同高（bar-heights）、內外圓角（nested-radius）、同層同樣式（same-level-style、kpi-same-level）、落單區塊（no-orphan）、平板側欄收合（rail）、捲動區陰影裁切（scroll-shadow）、手機抽屜點外面與 Esc 能否關閉（drawer-close）。不需額外套件（Node 22 以上，直接用 Chrome DevTools Protocol）。

  `npx amoebic layout` 新增兩條讀原始碼的規則：外框有選單鈕卻沒有抽屜遮罩（drawer-close）、數字卡沒包在 .ly-kpi（kpi-same-level）。`npx amoebic check --fix` 的間距：只差 2px 且最接近的 token 只有一個時也自動換（例：9px → var(--space-2)），剛好在兩個中間只列建議。

  修正詳情頁頁籤列（.ly-tabs）的陰影被捲動區裁切。

- fcddfb5: 積木：畫面用「版型 → 組合積木 → 排列積木 → 元件」拼出來，不寫自訂 CSS。
  - 排列積木（class）：`.ly-stack`、`.ly-row`、`.ly-grid`（`data-cols`、`data-gap`）、`.ly-panel-head`；`.ly-panel` 列為區塊卡片。
  - 組合積木規格 `blocks/*.json`：篩選列、表格批次列、卡片頁首、區塊標題＋動作、表單操作列，附 React／Vue／Angular 範例（`npx amoebic explain 篩選列 --code`）。
  - 檢查：寫死的間距（margin、padding、gap）與字級（font-size）也會抓、可 `--fix`；新規則 `layout-css`（自己寫排列或卡片樣式）；`pattern` 加組合積木拼錯、表單操作列按鈕一大一小。
  - AI skill 隨套件發佈（`skills/amoebic-ui`），專案執行 `npx skills sync -y` 連結。
  - 修正：次要按鈕撐寬時文字置中；`.ly-actions` 只有直接放在頁面時才在窄螢幕固定到底部（卡片、對話框裡維持原位）。
  - 檢查：頁面標題列已有主要按鈕時，卡片裡表單的送出也用主要按鈕 → 警告（表單操作列規則補上這個情況）。
  - 版型診斷：頁面寫了 `data-layout` 就照宣告的版型檢查（照規格做的詳情頁不再「判斷不出」）。
  - 文件：skill 的樣式引入寫法和其他文件一致；搜尋與標籤建議（TagSearch）說明改為清單也適用，篩選列寫清楚 tags 放什麼。
- 2c62728: 新增第一次顯示的動態（預設關閉）：統計卡、趨勢統計卡、分段統計條、長條圖、堆疊圖、圓餅圖、折線圖、儀表、量表、迷你趨勢線給 `animate` 時，數字從 0 滾上來、長條由 0 長出來、折線由左往右畫出、圓環轉開；之後換值照舊滾動更新。數字滾動保留小數位數（6,428.6 不再滾成 6,429）。整頁進場（飛入，和元件展示牆同一套）：React `usePageEnter(ref)`、Vue `v-enter`、Angular `ccEnter`，數字卡、摘要、內容區塊依位置飛入，標題列淡入。堆疊圖新增 `valueLabels="peak"`：只標最高的一根，其他滑過才顯示（一個月 31 天時數字不再疊在一起）。儀表數值弧改變時有過渡。減少動態效果時都不播。
- f9b26ae: 外框改成浮起的圓角區塊：側欄離畫面左、上、下緣 12px；頂部列撐滿內容欄，與側欄、畫面右緣、頂端各留 12px，捲動時固定，上方空隙用頁面底色遮住；側欄品牌列與頂部列中線對齊。頂部列加入語言（.ly-top-lang）與深淺色切換（.ly-top-theme）。1279px 以下搜尋 240px；1024px 以下左右邊距 20px；768px 以下頂部列離左右 12px、高 52px、加安全區域，搜尋收成圖示鈕（.ly-top-find），點開時頂部列加 .is-search 展開成整列。圖示新增 globe、sun、moon。

  側欄可收合成圖示列：頂部列左側的側欄鈕（.ly-top-menu）在 769px 以上收合／展開側欄、768px 以下開關抽屜；769–1024px 預設收合。一致性修正：頂部列內距跟著頁面邊距（內容左右對齊）；手機頂部列離左右 16px 與內容對齊；搜尋框與按鈕同高 32px；外框框線改用 --line-subtle 與內容卡片一致；手機側欄抽屜離左 16px、上下 8px、圓角 14px。

  頁面上的區塊統一樣式：側欄、頂部列、總覽統計卡與內容區塊同用 --r-2xl 圓角、--shadow、卡片底色（手機一律 16px）；統計卡放在區塊裡時仍是小格子。內容寬度：總覽、列表撐滿；詳情最寬 --layout-max、表單 760px，皆改靠左（起點與頂部列對齊）；錯誤頁維持置中。

  間距與內外圓角：總覽統計卡之間、內容區塊之間同用 --layout-gap，內距同為 20px（手機圓角、內距 16px，間距 12px）；1024px 以下落單的區塊撐滿整列。區塊裡可滑過的項目離邊緣 8px、圓角＝區塊圓角 − 8px；側欄項目、頂部列搜尋框同樣依外框圓角扣掉間距。內容區塊左右邊緣與頂部列對齊（內容欄左右 12px，手機 16px），頂部列內距 20px。

  間距改用 8px 規則：--layout-gap 改 16px（手機 8px）；外框離畫面邊緣與彼此 16px；區塊內距 24px（手機 16px）；手機頂部列高 48px；側欄與區塊裡可滑過的項目離邊緣 8px，圓角＝外框圓角 − 8px。手機側欄抽屜加遮罩（.ly-scrim），點遮罩或按 Esc 關閉。

  頁面標題列（.ly-head）左右內縮一個區塊內距（24px，手機 16px），與頂部列、卡片內文對齊。

  修正手機 KPI 列陰影被裁切：橫向捲動區預留陰影空間並延伸到畫面邊緣。

- 591035e: AI 流程：
  - 新指令 `npx amoebic info`：框架、套件版本、引入、skill 是否和套件一致、已用元件、版面 class 與宣告的版型（`--json` 給工具用）。skill 載入時自動執行。
  - skill 拆成入口＋分主題說明（版面、改外觀、套件沒有的元件），只讀需要的部分；新增「改外觀五級」：元件參數 → 積木參數 → 局部 token → 全站 token → 回報缺少的用法。
  - `npx amoebic layout` 最後的說明行改列出這次出現的版型。
- 4251800: 資料表格（DataTable）新增勾選：`selectable`＋`selected`（React `onSelectedChange`、Vue `v-model:selected`、Angular `[(selected)]`）。第一欄核取方塊、表頭全選本頁（部分勾選為半選，讀屏念「已選 2／4」）、選中列淡主色底；全選只動本頁，其他頁的勾選保留。`amoebic check` 發現表格儲存格裡自己放核取方塊時，提示改用 `selectable`。
- c53cb7f: 新增提示（Tooltip）：圖示按鈕、縮寫旁的幾個字說明。停留 500ms 出現在上方（放不下換到下方、貼邊往內推），移到隔壁免等，Esc 只關提示，鍵盤聚焦才顯示，觸控長按；可帶快捷鍵（`shortcut`）。React／Vue `<Tooltip label>` 包住觸發元素，Angular `<span ccTooltip="…">`；觸發元素自動加 `aria-describedby`。`amoebic check` 發現按鈕用 `title` 當提示時，提示改用 Tooltip。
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

- a60109c: 側邊抽屜：遮罩加上和外框相同的圓角（`border-radius: inherit`）。Chrome 有時不會把背景模糊的遮罩裁成父層的圓角，四個角會露出方角。
- 840aed5: 版型修正：
  - 頂部列的圖示按鈕與搜尋改用「內圓角＝外圓角－間距」（桌面 20−12、手機 16−8，都是 8px）。
  - 頁首的期間選擇器：日期文字與選擇器右緣對齊；540px 以下換到下一列並撐滿整列。
  - 期間選擇器寬度改變時重新定位選中片（core 新增 `watchPeriodPill`）。
- 2eabc4d: 電力潮流圖同步 Filled 設備圖示、180ms hover 過渡與扁平／Swiss 無陰影分層；從詳情頁下載時保留完整元件規格。
- 2c62728: 浮動頂部列：捲動時從畫面頂端到頂部列底緣整段漸層淡出，內容碰到頂部列就開始變淡，不再在上方空隙重新露出或被實心色帶硬切。

## 0.10.0

### Minor Changes

- 新增第 6 種版型「錯誤頁」（error-page）：404、403、500、維護中、離線五種情況，`.ly-error*` class、規格 `layouts/error-page.json`，工具會檢查標題、主要按鈕數與有沒有出路（not-found、500 等頁面不再標「不適用」）。外框補上頂部列：`.ly-top-start`／`.ly-top-end` 左右兩組、系統狀態、通知數字，工具會檢查頂部列圖示按鈕的名稱。登入頁、註冊頁等不在版型範圍，工具標「不適用」。圖示新增 `eye`、`eyeOff`、`menu`、`bell`、`refresh`、`wifiOff`。Vue `TextField` 的 `name`、`type`、`autocomplete` 等屬性改放到輸入框上（同 React），`class` 仍在外框。

## 0.9.1

### Patch Changes

- 修正外框版型放進專案後跑版（#26）：外框當整頁用時去掉瀏覽器預設的 body 邊距，四周不再露出白邊；`.ly-nav` 改成直排 flex，側邊選單撐滿整個高度。React 套件入口加上 `'use client'`（#24），Next.js App Router 的 Server Component 可以直接引入，不用再自己包一層；Vite 等其他打包工具會忽略這行（可能出現一則可忽略的提示）。

## 0.9.0

### Minor Changes

- 新增版型與列表項目：五種版型（外框、清單頁、詳情頁、表單頁、儀表板）的規格隨 styles 發佈到 `layouts/`，components.css 加 `.ly-*` 版面 class，tokens 加 `--layout-gutter`、`--layout-gap`、`--layout-max`；新指令 `npx amoebic layout [路徑]` 判斷每頁的版型並列出不符的規則（`--review` 人工驗收、`--json`），`npx amoebic explain 清單頁` 十行內說明版型；錯誤頁、展示頁標「不適用」。新元件列表項目（React／Vue `ListItem`、Angular `li[ccListItem]`）：通知、公告這類一列一則訊息，未讀用淡底加圓點。示範專案加四個版型範例頁（`?page=list-page` 等）。

## 0.8.0

### Minor Changes

- 套件沒有的元件改成「草稿 → 回報 → 確認」：專案寫 `amoebic-custom/<名稱>.json`（格式同規格檔，多 `considered`：考慮過哪些元件、為什麼不適合），`npx amoebic check` 用草稿檢查結構、狀態同步、讀屏名稱，新規則 `custom` 檢查草稿本身；新指令 `npx amoebic missing` 列出草稿，`--issue <名稱>` 產生不含路徑與專案名稱的 issue 內文。`explain` 名稱比對先找完全相同（segmented 不再對到 segmented-bar）。

## 0.7.0

### Minor Changes

- `npx amoebic check` 跟著專案實際的外觀：寫死的值改用專案已安裝的 tokens.css（加上專案自己在 `:root` 改的值）比對，下載紫色主色、14px 圓角時建議與 `--fix` 都換對；元件 class 也改讀已安裝的 components.css。新增 `appearance` 規則：下載包附 `appearance.json`（`locked: true`）時，擋下重新定義套件 token、改 `data-ui` 等風格屬性、`<html>` 少了下載時的風格、改過套件樣式檔；一般 npm 安裝不受影響。

## 0.6.0

### Minor Changes

- 新增專案檢查 `npx amoebic check`：抓手刻元件（依內容建議元件：選項數量、可否複選、是否一段期間）、寫死的色碼與圓角陰影、覆寫元件 class、自拼結構不符規格、缺讀屏名稱、群組欄位沒加 group、引入錯誤；看得懂 React／Vue／Angular 元件寫法，純 Node、不開瀏覽器；`--changed` 只列改過的檔案、`--fix` 自動換成 token、`npx amoebic explain <規則或元件>` 十行內說明。

## 0.5.1

### Patch Changes

- 主色由 `#1f6fff` 微調為 `#1a66f0`：白字對比 4.4:1 → 5.0:1，達 WCAG AA（主要按鈕、選中狀態、焦點框、光暈跟著變）。
- 熱度格數字對比都 ≥ 4.5：淺格用深字、深格用白字，底色跳過兩種字色都不夠清楚的中間色。

## 0.5.0

### Minor Changes

- 規格檔：form-field 加群組標籤（group-label），data-table 說明自訂儲存格；COMPONENTS.md 加兩個變體。

## 0.4.0

### Minor Changes

- 元件樣式接上公開 token（`--color-*`、`--radius-*`、`--state-*`、`--control-*`），改 token 外觀跟著變（預設外觀不變）；附規格檔 `contracts/*.json`（新增 `states`、`properties`）與 `COMPONENTS.md`；README。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0

### Minor Changes

- 349787d: 停用樣式：下拉、多選、日期、時間、標籤搜尋、分段切換、期間選擇停用時顯示同表單欄位的停用樣式（淡灰底、淡邊框、無陰影、文字改次要色），根元素加 `.dis`。

  - Angular：這 7 個元件與單選新增 `disabled` 輸入（不用表單時也能停用）
  - 契約：7 個元件加 `dis` class；分段切換、期間、時間的 `.dis` 與 `aria-disabled` 同步
