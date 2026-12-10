// 輕量解析：只取檢查需要的資訊（標籤、屬性、樣式宣告、import），不建完整語法樹，不需要任何相依套件。
// 支援 TSX／JSX、Vue SFC、Angular（.html 與 template: 字串）、CSS／SCSS／Less。

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const JSX_BEFORE = new Set(['(', ',', '=', '?', ':', '{', '}', '[', '>', '&', '|', ';', '']);

/** 位移 → 行號（1 起算） */
export function lineOf(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  return (at) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= at) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
}

const blank = (s) => s.replace(/[^\n]/g, ' ');

/** 把註解換成空白（保留換行與位移）。kind：js | html | css | scss */
export function mask(text, kind) {
  if (kind === 'html') return text.replace(/<!--[\s\S]*?-->/g, blank);
  let out = '', i = 0, q = '';
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (q) {
      out += c;
      if (c === '\\') { out += text[i + 1] ?? ''; i += 2; continue; }
      if (c === q || (c === '\n' && q !== '`')) q = '';
      i++; continue;
    }
    if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2), stop = end < 0 ? n : end + 2;
      out += blank(text.slice(i, stop)); i = stop; continue;
    }
    if (c === '/' && text[i + 1] === '/' && kind !== 'css' && text[i - 1] !== ':') {
      let stop = text.indexOf('\n', i); if (stop < 0) stop = n;
      out += blank(text.slice(i, stop)); i = stop; continue;
    }
    if (c === '"' || c === "'" || (c === '`' && kind === 'js')) q = c;
    out += c; i++;
  }
  return out;
}

/** 例外註解：// amoebic-ignore <規則>[,<規則>]: 原因（同一行與下一行有效）；amoebic-ignore-file 整個檔案有效 */
export function ignores(text, line) {
  const out = [];
  for (const m of text.matchAll(/amoebic-ignore(-file)?[ \t]+([\w*,-]+)[ \t]*(?::[ \t]*((?:(?!\*\/|-->)[^\n}])*))?/g)) {
    out.push({ file: !!m[1], rules: m[2].split(','), reason: (m[3] || '').trim(), line: line(m.index), used: false });
  }
  return out;
}

/** 找對應的右大括號（略過字串）；找不到回 -1 */
function closeBrace(text, i) {
  let depth = 0, q = '';
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (q) { if (c === '\\') j++; else if (c === q) q = ''; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return j;
  }
  return -1;
}

const staticJs = (v) => { const m = v.trim().match(/^(['"`])([^'"`$]*)\1$/); return m ? m[2] : undefined; };

/** 解析一個開始標籤的屬性；失敗回 null */
function attrsAt(text, j, jsx) {
  const attrs = [];
  let spread = false;
  const n = text.length;
  while (j < n) {
    while (j < n && /\s/.test(text[j])) j++;
    if (text[j] === '>') return { attrs, spread, end: j + 1, self: false };
    if (text[j] === '/' && text[j + 1] === '>') return { attrs, spread, end: j + 2, self: true };
    if (jsx && text[j] === '{') {
      const e = closeBrace(text, j); if (e < 0) return null;
      if (/^\{\s*\.\.\./.test(text.slice(j, e))) spread = true;
      j = e + 1; continue;
    }
    const nm = /^[^\s=>/"'{}]+/.exec(text.slice(j, j + 200));
    if (!nm) return null;
    const name = nm[0], at = j;
    j += name.length;
    let k = j; while (k < n && /\s/.test(text[k])) k++;
    let value = '', isStatic = true, vs = -1;
    if (text[k] === '=') {
      k++; while (k < n && /\s/.test(text[k])) k++;
      const q = text[k];
      if (q === '"' || q === "'") {
        const e = text.indexOf(q, k + 1); if (e < 0) return null;
        value = text.slice(k + 1, e); vs = k + 1; j = e + 1;
      } else if (jsx && q === '{') {
        const e = closeBrace(text, k); if (e < 0) return null;
        value = text.slice(k + 1, e); vs = k + 1; j = e + 1;
        const s = staticJs(value); if (s === undefined) isStatic = false; else value = s;
      } else {
        const m = /^[^\s>]+/.exec(text.slice(k)); if (!m) return null;
        value = m[0]; vs = k; j = k + m[0].length;
      }
    }
    attrs.push({ raw: name, value, isStatic, at, vs });
  }
  return null;
}

/** 屬性名稱正規化：Vue 的 :x、v-bind:x，Angular 的 [x]、[attr.x]、[(x)] 都視為綁定 x */
function normalize(a, el) {
  let name = a.raw, bound = !a.isStatic, kind = 'attr';
  if (name === 'className') name = 'class';
  else if (name === 'tabIndex') name = 'tabindex';
  else if (name === 'htmlFor') name = 'for';
  if (name === 'v-bind' || name === 'v-bind.prop') { el.spread = true; return; }
  if (name === 'v-for' || name === '*ngFor') el.loop = true;   // 由資料重複產生
  if (/^(@|v-on:|\(|\*|#|v-(?!bind|html)|let-)/.test(name)) return;   // 事件、結構指令、插槽、範本變數
  let m;
  if ((m = name.match(/^(?::|v-bind:)(.+)$/))) { name = m[1]; bound = true; }
  else if ((m = name.match(/^\[\(?(?:attr\.)?([^\]()]+)\)?\]$/))) { name = m[1]; bound = true; }
  if (name.startsWith('class.')) { el.clsDyn = true; return; }
  if (name === 'ngClass') { el.clsDyn = true; return; }
  if (name === 'class' && bound) {
    el.clsDyn = true; kind = 'dyn';
    for (const s of a.value.matchAll(/(['"`])([^'"`]*)\1/g)) el.maybe.push(...s[2].split(/\s+/).filter(Boolean));   // 變數 class 裡看得到的字串
  }
  if (name === 'class' && !bound) el.cls.push(...a.value.split(/\s+/).filter(Boolean));
  if (kind === 'dyn') return;
  el.a[name] = { v: bound ? undefined : a.value, bound, vs: a.vs, x: bound ? a.value : undefined, raw: a.raw };
}

/** 掃描標記，回傳元素陣列（含 parent、kids、hasText）。mode：jsx | html */
export function markup(text, mode, base = 0) {
  const jsx = mode === 'jsx';
  const root = { tag: '#root', kids: [], parent: null };
  const stack = [root], all = [];
  const n = text.length;
  let i = 0, prev = '';
  while (i < n) {
    const c = text[i];
    if (c === '<') {
      if (!jsx && text.startsWith('<!--', i)) { const e = text.indexOf('-->', i); i = e < 0 ? n : e + 3; continue; }
      if (text[i + 1] === '/') {
        const m = /^<\/\s*([\w.:-]*)\s*>/.exec(text.slice(i, i + 120));
        if (m) {
          const name = m[1];
          for (let k = stack.length - 1; k > 0; k--) if (stack[k].tag === name) { stack.length = k; break; }
          i += m[0].length; prev = '>'; continue;
        }
      }
      const m = /^<([A-Za-z][\w.:-]*)/.exec(text.slice(i, i + 120));
      // JSX 子元素文字後面接標籤：<label>客戶<input /></label>（文字是非 ASCII 時才算，避免把 a<b 當標籤）
      const afterText = jsx && stack.length > 1 && prev.charCodeAt(0) > 127;
      if (m && (!jsx || afterText || JSX_BEFORE.has(prev) || /(^|[^\w$])(return|yield|default)\s*$/.test(text.slice(Math.max(0, i - 12), i)))) {
        const r = attrsAt(text, i + m[0].length, jsx);
        if (r) {
          const parent = stack[stack.length - 1];
          const el = { tag: m[1], at: base + i, end: base + r.end, a: {}, cls: [], maybe: [], clsDyn: false, spread: r.spread, kids: [], parent, hasText: false };
          for (const a of r.attrs) normalize({ ...a, at: base + a.at, vs: a.vs < 0 ? -1 : base + a.vs }, el);
          parent.kids.push(el); all.push(el);
          const lower = m[1].toLowerCase();
          if (!jsx && RAW.has(lower) && !r.self) {
            const e = text.toLowerCase().indexOf('</' + lower, r.end); i = e < 0 ? n : e; prev = '>'; continue;
          }
          if (!r.self && !(!jsx && VOID.has(lower))) stack.push(el);
          i = r.end; prev = '>'; continue;
        }
      }
      if (jsx && text[i + 1] === '>' && JSX_BEFORE.has(prev)) {   // <> 片段
        const el = { tag: '', at: base + i, a: {}, cls: [], maybe: [], kids: [], parent: stack[stack.length - 1], hasText: false };
        stack[stack.length - 1].kids.push(el); stack.push(el); i += 2; prev = '>'; continue;
      }
    }
    if (!/\s/.test(c)) {
      if (stack.length > 1) stack[stack.length - 1].hasText = true;
      prev = c;
    }
    i++;
  }
  return all;
}

/** 解析 CSS／SCSS：回傳規則 [{ sel, at, decls: [{ prop, value, vs, at }] }]；at 為絕對位移 */
export function css(text, base = 0) {
  const rules = [];
  const stack = [{ sel: '', decls: null }];
  let start = 0;
  const flush = (end) => {
    const top = stack[stack.length - 1];
    const raw = text.slice(start, end);
    const m = /^(\s*)([-\w]+)\s*:\s*([\s\S]*?)\s*$/.exec(raw);
    if (m && top.decls) {
      const vOff = start + raw.indexOf(':', m[1].length + m[2].length) + 1;
      const lead = text.slice(vOff).match(/^\s*/)[0].length;
      top.decls.push({ prop: m[2].toLowerCase(), value: m[3].replace(/\s*!important$/, ''), vs: base + vOff + lead, at: base + start + m[1].length });
    }
  };
  let q = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '{') {
      if (text[i - 1] === '#') { const e = closeBrace(text, i); if (e > 0) { i = e; continue; } }   // SCSS #{}
      const prelude = text.slice(start, i).trim();
      const parent = stack[stack.length - 1];
      const lead = text.slice(start, i).match(/^\s*/)[0].length;
      let node;
      if (prelude.startsWith('@')) {
        node = { sel: parent.sel, decls: parent.decls, keep: true };   // @media 等：沿用外層選擇器
        if (/^@(keyframes|-webkit-keyframes|font-face|property)/.test(prelude)) node = { sel: '@' + prelude, decls: [], at: base + start + lead, frames: true };
      } else {
        const sel = parent.frames ? parent.sel : combine(parent.sel, prelude);
        node = { sel, decls: [], at: base + start + lead };
      }
      if (node.decls && !node.keep) rules.push(node);
      stack.push(node); start = i + 1;
    } else if (c === ';') { flush(i); start = i + 1; }
    else if (c === '}') { flush(i); if (stack.length > 1) stack.pop(); start = i + 1; }
  }
  return rules;
}

/** 以逗號切開選擇器（略過括號內） */
export function splitSel(sel) {
  const out = []; let depth = 0, cur = '';
  for (const c of sel) {
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    if (c === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function combine(parent, child) {
  if (!parent) return child;
  const ps = splitSel(parent), cs = splitSel(child);
  return ps.flatMap((p) => cs.map((c) => (c.includes('&') ? c.replaceAll('&', p) : `${p} ${c}`))).join(', ');
}

/** 一段 style 字串（a:b;c:d）的宣告；base 為字串在檔案中的位移 */
export function styleDecls(str, base) {
  const out = []; let off = 0;
  for (const part of str.split(';')) {
    const m = /^(\s*)([-\w]+)\s*:\s*(.*?)\s*$/.exec(part);
    if (m) {
      const vOff = off + part.indexOf(':') + 1;
      out.push({ prop: m[2].toLowerCase(), value: m[3], vs: base + vOff + part.slice(part.indexOf(':') + 1).match(/^\s*/)[0].length, at: base + off });
    }
    off += part.length + 1;
  }
  return out;
}

/** 樣式物件（JSX style={{ }}、Vue :style="{ }"）裡的字串與數字值 */
export function styleObject(str, base) {
  const out = [];
  for (const m of str.matchAll(/([A-Za-z-]+|'[^']+'|"[^"]+")\s*:\s*(?:(['"])([^'"]*)\2|(\d+(?:\.\d+)?)(?=\s*[,}]|\s*$))/g)) {
    const prop = m[1].replace(/['"]/g, '').replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    const quoted = m[3] !== undefined;
    const value = quoted ? m[3] : m[4] + 'px';
    const vs = base + m.index + m[0].length - (quoted ? m[3].length + 1 : m[4].length);
    out.push({ prop, value, vs, at: base + m.index, quote: quoted ? m[2] : '', raw: quoted ? m[3] : m[4] });
  }
  return out;
}

/** import 來源：JS import／require、CSS @import */
export function imports(text) {
  const out = [];
  for (const m of text.matchAll(/(?:^|[\s;])import\s+(?:([^'";]*?)\s+from\s+)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|@import\s+(?:url\()?\s*['"]?([^'")\s;]+)/g)) {
    const spec = m[2] || m[3] || m[4];
    const names = {};
    const brace = m[1] && m[1].match(/\{([\s\S]*)\}/);
    if (brace) for (const x of brace[1].split(',')) { const [orig, local] = x.replace(/^\s*type\s+/, '').trim().split(/\s+as\s+/); if (orig && !/^type\s/.test(x.trim())) names[(local || orig).trim()] = orig.trim(); }
    out.push({ spec, names, at: m.index + (m[0].length - m[0].trimStart().length) });
  }
  return out;
}
