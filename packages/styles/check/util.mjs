// 顏色、token、選擇器等規則共用的小工具

/** 色碼 → { r, g, b, a }；看不懂回 null */
export function color(s) {
  s = s.trim().toLowerCase();
  let m;
  if ((m = s.match(/^#([0-9a-f]{3,8})$/))) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? Math.round((parseInt(h.slice(6), 16) / 255) * 100) / 100 : 1 };
  }
  if ((m = s.match(/^(rgba?|hsla?)\(([^)]*)\)$/))) {
    const nums = m[2].split(/[\s,/]+/).filter(Boolean);
    if (nums.length < 3) return null;
    const val = (x, max) => (x.endsWith('%') ? (parseFloat(x) / 100) * max : parseFloat(x));
    const a = nums[3] === undefined ? 1 : Math.round(val(nums[3], 1) * 100) / 100;
    if (m[1].startsWith('rgb')) return { r: Math.round(val(nums[0], 255)), g: Math.round(val(nums[1], 255)), b: Math.round(val(nums[2], 255)), a };
    const h = parseFloat(nums[0]) / 360, sat = parseFloat(nums[1]) / 100, l = parseFloat(nums[2]) / 100;
    const f = (n) => { const k = (n + h * 12) % 12; return Math.round((l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); };
    return { r: f(0), g: f(8), b: f(4), a };
  }
  const NAMED = { white: [255, 255, 255], black: [0, 0, 0], red: [255, 0, 0], green: [0, 128, 0], blue: [0, 0, 255], gray: [128, 128, 128], grey: [128, 128, 128], orange: [255, 165, 0], yellow: [255, 255, 0], purple: [128, 0, 128], pink: [255, 192, 203] };
  if (NAMED[s]) { const [r, g, b] = NAMED[s]; return { r, g, b, a: 1 }; }
  return null;
}

const key = (c) => `${c.r},${c.g},${c.b},${c.a}`;
const dist = (a, b) => { const rm = (a.r + b.r) / 2, dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b; return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); };

/** 依 index.json 的 token 建查表 */
export function tokenTables(tokens) {
  const colors = new Map(), solid = [], radius = new Map(), shadows = new Map(), space = new Map(), font = new Map();
  // 字級：同值時優先建議內文、標籤（例：14px → --text-body，不是 --text-headline）
  const FONT_ORDER = ['body', 'label', 'caption', 'title', 'headline', 'display', 'numeric', 'heading-sm', 'heading-md', 'heading-lg'];
  for (const k of FONT_ORDER) { const v = tokens['--text-' + k]; if (v && /^\d+(\.\d+)?px$/.test(v.trim()) && !font.has(v.trim())) font.set(v.trim(), '--text-' + k); }
  for (const [name, v] of Object.entries(tokens)) {
    if (name.startsWith('--color-')) {
      const c = color(v); if (!c) continue;
      if (!colors.has(key(c))) colors.set(key(c), name);
      if (c.a === 1) solid.push({ name, c, v });
    } else if (name.startsWith('--radius-') && /^\d+px$/.test(v)) {
      if (!radius.has(v)) radius.set(v, name);
    } else if (name.startsWith('--shadow-')) shadows.set(flat(v), name);
    else if (/^--space-\d+$/.test(name) && /^\d+(\.\d+)?px$/.test(v.trim())) { if (!space.has(v.trim())) space.set(v.trim(), name); }
  }
  return {
    exact: (lit) => { const c = color(lit); return c ? colors.get(key(c)) : undefined; },
    nearest: (lit) => {
      const c = color(lit); if (!c) return undefined;
      let best; for (const t of solid) { const d = dist(c, t.c); if (!best || d < best.d) best = { ...t, d }; }
      return best;
    },
    radius: (px) => radius.get(px),
    nearRadius: (px) => { let best; for (const [v, name] of radius) { const d = Math.abs(parseFloat(v) - parseFloat(px)); if (!best || d < best.d) best = { name, v, d }; } return best; },
    shadow: (v) => shadows.get(flat(v)),
    space: scale(space),
    font: scale(font),
  };
}

/** 數值級距（間距、字級）：完全相等給 token，否則給最接近的 */
const scale = (map) => ({
  exact: (px) => map.get(px),
  near: (px) => { let best; for (const [v, name] of map) { const d = Math.abs(parseFloat(v) - parseFloat(px)); if (!best || d < best.d) best = { name, v, d }; } return best; },
  /** 只差 2px 以內、而且最接近的只有一個（不是剛好在兩個中間）：--fix 可以放心換 */
  nearOne: (px) => { const ds = [...map].map(([v, name]) => ({ name, v, d: Math.abs(parseFloat(v) - parseFloat(px)) })).sort((a, b) => a.d - b.d); return ds[0] && ds[0].d <= 2 && (!ds[1] || ds[1].d > ds[0].d) ? ds[0] : null; },
});

const flat = (v) => v.toLowerCase().replace(/\s+/g, ' ').replace(/\s*([(),/])\s*/g, '$1').trim();

/** 值裡的色碼位置（略過 var() 的備用值與 url()） */
export function colorsIn(value, named) {
  const skip = [];
  for (const m of value.matchAll(/url\(|var\(/g)) {
    let depth = 0, j = m.index + m[0].length - 1;
    for (; j < value.length; j++) { if (value[j] === '(') depth++; else if (value[j] === ')' && --depth === 0) break; }
    const from = m[0] === 'url(' ? m.index : value.indexOf(',', m.index);
    if (from >= 0 && from < j) skip.push([from, j]);
  }
  const re = named ? /#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?)\([^)]*\)|\b(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|pink)\b/g : /#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?)\([^)]*\)/g;
  return [...value.matchAll(re)].filter((m) => color(m[0]) && !skip.some(([a, b]) => m.index > a && m.index < b)).map((m) => ({ lit: m[0], at: m.index }));
}

/** 選擇器 → 複合選擇器陣列 [{ comb, tag, cls, not, attrs, odd }]；odd＝含 :is() 等看不懂的部分 */
export function compounds(sel) {
  const out = [];
  const re = /\s*([>+~])\s*|\s+/y;
  let i = 0, comb = ' ';
  sel = sel.trim();
  while (i < sel.length) {
    let j = i, depth = 0;
    while (j < sel.length) {
      const c = sel[j];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (!depth && /[\s>+~]/.test(c)) break;
      j++;
    }
    const text = sel.slice(i, j);
    const nots = [...text.matchAll(/:not\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/\.([\w-]+)/g)].map((x) => x[1]));
    const bare = text.replace(/:not\([^)]*\)/g, '');
    out.push({
      comb,
      tag: (bare.match(/^[a-zA-Z][\w-]*|^\*/) || [''])[0],
      cls: [...bare.replace(/\[[^\]]*\]/g, '').matchAll(/\.([\w-]+)/g)].map((m) => m[1]),
      not: nots,
      attrs: [...bare.matchAll(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g)].map((m) => [m[1], m[2]]),
      odd: /:(is|where|has|nth|host|global|deep)/.test(bare),
    });
    re.lastIndex = j;
    const m = re.exec(sel);
    if (!m) break;
    comb = m[1] || ' ';
    i = re.lastIndex;
  }
  return out;
}

/** 套件特有的 class（元件根 class，或帶連字號的部件 class），用來判斷專案樣式是否選到套件 */
export function distinctive(parts) {
  const out = new Set();
  for (const p of parts) {
    for (const alt of p.s.split(',')) {
      const cs = compounds(alt);
      if (cs.length === 1 && cs[0].cls[0]) out.add(cs[0].cls[0]);
      for (const c of cs) for (const k of c.cls) if (k.includes('-')) out.add(k);
    }
  }
  return out;
}

/** 元件在某框架的寫法：<Combo>、<div ccCombo> */
export function shown(ix, spec, fw) {
  const n = ix.names[spec]?.[fw === 'html' ? 'react' : fw]?.[0];
  if (!n) return spec;
  return n.startsWith('<') ? n : `<${n}>`;
}

/** 元素有沒有讀屏名稱 */
export const named = (el, ...extra) => ['aria-label', 'aria-labelledby', 'ariaLabel', ...extra].some((k) => el.a[k]);

/**
 * CSS 裡的 token 值：選擇器剛好是 :root 的區塊（第一次出現為準，略過後面 @media 的覆寫），
 * 再疊上 extra 選擇器的區塊（例：鎖定的 :root[data-ui="flat"]，後面的蓋前面）
 */
export function rootTokens(text, extra = []) {
  const out = {}, over = {};
  const css = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, sel, body] of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const s = sel.trim().split('\n').pop().trim().replace(/'/g, '"');
    const base = s === ':root', more = extra.includes(s);
    if (!base && !more) continue;
    for (const [, k, v] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) {
      if (base && !(k in out)) out[k] = v.trim();
      if (more) over[k] = v.trim();
    }
  }
  return Object.assign(out, over);
}

/** components.css 用到的全部 class */
export function cssClasses(text) {
  const css = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
  return new Set([...css.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]));
}
