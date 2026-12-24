// 從各套件的 CHANGELOG.md 合併出 releases.json（展示牆頂部的版本號與更新紀錄讀這個檔）。
// 摘要由 release-summaries.json 維護；完整工程細節保留各套件該版 CHANGELOG 原文。
// items 保留既有合併格式，供舊版展示頁讀取。
// 日期：已寫過的保留；新版本用 git 裡版本號第一次出現的日期，查不到用今天。
// 用法：node tools/releases.mjs（export.mjs、build:packages 會自動執行）
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKGS = ['react', 'vue', 'angular', 'styles', 'tokens', 'core'];
const SKIP = /^(README|版本對齊|跟著 |Updated dependencies)/;   // 「跟著 styles x.y.z」只是框架套件轉述，網站上不重複列
const file = path.join(root, 'releases.json');
const summaries = JSON.parse(fs.readFileSync(path.join(root, 'release-summaries.json'), 'utf8'));
const details = new Map();

const old = {};
try { for (const r of JSON.parse(fs.readFileSync(file, 'utf8'))) old[r.version] = r.date; } catch {}

const today = () => new Date().toISOString().slice(0, 10);
const gitDate = (v) => {
  try {
    return execSync(`git log --reverse --format=%cs -S"\\"version\\": \\"${v}\\"" -- packages/react/package.json`, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n')[0].trim();
  } catch { return ''; }
};

// 版本 → 主題 → { text, bodies }
const byVer = new Map();
for (const pkg of PKGS) {
  const md = fs.readFileSync(path.join(root, 'packages', pkg, 'CHANGELOG.md'), 'utf8').replace(/\r/g, '');
  for (const [, ver, body] of md.matchAll(/^## (\d+\.\d+\.\d+)\n([\s\S]*?)(?=^## |(?![\s\S]))/gm)) {
    // 去掉依賴版號（Updated dependencies 與其下的 @wucarson/amoebic-x@版號），再去掉因此變空的段落標題
    const notes = body.replace(/^[ \t]*- (Updated dependencies.*|@wucarson\/amoebic-[a-z]+@\S+)\r?\n?/gm, '').replace(/^### [A-Za-z]+ Changes\s*(?=^### |(?![\s\S]))/gm, '').trim();
    const entries = details.get(ver) || [];
    const same = entries.find((entry) => entry.notes === notes);
    if (same) same.packages.push('@wucarson/amoebic-' + pkg);
    else if (notes) entries.push({ packages: ['@wucarson/amoebic-' + pkg], notes });
    details.set(ver, entries);
    const topics = byVer.get(ver) || new Map();
    byVer.set(ver, topics);
    for (const m of body.matchAll(/^- (.+)$/gm)) {
      const line = m[1], sec = [...body.slice(0, m.index).matchAll(/^### (Major|Minor|Patch) Changes/gm)].at(-1)?.[1] || 'Minor';   // 這行屬於哪一段
      // 拆成重點：沒有「：」主題的句子接回前一句（前一句有主題時，是它的補充說明）
      const clauses = [];
      for (let c of line.replace(/^[0-9a-f]{7}: /, '').split('；')) {
        c = c.trim().replace(/[：。]+$/, '');   // 結尾的「：」後面接的是子項目（只取第一行），留著會變成「：。」
        if (!c || SKIP.test(c)) continue;
        if (!c.includes('：') && clauses.at(-1)?.includes('：')) clauses[clauses.length - 1] += '；' + c;
        else clauses.push(c);
      }
      for (const clause of clauses) {
        const i = clause.indexOf('：');
        const topic = i > 0 ? clause.slice(0, i) : clause;
        const t = topics.get(topic) || { text: clause, bodies: new Set(), sec };
        t.bodies.add(clause);
        topics.set(topic, t);
      }
    }
  }
}

// 類型：breaking 需改程式（Major Changes）、new 新增、improve 改進、fix 修正。手寫的字串依開頭判斷
const kind = (text, sec) => (sec === 'Major' ? 'breaking' : /^(新增|新的)/.test(text) ? 'new' : sec === 'Patch' || /^(修正|修好|不再)/.test(text) || /(修正|不再出現)/.test(text.slice(0, 24)) ? 'fix' : 'improve');
const typed = (h) => (typeof h === 'string' ? { type: kind(h), text: h } : h);
const auto = (topics) => [...topics].map(([topic, t]) => ({ type: kind(t.text, t.sec), text: (t.bodies.size > 1 ? topic : t.text).replace(/。?$/, '。') }))
  .filter((h) => !/^@wucarson\//.test(h.text));
const num = (v) => v.split('.').reduce((a, n) => a * 1000 + Number(n), 0);
const releases = [...byVer]
  .sort(([a], [b]) => num(b) - num(a))
  .map(([version, topics]) => ({
    version,
    date: old[version] || gitDate(version) || today(),
    title: summaries[version]?.title || ([...topics.keys()][0] || '元件與工具更新').slice(0, 24),
    summary: summaries[version]?.summary || '',
    highlights: summaries[version]?.highlights ? summaries[version].highlights.map(typed) : auto(topics),
    details: details.get(version) || [],
    items: [...topics].map(([topic, t]) => (t.bodies.size > 1 ? topic : t.text)),
  }))
  .filter((r) => r.items.length);

fs.writeFileSync(file, JSON.stringify(releases, null, 2) + '\n');
console.log('已產生 releases.json（' + releases.length + ' 個版本，最新 ' + releases[0].version + '）');
