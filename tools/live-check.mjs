// 戰情室、內容與導覽元件的操作測試：開各框架展示頁的 ?live，檢查篩選、方向鍵、確認後焦點、新告警不跳動、自動更新的狀態切換；卡片選取、檔案移除後的焦點、複製內容、目錄跟著捲動。
// 用法：cd tools && node live-check.mjs [react|vue|angular]（先建置 apps/<框架>-demo）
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  const p = await browser.newPage();
  p.on('pageerror', (e) => ok(false, '頁面錯誤', String(e))); p.on('console', async (m) => { if (m.type() !== 'error' || /404/.test(m.text())) return; const a = await Promise.all(m.args().map((x) => x.evaluate((v) => (v instanceof Error ? v.message : String(v))).catch(() => ''))); ok(false, 'console 錯誤', a.join(' ').slice(0, 300) || m.text()); });
  await p.setViewport({ width: 900, height: 900 });
  await p.goto(`http://localhost:${srv.address().port}/?live`, { waitUntil: 'networkidle0' });
  await p.waitForFunction(() => window.__set, { timeout: 8000 });
  const ev = (f, a) => p.evaluate(f, a);
  const log = () => ev(() => window.__log.splice(0));
  await log();   // 載入時目錄會先回報第一段

  // 狀態燈格
  const cell = () => ev(() => document.activeElement.querySelector?.('.sgd-n')?.textContent);
  ok(await ev(() => document.querySelectorAll('.sgd-c[tabindex="0"]').length) === 1, '燈格：只有一個 Tab 停留點');
  await p.focus('.sgd-c[tabindex="0"]');
  const cols = await ev(() => { const t = [...document.querySelectorAll('.sgd-c')].map((e) => e.getBoundingClientRect().top); return t.filter((x) => x === t[0]).length; });
  const seq = []; for (const k of ['ArrowRight', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'End', 'Home']) { await p.keyboard.press(k); seq.push(Number((await cell()).slice(4))); }
  ok(seq.join() === [2, 2 + cols, 2, 1, 24, 1].join(), `燈格：方向鍵（一排 ${cols} 台）`, seq);
  ok(await ev(() => { const t = document.querySelector('.sgd-w > .tt'); return t.classList.contains('show') && t.textContent.includes('INV-01・正常・40°C'); }), '燈格：鍵盤移到時顯示提示', await ev(() => document.querySelector('.sgd-w > .tt').textContent));
  await p.keyboard.press('Escape'); ok(await ev(() => !document.querySelector('.sgd-w > .tt').classList.contains('show')), '燈格：Esc 收起提示');
  await p.keyboard.press('Enter'); await wait(60);
  ok(await ev(() => document.querySelector('.sgd-c[aria-pressed="true"]') === document.activeElement), '燈格：Enter 選中，焦點留著');
  await p.click('.sgd-b'); await wait(60);
  ok(await ev(() => document.querySelectorAll('.sgd-c:not(:disabled)').length === 1 && document.querySelector('.sgd-c[tabindex="0"]').textContent.includes('INV-03')), '燈格：篩選異常，Tab 停留點移到那一台');
  await p.click('.sgd-b'); await wait(60);
  const l1 = await log(); ok(l1.join() === 'select d1,filter bad,filter null', '燈格：事件', l1);

  // 告警清單
  const ids = () => ev(() => [...document.querySelectorAll('.alm-i')].map((e) => e.dataset.k).join(' ')), said = () => ev(() => document.querySelector('.alm-w [role="status"]').textContent);
  ok(await ids() === 'a1 a3 a5 a7 a2 a4 a6 a8', '告警：異常在前，其餘照原順序', await ids());
  await p.focus('[data-k="a1"] [data-ack]'); await p.keyboard.press('Enter'); await wait(120);
  ok(await ev(() => document.activeElement.closest?.('.alm-i')?.dataset.k) === 'a3', '告警：確認後焦點到下一筆未確認', await ev(() => document.activeElement.outerHTML.slice(0, 80)));
  ok((await ids()).endsWith('a1') && await said() === '已確認：告警 1', '告警：確認的移到後面，讀屏唸一次', [await ids(), await said()]);
  const add = (id) => ev((id) => { window.__cur ??= []; const rows = [...document.querySelectorAll('.alm-i')]; window.__n = (window.__n || 0) + 1; const base = window.__base ??= Array.from({ length: 8 }, (_, i) => ({ id: `a${i + 1}`, level: i % 2 ? 'warn' : 'bad', title: `告警 ${i + 1}`, source: '南區案場', time: `${i + 1} 分鐘前`, ackedBy: i ? undefined : '王小明' })); window.__cur.unshift({ id, level: 'bad', title: '新的 ' + id, time: '剛剛' }); window.__set({ alerts: [...window.__cur, ...base] }); return rows.length; }, id);
  await ev(() => { document.activeElement.blur(); document.querySelector('#box').scrollTop = 0; });
  await add('n1'); await wait(60);
  ok(await ev(() => document.querySelector('[data-k="n1"]').classList.contains('in') && !document.querySelector('.alm-new')), '告警：在最上面時直接進場');
  await wait(2700); ok(await ev(() => !document.querySelector('.alm-i.in')), '告警：進場播完移除標記');
  await ev(() => { document.querySelector('#box').scrollTop = 200; }); await wait(100);
  const y = () => ev(() => Math.round(document.querySelector('[data-k="a4"]').getBoundingClientRect().top)), y0 = await y();
  await add('n2'); await add('n3'); await wait(400);
  const y1 = await y(); ok(Math.abs(y1 - y0) <= 1, '告警：往下看時，新告警不讓畫面跳動', [y0, y1]);
  ok(await ev(() => document.querySelector('.alm-new')?.textContent.trim()) === '有 2 筆新告警', '告警：顯示「有 2 筆新告警」', await ev(() => document.querySelector('.alm-new')?.textContent));
  ok(await ev(() => { const b = document.querySelector('.alm-new').getBoundingClientRect(), c = document.querySelector('#box').getBoundingClientRect(); return b.top >= c.top && b.bottom <= c.bottom; }), '告警：按鈕固定在看得到的地方');
  await p.click('.alm-new'); await wait(900);
  ok(await ev(() => document.querySelector('#box').scrollTop < 9 && !document.querySelector('.alm-new') && document.activeElement.matches('[data-ack]')), '告警：點了回到最上面，焦點在第一筆', await ev(() => [document.querySelector('#box').scrollTop, document.activeElement.className]));
  const l2 = await log(); ok(l2.join() === 'ack a1,new n1,new n2,new n3', '告警：事件', l2);

  // 自動更新指示
  const f = () => ev(() => [document.querySelector('.frs').className, document.querySelector('.frs-t').textContent, document.querySelector('.frs [role="status"]').textContent].join('｜'));
  const set = async (r) => { await ev((r) => window.__set({ refresh: { staleAfter: 2, loading: false, online: true, paused: false, retryAt: null, ...r, updatedAt: Date.now() - (r.ago || 0) * 1000 } }), r); await wait(80); };
  await set({}); ok(/^frs｜剛剛更新/.test(await f()), '更新：剛剛更新', await f());
  await wait(1300); ok(/^frs｜1 秒前更新/.test(await f()), '更新：秒數會往上加', await f());
  await wait(2200); ok(/^frs stale｜資料已 3 秒沒更新｜資料已/.test(await f()), '更新：太久沒更新會變明顯並唸一次', await f());
  await p.click('.frs-b'); ok(await ev(() => document.activeElement.classList.contains('frs')), '更新：按完焦點留在元件');
  await set({ loading: true, ago: 200 }); ok(/^frs｜3 分鐘前更新/.test(await f()), '更新：更新中只轉圖示', await f());
  await set({}); ok(/已恢復更新$/.test(await f()), '更新：恢復後唸一次', await f());
  await ev(() => window.__set({ refresh: { updatedAt: Date.now(), staleAfter: 2, loading: false, online: false, paused: false, retryAt: Date.now() + 20000 } })); await wait(80);
  ok(/^frs offline｜連線中斷，(20|19) 秒後重試｜連線中斷$/.test(await f()), '更新：斷線倒數', await f());
  await wait(1200); ok(/(19|18) 秒後/.test(await f()), '更新：倒數會往下減', await f());
  await set({ paused: true }); await p.click('.frs-b'); const l3 = await log(); ok(l3.join() === 'retry,resume', '更新：事件', l3);

  // 內容與導覽
  const T = (s) => ev((s) => document.querySelector(s)?.textContent, s);
  await ev(() => { window.__log.splice(0); });
  await p.focus('.crd.sel input'); await p.keyboard.press('Space'); await wait(60);
  ok(await ev(() => document.querySelector('.crd.sel input').checked), '卡片：Space 選取');
  await p.click('.crd.go .crd-b'); await p.click('button.lnk');
  const l4 = await log(); ok(l4.join() === 'card true,open,undo', '卡片整張可點、連結動作：事件', l4);
  const fb = () => ev(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent);
  ok(await ev(() => document.querySelectorAll('.fli-a button').length) === 4, '檔案：重試只出現在失敗的項目');
  await p.focus('[aria-label="重試 b.xlsx"]'); await p.keyboard.press('Enter'); await wait(120);
  ok(await fb() === '移除 b.xlsx' && !(await T('.fli.fail')), '檔案：重試後恢復，焦點留在同一列', await fb());
  await p.keyboard.press('Enter'); await wait(120); ok(await fb() === 'c.docx', '檔案：移除後焦點到下一列', await fb());
  await p.focus('[aria-label="移除 c.docx"]'); await p.keyboard.press('Enter'); await wait(120); ok(await fb() === '移除 a.pdf', '檔案：移除最後一列，焦點到前一列', await fb());
  await p.keyboard.press('Enter'); await wait(120); ok(await ev(() => document.activeElement.matches('.fli-l')), '檔案：全部移除後焦點在清單');
  await ev(() => { window.__clip = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { if (window.__deny) throw Error('deny'); window.__clip.push(t); } } }); });
  await p.click('.cod .cpy'); await wait(60);
  ok(await ev(() => window.__clip.join()) === 'const a = 1;\n\nrun(a);' && await T('.cod output') === '已複製', '程式碼：複製內容不含行號，讀屏念已複製', await ev(() => window.__clip));
  await ev(() => { window.__deny = true; }); await p.click('.cod .cpy'); await wait(60);
  ok(await T('.cod output') === '無法複製，請手動選取' && await ev(() => getSelection().toString().includes('run(a);')), '程式碼：不能複製時選取文字');
  const l5 = await log(); ok(l5.join() === 'retry f2,remove f2,remove f3,remove f1,copy true,copy false', '檔案與程式碼：事件', l5);
  const on = () => T('.toc a.on'), tick = () => ev(() => { const i = document.querySelector('.toc-i').getBoundingClientRect(), a = document.querySelector('.toc a.on').getBoundingClientRect(); return Math.abs(i.top - a.top) < 1.5 && Math.abs(i.height - a.height) < 1.5; });
  ok(await on() === '甲', '目錄：一開始標出第一段', await on());
  await ev(() => { document.querySelector('#doc').scrollTop = 330; }); await wait(700); ok(await on() === '乙一' && await tick(), '目錄：捲動時跟著標示，刻度對齊', [await on(), await tick()]);
  await ev(() => { document.querySelector('#doc').scrollTop = 9999; }); await wait(200); ok(await on() === '丁', '目錄：捲到底標出最後一段', await on());
  await p.click('.toc a[href="#sec-b"]'); await wait(1100);
  ok(await on() === '乙' && await ev(() => Math.abs(document.querySelector('#sec-b').getBoundingClientRect().top - document.querySelector('#doc').getBoundingClientRect().top) < 2 && document.activeElement.id === 'sec-b'), '目錄：點了捲到那一段，焦點跟著', [await on(), await ev(() => document.activeElement.id)]);
  const l6 = await log(); ok(l6.join() === 'toc sec-b1,toc sec-d,toc sec-b', '目錄：事件（捲動途中不亂跳）', l6);
  await p.focus('.pgr-a.next'); await p.keyboard.press('Enter'); const l7 = await log(); ok(l7.join() === 'page next', '上一頁／下一頁：事件', l7);
} catch (e) { ok(false, '測試中斷', e.message); } finally { await browser.close(); srv.close(); }
console.log(`\n${fw}：${bad ? bad + ' 項失敗' : '全部通過'}`);
process.exitCode = bad ? 1 : 0;
