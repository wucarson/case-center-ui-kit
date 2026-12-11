// 寫死的顏色、圓角、陰影、間距、字級：完全等於某個 token 時直接給 token（--fix 可自動換），相近時列出最接近的
import { color, colorsIn, tokenTables } from '../util.mjs';

const COLOR_PROPS = /^(color|background|background-color|border(-(top|right|bottom|left|block|inline))?(-color)?|outline(-color)?|fill|stroke|caret-color|accent-color|text-decoration-color|column-rule-color)$/;
const RADIUS = /^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/;
const SPACE = /^(margin|padding)(-(top|right|bottom|left|block|inline)(-(start|end))?)?$|^(gap|row-gap|column-gap)$/;

export default {
  name: 'hard-coded',
  level: 'error',
  explain: [
    '抓：專案樣式、style 屬性、樣式物件裡寫死的色碼（#hex、rgb()、hsl()、white…）、圓角 px、陰影、間距 px（margin、padding、gap）、字級 px（font-size）。',
    '間距用 var(--space-1…12)（4、8、12、16、20、24、32、40、48px）；排列優先用排列積木的 data-gap（npx amoebic explain 堆疊），字級用 var(--text-body|label|caption|title|headline|display)。',
    '修：值完全等於 token 時換成 var(--token)（npx amoebic check --fix 自動換）；間距只差 2px 以內、最接近的 token 只有一個時（例：9px → --space-2），--fix 也會換；剛好在兩個中間（10px、6px）只列出建議，確認後再換。',
    '不抓：自訂變數的定義（--color-primary: #xxx 是改主題的正規做法；下載包另由 appearance 檢查）、var() 的備用值、calc()、負值與 4px 以下的微調、rem／em／%。',
    'token 依專案實際裝的 tokens.css，加上專案自己在 :root 改的值比對。',
    '資料本身的顏色（例：使用者自選的標籤色）寫例外：/* amoebic-ignore hard-coded: 使用者自選色 */',
  ],
  /** 單一檔案：只記下寫死的值與位置（可快取）；比對 token 在專案層做，才用得到整個專案實際的 token */
  facts(m) {
    const out = [];   // [種類, 行, 字面值, 取代範圍 [start, end, 要不要加引號]]
    const at = (d, off, len) => (d.obj && !d.obj.quote ? [d.vs, d.vs + d.obj.raw.length, 1] : [d.vs + off, d.vs + off + len, 0]);
    for (const d of m.decls) {
      if (d.prop.startsWith('--')) continue;
      if (/shadow$/.test(d.prop) && d.value !== 'none' && !/^var\(/.test(d.value)) {
        out.push(['shadow', m.line(d.at), d.value, at(d, 0, d.value.length), colorsIn(d.value, false).length ? 1 : 0]);
        continue;
      }
      if (SPACE.test(d.prop) || d.prop === 'font-size') {
        if (/calc\(|var\(/.test(d.value)) continue;
        const kind = d.prop === 'font-size' ? 'font' : 'space';
        for (const x of d.value.matchAll(/(^|[\s,])(\d+(?:\.\d+)?)px\b/g)) if (kind === 'font' || parseFloat(x[2]) >= 4) { const off = x.index + x[1].length; out.push([kind, m.line(d.at), x[2] + 'px', at(d, off, x[0].length - x[1].length)]); }
        continue;
      }
      if (RADIUS.test(d.prop)) {
        for (const x of d.value.matchAll(/\b(\d+(?:\.\d+)?)px\b/g)) if (x[1] !== '0') out.push(['radius', m.line(d.at), x[1] + 'px', at(d, x.index, x[0].length)]);
        continue;
      }
      for (const c of colorsIn(d.value, COLOR_PROPS.test(d.prop))) out.push(['color', m.line(d.at), c.lit, at(d, c.at, c.lit.length)]);
    }
    return out;
  },
  /** 專案層：token＝已安裝的 tokens.css，加上專案自己在 :root／html 改的值（下載包鎖定時不算專案改的） */
  project(p, report) {
    const tokens = { ...p.theme.tokens };
    if (!p.theme.lock) for (const f of p.files) for (const [name, v, root] of f.facts.look?.defs || []) if (root && name in tokens && !/var\(/.test(v)) tokens[name] = v;   // 只算套件的 token，專案自己的變數不拿來建議
    const T = tokenTables(tokens);
    const fix = ([start, end, quote], t) => ({ start, end, text: quote ? `'var(${t})'` : `var(${t})` });
    for (const f of p.files) for (const [kind, line, lit, range, hasColor] of f.facts.lits || []) {
      if (kind === 'shadow') {
        const exact = T.shadow(lit);
        if (exact) report(f, line, `陰影 → var(${exact})`, fix(range, exact));
        else if (hasColor) report(f, line, '陰影寫死 → var(--shadow-raise|shadow|shadow-pop|inset)');
      } else if (kind === 'space' || kind === 'font') {
        const T2 = kind === 'space' ? T.space : T.font, what = kind === 'space' ? '間距' : '字級';
        const exact = T2.exact(lit);
        if (exact) report(f, line, `${what} ${lit} → var(${exact})`, fix(range, exact));
        else if (kind === 'space' && T2.nearOne(lit)) { const n = T2.nearOne(lit); report(f, line, `${what} ${lit} ≈ var(${n.name})（${n.v}，8px 規則）→ --fix 會換成 var(${n.name})`, fix(range, n.name)); }
        else { const n = T2.near(lit); if (n) report(f, line, `${what} ${lit} ≈ var(${n.name})（${n.v}）${kind === 'space' ? '；排列改用積木的 data-gap' : ''}`); }
      } else if (kind === 'radius') {
        const exact = T.radius(lit);
        if (exact) report(f, line, `${lit} → var(${exact})`, fix(range, exact));
        else { const n = T.nearRadius(lit); if (n) report(f, line, `圓角 ${lit} ≈ var(${n.name})（${n.v}）`); }
      } else {
        const exact = T.exact(lit);
        if (exact) { report(f, line, `${lit} → var(${exact})`, fix(range, exact)); continue; }
        const n = T.nearest(lit), a = color(lit).a;
        if (!n) continue;
        // 半透明：給「token 混透明」的寫法，不要拿不透明的 token 來比
        if (a < 1) report(f, line, `${lit} ≈ color-mix(in srgb, var(${n.name}) ${Math.round(a * 100)}%, transparent)`);
        else report(f, line, `${lit} ≈ var(${n.name})（${n.v}）`);
      }
    }
  },
};
