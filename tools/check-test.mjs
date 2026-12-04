// npx amoebic check 的測試（不需要瀏覽器、不需要安裝）：
//   1. 零誤報：三個示範專案（apps/*-demo）必須 0 個問題
//   2. 全部抓到：tools/check-fixtures/<框架>/ 行尾標 @expect <規則> 的行一定要被抓，沒標的行一定不能被抓；七條規則三個框架都要有樣本
//   3. --fix：只換「完全等於 token」的值，換完重跑那幾項要消失、其他不變
//   4. 速度、輸出大小、explain 長度：印出數字，超過目標就失敗
// 用法：node tools/check-test.mjs（先跑過 node tools/ai-docs.mjs 產生 check/index.json）
import { execFileSync } from 'node:child_process';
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
  const lack = RULES.map((r) => r.name).filter((r) => !rules.has(r));
  ok(!lack.length, `樣本 ${fw}：七條規則都有樣本${lack.length ? `（缺 ${lack.join('、')}）` : ''}`);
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
const names = [...RULES.map((r) => r.name), ...Object.keys(ix.specs)];
let longest = 0, miss = [];
for (const n of names) {
  const out = execFileSync(process.execPath, [bin, 'explain', n], { encoding: 'utf8' }).trim();
  if (out.startsWith('找不到')) miss.push(n);
  longest = Math.max(longest, out.split('\n').length);
}
for (const q of ['Switch', 'ccCombo', 'MenuPanel', '開關']) if (execFileSync(process.execPath, [bin, 'explain', q], { encoding: 'utf8' }).startsWith('找不到')) miss.push(q);
ok(!miss.length && longest <= 10, `explain：${names.length} 個名稱都找得到，最長 ${longest} 行${miss.length ? `（找不到：${miss.join('、')}）` : ''}`);

console.log(bad ? `\n${bad} 項失敗` : '\n全部通過');
process.exit(bad ? 1 : 0);
