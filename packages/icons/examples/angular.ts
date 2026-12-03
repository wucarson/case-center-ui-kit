import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AmoebicIcon } from '../angular/fesm2022/wucarson-amoebic-icons.mjs';
import { Cases } from '../dist/icons/cases.js';
import { BatteryCharging } from '../dist/icons/battery-charging.js';
import { SolarPanel } from '../dist/icons/solar-panel.js';
@Component({selector:'app-demo',standalone:true,imports:[AmoebicIcon],template:`<p>Angular 22：實際 Standalone 元件</p><label>樣式 <select [value]="variant()" (change)="variant.set($any($event.target).value)"><option>outline</option><option>filled</option><option>duotone</option></select></label><label><input type="checkbox" [checked]="animated()" (change)="animated.set($any($event.target).checked)" />啟用動態</label><div class="demo-grid"><button><amoebic-icon [icon]="cases" [variant]="variant()" [animated]="animated()" />案件</button><button><amoebic-icon [icon]="battery" [variant]="variant()" [animated]="animated()" />儲能</button><button><amoebic-icon [icon]="solar" [variant]="variant()" [animated]="animated()" />太陽能</button></div>`})
class Demo {readonly variant=signal<'outline'|'filled'|'duotone'>('outline');readonly animated=signal(true);readonly cases=Cases;readonly battery=BatteryCharging;readonly solar=SolarPanel;}
bootstrapApplication(Demo).catch(e=>{document.getElementById('error')!.textContent=String(e);});
