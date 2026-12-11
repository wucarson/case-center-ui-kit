#!/usr/bin/env node
// Amoebic UI 專案檢查
//   npx amoebic info [路徑] [--json]：專案狀態（框架、版本、引入、skill、已用元件）
//   npx amoebic check [路徑] [--changed] [--fix] [--json] [--report-unused-ignores]
//   npx amoebic explain <規則、元件、版型或積木> [--code]
//   npx amoebic missing [路徑]｜npx amoebic missing --issue <名稱> [路徑]
//   npx amoebic layout [路徑] [--review] [--json]：診斷頁面版面（只出報告，結束代碼 0）
//   npx amoebic measure <網址…> [--widths 1920,1440,…] [--strict] [--json]：用 Chrome 實際量版面（--strict 有問題時結束代碼 2）
// 結束代碼：0 沒有錯誤、1 無法執行、2 有錯誤
import { RULES, check, format, loadIndex } from '../check/index.mjs';
import { kitSpec } from '../check/rules/custom.mjs';
import { formatLayout, layout, layoutOf, loadLayouts } from '../check/layout.mjs';
import { WIDTHS, formatMeasure, measure } from '../check/measure.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [cmd, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith('--')));
const args = rest.filter((a) => !a.startsWith('--'));

const HELP = `用法：
  npx amoebic info [路徑]        專案狀態：框架、套件版本、引入、skill、已用元件與版型（寫畫面前先跑）
    --json                       JSON 輸出
  npx amoebic check [路徑]       檢查專案（預設目前資料夾）
    --changed                    只列 git 有改動的檔案
    --fix                        自動換掉「完全等於 token」的寫死值；間距只差 2px 且最接近的 token 只有一個時也換
    --json                       JSON 輸出
    --report-unused-ignores      列出沒擋到問題的例外註解
  npx amoebic missing [路徑]     列出元件草稿（amoebic-custom/*.json：套件沒有的元件）
    --issue <名稱>               產生 GitHub issue 內文（使用者同意後才用）
  npx amoebic layout [路徑]      診斷頁面版面：判斷版型、列出不符的規則與改法（只出報告）
    --review                     加列人工驗收項目
    --json                       JSON 輸出
  npx amoebic measure <網址…>   用 Chrome 實際打開頁面，在 1920／1440／1024／900／768／390 量版面：外框邊緣切齊、文字對齊、同列同高、內外圓角、同層同樣式、陰影裁切、手機抽屜能否關閉（只出報告與改法）
    --widths 1440,390            只量這些寬度
    --strict                     有問題時結束代碼 2（CI 用）
    --json                       JSON 輸出
    找不到 Chrome 時設環境變數 CHROME=<執行檔路徑>
  npx amoebic explain <名稱>     積木（堆疊、ly-stack、篩選列、filter-bar；--code 印出這個專案框架的範例）、版型（清單頁、list-page）、規則（${RULES.map((r) => r.name).join('、')}）或元件（Switch、ccSwitch、switch、開關）的重點說明`;

function explain(q) {
  if (!q) return HELP;
  const rule = RULES.find((r) => r.name === q);
  if (rule) return [`${rule.name}（${rule.level === 'error' ? '錯誤' : '警告'}）`, ...rule.explain, `例外：// amoebic-ignore ${rule.name}: 原因`].join('\n');
  const ly = layoutOf(q);
  if (ly) return explainLayout(ly);
  const ix = loadIndex();
  const bk = blockOf(ix, q);
  if (bk) return explainBlock(ix, bk);
  const k = q.replace(/^</, '').replace(/>$/, '').replace(/^\[|\]$/g, '');
  const spec = kitSpec(ix, k);
  if (!spec) return `找不到「${q}」。積木：${Object.values(ix.blocks || {}).map((b) => b.title).join('、')}；版型：${Object.values(loadLayouts()).map((s) => s.title).join('、')}；規則：${RULES.map((r) => r.name).join('、')}；元件：${Object.keys(ix.specs).join('、')}`;
  const s = ix.specs[spec], n = ix.names[spec];
  const out = [`${s.title}（${spec}）：${s.use}`];
  out.push(`React：${n.react.map((x) => `<${x}>`).join('、')}｜Vue：${n.vue.map((x) => `<${x}>`).join('、')}｜Angular：${n.angular.join('、')}`);
  if (s.instead.length) out.push('不適合時：' + s.instead.map((x) => `${x.when} → ${ix.names[x.use]?.react?.[0] || x.use}`).join('；'));
  const comp = n.react[0];
  const name = [];
  if (ix.label.either.includes(comp)) name.push('沒有可見文字時給 aria-label');
  if (ix.label.iconOnly.includes(comp)) name.push('只有圖示時給 aria-label');
  if (ix.label.required.includes(comp)) name.push('label 必填');
  if (name.length) out.push('讀屏名稱：' + name.join('；'));
  if (ix.group.inner.includes(comp)) out.push(`放在 FormField 裡：加 group（Angular：[group]="true"）`);
  if (s.form) out.push(`表單值：${s.form.value}（${s.form.prop}）`);
  if (s.keyboard?.length) out.push('鍵盤：' + s.keyboard.map((x) => `${x.keys} ${x.action}`).join('；'));
  out.push(`規格：node_modules/@wucarson/amoebic-styles/contracts/${spec}.json`);
  return out.join('\n');
}

// 積木：名稱、中文、class（.ly-stack／ly-stack）都查得到
function blockOf(ix, q) {
  const k = q.replace(/^\./, '');
  for (const [name, b] of Object.entries(ix.blocks || {})) if (name === k || b.title === q || b.class === k) return { name, ...b };
  return null;
}
// 專案用哪個框架（看目前資料夾往上第一個 package.json）
function projectFw() {
  for (let d = process.cwd(); ; d = path.dirname(d)) {
    try { const j = JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')); const deps = { ...j.dependencies, ...j.devDependencies }; return ['angular', 'vue', 'react'].find((f) => deps['@wucarson/amoebic-' + f] || deps[f === 'angular' ? '@angular/core' : f]) || 'react'; } catch {}
    if (path.dirname(d) === d) return 'react';
  }
}
// 積木：8 行內；--code 印出專案框架的完整範例
function explainBlock(ix, b) {
  const title = (n) => ix.blocks[n]?.title || ix.specs[n]?.title || n;
  if (flags.has('--code')) {
    if (!b.examples) return `${b.title}（${b.name}）是排列積木，三個框架寫法一樣：\n${b.html}`;
    const fw = projectFw();
    return `${b.title}（${b.name}）範例（${fw}）：\n${b.examples[fw]}`;
  }
  const out = [`${b.title}（${b.name}，${b.kind === 'arrange' ? '排列積木' : '組合積木'}）：${b.use}`];
  if (b.kind === 'arrange') out.push(`寫法：.${b.class}${b.params.map((x) => `｜${x.attr}="${x.values.join('|')}"（${x.note}${x.default ? `；預設 ${x.default}` : ''}）`).join('')}`);
  else out.push('組成：' + b.parts.map((x) => `${title(x.use)}${x.required ? '' : '（選用）'}${x.note ? '：' + x.note : ''}`).join('＋'));
  if (b.where.length) out.push('放在：' + b.where.join('、'));
  if (b.instead.length) out.push('不適合時：' + b.instead.map((x) => `${x.when} → ${title(x.use)}`).join('；'));
  out.push('規則：' + b.rules.map((r) => `${r.do}${r.check === 'auto' ? '（自動檢查）' : r.check === 'measure' ? '（自動量測：npx amoebic measure）' : ''}`).join('；'));
  out.push(b.examples ? `範例：npx amoebic explain ${b.name} --code（依專案框架）` : 'HTML：' + b.html.split('\n')[0] + (b.html.includes('\n') ? ' …' : ''));
  out.push(`規格：node_modules/@wucarson/amoebic-styles/blocks/${b.name}.json`);
  return out.join('\n');
}

// 版型：10 行內說完區域、高嚴重度規則、改法、規格檔
function explainLayout(s) {
  const out = [`${s.title}（${s.name}）：${s.use}`];
  if (s.instead?.length) out.push('不適合時：' + s.instead.map((x) => `${x.when} → ${loadLayouts()[x.use]?.title || x.use}`).join('；'));
  out.push('區域：' + s.regions.map((r) => `${r.name}（.${r.class}${r.required ? '' : '，選用'}）${r.purpose.split('；')[0]}`).join('｜'));
  const high = s.rules.filter((r) => r.severity === '高');
  if (high.length) out.push('必守：' + high.map((r) => r.do).join('；'));
  if (s.migrate?.length) out.push('從既有頁面改：' + s.migrate.map((m, i) => `${i + 1}. ${m}`).join(' '));
  if (s.responsive?.length) out.push('窄螢幕：' + s.responsive.join('；'));
  out.push(`規格：node_modules/@wucarson/amoebic-styles/layouts/${s.file}｜診斷：npx amoebic layout <頁面>`);
  return out.join('\n');
}

// ── 專案資訊（skill 一開始先跑）──────────────────────────
// 往上找 node_modules/<套件>/package.json 的版本
function installed(name) {
  for (let d = process.cwd(); ; d = path.dirname(d)) {
    try { return JSON.parse(fs.readFileSync(path.join(d, 'node_modules', ...name.split('/'), 'package.json'), 'utf8')).version; } catch {}
    if (path.dirname(d) === d) return null;
  }
}
function info(target, json) {
  const fw = projectFw();
  const pkgs = Object.fromEntries([fw, 'styles', 'tokens'].map((p) => [p, installed('@wucarson/amoebic-' + p)]));
  const res = check({ target });
  const u = res.usage;
  // skill：專案裡連結的版本和套件附的一不一致
  const here = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'skills', 'amoebic-ui', 'SKILL.md');
  const linked = ['.claude', '.agents'].map((d) => path.join(process.cwd(), d, 'skills', 'amoebic-ui', 'SKILL.md')).find((f) => fs.existsSync(f));
  let skill = '沒有連結 → npx skills sync -y';
  if (linked) { try { skill = fs.readFileSync(linked, 'utf8') === fs.readFileSync(here, 'utf8') ? `已連結（${path.relative(process.cwd(), linked).split(path.sep).join('/')}，和套件一致）` : '已連結，但和套件版本不同 → npx skills sync -y'; } catch { skill = '已連結'; } }
  const errors = res.findings.filter((f) => f.level === 'error').length, warns = res.findings.length - errors;
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
  if (json) return JSON.stringify({ framework: fw, packages: pkgs, imports: { tokens: u.tokens, styles: u.styles }, skill, components: Object.fromEntries(top(u.comps)), classes: Object.fromEntries(top(u.ly)), layouts: u.layouts, drafts: res.drafts.map((d) => d.name), errors, warnings: warns });
  const v = (p) => pkgs[p] ? `${p} ${pkgs[p]}` : `${p} 沒裝`;
  const out = [`框架：${fw}｜套件：${[fw, 'styles', 'tokens'].map(v).join('、')}${Object.values(pkgs).some((x) => !x) ? ' → npm i 補齊' : ''}`];
  out.push(`引入：token ${u.tokens ? '✓' : '✗'}、元件樣式 ${u.styles ? '✓' : '✗'}${u.tokens && u.styles ? '' : ' → npx amoebic explain imports'}`);
  out.push(`skill：${skill}`);
  const comps = top(u.comps);
  out.push(comps.length ? `已用元件（${comps.length}）：${comps.map(([c, n]) => `${c}×${n}`).join('、')}` : '已用元件：還沒有');
  const ly = top(u.ly);
  if (ly.length) out.push(`版面 class：${ly.map(([c]) => c).join('、')}`);
  if (u.layouts.length) out.push(`宣告的版型：${u.layouts.map((x) => `${loadLayouts()[x.layout]?.title || x.layout}（${x.file}）`).join('、')}`);
  if (res.drafts.length) out.push(`元件草稿：${res.drafts.map((d) => d.name).join('、')}（npx amoebic missing）`);
  out.push(`檢查：${errors || warns ? `錯誤 ${errors}、警告 ${warns} → npx amoebic check` : '✓ 沒有問題'}｜${res.files} 檔`);
  return out.join('\n');
}

// ── 元件草稿 ──────────────────────────────────────────
const cut = (t, n = 30) => (String(t).length > n ? String(t).slice(0, n) + '…' : String(t));
const kitName = (ix, q) => { const k = kitSpec(ix, q); return k ? `${ix.specs[k].title}（${k}）` : q; };

function missing(drafts) {
  if (!drafts.length) return '沒有元件草稿（amoebic-custom/*.json）';
  const ix = loadIndex();
  const out = drafts.map((d) => {
    const why = (d.considered || []).map((c) => `${kitSpec(ix, c.use) || c.use}（${cut(c.reason, 20)}）`).join('、');
    const state = d.errors ? `草稿有 ${d.errors} 個錯誤 → npx amoebic check` : `用在 ${d.uses} 處`;
    return `${d.title || d.name}（${d.name}）：${cut(d.use || '')}｜考慮過 ${why || '（沒寫）'}｜${state}｜${d.file}`;
  });
  out.push(`共 ${drafts.length} 個元件草稿。回報給使用者確認；使用者同意後才 npx amoebic missing --issue <名稱> 產生 issue 內文。`);
  return out.join('\n');
}

// issue 內文：只用草稿欄位（公開 repo，不放路徑、專案名稱）
function issue(d) {
  const ix = loadIndex();
  const out = [`標題：[元件需求] ${d.title}（${d.name}）`, '', '## 用途', d.use + (d.description ? `\n${d.description}` : ''), '', '## 為什麼現有元件不適合'];
  for (const c of d.considered) out.push(`- ${kitName(ix, c.use)}：${c.reason}`);
  out.push('', '## 結構');
  for (const p of d.parts) {
    const cls = Object.entries(p.classes || {}).map(([k, v]) => `${k}（${v}）`).join('、');
    const attrs = Object.entries(p.attrs || {}).map(([k, r]) => `${k}${r.values ? `="${r.values.join('|')}"` : ''}${r.required ? '（必填）' : ''}`).join('、');
    out.push(`- ${p.name} \`${p.selector}\`（<${p.element}>）${cls ? `：class ${cls}` : ''}${attrs ? `；屬性 ${attrs}` : ''}${p.label ? `；讀屏名稱：${p.label}` : ''}`);
  }
  if (d.states?.length) { out.push('', '## 狀態'); for (const x of d.states) out.push(`- ${x.name}：${x.mark}${x.description ? `（${x.description}）` : ''}`); }
  if (d.keyboard?.length) { out.push('', '## 鍵盤'); for (const k of d.keyboard) out.push(`- ${k.keys}：${k.action}`); }
  out.push('', '---', '送出前確認內文沒有專案名稱、客戶或個人資料。');
  return out.join('\n');
}

try {
  if (cmd === 'missing') {
    const name = flags.has('--issue') ? args[0] : null;
    const res = check({ target: (name ? args[1] : args[0]) || '.' });
    if (!name) console.log(missing(res.drafts));
    else {
      const d = res.drafts.find((x) => x.name === name);
      if (!d) { console.error(`amoebic：找不到元件草稿「${name}」（${res.drafts.map((x) => x.name).join('、') || '沒有草稿'}）`); process.exitCode = 1; }
      else if (d.errors) { console.error(`amoebic：草稿「${name}」有 ${d.errors} 個錯誤，先修好（npx amoebic check）`); process.exitCode = 1; }
      else console.log(issue(d));
    }
  } else if (cmd === 'check') {
    const res = check({ target: args[0] || '.', changed: flags.has('--changed'), fix: flags.has('--fix'), unused: flags.has('--report-unused-ignores') });
    if (flags.has('--json')) console.log(JSON.stringify({ files: res.files, ms: Math.round(res.ms), fixed: res.fixed, findings: res.findings.map((f) => ({ file: f.file.rel, line: f.line, rule: f.rule, level: f.level, message: f.msg, fixable: !!f.fix })) }));
    else console.log(format(res));
    process.exitCode = res.findings.some((f) => f.level === 'error') ? 2 : 0;
  } else if (cmd === 'layout') {
    const res = layout({ target: args[0] || '.' });
    if (flags.has('--json')) console.log(JSON.stringify({ ms: Math.round(res.ms), pages: res.pages.map(({ debug, ...p }) => p) }));
    else console.log(formatLayout(res, { review: flags.has('--review') }));
  } else if (cmd === 'measure') {
    // --widths 1440,390 或 --widths=1440,390
    const wi = rest.findIndex((x) => x.startsWith('--widths'));
    const wv = wi < 0 ? '' : rest[wi].includes('=') ? rest[wi].split('=')[1] : rest[wi + 1] || '';
    const widths = wv ? wv.split(',').map(Number).filter((x) => x > 0) : WIDTHS;
    const urls = args.filter((x) => x !== wv);
    if (!urls.length) { console.error('amoebic：用法 npx amoebic measure <網址…>（例：http://localhost:4200/cases）'); process.exitCode = 1; }
    else {
      const res = await measure({ urls, widths, layouts: loadLayouts() });
      if (flags.has('--json')) console.log(JSON.stringify(res));
      else console.log(formatMeasure(res));
      process.exitCode = flags.has('--strict') && res.pages.some((p) => p.findings.length) ? 2 : 0;
    }
  } else if (cmd === 'info') {
    console.log(info(args[0] || '.', flags.has('--json')));
  } else if (cmd === 'explain') {
    console.log(explain(args[0]));
  } else {
    console.log(HELP);
    process.exitCode = cmd && cmd !== 'help' && cmd !== '--help' ? 1 : 0;
  }
} catch (e) {
  console.error('amoebic：' + e.message);
  process.exitCode = 1;
}
