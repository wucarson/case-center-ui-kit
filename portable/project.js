/* 三框架使用同一個交付流程；原始碼延後載入，file:// 也可下載。 */
(() => {
  let loading;
  const load = () => loading ||= new Promise((resolve, reject) => {
    if (window.__amoebicPortableSources) return resolve(window.__amoebicPortableSources);
    const script = document.createElement('script');
    script.src = new URL('portable/sources.js', document.baseURI).href;
    script.onload = () => window.__amoebicPortableSources ? resolve(window.__amoebicPortableSources) : reject(Error('元件來源格式錯誤'));
    script.onerror = () => { loading = undefined; script.remove(); reject(Error('元件來源載入失敗，請確認 portable/sources.js 已一併部署。')); };
    document.head.append(script);
  });
  const label = fw => ({ react: 'React', vue: 'Vue', angular: 'Angular' })[fw];
  const instructions = fw => `# 給 AI 的指令（${label(fw)}）

這份專案已包含可運作的 Amoebic UI 元件與下載時選定的主題。

1. 先閱讀 README.md、delivery.json、packages/${fw}/AI.md 與 docs/COMPONENTS.md，沿用正式元件。既有系統先確認搜尋、篩選、分頁等功能原本的資料來源與事件，再把元件接到同一套狀態。
2. 執行 npm install，再執行 npm run build；npm run dev 可開啟元件展示頁。需要 Node.js 22.22.3 以上；Angular 使用 22。
3. 使用 @wucarson/amoebic-${fw} 的元件，並引入 @wucarson/amoebic-styles/components.css。Angular 可使用樣式套件的根入口。啟動前載入 @wucarson/amoebic-styles/appearance.generated.js，保留入口 HTML 的外觀屬性與字型設定。
4. packages/styles/appearance.json 鎖定完整外觀與檔案指紋。品牌色、狀態色、圖表分類色分開沿用；深色灰階只調基底。AI 可安排區域、欄寬與響應式配置，不能重寫 token 或套件樣式。浮層必須繼承根節點的同一份設定；換外觀回元件牆調整再下載。
5. 展示資料改接新系統資料；元件參數以實際原始碼與 contracts/ 為準。規格中的 Angular 參考用法不一定等於框架套件 API。
6. 核對深淺色、Hover、Focus、選中、展開、停用、錯誤、鍵盤操作與減少動態。以 reference.html 與元件展示頁作為外觀對照；不同作業系統的系統字型仍可能不同。
7. delivery.json 列出有框架展示案例的元件與尚無案例的規格。對尚無案例的項目，先確認實作與驗收，不能宣稱整面展示牆已達到完全一致。
8. 執行 npm run verify:appearance、npm run check:usage。accessibility.json 保留線型、標記、直接標籤與對比規則；色覺模擬、透明合成與完整圖表支援需另外驗收，不能只憑設定宣稱符合 WCAG。
`;
  async function assemble(source, fw, snap) {
    if (!source.frameworks[fw]) throw Error('不支援的框架');
    const files = { ...source.common, ...source.frameworks[fw] };
    const workspaces = ['packages/core', 'packages/tokens', 'packages/styles', 'packages/' + fw, 'apps/' + fw + '-demo'];
    const root = { name: 'amoebic-' + fw + '-project', private: true, type: 'module', engines: { node: '>=22.22.3' }, workspaces,
      scripts: { 'build:packages': 'npm run build -w packages/core -w packages/tokens -w packages/' + fw, build: 'npm run build:packages && npm run build -w apps/' + fw + '-demo', dev: 'npm run build:packages && npm run dev -w apps/' + fw + '-demo' } };
    root.scripts['pack:integration'] = 'npm run verify:appearance && npm run build:packages && node tools/pack-integration.mjs';
    root.scripts['verify:appearance'] = 'node tools/verify-appearance.mjs';
    root.scripts['check:usage'] = 'amoebic check apps';
    files['tools/verify-appearance.mjs'] = files['templates/verify-appearance.mjs'];
    files['package.json'] = JSON.stringify(root, null, 2) + '\n';
    const appPackagePath = 'apps/' + fw + '-demo/package.json';
    const appPackage = JSON.parse(files[appPackagePath]);
    appPackage.dependencies['@wucarson/amoebic-tokens'] = JSON.parse(files['packages/tokens/package.json']).version;
    files[appPackagePath] = JSON.stringify(appPackage, null, 2) + '\n';
    const entry = fw === 'angular' ? 'apps/angular-demo/src/styles.css' : fw === 'vue' ? 'apps/vue-demo/src/main.ts' : 'apps/react-demo/src/demo.tsx';
    files[entry] = (fw === 'angular' ? '@import "@wucarson/amoebic-tokens/tokens.css";\n' : "import '@wucarson/amoebic-tokens/tokens.css';\n") + files[entry];
    // 沿用 Repo 已驗證的鎖檔，避免同一包因浮動工具版本而無法安裝。
    const installLock = structuredClone(source.installLock);
    installLock.name = root.name;
    installLock.packages[''] = { name: root.name, workspaces, engines: root.engines };
    installLock.packages['apps/' + fw + '-demo'].dependencies = appPackage.dependencies;
    for (const [key, pkg] of Object.entries(installLock.packages)) {
      if ((key.startsWith('packages/') || key.startsWith('apps/')) && !workspaces.includes(key)) delete installLock.packages[key];
      if (pkg.link && !workspaces.includes(pkg.resolved)) delete installLock.packages[key];
    }
    files['package-lock.json'] = JSON.stringify(installLock, null, 2) + '\n';
    files['tools/pack-integration.mjs'] = `import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const output = resolve(process.argv[2] || 'integration');
mkdirSync(output, { recursive: true });
for (const dir of ${JSON.stringify(['packages/core', 'packages/tokens', 'packages/styles', fw === 'angular' ? 'packages/angular/dist' : 'packages/' + fw])}) {
  execFileSync(process.execPath, [process.env.npm_execpath, 'pack', '--pack-destination', output], { cwd: dir, stdio: 'inherit' });
}
`;
    files['packages/styles/components.css'] = snap.css;
    files['packages/styles/COMPONENTS.md'] = snap.components;
    files['apps/shared/case.css'] = files['apps/shared/case.css'].replace('border-radius: 10px', 'border-radius: var(--radius-control)');
    files['packages/tokens/src/index.ts'] = snap.tokensTs;
    files['packages/tokens/tokens.css'] = snap.tokensCss;
    files['apps/shared/fixtures.json'] = JSON.stringify(snap.fixtures, null, 2);
    files['theme/tokens.json'] = snap.tokensJson;
    const { APPEARANCE_ATTRIBUTES, accessibilityRules, contrastReport, canonical, appearancePayload } = window.AmoebicAppearance;
    const settings = snap.appearance;
    const lockedAttributes = Object.fromEntries(APPEARANCE_ATTRIBUTES.map(k => [k, snap.attributes[k]]).filter(([,v]) => v !== undefined));
    const runtimeAttributes = { ...lockedAttributes, ...(snap.attributes['data-theme'] ? { 'data-theme': snap.attributes['data-theme'] } : {}) };
    const digest = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(n => n.toString(16).padStart(2,'0')).join('');
    const themeScript = `(() => { const root = document.documentElement, attrs = ${JSON.stringify(lockedAttributes).replace(/</g, '\\u003c')}; for (const [k,v] of Object.entries(attrs)) root.setAttribute(k,v);
const modes = ['light', 'dark', 'gray', 'system'];
const preferred = ${JSON.stringify(runtimeAttributes['data-theme'] || 'system')};
const darkDefault = ${JSON.stringify(settings.color.darkBase === 'gray' ? 'gray' : 'dark')};
const media = matchMedia('(prefers-color-scheme: dark)');
let mode = modes.includes(root.getAttribute('data-theme')) ? root.getAttribute('data-theme') : preferred;
function paint() { root.setAttribute('data-theme', mode === 'system' ? (media.matches ? darkDefault : 'light') : mode); }
window.AmoebicTheme = { modes, getMode: () => mode, setMode(next) { if (!modes.includes(next)) throw Error('不支援的色版：' + next); mode = next; paint(); } };
media.addEventListener('change', () => { if (mode === 'system') paint(); }); paint(); })();\n`;
    files['packages/styles/appearance.generated.js'] = themeScript;
    files['theme/theme.generated.js'] = themeScript;
    const accessibility = accessibilityRules(settings.accessibility);
    files['packages/styles/accessibility.json'] = JSON.stringify(accessibility, null, 2) + '\n';
    const sha256 = Object.fromEntries(await Promise.all([['components.css', snap.css], ['tokens.css', snap.tokensCss], ['appearance.generated.js', themeScript], ['accessibility.json', files['packages/styles/accessibility.json']]].map(async ([k,v]) => [k, await digest(v)])));
    const contract = { schemaVersion: 1, contractVersion: 1, locked: true, source: '元件展示牆下載', sourceRevision: source.revision, attributes: lockedAttributes, modePreference: snap.attributes['data-theme'] || 'system', settings, palette: snap.palette, fontUrl: snap.fontUrl || null, accessibility, contrast: contrastReport(snap.palette), sha256 };
    contract.appearanceId = await digest(appearancePayload(contract));
    files['packages/styles/appearance.json'] = JSON.stringify(contract, null, 2) + '\n';
    const stylePackage = JSON.parse(files['packages/styles/package.json']);
    stylePackage.files = [...new Set([...stylePackage.files, 'appearance.json', 'appearance.generated.js', 'accessibility.json', 'layouts'])];
    stylePackage.exports['./appearance.generated.js'] = './appearance.generated.js';
    stylePackage.exports['./appearance.json'] = './appearance.json';
    stylePackage.exports['./accessibility.json'] = './accessibility.json';
    stylePackage.sideEffects = [...new Set([...(stylePackage.sideEffects || []), './appearance.generated.js'])];
    files['packages/styles/package.json'] = JSON.stringify(stylePackage, null, 2) + '\n';
    const htmlPath = fw === 'angular' ? 'apps/angular-demo/src/index.html' : 'apps/' + fw + '-demo/index.html';
    const attrs = Object.entries(snap.attributes).map(([k,v]) => ' ' + k + '="' + String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"').join('');
    const fontLink = snap.fontUrl ? '<link rel="stylesheet" href="' + snap.fontUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">\n' : '';
    files['apps/' + fw + '-demo/public/appearance.js'] = themeScript;
    if (fw === 'angular') {
      const config = JSON.parse(files['apps/angular-demo/angular.json']);
      config.projects['case-center'].architect.build.options.assets = [{ glob: '**/*', input: 'public' }];
      files['apps/angular-demo/angular.json'] = JSON.stringify(config, null, 2);
    }
    files[htmlPath] = files[htmlPath].replace('<html lang="zh-Hant">', '<html lang="zh-Hant"' + attrs + '>').replace('</head>', fontLink + '<script src="/appearance.js"></script></head>').replace('<body>', '<body>\n<!-- amoebic-ignore hand-made: 僅供下載包驗收的原生色版選單；系統整合時使用正式框架控制項 -->\n<label style="display:block;padding:var(--space-3);font:inherit">色版 <select aria-label="色版" onchange="window.AmoebicTheme.setMode(this.value)"><option value="system">跟隨系統</option><option value="light">淺色</option><option value="dark">深色</option><option value="gray">深色灰階</option></select></label>\n<script>document.querySelector(\'[aria-label="色版"]\').value=window.AmoebicTheme.getMode()</script>');
    // 從已實作展示頁的案例鍵，清楚揭露可對照與仍待補齊的元件。
    const cases = files['apps/shared/cases.ts'];
    const covered = [...cases.matchAll(/^  (?:'([^']+)'|([\w-]+)):\s*\[/gm)].map(m => m[1] || m[2]);
    const fixtureNames = snap.componentNames || Object.keys(snap.fixtures);
    const implemented = [...covered, 'icon'];
    const packages = workspaces.filter(p => p.startsWith('packages/')).map(p => JSON.parse(files[p + '/package.json']));
    const packageVersions = Object.fromEntries(packages.map(({ name, version }) => [name, version]));
    files['delivery.json'] = JSON.stringify({ schemaVersion: 1, framework: fw, sourceRevision: source.revision, appearanceId: contract.appearanceId, contract: 'packages/styles/appearance.json', contrast: contract.contrast.status, packageVersions, appearance: snap.appearance, attributes: snap.attributes, fontUrl: snap.fontUrl || null, frameworkComponents: implemented, demoComponents: covered, specificationComponents: fixtureNames, specificationsWithoutFrameworkComponent: fixtureNames.filter(k => !implemented.includes(k)), specificationsWithoutDemo: fixtureNames.filter(k => !covered.includes(k)), note: '元件有展示案例不代表已通過所有主題與狀態的像素比對。' }, null, 2);
    files['AI_INSTRUCTIONS.md'] = instructions(fw);
    files['AGENTS.md'] = source.common['templates/AGENTS.md'].replaceAll('amoebic-react', 'amoebic-' + fw);
    files['docs/COMPONENTS.md'] = snap.components;
    files['docs/GUIDELINES.md'] = snap.guidelines;
    files['theme/chart.ts'] = snap.chart + '\n/** 整合圖表時依此規則提供非顏色辨識；須配合各圖型驗收。 */\nexport const accessibility = ' + JSON.stringify(accessibility, null, 2) + ' as const;\n';
    files['theme/motion.ts'] = snap.motion;
    files['theme/tokens.ts'] = snap.tokensTs;
    files['reference.html'] = '<!doctype html><html lang="zh-Hant"' + attrs + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + fontLink + '<link rel="stylesheet" href="packages/styles/components.css"><link rel="stylesheet" href="apps/shared/case.css"><script src="packages/styles/appearance.generated.js"></script><title>匯出外觀參考</title></head><body>' + (snap.svgDefs || '') + '<main class="cases">' + Object.entries(snap.fixtures).flatMap(([key, f]) => [...f.variants, ...f.states].map(([name, html]) => '<section class="case" data-c="' + key + '" aria-label="' + key + '">' + html + '</section>')).join('\n') + '</main></body></html>';
    files['README.md'] = `# Amoebic UI · ${label(fw)} 元件專案

已附元件原始碼、共用邏輯、目前外觀、設計規格與展示頁。不需要 GitHub Packages token；套件由本專案的 npm workspaces 連結。

使用 Node.js 22.22.3 以上，在本資料夾執行：

\`\`\`sh
npm install
npm run build
npm run dev
\`\`\`

第一次安裝會從 npm 下載框架與建置工具，請將產生的 package-lock.json 保留到新系統。系統字型依作業系統而異；自訂 Google Fonts 需要網路。

reference.html 可直接開啟，對照下載當下的變體與狀態；npm run dev 的預設頁供狀態對照，網址加上 ?forms 可操作表單綁定範例。delivery.json 記載來源版本、外觀指紋及展示案例範圍。packages/styles/appearance.json 保留完整外觀、實際色票、鎖定屬性及檔案指紋；accessibility.json 保留色覺友善規則。外觀屬性已放入展示頁 html；整合至另一系統時，在啟動前引入 @wucarson/amoebic-styles/appearance.generated.js，再引入元件 CSS。深淺色可以切換，基底、主色、狀態色與圖表色設定維持不變。

執行 npm run verify:appearance 驗證契約與檔案，npm run check:usage 檢查元件用法。對比報告僅涵蓋列出的實色文字配對；若有失敗，回元件牆調整。未驗證的圖表、透明合成與色覺模擬不可宣稱已通過無障礙驗收。

AI 應閱讀 AI_INSTRUCTIONS.md，直接使用 packages/${fw}/src 的元件。既有系統可執行 \`npm run pack:integration\`，將框架、Core、Styles、Tokens 打成安裝檔。把同一次產出的四個 .tgz 一起交給目標專案的套件管理工具安裝，版本以 delivery.json 為準。匯入 Styles 與本包的外觀屬性，並用 reference.html 對照。

著作權與授權沿用各套件的 package.json 與 README；本匯出不另授予 Amoebic UI 使用權。另行使用的圖示套件須保留其第三方授權。
`;
    return Object.entries(files);
  }
  window.AmoebicPortable = { load, assemble, instructions };
})();
