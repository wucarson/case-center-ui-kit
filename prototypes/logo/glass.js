// 薄透玻璃：把輪廓轉成距離場，正面平整、只有窄邊帶斜角；半透明，看得到背面的邊與透過去的光。輪廓每格都能不同。
import { N, M } from './shapes.js';
const VS = `#version 300 es
in vec2 a; uniform vec4 box; uniform vec2 view; out vec2 p;
void main(){ p = mix(box.xy, box.zw, a); vec2 c = p / view * 2. - 1.; gl_Position = vec4(c.x, -c.y, 0, 1); }`;
// 1. 距離場：到輪廓的距離，內部為正
const F_SDF = `#version 300 es
precision highp float; const int N=${N}, M=${M};
in vec2 p; out vec4 o; uniform vec4 q[${(N + M) / 2}]; uniform float open, melt; uniform vec3 drop[6]; uniform vec2 dv[6];
vec2 at(int i){ vec4 v=q[i>>1]; return (i&1)==0 ? v.xy : v.zw; }
void seg(vec2 a, vec2 b, inout float d, inout bool s){ vec2 e=b-a, w=p-a; vec2 r=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.); d=min(d,dot(r,r)); if((a.y>p.y)!=(b.y>p.y) && p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x) s=!s; }
void main(){
  float d=1e9, h=1e9; bool s=false, t=false;
  for(int i=0;i<N;i++) seg(at(i), at(i==N-1?0:i+1), d, s);
  for(int i=0;i<M;i++) seg(at(N+i), at(N+(i==M-1?0:i+1)), h, t);
  d=sqrt(d)*(s?1.:-1.); h=sqrt(h)*(t?-1.:1.)+(1.-open)*40.;   // 圓孔剛出現時慢慢影響厚度
  for(int i=0;i<6;i++){ if(drop[i].z<-30.) continue; vec2 w=p-drop[i].xy; float sp=length(dv[i]), st=min(sp*.55,.7); vec2 ax=sp>1e-3?dv[i]/sp:vec2(1,0), lw=vec2(dot(w,ax),dot(w,vec2(-ax.y,ax.x))); lw.y*=1.+st*.45+clamp(lw.x/max(drop[i].z,4.),-1.5,1.5)*st*-.22; lw.x/=1.+st; float c=drop[i].z-length(lw), k=max(melt-abs(d-c),0.)/melt; d=max(d,c)+k*k*melt*.25; }   // 水滴靠近就相融
  o=vec4(min(d,h));
}`;
// 2. 柔化距離場：消掉稜線，曲面才圓潤；原始距離留在 g 給邊緣用
const F_BLUR = `#version 300 es
precision highp float; in vec2 p; out vec4 o; uniform sampler2D s; uniform vec2 view, dir; uniform float first;
void main(){ vec2 u=vec2(p.x/view.x,1.-p.y/view.y); float a=0., w=0.; for(int i=-8;i<=8;i++){ float g=exp(-float(i*i)/24.); a+=g*texture(s,u+vec2(dir.x,-dir.y)*float(i)/view).r; w+=g; } vec4 c=texture(s,u); o=vec4(a/w, first>.5?c.r:c.g, 0, 1); }`;
// 3. 光影
const F_LIT = `#version 300 es
precision highp float; in vec2 p; out vec4 o;
uniform sampler2D s; uniform vec2 view, lean, mid; uniform float unit, px, time, dark, flatk, level, slosh; uniform vec3 col;
vec2 T(vec2 q){ return texture(s,vec2(q.x/view.x,1.-q.y/view.y)).rg; }
vec3 sat(vec3 c, float k){ return max(vec3(0), mix(vec3(dot(c,vec3(.3,.59,.11))), c, k)); }
void main(){
  vec2 tx=T(p), q=(p-mid)/unit; float d=tx.g, u=d/unit, aa=px/unit;
  float cover=smoothstep(-.5*px,.5*px,d);
  float e=1.*unit; vec2 g=vec2(T(p+vec2(e,0)).r-T(p-vec2(e,0)).r, T(p+vec2(0,e)).r-T(p-vec2(0,e)).r)/(2.*e); g/=max(length(g),1.);
  vec2 L=normalize(vec2(-.55,-.8)+lean*.9);
  float face=dot(-g,L);                                    // 這一側的邊朝光為正
  float fine=smoothstep(1.6,.6,aa);                         // 小尺寸收掉細節，只留輪廓與顏色
  // 顏色：左上原色、往右下透出亮光
  float along=smoothstep(-62.,66.,dot(q,-L));
  vec3 base=sat(col,1.12)*mix(1.,.93,dark), lite=mix(col,mix(vec3(.30,.76,1.),vec3(.60,.93,1.),dark),.62);
  vec3 c=mix(base,lite,along*.62); float al=mix(mix(.93,.78,along),mix(.95,.86,along),dark);
  // 斜角只有邊緣 7 格：背光側透亮、受光側略深
  float bev=1.-smoothstep(0.,15.,u); bev*=bev; c=mix(c,mix(lite,vec3(1),.45),bev*max(-face,0.)*.62*fine); c=mix(c,base*.72,bev*max(face,0.)*.34*fine);
  // 透過玻璃看到的背面邊緣
  float back=T(p-vec2(5.,7.)*unit).g/unit; float line=exp(-back*back*.09)*smoothstep(3.,11.,u); c=mix(c,vec3(1),line*.15*fine); al=mix(al,1.,line*.3); al-=smoothstep(4.,-8.,back)*.08*smoothstep(1.,9.,u);
  // 一道斜向柔光，隨時間與游標緩慢移動
  float sx=dot(q,normalize(vec2(.86,.5)))-(lean.x*26.+sin(time*.45)*7.)+20.; float sheen=exp(-sx*sx/420.); c=mix(c,vec3(1),sheen*.20*fine);
  // 細亮邊
  float rim=smoothstep(-.4,1.6,u)*(1.-smoothstep(1.4,6.5,u)); c=mix(c,vec3(1),rim*fine*(.08+.46*pow(max(face,0.),1.4)+.34*pow(max(-face,0.),1.8))); al=mix(al,1.,rim*.5);
  if(flatk<.5) al-=.05;
  // 注入：液面以下是有色玻璃，以上是透明空杯
  float wave=(sin(q.x*.075+time*5.2)*3.4+sin(q.x*.13-time*3.7)*1.6+q.x*.05*sin(time*4.1))*slosh, w=q.y-level-wave, wet=smoothstep(-1.4,1.4,w);
  float surf=exp(-(w-2.)*(w-2.)*.07)*step(-80.,level); c=mix(c,vec3(1),surf*.34);
  float shell=(1.-smoothstep(1.4,2.6,u)); vec3 cc=mix(mix(col,vec3(1),.72),mix(col,vec3(1),.18),shell); float ca=mix(.14,.85,shell)+sheen*.12+bev*.10;
  vec3 fc=col; float fa=1.;
  c=mix(c,fc,flatk); al=mix(al,fa,flatk); if(flatk>.5){ cc=col; ca=mix(.10,1.,shell); }
  c=mix(cc,c,wet); al=clamp(mix(ca,al,wet),0.,1.);
  // 影子很淡；有色玻璃讓光透過去，影子帶色
  float so=T(p-vec2(3.,11.)*unit).r/unit; vec2 fb=min(p,view-p)/(13.*unit); float sh=smoothstep(-24.,16.,so); sh*=sh*clamp(min(fb.x,fb.y),0.,1.)*(1.-flatk);
  vec3 sc=mix(base,lite,.45); float sa=sh*mix(.24,.30,dark)*mix(.3,1.,smoothstep(70.,-70.,level));
  float A=al*cover; o=vec4(c*A+sc*sa*(1.-A)*(1.-cover*.6), A+sa*(1.-A)*(1.-cover*.6));
}`;

export function createGlass(canvas) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const c = {}; return { p, u: (n) => c[n] ??= gl.getUniformLocation(p, n) }; };
  let P, tex, W = 0, H = 0;
  const init = () => { P = [F_SDF, F_BLUR, F_LIT].map(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); W = 0; };
  init(); canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', init);
  const targets = (w, h) => { if (w === W && h === H) return; W = w; H = h; tex?.forEach((t) => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); });
    tex = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; }); };
  // body、hole：畫面座標的輪廓點；unit：標誌相對 128 格的縮放；open：圓孔打開程度 0–1
  return function draw({ body, hole, view, unit, open = 1, color, dark = 0, flat = 0, drops = [], melt = 26, level = -200, slosh = 0, lean = [0, 0], time = 0, mid }) {
    if (gl.isContextLost()) return;
    const q = new Float32Array((N + M) * 2); [...body, ...hole].forEach((v, i) => { q[i * 2] = v[0]; q[i * 2 + 1] = v[1]; });
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of body) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); }
    for (const v of drops) if (v[2] > 0) { x0 = Math.min(x0, v[0] - v[2] * 1.8); x1 = Math.max(x1, v[0] + v[2] * 1.8); y0 = Math.min(y0, v[1] - v[2] * 1.8); y1 = Math.max(y1, v[1] + v[2] * 1.8); }
    const g = 44 * unit, box = [Math.max(0, x0 - g), Math.max(0, y0 - g), Math.min(view[0], x1 + g), Math.min(view[1], y1 + g + 8 * unit)];
    const rs = Math.min(1.5, canvas.width / view[0]) / Math.min(1, unit); targets(Math.round(view[0] * rs), Math.round(view[1] * rs));
    const pass = (i, to, src) => { const s = P[i]; gl.useProgram(s.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? W : canvas.width, to ? H : canvas.height); gl.clearColor(...(to ? [-60, -60, 0, 1] : [0, 0, 0, 0])); gl.clear(gl.COLOR_BUFFER_BIT); if (src) { gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(s.u('s'), 0); } gl.uniform4f(s.u('box'), ...box); gl.uniform2f(s.u('view'), view[0], view[1]); return s.u; };
    const go = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // 貼圖的上下方向：距離場以畫面座標寫入，y 由頂點著色器翻轉，讀取時用翻轉後的 v
    let u = pass(0, tex[0]); gl.uniform4fv(u('q'), q); gl.uniform1f(u('open'), open); gl.uniform1f(u('melt'), melt * unit); const dr = new Float32Array(18), dv = new Float32Array(12); drops.forEach((d, i) => dv.set([d[3] || 0, d[4] || 0], i * 2)); gl.uniform2fv(u('dv'), dv); for (let i = 0; i < 6; i++) dr.set((drops[i] || [0, 0, -99]).slice(0, 3), i * 3); gl.uniform3fv(u('drop'), dr); go();
    u = pass(1, tex[1], tex[0]); gl.uniform2f(u('dir'), .6 * unit, 0); gl.uniform1f(u('first'), 1); go();
    u = pass(1, tex[0], tex[1]); gl.uniform2f(u('dir'), 0, .6 * unit); gl.uniform1f(u('first'), 0); go();
    u = pass(2, null, tex[0]); gl.uniform2f(u('lean'), ...lean); gl.uniform2f(u('mid'), ...(mid || [(x0 + x1) / 2, (y0 + y1) / 2])); gl.uniform1f(u('unit'), unit); gl.uniform1f(u('px'), view[0] / canvas.width); gl.uniform1f(u('time'), time); gl.uniform1f(u('dark'), dark); gl.uniform1f(u('flatk'), flat); gl.uniform1f(u('level'), level); gl.uniform1f(u('slosh'), slosh); gl.uniform3f(u('col'), ...color); go();
  };
}
export const hex = (s) => { const v = s.trim().replace('#', ''); return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255); };
