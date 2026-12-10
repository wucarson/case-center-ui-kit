// 驗證真正的網站匯出與 ZIP 下載，不只比對產生函式的字串。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { default: puppeteer } = await import(process.env.PUPPETEER_URL || 'puppeteer-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'tools/out/portable');
fs.mkdirSync(out, { recursive: true });
const downloads = fs.mkdtempSync(path.join(out, 'downloads-'));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const zipBrowser = process.env.JSZIP_BROWSER || createRequire(import.meta.url).resolve('jszip/dist/jszip.min.js');
  if (zipBrowser) {
    await page.setRequestInterception(true);
    page.on('request', r => {
      if (r.url().includes('/jszip/')) void r.respond({ contentType: 'text/javascript', body: fs.readFileSync(zipBrowser) });
      else void r.continue();
    });
  }
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.__wallPortable === 'function' && typeof JSZip !== 'undefined');
  const cdp = await page.createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  for (const style of ['standard', 'flat', 'glass', 'neu', 'swiss', 'y2k']) {
    await page.evaluate(k => window.__wallStyle.set(k), style);
    for (const fw of ['react', 'vue', 'angular']) {
      const entries = await page.evaluate(f => window.__wallPortable(f), fw);
      const files = Object.fromEntries(entries), delivery = JSON.parse(files['delivery.json']);
      assert.ok(files['packages/' + fw + '/package.json']);
      assert.ok(files['packages/core/src/dom.ts']);
      assert.ok(files['packages/' + fw + '/AI.md']);
      assert.ok(files['AGENTS.md'].includes('amoebic-' + fw + '/AI.md'));
      assert.ok(files['packages/styles/contracts/button.json']);
      assert.ok(files['docs/COMPONENTS.md']);
      assert.ok(files['theme/tokens.json']);
      assert.ok(files['reference.html']);
      assert.ok(!Object.keys(files).some(p => /node_modules|\.npmrc|\.git\//.test(p)));
      assert.equal(delivery.appearance.style.ui, style);
      assert.equal(delivery.attributes['data-ui'] || 'standard', style);
      assert.ok(delivery.demoComponents.includes('button'));
      assert.ok(delivery.specificationsWithoutFrameworkComponent.includes('weather'));
      assert.ok(!delivery.specificationsWithoutFrameworkComponent.includes('icon'));
      assert.ok(files['packages/styles/components.css'].includes(':root[data-ui="flat"]'));
      const html = files[fw === 'angular' ? 'apps/angular-demo/src/index.html' : 'apps/' + fw + '-demo/index.html'];
      if (style !== 'standard') assert.ok(html.includes('data-ui="' + style + '"'));
      if (style === 'flat') {
        const dir = path.join(out, fw); fs.mkdirSync(dir, { recursive: true });
        for (const [p, content] of entries) { const dest = path.join(dir, p); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, content); }
      }
    }
    console.log('✓ ' + style + '：三框架含元件原始碼、主題、展示頁與範圍清單');
  }
  // 真實點擊分享視窗與下載；從落地 ZIP 重新讀取檔案確認 Angular 也不再只剩 CSS。
  await page.evaluate(() => {
    localStorage.setItem('wall-custom-draft', JSON.stringify({ theme: {
      style: { ui: 'flat' }, shape: { card: 28, control: 14 }, type: { scale: 1.08 },
      layout: { density: 'compact' }, motion: { speed: 1.25 },
    } }));
  });
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => window.__wallPrimary.set('#7c3aed'));
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  await page.click('#open-custom');
  await page.waitForFunction(() => document.querySelector('#cz').classList.contains('open'));
  await page.waitForSelector('#cz-share', { visible: true });
  await page.click('#cz-share');
  await page.waitForFunction(() => !document.querySelector('#sh').hidden);
  for (const [k, fw] of [['react', 'react'], ['vue', 'vue'], ['cc', 'angular']]) {
    await page.click('#sh-pick [data-k="' + k + '"]');
    await page.waitForFunction(f => document.querySelector('#sh-code').textContent.includes('給 AI 的指令（' + f + '）') && !document.querySelector('#sh-code').classList.contains('busy'), {}, fw === 'react' ? 'React' : fw === 'vue' ? 'Vue' : 'Angular');
    await page.click('#sh [data-act="pkg"]');
    const download = path.join(downloads, fw + '.zip');
    await page.waitForFunction(() => !document.querySelector('#sh-code').classList.contains('busy'));
    await new Promise((resolve, reject) => {
      const until = Date.now() + 20000;
      const poll = () => fs.existsSync(download) ? resolve() : Date.now() > until ? reject(Error('未取得 ' + fw + '.zip')) : setTimeout(poll, 100);
      poll();
    });
    const text = await page.evaluate(async base64 => {
      const zip = await JSZip.loadAsync(base64, { base64: true });
      return { files: Object.keys(zip.files), readme: await zip.file('README.md').async('string'), delivery: JSON.parse(await zip.file('delivery.json').async('string')) };
    }, fs.readFileSync(download).toString('base64'));
    assert.ok(text.files.includes('packages/' + fw + '/package.json'));
    assert.ok(text.readme.includes('npm run build'));
    assert.ok(text.files.includes('tools/pack-integration.mjs'));
    assert.ok(text.delivery.packageVersions['@wucarson/amoebic-' + fw]);
    assert.equal(text.delivery.appearance.color.primary, '#7c3aed');
    assert.equal(text.delivery.appearance.shape.control, 14);
    assert.equal(text.delivery.appearance.type.scale, 1.08);
    assert.equal(text.delivery.appearance.motion.speed, 1.25);
    assert.equal(text.delivery.attributes['data-density'], 'compact');
    fs.copyFileSync(download, path.join(out, fw + '.zip'));
    console.log('✓ ' + fw + '.zip：真實點擊下載並核對 ZIP 內容');
  }
  await page.click('#sh [data-act="all"]');
  let allZip;
  await new Promise((resolve, reject) => {
    const until = Date.now() + 30000;
    const poll = () => {
      allZip = fs.readdirSync(downloads).find(f => f.startsWith('design-tokens-') && f.endsWith('.zip'));
      if (allZip) resolve(); else if (Date.now() > until) reject(Error('未取得三框架整包')); else setTimeout(poll, 100);
    }; poll();
  });
  const allNames = await page.evaluate(async base64 => Object.keys((await JSZip.loadAsync(base64, { base64: true })).files), fs.readFileSync(path.join(downloads, allZip)).toString('base64'));
  for (const fw of ['react', 'vue', 'angular']) assert.ok(allNames.includes(fw + '/packages/' + fw + '/package.json'));
  fs.copyFileSync(path.join(downloads, allZip), path.join(out, 'all-frameworks.zip'));
  console.log('✓ 全部下載：同時包含三框架原始碼專案');
  assert.deepEqual(errors, []);
  await page.screenshot({ path: path.join(out, 'share.png') });
  console.log('✓ 無頁面例外；下載包與檢查截圖：' + out);
} catch (error) {
  const pages = await browser.pages();
  await pages.at(-1)?.screenshot({ path: path.join(out, 'error.png') });
  throw error;
} finally { await browser.close(); }
