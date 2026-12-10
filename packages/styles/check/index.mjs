// npx amoebic check 的主程式：找檔案 → 解析 → 跑規則 → 套例外 → 合併輸出。純 Node，不開瀏覽器、不需建置。
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './parse.mjs';
import { compounds, cssClasses, distinctive, rootTokens } from './util.mjs';
import handMade from './rules/hand-made.mjs';
import hardCoded from './rules/hard-coded.mjs';
import classOverride from './rules/class-override.mjs';
import markup from './rules/markup.mjs';
import a11yName from './rules/a11y-name.mjs';
import pattern from './rules/pattern.mjs';
import importsRule from './rules/imports.mjs';
import appearance from './rules/appearance.mjs';
import custom, { classesOf, rootClass, validate } from './rules/custom.mjs';
import layoutCss from './rules/layout-css.mjs';

export const RULES = [handMade, hardCoded, classOverride, layoutCss, markup, a11yName, pattern, importsRule, appearance, custom];
const FILE_RULES = RULES.filter((r) => r.check);
const ENGINE = 6;   // 解析或規則改了就加一，讓快取失效
const here = path.dirname(fileURLToPath(import.meta.url));
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', '.git', '.angular', '.next', '.nuxt', '.output', '.svelte-kit', '.turbo', '.cache', '.vite', 'vendor']);
const EXT = /\.(tsx|jsx|ts|mts|js|mjs|vue|html|css|scss|less)$/;
const SKIP_FILE = /\.generated\.|\.(d\.ts|spec\.[jt]sx?|test\.[jt]sx?|stories\.[jt]sx?|min\.(js|css))$/;   // 產生的檔案不是手寫的，不檢查
const TOKEN_USE = /var\(\s*(--(?:color|space|radius|text|shadow|font|duration|ease)-[\w-]+)/g;
const TOKEN_NAME = /^--(color|space|radius|text|shadow|font|duration|ease)-/;

let IX;
export function loadIndex() {
  if (IX) return IX;
  const file = path.join(here, 'index.json');
  const ix = JSON.parse(fs.readFileSync(file, 'utf8'));
  ix.$mtime = fs.statSync(file).mtimeMs;
  ix.$distinct = distinctive(ix.parts);
  ix.$parts = ix.parts.map((p) => ({ ...p, alts: p.s.split(',').map((s) => compounds(s)) }));
  return (IX = ix);
}

// ── 外觀：專案實際裝的 tokens.css、components.css、鎖定檔（下載包才有） ──
const themes = new Map();
const mtime = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
function findUp(dir, rel) {
  for (let d = dir; ; d = path.dirname(d)) {
    const p = path.join(d, 'node_modules', rel);
    if (fs.existsSync(p)) return p;
    if (path.dirname(d) === d) return null;
  }
}
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const sha = (f) => { try { return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); } catch { return null; } };

/** 專案的外觀：{ key, tokens, classes, lock, tampered, ix }；找不到已安裝的套件時用檢查器自己所在的套件 */
export function loadTheme(dir) {
  const styles = findUp(dir, '@wucarson/amoebic-styles') || path.dirname(here);
  const tokensFile = findUp(dir, '@wucarson/amoebic-tokens/tokens.css')
    || [path.join(styles, '../amoebic-tokens/tokens.css'), path.join(styles, '../tokens/tokens.css')].find((f) => fs.existsSync(f)) || null;
  const comp = path.join(styles, 'components.css'), lockFile = path.join(styles, 'appearance.json');
  const id = [tokensFile, comp, lockFile].map((f) => `${f}@${f && mtime(f)}`).join('|');
  if (themes.has(id)) return themes.get(id);
  const ix = loadIndex();
  let lock = null;
  if (fs.existsSync(lockFile)) {
    try { lock = JSON.parse(read(lockFile)); } catch { lock = { locked: true, bad: true }; }
    if (lock?.locked !== true) lock = null;
  }
  const attrs = Object.entries(lock?.attributes || {});
  const extra = attrs.flatMap(([k, v]) => [`:root[${k}="${v}"]`, `html[${k}="${v}"]`, `[${k}="${v}"]`]);
  const compText = read(comp);
  // tokens.css 的值為準（順序也照它：同色時先列的 token 優先，例 --color-primary），沒有的再用 components.css 的內建預設值
  const tokens = rootTokens(read(tokensFile || ''), extra);
  for (const m of compText.matchAll(/var\(\s*(--[a-z]+-[\w-]+)\s*,\s*([^()]+?|[a-z]+\([^()]*\))\s*\)/g)) if (!(m[1] in tokens)) tokens[m[1]] = m[2].trim();
  const tampered = [];
  if (lock) for (const [name, want] of Object.entries(lock.sha256 || {})) {
    const f = name === 'tokens.css' ? tokensFile : path.join(styles, name);
    if (!f || sha(f) !== want) tampered.push({ name, file: f || path.join(styles, name) });
  }
  const classes = cssClasses(compText);
  const key = crypto.createHash('sha1').update(id).digest('hex').slice(0, 10);
  const theme = { key, tokens, classes, lock, tampered, lockFile, ix: Object.assign(Object.create(ix), { $classes: classes }) };
  themes.set(id, theme);
  return theme;
}

// ── 元件草稿：專案根目錄 amoebic-custom/*.json（套件沒有的元件） ──
function withDrafts(p) {
  const dir = path.join(p.dir, 'amoebic-custom'), theme = p.theme;
  let names = [];
  try { names = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort(); } catch {}
  p.drafts = names.map((f) => {
    const file = path.join(dir, f), text = read(file);
    const d = { file, text, spec: null, bad: null };
    try { d.spec = JSON.parse(text); } catch (e) { d.bad = e.message; }
    d.errors = validate(d, theme.ix, theme.classes);
    return d;
  });
  p.ix = theme.ix; p.key = theme.key;
  const ok = p.drafts.filter((d) => !d.errors.length);
  if (ok.length) {
    // 寫對的草稿加進 markup 檢查；草稿自己的 class 不算套件 class（專案可以自己寫樣式，也不算手刻）
    const parts = ok.flatMap((d) => d.spec.parts.map((x) => ({ c: d.spec.name, n: x.name, s: x.selector, e: x.element, cls: Object.keys(x.classes || {}), attrs: x.attrs || {}, sync: x.sync || [], label: !!x.label })));
    const own = new Set(ok.flatMap((d) => classesOf(d.spec)).filter((c) => !theme.classes.has(c)));
    p.ix = Object.assign(Object.create(theme.ix), {
      $parts: [...theme.ix.$parts, ...parts.map((x) => ({ ...x, alts: x.s.split(',').map((sel) => compounds(sel)) }))],
      $custom: own,
      $roots: new Map(ok.map((d) => [rootClass(d.spec), d.spec.name]).filter(([c]) => c)),
    });
  }
  if (names.length) p.key += ':' + crypto.createHash('sha1').update(names.map((f) => f + '@' + mtime(path.join(dir, f))).join('|')).digest('hex').slice(0, 8);
  return p;
}

// ── 專案（最近的 package.json） ─────────────────────────
const projects = new Map();
function projectOf(dir) {
  const seen = [];
  for (let d = dir; ; d = path.dirname(d)) {
    if (projects.has(d)) { const p = projects.get(d); for (const s of seen) projects.set(s, p); return p; }
    seen.push(d);
    const pj = path.join(d, 'package.json');
    if (fs.existsSync(pj)) {
      let deps = null;
      try { const j = JSON.parse(fs.readFileSync(pj, 'utf8')); deps = new Set(Object.keys({ ...j.dependencies, ...j.devDependencies, ...j.peerDependencies })); } catch {}
      const has = (n) => deps?.has(n);
      const fw = has('@wucarson/amoebic-angular') || has('@angular/core') ? 'angular' : has('@wucarson/amoebic-vue') || has('vue') ? 'vue' : 'react';
      const p = { dir: d, deps, fw, fwDep: ['react', 'vue', 'angular'].some((f) => has('@wucarson/amoebic-' + f)), files: [], theme: loadTheme(d) };
      withDrafts(p);
      for (const s of seen) projects.set(s, p);
      return p;
    }
    if (path.dirname(d) === d) { const p = { dir, deps: null, fw: 'react', fwDep: false, files: [], theme: loadTheme(dir), drafts: [] }; p.ix = p.theme.ix; p.key = p.theme.key; for (const s of seen) projects.set(s, p); return p; }
  }
}

// ── 建檔案模型 ─────────────────────────────────────────
const pascal = (t) => t.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

export function model(rel, text, fw0) {
  const ix = loadIndex();
  const ext = path.extname(rel).toLowerCase();
  const m = { rel, fw: fw0, text, line: P.lineOf(text), els: [], rules: [], decls: [], imports: [], htmlStrings: [] };
  const addCss = (src, base, kind) => { m.rules.push(...P.css(P.mask(src, kind), base)); };
  const addMarkup = (src, base, mode) => { m.els.push(...P.markup(src, mode, base)); };
  const strings = (js, from = 0, to = js.length, skip = []) => {
    for (const x of js.slice(from, to).matchAll(/(['"`])\s*<(?:span|b|i|em|strong|a|div|img|svg|p|br)[\s>/]/g)) {
      const at = from + x.index;
      if (!skip.some(([a, b]) => at >= a && at < b)) m.htmlStrings.push(at);
    }
  };
  if (/\.(css|scss|less)$/.test(ext)) {
    const masked = P.mask(text, ext === '.css' ? 'css' : 'scss');
    m.rules = P.css(masked);
    m.imports = P.imports(masked);
  } else if (ext === '.vue') {
    m.fw = 'vue';
    const open = /<template(\s[^>]*)?>/.exec(text), close = text.lastIndexOf('</template>');
    if (open && close > open.index) { const s = open.index + open[0].length; addMarkup(P.mask(text.slice(s, close), 'html'), s, 'html'); }
    for (const b of text.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)) addCss(b[2], b.index + b[0].indexOf('>') + 1, /lang=["']?(scss|less)/.test(b[1]) ? 'scss' : 'css');
    for (const b of text.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
      const s = b.index + b[0].indexOf('>') + 1, js = P.mask(b[1], 'js');
      m.imports.push(...P.imports(js).map((i) => ({ ...i, at: i.at + s })));
      for (const x of js.matchAll(/(['"`])\s*<(?:span|b|i|em|strong|a|div|img|svg|p|br)[\s>/]/g)) m.htmlStrings.push(s + x.index);
    }
  } else if (ext === '.html') {
    addMarkup(P.mask(text, 'html'), 0, 'html');
  } else {
    const js = P.mask(text, 'js');
    m.imports = P.imports(js);
    const jsx = /\.(tsx|jsx)$/.test(ext) || (/\.m?js$/.test(ext) && /<\/[A-Za-z]|\/>/.test(js) && /from\s+['"]react['"]/.test(js));
    const regions = [];
    if (jsx) { m.fw = 'react'; addMarkup(js, 0, 'jsx'); }
    else {
      for (const t of js.matchAll(/\b(template|styles)\s*:\s*\[?\s*`/g)) {
        const s = t.index + t[0].length;
        let e = s; while (e < js.length && !(js[e] === '`' && js[e - 1] !== '\\')) e++;
        regions.push([s - 1, e + 1]);
        if (t[1] === 'template') { m.fw = 'angular'; addMarkup(P.mask(text.slice(s, e), 'html'), s, 'html'); }
        else addCss(text.slice(s, e), s, 'css');
      }
    }
    strings(js, 0, js.length, regions);
  }
  // 元件：React／Vue 看 import；Angular 看屬性選擇器
  const pkgNames = {};
  for (const i of m.imports) if (/^@wucarson\/amoebic-(react|vue)$/.test(i.spec)) Object.assign(pkgNames, i.names);
  const ngKeys = Object.keys(ix.ng);
  for (const el of m.els) {
    if (m.fw === 'angular') {
      const k = ngKeys.find((k) => el.a[k] !== undefined && (ix.ng[k].tags.includes('*') || ix.ng[k].tags.includes(el.tag)));
      if (k) el.comp = ix.ng[k].name;
    } else if (/^[A-Z]|-/.test(el.tag)) {
      const name = pkgNames[el.tag] || pkgNames[pascal(el.tag)];
      if (name) el.comp = name;
    }
    // 樣式屬性
    const st = el.a.style;
    if (st && !st.bound && st.vs >= 0) m.decls.push(...P.styleDecls(st.v, st.vs));
    else if (st && st.x && /^\s*\{/.test(st.x)) m.decls.push(...P.styleObject(st.x, st.vs).map((d) => ({ ...d, obj: d })));
  }
  for (const r of m.rules) for (const d of r.decls) { d.sel = r.sel; m.decls.push(d); }
  // token 變數：用到哪些（第一次的位置）、自己定義了哪些
  m.tokenUses = new Map(); m.tokenDefs = new Set();
  for (const d of m.decls) {
    if (TOKEN_NAME.test(d.prop)) m.tokenDefs.add(d.prop);
    for (const u of d.value.matchAll(TOKEN_USE)) if (!m.tokenUses.has(u[1])) m.tokenUses.set(u[1], d.vs);
  }
  return m;
}

/** 分析一個檔案：回傳 { raw, facts, ign }（可快取） */
export function analyze(rel, text, fw, ix = loadTheme(process.cwd()).ix) {
  const m = model(rel, text, fw);
  const raw = [];
  for (const r of FILE_RULES) {
    r.check(m, ix, (f) => raw.push({ rule: r.name, level: r.level, line: m.line(f.at), msg: f.msg, fix: f.fix }));
  }
  const facts = { ...importsRule.facts(m), lits: hardCoded.facts(m), look: appearance.facts(m) };
  // npx amoebic info：用了哪些套件元件、版型與積木 class、宣告的版型
  facts.kit = { comps: m.els.map((el) => el.comp).filter(Boolean), ly: m.els.flatMap((el) => (el.cls || []).filter((c) => /^ly-/.test(c))), layouts: m.els.map((el) => el.a?.['data-layout']?.v).filter(Boolean) };
  // 用到哪些元件草稿（根部件的 class）：npx amoebic missing 算「用在幾處」
  if (ix.$roots) facts.drafts = m.els.flatMap((el) => { const c = [...(el.cls || []), ...(el.maybe || [])].find((k) => ix.$roots.has(k)); return c ? [ix.$roots.get(c)] : []; });
  const ign = P.ignores(text, m.line);
  return { raw, facts, ign, fw: m.fw };
}

function angularJson(text) {
  // angular.json 的 styles 陣列也算引入
  const facts = { styles: [], tokens: [], pkgs: [], uses: [], defs: [], lits: [], look: null };
  const line = P.lineOf(text);
  for (const s of text.matchAll(/"styles"\s*:\s*\[([^\]]*)\]/g)) {
    for (const x of s[1].matchAll(/"([^"]+)"/g)) {
      const at = line(s.index + s[0].indexOf(s[1]) + x.index);
      if (/^~?@wucarson\/amoebic-styles(\/components\.css)?$|node_modules\/@wucarson\/amoebic-styles\//.test(x[1])) facts.styles.push(at);
      if (/@wucarson\/amoebic-tokens\/tokens\.css$/.test(x[1])) facts.tokens.push(at);
    }
  }
  return { raw: [], facts, ign: [], fw: 'angular' };
}

// ── 找檔案 ─────────────────────────────────────────────
function walk(dir, out) {
  let list;
  try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const d of list) {
    if (d.isDirectory()) { if (!SKIP_DIRS.has(d.name) && !d.name.startsWith('.')) walk(path.join(dir, d.name), out); }
    else if ((EXT.test(d.name) && !SKIP_FILE.test(d.name)) || d.name === 'angular.json') out.push(path.join(dir, d.name));
  }
  return out;
}

// 改過與新增的檔案：只呼叫一次 git status（範圍限定在檢查的資料夾）
function changedFiles(dir) {
  let top = dir;
  while (!fs.existsSync(path.join(top, '.git'))) { const up = path.dirname(top); if (up === top) throw new Error('不是 git 專案'); top = up; }
  const out = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--', dir], { cwd: top, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const set = new Set(), items = out.split('\0');
  for (let i = 0; i < items.length; i++) {
    const it = items[i]; if (it.length < 4) continue;
    if (it[0] !== 'D' && it[1] !== 'D') set.add(path.resolve(top, it.slice(3)));
    if (it[0] === 'R' || it[0] === 'C') i++;   // 改名：下一段是舊路徑
  }
  return set;
}

// ── 主流程 ─────────────────────────────────────────────
export function check({ target = '.', changed = false, fix = false, unused = false, cwd = process.cwd() } = {}) {
  const t0 = performance.now();
  projects.clear();
  const ix = loadIndex();
  const abs = path.resolve(cwd, target);
  if (!fs.existsSync(abs)) throw new Error(`找不到 ${target}`);
  const files = fs.statSync(abs).isDirectory() ? walk(abs, []) : [abs];
  let only = null;
  if (changed) { try { only = changedFiles(fs.statSync(abs).isDirectory() ? abs : path.dirname(abs)); } catch { only = null; } }

  // 快取：node_modules/.cache/amoebic
  const home = projectOf(fs.statSync(abs).isDirectory() ? abs : path.dirname(abs)).dir;
  const cacheDir = path.join(home, 'node_modules', '.cache', 'amoebic');
  const cacheFile = path.join(cacheDir, 'check.json');
  const src = Math.max(...[here, path.join(here, 'rules')].flatMap((d) => fs.readdirSync(d).map((f) => fs.statSync(path.join(d, f)).mtimeMs)));
  const key = `${ENGINE}:${ix.version}:${ix.$mtime}:${src}`;
  let cache = { key, files: {} };
  try { const c = JSON.parse(fs.readFileSync(cacheFile, 'utf8')); if (c.key === key) cache = c; } catch {}
  const next = { key, files: {} };

  const rel = (f) => path.relative(cwd, f).split(path.sep).join('/') || path.basename(f);
  const results = [];
  for (const f of files) {
    const st = fs.statSync(f);
    if (st.size > 512 * 1024) continue;
    const proj = projectOf(path.dirname(f));
    const id = path.relative(home, f);
    let r = cache.files[id];
    if (!r || r.m !== st.mtimeMs || r.s !== st.size || r.p !== proj.fw || r.t !== proj.key) {
      const text = fs.readFileSync(f, 'utf8');
      r = { m: st.mtimeMs, s: st.size, p: proj.fw, t: proj.key, ...(path.basename(f) === 'angular.json' ? angularJson(text) : analyze(rel(f), text, proj.fw, proj.ix)) };
    }
    next.files[id] = r;
    const entry = { abs: f, rel: rel(f), ...r, proj, show: !only || only.has(f) };
    proj.files.includes(entry) || proj.files.push(entry);
    results.push(entry);
  }

  // 專案層：引入、寫死的值（要用整個專案的 token）、鎖定的外觀
  const findings = [];
  const add = (file, f) => findings.push({ file, ...f });
  for (const e of results) for (const f of e.raw) add(e, f);
  for (const p of new Set(results.map((e) => e.proj))) {
    const pkgFile = { rel: rel(path.join(p.dir, 'package.json')), ign: [], show: true };
    importsRule.project({ ...p, pkgFile }, (file, line, msg) => add(file, { rule: 'imports', level: 'error', line, msg }));
    for (const r of [hardCoded, appearance, custom]) r.project({ ...p, pkgFile, rel }, (file, line, msg, fix) => add(file, { rule: r.name, level: r.level, line, msg, fix }));
  }

  // 例外註解
  const RULE_NAMES = new Set([...RULES.map((r) => r.name), 'layout']);   // layout：npx amoebic layout 用的例外
  const kept = [];
  for (const f of findings) {
    const ig = (f.file.ign || []).find((g) => (g.rules.includes(f.rule) || g.rules.includes('*')) && (g.file || g.line === f.line || g.line === f.line - 1));
    if (ig) { ig.used = true; if (ig.reason) continue; }
    kept.push(f);
  }
  for (const e of results) for (const g of e.ign) {
    const bad = g.rules.filter((r) => r !== '*' && !RULE_NAMES.has(r));
    if (bad.length) kept.push({ file: e, rule: 'ignore', level: 'error', line: g.line, msg: `沒有這條規則：${bad.join('、')}（可用：${[...RULE_NAMES].join('、')}）` });
    else if (!g.reason) kept.push({ file: e, rule: 'ignore', level: 'error', line: g.line, msg: '例外註解要寫原因 → amoebic-ignore <規則>: 原因' });
    else if (unused && !g.used && !g.rules.every((r) => r === 'layout')) kept.push({ file: e, rule: 'ignore', level: 'warn', line: g.line, msg: `沒擋到任何問題 → 刪掉這個例外（${g.rules.join(',')}）` });
  }

  if (fs.existsSync(path.join(home, 'node_modules'))) try { fs.mkdirSync(cacheDir, { recursive: true }); fs.writeFileSync(cacheFile, JSON.stringify(next)); } catch {}

  const shown = kept.filter((f) => f.file.show !== false).sort((a, b) => (a.file.rel < b.file.rel ? -1 : a.file.rel > b.file.rel ? 1 : a.line - b.line));

  // --fix：只修「完全等於 token」這類機械性問題
  let fixed = 0;
  if (fix) {
    const byFile = new Map();
    for (const f of shown) if (f.fix && f.file.abs) (byFile.get(f.file.abs) || byFile.set(f.file.abs, []).get(f.file.abs)).push(f.fix);
    for (const [file, edits] of byFile) {
      let text = fs.readFileSync(file, 'utf8'), last = Infinity;
      for (const e of edits.sort((a, b) => b.start - a.start)) {
        if (e.end > last) continue;
        text = text.slice(0, e.start) + e.text + text.slice(e.end); last = e.start; fixed++;
      }
      fs.writeFileSync(file, text);
    }
    if (fixed) { const again = check({ target, changed, fix: false, unused, cwd }); again.fixed = fixed; again.ms = performance.now() - t0; return again; }
  }
  // 元件草稿清單（npx amoebic missing）
  const drafts = [...new Set(results.map((e) => e.proj))].flatMap((p) => p.drafts.map((d) => ({
    ...(d.spec || {}), name: d.spec?.name || path.basename(d.file, '.json'), file: rel(d.file), errors: d.errors.length,
    uses: p.files.reduce((n, f) => n + (f.facts.drafts || []).filter((x) => x === d.spec?.name).length, 0),
  })));
  const usage = { comps: {}, ly: {}, layouts: [] };
  for (const e of results) {
    const k = e.facts?.kit; if (!k) continue;
    for (const c of k.comps) usage.comps[c] = (usage.comps[c] || 0) + 1;
    for (const c of k.ly) usage.ly[c] = (usage.ly[c] || 0) + 1;
    for (const l of k.layouts) usage.layouts.push({ layout: l, file: e.rel });
  }
  usage.styles = results.some((e) => e.facts?.styles?.length); usage.tokens = results.some((e) => e.facts?.tokens?.length);
  return { findings: shown, files: results.length, ms: performance.now() - t0, fixed, drafts, usage };
}

/** 文字輸出：同一檔案、同一規則、同一訊息合併成一行 */
export function format(res) {
  const lines = [], groups = new Map();
  for (const f of res.findings) {
    const k = `${f.file.rel}\0${f.rule}\0${f.msg}`;
    const g = groups.get(k) || groups.set(k, { f, lines: [] }).get(k);
    if (!g.lines.includes(f.line)) g.lines.push(f.line);
  }
  for (const { f, lines: ls } of groups.values()) lines.push(`${f.file.rel}:${ls.join(',')}  ${f.rule}${f.level === 'warn' ? '（警告）' : ''}  ${f.msg}`);
  const err = res.findings.filter((f) => f.level === 'error').length, warn = res.findings.length - err;
  const fixable = res.findings.filter((f) => f.fix).length;
  const ms = `${Math.round(res.ms)}ms`;
  if (res.fixed) lines.push(`已自動修正 ${res.fixed} 處`);
  if (!res.findings.length) lines.push(`✓ 沒有問題｜${res.files} 檔 ${ms}`);
  else lines.push(`✗ 錯誤 ${err}、警告 ${warn}${fixable ? `（${fixable} 項可 --fix）` : ''}｜${res.files} 檔 ${ms}｜說明：npx amoebic explain <規則或元件>`);
  return lines.join('\n');
}
