// 純 Node 契約／產包回歸；不取代瀏覽器的實際下載與操作驗證。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { validateAppearance, appearancePayload, contrastRatio } from '../packages/styles/check/appearance-contract.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
assert.equal(contrastRatio('#000', '#fff'), 21);
assert.equal(contrastRatio('rgb(0 0 0 / .5)', '#fff'), null);
assert.equal(contrastRatio('red', '#fff'), null);
assert.deepEqual(validateAppearance({ schemaVersion: 1, locked: true, attributes: { 'data-ui': 'flat' } }), []);
const input = process.argv[2];
if (!input) throw Error('請傳入實際下載包的解壓路徑，核對真實快照並重新組裝三框架。');
const at = path.resolve(input), read = name => fs.readFileSync(path.join(at, name), 'utf8');
const contract = JSON.parse(read('packages/styles/appearance.json'));
assert.deepEqual(validateAppearance(contract), []);
assert.equal(hash(appearancePayload(contract)), contract.appearanceId);
const changed = structuredClone(contract); changed.settings.color.primary = '#000000';
assert.notEqual(hash(appearancePayload(changed)), contract.appearanceId, '更改設定必須改變指紋');
const incomplete = structuredClone(contract); delete incomplete.palette.gray;
assert.ok(validateAppearance(incomplete).length, '少灰階必須失敗');
assert.ok(validateAppearance({ ...contract, attributes: { 'data-theme': 'dark' } }).length, '模式不能被鎖死');
const context = vm.createContext({ window: {}, crypto: crypto.webcrypto, TextEncoder, fetch, structuredClone });
for (const name of ['portable/sources.js', 'portable/contract.js', 'portable/project.js']) vm.runInContext(fs.readFileSync(path.join(root, name), 'utf8'), context);
const delivery = JSON.parse(read('delivery.json'));
const snap = {
  css: read('packages/styles/components.css'), tokensCss: read('packages/tokens/tokens.css'), tokensTs: read('packages/tokens/src/index.ts'),
  components: read('docs/COMPONENTS.md'), guidelines: read('docs/GUIDELINES.md'),
  fixtures: JSON.parse(read('apps/shared/fixtures.json')), appearance: contract.settings, palette: contract.palette,
  attributes: delivery.attributes, tokensJson: read('theme/tokens.json'), componentNames: delivery.specificationComponents,
  fontUrl: contract.fontUrl, chart: read('theme/chart.ts').split('/** 整合圖表時')[0], motion: read('theme/motion.ts'),
};
const output = path.join(root, 'tools/out/batch-zero/current');
for (const fw of ['react', 'vue', 'angular']) {
  const files = Object.fromEntries(await context.window.AmoebicPortable.assemble(context.window.__amoebicPortableSources, fw, snap));
  const c = JSON.parse(files['packages/styles/appearance.json']);
  assert.deepEqual(validateAppearance(c), []);
  assert.equal(hash(appearancePayload(c)), c.appearanceId);
  for (const name of ['components.css', 'appearance.generated.js', 'accessibility.json', 'tokens.css']) {
    const p = name === 'tokens.css' ? 'packages/tokens/tokens.css' : 'packages/styles/' + name;
    assert.equal(hash(files[p]), c.sha256[name]);
    assert.notEqual(hash(files[p] + '\n/* changed */'), c.sha256[name], name + ' 被誤改必須能辨識');
  }
  assert.ok(files['packages/styles/check/appearance-contract.mjs']);
  assert.ok(files['packages/styles/check/layout.mjs']);
  assert.ok(files['packages/styles/layouts/list-page.json']);
  const attrs = new Map(Object.entries(c.attributes));
  const media = { matches: true, addEventListener: (_, cb) => { media.change = cb; } };
  const runtime = { window: {}, document: { documentElement: { setAttribute: (k,v) => attrs.set(k,v), getAttribute: k => attrs.get(k) } }, matchMedia: () => media };
  vm.runInNewContext(files['packages/styles/appearance.generated.js'], runtime);
  for (const mode of ['light', 'dark', 'gray']) {
    runtime.window.AmoebicTheme.setMode(mode); assert.equal(attrs.get('data-theme'), mode);
    for (const [k,v] of Object.entries(c.attributes)) assert.equal(attrs.get(k), v);
  }
  runtime.window.AmoebicTheme.setMode('system');
  assert.equal(attrs.get('data-theme'), c.settings.color.darkBase === 'gray' ? 'gray' : 'dark');
  media.matches = false; media.change(); assert.equal(attrs.get('data-theme'), 'light');
  assert.throws(() => runtime.window.AmoebicTheme.setMode('unknown'));
  assert.ok(files['packages/tokens/src/index.ts'].includes('gray:'));
  assert.ok(files['reference.html'].includes('appearance.generated.js'));
  for (const [name, content] of Object.entries(files)) {
    const dest = path.join(output, fw, name); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, content);
  }
  console.log('✓ ' + fw + '：三色版、系統跟隨、設定鎖定、指紋與誤改檢查、版型規則均保留');
}
console.log('已從真實下載快照重新組裝：' + output);
