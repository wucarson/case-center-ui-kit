/**
 * 告警清單 alert-list（contracts/alert-list.json）：未確認在前（粗字＋淡底），再已確認、已恢復；同一組裡異常先於注意，其餘維持原順序。
 * 恢復了但沒人確認的仍算未確認。新告警：清單頂端看得到時展開進場（底色淡出一次，不閃爍）；捲下去時不跳動，改顯示「有 N 筆新告警」。
 */
import { cx } from './dom';
import { durOf, reduceMotion } from './motion';
import type { DeviceStatus } from './statusgrid';

export type AlertLevel = 'bad' | 'warn';
export interface AlertItem {
  id: string;
  level: AlertLevel;
  title: string;
  /** 位置或設備（例：南區案場・INV-03） */
  source?: string;
  /** 發生多久（例：6 分鐘前）；可用 refreshstatus 的 agoText 產生 */
  time: string;
  /** 重複次數：同設備、同內容合併成一列 */
  count?: number;
  /** 確認的人；沒有＝未確認 */
  ackedBy?: string | null;
  /** 恢復時間（例：14:12） */
  restoredAt?: string | null;
}
export const ALERT_ACK = '確認';
export const ALERT_UP = '<path d="M12 19V5M6 11l6-6 6 6"/>';
export const alertListClass = (size?: 'sm' | 'md') => cx('alm', size === 'sm' && 'sm');
const state = (a: AlertItem) => (a.ackedBy ? (a.restoredAt ? 'rst' : 'ack') : '');
export const alertClass = (a: AlertItem) => cx('alm-i', a.level, state(a));
export const alertMark = (a: AlertItem): DeviceStatus => (state(a) === 'rst' ? 'ok' : a.level);
export const alertStateText = (a: AlertItem) => (a.restoredAt ? '已恢復' : '已確認');
export const alertAckLabel = (a: AlertItem) => `${ALERT_ACK}：${a.title}`;
/** 說明列的每一段（一段不拆行）：位置、誰確認、何時恢復 */
export function alertMeta(a: AlertItem): string[] {
  const l = [a.source, a.ackedBy && `${a.ackedBy} 確認`, a.restoredAt && `${a.restoredAt} 恢復`].filter(Boolean) as string[];
  return l.map((x, i) => (i < l.length - 1 ? `${x}・` : x));
}
const rank = (a: AlertItem) => (a.ackedBy ? (a.restoredAt ? 4 : 2) : 0) + (a.level === 'bad' ? 0 : 1);
export const sortAlerts = (items: readonly AlertItem[]) => [...items].sort((a, b) => rank(a) - rank(b));
export const newAlertsText = (n: number) => `有 ${n} 筆新告警`;

function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p === document.body ? null : p;
  return null;
}

/**
 * 換資料後的行為：換順序滑過去、新的一筆進場、確認後焦點移到下一筆未確認、讀屏唸一次。
 * 每次畫面更新後呼叫 update(items)；第一次只記錄。
 */
export class AlertListControl {
  private tops = new Map<string, number>();
  private known: Set<string> | null = null;
  private acking: string | null = null;
  private pending = 0;
  constructor(private readonly root: HTMLElement, private readonly on: { pending: (n: number) => void; fresh: (items: AlertItem[]) => void }) {
    root.addEventListener('focusin', this.onFocus);
    addEventListener('scroll', this.onScroll, { capture: true, passive: true });
  }
  destroy() { this.root.removeEventListener('focusin', this.onFocus); removeEventListener('scroll', this.onScroll, { capture: true }); }

  private readonly onFocus = (e: FocusEvent) => { const t = e.target as HTMLElement; this.acking = t.matches('[data-ack]') ? t.closest<HTMLElement>('.alm-i')!.dataset.k! : null; };
  private readonly onScroll = () => { if (this.pending && this.atTop()) this.clear(); };
  private clear() { this.pending = 0; this.on.pending(0); }
  private rows() { return Array.from(this.root.querySelectorAll<HTMLElement>('.alm-i')); }
  /** 清單的最上面還看得到 */
  private atTop() {
    const list = this.root.querySelector('.alm'), box = scrollParent(this.root);
    return !list || list.getBoundingClientRect().top >= (box ? box.getBoundingClientRect().top : 0) - 8;
  }
  private say(text: string) { const s = this.root.querySelector('[role="status"]'); if (s) s.textContent = text; }

  /** 點「有 N 筆新告警」：回到最上面，焦點移到第一筆未確認 */
  toTop() {
    this.root.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    this.root.querySelector<HTMLElement>('[data-ack]')?.focus({ preventScroll: true });
    this.clear();
  }

  update(items: readonly AlertItem[]) {
    const first = !this.known, fresh = first ? [] : items.filter((a) => !this.known!.has(a.id));
    const top = this.atTop(), rows = this.rows(), base = this.root.querySelector<HTMLElement>('.alm')?.offsetTop ?? 0, y = (e: HTMLElement) => e.offsetTop - base;
    if (!first && 'animate' in this.root && !reduceMotion()) {
      const k = durOf(this.root);
      for (const e of rows) {
        const was = this.tops.get(e.dataset.k!), dy = was == null ? 0 : was - y(e);
        if (dy && top) e.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420 * k, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    }
    this.tops = new Map(rows.map((e) => [e.dataset.k!, y(e)]));
    this.known = new Set(items.map((a) => a.id));
    if (this.acking && !this.rows().some((e) => e.dataset.k === this.acking && e.querySelector('[data-ack]'))) {
      const done = items.find((a) => a.id === this.acking); this.acking = null;
      if (done) this.say(`已確認：${done.title}`);
      if (!document.activeElement || document.activeElement === document.body) this.root.querySelector<HTMLElement>('[data-ack]')?.focus({ preventScroll: true });
    }
    if (!fresh.length) return;
    this.say(fresh.length === 1 ? `新告警：${fresh[0].title}` : newAlertsText(fresh.length));
    if (top) for (const e of rows) { if (fresh.some((a) => a.id === e.dataset.k)) { e.classList.add('in'); e.addEventListener('animationend', (ev) => { if (ev.animationName === 'alm-bg') e.classList.remove('in'); }); } }
    else { this.pending += fresh.length; this.on.pending(this.pending); }
    this.on.fresh(fresh);
  }
}
