(function(scope){
  'use strict';
  // One explicit timeline supplies both the incoming beam and the single perimeter pair.
  function flowState(time,panel){
    // The two simultaneous heads each cover half the perimeter: together that is ONE complete circuit.
    const incoming=1.8,rimSpeed=.098,routeEnd=.5,lap=routeEnd/rimSpeed,gap=.2;   // gap：光帶流入光束後停頓 200ms，再發出新的光束
    const sources=[Math.max(.025,1-panel[1]-panel[3]+.07),Math.max(.025,panel[1]-panel[3]+.07)];   // 起點在畫面外，新光束從外面流進來，不在邊緣突然出現
    const period=lap+gap+incoming;
    const elapsed=time-incoming;
    if(elapsed<0)return{stage:'incoming',cycle:0,progress:time/incoming,sources,uniforms:[1-time/incoming,0,0,incoming*rimSpeed],incoming,period,lap,gap,routeEnd};
    const cycle=Math.floor(elapsed/period)+1,age=elapsed%period;
    const resting=age>=lap&&age<lap+gap,replenishing=age>=lap+gap;
    const distanceFactor=replenishing?1-(age-lap-gap)/incoming:resting?1:-age/incoming;
    return{stage:replenishing?'replenish':resting?'pause':'orbit',cycle,progress:replenishing?(age-lap-gap)/incoming:0,sources,uniforms:[distanceFactor,age*rimSpeed,Math.min(1,elapsed/.3),incoming*rimSpeed],incoming,period,lap,gap,routeEnd};
  }
  const VS='attribute vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.,1.);}';
  const COMMON=`precision highp float;
    uniform vec2 uResolution,uGate;
    uniform float uTime,uEntry,uIntent,uMobile,uFocus,uPanelRadius,uLight;
    uniform vec3 uBrand;
    uniform vec4 uQuiet,uPanel,uFlow;
    uniform vec2 uIntro;
    uniform vec2 uSources;
    uniform vec4 uContact0,uContact1,uContact2;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float line(float d,float width){return exp(-d*d/max(width*width,.0000001));}
    vec3 base(vec2 uv){float f=exp(-length((uv-vec2(.65,.55))*vec2(1.,.7))*2.);return vec3(.016,.02,.023)+uBrand*(.012+f*.018);}   // 底色帶主色，換主色時同步
    vec3 finish(vec3 color,vec2 uv){
      vec2 d=abs(uv-uQuiet.xy)-uQuiet.zw;
      float quiet=mix(.14,1.,smoothstep(-.01,.12,max(d.x,d.y)));
      quiet=mix(quiet,1.,uEntry);
      color=mix(base(uv),color,quiet);
      float vignette=1.-.32*pow(length((uv-.5)*vec2(.9,1.1)),1.4);
      color*=vignette;
      color+=vec3((hash(gl_FragCoord.xy+uTime)-.5)/255.);
      return pow(max(color,vec3(0.)),vec3(.92));
    }
    // 淺色主題：深色畫面的亮度當成墨量，淺底上畫出同色系的深藍光線
    vec3 toTheme(vec3 c){if(uLight<.5)return c;float g=clamp(max(c.r,max(c.g,c.b))*1.3-.05,0.,1.);vec3 paper=mix(vec3(.953,.961,.973),uBrand,.05);return mix(paper,uBrand*.9,pow(g,1.2)*.9);}`;
  const FLOW=COMMON+scope.EnergyBeamShader;
  const MESH=COMMON+`
    void main(){
      vec2 uv=gl_FragCoord.xy/uResolution;
      float aspect=uResolution.x/uResolution.y;
      vec2 center=mix(vec2(.34,.53),vec2(.50,.80),uMobile);
      center.x+=uEntry*.49;
      vec2 p=(uv-center)*vec2(aspect,1.);
      float angle=mix(-.33,-.12,uEntry);
      p=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p;
      float t=uTime*.12+uIntent*.25;
      float flex=1.-uEntry*.72-uIntent*.1;
      vec3 color=base(uv);
      float grid=0.,nodes=0.,aura=0.;
      for(int i=0;i<27;i++){
        float fi=float(i),j=(fi-13.)*.032;
        float envelope=exp(-p.x*p.x*2.2);
        float bulge=sin(p.x*5.2+t+fi*.045)*.13*flex;
        float y=j*(.7+1.4*p.x*p.x)+bulge;
        float d=abs(p.y-y);
        float clipX=1.-smoothstep(.64,.90,abs(p.x));
        float pulse=pow(.5+.5*cos(p.x*14.-t*4.+fi*.17),24.);
        grid+=(line(d,.0007)*(.11+pulse*.32)+exp(-d*95.)*.009)*clipX;
        aura+=exp(-d*26.)*.0014*clipX;
      }
      for(int k=0;k<31;k++){
        float fk=float(k),j=(fk-15.)*.041;
        float wave=sin(j*5.2+t)*.13*flex;
        float squeeze=.7+1.4*j*j;
        float y=(p.y-wave)/squeeze;
        float x=j+sin(p.y*4.+t*.7)*.019*flex;
        float d=abs(p.x-x);
        float clipY=1.-smoothstep(.36,.47,abs(y));
        grid+=(line(d,.00065)*.13+exp(-d*100.)*.005)*clipY;
        float cell=(y/.032);
        float nearest=floor(cell+.5);
        float dy=abs(cell-nearest)*.032;
        float point=exp(-(d*d+dy*dy)/.000008);
        float energize=pow(.5+.5*cos(j*13.-t*4.+nearest*.17),18.);
        nodes+=point*energize*clipY*.35;
      }
      vec3 hot=mix(uBrand,vec3(.9,1.,.97),.35);
      color+=uBrand*(grid+aura)+hot*nodes;
      float echo=exp(-length(p*vec2(1.,1.8))*5.)*.018;
      color+=uBrand*echo;
      gl_FragColor=vec4(toTheme(finish(color,uv)),1.);
    }`;
  function create(canvas,linesCanvas){
    const listeners=[],createdAt=performance.now();
    const fallback=()=>{document.documentElement.classList.add('no-webgl');canvas.dataset.render='fallback';};
    if(typeof WebGLRenderingContext==='undefined'||typeof canvas.getContext!=='function'){fallback();return{available:false,setScene(){},setBrand(){},setIntent(){},setQuiet(){},setPanel(){},setGate(){},setContacts(){},setFocus(){},setEntry(){},setIntro(){},pause(){},destroy(){}};}
    // 開頁效能：WebGL 等第一次繪製之後才建立，著色器用平行編譯，只編譯目前場景；這段期間頁面與進場動畫照常顯示
    let gl=null,parallel=null,ready=false,failed=false,readyAt=0,quality=1;const perf={sum:0,n:0};
    let destroyed=false,contextLost=false,scene='flow',raf=0,last=0,clock=0,userPaused=false,entry=0,intent=0,targetIntent=0;
    let brand=[.4,.867,.776],quiet=[0,0,0,0],gate=[.65,.5],width=1,height=1;let light=false;
    let contacts=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],focus=0,panel=[.5,.5,.2,.25],panelRadius=.04;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    let reduce=media.matches,programs={};
    const shaders=[],resources=[];let quadBuffer,circuit,lineGl=null,lineWidth=1,lineHeight=1,lineDpr=1;
    // 送出編譯但不等結果（平行編譯時不卡主執行緒）
    function buildProgram(key){
      const source=key==='mesh'?MESH:FLOW,precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);
      const fs=precision?.precision?source:source.replace('precision highp float','precision mediump float');
      const make=(type,text)=>{const shader=gl.createShader(type);gl.shaderSource(shader,text);gl.compileShader(shader);shaders.push(shader);return shader;};
      const vs=make(gl.VERTEX_SHADER,VS),frag=make(gl.FRAGMENT_SHADER,fs),program=gl.createProgram();
      gl.attachShader(program,vs);gl.attachShader(program,frag);gl.bindAttribLocation(program,0,'aPosition');gl.linkProgram(program);
      programs[key]={program,vs,frag,uniforms:null};resources.push(program);
    }
    // 取回編譯結果：平行編譯還沒好就回 false；wait 時直接等（使用者切換場景時）
    function finishProgram(key,wait){
      const entry=programs[key];if(entry.uniforms)return true;
      if(parallel&&!wait&&!gl.getProgramParameter(entry.program,parallel.COMPLETION_STATUS_KHR))return false;
      if(!gl.getProgramParameter(entry.program,gl.LINK_STATUS))throw new Error(gl.getShaderInfoLog(entry.frag)||gl.getShaderInfoLog(entry.vs)||gl.getProgramInfoLog(entry.program));
      entry.uniforms=Object.fromEntries(['uResolution','uGate','uTime','uEntry','uIntent','uMobile','uFocus','uPanelRadius','uBrand','uLight','uQuiet','uPanel','uFlow','uIntro','uSources','uContact0','uContact1','uContact2'].map(name=>[name,gl.getUniformLocation(entry.program,name)]));
      return true;
    }
    function release(){if(!gl)return;shaders.forEach(s=>gl.deleteShader(s));resources.forEach(resource=>{try{if(gl.isBuffer(resource))gl.deleteBuffer(resource);else gl.deleteProgram(resource);}catch{}});}
    function fail(error){failed=true;ready=false;release();fallback();if(error)console.warn('WebGL 背景無法啟動；登入功能仍可使用。',error);}
    function init(){
      if(destroyed||gl)return;
      try{gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});}catch{}
      if(!gl){fail();return;}
      try{
      parallel=gl.getExtension('KHR_parallel_shader_compile');buildProgram(scene);
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      quadBuffer=buffer;resources.push(buffer);
      // 線路另用一張原生解析度、開抗鋸齒的透明畫布，疊在背景上；不支援時退回畫在背景畫布上
      try{lineGl=linesCanvas?.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:false,powerPreference:'low-power'})||null;if(lineGl)circuit=scope.EnergyCircuit?.create(lineGl,true);}catch(error){lineGl=null;console.warn('線路畫布無法啟動，改畫在背景上。',error);}
      if(!circuit){lineGl=null;circuit=scope.EnergyCircuit?.create(gl,false);}
      }catch(error){fail(error);return;}
      waitReady();
    }
    function waitReady(){
      if(destroyed||failed)return;
      try{if(!finishProgram(scene)){requestAnimationFrame(waitReady);return;}}catch(error){fail(error);return;}
      ready=true;readyAt=performance.now();canvas.dataset.render='webgl';resize();kick();
      // 進場的背景淡入已結束才準備好時，畫面補一段淡入，不要突然跳出來
      if(performance.now()-createdAt>350&&!reduce)[canvas,linesCanvas].forEach(element=>element?.animate?.([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'}));
    }
    const entering=()=>entry>0&&entry<1;
    function draw(){
      if(scene==='flow'&&entry>=.74&&entry<1)return;   // 進場後段戰情室底色已完全蓋住背景，不再繪製，GPU 留給區塊飛入
      if(!ready||destroyed||contextLost)return;
      const {program,uniforms:u}=programs[scene];gl.useProgram(program);gl.viewport(0,0,width,height);
      gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
      gl.uniform4fv(u.uPanel,panel);
      gl.uniform1f(u.uPanelRadius,panelRadius);
      if(scene==='flow'){
        const flow=flowState(clock,panel);gl.uniform4fv(u.uFlow,flow.uniforms);gl.uniform2fv(u.uSources,flow.sources);
        // Read-only preview diagnostics correspond to the exact values sent to the shader.
        canvas.dataset.flowTime=clock.toFixed(3);canvas.dataset.flowStage=flow.stage;canvas.dataset.flowCycle=String(flow.cycle);
        canvas.dataset.flowPhase=flow.uniforms[1].toFixed(4);
        canvas.dataset.flowProgress=String(Math.min(10,Math.max(0,Math.floor(flow.progress*10))));
      }
      gl.uniform2f(u.uResolution,width,height);gl.uniform2fv(u.uGate,gate);gl.uniform1f(u.uTime,clock);gl.uniform1f(u.uEntry,entry);gl.uniform1f(u.uIntent,intent);gl.uniform1f(u.uMobile,innerWidth<=800?1:0);gl.uniform1f(u.uFocus,focus);gl.uniform3fv(u.uBrand,brand);gl.uniform1f(u.uLight,light?1:0);gl.uniform2fv(u.uIntro,introState());gl.uniform4fv(u.uQuiet,quiet);gl.uniform4fv(u.uContact0,contacts[0]);gl.uniform4fv(u.uContact1,contacts[1]);gl.uniform4fv(u.uContact2,contacts[2]);gl.drawArrays(gl.TRIANGLES,0,3);
      if(scene==='flow')circuit?.draw(lineGl?{width:lineWidth,height:lineHeight,dpr:lineDpr,time:clock,panel,brand,entry}:{width,height,dpr:width/innerWidth,time:clock,panel,brand,entry});
      else circuit?.clear();
    }
    // 登入頁進場：邊框光跟著玻璃卡片淡入（x）；第一次開頁時，光束抵達卡片的瞬間邊框柔和亮一下（y）
    let intro={start:0,delay:0,duration:0,pulse:false};
    function clockPulseOff(){intro.pulse=false;}
    function introState(){
      if(intro.pulse&&clock>2.6)intro.pulse=false;
      if(!intro.duration)return[1,intro.pulse&&!reduce?Math.exp(-Math.pow((clock-1.85)/.22,2)):0];
      const t=Math.min(1,Math.max(0,(performance.now()-intro.start-intro.delay)/intro.duration)),eased=1-Math.pow(1-t,3);
      if(t>=1)intro.duration=0;
      return[eased,intro.pulse&&!reduce?Math.exp(-Math.pow((clock-1.85)/.22,2)):0];
    }
    const running=()=>ready&&!destroyed&&!contextLost&&!userPaused&&!reduce&&!document.hidden;
    function frame(now){
      raf=0;if(destroyed||contextLost)return;
      if(last&&now-last<32&&!entering()){if(running())raf=requestAnimationFrame(frame);return;}   // 平時約 30fps；進場期間滿幀，波紋才順
      // 自適應畫質：平時跟不上 30fps（平均間隔超過 40ms）就把背景解析度降一級，最多降到約 55%；只降不升，避免來回跳動
      if(last&&!entering()&&now-readyAt>3500&&now-last<100){perf.sum+=now-last;perf.n++;if(perf.n>=45){if(perf.sum/perf.n>40&&quality>.56){quality*=.82;resize();}perf.sum=0;perf.n=0;}}
      const dt=last?Math.min((now-last)/1000,.08):.033;last=now;
      if(running())clock+=dt*(scene==='flow'?1.+intent*.40:1.);
      const k=1.-Math.exp(-dt*5.);intent+=(targetIntent-intent)*k;
      draw();if(running())raf=requestAnimationFrame(frame);else last=0;
    }
    function kick(){if(running()){if(!raf)raf=requestAnimationFrame(frame);}else{if(raf)cancelAnimationFrame(raf);raf=0;last=0;draw();}}
    function resize(){
      panelRadius=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--auth-radius'))||36)/Math.max(innerHeight,1);
      if(!gl)return;
      const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2900000/(innerWidth*innerHeight)))*quality;canvas.dataset.quality=quality.toFixed(2);   // 光束畫面約 290 萬像素上限：1920×1080 以原生解析度繪製
      width=Math.max(1,Math.round(innerWidth*dpr));height=Math.max(1,Math.round(innerHeight*dpr));canvas.width=width;canvas.height=height;
      if(lineGl){lineDpr=Math.min(devicePixelRatio||1,2,Math.sqrt(8300000/(innerWidth*innerHeight)));lineWidth=Math.max(1,Math.round(innerWidth*lineDpr));lineHeight=Math.max(1,Math.round(innerHeight*lineDpr));linesCanvas.width=lineWidth;linesCanvas.height=lineHeight;}
      draw();
    }
    function listen(target,event,fn){target.addEventListener(event,fn);listeners.push(()=>target.removeEventListener(event,fn));}
    listen(window,'resize',resize);
    listen(document,'visibilitychange',kick);
    listen(media,'change',e=>{reduce=e.matches;kick();});
    if(linesCanvas)listen(linesCanvas,'webglcontextlost',e=>{e.preventDefault();if(lineGl){lineGl=null;circuit=null;}});
    listen(canvas,'webglcontextlost',e=>{e.preventDefault();contextLost=true;if(raf)cancelAnimationFrame(raf);raf=0;fallback();});
    // Context loss keeps the CSS fallback until reload rather than reusing invalid GPU resources.
    requestAnimationFrame(()=>setTimeout(init,0));   // 等第一次繪製完成
    return{
      get available(){return!failed;},
      setScene(value){if(value!=='flow'&&value!=='mesh')return;scene=value;if(!ready)return;try{if(!programs[value])buildProgram(value);finishProgram(value,true);}catch(error){fail(error);return;}draw();},
      setBrand(hex){if(!/^#[\da-f]{6}$/i.test(hex))return;brand=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255);draw();},
      setTheme(value){light=value==='light';draw();},
      setIntent(value){targetIntent=Math.max(0,Math.min(1,value));if(reduce){intent=targetIntent;draw();}},
      setQuiet(rect){quiet=rect;draw();},setGate(value){gate=value;draw();},setEntry(value){entry=Math.max(0,Math.min(1,value));if(!running()||entry===0||entry===1)draw();},   // 動畫迴圈在跑時交給它繪製，避免同一幀重畫兩次
      setContacts(value){contacts=value;draw();},setFocus(value){focus=value;draw();},
      setPanel(value){panel=value;draw();},
      pause(value){userPaused=value;kick();},
      setIntro(duration,delay,pulse){intro={start:performance.now(),delay:delay||0,duration:reduce?0:duration||0,pulse:!!pulse};if(!pulse)clockPulseOff();draw();},
      destroy(){destroyed=true;if(raf)cancelAnimationFrame(raf);listeners.forEach(fn=>fn());circuit?.destroy();release();}
    };
  }
  scope.EnergyField={create,flowState,shaders:{vertex:VS,flow:FLOW,mesh:MESH}};
})(globalThis);
