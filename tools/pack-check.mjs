// 安裝測試：把 6 個套件打包成安裝檔（npm pack），裝進一個全新的專案，確認「別人裝了能用」。
// 檢查：安裝檔內容（有 dist、沒有原始碼）、執行期能載入、樣式路徑解析得到、React／Vue／Angular 的型別檢查通過。
// 用法：先 npm run build:packages，再 npm run pack:check（在 repo 根目錄）
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-pack-'));
const tgz = path.join(tmp, 'tgz'), app = path.join(tmp, 'app');
fs.mkdirSync(tgz); fs.mkdirSync(app);
const sh = (cmd, cwd) => execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
let bad = 0;
const ok = (cond, msg) => { console.log((cond ? '✓ ' : '✗ ') + msg); if (!cond) bad++; };

// 1. 打包（Angular 從 ng-packagr 的 dist 打包）
const PKGS = { core: 'packages/core', tokens: 'packages/tokens', styles: 'packages/styles', react: 'packages/react', vue: 'packages/vue', angular: 'packages/angular/dist' };
const files = {};
for (const [k, dir] of Object.entries(PKGS)) {
  const [info] = JSON.parse(sh(`npm pack --json --pack-destination "${tgz}"`, path.join(root, dir)));
  files[k] = info.files.map((f) => f.path);
  ok(!files[k].some((f) => f.startsWith('src/')), `${info.name}：${info.files.length} 個檔案、${(info.size / 1024).toFixed(0)} KB，不含原始碼`);
}
ok(files.core.includes('dist/table.d.ts'), 'core 有型別檔');
// skill：入口＋references/ 全部都要打包，內容和 repo 的 skills/ 一樣
const skillFiles = fs.readdirSync(path.join(root, 'skills'), { recursive: true }).map((f) => 'skills/' + String(f).split(path.sep).join('/')).filter((f) => fs.statSync(path.join(root, f)).isFile());
ok(skillFiles.includes('skills/amoebic-ui/SKILL.md') && skillFiles.every((f) => files.styles.includes(f) && fs.readFileSync(path.join(root, 'packages/styles', f), 'utf8') === fs.readFileSync(path.join(root, f), 'utf8')), `styles 附 AI skill（${skillFiles.length} 個檔，npx skills sync 從套件連結），內容和 repo 的 skills/ 一致`);
ok(files.styles.filter((f) => f.startsWith('blocks/')).length === fs.readdirSync(path.join(root, 'blocks')).length, 'styles 有積木規格（blocks/）');
ok(files.react.includes('dist/index.d.ts') && files.vue.includes('dist/index.d.ts'), 'react、vue 有型別檔');
ok(files.angular.some((f) => f.startsWith('fesm2022/')), 'angular 是 Angular 套件格式（fesm2022）');
ok(/^['"]use client['"];/.test(fs.readFileSync(path.join(root, 'packages/react/dist/index.js'), 'utf8')), "react 入口第一行是 'use client'（Next.js Server Component 可直接引入）");

// 2. 全新專案安裝（只裝安裝檔與框架本身）
const tarballs = fs.readdirSync(tgz).map((f) => `"${path.join(tgz, f)}"`).join(' ');
fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
const ng = JSON.parse(fs.readFileSync(path.join(root, 'packages/angular/package.json'), 'utf8')).devDependencies;
sh(`npm install --no-audit --no-fund --prefer-offline ${tarballs} react@18 react-dom@18 @types/react@18 vue@3 @angular/core@${ng['@angular/core']} @angular/common@${ng['@angular/common']} @angular/platform-browser@${ng['@angular/platform-browser']} @angular/forms@${ng['@angular/forms']} rxjs@7 typescript@~6.0.2`, app);
console.log('✓ 全新專案安裝完成');

// 3. 執行期載入（Node 直接 import，驗證 exports 對得上）
const run = (code) => { try { return sh(`node --input-type=module -e "${code}"`, app).trim(); } catch (e) { return 'ERR ' + e.stderr.split('\n')[0]; } };
ok(run("import { sortRows } from '@wucarson/amoebic-core/table'; console.log(typeof sortRows)") === 'function', 'import @wucarson/amoebic-core/table');
ok(run("import { tokens } from '@wucarson/amoebic-tokens'; console.log(typeof tokens.color)") === 'object', 'import @wucarson/amoebic-tokens');
ok(run("import { createRequire } from 'node:module'; const r = createRequire(process.cwd() + '/'); console.log(r.resolve('@wucarson/amoebic-styles/components.css').endsWith('components.css'))") === 'true', '解析 @wucarson/amoebic-styles/components.css');

// 4. 型別檢查：照文件的用法各寫一段
fs.mkdirSync(path.join(app, 'src'));
fs.writeFileSync(path.join(app, 'src/react.tsx'), `import { Button, DataTable, Switch, type TableColumn } from '@wucarson/amoebic-react';
const cols: TableColumn[] = [];
export const A = () => <><Button variant="outline">取消</Button><Switch checked={true} onChange={() => {}} label="提醒" /><DataTable label="案件" columns={cols} rows={[]} /></>;
`);
fs.writeFileSync(path.join(app, 'src/vue.ts'), `import { defineComponent, h } from 'vue';
import { Button, DataTable } from '@wucarson/amoebic-vue';
export const A = defineComponent(() => () => [h(Button, { variant: 'outline' }, () => '取消'), h(DataTable, { label: '案件', columns: [], rows: [] })]);
`);
fs.writeFileSync(path.join(app, 'src/angular.ts'), `import { Component } from '@angular/core';
import { Button, DataTable, Switch } from '@wucarson/amoebic-angular';
@Component({ selector: 'x-a', imports: [Button, DataTable, Switch], template: '' })
export class A {}
`);
fs.writeFileSync(path.join(app, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['ES2022', 'DOM'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: false, experimentalDecorators: true, types: [] }, include: ['src'] }));
try { sh('npx tsc -p .', app); ok(true, '型別檢查：React、Vue、Angular 用法都通過'); }
catch (e) { ok(false, '型別檢查失敗：\n' + (e.stdout || e.stderr).split('\n').slice(0, 15).join('\n')); }

// 5. 專案檢查：npx amoebic 從安裝檔執行（bin 有連結、check 資料有打包）
fs.writeFileSync(path.join(app, 'src/main.ts'), "import '@wucarson/amoebic-tokens/tokens.css';\nimport '@wucarson/amoebic-styles/components.css';\n");
const amoebic = (args) => { try { return { code: 0, out: sh(`npx --no-install amoebic ${args}`, app) }; } catch (e) { return { code: e.status, out: (e.stdout || '') + (e.stderr || '') }; } };
let r = amoebic('check src');
ok(r.code === 0 && r.out.includes('✓'), `npx amoebic check：照文件寫的專案沒有問題（${r.out.trim().split('\n').pop()}）`);
fs.writeFileSync(path.join(app, 'src/bad.css'), '.card { color: #1a66f0; border-radius: 10px; }\n');
r = amoebic('check src');
ok(r.code === 2 && r.out.includes('var(--color-primary)'), 'npx amoebic check：寫死色碼會被抓到，結束代碼 2');
r = amoebic('check src --fix');
const fixedCss = fs.readFileSync(path.join(app, 'src/bad.css'), 'utf8');
ok(r.code === 0 && fixedCss.includes('var(--color-primary)') && fixedCss.includes('var(--radius-control)'), `npx amoebic check --fix：換成 token（${fixedCss.trim()}）`);
r = amoebic('explain Switch');
ok(r.code === 0 && r.out.includes('Switch') && r.out.trim().split('\n').length <= 10, 'npx amoebic explain Switch：10 行內');
// 已安裝的 tokens.css 換成紫色：建議要跟著實際的值
const tokFile = path.join(app, 'node_modules/@wucarson/amoebic-tokens/tokens.css');
fs.writeFileSync(tokFile, fs.readFileSync(tokFile, 'utf8').replace('--color-primary: #1a66f0;', '--color-primary: #7c3aed;'));
fs.writeFileSync(path.join(app, 'src/bad.css'), '.card { color: #7c3aed; }\n');
r = amoebic('check src');
ok(r.code === 2 && r.out.includes('#7c3aed → var(--color-primary)'), `npx amoebic check：主色改紫色後，建議跟著已安裝的 tokens.css（${r.out.trim().split('\n')[0]}）`);
// 下載包鎖定：appearance.json 寫 locked，重新定義主色要被擋
fs.rmSync(path.join(app, 'src/bad.css'));
fs.writeFileSync(path.join(app, 'src/theme.css'), ':root { --color-primary: #e11d48; }\n');
const lockFile = path.join(app, 'node_modules/@wucarson/amoebic-styles/appearance.json');
fs.writeFileSync(lockFile, JSON.stringify({ schemaVersion: 1, locked: true, attributes: {}, sha256: {} }));
r = amoebic('check src');
ok(r.code === 2 && r.out.includes('appearance') && r.out.includes('--color-primary'), `npx amoebic check：下載包鎖定時改主色會被擋（${r.out.trim().split('\n')[0]}）`);
fs.rmSync(lockFile);
r = amoebic('check src');
ok(r.code === 0, `npx amoebic check：沒有鎖定檔時照舊可以改主色（${r.out.trim().split('\n').pop()}）`);
// 元件草稿：amoebic-custom/*.json → npx amoebic missing 列出、--issue 產生內文
fs.mkdirSync(path.join(app, 'amoebic-custom'), { recursive: true });
fs.writeFileSync(path.join(app, 'amoebic-custom/rating.json'), JSON.stringify({ name: 'rating', title: '評分', use: '給 1–5 顆星的評分。', considered: [{ use: 'segmented', reason: '要能半顆星' }], parts: [{ name: 'root', selector: '.x-rating', element: 'div', classes: { 'x-rating': '外層' } }] }));
fs.writeFileSync(path.join(app, 'src/Rating.tsx'), 'export const R = () => <div className="x-rating">★</div>;\n');
r = amoebic('missing');
const issueOut = amoebic('missing --issue rating');
ok(r.code === 0 && r.out.includes('評分（rating）') && r.out.includes('用在 1 處') && issueOut.code === 0 && issueOut.out.includes('[元件需求] 評分'), `npx amoebic missing：${r.out.trim().split('\n')[0]}`);

console.log(bad ? `\n${bad} 項失敗（暫存資料夾：${tmp}）` : '\n全部通過');
if (!bad) fs.rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
