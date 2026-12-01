import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, useId, watch, type PropType } from 'vue';
import { makeFrame, type IconData, type IconVariant, type FrameElement } from './core.js';
import { mountIcon, type FacetPlayer } from './dom.js';
const render=(e:FrameElement):ReturnType<typeof h>=>h(e.tag,e.attrs,e.children.map(render));
export const FacetIcon=defineComponent({name:'FacetIcon',inheritAttrs:false,props:{icon:{type:Object as PropType<IconData>,required:true},variant:{type:String as PropType<IconVariant>,default:'outline'},size:{type:[Number,String],default:24},color:{type:String,default:'currentColor'},strokeWidth:{type:[Number,String],default:1.8},absoluteStrokeWidth:Boolean,label:String,animated:{type:Boolean,default:true},autoAnimated:{type:Boolean,default:true},play:{type:Boolean,default:undefined}},setup(p,{attrs,expose}){
  const id='facet-v-'+useId().replace(/[^\w-]/g,'');const svg=ref<SVGSVGElement>();let player:FacetPlayer|undefined;
  const frame=computed(()=>makeFrame(p.icon,{variant:p.variant,size:p.size,color:p.color,strokeWidth:p.strokeWidth,absoluteStrokeWidth:p.absoluteStrokeWidth,label:p.label,maskId:id}));
  const options=()=>({animated:p.animated,autoAnimated:p.autoAnimated,play:p.play});
  const mount=()=>{player?.destroy();if(svg.value)player=mountIcon(svg.value,frame.value,options());};
  onMounted(mount);watch(frame,mount,{flush:'post'});watch(options,n=>player?.update(n));onBeforeUnmount(()=>player?.destroy());
  expose({startAnimation:()=>player?.startAnimation()??Promise.resolve(),stopAnimation:()=>player?.stopAnimation()??Promise.resolve()});
  return()=>h('svg',{...frame.value.attrs,...attrs,class:[frame.value.attrs.class,attrs.class],style:[frame.value.attrs.style,attrs.style],ref:svg},frame.value.children.map(render));
}});
