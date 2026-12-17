// 版面量測：各框架範例頁在 6 種寬度實際量版面（npx amoebic measure 同一套），任何問題都算失敗；
// 再故意改壞樣式，確認每條量測規則都抓得到（避免量測本身失效卻一直「通過」）。
// 用法：cd tools && node check-measure.mjs [react|vue|angular]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatMeasure, measure } from '../packages/styles/check/measure.mjs';
import { loadLayouts } from '../packages/styles/check/layout.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fw = process.argv[2] || 'react';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = await new Promise((ok) => {
  const s = http.createServer((req, res) => {
    const p = path.join(root, 'apps', fw + '-demo', 'dist', decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    fs.readFile(p, (err, data) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(data); });
  }).listen(0, () => ok(s));
});
const base = `http://127.0.0.1:${server.address().port}/?page=`;
const layouts = loadLayouts();
let bad = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) bad++; };

try {
  // 1. 範例頁：每種寬度都要符合
  const res = await measure({ urls: ['shell', 'list-page', 'detail-page', 'form-page'].map((p) => base + p), layouts });
  const n = res.pages.reduce((a, p) => a + p.findings.length, 0);
  ok(!n, `版面量測 ${fw}：${res.pages.length} 頁 × ${res.widths.length} 種寬度${n ? `，${n} 個問題` : '都符合'}`);
  if (n) console.log(formatMeasure(res).replace(/^/gm, '    '));

  // 2. 自我測試：故意改壞，對應規則要抓到
  const CASES = [
    ['frame-edges', [1440], '.ly-main { padding-inline: 40px !important; }'],
    ['page-width', [1920], '.ly-page { max-width: 900px !important; margin-inline: auto !important; }'],
    ['text-line', [1440], '.ly-head { padding-inline: 0 !important; }'],
    ['bar-heights', [1440], '.ly-top .search { height: 40px !important; }'],
    ['nested-radius', [1440], '.ly-panel .lit { border-radius: 4px !important; }'],
    ['same-level-style', [1440], '.ly-body > .ly-panel { border-radius: 8px !important; }'],
    ['kpi-same-level', [1440], '.ly-kpi .stats { gap: 4px !important; }'],
    ['no-orphan', [900], '.ly-page[data-layout="dashboard"] > .ly-body > * { grid-column: auto !important; } .ly-page[data-layout="dashboard"] > .ly-body > .ly-wide { grid-column: span 2 !important; }'],
    ['rail', [900], '.ly-nav .sd-app.mini .sd { width: 168px !important; }'],
    // 數字卡列在手機上改為換行（不捲動）：改用「專案自己把統計列做成捲動區，卻沒預留陰影空間」
    ['scroll-shadow', [390], '.ly-kpi .stats { overflow-x: auto !important; padding: 0 !important; margin: 0 !important; }'],
    ['drawer-close', [390], '.ly-scrim { display: none !important; }'],
  ];
  for (const [rule, widths, css] of CASES) {
    const r = await measure({ urls: [base + 'shell'], widths, layouts, css });
    const got = r.pages[0].findings.map((f) => f.rule);
    ok(got.includes(rule), `量測自我測試 ${rule}：改壞後${got.includes(rule) ? '抓得到' : `沒抓到（抓到 ${got.join('、') || '無'}）`}`);
  }
} finally { server.close(); }

console.log(bad ? `\n${bad} 項失敗` : '\n全部通過');
process.exit(bad ? 1 : 0);
