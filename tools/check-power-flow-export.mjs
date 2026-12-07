// node tools/check-power-flow-export.mjs <解壓後的下載包目錄> [...]
// 只讀取使用者實際下載的檔案，不從展示牆產生測試替身。
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const dirs=process.argv.slice(2);
if(!dirs.length)throw Error('請指定已解壓的元件牆下載包目錄');
for(const dir of dirs){
 const tokens=JSON.parse(fs.readFileSync(path.join(dir,'tokens.json'),'utf8'));
 const style=tokens.style.ui?.$value || tokens.style.name?.$value || tokens.style.$value;
 for(const fw of ['react','vue']){
  const css=fs.readFileSync(path.join(dir,fw,'components/components.css'),'utf8');
  const md=fs.readFileSync(path.join(dir,fw,'components/COMPONENTS.md'),'utf8');
  const section=md.split('## 電力潮流圖（power-flow）')[1]?.split('\n---')[0];
  assert(section,'詳情頁下載也必須保留 power-flow');
  assert.equal((section.match(/data-form="filled"/g)||[]).length,5,'五個實心設備圖示');
  assert.equal((section.match(/data-ic-preserve="true"/g)||[]).length,5,'保留 Filled 造型');
  assert(/\.pf-n > b \.ic \{[^}]*width: 20px;[^}]*fill: currentcolor;[^}]*stroke: none;/i.test(css));
  assert(/\.pf\.narrow \.pf-n > b \.ic \{[^}]*width: 18px;/i.test(css));
  assert(/calc\(0?\.18s \* var\(--dur\)\)/.test(css));
  assert(css.includes('border-color: var(--pf-tone)')&&css.includes('prefers-reduced-motion: reduce'));
  for(const theme of ['light','dark']){
   for(const token of ['primary','warn-fg','danger-fg'])assert(css.includes(tokens.color[theme][token].$value),`保留 ${theme}/${token}`);
  }
  if(['flat','swiss'].includes(style)){
   assert(/--pf-node-border: 1px solid/.test(css));
   assert(css.includes('--pf-node-shadow: none')&&css.includes('--pf-hover-lift: 0px'));
   assert(css.includes('--pf-canvas-bg:'));
  }
  if(style==='swiss')assert(css.includes('--pf-radius: 0px'),'Swiss 直角必須包含在匯出 token');
  console.log(`PASS ${style}/${fw}: Filled、20/18px、180ms hover、深淺色 token、風格分層`);
 }
}
