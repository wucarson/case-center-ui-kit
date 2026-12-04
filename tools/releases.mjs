// 從各套件的 CHANGELOG.md 合併出 releases.json（展示牆頂部的版本號與更新紀錄讀這個檔）。
// 每版只取各條目的第一行，依「；」拆成重點；不同套件寫法相同的合併成一條；
// 三個框架同一主題寫法不同（各自的語法）時，只留「：」前的主題。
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
    const topics = byVer.get(ver) || new Map();
    byVer.set(ver, topics);
    for (const [, line] of body.matchAll(/^- (.+)$/gm)) {
      // 拆成重點：沒有「：」主題的句子接回前一句（前一句有主題時，是它的補充說明）
      const clauses = [];
      for (let c of line.replace(/^[0-9a-f]{7}: /, '').split('；')) {
        c = c.trim().replace(/。$/, '');
        if (!c || SKIP.test(c)) continue;
        if (!c.includes('：') && clauses.at(-1)?.includes('：')) clauses[clauses.length - 1] += '；' + c;
        else clauses.push(c);
      }
      for (const clause of clauses) {
        const i = clause.indexOf('：');
        const topic = i > 0 ? clause.slice(0, i) : clause;
        const t = topics.get(topic) || { text: clause, bodies: new Set() };
        t.bodies.add(clause);
        topics.set(topic, t);
      }
    }
  }
}

const num = (v) => v.split('.').reduce((a, n) => a * 1000 + Number(n), 0);
const releases = [...byVer]
  .sort(([a], [b]) => num(b) - num(a))
  .map(([version, topics]) => ({
    version,
    date: old[version] || gitDate(version) || today(),
    items: [...topics].map(([topic, t]) => (t.bodies.size > 1 ? topic : t.text)),
  }))
  .filter((r) => r.items.length);

fs.writeFileSync(file, JSON.stringify(releases, null, 2) + '\n');
console.log('已產生 releases.json（' + releases.length + ' 個版本，最新 ' + releases[0].version + '）');
