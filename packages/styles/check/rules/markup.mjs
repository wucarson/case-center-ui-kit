// 自己用套件 class 拼的結構：對照規格檔（contracts/*.json）的標籤、class、屬性、class 與 aria 同步
import { compounds } from '../util.mjs';

/** 套件 class，或專案元件草稿（amoebic-custom）的 class */
const known = (ix, c) => ix.$classes.has(c) || !!ix.$custom?.has(c);
const native = (el) => /^[a-z][a-z0-9]*$/.test(el.tag) && !el.comp;

function matchCompound(el, c) {
  if (!el || !el.cls || !native(el)) return false;
  if (c.odd) return false;
  if (c.tag && c.tag !== '*' && c.tag !== el.tag) return false;
  if (!c.cls.every((k) => el.cls.includes(k))) return false;
  if (c.not.length && (el.clsDyn || c.not.some((k) => el.cls.includes(k)))) return false;
  for (const [name, val] of c.attrs) {
    const a = el.a[name];
    if (!a || (val !== undefined && a.v !== val)) return false;
  }
  return c.cls.length > 0 || c.attrs.length > 0 || !!c.tag;
}

function matches(el, cs) {
  let k = cs.length - 1;
  if (!matchCompound(el, cs[k])) return false;
  let cur = el;
  while (k > 0) {
    const comb = cs[k].comb;
    k--;
    if (comb === '>') { cur = cur.parent; if (!matchCompound(cur, cs[k])) return false; }
    else if (comb === ' ') { do cur = cur.parent; while (cur && cur.tag !== '#root' && !matchCompound(cur, cs[k])); if (!cur || cur.tag === '#root') return false; }
    else return false;   // + ~ 不支援：視為不適用
  }
  return true;
}

export default {
  name: 'markup',
  level: 'error',
  explain: [
    '抓：自己用套件 class 拼的結構不符規格檔：標籤不對、class 不屬於該部件或不存在（例：btn-primary）、缺必要屬性、屬性值不對、.on 等 class 沒同步 aria-*、缺讀屏名稱。',
    '修：照訊息改；規格在 node_modules/@wucarson/amoebic-styles/contracts/<元件>.json 的 parts（元件草稿：amoebic-custom/<名稱>.json）。',
    '更好的做法：直接用框架元件（npx amoebic explain <元件>），結構與無障礙都由元件處理。',
    '不抓：class 是變數（:class、className={…}）時只檢查看得到的部分；屬性用展開（{...p}、v-bind="p"）時不檢查缺屬性。',
  ],
  check(m, ix, report) {
    for (const el of m.els) {
      if (!native(el) || !el.cls.length || !el.cls.some((c) => known(ix, c))) continue;
      const hit = ix.$parts.filter((p) => p.alts.some((cs) => matches(el, cs)));
      if (!hit.length) continue;
      const where = `.${hit[0].alts[0].at(-1).cls[0] || el.cls[0]}`;
      if (!hit.some((p) => p.e === el.tag)) report({ at: el.at, msg: `<${el.tag} class="${el.cls.join(' ')}"> 標籤應為 <${hit[0].e}>` });
      const allowed = new Set(hit.flatMap((p) => p.cls));
      for (const c of el.cls) {
        if (allowed.has(c) || c.startsWith('ly-top-')) continue;   // ly-top-*：標示放在頂部列哪個位置，可以加在任何元件上
        if (known(ix, c)) {
          // 屬於同一元件其他部件的 class 也可能出現在這裡（例：一個元素同時是兩個部件），只抓不屬於這個元件的
          if (!ix.$parts.some((p) => hit.some((h) => h.c === p.c) && p.cls.includes(c) && p.alts.some((cs) => matches(el, cs)))) report({ at: el.at, msg: `${where} 不能加 class「${c}」→ 可用：${[...allowed].join('、')}` });
        } else if ([...allowed].some((a) => c.startsWith(a + '-'))) report({ at: el.at, msg: `class「${c}」不存在 → 可用：${[...allowed].join('、')}` });
      }
      const attrs = {};
      for (const p of hit) for (const [k, r] of Object.entries(p.attrs)) attrs[k] = { values: r.values || attrs[k]?.values, required: r.required || attrs[k]?.required };
      for (const [k, r] of Object.entries(attrs)) {
        const a = el.a[k];
        if (!a) { if (r.required && !el.spread) report({ at: el.at, msg: `${where} 缺 ${k}${r.values ? `="${r.values[0]}"` : ''}` }); continue; }
        if (a.v !== undefined && r.values && !r.values.includes(a.v)) report({ at: el.at, msg: `${where} ${k}="${a.v}" 應為 ${r.values.join('／')}` });
      }
      if (!el.clsDyn) {
        for (const p of hit) for (const s of p.sync) {
          if (s.except) continue;
          const a = el.a[s.attr];
          if (!a || a.bound) { if (a?.bound || el.spread) continue; }
          const on = el.cls.includes(s.class), set = a?.v === s.value;
          if (on !== set) report({ at: el.at, msg: on ? `.${s.class} 要同時有 ${s.attr}="${s.value}"` : `${s.attr}="${s.value}" 要同時有 .${s.class}` });
        }
      }
      if (hit.some((p) => p.label) && !el.hasText && !el.spread && !el.a.title && !['aria-label', 'aria-labelledby'].some((k) => el.a[k])) report({ at: el.at, msg: `${where} 沒有讀屏名稱 → 加 aria-label` });
    }
  },
};
