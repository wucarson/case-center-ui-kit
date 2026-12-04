#!/usr/bin/env node
// Amoebic UI 專案檢查
//   npx amoebic check [路徑] [--changed] [--fix] [--json] [--report-unused-ignores]
//   npx amoebic explain <規則或元件>
// 結束代碼：0 沒有錯誤、1 無法執行、2 有錯誤
import { RULES, check, format, loadIndex } from '../check/index.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith('--')));
const args = rest.filter((a) => !a.startsWith('--'));

const HELP = `用法：
  npx amoebic check [路徑]       檢查專案（預設目前資料夾）
    --changed                    只列 git 有改動的檔案
    --fix                        自動換掉「完全等於 token」的寫死值
    --json                       JSON 輸出
    --report-unused-ignores      列出沒擋到問題的例外註解
  npx amoebic explain <名稱>     規則（${RULES.map((r) => r.name).join('、')}）或元件（Switch、ccSwitch、switch、開關）的重點說明`;

function explain(q) {
  if (!q) return HELP;
  const rule = RULES.find((r) => r.name === q);
  if (rule) return [`${rule.name}（${rule.level === 'error' ? '錯誤' : '警告'}）`, ...rule.explain, `例外：// amoebic-ignore ${rule.name}: 原因`].join('\n');
  const ix = loadIndex();
  const k = q.replace(/^</, '').replace(/>$/, '').replace(/^\[|\]$/g, '');
  const low = k.toLowerCase();
  const spec = Object.keys(ix.specs).find((s) => s === low || ix.specs[s].title === k
    || ['react', 'vue'].some((fw) => ix.names[s][fw].some((n) => n.toLowerCase() === low))
    || ix.names[s].angular.some((n) => n.toLowerCase().includes(low.startsWith('cc') ? low : 'cc' + low)));
  if (!spec) return `找不到「${q}」。規則：${RULES.map((r) => r.name).join('、')}；元件：${Object.keys(ix.specs).join('、')}`;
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

try {
  if (cmd === 'check') {
    const res = check({ target: args[0] || '.', changed: flags.has('--changed'), fix: flags.has('--fix'), unused: flags.has('--report-unused-ignores') });
    if (flags.has('--json')) console.log(JSON.stringify({ files: res.files, ms: Math.round(res.ms), fixed: res.fixed, findings: res.findings.map((f) => ({ file: f.file.rel, line: f.line, rule: f.rule, level: f.level, message: f.msg, fixable: !!f.fix })) }));
    else console.log(format(res));
    process.exitCode = res.findings.some((f) => f.level === 'error') ? 2 : 0;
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
