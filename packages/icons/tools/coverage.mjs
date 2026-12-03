import fs from 'node:fs';
const catalog=JSON.parse(fs.readFileSync(new URL('../site/catalog.json',import.meta.url),'utf8'));
const energy=[
['即時功率','zap'],['累積用電量','gauge'],['電表讀值','gauge'],['電壓監控','activity'],['電流監控','activity'],['負載趨勢','chart-line'],['尖峰用電','trending-up'],['離峰用電','trending-down'],['供電狀態','power'],['供電中斷','plug'],
['太陽能板','solar-panel'],['太陽輻照','sun'],['日照時數','sun'],['風力發電','wind'],['燃料設備','fuel'],['工廠廠區','factory'],['電網連線','network'],['配電設備','circuit-board'],['線纜','cable'],['發電績效','chart'],
['儲能充電','battery-charging'],['儲能滿電','battery-full'],['低電量','battery-low'],['中段電量','battery-medium'],['儲能狀態','battery'],['充電設施','plug-zap'],['能源目標','target'],['節能改善','leaf'],['回收資源','recycle'],['能源成本','calculator'],
['設備溫度','thermometer'],['空調風扇','fan'],['熱能設備','flame'],['冷卻設備','snowflake'],['水資源','droplets'],['環境氣象','cloud-sun'],['降雨影響','cloud-rain'],['設備通訊','wifi'],['設備路由','router'],['感測資料','cpu'],
['歷史紀錄','database'],['量測時點','clock'],['採樣排程','calendar'],['即時告警','bell'],['異常事件','warn'],['嚴重異常','danger'],['安全防護','shield-check'],['維修工單','dispatch'],['設備定位','pin'],['報表匯出','download']
];
const project=[
['案件總覽','cases'],['工作派發','dispatch'],['專案空間','folder'],['績效報表','docs'],['專案績效','chart'],['空資料狀態','empty'],['整體總覽','overview'],['首頁導覽','home'],['任務搜尋','search'],['新增任務','plus'],
['編輯任務','edit'],['刪除任務','trash'],['複製任務','copy'],['連結案件','link'],['開啟外部資料','external'],['附檔上傳','upload'],['附檔下載','download'],['重複性工作','repeat'],['重新整理','refresh'],['拖曳排序','grip'],
['更多操作','dots'],['操作說明','info'],['任務成功','ok'],['工期風險','warn'],['任務失敗','danger'],['權限鎖定','lock'],['功能開關','toggle'],['無障礙支援','a11y'],['檔案管理','file'],['專案知識庫','book'],
['里程碑目標','target'],['里程碑旗標','flag'],['排程日期','calendar'],['工時紀錄','clock'],['工作計時','timer'],['團隊成員','users'],['負責人','user'],['協作訊息','message-circle'],['郵件通知','mail'],['未讀提醒','bell'],
['流程分支','git-branch'],['任務清單','list-checks'],['完成確認','check'],['取消操作','x'],['上一步操作','undo'],['下一步操作','redo'],['專案成本','wallet'],['預算計算','calculator'],['專案地點','map-pin'],['檢視篩選','sliders-horizontal']
];
const keys=new Set(catalog.icons.map(i=>i.key));const rows=[...energy.map(([task,key])=>({domain:'能源監控',task,key})),...project.map(([task,key])=>({domain:'專案管理',task,key}))].map(r=>({...r,available:keys.has(r.key)}));
if(rows.length!==100||rows.some(r=>!r.available))throw Error('Unmapped scenarios: '+JSON.stringify(rows.filter(r=>!r.available)));
fs.writeFileSync(new URL('../site/coverage.json',import.meta.url),JSON.stringify({method:'候選圖示對照，不等於實際使用者驗證；80%仍須以目標系統需求清單驗收。',scenarios:rows},null,2));
const table=rows.map(r=>`<tr><td>${r.domain}</td><td>${r.task}</td><td><a href="./#${r.key}">${r.key}</a></td><td>有候選圖示</td></tr>`).join('');
fs.writeFileSync(new URL('../site/coverage.html',import.meta.url),`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>100 項需求對照 · Amoebic Icons</title><link rel="stylesheet" href="app.css"><style>main{max-width:1000px;padding-top:40px}table{border-collapse:collapse;width:100%;font-size:14px;margin:30px 0}td,th{padding:12px;border-bottom:1px solid var(--line);text-align:left}p{color:var(--muted)}</style><main><a href="./">返回圖示工具箱</a><h1 style="margin-top:30px">100 項需求對照</h1><p>能源監控 50 項、專案管理 50 項，目前 100 項皆有候選圖示。這是可用圖示的對照結果，不能當成已證明涵蓋 80% 系統；請用實際畫面、任務與使用者辨識測試驗收。</p><a href="coverage.json" download>下載需求對照 JSON</a><table><thead><tr><th>領域</th><th>使用情境</th><th>圖示</th><th>盤點結果</th></tr></thead><tbody>${table}</tbody></table></main></html>`);
console.log('100 scenarios mapped (not a product coverage claim).');
