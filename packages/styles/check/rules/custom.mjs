// 元件草稿：套件沒有的元件，專案在 amoebic-custom/<名稱>.json 寫規格（格式同 contracts/*.json，多 considered）
// 草稿本身要寫完整；寫對的草稿會加進 markup 檢查，照草稿做的結構和套件元件一樣嚴格
import { compounds } from '../util.mjs';

const STATE = new Set(['on', 'open', 'dis', 'bad']);   // 狀態 class 沿用套件慣例，不算撞名

/** 草稿用到的全部 class（classes 欄位與 selector 裡的） */
export const classesOf = (spec) => [...new Set((spec.parts || []).flatMap((p) => [
  ...Object.keys(p.classes || {}),
  ...String(p.selector || '').split(',').flatMap((s) => compounds(s).flatMap((c) => c.cls)),
]))];

/** 根部件的 class（找「用在哪裡」） */
export const rootClass = (spec) => compounds(String(spec.parts?.[0]?.selector || '').split(',')[0]).at(-1)?.cls[0];

/** 套件元件名稱 → 規格名（接受規格名、React／Vue 元件名、ccXxx） */
export function kitSpec(ix, q) {
  const low = String(q || '').toLowerCase();
  if (!low) return undefined;
  const keys = Object.keys(ix.specs), cc = low.startsWith('cc') ? low : 'cc' + low;
  const ng = (s) => ix.names[s].angular.map((n) => n.toLowerCase().replace(/^<\w+\s+|>$/g, ''));
  // 先找完全相同（segmented 不能先對到 segmented-bar），再找包含
  return keys.find((s) => s === low || ix.specs[s].title === q
    || ['react', 'vue'].some((fw) => ix.names[s][fw].some((n) => n.toLowerCase() === low))
    || ng(s).includes(cc))
    || keys.find((s) => ng(s).some((n) => n.includes(cc)));
}

/** 檢查一份草稿：回傳 [{ key, msg }]（key＝出錯的欄位，用來找行號） */
export function validate(draft, ix, kitClasses) {
  const s = draft.spec, err = (key, msg) => out.push({ key, msg }), out = [];
  if (!s) { err(null, `看不懂的 JSON（${draft.bad}）→ 修正格式`); return out; }
  for (const k of ['name', 'title', 'use']) if (!s[k] || typeof s[k] !== 'string') err(k, `缺 ${k}`);
  const same = s.name && (ix.specs[s.name] ? s.name : Object.keys(ix.specs).find((k) => ix.specs[k].title === s.title));
  if (same) err('name', `套件已有「${ix.specs[same].title}」（${same}）→ 改用套件元件；npx amoebic explain ${same}`);
  if (!Array.isArray(s.considered) || !s.considered.length) err('considered', '沒寫 considered：考慮過哪些現有元件、為什麼不適合 → 用 npx amoebic explain <元件> 確認後補上');
  else for (const c of s.considered) {
    if (!kitSpec(ix, c?.use)) err('considered', `considered 的「${c?.use}」不是套件元件 → 用 npx amoebic explain 查名稱`);
    if (!c?.reason) err('considered', `considered「${c?.use}」缺 reason（為什麼不適合）`);
  }
  if (!Array.isArray(s.parts) || !s.parts.length) err('parts', '缺 parts（結構：selector、element、classes、attrs）');
  else s.parts.forEach((p, i) => { for (const k of ['selector', 'element']) if (!p?.[k]) err('parts', `parts 第 ${i + 1} 個缺 ${k}`); });
  for (const c of classesOf(s)) if (kitClasses.has(c) && !STATE.has(c)) err('parts', `class「${c}」是套件的 → 改用專案前綴（例：x-${c}）`);
  return out;
}

export default {
  name: 'custom',
  level: 'error',
  explain: [
    '套件沒有的元件：在專案根目錄寫 amoebic-custom/<名稱>.json（格式同 contracts/*.json），照它做元件；check 會用它檢查結構、狀態同步、讀屏名稱。',
    '抓：草稿缺 name／title／use／parts；沒寫 considered（考慮過哪些現有元件、為什麼不適合）；considered 不是套件元件；用到套件的 class；與套件元件同名。',
    '修：照訊息補；class 用專案前綴（x-），狀態 class 沿用 .on .open .dis .bad。',
    '回報：npx amoebic missing 列出草稿給使用者確認；使用者同意後才 npx amoebic missing --issue <名稱> 產生 issue 內文。',
  ],
  project(p, report) {
    for (const d of p.drafts || []) {
      const file = { rel: p.rel(d.file), ign: [], show: true };
      const lines = (d.text || '').split('\n');
      const lineOf = (key) => { const i = key ? lines.findIndex((l) => l.includes(`"${key}"`)) : -1; return i < 0 ? 1 : i + 1; };
      for (const e of d.errors) report(file, lineOf(e.key), e.msg);
    }
  },
};
