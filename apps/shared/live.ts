/**
 * ?live：戰情室、內容與導覽元件的整合測試頁共用資料。測試工具（tools/live-check.mjs）用 window.__set 換資料、讀 window.__log 看事件。
 */
export const LIVE_START = {
  grid: Array.from({ length: 24 }, (_, i) => ({ id: `d${i + 1}`, name: `INV-${String(i + 1).padStart(2, '0')}`, status: i === 2 ? 'bad' : i === 6 ? 'warn' : 'ok', value: `${40 + i}°C` })),
  alerts: Array.from({ length: 8 }, (_, i) => ({ id: `a${i + 1}`, level: i % 2 ? 'warn' : 'bad', title: `告警 ${i + 1}`, source: '南區案場', time: `${i + 1} 分鐘前` })),
  sound: false, soundRepeat: 0, dark: false, language: 'zh-TW',
  files: [{ id: 'f1', name: 'a.pdf', meta: '1 MB' }, { id: 'f2', name: 'b.xlsx', error: '連線中斷' }, { id: 'f3', name: 'c.docx', href: '#c', meta: '2 MB' }] as { id: string; name: string; meta?: string; error?: string; href?: string }[],
  refresh: { updatedAt: Date.now(), staleAfter: 2, loading: false, online: true, paused: false, retryAt: null as number | null },
};
/** 帳號選單的項目；選了記一筆 */
export const liveItems = () => [{ label: '個人設定', icon: 'user' as const, onSelect: () => liveLog('profile') }, { label: '登出', icon: 'logout' as const, danger: true, onSelect: () => liveLog('logout') }];
export const LIVE_LANGS = [{ value: 'zh-TW', label: '繁體中文' }, { value: 'en', label: 'English' }];
export type Live = typeof LIVE_START;
/** 目錄測試：文章在自己的捲動區裡，每段標題有 id */
export const LIVE_TOC = [{ id: 'sec-a', title: '甲' }, { id: 'sec-b', title: '乙', children: [{ id: 'sec-b1', title: '乙一' }] }, { id: 'sec-c', title: '丙' }, { id: 'sec-d', title: '丁' }];
export const LIVE_SECS = ['sec-a', 'sec-b', 'sec-b1', 'sec-c', 'sec-d'];
export const LIVE_CODE = 'const a = 1;\n\nrun(a);';
/** 按檔案操作後的清單：移除拿掉那一列、重試清掉錯誤 */
export const liveFiles = (files: Live['files'], action: string, id: string) => (action === 'remove' ? files.filter((f) => f.id !== id) : files.map((f) => (f.id === id ? { ...f, error: undefined, meta: '3 MB' } : f)));
export function exposeLive(set: (next: Partial<Live>) => void) {
  const w = window as unknown as { __set: typeof set; __log: string[] };
  w.__set = set; w.__log ??= [];
}
export const liveLog = (text: string) => { ((window as unknown as { __log?: string[] }).__log ??= []).push(text); };
