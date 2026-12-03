import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, useId, watch, type PropType } from 'vue';
import { makeFrame, type IconData, type IconVariant, type IconWeight, type IconScale, type IconPlayback, type FrameElement } from './core.js';
import { mountIcon, replaceIcon, type AmoebicPlayer } from './dom.js';
const render=(e:FrameElement):ReturnType<typeof h>=>h(e.tag,e.attrs,e.children.map(render));
export const AmoebicIcon=defineComponent({name:'AmoebicIcon',inheritAttrs:false,props:{icon:{type:Object as PropType<IconData>,required:true},variant:{type:String as PropType<IconVariant>,default:'outline'},size:{type:[Number,String],default:24},color:{type:String,default:'currentColor'},strokeWidth:{type:[Number,String],default:undefined},weight:{type:String as PropType<IconWeight>,default:undefined},scale:{type:String as PropType<IconScale>,default:undefined},absoluteStrokeWidth:Boolean,label:String,animated:{type:Boolean,default:true},autoAnimated:{type:Boolean,default:true},play:{type:[Boolean,String] as PropType<IconPlayback['play']>,default:undefined},transition:{type:String as PropType<'replace'>,default:undefined}},setup(p,{attrs,expose}){
  const id='amoebic-v-'+useId().replace(/[^\w-]/g,'');const svg=ref<SVGSVGElement>();let player:AmoebicPlayer|undefined,before='';
  const frame=computed(()=>makeFrame(p.icon,{variant:p.variant,size:p.size,color:p.color,strokeWidth:p.strokeWidth,weight:p.weight,scale:p.scale,absoluteStrokeWidth:p.absoluteStrokeWidth,label:p.label,maskId:id}));
  const options=()=>({animated:p.animated,autoAnimated:p.autoAnimated,play:p.play});
  const mount=()=>{player?.destroy();if(svg.value)player=mountIcon(svg.value,frame.value,options());};
  // 互換：更新前先記下舊內容，畫面換好後播過渡
  watch(frame,()=>{before=svg.value?.innerHTML??'';},{flush:'pre'});
  onMounted(mount);watch(frame,()=>{mount();if(p.transition==='replace'&&svg.value&&before)void replaceIcon(svg.value,before).catch(()=>{});},{flush:'post'});watch(options,n=>player?.update(n));onBeforeUnmount(()=>player?.destroy());
  expose({startAnimation:()=>player?.startAnimation()??Promise.resolve(),stopAnimation:()=>player?.stopAnimation()??Promise.resolve(),appear:()=>player?.appear()??Promise.resolve(),disappear:()=>player?.disappear()??Promise.resolve()});
  return()=>h('svg',{...frame.value.attrs,...attrs,class:[frame.value.attrs.class,attrs.class],style:[frame.value.attrs.style,attrs.style],ref:svg},frame.value.children.map(render));
}});
