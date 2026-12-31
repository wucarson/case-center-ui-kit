// 音效開關、告警清單音效、帳號選單的操作測試：開各框架展示頁的 ?live，用真實點擊檢查播放次數、設定記憶、多分頁、焦點與手機面板。
// 用法：cd tools && node sound-check.mjs [react|vue|angular]（先建置 apps/<框架>-demo）
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), fw = process.argv[2] || 'react';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = await new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const p = path.join(root, 'apps', fw + '-demo', 'dist', decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    fs.readFile(p, (err, data) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(data); });
  }).listen(0, () => ok(s));
});
let bad = 0;
const ok = (pass, name, got) => { if (!pass) bad++; console.log(`${pass ? '✓' : '✗'} ${name}${pass ? '' : `：${JSON.stringify(got)}`}`); };
const is = (got, want, name) => ok(JSON.stringify(got) === JSON.stringify(want), name, got);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=user-gesture-required', '--mute-audio'] });
// 每次響＝一組同時建立的音；記下音量（異常比注意大聲）與波形（分得出音色），minute＝重複響的一分鐘縮成幾毫秒
const open = async (minute = 60000) => {
  const p = await browser.newPage();
  p.on('pageerror', (e) => ok(false, '頁面錯誤', String(e)));
  await p.evaluateOnNewDocument((minute) => {
    window.__rings = []; let last = -1;
    const f = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () { const o = f.call(this); if (performance.now() - last > 40) queueMicrotask(() => window.__rings.push(o.type)); last = performance.now(); return o; };
    const si = window.setInterval; window.setInterval = (cb, ms, ...a) => si(cb, ms >= 60000 ? ms / 60000 * minute : ms, ...a);
    const st = window.setTimeout; window.setTimeout = (cb, ms, ...a) => st(cb, ms >= 59000 ? 100 : ms, ...a);
  }, minute);
  await p.setViewport({ width: 1100, height: 900 });
  await p.goto(`http://localhost:${srv.address().port}/?live`, { waitUntil: 'networkidle0' });
  await p.waitForFunction(() => window.__set, { timeout: 8000 });
  await wait(150);
  return p;
};
const rings = (p) => p.evaluate(() => window.__rings.splice(0));
const log = (p) => p.evaluate(() => window.__log.splice(0).filter((x) => !x.startsWith('new ')));
const cfg = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('amoebic-sound') || 'null'));
const focus = (p) => p.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).trim());
const label = (p) => p.evaluate(() => document.querySelector('.ly-top-snd > button').getAttribute('aria-label'));
const dlg = (p) => p.evaluate(() => document.querySelector('dialog[open]')?.getAttribute('aria-label') ?? '');
const seen = (p, s) => p.evaluate((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length), s);
const click = async (p, s) => { const h = await p.evaluateHandle((s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length), s); if (!h.asElement()) throw new Error('找不到 ' + s); await h.asElement().click(); await wait(420); };
const key = async (p, k) => { await p.keyboard.press(k); await wait(420); };
let n = 0;
/** 新告警：levels 例 ['warn', 'bad']；more＝蓋掉其他欄位 */
const push = async (p, levels, more = {}) => { const add = levels.map((level) => ({ id: 'x' + ++n, level, title: '新的 ' + n, time: '剛剛', ...more })); await p.evaluate((add) => { window.__all = [...add, ...(window.__all ?? [])]; window.__set({ alerts: window.__all }); }, add); await wait(200); return add; };
try {
  // 一：設定面板
  const p = await open();
  is(await label(p), '音效：待啟用', '音效：還沒點過頁面時是待啟用');
  await p.evaluate(() => window.__set({ sound: true, alerts: [] })); await wait(100);
  await push(p, ['bad']); is(await rings(p), [], '告警：待啟用時不出聲');
  await click(p, '.ly-top-snd > button');
  is([await dlg(p), await focus(p), await p.$eval('.ly-top-snd > button', (e) => e.getAttribute('aria-expanded'))], ['音效', '音效', 'true'], '音效：點喇叭打開面板，焦點在開關');
  const box = await p.evaluate(() => { const d = document.querySelector('dialog[open]').getBoundingClientRect(), b = document.querySelector('.ly-top-snd > button').getBoundingClientRect(), t = document.querySelector('.ly-top').getBoundingClientRect(); return [Math.round(d.right - b.right), Math.round(d.top - t.bottom)]; });
  is(box, [0, 8], '音效：面板右緣對齊喇叭、離頂部列 8px');
  await click(p, 'dialog[open] .snd-o button:nth-child(1)'); is(await rings(p), ['sine'], '音效：選「柔和」會試聽');
  await key(p, 'ArrowRight'); is([await focus(p), await rings(p), (await cfg(p)).bad], ['明確', ['triangle'], 'clear'], '音效：方向鍵換音色並試聽');
  await click(p, 'dialog[open] .seg span:nth-of-type(2)'); await click(p, 'dialog[open] .snd-o button:nth-child(6)');
  is([(await cfg(p)).bad, (await cfg(p)).warn], ['clear', 'chick'], '音效：異常與注意分開設定'); await rings(p);
  await p.focus('dialog[open] .sld'); await key(p, 'ArrowRight'); is([(await cfg(p)).volume, await rings(p)], [0.7, ['sine']], '音效：調音量會試聽並記住');
  await click(p, 'dialog[open] .snd-f > .tgr'); is([(await cfg(p)).on, await label(p)], [false, '音效：已關閉'], '音效：靜音');
  await key(p, 'Escape'); is([await dlg(p), await focus(p)], ['', '音效：已關閉'], '音效：Esc 關閉，焦點回到喇叭');
  await push(p, ['bad']); is(await rings(p), [], '告警：靜音時不出聲');

  // 二：告警何時響、多分頁
  const q = await open(); is(await label(q), '音效：已關閉', '分頁：新分頁讀到同一份設定');
  await p.bringToFront(); await click(p, '.ly-top-snd > button'); await click(p, 'dialog[open] .snd-f > .tgr'); await key(p, 'Escape'); await wait(150);
  is(await label(q), '音效：待啟用', '分頁：設定同步到另一個分頁');
  await q.bringToFront(); await q.mouse.click(5, 880); await wait(200); is(await label(q), '音效', '分頁：點過頁面就啟用');
  await q.evaluate(() => { window.__all = []; window.__set({ sound: true, alerts: [] }); }); await wait(100);
  await p.evaluate(() => { window.__all = []; window.__set({ alerts: [] }); }); await wait(100);
  const one = await push(p, ['warn']); await q.evaluate((a) => window.__set({ alerts: a }), one); await wait(250);
  is([await rings(p), await rings(q)], [['sine'], []], '告警：注意響一次，另一個分頁不重複');
  await push(p, ['warn']); is(await rings(p), [], '告警：10 秒內不重複');
  await push(p, ['warn', 'bad', 'warn', 'bad']); is(await rings(p), ['triangle'], '告警：更嚴重可以立刻響，同時多筆只響一次');
  await push(p, ['bad']); await push(p, ['warn']); is(await rings(p), [], '告警：剛響過異常，注意也不響');
  await p.bringToFront(); await wait(10300);
  await push(p, ['bad'], { ackedBy: '王小明' }); await push(p, ['bad'], { restoredAt: '14:31' }); is(await rings(p), [], '告警：已確認、已恢復不出聲');
  await p.evaluate(() => { window.__all = window.__all.map((a) => ({ ...a, restoredAt: undefined })); window.__set({ alerts: window.__all }); }); await wait(200); is(await rings(p), ['triangle'], '告警：恢復後又發生會再響');
  await p.evaluate(() => window.__set({ sound: false })); await q.close();

  // 三：重複響（一分鐘縮成 11 秒，避開 10 秒限制）
  const r = await open(11000); await r.mouse.click(5, 880); await wait(200);
  await r.evaluate(() => { window.__all = []; window.__set({ sound: true, soundRepeat: 1, alerts: [] }); }); await wait(100);
  const late = await push(r, ['bad']); await wait(300); const first = await rings(r); await wait(11200); const again = await rings(r);
  ok(again.length === 1 && first.length <= 1, '重複：沒人確認時再響', [first, again]);
  await r.evaluate((id) => { window.__set({ alerts: window.__all.map((a) => ({ ...a, ackedBy: '王小明' })) }); }, late[0].id); await wait(11400); is(await rings(r), [], '重複：確認後停止'); await r.close();

  // 四：帳號選單
  await p.bringToFront(); await log(p);
  await click(p, '.acm-b'); is([await dlg(p), await focus(p), await seen(p, 'dialog[open] .acm-m')], ['帳號選單', '個人設定', false], '帳號（電腦）：只有帳號項目');
  await p.mouse.click(300, 700); await wait(420); is([await dlg(p), await focus(p)], ['', '帳號：王小明'], '帳號：點面板外關閉，焦點回到頭像');
  await click(p, '.acm-b'); await click(p, 'dialog[open] .dng'); is([await dlg(p), await log(p)], ['', ['logout']], '帳號：選了就關閉並觸發');
  await p.setViewport({ width: 390, height: 800 }); await wait(200);
  is([await seen(p, '.ly-top-snd'), await seen(p, '.ly-top-lang'), await seen(p, '.ly-top-theme')], [false, false, false], '帳號（手機）：頂部列的音效、語言、深淺色收起來');
  await click(p, '.acm-b'); await wait(200);
  is(await p.evaluate(() => { const r = document.querySelector('dialog[open]').getBoundingClientRect(); return [r.left, innerWidth - r.right, innerHeight - r.bottom].map(Math.round); }), [8, 8, 8], '帳號（手機）：從底部滑出，離邊緣 8px');
  await click(p, 'dialog[open] .acm-m > :nth-child(1)'); is([(await cfg(p)).on, await p.$eval('.acm-b', (e) => e.className)], [false, 'acm-b is-muted'], '帳號（手機）：直接開關音效，頭像標示靜音');
  await click(p, 'dialog[open] [data-to="sound"]'); is([await focus(p), await seen(p, 'dialog[open] .snd-f'), await seen(p, 'dialog[open] .snd-f > .tgr')], ['返回', true, false], '帳號（手機）：音量與音色是下一頁');
  await key(p, 'Escape'); is([await dlg(p), (await focus(p)).slice(0, 5)], ['帳號選單', '音量與音色'], '帳號（手機）：Esc 先回上一層，焦點在剛才那一列');
  await click(p, 'dialog[open] [data-to="lang"]'); await click(p, 'dialog[open] [role="radio"]:nth-child(2)'); is([await log(p), (await focus(p)).replace(/\s/g, '')], [['lang en'], '語言English'], '帳號（手機）：選語言後回上一層');
  await click(p, 'dialog[open] .acm-m > :nth-child(3)'); is(await log(p), ['dark true'], '帳號（手機）：深色模式');
  let inside = true; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); inside &&= await p.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('dialog[open]')); } ok(inside, '帳號：Tab 不會跑到後面的頁面');
  await key(p, 'Escape'); is(await dlg(p), '', '帳號（手機）：再按 Esc 關閉');
} catch (e) { ok(false, '測試中斷', e.message); } finally { await browser.close(); srv.close(); }
console.log(`\n${fw}：${bad ? bad + ' 項失敗' : '全部通過'}`);
process.exitCode = bad ? 1 : 0;
