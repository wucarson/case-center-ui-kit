import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { makeFrame, frameMarkup, supportedVariants, Cases, Dispatch, Folder, BatteryCharging, SolarPanel, Plus } from '../dist/index.js';
import { FacetIcon as ReactIcon } from '../dist/react.js';
import { FacetIcon as VueIcon } from '../dist/vue.js';
import { CATALOG, loadIcon } from '../dist/catalog.js';
const drawing=s=>{const doc=new JSDOM(s,{contentType:'image/svg+xml'}).window.document;return [...doc.querySelectorAll('path,circle,rect,ellipse,polygon,polyline,line')].filter(n=>!n.closest('defs')).map(n=>[n.tagName,...['d','x','y','width','height','cx','cy','r','fill','fill-opacity','stroke','stroke-width','mask'].map(k=>n.getAttribute(k))]);};
test('catalog has >=1000 unique non-brand keys and all modules really load',async()=>{
  assert.ok(CATALOG.length>=1000);assert.equal(new Set(CATALOG.map(e=>e.key)).size,CATALOG.length);
  assert.equal(CATALOG.filter(e=>e.source==='facet').length,46);assert.ok(!CATALOG.some(e=>e.key.startsWith('brand-')));
  const groups=new Map();for(const e of CATALOG){const d=await loadIcon(e.key);assert.equal(d.key,e.key);assert.deepEqual(supportedVariants(d),e.variants);assert.ok(d.svg||d.nodes.some(n=>n[2]));groups.set(e.category,(groups.get(e.category)||0)+1);}
  assert.ok(groups.get('energy')>=50);assert.ok(groups.get('project')>=100);
});
test('three styles render valid XML; masks remain unique across sibling icons',()=>{
  for(const variant of ['outline','filled','duotone']){
    const fragments=[Cases,Dispatch,Folder,BatteryCharging,SolarPanel,Plus].map((d,i)=>frameMarkup(makeFrame(d,{variant,maskId:'test-'+i}),{}));
    const doc=new JSDOM('<svg xmlns="http://www.w3.org/2000/svg">'+fragments.join('')+'</svg>',{contentType:'image/svg+xml'}).window.document;
    const ids=[...doc.querySelectorAll('[id]')].map(n=>n.id);assert.equal(new Set(ids).size,ids.length);
    for(const n of doc.querySelectorAll('[mask]'))assert.ok(doc.getElementById(n.getAttribute('mask').slice(5,-1)));
    assert.ok(!doc.querySelector('parsererror'));
  }
  assert.equal(makeFrame(Plus,{variant:'filled',maskId:'pureline'}).attrs['data-variant'],'outline');
});
test('React and Vue SSR draw identical visible geometry in every style',async()=>{
  for(const icon of [Cases,Dispatch,Folder,BatteryCharging,SolarPanel])for(const variant of ['outline','filled','duotone']){
    const react=renderToStaticMarkup(createElement(ReactIcon,{icon,variant,label:'測試圖示'}));
    const vue=await renderToString(createSSRApp({render:()=>h(VueIcon,{icon,variant,label:'測試圖示'})}));
    // Instance-specific mask URLs differ between frameworks, geometry does not.
    const normalize=s=>drawing(s).map(a=>a.map(v=>typeof v==='string'?v.replace(/url\(#[^)]*\)/g,'mask'):v));
    assert.deepEqual(normalize(react),normalize(vue));assert.match(react,/role="img"/);assert.match(vue,/aria-label="測試圖示"/);
  }
});
test('repeated React icons have independent filled masks',()=>{
  const markup=renderToStaticMarkup(createElement('div',{},[0,1].map(k=>createElement(ReactIcon,{key:k,icon:Cases,variant:'filled'}))));
  const doc=new JSDOM(markup).window.document;const ids=[...doc.querySelectorAll('mask')].map(m=>m.id);assert.ok(ids.length>=2);assert.equal(ids.length,new Set(ids).size);
});
test('single-icon static consumer bundles no catalog and no other drawings',async()=>{
  const result=await build({stdin:{contents:"export {BatteryCharging} from './dist/icons/battery-charging.js';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',minify:true,metafile:true});
  assert.ok(result.outputFiles[0].contents.length<6000);assert.ok(!result.outputFiles[0].text.includes('brand-'));assert.ok(!Object.keys(result.metafile.inputs).some(k=>k.endsWith('/catalog.js')));
});
test('100 need scenarios point to actual icons (coverage is a separate validation)',()=>{
  const coverage=JSON.parse(fs.readFileSync(new URL('../site/coverage.json',import.meta.url),'utf8'));assert.equal(coverage.scenarios.length,100);const keys=new Set(CATALOG.map(e=>e.key));assert.ok(coverage.scenarios.every(s=>keys.has(s.key)));
});
test('every gallery entry resolves to the right chunk after regeneration',()=>{
  const catalog=JSON.parse(fs.readFileSync(new URL('../site/catalog.json',import.meta.url),'utf8'));const chunks=new Map();
  for(const e of catalog.icons){if(!chunks.has(e.chunk))chunks.set(e.chunk,JSON.parse(fs.readFileSync(new URL('../site/data/'+e.chunk+'.json',import.meta.url),'utf8')));assert.equal(chunks.get(e.chunk)[e.key]?.key,e.key);}
});
test('DOM playback teardown cancels lazy work and disabled/reduced icons stay still',async()=>{
  const {mountIcon}=await import('../dist/dom.js');const dom=new JSDOM(frameMarkup(makeFrame(Cases,{maskId:'teardown'}),{}));
  const svg=dom.window.document.querySelector('svg');const before=svg.outerHTML;const p=mountIcon(svg,makeFrame(Cases,{maskId:'teardown'}),{animated:false});await p.startAnimation();p.destroy();await p.startAnimation();assert.equal(svg.outerHTML,before);
});
