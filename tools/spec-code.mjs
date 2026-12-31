/**
 * 規格頁的程式碼檢查：index.html 裡 PKG_SPEC 的範例，用 React／Vue／Angular 真正的編譯器編一次；
 * 參數表（名稱、型別、預設值）和 React 套件原始碼比對。對不上就報錯，避免頁面寫了套件沒有的寫法。
 * 用法：node tools/spec-code.mjs（要先 npm run build:packages）
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'tools/out/spec-code');
const html = fs.readFileSync(process.env.SPEC_HTML || path.join(root, 'index.html'), 'utf8');
const src = html.match(/const PKG_SPEC = \/\*pkg-spec\*\/([\s\S]*?)\/\*end\*\//)?.[1];
if (!src) { console.error('找不到 PKG_SPEC'); process.exit(1); }
const spec = new Function(`return ${src}`)();
const errs = [];
const useOf = (k, fw) => k.use[fw] || k.use;
const tyOf = (x, fw) => x.t?.[fw] || x.t || (x.fn ? 'unknown' : x.call ? (x.call === true ? '() => void' : x.call) : typeof x), valOf = (x) => JSON.stringify(x.t ? x.v : x);   // vars 的型別與初始值；fn＝Angular 範例用的函式
const stateSrc = fs.readFileSync(path.join(root, 'packages/react/src/DataState.tsx'), 'utf8');   // DataTable、圖表共用的 DataStateProps
const formTsx = fs.readFileSync(path.join(root, 'packages/react/src/form.tsx'), 'utf8');

// ---- 參數表：和 React 套件的 Props 比對 ----
const coreDir = path.join(root, 'packages/core/src'), coreSrc = fs.readdirSync(coreDir).map((f) => fs.readFileSync(path.join(coreDir, f), 'utf8')).join('\n');
const norm = (t) => t.replace(/\s+/g, ' ').replace(/"/g, "'").trim();
const FREE = new Set(['style', 'className', 'children', "'aria-label'"]);   // 每個元件都有的，不列進參數表
for (const [id, k] of Object.entries(spec)) {
  if (k.np) continue;   // 還沒做進套件：沒有範例與參數可比對
  const main = k.main || useOf(k, 'react').split(',')[0].trim(), names = [main, ...(k.also || [])], file = path.join(root, `packages/react/src/${k.file || main}.tsx`);
  const sf = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const props = new Map(), defs = new Map(); let ext = '';
  if (/interface \w+ extends FieldProps/.test(sf.text)) ts.createSourceFile('form.tsx', formTsx, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX).forEachChild((n) => {   // name、disabled、onBlur 是共用的
    if (ts.isInterfaceDeclaration(n) && n.name.text === 'FieldProps') n.members.forEach((m) => props.set(m.name.getText(), { type: norm(m.type.getText()), opt: true }));
  });
  sf.forEachChild((n) => {
    if (ts.isInterfaceDeclaration(n) && (names.some((x) => n.name.text === `${x}Props`) || n.name.text === 'Base' && /extends Base/.test(sf.text))) {
      ext = (n.heritageClauses || []).map((h) => h.getText(sf)).join(' ');
      const base = (coreSrc + stateSrc).match(new RegExp(`export interface ${ext.match(/extends (\w+)$/)?.[1] || '-'} \\{[\\s\\S]*?\\n\\}`))?.[0];
      if (base) ts.createSourceFile('x.ts', base, ts.ScriptTarget.Latest, true).statements[0].members.forEach((m) => props.set(m.name.getText(), { type: norm(m.type.getText()), opt: !!m.questionToken }));
      n.members.forEach((m) => props.has(m.name.getText(sf)) || props.set(m.name.getText(sf), { type: norm(m.type.getText(sf)), opt: !!m.questionToken }));
    }
    if (ts.isFunctionDeclaration(n) && names.includes(n.name?.text) || ts.isVariableStatement(n) && n.declarationList.declarations[0].name.getText(sf) === main) {
      if (ts.isFunctionDeclaration(n) && n.name.text === main && n.parameters[0]?.type && ts.isTypeLiteralNode(n.parameters[0].type)) n.parameters[0].type.members.forEach((m) => props.set(m.name.getText(sf), { type: norm(m.type.getText(sf)), opt: !!m.questionToken }));   // 型別直接寫在參數上（Icon）
      const pt = ts.isFunctionDeclaration(n) && n.name.text === main && n.parameters[0]?.type;
      if (pt && ts.isIntersectionTypeNode(pt)) pt.types.forEach((t) => {
        const ms = ts.isTypeLiteralNode(t) ? t.members : ts.createSourceFile('x.ts', coreSrc.match(new RegExp(`export interface ${t.getText(sf)} \\{[\\s\\S]*?\\n\\}`))?.[0] || '', ts.ScriptTarget.Latest, true).statements[0]?.members;
        ms?.forEach((m) => props.set(m.name.getText(), { type: norm(m.type.getText()), opt: !!m.questionToken }));
      });
      const fn = ts.isFunctionDeclaration(n) ? n : n.declarationList.declarations[0].initializer.arguments?.[0], p = fn?.parameters?.[0]?.name;   // forwardRef(function X({ … }))
      if (p && ts.isObjectBindingPattern(p)) p.elements.forEach((e) => e.initializer && !defs.has((e.propertyName || e.name).getText(sf)) && defs.set((e.propertyName || e.name).getText(sf), norm(e.initializer.getText(sf))));
    }
  });
  if (!props.size) { errs.push(`${id}：在 ${main}.tsx 找不到 ${main}Props`); continue; }
  const rows = new Map(k.api.map((r) => [r[0], r]));
  for (const [name, p] of props) if (!FREE.has(name) && !rows.has(name)) errs.push(`${id}：參數表少了 ${name}（${p.type}）`);
  for (const [name, [, type, def]] of rows) {
    const p = props.get(name);
    if (!p) { if (/^sound\.\w+$/.test(name) && new RegExp(`\\b${name.slice(6)}\\s*[(:]`).test(coreSrc)) continue; if (!(name === 'disabled' && /ButtonHTMLAttributes|InputHTMLAttributes/.test(ext))) errs.push(`${id}：參數表的 ${name} 套件沒有`); continue; }
    if (norm(type) !== p.type) errs.push(`${id}：${name} 型別不同，頁面 ${type}、套件 ${p.type}`);
    let d = defs.get(name) ?? (p.type === 'boolean' && (p.opt || !/必填/.test(def)) ? 'false' : '—');
    if (p.type === 'boolean' && norm(def) === '—' && !defs.has(name)) continue;   // 有給才生效的切換值
    if (/^[A-Z_]+$/.test(d)) d = coreSrc.match(new RegExp(`const ${d} = ([^;]+);`))?.[1] ?? d;   // 預設值是常數時比對實際的值
    if (/^[a-z]+$/.test(d) && /=>/.test(p.type)) d = '—';   // 預設是套件內部的函式
    if (/^[A-Z_]+\.\w+$/.test(d)) { const [o, m] = d.split('.'); d = coreSrc.match(new RegExp(`const ${o} = \\{.*?${m}: ('[^']*')`))?.[1] ?? d; }
    if (norm(def).replace(/（必填）/, '') !== d) errs.push(`${id}：${name} 預設值不同，頁面 ${def}、套件 ${d}`);
  }
  if (k.val.length !== k.code.length) errs.push(`${id}：val 與 code 數量不同`);
}

// ---- 範例：三個框架各編譯一次 ----
fs.rmSync(out, { recursive: true, force: true });
const dir = { react: path.join(out, 'react'), vue: path.join(out, 'vue'), ng: path.join(out, 'ng') };
Object.values(dir).forEach((d) => fs.mkdirSync(d, { recursive: true }));
const base = { target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', strict: true, skipLibCheck: true, noEmit: true };
const w = (d, f, s) => fs.writeFileSync(path.join(d, f), typeof s === 'string' ? s : JSON.stringify(s, null, 1));
for (const [id, k] of Object.entries(spec)) {
  if (k.np) continue;   // 還沒做進套件：沒有範例與參數可比對
  const names = (fw) => `{ ${useOf(k, fw)} }`, vars = Object.entries(k.vars || {}), all = (fw) => k.code.filter(Boolean).map((c) => c[fw]).join('\n'), n = id.replace(/\W/g, '_');
  w(dir.react, `${n}.tsx`, `import ${names('react')} from '@wucarson/amoebic-react';\n${vars.map(([v, x]) => `declare const ${v}: ${tyOf(x, 'react')}, set${v[0].toUpperCase() + v.slice(1)}: (v: ${tyOf(x, 'react')}) => void;\n`).join('')}export const x = <>\n${all('react')}\n</>;\n`);
  w(dir.vue, `${n}.vue`, `<script setup lang="ts">\nimport { ref } from 'vue';\nimport ${names('vue')} from '@wucarson/amoebic-vue';\n${vars.map(([v, x]) => x.call ? `const ${v}: ${tyOf(x)} = () => {};` : `const ${v} = ref<${tyOf(x, 'vue')}>(${valOf(x)});`).join('\n')}\n</script>\n<template>\n${all('vue')}\n</template>\n`);
  w(dir.ng, `${n}.ts`, `import { Component, signal } from '@angular/core';\nimport ${names('ng')} from '@wucarson/amoebic-angular';\n@Component({ selector: 'x-${n.replace(/_/g, '-')}', imports: [${useOf(k, 'ng').split(', ').filter((x) => /^[A-Z]/.test(x)).join(', ')}], template: \`${all('ng').replace(/[`$\\]/g, '\\$&')}\` })\nexport class X_${n} { ${useOf(k, 'ng').split(', ').filter((x) => /^[a-z]/.test(x)).map((x) => `${x} = ${x}; `).join('')}${vars.map(([v, x]) => x.call ? `${v}(..._: any[]) {}` : `${v} = ${x.fn || `signal<${tyOf(x, 'ng')}>(${valOf(x)})`};`).join(' ')} }\n`);
}
w(dir.react, 'tsconfig.json', { compilerOptions: { ...base, jsx: 'react-jsx' }, include: ['*.tsx'] });
w(dir.vue, 'tsconfig.json', { compilerOptions: { ...base, jsx: 'preserve' }, vueCompilerOptions: { checkUnknownProps: true, fallthroughAttributes: true, dataAttributes: ['data-*', 'aria-*'] }, include: ['*.vue'] });
w(dir.ng, 'tsconfig.json', { compilerOptions: { ...base, experimentalDecorators: true, paths: { '@wucarson/amoebic-angular': [path.join(root, 'packages/angular/dist')] } }, angularCompilerOptions: { strictTemplates: true }, include: ['*.ts'] });
const run = (label, js, args) => new Promise((done) => {
  const p = spawn(process.execPath, [path.join(root, 'node_modules', js), ...args], { cwd: root }); let t = '';
  p.stdout.on('data', (d) => (t += d)); p.stderr.on('data', (d) => (t += d));
  p.on('close', (c) => { if (c) errs.push(`${label} 編譯失敗：\n${t.trim()}`); else console.log(`✓ ${label} 範例編譯通過`); done(); });
});
await Promise.all([
  run('React', 'typescript/bin/tsc', ['-p', dir.react]),
  run('Vue', 'vue-tsc/bin/vue-tsc.js', ['-p', dir.vue]),
  run('Angular', '@angular/compiler-cli/bundles/src/bin/ngc.js', ['-p', dir.ng]),
]);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`✓ 參數表和套件一致（${Object.values(spec).filter((k) => !k.np).length} 個元件）`);
