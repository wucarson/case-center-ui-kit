'use client';
import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, type SVGProps } from 'react';
import { frameMarkup, makeFrame, type IconData, type IconOptions, type IconPlayback } from './core.js';
import { mountIcon, type IconHandle, type FacetPlayer } from './dom.js';
export type { IconHandle } from './dom.js';
export interface FacetIconProps extends Omit<SVGProps<SVGSVGElement>,'color'|'size'|'children'>, Omit<IconOptions,'maskId'|'className'>, IconPlayback { icon:IconData; }
export const FacetIcon=forwardRef<IconHandle,FacetIconProps>(function FacetIcon({icon,variant='outline',size=24,color='currentColor',strokeWidth=1.8,absoluteStrokeWidth,label,animated=true,autoAnimated=true,play,className,...rest},ref){
  const uid=useId().replace(/[^\w-]/g,'');const svg=useRef<SVGSVGElement>(null);const player=useRef<FacetPlayer>();
  const frame=useMemo(()=>makeFrame(icon,{variant,size,color,strokeWidth,absoluteStrokeWidth,label,maskId:'facet-r-'+uid,className}),[icon,variant,size,color,strokeWidth,absoluteStrokeWidth,label,uid,className]);
  const attrs={...frame.attrs} as Record<string,unknown>;delete attrs.class;delete attrs.style;
  // SVG root attributes supplied as React props; inner fixed SVG markup preserves masks and per-shape styles.
  for(const k of ['stroke-width','stroke-linecap','stroke-linejoin']){attrs[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=attrs[k];delete attrs[k];}
  useImperativeHandle(ref,()=>({startAnimation:()=>player.current?.startAnimation()??Promise.resolve(),stopAnimation:()=>player.current?.stopAnimation()??Promise.resolve()}),[]);
  useEffect(()=>{if(!svg.current)return;const p=mountIcon(svg.current,frame,{animated,autoAnimated,play});player.current=p;return()=>{p.destroy();player.current=undefined;};},[frame]);
  useEffect(()=>player.current?.update({animated,autoAnimated,play}),[animated,autoAnimated,play]);
  return <svg {...attrs} {...rest} ref={svg} className={frame.attrs.class} style={{overflow:'visible',...rest.style}} dangerouslySetInnerHTML={{__html:frame.children.map(c=>frameMarkup(c,{})).join('')}}/>;
});
