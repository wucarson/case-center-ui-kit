/**
 * 告警音效（contracts/sound-toggle.json）：全站共用一份設定，音效開關、帳號選單、告警清單都讀這裡。
 * 聲音用 Web Audio 即時產生，沒有音檔。瀏覽器要先有點擊或按鍵才准播放，在那之前狀態是 wait。
 * 防吵：10 秒內不重複響，更嚴重的可以立刻響；同時開多個分頁只有一個會響。
 */
import { cx } from './dom';
import type { AlertItem, AlertLevel } from './alertlist';

export type SoundTone = 'soft' | 'clear' | 'siren' | 'rapid' | 'cuckoo' | 'chick';
/** on 會響、off 靜音、wait 等第一次點擊才能播放 */
export type SoundStatus = 'on' | 'off' | 'wait';
export interface SoundConfig {
  on: boolean;
  /** 0～1 */
  volume: number;
  /** 異常的音色 */
  bad: SoundTone;
  /** 注意的音色 */
  warn: SoundTone;
}
export interface SoundState extends SoundConfig { status: SoundStatus }

export const SOUND_TONES: readonly (readonly [SoundTone, string])[] = [['soft', '柔和'], ['clear', '明確'], ['siren', '警報'], ['rapid', '急促'], ['cuckoo', '布穀'], ['chick', '小鳥']];
export const SOUND_LEVELS: readonly (readonly [AlertLevel, string])[] = [['bad', '異常'], ['warn', '注意']];
export const toneName = (t: SoundTone) => SOUND_TONES.find(([k]) => k === t)![1];
export const SOUND_DEFAULT: Readonly<SoundConfig> = { on: true, volume: 0.6, bad: 'siren', warn: 'cuckoo' };
/** 同樣嚴重的告警，這段時間內不重複響（毫秒） */
export const SOUND_COOLDOWN = 10000;
const KEY = 'amoebic-sound';

/** part：[頻率倍數, 音量, 長度秒]；lp：低通濾波；hold：持續不衰減的秒數；glide：每聲音高的起、中、尾倍數；bad／warn：依序的頻率，0＝停一拍 */
interface Voice { type: OscillatorType; lp?: number; hold?: number; glide?: [number, number, number]; part: [number, number, number][]; gap: number; bad: number[]; warn: number[] }
const VOICES: Record<SoundTone, Voice> = {
  soft: { type: 'sine', part: [[1, 1, 0.24], [4, 0.12, 0.06]], bad: [1047, 1397, 0, 1047, 1397], warn: [880, 1175], gap: 0.11 },
  clear: { type: 'triangle', hold: 0.05, part: [[1, 0.9, 0.1]], bad: [1760, 2217, 0, 1760, 2217], warn: [1480, 1865], gap: 0.1 },
  siren: { type: 'square', lp: 3200, hold: 0.15, part: [[1, 0.62, 0.19]], bad: [988, 740, 988, 740], warn: [740, 622], gap: 0.2 },
  rapid: { type: 'square', lp: 5200, hold: 0.06, part: [[1, 0.62, 0.085]], bad: [1480, 1480, 1480, 0, 1480, 1480, 1480], warn: [1109, 1109], gap: 0.115 },
  cuckoo: { type: 'sine', hold: 0.13, glide: [0.97, 1, 0.985], part: [[1, 1, 0.3], [2, 0.1, 0.24], [3, 0.05, 0.18]], bad: [988, 784, 0, 988, 784], warn: [988, 784], gap: 0.3 },
  chick: { type: 'sine', hold: 0.05, glide: [0.82, 1.16, 0.7], part: [[1, 0.9, 0.13], [2, 0.1, 0.1]], bad: [2700, 2500, 0, 2700, 2500, 0, 2700, 2500], warn: [2700, 2500], gap: 0.16 },
};

/** 播一次；異常較大聲、注意較輕 */
export function playTone(ctx: BaseAudioContext, tone: SoundTone, level: AlertLevel, volume: number, at = ctx.currentTime + 0.02) {
  const d = VOICES[tone], out = ctx.createGain();
  out.gain.value = volume * volume * 0.5 * (level === 'bad' ? 1 : 0.6);
  out.connect(ctx.destination);
  let to: AudioNode = out;
  if (d.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = d.lp; f.connect(out); to = f; }
  d[level].forEach((hz, n) => hz && d.part.forEach(([m, a, len]) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = at + n * d.gap, f = hz * m;
    o.type = d.type; o.frequency.value = f;
    if (d.glide) { o.frequency.setValueAtTime(f * d.glide[0], t); o.frequency.linearRampToValueAtTime(f * d.glide[1], t + len * 0.3); o.frequency.linearRampToValueAtTime(f * d.glide[2], t + len); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.008);
    if (d.hold) g.gain.setValueAtTime(a, t + d.hold);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.02);
  }));
}

/** 搶下 name 這把鎖 ms 毫秒；別的分頁或這一頁剛響過就搶不到。沒有 Web Locks（非 https）時改用 localStorage */
function claim(name: string, ms: number): Promise<boolean> {
  const key = `${KEY}-${name}`, locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
  if (locks) return new Promise((ok) => { locks.request(key, { ifAvailable: true }, (l) => { ok(!!l); return l ? new Promise<void>((r) => { setTimeout(r, ms); }) : undefined; }).catch(() => ok(true)); });
  try { const t = Number(localStorage.getItem(key)), now = Date.now(); if (now >= t && now - t < ms) return Promise.resolve(false); localStorage.setItem(key, String(now)); } catch { /* 無法儲存：照樣響 */ }
  return Promise.resolve(true);
}
async function held(name: string): Promise<boolean> {
  const key = `${KEY}-${name}`;
  if (typeof navigator !== 'undefined' && navigator.locks) return !!(await navigator.locks.query()).held?.some((l) => l.name === key);
  try { const d = Date.now() - Number(localStorage.getItem(key)); return d >= 0 && d < SOUND_COOLDOWN; } catch { return false; }
}

const HEARD = `${KEY}-heard`, HEARD_MS = 60000;
function heardMap(): Record<string, number> {
  try { const now = Date.now(); return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(HEARD) || '{}') as Record<string, number>).filter(([, t]) => now - t < HEARD_MS)); } catch { return {}; }
}
const heard = (level: AlertLevel, ids: string[]) => { const m = heardMap(); return ids.every((id) => `${level}:${id}` in m); };
function remember(level: AlertLevel, ids: string[]) {
  if (!ids.length) return;
  try { const now = Date.now(); localStorage.setItem(HEARD, JSON.stringify({ ...heardMap(), ...Object.fromEntries(ids.map((id) => [`${level}:${id}`, now])) })); } catch { /* 無法儲存 */ }
}

export class SoundStore {
  private cfg: SoundConfig = { ...SOUND_DEFAULT };
  private ctx: AudioContext | null = null;
  private subs = new Set<() => void>();
  private snap: SoundState = { ...SOUND_DEFAULT, status: 'wait' };
  private started = false;

  /** 目前狀態（沒有變動時回傳同一個物件） */
  readonly get = () => this.snap;
  /** 訂閱變動；回傳取消。第一次訂閱才讀設定、等第一次點擊 */
  readonly subscribe = (cb: () => void) => { this.subs.add(cb); this.start(); return () => { this.subs.delete(cb); }; };

  private start() {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    this.load();
    addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) this.load(); });
    const first = () => { void this.unlock(); };
    for (const t of ['pointerdown', 'keydown'] as const) addEventListener(t, first, { capture: true });
    this.stop = () => { for (const t of ['pointerdown', 'keydown'] as const) removeEventListener(t, first, { capture: true }); };
  }
  private stop: () => void = () => {};
  private load() {
    let c: Partial<SoundConfig> = {};
    try { c = JSON.parse(localStorage.getItem(KEY) || '{}') ?? {}; } catch { /* 用預設值 */ }
    const tone = (t: unknown, d: SoundTone) => (typeof t === 'string' && Object.hasOwn(VOICES, t) ? (t as SoundTone) : d), v = Number(c.volume ?? SOUND_DEFAULT.volume);
    this.cfg = { on: c.on !== false, volume: v >= 0 && v <= 1 ? v : SOUND_DEFAULT.volume, bad: tone(c.bad, SOUND_DEFAULT.bad), warn: tone(c.warn, SOUND_DEFAULT.warn) };
    this.emit();
  }
  private emit() {
    this.snap = { ...this.cfg, status: !this.cfg.on ? 'off' : this.ctx?.state === 'running' ? 'on' : 'wait' };
    this.subs.forEach((f) => f());
  }

  /** 改設定：立即生效、記在這台電腦、其他分頁同步 */
  set(next: Partial<SoundConfig>) {
    this.start();
    this.cfg = { ...this.cfg, ...next };
    try { localStorage.setItem(KEY, JSON.stringify(this.cfg)); } catch { /* 無痕模式：只在這一頁有效 */ }
    this.emit();
  }
  /** 啟用播放；要在點擊或按鍵的事件裡呼叫 */
  async unlock(): Promise<boolean> {
    if (typeof AudioContext === 'undefined') return false;
    if (!this.ctx) { this.ctx = new AudioContext(); this.ctx.addEventListener('statechange', () => this.emit()); }
    if (this.ctx.state !== 'running') { try { await this.ctx.resume(); } catch { /* 還不准播放 */ } }
    const ok = this.ctx.state === 'running';
    if (ok) this.stop();
    this.emit();
    return ok;
  }
  /** 試聽：靜音時也會響，不受 10 秒限制 */
  async preview(level: AlertLevel) { if (await this.unlock()) playTone(this.ctx!, this.cfg[level], level, this.cfg.volume); }
  /** 告警響一次；回傳是否真的響了（靜音、未啟用、剛響過、別的分頁已響：false）。ids＝告警編號：一分鐘內同一筆不重複響，各分頁更新時間不同也只響一次 */
  async alert(level: AlertLevel, ids: string[] = []): Promise<boolean> {
    this.start();
    if (this.snap.status !== 'on') return false;
    if (ids.length && heard(level, ids)) return false;
    if (level === 'warn' && await held('bad')) return false;
    if (!await claim(level, SOUND_COOLDOWN) || this.snap.status !== 'on') return false;
    remember(level, ids);
    playTone(this.ctx!, this.cfg[level], level, this.cfg.volume);
    return true;
  }
}
/** 全站共用；自己的通知也可以用 sound.alert('bad') */
export const sound = new SoundStore();

/** 告警清單的音效：新的未確認告警響一次（取最嚴重）；repeat＝還有異常沒確認時，每隔幾分鐘再響，0＝不重複 */
/** 0＝不出聲（已確認、已恢復）、1＝注意、2＝異常 */
const rank = (a: AlertItem) => (a.ackedBy || a.restoredAt ? 0 : a.level === 'bad' ? 2 : 1);
export class AlertSound {
  private known: Map<string, number> | null = null;
  private timer: ReturnType<typeof setInterval> | undefined;
  private every = 0;
  private off: (() => void) | null = null;
  update(items: readonly AlertItem[], on: boolean, repeat = 0) {
    // 新的、變嚴重的、恢復後又發生的才響
    const was = this.known, fresh = was ? items.filter((a) => rank(a) > (was.get(a.id) ?? 0)) : [];
    this.known = new Map(items.map((a) => [a.id, rank(a)]));
    if (on) this.off ??= sound.subscribe(() => {}); else { this.off?.(); this.off = null; }
    if (on && fresh.length) { const bad = fresh.filter((a) => a.level === 'bad'); void sound.alert(bad.length ? 'bad' : 'warn', (bad.length ? bad : fresh).map((a) => a.id)); }
    const every = on && repeat > 0 && items.some((a) => rank(a) === 2) ? repeat * 60000 : 0;
    if (every === this.every) return;
    clearInterval(this.timer); this.every = every;
    if (every) this.timer = setInterval(() => { if (sound.get().status === 'on') void claim('repeat', every - 1000).then((ok) => { if (ok) void sound.alert('bad'); }); }, every);
  }
  destroy() { clearInterval(this.timer); this.every = 0; this.off?.(); this.off = null; }
}

/* ---- 畫面 ---- */
export const soundIcon = (s: SoundStatus) => (s === 'off' ? 'volumeOff' : 'volume');
export const soundLabel = (s: SoundStatus) => `音效${s === 'off' ? '：已關閉' : s === 'wait' ? '：待啟用' : ''}`;
export const soundButtonClass = (s: SoundStatus) => cx('b2 ico gh', s !== 'on' && s);
/** 分段切換的文字：「異常・警報」 */
export const soundLevelTexts = (c: SoundConfig) => SOUND_LEVELS.map(([k, t]) => `${t}・${toneName(c[k])}`);
export const soundSummary = (c: SoundConfig) => `${toneName(c.bad)}、${toneName(c.warn)}`;
export const percent = (v: number) => `${v}%`;
/** 音色上的方向鍵：回傳要選的索引；不處理的鍵回傳 null */
export function toneKey(key: string, i: number): number | null {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[key], n = SOUND_TONES.length;
  return d ? (i + d + n) % n : key === 'Home' ? 0 : key === 'End' ? n - 1 : null;
}
/** 放開音量滑桿（或方向鍵調整）後呼叫 cb；回傳解除 */
export function onVolumeCommit(root: Element, cb: () => void): () => void {
  const f = (e: Event) => { if ((e.target as Element).matches('.sld')) cb(); };
  root.addEventListener('change', f);
  return () => root.removeEventListener('change', f);
}
