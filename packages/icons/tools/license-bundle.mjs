import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const LICENSE_FILE=/^(license|licence|copying|copyright|notice)/i;
function locate(name,parent){
  const req=createRequire(path.join(parent,'package.json'));
  try{return path.dirname(req.resolve(name+'/package.json'));}catch{}
for(const modules of req.resolve.paths(name)??[]){const dir=path.join(modules,name);const file=path.join(dir,'package.json');if(fs.existsSync(file)&&JSON.parse(fs.readFileSync(file,'utf8')).name===name)return fs.realpathSync(dir);}
  let dir=path.dirname(req.resolve(name));
  for(;;){const file=path.join(dir,'package.json');if(fs.existsSync(file)&&JSON.parse(fs.readFileSync(file,'utf8')).name===name)return dir;const up=path.dirname(dir);if(up===dir)throw Error('Cannot locate license source: '+name);dir=up;}
}

/** Copy exact license bytes from installed, locked runtime dependencies. No network needed. */
export function prepareLicenseBundle(root,{dependencyRoot=process.env.AMOEBIC_ICONS_DEPENDENCIES||root}={}){
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  const provenance=JSON.parse(fs.readFileSync(path.join(root,'provenance.json'),'utf8'));
  const packages=[],seen=new Set();
  function visit(name,parent){
    const dir=locate(name,parent),p=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8')),identity=p.name+'@'+p.version;
    if(seen.has(identity))return;seen.add(identity);
    const names=fs.readdirSync(dir).filter(n=>LICENSE_FILE.test(n)&&fs.statSync(path.join(dir,n)).isFile());
    if(!names.some(n=>/^licen[cs]e/i.test(n)))throw Error('Missing full license: '+identity);
    const files=names.sort().map(name=>{
      const bytes=fs.readFileSync(path.join(dir,name)),file='licenses/'+p.name+'/'+p.version+'/'+name;
      const destination=path.join(root,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,bytes);
      return {path:file,sha256:digest(bytes)};
    });
    packages.push({name:p.name,version:p.version,license:typeof p.license==='string'?p.license:p.license?.type??'SEE LICENSE',repository:typeof p.repository==='string'?p.repository:p.repository?.url??'',files});
    for(const dep of Object.keys(p.dependencies??{}).sort())visit(dep,dir);
  }
  for(const dep of Object.keys(pkg.dependencies??{}).sort())visit(dep,dependencyRoot);
  const pulso=packages.find(p=>p.name==='pulsoicon-core');
  if(!pulso||pulso.version!==provenance.upstream.version)throw Error('PulsoIcon version differs from provenance');
  const pulsoLicense=fs.readFileSync(path.join(root,pulso.files.find(f=>/\/LICENSE$/i.test(f.path)).path),'utf8');
  let combined=pulsoLicense;
  for(const p of packages.filter(p=>p!==pulso)){
    combined+='\n\n---\n\n'+p.name+' '+p.version+' ('+p.license+')\n';
    for(const f of p.files)combined+='\n'+path.basename(f.path)+'\n\n'+fs.readFileSync(path.join(root,f.path),'utf8');
  }
  fs.writeFileSync(path.join(root,'THIRD_PARTY_NOTICES'),combined);
  const manifest={package:{name:pkg.name,version:pkg.version},sources:{custom:provenance.custom,borrowed:provenance.borrowed,upstream:provenance.upstream,brandsExcluded:provenance.brandsExcluded},packages:packages.sort((a,b)=>a.name.localeCompare(b.name)),files:[]};
  const summary=`# 商用授權與來源說明\n\n本文件說明第三方授權與交付方式，不另授予 Amoebic 客製內容的使用權。Amoebic 自有造型與整合程式沿用本套件 LICENSE；package.json 的 UNLICENSED 不會取消第三方原有的 ISC／MIT／0BSD 許可。\n\n## 來源\n\n- ${provenance.custom} 個 Amoebic 客製造型。\n- ${provenance.borrowed.toLocaleString('en-US')} 個 PulsoIcon ${pulso.version} 開源圖示與動畫資料。\n- PulsoIcon 上游版本與 commit 詳見 provenance.json；品牌圖示已排除。\n- 動畫與 helper 的實際依賴、版本及授權詳見 LICENSES.json。\n\n## 第三方內容的商用條件\n\nPulsoIcon 的 ISC 與所列上游 MIT 授權允許商業使用、修改、整合及散布，也可用於閉源產品。ISC／MIT 要求保留著作權及授權聲明。0BSD 的原文亦一併附上。這些許可不代表所有圖示都是 Amoebic 原創。\n\n品牌 Logo 的商標與品牌使用規範是另一個範圍；本工具箱排除品牌圖示，但仍完整保留 PulsoIcon 原附的聲明文件。\n\n## 工程師交付方式\n\n將完整 THIRD_PARTY_NOTICES 隨網站或應用程式交付，可放於「開源授權」頁或交付包的第三方聲明。若再次散布此圖示套件，保留 LICENSE、LICENSES.md、LICENSES.json、THIRD_PARTY_NOTICES、provenance.json 及 licenses/ 目錄；不要只在開發用 Repo 留檔。產品其他依賴與額外素材仍須依各自授權處理。\n\n## 附上的執行期授權\n\n${manifest.packages.map(p=>'- '+p.name+' '+p.version+'：'+p.license).join('\n')}\n\n完整原文位於 licenses/；THIRD_PARTY_NOTICES 同時提供合併版。打包時會核對檔案內容與 SHA-256，缺漏或內容不同即中止。\n`;
  fs.writeFileSync(path.join(root,'LICENSES.md'),summary);
  const required=['LICENSE','README.md','LICENSES.md','THIRD_PARTY_NOTICES','provenance.json',...manifest.packages.flatMap(p=>p.files.map(f=>f.path))];
for(const file of [...required,'LICENSES.json'])if(!(pkg.files??[]).some(entry=>file===entry||file.startsWith(entry.replace(/\/$/,'')+'/')))throw Error('package.json files would omit license document: '+file);
  manifest.files=required.map(file=>({path:file,sha256:digest(fs.readFileSync(path.join(root,file)))}));
  fs.writeFileSync(path.join(root,'LICENSES.json'),JSON.stringify(manifest,null,2)+'\n');
  return manifest;
}

/** Read npm's tar.gz without extracting anything to disk. */
export async function readTarball(file){
  const {gunzipSync}=await import('node:zlib'),tar=gunzipSync(fs.readFileSync(file)),entries=new Map();
  for(let offset=0;offset+512<=tar.length;){const header=tar.subarray(offset,offset+512),field=(at,len)=>header.subarray(at,at+len).toString('utf8').replace(/\0.*$/s,'');const name=field(0,100);if(!name)break;const prefix=field(345,155),size=Number.parseInt(field(124,12).trim(),8)||0,type=field(156,1);if(!Number.isSafeInteger(size)||size<0||offset+512+size>tar.length)throw Error('Invalid archive');if(type==='0'||type==='')entries.set((prefix?prefix+'/':'')+name,tar.subarray(offset+512,offset+512+size));offset+=512+Math.ceil(size/512)*512;}
  return entries;
}
export function assertLicenseArchive(entries,expected){
  const bytes=entries.get('package/LICENSES.json');if(!bytes)throw Error('Missing LICENSES.json');
  const actual=JSON.parse(bytes.toString('utf8'));
  if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('License manifest differs from generated source');
  for(const file of expected.files){const bytes=entries.get('package/'+file.path);if(!bytes)throw Error('Missing license document: '+file.path);if(digest(bytes)!==file.sha256)throw Error('License content changed: '+file.path);}
  return {documents:expected.files.length,dependencies:expected.packages.length};
}
