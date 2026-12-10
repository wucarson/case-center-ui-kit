// 下載包的外觀：@wucarson/amoebic-styles/appearance.json 寫 locked: true 時，專案不能改 token、風格屬性、套件樣式檔
// 一般 npm 安裝沒有這個檔，這條規則不會啟用（照舊可以改 token 換主題）
import { mask, splitSel } from '../parse.mjs';
import { colorsIn, compounds } from '../util.mjs';

const TOKENISH = /^--(color|radius|space|text|shadow|font|state|control|duration|ease|press)-/;
const ROOT = /^(?::root|html|body)(?![\w-])|^\[data-(?:theme|ui)\b/;
const LOOK_ATTR = /^data-(ui|density|tabs|ic|cues)$/;
const AGAIN = '要換外觀回元件牆調好再下載';

/** 值去掉 var(...) 後還有沒有寫死的色碼或數值 */
function literal(v) {
  let s = v, prev;
  do { prev = s; s = s.replace(/var\([^()]*(?:\([^()]*\)[^()]*)*\)/g, ''); } while (s !== prev);
  return /\d/.test(s) || colorsIn(s, true).length > 0;
}
const isRoot = (sel) => !!sel && splitSel(sel).some((alt) => compounds(alt).length === 1 && ROOT.test(alt.trim()));
const kebab = (k) => 'data-' + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

export default {
  name: 'appearance',
  level: 'error',
  explain: [
    '只在下載包啟用（node_modules/@wucarson/amoebic-styles/appearance.json 寫 locked: true）：外觀已在元件牆調好，專案不能改。',
    '抓：在 :root／html／body 或用寫死的值重新定義套件的 token（--color-*、--radius-*、--state-*…）；setProperty(\'--token\')；改 data-ui 等風格屬性；<html> 少了下載時的風格屬性；改過套件的 tokens.css、components.css。',
    `修：刪掉改外觀的那行；${AGAIN}。`,
    '不抓：只用 var() 的局部覆寫（.danger-zone { --state-checked: var(--color-danger) }）、專案自己新增的變數。',
  ],
  /** 單一檔案：變數定義、JS 改變數或風格屬性、<html> 與風格屬性（可快取） */
  facts(m) {
    const defs = [], writes = [], els = [];
    for (const d of m.decls) if (TOKENISH.test(d.prop)) defs.push([d.prop, d.value, isRoot(d.sel) ? 1 : 0, m.line(d.at)]);
    if (!/\.(css|scss|less)$/.test(m.rel) && /setProperty|Attribute\(|dataset/.test(m.text)) {
      const js = mask(m.text, 'js');
      for (const x of js.matchAll(/\.setProperty\(\s*(['"`])([^'"`]*)\1/g)) writes.push(['prop', x[2], null, m.line(x.index)]);
      // 名稱 x[3]；setAttribute 的固定值 x[5]（值是變數時為 null）
      for (const x of js.matchAll(/\.(setAttribute|removeAttribute|toggleAttribute)\(\s*(['"`])([^'"`]*)\2\s*(?:,\s*(['"`])([^'"`]*)\4\s*\))?/g)) {
        if (!LOOK_ATTR.test(x[3])) continue;
        writes.push(['attr', x[3], x[1] === 'setAttribute' && x[5] !== undefined && !/\$\{/.test(x[5]) ? x[5] : null, m.line(x.index)]);
      }
      for (const x of js.matchAll(/\.dataset(?:\.(\w+)|\[\s*['"](\w+)['"]\s*\])\s*=(?!=)\s*(?:(['"])([^'"]*)\3\s*[;\n)]|)/g)) {
        const name = kebab(x[1] || x[2]);
        if (LOOK_ATTR.test(name)) writes.push(['attr', name, x[4] ?? null, m.line(x.index)]);
      }
    }
    for (const el of m.els) {
      const look = Object.keys(el.a).filter((k) => LOOK_ATTR.test(k));
      if (el.tag.toLowerCase() !== 'html' && !look.length) continue;
      els.push([el.tag.toLowerCase(), m.line(el.at), Object.fromEntries(look.map((k) => [k, el.a[k].bound ? null : el.a[k].v ?? '']))]);
    }
    return defs.length || writes.length || els.length ? { defs, writes, els } : null;
  },
  /** 專案層：有鎖定檔才檢查 */
  project(p, report) {
    const { lock, tokens, tampered, lockFile } = p.theme;
    if (!lock) return;
    const file = (f) => ({ rel: p.rel(f), ign: [], show: true });
    if (lock.bad) { report(file(lockFile), 1, `appearance.json 看不懂 → 還原；${AGAIN}`); return; }
    for (const t of tampered) report(file(t.file), 1, `下載包的 ${t.name} 被改過 → 還原；${AGAIN}`);
    const attrs = lock.attributes || {};
    const pub = (name) => name in tokens;

    for (const f of p.files) {
      const L = f.facts.look;
      if (!L) continue;
      for (const [name, v, root, line] of L.defs) {
        if (pub(name) && (root || literal(v))) report(f, line, `改了下載的外觀：${name} → 刪掉；${AGAIN}`);
      }
      for (const [kind, name, v, line] of L.writes) {
        if (kind === 'prop' && pub(name)) report(f, line, `改了下載的外觀：setProperty('${name}') → 刪掉；${AGAIN}`);
        if (kind === 'attr' && name in attrs && v !== attrs[name]) report(f, line, `改了下載的風格：${name} → 固定 ${name}="${attrs[name]}"；${AGAIN}`);
      }
      for (const [tag, line, a] of L.els) {
        if (tag === 'html') {

          const miss = Object.entries(attrs).filter(([k, v]) => a[k] !== v);
          if (miss.length) report(f, line, `<html> 要有 ${miss.map(([k, v]) => `${k}="${v}"`).join(' ')}（下載時的風格）`);
          continue;
        }
        for (const [k, v] of Object.entries(a)) if (k in attrs && v !== attrs[k]) report(f, line, `${k}="${v ?? '…'}" 改了下載的風格 → 刪掉；${AGAIN}`);
      }
    }

  },
};
