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

/** 錯誤頁的五種情況（?page=error-page&code=404｜403｜500｜maintenance｜offline） */
export type ErrorCode = '404' | '403' | '500' | 'maintenance' | 'offline';
export interface ErrorAction { label: string; icon?: 'home' | 'refresh' | 'chevronLeft'; href?: string; act?: 'back' | 'reload' }
export interface ErrorCase { code?: string; icon?: 'lock' | 'clock' | 'wifiOff'; title: string; msg: string; primary?: ErrorAction; secondary?: ErrorAction; link?: ErrorAction; trace?: boolean }
export const ERRORS: Record<ErrorCode, ErrorCase> = {
  '404': { code: '404', title: '找不到這個頁面', msg: '網址可能打錯，或頁面已經移除。', primary: { label: '回首頁', icon: 'home', href: '/' }, secondary: { label: '返回上一頁', act: 'back' } },
  '403': { code: '403', title: '你沒有權限查看這個頁面', msg: '需要權限的話，請聯絡管理員開通。', primary: { label: '回首頁', icon: 'home', href: '/' }, link: { label: '聯絡管理員', href: 'mailto:admin@example.com' } },
  '500': { code: '500', title: '系統發生錯誤', msg: '請重新整理再試一次；一直發生的話，把追蹤編號告訴管理員。', primary: { label: '重新整理', icon: 'refresh', act: 'reload' }, secondary: { label: '回首頁', href: '/' }, trace: true },
  maintenance: { icon: 'clock', title: '系統維護中', msg: '預計 12 月 20 日（六）24:00 恢復，造成不便請見諒。', link: { label: '查看系統狀態', href: '#status' } },
  offline: { icon: 'wifiOff', title: '網路連線中斷', msg: '請檢查網路；恢復連線後會自動重新載入。', primary: { label: '重試', icon: 'refresh', act: 'reload' } },
};
export const ERROR_TRACE = { id: 'A7F3-21C9', time: '2026/12/09 14:32' };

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
