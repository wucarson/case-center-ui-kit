/* 原始集中光束與聚能輪廓；上下光流皆朝登入區塊移動，充能後上下各發出一條光帶，沿邊框繞半圈流入對面的光束。 */
globalThis.EnergyBeamShader=`
  const float RIM_SPEED=.098,ROUTE_END=.5;
  float bell(float value,float width){return exp(-value*value/max(width*width,.0000001));}
  float roundedBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  vec3 vividBrand(){
    float high=max(uBrand.r,max(uBrand.g,uBrand.b)),low=min(uBrand.r,min(uBrand.g,uBrand.b));
    float chroma=high-low,sourceSaturation=chroma/max(high,.0001);
    float saturation=mix(sourceSaturation,min(.96,max(.82,sourceSaturation*1.22)),smoothstep(.025,.12,sourceSaturation));
    vec3 hue=(uBrand-vec3(low))/max(chroma,.0001);
    return mix(vec3(1.),hue,saturation)*max(.86,high);
  }
  vec3 beamTint(float t){return vividBrand()*mix(.84,1.08,smoothstep(0.,1.,t));}
  // Distance from the top centre, around either rounded side, to the bottom centre.
  float rimTravel(vec2 p,vec2 size,float radius){
    vec2 straight=max(size-radius,vec2(.001)),q=abs(p);
    float arc=radius*1.5707963;
    if(q.x<=straight.x&&q.y>=straight.y)return p.y>=0.?q.x:2.*straight.x+2.*straight.y+2.*arc-q.x;
    if(q.y<=straight.y)return straight.x+arc+straight.y-p.y;
    vec2 corner=max(q-straight,vec2(.000001));
    return p.y>=0.?straight.x+radius*atan(corner.x,corner.y):straight.x+arc+2.*straight.y+radius*atan(corner.y,corner.x);
  }
  vec2 currentPulse(float travel,float sourceLead){
    float p=travel+sourceLead*uFlow.x;
    float head=bell(p,.018);
    float tail=exp(min(p,0.)/.067)*(1.-smoothstep(-.012,.012,p))*smoothstep(-.30,-.23,p);
    return vec2(head,tail);
  }
  // 環繞光帶：position 為沿邊框的整圈位置（0 → 1），head 為光頭位置；光頭帶一段漸弱的尾巴，越過終點後自然淡出
  float orbitStrip(float position,float head){
    float behind=head-position;
    float lead=bell(behind,.008);
    float tail=exp(-max(behind,0.)/.06)*(1.-smoothstep(.08,.13,behind))*step(0.,behind);
    return lead+tail*.78*(1.-lead);
  }
  vec3 contactLight(vec2 uv,vec4 port,float index,float aspect){
    if(port.z<.001)return vec3(0.);
    vec2 p=uv*vec2(aspect,1.);
    vec2 c=port.xy*vec2(aspect,1.),b=port.zw*vec2(aspect,1.);
    float y=c.y-b.y,dy=abs(p.y-y);
    float selected=1.-step(.4,abs(uFocus-index));
    float checking=uIntent*(.25+.75*step(2.5,index));
    float range=step(c.x-b.x+b.y,p.x)*step(p.x,c.x+b.x-b.y);          // 只走膠囊底部的直線段，不凸出兩端圓角
    float packet=pow(.5+.5*cos(p.x*22.-uTime*1.6-index),24.);
    float rim=exp(-abs(roundedBox(p-c,b,min(b.x,b.y)))*410.)*selected*.075;   // 依膠囊外形描邊
    float wire=bell(dy,.0010)*range*(.015+selected*.13+checking*.07);
    vec3 tint=beamTint(.50+index*.1),ice=mix(tint,vec3(.95,1.,1.),.74);
    return (tint*(wire+rim)+ice*wire*packet*.30)*(1.-smoothstep(.12,.42,uEntry));
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/uResolution;
    float aspect=uResolution.x/uResolution.y,e=uEntry;
    vec2 pc=uPanel.xy*vec2(aspect,1.),halfSize=uPanel.zw*vec2(aspect,1.);
    float settle=0.,collapse=0.;   // 進場：卡片外形不變，只發亮並送出波紋
    float mainX=pc.x+settle*.24*aspect;
    float dx=uv.x*aspect-mainX,dy=uv.y-pc.y;
    float halfW=halfSize.x*(1.-collapse*.94),halfH=halfSize.y;
    float radius=min(uPanelRadius,min(halfW*.90,halfH*.90));
    float beamRadius=min(.024,min(halfW*.45,halfH*.20));
    // The glass outline follows the panel without distorting the background light.
    vec2 glassLocal=vec2(dx,dy),glassSize=vec2(halfW,halfH);
    float glassDistance=roundedBox(glassLocal,glassSize,radius);
    // The central beam keeps its silhouette, while its landing surface follows the rounded cap.
    // Near either corner the horizontal fan turns into the side wall instead of crossing past it.
    float capX=clamp(abs(dx)-(halfW-radius),0.,radius);
    float capHeight=halfH-radius+sqrt(max(radius*radius-capX*capX,0.));
    float contactDistance=abs(dy)-capHeight;
    float outside=max(contactDistance,0.),penetration=max(-contactDistance,0.);
    // Each light layer dissolves at its own depth instead of sharing a horizontal clipping plane.
    float coreFade=exp(-pow(max(.012-contactDistance,0.)/.022,2.));
    float volumeDepth=.018+.028*bell(dx,max(.060,halfW*.70));
    float volumeFade=exp(-pow(penetration/volumeDepth,2.));
    float fibreFade=exp(-pow(penetration/.016,2.));
    float flareWidth=.0060+max(halfW-beamRadius,.002)*exp(-outside/.060-penetration/.055);
    float beamTravel=halfH-abs(dy);
    float sourceLead=dy>=0.?uSources.x:uSources.y;
    vec2 pulse=currentPulse(beamTravel,sourceLead);
    float parcel=pulse.x+pulse.y*.55;
    vec3 tint=beamTint(1.-uv.y),ice=mix(tint,vec3(.95,.99,1.),.45);   // 核心用主色偏亮，不用純白
    vec3 light=vec3(0.);
    // Preserve the selected hue across the entire gradient so each product retains its identity.
    float lateral=abs(dx)/max(flareWidth,.018);
    float colourDrift=.045*sin(beamTravel*7.-uTime*.35);
    vec3 middleTint=vividBrand()*1.12;
    vec3 outerTint=vividBrand()*.78;
    vec3 spectrum=mix(ice,middleTint,smoothstep(.025,.42,lateral));
    spectrum=mix(spectrum,outerTint,smoothstep(.42+colourDrift,1.35,lateral));
    float outward=.5+.5*cos(lateral*7.-uTime*1.6-beamTravel*5.);
    float core=bell(dx,.0045);
    float surface=bell(dx,flareWidth)*exp(-outside/.16);
    float flareEdge=bell(abs(dx)-flareWidth*.70,.0017)*exp(-outside/.075);
    float innerCone=bell(dx,max(.0045,flareWidth*.22))*exp(-outside/.065);
    float shoulder=bell(dx,.010+flareWidth*.12);
    light+=ice*core*(.75+parcel*1.3)*coreFade;
    // Colour the travelling shoulders, not only the already-white core, so every replenishment is visible.
    float replenishment=bell(dx,.020)*pulse.x*2.1+bell(dx,.014)*pulse.y*.75;
    light+=mix(tint,ice,.24)*replenishment*volumeFade;
    light+=spectrum*(innerCone*(.70+parcel*.40)+surface*(.70+parcel*.30)+shoulder*(.23+outward*.10+parcel*.15)+bell(dx,.024)*(.20+parcel*.12)+exp(-abs(dx)/(.045+flareWidth*.20))*.065)*volumeFade;
    light+=outerTint*flareEdge*(.025+parcel*.045)*fibreFade;
    for(int i=0;i<9;i++){
      float fi=float(i),lane=fi/8.-.5;
      float strand=lane*(.012+flareWidth*.42)+sin(abs(dy)*16.+uTime*.50+fi)*.0006;
      float fibre=bell(dx-strand,.0006)*fibreFade;
      float streak=pow(.5+.5*cos(beamTravel*24.-uTime*2.8+fi*.75),14.);
      light+=mix(spectrum,ice,.30)*fibre*(.035+parcel*.24+streak*.26);
    }
    // Feather the beam at the side wall; no rectangular crop or long horizontal spill beyond the card.
    float sideSpill=max(abs(dx)-halfW,0.);
    light*=exp(-pow(sideSpill/.012,2.));
    // 亮度分級：光柱整體壓低，接近卡片前先淡出，只留下方的邊光；畫面邊緣端也收暗
    light*=.55*mix(.28,1.,smoothstep(0.,.10,outside))*mix(.5,1.,exp(-outside/.28));
    light*=1.-smoothstep(.22,.50,e);   // 進場：光束隨卡片淡出
    vec3 beams=light;light=vec3(0.);   // 以下是卡片邊框的光，開頁時跟著玻璃卡片淡入（uIntro.x）
    // One signed-distance rim covers all four edges and corners without a rectangular mask seam.
    float rim=abs(glassDistance);
    float along=rimTravel(glassLocal,glassSize,radius);
    float halfPerimeter=2.*(halfW+halfH-2.*radius)+3.14159265*radius;
    float perimeter=2.*halfPerimeter;
    float loopPosition=(glassLocal.x>=0.?along:perimeter-along)/max(perimeter,.001);
    // Source and perimeter phases are supplied by the same explicit renderer timeline.
    float phase=uFlow.y,activation=uFlow.z;
    float born=smoothstep(0.,.55,phase/RIM_SPEED)*activation;
    // 上、下光束充能後各發出一條光帶，同向（順時針）繞半圈，流入對面的光束；光束再次充能後發出新的光帶。
    float lapHead=phase/ROUTE_END*.5;
    float fromBottom=loopPosition<.5?loopPosition+.5:loopPosition-.5;
    float route=orbitStrip(loopPosition,lapHead)*(1.-smoothstep(.49,.515,loopPosition))+orbitStrip(fromBottom,lapHead)*(1.-smoothstep(.49,.515,fromBottom));   // 到達對面中央時柔和收進光束，不硬切
    // 進場發亮：像被按下的瞬間，整圈邊框短暫增亮後回落；環繞光帶同時隱藏
    float flashOn=smoothstep(0.,.024,e),flash=smoothstep(0.,.048,e)*(1.-smoothstep(.048,.396,e));
    float strip=route*born*1.25*(1.-flashOn)+flash+uIntro.y*.45;   // 第一次開頁：光束抵達卡片時整圈邊框柔和亮一下（與登入成功的發亮同一種光，強度較低）
    // The corner halo and the travelling rim share this exact distance and wave, not a separate landing pulse.
    float capTravel=min(along,halfPerimeter-along);
    float cornerEnd=max(halfW-radius,0.)+radius*1.5707963;
    float wrapReach=1.-smoothstep(max(cornerEnd-.018,0.),cornerEnd+.11,capTravel);
    float wrapFeed=exp(-capTravel/max(halfW*1.4,.025))*wrapReach;
    float cornerCoverage=clamp(wrapFeed*2.,0.,1.);
    vec2 curveStart=glassSize-radius;
    float curveSoft=smoothstep(-.012,.012,abs(dx)-curveStart.x)*smoothstep(-.012,.012,abs(dy)-curveStart.y);
    float rimBreath=.25+.55*clamp(strip,0.,1.);
    float wall=bell(rim,max(.00085,1.15/uResolution.y)+curveSoft*.0018)*mix(1.,.42,curveSoft);
    float stripGlow=bell(rim,.0045+strip*.0025+cornerCoverage*.0015+curveSoft*.003);
    float volume=exp(-rim/(.020+rimBreath*.013));
    vec3 rimTint=beamTint(.5+.5*sin(along*3.2-uTime*.22));
    vec3 lineTint=mix(rimTint,ice,mix(.52,.22,curveSoft));
    float contactSpan=1.-smoothstep(max(halfW-radius-.025,0.),halfW,abs(dx));
    float junctionBlend=1.-contactSpan*bell(contactDistance,.018)*.98;
    // Keep the standing outline quiet at the beam, but let travelling light pass through the junction.
    float movingBlend=1.-bell(contactDistance,.035)*(1.-smoothstep(0.,max(halfW,.01),abs(dx)))*.55;
    vec3 standingRim=lineTint*wall*(.020+rimBreath*.015+uIntent*.05)+rimTint*(stripGlow*.006+volume*(.006+rimBreath*.018));
    vec3 movingRim=lineTint*wall*strip*mix(.60,.48,cornerCoverage)+rimTint*(stripGlow*strip*.20+volume*strip*.035);
    light+=(standingRim*junctionBlend+movingRim*movingBlend)*activation;
    // The soft cap overlaps the side-wall glow; crossfade its energy as the same rim wave passes.
    float handoff=smoothstep(0.,.85,clamp(strip,0.,1.));
    light+=rimTint*(bell(rim,.006+curveSoft*.005)*mix(.11,.075,curveSoft)+bell(rim,.017+curveSoft*.006)*mix(.045,.038,curveSoft))*wrapFeed*(.55-handoff*.12);
    light+=rimTint*bell(rim,.012)*wrapFeed*strip*.035;
    // The beam's arriving head and tail feed a soft contact pool while the perimeter wave gathers strength.
    vec2 landing=currentPulse(0.,sourceLead);
    float contactPool=bell(dx,.040)*bell(contactDistance,.022);
    light+=mix(tint,ice,.20)*contactPool*(landing.x*.16+landing.y*.10);
    // 光帶抵達對面光束時，接點短暫亮起，表示能量交回光束
    light+=mix(tint,ice,.30)*contactPool*bell(lapHead-.5,.03)*born*.35;
    // Continue the very same travelling packet a short distance into each beam, with no stopped head or global fade.
    float returnPosition=.5+max(contactDistance,0.)/max(perimeter,.001);
    float returnLight=orbitStrip(returnPosition,lapHead)*born;
    float returnVolume=bell(dx,.030)*bell(contactDistance-.008,.035);
    light+=mix(tint,ice,.25)*returnLight*returnVolume*.65;
    light=beams+light*uIntro.x;
    light*=1.-smoothstep(.265,.547,e);   // 邊框光與卡片同步原地淡出（光暈擴散約 80% 時開始）
    // 光暈波段：從卡片輪廓往外擴散一圈，減速擴張、越外越寬越淡，像音波（波前公式與 circuit-board.js 共用，數值要一致）
    float outsideCard=max(glassDistance,0.);
    float wave=clamp((e-.036)/.467,0.,1.),waveAlive=step(.0001,wave)*(1.-step(.9999,wave));
    vec3 waveTint=mix(vividBrand(),vec3(.95,.99,1.),.25),crestTint=mix(vividBrand(),vec3(.96,.995,1.),.35);   // 單一色調（2 秒內看不出色溫變化，已移除）
    light+=mix(vividBrand(),ice,.35)*exp(-outsideCard/.035)*flash*.30;   // 發亮時卡片外圍的柔光
    float waveDistance=outsideCard;   // 全程維持卡片的長方形圓角輪廓，不變圓
    float waveReach=(1.-pow(1.-wave,2.4))*.5,waveWidth=.018+wave*.09;
    float fade=pow(1.-wave,1.6)*smoothstep(0.,.06,wave)*waveAlive;
    float waveFront=bell(waveDistance-waveReach,waveWidth);
    float waveWake=exp(-max(waveReach-waveDistance,0.)/(waveWidth*3.))*step(waveDistance,waveReach)*step(.0001,outsideCard);
    // ① 前緣細亮線：清楚的波前，越往外越細越淡；後方接寬柔餘暉
    float crest=bell(waveDistance-waveReach-waveWidth*.35,.003+wave*.006);
    light+=waveTint*(waveFront*.30+waveWake*.09)*fade+crestTint*crest*.26*pow(1.-wave,2.)*smoothstep(0.,.04,wave)*waveAlive;
    vec3 background=base(uv);
    vec3 contacts=contactLight(uv,uContact0,1.,aspect)+contactLight(uv,uContact1,2.,aspect)+contactLight(uv,uContact2,3.,aspect);
    vec3 color=vec3(1.)-exp(-(finish(background,uv)+light+contacts)*1.16);
    gl_FragColor=vec4(toTheme(color),1.);
  }
`;
