# @wucarson/amoebic-react

## 0.23.0

### Minor Changes

- 6eedff2: 新增音效開關、帳號選單；告警清單可以出聲

  - **音效開關** `SoundToggle`：點喇叭打開面板，可以靜音、調音量，「異常」「注意」各自從六款音色選；設定全站共用、記在這台電腦、多個分頁同步。自己的通知也能用 `sound.alert('bad')`。
  - **帳號選單** `AccountMenu`：769px 以上是頭像下方的選單；768px 以下從底部滑出，並收進音效、深色模式、語言，頂部列對應的按鈕自動隱藏。
  - **告警清單** `AlertList`：`sound` 新告警響一次（預設關閉）；同時多筆只響最嚴重的一次、10 秒內不重複、多個分頁只響一次。`soundRepeat` 還有異常沒確認時每隔幾分鐘再響（預設不重複）。
  - 圖示新增 `volume`、`volumeOff`、`tune`、`logout`。
  - 頂部列的通知數字移到鈴鐺右上角外側，不再蓋住圖示。
  - 修正 `npx amoebic check`：按鈕加上頂部列的位置 class（例：`ly-top-menu`、`ly-top-lang`）會被誤報。

### Patch Changes

- Updated dependencies [6eedff2]
- Updated dependencies [6eedff2]
  - @wucarson/amoebic-core@0.23.0
  - @wucarson/amoebic-styles@0.23.0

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

### Patch Changes

- Updated dependencies [e2c4d14]
  - @wucarson/amoebic-core@0.22.0
  - @wucarson/amoebic-styles@0.22.0

## 0.21.0

### Minor Changes

- cf03959: 新增卡片分區；卡片標題改為 16px、描述清單可以標單位

  - **卡片分區** `CardSections`、`CardSection`：卡片裡的分組，有淡底、細線、只留間距三種樣式；樣式設在外層，一張卡片只用一種。可以設最多 2–3 欄，放不下自動換行。
  - **描述清單** `DataList`：每筆資料可以加 `unit`，單位用 12px 灰字接在值後面。
  - **卡片標題**：`.ly-panel` 的標題由 14px 改為 16px，和分區小標（14px）分出層級。
  - 修正 React：`style` 用字串寫 CSS 變數（例：`style="--dli-w:96px"`）沒有作用。

### Patch Changes

- Updated dependencies [cf03959]
  - @wucarson/amoebic-core@0.21.0
  - @wucarson/amoebic-styles@0.21.0

## 0.20.0

### Minor Changes

- 662d0ab: 新增三個戰情室元件：狀態燈格、告警清單、自動更新指示

  - **狀態燈格** `StatusGrid`：一格一台設備，正常安靜、異常才搶眼；三種尺寸（符號、名稱、名稱＋數值），點數量可篩選，方向鍵移動。
  - **告警清單** `AlertList`：未確認在前，可以確認；重複的合併成一列。正在往下看時不跳動，改顯示「有 N 筆新告警」；新告警會觸發 `onNew`（Vue、Angular：`new`），可用來播放音效或送通知。
  - **自動更新指示** `RefreshStatus`：顯示資料多久前更新；太久沒更新、連線中斷時變明顯，可以立即重試。

### Patch Changes

- Updated dependencies [662d0ab]
  - @wucarson/amoebic-core@0.20.0
  - @wucarson/amoebic-styles@0.20.0

## 0.19.0

### Minor Changes

- 482b705: 篩選標籤可以選圓角，標籤與狀態徽章預設改成 8px 圓角

  - **外觀改變**：篩選標籤、狀態徽章、數字卡漲跌標籤、欄位旁提示標籤的預設圓角從膠囊（999px）改成 8px。要維持膠囊，在 `:root` 設 `--radius-tag: 999px`。
  - 篩選標籤：新增 `shape`（`pill` 膠囊、`rounded` 圓角、`square` 小圓角）；不給就跟著全站設定。
  - Token：新增 `--radius-tag`，只管標籤與徽章；原本用 `--radius-pill` 改標籤圓角的專案，請改設 `--radius-tag`。開關、數量圓點仍用 `--radius-pill`。
  - 詳情頁摘要：左右內距和標題、區塊內文對齊。
  - 32px 以下的小按鈕、欄位與標籤有圓角上限（8–12px），圓角調大時不會變成膠囊；要膠囊時把圓角 token 設成 999px 仍有效。
  - Token：新增 `--radius-line`，設成 `999px` 時，按鈕、輸入框、下拉、分段切換、頁碼、頁籤與選單選項都變成膠囊；沒設定就維持原本圓角。卡片、面板、表格、多行輸入框不受影響。

### Patch Changes

- Updated dependencies [482b705]
  - @wucarson/amoebic-core@0.19.0
  - @wucarson/amoebic-styles@0.19.0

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

### Patch Changes

- Updated dependencies [bbad79a]
  - @wucarson/amoebic-core@0.18.0
  - @wucarson/amoebic-styles@0.18.0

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

### Patch Changes

- Updated dependencies [5d9830a]
- Updated dependencies [95e944e]
  - @wucarson/amoebic-core@0.17.0
  - @wucarson/amoebic-styles@0.17.0

## 0.16.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [4c81347]
- Updated dependencies [4dd7ea6]
- Updated dependencies [3a16c37]
  - @wucarson/amoebic-styles@0.16.0
  - @wucarson/amoebic-core@0.16.0

## 0.15.0

### Minor Changes

- bc5f354: 錯誤頁主視覺：點燈管會接觸不良閃一下，連點 4–9 下出現裂縫，第 10 下破裂（火花、碎片、冒煙後熄滅），之後那支不再反應；停手超過 2 秒連點次數歸零、裂縫保留。新增 breakable 參數（預設 true），false 可關閉。

### Patch Changes

- Updated dependencies [bc5f354]
- Updated dependencies [a191ef6]
  - @wucarson/amoebic-core@0.15.0
  - @wucarson/amoebic-styles@0.15.0

## 0.14.1

### Patch Changes

- 8eb4564: 伺服器渲染（Next.js 等，React 18）不再出現 useLayoutEffect 警告：量版面、放動畫的效果在伺服器改用 useEffect，瀏覽器裡行為不變。影響提示、資訊彈窗、日期／期間選擇、側邊選單、統計列、分段統計條、趨勢統計卡、儀表、資料表格與圖表。
  - @wucarson/amoebic-core@0.14.1
  - @wucarson/amoebic-styles@0.14.1

## 0.14.0

### Minor Changes

- 09e0918: 統計列加 lead（總數在前）：第一張是總數、後面是組成時，放不下一排就讓總數佔滿一列、組成在下面並排，換排的寬度依卡片最小寬自動算。頂部列層次：改成更透的毛玻璃，內容在碰到頂部列前先淡出，往下捲時陰影加深像浮起來（淡出範圍改用新變數 --top-fade，修正原本只到 60px、比頂部列短的問題）。側邊選單 React／Vue 加 linkAs，可換成 Next.js Link、React Router Link、RouterLink、NuxtLink，換頁和預先載入交給框架；Angular 補上用 navigate 交給 Router 的寫法。

### Patch Changes

- Updated dependencies [09e0918]
  - @wucarson/amoebic-core@0.14.0
  - @wucarson/amoebic-styles@0.14.0

## 0.13.0

### Minor Changes

- 7e15346: 新增 3 個元件（三框架）：

  - 全寬公告條（`Banner`）：頁面頂端一整條的系統公告；資訊、成功、警告、危險四種語氣（底色＋圖示＋文字）；可帶一個操作、可關閉（高度收起）；危險一律不給關閉；警告、危險讀屏立刻念。
  - 捲動區（`ScrollArea`）：原生捲動，還有內容的那一端淡出，捲到底就不淡；直向、橫向；內容超出才可用鍵盤聚焦，內容變多會自動重算。
  - 數字輸入（`NumberInput`）：減、加按鈕夾著數字（spinbutton）；值夾在範圍內並對齊間距；上下鍵、PageUp／Down、Home／End；長按 0.4 秒後連續加減、越按越快；到上下限按鈕停用；可直接輸入，Enter 或離開時才夾回範圍。

  區域重新載入（`Busy`）加 `text`：轉圈＋文字放在浮起的小膠囊，例：「更新中」。

  Angular 用 `ccBanner`、`ccScrollArea`、`ccNumberInput`（可用 ngModel、formControl）；`ccBusy` 加 `text`。

- f689077: 側邊選單：項目給 `href` 時畫成真正的連結 `<a>`（可中鍵、⌘／Ctrl ＋點擊開新分頁、右鍵複製連結；這些點擊交給瀏覽器、不選中），換頁事件帶點擊事件，單頁應用可 `preventDefault()` 後自己換頁。圖示可由專案自己畫（React `renderIcon`、Vue `#icon` 插槽、Angular `iconTemplate`），例：`@wucarson/amoebic-icons` 的線條版＋填滿版；`icon` 改為選填。（#44）

### Patch Changes

- Updated dependencies [7e15346]
- Updated dependencies [9232e1b]
- Updated dependencies [f689077]
- Updated dependencies [1ffd917]
- Updated dependencies [7a5afeb]
  - @wucarson/amoebic-core@0.13.0
  - @wucarson/amoebic-styles@0.13.0

## 0.12.1

### Patch Changes

- Updated dependencies [59b276a]
  - @wucarson/amoebic-styles@0.12.1
  - @wucarson/amoebic-core@0.12.1

## 0.12.0

### Minor Changes

- 4f9d1d2: 新增 3 個導覽與版面元件（三框架）：

  - 樹狀清單（`Tree`）：多層的案場、設備、分類；每層縮排 16px，列上可放圖示、狀態點、數量；單選或勾選（`checkable`，上層顯示全勾／部分「—」／未勾）；整棵樹只停一次 Tab，鍵盤照 WAI-ARIA tree（上下、左右收合展開、Home／End、打字跳列）；`lazy` 分支展開時才載入（`load` 事件＋`loading`）。
  - 指令面板（`CommandPalette`）：⌘K／Ctrl+K 打開，畫面上方 560px、小螢幕全螢幕；篩選名稱與說明並標出相符的字，右邊顯示快捷鍵；上下移動（到底繞回、跳過停用）、Enter 執行並關閉、Esc 先清掉輸入再關閉，焦點回到原位；`inline` 直接放在頁面裡；遠端搜尋用 `search` 事件＋`loading`。
  - 分隔欄（`Splitter`）：左右或上下兩欄之間 8px 的把手；滑過出現握把、拖曳中變主色；`min`／`max` 限制比例；方向鍵每次 10%、Home／End、Enter 或雙擊回到預設；`persist` 記住比例。

  統計卡、趨勢統計卡加選用的右上角圖示（`icon`）：32px 淡色底塊＋ 18px 圖示，重點卡用淡主色；不用紅綠（紅綠只留給變化值）；同一排全部都加。

  Angular 用 `ccTree`、`ccCommandPalette`、`ccSplitter`（兩欄用 `ccSplitFirst`、`ccSplitSecond` 標示）。

### Patch Changes

- Updated dependencies [4f9d1d2]
  - @wucarson/amoebic-core@0.12.0
  - @wucarson/amoebic-styles@0.12.0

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
- 981431c: 錯誤頁主視覺：新增 `ErrorArt`（React／Vue／Angular）與 `core/error-art`。WebGL 光點聚成狀態碼或圖示，換情況時炸散再重組，游標靠近會推開；減少動態時停在組好的畫面，不支援 WebGL 時顯示裡面的文字狀態碼或圖示。錯誤頁窄版改看頁面本身寬度（容器查詢，440px 以下），放在外框內容區、手機都一致。
- ecd0a03: 儀表（Gauge）危險時，數值弧末端光暈一亮一暗（1.6 秒一輪；減少動態時固定不閃）。趨勢統計卡（StatTrend）新增 `deltaUnit: 'pt'`，比例的變化寫「個百分點」；統計數字加千分位（1,204）。量測元件補上三框架比對案例。
- 2c62728: 新增第一次顯示的動態（預設關閉）：統計卡、趨勢統計卡、分段統計條、長條圖、堆疊圖、圓餅圖、折線圖、儀表、量表、迷你趨勢線給 `animate` 時，數字從 0 滾上來、長條由 0 長出來、折線由左往右畫出、圓環轉開；之後換值照舊滾動更新。數字滾動保留小數位數（6,428.6 不再滾成 6,429）。整頁進場（飛入，和元件展示牆同一套）：React `usePageEnter(ref)`、Vue `v-enter`、Angular `ccEnter`，數字卡、摘要、內容區塊依位置飛入，標題列淡入。堆疊圖新增 `valueLabels="peak"`：只標最高的一根，其他滑過才顯示（一個月 31 天時數字不再疊在一起）。儀表數值弧改變時有過渡。減少動態效果時都不播。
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

- 6c90da2: 錯誤頁主視覺改成霓虹燈管：狀態碼或圖示由一筆彎成的燈管組成（玻璃管、發光芯、光暈、管壁反光，兩端小金屬頭），顏色一律跟隨主色。游標靠近那段燈管變亮、光灑在頁面上（手機點一下也會亮）；換情況時舊字熄滅、新字一支支閃兩下後點亮。各情況用動態區分：偶爾有一段接觸不良閃一下（5xx 較急）、429／503 慢慢呼吸、維護中時鐘外圈有亮光繞圈。交叉處看得出前後；管徑跟著字的大小，手機上較細。API 不變；減少動態時完整點亮不閃。主視覺開啟後尺寸改為 380×170。
- 840aed5: 版型修正：
  - 頂部列的圖示按鈕與搜尋改用「內圓角＝外圓角－間距」（桌面 20−12、手機 16−8，都是 8px）。
  - 頁首的期間選擇器：日期文字與選擇器右緣對齊；540px 以下換到下一列並撐滿整列。
  - 期間選擇器寬度改變時重新定位選中片（core 新增 `watchPeriodPill`）。
- Updated dependencies [bb07372]
- Updated dependencies [46cd875]
- Updated dependencies [2c62728]
- Updated dependencies [a60109c]
- Updated dependencies [6c90da2]
- Updated dependencies [981431c]
- Updated dependencies [787d36c]
- Updated dependencies [ecd0a03]
- Updated dependencies [aad8878]
- Updated dependencies [840aed5]
- Updated dependencies [fcddfb5]
- Updated dependencies [2c62728]
- Updated dependencies [2eabc4d]
- Updated dependencies [f9b26ae]
- Updated dependencies [591035e]
- Updated dependencies [4251800]
- Updated dependencies [c53cb7f]
- Updated dependencies [2c62728]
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

- 表單欄位加群組用法（group）：放單選、勾選清單、日期等元件，不包輸入框外框，外框改 role="group"、標籤用 aria-labelledby 對應；資料表格加自訂儲存格：`cells={{ 欄位: (row) => … }}`。

## 0.4.0

### Minor Changes

- 附 `AI.md`（給 AI 的使用規則與元件清單）；README。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0

### Minor Changes

- 0d21d51: React 表單整合：11 個會產生值的元件支援受控與非受控兩種用法，可直接接原生 `<form>` 與 React Hook Form（`Controller`）。

  - 非受控：`defaultValue`／`defaultChecked`
  - `name`：輸出隱藏欄位，原生表單送出、`FormData` 拿得到值（開關、勾選同原生：開啟時送 "on"）
  - `ref`：指向可聚焦的元素（下拉、標籤搜尋＝輸入框；多選＝按鈕；日期＝日期欄）
  - `onBlur`：焦點離開整個元件時呼叫（標記 touched）
  - 新增 `disabled`：單選（整組）、分段切換、下拉、多選、日期、期間、時間、標籤搜尋
  - 多選、日期、期間、時間、分段切換、開關的 `value`／`checked` 改成選填
  - 日期選完後焦點回到日期欄；標籤搜尋的輸入字會跟著 `value` 更新

### Patch Changes

- 349787d: 停用樣式：下拉、多選、日期、時間、標籤搜尋、分段切換、期間選擇停用時顯示同表單欄位的停用樣式（淡灰底、淡邊框、無陰影、文字改次要色），根元素加 `.dis`。

  - Angular：這 7 個元件與單選新增 `disabled` 輸入（不用表單時也能停用）
  - 契約：7 個元件加 `dis` class；分段切換、期間、時間的 `.dis` 與 `aria-disabled` 同步

- Updated dependencies [04cb7d0]
- Updated dependencies [349787d]
  - @wucarson/amoebic-core@0.2.0
  - @wucarson/amoebic-styles@0.2.0
