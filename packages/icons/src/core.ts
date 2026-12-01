import { iconFrame, solidNodes, type FrameElement, type FrameOptions, type IconData } from 'pulsoicon-core';
export { frameMarkup } from 'pulsoicon-core';
export type { FrameElement, IconData } from 'pulsoicon-core';
export type IconVariant = 'outline' | 'filled' | 'duotone';
export interface IconOptions extends Omit<FrameOptions, 'solid'> { variant?: IconVariant; label?: string; }
export interface IconPlayback { animated?: boolean; autoAnimated?: boolean; play?: boolean; }

const identity = (tag:string, attrs:Readonly<Record<string,string>>) => tag+'|'+Object.entries(attrs).filter(([k])=>!['strokeWidth','fill','stroke','fillOpacity'].includes(k)).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+':'+v).join('|');
/** No guessed fills: only explicitly authored solid drawings are used. */
export function supportedVariants(data:IconData):IconVariant[] {
  if (!data.solid || !data.solid.some(n=>(n[3]??'fill')==='fill')) return ['outline'];
  const bodies = new Set(data.solid.filter(n=>(n[3]??'fill')==='fill').map(n=>identity(n[0],n[1])));
  const duo = data.nodes.some(n=>bodies.has(identity(n[0],n[1])));
  return duo ? ['outline','filled','duotone'] : ['outline','filled'];
}
export function effectiveVariant(data:IconData, variant:IconVariant='outline'):IconVariant {
  return supportedVariants(data).includes(variant) ? variant : 'outline';
}
/** Shared by every adapter, SSR, gallery and SVG download. No global mutable IDs. */
export function makeFrame(data:IconData, options:IconOptions):FrameElement {
  const variant=effectiveVariant(data,options.variant);
  const frame=iconFrame(data,{...options,strokeWidth:options.strokeWidth??1.8,solid:variant==='filled'});
  frame.attrs['data-facet-icon']=data.key;
  frame.attrs['data-variant']=variant;
  frame.attrs.class+=' facet-icon';
  if(options.label){frame.attrs.role='img';frame.attrs['aria-label']=options.label;}
  else frame.attrs['aria-hidden']='true';
  if(variant==='duotone'){
    const bodies=new Set(solidNodes(data).filter(n=>(n[3]??'fill')==='fill').map(n=>identity(n[0],n[1])));
    const walk=(e:FrameElement)=>{
      // Resting animation styles are not part of drawing identity.
      const clean=Object.fromEntries(Object.entries(e.attrs).filter(([k])=>!['style','pathLength','stroke-dasharray','stroke-dashoffset'].includes(k)).map(([k,v])=>[k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v]));
      if(bodies.has(identity(e.tag,clean))){e.attrs.fill=options.color??'currentColor';e.attrs['fill-opacity']='0.18';}
      e.children.forEach(walk);
    };frame.children.forEach(walk);
  }
  return frame;
}


