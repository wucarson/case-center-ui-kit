import { createApp, defineComponent, h, ref } from 'vue';
import { AmoebicIcon } from '../dist/vue.js';
import { Cases } from '../dist/icons/cases.js';
import { BatteryCharging } from '../dist/icons/battery-charging.js';
import { SolarPanel } from '../dist/icons/solar-panel.js';
import type {IconVariant} from '../dist/core.js';
createApp(defineComponent({setup(){const variant=ref<IconVariant>('outline'),animated=ref(true);return()=>[h('p','Vue 3：實際框架元件'),h('label',['樣式 ',h('select',{value:variant.value,onChange:(e:Event)=>variant.value=(e.target as HTMLSelectElement).value as IconVariant},['outline','filled','duotone'].map(s=>h('option',s)))]),h('label',[h('input',{type:'checkbox',checked:animated.value,onChange:(e:Event)=>animated.value=(e.target as HTMLInputElement).checked}),'啟用動態']),h('div',{class:'demo-grid'},[[Cases,'案件'],[BatteryCharging,'儲能'],[SolarPanel,'太陽能']].map(([icon,label])=>h('button',[h(AmoebicIcon,{icon:icon as typeof Cases,variant:variant.value,animated:animated.value}),String(label)])))];}})).mount('#app');
