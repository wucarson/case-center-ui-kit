(function(scope){
  'use strict';
  // Rasterize the sparse board as line/point geometry instead of looping paths per pixel.
  // aPoint: x, y (uv), depth (遠 .35／中 .6／近 1), strength.
  const VS=`attribute vec4 aPoint;attribute vec2 aMeta;uniform mediump float uDpr,uDot;uniform vec4 uHeads[14];varying float vStrength,vDepth,vTrail,vLife;void main(){gl_Position=vec4(aPoint.xy*2.-1.,0.,1.);gl_PointSize=(3.+5.*aPoint.z)*uDpr*(.55+.45*min(aPoint.w,1.));vStrength=aPoint.w;vDepth=aPoint.z;vec4 head=uHeads[int(aMeta.x+.5)];vTrail=(head.x-aMeta.y)*head.z;vLife=head.y;}`;   // aMeta：線路編號、在線路上的位置（0–1）；uHeads：每條線光點的位置、亮度、總長
  const FS=`precision mediump float;uniform vec2 uResolution;uniform vec4 uPanel;uniform vec3 uBrand;uniform float uDot,uEntry,uTime,uDpr,uTrail;varying float vStrength,vDepth,vTrail,vLife;
    float bell(float v,float w){return exp(-v*v/max(w*w,.0000001));}
    void main(){vec2 uv=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec2 local=(uv-uPanel.xy)*vec2(aspect,1.),size=uPanel.zw*vec2(aspect,1.);vec2 q=abs(local)-size;float box=length(max(q,0.))+min(max(q.x,q.y),0.);
      // 卡片外約 120px 收暗：線路與光點在這裡淡出，卡片邊界不必靠光暈撐
      float clear=smoothstep(.02,.15,box);float alpha=(.010+.09*vDepth*vDepth)*max(1.,uDpr*.8);vec3 color=uBrand*mix(.7,1.,vDepth);   // 近層加亮、遠層維持淡；高解析度線較細，透明度補回
      // ② 光點跑過的線段通電：光點後方約 90px 亮起再退掉
      float charge=0.;
      if(uDot<.5){charge=(vTrail>=0.?exp(-vTrail/uTrail):exp(-pow(vTrail/(uTrail*.12),2.)))*vLife;
        alpha+=charge*(.16+.22*vDepth);}
      if(uDot>.5){float r=length(gl_PointCoord-.5)*2.;alpha=exp(-r*r*4.)*.8*vStrength*(.35+.65*vDepth);color=mix(uBrand,vec3(.9,1.,.98),exp(-r*r*20.)*.6*vDepth);}
      float base=alpha*clear*(1.-smoothstep(.24,.54,uEntry));
      // ③ 進場光暈掃過時點亮線路：波前公式與 beam-gate.js 一致，經過處短暫變亮後淡掉
      float wave=clamp((uEntry-.036)/.467,0.,1.),alive=step(.0001,wave)*(1.-step(.9999,wave));
      float d=max(box,0.);
      float reach=(1.-pow(1.-wave,2.4))*.5,width=.018+wave*.09;
      float lit=(bell(d-reach,width*.9)+exp(-max(reach-d,0.)/.07)*step(d,reach)*.35)*pow(1.-wave,1.3)*smoothstep(0.,.08,wave)*alive*(1.-uDot);
      vec3 hot=mix(vec3(.92,1.,.99),uBrand,.6);
      gl_FragColor=vec4(mix(color,hot,clamp(clamp(lit,0.,1.)*.6+charge*.35,0.,1.)),base+lit*.75*(.45+.55*vDepth)*max(clear,.4));}`;
  const DEPTHS=[1,.35,.6,.35,.6,1,.35];
  const DROP=[2,7,12];   // 遠層 6 條刪掉一半，畫面較乾淨

  const TAIL=[1,.62,.4,.26,.16,.1];
  const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
  function create(gl,own){
    const shaders=[];
    function compile(type,source){const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));shaders.push(shader);return shader;}
    const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(program,0,'aPoint');gl.bindAttribLocation(program,1,'aMeta');gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    const uniforms=Object.fromEntries(['uResolution','uPanel','uBrand','uDot','uDpr','uEntry','uTime','uHeads','uTrail'].map(name=>[name,gl.getUniformLocation(program,name)]));
    const lines=gl.createBuffer(),metas=gl.createBuffer(),dots=gl.createBuffer();let paths=[],lineCount=0,last='';const heads=new Float32Array(56);
    const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    function build(panel,width,height){
      const aspect=width/height,key=[...panel,width,height].join(',');if(last===key)return;last=key;paths=[];const vertices=[],meta=[];
      for(let i=0;i<14;i++){
        if(DROP.includes(i))continue;
        const side=i%2?1:-1,lane=Math.floor(i/2),depth=DEPTHS[(lane+(side>0?3:0))%7];
        const y=(lane-3)*.135+(hash(i)-.5)*.05;                                        // 間距略為錯開，不再平均分布
        const rail=panel[0]*aspect+side*(panel[2]*aspect+.018);
        let a=[side<0?-.025:aspect+.025,panel[1]+y];
        let b=[rail+side*(.13+(lane%3)*.045+hash(i+20)*.06),a[1]];
        let c=[b[0]-side*Math.abs(y*.22),panel[1]+y*.78];
        let d=[rail,c[1]];
        if(innerWidth<=800){
          const vertical=lane%2?-1:1,junction=panel[1]+vertical*(panel[3]+.035),outer=junction+vertical*(.035+Math.floor(lane/2)*.022);
          a=[side<0?-.025:aspect+.025,outer];b=[panel[0]*aspect+side*aspect*.30,outer];c=[panel[0]*aspect+side*.035,junction];d=[panel[0]*aspect+side*.012,junction];
        }
        const points=[a,b,c,d],lengths=[distance(a,b),distance(b,c),distance(c,d)];
        const total=lengths.reduce((sum,value)=>sum+value,0);
        paths.push({points,lengths,total,index:i,depth,speed:(.018+hash(i+40)*.022)*(.6+.6*depth),offset:hash(i+60)});
        let along=0;for(let j=0;j<3;j++){vertices.push(points[j][0]/aspect,points[j][1],depth,1,points[j+1][0]/aspect,points[j+1][1],depth,1);meta.push(i,along/total,i,(along+lengths[j])/total);along+=lengths[j];}
      }
      lineCount=vertices.length/4;gl.bindBuffer(gl.ARRAY_BUFFER,lines);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,metas);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(meta),gl.STATIC_DRAW);
    }
    function at(path,position){let distance=position*path.total;for(let i=0;i<3;i++){if(distance<=path.lengths[i]||i===2){const t=path.lengths[i]?Math.max(0,Math.min(1,distance/path.lengths[i])):0;return[path.points[i][0]+(path.points[i+1][0]-path.points[i][0])*t,path.points[i][1]+(path.points[i+1][1]-path.points[i][1])*t];}distance-=path.lengths[i];}return path.points[3];}
    return{
      draw({width,height,time,panel,brand,entry,dpr=width/innerWidth}){
        build(panel,width,height);const aspect=width/height,vertices=[];heads.fill(0);
        const tail=(path,head,strength)=>{for(let k=0;k<TAIL.length;k++){const phase=head-k*.011;if(phase<0)break;const p=at(path,phase);vertices.push(p[0]/aspect,p[1],path.depth,TAIL[k]*strength);}};
        // 能流：光點從畫面邊緣沿線路流向登入卡；每條線各自的速度、亮度，且同一時間只有部分線路有光點
        for(const path of paths){
          const run=time*path.speed+path.offset,cycle=Math.floor(run),head=run-cycle;
          if(hash(cycle*13.7+path.index)<.45)continue;
          const life=Math.min(1,head/.08)*Math.min(1,(1-head)/.12);
          heads.set([head,.8*life,path.total,0],path.index*4);tail(path,head,life);
        }
        gl.useProgram(program);if(own){gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);   // 透明值也累加，獨立畫布疊在背景上才是正確的加光
        gl.uniform4fv(uniforms.uHeads,heads);gl.uniform1f(uniforms.uTrail,90/innerHeight);gl.uniform2f(uniforms.uResolution,width,height);gl.uniform4fv(uniforms.uPanel,panel);gl.uniform3fv(uniforms.uBrand,brand);gl.uniform1f(uniforms.uDpr,dpr);gl.uniform1f(uniforms.uEntry,entry);gl.uniform1f(uniforms.uTime,time);
        gl.bindBuffer(gl.ARRAY_BUFFER,lines);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);gl.bindBuffer(gl.ARRAY_BUFFER,metas);gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(1);gl.uniform1f(uniforms.uDot,0);gl.drawArrays(gl.LINES,0,lineCount);
        gl.disableVertexAttribArray(1);gl.vertexAttrib2f(1,0,0);
        if(vertices.length){gl.bindBuffer(gl.ARRAY_BUFFER,dots);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.uniform1f(uniforms.uDot,1);gl.drawArrays(gl.POINTS,0,vertices.length/4);}
        gl.disable(gl.BLEND);
      },
      clear(){if(!own)return;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);},
      destroy(){gl.deleteBuffer(lines);gl.deleteBuffer(metas);gl.deleteBuffer(dots);shaders.forEach(shader=>gl.deleteShader(shader));gl.deleteProgram(program);}
    };
  }
  scope.EnergyCircuit={create};
})(globalThis);
