import test from 'node:test';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {assertLicenseArchive} from '../tools/license-bundle.mjs';
const bytes=Buffer.from('Full upstream license\nCopyright example\n');
const manifest={files:[{path:'licenses/example/LICENSE',sha256:crypto.createHash('sha256').update(bytes).digest('hex')}],packages:[{name:'example'}]};
const archive=()=>new Map([['package/LICENSES.json',Buffer.from(JSON.stringify(manifest))],['package/licenses/example/LICENSE',bytes]]);
test('full license documents are accepted',()=>assert.deepEqual(assertLicenseArchive(archive(),manifest),{documents:1,dependencies:1}));
test('missing or truncated license blocks package delivery',()=>{const missing=archive();missing.delete('package/licenses/example/LICENSE');assert.throws(()=>assertLicenseArchive(missing,manifest),/Missing license/);const truncated=archive();truncated.set('package/licenses/example/LICENSE',Buffer.from('short'));assert.throws(()=>assertLicenseArchive(truncated,manifest),/License content changed/);});
test('a changed manifest cannot weaken the source checks',()=>{const changed=archive();changed.set('package/LICENSES.json',Buffer.from('{"files":[],"packages":[]}'));assert.throws(()=>assertLicenseArchive(changed,manifest),/manifest differs/);});
