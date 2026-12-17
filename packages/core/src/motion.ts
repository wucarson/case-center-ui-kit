/**
 * 動態：元件第一次顯示時長出來（animate）、整頁進場（飛入）。系統設定「減少動態效果」或 --dur 為 0 時都不播。
 * 三個框架共用：元件用 growStart／growIn 決定先畫 0 再長到真實數值；頁面用 flyIn 讓區塊依位置飛入。
 */

/** 系統設定減少動態效果 */
export const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 動畫速度倍率（CSS 變數 --dur；自訂面板的「動畫」；0＝關閉） */
export function durOf(el: Element): number {
  const v = parseFloat(getComputedStyle(el).getPropertyValue('--dur'));
  return Number.isFinite(v) ? v : 1;
}

/**
 * 第一次顯示的三個階段：
 *   zero：先用 0（或下限）畫一次，元件加 .enter
 *   grow：下一幀換成真實數值，CSS 過渡把長條、分段、儀表長出來；折線、圓餅用 .enter 的動畫
 *   done：動畫播完拿掉 .enter，之後重畫（例：視窗改變大小）不再重播
 */
export type GrowPhase = 'zero' | 'grow' | 'done';
/** 進場動畫的總時長（拿掉 .enter 的時間） */
export const ENTER_MS = 1600;

/** 初始階段：animate 且沒有要求減少動態效果才從 zero 開始 */
export const growStart = (animate?: boolean): GrowPhase => (animate && !reduceMotion() ? 'zero' : 'done');

/** 從 zero 走到 done：兩幀後 grow（確保 0 已經畫出來，過渡才會發生），ENTER_MS 後 done。回傳取消 */
export function growIn(set: (p: GrowPhase) => void): () => void {
  let a = 0, b = 0;
  a = requestAnimationFrame(() => { b = requestAnimationFrame(() => set('grow')); });
  const t = setTimeout(() => set('done'), ENTER_MS);
  return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); clearTimeout(t); };
}

/** 階段 → 要畫的數值（zero 時用 from，預設 0） */
export const growValue = (p: GrowPhase, v: number, from = 0) => (p === 'zero' ? from : v);
/** 階段 → 是否加 .enter（折線、圓餅、迷你趨勢線的進場動畫） */
export const growEnter = (p: GrowPhase) => p !== 'done';

/* ---- 整頁進場：飛入（仿 iOS 解鎖，和元件展示牆的「飛入」同一套） ----
   區塊從「畫面中心 → 區塊中心」方向再往外推 32% 的位置、放大 1.5 倍收攏，微幅衝過頭再停住；
   透明度在前 30% 就到位；離畫面中心越遠越晚到（0～140ms）。標題列淡入、從上方 12px 移到位。 */

/** 預設飛入的區塊：數字卡、摘要、頁籤、篩選列、內容區的每一塊；另可在任何元素加 data-enter */
export const ENTER_TARGETS = '.ly-kpi .stat, .ly-summary, .ly-tabs, .ly-filters, .ly-body > *, [data-enter]';
/** 標題列：只淡入、下移 */
export const ENTER_HEAD = '.ly-head';

const FLY_OUT = 'cubic-bezier(.2, .75, .3, 1)', SETTLE = 'cubic-bezier(.45, 0, .55, 1)', EASE = 'cubic-bezier(.22, 1, .36, 1)';

/** 一個區塊飛入的關鍵影格（vx、vy：區塊中心離畫面中心的距離） */
export function flyFrames(vx: number, vy: number): Keyframe[] {
  const T = (m: number, s: number) => `translate(${(vx * m).toFixed(1)}px, ${(vy * m).toFixed(1)}px) scale(${s})`;
  return [
    { transform: T(0.32, 1.5), opacity: 0, easing: FLY_OUT },
    { opacity: 1, offset: 0.3 },
    { transform: T(-0.006, 0.982), offset: 0.62, easing: SETTLE },
    { transform: 'none', opacity: 1 },
  ];
}

/** 要飛入的元素：符合 selector、而且沒有被已選的元素包住（避免外層和裡面一起飛） */
export function enterTargets(root: Element, selector = ENTER_TARGETS): HTMLElement[] {
  const all = [...root.querySelectorAll<HTMLElement>(selector)];
  return all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
}

/** 等待進場：伺服器渲染的頁面在 .ly-page 加這個屬性，JS 開始飛入前區塊先透明，避免內容先閃出來；飛入開始（或不播）時自動拿掉 */
export const ENTER_PENDING = 'data-entering';

/**
 * 整頁進場：root（通常是 .ly-page）裡的區塊依位置飛入，標題列淡入。
 * 減少動態效果、--dur 為 0、瀏覽器不支援 Web Animations 時不播。回傳取消（停止並回到原位）。
 * root 有 data-entering（伺服器渲染）時：動畫建立後才拿掉，畫面不會先閃出內容。
 */
export function flyIn(root: Element, selector = ENTER_TARGETS): () => void {
  const ready = () => root.removeAttribute(ENTER_PENDING);
  if (reduceMotion() || typeof (root as HTMLElement).animate !== 'function') { ready(); return () => {}; }
  const k = durOf(root);
  if (!(k > 0)) { ready(); return () => {}; }
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, md = Math.hypot(cx, cy) || 1;
  const anims: Animation[] = [];
  for (const el of enterTargets(root, selector)) {
    const r = el.getBoundingClientRect();
    if (r.top > H || r.bottom < 0) continue;   // 畫面外的不播：捲下去時已經在原位
    const vx = r.left + r.width / 2 - cx, vy = r.top + r.height / 2 - cy;
    anims.push(el.animate(flyFrames(vx, vy), { duration: 750 * k, delay: (Math.hypot(vx, vy) / md) * 140 * k, fill: 'backwards' }));
  }
  root.querySelectorAll<HTMLElement>(ENTER_HEAD).forEach((el) => anims.push(el.animate(
    [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }],
    { duration: 500 * k, delay: 120 * k, easing: EASE, fill: 'backwards' },
  )));
  ready();   // 動畫已用 fill: backwards 接手透明度，拿掉等待狀態不會閃
  // 飛行中的區塊會超出畫面：播放期間不出現橫向捲軸，播完還原
  const html = document.documentElement, was = html.style.overflowX;
  let back = false;
  const restore = () => { if (!back) { back = true; html.style.overflowX = was; } };
  html.style.overflowX = 'hidden';
  Promise.all(anims.map((a) => a.finished)).then(restore, restore);
  return () => { anims.forEach((a) => a.cancel()); restore(); };
}
