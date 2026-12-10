// 下載包自帶：驗證實際寫入／安裝的檔案與外觀契約，不依賴展示牆或網路。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const root = process.cwd(), require = createRequire(path.join(root, 'package.json'));
const styles = path.dirname(require.resolve('@wucarson/amoebic-styles'));
const tokens = require.resolve('@wucarson/amoebic-tokens/tokens.css');
const { validateAppearance, appearancePayload } = await import(pathToFileURL(path.join(styles, 'check/appearance-contract.mjs')).href);
const contract = JSON.parse(fs.readFileSync(path.join(styles, 'appearance.json'), 'utf8'));
assert.deepEqual(validateAppearance(contract), [], '外觀契約不完整');
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
assert.equal(hash(appearancePayload(contract)), contract.appearanceId, '外觀契約已被更動');
for (const [name, expected] of Object.entries(contract.sha256)) {
  assert.equal(hash(fs.readFileSync(name === 'tokens.css' ? tokens : path.join(styles, name))), expected, name + ' 與下載時不一致');
}
const delivery = JSON.parse(fs.readFileSync(path.join(root, 'delivery.json'), 'utf8'));
assert.equal(delivery.appearanceId, contract.appearanceId, '交付清單與套件外觀不一致');
assert.equal(delivery.sourceRevision, contract.sourceRevision, '交付清單與元件來源不一致');
assert.deepEqual(delivery.appearance, contract.settings, '外觀設定遺失');
for (const [name, version] of Object.entries(delivery.packageVersions)) {
  const dir = name.split('/').at(-1).replace('amoebic-', '');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'packages', dir, 'package.json'), 'utf8'));
  assert.equal(pkg.version, version, name + ' 版本與交付清單不一致');
}
const html = fs.readFileSync(path.join(root, delivery.framework === 'angular' ? 'apps/angular-demo/src/index.html' : 'apps/' + delivery.framework + '-demo/index.html'), 'utf8');
for (const [key, value] of Object.entries(contract.attributes)) assert.ok(html.includes(`${key}="${value}"`), '入口缺少 ' + key);
const failed = contract.contrast.checks.filter(c => c.result === 'fail');
assert.equal(failed.length, 0, '文字對比不足，請回元件牆調整：' + failed.map(c => c.mode + ':' + c.foreground).join('、'));
console.log('✓ 外觀契約、來源、四套件版本與檔案指紋一致：' + contract.appearanceId.slice(0, 12));
console.log('✓ 深色基底：' + contract.settings.color.darkBase + '；辨識提示：' + contract.settings.accessibility.cues);
console.log('注意：對比報告僅涵蓋指定實色配對；透明合成、圖表與色覺模擬仍需人工驗收。');
