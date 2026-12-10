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
3. 使用 @wucarson/amoebic-${fw} 的元件，並引入 @wucarson/amoebic-styles/components.css。Angular 可使用樣式套件的根入口。請保留 theme/theme.js 的外觀屬性與字型設定。
4. 顏色、尺寸、字級、圓角、間距、陰影與動畫沿用包內樣式。導入單一頁面時，將樣式及外觀屬性限定在試用區域，並確認浮層也讀到同一份設定。
5. 展示資料改接新系統資料；元件參數以實際原始碼與 contracts/ 為準。規格中的 Angular 參考用法不一定等於框架套件 API。
6. 核對深淺色、Hover、Focus、選中、展開、停用、錯誤、鍵盤操作與減少動態。以 reference.html 與元件展示頁作為外觀對照；不同作業系統的系統字型仍可能不同。
7. delivery.json 列出有框架展示案例的元件與尚無案例的規格。對尚無案例的項目，先確認實作與驗收，不能宣稱整面展示牆已達到完全一致。
`;
  function assemble(source, fw, snap) {
    if (!source.frameworks[fw]) throw Error('不支援的框架');
    const files = { ...source.common, ...source.frameworks[fw] };
    const workspaces = ['packages/core', 'packages/tokens', 'packages/styles', 'packages/' + fw, 'apps/' + fw + '-demo'];
    const root = { name: 'amoebic-' + fw + '-project', private: true, type: 'module', engines: { node: '>=22.22.3' }, workspaces,
      scripts: { 'build:packages': 'npm run build -w packages/core -w packages/tokens -w packages/' + fw, build: 'npm run build:packages && npm run build -w apps/' + fw + '-demo', dev: 'npm run build:packages && npm run dev -w apps/' + fw + '-demo' } };
    root.scripts['pack:integration'] = 'npm run build:packages && node tools/pack-integration.mjs';
    files['package.json'] = JSON.stringify(root, null, 2) + '\n';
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
    files['packages/tokens/src/index.ts'] = snap.tokensTs;
    files['packages/tokens/tokens.css'] = snap.tokensCss;
    files['apps/shared/fixtures.json'] = JSON.stringify(snap.fixtures, null, 2);
    files['theme/tokens.json'] = snap.tokensJson;
    files['theme/theme.js'] = `(() => { const attrs = ${JSON.stringify(snap.attributes).replace(/</g, '\\u003c')}; for (const k of ['data-ui','data-density','data-tabs','data-theme']) document.documentElement.removeAttribute(k); for (const [k,v] of Object.entries(attrs)) document.documentElement.setAttribute(k,v); })();\n`;
    const htmlPath = fw === 'angular' ? 'apps/angular-demo/src/index.html' : 'apps/' + fw + '-demo/index.html';
    const attrs = Object.entries(snap.attributes).map(([k,v]) => ' ' + k + '="' + String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"').join('');
    const fontLink = snap.fontUrl ? '<link rel="stylesheet" href="' + snap.fontUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">\n' : '';
    files[htmlPath] = files[htmlPath].replace('<html lang="zh-Hant">', '<html lang="zh-Hant"' + attrs + '>').replace('</head>', fontLink + '</head>');
    // 從已實作展示頁的案例鍵，清楚揭露可對照與仍待補齊的元件。
    const cases = files['apps/shared/cases.ts'];
    const covered = [...cases.matchAll(/^  (?:'([^']+)'|([\w-]+)):\s*\[/gm)].map(m => m[1] || m[2]);
    const fixtureNames = snap.componentNames || Object.keys(snap.fixtures);
    const implemented = [...covered, 'icon'];
    const packages = workspaces.filter(p => p.startsWith('packages/')).map(p => JSON.parse(files[p + '/package.json']));
    const packageVersions = Object.fromEntries(packages.map(({ name, version }) => [name, version]));
    files['delivery.json'] = JSON.stringify({ schemaVersion: 1, framework: fw, sourceRevision: source.revision, packageVersions, appearance: snap.appearance, attributes: snap.attributes, fontUrl: snap.fontUrl || null, frameworkComponents: implemented, demoComponents: covered, specificationComponents: fixtureNames, specificationsWithoutFrameworkComponent: fixtureNames.filter(k => !implemented.includes(k)), specificationsWithoutDemo: fixtureNames.filter(k => !covered.includes(k)), note: '元件有展示案例不代表已通過所有主題與狀態的像素比對。' }, null, 2);
    files['AI_INSTRUCTIONS.md'] = instructions(fw);
    files['AGENTS.md'] = source.common['templates/AGENTS.md'].replaceAll('amoebic-react', 'amoebic-' + fw);
    files['docs/COMPONENTS.md'] = snap.components;
    files['docs/GUIDELINES.md'] = snap.guidelines;
    files['theme/chart.ts'] = snap.chart;
    files['theme/motion.ts'] = snap.motion;
    files['theme/tokens.ts'] = snap.tokensTs;
    files['reference.html'] = '<!doctype html><html lang="zh-Hant"' + attrs + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + fontLink + '<link rel="stylesheet" href="packages/styles/components.css"><link rel="stylesheet" href="apps/shared/case.css"><title>匯出外觀參考</title></head><body>' + (snap.svgDefs || '') + '<main class="cases">' + Object.entries(snap.fixtures).flatMap(([key, f]) => [...f.variants, ...f.states].map(([name, html]) => '<section class="case" data-c="' + key + '" aria-label="' + key + '">' + html + '</section>')).join('\n') + '</main></body></html>';
    files['README.md'] = `# Amoebic UI · ${label(fw)} 元件專案

已附元件原始碼、共用邏輯、目前外觀、設計規格與展示頁。不需要 GitHub Packages token；套件由本專案的 npm workspaces 連結。

使用 Node.js 22.22.3 以上，在本資料夾執行：

\`\`\`sh
npm install
npm run build
npm run dev
\`\`\`

第一次安裝會從 npm 下載框架與建置工具，請將產生的 package-lock.json 保留到新系統。系統字型依作業系統而異；自訂 Google Fonts 需要網路。

reference.html 可直接開啟，對照下載當下的變體與狀態；npm run dev 的預設頁供狀態對照，網址加上 ?forms 可操作表單綁定範例。delivery.json 記載來源版本、外觀設定及展示案例範圍。外觀屬性已放入展示頁 html；整合至另一系統時，在啟動前引入 theme/theme.js，再引入元件 CSS。

AI 應閱讀 AI_INSTRUCTIONS.md，直接使用 packages/${fw}/src 的元件。既有系統可執行 \`npm run pack:integration\`，將框架、Core、Styles、Tokens 打成安裝檔。把同一次產出的四個 .tgz 一起交給目標專案的套件管理工具安裝，版本以 delivery.json 為準。匯入 Styles 與本包的外觀屬性，並用 reference.html 對照。

著作權與授權沿用各套件的 package.json 與 README；本匯出不另授予 Amoebic UI 使用權。另行使用的圖示套件須保留其第三方授權。
`;
    return Object.entries(files);
  }
  window.AmoebicPortable = { load, assemble, instructions };
})();
