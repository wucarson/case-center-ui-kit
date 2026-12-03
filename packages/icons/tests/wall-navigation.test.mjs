import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
const root=fileURLToPath(new URL('../../..',import.meta.url));

test('switching from icons to components selects the wall without revisiting icon history',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const fn=html.match(/function goWallFromIcons\(\) \{[\s\S]*?\n    \}/)[0];
  const routes=[];
  const history={back(){assert.fail('A view switch must not traverse earlier icon entries');},pushState(_a,_b,url){routes.push(url);}};
  let routed=0;
  vm.runInNewContext(fn+';goWallFromIcons();',{history,location:{pathname:'/case-center-ui-kit/',search:'?cat=資料'},route:()=>routed++,icpFromWall:true});
  assert.deepEqual(routes,['/case-center-ui-kit/?cat=資料']);assert.equal(routed,1);
});

test('leaving icons cancels pending detail loads and delayed dialog-close navigation',{timeout:60000},async()=>{
  const site=path.join(root,'packages/icons/site');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'amoebic-wall-navigation-'));
  const bundle=path.join(temp,'wall.mjs');
  await build({entryPoints:[path.join(site,'wall.mjs')],outfile:bundle,nodePaths:(process.env.NODE_PATH??"").split(path.delimiter).filter(Boolean),bundle:true,format:'esm',platform:'browser',target:'es2022',define:{'import.meta.url':JSON.stringify(pathToFileURL(path.join(site,'assets/wall.js')).href)}});
  const dom=new JSDOM('<!doctype html><main id="icons"></main>',{url:'https://example.com/#/icons'});
  const names=['document','location','history','localStorage','MutationObserver','getComputedStyle','matchMedia','CSS','fetch','navigator'];
  const saved=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
  for(const name of ['document','location','history','localStorage','MutationObserver'])globalThis[name]=dom.window[name];
  globalThis.getComputedStyle=()=>({getPropertyValue:name=>name==='--dur'?'0':'',color:'rgb(0, 0, 0)'});
  globalThis.matchMedia=()=>({matches:false});globalThis.CSS={escape:s=>s};
  dom.window.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
  dom.window.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');setTimeout(()=>this.dispatchEvent(new dom.window.Event('close')),0);};
  let copied='';Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async value=>{copied=value;}}}});
  let delayed,release,started=false;
  globalThis.fetch=async url=>{if(delayed&&String(url).includes('/data/'+delayed+'.json')){started=true;await new Promise(resolve=>release=resolve);}return new Response(fs.readFileSync(fileURLToPath(url)));};
  let controller;
  try{
    const {mountWallIcons}=await import(pathToFileURL(bundle));
    controller=await mountWallIcons(document.querySelector('#icons'));
    const host=document.querySelector('#icons'),first=host.querySelector('.icp-it');
    assert.equal(host.querySelectorAll('.icp-it').length,404);assert.equal(host.querySelector('#iw-count').textContent,'已顯示 404 / 4,031 個圖示');assert.equal(host.querySelector('#iw-page-select'),null);assert.ok(host.querySelector('#iw-category'));assert.equal(host.querySelectorAll('[data-form]').length,3);assert.equal(host.querySelectorAll('[data-color]').length,5);assert.ok(host.querySelector('#iw-complete'));assert.equal(host.querySelectorAll('.icp-gp>span').length,0);
    host.querySelector('#iw-more').click();for(let i=0;i<300&&host.querySelector('#iw-count').textContent!=='已顯示 808 / 4,031 個圖示';i++)await new Promise(resolve=>setTimeout(resolve,2));assert.equal(host.querySelectorAll('.icp-it').length,808);assert.equal(first.isConnected,true,'load more must append without replacing earlier icons');
    const gridSize=host.querySelector('#iw-grid-size');gridSize.value='40';gridSize.dispatchEvent(new dom.window.Event('input'));
    assert.equal(host.style.getPropertyValue('--iw-grid-size'),'40px');assert.equal(host.querySelector('.icp-it'),first,'range input must not rebuild 404 icons');

    await controller.show('cases');assert.equal(document.querySelector('dialog').open,true);
    const preview=host.querySelector('#iw-preview-size');preview.value='192';preview.dispatchEvent(new dom.window.Event('input'));
    assert.equal(host.style.getPropertyValue('--iw-preview-size'),'192px');assert.ok(host.querySelector('#iw-code').textContent.includes('size={24}'));
    host.querySelector('[data-size="512"]').click();assert.ok(host.querySelector('#iw-code').textContent.includes('size={512}'));assert.equal(host.style.getPropertyValue('--iw-grid-size'),'40px');
    const stroke=host.querySelector('#iw-detail-stroke');stroke.value='6';stroke.dispatchEvent(new dom.window.Event('input'));
    assert.equal(host.querySelector('#iw-grid-stroke').value,'6');assert.ok(host.querySelector('#iw-code').textContent.includes('weight="bold"'));assert.equal(host.style.getPropertyValue('--iw-stroke'),'2.6');
    host.querySelector('#iw-copy-svg').click();await Promise.resolve();assert.ok(copied.includes('width="512"'));assert.ok(copied.includes('stroke-width="2.6"'));

    controller.hide();history.replaceState(null,'','#button');await new Promise(resolve=>setTimeout(resolve,5));assert.equal(location.hash,'#button');assert.equal(document.querySelector('dialog').open,false);
    history.replaceState(null,'','#/icons');const resuming=controller.show('cases');controller.hide();history.replaceState(null,'','#switch');await resuming;assert.equal(location.hash,'#switch');assert.equal(document.querySelector('dialog').open,false);
    history.replaceState(null,'','#/icons');await controller.show();
    const catalog=JSON.parse(fs.readFileSync(path.join(site,'catalog.json'))),target=catalog.icons.at(-1);
    delayed=target.chunk;const loading=controller.show(target.key);
    for(let i=0;i<100&&!started;i++)await new Promise(resolve=>setTimeout(resolve,2));assert.ok(started);
    controller.hide();history.replaceState(null,'','#button');release();await loading;
    assert.equal(location.hash,'#button');assert.equal(document.querySelector('dialog').open,false);
  }finally{
    controller?.hide();await new Promise(resolve=>setTimeout(resolve,5));dom.window.close();
    for(const [name,descriptor] of saved){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}
  }
});


test('the hidden icon page cannot remain above a component detail',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const css=html.match(/^\.icp(?:\[hidden\])?\s*\{[^}]*\}/gm).join('\n');
  const dom=new JSDOM('<!doctype html><style>'+css+'</style><main id="icons" class="icp" hidden>圖示</main><section>元件詳情</section>');
  try{
    const icons=dom.window.document.querySelector('#icons');
    assert.equal(dom.window.getComputedStyle(icons).display,'none','hidden icons must not occupy space above component detail');
    icons.hidden=false;assert.equal(dom.window.getComputedStyle(icons).display,'grid');
    icons.hidden=true;assert.equal(dom.window.getComputedStyle(icons).display,'none');
  }finally{dom.window.close();}
});
