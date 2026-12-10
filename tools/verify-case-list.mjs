import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const [directory, appUrl = 'http://localhost:4301/cases'] = process.argv.slice(2);
if (!directory) throw new Error('用法：node tools/verify-case-list.mjs <Angular ZIP 解壓縮目錄> [案件列表網址]');
const output = resolve('tools/out/portable/case-list');
await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

let app;
try {
  const reference = await browser.newPage();
  app = await browser.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  for (const page of [reference, app]) await page.setViewport({ width: 1440, height: 1000 });
  await app.evaluateOnNewDocument(() => localStorage.setItem('cc-theme', 'system'));
  await reference.goto(pathToFileURL(resolve(directory, 'reference.html')).href, { waitUntil: 'load' });
  await app.goto(appUrl, { waitUntil: 'load' });

  const row = '[data-list-row]';
  const search = '[ccTagSearch] input';
  const pager = '[ccPagination]';
  await app.waitForSelector(`${row} a[href^="/cases/"]`, { visible: true });
  await app.waitForSelector(search, { visible: true });
  const rowKeys = () => app.$$eval(row, rows => rows.map(element => element.dataset.rowKey));
  const first = await rowKeys();
  console.log('案件列表已載入。');
  assert.equal(first.length, 20);
  await app.click(`${pager} [aria-label="下一頁"]`);
  await app.waitForFunction((selector, id) => document.querySelector(selector)?.dataset.rowKey !== id, {}, row, first[0]);
  const second = await rowKeys();
  assert.ok(second.length && second.every(id => !first.includes(id)));
  await app.keyboard.press('Tab');
  await app.click(`${pager} [aria-label="上一頁"]`);
  await app.waitForFunction((selector, id) => document.querySelector(selector)?.dataset.rowKey === id, {}, row, first[0]);
  await app.select(`${pager} select`, '50');
  await app.waitForFunction(selector => document.querySelectorAll(selector).length > 20, {}, row);
  await app.select(`${pager} select`, '20');
  await app.waitForFunction(selector => document.querySelectorAll(selector).length === 20, {}, row);
  console.log('通過換頁與每頁筆數切換。');

  await app.type(search, first[0]);
  await app.waitForFunction((selector, id) => {
    const rows = [...document.querySelectorAll(selector)];
    return rows.length === 1 && rows[0].dataset.rowKey === id;
  }, {}, row, first[0]);
  const clearSearch = async () => {
    await app.click(search);
    await app.keyboard.down('Control');
    await app.keyboard.press('A');
    await app.keyboard.up('Control');
    await app.keyboard.press('Backspace');
  };
  const find = (page, selector, label) => page.waitForFunction((s, l) => {
    const el = [...document.querySelectorAll(s)].find(candidate => candidate.textContent.trim() === l && candidate.getClientRects().length);
    return el || false;
  }, {}, selector, label).then(handle => handle.asElement());

  const status = await app.$eval(`${row} [ccStatusBadge]`, el => el.textContent.trim());
  await app.click('[data-annot="filter-toggle"]');
  const panel = '#dl-filter-panel';
  const filter = `${panel} [ccMultiSelect] .ms-t[aria-label="狀態"]`;
  await app.waitForSelector(filter, { visible: true });

  const properties = ['height', 'fontFamily', 'fontSize', 'borderRadius', 'backgroundColor', 'borderTopColor', 'color', 'transitionDuration'];
  const measure = (page, selector, props) => page.$eval(selector, (el, keys) => {
    // 將正在過渡的樣式推至終點，兩個分頁都在相同的靜止狀態下比對。
    el.getBoundingClientRect();
    for (const animation of el.getAnimations()) {
      if (animation instanceof CSSTransition) animation.finish();
    }
    const styles = getComputedStyle(el);
    return Object.fromEntries(keys.map(key => [key, key.startsWith('--') ? styles.getPropertyValue(key).trim() : styles[key]]));
  }, props);
  const measurements = {};
  const verifyAccent = async (key, selector, property) => {
    const expected = await reference.evaluate(() => {
      const sample = document.createElement('i');
      sample.style.color = 'var(--primary)';
      document.body.append(sample);
      const color = getComputedStyle(sample).color;
      sample.remove();
      return color;
    });
    const actual = await measure(app, selector, [property]);
    assert.equal(actual[property], expected, key);
    measurements[key] = actual;
  };
  const verifyToken = async (key, selector, property, token) => {
    const expected = await reference.evaluate(name => {
      const sample = document.createElement('i');
      sample.style.color = `var(${name})`;
      document.body.append(sample);
      const value = getComputedStyle(sample).color;
      sample.remove();
      return value;
    }, token);
    const actual = await measure(app, selector, [property]);
    assert.equal(actual[property], expected, key);
    measurements[key] = actual;
  };
  const compare = async (key, referenceSelector, appSelector, props = properties) => {
    const expected = await measure(reference, referenceSelector, props);
    const actual = await measure(app, appSelector, props);
    assert.deepEqual(actual, expected, key);
    measurements[key] = actual;
  };
  // 比對下載包原始參考頁與案件頁上的實際元件。整頁寬度依所處的容器而定。
  await app.mouse.move(0, 0);
  for (const mode of ['light', 'dark']) {
    for (const page of [reference, app]) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: mode }]);
    await app.waitForFunction(value => document.querySelector('[data-amoebic]')?.getAttribute('data-theme') === value, {}, mode);
    await compare(`${mode} 搜尋`, '[data-c="tag-search"] .search:not(.focus,.hv)', '[ccTagSearch] .search');
    await compare(`${mode} 多選篩選`, '[data-c="multi-select"] .ms:not(.open) .ms-t', filter);
    await compare(`${mode} 分頁選單`, '[data-c="pagination"] .pg .sel', `${pager} .sel`);
    await compare(`${mode} 外觀參數`, ':root', '[data-amoebic]', ['--primary', '--control-radius', '--control-height-md', '--fs-k', '--dur']);
    await verifyAccent(`${mode} 新增案件`, 'app-case-list a[href="/cases/new"]', 'backgroundColor');
    await verifyAccent(`${mode} 選取頁籤`, '.cc-list-tab[aria-current="true"] > em', 'backgroundColor');
    await verifyAccent(`${mode} 頁籤底線`, '[data-annot="scope-seg"] .cc-slide-ind--underline', 'backgroundColor');
    await verifyAccent(`${mode} 已套用條件`, '.cc-applied-filter-chip', 'borderTopColor');
    await verifyAccent(`${mode} 篩選按鈕計數`, '[data-annot="filter-toggle"] > em', 'backgroundColor');
    await verifyAccent(`${mode} 分頁選中框`, `${pager} [aria-current="page"]`, 'borderTopColor');
    await verifyAccent(`${mode} 篩選浮層套用`, `${panel} [brnOverlayClose]`, 'backgroundColor');
    await verifyAccent(`${mode} 側欄品牌`, 'span:has(+ .cc-sidebar-brand-copy)', 'backgroundColor');
    await verifyToken(`${mode} 側欄選中`, 'a.nav-active[href="/cases"]', 'color', '--primary-dark');
    for (const [local, exported] of [
      ['--color-cc-success', '--success'], ['--color-cc-active-fg', '--ok-fg'],
      ['--color-cc-warn-fg', '--warn-fg'], ['--color-cc-danger-fg', '--danger-fg'],
      ['--color-cc-status-active-fg', '--info-fg'], ['--color-cc-status-queued-fg', '--q-fg'],
    ]) {
      await app.evaluate(name => {
        let sample = document.getElementById('semantic-color-check');
        if (!sample) { sample = document.createElement('i'); sample.id = 'semantic-color-check'; document.body.append(sample); }
        sample.style.color = `var(${name})`;
      }, local);
      await verifyToken(`${mode} ${local}`, '#semantic-color-check', 'color', exported);
    }
  }
  console.log('通過深淺色的元件樣式與案件列表主色比對。');

  await app.click(filter);
  await (await find(app, `${panel} [ccMultiSelect] [role="checkbox"]`, status)).click();
  await (await find(app, `${panel} button`, '套用')).click();
  await app.waitForSelector(`${panel} [ccMultiSelect]`, { hidden: true });
  assert.deepEqual(await rowKeys(), [first[0]]);
  assert.equal(await app.$eval(search, el => el.value), first[0]);
  await clearSearch();
  await app.waitForFunction((selector, expected) => {
    const badges = [...document.querySelectorAll(selector)];
    return badges.length > 1 && badges.every(el => el.textContent.trim() === expected);
  }, {}, `${row} [ccStatusBadge]`, status);
  await app.screenshot({ path: resolve(output, 'cases.png') });

  await app.click('[data-annot="filter-toggle"]');
  await (await find(app, `${panel} button`, '清除篩選')).click();
  await (await find(app, `${panel} button`, '套用')).click();
  await app.waitForFunction((selector, ids) => [...document.querySelectorAll(selector)]
    .map(el => el.dataset.rowKey).join() === ids.join(), {}, row, first);

  await app.goto(new URL('/projects', appUrl).href, { waitUntil: 'load' });
  await app.waitForSelector('a.nav-active[href="/projects"]', { visible: true });
  await verifyToken('專案頁主色', 'a.nav-active[href="/projects"]', 'color', '--primary-dark');
  await app.goto(appUrl, { waitUntil: 'load' });
  await app.waitForSelector(row, { visible: true });

  await app.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await app.waitForSelector('app-case-list [data-amoebic-accent="light"]');
  await app.evaluate(() => window.scrollTo(0, 0));
  await app.screenshot({ path: resolve(output, 'cases-light.png') });
  await app.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  const card = '[data-list-card]';
  await app.waitForSelector(card, { visible: true });
  await app.click(`${pager} [aria-label="下一頁"]`);
  await app.waitForFunction((selector, id) => document.querySelector(selector)?.dataset.rowKey === id, {}, card, second[0]);
  await app.type(search, first[0]);
  await app.waitForFunction((selector, id) => {
    const cards = [...document.querySelectorAll(selector)];
    return cards.length === 1 && cards[0].dataset.rowKey === id;
  }, {}, card, first[0]);
  await app.click('[data-annot="filter-toggle-mobile"]');
  const sheet = '#dl-filter-sheet';
  await reference.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await verifyAccent('手機篩選套用', `${sheet} .cc-filter-sheet-footer button:last-child`, 'backgroundColor');
  await app.click(`${sheet} [ccMultiSelect] .ms-t[aria-label="狀態"]`);
  await (await find(app, `${sheet} [ccMultiSelect] [role="checkbox"]`, status)).click();
  await (await find(app, `${sheet} button`, '套用')).click();
  await app.waitForSelector(`${sheet} [ccMultiSelect]`, { hidden: true });
  await clearSearch();
  await app.waitForFunction((selector, expected) => {
    const badges = [...document.querySelectorAll(selector)];
    return badges.length > 1 && badges.every(el => el.textContent.trim() === expected);
  }, {}, `${card} [ccStatusBadge]`, status);
  await app.screenshot({ path: resolve(output, 'cases-mobile.png') });
  console.log('通過 390px 卡片版的換頁、搜尋和篩選。');
  assert.deepEqual(errors, []);
  await writeFile(resolve(output, 'appearance.json'), JSON.stringify(measurements, null, 2) + '\n');
  console.log('通過：搜尋、篩選與清除、換頁、每頁筆數，以及三種元件的外觀對照。');
} catch (error) {
  await app?.screenshot({ path: resolve(output, 'error.png') }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
