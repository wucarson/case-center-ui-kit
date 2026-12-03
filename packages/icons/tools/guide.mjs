import fs from 'node:fs';
const text=fs.readFileSync(new URL('../README.md',import.meta.url),'utf8');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const inline=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
const blocks=[];let code=false,list=false,table=false,tableHeader=false;
const closeList=()=>{if(list){blocks.push('</ul>');list=false;}};
const closeTable=()=>{if(table){blocks.push(tableHeader?'</thead></table>':'</tbody></table>');table=false;tableHeader=false;}};
for(const line of text.split(/\r?\n/)){
  if(line.startsWith('```')){closeList();closeTable();blocks.push(code?'</code></pre>':'<pre><code>');code=!code;continue;}
  if(code){blocks.push(esc(line)+'\n');continue;}
  if(line.startsWith('|')){
    closeList();if(/^\|[\s:|\-]+$/.test(line)){if(tableHeader){blocks.push('</thead><tbody>');tableHeader=false;}continue;}
    if(!table){blocks.push('<table><thead>');table=true;tableHeader=true;}
    const tag=tableHeader?'th':'td',cells=line.replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
    blocks.push('<tr>'+cells.map(c=>`<${tag}>${inline(c)}</${tag}>`).join('')+'</tr>');continue;
  }
  closeTable();
  if(line.startsWith('- ')){if(!list){blocks.push('<ul>');list=true;}blocks.push('<li>'+inline(line.slice(2))+'</li>');continue;}
  closeList();
  if(line.startsWith('### '))blocks.push('<h3>'+inline(line.slice(4))+'</h3>');
  else if(line.startsWith('## '))blocks.push('<h2'+(line.startsWith('## 7.')?' id="commercial-license"':'')+'>'+inline(line.slice(3))+'</h2>');
  else if(line.startsWith('# '))blocks.push('<h1>'+inline(line.slice(2))+'</h1>');
  else if(line.trim())blocks.push('<p>'+inline(line)+'</p>');
}
closeList();closeTable();
fs.writeFileSync(new URL('../site/guide.html',import.meta.url),`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>工程師懶人包 · Amoebic Icons</title><link rel="stylesheet" href="app.css"><style>main{max-width:940px;margin:40px auto}h1{font-size:36px;margin:30px 0}h2{margin-top:40px;scroll-margin-top:24px}h3{font-size:18px;margin-top:26px}p,li{font-size:14px;overflow-wrap:anywhere;line-height:1.9}li+li{margin-top:8px}pre{padding:20px;background:var(--well);border:1px solid var(--line);border-radius:10px;overflow:auto;line-height:1.9;font-size:12px}code{font-family:ui-monospace,Consolas,monospace}table{border-collapse:collapse;width:100%;font-size:13px}th,td{padding:10px;text-align:left;border-bottom:1px solid var(--line)}.guide-links{display:flex;flex-wrap:wrap;gap:12px 22px;padding:16px 0;border-bottom:1px solid var(--line);font-size:13px}</style><main><a href="../#/icons">返回展示牆圖示頁</a><nav class="guide-links" aria-label="懶人包快速連結"><a href="#commercial-license">商用授權與來源</a><a href="THIRD_PARTY_NOTICES.txt" download>下載完整第三方授權原文</a><a href="LICENSES.json" download>下載授權版本清單</a></nav>${blocks.join('\n')}</main></html>`);
