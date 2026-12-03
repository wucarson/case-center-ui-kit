import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
const root=path.resolve(import.meta.dirname,'..');
fs.mkdirSync(path.join(root,'site/examples'),{recursive:true});
for(const framework of ['react','vue','angular']){
  const file=framework==='react'?'react.tsx':framework+'.ts';
  const result=await build({entryPoints:[path.join(root,'examples',file)],outfile:path.join(root,'site/examples',framework+'.js'),bundle:true,format:'esm',target:'es2022',minify:true,metafile:true,jsx:'automatic',tsconfigRaw:{compilerOptions:{experimentalDecorators:true}}});
  fs.writeFileSync(path.join(root,'site/examples',framework+'.html'),`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${framework} 實際範例 · Amoebic Icons</title><link rel="stylesheet" href="../app.css"><style>main{max-width:850px;margin:60px auto}h1{font-size:32px;margin-top:30px}.demo-grid{display:flex;gap:20px;margin:30px 0;flex-wrap:wrap}.demo-grid button{display:flex;align-items:center;gap:12px;padding:20px 30px}label{margin-right:25px}select{font:inherit;padding:8px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:8px}#error{color:#b22}</style></head><body><main><a href="../">返回圖示工具箱</a><h1>${framework} 可操作範例</h1><p>這頁使用真正的框架與套件元件。切換三樣式或滑過按鈕，確認與圖示庫一致。</p>${framework==='angular'?'<app-demo></app-demo>':'<div id="app"></div>'}<p id="error" role="alert"></p><p>不支援 Filled／Duotone 的圖示維持 Outline。動畫遵循系統減少動態設定。</p></main><script type="module" src="./${framework}.js"></script></body></html>`);
  console.log(framework+' demo '+Object.values(result.metafile.outputs).reduce((n,v)=>n+v.bytes,0)+' bytes');
}
