# Amoebic UI：給 AI 的使用規則（React）

這份檔案隨 `@wucarson/amoebic-react` 發佈。在專案裡寫介面前先讀完。

## 規則
1. **用套件，不要重刻**：下表有的元件一律從 `@wucarson/amoebic-react` 引入。不要自己寫同樣的元件，也不要用其他 UI 函式庫或 Tailwind 重做外觀。
2. **安裝與引入**：`npm i @wucarson/amoebic-react @wucarson/amoebic-styles @wucarson/amoebic-tokens`（三個都要列在 package.json；套件在 GitHub Packages，專案要有 `.npmrc`）。入口各引入一次 `@wucarson/amoebic-tokens/tokens.css` 和 `@wucarson/amoebic-styles`（見範例）。不要覆寫元件的 class。
3. **顏色、尺寸用 token**：寫版面或自訂樣式時用 CSS 變數（`--color-*`、`--radius-*`、`--space-*`、`--text-*`、`--shadow-*`），不要寫死色碼與數值。
4. **要改外觀就改 token**：在 `:root` 或元件外層改值，元件會一起變。下載包（`node_modules/@wucarson/amoebic-styles/appearance.json` 寫 `locked: true`）的外觀已鎖定：不要改 token、`data-ui`、套件樣式檔；要換外觀回元件牆調好再下載。
   - 狀態：`--state-hover-bg`、`--state-selected-bg`、`--state-selected-fg`、`--state-checked`、`--state-disabled-*`、`--state-focus-ring`
   - 控制項：`--control-height-sm|md|lg`、`--control-padding-x`、`--control-radius`
5. **套件沒有的元件**：先寫草稿 `amoebic-custom/<名稱>.json`（格式同規格檔，多寫 `considered`：考慮過哪些元件、為什麼不適合；說明：`npx amoebic explain custom`），照草稿用上面同一套 token 做，狀態 class 照慣例（`.on` 選中、`.open` 展開、`.dis` 停用、`.bad` 錯誤），滑過與聚焦用 `:hover`、`:focus-visible`。完成時跑 `npx amoebic missing` 回報給使用者；使用者同意前不要送 issue。
6. **常見組合**：單選、勾選清單、日期要標籤或錯誤訊息時，包在表單欄位的群組用法（group）裡，不要自己拼標籤；表格儲存格要放徽章等元件時用自訂儲存格（見範例），不要自己做表格。
7. **無障礙照規格檔**：鍵盤、role、aria 由元件處理；要的 `label`／`aria-label` 一定要給。
8. 表單值：`value`＋`onChange`（受控）或 `defaultValue`＋`name`（非受控）；勾選類用 `checked`。
9. **畫面用拼的，不寫自訂 CSS**：版型（整頁區域）→ 組合積木（常見元件組合的固定拼法）→ 排列積木（`.ly-stack`、`.ly-row`、`.ly-grid`、`.ly-panel`、`.ly-panel-head`，間距用 `data-gap`）→ 元件。一般頁面不需要任何自訂樣式；真的要寫，先說明原因。
10. **版面照版型**：新頁面先看 `npx amoebic explain 清單頁`（或詳情頁、表單頁、儀表板、錯誤頁、外框），外框與區域用 `.ly-*` class（`ly-page`＋`data-layout`、`ly-head`、`ly-filters`、`ly-body`…），間距用 `--layout-gap`、`--layout-gutter`；改既有頁面前先跑 `npx amoebic layout <頁面>`，照報告與 `migrate` 步驟改；頁面跑起來後用 `npx amoebic measure <網址>` 在六種寬度實際量對齊、間距、圓角、陰影與手機抽屜。
11. **完成前跑 `npx amoebic check --changed`**：照訊息 `→` 後面的修法改到 `✓ 沒有問題`；寫死的值等於 token 時 `--fix` 自動換；看不懂規則用 `npx amoebic explain <規則>`。刻意的例外寫 `// amoebic-ignore <規則>: 原因`。
12. **動態（預設關閉）**：總覽、儀表板要有進場與數字跑動時，頁面最外層（`.ly-page`）加 `usePageEnter(ref)`：數字卡、摘要、內容區塊依位置飛入（伺服器渲染的專案，例：Next.js，`.ly-page` 再加 `data-entering`，進場前不會先閃出內容）；統計卡、分段統計條、圖表、儀表、量表、迷你趨勢線給 `animate`：第一次顯示時數字從 0 滾上來、長條由 0 長出來、折線由左往右畫出。類別多（例：一個月 31 天）的堆疊圖給 `valueLabels="peak"` 只標最高的一根。減少動態效果時都不播，不用自己判斷。
13. **圖表**：折線圖最多 4 條線、3 種單位（左 1、右 2 軸）；單位不同的量給各系列 `unit` 會自動分軸，不要做切換鈕一次只看一條。圖例內建點選隱藏或顯示（有過渡），不要另外做。堆疊圖類別多（例：一個月 31 天）用 `valueLabels="peak"`：只標最高的一根並自動加縱軸。超過上限改用多張小圖或表格。
## 範例
```tsx
import '@wucarson/amoebic-tokens/tokens.css';        // 入口引入一次：token（自訂樣式用）
import '@wucarson/amoebic-styles/components.css';    // 入口引入一次：元件樣式
import { Button, Combo, DataTable, FormField, RadioGroup, StatusBadge, TextField, type BadgeTone } from '@wucarson/amoebic-react';

<TextField label="案件名稱" required value={title} onChange={(e) => setTitle(e.target.value)} />
<FormField label="所屬專案" required>
  <Combo inField label="所屬專案" items={projects} value={project} onChange={setProject} />
</FormField>
{/* 單選、勾選清單、日期：FormField 加 group，不再包一層框 */}
<FormField label="案件類型" required group error={typeError}>
  <RadioGroup aria-label="案件類型" options={types} value={type} onChange={setType} />
</FormField>
<Button variant="primary" onClick={save}>儲存</Button>

{/* 儲存格放元件：cells＝欄位 key → 內容 */}
<DataTable label="案件列表" columns={columns} rows={rows}
  cells={{ status: (row) => <StatusBadge label={String(row.status)} tone={row.tone as BadgeTone} /> }} />
```

## 積木（10 個）
排列積木是 class，三個框架寫法一樣；組合積木的完整範例：`npx amoebic explain <積木>` 或 `node_modules/@wucarson/amoebic-styles/blocks/<名稱>.json` 的 `examples.react`。

| 積木 | 用法 | 使用時機 |
|---|---|---|
| 堆疊（stack） | `.ly-stack` `data-gap` | 直向一個接一個排：區塊、欄位群、卡片內的段落。 |
| 橫排（row） | `.ly-row` `data-gap` `data-align` | 橫向並排、空間不夠自動換行：一組按鈕、標籤、徽章＋文字。 |
| 格線（grid） | `.ly-grid` `data-cols` `data-gap` | 多張等寬卡片或區塊：寬度不夠自動減少欄數，手機一欄。 |
| 區塊卡片（panel） | `.ly-panel` | 一組相關內容：底色、圓角、陰影、內距都由元件庫決定。標題用 h2（或 .ly-panel-head）。 |
| 區塊標題列（panel-head） | `.ly-panel-head` | 卡片最上方一列：標題（h2）、狀態、右側動作；下一行可放一句說明（p）。 |
| 篩選列（filter-bar） | `TagSearch`＋`MultiSelect`＋`FilterChips`＋`Segmented` | 清單上方的搜尋與篩選：一個搜尋框、幾個篩選、檢視切換，已套用的條件可清除。 |
| 表格批次列（bulk-bar） | `.ly-row`＋`Button` | 勾選表格列之後才出現：已選幾筆＋批次動作，放在表格正上方。 |
| 卡片頁首（card-head） | `.ly-panel-head`＋`StatusBadge`＋`Menu` | 一筆資料的卡片：名稱、狀態、次要動作收進操作選單。 |
| 區塊標題＋動作（section-actions） | `.ly-panel-head`＋`Button` | 卡片標題右側放 1–2 個跟這塊內容有關的動作（例：查看全部、新增）。 |
| 表單操作列（form-actions） | `Button`＋`Button` | 表單最後一列：取消（次要）在左、送出在右，靠右對齊。整頁表單、對話框的送出用主要按鈕；卡片裡的小表單看頁面標題列已有主要按鈕時，送出改 outline。 |

## 元件（84 個）
| 元件 | 用法 | 使用時機 | 不適合時改用 |
|---|---|---|---|
| 摺疊面板（accordion） | `Accordion` | 常見問題、設定分組；次要、不必一次看完的內容。 | 每列都要看 → 直接展開寫在頁面上；切換不同內容 → `Tabs` |
| 帳號選單（account-menu） | `AccountMenu` | 有登入的系統，放在頂部列最右。 | 頁面自己的更多動作 → `Menu`；主要導覽 → `Sidebar` |
| 告警清單（alert-list） | `AlertList` | 戰情室、監控頁的即時告警；要知道誰確認、是否已恢復。 | 一般通知、公告 → `ListItem`；操作後的結果 → `Toaster`；全站性的問題 → `Banner` |
| 頭像群組（avatar-group） | `AvatarGroup` | 列表、卡片上的負責人、成員。 | 需要看到完整名單 → `DataTable` |
| 頭像（avatar） | `Avatar` | 負責人、留言者、個人選單。 | 多位成員 → `AvatarGroup` |
| 返回頂端（back-to-top） | `BackToTop` | 長列表、長表單、文件頁；可捲動的區塊。 | 一兩個畫面高的頁面 → 不用加 |
| 全寬公告條（banner） | `Banner` | 影響整個系統的訊息：維護預告、新版本上線、通訊中斷、資料延遲。 | 只跟頁面某一區有關的提示 → `Callout`；操作結果的短暫回饋 → `Toaster` |
| 長條圖（bar-chart） | `BarChart` | 比較各類別的數量（每天告警數、各站點件數）。 | 看隨時間的趨勢 → `LineChart`；每根要再分組成 → `StackedChart`；類別超過 12 個或要精確比對 → `DataTable` |
| 麵包屑（breadcrumb） | `Breadcrumb` | 兩層以上的頁面：詳情頁、設定子頁。 | 只有一層 → 不放；同層切換 → `Tabs` |
| 按鈕（button） | `Button` | 執行一個動作：儲存、送出、取消、刪除。一個畫面只放一個主要按鈕。 | 前往另一頁，而且是句子的一部分 → 連結；立即切換開或關 → `Switch` |
| 提示訊息（callout） | `Callout` | 說明、提醒、載入失敗等需要留在頁面上的訊息。 | 操作結果的短暫回饋 → `Toaster` |
| 卡片分區（card-sections） | `CardSections` | 一張卡片有兩組以上的資料，例：發電、儲能、日照、天氣。 | 只有一組資料 → 直接放在卡片裡；只需要一條線 → `Divider`；分組可以收合 → `Accordion` |
| 卡片（card） | `Card` | 案場、專案、報表的入口；一組內容要和其他內容分開。 | 很多筆、要比較欄位 → `DataTable` |
| 核取方塊（checkbox） | `Checkbox`、`CheckboxList` | 從清單中勾選多個項目，送出後才生效。 | 切換後立即生效 → `Switch`；只能選一個 → `RadioGroup` |
| 程式碼區塊（code-block） | `CodeBlock` | 安裝說明、API 文件、設定檔。 | 編號、金鑰這類單一值 → `Copy`；快捷鍵 → `Kbd` |
| 下拉選單（combo） | `Combo` | 選項超過 5 個、或要能打字找的單選。 | 選項 2–5 個且都要看得到 → `RadioGroup`；要選多個 → `MultiSelect` |
| 指令面板（command-palette） | `CommandPalette` | 跳到頁面、找案件或工單、執行常用動作（新增案件、重新整理）。每個指令畫面上都要有其他地方能做到，面板只是捷徑。 | 篩選目前這張表 → `TagSearch`；表單裡挑一個值 → `Combo` |
| 複製（copy） | `Copy` | 案件編號、網址、API 金鑰。 | 讓人改的值 → `FormField` |
| 倒數（countdown） | `Countdown` | 系統升級、報名截止、活動開始、維護時段倒數。 | 一連串事件 → `Timeline`；一個會變的數字 → `Odometer`；工作進度 → `Progress` |
| 描述清單（data-list） | `DataList` | 案件、工單、帳號的基本資料；詳情頁、抽屜、說明氣泡裡的摘要。 | 很多筆資料比較同樣欄位 → `DataTable`；一個重點數字和變化 → `StatRow` |
| 資料表格（data-table） | `DataTable`、`DueCell`、`SortTh` | 案件、工單、專案列表；可勾選多列做批次處理（selectable，搭配 bulk-bar 積木）。 | 少於 5 筆且欄位少 → 卡片清單 |
| 日期選擇（date-picker） | `DatePicker` | 選一天，例：到期日、結束日期。 | 要選一段期間 → `PeriodPicker` |
| 詳情頁籤（detail-tabs） | `DetailTabs` | 專案、案件詳情頁的主要分區。 | 列表的篩選分類 → `Tabs` |
| 確認對話框（dialog） | `ConfirmDialog` | 刪除、結案等不能復原或影響範圍大的動作。 | 可以復原 → toast（附「復原」） |
| 分隔線（divider） | `Divider` | 表單、詳情的分段；一排數字之間（直向）；「或」等替代選項之間。 | 只是要空一點 → 加間距；可以拖動的分隔 → `Splitter` |
| 拖移排序（drag-sort） | `DragSort` | 欄位顯示順序、覆核順序。 | 跨群組移動 → menu（「移動到…」） |
| 側邊抽屜（drawer） | `Drawer` | 列表點一列看詳情；手機的篩選面板。 | 必須先決定才能繼續 → `ConfirmDialog`；只是補充說明 → `InfoPopover` |
| 行內編輯（editable） | `Editable` | 詳情頁的名稱、備註；表格裡的單一欄位。 | 好幾個欄位一起存 → `FormField`；值很少改又很重要 → 放到編輯頁 |
| 空狀態（empty-state） | `EmptyState` | 列表、表格、面板沒有資料時。 | 只是某一個欄位沒有值 → 直接顯示「—」 |
| 展開全文（expand） | `Expand` | 案場說明、備註、事件描述；卡片裡長短不一的文字。 | 分好段的內容 → `Accordion`；重要的警示 → 全部顯示 |
| 檔案項目（file-list） | `FileList` | 案件附件、報表下載；輸入框上方的已選檔案。 | 正在上傳 → `Upload`；很多欄位要排序 → `DataTable` |
| 篩選標籤（filter-chips） | `FilterChips` | 列表頁的篩選列。 | 選擇條件本身 → `MultiSelect` |
| 表單欄位（form-field） | `FormField`、`TextField` | 表單裡的文字輸入；下拉、多選放進來時也用同一個外框。單選、勾選清單、日期要標籤與錯誤訊息時，用群組（group）。 | 系統帶入、不能修改的值 → form-field 的唯讀狀態（.ro）；從固定選項挑一個 → `Combo` |
| 儀表（gauge） | `Gauge` | CPU、溫度、負載率等有上下限的即時值；一個畫面 3–4 個以內。 | 沒有上限或要看變化 → `StatTrend`；多個項目並排比較、表格列或空間有限 → `Meter` |
| 熱度格（heatmap） | `Heatmap` | 每日工單量（日曆格）；一週各時段的忙碌程度（時段格）。 | 幾個數字要分清楚 → `BarChart`；要比精確數字 → `DataTable`；開／關狀態 → `Uptime`；人 × 指標，格子裡寫數字 → heat-table（元件牆） |
| 按住確認（hold-to-confirm） | `HoldConfirm` | 結案、送出審核這類不可逆、但不需要輸入資訊的動作。 | 偶爾才做的刪除 → `ConfirmDialog` |
| 資訊提示（info-popover） | `InfoPopover` | 指標的算法、欄位的意思等補充說明。 | 一定要讀到的資訊 → callout，直接寫在畫面上 |
| 按鍵（kbd） | `Kbd` | 快捷鍵說明；選單、提示旁的快捷鍵。 | 指令、檔名等文字 → code |
| 標籤（label） | `Label` | 分類、類型、版本；更新紀錄的新增／改進／修正；旁邊帶數量。 | 案件、工單的狀態 → `StatusBadge`；要點選來篩選 → `FilterChips` |
| 折線圖（line-chart） | `LineChart` | 看隨時間的趨勢（每月告警數、每小時負載）；同一時間軸、單位不同的量也可以同圖（發電量、日射量、PR）。 | 類別比較、沒有時間順序 → `BarChart`；要看組成 → `StackedChart`；超過 4 條線或 3 種單位（或拆成多張小圖） → `DataTable` |
| 文字連結（link） | `Link` | 文章、說明裡的連結；頁尾、清單裡的導覽。 | 主要動作 → `Button` |
| 列表項目（list-item） | `ListItem` | 通知、公告、活動紀錄這類一列一則訊息的資料。 | 欄位多、要排序或比對 → `DataTable`；案件、工單的變更紀錄 → `Timeline` |
| 標記（mark） | `Mark` | 搜尋結果、篩選後的清單；一頁的重點詞。 | 強調重要 → strong；狀態、數量 → `StatusBadge` |
| 操作選單（menu） | `Menu`、`MenuPanel` | 一列或一張卡片上的次要動作，常用動作仍放在外面。 | 只有一到兩個動作 → `Button`；是在選一個值，不是執行動作 → `Combo` |
| 量表（meter） | `Meter` | 磁碟、記憶體、頻寬等使用量；多個項目並排比較；表格列裡的負載。 | 數字本身是重點、只有一兩個值 → `Gauge`；工作完成多少 → 進度條，不用量表 |
| 多選下拉（multi-select） | `MultiSelect` | 篩選條件（部門、客戶），可複選。 | 只能選一個 → `Combo` |
| 數字輸入（number-input） | `NumberInput` | 要精確數字、範圍不大的設定：門檻、更新頻率、每頁筆數、功率設定值。 | 位置比精確數字重要 → `Slider`；少數幾個固定選項 → `Segmented` |
| 跳動數字（odometer） | `Odometer` | 看的時候會變的數字：今日工單、線上人數、倒數的數字。 | 看一次、不會變的數字 → `StatRow` |
| 上一頁／下一頁（pager） | `Pager` | 說明文件、教學步驟；逐筆看案件。 | 清單分頁 → `Pagination`；流程進度 → `Stepper` |
| 分頁（pagination） | `Pagination` | 列表、表格超過一頁時。 | 資料不多 → 一次顯示完，不分頁 |
| 期間選擇（period-picker） | `PeriodPicker` | 報表、儀表板的資料期間。 | 只選一天 → `DatePicker` |
| 圓餅圖（pie-chart） | `PieChart` | 一個整體的組成比例（各類告警佔比），2–5 個部分。 | 部分超過 5 個或比例接近 → `BarChart`；只是狀態分布、不需要圓形 → `SegmentedBar` |
| 進度條（progress） | `Progress` | 上傳、匯出、批次處理、步驟進度。 | 不知道要多久 → `Spinner`；已知範圍的量測值（容量、分數） → `Meter` |
| 單選（radio-group） | `RadioGroup` | 選項少、需要同時看到所有選項時。 | 選項超過 5 個 → `Combo`；切換檢視或篩選，選項很短 → `Segmented` |
| 自動更新指示（refresh-status） | `RefreshStatus` | 自動更新的儀表板、戰情室頁首；單張即時資料卡片。 | 第一次載入 → `Skeleton`；服務過去的狀態 → `Uptime` |
| 捲動區（scroll-area） | `ScrollArea` | 固定高度的卡片裡放會變長的清單：即時告警、事件紀錄；放不下的一排標籤橫向捲動。 | 整頁捲動 → 不用包，交給頁面；大量資料要翻頁 → `Pagination` |
| 分段統計條（segmented-bar） | `SegmentedBar` | 工單狀態分布。 | 分類超過 5 個 → 長條圖 |
| 分段切換（segmented） | `Segmented` | 切換檢視、時間範圍等短選項。 | 選項文字長或需要說明 → `RadioGroup` |
| 側邊選單（sidebar） | `Sidebar` | 全站主要導覽。 | 同一頁內切換內容 → `Tabs` |
| 骨架（skeleton） | `Skeleton` | 人員列、卡片等載入中的佔位。 | 很快完成的動作（例：儲存） → button 的送出中狀態（.is-load） |
| 滑桿（slider） | `Slider` | 透明度、音量、縮放；價格、日期等區間篩選。 | 單一值要輸入精確數字 → `NumberInput`；只有幾個選項 → `Segmented` |
| 音效開關（sound-toggle） | `SoundToggle` | 會發出告警的系統，放在頂部列（class="ly-top-snd"）；和 AlertList 的 sound 一起用。 | 一般操作的回饋 → `Toaster`；只開關一個設定、和聲音無關 → `Switch` |
| 迷你趨勢線（sparkline） | `Sparkline` | 表格、清單、統計卡或句子裡看走勢（各站點負載、近 24 小時）。 | 要讀精確數值或比較多條線 → `LineChart`；只看目前值落在哪個區間 → `Gauge` |
| 載入中（spinner） | `Spinner` | 按鈕送出中、檢查中；卡片、表格重新抓資料。 | 知道完成比例 → `Progress`；第一次載入、還沒有內容 → `Skeleton` |
| 分隔欄（splitter） | `Splitter` | 清單＋詳情、地圖＋設備清單這種要自己調寬度的兩欄。 | 固定的側欄 → `Sidebar`；暫時打開的詳情 → `Drawer` |
| 堆疊圖（stacked-chart） | `StackedChart` | 同時看總量與組成（各區告警依等級）。 | 只有一個系列 → `BarChart`；只看一個整體的組成 → `PieChart` |
| 追蹤星號（star-toggle） | `StarToggle` | 追蹤案件、專案，之後在「我追蹤的」找得到。 | 要打分數 → 另外設計評分元件（star-toggle 只有追蹤／不追蹤） |
| 統計卡（stat-row） | `StatRow` | 報表、總覽頁的 KPI。 | 超過 4 個數字 → 分組或表格 |
| 趨勢統計卡（stat-trend） | `StatTrend` | 戰情室、總覽頁最上方的重點數字，要看出比之前好或壞。 | 只要數字、不用比較 → `StatRow`；超過 4 個數字 → `DataTable` |
| 狀態徽章（status-badge） | `StatusBadge` | 列表狀態欄、頁首、卡片上的案件或工單狀態。 | 要讓人點選來篩選 → `FilterChips` |
| 狀態燈格（status-grid） | `StatusGrid` | 戰情室看所有設備、案場、機櫃；設備很多，要先找到哪台異常。 | 過去每天的狀態 → `Uptime`；每格是數量 → `Heatmap`；要比較很多欄位 → `DataTable` |
| 流程步驟（stepper） | `Stepper` | 案件、工單的處理階段。 | 步驟可以任意跳著填 → `Tabs` |
| 開關（switch） | `Switch` | 設定開或關，切換後馬上生效。 | 要按儲存才生效 → `Checkbox`；兩個以上選項，而且選項要看得到 → `Segmented` |
| 頁籤（tabs） | `Tabs` | 列表的篩選分類，例：全部、待處理、提及。 | 專案、案件詳情頁的主要分區 → `DetailTabs` |
| 搜尋與標籤建議（tag-search） | `TagSearch` | 清單、公告、知識庫的關鍵字搜尋（案號、名稱、標題），打字時建議常用標籤。 | 結構化篩選（部門、狀態） → `Combo` |
| 時間選擇（time-picker） | `TimePicker` | 選一個時間點，例：開始時間、提醒時間。 | 要選一段期間 → `PeriodPicker` |
| 歷程（timeline） | `Timeline` | 案件、工單的變更紀錄。 | 需要有人處理的待辦 → toast 提醒，或另外的通知中心 |
| 提示（toast） | `Toaster`、`toast()` | 儲存、送出、移除之後告知結果；可附「復原」。 | 要使用者先確認才繼續 → `ConfirmDialog` |
| 本頁目錄（toc） | `Toc` | 說明文件、更新紀錄、很長的詳情頁。 | 切換不同頁面 → `Sidebar`；同一頁分類切換 → `Tabs` |
| 工具列（toolbar） | `Toolbar`、`ToolbarButton`、`ToolbarSeparator`、`ToolbarText` | 表格、圖表上方的重新整理、匯出、欄位；選取多筆時浮出的操作列；畫布旁的直向工具。 | 網站導覽 → `Sidebar`；只有一兩個動作 → `Button` |
| 提示（tooltip） | `Tooltip` | 只有圖示的按鈕、縮寫或被截斷的文字。 | 要點的內容（連結、按鈕）或一句以上的說明 → `InfoPopover`；一定要讀到的資訊 → callout，直接寫在畫面上 |
| 樹狀清單（tree） | `Tree` | 案場 → 變電站 → 設備、組織架構、文件分類；側欄的多層篩選。 | 只有一層 → `ListItem`；網站的頁面導覽 → `Sidebar`；要排序、比較欄位 → `DataTable` |
| 檔案上傳（upload） | `Upload` | 案件、工單附件。 | 大量檔案管理 → 文件頁籤 |
| 運作狀況條（uptime） | `Uptime` | 服務狀態頁、戰情室的系統可用率；表格裡每個服務一列（小尺寸）。 | 只有目前狀態 → `StatusBadge`；事件與時間 → `Timeline`；每格是數量 → `Heatmap` |

## 細節去哪裡查
| 要查什麼 | 去哪裡 |
|---|---|
| 專案狀態（框架、版本、引入、skill、已用元件與版型） | `npx amoebic info`（寫畫面前先跑） |
| 元件重點（用法、改用時機、讀屏名稱、表單值、鍵盤） | `npx amoebic explain <元件>`（十行內，先用這個） |
| 狀態、可調 token | `node_modules/@wucarson/amoebic-styles/contracts/<元件>.json` |
| HTML 結構、參數 | `node_modules/@wucarson/amoebic-styles/COMPONENTS.md`：搜尋 `## <元件中文名>` 只讀那一段（整份約 15 萬字） |
| 積木（排列、組合的範例） | `npx amoebic explain <積木>`（例：堆疊、篩選列）；完整規格 `node_modules/@wucarson/amoebic-styles/blocks/<名稱>.json` |
| 版型（區域、規則、窄螢幕、骨架） | `npx amoebic explain <版型>`；完整規格 `node_modules/@wucarson/amoebic-styles/layouts/<版型>.json` |
| 全部 token | `node_modules/@wucarson/amoebic-tokens/tokens.css` |
| 參數型別 | 套件的 `.d.ts` |
