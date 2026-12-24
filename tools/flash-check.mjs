// 深淺色轉場的閃光檢查：錄下元件牆四種轉場（含魔杖的快速版），整頁亮度只能往一個方向走，不能來回跳
// 用法：node tools/flash-check.mjs
import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core'; import { PNG } from 'pngjs';
const wall = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../index.html')).href;
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lum = (d) => { const g = PNG.sync.read(Buffer.from(d, 'base64')).data; let s = 0; for (let i = 0; i < g.length; i += 4) s += .2126 * g[i] + .7152 * g[i + 1] + .0722 * g[i + 2]; return s / (g.length / 4) / 255; };
let bad = 0;
for (const fx of ['dim', 'shock', 'dither', 'wand', 'wand-quick']) {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 }); await p.goto(wall, { waitUntil: 'load' }); await sleep(3000);
  await p.evaluate((f) => { document.documentElement.dataset.themeFx = f.split('-')[0];
    if (f === 'wand-quick') { const o = document.startViewTransition.bind(document); document.startViewTransition = (cb) => { const t = performance.now(); while (performance.now() - t < 400); return o(cb); }; } }, fx);   // 故意卡 0.4 秒，逼它走快速版
  for (let n = 0; n < 2; n++) {
    const c = await p.createCDPSession(), fr = []; c.on('Page.screencastFrame', (e) => { fr.push(e.data); c.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
    await c.send('Page.startScreencast', { format: 'png', maxWidth: 360, maxHeight: 225 }); await sleep(200);
    await p.evaluate(() => document.getElementById('toggle-theme').click()); await sleep(3000); await c.send('Page.stopScreencast'); await c.detach();
    const L = fr.map(lum), dir = Math.sign(L.at(-1) - L[0]); let peak = L[0], back = 0;
    for (const x of L) { peak = dir > 0 ? Math.max(peak, x) : Math.min(peak, x); back = Math.max(back, (peak - x) * dir); }
    const ok = back < .05 && Math.abs(L.at(-1) - L[0]) > .3; if (!ok) bad++;
    console.log(`${ok ? '✓' : '✗'} ${fx} ${dir > 0 ? '深→淺' : '淺→深'}（${L.length} 格，最大回跳 ${(back * 100).toFixed(1)}%）`);
  }
  await p.close();
}
await b.close(); console.log(bad ? `失敗 ${bad} 項` : '全部通過'); process.exit(bad ? 1 : 0);
