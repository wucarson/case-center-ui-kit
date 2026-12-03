import { iconFrame, solidNodes, type FrameElement, type FrameOptions, type IconData } from 'pulsoicon-core';
export { frameMarkup } from 'pulsoicon-core';
export type { FrameElement, IconData } from 'pulsoicon-core';
export type IconVariant = 'outline' | 'filled' | 'duotone';
/** Nine weights matched to text weights 100–900 (stroke width in the 24 grid). */
export type IconWeight = 'ultralight' | 'thin' | 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'heavy' | 'black';
export const WEIGHTS: Readonly<Record<IconWeight, { stroke: number; font: number }>> = { ultralight:{stroke:.75,font:100}, thin:{stroke:1,font:200}, light:{stroke:1.4,font:300}, regular:{stroke:1.8,font:400}, medium:{stroke:2.05,font:500}, semibold:{stroke:2.3,font:600}, bold:{stroke:2.6,font:700}, heavy:{stroke:2.9,font:800}, black:{stroke:3.25,font:900} };
/** Text-relative sizes: the icon follows the font size and centres on the cap height. */
export type IconScale = 'small' | 'medium' | 'large';
export const SCALES: Readonly<Record<IconScale, number>> = { small:1, medium:1.2, large:1.45 };
/** vertical-align that puts the icon centre on the middle of the capital letters. */
export const scaleAlign = (scale: IconScale): string => `calc(.5cap - ${SCALES[scale]/2}em)`;
/** strokeWidth wins; otherwise the weight table; otherwise regular (1.8). */
export const strokeFor = (o: { strokeWidth?: number | string; weight?: IconWeight }): number | string => o.strokeWidth ?? WEIGHTS[o.weight ?? 'regular']?.stroke ?? WEIGHTS.regular.stroke;
export interface IconOptions extends Omit<FrameOptions, 'solid'> { variant?: IconVariant; label?: string; weight?: IconWeight; scale?: IconScale; }
/** play: true or 'once' plays once; 'loop' repeats until play changes. */
export interface IconPlayback { animated?: boolean; autoAnimated?: boolean; play?: boolean | 'once' | 'loop'; }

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
  const frame=iconFrame(data,{...options,strokeWidth:strokeFor(options),solid:variant==='filled'});
  if(options.scale&&SCALES[options.scale]){const em=SCALES[options.scale]+'em';frame.attrs.width=em;frame.attrs.height=em;frame.attrs.style=(frame.attrs.style?frame.attrs.style+';':'')+'vertical-align:calc(.35em - '+SCALES[options.scale]/2+'em);vertical-align:'+scaleAlign(options.scale);}   // 不支援 cap 單位的瀏覽器用 .35em
  frame.attrs['data-amoebic-icon']=data.key;
  frame.attrs['data-variant']=variant;
  frame.attrs.class+=' amoebic-icon';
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


