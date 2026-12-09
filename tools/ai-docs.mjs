// 產生套件內給 AI 的說明（不需要瀏覽器，npm run build:packages 會先跑）：
//   packages/styles/contracts/*.json   規格檔（從 contracts/ 複製）
//   packages/{react,vue,angular}/AI.md 使用規則＋元件清單（元件名稱從各框架原始碼讀）
// packages/styles/COMPONENTS.md（HTML 結構）由 tools/export.mjs 從展示牆匯出。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const read = (...p) => fs.readFileSync(at(...p), 'utf8');

// 1. 規格檔
const contracts = fs.readdirSync(at('contracts')).filter((f) => f.endsWith('.json')).sort();
const out = at('packages', 'styles', 'contracts');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of contracts) fs.copyFileSync(at('contracts', f), path.join(out, f));
const specs = contracts.filter((f) => f !== 'contract.schema.json').map((f) => JSON.parse(read('contracts', f)));

// 版型規格：layouts/*.json → packages/styles/layouts/（npx amoebic layout／explain 讀這份），並嵌進元件牆的「版型」區
const lyFiles = fs.readdirSync(at('layouts')).filter((f) => f.endsWith('.json')).sort();
const lyOut = at('packages', 'styles', 'layouts');
fs.rmSync(lyOut, { recursive: true, force: true });
fs.mkdirSync(lyOut, { recursive: true });
for (const f of lyFiles) fs.copyFileSync(at('layouts', f), path.join(lyOut, f));
{
  const data = Object.fromEntries(lyFiles.map((f) => { const j = JSON.parse(read('layouts', f)); return [j.name, j]; }));
  const wall = read('index.html');
  const open = '<script type="application/json" id="ly-data">', close = '</script>';
  const a = wall.indexOf(open), b = a < 0 ? -1 : wall.indexOf(close, a);
  if (a < 0 || b < 0) throw new Error('index.html 找不到 <script id="ly-data">');
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const next = wall.slice(0, a + open.length) + json + wall.slice(b);
  if (next !== wall) fs.writeFileSync(at('index.html'), next);
  console.log(`已產生 packages/styles/layouts（${lyFiles.length} 份），並同步到元件牆`);
}

// 2. 各框架實際匯出的元件名稱
const exportsOf = (file) => new Set([...read(file).matchAll(/export\s*\{([^}]*)\}/g)].flatMap(([, s]) => s.split(',').map((x) => x.trim()).filter((x) => x && !x.startsWith('type ')).map((x) => x.split(/\s+as\s+/).pop())));
const NG = {};   // Angular 類別名 → 標記
for (const f of fs.readdirSync(at('packages', 'angular', 'src'))) {
  for (const [, sel, cls] of read('packages', 'angular', 'src', f).matchAll(/selector:\s*'([^']+)'[\s\S]*?export class (\w+)/g)) {
    const m = sel.split(',')[0].trim().match(/^([\w-]*)\[(\w+)\]$/);
    if (m) NG[cls] = `<${m[1] || 'div'} ${m[2]}>`;
  }
}
const FW = {
  react: { label: 'React', pkg: '@wucarson/amoebic-react', names: exportsOf('packages/react/src/index.ts') },
  vue: { label: 'Vue', pkg: '@wucarson/amoebic-vue', names: exportsOf('packages/vue/src/index.ts') },
  angular: { label: 'Angular', pkg: '@wucarson/amoebic-angular', names: new Set(Object.keys(NG)) },
};

// 規格名 → 元件名（同名的照 PascalCase；例外列在這裡）
const pascal = (s) => s.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const MAIN = { dialog: 'ConfirmDialog', 'hold-to-confirm': 'HoldConfirm', toast: 'Toaster' };
const EXTRA = { checkbox: ['CheckboxList'], menu: ['MenuPanel'], 'form-field': ['TextField', 'FieldControl'], 'data-table': ['DueCell', 'SortTh', 'TableCell'], toast: ['toast()'] };
const comps = (name, fw) => [MAIN[name] || pascal(name), ...(EXTRA[name] || [])].filter((n) => n.endsWith('()') || FW[fw].names.has(n));
const shown = (n, fw) => (fw === 'angular' && NG[n] ? `\`${NG[n]}\`（${n}）` : `\`${n}\``);
const nameOf = Object.fromEntries(specs.map((s) => [s.name, s]));
const insteadText = (s, fw) => (s.instead || []).map((x) => `${x.when} → ${nameOf[x.use] ? comps(x.use, fw).slice(0, 1).map((n) => shown(n, fw)).join('') : x.use}`).join('；');

const missing = [];
for (const s of specs) for (const fw of Object.keys(FW)) if (!comps(s.name, fw).length) missing.push(`${fw}:${s.name}`);
if (missing.length) { console.error('找不到元件：' + missing.join(', ')); process.exit(1); }

// 3. 每個框架的範例與 AI.md
const EXAMPLE = {
  react: `\`\`\`tsx
import '@wucarson/amoebic-tokens/tokens.css';        // 入口引入一次：token（自訂樣式用）
import '@wucarson/amoebic-styles/components.css';    // 入口引入一次：元件樣式
import { Button, Combo, DataTable, FormField, RadioGroup, StatusBadge, TextField, type BadgeTone } from '@wucarson/amoebic-react';

<TextField label="案件名稱" required value={title} onChange={(e) => setTitle(e.target.value)} />
<FormField label="所屬專案" required>
  <Combo inField label="所屬專案" items={projects} value={project} onChange={setProject} />
</FormField>
{/* 單選、勾選清單、日期：FormField 加 group，不再包一層框 */}
<FormField label="案件類型" required group error={typeError}>
  <RadioGroup aria-label="案件類型" options={types} value={type} onChange={setType} />
</FormField>
<Button variant="primary" onClick={save}>儲存</Button>

{/* 儲存格放元件：cells＝欄位 key → 內容 */}
<DataTable label="案件列表" columns={columns} rows={rows}
  cells={{ status: (row) => <StatusBadge label={String(row.status)} tone={row.tone as BadgeTone} /> }} />
\`\`\``,
  vue: `\`\`\`vue
<script setup lang="ts">
import '@wucarson/amoebic-tokens/tokens.css';        // 入口引入一次：token（自訂樣式用）
import '@wucarson/amoebic-styles/components.css';    // 入口引入一次：元件樣式
import { Button, Combo, DataTable, FormField, RadioGroup, StatusBadge, TextField } from '@wucarson/amoebic-vue';
</script>

<template>
  <TextField label="案件名稱" required v-model="title" />
  <FormField label="所屬專案" required>
    <Combo in-field label="所屬專案" :items="projects" v-model="project" />
  </FormField>
  <!-- 單選、勾選清單、日期：FormField 加 group，不再包一層框 -->
  <FormField label="案件類型" required group :error="typeError">
    <RadioGroup aria-label="案件類型" :options="types" v-model="type" />
  </FormField>
  <Button variant="primary" @click="save">儲存</Button>

  <!-- 儲存格放元件：插槽 #cell-欄位 key -->
  <DataTable label="案件列表" :columns="columns" :rows="rows">
    <template #cell-status="{ row }"><StatusBadge :label="row.status" :tone="row.tone" /></template>
  </DataTable>
</template>
\`\`\``,
  angular: `\`\`\`ts
// styles.css：
//   @import '@wucarson/amoebic-tokens/tokens.css';   token（自訂樣式用）
//   @import '@wucarson/amoebic-styles';              元件樣式
import { Button, Combo, DataTable, FieldControl, FormField, RadioGroup, StatusBadge, TableCell } from '@wucarson/amoebic-angular';
@Component({ imports: [Button, Combo, DataTable, FieldControl, FormField, RadioGroup, StatusBadge, TableCell, FormsModule], template: \`
  <div ccFormField label="案件名稱" [required]="true" htmlFor="title">
    <input ccFieldControl id="title" [(ngModel)]="title">
  </div>
  <div ccFormField label="所屬專案" [required]="true">
    <div ccCombo label="所屬專案" [items]="projects" [(value)]="project"></div>
  </div>
  <!-- 單選、勾選清單、日期：加 [group]="true"，不再包一層框 -->
  <div ccFormField label="案件類型" [required]="true" [group]="true" [error]="typeError">
    <div ccRadioGroup aria-label="案件類型" [options]="types" [(value)]="type"></div>
  </div>
  <button ccButton variant="primary" (click)="save()">儲存</button>

  <!-- 儲存格放元件：ng-template ccCell="欄位 key" -->
  <div ccDataTable label="案件列表" [columns]="columns" [rows]="rows">
    <ng-template ccCell="status" let-row><span ccStatusBadge [label]="row.status" [tone]="row.tone"></span></ng-template>
  </div>
\` })
\`\`\``,
};
const INSTALL = (pkg) => `\`npm i ${pkg} @wucarson/amoebic-styles @wucarson/amoebic-tokens\`（三個都要列在 package.json；套件在 GitHub Packages，專案要有 \`.npmrc\`）`;
const BIND = {
  react: '表單值：`value`＋`onChange`（受控）或 `defaultValue`＋`name`（非受控）；勾選類用 `checked`。',
  vue: '表單值一律 `v-model`（勾選類綁 `checked`，其餘綁 `value`）。',
  angular: '表單值：`[(value)]`／`[(checked)]`，或 `ngModel`、`formControlName`（都實作 ControlValueAccessor）。',
};

for (const [fw, f] of Object.entries(FW)) {
  const rows = specs.map((s) => `| ${s.title}（${s.name}） | ${comps(s.name, fw).map((n) => shown(n, fw)).join('、')} | ${s.use || ''} | ${insteadText(s, fw)} |`).join('\n');
  const md = `# Amoebic UI：給 AI 的使用規則（${f.label}）

這份檔案隨 \`${f.pkg}\` 發佈。在專案裡寫介面前先讀完。

## 規則
1. **用套件，不要重刻**：下表有的元件一律從 \`${f.pkg}\` 引入。不要自己寫同樣的元件，也不要用其他 UI 函式庫或 Tailwind 重做外觀。
2. **安裝與引入**：${INSTALL(f.pkg)}。入口各引入一次 \`@wucarson/amoebic-tokens/tokens.css\` 和 \`@wucarson/amoebic-styles\`（見範例）。不要覆寫元件的 class。
3. **顏色、尺寸用 token**：寫版面或自訂樣式時用 CSS 變數（\`--color-*\`、\`--radius-*\`、\`--space-*\`、\`--text-*\`、\`--shadow-*\`），不要寫死色碼與數值。
4. **要改外觀就改 token**：在 \`:root\` 或元件外層改值，元件會一起變。下載包（\`node_modules/@wucarson/amoebic-styles/appearance.json\` 寫 \`locked: true\`）的外觀已鎖定：不要改 token、\`data-ui\`、套件樣式檔；要換外觀回元件牆調好再下載。
   - 狀態：\`--state-hover-bg\`、\`--state-selected-bg\`、\`--state-selected-fg\`、\`--state-checked\`、\`--state-disabled-*\`、\`--state-focus-ring\`
   - 控制項：\`--control-height-sm|md|lg\`、\`--control-padding-x\`、\`--control-radius\`
5. **套件沒有的元件**：先寫草稿 \`amoebic-custom/<名稱>.json\`（格式同規格檔，多寫 \`considered\`：考慮過哪些元件、為什麼不適合；說明：\`npx amoebic explain custom\`），照草稿用上面同一套 token 做，狀態 class 照慣例（\`.on\` 選中、\`.open\` 展開、\`.dis\` 停用、\`.bad\` 錯誤），滑過與聚焦用 \`:hover\`、\`:focus-visible\`。完成時跑 \`npx amoebic missing\` 回報給使用者；使用者同意前不要送 issue。
6. **常見組合**：單選、勾選清單、日期要標籤或錯誤訊息時，包在表單欄位的群組用法（group）裡，不要自己拼標籤；表格儲存格要放徽章等元件時用自訂儲存格（見範例），不要自己做表格。
7. **無障礙照規格檔**：鍵盤、role、aria 由元件處理；要的 \`label\`／\`aria-label\` 一定要給。
8. ${BIND[fw]}
9. **版面照版型**：新頁面先看 \`npx amoebic explain 清單頁\`（或詳情頁、表單頁、儀表板、登入頁、錯誤頁、外框），外框與區域用 \`.ly-*\` class（\`ly-page\`＋\`data-layout\`、\`ly-head\`、\`ly-filters\`、\`ly-body\`…），間距用 \`--layout-gap\`、\`--layout-gutter\`；改既有頁面前先跑 \`npx amoebic layout <頁面>\`，照報告與 \`migrate\` 步驟改。
10. **完成前跑 \`npx amoebic check --changed\`**：照訊息 \`→\` 後面的修法改到 \`✓ 沒有問題\`；寫死的值等於 token 時 \`--fix\` 自動換；看不懂規則用 \`npx amoebic explain <規則>\`。刻意的例外寫 \`// amoebic-ignore <規則>: 原因\`。

## 範例
${EXAMPLE[fw]}

## 元件（${specs.length} 個）
| 元件 | 用法 | 使用時機 | 不適合時改用 |
|---|---|---|---|
${rows}

## 細節去哪裡查
| 要查什麼 | 去哪裡 |
|---|---|
| 元件重點（用法、改用時機、讀屏名稱、表單值、鍵盤） | \`npx amoebic explain <元件>\`（十行內，先用這個） |
| 狀態、可調 token | \`node_modules/@wucarson/amoebic-styles/contracts/<元件>.json\` |
| HTML 結構、參數 | \`node_modules/@wucarson/amoebic-styles/COMPONENTS.md\`：搜尋 \`## <元件中文名>\` 只讀那一段（整份約 15 萬字） |
| 版型（區域、規則、窄螢幕、骨架） | \`npx amoebic explain <版型>\`；完整規格 \`node_modules/@wucarson/amoebic-styles/layouts/<版型>.json\` |
| 全部 token | \`node_modules/@wucarson/amoebic-tokens/tokens.css\` |
| 參數型別 | 套件的 \`.d.ts\` |
`;
  fs.writeFileSync(at('packages', fw, 'AI.md'), md);
}
console.log(`已產生 packages/styles/contracts（${specs.length} 份）、packages/{react,vue,angular}/AI.md`);

// 4. 專案檢查資料 packages/styles/check/index.json（npx amoebic check 讀這個檔；全部從現有來源產生）
{
  // 外觀（token、元件 class）不放這裡：檢查時讀專案實際安裝的 tokens.css、components.css
  // Angular：屬性 → 類別、限定標籤
  const ng = {}, ngRequired = {};
  for (const f of fs.readdirSync(at('packages', 'angular', 'src'))) {
    const src = read('packages', 'angular', 'src', f);
    for (const [, sel, cls, body] of src.matchAll(/selector:\s*'([^']+)'[\s\S]*?export class (\w+)([\s\S]*?)(?=\n@|$)/g)) {
      for (const one of sel.split(',')) {
        const m = one.trim().match(/^([\w-]*)\[(\w+)\]$/);
        if (m) (ng[m[2]] ||= { name: cls, tags: [] }).tags.push(m[1] || '*');
      }
      const req = [...body.matchAll(/readonly (\w+) = input\.required/g)].map((m) => m[1]);
      if (req.length) ngRequired[cls] = req;
    }
  }
  // 規格名 → 各框架元件名
  const names = {};
  for (const s of specs) names[s.name] = { react: comps(s.name, 'react'), vue: comps(s.name, 'vue'), angular: comps(s.name, 'angular').map((n) => NG[n] || n) };
  const parts = specs.flatMap((s) => s.parts.map((p) => ({ c: s.name, n: p.name, s: p.selector, e: p.element, cls: Object.keys(p.classes || {}), attrs: p.attrs || {}, sync: p.sync || [], label: !!p.label })));
  // 原生元素、role → 套件元件（規格名）
  // 一般對話框（<dialog>、role="dialog"）不列：套件只有確認對話框，表單彈窗不該被要求換掉
  const native = [
    { tag: 'button', use: 'button' }, { tag: 'select', use: 'combo' }, { tag: 'table', use: 'data-table' },
    { tag: 'input', type: 'checkbox', use: 'checkbox' }, { tag: 'input', type: 'radio', use: 'radio-group' }, { tag: 'input', type: 'date', use: 'date-picker' },
    { tag: 'input', type: 'time', use: 'time-picker' }, { tag: 'input', type: 'file', use: 'upload' },
    { role: 'switch', use: 'switch' }, { role: 'checkbox', use: 'checkbox' }, { role: 'radiogroup', use: 'radio-group' }, { role: 'tablist', use: 'tabs' },
    { role: 'alertdialog', use: 'dialog' }, { role: 'menu', use: 'menu' }, { role: 'listbox', use: 'combo' },
  ];
  const label = {
    either: ['Switch', 'Checkbox'],    // 規格檔 label 欄位：沒有可見文字時要 aria-label
    iconOnly: ['Button'],              // 只有圖示時要 aria-label
    required: Object.entries(ngRequired).filter(([, r]) => r.includes('label')).map(([c]) => c),
  };
  const group = { field: 'FormField', inner: ['RadioGroup', 'CheckboxList', 'DatePicker'] };
  const pkgVersion = JSON.parse(read('packages', 'styles', 'package.json')).version;
  const index = {
    version: pkgVersion,
    packages: { react: '@wucarson/amoebic-react', vue: '@wucarson/amoebic-vue', angular: '@wucarson/amoebic-angular' },
    exports: { react: [...FW.react.names], vue: [...FW.vue.names] },
    ng, names, parts, native, label, group,
    specs: Object.fromEntries(specs.map((s) => [s.name, { title: s.title, use: s.use || s.description || '', instead: s.instead || [], form: s.form || null, keyboard: s.keyboard || null }])),
  };
  fs.mkdirSync(at('packages', 'styles', 'check'), { recursive: true });
  fs.writeFileSync(at('packages', 'styles', 'check', 'index.json'), JSON.stringify(index) + '\n');
  console.log(`已產生 packages/styles/check/index.json（${parts.length} 個部件）`);
}

// 5. llms.txt（GitHub Pages 根目錄）：給 AI 讀的網站索引
const SITE = 'https://wucarson.github.io/case-center-ui-kit';
const llms = `# Amoebic UI

> 個人用的介面元件庫：${specs.length} 個元件、${lyFiles.length} 種版型，React、Vue、Angular 三個套件外觀一致（逐像素比對），樣式由 CSS 變數（token）控制。套件 \`@wucarson/amoebic-*\` 發佈在 GitHub Packages。

用 AI 寫介面時：清單裡有的元件一律從套件引入，不要重刻；顏色、尺寸用 token；要改外觀就改 \`--state-*\`、\`--control-*\`、\`--color-*\`；完成前跑 \`npx amoebic check --changed\`。

## 使用規則
- [React](${SITE}/packages/react/AI.md)：規則、範例、元件清單
- [Vue](${SITE}/packages/vue/AI.md)
- [Angular](${SITE}/packages/angular/AI.md)
- [AI skill](https://raw.githubusercontent.com/wucarson/case-center-ui-kit/main/skills/amoebic-ui/SKILL.md)：放進專案的 .claude/skills/amoebic-ui/
- [AGENTS.md 範本](${SITE}/templates/AGENTS.md)：複製到專案根目錄

## 元件規格
${specs.map((s) => `- [${s.title}（${s.name}）](${SITE}/contracts/${s.name}.json)：${s.use || s.description || ''}`).join('\n')}

## 版型
${lyFiles.map((f) => { const j = JSON.parse(read('layouts', f)); return `- [${j.title}（${j.name}）](${SITE}/layouts/${j.name}.json)：${j.use}`; }).join('\n')}

## 參考
- [元件 HTML 結構與參數](${SITE}/packages/styles/COMPONENTS.md)
- [Token（CSS 變數）](${SITE}/packages/tokens/tokens.css)
- [元件展示牆](${SITE}/)
`;
fs.writeFileSync(at('llms.txt'), llms);
console.log('已產生 llms.txt');

// 6. releases.json（展示牆頂部的版本號與更新紀錄）
await import('./releases.mjs');
