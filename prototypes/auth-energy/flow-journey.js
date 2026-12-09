(function(scope){
  'use strict';
  // 登入成功 → 戰情室：卡片發亮送出一圈光暈（WebGL，見 beam-gate.js）後原地淡出；戰情室區塊柔和飛入。
  const SPRING='cubic-bezier(.2,.75,.3,1)',SETTLE='cubic-bezier(.45,0,.55,1)',OUT='cubic-bezier(.22,1,.36,1)';
  // 時間以桌機 3 秒為基準（光暈 0–1.5 秒，後段起卡片淡化 1.1–1.95 秒；戰情室進場 1.48 秒起，約 1.5 秒），依實際時長等比縮放（慢速檢視、手機）
  const BASE=3000;
  function anchor(width,height,access,action){
    if(access?.width>0&&action?.height>0)return{x:access.right-access.width/2,y:access.bottom+22};
    return{x:width*.50,y:height*.76};
  }
  // 卡片只動透明度：光暈擴散到約 80% 距離時（0.265）就開始淡出，0.51 完全淡出；區塊在卡片剩約 8% 時（0.46）才浮現，兩層不疊字也不留空檔
  function outbound(compact){
    const begin=compact?.22:.265,end=compact?.42:.51;
    return[{offset:0,opacity:1},{offset:begin,opacity:1,easing:'cubic-bezier(.45,0,.55,1)'},{offset:end,opacity:0},{offset:1,opacity:0}];
  }
  // 柔和飛入（取元件庫飛入的方向）：沿「畫面中心 → 區塊中心」外推 16%、放大 1.12 倍，
  // 位置照元件庫飛入的回彈：62% 時微幅衝過頭（回彈減半：縮到 0.991、越過原位 0.3%），再停回原位；透明度另走一條平緩曲線（約為位移時長的 65%）。
  // 只動 transform 與 opacity（交給 GPU 合成）；大區塊做 filter: blur 會讓每幀重繪，與 WebGL 背景疊加時明顯卡頓
  function fly(rect,width,height){
    const vx=rect.left+rect.width/2-width/2,vy=rect.top+rect.height/2-height/2,T=(m,s)=>`translate(${(vx*m).toFixed(1)}px,${(vy*m).toFixed(1)}px) scale(${s})`;
    return{move:[{transform:T(.16,1.12),easing:SPRING},{transform:T(-.003,.991),offset:.62,easing:SETTLE},{transform:'none'}],fade:[{opacity:0},{opacity:.85,offset:.6},{opacity:1}]};
  }
  function create({access,workspace,duration,compact,field}){
    const form=[...access.querySelectorAll('form')].find(element=>!element.hidden),submit=form.querySelector('.submit');
    const root=document.documentElement,gate=anchor(innerWidth,innerHeight,access.getBoundingClientRect(),submit.getBoundingClientRect()),animations=[];
    const k=duration/BASE,ms=value=>value*k;
    const limit=duration*.98;   // 所有動畫在進場結束前完成，不被截斷跳到終點
    const run=(element,frames,options)=>{if(typeof element?.animate!=='function')return;if(options.delay!=null&&options.delay+options.duration>limit)options={...options,delay:Math.max(0,limit-options.duration)};const animation=element.animate(frames,options);animation.finished.catch(()=>{});animations.push(animation);};
    // ① 發亮：登入按鈕換成勾號
    submit.dataset.state='success';const check=document.createElement('span');check.className='success-check';check.setAttribute('aria-hidden','true');submit.append(check);
    // ② 卡片原地淡出（不縮放、不位移）
    run(access,outbound(compact),{duration,easing:'linear',fill:'both'});
    root.classList.add('flow-entering');root.dataset.journeyPhase='glow';
    field.setGate([gate.x/innerWidth,1-gate.y/innerHeight]);
    // ③ 戰情室底色 1.37 秒起淡入（與卡片淡化交疊，避免空白畫面）
    const shell=workspace.querySelector('.ly-shell')||workspace,page=getComputedStyle(shell).backgroundColor;
    run(shell,[{backgroundColor:'transparent'},{backgroundColor:'transparent',offset:.40,easing:'ease-in-out'},{backgroundColor:page,offset:.70},{backgroundColor:page}],{duration,easing:'linear',fill:'both'});
    // ④ 戰情室進場：0.46 起跳，卡片此時已淡到幾乎看不見，避免兩層文字疊在一起；底色先暗下承接；離畫面中心越遠越晚出發（實際約 0～180ms）；頂部列從上方 12px 淡入
    const start=duration*(compact?.3:.46),cx=innerWidth/2,cy=innerHeight/2,far=Math.hypot(cx,cy)||1,landed=new Map();
    workspace.querySelectorAll('[data-fly]').forEach(element=>{
      const rect=element.getBoundingClientRect(),wait=start+ms(Math.hypot(rect.left+rect.width/2-cx,rect.top+rect.height/2-cy)/far*270);
      if(element.matches('.ly-top')){run(element,[{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:ms(700),delay:wait,easing:OUT,fill:'backwards'});landed.set(element,wait+ms(700*.6));return;}
      const motion=fly(rect,innerWidth,innerHeight);
      run(element,motion.move,{duration:ms(1050),delay:wait,fill:'backwards'});
      run(element,motion.fade,{duration:ms(650),delay:wait,easing:'cubic-bezier(.25,.1,.25,1)',fill:'backwards'});landed.set(element,wait+ms(600));
    });
    // ⑤ 區塊落定後才畫圖表：折線由左往右、長條往上長、環形依序浮現、統計條展開
    const after=element=>landed.get(element.closest('[data-fly]'))??start;
    workspace.querySelectorAll('.lc .la').forEach(line=>run(line,[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:ms(700),delay:after(line),easing:OUT,fill:'backwards'}));
    workspace.querySelectorAll('.lc .ar,.lc .lb').forEach(area=>run(area,[{opacity:0},{opacity:1}],{duration:ms(550),delay:after(area)+ms(150),easing:OUT,fill:'backwards'}));
    workspace.querySelectorAll('.bar i').forEach((bar,index)=>run(bar,[{transform:'scaleY(0)',transformOrigin:'50% 100%'},{transform:'none',transformOrigin:'50% 100%'}],{duration:ms(500),delay:after(bar)+ms(index*45),easing:OUT,fill:'backwards'}));
    workspace.querySelectorAll('.pie-c .sg').forEach((segment,index)=>run(segment,[{opacity:0},{opacity:1}],{duration:ms(350),delay:after(segment)+ms(index*70),easing:OUT,fill:'backwards'}));
    workspace.querySelectorAll('.sb-b').forEach(strip=>run(strip,[{transform:'scaleX(0)',transformOrigin:'0 50%'},{transform:'none',transformOrigin:'0 50%'}],{duration:ms(600),delay:after(strip),easing:OUT,fill:'backwards'}));
    let destroyed=false;
    return{
      gate,
      render(progress){const phase=progress<.265?'glow':progress<.51?'release':'fly';if(root.dataset.journeyPhase!==phase)root.dataset.journeyPhase=phase;},
      finish(){if(destroyed)return;destroyed=true;animations.forEach(animation=>animation.cancel());check.remove();delete submit.dataset.state;root.classList.remove('flow-entering');delete root.dataset.journeyPhase;},
    };
  }
  scope.FlowJourney={create,anchor,outbound,fly};
})(globalThis);
