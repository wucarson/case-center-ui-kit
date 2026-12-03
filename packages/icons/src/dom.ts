import type { FrameElement } from 'pulsoicon-core';
import type { IconHandle as BaseHandle, IconPlayer } from 'pulsoicon-core/dom';
import type { IconPlayback } from './core.js';
/** start／stop play the icon's own motion; appear／disappear animate it in or out of view. */
export interface IconHandle extends BaseHandle { appear:()=>Promise<void>; disappear:()=>Promise<void>; }
export interface AmoebicPlayer extends Omit<IconPlayer,'update'>, IconHandle { update:(next:IconPlayback)=>void; }

const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion=()=>import('./player.js');

/** Lazy-load Motion only after a trigger. Destroyed mounts cannot attach late listeners. */
export function mountIcon(svg:SVGSVGElement,frame:FrameElement,initial:IconPlayback={}):AmoebicPlayer {
  let options=initial,player:IconPlayer|undefined,dead=false,loading:Promise<void>|undefined,runId=0,looping=false;
  const trigger=svg.closest('button,a,label,summary,[role="button"],[role="tab"],[role="menuitem"],[data-icon-trigger]')??svg;
  const ensure=()=>loading??=(async()=>{
    const {playIcon}=await motion();
    if(!dead) player=playIcon(svg,frame,{animated:options.animated??true,autoAnimated:false});
  })();
  const enabled=()=>options.animated!==false;
  const startAnimation=async()=>{const run=++runId;if(dead||!enabled()||reduced())return;await ensure();if(!dead&&run===runId&&enabled()&&!reduced())await player?.startAnimation();};
  const stopAnimation=async()=>{runId++;if(!dead)await player?.stopAnimation();};
  // 持續：播完停 0.4 秒再播，直到 play 改掉、元件移除或關閉動態
  const loop=async()=>{if(looping)return;looping=true;while(looping&&!dead&&enabled()&&!reduced()){await startAnimation();if(!looping||dead)break;await new Promise(r=>setTimeout(r,400));}looping=false;};
  const setPlay=(play:IconPlayback['play'])=>{
    if(play==='loop'){void loop().catch(()=>{});return;}
    looping=false;
    if(play===true||play==='once')void startAnimation().catch(()=>{});
    else if(play===false)void stopAnimation().catch(()=>{});
  };
  const appear=async()=>{if(dead)return;if(!enabled()||reduced()){svg.style.opacity='';return;}const {playAppear}=await motion();if(!dead)await playAppear(svg);};
  const disappear=async()=>{if(dead)return;if(!enabled()||reduced()){svg.style.opacity='0';return;}const {playDisappear}=await motion();if(!dead)await playDisappear(svg);};
  const enter=()=>{if(options.autoAnimated!==false)void startAnimation().catch(()=>{});};
  const leave=()=>{if(!looping)void stopAnimation().catch(()=>{});};
  trigger.addEventListener('pointerenter',enter);trigger.addEventListener('focusin',enter);
  trigger.addEventListener('pointerleave',leave);trigger.addEventListener('focusout',leave);
  if(options.play!==undefined&&options.play!==false)setPlay(options.play);
  return {startAnimation,stopAnimation,appear,disappear,
    update(next){const prev=options.play;options=next;if(next.animated===false){runId++;looping=false;}player?.update({animated:next.animated??true,autoAnimated:false});if(next.play!==undefined&&next.play!==prev)setPlay(next.play);},
    destroy(){dead=true;looping=false;runId++;player?.destroy();trigger.removeEventListener('pointerenter',enter);trigger.removeEventListener('pointerleave',leave);trigger.removeEventListener('focusin',enter);trigger.removeEventListener('focusout',leave);}};
}

/**
 * 互換過渡（Magic Replace）：svg 已換成新圖示後呼叫，oldMarkup＝換之前 svg 的 innerHTML。
 * 新舊相同的圖形保留不動，只有不同的部分淡出／畫出；完全不相干時舊圖往下縮、新圖放大進場。減少動態時不播。
 */
export async function replaceIcon(svg:SVGSVGElement,oldMarkup:string):Promise<void> {
  if(!oldMarkup||reduced()||oldMarkup===svg.innerHTML)return;
  // 動畫模組載入前先蓋回舊圖，避免新圖先閃一格
  const kids=[...svg.children] as SVGElement[],prev=kids.map(k=>k.style.visibility);
  const hold=document.createElementNS('http://www.w3.org/2000/svg','g');hold.setAttribute('aria-hidden','true');
  hold.innerHTML=oldMarkup.replace(/id="([^"]+)"/g,'id="$1-hold"').replace(/url\(#([^)]+)\)/g,'url(#$1-hold)');
  kids.forEach(k=>{k.style.visibility='hidden';});svg.append(hold);
  try{const {playReplace}=await motion();hold.remove();kids.forEach((k,i)=>{k.style.visibility=prev[i];});await playReplace(svg,oldMarkup);}
  finally{hold.remove();kids.forEach((k,i)=>{if(k.style.visibility==='hidden')k.style.visibility=prev[i];});}
}
