// npx amoebic check 的測試（不需要瀏覽器、不需要安裝）：
//   1. 零誤報：三個示範專案（apps/*-demo）必須 0 個問題
//   2. 全部抓到：tools/check-fixtures/<框架>/ 行尾標 @expect <規則> 的行一定要被抓，沒標的行一定不能被抓；每條規則三個框架都要有樣本
//   3. --fix：只換「完全等於 token」的值（間距另含只差 2px 且唯一最接近的），換完重跑那幾項要消失、其他不變
//   4. 速度、輸出大小、explain 長度：印出數字，超過目標就失敗
// 用法：node tools/check-test.mjs（先跑過 node tools/ai-docs.mjs 產生 check/index.json）
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES, check, format, loadIndex } from '../packages/styles/check/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FW = ['react', 'vue', 'angular'];
const bin = path.join(root, 'packages/styles/bin/amoebic.mjs');
let bad = 0;
const ok = (cond, msg) => { console.log((cond ? '✓ ' : '✗ ') + msg); if (!cond) bad++; };
const rel = (f) => f.file.rel;

// 1. 零誤報
for (const fw of FW) {
  const res = check({ target: `apps/${fw}-demo`, cwd: root });
  ok(res.findings.length === 0, `零誤報 apps/${fw}-demo：${res.files} 檔、${res.findings.length} 個問題`);
  if (res.findings.length) console.log(format(res).replace(/^/gm, '    '));
}

// 2. 全部抓到
// @expect <規則>[:<訊息要包含的字>]，例：@expect hand-made:<RadioGroup>（建議的元件也要對）
function expected(dir) {
  const want = new Set();
  want.msgs = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); continue; }
      if (e.name === 'expect.txt') {
        for (const l of fs.readFileSync(p, 'utf8').split('\n')) { const m = l.match(/^([^#\s][^:]*):(\d+)\s+(\S+)/); if (m) want.add(`${m[1]}:${m[2]} ${m[3]}`); }
        continue;
      }
      fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        const m = line.match(/@expect ([a-z].*?)\s*(?:\*\/|-->|\*\}|$)/);
        if (m) for (const tok of m[1].trim().split(/\s+(?=[a-z][\w-]*(?::|\s|$))/)) {
          const [r, text] = tok.split(/:(.*)/s);
          const key = `${path.relative(dir, p).split(path.sep).join('/')}:${i + 1} ${r}`;
          want.add(key);
          if (text) want.msgs.push({ key, text });
        }
      });
    }
  };
  walk(dir);
  return want;
}
const sizes = [];
for (const fw of FW) {
  const dir = path.join(root, 'tools/check-fixtures', fw);
  const res = check({ target: dir, cwd: dir });
  const got = new Set(res.findings.map((f) => `${rel(f)}:${f.line} ${f.rule}`));
  const want = expected(dir);
  const missing = [...want].filter((x) => !got.has(x)), extra = [...got].filter((x) => !want.has(x));
  ok(!missing.length && !extra.length, `樣本 ${fw}：預期 ${want.size} 項，抓到 ${got.size} 項${missing.length ? `\n    漏抓：${missing.join('\n          ')}` : ''}${extra.length ? `\n    誤報：${extra.join('\n          ')}` : ''}`);
  const wrong = want.msgs.filter((x) => !res.findings.some((f) => `${rel(f)}:${f.line} ${f.rule}` === x.key && f.msg.includes(x.text)));
  ok(want.msgs.length && !wrong.length, `樣本 ${fw}：建議的元件 ${want.msgs.length - wrong.length}／${want.msgs.length} 正確${wrong.map((x) => `\n    ${x.key} 應建議 ${x.text}：${res.findings.filter((f) => `${rel(f)}:${f.line} ${f.rule}` === x.key).map((f) => f.msg).join('｜') || '沒抓到'}`).join('')}`);
  const rules = new Set([...want].map((x) => x.split(' ')[1]));
  // appearance 只在下載包啟用（見 5.）；元件草稿與框架無關，只在 react 樣本放（見 6.）
  const lack = RULES.map((r) => r.name).filter((r) => r !== 'appearance' && !(r === 'custom' && fw !== 'react') && !rules.has(r));
  ok(!lack.length, `樣本 ${fw}：每條規則都有樣本${lack.length ? `（缺 ${lack.join('、')}）` : ''}`);
  const grouped = format(res).length;
  const plain = res.findings.map((f) => `${path.join(dir, rel(f))}:${f.line}: ${f.level} [${f.rule}] ${f.msg}`).join('\n').length;
  sizes.push({ fw, n: res.findings.length, grouped, plain });

  // 3. --fix（在暫存複本上跑）
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'amoebic-fix-'));
  fs.cpSync(dir, tmp, { recursive: true });
  const fixable = res.findings.filter((f) => f.fix).length;
  const after = check({ target: tmp, cwd: tmp, fix: true });
  const left = after.findings.filter((f) => f.fix).length;
  ok(after.fixed === fixable && left === 0 && after.findings.length === res.findings.length - fixable,
    `--fix ${fw}：可修 ${fixable} 項、已修 ${after.fixed} 項，剩 ${after.findings.length} 項（應為 ${res.findings.length - fixable}）`);
  sizes.at(-1).afterFix = format(after).length;
  fs.rmSync(tmp, { recursive: true, force: true });
}

// 4a. 速度：全專案（無快取／有快取）、--changed；包含 Node 啟動的實際指令時間
const cacheOf = (fw) => path.join(root, `apps/${fw}-demo/node_modules/.cache/amoebic`);
const wall = (args) => { const t = performance.now(); try { execFileSync(process.execPath, [bin, ...args], { cwd: root, stdio: 'ignore' }); } catch {} return performance.now() - t; };
for (const fw of FW) {
  fs.rmSync(cacheOf(fw), { recursive: true, force: true });
  const cold = check({ target: `apps/${fw}-demo`, cwd: root }).ms;
  const warm = check({ target: `apps/${fw}-demo`, cwd: root }).ms;
  const changed = check({ target: `apps/${fw}-demo`, cwd: root, changed: true }).ms;
  const cmd = wall(['check', `apps/${fw}-demo`]), cmdChanged = wall(['check', `apps/${fw}-demo`, '--changed']);
  ok(cold < 1000 && changed < 200, `速度 ${fw}：無快取 ${cold.toFixed(0)}ms、有快取 ${warm.toFixed(0)}ms、--changed ${changed.toFixed(0)}ms｜實際指令（含 Node 啟動）${cmd.toFixed(0)}ms、--changed ${cmdChanged.toFixed(0)}ms`);
}

// 4b. 輸出大小（字元數）：合併後 vs 一行一個問題的傳統格式；--fix 後
for (const s of sizes) console.log(`  輸出 ${s.fw}：${s.n} 個問題，合併格式 ${s.grouped} 字（傳統格式 ${s.plain} 字，省 ${Math.round((1 - s.grouped / s.plain) * 100)}%）；--fix 後 ${s.afterFix} 字`);

// 4c. explain：每條規則、每個元件都在 10 行內
const ix = loadIndex();
const names = [...RULES.map((r) => r.name), ...Object.keys(ix.specs), ...Object.keys(ix.blocks), ...Object.values(ix.blocks).map((b) => b.title)];
let longest = 0, miss = [];
for (const n of names) {
  const out = execFileSync(process.execPath, [bin, 'explain', n], { encoding: 'utf8' }).trim();
  if (out.startsWith('找不到')) miss.push(n);
  longest = Math.max(longest, out.split('\n').length);
}
for (const q of ['Switch', 'ccCombo', 'MenuPanel', '開關', '.ly-grid', 'ly-panel-head']) if (execFileSync(process.execPath, [bin, 'explain', q], { encoding: 'utf8' }).startsWith('找不到')) miss.push(q);
ok(!miss.length && longest <= 10, `explain：${names.length} 個名稱都找得到，最長 ${longest} 行${miss.length ? `（找不到：${miss.join('、')}）` : ''}`);

// 4d. info：三個框架都判對、列得出用了哪些元件
const infos = ['react', 'vue', 'angular'].map((fw) => {
  const j = JSON.parse(execFileSync(process.execPath, [bin, 'info', 'src', '--json'], { encoding: 'utf8', cwd: path.join(root, 'tools/check-fixtures', fw) }));
  return { fw, ok: j.framework === fw && j.components.Button > 0 && j.imports.styles && j.errors > 0, n: Object.keys(j.components).length };
});
ok(infos.every((x) => x.ok), `info：${infos.map((x) => `${x.fw} ${x.ok ? `✓（${x.n} 種元件）` : '✗'}`).join('、')}`);

// 5. 外觀跟著專案：在暫存資料夾組出「已安裝」的套件（不把 node_modules 放進 git）
const css = fs.readFileSync(path.join(root, 'packages/styles/components.css'), 'utf8');
const tok = fs.readFileSync(path.join(root, 'packages/tokens/tokens.css'), 'utf8');
const sha = (s) => createHash('sha256').update(s).digest('hex');
function project(files, { tokens = tok, lock } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'amoebic-theme-'));
  const all = {
    'package.json': JSON.stringify({ name: 't', dependencies: { '@wucarson/amoebic-react': '*', '@wucarson/amoebic-styles': '*', '@wucarson/amoebic-tokens': '*' } }),
    'node_modules/@wucarson/amoebic-styles/components.css': css,
    'node_modules/@wucarson/amoebic-tokens/tokens.css': tokens,
    'src/main.ts': "import '@wucarson/amoebic-tokens/tokens.css';\nimport '@wucarson/amoebic-styles/components.css';\n",
    ...(lock ? { 'node_modules/@wucarson/amoebic-styles/appearance.json': JSON.stringify(lock) } : {}),
    ...files,
  };
  for (const [f, text] of Object.entries(all)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); }
  return dir;
}
const at = (res, file, line) => res.findings.filter((f) => f.file.rel === file && f.line === line).map((f) => f.msg);
const tmps = [];

// 5a. 紫色主題（沒有鎖定檔）：建議跟著已安裝的 tokens.css
{
  const purple = tok.replace('--color-primary: #1a66f0;', '--color-primary: #7c3aed;').replace('--radius-control: 10px;', '--radius-control: 14px;');
  const dir = project({ 'src/app.css': '.a { color: #7c3aed; }\n.b { border-radius: 14px; }\n.c { color: #1a66f0; }\n' }, { tokens: purple });
  tmps.push(dir);
  const res = check({ target: dir, cwd: dir });
  const [a, b, c] = [1, 2, 3].map((l) => at(res, 'src/app.css', l).join('｜'));
  ok(a.includes('#7c3aed → var(--color-primary)') && b.includes('14px → var(--radius-control)') && !c.includes('→ var(--color-primary)'),
    `紫色主題：#7c3aed 建議「${a}」、14px 建議「${b}」、原本的藍色「${c}」`);
  check({ target: dir, cwd: dir, fix: true });
  const after = fs.readFileSync(path.join(dir, 'src/app.css'), 'utf8');
  ok(after.includes('.a { color: var(--color-primary); }') && after.includes('.b { border-radius: var(--radius-control); }'), `紫色主題 --fix：${after.split('\n').slice(0, 2).join(' ')}`);
}

// 5b. 專案自己在 :root 改主色：其他檔案的同色要建議 var(--color-primary)
{
  const dir = project({ 'src/theme.css': ':root { --color-primary: #e11d48; }\n', 'src/app.css': '.a { color: #e11d48; }\n' });
  tmps.push(dir);
  const res = check({ target: dir, cwd: dir });
  const a = at(res, 'src/app.css', 1).join('｜');
  ok(a.includes('#e11d48 → var(--color-primary)') && res.findings.length === 1, `專案自訂主色：#e11d48 建議「${a}」，共 ${res.findings.length} 項`);
}

// 5c. 下載包（appearance.json 鎖定）：@expect appearance 的行要抓到，其他不抓
{
  const lock = { schemaVersion: 1, locked: true, source: '元件展示牆下載', exportedAt: '2026-12-04', attributes: { 'data-ui': 'flat' }, sha256: { 'components.css': sha(css), 'tokens.css': sha(tok) } };
  const files = {
    'index.html': '<!doctype html>\n<html lang="zh-Hant"> <!-- @expect appearance:data-ui="flat" -->\n<body><div id="app"></div></body></html>\n',
    'public/ok.html': '<!doctype html>\n<html lang="zh-Hant" data-ui="flat"><body></body></html>\n',
    'src/theme.css': [
      ':root {',
      '  --color-primary: #e11d48; /* @expect appearance:--color-primary */',
      '  --radius-control: var(--radius-sm); /* @expect appearance:--radius-control */',
      '}',
      '.danger-zone { --state-checked: var(--color-danger); }',
      '.tight { --radius-control: 4px; } /* @expect appearance */',
      '.mine { --color-brand-x: #123456; }',
      '[data-theme="dark"] { --color-surface: #000; } /* @expect appearance */',
      '',
    ].join('\n'),
    'src/look.ts': [
      "document.documentElement.style.setProperty('--color-primary', pick); // @expect appearance:setProperty",
      "el.style.setProperty('--my-width', '1px');",
      "document.documentElement.setAttribute('data-ui', 'flat');",
      "document.documentElement.setAttribute('data-ui', mode); // @expect appearance:固定 data-ui=\"flat\"",
      'document.documentElement.dataset.ui = mode; // @expect appearance',
      "document.documentElement.setAttribute('data-theme', 'dark');",
      '',
    ].join('\n'),
    'src/Panel.tsx': "import React from 'react';\nexport const P = () => <div data-ui=\"y2k\">x</div>; // @expect appearance\n",
  };
  const dir = project(files, { lock });
  tmps.push(dir);
  const res = check({ target: dir, cwd: dir });
  const got = new Set(res.findings.map((f) => `${f.file.rel}:${f.line} ${f.rule}`));
  const want = expected(dir);
  const missing = [...want].filter((x) => !got.has(x)), extra = [...got].filter((x) => !want.has(x));
  const wrong = want.msgs.filter((x) => !res.findings.some((f) => `${f.file.rel}:${f.line} ${f.rule}` === x.key && f.msg.includes(x.text)));
  ok(!missing.length && !extra.length && !wrong.length, `下載包鎖定：預期 ${want.size} 項，抓到 ${got.size} 項${missing.length ? `\n    漏抓：${missing.join('\n          ')}` : ''}${extra.length ? `\n    誤報：${extra.join('\n          ')}` : ''}${wrong.map((x) => `\n    ${x.key} 應含 ${x.text}`).join('')}`);

  // 改過套件的 tokens.css：sha256 不符
  const t = path.join(dir, 'node_modules/@wucarson/amoebic-tokens/tokens.css');
  fs.appendFileSync(t, '\n:root { --color-primary: #e11d48; }\n');
  const tampered = check({ target: dir, cwd: dir }).findings.filter((f) => f.msg.includes('tokens.css 被改過'));
  ok(tampered.length === 1, `下載包鎖定：改過 tokens.css → ${tampered.map((f) => `${f.file.rel}:${f.line} ${f.msg}`).join('｜') || '沒抓到'}`);
  fs.writeFileSync(t, tok);

  // 拿掉鎖定檔：一般 npm 套件照舊可以換主題，上面那些都不報
  fs.rmSync(path.join(dir, 'node_modules/@wucarson/amoebic-styles/appearance.json'));
  const free = check({ target: dir, cwd: dir });
  ok(!free.findings.length, `沒有鎖定檔：${free.findings.length} 個問題${free.findings.length ? '\n    ' + format(free).replace(/\n/g, '\n    ') : ''}`);
}
for (const d of tmps) fs.rmSync(d, { recursive: true, force: true });

// 6. 元件草稿（tools/check-fixtures/react/amoebic-custom）：missing 清單、issue 內文不帶專案資訊
{
  const dir = path.join(root, 'tools/check-fixtures/react');
  const run = (...a) => { try { return { code: 0, out: execFileSync(process.execPath, [bin, ...a], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }; } catch (e) { return { code: e.status, out: (e.stdout || '') + (e.stderr || '') }; } };
  const list = run('missing').out;
  const rating = list.split('\n').find((l) => l.startsWith('評分（rating）')) || '';
  ok(rating.includes('segmented（') && rating.includes('combo（') && rating.includes('用在 4 處') && /bad-chip.*草稿有 2 個錯誤/.test(list),
    `missing：${rating || '沒列出 rating'}`);
  const is = run('missing', '--issue', 'rating');
  const leak = ['src/', 'amoebic-custom', 'check-fixture-react', dir, root].filter((x) => is.out.includes(x));
  ok(is.code === 0 && is.out.startsWith('標題：[元件需求] 評分（rating）') && is.out.includes('分段切換（segmented）') && !leak.length,
    `missing --issue：${is.out.split('\n').length} 行${leak.length ? `，含專案資訊：${leak.join('、')}` : '，不含路徑與專案名稱'}`);
  const badIssue = run('missing', '--issue', 'bad-chip');
  ok(badIssue.code === 1 && badIssue.out.includes('有 2 個錯誤'), `missing --issue：草稿有錯時不產生（${badIssue.out.trim()}）`);
}

// 7. 版型診斷（tools/layout-fixtures/<框架>/）：第一行 @layout <版型> 要判斷對；@expect layout:<規則> 的行要抓到，其他不抓
{
  const { layout, formatLayout, loadLayouts } = await import('../packages/styles/check/layout.mjs');
  const layoutExpected = (dir) => new Set(fs.readdirSync(path.join(dir, 'src')).flatMap((f) => fs.readFileSync(path.join(dir, 'src', f), 'utf8').split(/\r?\n/).flatMap((line, i) => {
    const m = line.match(/@expect (.*)$/);
    return m ? [...m[1].matchAll(/layout:([\w-]+)/g)].map((x) => `src/${f}:${i + 1} layout:${x[1]}`) : [];
  })));
  for (const fw of FW) {
    const dir = path.join(root, 'tools/layout-fixtures', fw);
    const res = layout({ target: dir, cwd: dir });
    const want = layoutExpected(dir);
    const got = new Set(res.pages.flatMap((p) => p.findings.map((f) => `${p.file}:${f.line} layout:${f.rule}`)));
    const types = res.pages.map((p) => [p.file, p.type, (fs.readFileSync(path.join(dir, p.file), 'utf8').match(/@layout ([\w/-]+)/) || [])[1]]);
    const wrongType = types.filter(([, t, w]) => t !== w);
    const missed = [...want].filter((k) => !got.has(k)), extra = [...got].filter((k) => !want.has(k));
    ok(res.pages.length === fs.readdirSync(path.join(dir, "src")).length && !wrongType.length && !missed.length && !extra.length,
      `版型診斷 ${fw}：${res.pages.length} 頁、版型${wrongType.length ? '判錯 ' + wrongType.map((x) => `${x[0]}（${x[1]}≠${x[2]}）`).join('、') : '全對'}、規則 ${got.size} 項${missed.length ? `、漏抓 ${missed.join('、')}` : ''}${extra.length ? `、誤報 ${extra.join('、')}` : ''}`);
    if (missed.length || extra.length) console.log(formatLayout(res).replace(/^/gm, '    '));
  }
  // 每條自動規則三個框架都要有樣本
  const auto = new Set(Object.values(loadLayouts()).flatMap((s) => s.rules.filter((r) => r.check === 'auto').map((r) => r.id)));
  const covered = new Set(FW.flatMap((fw) => [...layoutExpected(path.join(root, 'tools/layout-fixtures', fw))].map((k) => k.split(' layout:')[1])));
  const gap = [...auto].filter((r) => !covered.has(r));
  ok(!gap.length, `版型自動規則都有樣本：${auto.size} 條${gap.length ? `，缺 ${gap.join('、')}` : ''}`);
}

console.log(bad ? `\n${bad} 項失敗` : '\n全部通過');
process.exit(bad ? 1 : 0);
