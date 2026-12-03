import {prepareLicenseBundle} from './license-bundle.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { supportedVariants } from '../dist/core.js';
// Input snapshots are pinned to pulsoicon-core 6.2.1, not fetched at build time.
const root=path.resolve(import.meta.dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const put=(p,s)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),s);};
const masters=read('design/masters.json'),upstream=read('design/upstream.json'),catalog=read('design/catalog.json');
const custom=masters.map(m=>{
  const body=m.shapes.some(s=>s.role==='body');
  const nodes=m.shapes.map((s,i)=>[s.tag,Object.fromEntries(Object.entries({...s.attrs,...(s.weight?{strokeWidth:String(s.weight)}:{}),...(s.role==='mark'?{fill:'currentColor',stroke:'none'}:{})}).map(([k,v])=>[k,String(v)])),{r:s.role==='body'?'press':s.role==='detail'?'draw':'pulse',a:s.role==='body'?.025:.035,d:i*.025,o:[12,12]}]);
  const solid=body?m.shapes.map((s,i)=>[s.tag,nodes[i][1],nodes[i][2],s.role==='body'||s.role==='mark'?'fill':s.role==='detail'||s.role==='cut'?'cut':'line']):undefined;
  return {key:m.key,name:m.key.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(''),nodes,...(solid?{solid}:{})};
});
const chosen=[...custom,...upstream],byKey=new Map(chosen.map(d=>[d.key,d]));
if(chosen.length<1000||byKey.size!==chosen.length)throw Error('Icon keys must be unique and >=1000');
const meta=new Map(catalog.icons.map(e=>[e.key,e]));
catalog.icons=chosen.map((d,i)=>{const e=meta.get(d.key);if(!e)throw Error('Missing metadata: '+d.key);const partialTranslation=e.source!=='facet'&&/[a-z]/.test(e.label)&&!['abacus','activity'].includes(e.key);return {...e,label:partialTranslation?d.name.replace(/([a-z0-9])([A-Z])/g,'$1 $2'):e.label,variants:supportedVariants(d),chunk:Math.floor(i/64)};});
catalog.count=chosen.length;
const notices=fs.existsSync(path.join(root,'design/source-notices.json'))?read('design/source-notices.json'):{};
for(const [i,d] of chosen.entries()){
  const header=i<46?'Amoebic: 案卷與流轉專屬系列。':`PulsoIcon 6.2.1. Keep THIRD_PARTY_NOTICES. ${notices[d.key]??'See upstream source and full license for original shape credits.'}`;
  put('dist/icons/'+d.key+'.js',`// ${header.replaceAll('\n',' ')}\nexport const ${d.name}=${JSON.stringify(d)};\nexport default ${d.name};\n`);
  put('dist/icons/'+d.key+'.d.ts',`import type {IconData} from 'pulsoicon-core';\nexport declare const ${d.name}:IconData;\nexport default ${d.name};\n`);
}
const data=chosen.map(d=>`export {${d.name}} from './icons/${d.key}.js';`).join('\n')+'\n';put('dist/data.js',data);put('dist/data.d.ts',data);
put('dist/catalog.js',`export const CATEGORIES=${JSON.stringify(catalog.categories)};\nexport const CATALOG=${JSON.stringify(catalog.icons)};\nexport const loadIcon=key=>{const loader=LOADERS[key];if(!loader)return Promise.reject(new Error('Unknown icon: '+key));return loader();};\nconst LOADERS={\n${chosen.map(d=>JSON.stringify(d.key)+`:()=>import('./icons/${d.key}.js').then(m=>m.default)`).join(',\n')}\n};\n`);
put('dist/catalog.d.ts',`import type {IconData} from 'pulsoicon-core';\nimport type {IconVariant} from './core.js';\nexport interface CatalogEntry{key:IconKey;name:string;label:string;category:string;tags:string;source:string;variants:IconVariant[];animated:boolean;chunk:number;}\nexport type IconKey=${chosen.map(d=>JSON.stringify(d.key)).join('|')};\nexport declare const CATEGORIES:readonly (readonly string[])[];\nexport declare const CATALOG:readonly CatalogEntry[];\nexport declare const loadIcon:(key:IconKey)=>Promise<IconData>;\n`);
put('site/catalog.json',JSON.stringify(catalog));
for(let i=0;i<chosen.length;i+=64)put('site/data/'+Math.floor(i/64)+'.json',JSON.stringify(Object.fromEntries(chosen.slice(i,i+64).map(d=>[d.key,d]))));
put('THIRD_PARTY_NOTICES',fs.readFileSync(path.join(root,'node_modules/pulsoicon-core/LICENSE'),'utf8'));
put('LICENSE','Amoebic-authored icon drawings and integration code: all rights reserved by the repository owner.\nThird-party drawings and animations: see THIRD_PARTY_NOTICES (ISC/MIT).\n');
put('provenance.json',JSON.stringify({upstream:{url:'https://github.com/CityPulso/PulsoIcon-Package',version:'6.2.1',commit:'23eb9bed3173e3b19e60b680b47967b4665c9072'},custom:46,borrowed:upstream.length,count:chosen.length,brandsExcluded:true,duplicateGeometriesExcluded:true},null,2));
console.log(JSON.stringify({count:chosen.length,custom:46,borrowed:upstream.length,categories:catalog.categories.length,threeVariants:catalog.icons.filter(e=>e.variants.length===3).length}));

prepareLicenseBundle(root);
