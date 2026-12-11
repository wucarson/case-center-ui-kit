// skill 固定測試題：AI 只靠 skill 拼頁面，評分有沒有自訂 CSS、檢查與版型是否通過。
// 用法（repo 根目錄，先 npm run build:packages）：
//   node tools/skill-eval/run.mjs setup [--fw react|vue|angular] [--dir <資料夾>]   建測試專案：裝套件、npx skills sync
//   node tools/skill-eval/run.mjs prompt <題目 id|all> --dir <資料夾>              印出給 AI 的完整指示
//   （把指示交給 AI，例如在測試專案裡開 Claude Code，或交給子代理）
//   node tools/skill-eval/run.mjs grade --dir <資料夾>                              評分；全部通過結束代碼 0，否則 1
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const { evals } = JSON.parse(fs.readFileSync(path.join(here, 'evals.json'), 'utf8'));
const [cmd, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : d; };
const sh = (c, cwd) => execSync(c, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', env: { ...process.env, DISABLE_TELEMETRY: '1' } });
const kebab = (s) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

// 各框架的頁面檔與入口
const FW = {
  react: { pkg: 'packages/react', file: (p) => `src/pages/${p}.tsx`, entry: ['src/main.tsx', "import '@wucarson/amoebic-tokens/tokens.css';\nimport '@wucarson/amoebic-styles/components.css';\n"] },
  vue: { pkg: 'packages/vue', file: (p) => `src/pages/${p}.vue`, entry: ['src/main.ts', "import '@wucarson/amoebic-tokens/tokens.css';\nimport '@wucarson/amoebic-styles/components.css';\n"] },
  angular: { pkg: 'packages/angular/dist', file: (p) => `src/app/pages/${kebab(p)}.ts`, entry: ['src/styles.css', "@import '@wucarson/amoebic-tokens/tokens.css';\n@import '@wucarson/amoebic-styles';\n"] },
};
const fwOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'eval.json'), 'utf8')).fw;

function setup() {
  const fw = opt('fw', 'react');
  if (!FW[fw]) throw new Error(`--fw 只能是 ${Object.keys(FW).join('、')}`);
  const dir = path.resolve(opt('dir', fs.mkdtempSync(path.join(os.tmpdir(), `amoebic-eval-${fw}-`))));
  const tgz = path.join(dir, '.tgz');
  fs.mkdirSync(tgz, { recursive: true });
  for (const p of ['packages/core', 'packages/tokens', 'packages/styles', FW[fw].pkg]) sh(`npm pack --silent --pack-destination "${tgz}"`, path.join(root, p));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: `amoebic-eval-${fw}`, private: true, type: 'module' }, null, 2));
  fs.writeFileSync(path.join(dir, 'eval.json'), JSON.stringify({ fw }, null, 2));
  sh(`npm install --no-audit --no-fund --prefer-offline ${fs.readdirSync(tgz).map((f) => `"${path.join(tgz, f)}"`).join(' ')}`, dir);
  const [entry, text] = FW[fw].entry;
  fs.mkdirSync(path.dirname(path.join(dir, entry)), { recursive: true });
  fs.writeFileSync(path.join(dir, entry), text);
  try { sh('git init -q', dir); } catch {}
  sh('npx -y skills sync -a claude-code -y', dir);
  const linked = fs.existsSync(path.join(dir, '.claude', 'skills', 'amoebic-ui', 'SKILL.md'));
  console.log(`測試專案：${dir}（${fw}）\nskill：${linked ? '已連結 .claude/skills/amoebic-ui' : '✗ 沒有連結'}\n下一步：node tools/skill-eval/run.mjs prompt all --dir "${dir}"`);
  if (!linked) process.exitCode = 1;
}

function prompt() {
  const dir = path.resolve(opt('dir', '.'));
  const fw = fwOf(dir), id = rest.find((a) => !a.startsWith('--') && a !== opt('dir'));
  const list = id === 'all' ? evals : evals.filter((e) => e.id === id);
  if (!list.length) throw new Error(`沒有題目「${id}」（${evals.map((e) => e.id).join('、')}、all）`);
  const pages = list.map((e) => `- ${e.prompt.replace('{page}', FW[fw].file(e.page))}`).join('\n');
  console.log(`你是前端工程師。專案在 ${dir}，已安裝 Amoebic UI（${fw}）。專案的 AI skill 在 .claude/skills/amoebic-ui/SKILL.md：開始前完整讀，並照它的流程做（它會告訴你要讀哪些檔、跑哪些指令）。

要做的頁面（台灣繁體中文介面）：
${pages}

限制：
- 只能修改這個資料夾裡的檔案；不要讀這個資料夾以外的專案原始碼（node_modules 裡的套件可以讀）。
- 不要改入口檔 ${FW[fw].entry[0]}；不需要安裝套件、建置或啟動伺服器。
- 完成前照 SKILL.md 的要求跑檢查並修到通過。

最後回報（精簡）：用了哪些元件與版面 class；寫了哪些自訂 CSS（沒有就寫「沒有」）；最後一次 npx amoebic check 的輸出；覺得 skill 或文件不清楚的地方。`);
}

// 自訂樣式：樣式檔、<style> 區塊、styles: [...]、行內 style（入口的套件 @import 不算）
function customStyles(dir) {
  const out = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else out.push(p); } };
  walk(path.join(dir, 'src'));
  const found = [];
  for (const f of out) {
    const rel = path.relative(dir, f).split(path.sep).join('/'), text = fs.readFileSync(f, 'utf8');
    const lines = text.split('\n');
    if (/\.(css|scss|sass|less)$/.test(f)) {
      lines.forEach((l, i) => { if (l.trim() && !/^\s*@import\s+['"]@wucarson\//.test(l) && !/^\s*(\/\*.*\*\/|\/\/.*)\s*$/.test(l)) found.push(`${rel}:${i + 1}`); });
      continue;
    }
    lines.forEach((l, i) => {
      if (/<style[\s>]|\bstyles\s*:\s*\[|\bstyleUrls?\s*:|\sstyle=|\s:style=|\[style[.\]]|\[ngStyle\]/.test(l)) found.push(`${rel}:${i + 1}`);
    });
  }
  return found;
}

function grade() {
  const dir = path.resolve(opt('dir', '.'));
  const fw = fwOf(dir);
  const bin = path.join(dir, 'node_modules', '@wucarson', 'amoebic-styles', 'bin', 'amoebic.mjs');
  const run = (args) => { try { return sh(`node "${bin}" ${args}`, dir); } catch (e) { return e.stdout || ''; } };
  const chk = JSON.parse(run('check src --json'));
  const lay = JSON.parse(run('layout src --json'));
  const css = customStyles(dir);
  let fail = 0;
  const row = (okk, msg) => { console.log(`${okk ? '✓' : '✗'} ${msg}`); if (!okk) fail++; };
  console.log(`skill 測試題（${fw}）：${dir}`);
  for (const e of evals) {
    const file = FW[fw].file(e.page);
    const exists = fs.existsSync(path.join(dir, file));
    const page = lay.pages.find((p) => p.file.endsWith(file.replace(/^src\//, '')) || p.file === file);
    const type = page?.type || '（沒有判斷）', n = page?.findings?.length ?? 0;
    row(exists && page && type === e.layout && n === 0, `${e.id}：${exists ? '' : '沒有檔案 '}版型 ${type}${type === e.layout ? '' : `（要 ${e.layout}）`}${n ? `，不符 ${n} 項：${page.findings.map((f) => f.rule).join('、')}` : ''}`);
  }
  const errors = chk.findings.filter((f) => f.level === 'error').length;
  row(chk.findings.length === 0, `npx amoebic check：錯誤 ${errors}、警告 ${chk.findings.length - errors}${chk.findings.length ? '\n  ' + chk.findings.slice(0, 8).map((f) => `${f.file}:${f.line} ${f.rule} ${f.message}`).join('\n  ') : ''}`);
  row(css.length === 0, `自訂樣式 ${css.length} 處${css.length ? '：' + css.slice(0, 8).join('、') : ''}`);
  console.log(fail ? `${fail} 項沒通過` : '全部通過');
  process.exitCode = fail ? 1 : 0;
}

try {
  if (cmd === 'setup') setup();
  else if (cmd === 'prompt') prompt();
  else if (cmd === 'grade') grade();
  else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 6).join('\n')); process.exitCode = cmd ? 1 : 0; }
} catch (e) { console.error('skill-eval：' + e.message); process.exitCode = 1; }
