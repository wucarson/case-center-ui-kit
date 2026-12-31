/**
 * 規格頁有沒有照規範（docs/spec-page.md）：每個元件都要有 PKG_SPEC 資料，才會用新版面。
 * 還沒改的列在 PENDING；新元件不可加進去，改好一個就刪一個。
 * 用法：node tools/spec-pages.mjs（不用建置）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 舊版面，等分批改（只能變少）
const PENDING = `
data-table list-item tree data-list stat-row stat-trend odometer countdown segmented-bar heat-table heatmap mark kbd weather expand
bar-chart pie-chart line-chart stacked-chart sparkline gauge meter chart-choice power-flow
shell list-page detail-page form-page dashboard error-page blocks card-sections splitter scroll-area divider
`.trim().split(/\s+/);
const MAX = 35;   // PENDING 的上限；改好幾個就調低幾個

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(process.env.SPEC_HTML || path.join(root, 'index.html'), 'utf8');
const read = (name, re) => { const m = html.match(re); if (!m) { console.error(`index.html 找不到 ${name}`); process.exit(1); } return new Function(`return ${m[1]}`)(); };
const slug = read('SLUG', /const SLUG = (\{.*?\});/), cat = read('CAT', /const CAT = (\{.*?\});/), spec = read('PKG_SPEC', /const PKG_SPEC = \/\*pkg-spec\*\/([\s\S]*?)\/\*end\*\//);
const ids = [...new Set([...Object.values(cat).flat(), ...Object.keys(slug)])], errs = [], alias = new Map();

for (const id of ids) {
  const s = slug[id] || id, k = spec[id];
  if (!slug[id]) errs.push(`${id}：SLUG 沒有英文名`);
  if (!k) { if (!PENDING.includes(s)) errs.push(`${s}：規格頁沒有照新版面，請補 PKG_SPEC（做法見 docs/spec-page.md）`); continue; }
  if (PENDING.includes(s)) errs.push(`${s}：已經改好，請從 PENDING 刪掉並調低 MAX`);
  for (const f of ['use', 'names', 'val', 'code', 'api']) if (!k[f]) errs.push(`${s}：PKG_SPEC 少了 ${f}`);
  const zh = (k.names || []).filter((n) => /[一-龥]/.test(n));
  if (k.names && (zh.length !== 2 || k.names.length !== 3)) errs.push(`${s}：別名要兩個中文、一個英文（${k.names.join('、')}）`);
  for (const n of k.names || []) { if (alias.has(n)) errs.push(`${s}：別名「${n}」和 ${alias.get(n)} 重複`); alias.set(n, s); }
  if (!k.val || !k.code) continue;
  if (k.val.length !== k.code.length || k.tip && k.tip.length !== k.val.length) errs.push(`${s}：val、code、tip 的數量要一樣（${k.val.length}、${k.code.length}、${k.tip?.length ?? 0}）`);
  k.code.forEach((c, i) => { if (c && !['react', 'vue', 'ng'].every((fw) => c[fw])) errs.push(`${s}：第 ${i + 1} 個樣式少了某個框架的範例`); });
  const v = k.val.filter(Boolean);
  if (new Set(v).size !== v.length) errs.push(`${s}：標籤後的英文值重複；沒有對應的值就留空`);
}
for (const s of PENDING) if (!Object.values(slug).includes(s)) errs.push(`${s}：PENDING 裡的元件不存在`);
if (PENDING.length > MAX) errs.push(`PENDING 有 ${PENDING.length} 個，超過上限 ${MAX}：新元件要直接用新版面`);

if (errs.length) { console.error(errs.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
console.log(`✓ 規格頁照規範：${ids.length - PENDING.length} 個；還是舊版面：${PENDING.length} 個\n  ${PENDING.join('、')}`);
