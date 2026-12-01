import type { FrameElement } from 'pulsoicon-core';
import type { IconHandle, IconPlayer } from 'pulsoicon-core/dom';
import type { IconPlayback } from './core.js';
export type { IconHandle } from 'pulsoicon-core/dom';
export interface FacetPlayer extends Omit<IconPlayer,'update'> { update:(next:IconPlayback)=>void; }

/** Lazy-load Motion only after a trigger. Destroyed mounts cannot attach late listeners. */
export function mountIcon(svg:SVGSVGElement,frame:FrameElement,initial:IconPlayback={}):FacetPlayer {
  let options=initial,player:IconPlayer|undefined,dead=false,loading:Promise<void>|undefined,runId=0;
  const trigger=svg.closest('button,a,label,summary,[role="button"],[role="tab"],[role="menuitem"],[data-icon-trigger]')??svg;
  const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ensure=()=>loading??=(async()=>{
  const {playIcon}=await import('./player.js');
    if(!dead) player=playIcon(svg,frame,{animated:options.animated??true,autoAnimated:false});
  })();
  const enabled=()=>options.animated!==false;
  const startAnimation=async()=>{const run=++runId;if(dead||!enabled()||reduced())return;await ensure();if(!dead&&run===runId&&enabled()&&!reduced())await player?.startAnimation();};
  const stopAnimation=async()=>{runId++;if(!dead)await player?.stopAnimation();};
  const enter=()=>{if(options.autoAnimated!==false)void startAnimation().catch(()=>{});};
  const leave=()=>{void stopAnimation().catch(()=>{});};
  trigger.addEventListener('pointerenter',enter);trigger.addEventListener('focusin',enter);
  trigger.addEventListener('pointerleave',leave);trigger.addEventListener('focusout',leave);
  if(options.play===true)void startAnimation().catch(()=>{});
  return {startAnimation,stopAnimation,update(next){options=next;if(next.animated===false)runId++;player?.update({animated:next.animated??true,autoAnimated:false});if(next.play!==undefined)void(next.play?startAnimation():stopAnimation()).catch(()=>{});},destroy(){dead=true;runId++;player?.destroy();trigger.removeEventListener('pointerenter',enter);trigger.removeEventListener('pointerleave',leave);trigger.removeEventListener('focusin',enter);trigger.removeEventListener('focusout',leave);}};
}
