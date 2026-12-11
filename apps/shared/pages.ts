/**
 * 版型範例頁的示意資料（三個框架共用）：清單頁、詳情頁、表單頁、儀表板。
 * 範例頁示範 .ly-* 版型＋ Amoebic 元件怎麼組成整頁；用 npx amoebic layout 檢查應該 0 項不符。
 */
export const TODAY = '2026-12-07';

export type Tone = 'active' | 'pause' | 'closed';
export interface CaseRow { id: string; nm: string; owner: string; status: string; tone: Tone; due: string; [k: string]: string | number | boolean | undefined }

export const CASE_COLS = [
  { key: 'id', label: '案號', cell: 'id' as const, sortable: true },
  { key: 'nm', label: '名稱', cell: 'nm' as const },
  { key: 'status', label: '狀態' },
  { key: 'due', label: '到期日', cell: 'due' as const, sortable: true },
];
export const CASE_ROWS: CaseRow[] = [
  { id: 'C-2087', nm: '北區機房巡檢', owner: '王小明', status: '進行中', tone: 'active', due: '2026-12-20' },
  { id: 'C-2081', nm: '官網改版', owner: '陳大文', status: '進行中', tone: 'active', due: '2026-12-09' },
  { id: 'C-2076', nm: '年終盤點', owner: '李小美', status: '暫停', tone: 'pause', due: '2026-12-27' },
  { id: 'C-2069', nm: '門市網路更新', owner: '林小華', status: '已結案', tone: 'closed', due: '2026-11-28' },
  { id: 'C-2061', nm: '客服系統導入', owner: '張小芳', status: '已結案', tone: 'closed', due: '2026-11-15' },
];
export const CASE_FILTERS = ['狀態：進行中', '本月到期'];
export const CASE_TAGS = [{ label: '機房', count: '6 件' }, { label: '官網', count: '3 件' }, { label: '盤點', count: '2 件' }];

export interface Notice { id: string; heading: string; text?: string; time: string; icon: 'edit' | 'check' | 'due'; tone: 'info' | 'ok' | 'warn'; unread?: boolean }
export const NOTICES: Notice[] = [
  { id: 'n1', heading: '王小明 指派工單 D-1024 給你', text: '機房設備巡檢・明天 10:00 前完成', time: '剛剛', icon: 'edit', tone: 'info', unread: true },
  { id: 'n2', heading: '案件 C-2087 已結案', text: '陳大文 完成驗收', time: '10:24', icon: 'check', tone: 'ok' },
  { id: 'n3', heading: '工單 D-0998 明天到期', text: '李小美 負責', time: '昨天', icon: 'due', tone: 'warn' },
];

export const DETAIL = {
  id: 'C-2087', name: '北區機房巡檢', status: '進行中', tone: 'active' as Tone,
  summary: [['負責人', '王小明'], ['期限', '12-20'], ['優先度', '高'], ['工時', '32 小時']] as [string, string][],
  tabs: [{ key: 'overview', label: '概覽', icon: 'overview' as const }, { key: 'cases', label: '相關案件', icon: 'cases' as const, count: 3 }, { key: 'docs', label: '文件', icon: 'docs' as const, count: 2 }],
  history: [
    { type: 'edit' as const, text: '李小美 變更狀態為「進行中」', time: '剛剛' },
    { type: 'done' as const, text: '陳大文 完成工單 D-2207', time: '2 分鐘前' },
    { type: 'due' as const, text: '林小華 將到期日改為 12-20', time: '10 分鐘前' },
  ],
};

export const STATS = [{ label: '進行中案件', value: 42, unit: '件', hot: true }, { label: '本週工時', value: 316, unit: '小時' }, { label: '逾期工單', value: 7, unit: '件' }];
export const SEGMENTS = [{ label: '進行中', value: 43 }, { label: '待審核', value: 18 }, { label: '已完成', value: 55 }, { label: '未開始', value: 12 }];

/** 範例頁清單（?page=…） */
export const PAGES = [
  { key: 'list-page', title: '清單頁' },
  { key: 'detail-page', title: '詳情頁' },
  { key: 'form-page', title: '表單頁' },
  { key: 'dashboard', title: '儀表板' },
] as const;

/** 錯誤頁的情況（?page=error-page&code=…，見 ERROR_CODES） */
export type ErrorCode = '400' | '401' | '403' | '404' | '429' | '500' | '502' | '503' | 'maintenance' | 'offline' | 'browser';
export interface ErrorAction { label: string; icon?: 'home' | 'refresh' | 'chevronLeft' | 'copy'; href?: string; act?: 'back' | 'reload' | 'copy' }
/** wait：重試前要等的秒數（429 依回應的 Retry-After），倒數時主要按鈕停用 */
export interface ErrorCase { code?: string; icon?: 'lock' | 'clock' | 'wifiOff' | 'warn'; title: string; msg: string; primary?: ErrorAction; secondary?: ErrorAction; link?: ErrorAction; trace?: boolean; wait?: number }
export const ERRORS: Record<ErrorCode, ErrorCase> = {
  '400': { code: '400', title: '這個連結無法開啟', msg: '連結可能不完整或已經失效，請回到原頁重新點選。', primary: { label: '回首頁', icon: 'home', href: '/' }, secondary: { label: '返回上一頁', act: 'back' } },
  '401': { icon: 'lock', title: '登入已逾時', msg: '為了保護資料，閒置一段時間後需要重新登入；登入後會回到這一頁。', primary: { label: '重新登入', href: '/login?next=%2F' } },
  '403': { code: '403', title: '你沒有權限查看這個頁面', msg: '需要權限的話，請聯絡管理員開通。', primary: { label: '回首頁', icon: 'home', href: '/' }, link: { label: '聯絡管理員', href: 'mailto:admin@example.com' } },
  '404': { code: '404', title: '找不到這個頁面', msg: '網址可能打錯，或頁面已經移除。', primary: { label: '回首頁', icon: 'home', href: '/' }, secondary: { label: '返回上一頁', act: 'back' } },
  '429': { code: '429', title: '操作太頻繁，請稍候', msg: '為了系統穩定，短時間內的操作次數有上限，稍等一下就能繼續。', primary: { label: '重試', icon: 'refresh', act: 'reload' }, wait: 30 },
  '500': { code: '500', title: '系統發生錯誤', msg: '請重新整理再試一次；一直發生的話，把追蹤編號告訴管理員。', primary: { label: '重新整理', icon: 'refresh', act: 'reload' }, secondary: { label: '回首頁', href: '/' }, trace: true },
  // 502、504、408 對使用者都一樣（只能再試一次），共用這頁；狀態碼顯示實際回傳值
  '502': { code: '502', title: '伺服器暫時沒有回應', msg: '可能是連線不穩或伺服器忙碌，請稍後再試；一直發生的話，把追蹤編號告訴管理員。', primary: { label: '重試', icon: 'refresh', act: 'reload' }, secondary: { label: '回首頁', href: '/' }, trace: true },
  '503': { code: '503', title: '系統忙碌中', msg: '目前使用的人比較多，請稍後再試。', primary: { label: '重試', icon: 'refresh', act: 'reload' } },
  maintenance: { icon: 'clock', title: '系統維護中', msg: '預計 12 月 20 日（六）24:00 恢復，造成不便請見諒。', link: { label: '查看系統狀態', href: '#status' } },
  offline: { icon: 'wifiOff', title: '網路連線中斷', msg: '請檢查網路；恢復連線後會自動重新載入。', primary: { label: '重試', icon: 'refresh', act: 'reload' } },
  // 正式環境要用不靠框架的靜態 HTML（templates/unsupported-browser.html），這裡只是同一套外觀的示範
  browser: { icon: 'warn', title: '不支援這個瀏覽器', msg: '請改用 Chrome、Edge、Safari 或 Firefox 的最新版本開啟。', primary: { label: '複製網址', icon: 'copy', act: 'copy' } },
};
export const ERROR_CODES = Object.keys(ERRORS) as ErrorCode[];
export const ERROR_TRACE = { id: 'A7F3-21C9', time: '2026/12/09 14:32' };
/** 還沒進系統或整個服務停擺：整頁置中；其他放在外框的內容區 */
export const isFullPageError = (code: ErrorCode) => ['401', '503', 'maintenance', 'offline', 'browser'].includes(code);
export const copyPageUrl = () => navigator.clipboard?.writeText(location.href) ?? Promise.reject(new Error('無法複製'));

/** 外框範例（?page=shell）：側欄（帳號在底部）＋頂部列＋內容區放儀表板 */
export const SHELL = {
  groups: [
    { label: '工作', items: [{ key: 'home', label: '首頁', icon: 'home' as const }, { key: 'cases', label: '案件', icon: 'cases' as const, count: 43 }, { key: 'dispatch', label: '工單', icon: 'dispatch' as const, count: 12 }] },
    { label: '管理', items: [{ key: 'reports', label: '報表', icon: 'docs' as const }] },
  ],
  brand: { logo: '案', name: '案管中心' },
  user: { name: '王小明', initial: '王' },
  notices: 3,
};
/** 外框麵包屑的目前頁面名稱 */
export const shellPageLabel = (k: string) => (SHELL.groups as { items: { key: string; label: string }[] }[]).flatMap((g) => g.items).find((i) => i.key === k)?.label ?? '首頁';

/** 積木範例頁（?page=blocks）：blocks/*.json 的組合積木；頁面裡 @block 標記之間的程式碼會被 tools/ai-docs.mjs 抽出當範例 */
export const BLOCK = {
  depts: ['工務部', '資訊部', '客服部'],
  views: ['清單', '看板'],
  menu: [{ label: '編輯' }, { label: '複製連結' }, { separator: true as const }, { label: '封存', danger: true }],
  due: [
    { id: 'd1', heading: '工單 D-0998 明天到期', text: '李小美 負責', time: '12-08', icon: 'due' as const, tone: 'warn' as const },
    { id: 'd2', heading: '工單 D-1003 後天到期', text: '王小明 負責', time: '12-09', icon: 'due' as const, tone: 'warn' as const },
  ],
};

/** 圖表範例頁（?page=charts）：戰情室情境的假資料 */
export const CHART = {
  stats: [{ label: '未處理告警', value: 23, unit: '件', hot: true }, { label: '本月告警', value: 120, unit: '件' }, { label: '平均處理時間', value: 18, unit: '分鐘' }],
  week: [
    { label: '週一', value: 42 }, { label: '週二', value: 58 }, { label: '週三', value: 75 }, { label: '週四', value: 96 },
    { label: '週五', value: 64 }, { label: '週六', value: 30 }, { label: '週日', value: 22 },
  ],
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  trend: [
    { name: '今年', values: [42, 48, 45, 58, 62, 55, 70, 76, 72, 84, 90, 96] },
    { name: '去年', values: [32, 35, 38, 40, 44, 46, 50, 52, 55, 58, 61, 64] },
  ],
  kinds: [{ label: '設備異常', value: 48 }, { label: '通訊中斷', value: 32 }, { label: '電力', value: 24 }, { label: '環境', value: 16 }],
  areas: ['北區', '中區', '南區', '東區', '離島'],
  levels: [
    { name: '緊急', values: [6, 4, 8, 3, 1] },
    { name: '重要', values: [12, 9, 14, 6, 3] },
    { name: '一般', values: [18, 15, 20, 9, 5] },
  ],
};

/** 量測範例頁（?page=measure）：趨勢統計卡、儀表、量表、迷你趨勢線，戰情室情境的假資料 */
const load = (k: number) => Array.from({ length: 24 }, (_, s) => Math.round([64, 58, 72, 54][k] + [11, 9, 8, 8][k] * Math.sin(s / 2.2 + k * 1.7) + (k === 2 ? 9 * Math.max(0, Math.sin(s / 4)) : 0) + ((s * 7 + k * 3) % 5) - 2));
export const MEASURE = {
  stats: [
    { label: '未處理告警', value: 23, unit: '件', delta: 15, better: 'down' as const, trend: [12, 14, 13, 15, 17, 16, 18, 20, 19, 21, 20, 23], baseline: 17 },
    { label: '平均處理時間', value: 18, unit: '分鐘', delta: -8, better: 'down' as const, trend: [26, 25, 26, 24, 23, 23, 22, 21, 20, 20, 19, 18], baseline: 22 },
    { label: '本月結案', value: 842, unit: '件', target: 1000 },
  ],
  gauges: [
    { label: 'CPU 負載', value: 64, unit: '%', min: 0, max: 100, warn: 70, danger: 90 },
    { label: '機房溫度', value: 31, unit: '°C', min: 15, max: 40, warn: 30, danger: 35 },
    { label: 'UPS 負載', value: 45, unit: '%', min: 0, max: 100, warn: 75, danger: 90 },
  ],
  meters: [
    { label: '磁碟空間', value: 62, warn: 75, danger: 90 },
    { label: '記憶體', value: 78, warn: 75, danger: 90 },
    { label: '頻寬使用', value: 93, warn: 75, danger: 90 },
  ],
  signal: { label: '訊號強度', value: 3, steps: 4 },
  /** 方塊版：10 格，一格 10% */
  blocks: { label: 'CPU 負載', value: 64, warn: 70, danger: 90, variant: 'blocks' as const },
  threshold: 85,
  loads: ['北區負載', '中區負載', '南區負載', '東區負載'].map((label, k) => ({ label, values: load(k) })),
};

/** 外框頂部列的深淺色切換：讀目前主題（data-theme 或系統設定），切成另一個 */
export const currentTheme = (): 'light' | 'dark' => (document.documentElement.dataset.theme as 'light' | 'dark') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
export const setTheme = (t: 'light' | 'dark') => { document.documentElement.dataset.theme = t; };

/** 外框尺寸：769–1024px 側欄預設收成圖示列；768px 以下側欄改成抽屜（不收合）。回傳取消監聽 */
export const watchShellSize = (onRail: (v: boolean) => void, onPhone: (v: boolean) => void) => {
  const r = matchMedia('(min-width: 769px) and (max-width: 1024px)'), p = matchMedia('(max-width: 768px)');
  const a = () => onRail(r.matches), b = () => onPhone(p.matches);
  a(); b(); r.addEventListener('change', a); p.addEventListener('change', b);
  return () => { r.removeEventListener('change', a); p.removeEventListener('change', b); };
};
