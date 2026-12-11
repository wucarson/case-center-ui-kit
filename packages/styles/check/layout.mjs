// npx amoebic layout：診斷既有頁面的版面。找出頁面 → 展開專案元件 → 判斷版型 → 檢查能自動判斷的規則。
// 只出報告，不改檔、不擋（結束代碼 0）。套件元件與原生元素（<table>、<form>、<h1>、一般按鈕）都看得懂。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './parse.mjs';
import { loadIndex, model } from './index.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', '.git', '.angular', '.next', '.nuxt', '.output', '.svelte-kit', '.turbo', '.cache', '.vite', 'vendor']);
const SKIP_FILE = /^\._|\.generated\.|\.(d\.ts|spec\.[jt]sx?|test\.[jt]sx?|stories\.[jt]sx?)$/;
const DEPTH = 4;
const TYPES = ['list-page', 'detail-page', 'form-page', 'dashboard', 'error-page', 'shell'];

// ── 版型規格 ───────────────────────────────────────────
let SPECS;
export function loadLayouts() {
  if (SPECS) return SPECS;
  const dir = [path.join(here, '..', 'layouts'), path.join(here, '..', '..', '..', 'layouts')].find((d) => fs.existsSync(path.join(d, 'list-page.json')));
  SPECS = {};
  if (dir) for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) { const s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); SPECS[s.name] = { ...s, file: f }; }
  return SPECS;
}
export const layoutOf = (q) => { const s = loadLayouts(); return s[q] || Object.values(s).find((x) => x.title === q) || null; };

// ── 檔案 ───────────────────────────────────────────────
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
function walk(dir, out, re) {
  let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const d of list) {
    if (d.isDirectory()) { if (!SKIP_DIRS.has(d.name) && !d.name.startsWith('.')) walk(path.join(dir, d.name), out, re); }
    else if (re.test(d.name) && !SKIP_FILE.test(d.name)) out.push(path.join(dir, d.name));
  }
  return out;
}
function resolveFile(from, spec) {
  const base = path.resolve(path.dirname(from), spec);
  for (const s of ['', '.ts', '.tsx', '.jsx', '.js', '.mjs', '.vue', '/index.ts', '/index.tsx', '/index.jsx', '/index.js', '/index.vue']) {
    const f = base + s; if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}
function frameworkOf(dir) {
  for (let d = dir; ; d = path.dirname(d)) {
    const pj = read(path.join(d, 'package.json'));
    if (pj) {
      let j = {}; try { j = JSON.parse(pj); } catch {}
      const deps = { ...j.dependencies, ...j.devDependencies, ...j.peerDependencies };
      const fw = deps['@angular/core'] || deps['@wucarson/amoebic-angular'] ? 'angular' : deps.vue || deps['@wucarson/amoebic-vue'] ? 'vue' : 'react';
      return { fw, root: d };
    }
    if (path.dirname(d) === d) return { fw: 'react', root: dir };
  }
}

// ── Angular：元件選擇器 → 範本 ─────────────────────────
function angularComponents(files) {
  const bySel = new Map(), byClass = new Map();
  for (const f of files) {
    if (!f.endsWith('.ts')) continue;
    const text = read(f); if (!text || !text.includes('@Component')) continue;
    for (const m of text.matchAll(/@Component\s*\(\s*\{/g)) {
      const after = text.slice(m.index);
      const ce = /export\s+(?:default\s+)?class\s+(\w+)/.exec(after);
      const cls = ce?.[1], body = ce ? after.slice(0, ce.index) : after.slice(0, 20000);
      const url = /templateUrl\s*:\s*['"`]([^'"`]+)['"`]/.exec(body)?.[1];
      const tpl = url ? resolveFile(f, url) : /\btemplate\s*:\s*`/.test(body) ? f : null;
      if (!tpl) continue;
      const c = { file: tpl, ts: f, cls };
      const sel = /selector\s*:\s*['"`]([^'"`]+)['"`]/.exec(body)?.[1];
      if (sel) for (const s of sel.split(',')) { const t = s.trim(); if (/^[a-z][\w-]*$/.test(t)) bySel.set(t, c); }
      if (cls) byClass.set(cls + '@' + f, c);
    }
  }
  return { bySel, byClass };
}

// ── 找頁面：路由 → 框架慣例 → 檔名 ─────────────────────
function findPages(root, files, fw, ng) {
  const pages = new Map();
  const add = (file, how) => { if (file && !pages.has(file)) pages.set(file, how); };
  const ngClass = (tsFile, cls) => ng.byClass.get(cls + '@' + tsFile) || [...ng.byClass.entries()].find(([k]) => k.startsWith(cls + '@'))?.[1];
  for (const f of files) {
    if (!/\.(ts|tsx|js|jsx|mjs)$/.test(f)) continue;
    const text = read(f); if (!text || !/\b(path|Route|routes|createBrowserRouter|createRouter)\b/.test(text)) continue;
    const imports = new Map();
    for (const m of text.matchAll(/import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"](\.[^'"]+)['"]/g)) {
      const file = resolveFile(f, m[3]); if (!file) continue;
      if (m[1]) imports.set(m[1], { file, name: m[1] });
      for (const x of (m[2] || '').split(',')) { const [o, l] = x.trim().split(/\s+as\s+/); if (o) imports.set((l || o).trim(), { file, name: o.trim() }); }
    }
    // Angular：loadComponent: () => import('./x').then((m) => m.X)、component: X
    for (const m of text.matchAll(/loadComponent\s*:\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)\s*\.then\(\s*\(?\s*(\w+)\s*\)?\s*=>\s*\2\.(\w+)/g)) {
      const ts = resolveFile(f, m[1]); const c = ts && ngClass(ts, m[3]); if (c) add(c.file, 'route');
    }
    for (const m of text.matchAll(/\bcomponent\s*:\s*(\w+)/g)) {
      const imp = imports.get(m[1]); if (!imp) continue;
      if (fw === 'angular') { const c = ngClass(imp.file, imp.name); if (c) add(c.file, 'route'); }
      else add(imp.file, 'route');
    }
    // React／Vue：element: <X />、<Route element={<X />}>、lazy(() => import('./x'))、component: () => import('./x.vue')
    for (const m of text.matchAll(/element\s*[:=]\s*\{?\s*<(\w+)/g)) { const imp = imports.get(m[1]); if (imp) add(imp.file, 'route'); }
    for (const m of text.matchAll(/(?:lazy|component\s*:)\s*\(?\s*\(\)\s*=>\s*import\(\s*['"](\.[^'"]+)['"]\s*\)/g)) add(resolveFile(f, m[1]), 'route');
  }
  if (!pages.size) {
    for (const f of files) {
      const rel = path.relative(root, f).split(path.sep).join('/');
      if (/(^|\/)(app\/(.+\/)?page\.(tsx|jsx|js)|pages\/(?!api\/|_).+\.(tsx|jsx|vue))$/.test(rel)) add(f, 'convention');
    }
  }
  if (!pages.size) {
    for (const f of files) {
      if (!/\.(html|vue|tsx|jsx)$/.test(f)) continue;
      const rel = path.relative(root, f).split(path.sep).join('/').replace(/\.[^.]+$/, '');
      if (!/(page|view|list|detail|new|edit|form|dashboard|report|not-?found|404|error|login|sign-?in|logon)/i.test(rel.split('/').slice(-2).join('/'))) continue;
      if (fw === 'angular' && f.endsWith('.ts')) continue;
      add(f, 'name');
    }
  }
  // 外框（含頂部列）通常不是路由頁面：寫了外框或頂部列 class 的檔案也檢查（頂部列圖示按鈕的名稱）
  for (const f of files) {
    if (pages.has(f) || !/\.(html|vue|tsx|jsx)$/.test(f)) continue;
    if (/class(Name)?\s*=\s*["'{`][^"'`]*\b(ly-shell|ly-top|topbar|top-bar)\b/.test(read(f) || '')) add(f, 'shell');
  }
  return pages;
}

// ── Angular 控制流程：@if／@else、@switch／@case 是互斥分支；@for 是重複 ──
function ctrlBlocks(t, from = 0, to = t.length) {
  const out = [], stack = [], last = [];
  let i = from;
  const paren = (j) => { let d = 0; for (; j < to; j++) { if (t[j] === '(') d++; else if (t[j] === ')' && --d === 0) return j + 1; } return -1; };
  while (i < to) {
    const c = t[i];
    if (c === '{' && t[i + 1] === '{') { const e = t.indexOf('}}', i + 2); i = e < 0 ? to : e + 2; continue; }
    if (c === '<' && /[A-Za-z/]/.test(t[i + 1] || '')) {
      let q = '', j = i + 1;
      for (; j < to; j++) { const x = t[j]; if (q) { if (x === q) q = ''; } else if (x === '"' || x === "'") q = x; else if (x === '>') break; }
      i = j + 1; continue;
    }
    if (c === '@') {
      const m = /^@(else\s+if|if|else|for|switch|case|default|defer|placeholder|loading|error|empty)\b\s*/.exec(t.slice(i, i + 30));
      if (m) {
        let j = i + m[0].length;
        if (t[j] === '(') { j = paren(j); if (j < 0) { i++; continue; } while (/\s/.test(t[j])) j++; }
        if (t[j] === '{') {
          const kind = m[1].replace(/\s+/g, ' ');
          const b = { kind, start: i, end: to, loop: kind === 'for' };
          const prev = last[stack.length];
          if (['else if', 'else', 'empty', 'placeholder', 'loading', 'error'].includes(kind) && prev) { b.chain = prev.chain; b.branch = prev.branch + 1; }
          else if ((kind === 'case' || kind === 'default') && stack.at(-1)?.kind === 'switch') { const sw = stack.at(-1); b.chain = sw.start + 's'; b.branch = sw.n = (sw.n ?? -1) + 1; }
          else { b.chain = String(i); b.branch = 0; }
          stack.push(b); i = j + 1; continue;
        }
      }
    }
    if (c === '}' && stack.length) { const b = stack.pop(); b.end = i; out.push(b); last[stack.length] = b; last.length = stack.length + 1; i++; continue; }
    if (!/\s/.test(c)) last.length = stack.length;
    i++;
  }
  return out;
}

// ── 每個檔案的解析結果（快取） ─────────────────────────
const cache = new Map();
function load(file, fw) {
  if (cache.has(file)) return cache.get(file);
  const text = read(file);
  let r = null;
  if (text != null && text.length < 512 * 1024) {
    const m = model(file, text, fw);
    const masked = /\.html$/.test(file) ? P.mask(text, 'html') : text;
    const blocks = [];
    if (/\.html$/.test(file)) blocks.push(...ctrlBlocks(masked));
    else if (/\.ts$/.test(file)) for (const t of text.matchAll(/\btemplate\s*:\s*`/g)) { const s = t.index + t[0].length; const e = text.indexOf('`', s); blocks.push(...ctrlBlocks(P.mask(text.slice(0, e < 0 ? text.length : e), 'html'), s, e < 0 ? text.length : e)); }
    const roots = m.els.filter((el) => el.parent?.tag === '#root');
    // Vue：v-if／v-else-if／v-else 相鄰元素是互斥分支
    // React：{items.map((x) => <li>…)} 產生的元素算迴圈
    if (m.fw === 'react') for (const el of m.els) {
      const from = Math.max(el.parent?.end || 0, el.at - 200);
      if (/\.map\(\s*(?:\([^()]*\)|\w+)\s*=>\s*\(?\s*$/.test(text.slice(from, el.at))) el.loop = true;
    }
    if (m.fw === 'vue') {
      for (const el of m.els) {
        const open = text.slice(el.at, el.end);
        const sib = (el.parent?.kids || []), k = sib.indexOf(el), prev = sib[k - 1];
        if (/\sv-if\s*=/.test(open)) el.$br = [String(el.at), 0];
        else if (/\sv-else(-if)?\b/.test(open) && prev?.$br) el.$br = [prev.$br[0], prev.$br[1] + 1];
      }
    }
    const imports = new Map();
    if (m.fw !== 'angular') for (const x of text.matchAll(/import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"](\.[^'"]+)['"]/g)) {
      const f = resolveFile(file, x[3]); if (!f) continue;
      if (x[1]) imports.set(x[1], f);
      for (const y of (x[2] || '').split(',')) { const [o, l] = y.trim().split(/\s+as\s+/); if (o) imports.set((l || o).trim(), f); }
    }
    // Angular：<ng-container [ngTemplateOutlet]="ref"> → 同檔的 <ng-template #ref>
    const refs = new Map(), outlets = new Map(), outRefs = new Set();
    if (m.fw === 'angular') {
      for (const el of m.els) if (el.tag === 'ng-template') { const r2 = /\s#(\w+)/.exec(text.slice(el.at, el.end)); if (r2) refs.set(r2[1], el); }
      for (const el of m.els) {
        const o = /\*?\[?ngTemplateOutlet\]?\s*=\s*"\s*(\w+)\s*(?:;[^"]*)?"/.exec(text.slice(el.at, el.end));
        const t = o && refs.get(o[1]);
        if (t) { outlets.set(el, t); outRefs.add(t); }
      }
    }
    r = { file, text, m, blocks, roots, imports, outlets, outRefs };
  }
  cache.set(file, r);
  return r;
}

// ── 元素分類 ───────────────────────────────────────────
const cl = (el) => [...(el.cls || []), ...(el.maybe || [])];
const has = (el, re) => re.test(el.tag) || cl(el).some((c) => re.test(c));
const attr = (el, k) => el.a?.[k];
const av = (el, k) => el.a?.[k]?.v;
const role = (el) => av(el, 'role');
const EMPTY_TEXT = /^(尚未|還沒|沒有|目前沒有|暫無|No |Nothing)/;
// 元素裡第一段文字（往第一個子元素找，最多 3 層），判斷空白提示用
function firstText(text, el, depth = 0) {
  if (!el.end) return '';
  const k = el.kids?.[0];
  const t = text.slice(el.end, k ? k.at : Math.min(text.length, el.end + 120)).replace(/<\/?[^>]*>/g, '').trim();
  if (t || !k || depth >= 3) return t;
  return firstText(text, k, depth + 1);
}

// 元素自己的文字（到第一個結束標籤為止；拿掉標籤與 JSX 註解）：判斷按鈕是不是只有圖示
function ownText(text, el) {
  if (!el.end || /\/>\s*$/.test(text.slice(el.at, el.end))) return '';
  const close = text.indexOf('</' + el.tag, el.end);
  return text.slice(el.end, close < 0 ? el.end : close).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '').trim();
}

function kinds(el, ix) {
  const k = new Set(), comp = el.comp, tag = el.tag.toLowerCase();
  if (tag === 'ng-template') k.add('template');
  if (tag === 'dialog' || ['dialog', 'alertdialog'].includes(role(el)) || comp === 'ConfirmDialog' || has(el, /(^|-)(dialog|modal|sheet|drawer|popover|popup|dropdown|toast|tooltip|overlay|offcanvas)(-|$)/i)) k.add('dialog');
  if (['menu', 'menubar'].includes(role(el)) || ['Menu', 'MenuPanel'].includes(comp) || /^(mat-menu|nz-dropdown-menu|el-dropdown-menu)$/.test(tag)) k.add('dialog');
  if (tag === 'table' || ['grid', 'table', 'treegrid'].includes(role(el)) || comp === 'DataTable' || /^(mat-table|p-table|nz-table|el-table|a-table|v-data-table|ag-grid-angular|ag-grid-react|ag-grid-vue)$/.test(tag)) k.add('table');
  if (comp === 'Pagination' || has(el, /pagina|pager/i)) k.add('pagination');
  if (role(el) === 'search' || ['TagSearch', 'FilterChips', 'PeriodPicker'].includes(comp) || (tag === 'input' && av(el, 'type') === 'search') || has(el, /(^|-)(filters?|search|searchbar|toolbar-filter|period-picker|tag-search|filter-chips)(-|$)/i)) k.add('filter');
  if (role(el) === 'tabpanel' || ['TabPanel', 'TabsContent'].includes(comp) || /^(mat-tab|nz-tab|el-tab-pane|a-tab-pane|v-window-item|p-tabpanel)$/.test(tag)) k.add('panel');
  if (role(el) === 'tablist' || ['Tabs', 'DetailTabs'].includes(comp) || /^(mat-tab-group|nz-tabset|el-tabs|a-tabs|v-tabs|p-tabview|p-tabs)$/.test(tag) || has(el, /(^|-)(detail-)?tabs$|^tabs?-(list|nav)$|^nav-tabs$/i)) k.add('tabs');
  if (['StatRow', 'StatTrend', 'SegmentedBar', 'MetricNum'].includes(comp) || has(el, /(^|-)(kpi|kpis|stat|stats|metric|metrics|statistic|scorecard)(-|$)/i)) k.add('stat');
  if (/(^|-)(segmented-?bar|progress-?bar|meter)$/i.test(tag)) k.add('chart');
  if (['BarChart', 'LineChart', 'PieChart', 'StackedChart', 'Gauge', 'Meter', 'Sparkline'].includes(comp)) k.add('chart');   // 套件圖表（Angular 是 ccBarChart 屬性）   // 比例條、進度條：圖例的 <ul> 不算資料列表
  if (tag === 'canvas' || !/^(th|td|tr|li|span|p|a|button|label)$/.test(tag) && has(el,/(^|-)(chart|charts|echarts?|apexchart|highcharts?|ngx-charts[\w-]*|sparkline)(-|$)/i) || /Chart$/.test(el.tag) || attr(el, 'echarts') !== undefined) k.add('chart');
  if (/^h[1-6]$/.test(tag)) k.add('h' + tag[1]);
  else if (role(el) === 'heading') k.add('h' + (av(el, 'aria-level') || '2'));
  else if (tag === 'legend' || has(el, /(^|-)(section|card|panel|group|fieldset)-?(head|header|title)$/i)) k.add('h2');
  else if (has(el, /(^|-)page-?(header|title|head)$/i)) k.add('h1');
  if (tag === 'dt' || role(el) === 'term') k.add('dt');
  if (comp === 'EmptyState' || has(el, /(^|-)(empty-?state|empty|no-?data|no-?results|blank-?slate)(-|$)/i) && !has(el, /empty-?(value|cell)/i)) k.add('empty');
  // 空白提示框（虛線框、「尚未設定…」）也算空狀態：裡面的按鈕是下一步，不是頁面的主要操作
  else if (/^(div|p|li|td)$/.test(tag) && (cl(el).some((x) => /(^|:)border-dashed$|^dashed$|(^|-)(placeholder|zero)(-|$)/.test(x)) || EMPTY_TEXT.test(el.$text || ''))) k.add('empty');
  // 導覽、步驟、選單裡的列表不算資料列表
  if (tag === 'nav' || tag === 'footer' || role(el) === 'navigation' || ['Sidebar', 'Stepper'].includes(comp) || has(el, /(^|-)(nav|navbar|sidebar|stepper|steps|breadcrumbs?|notes|footnotes?|legend|references)(-|$)/i)) k.add('nav');   // 註腳、圖例也不是資料
  // 資料列表：<ul>／<ol>／role="list"（是不是重複資料在 signals 判斷）、卡片列表、ListItem
  if (has(el, /(^|-)(ly-top|topbar|top-bar|app-?bar|app-header)$/i)) k.add('top');
  // 套件版型的層級：.ly-page／.ly-body（頁面）、.ly-kpi（數字卡列）、.ly-panel（內容區塊）；手機抽屜的遮罩
  if (has(el, /^(ly-page|ly-body)$/)) k.add('ly-page');
  if (has(el, /^ly-kpi$/)) k.add('ly-kpi');
  if (has(el, /^ly-panel$/)) k.add('ly-block');
  if (has(el, /(^|-)(scrim|backdrop)$/i)) k.add('scrim');   // 外框的頂部列（全域功能）
  if (/^(ul|ol)$/.test(tag) || role(el) === 'list') k.add('list');
  else if (!/^(li|span|a|p|button|label|td|th)$/.test(tag) && has(el, /(^|-)(cards|feed|card-list|card-grid|item-list)$/i)) k.add('collection');
  if (comp === 'ListItem' || attr(el, 'ccListItem') !== undefined) k.add('list-item');
  if (Object.keys(el.a || {}).some((x) => /selection|bulk/i.test(x)) || has(el, /(^|-)(bulk|batch|selection)-?(bar|actions?|toolbar)(-|$)/i)) k.add('bulk');   // 勾選後才出現的批次操作
  if (tag === 'form' || role(el) === 'form' || /^(el-form|a-form|nz-form)$/.test(tag)) k.add('form');
  if ((tag === 'button' || tag === 'input') && av(el, 'type') === 'submit') k.add('submit');
  const ty = attr(el, 'type');   // 密碼欄：type="password"，或顯示密碼切換（type={show ? 'text' : 'password'}）
  if (ty && (ty.v === 'password' || (ty.bound && /password/.test(ty.x || '')))) k.add('password');
  // 欄位：欄位外框（FormField、mat-form-field…）算一個；外框裡的輸入元件不重複算
  if (comp === 'FormField' || /^(mat-form-field|el-form-item|nz-form-item|a-form-item|v-text-field)$/.test(tag) || has(el, /(^|-)(form-field|form-item|form-group|field)$/i)) k.add('fieldset');
  else if ((tag === 'input' && !['hidden', 'submit', 'button', 'search', 'reset', 'image'].includes(av(el, 'type'))) || tag === 'select' || tag === 'textarea'
    || (comp && ix.$formComps.has(comp)) || /^(mat-select|mat-checkbox|mat-radio-group|mat-slide-toggle|nz-select|nz-date-picker|el-input|el-select|el-date-picker|a-input|a-select)$/.test(tag)
    || /^(app|ng|x)-[\w-]*(combo|select|picker|editor|input|textarea|checkbox|radio|switch|toggle-group)$/.test(tag)) k.add('control');
  const pr = isPrimary(el);
  if (pr === true) k.add('primary'); else if (pr) k.add('maybe-primary');
  return k;
}

const clickTag = (el) => /^(button|a|router-link|routerlink|link|nuxt-link)$/i.test(el.tag) || el.comp === 'Button' || attr(el, 'ccButton') !== undefined || attr(el, 'routerLink') !== undefined;
// 只有圖示、沒有名稱的按鈕（aria-label、title、aria-labelledby、文字都沒有）
const unlabeled = (el) => !['aria-label', 'attr.aria-label', 'ariaLabel', 'title', 'aria-labelledby'].some((k) => attr(el, k) !== undefined) && !(el.$own || '').replace(/\{\{[^}]*\}\}/g, 'x').trim();

function isPrimary(el) {
  const tag = el.tag, lower = tag.toLowerCase(), c = cl(el);
  const clickable = ['button', 'a'].includes(lower) || (lower === 'input' && ['submit', 'button'].includes(av(el, 'type')));
  // variant 由變數決定時算「可能是主要按鈕」：不計入數量，但算標題列有主要操作
  const maybe = (v, re) => (v.bound && re.test(v.x || '') ? 'maybe' : false);
  if (el.comp === 'Button' || attr(el, 'ccButton') !== undefined) { const v = attr(el, 'variant'); return !v || v.v === 'primary' || maybe(v, /primary/); }
  if (attr(el, 'hlmBtn') !== undefined) { const v = attr(el, 'variant'); return !v || v.v === 'default' || maybe(v, /default/); }
  if (attr(el, 'mat-flat-button') !== undefined || attr(el, 'mat-raised-button') !== undefined || av(el, 'matButton') === 'filled') { const col = av(el, 'color'); return !col || col === 'primary'; }
  if (av(el, 'nzType') === 'primary' || ((/^[A-Z]|-button$/.test(tag) || clickable) && av(el, 'type') === 'primary')) return true;
  if (c.some((x) => /^(btn-primary|button-primary|button--primary|el-button--primary|ant-btn-primary|p-button-primary|is-primary)$/.test(x))) return true;
  if (clickable && c.includes('btn') && !c.some((x) => /^btn-(?!sm$|lg$|xs$|block$|primary$)/.test(x))) return true;   // 套件 .btn（次要是 .b2）
  if (clickable && c.some((x) => /^bg-(primary|brand|blue-[5-7]00|indigo-[5-7]00)$/.test(x))) return true;
  return false;
}

// ── 把頁面攤平成「文件順序」的節點（含展開的專案元件） ─────
function flatten(page, ctx) {
  const out = [];
  let seq = 0;
  const visit = (file, kids, c) => {
    const f = load(file, ctx.fw); if (!f) return;
    for (const el of kids) node(f, el, c);
  };
  const shown = new Set();   // 已經在輸出位置展開過的 <ng-template #ref>（每個實例一次）
  function node(f, el, c) {
    const inst = c.inst;
    // <ng-template #ref> 由 ngTemplateOutlet 顯示：定義處略過，在輸出處展開
    if (el.tag === 'ng-template' && f.outRefs.has(el)) return;
    if (c.slot && (el.tag === 'ng-content' || el.tag === 'slot')) {
      // <ng-content select="[x]">：只放符合的子元素；沒有 select 的放其餘
      const s = c.slot, sel = av(el, 'select') || av(el, 'name');
      const fit = (y) => !sel ? true : sel.startsWith('[') ? y.a[sel.slice(1, -1)] !== undefined || Object.keys(y.a).includes(sel.slice(1, -1)) : sel.startsWith('.') ? cl(y).includes(sel.slice(1)) : y.tag === sel || av(y, 'slot') === sel;
      for (const y of s.kids) if (!s.done.has(y) && fit(y)) { s.done.add(y); node(s.f, y, { ...s.c, anc: new Set([...s.c.anc, ...(sel ? c.anc : [])]) }); }
      return;
    }
    const br = { ...c.br };
    // ld：包住這個元素的迴圈層數＝宿主的層數＋這個檔案裡的 v-for／*ngFor 祖先＋@for 區塊
    let loop = c.loop || !!el.loop, cond = c.cond, ld = (c.ldBase || 0) + (c.vl || 0) + (el.loop ? 1 : 0);
    for (const b of f.blocks) if (b.start < el.at && el.at < b.end) { if (b.loop) { loop = true; ld++; } else if (c.comp) cond = true; br[inst + ':' + b.chain] = b.branch; }
    if (el.$br) { br[inst + ':v' + el.$br[0]] = el.$br[1]; if (c.comp) cond = true; }
    // 只在寬螢幕／窄螢幕顯示（hidden lg:flex、lg:hidden、d-none d-lg-block）：兩者互斥
    const cs = cl(el);
    if (cs.some((x) => /^(?:(sm|md|lg|xl|2xl):hidden|max-(sm|md|lg|xl|2xl):(?!hidden)|d-(sm|md|lg|xl)-none)$/.test(x))) br.bp = 1;
    else if ((cs.includes('hidden') || cs.includes('d-none')) && cs.some((x) => /^((sm|md|lg|xl|2xl):(flex|block|grid|inline-flex|inline-block|inline|table|contents)|d-(sm|md|lg|xl)-(block|flex|grid|inline-flex))$/.test(x)) || cs.some((x) => /^max-(sm|md|lg|xl|2xl):hidden$/.test(x))) br.bp = 0;
    if (el.$text === undefined && /^(div|p|li|td)$/.test(el.tag)) el.$text = firstText(f.text, el);
    if (c.anc.has('top') && clickTag(el)) el.$own = ownText(f.text, el);
    const k = kinds(el, ctx.ix);
    const anc = new Set(c.anc);
    // cond：專案元件裡依輸入條件顯示的元素（例：embedded 時不顯示標題）——頁面自己沒有時才算
    const e = { el, file: f.file, line: f.m.line(el.at), host: c.host, via: c.via, k, anc, br, loop, cond, ld, i: seq++ };
    out.push(e);
    const down = { ...c, br, loop, cond, vl: (c.vl || 0) + (el.loop ? 1 : 0), anc: new Set([...anc, ...[...k].filter((x) => ['template', 'dialog', 'table', 'empty', 'form', 'filter', 'tabs', 'panel', 'stat', 'chart', 'fieldset', 'control', 'bulk', 'nav', 'collection', 'top', 'ly-page', 'ly-kpi', 'ly-block'].includes(x))]) };
    const outlet = f.outlets.get(el);
    if (outlet && !shown.has(inst + outlet.at)) { shown.add(inst + outlet.at); for (const y of outlet.kids) node(f, y, down); }
    const sub = c.via.length < DEPTH && expand(f, el, ctx);
    if (sub && !c.via.some((v) => v.file === sub.file) && sub.file !== page) {
      const tf = load(sub.file, ctx.fw);
      if (tf) {
        const slot = { f, kids: el.kids, c: down, done: new Set() };
        const inner = { ...down, inst: inst + '>' + el.at, host: c.host || e, via: [...c.via, { tag: el.tag, file: sub.file }], slot, comp: true, ldBase: ld, vl: 0 };
        for (const x of tf.roots) node(tf, x, inner);
        for (const y of el.kids) if (!slot.done.has(y)) node(f, y, down);
        return;
      }
    }
    for (const y of el.kids) node(f, y, down);
  }
  visit(page, load(page, ctx.fw)?.roots || [], { inst: 'p', br: {}, loop: false, anc: new Set(), host: null, via: [] });
  return out;
}

function expand(f, el, ctx) {
  if (el.comp) return null;   // 套件元件不展開
  const tag = el.tag;
  if (ctx.fw === 'angular') { const c = ctx.ng.bySel.get(tag); return c ? { file: c.file } : null; }
  if (!/^[A-Z]|-/.test(tag)) return null;
  const pascal = tag.replace(/(^|-)(\w)/g, (_, __, x) => x.toUpperCase());
  const file = f.imports.get(tag) || f.imports.get(pascal);
  return file && /\.(tsx|jsx|vue|js)$/.test(file) ? { file } : null;
}

// ── 判斷版型 ───────────────────────────────────────────
const exclusive = (a, b) => Object.keys(a.br).some((k) => k in b.br && a.br[k] !== b.br[k]);
function distinct(list) { const picked = []; for (const e of list) if (!picked.some((p) => exclusive(p, e))) picked.push(e); return picked; }
const hidden = (e) => e.anc.has('template') || e.anc.has('dialog');
const NOT_HEAD = ['table', 'empty', 'filter', 'bulk', 'collection'];
const NOT_LIST = ['nav', 'table', 'form', 'filter', 'chart', 'stat', 'empty', 'dialog', 'template', 'collection', 'control', 'fieldset'];
// 頁面自己寫的為準；頁面沒有時才算專案元件裡條件顯示的
const sure = (list) => (list.some((e) => !e.cond) ? list.filter((e) => !e.cond) : list);

function signals(nodes) {
  const vis = nodes.filter((e) => !hidden(e));
  const of = (k, f = () => true) => vis.filter((e) => e.k.has(k) && f(e));
  const weight = (list) => list.reduce((n, e) => n + (e.loop ? 3 : 1), 0);
  const top = (k) => of(k, (e) => !e.anc.has(k));   // 不算巢狀在同類裡的
  const fields = vis.filter((e) => (e.k.has('fieldset') && !e.anc.has('fieldset')) || (e.k.has('control') && !e.anc.has('fieldset') && !e.anc.has('control')));
  // 資料列表：<ul>／<ol> 裡的項目由迴圈產生或有 3 個以上；卡片列表；ListItem（第一個）
  const kidsOf = new Map();
  for (const e of vis) if (e.el.parent) (kidsOf.get(e.el.parent) || kidsOf.set(e.el.parent, []).get(e.el.parent)).push(e);
  const okList = (e) => !NOT_LIST.some((a) => e.anc.has(a));
  const lists = vis.filter((e) => okList(e) && (e.k.has('collection') || (e.k.has('list') && (() => { const items = (kidsOf.get(e.el) || []).filter((x) => x.el.tag === 'li' || av(x.el, 'role') === 'listitem' || x.k.has('list-item')); return items.some((x) => x.ld > e.ld); })())));   // 寫死的 <li> 多半是說明條列，不算資料
  const items = vis.filter((e) => e.k.has('list-item') && okList(e));
  if (!lists.length && items.length && (items.length >= 3 || items.some((x) => x.loop))) lists.push(items[0]);
  return {
    declared: [...new Set(vis.map((e) => av(e.el, 'data-layout')).filter((v) => TYPES.includes(v)))],   // 頁面自己宣告的版型（data-layout="detail-page"）
    lists: lists.sort((a, b) => a.i - b.i),
    tables: top('table').filter((e) => !e.anc.has('chart')),   // 圖表附的讀屏資料表不算
    filters: of('filter', (e) => !e.anc.has('table') && !e.anc.has('filter') && !e.anc.has('top')),   // 頂部列的全域搜尋不算篩選
    pager: of('pagination'),
    tabs: top('tabs').filter((e) => !e.anc.has('control') && !e.anc.has('fieldset')),   // 編輯器工具列等控制項裡的頁籤不算
    detailTabs: top('tabs').filter((e) => e.el.comp === 'DetailTabs' || /detail-tabs/i.test(e.el.tag)),
    fields: fields.filter((e) => !e.anc.has('filter') && !e.anc.has('table')),
    forms: top('form'),
    submits: of('submit'),
    stats: top('stat'), statW: weight(top('stat')),
    charts: top('chart'),
    heads: vis.filter((e) => [...e.k].some((x) => /^h[2-6]$/.test(x))),
    h1: sure(distinct(of('h1', (e) => !e.loop))),
    dt: weight(of('dt')),
    empty: nodes.filter((e) => e.k.has('empty')),
    primary: sure(distinct(of('primary', (e) => !e.loop && !NOT_HEAD.some((a) => e.anc.has(a))))),
    passwords: distinct(of('password')),
    // 密碼欄以外的文字輸入（找帳號欄、看 autocomplete 用）
    inputs: vis.filter((e) => (e.k.has('control') || e.el.comp === 'TextField') && !e.k.has('password') && !['checkbox', 'radio', 'hidden', 'submit', 'button'].includes(av(e.el, 'type'))),
    navs: vis.filter((e) => !e.anc.has('nav') && (e.el.tag === 'nav' || role(e.el) === 'navigation' || e.el.comp === 'Sidebar' || has(e.el, /(^|-)(sidebar|navbar|ly-shell|ly-nav|ly-top)$/i))),
    exits: vis.filter((e) => clickTag(e.el) && !e.anc.has('nav') && !e.anc.has('top')),
    topIcons: vis.filter((e) => e.anc.has('top') && clickTag(e.el) && unlabeled(e.el)),
    // 開關側欄抽屜的選單鈕、抽屜遮罩（條件顯示的遮罩也算，所以看全部節點）
    menuBtns: vis.filter((e) => e.anc.has('top') && clickTag(e.el) && (has(e.el, /^ly-top-menu$/) || av(e.el, 'icon') === 'menu' || /選單|menu/i.test(av(e.el, 'aria-label') || ''))),
    scrims: nodes.filter((e) => e.k.has('scrim')),
    // 套件版型頁面上、沒有包在 .ly-kpi 或 .ly-panel 裡的數字卡
    looseStats: top('stat').filter((e) => !e.k.has('ly-kpi') && e.anc.has('ly-page') && !e.anc.has('ly-kpi') && !e.anc.has('ly-block')),
    shell: vis.filter((e) => has(e.el, /(^|-)(ly-shell|app-shell|layout-shell)$/i) || e.k.has('top')),
    maybe: vis.filter((e) => (e.k.has('maybe-primary') || (e.k.has('primary') && e.loop)) && !NOT_HEAD.some((a) => e.anc.has(a))),
  };
}

const NA = /(^|[/._-])(ui-states|demo|playground|showcase|styleguide|sandbox)([/._-]|$)/i;
const ERR = /(^|[/._-])(not-?found|400|401|403|404|429|500|502|503|504|bad-?request|forbidden|unauthori[sz]ed|session-?expired|too-?many-?requests|server-?error|bad-?gateway|gateway-?timeout|maintenance|offline|unsupported(-?browser)?|errors?)([/._-]|$)/i;
const MAINT = /(^|[/._-])(maintenance|offline|503)([/._-]|$)/i;
const HINT = [[/(^|[/._-])(login|signin|sign-in|logon|auth)([/._-]|$)/i, 'login'], [/(^|[/._-])(new|create|edit|add|form|editor)([/._-]|$)/i, 'form-page'], [/(^|[/._-])(list|index|search)([/._-]|$)/i, 'list-page'], [/(^|[/._-])(detail|details|view|show|profile)([/._-]|$)/i, 'detail-page'], [/(dashboard|report|stats|statistics|overview|war-room|analytics)/i, 'dashboard']];

function classify(s, rel) {
  const cands = new Set();
  if (s.statW + s.charts.length >= 2 && (s.statW >= 1 || s.charts.length >= 2)) cands.add('dashboard');
  if ((s.tables.length && (s.filters.length || s.pager.length)) || (s.lists.length && (s.filters.length || s.pager.length || s.empty.length))) cands.add('list-page');
  const hint = HINT.find(([re]) => re.test(rel))?.[1];
  if (s.fields.length >= 3 && (s.forms.length || s.submits.length || hint === 'form-page')) cands.add('form-page');
  if (s.tabs.length || s.dt >= 6) cands.add('detail-page');
  // 登入頁不在版型範圍：剛好一個密碼欄（註冊、改密碼有兩個以上）、欄位 4 個以內、有表單或送出鈕 → 不適用
  const newPw = s.passwords.some((e) => /new-password/.test(autoOf(e.el)));
  if (s.passwords.length === 1 && !newPw && s.fields.length <= 4 && (s.forms.length || s.submits.length || hint === 'login')) return { type: 'n/a', cands: [], why: ['登入頁'] };
  let type = null;
  if (ERR.test(rel)) return { type: 'error-page', cands: ['error-page'], why: ['路徑像錯誤頁'] };
  // 外框檔（.ly-shell）：裡面嵌的頁面另外檢查，這裡只看外框規則
  if (s.shell.some((e) => has(e.el, /(^|-)(ly-shell|app-shell|layout-shell)$/i))) return { type: 'shell', cands: ['shell'], why: ['外框'] };
  // 頁面寫了 data-layout 就照宣告（只宣告一種時）；規則照常檢查
  if (s.declared.length === 1) return { type: s.declared[0], cands: s.declared, why: [`宣告 data-layout="${s.declared[0]}"`] };
  if (hint && cands.has(hint)) type = hint;
  else if (cands.size === 1) type = [...cands][0];
  else if (cands.has('detail-page') && s.detailTabs.length) type = 'detail-page';
  else if (cands.has('dashboard') && s.statW >= 3) type = 'dashboard';
  else if (cands.has('form-page') && s.submits.length) type = 'form-page';
  else if (cands.has('list-page') && !cands.has('detail-page')) type = 'list-page';
  if (!type && !cands.size && s.shell.length) type = 'shell';
  const why = [s.tables.length && `表格 ${s.tables.length}`, s.lists.length && `列表 ${s.lists.length}`,s.filters.length && `篩選 ${s.filters.length}`, s.tabs.length && `頁籤 ${s.tabs.length}`, s.fields.length && `欄位 ${s.fields.length}`, s.forms.length && '表單', s.statW && `數字卡`, s.charts.length && `圖表 ${s.charts.length}`, s.passwords.length && `密碼欄 ${s.passwords.length}`, s.dt &&`唯讀欄位 ${s.dt}`].filter(Boolean);
  return { type, cands: [...cands], why };
}

// autocomplete 的值（React autoComplete、Vue／Angular autocomplete、[attr.autocomplete]）；綁定時看運算式
function autoOf(el) { const a = attr(el, 'autoComplete') || attr(el, 'autocomplete') || attr(el, 'attr.autocomplete'); return a ? (a.bound ? a.x || '' : a.v || '') : ''; }

// ── 自動規則 ───────────────────────────────────────────
const lines = (list) => list.map((e) => e.where).join('、');
function rules(type, s, rel = '') {
  const out = [];
  const add = (id, list, msg) => out.push({ rule: id, at: list[0], msg });
  // 頂部列的圖示按鈕要有名稱（外框規則；頂部列寫在哪一頁都檢查）
  if (s.topIcons.length) add('top-icon-labels', s.topIcons, `頂部列有 ${s.topIcons.length} 個圖示按鈕沒有名稱（${lines(s.topIcons)}）→ 加 aria-label，通知數字寫進去（「通知 3 則」）`);
  if (type === 'shell' && s.menuBtns.length && !s.scrims.length) add('drawer-close', s.menuBtns, `有開關側欄的選單鈕（${lines(s.menuBtns)}），但沒有抽屜遮罩 → 在 .ly-nav 後面加 <div class="ly-scrim" aria-hidden="true">，點遮罩、按 Esc、選項目都關閉抽屜`);
  if (type === 'shell') return out;
  if (s.h1.length === 0) add('page-title', [], '沒有頁面標題（h1）→ 加一個 h1 說明這頁是什麼');
  else if (s.h1.length > 1) add('page-title', s.h1, `頁面標題（h1）有 ${s.h1.length} 個（${lines(s.h1)}）→ 只留一個，其他改 h2`);
  if (s.primary.length > 1) add('one-primary', s.primary, `主要按鈕 ${s.primary.length} 個（${lines(s.primary)}）→ ${'留一個放標題列右側，其他改次要（outline）或收進操作選單'}`);
  const first = (list) => list.reduce((a, e) => (!a || e.i < a.i ? e : a), null);
  // 送出鈕沒填完就停用（表單頁）；登入頁相反：帳密都填好才可按，由人工檢查（submit-when-filled）
  const notDisabled = (subs) => {
    for (const e of subs) {
      const d = e.el.a.disabled || e.el.a['[disabled]'];
      const x = d?.x || '';
      if (d?.bound && /invalid|!\s*[\w.()]*(valid|ready|complete|filled|canSubmit|canSave|canLogin)|pristine/i.test(x) && !/submitting|saving|loading|pending|busy|sending/i.test(x)) { add('submit-not-disabled', [e], `${type === 'auth-page' ? '登入鈕' : '送出鈕'}在表單沒填完時停用（${e.where}：${x.trim()}）→ 保持可按，按下才驗證${type === 'auth-page' ? '' : '並顯示錯誤摘要'}`); break; }
    }
  };
  if (type === 'list-page' || type === 'detail-page') {
    const anchor = first(type === 'list-page' ? [...s.tables, ...s.lists] : s.tabs);
    const what = type === 'detail-page' ? '頁籤' : anchor?.k.has('table') ? '表格' : '列表';
    // 頁籤內容裡的主要按鈕是該頁籤自己的操作（例：里程碑頁籤的「新增里程碑」），不算：
    // 頁籤元件／tabpanel 裡，或在頁籤列沒有的條件分支裡（@switch (tab())、v-if="tab === …"）
    const own = (e) => e.anc.has('tabs') || e.anc.has('panel') || Object.keys(e.br).some((key) => key !== 'bp' && !(key in anchor.br));
    const bad = anchor ? s.primary.filter((e) => e.i > anchor.i && (type === 'list-page' ? !e.anc.has('table') : !own(e))) : [];
    if (bad.length && ![...s.primary, ...s.maybe].some((e) => !anchor || e.i < anchor.i)) add('primary-in-head', bad, `主要按鈕在${what}之後（${lines(bad)}）→ 移到標題列右側`);
  }
  if (type === 'list-page') {
    const t = first([...s.tables, ...s.lists]);
    const what = t.k.has('table') ? '表格' : '列表';
    const below = s.filters.filter((e) => e.i > t.i);
    if (below.length && !s.filters.some((e) => e.i < t.i)) add('filters-above', below, `篩選在${what}之後（${lines(below)}）→ 移到${what}正上方`);
    if (!s.empty.length) add('empty-state', [], '沒有空狀態 → 沒資料、篩選沒結果時顯示說明與下一步（EmptyState）');
  }
  if (type === 'form-page') {
    const scope = s.forms.length ? (e) => s.forms.some((f) => e.i > f.i && e.anc.has('form')) : () => true;
    const subs = [...new Set([...s.submits, ...s.primary])].filter(scope);
    const lastSub = subs.reduce((a, e) => (!a || e.i > a.i ? e : a), null);
    const after = lastSub ? s.fields.filter((e) => e.i > lastSub.i && scope(e)) : [];
    if (lastSub && after.length) add('submit-at-end', [lastSub], `送出鈕之後還有 ${after.length} 個欄位（送出鈕${lastSub.where}）→ 送出與取消放在最後一個欄位之後`);
    notDisabled(subs);
    const inForm = s.fields.filter(scope), groups = s.heads.filter(scope);
    if (inForm.length > 8 && groups.length < 2) add('groups', [], `表單欄位 ${inForm.length} 個、分組標題 ${groups.length} 個 → 依主題分組，每組加標題`);
  }
  if (type === 'error-page' && !s.exits.length && !MAINT.test(rel)) add('way-out', [], '錯誤頁沒有按鈕或連結 → 至少給一條出路（回首頁、重新整理、返回上一頁）');
  if (type === 'detail-page') {
    const n = s.fields.length + s.dt;
    if (n > 12 && !s.tabs.length && s.heads.length < 2) add('sections', [], `欄位 ${n} 個，沒有頁籤或區塊標題 → 分頁籤（DetailTabs）或加區塊標題`);
  }
  if (type === 'dashboard') {
    const k = first(s.stats), body = first([...s.charts, ...s.tables]);
    if (k && body && body.i < k.i) add('kpi-first', [body], `數字卡在${body.k.has('chart') ? '圖表' : '表格'}之後（數字卡${k.where}）→ 數字卡移到最上方`);
    if (!k) add('kpi-first', [], '沒有數字卡 → 最重要的 3–5 個數字放最上方（StatRow）');
    if (s.looseStats.length) add('kpi-same-level', s.looseStats, `數字卡直接放在頁面上（${lines(s.looseStats)}）→ 用 <section class="ly-kpi"> 包住，和內容區塊同圓角、陰影、內距、間距`);
  }
  return out;
}

// ── 主流程 ─────────────────────────────────────────────
export function layout({ target = '.', cwd = process.cwd() } = {}) {
  const t0 = performance.now();
  cache.clear();
  const abs = path.resolve(cwd, target);
  if (!fs.existsSync(abs)) throw new Error(`找不到 ${target}`);
  const isDir = fs.statSync(abs).isDirectory();
  const { fw, root } = frameworkOf(isDir ? abs : path.dirname(abs));
  const scope = isDir ? abs : root;
  const files = walk(fs.existsSync(path.join(root, 'src')) && !scope.startsWith(path.join(root, 'src')) && scope === root ? path.join(root, 'src') : scope, [], /\.(ts|tsx|jsx|js|mjs|vue|html)$/);
  const projFiles = scope === root ? files : walk(fs.existsSync(path.join(root, 'src')) ? path.join(root, 'src') : root, [], /\.(ts|tsx|jsx|js|mjs|vue|html)$/);
  const base = loadIndex();
  const ix = Object.assign(Object.create(base), { $formComps: new Set(Object.entries(base.specs).filter(([, s]) => s.form).flatMap(([k]) => base.names[k]?.react || [])) });
  const ng = fw === 'angular' ? angularComponents(projFiles) : { bySel: new Map(), byClass: new Map() };
  let pages;
  if (!isDir) {
    let file = abs;
    if (fw === 'angular' && abs.endsWith('.ts')) { const c = [...ng.byClass.values()].find((x) => x.ts === abs); if (c) file = c.file; }
    pages = new Map([[file, 'file']]);
  } else {
    pages = findPages(root, projFiles, fw, ng);
    for (const f of [...pages.keys()]) if (!f.startsWith(abs)) pages.delete(f);
  }
  const rel = (f) => path.relative(cwd, f).split(path.sep).join('/') || path.basename(f);
  const specs = loadLayouts();
  const ctx = { fw, ix, ng };
  const result = [];
  for (const file of [...pages.keys()].sort()) {
    const f = load(file, fw); if (!f) continue;
    const ign = P.ignores(f.text, f.m.line);
    const off = ign.find((g) => g.file && g.rules.some((r) => r === 'layout' || r === '*') && g.reason);
    const nodes = flatten(file, ctx);
    for (const e of nodes) e.where = e.host ? `第 ${e.host.line} 行（在 <${e.via[0].tag}> 裡：${rel(e.file)}:${e.line}）` : `第 ${e.line} 行`;
    const s = signals(nodes);
    const c = classify(s, rel(file));
    // 不適用：錯誤頁、展示頁，或只有空狀態的頁面（路徑用專案內的相對路徑判斷）
    const inProj = path.relative(root, file).split(path.sep).join('/');
    const article = nodes.some((e) => !hidden(e) && (e.el.tag === 'article' || av(e.el, 'role') === 'article' || has(e.el, /(^|-)(rich-text[\w-]*|markdown|prose)$/i)));
    const bare = !article && !s.tables.length && !s.lists.length && !s.fields.length && !s.statW && !s.charts.length && !s.tabs.length && s.dt < 6;
    if ((NA.test(inProj) && c.type !== 'error-page') || (!c.type && bare && s.empty.length)) c.type = 'n/a';
    const page = { file: rel(file), how: pages.get(file), type: c.type, title: c.type === 'n/a' ? '不適用' : c.type ? specs[c.type]?.title : null, cands: c.cands, why: c.why, findings: [], ignored: !!off };
    if (process.env.AMOEBIC_LAYOUT_DEBUG) page.debug = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Array.isArray(v) ? v.map((e) => `${e.el.tag}@${e.where}${e.cond ? '?' : ''}`) : v]));
    if (c.type && c.type !== 'n/a' && !off) {
      for (const r of rules(c.type, s, inProj)) {
        const line = r.at ? (r.at.host ? r.at.host.line : r.at.line) : 1;
        if (ign.some((g) => !g.file && g.reason && g.rules.includes('layout') && (g.line === line || g.line === line - 1))) continue;
        const spec = (specs[c.type]?.rules.find((x) => x.id === r.rule)) || specs.shell?.rules.find((x) => x.id === r.rule);
        page.findings.push({ rule: r.rule, line, severity: spec?.severity || '中', msg: r.msg });
      }
      page.findings.sort((a, b) => '高中低'.indexOf(a.severity) - '高中低'.indexOf(b.severity) || a.line - b.line);
    }
    page.review = specs[c.type] ? (specs[c.type]?.rules || []).filter((r) => r.check === 'review').map((r) => ({ rule: r.id, severity: r.severity, msg: r.do })) : [];
    result.push(page);
  }
  return { pages: result, fw, ms: performance.now() - t0 };
}

export function formatLayout(res, { review = false } = {}) {
  const out = [];
  const count = { 'list-page': 0, 'detail-page': 0, 'form-page': 0, dashboard: 0, 'error-page': 0, shell: 0, 'n/a': 0, none: 0 };
  let bad = 0;
  for (const p of res.pages) {
    count[p.type || 'none']++;
    bad += p.findings.length;
    if (p.type === 'n/a') { out.push(`${p.file}  不適用（${p.why?.[0] === '登入頁' ? '登入頁不在版型範圍' : '展示頁或只有空狀態'}）`); continue; }
    if (!p.type) { out.push(`${p.file}  判斷不出 → 人工確認（${p.cands.length > 1 ? '像' + p.cands.map((c) => loadLayouts()[c].title).join('也像') : p.why.join('、') || '訊號不足'}）`); continue; }
    if (p.ignored) { out.push(`${p.file}  ${p.title}  已略過（amoebic-ignore-file layout）`); continue; }
    out.push(`${p.file}  ${p.title}  ${p.findings.length ? `${p.findings.length} 項不符` : '✓'}`);
    for (const f of p.findings) out.push(`  ✗ ${f.severity}｜${f.msg}（${f.rule}）`);
    if (review) for (const r of p.review) out.push(`  ? ${r.severity}｜${r.msg}（${r.rule}）`);
  }
  if (res.pages.some((p) => ['shell', 'dashboard', 'list-page', 'detail-page', 'form-page'].includes(p.type))) out.push('對齊、間距、圓角、陰影、手機抽屜：頁面跑起來後用 npx amoebic measure <網址> 實際量（1920～390 六種寬度）');
  if (!res.pages.length) out.push('找不到頁面：指定頁面檔案，例 npx amoebic layout src/app/orders/order-list.html');
  const tally = TYPES.map((t) => `${loadLayouts()[t].title} ${count[t]}`).concat(`判斷不出 ${count.none}`, `不適用 ${count['n/a']}`).join('、');
  out.push(`總覽：${res.pages.length} 頁｜${tally}｜不符 ${bad} 項｜${Math.round(res.ms)}ms`);
  // 說明：列出這次出現的版型（沒有就舉清單頁為例）
  const seen = TYPES.filter((t) => count[t]).map((t) => loadLayouts()[t].title);
  out.push(`說明：npx amoebic explain ${seen.length ? seen.join('｜') : '清單頁'}${review ? '' : '｜人工驗收項目：--review'}`);
  return out.join('\n');
}
