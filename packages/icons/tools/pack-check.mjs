import {readTarball,assertLicenseArchive} from './license-bundle.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
const root=path.resolve(import.meta.dirname,'..');
const run=(cmd,args,cwd=root)=>execFileSync(cmd==='npm'?process.execPath:cmd,cmd==='npm'?[process.env.npm_execpath,...args]:args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const dest=path.join(root,'site/downloads');fs.mkdirSync(dest,{recursive:true});
const [packed]=JSON.parse(run('npm',['pack','--json','--pack-destination',dest]));
for(const file of ['dist/react.js','dist/vue.js','dist/icons/battery-charging.js','angular/fesm2022/wucarson-amoebic-icons.mjs','angular/types/wucarson-amoebic-icons.d.ts','THIRD_PARTY_NOTICES'])if(!packed.files.some(f=>f.path===file))throw Error('Missing package file: '+file);
if(packed.files.some(f=>f.path.startsWith('src/')||f.path.includes('node_modules/')))throw Error('Unexpected sources in tarball');
const app=fs.mkdtempSync(path.join(os.tmpdir(),'amoebic-icons-consumer-'));
fs.writeFileSync(path.join(app,'package.json'),JSON.stringify({name:'amoebic-icons-clean-consumer',private:true,type:'module'}));
const tar=path.join(dest,packed.filename);const licenseCheck=assertLicenseArchive(await readTarball(tar),JSON.parse(fs.readFileSync(path.join(root,'LICENSES.json'),'utf8')));console.log('Verified full license archive: '+licenseCheck.documents+' documents, '+licenseCheck.dependencies+' dependencies.');fs.copyFileSync(tar,path.join(dest,'amoebic-icons-0.3.0.tgz'));console.log(`Packed ${packed.files.length} files / ${(packed.size/1024).toFixed(0)} KB; clean consumer: ${app}`);
if(process.argv.includes('--pack-only')){console.log('Installable tarball refreshed; consumer validation is run by the full pack:check command.');process.exit(0);}
run('npm',['install','--ignore-scripts','--no-audit','--no-fund','--prefer-offline',tar,'react@18.3.1','react-dom@18.3.1','@types/react@18','vue@3.5','@angular/core@22.1.0','@angular/common@22.1.0','@angular/compiler@22.1.0','@angular/platform-browser@22.1.0','typescript@6.0.2'],app);
const files={
 'react.tsx':`import {AmoebicIcon} from '@wucarson/amoebic-icons/react';import {Cases} from '@wucarson/amoebic-icons/icons/cases';export const Demo=()=> <AmoebicIcon icon={Cases} variant="duotone" label="案件"/>;`,
 'vue.ts':`import {h} from 'vue';import {AmoebicIcon} from '@wucarson/amoebic-icons/vue';import {SolarPanel} from '@wucarson/amoebic-icons/icons/solar-panel';export const Demo=()=>h(AmoebicIcon,{icon:SolarPanel,variant:'outline'});`,
 'angular.ts':`import {Component} from '@angular/core';import {AmoebicIcon} from '@wucarson/amoebic-icons/angular';import {BatteryCharging} from '@wucarson/amoebic-icons/icons/battery-charging';@Component({selector:'app-check',imports:[AmoebicIcon],template:'<amoebic-icon [icon]="battery" variant="duotone" />'})export class Demo{readonly battery=BatteryCharging;}`
};for(const [f,s]of Object.entries(files))fs.writeFileSync(path.join(app,f),s);
fs.writeFileSync(path.join(app,'tsconfig.json'),JSON.stringify({compilerOptions:{target:'ES2022',module:'ESNext',moduleResolution:'bundler',jsx:'react-jsx',strict:true,noEmit:true,skipLibCheck:false,experimentalDecorators:true,lib:['ES2022','DOM'],ignoreDeprecations:'6.0'},include:['*.ts','*.tsx']}));
console.log(run('node',['node_modules/typescript/bin/tsc','-p','.'],app)||'Clean React/Vue/Angular type-check passed.');
for(const fw of ['react','vue','angular']){
  const result=await build({entryPoints:[path.join(app,fw+(fw==='react'?'.tsx':'.ts'))],bundle:true,write:false,format:'esm',minify:true,platform:'browser',tsconfig:path.join(app,'tsconfig.json')});
  console.log(fw+' installed bundle: '+result.outputFiles[0].contents.length+' bytes');
}
fs.writeFileSync(path.join(root,'pack-report.json'),JSON.stringify({name:packed.name,version:packed.version,size:packed.size,files:packed.files.length,consumer:app,frameworks:['react','vue','angular'],installed:true,typecheck:true},null,2));
