import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
const root=path.resolve(import.meta.dirname,'..');
await build({entryPoints:[path.join(root,'site/wall.mjs')],outdir:path.join(root,'site/assets'),bundle:true,splitting:true,format:'esm',target:'es2022',minify:true,metafile:true,write:true}).then(r=>fs.writeFileSync(path.join(root,'site-bundle.json'),JSON.stringify({inputs:Object.keys(r.metafile.inputs).filter(n=>n.includes('/icons/')),bytes:Object.values(r.metafile.outputs).reduce((s,v)=>s+v.bytes,0)},null,2)));
fs.copyFileSync(path.join(root,'THIRD_PARTY_NOTICES'),path.join(root,'site/THIRD_PARTY_NOTICES.txt'));
console.log('Gallery built with local chunks; no runtime CDN dependency.');

for(const name of ['LICENSES.md','LICENSES.json','provenance.json'])fs.copyFileSync(path.join(root,name),path.join(root,'site',name));
