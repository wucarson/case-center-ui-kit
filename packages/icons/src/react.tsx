'use client';
import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, type SVGProps } from 'react';
import { frameMarkup, makeFrame, scaleAlign, type IconData, type IconOptions, type IconPlayback } from './core.js';
import { mountIcon, replaceIcon, type IconHandle, type AmoebicPlayer } from './dom.js';
export type { IconHandle } from './dom.js';
export interface AmoebicIconProps extends Omit<SVGProps<SVGSVGElement>,'color'|'size'|'children'|'scale'>, Omit<IconOptions,'maskId'|'className'>, IconPlayback {
  icon:IconData;
  /** 'replace'：icon 或 variant 改變時播互換過渡（Magic Replace）。 */
  transition?:'replace';
}
const useIsoLayoutEffect=typeof window==='undefined'?useEffect:useLayoutEffect;
export const AmoebicIcon=forwardRef<IconHandle,AmoebicIconProps>(function AmoebicIcon({icon,variant='outline',size=24,color='currentColor',strokeWidth,weight,scale,absoluteStrokeWidth,label,animated=true,autoAnimated=true,play,transition,className,...rest},ref){
  const uid=useId().replace(/[^\w-]/g,'');const svg=useRef<SVGSVGElement>(null);const player=useRef<AmoebicPlayer>();
  const frame=useMemo(()=>makeFrame(icon,{variant,size,color,strokeWidth,weight,scale,absoluteStrokeWidth,label,maskId:'amoebic-r-'+uid,className}),[icon,variant,size,color,strokeWidth,weight,scale,absoluteStrokeWidth,label,uid,className]);
  const markup=useMemo(()=>frame.children.map(c=>frameMarkup(c,{})).join(''),[frame]);
  const shown=useRef(markup);
  const attrs={...frame.attrs} as Record<string,unknown>;delete attrs.class;delete attrs.style;
  // SVG root attributes supplied as React props; inner fixed SVG markup preserves masks and per-shape styles.
  for(const k of ['stroke-width','stroke-linecap','stroke-linejoin']){attrs[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=attrs[k];delete attrs[k];}
  useImperativeHandle(ref,()=>({startAnimation:()=>player.current?.startAnimation()??Promise.resolve(),stopAnimation:()=>player.current?.stopAnimation()??Promise.resolve(),appear:()=>player.current?.appear()??Promise.resolve(),disappear:()=>player.current?.disappear()??Promise.resolve()}),[]);
  // 互換：畫面已換成新圖示，拿上一次的內容播過渡
  useIsoLayoutEffect(()=>{const before=shown.current;shown.current=markup;if(transition==='replace'&&svg.current&&before!==markup)void replaceIcon(svg.current,before).catch(()=>{});},[markup]);
  useEffect(()=>{if(!svg.current)return;const p=mountIcon(svg.current,frame,{animated,autoAnimated,play});player.current=p;return()=>{p.destroy();player.current=undefined;};},[frame]);
  useEffect(()=>player.current?.update({animated,autoAnimated,play}),[animated,autoAnimated,play]);
  return <svg {...attrs} {...rest} ref={svg} className={frame.attrs.class} style={{overflow:'visible',...(scale?{verticalAlign:scaleAlign(scale)}:{}),...rest.style}} dangerouslySetInnerHTML={{__html:markup}}/>;
});
