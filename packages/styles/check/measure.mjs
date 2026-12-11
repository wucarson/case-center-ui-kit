// npx amoebic measure <網址…>：用 Chrome 實際打開頁面，在多種寬度量版面（外框邊緣、對齊、同高、內外圓角、陰影裁切…）。
// 只出報告與改法，不改檔；--strict 時有問題結束代碼 2（給 CI 用）。不用額外套件：直接用 Chrome DevTools Protocol。
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const WIDTHS = [1920, 1440, 1024, 900, 768, 390];

// ── 在頁面裡執行的量測（序列化後送進瀏覽器，不能用外部變數） ──────────
function inPage() {
  const T = 1.5;   // 容許誤差（px）
  const out = [];
  const add = (rule, msg, fix) => out.push({ rule, msg, fix });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const R = (e) => e.getBoundingClientRect();
  const C = (e) => getComputedStyle(e);
  const px = (v) => parseFloat(v) || 0;
  const n = (v) => Math.round(v);
  const off = (a, b) => Math.abs(a - b) > T;
  const name = (e) => { const c = [...e.classList].filter((x) => !/^(on|hv|is-)/.test(x)).slice(0, 2).join('.'); return e.tagName.toLowerCase() + (c ? '.' + c : ''); };
  const vw = innerWidth, vh = innerHeight, phone = vw <= 768, tablet = vw > 768 && vw <= 1024;

  // 橫向捲動
  if (document.documentElement.scrollWidth > vw + 1) add('frame-edges', `頁面有橫向捲動（內容寬 ${document.documentElement.scrollWidth}px）`, '找出超出畫面的元素：固定寬度改 max-width: 100%，表格放進可捲動的容器');

  const top = $('.ly-top'), navBox = $('.ly-nav > .sd-app') || $('.ly-nav'), page = $('.ly-page'), main = $('.ly-main');
  const T0 = vis(top) ? R(top) : null;
  const navOn = !phone && vis(navBox) && R(navBox).right > 0;
  const N0 = navOn ? R(navBox) : null;

  // 外框邊緣：側欄、頂部列離畫面邊緣與彼此相同；內容區塊左右與頂部列切齊
  if (T0) {
    const gaps = { 頂部列離頂端: T0.top, 頂部列離右緣: vw - T0.right, [navOn ? '頂部列與側欄' : '頂部列離左緣']: navOn ? T0.left - N0.right : T0.left };
    if (navOn) Object.assign(gaps, { 側欄離左緣: N0.left, 側欄離頂端: N0.top });
    const vals = Object.values(gaps);
    if (Math.max(...vals) - Math.min(...vals) > T) add('frame-edges', '外框間距不一致：' + Object.entries(gaps).map(([k, v]) => `${k} ${n(v)}`).join('、'), '外框離畫面邊緣與彼此用同一個值（套件：16px）；不要另外改 .ly-top／.ly-nav 的 margin、padding');
    if (vis(page) && page.dataset.layout !== 'error-page') {
      const P0 = R(page);
      const full = ['dashboard', 'list-page'].includes(page.dataset.layout);
      if (off(P0.left, T0.left) || (full && off(P0.right, T0.right))) add('frame-edges', `內容區塊和頂部列沒有切齊：頂部列 ${n(T0.left)}–${n(T0.right)}、內容 ${n(P0.left)}–${n(P0.right)}`, '.ly-main 左右內距和頂部列離邊緣一樣（套件已設好）；不要另外改 .ly-main 的 padding 或 .ly-page 的 margin');
    }
  }

  // 頁寬：總覽、列表撐滿；詳情、表單靠左（不置中）
  if (vis(page) && vis(main) && page.dataset.layout && page.dataset.layout !== 'error-page') {
    const P0 = R(page), M0 = R(main), mc = C(main), left = M0.left + px(mc.paddingLeft), right = M0.right - px(mc.paddingRight);
    const full = ['dashboard', 'list-page'].includes(page.dataset.layout);
    if (full && (off(P0.left, left) || off(P0.right, right))) add('page-width', `${page.dataset.layout} 沒有撐滿內容欄（內容欄 ${n(left)}–${n(right)}、頁面 ${n(P0.left)}–${n(P0.right)}）`, '總覽、列表不設 max-width（套件 .ly-page[data-layout] 已處理）');
    if (!full && off(P0.left, left)) add('page-width', `${page.dataset.layout} 沒有靠左（內容欄從 ${n(left)}、頁面從 ${n(P0.left)}）`, '詳情、表單限寬但靠左：.ly-page 不要 margin: auto');
  }

  // 文字對齊線：頁面標題、頂部列第一個元素、區塊內文同一條內緣
  const h1 = $('.ly-head h1'), panel = $$('.ly-panel').find(vis);
  if (vis(h1) && panel) {
    const line = R(panel).left + px(C(panel).borderLeftWidth) + px(C(panel).paddingLeft);
    if (off(R(h1).left, line)) add('text-line', `頁面標題（${n(R(h1).left)}）和區塊內文（${n(line)}）沒有對齊`, '.ly-head 左右內縮一個區塊內距（套件：padding-inline: var(--blk-pad)）');
    const first = top && !phone && [...top.querySelectorAll('.ly-top-start > *, .ly-top-start > * > *')].find((e) => vis(e) && !e.matches('nav'));
    if (first && off(R(first).left, line)) add('text-line', `頂部列內容（${n(R(first).left)}）和區塊內文（${n(line)}）沒有對齊`, '頂部列左右內距＝區塊內距（套件：.ly-top padding 0 23px＋1px 框線）');
  }

  // 同列同高：頂部列裡的按鈕、搜尋框、帳號
  if (vis(top)) {
    const ctrls = $$('.ly-top button, .ly-top .search, .ly-top [role="button"], .ly-top select, .ly-top input:not([type="hidden"])').filter((e) => vis(e) && !e.matches('.search *'));
    const hs = [...new Set(ctrls.map((e) => n(R(e).height)))];
    if (hs.length > 1) add('bar-heights', `頂部列元件高度不一：${hs.map((h) => `${h}px（${ctrls.filter((e) => n(R(e).height) === h).map(name).slice(0, 3).join('、')}）`).join('、')}`, '頂部列元件同高（套件：32px）；搜尋框用 --control-height-sm');
  }

  // 內外圓角：可滑過的項目，圓角＝外框圓角 − 間距
  const pairs = [['.ly-panel', '.lit, .ly-panel .lst > li > a'], ['.ly-nav > .sd-app', '.sd-it'], ['.ly-top', '.search']];
  for (const [o, i] of pairs) {
    let outer, inner;   // 第一個裡面有可滑過項目的外框
    for (const x of $$(o).filter(vis)) { const y = $$(i, x).find(vis); if (y) { outer = x; inner = y; break; } }
    if (!inner) continue;
    const O = R(outer), I = R(inner), oR = px(C(outer).borderTopLeftRadius), iR = px(C(inner).borderTopLeftRadius);
    if (!oR || iR >= I.height / 2 - 1) continue;   // 外框沒圓角，或內層是膠囊／圓形
    const inset = Math.min(I.left - O.left, I.top - O.top, O.right - I.right);
    const want = Math.max(oR - inset, 0);
    if (inset >= 0 && off(iR, want)) add('nested-radius', `${name(inner)} 圓角 ${n(iR)}px，外框（${name(outer)}）圓角 ${n(oR)}px、間距 ${n(inset)}px → 應為 ${n(want)}px`, `圓角改成 calc(外框圓角 − ${n(inset)}px)；或把項目移到離外框 8px，圓角＝外框圓角 − 8px`);
  }

  // 同層同樣式：側欄、頂部列、數字卡、內容區塊的圓角與陰影；數字卡和區塊的內距、間距
  const level = [['側欄', navOn && navBox], ['頂部列', top], ['數字卡', $$('.ly-kpi .stat').find(vis)], ['內容區塊', panel]].filter(([, e]) => vis(e));
  if (level.length > 1) {
    const rad = [...new Set(level.map(([, e]) => n(px(C(e).borderTopLeftRadius))))], sh = [...new Set(level.map(([, e]) => C(e).boxShadow))];
    if (rad.length > 1) add('same-level-style', `同一層的區塊圓角不同：${level.map(([k, e]) => `${k} ${n(px(C(e).borderTopLeftRadius))}px`).join('、')}`, '同一層用同一個圓角（套件：--r-2xl，手機 16px）');
    if (sh.length > 1) add('same-level-style', `同一層的區塊陰影不同（${level.map(([k]) => k).join('、')}）`, '同一層用同一個陰影（套件：--shadow）');
  }
  const stats = $$('.ly-kpi .stat').filter(vis);
  if (stats.length && panel) {
    const sp = C(stats[0]), pp = C(panel);
    if (off(px(sp.paddingLeft), px(pp.paddingLeft)) || off(px(sp.paddingTop), px(pp.paddingTop))) add('kpi-same-level', `數字卡內距（${sp.padding}）和內容區塊（${pp.padding}）不同`, '.ly-kpi 裡的數字卡用區塊內距（套件：--blk-pad）');
    const row = stats.filter((e) => Math.abs(R(e).top - R(stats[0]).top) < 2);
    const body = $('.ly-body'), g = body ? px(C(body).columnGap) || px(C(body).rowGap) : px(C(page).rowGap);
    if (row.length > 1 && off(R(row[1]).left - R(row[0]).right, g)) add('kpi-same-level', `數字卡間距 ${n(R(row[1]).left - R(row[0]).right)}px，內容區塊間距 ${n(g)}px`, '數字卡之間用 --layout-gap（套件 .ly-kpi .stats 已設）；不要改 StatRow 的 gap');
  }

  // 兩欄以上時落單只佔部分寬度的區塊
  const grid = $('.ly-page[data-layout="dashboard"] > .ly-body');
  if (vis(grid) && C(grid).display === 'grid' && C(grid).gridTemplateColumns.split(' ').length > 1) {
    const kids = [...grid.children].filter(vis), G = R(grid);
    const rows = new Map(); for (const k of kids) { const t = n(R(k).top); rows.set(t, [...(rows.get(t) || []), k]); }
    for (const [, list] of rows) if (list.length === 1 && R(list[0]).width < G.width - T) add('no-orphan', `${name(list[0])} 一個人佔一列、只有 ${n(R(list[0]).width)} / ${n(G.width)}px，旁邊空著`, '落單的區塊撐滿整列：grid-column: 1 / -1（套件在 1024px 以下已處理），或調整區塊數量與順序');
  }

  // 平板寬度：側欄收成圖示列
  if (tablet && navOn && N0.width > 80) add('rail', `平板寬度（${vw}px）側欄仍是完整寬度 ${n(N0.width)}px`, '769–1024px 側欄預設收合：<Sidebar collapsed> 搭配 watchShellSize（見外框範例）');

  // 捲動容器裁掉卡片陰影
  const shadowExt = (v) => {
    let top = 0, bottom = 0, side = 0;
    for (const part of v.split(/,(?![^(]*\))/)) {
      if (/inset/.test(part)) continue;
      const nums = (part.replace(/(rgba?|hsla?|color-mix|oklch|lab|lch)\([^)]*\)/g, '').match(/-?\d+(\.\d+)?px|\b0\b/g) || []).map(px);
      const [x = 0, y = 0, b = 0, s = 0] = nums, e = s + b / 2;
      top = Math.max(top, e - y); bottom = Math.max(bottom, e + y); side = Math.max(side, e + Math.abs(x));
    }
    return { top, bottom, side };
  };
  for (const box of $$('.ly-main *').filter((e) => { const c = C(e); return /auto|scroll/.test(c.overflowX + c.overflowY) && vis(e); })) {
    const B = R(box), c = C(box), clipTop = B.top + px(c.borderTopWidth), clipBottom = B.bottom - px(c.borderBottomWidth);
    const cards = $$('*', box).filter((e) => { const s = C(e); return s.boxShadow !== 'none' && px(s.borderTopLeftRadius) >= 8 && vis(e) && e.parentElement?.closest('[class]') && R(e).height >= 40; }).slice(0, 20);
    for (const card of cards) {
      const K = R(card), x = shadowExt(C(card).boxShadow);
      const cut = Math.max(clipTop - (K.top - x.top), (K.bottom + x.bottom) - clipBottom);
      if (cut > 2) { add('scroll-shadow', `${name(card)} 的陰影被捲動容器 ${name(box)} 裁掉約 ${n(cut)}px`, `容器加 padding-block（上 ${n(Math.max(x.top, 0) + 2)}px、下 ${n(x.bottom + 2)}px）再用同值負 margin 抵銷，左右延伸到畫面邊緣`); break; }
    }
  }
  return out;
}

// ── Chrome ─────────────────────────────────────────────
export function findChrome() {
  const env = process.env.CHROME || process.env.CHROME_PATH;
  const list = env ? [env] : process.platform === 'win32'
    ? [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean).flatMap((d) => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')])
    : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge'];
  return list.find((f) => { try { return fs.statSync(f).isFile(); } catch { return false; } }) || null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function browser(exe) {
  if (typeof WebSocket === 'undefined') throw new Error('需要 Node 22 以上（內建 WebSocket）');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'amoebic-measure-'));
  const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' });
  let port;
  for (let i = 0; i < 80 && !port; i++) { try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch {} if (!port) await sleep(100); }
  if (!port) { proc.kill(); throw new Error('Chrome 沒有啟動'); }
  let target;
  for (let i = 0; i < 40 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} if (!target) await sleep(100); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
  let seq = 0; const wait = new Map(); const errors = [];
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id) wait.get(d.id)?.(d); else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] || d.params.exceptionDetails.text); });
  const cmd = (method, params = {}) => new Promise((r) => { const k = ++seq; wait.set(k, r); ws.send(JSON.stringify({ id: k, method, params })); });
  const ev = async (expression) => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || '頁面執行失敗'); return r.result?.result?.value; };
  await cmd('Runtime.enable'); await cmd('Page.enable');
  const close = () => { try { ws.close(); } catch {} proc.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }, 500); };
  return { cmd, ev, errors, close };
}

// 手機抽屜：點選單鈕打開 → 點抽屜外面要關；再打開 → 按 Esc 要關
async function drawer(b, vw, vh) {
  const isOpen = () => b.ev(`(() => { const n = document.querySelector('.ly-nav'); if (!n) return null; const r = n.getBoundingClientRect(); return n.classList.contains('open') || (r.right > 40 && r.left > -10); })()`);
  const press = () => b.ev(`(() => { const m = document.querySelector('.ly-top-menu'); if (!m || !m.getBoundingClientRect().width) return false; m.click(); return true; })()`);
  if (!(await press())) return [];
  await sleep(500);
  if (!(await isOpen())) return [{ rule: 'drawer-close', msg: '點選單鈕後側欄抽屜沒有打開', fix: '選單鈕切換 .ly-nav 的 open class' }];
  const out = [];
  const x = vw - 12, y = Math.round(vh / 2);
  await b.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await b.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(500);
  if (await isOpen()) { out.push({ rule: 'drawer-close', msg: '點抽屜外面關不掉側欄抽屜', fix: '.ly-nav 後面加 <div class="ly-scrim" aria-hidden="true">，點了關閉抽屜' }); await press(); await sleep(400); }
  if (!(await isOpen())) { await press(); await sleep(500); }
  await b.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await b.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await sleep(500);
  if (await isOpen()) out.push({ rule: 'drawer-close', msg: '按 Esc 關不掉側欄抽屜', fix: '抽屜打開時監聽 keydown，Escape 關閉' });
  return out;
}

/** 量測：urls × widths。回傳 { pages: [{ url, findings: [{ rule, severity, msg, fix, widths }] , errors }] } */
export async function measure({ urls, widths = WIDTHS, chrome = findChrome(), settle = 600, layouts = {}, css = '' } = {}) {
  if (!chrome) throw new Error('找不到 Chrome／Edge：設定環境變數 CHROME=<chrome 執行檔路徑>');
  const sev = {}; for (const s of Object.values(layouts)) for (const r of s.rules || []) sev[r.id] = r.severity;
  const b = await browser(chrome);
  const pages = [];
  try {
    for (const url of urls) {
      const seen = new Map(), errs = new Set();
      for (const w of widths) {
        const h = w <= 768 ? 844 : 900;
        await b.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 768 });
        b.errors.length = 0;
        await b.cmd('Page.navigate', { url });
        for (let i = 0; i < 50; i++) { if ((await b.ev('document.readyState').catch(() => '')) === 'complete') break; await sleep(100); }
        await sleep(settle);
        if (css) { await b.ev(`document.head.insertAdjacentHTML('beforeend', ${JSON.stringify('<style>' + css + '</style>')})`); await sleep(300); }   // 自我測試：故意改壞樣式
        let found = await b.ev(`(${inPage.toString()})()`);
        if (w <= 768) found = found.concat(await drawer(b, w, h));
        for (const e of b.errors) errs.add(e);
        for (const f of found) { const k = f.rule + '|' + f.msg.replace(/\d+(\.\d+)?/g, '#'); const x = seen.get(k); if (x) x.widths.push(w); else seen.set(k, { ...f, severity: sev[f.rule] || '中', widths: [w] }); }
      }
      pages.push({ url, findings: [...seen.values()], errors: [...errs] });
    }
  } finally { b.close(); }
  return { pages, widths };
}

export function formatMeasure(res) {
  const order = { 高: 0, 中: 1, 低: 2 };
  const out = [];
  let total = 0;
  for (const p of res.pages) {
    out.push(`\n${p.url}`);
    if (p.errors.length) out.push(`  頁面錯誤：${p.errors.slice(0, 3).join('；')}`);
    if (!p.findings.length) { out.push(`  ✓ ${res.widths.join('、')} 都符合`); continue; }
    for (const f of p.findings.sort((a, b) => order[a.severity] - order[b.severity])) {
      total++;
      const all = f.widths.length === res.widths.length;
      out.push(`  ${f.severity === '高' ? '✗' : '!'} [${f.rule}] ${f.msg}（${all ? '每種寬度' : f.widths.join('、') + 'px'}）`, `      改法：${f.fix}`);
    }
  }
  out.push(`\n量測 ${res.pages.length} 頁 × ${res.widths.length} 種寬度：${total ? `${total} 個問題（只出報告，改完再跑一次確認）` : '全部符合'}`);
  return out.join('\n');
}
