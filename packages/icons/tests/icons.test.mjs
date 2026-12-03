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
import { AmoebicIcon as ReactIcon } from '../dist/react.js';
import { AmoebicIcon as VueIcon } from '../dist/vue.js';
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
test('weight maps to stroke width; explicit strokeWidth wins; scale sizes in em and aligns to cap height',async()=>{
  const {WEIGHTS,SCALES}=await import('../dist/core.js');
  assert.equal(Object.keys(WEIGHTS).length,9);assert.equal(WEIGHTS.regular.stroke,1.8);
  assert.equal(String(makeFrame(Cases,{maskId:'w'}).attrs['stroke-width']),'1.8');
  assert.equal(String(makeFrame(Cases,{maskId:'w',weight:'bold'}).attrs['stroke-width']),String(WEIGHTS.bold.stroke));
  assert.equal(String(makeFrame(Cases,{maskId:'w',weight:'bold',strokeWidth:1}).attrs['stroke-width']),'1');
  const f=makeFrame(Cases,{maskId:'s',scale:'medium',size:48});assert.equal(f.attrs.width,SCALES.medium+'em');assert.equal(f.attrs.height,SCALES.medium+'em');assert.match(f.attrs.style,/vertical-align:calc\(\.5cap - 0\.6em\)/);
  const react=renderToStaticMarkup(createElement(ReactIcon,{icon:Cases,weight:'thin',scale:'large'}));assert.match(react,/stroke-width="1"/);assert.match(react,/width="1.45em"/);assert.match(react,/vertical-align/);
  const vue=await renderToString(createSSRApp({render:()=>h(VueIcon,{icon:Cases,weight:'thin',scale:'large'})}));assert.match(vue,/stroke-width="1"/);assert.match(vue,/width="1.45em"/);
});
const visual=()=>{const dom=new JSDOM('<!doctype html><body></body>',{pretendToBeVisual:true});const w=dom.window;
  for(const k of ['window','document','requestAnimationFrame','cancelAnimationFrame','Node','NodeList','Element','SVGElement','HTMLElement','getComputedStyle'])globalThis[k]=w[k]??globalThis[k];
  globalThis.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});return w.document;};
test('replace keeps shared shapes in place and removes the old copy when done',async()=>{
  const doc=visual();const {playReplace}=await import('../dist/player.js');
  const host=doc.createElement('div');host.innerHTML=frameMarkup(makeFrame(Folder,{maskId:'r'}),{});doc.body.append(host);const svg=host.querySelector('svg');
  const old=svg.innerHTML+'<circle cx="3" cy="3" r="1"/>';const kept=[...svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')];
  const run=playReplace(svg,old);
  assert.equal(svg.querySelectorAll('[data-amoebic-old] path,[data-amoebic-old] circle,[data-amoebic-old] rect').length,1,'only the shape the new icon lacks stays in the old layer');
  await run;assert.equal(svg.querySelector('[data-amoebic-old]'),null);
  assert.deepEqual([...svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')],kept);
});
test("play:'loop' repeats until play changes, then stops",async()=>{
  visual();const {mountIcon}=await import('../dist/dom.js');const doc=globalThis.document;
  const host=doc.createElement('div');host.innerHTML=frameMarkup(makeFrame(Cases,{maskId:'loop'}),{});doc.body.append(host);const svg=host.querySelector('svg');
  const p=mountIcon(svg,makeFrame(Cases,{maskId:'loop'}),{play:'loop'});
  await new Promise(r=>setTimeout(r,50));p.update({play:false});await new Promise(r=>setTimeout(r,900));
  const snap=svg.outerHTML;await new Promise(r=>setTimeout(r,900));assert.equal(svg.outerHTML,snap,'no further runs after play:false');p.destroy();
});
