/**
 * ?live：戰情室元件的整合測試頁共用資料。測試工具（tools/live-check.mjs）用 window.__set 換資料、讀 window.__log 看事件。
 */
export const LIVE_START = {
  grid: Array.from({ length: 24 }, (_, i) => ({ id: `d${i + 1}`, name: `INV-${String(i + 1).padStart(2, '0')}`, status: i === 2 ? 'bad' : i === 6 ? 'warn' : 'ok', value: `${40 + i}°C` })),
  alerts: Array.from({ length: 8 }, (_, i) => ({ id: `a${i + 1}`, level: i % 2 ? 'warn' : 'bad', title: `告警 ${i + 1}`, source: '南區案場', time: `${i + 1} 分鐘前` })),
  refresh: { updatedAt: Date.now(), staleAfter: 2, loading: false, online: true, paused: false, retryAt: null as number | null },
};
export type Live = typeof LIVE_START;
export function exposeLive(set: (next: Partial<Live>) => void) {
  const w = window as unknown as { __set: typeof set; __log: string[] };
  w.__set = set; w.__log = [];
}
export const liveLog = (text: string) => { (window as unknown as { __log: string[] }).__log.push(text); };
