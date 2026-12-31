/**
 * 比對用的測試案例：每個案例對應 fixtures.json 裡同一個元件的同一張樣本（v＝變體、s＝狀態，依序編號）。
 * React、Vue 的展示頁都讀這份資料，用元件把同樣的內容畫出來，再由 tools/compare.mjs 截圖逐點比對。
 *
 * interact：要用真實操作重現的狀態（滑過、按下、鍵盤聚焦）；target 是第幾個可互動的子項（預設 0）。
 * wrap：樣本外層包的元素（照抄樣本的 style）。
 */
/** selector：要操作的元素（沒給就用 target：第幾個可互動的子項） */
/** type＝在欄位打字（text）後按 Enter、離開 */
export type Interact = { type: 'hover' | 'press' | 'focus' | 'type'; target?: number; selector?: string; text?: string };
export interface Case {
  id: string;
  props?: Record<string, unknown>;
  /** 一個案例裡放好幾個元件（例：按鈕的「大小」） */
  group?: Record<string, unknown>[];
  wrap?: string;
  /** 外層元素的標籤（照樣本）：預設 div */
  wrapTag?: 'div' | 'span';
  /** 外層元素的 class（照樣本，例：放在卡片 ly-panel 裡） */
  wrapClass?: string;
  interact?: Interact;
}

// 列表項目的示意資料（和展示牆樣本相同）
const LI_HREF = '#list-item';
const LI_NEW = { heading: '王小明 指派工單 D-1024 給你', text: '機房設備巡檢・明天 10:00 前完成', time: '剛剛', icon: 'edit', tone: 'info', href: LI_HREF, unread: true };
const LI_DONE = { heading: '案件 C-2087 已結案', text: '陳大文 完成驗收', time: '10:24', icon: 'check', tone: 'ok', href: LI_HREF };

// 帳號選單的示意資料（和展示牆樣本相同）
export const ACM = { name: '王小明', items: [{ label: '個人設定', icon: 'user' }, { label: '登出', icon: 'logout', danger: true }] };
export const ACM_LANGS = [{ value: 'zh-TW', label: '繁體中文' }, { value: 'en', label: 'English' }, { value: 'ja', label: '日本語' }];

// 側邊選單的示意資料（和展示牆樣本相同）
const SIDE_WORK = { label: '工作', items: [{ key: 'home', label: '首頁', icon: 'home' }, { key: 'cases', label: '案件', icon: 'cases', count: 43 }, { key: 'dispatch', label: '工單', icon: 'dispatch', count: 12 }, { key: 'projects', label: '專案', icon: 'folder' }] };
const SIDE_WORK2 = { ...SIDE_WORK, items: SIDE_WORK.items.slice(0, 2) };
const SIDE_ADMIN = { label: '管理', collapsible: true, items: [{ key: 'perf', label: '成員績效', icon: 'chart' }, { key: 'reports', label: '報表', icon: 'docs' }] };
const SIDE_FULL = { groups: [SIDE_WORK, SIDE_ADMIN], brand: { logo: '案', name: '案管中心' }, user: { name: '王小明', initial: '王' } };

// 第 1 批（進度條、載入中、麵包屑、摺疊面板、抽屜、滑桿）的示意資料（和展示牆樣本相同）
const B1_STACK = 'display:grid;gap:14px;width:100%';
const B1_ROW = 'display:flex;align-items:center;justify-content:center;gap:20px;width:100%';
const BC_ITEMS = [{ label: '首頁', href: '#' }, { label: '官網改版', href: '#' }, { label: '工單', href: '#' }, { label: 'D-0998' }];
const BC_SHORT = [{ label: '首頁', href: '#' }, { label: '專案', href: '#' }, { label: '資訊部', href: '#' }, { label: '官網改版', href: '#' }, { label: 'D-0998' }];
const FAQ = [
  { title: '什麼時候會收到到期提醒？', content: '到期前 3 天與當天早上 9 點各通知一次；逾期後每天提醒負責人。' },
  { title: '可以一次指派給多人嗎？', content: '可以。第一位是主要負責人，其他人會收到副本通知。' },
  { title: '刪除的案件能復原嗎？', content: '30 天內可以在「已刪除」裡復原，之後會永久刪除。' },
];
const DW_BOX = 'height:280px;width:100%;border:1px solid var(--line)';
const pct = (v: number) => v + '%';
const money = (v: number) => '$' + v;

// 頁籤、詳情頁籤的示意資料（和展示牆樣本相同）
const TABS3 = { style: 'width:100%', tabs: [{ key: 'all', label: '全部' }, { key: 'todo', label: '待處理', count: 12 }, { key: 'at', label: '提及', count: 3 }] };
const TABS2 = { style: 'width:100%', tabs: TABS3.tabs.slice(0, 2) };
const TABS7 = [{ key: 'overview', label: '概覽' }, { key: 'work', label: '工單', count: 12 }, { key: 'docs', label: '文件', count: 5 }, { key: 'log', label: '歷程', count: 28 }, { key: 'people', label: '成員', count: 8 }, { key: 'gear', label: '設備', count: 36 }, { key: 'set', label: '設定' }];
const DT = {
  overview: { key: 'overview', label: '概覽', icon: 'overview' },
  cases: { key: 'cases', label: '案件', icon: 'cases', count: 256 },
  dispatch: { key: 'dispatch', label: '工單', icon: 'dispatch', count: 575 },
  docs: { key: 'docs', label: '文件', icon: 'docs', count: 2 },
};

// 頭像群組的示意成員
const PEOPLE = [{ name: '陳大文', initial: '陳', color: 2 }, { name: '林小華', initial: '林', color: 4 }, { name: '張大同', initial: '張', color: 3 }, { name: '王小明', initial: '王', color: 1 }, { name: '黃小玲', initial: '黃', color: 2 }];

// 搜尋建議、拖移排序、統計卡、分段統計條的示意資料（和展示牆樣本相同）
const TAGS = [{ label: '系統維護', count: '8 篇' }, { label: '系統升級', count: '3 篇' }, { label: '教育訓練', count: '12 篇' }, { label: '資安宣導', count: '6 篇' }];
const SORT = [{ key: 'name', label: '名稱', locked: true, visible: true }, { key: 'status', label: '狀態', visible: true }, { key: 'owner', label: '負責人', visible: true }, { key: 'due', label: '到期日', visible: false }];
const STAT3 = [{ label: '進行中案件', value: 42, unit: '件', hot: true }, { label: '本週工時', value: 316, unit: '小時' }, { label: '逾期工單', value: 7, unit: '件' }];
// 資料表格：表頭（案號、名稱、到期日）、滑過列、到期欄（今天＝11-12）
const TB_COLS = [{ key: 'id', label: '案號', sortable: true }, { key: 'nm', label: '名稱' }, { key: 'due', label: '到期日', sortable: true }];
const TB_ROW = [{ key: 'id', label: '案號', cell: 'id' }, { key: 'nm', label: '名稱' }];
// 自訂儲存格：status 欄放狀態徽章（badge＝要換成徽章的欄位 key；徽章文字、色調取自同一列的 status、tone）
// 勾選：四列，selected 是勾選列的 key（第一欄的值）
const TB_SEL = (selected: string[]) => ({ ...TB_BADGE, label: '案件列表', selectable: true, selected, rows: [{ id: 'C-1042', nm: '官網改版', status: '進行中', tone: 'active' }, { id: 'C-1038', nm: '機房巡檢', status: '已結案', tone: 'closed' }, { id: 'C-1051', nm: '報表模組', status: '規劃中', tone: 'plan' }, { id: 'C-1047', nm: '行動版調整', status: '進行中', tone: 'active' }] });
const TB_BADGE = { label: '案件列表', columns: [{ key: 'id', label: '案號', cell: 'id' }, { key: 'nm', label: '名稱' }, { key: 'status', label: '狀態' }], rows: [{ id: 'C-1042', nm: '官網改版', status: '進行中', tone: 'active' }, { id: 'C-1038', nm: '機房巡檢', status: '已結案', tone: 'closed' }], cols: '76px minmax(0,1fr) 84px', badge: 'status', style: 'width:100%' };
const DUE = (due: string) => ({ due, today: '2026-11-12' });
const SEG4 = [{ label: '進行中', value: 43 }, { label: '待審核', value: 18 }, { label: '已完成', value: 55 }, { label: '未開始', value: 12 }];

// 第 2 批（描述清單、運作狀況條、熱度格、倒數、跳動數字、複製、按鍵、標記）的示意資料（和展示牆 B2 產生的樣本相同；今天＝2026-12-14）
const B2_DAY = (k: number) => new Date(2026, 11, 14 - k);
const B2_ISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const B2_MD = (d: Date) => `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, '0')}`;
const UPT_ST: Record<string, string> = { deg: 'degraded', down: 'down' };
const UPT_DAYS = (n = 90, ev: Record<number, [string, string]> = { 23: ['down', '中斷 18 分鐘'], 52: ['deg', '回應變慢 2 小時'], 71: ['deg', '回應變慢 40 分鐘'] }, none = 3) =>
  Array.from({ length: n }, (_, i) => { const k = n - 1 - i, e = ev[k]; return i < none ? { date: B2_ISO(B2_DAY(k)), status: 'none' } : e ? { date: B2_ISO(B2_DAY(k)), status: UPT_ST[e[0]], note: e[1] } : { date: B2_ISO(B2_DAY(k)), status: 'ok' }; });
const HM_VAL = (k: number) => { const wd = B2_DAY(k).getDay(), base = wd === 0 || wd === 6 ? 3 : 24; return Math.max(0, Math.round(base + 14 * Math.sin(k * 0.37) + 8 * Math.sin(k * 1.9))); };
const HM_CAL = (weeks = 20, label = `近 ${weeks} 週每日工單量`) => {
  const n = (weeks - 1) * 7 + ((B2_DAY(0).getDay() + 6) % 7) + 1;
  const cells = Array.from({ length: n }, (_, i) => { const d = B2_DAY(n - 1 - i); return { label: `${B2_MD(d)}（${'日一二三四五六'[d.getDay()]}）`, value: HM_VAL(n - 1 - i) }; });
  const colLabels = Array.from({ length: weeks }, (_, c) => { const d = B2_DAY(n - 1 - c * 7); return d.getDate() <= 7 ? `${d.getMonth() + 1}月` : ''; });
  return { label, cells, colLabels, rowLabels: ['一', '', '三', '', '五', '', ''], unit: '件' };
};
const HM_HOUR = () => {
  const cells: { label: string; value: number }[] = [];
  for (let h = 0; h < 24; h++) for (let r = 0; r < 7; r++) { const work = r < 5 && h >= 9 && h < 18, v = work ? 6 + Math.round(5 * Math.sin(((h - 9) / 9) * Math.PI) + 2 * Math.sin(r + h)) : r < 5 && (h === 8 || h === 18) ? 3 : h > 7 && h < 22 ? ((r + h) % 3 === 0 ? 1 : 0) : 0; cells.push({ label: `週${'一二三四五六日'[r]} ${h} 時`, value: Math.max(0, v) }); }
  return { label: '近 4 週各時段平均工單量', cells, rows: 7, rowLabels: ['一', '二', '三', '四', '五', '六', '日'], colLabels: Array.from({ length: 24 }, (_, h) => (h % 6 === 0 ? `${h} 時` : '')), unit: '件', fill: true };
};
const DLI = (rows: [string, string | null][]) => rows.map(([label, value]) => ({ label, value }));
/** 有單位的值：[欄位, 值, 單位] */
const DLU = (rows: [string, string, string][]) => rows.map(([label, value, unit]) => ({ label, value, unit }));
const SECT_2 = [
  { heading: '發電', extra: '今日', items: DLU([['目前功率', '426', 'kW'], ['發電量', '1,284', 'kWh']]) },
  { heading: '儲能', extra: '電池 A', items: DLU([['剩餘電量', '78', '%'], ['充電功率', '120', 'kW']]) },
];
const DLI4 = DLI([['案件編號', 'C-2087'], ['負責人', '李小美'], ['到期日', '2026-12-20'], ['預算', 'NT$ 1,280,000']]);
const CPY = { value: 'C-2087', label: '案件編號' };
const ODO_BIG = 'font-size:40px;line-height:48px;font-weight:600';

// 第 3 批的示意資料（和展示牆樣本相同）
const TR_SITES = [
  { id: 'north', label: '北區案場', icon: 'folder', count: 3, children: [
    { id: 'n1', label: '一號變電站', status: 'ok', children: [{ id: 'tr1', label: '主變壓器 TR-1', status: 'ok' }, { id: 'f12', label: '饋線 F-12', status: 'warn' }] },
    { id: 'n2', label: '二號儲能站', status: 'bad', children: [{ id: 'b01', label: '電池櫃 B-01', status: 'bad' }, { id: 'pcs1', label: 'PCS-1', status: 'ok' }] },
    { id: 'n3', label: '三號太陽能場', status: 'ok', children: [{ id: 'inv3', label: '逆變器 INV-3', status: 'ok' }] },
  ] },
  { id: 'mid', label: '中區案場', icon: 'folder', count: 5, children: [{ id: 'm4', label: '四號變電站', status: 'ok' }, { id: 'm5', label: '五號儲能站', status: 'off' }] },
  { id: 'south', label: '南區案場', icon: 'folder', lazy: true },
  { id: 'east', label: '東區案場（建置中）', icon: 'folder', disabled: true, children: [] },
];
const TR_CHECK = [
  { id: 'north', label: '北區案場', icon: 'folder', children: [
    { id: 'n1', label: '一號變電站', children: [{ id: 'tr1', label: '主變壓器 TR-1' }, { id: 'f12', label: '饋線 F-12' }] },
    { id: 'n2', label: '二號儲能站' },
  ] },
  { id: 'mid', label: '中區案場', icon: 'folder', children: [] },
];
const TR_DOCS = [{ id: 'ann', label: '公告', children: [{ id: 'maint', label: '系統維護' }, { id: 'up', label: '系統升級' }] }, { id: 'man', label: '操作手冊', children: [] }, { id: 'faq', label: '常見問題', children: [] }];
const TR_TWO = [{ id: 'a', label: '一號變電站', status: 'ok', children: [] }, { id: 'b', label: '二號儲能站', status: 'bad', children: [] }];
const CMD_BASE = { inline: true, mac: true, hotkey: false };
const CMD_HOME = [
  { label: '最近使用', items: [{ id: 'c2087', icon: 'cases', label: 'C-2087 官網改版第二期', description: '案件・資訊部' }, { id: 'd0998', icon: 'dispatch', label: 'D-0998 首頁輪播圖更新', description: '工單・李小美' }] },
  { label: '頁面', items: [{ id: 'overview', icon: 'overview', label: '總覽', shortcut: 'g+o' }, { id: 'perf', icon: 'chart', label: '成員績效', shortcut: 'g+p' }] },
  { label: '動作', items: [{ id: 'new', icon: 'plus', label: '新增案件', shortcut: 'mod+shift+N' }, { id: 'refresh', icon: 'refresh', label: '重新整理資料', shortcut: 'R' }, { id: 'export', icon: 'docs', label: '匯出報表', description: '需要管理員權限', disabled: true }] },
];
const CMD_Q = [
  { label: '案件', items: [{ id: 'c2087', icon: 'cases', label: 'C-2087 官網改版第二期', description: '資訊部・進行中' }, { id: 'c2104', icon: 'cases', label: 'C-2104 行動版官網效能調整', description: '資訊部・待驗收' }] },
  { label: '工單', items: [{ id: 'd0998', icon: 'dispatch', label: 'D-0998 官網首頁輪播圖更新', description: '李小美・明天到期' }] },
];
const SP_STATE = { first: '清單', second: '詳情' };
const SP_WRAP = 'display:grid;width:100%;height:96px';
/** 分隔欄兩欄的內容（照抄展示牆 B3.PANE） */
// 第 4 批：公告條、數字輸入的狀態共用設定；捲動區的示意內容（和展示牆樣本相同的 HTML，樣式在 case.css）
const BN_STATE = { tone: 'warn', heading: '系統維護', text: '12/20 02:00 起', action: '查看', dismissible: true };
const NUM_STATE = { defaultValue: 30, min: 5, max: 300, step: 5, unit: '秒', label: '數值' };
export const SCRA_ALERTS: [string, string, string, string][] = [
  ['bad', '二號儲能站', 'PCS-1 溫度 78°C，超過上限', '14:32'],
  ['warn', '一號變電站', '饋線 F-12 負載 91%', '14:28'],
  ['bad', '南區案場', '通訊中斷 6 分鐘', '14:25'],
  ['warn', '三號太陽能場', '逆變器 INV-3 效率偏低', '14:19'],
  ['ok', '北區案場', '電池櫃 B-01 已恢復正常', '14:12'],
  ['warn', '中區案場', '空調 AC-2 濾網需更換', '14:05'],
];
export const SCRA_DOT: Record<string, string> = { ok: '正常', warn: '注意', bad: '異常' };
export const SCRA_CHIPS = ['全部案場', '北區', '中區', '南區', '東區', '離島', '儲能站', '太陽能場', '變電站'];

export const SPLIT_PANE = 'height:100%;padding:12px;border:1px solid var(--card-edge);border-radius:var(--r-lg);background:var(--surface);font-size:13px;line-height:20px;color:var(--ink)';

// Master UI 第一批：標籤、分隔線、行內編輯、工具列、展開全文、返回頂端（示意內容和展示牆樣本相同；kind 由各框架展示頁轉成實際寫法）
const EDT_WRAP = 'font-size:14px;line-height:1.5;color:var(--ink)';
const EDT_V = { label: '案場名稱', value: '桃園觀音二期', required: true, maxLength: 30 };
export const TB_FULL = [
  { icon: 'refresh', label: '重新整理' }, { icon: 'export', label: '匯出' }, { icon: 'columns', label: '欄位' }, null,
  { icon: 'list', label: '列表檢視', pressed: true }, { icon: 'grid', label: '卡片檢視', pressed: false }, null, { icon: 'fullscreen', label: '全螢幕', disabled: true },
];
const TB_SHORT = (grid = false) => [{ icon: 'refresh', label: '重新整理' }, { icon: 'export', label: '匯出' }, null, { icon: 'list', label: '列表檢視', pressed: !grid }, { icon: 'grid', label: '卡片檢視', pressed: grid }];
const TB_PICK = [{ text: '已選 3 筆' }, null, { icon: 'user', label: '指派', showLabel: true }, { icon: 'export', label: '匯出', showLabel: true }, { icon: 'trash', label: '刪除', danger: true }];
const XPD_T = '案場位於桃園觀音工業區，屋頂型太陽能共 1.2 MWp，分三期併網。二期於 11 月完成逆變器汰換，改用 12 台 100 kW 機型，並加裝日照計與風速計各一組。巡檢週期為每月一次，雨季前加做一次直流側絕緣量測；遇颱風警報時，依應變流程先關閉逆變器並回報監控中心。';
export const TOP_BOX = 'width:100%;max-width:360px;height:160px';
export const TOP_LIST = 'margin:0;padding:8px 12px 8px 36px;font-size:13px;line-height:2;color:var(--ink)';
export const TOP_ROWS = ['A-1042 逆變器溫度過高', 'A-1041 通訊中斷 3 分鐘', 'A-1040 日照計讀值異常', 'A-1039 電表回傳延遲', 'A-1038 逆變器重新啟動', 'A-1037 直流側絕緣偏低', 'A-1036 排程巡檢完成', 'A-1035 監控主機更新', 'A-1034 風速計校正完成', 'A-1033 告警門檻調整', 'A-1032 電池櫃溫度回穩', 'A-1031 每日報表產出', 'A-1030 案場連線恢復', 'A-1029 逆變器韌體更新'];

// 戰情室元件的示意資料（和展示牆樣本相同）
type SgdEv = Record<number, [string, string]>;
const SGD_EV: SgdEv = { 3: ['bad', '86°C'], 7: ['warn', '72°C'], 14: ['off', ''] };
const SGD = (n: number, ev: SgdEv = {}, bare = false) => Array.from({ length: n }, (_, i) => { const [status, value] = ev[i + 1] ?? ['ok', `${41 + (i * 7) % 9}°C`], name = `INV-${String(i + 1).padStart(2, '0')}`; return { id: name, name, status, value: bare ? '' : value }; });
const SGD4 = { label: '逆變器狀態', items: SGD(4, { 3: ['bad', ''] }, true), showCounts: false };
const ALM = [
  { id: 'a1', level: 'bad', title: '通訊中斷', source: '南區案場・INV-03', time: '6 分鐘前', count: 12 },
  { id: 'a2', level: 'warn', title: '饋線 F-12 負載 91%', source: '一號變電站', time: '9 分鐘前' },
  { id: 'a3', level: 'warn', title: '逆變器效率偏低', source: '三號太陽能場・INV-07', time: '18 分鐘前', ackedBy: '李小美' },
  { id: 'a4', level: 'bad', title: '電池櫃 B-01 溫度過高', source: '二號儲能站', time: '42 分鐘前', ackedBy: '王小明', restoredAt: '14:12' },
];
const ALM_P = (items: unknown[], more = {}) => ({ label: '即時告警', items, ...more });

// 內容與導覽元件的示意資料；照片一律換成同一張小圖（和 tools/export 匯出的樣本相同，不必帶真實照片）
export const DEMO_IMG = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2016%209'%3E%3Cpath%20fill='%237da7d9'%20d='M0%200h16v9H0z'/%3E%3C/svg%3E";
const CRD = { title: '桃園觀音二期', description: '屋頂型・499 kW', href: '#', style: 'width:100%;max-width:240px' };
const CRD_DAY = { title: '日報', description: '每天 08:00 寄出', selectable: true, selected: true };
const LNK = { text: '停機作業流程', href: '#' };
const AVA_ROW = { wrap: 'width:auto', wrapClass: 'ava-r' };
const AVA = { name: '李小美', size: 'lg', click: true };
const FLI_PDF = { id: 'f1', name: '單線圖_v3.pdf', meta: '2.4 MB・今天 09:20' };
const FLI_XLS = { id: 'f2', name: '發電月報_2026-11.xlsx', meta: '318 KB・12/02' };
const COD_TS = 'const site = await getSite(12);\nif (site.status === "bad") {\n  notify(site.name);\n}';
const COD_CMD = { command: true, code: 'npm i @wucarson/amoebic-react' };
const TOC_LONG = '桃園市觀音區第二期屋頂型太陽能發電系統設備清單';
const tocOf = (...t: string[]) => t.map((title) => ({ id: title, title }));
const TOC2 = { items: tocOf('基本資料', '設備清單'), active: '基本資料', showLabel: false };
const pg = (title?: string) => ({ href: '#', title });
const PGR = { prev: pg('建立案場'), next: pg('設定告警') };

export const CASES: Record<string, Case[]> = {
  label: [
    { id: 'v0', props: { items: [{ text: '前端', icon: 'tag', count: 12 }, { text: '後端', icon: 'tag', count: 8 }, { text: '設計' }] } },
    { id: 'v1', props: { items: [{ text: '新增', tone: 'brand' }, { text: '改進', tone: 'success' }, { text: '修正', tone: 'warning' }, { text: '移除', tone: 'danger' }] } },
    { id: 'v2', props: { items: [{ text: 'v0.15.0', variant: 'outline' }, { text: 'Beta', variant: 'outline', tone: 'brand' }, { text: '停產', variant: 'outline', tone: 'danger' }] } },
    { id: 'v3', props: { items: [{ text: 'v0.15.0', variant: 'outline', size: 'sm', pill: true }, { text: 'Beta', tone: 'brand', size: 'sm', pill: true }, { text: '3', size: 'sm', pill: true }] } },
    { id: 'v4', props: { items: [{ text: '桃園觀音二期太陽能案場（屋頂型）', maxWidth: 160 }] } },
    { id: 's0', props: { text: '前端', icon: 'tag', count: 12 } },
    { id: 's1', props: { text: '新增', tone: 'brand' } },
    { id: 's2', props: { text: 'v0.15.0', variant: 'outline' } },
    { id: 's3', props: { text: 'Beta', tone: 'brand', size: 'sm', pill: true } },
  ],
  'card-sections': [
    { id: 'v0', props: { variant: 'soft', cols: 2, sections: SECT_2 } },
    { id: 'v1', props: { variant: 'line', sections: SECT_2 } },
    { id: 'v2', props: { sections: SECT_2 } },
  ],
  divider: [
    { id: 'v0', props: { kind: 'rows' }, wrap: 'display:grid;gap:12px;width:100%;font-size:13px' },
    { id: 'v1', props: { kind: 'stats' }, wrap: 'display:flex;align-items:center;gap:16px;font-size:13px;color:var(--label)' },
    { id: 'v2', props: { label: '或' }, wrap: 'width:100%' },
    { id: 's0', props: {}, wrap: 'width:100%' },
    { id: 's1', props: { label: '或' }, wrap: 'width:100%' },
  ],
  editable: [
    { id: 'v0', props: EDT_V, wrap: EDT_WRAP },
    { id: 'v1', props: { label: '備註', value: '', placeholder: '加上備註', multiline: true }, wrap: EDT_WRAP },
    { id: 'v2', props: { ...EDT_V, blur: 'cancel' }, wrap: EDT_WRAP },
    { id: 'v3', props: { label: '案場編號', value: 'TY-0428', disabled: true }, wrap: EDT_WRAP },
    { id: 's0', props: EDT_V, wrap: EDT_WRAP },
    { id: 's1', props: EDT_V, wrap: EDT_WRAP, interact: { type: 'hover', selector: '.edt-p' } },
    { id: 's2', props: EDT_V, wrap: EDT_WRAP, interact: { type: 'focus', selector: '.edt-p' } },
    { id: 's3', props: { ...EDT_V, defaultEditing: true, defaultDraft: '桃園觀音二期（屋頂型）' }, wrap: EDT_WRAP },
    { id: 's4', props: { ...EDT_V, value: '桃園觀音二期（屋頂型）', saving: true }, wrap: EDT_WRAP },
    { id: 's5', props: { ...EDT_V, defaultEditing: true, defaultDraft: '', error: '不能空白' }, wrap: EDT_WRAP },
    { id: 's6', props: { label: '案場編號', value: 'TY-0428', disabled: true }, wrap: EDT_WRAP },
  ],
  toolbar: [
    { id: 'v0', props: { label: '告警列表', items: TB_FULL } },
    { id: 'v1', props: { label: '已選取的告警', floating: true, items: TB_PICK } },
    { id: 'v2', props: { label: '告警列表', vertical: true, items: TB_FULL } },
    { id: 's0', props: { label: '告警列表', items: TB_SHORT() } },
    { id: 's1', props: { label: '告警列表', items: TB_SHORT() }, interact: { type: 'hover', selector: '.b2' } },
    { id: 's2', props: { label: '告警列表', items: TB_SHORT() }, interact: { type: 'focus', selector: '.b2' } },
    { id: 's3', props: { label: '告警列表', items: TB_SHORT(true) }, interact: { type: 'press', selector: '[aria-label="卡片檢視"]' } },
  ],
  expand: [
    { id: 'v0', props: { text: XPD_T } },
    { id: 'v1', props: { text: XPD_T, lines: 2 } },
    { id: 'v2', props: { text: XPD_T, defaultOpen: true } },
    { id: 's0', props: { text: XPD_T } },
    { id: 's1', props: { text: XPD_T }, interact: { type: 'hover', selector: '.xpd-b' } },
    { id: 's2', props: { text: XPD_T }, interact: { type: 'focus', selector: '.xpd-b' } },
    { id: 's3', props: { text: XPD_T, defaultOpen: true } },
  ],
  'back-to-top': [
    { id: 'v0', props: { show: true } },
    { id: 'v1', props: { show: true } },
    { id: 's0', props: {} },
    { id: 's1', props: { show: true } },
    { id: 's2', props: { show: true }, interact: { type: 'hover', selector: '.to-top' } },
    { id: 's3', props: { show: true }, interact: { type: 'focus', selector: '.to-top' } },
  ],
  button: [
    { id: 'v0', props: { children: '儲存變更' } },
    { id: 'v1', props: { variant: 'outline', size: 'lg', children: '取消' } },
    { id: 'v2', props: { variant: 'destructive', size: 'lg', icon: 'trash', children: '刪除' } },
    { id: 'v3', props: { variant: 'ghost', size: 'lg', icon: 'plus', children: '新增欄位' } },
    { id: 'v4', props: { variant: 'outline', size: 'lg', icon: 'trash', 'aria-label': '刪除' } },
    { id: 'v5', group: [{ children: '48' }, { size: 'sm', children: '32' }], wrap: 'display:flex;gap:8px;align-items:center', wrapTag: 'span' },
    { id: 's0', props: { children: '儲存' } },
    { id: 's1', props: { children: '儲存' }, interact: { type: 'hover' } },
    { id: 's2', props: { children: '儲存' }, interact: { type: 'press' } },
    { id: 's3', props: { children: '儲存' }, interact: { type: 'focus' } },
    { id: 's4', props: { loading: true, children: '儲存中' } },
    { id: 's5', props: { done: true, children: '已儲存' } },
    { id: 's6', props: { disabled: true, children: '儲存' } },
  ],
  switch: [
    { id: 'v0', props: { checked: true, label: '到期前提醒', style: 'width:100%' } },
    { id: 'v1', props: { checked: true, size: 'sm', label: '顯示負責人', style: 'width:100%' } },
    { id: 's0', props: { 'aria-label': '到期前提醒', checked: false } },
    { id: 's1', props: { 'aria-label': '到期前提醒', checked: true } },
    { id: 's2', props: { 'aria-label': '到期前提醒', checked: true }, interact: { type: 'focus' } },
    { id: 's3', props: { 'aria-label': '到期前提醒', checked: false, disabled: true } },
    { id: 's4', props: { 'aria-label': '到期前提醒', checked: true, disabled: true } },
  ],
  checkbox: [
    { id: 'v0', props: { checked: true, label: '同步通知負責人' } },
    {
      id: 'v1',
      props: {
        list: true,
        style: 'width:100%',
        items: [
          { label: '全部成員', selectAll: true, indeterminate: true },
          { label: '王小明', checked: true },
          { label: '陳大文', checked: false },
        ],
      },
    },
    { id: 's0', props: { 'aria-label': '同步通知負責人', checked: false } },
    { id: 's1', props: { 'aria-label': '同步通知負責人', checked: true } },
    { id: 's2', props: { 'aria-label': '同步通知負責人', indeterminate: true } },
    { id: 's3', props: { 'aria-label': '同步通知負責人', checked: true }, interact: { type: 'focus' } },
    { id: 's4', props: { 'aria-label': '同步通知負責人', checked: false, disabled: true } },
  ],
  'radio-group': [
    { id: 'v0', props: { value: 'dept', style: 'width:100%', options: [{ value: 'dept', label: '依部門' }, { value: 'project', label: '依專案' }, { value: 'member', label: '依成員' }] } },
    { id: 'v1', props: { value: 'after', style: 'width:100%', options: [{ value: 'after', label: '完成後開始', description: '前一個完成才開始' }, { value: 'parallel', label: '同時進行', description: '可以一起做' }] } },
    { id: 's0', props: { single: true, options: [{ value: 'project', label: '依專案' }] } },
    { id: 's1', props: { single: true, value: 'dept', options: [{ value: 'dept', label: '依部門' }] } },
    { id: 's2', props: { single: true, options: [{ value: 'project', label: '依專案' }] }, interact: { type: 'hover' } },
    { id: 's3', props: { single: true, options: [{ value: 'project', label: '依專案' }] }, interact: { type: 'focus' } },
    { id: 's4', props: { single: true, options: [{ value: 'member', label: '依成員', disabled: true }] } },
  ],
  segmented: [
    { id: 'v0', props: { value: 0, options: ['日', '週', '月'] }, wrap: 'width:100%' },
    { id: 'v1', props: { value: 0, size: 'sm', options: ['全部 12', '已選 3'] }, wrap: 'width:100%' },
    { id: 's0', props: { value: 1, options: ['日', '週', '月'] }, wrap: 'width:100%' },
    { id: 's1', props: { value: 0, options: ['日', '週', '月'] }, wrap: 'width:100%', interact: { type: 'hover', target: 2 } },
    { id: 's2', props: { value: 0, options: ['日', '週', '月'] }, wrap: 'width:100%', interact: { type: 'press', target: 2 } },
    { id: 's3', props: { value: 0, options: ['日', '週', '月'] }, wrap: 'width:100%', interact: { type: 'focus', target: 0 } },
    { id: 's4', props: { value: 1, options: ['日', '週', '月'], disabled: true }, wrap: 'width:100%' },
  ],
  'form-field': [
    { id: 'v0', props: { label: '工單名稱', required: true, empty: true, placeholder: '例如：機房巡檢', help: '顯示在工單列表與通知', maxLength: 50, showCount: true, value: '' } },
    { id: 'v1', props: { label: '備註', optional: true, placeholder: '補充說明', help: '只有內部成員看得到', value: '' } },
    { id: 'v2', props: { label: '專案描述', optional: true, multiline: true, placeholder: '可補充背景與執行限制', maxLength: 500, showCount: true, value: '' } },
    { id: 'v3', props: { label: '預估工時', required: true, value: '12', suffix: '小時' } },
    { id: 'v4', props: { label: '指派對象', required: true, prefix: 'search', placeholder: '搜尋姓名或部門', value: '' } },
    { id: 'v5', props: { label: '所屬專案', readOnly: true, value: '變電站季度保養', help: '由所屬案件帶入' } },
    // 群組：外框放單選（radio 是 RadioGroup 的設定）
    { id: 'v6', props: { label: '分組方式', required: true, help: '列表依這個欄位分組', radio: { value: 'dept', style: 'width:100%', 'aria-label': '分組方式', options: [{ value: 'dept', label: '依部門' }, { value: 'project', label: '依專案' }, { value: 'member', label: '依成員' }] } } },
    { id: 's0', props: { label: '工單名稱', required: true, placeholder: '例如：機房巡檢', value: '' } },
    { id: 's1', props: { label: '工單名稱', required: true, placeholder: '例如：機房巡檢', value: '' }, interact: { type: 'hover' } },
    { id: 's2', props: { label: '工單名稱', required: true, placeholder: '例如：機房巡檢', value: '' }, interact: { type: 'focus' } },
    { id: 's3', props: { label: '工單名稱', required: true, value: '機房巡檢', maxLength: 50, showCount: true } },
    { id: 's4', props: { label: '工單名稱', required: true, placeholder: '例如：機房巡檢', value: '', error: '請輸入工單名稱' } },
    { id: 's5', props: { label: '工單名稱', required: true, value: '機房巡檢', disabled: true } },
  ],
  combo: [
    { id: 'v0', props: { field: { label: '所屬專案', required: true }, label: '所屬專案', placeholder: '請選擇所屬專案', items: ['變電站季度保養', '機房巡檢', '設備汰換'] } },
    { id: 'v1', props: { field: { label: '所屬專案', required: true, error: '請選擇所屬專案' }, label: '所屬專案', placeholder: '請選擇所屬專案', invalid: true, items: ['變電站季度保養', '機房巡檢', '設備汰換'] } },
    { id: 'v2', props: { label: '工作類型', selfLabelled: true, value: '機房巡檢', items: ['機房巡檢', '設備汰換'] } },
    { id: 'v3', props: { label: '所屬專案', value: 'P-101', items: [{ value: 'P-101', label: '變電站季度保養' }, { value: 'P-102', label: '機房巡檢' }] } },
    { id: 's0', props: { label: '所屬專案', placeholder: '請選擇所屬專案', items: ['變電站季度保養', '機房巡檢', '設備汰換'] } },
    { id: 's1', props: { label: '所屬專案', placeholder: '請選擇所屬專案', items: ['變電站季度保養', '機房巡檢', '設備汰換'] }, interact: { type: 'hover' } },
    { id: 's2', props: { label: '所屬專案', value: '變電站季度保養', items: ['變電站季度保養', '機房巡檢', '設備汰換'], defaultOpen: true, inlineMenu: true } },
    { id: 's3', props: { label: '所屬專案', items: ['變電站季度保養', '機房巡檢', '設備汰換'], defaultOpen: true, defaultQuery: '巡檢', inlineMenu: true } },
    { id: 's4', props: { label: '所屬專案', items: ['變電站季度保養', '機房巡檢', '設備汰換'], defaultOpen: true, defaultQuery: '空調', inlineMenu: true } },
    { id: 's5', props: { label: '所屬專案', placeholder: '請選擇所屬專案', invalid: true, items: ['變電站季度保養', '機房巡檢', '設備汰換'] } },
    { id: 's6', props: { label: '所屬專案', placeholder: '請選擇所屬專案', items: ['變電站季度保養', '機房巡檢', '設備汰換'], value: '變電站季度保養', disabled: true } },
  ],
  'multi-select': [
    { id: 'v0', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: ['設計部', '研發部'] } },
    { id: 'v1', props: { field: { label: '部門' }, noun: '部門', options: ['設計部', '研發部', '客服部'], value: [] } },
    { id: 'v2', props: { noun: '成員', single: true, options: ['王小明', '陳大文'], value: ['王小明'] } },
    { id: 'v3', props: { noun: '部門', options: [{ value: 'D01', label: '設計部' }, { value: 'D02', label: '研發部' }, { value: 'D03', label: '客服部' }], value: ['D01', 'D02'] } },
    { id: 's0', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: [] } },
    { id: 's1', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: [] }, interact: { type: 'hover' } },
    { id: 's2', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: ['設計部', '研發部'] } },
    { id: 's3', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: ['設計部', '研發部'], defaultOpen: true, inlineMenu: true } },
    { id: 's4', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: [], defaultOpen: true, defaultQuery: '研', inlineMenu: true } },
    { id: 's5', props: { noun: '部門', options: ['設計部', '研發部', '客服部'], value: ['設計部', '研發部'], disabled: true } },
  ],
  menu: [
    { id: 'v0', props: { inline: true, items: [{ icon: 'copy', label: '複製' }, { icon: 'link', label: '設定相依' }] } },
    { id: 'v1', props: { inline: true, items: [{ icon: 'repeat', label: '建立排程規則', disabledReason: '這張案件沒有對應的專案' }] } },
    { id: 'v2', props: { inline: true, items: [{ icon: 'copy', label: '複製' }, { separator: true }, { icon: 'x', label: '取消案件', danger: true }] } },
    { id: 's0', props: { label: '更多操作', items: [] } },
    { id: 's1', props: { label: '更多操作', items: [], defaultOpen: true } },
    { id: 's2', props: { inline: true, items: [{ icon: 'copy', label: '複製' }] }, interact: { type: 'hover' } },
    { id: 's3', props: { inline: true, items: [{ icon: 'x', label: '取消案件', danger: true }] }, interact: { type: 'hover' } },
    { id: 's4', props: { inline: true, items: [{ icon: 'repeat', label: '建立排程規則', disabled: true }] } },
  ],
  dialog: [
    { id: 'v0', props: { open: true, inline: true, title: '確認結案', body: '案件將標記為「已結案」。' }, interact: { type: 'focus', target: 1 } },
    { id: 'v1', props: { open: true, inline: true, destructive: true, title: '刪除里程碑', body: '「現場勘查」將從這個專案移除。' }, interact: { type: 'focus', target: 0 } },
    { id: 'v2', props: { open: true, inline: true, destructive: true, title: '刪除里程碑', body: '「現場勘查」將從這個專案移除。', note: '關聯案件與工單不會被刪除。' } },
  ],
  toast: [
    { id: 'v0', props: { title: '已儲存' } },
    { id: 'v1', props: { title: '已送出審核', detail: '等待 陳大文 覆核' } },
    { id: 'v2', props: { title: '已移除成員', detail: '王小明', action: { label: '復原' } } },
    { id: 'v3', props: { title: '已儲存', action: { label: '同步到 ERP' } } },
  ],
  // 提示：icon、btn 是觸發按鈕的圖示與 aria-label；滑過的案例 delay 0（比對只等 100ms）
  tooltip: [
    { id: 'v0', props: { label: '複製連結', icon: 'copy', btn: '複製', defaultOpen: true } },
    { id: 'v1', props: { label: '搜尋', shortcut: '/', icon: 'search', btn: '搜尋', defaultOpen: true } },
    { id: 'v2', props: { label: '重新整理', shortcut: 'R', icon: 'refresh', btn: '重新整理', side: 'bottom', defaultOpen: true } },
    { id: 'v3', props: { label: '依里程碑權重加總；沒設權重的里程碑平均分配剩下的比例', icon: 'eye', btn: '預覽', defaultOpen: true } },
    { id: 's0', props: { label: '搜尋', shortcut: '/', icon: 'search', btn: '搜尋' } },
    { id: 's1', props: { label: '搜尋', shortcut: '/', icon: 'search', btn: '搜尋', delay: 0 }, interact: { type: 'hover' } },
    { id: 's2', props: { label: '搜尋', shortcut: '/', icon: 'search', btn: '搜尋' }, interact: { type: 'focus' } },
    { id: 's3', props: { label: '搜尋', shortcut: '/', icon: 'search', btn: '搜尋', side: 'bottom', defaultOpen: true } },
  ],
  // 進度條：ring＝圓環（ProgressRing）
  progress: [
    { id: 'v0', props: { label: '上傳 3／5 個檔案', value: 3, max: 5, valueText: '3／5 個檔案' } },
    { id: 'v1', group: [{ label: '小 sm', value: 40, size: 'sm' }, { label: '預設', value: 60 }, { label: '大 lg', value: 80, size: 'lg' }], wrap: B1_STACK },
    { id: 'v2', props: { label: '匯出報表', indeterminate: true } },
    { id: 'v3', props: { label: '步驟 2／4', value: 2, steps: 4, detail: '填寫資料' } },
    { id: 'v4', group: [{ ring: true, label: '同步進度', value: 40 }, { ring: true, label: '同步進度', value: 72, size: 'lg' }], wrap: B1_ROW },
    { id: 's0', props: { label: '上傳完成', value: 100, tone: 'ok', detail: '5 個檔案' } },
    { id: 's1', props: { label: '上傳失敗：檔案超過 20 MB', value: 40, tone: 'bad', detail: '2／5 個檔案' } },
    { id: 's2', group: [{ ring: true, label: '同步進度', value: 100, size: 'lg', tone: 'ok', detail: '完成' }], wrap: B1_ROW },
    { id: 's3', group: [{ ring: true, label: '同步進度', size: 'lg', indeterminate: true }], wrap: B1_ROW },
  ],
  // 載入中：text＝文字旁；button＝按鈕內（Button loading）；busy 有值＝區域重新載入（Busy，內容是示意的統計）
  spinner: [
    { id: 'v0', group: [{ size: 'sm' }, {}, { size: 'lg' }, { size: 'xl' }], wrap: B1_ROW },
    { id: 'v1', props: { text: '正在同步 3 筆資料…' } },
    { id: 'v2', props: { button: '儲存中' } },
    { id: 'v3', props: { busy: true } },
    { id: 'v4', props: { busy: true, busyText: '更新中' } },
    { id: 's0', props: { busy: false } },
    { id: 's1', props: { busy: true } },
    { id: 's2', props: { busy: true, busyText: '更新中' } },
  ],
  breadcrumb: [
    { id: 'v0', props: { items: BC_ITEMS, style: 'width:100%' } },
    { id: 'v1', props: { items: [BC_ITEMS[0], { label: '專案', href: '#' }, { label: '資訊部', href: '#' }, ...BC_ITEMS.slice(1)], defaultOpen: true, style: 'width:100%;padding:28px 0 92px' } },
    { id: 'v2', props: { items: [BC_ITEMS[0], { label: '官網改版與行動版介面全面調整專案（第二期）', href: '#' }, { label: 'D-0998 首頁輪播圖更新與活動頁面素材替換' }], style: 'width:100%' } },
    { id: 's0', props: { items: BC_ITEMS, style: 'width:100%' }, interact: { type: 'hover', selector: 'li:nth-child(2) > a' } },
    { id: 's1', props: { items: BC_SHORT, max: 3, style: 'width:100%' }, interact: { type: 'hover', selector: '.bc-more' } },
    { id: 's2', props: { items: BC_SHORT, max: 3, defaultOpen: true, style: 'width:100%;padding:28px 0 92px' } },
  ],
  accordion: [
    { id: 'v0', props: { single: true, items: [{ ...FAQ[0], open: true }, FAQ[1], FAQ[2]] } },
    { id: 'v1', props: { items: [{ ...FAQ[0], open: true }, { ...FAQ[1], open: true }, FAQ[2]] } },
    { id: 'v2', props: { items: [FAQ[0], { title: '匯入歷史資料（管理員才能使用）', disabled: true }] } },
    { id: 'v3', props: { level: 3, items: [FAQ[0], FAQ[1]] } },
    { id: 's0', props: { items: [FAQ[0]] } },
    { id: 's1', props: { items: [FAQ[0]] }, interact: { type: 'hover', selector: 'summary' } },
    { id: 's2', props: { items: [FAQ[0]] }, interact: { type: 'focus', selector: 'summary' } },
    { id: 's3', props: { items: [{ ...FAQ[0], open: true }] } },
  ],
  // 側邊抽屜：inline 畫在原地；內容是示意的欄位清單（.dw-kv），footer＝取消、儲存
  drawer: [
    { id: 'v0', props: { inline: true, open: true, title: 'D-0998 首頁輪播圖更新', footer: true, style: DW_BOX } },
    { id: 'v1', props: { inline: true, open: true, side: 'left', title: '篩選', footer: true, style: DW_BOX } },
    { id: 'v2', props: { inline: true, open: true, title: 'D-0998 首頁輪播圖更新', style: DW_BOX } },
  ],
  // 滑桿：range＝區間（RangeSlider）；狀態用 50（按下時點在正中間，值不會變）
  slider: [
    { id: 'v0', props: { label: '透明度', value: 60, step: 5, format: pct } },
    { id: 'v1', props: { range: true, label: '價格', value: [120, 380], max: 500, step: 10, format: money } },
    { id: 'v2', props: { range: true, value: [40, 85], inputs: true, unit: '%', step: 5, label: '告警門檻', names: ['最低門檻', '最高門檻'] } },
    { id: 'v3', props: { range: true, value: [40, 85], inputs: true, unit: '%', step: 5, label: '告警門檻', names: ['最低門檻', '最高門檻'] }, interact: { type: 'type', selector: '.rng-in .numin:last-child input', text: '150' } },
    { id: 'v4', props: { label: '音量', value: 40, step: 5, showValue: false } },
    { id: 'v5', props: { label: '透明度', value: 60, step: 5, format: pct, disabled: true } },
    { id: 's0', props: { label: '透明度', value: 50, step: 5, format: pct } },
    { id: 's1', props: { label: '透明度', value: 50, step: 5, format: pct }, interact: { type: 'hover', selector: 'input' } },
    { id: 's2', props: { label: '透明度', value: 50, step: 5, format: pct }, interact: { type: 'focus', selector: 'input' } },
    { id: 's3', props: { label: '透明度', value: 50, step: 5, format: pct }, interact: { type: 'press', selector: 'input' } },
  ],
  'info-popover': [
    { id: 'v0', props: { label: '加權進度', value: '68%', valueNote: '3 / 5 個里程碑', children: '依里程碑權重加總；沒設權重的平均分配。' } },
    { id: 'v1', props: { label: '加權進度', value: '68%', valueNote: '3 / 5 個里程碑', children: '依里程碑權重加總；沒設權重的平均分配。', defaultOpen: true } },
    { id: 's0', props: { label: '加權進度', value: '68%', valueNote: '3 / 5 個里程碑', children: '依里程碑權重加總；沒設權重的平均分配。' } },
    // 滑過、氣泡還沒打開的瞬間：拉長打開延遲才截得穩
    { id: 's1', props: { label: '加權進度', value: '68%', valueNote: '3 / 5 個里程碑', children: '依里程碑權重加總；沒設權重的平均分配。', openDelay: 60000 }, interact: { type: 'hover' } },
    { id: 's2', props: { label: '加權進度', value: '68%', valueNote: '3 / 5 個里程碑', children: '依里程碑權重加總；沒設權重的平均分配。' }, interact: { type: 'focus' } },
    { id: 's3', props: { label: '加權進度', value: '68%', valueNote: '3 / 5 個里程碑', children: '依里程碑權重加總；沒設權重的平均分配。', defaultOpen: true } },
  ],
  'date-picker': [
    { id: 'v0', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13' } },
    { id: 'v1', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13', defaultOpen: true } },
    { id: 'v2', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13', max: '2026-11-27', defaultOpen: true } },
    { id: 's0', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13' } },
    { id: 's1', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13' }, interact: { type: 'hover' } },
    { id: 's2', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13', defaultOpen: true } },
    { id: 's3', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13', defaultOpen: true }, interact: { type: 'hover', selector: '.dp-g span:nth-of-type(26)' } },
    { id: 's4', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13', defaultOpen: true }, interact: { type: 'hover', selector: '.dp-pre span:nth-child(4)' } },
    { id: 's5', props: { label: '結束日期', value: '2026-11-20', help: '結束日期・預設為一週後', today: '2026-11-13', min: '2026-11-13', disabled: true } },
  ],
  'time-picker': [
    { id: 'v0', props: { label: '開始時間', value: '09:30' } },
    { id: 's0', props: { label: '開始時間', value: '09:30' } },
    { id: 's1', props: { label: '開始時間', value: '09:30' }, interact: { type: 'hover', selector: '.tp-col u' } },
    { id: 's2', props: { label: '開始時間', value: '09:30', disabled: true } },
  ],
  'period-picker': [
    { id: 'v0', props: { value: 'month', today: '2026-11-13', style: 'width:100%' } },
    { id: 's0', props: { value: 'month', today: '2026-11-13', style: 'width:100%' } },
    { id: 's1', props: { value: '30d', today: '2026-11-13', style: 'width:100%' } },
    { id: 's2', props: { value: 'custom', today: '2026-11-13', custom: ['2026-11-03', '2026-11-12'], style: 'width:100%' } },
    { id: 's3', props: { value: '30d', today: '2026-11-13', style: 'width:100%', disabled: true } },
  ],
  pagination: [
    { id: 'v0', props: { total: 56, page: 1, pageSize: 20, style: 'width:100%' } },
    { id: 'v1', props: { total: 240, page: 6, pageSize: 20, showSize: false } },
    { id: 's0', props: { total: 60, page: 2, pageSize: 20, showSize: false } },
    { id: 's1', props: { total: 60, page: 2, pageSize: 20, showSize: false }, interact: { type: 'hover', selector: 'nav > span:nth-child(4)' } },
    { id: 's2', props: { total: 60, page: 2, pageSize: 20, showSize: false }, interact: { type: 'hover', selector: 'nav > span:last-child' } },
    { id: 's3', props: { total: 60, page: 1, pageSize: 20, showSize: false } },
  ],
  stepper: [
    { id: 'v0', props: { current: 1, style: 'width:100%', steps: [{ label: '待指派', note: '11-04 完成' }, { label: '處理中', note: '李小美・進行中' }, { label: '待審核' }, { label: '已結案' }] } },
    { id: 'v1', props: { current: 3, style: 'width:100%', steps: [{ label: '待指派', note: '11-04 完成' }, { label: '處理中', note: '11-06 完成' }, { label: '待審核', note: '11-11 完成' }, { label: '已結案', note: '王小明・進行中' }] } },
    { id: 's0', props: { current: 1, steps: [{ label: '待指派', note: '11-04 完成' }] } },
    { id: 's1', props: { current: 0, steps: [{ label: '處理中', note: '李小美・進行中' }] } },
    { id: 's2', props: { current: -1, steps: [{ label: '待審核' }] } },
  ],
  sidebar: [
    { id: 'v0', props: { ...SIDE_FULL, value: 'home' } },
    { id: 'v1', props: { ...SIDE_FULL, value: 'home', collapsed: true } },
    { id: 'v2', props: { groups: [{ ...SIDE_WORK2, items: SIDE_WORK2.items.map((it) => ({ ...it, href: '#' + it.icon })) }], value: 'home' } },
    { id: 's0', props: { groups: [SIDE_WORK2] } },
    { id: 's1', props: { groups: [SIDE_WORK2] }, interact: { type: 'hover', selector: '.sd-it:nth-of-type(3)' } },
    { id: 's2', props: { groups: [SIDE_WORK2], value: 'home' } },
    { id: 's3', props: { groups: [{ ...SIDE_ADMIN, defaultOpen: false }] } },
  ],
  tabs: [
    { id: 'v0', props: { ...TABS3, value: 'all', tabs: [{ key: 'all', label: '全部' }, { key: 'todo', label: '待處理' }, { key: 'at', label: '提及' }] } },
    { id: 'v1', props: { ...TABS3, value: 'todo' } },
    { id: 'v2', props: { style: 'width:360px', tabs: TABS7, value: 'people' } },
    { id: 's0', props: { ...TABS2, value: 'all' } },
    { id: 's1', props: { ...TABS2, value: 'all' }, interact: { type: 'hover', selector: '.tab:nth-child(2)' } },
    { id: 's2', props: { ...TABS2, value: 'todo' } },
    { id: 's3', props: { ...TABS2, value: 'all' }, interact: { type: 'focus', selector: '.tab:nth-child(2)' } },
  ],
  'detail-tabs': [
    { id: 'v0', props: { value: 'overview', tabs: [DT.overview, DT.cases, DT.dispatch] } },
    { id: 'v1', props: { value: 'overview', tabs: [DT.overview, DT.cases, DT.docs], groupStarts: ['docs'] } },
    { id: 'v2', props: { value: 'cases', tabs: [{ ...DT.overview, count: null }, { ...DT.cases, count: 3, srCount: '3 件未結' }] } },
    { id: 'v3', props: { style: 'width:360px', value: 'overview', tabs: [DT.overview, DT.cases, DT.dispatch, DT.docs] } },
    { id: 's0', props: { value: 'cases', tabs: [DT.cases] } },
    { id: 's1', props: { value: '', tabs: [DT.cases] }, interact: { type: 'hover', selector: '.dtab' } },
    { id: 's2', props: { value: 'cases', tabs: [DT.cases] }, interact: { type: 'press', selector: '.dtab' } },
    { id: 's3', props: { value: '', tabs: [DT.cases] }, interact: { type: 'focus', selector: '.dtab' } },
  ],
  'status-badge': [
    { id: 'v0', group: [{ label: '進行中', tone: 'active' }, { label: '已結案', tone: 'closed' }], wrap: 'display:flex;gap:8px;flex-wrap:wrap', wrapTag: 'span' },
    { id: 'v1', group: [{ label: '進行中', tone: 'active', appearance: 'outline' }, { label: '暫停', tone: 'pause', appearance: 'outline' }], wrap: 'display:flex;gap:8px;flex-wrap:wrap', wrapTag: 'span' },
    { id: 'v2', group: [{ label: '進行中', tone: 'active', appearance: 'plain' }, { label: '未指派', tone: 'none', appearance: 'plain' }], wrap: 'display:flex;gap:12px;flex-wrap:wrap', wrapTag: 'span' },
    { id: 's0', props: { label: '規劃中', tone: 'plan' } },
    { id: 's1', props: { label: '進行中', tone: 'active' } },
    { id: 's2', props: { label: '暫停', tone: 'pause' } },
    { id: 's3', props: { label: '已結案', tone: 'closed' } },
    { id: 's4', props: { label: '已退回', tone: 'danger' } },
    { id: 's5', props: { label: '未指派', tone: 'none' } },
  ],
  callout: [
    { id: 'v0', props: { tone: 'info', heading: '報表每小時更新一次', children: '目前顯示的是 14:00 的資料。' } },
    { id: 'v1', props: { tone: 'warn', heading: '有 3 張工單即將到期', children: '請在 11-20 前完成。', icon: true } },
    { id: 'v2', props: { tone: 'success', heading: '案件已建立', children: '已一併開立 2 筆工單。', live: true } },
    { id: 'v3', props: { tone: 'danger', heading: '資料載入失敗', action: { label: '重試' } } },
    { id: 'v4', props: { tone: 'neutral', heading: '權重依工時比例自動計算', compact: true } },
    { id: 's0', props: { tone: 'info', heading: '報表每小時更新', icon: true } },
    { id: 's1', props: { tone: 'success', heading: '案件已建立', icon: true } },
    { id: 's2', props: { tone: 'warn', heading: '即將到期', icon: true } },
    { id: 's3', props: { tone: 'danger', heading: '載入失敗', icon: true } },
    { id: 's4', props: { tone: 'neutral', heading: '計算方式', icon: true } },
  ],
  'empty-state': [
    { id: 'v0', props: { tone: 'info', heading: '還沒有工單', text: '建立第一張工單開始派工', action: '新增工單' } },
    { id: 'v1', props: { tone: 'warn', heading: '找不到符合的案件', text: '試試放寬篩選條件', action: '清除篩選' } },
    { id: 'v2', props: { tone: 'danger', heading: '載入失敗', text: '網路不穩，請稍後再試', action: '重試' } },
    { id: 's0', props: { tone: 'info', heading: '還沒有工單', text: '建立第一張工單開始派工', action: '新增工單' } },
    { id: 's1', props: { tone: 'info', heading: '還沒有工單', text: '建立第一張工單開始派工', action: '新增工單' }, interact: { type: 'hover', selector: 'button' } },
  ],
  // 列表項目：items 是同一個 <ul class="lst"> 裡的每一列
  'list-item': [
    { id: 'v0', props: { items: [LI_NEW, LI_DONE, { heading: '工單 D-0998 明天到期', text: '李小美 負責', time: '昨天', icon: 'due', tone: 'warn', href: LI_HREF }] } },
    { id: 'v1', props: { items: [{ heading: '12 月系統維護公告', text: '12-20（六）22:00–24:00 暫停服務，期間無法登入與送出表單，請提早完成作業。', time: '12-05', href: LI_HREF }, { heading: '年終盤點作業說明', text: '各部門請在 12-27 前完成盤點表。', time: '12-01', href: LI_HREF }] } },
    { id: 'v2', props: { items: [{ heading: '陳大文 邀請你加入專案「北區機房」', time: '剛剛', icon: 'edit', tone: 'info', action: '接受' }, { heading: '李小美 請你審核工時', time: '09:12', icon: 'due', tone: 'warn', action: '審核' }] } },
    { id: 's0', props: { items: [LI_DONE] } },
    { id: 's1', props: { items: [LI_DONE] }, interact: { type: 'hover', selector: '.lit' } },
    { id: 's2', props: { items: [LI_DONE] }, interact: { type: 'focus', selector: '.lit' } },
    { id: 's3', props: { items: [LI_NEW] } },
    { id: 's4', props: { items: [{ ...LI_DONE, selected: true }] } },
    { id: 's5', props: { items: [{ ...LI_DONE, disabled: true }] } },
  ],
  timeline: [
    { id: 'v0', props: { style: 'width:100%', items: [{ type: 'edit', text: '李小美 變更狀態為「進行中」', time: '剛剛' }, { type: 'done', text: '陳大文 完成工單 D-2207', time: '2 分鐘前' }, { type: 'due', text: '林小華 將到期日改為 11-20', time: '10 分鐘前' }] } },
    { id: 's0', props: { style: 'width:100%', items: [{ type: 'edit', text: '李小美 變更狀態', time: '剛剛' }] } },
    { id: 's1', props: { style: 'width:100%', items: [{ type: 'done', text: '陳大文 完成工單', time: '2 分鐘前' }] } },
    { id: 's2', props: { style: 'width:100%', items: [{ type: 'due', text: '林小華 改到期日', time: '10 分鐘前' }] } },
  ],
  'avatar-group': [
    { id: 'v0', props: { people: PEOPLE.slice(0, 2) } },
    { id: 'v1', props: { people: PEOPLE } },
    { id: 's0', props: { people: PEOPLE.slice(0, 3) } },
    { id: 's1', props: { people: PEOPLE.slice(0, 3) }, interact: { type: 'hover', selector: '.stack' } },
  ],
  skeleton: [
    { id: 'v0', props: { loading: true, avatar: { initial: '王', color: 1 }, title: '李小美', subtitle: '設計師', style: 'width:100%' } },
    { id: 'v1', props: { loading: false, avatar: { initial: '王', color: 1 }, title: '李小美', subtitle: '設計師', style: 'width:100%' } },
  ],
  'star-toggle': [
    { id: 'v0', props: { on: false, label: '追蹤案件' } },
    { id: 'v1', props: { on: true, label: '追蹤案件' } },
    { id: 's0', props: { on: false, label: '追蹤案件' } },
    { id: 's1', props: { on: true, label: '追蹤案件' } },
    { id: 's2', props: { on: false, label: '追蹤案件' }, interact: { type: 'focus', selector: '.starb' } },
  ],
  'tag-search': [
    { id: 'v0', props: { label: '搜尋公告', tags: TAGS, value: '系統' }, interact: { type: 'focus', selector: 'input' } },
    { id: 's0', props: { label: '搜尋公告', tags: TAGS, value: '' } },
    { id: 's1', props: { label: '搜尋公告', tags: TAGS, value: '' }, interact: { type: 'hover', selector: '.search' } },
    { id: 's2', props: { label: '搜尋公告', tags: TAGS, value: '' }, interact: { type: 'focus', selector: 'input' } },
    { id: 's3', props: { label: '搜尋公告', tags: TAGS, value: '系統' }, interact: { type: 'focus', selector: 'input' } },
    { id: 's4', props: { label: '搜尋公告', tags: TAGS, value: '空調' }, interact: { type: 'focus', selector: 'input' } },
    { id: 's5', props: { label: '搜尋公告', tags: TAGS, value: '系統維護', disabled: true } },
  ],
  'hold-to-confirm': [
    { id: 'v0', props: { label: '結案' } },
    { id: 's0', props: { label: '結案' } },
    { id: 's1', props: { label: '結案' }, interact: { type: 'hover', selector: '.btn' } },
    // 按住中、完成：固定顯示（真的按住會隨時間變，截不穩）
    { id: 's2', props: { label: '結案', progress: 0.5 } },
    { id: 's3', props: { label: '結案', done: true } },
    { id: 's4', props: { label: '結案', disabled: true } },
  ],
  'drag-sort': [
    { id: 'v0', props: { items: SORT } },
    { id: 's0', props: { items: SORT } },
    { id: 's1', props: { items: SORT }, interact: { type: 'hover', selector: '.drg-r:nth-child(3) .drg-h' } },
    { id: 's2', props: { items: SORT }, interact: { type: 'press', selector: '.drg-r:nth-child(3) .drg-h' } },
  ],
  upload: [
    { id: 'v0', props: { name: '設計規範_v3.pdf', status: 'done' } },
    { id: 'v1', props: { name: '首頁視覺稿.fig', status: 'done' } },
    { id: 'v2', props: { name: '訪談紀錄_1112.docx', status: 'done' } },
    { id: 'v3', props: { name: '工時統計_11月.xlsx', status: 'done' } },
    { id: 's0', props: { name: '設計規範_v3.pdf', status: 'uploading', progress: 45, size: 2.4 } },
    { id: 's1', props: { name: '設計規範_v3.pdf', status: 'done' } },
    { id: 's2', props: { name: '設計規範_v3.pdf', status: 'failed', progress: 45 } },
  ],
  'filter-chips': [
    { id: 'v0', props: { items: ['狀態：進行中', '設計部', '本月到期'] } },
    { id: 'v1', props: { items: ['設計部'] } },
    { id: 'v2', props: { items: ['狀態：進行中', '設計部', '本月到期'], shape: 'pill' } },
    { id: 'v3', props: { items: ['狀態：進行中', '設計部', '本月到期'], shape: 'rounded' } },
    { id: 'v4', props: { items: ['狀態：進行中', '設計部', '本月到期'], shape: 'square' } },
    { id: 's0', props: { items: ['狀態：進行中', '設計部'] } },
    { id: 's1', props: { items: ['狀態：進行中', '設計部'] }, interact: { type: 'hover', selector: '.chip:nth-child(1) u' } },
  ],
  'stat-row': [
    { id: 'v0', props: { items: STAT3 } },
    { id: 'v1', props: { items: STAT3.slice(1) } },
    { id: 'v2', props: { items: STAT3.slice(1) }, wrap: 'width:100%', wrapClass: 'ly-panel' },
    { id: 'v3', props: { items: [{ ...STAT3[0], icon: 'cases' }, { ...STAT3[2], icon: 'warn' }] } },
    { id: 'v4', props: { items: [{ label: '本月工時', value: 1240, unit: '小時', hot: true }, { label: '設計部', value: 760, unit: '小時' }, { label: '工程部', value: 480, unit: '小時' }], lead: true }, wrap: 'width:100%;max-width:420px' },
  ],
  'segmented-bar': [
    { id: 'v0', props: { segments: SEG4, unit: '件工單' } },
    { id: 'v1', props: { segments: [{ label: '已完成', value: 32, color: 'var(--success)' }, { label: '未開始', value: 8, color: 'var(--line-strong)' }], unit: '件工單' } },
  ],
  // 量測（戰情室 2b）：資料和元件牆規格頁相同
  'stat-trend': [
    { id: 'v0', props: { items: [{ label: '未處理告警', icon: 'bell', value: 23, unit: '件', delta: 15, better: 'down', trend: [12, 14, 13, 15, 17, 16, 18, 20, 19, 21, 20, 23], baseline: 17 }], style: 'width:100%' } },
    { id: 'v1', props: { items: [{ label: '未處理告警', value: 23, unit: '件', delta: 15, better: 'down', trend: [12, 14, 13, 15, 17, 16, 18, 20, 19, 21, 20, 23], baseline: 17 }], style: 'width:100%' } },
    { id: 'v2', props: { items: [{ label: '平均處理時間', value: 18, unit: '分鐘', delta: -8, better: 'down', trend: [26, 25, 26, 24, 23, 23, 22, 21, 20, 20, 19, 18], baseline: 22 }], style: 'width:100%' } },
    { id: 'v3', props: { items: [{ label: '在線設備', value: 1204, unit: '台', delta: 2, trend: [1180, 1195, 1210, 1188, 1202, 1215, 1199, 1206, 1192, 1210, 1198, 1204] }], style: 'width:100%' } },
    { id: 'v4', props: { items: [{ label: '設備妥善率', value: 92, unit: '%', delta: 3, deltaUnit: 'pt', better: 'up' }], style: 'width:100%' } },
    { id: 'v5', props: { items: [{ label: '本月結案', value: 842, unit: '件', target: 1000 }], style: 'width:100%' } },
  ],
  // 迷你趨勢線：row＝清單的一列（名稱、線、數字）；text＝放在句子裡（字串和線交錯）
  sparkline: [
    { id: 'v0', props: { row: { label: '南區負載', num: '88%', hi: true }, values: [70, 72, 71, 75, 78, 76, 80, 79, 83, 82, 86, 88], min: 40, max: 92, threshold: 85 } },
    { id: 'v1', props: { row: { label: '北區負載', num: '65%' }, values: [58, 62, 66, 61, 57, 60, 68, 72, 69, 64, 63, 65], min: 40, max: 92, baseline: 64 } },
    { id: 'v2', props: { text: ['本週告警', { values: [12, 13, 12, 15, 16, 18, 21], min: 8, max: 24, size: 'sm', tone: 'bad' }, '持續上升'] } },
    { id: 'v3', props: { text: [{ values: [5, 6, 5, 7, 6, 8, 9], min: 0, max: 10, size: 'sm', tone: 'ok' }, '正常　', { values: [5, 6, 7, 6, 8, 7, 8], min: 0, max: 10, size: 'sm', tone: 'warn' }, '偏高　', { values: [4, 6, 5, 7, 8, 8, 9], min: 0, max: 10, size: 'sm', tone: 'bad' }, '過高'] } },
  ],
  gauge: [
    { id: 'v0', props: { label: 'CPU 負載', value: 64, unit: '%', warn: 70, danger: 90, size: 'sm' } },
    { id: 'v1', props: { label: 'CPU 負載', value: 64, unit: '%', warn: 70, danger: 90 } },
    { id: 'v2', props: { label: 'CPU 負載', value: 64, unit: '%', warn: 70, danger: 90, size: 'lg' } },
    { id: 'v3', props: { label: '機房溫度', value: 31, unit: '°C', min: 15, max: 40, warn: 30, danger: 35 } },
    { id: 'v4', props: { label: '機房溫度', value: 36, unit: '°C', min: 15, max: 40, warn: 30, danger: 35 } },
    { id: 'v5', props: {label: '功率因數', value: 0.92, min: 0, max: 1, warn: 0.9, danger: 0.8, decimals: 2, goodHigh: true} },
    { id: 'v6', props: {label: '電池電量', value: 18, unit: '%', warn: 40, danger: 20, goodHigh: true} },
    { id: 'v7', props: {label: '今日發電', value: 64, unit: 'kWh'} },
  ],
  // 量表：外層 .mts（和清單一樣多列時的容器）
  meter: [
    { id: 'v0', props: { label: '磁碟空間', value: 62, warn: 75, danger: 90 } },
    { id: 'v1', props: { label: '記憶體', value: 78, warn: 75, danger: 90 } },
    { id: 'v2', props: { label: '頻寬使用', value: 93, warn: 75, danger: 90 } },
    { id: 'v3', props: { label: '訊號強度', value: 3, steps: 4 } },
    { id: 'v4', props: { label: 'CPU 負載', value: 77, warn: 75, danger: 90, variant: 'blocks' } },
    { id: 'v5', props: {label: '電池電量', value: 32, warn: 40, danger: 20, goodHigh: true} },
    { id: 'v6', props: {label: '系統可用率', value: 99.95, warn: 99.9, danger: 99, goodHigh: true, decimals: 2} },
  ],
  // 圖表：載入中、沒有資料、載入失敗、更新失敗
  'line-chart': [
    { id: 'v0', props: {label: '每月告警數', labels: [], series: [{name: '今年', values: []}, {name: '去年', values: []}], loading: true} },
    { id: 'v1', props: {label: '每月告警數', labels: [], series: [{name: '今年', values: []}, {name: '去年', values: []}]} },
    { id: 'v2', props: {label: '每月告警數', labels: [], series: [{name: '今年', values: []}, {name: '去年', values: []}], error: '連不到資料來源'} },
  ],
  'bar-chart': [
    { id: 'v0', props: {label: '本週告警', items: [], loading: true} },
    { id: 'v1', props: {label: '本週告警', items: [{label: '週一', value: 40}, {label: '週二', value: 60}, {label: '週三', value: 30}, {label: '週四', value: 80}], unit: '件', loading: true} },
    { id: 'v2', props: {label: '本週告警', items: [], error: true} },
    { id: 'v3', props: {label: '本週告警', items: [{label: '週一', value: 40}, {label: '週二', value: 60}, {label: '週三', value: 30}, {label: '週四', value: 80}], unit: '件', error: true} },
  ],
  'stacked-chart': [
    { id: 'v0', props: {label: '各區告警', labels: [], series: [{name: '警告', values: []}, {name: '危險', values: []}], loading: true} },
    { id: 'v1', props: {label: '各區告警', labels: [], series: [{name: '警告', values: []}, {name: '危險', values: []}], emptyText: '這段期間沒有告警'} },
    { id: 'v2', props: {label: '各區告警', labels: ['北區', '中區', '南區'], series: [{name: '警告', values: [12, 18, 9]}, {name: '危險', values: [4, 6, 3]}], unit: '件', height: 190} },
  ],
  'pie-chart': [
    { id: 'v0', props: {label: '告警類型', items: [], loading: true} },
    { id: 'v1', props: {label: '告警類型', items: [], error: true} },
  ],
  // 資料表格：columns＝整張表、state＝單獨的排序表頭、due＝單獨的到期日
  'data-table': [
    { id: 'v0', props: { label: '案件列表', columns: TB_COLS, rows: [], emptyText: '', sort: { key: 'due', dir: 'asc' }, cols: '1fr 1fr 1fr', style: 'width:100%' } },
    { id: 'v1', group: [DUE('11-09'), DUE('11-12'), DUE('11-14'), DUE('11-28')], wrap: 'display:flex;flex-direction:column;gap:8px;align-self:center' },
    { id: 'v2', props: TB_BADGE },
    { id: 'v3', props: TB_SEL(['C-1042', 'C-1051']) },
    { id: 'v4', props: {label: '案件列表', columns: [{key: 'id', label: '案號', cell: 'id'}, {key: 'nm', label: '名稱'}, {key: 'status', label: '狀態'}], cols: '76px minmax(0, 1fr) 84px', style: 'width:100%', rows: [], loading: true, loadingRows: 3} },
    { id: 'v5', props: {label: '案件列表', columns: [{key: 'id', label: '案號', cell: 'id'}, {key: 'nm', label: '名稱'}, {key: 'status', label: '狀態'}], cols: '76px minmax(0, 1fr) 84px', style: 'width:100%', rows: [{id: 'C-1042', nm: '官網改版', status: '進行中', tone: 'active'}, {id: 'C-1038', nm: '機房巡檢', status: '已結案', tone: 'closed'}], badge: 'status', loading: true} },
    { id: 'v6', props: {label: '案件列表', columns: [{key: 'id', label: '案號', cell: 'id'}, {key: 'nm', label: '名稱'}, {key: 'status', label: '狀態'}], cols: '76px minmax(0, 1fr) 84px', style: 'width:100%', rows: []} },
    { id: 'v7', props: {label: '案件列表', columns: [{key: 'id', label: '案號', cell: 'id'}, {key: 'nm', label: '名稱'}, {key: 'status', label: '狀態'}], cols: '76px minmax(0, 1fr) 84px', style: 'width:100%', rows: [], error: true} },
    { id: 'v8', props: {label: '案件列表', columns: [{key: 'id', label: '案號', cell: 'id'}, {key: 'nm', label: '名稱'}, {key: 'status', label: '狀態'}], cols: '76px minmax(0, 1fr) 84px', style: 'width:100%', rows: [{id: 'C-1042', nm: '官網改版', status: '進行中', tone: 'active'}, {id: 'C-1038', nm: '機房巡檢', status: '已結案', tone: 'closed'}], badge: 'status', error: true} },
    { id: 's0', props: { label: '到期日', state: 'none' } },
    { id: 's1', props: { label: '到期日', state: 'asc' } },
    { id: 's2', props: { label: '到期日', state: 'desc' } },
    { id: 's3', props: { label: '案件列表', columns: TB_ROW, rows: [{ id: 'C-1042', nm: '官網改版' }], header: false, cols: 'auto 1fr', style: 'width:100%' }, interact: { type: 'hover', selector: '.tr' } },
    { id: 's4', props: DUE('11-09') },
    { id: 's5', props: DUE('11-14') },
    { id: 's6', props: TB_SEL(['C-1042', 'C-1038', 'C-1051', 'C-1047']) },
    // 都沒勾：不給 selected（由表格自己記），給點擊測試用
    { id: 's7', props: (({ selected, ...p }) => p)(TB_SEL([])) },
  ],
  'data-list': [
    { id: 'v0', props: { items: DLI4 } },
    { id: 'v1', props: { items: DLI4.slice(0, 3), ruled: true } },
    { id: 'v2', props: { items: [...DLI4, ...DLI([['狀態', '進行中'], ['優先度', '高']])], stacked: true } },
    { id: 'v3', props: { items: DLI([['負責人', '李小美'], ['備註', null]]) } },
    { id: 'v4', props: { items: DLI([['案件編號', 'C-2087'], ['地址', '台北市信義區松仁路 100 號 12 樓之 3']]) }, wrap: 'width:220px' },
    { id: 'v5', props: { items: DLU([['今日發電', '3,482', 'kWh'], ['平均風速', '3.2', 'm/s'], ['大氣溫度', '28.4', '°C']]), valueSize: 'lg' } },
    { id: 'v6', props: { items: [...DLU([['今日發電', '3,482', 'kWh'], ['平均風速', '3.2', 'm/s'], ['大氣溫度', '28.4', '°C']]), ...DLI([['備註', null]])], stacked: true, valueSize: 'xl' } },
  ],
  uptime: [
    { id: 'v0', props: { label: '官網 API', summary: '可用率 99.92%・目前正常', days: UPT_DAYS() } },
    { id: 'v1', props: { label: '官網 API', summary: '可用率 99.81%・目前正常', days: UPT_DAYS(30, { 9: ['down', '中斷 6 分鐘'], 17: ['deg', '回應變慢 1 小時'] }, 0) } },
    { id: 'v2', props: { label: '會員服務', summary: '可用率 99.99%', size: 'sm', showRange: false, days: UPT_DAYS(90, { 40: ['deg', '回應變慢 25 分鐘'] }, 0) } },
    { id: 's0', props: { label: '官網 API', summary: '可用率 100%・監測 60 天', days: UPT_DAYS(90, undefined, 30) } },
  ],
  'status-grid': [
    { id: 'v0', props: { label: '逆變器狀態', items: SGD(24, SGD_EV) } },
    { id: 'v1', props: { label: '逆變器狀態', size: 'sm', items: SGD(120, { 17: ['bad', '86°C'], 42: ['warn', '71°C'], 43: ['warn', '73°C'], 88: ['off', ''] }) } },
    { id: 'v2', props: { label: '逆變器狀態', size: 'lg', items: SGD(10, { 3: ['bad', '86°C'], 7: ['warn', '72°C'], 9: ['off', ''] }) } },
    { id: 'v3', props: { label: '逆變器狀態', filter: 'bad', items: SGD(24, SGD_EV) } },
    { id: 'v4', props: { label: '逆變器狀態', sort: 'severity', items: SGD(12, { 3: ['bad', '86°C'], 7: ['warn', '72°C'], 11: ['off', ''] }) } },
    { id: 's0', props: SGD4, interact: { type: 'hover', selector: 'li:nth-child(2) .sgd-c' } },
    { id: 's1', props: SGD4, interact: { type: 'focus', selector: 'li:nth-child(3) .sgd-c' } },
    { id: 's2', props: { ...SGD4, selected: 'INV-03' } },
    { id: 's3', props: { label: '逆變器狀態', items: SGD(4) } },
  ],
  // v2（有新告警）要捲動後才出現，由操作測試檢查
  'alert-list': [
    { id: 'v0', props: ALM_P(ALM) },
    { id: 'v1', props: ALM_P(ALM, { size: 'sm' }) },
    { id: 'v3', props: ALM_P([{ ...ALM[0], restoredAt: '14:31' }]) },
    { id: 'v4', props: ALM_P(ALM.slice(0, 3)), wrap: 'width:300px;max-width:100%' },
    { id: 's0', props: ALM_P([{ ...ALM[0], count: 1 }]) },
    { id: 's1', props: ALM_P([ALM[1]]) },
    { id: 's2', props: ALM_P([ALM[2]]) },
    { id: 's3', props: ALM_P([ALM[3]]) },
  ],
  'sound-toggle': [
    { id: 'v0', props: { status: 'on' } },
    { id: 'v1', props: { inline: true } },
    { id: 's0', props: { status: 'on' } },
    { id: 's1', props: { status: 'off' } },
    { id: 's2', props: { status: 'wait' } },
  ],
  'account-menu': [
    { id: 'v0', props: ACM },
    { id: 'v1', props: { ...ACM, role: '專案經理', inline: true } },
    { id: 'v2', props: { ...ACM, role: '專案經理', inline: true, sound: true, dark: false, languages: ACM_LANGS, language: 'zh-TW' } },
    { id: 's0', props: ACM, interact: { type: 'focus', selector: '.acm-b' } },
  ],
  'refresh-status': [
    { id: 'v0', props: { age: 5 } },
    { id: 'v1', props: { age: 5, loading: true } },
    { id: 'v2', props: { age: 200 } },
    { id: 'v3', props: { age: 200, online: false, retryIn: 20 } },
    { id: 'v4', props: { age: 5, paused: true } },
    { id: 's0', props: { age: 200, online: false }, interact: { type: 'focus', selector: '.frs-b' } },
  ],
  card: [
    { id: 'v0', props: { title: '本月發電', description: '統計到昨天', act: '匯出', body: '發電量比上個月多 8.2%，三號場修復後恢復正常。', foot: '查看詳情', style: 'width:100%;max-width:340px' } },
    { id: 'v1', props: { ...CRD, image: DEMO_IMG, style: 'width:100%;max-width:280px' } },
    { id: 'v2', group: [CRD_DAY, { title: '月報', description: '每月 1 日寄出', selectable: true }], wrap: 'width:100%', wrapClass: 'crd-g' },
    { id: 'v3', props: { ...CRD, href: undefined, image: DEMO_IMG, layout: 'split', body: '2024 年 3 月併網，共 12 台逆變器。', style: 'width:100%;max-width:440px' } },
    { id: 'v4', props: { title: '桃園市觀音區第二期屋頂型太陽能發電系統與儲能整合案場', description: '由北區維運中心負責，與三號變電站共用饋線', style: 'width:100%;max-width:260px' } },
    { id: 's0', props: CRD, interact: { type: 'hover', selector: '.crd' } },
    { id: 's1', props: CRD, interact: { type: 'press', selector: '.crd' } },
    { id: 's2', props: CRD, interact: { type: 'focus', selector: '.crd-t a' } },
    { id: 's3', props: { ...CRD_DAY, style: CRD.style } },
    { id: 's4', props: { ...CRD, description: '沒有權限', disabled: true } },
  ],
  link: [
    { id: 'v0', props: { ...LNK, before: '更換逆變器前，先看', after: '，再通知變電站。' } },
    { id: 'v1', group: ['案場管理', '設備清單', '告警紀錄'].map((text) => ({ text, href: '#', quiet: true })), wrap: 'width:auto', wrapClass: 'lnk-l' },
    { id: 'v2', props: { text: '氣象署即時雨量', href: '#', external: true } },
    { id: 'v3', props: { text: '復原', before: '已刪除 1 筆紀錄。', after: '' } },
    { id: 's0', props: LNK, interact: { type: 'hover', selector: '.lnk' } },
    { id: 's1', props: LNK, interact: { type: 'press', selector: '.lnk' } },
    { id: 's2', props: LNK, interact: { type: 'focus', selector: '.lnk' } },
    { id: 's3', props: { ...LNK, disabled: true } },
  ],
  avatar: [
    { id: 'v0', group: ['xs', 'sm', 'md', 'lg', 'xl'].map((size) => ({ name: '李小美', size })), ...AVA_ROW },
    { id: 'v1', group: [{ name: '李小美', size: 'lg', src: DEMO_IMG }, { name: '王小明', size: 'lg', src: DEMO_IMG, color: 2 }, { name: '陳大文', size: 'lg', color: 3 }], ...AVA_ROW },
    { id: 'v2', group: [{ name: '維運組', size: 'lg', shape: 'square', color: 3 }, { name: 'Grid Ops', size: 'lg', shape: 'square', color: 4 }], ...AVA_ROW },
    { id: 'v3', group: [{ name: '李小美', size: 'lg', status: 'online', src: DEMO_IMG }, { name: '王小明', size: 'lg', status: 'busy', color: 2 }, { name: '陳大文', size: 'lg', status: 'away', color: 3 }], ...AVA_ROW },
    { id: 'v4', props: { ...AVA, src: DEMO_IMG } },
    { id: 's0', props: AVA, interact: { type: 'hover' } },
    { id: 's1', props: AVA, interact: { type: 'focus' } },
  ],
  'file-list': [
    { id: 'v0', props: { items: [FLI_PDF, FLI_XLS], actions: ['download'] } },
    { id: 'v1', props: { size: 'sm', items: [{ ...FLI_PDF, meta: '2.4 MB' }, { id: 'f3', name: '桃園市觀音區第二期屋頂型太陽能發電系統竣工圖說與簽證文件彙整.docx', meta: '1.1 MB' }], actions: ['remove'] } },
    { id: 'v2', props: { items: [{ id: 'f4', name: '現場照片.jpg', meta: '4.8 MB・昨天 16:42', thumbnail: DEMO_IMG }], actions: ['download'] } },
    { id: 'v3', props: { items: [{ ...FLI_PDF, href: '#' }], actions: ['download'] } },
    { id: 'v4', props: { items: [{ ...FLI_XLS, error: '下載失敗：連線中斷' }], actions: ['download', 'retry'] } },
    { id: 's0', props: { items: [{ ...FLI_PDF, meta: '2.4 MB', href: '#' }] }, interact: { type: 'hover', selector: '.fli' } },
    { id: 's1', props: { items: [{ ...FLI_PDF, meta: '2.4 MB', href: '#' }] }, interact: { type: 'focus', selector: '.fli a' } },
    { id: 's2', props: { items: [{ ...FLI_PDF, error: '檔案已刪除' }] } },
    { id: 's3', props: { items: [{ ...FLI_PDF, meta: '沒有權限', disabled: true }], actions: ['download'] } },
  ],
  'code-block': [
    { id: 'v0', props: { title: 'watch.ts', lineNumbers: true, code: COD_TS } },
    { id: 'v1', props: { lineNumbers: true, highlight: [3], code: COD_TS } },
    { id: 'v2', props: { title: 'config.yml', diff: true, code: ' refresh:\n-  interval: 60\n+  interval: 15\n   retry: 3' } },
    { id: 'v3', props: COD_CMD },
    { id: 'v4', props: { inline: true } },
    { id: 's0', props: COD_CMD, interact: { type: 'focus', selector: '.cod-p' } },
    { id: 's1', props: { ...COD_CMD, defaultCopied: true } },
  ],
  toc: [
    { id: 'v0', props: { items: tocOf('基本資料', '設備清單', '維運紀錄', '相關文件'), active: '設備清單' } },
    { id: 'v1', props: { items: [...tocOf('基本資料'), { id: '設備清單', title: '設備清單', children: tocOf('逆變器', '電表') }, { id: '維運紀錄', title: '維運紀錄', children: tocOf('定期巡檢', '故障維修') }], active: '電表' } },
    { id: 'v2', props: { items: tocOf('基本資料', TOC_LONG, '維運紀錄'), active: TOC_LONG } },
    { id: 's0', props: TOC2, interact: { type: 'hover', selector: 'li:nth-child(2) a' } },
    { id: 's1', props: TOC2, interact: { type: 'focus', selector: 'li:nth-child(2) a' } },
  ],
  pager: [
    { id: 'v0', props: PGR },
    { id: 'v1', props: { next: pg('建立案場') } },
    { id: 'v2', props: { prev: pg('設定告警') } },
    { id: 'v3', props: { prev: pg(), next: pg() } },
    { id: 'v4', props: PGR, wrap: 'width:300px;max-width:100%' },
    { id: 's0', props: PGR, interact: { type: 'hover', selector: '.next' } },
    { id: 's1', props: PGR, interact: { type: 'press', selector: '.next' } },
    { id: 's2', props: PGR, interact: { type: 'focus', selector: '.next' } },
  ],
  heatmap: [
    { id: 'v0', props: HM_CAL() },
    { id: 'v1', props: HM_HOUR() },
    { id: 'v2', props: { ...HM_CAL(10), size: 'lg' } },
  ],
  countdown: [
    { id: 'v0', props: { remaining: 2 * 86400 + 14 * 3600 + 5 * 60 + 30 } },
    { id: 'v1', props: { remaining: 2 * 86400 + 14 * 3600 + 5 * 60 + 30, variant: 'tiles' } },
    { id: 'v2', props: { remaining: 3 * 3600 + 12 * 60, variant: 'inline', units: 'hm' } },
    { id: 'v3', props: { remaining: 5 * 3600 + 42 * 60 + 8, units: 'hms' } },
    { id: 's0', props: { remaining: 42 * 60 + 15, variant: 'tiles', units: 'hms', warnWithin: 3600 } },
    { id: 's1', props: { remaining: 0, variant: 'tiles', units: 'hms' } },
  ],
  odometer: [
    { id: 'v0', props: { value: '1,284' }, wrap: ODO_BIG },
    { id: 'v1', props: { value: '99.92%' }, wrap: ODO_BIG },
    { id: 'v2', props: { value: '96' }, wrap: 'font-size:14px;line-height:20px' },
  ],
  copy: [
    { id: 'v0', props: CPY },
    { id: 'v1', props: { ...CPY, showValue: false } },
    { id: 'v2', props: { value: 'ak_live_7f3c9e21b04d58a6c1e2f9', label: 'API 金鑰' }, wrap: 'width:240px' },
    { id: 's0', props: CPY },
    { id: 's1', props: CPY, interact: { type: 'hover', selector: 'button' } },
    { id: 's2', props: CPY, interact: { type: 'focus', selector: 'button' } },
    { id: 's3', props: { ...CPY, defaultCopied: true }, wrap: 'padding-top:32px' },
  ],
  kbd: [
    { id: 'v0', props: { keys: 'mod+K', mac: true } },
    { id: 'v1', props: { keys: 'ctrl+shift+P', raised: true, mac: false } },
    { id: 'v2', group: [{ keys: 'mod+shift+S', mac: true }, { keys: 'mod+shift+S', mac: false }], wrap: 'display:flex;gap:16px' },
    { id: 's0', props: { keys: 'ctrl+P', raised: true, mac: false } },
    { id: 's1', props: { keys: 'ctrl+P', raised: true, mac: false, pressed: 1 } },
  ],
  // 標記：text＝Highlight（span 裡包 mark）；children＝單獨的 Mark
  mark: [
    { id: 'v0', props: { text: '官網改版第二期：官網首頁與活動頁', query: '官網' } },
    { id: 'v1', props: { tone: 'brand', children: '會員續約率' } },
    { id: 'v2', props: { tone: 'line', children: '客服回覆時間' } },
    { id: 'v3', props: { text: '官網改版第二期：官網首頁與活動頁', query: '官網', current: 1 } },
    { id: 's0', props: { text: '行動版官網效能調整', query: '官網' } },
    { id: 's1', props: { text: '行動版官網效能調整', query: '官網', current: 0 } },
  ],
  // 第 3 批：樹狀清單、指令面板、分隔欄（和展示牆樣本相同）
  tree: [
    { id: 'v0', props: { label: '案場', items: TR_SITES, defaultExpanded: ['north', 'n1'], defaultSelected: 'tr1', loading: ['south'] } },
    { id: 'v1', props: { label: '要匯出的案場', checkable: true, items: TR_CHECK, defaultExpanded: ['north', 'n1'], defaultChecked: ['tr1', 'f12'] } },
    { id: 'v2', props: { label: '文件分類', items: TR_DOCS, defaultExpanded: ['ann'], defaultSelected: 'maint' } },
    { id: 's0', props: { label: '案場', items: TR_TWO } },
    { id: 's1', props: { label: '案場', items: TR_TWO }, interact: { type: 'hover', selector: '.tr-r' } },
    { id: 's2', props: { label: '案場', items: TR_TWO }, interact: { type: 'focus', selector: '.tr-i' } },
    { id: 's3', props: { label: '案場', items: TR_TWO, defaultSelected: 'a' } },
    { id: 's4', props: { label: '案場', items: [{ ...TR_TWO[0], children: [{ id: 'a1', label: '主變壓器 TR-1', status: 'ok' }] }, TR_TWO[1]], defaultExpanded: ['a'] } },
    { id: 's5', props: { label: '案場', items: [{ id: 'a', label: '一號變電站', status: 'ok', lazy: true }, TR_TWO[1]], loading: ['a'] } },
    { id: 's6', props: { label: '案場', items: [TR_TWO[0], { id: 'e', label: '東區案場（建置中）', disabled: true, children: [] }] } },
  ],
  'command-palette': [
    { id: 'v0', props: { ...CMD_BASE, groups: CMD_HOME } },
    { id: 'v1', props: { ...CMD_BASE, groups: CMD_Q, defaultQuery: '官網' } },
    { id: 'v2', props: { ...CMD_BASE, groups: [], defaultQuery: '官網', loading: true } },
    { id: 'v3', props: { ...CMD_BASE, groups: [], defaultQuery: '空調' } },
    { id: 's0', props: { ...CMD_BASE, groups: [CMD_HOME[1]], footer: false }, interact: { type: 'hover', selector: '.cmdp-o:nth-child(3)' } },
    { id: 's1', props: { ...CMD_BASE, groups: [CMD_HOME[1]], footer: false }, interact: { type: 'press', selector: '.cmdp-o:nth-child(3)' } },
  ],
  splitter: [
    { id: 'v0', props: { default: 40, min: 25, max: 75, label: '調整案件清單寬度', first: '案件清單', second: '案件詳情' }, wrap: 'display:grid;width:100%;height:160px' },
    { id: 'v1', props: { direction: 'vertical', default: 60, min: 30, max: 80, label: '調整地圖高度', first: '地圖', second: '設備清單' }, wrap: 'display:grid;width:100%;height:240px' },
    { id: 's0', props: SP_STATE, wrap: SP_WRAP },
    { id: 's1', props: SP_STATE, wrap: SP_WRAP, interact: { type: 'hover', selector: '.split-h' } },
    { id: 's2', props: SP_STATE, wrap: SP_WRAP, interact: { type: 'focus', selector: '.split-h' } },
    { id: 's3', props: SP_STATE, wrap: SP_WRAP, interact: { type: 'press', selector: '.split-h' } },
    { id: 's4', props: { ...SP_STATE, disabled: true }, wrap: SP_WRAP },
  ],
  banner: [
    { id: 'v0', props: { tone: 'info', heading: '新版本', text: '戰情室 v2.3 已上線：告警可依案場篩選', action: '看更新內容', dismissible: true } },
    { id: 'v1', props: { tone: 'warn', heading: '系統維護', text: '12/20（六）02:00–04:00 暫停服務', action: '查看公告', dismissible: true } },
    { id: 'v2', props: { tone: 'danger', heading: '通訊中斷', text: '南區案場 6 分鐘沒有回傳資料', action: '查看案場', dismissible: true } },
    { id: 'v3', props: { tone: 'success', heading: '已恢復', text: '南區案場恢復連線，資料已補齊', dismissible: true } },
    { id: 's0', props: BN_STATE },
    { id: 's1', props: BN_STATE, interact: { type: 'hover', selector: '.bnr-a' } },
    { id: 's2', props: BN_STATE, interact: { type: 'focus', selector: '.bnr-x' } },
    { id: 's3', props: BN_STATE, interact: { type: 'press', selector: '.bnr-a' } },
    { id: 's4', props: { tone: 'danger', heading: '通訊中斷', text: '南區案場', action: '查看', dismissible: true } },
  ],
  'number-input': [
    { id: 'v0', props: { defaultValue: 30, min: 5, max: 300, step: 5, unit: '秒', label: '更新頻率' } },
    { id: 'v1', props: { field: '告警門檻', help: '超過就發出告警', defaultValue: 85, min: 50, max: 100, unit: '%', label: '告警門檻' } },
    { id: 'v2', props: { defaultValue: 1.5, min: 0, max: 10, step: 0.5, unit: 'kW', label: '功率' } },
    { id: 'v3', props: { defaultValue: 20, min: 10, max: 100, step: 10, size: 'sm', width: 4, label: '每頁筆數' } },
    { id: 's0', props: NUM_STATE },
    { id: 's1', props: NUM_STATE, interact: { type: 'hover', selector: '.num-b.inc' } },
    { id: 's2', props: NUM_STATE, interact: { type: 'focus', selector: 'input' } },
    { id: 's3', props: NUM_STATE, interact: { type: 'press', selector: '.num-b.inc' } },
    { id: 's4', props: { ...NUM_STATE, defaultValue: 100, min: 50, max: 100, step: 1, unit: '%' } },
    { id: 's5', props: { ...NUM_STATE, defaultValue: 0, invalid: true } },
    { id: 's6', props: { ...NUM_STATE, disabled: true } },
    { id: 's7', props: { ...NUM_STATE, readOnly: true } },
  ],
  'scroll-area': [
    { id: 'v0', props: { label: '即時告警', height: 240, alerts: 6 } },
    { id: 'v1', props: { label: '案場篩選', direction: 'horizontal', chips: true } },
    { id: 's0', props: { label: '告警', height: 150, alerts: 4 } },
    { id: 's1', props: { label: '告警', height: 150, alerts: 2 } },
    { id: 's2', props: { label: '告警', height: 150, alerts: 4 }, interact: { type: 'focus', selector: '.scra-v' } },
  ],
};
