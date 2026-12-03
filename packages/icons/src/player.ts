// Bundled by tools/player.mjs so Motion resolves beside the Amoebic dependency.
import { animate } from 'motion';
export { playIcon } from 'pulsoicon-core/dom';

const SHEET=[.32,.72,0,1] as const;   // 蘋果進場曲線：快出、平穩停住
const OUT=[.4,0,1,1] as const;        // 退場：加速離開
const SHAPES='path,circle,rect,ellipse,line,polyline,polygon';
const GEOM=['d','cx','cy','r','rx','ry','x','y','width','height','x1','y1','x2','y2','points'];
const KEEP=['style','pathLength','stroke-dasharray','stroke-dashoffset'];
type Restore=()=>void;

const leaves=(root:Element)=>[...root.querySelectorAll<SVGElement>(SHAPES)].filter(n=>!n.closest('defs,mask,clipPath'));
const paint=(n:Element,svg:Element)=>{const f=n.closest('[fill]');return f&&f!==svg?f.getAttribute('fill')??'none':'none';};
const stroked=(n:Element,svg:Element)=>paint(n,svg)==='none';
const key=(n:Element,svg:Element)=>[n.tagName,...GEOM.map(k=>n.getAttribute(k)??''),paint(n,svg),n.closest('[mask]')?'m':''].join('|');
/** 動畫會寫入 style 與描線屬性；結束後還原，不影響圖示本身的動態。 */
const save=(els:Element[]):Restore=>{const s=els.map(e=>[e,KEEP.map(k=>e.getAttribute(k))] as const);return()=>s.forEach(([e,v])=>KEEP.forEach((k,i)=>v[i]===null?e.removeAttribute(k):e.setAttribute(k,v[i]!)));};
const pivot=(n:SVGElement)=>{n.style.transformBox='fill-box';n.style.transformOrigin='center';};
/** 進場：線條畫出、填色從 0.8 倍長出，依序錯開。 */
const grow=(n:SVGElement,svg:Element,delay:number)=>{
  if(stroked(n,svg))return animate(n,{pathLength:[0,1],opacity:[0,1]} as never,{duration:.45,delay,ease:SHEET});
  pivot(n);return animate(n,{scale:[.8,1],opacity:[0,1]},{duration:.35,delay,ease:SHEET});
};
const done=(list:{finished:Promise<unknown>}[])=>Promise.all(list.map(a=>a.finished.catch(()=>{})));

export async function playAppear(svg:SVGSVGElement){
  const ls=leaves(svg),restore=save([svg,...ls]);
  svg.style.opacity='';svg.style.transform='';
  await done(ls.map((n,i)=>grow(n,svg,Math.min(i,8)*.03)));
  restore();svg.style.opacity='';
}

export async function playDisappear(svg:SVGSVGElement){
  await animate(svg,{opacity:[1,0],scale:[1,.85]},{duration:.2,ease:OUT}).finished.catch(()=>{});
  svg.style.transform='';svg.style.opacity='0';   // 留在隱藏狀態，直到 appear()
}

export async function playReplace(svg:SVGSVGElement,oldMarkup:string){
  svg.querySelectorAll(':scope > [data-amoebic-old]').forEach(n=>n.remove());   // 上一次還沒播完的舊圖直接拿掉
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('data-amoebic-old','');g.setAttribute('aria-hidden','true');
  g.innerHTML=oldMarkup.replace(/id="([^"]+)"/g,'id="$1-old"').replace(/url\(#([^)]+)\)/g,'url(#$1-old)');   // 遮罩 id 不和新圖撞名
  svg.append(g);
  const oldL=leaves(g),newL=leaves(svg).filter(n=>!g.contains(n));
  const oldKeys=new Set(oldL.map(n=>key(n,svg))),newKeys=new Set(newL.map(n=>key(n,svg)));
  const shared=oldL.filter(n=>newKeys.has(key(n,svg)));
  const svgRestore=save([svg]);
  if(!shared.length){
    // 完全不同：舊圖往下縮、淡出，新圖從 0.6 倍放大進場（down-up）
    const kids=[...svg.children].filter(c=>c!==g) as SVGElement[],restore=save(kids);
    [g,...kids].forEach(k=>{k.style.transformBox='view-box';k.style.transformOrigin='12px 12px';});
    kids.forEach(k=>{k.style.opacity='0';});
    // 舊圖縮下淡出的同時，新圖稍晚從 0.6 倍放大進場，中間不留空白
    await done([animate(g,{scale:.6,opacity:0},{duration:.15,ease:OUT}),...kids.map(k=>animate(k,{scale:[.6,1],opacity:[0,1]},{duration:.3,delay:.08,ease:SHEET}))]);
    g.remove();restore();svgRestore();return;
  }
  // 有相同圖形：相同的保留（拿掉舊的那份），舊的獨有部分縮小淡出，新的獨有部分畫出或長出
  shared.forEach(n=>n.remove());
  const outs=oldL.filter(n=>!newKeys.has(key(n,svg))),ins=newL.filter(n=>!oldKeys.has(key(n,svg)));
  const restore=save(ins);ins.forEach(n=>{n.style.opacity='0';});
  outs.forEach(pivot);
  const out=outs.map(n=>animate(n,{scale:.8,opacity:0},{duration:.15,ease:OUT}));
  const into=ins.map((n,i)=>grow(n,svg,.06+Math.min(i,6)*.03));
  await done([...out,...into]);
  g.remove();restore();svgRestore();
}
