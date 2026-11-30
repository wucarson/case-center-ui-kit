/* 展示牆實驗頁（lab.html → index.html?lab）
   主牆只放案管中心用得到的元件；展示效果放這裡，主牆在對應位置呼叫 window.WallLab：
   · themeFx：深淺色轉場（極光、魔杖、黑洞）
   · enter：進場效果（飛入、煙霧、疊放）
   · silk：液態玻璃的流動絲綢背景
   · hover：卡片滑過跟著滑鼠（液態玻璃光澤、Y2K 閃卡）
   · weather：天氣（提案元件）
   改這裡的內容不必加 changeset（只影響展示，不影響元件套件） */
window.WallLab = {
  // sh：主牆共用的轉場狀態（busy＝轉場中、skip＝把目前這段跳到結尾）
  themeFx(sh) {
    /* 深淺色轉場（極光，約 1.3 秒）：一道極光光幕由上往下垂落，掃過的地方換成新配色
       · 換色：View Transitions 拍下舊畫面，舊畫面套一條由上往下推進的柔邊遮罩（--ay），新配色從上方露出
       · 極光（WebGL，畫在換色邊界上、蓋住接縫）：底緣是一條水波般扭動的亮邊，往上漸淡的光幕帶垂直光柱紋理、像布幕一樣飄動；
         顏色由下往上 淡綠 → 綠 → 青 → 紫；前後兩層光幕（後層在上方、偏青紫、較淡），底緣像水面一樣各自大幅起伏（視差）；光幕上方的新畫面浮出少量閃爍星點，極光過去後淡出
       · WebGL 畫布與程式只建立一次（閒置時先編譯）；不支援 WebGL 時只有遮罩換色；減少動態效果時直接切換 */
    const AURORA_FS = `precision highp float;
uniform vec2 R;uniform float T,Y,A,DPR,ST;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,0.)),h(vec2(i+1.,0.)),f);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
/* 一層光幕：邊緣線 e、往上的長度 L、光柱密度 k、相位 ph */
vec4 curtain(vec2 p,float e,float L,float k,float ph,float back){
  float d=e-p.y;                                                           /* 邊緣以上為正 */
  if(d<-24.||d>L*1.6)return vec4(0.);
  float x=p.x+sin(p.y*.006+T*.9+ph)*38.+sin(p.y*.017-T*1.3)*12.;          /* 光柱隨高度左右飄（布幕皺摺） */
  float ray=.35+.65*pow(vn(vec2(x*k,T*.35+ph)),1.6)+.25*n1(x*k*3.1+T*.8);  /* 垂直光柱 */
  float body=d>=0.?exp(-d/(L*.3))*.62+exp(-d/L)*.26:exp(d/4.);            /* 底緣最亮、往上漸淡；底緣以下很快消失 */
  float rim=exp(-abs(d)/2.)*.55;                                            /* 底緣亮線 */
  float u=clamp(d/L,0.,1.);
  vec3 c=mix(vec3(.85,1.,.88),vec3(.3,1.,.55),smoothstep(0.,.04,u));   /* 底緣近白的淡綠 → 綠 */
  c=mix(c,vec3(1.,.5,.7),smoothstep(.02,.05,u)*(1.-smoothstep(.05,.12,u))*.35);   /* 底部一點粉紅 */        /* 粉紅（底）→ 綠 */
  c=mix(c,vec3(.22,.86,.92),smoothstep(.18,.5,u));                          /* → 青 */
  c=mix(c,vec3(.58,.36,1.),smoothstep(.45,.95,u));                          /* → 紫 */
  c=mix(c,mix(vec3(.3,.75,1.),vec3(.62,.4,1.),u),back*.65);                 /* 後層：整體偏青紫 */
  float a=clamp(body*ray+rim,0.,1.);
  return vec4(c*a,a);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/DPR;float W=R.x/DPR,H=R.y/DPR;
  /* 水面浮動：前後兩層各自一組長浪（振幅大、慢）＋短波，起伏方向與速度不同＝視差；光幕高度也隨位置高低起伏 */
  float wave=44.*sin(p.x*.0042+T*1.25)+17.*sin(p.x*.0105-T*1.9)+6.*sin(p.x*.031+T*2.9);
  float e=Y+wave;
  float wave2=38.*sin(p.x*.0036-T*.95+1.7)+15.*sin(p.x*.0125+T*1.55+.6)+5.*sin(p.x*.027-T*2.3);
  float e2=Y-H*.15+wave2;                                                   /* 後層在前層上方約 15% 畫面高 */
  vec4 c1=curtain(p,e,H*.32*(.78+.3*sin(p.x*.0029+T*.7)),.035,0.,0.);
  vec4 c2=curtain(p,e2,H*.3*(.75+.35*sin(p.x*.0024-T*.6+2.)),.045,2.7,1.)*.6;   /* 後層：較淡、偏青紫 */
  vec4 o=c1+c2*(1.-c1.a);
  /* 星點：光幕以上（已換成新配色的區域），隨極光經過浮現後淡出 */
  float above=e-p.y;
  if(above>0.){
    vec2 g=floor(p/7.),f=fract(p/7.);float s=h(g);
    float star=step(.985,s)*smoothstep(.22,0.,length(f-vec2(h(g+1.3),h(g+2.7))))*(.55+.45*sin(T*6.+s*60.));
    float near=exp(-above/(H*.45));
    o=vec4(o.rgb+vec3(.9,.95,1.)*star*near*ST*(1.-o.a),max(o.a,star*near*ST));
  }
  gl_FragColor=o*A;
}`;
    const auroraGL = { cv: null, gl: null, pr: null, U: null, buf: null };
    function auroraGlPrep() {
      if (auroraGL.gl && !auroraGL.gl.isContextLost()) return auroraGL;
      const cv = document.createElement('canvas'); cv.className = 'aurora-gl';
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
      if (!gl) return null;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('auroraSwap shader', gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, AURORA_FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const U = {}; for (const k of ['R', 'T', 'Y', 'A', 'DPR', 'ST']) U[k] = gl.getUniformLocation(pr, k);
      Object.assign(auroraGL, { cv, gl, pr, U, buf });
      return auroraGL;
    }
    function auroraSwap(next, apply) {
      if (sh.busy) return;
      if (!document.startViewTransition || document.hidden || document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
      sh.busy = true;
      const de = document.documentElement, W = innerWidth, H = innerHeight, K = parseFloat(getComputedStyle(de).getPropertyValue('--dur')) || 1;
      const DUR = 1300, SWEEP = 1100, Y0 = -90, Y1 = H * 1.5;   // 光幕底緣從畫面上方 60px 落到畫面以下（整片光幕都要掃過）
      const fx = document.createElement('div'); fx.className = 'aurora-fx'; fx.setAttribute('aria-hidden', 'true');
      let G = null; try { G = auroraGlPrep(); } catch (e) { G = null; }
      const DPR = Math.min(1.5, devicePixelRatio || 1);
      if (G) { G.cv.width = Math.round(W * DPR); G.cv.height = Math.round(H * DPR); fx.append(G.cv); }
      de.classList.add('vt-aurora');
      let done = false, raf = 0;
      const vt = document.startViewTransition(() => { apply(); if (!done) document.body.append(fx); });
      const finish = () => {
        if (done) return; done = true; cancelAnimationFrame(raf); fx.remove(); de.classList.remove('vt-aurora');
        if (G) { const gl = G.gl; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
        if (sh.skip === skipAurora) sh.skip = null; sh.busy = false;
      };
      const skipAurora = () => { try { vt.skipTransition(); } catch (e) {} finish(); return vt.updateCallbackDone; };
      sh.skip = skipAurora;
      const ease = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
      const yAt = (t) => Y0 + (Y1 - Y0) * ease(Math.min(1, Math.max(0, t / SWEEP)));
      vt.ready.then(() => {
        // 舊畫面遮罩：邊界跟極光底緣同一條曲線（遮罩是直線＋柔邊，扭動的部分由極光亮邊蓋住）
        const N = 24, kf = Array.from({ length: N + 1 }, (_, i) => ({ offset: i / N, '--ay': `${yAt(i / N * SWEEP).toFixed(1)}px` }));
        de.animate(kf, { pseudoElement: '::view-transition-old(root)', duration: SWEEP * K, fill: 'both' });
        de.animate([{ opacity: 1 }, { opacity: 1 }], { pseudoElement: '::view-transition-group(aurora)', duration: DUR * K });   // 讓轉場撐到極光淡出
        if (!G) return;
        const { gl, pr, U, buf, cv } = G;
        const t0 = performance.now();
        const tick = (now) => {
          if (done) return;
          const t = window.__auroraT ?? (now - t0) / K;   // 逐格檢查用：設定 __auroraT 定住時間
          gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr);
          gl.bindBuffer(gl.ARRAY_BUFFER, buf); const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
          gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.DPR, DPR); gl.uniform1f(U.T, t / 1000); gl.uniform1f(U.Y, yAt(t));
          gl.uniform1f(U.A, Math.min(1, t / 120) * (1 - Math.min(1, Math.max(0, (t - (DUR - 260)) / 260))));   // 淡入 0.12 秒、最後 0.26 秒淡出
          gl.uniform1f(U.ST, Math.min(1, Math.max(0, (t - 150) / 300)));
          gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (t < DUR || window.__auroraT != null) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }).catch(() => {});
      vt.finished.finally(finish);
      setTimeout(finish, (DUR + 800) * K);   // 保險
    }
    /* 深淺色轉場（魔杖，約 1.45 秒）：魔杖在中央微微後收（光流沿杖身灌注），杖尖往前輕點，點下處泛起兩圈彗星色光環與一道鏡頭光暈，從中央燒開並噴出星塵與星光；配色取自彗星（青白、紫、粉橘），燒穿外緣是深藍紫夜空；魔杖一直留在畫面上，收尾才淡出（不顯示咒語字）。
       從杖尖燒穿舊畫面，洞向外不規則燒開（0.85 秒，由慢到快）：洞緣外側焦黑、洞緣一圈三色餘燼與白熱細線、少量火星與灰燼往上飄（WebGL＋2D 畫布逐幀畫）；不支援 WebGL 時改用預畫的墨色圖。Lumos 揭開淺色，Nox 揭開深色。
       舊畫面沿柔邊墨流淡出，新畫面留在底層，交界保留一層舊配色殘影。 */
    // 接骨木魔杖（Canvas，轉場開始前畫一次）：杖尖在左（x = 0），杖身由尖漸粗、沿途 8 個節瘤（越靠握把越大），
    // 握把兩圈雕刻環與凹槽、尾端圓頭；每一直條都用圓柱明暗（上緣窄高光、下緣反光），再疊沿杖身流動、繞過節瘤的木紋
    function drawElder(cv, L, Hh) {
      const g = cv.getContext('2d'), c = Hh / 2, R = Hh / 2, GRIP = 0.68;
      const KN = [0.12, 0.205, 0.285, 0.36, 0.43, 0.495, 0.555, 0.61];
      // 半徑輪廓：杖身漸粗＋節瘤高斯隆起；握把：雕刻環隆起、凹槽、尾端圓頭
      const base = (u) => u < GRIP ? R * (0.2 + 0.46 * (u / GRIP)) : R * 0.78;
      const bump = (u, at, w, h) => h * Math.exp(-(((u - at) / w) ** 2));
      const rad = (u) => { let r = base(u);
        if (u < GRIP) { for (const k of KN) r += base(k) * bump(u, k, 0.009 + k * 0.006, 0.38 + k * 0.25); r += R * bump(u, GRIP, 0.012, 0.14); }
        else { r += R * (bump(u, 0.735, 0.012, 0.2) + bump(u, 0.845, 0.012, 0.2) - bump(u, 0.705, 0.006, 0.07) - bump(u, 0.765, 0.006, 0.07) - bump(u, 0.815, 0.006, 0.07) - bump(u, 0.875, 0.006, 0.07) + bump(u, 0.975, 0.03, 0.2)); }
        if (u > 0.985) r *= Math.sqrt(Math.max(0, (1 - u) / 0.015));   // 尾端收圓
        if (u < 0.01) r *= 0.6 + 40 * u;   // 杖尖收尖
        return Math.max(0.5, Math.min(R * 0.99, r)); };
      const N = Math.ceil(L), rs = Array.from({ length: N + 1 }, (_, x) => rad(x / L));
      // 外形路徑
      g.beginPath(); g.moveTo(0, c - rs[0]);
      for (let x = 1; x <= N; x++) g.lineTo(x, c - rs[x]);
      for (let x = N; x >= 0; x--) g.lineTo(x, c + rs[x]);
      g.closePath(); g.save(); g.clip();
      // 圓柱明暗條：上緣暗 → 窄高光 → 中間木色 → 下方暗 → 反光 → 下緣暗
      const strip = document.createElement('canvas'); strip.width = 1; strip.height = 256;
      { const sg = strip.getContext('2d'), gr = sg.createLinearGradient(0, 0, 0, 256);
        [[0, '#3b3027'], [0.12, '#7d6a54'], [0.26, '#e2d6bf'], [0.34, '#c4b296'], [0.55, '#a08c71'], [0.78, '#64533f'], [0.88, '#7c6a53'], [1, '#2f261e']].forEach(([o, col]) => gr.addColorStop(o, col));
        sg.fillStyle = gr; sg.fillRect(0, 0, 1, 256); }
      for (let x = 0; x <= N; x++) g.drawImage(strip, 0, 0, 1, 256, x, c - rs[x], 1.5, rs[x] * 2);
      // 握把略深
      const gx = L * GRIP; const gg = g.createLinearGradient(gx - L * 0.01, 0, gx + L * 0.02, 0); gg.addColorStop(0, 'rgba(35,25,15,0)'); gg.addColorStop(1, 'rgba(35,25,15,.2)'); g.fillStyle = gg; g.fillRect(gx - L * 0.01, 0, L, Hh);
      // 木紋：沿杖身、依半徑縮放（遇到節瘤自然繞開），深色細紋＋少量淺色纖維
      const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
      for (let i = 0; i < 46; i++) { const v = (rnd() * 2 - 1) * 0.92, ph = rnd() * 6.28, f = 0.004 + rnd() * 0.01, amp = 0.04 + rnd() * 0.06, light = i % 6 === 0;
        g.strokeStyle = light ? 'rgba(255,245,225,.16)' : 'rgba(45,32,20,' + (0.1 + rnd() * 0.16).toFixed(2) + ')'; g.lineWidth = Math.max(0.6, Hh * (0.012 + rnd() * 0.018));
        g.beginPath(); let x0 = rnd() * L * 0.1; const x1 = Math.min(N, x0 + L * (0.3 + rnd() * 0.7));
        for (let x = Math.floor(x0); x <= x1; x += 3) { const y = c + rs[x] * (v + Math.sin(x * f + ph) * amp); x === Math.floor(x0) ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke(); }
      // 節瘤：上方高光、兩側陰影（像隆起的木節）
      for (const k of KN) { const x = k * L, r = rs[Math.round(x)], w = L * (0.009 + k * 0.006) * 1.3;
        const sh = g.createRadialGradient(x, c, r * 0.2, x, c, w * 1.6); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.7, 'rgba(30,20,12,.18)'); sh.addColorStop(1, 'rgba(30,20,12,0)'); g.fillStyle = sh; g.fillRect(x - w * 2, 0, w * 4, Hh);
        const hl = g.createRadialGradient(x - w * 0.15, c - r * 0.5, 0, x - w * 0.15, c - r * 0.5, w * 0.9); hl.addColorStop(0, 'rgba(255,250,235,.55)'); hl.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = hl; g.fillRect(x - w * 2, 0, w * 4, Hh);
        g.strokeStyle = 'rgba(40,28,18,.35)'; g.lineWidth = Math.max(0.6, Hh * 0.015); g.beginPath(); g.ellipse(x, c, w * 0.55, r * 0.92, 0, -Math.PI * 0.35, Math.PI * 0.35); g.stroke(); }
      // 握把雕刻：凹槽暗線＋旁邊亮邊
      for (const u of [0.705, 0.765, 0.815, 0.875]) { const x = u * L, r = rs[Math.round(x)];
        g.strokeStyle = 'rgba(25,17,10,.55)'; g.lineWidth = Math.max(1, L * 0.0035); g.beginPath(); g.ellipse(x, c, L * 0.002, r, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
        g.strokeStyle = 'rgba(255,240,215,.22)'; g.lineWidth = Math.max(0.6, L * 0.0016); g.beginPath(); g.ellipse(x + L * 0.004, c, L * 0.002, r * 0.9, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
      // 尾端圓頭的磨損亮面、杖尖用久的深色
      { const x = L * 0.975, hl = g.createRadialGradient(x, c - R * 0.35, 0, x, c - R * 0.35, L * 0.025); hl.addColorStop(0, 'rgba(255,248,230,.5)'); hl.addColorStop(1, 'rgba(255,248,230,0)'); g.fillStyle = hl; g.fillRect(x - L * 0.04, 0, L * 0.06, Hh); }
      { const tg = g.createLinearGradient(0, 0, L * 0.06, 0); tg.addColorStop(0, 'rgba(30,22,14,.55)'); tg.addColorStop(1, 'rgba(30,22,14,0)'); g.fillStyle = tg; g.fillRect(0, 0, L * 0.06, Hh); }
      g.restore();
      // 外緣一圈極細的暗邊，讓輪廓在淺色底上也清楚
      g.strokeStyle = 'rgba(30,22,15,.35)'; g.lineWidth = Math.max(0.6, Hh * 0.012); g.beginPath(); g.moveTo(0, c - rs[0]); for (let x = 1; x <= N; x += 2) g.lineTo(x, c - rs[x]); for (let x = N; x >= 0; x -= 2) g.lineTo(x, c + rs[x]); g.closePath(); g.stroke();
    }
    let wandArt;
    const GLOW_PAD = 40;   // 光暈畫布四邊外擴（同 CSS .wand-glow 尺寸 384 + 80）
    function prepareWandArt() {
      if (wandArt) return wandArt;
      const size = 384, center = size / 2, radius = size * .366, band = radius * .076;
      const angles = Array.from({ length: 144 }, (_, i) => {
        const angle = i * Math.PI / 72;
        const coarse = Math.sin(3 * angle + .9) * .44 + Math.sin(5 * angle - 1.7) * .31 + Math.sin(8 * angle + .5) * .25;
        const warped = angle + .063 * Math.sin(7 * angle) + .034 * Math.sin(13 * angle - .8);
        const fine = Math.sin(14 * warped + .9) * .48 + Math.sin(23 * warped - 1.1) * .34 + Math.sin(32 * warped) * .18;
        return { x: Math.cos(angle), y: Math.sin(angle), radius: radius * (1 + .22 * (coarse + .42 * fine)),
          fine, fold: Math.sin(11 * warped + .6) };
      });
      function outline(offsetAt) {
        const points = angles.map(({ x, y, radius, fine, fold }) => {
          const r = radius + offsetAt(fine, fold);
          return [center + x * r, center + y * r];
        });
        const path = new Path2D();
        points.forEach(([x, y], i) => {
          const [nx, ny] = points[(i + 1) % points.length];
          if (i === 0) {
            const [lx, ly] = points[points.length - 1];
            path.moveTo((lx + x) / 2, (ly + y) / 2);
          }
          path.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
        });
        path.closePath();
        return path;
      }
      function ring(outer, inner) {
        const path = new Path2D(outer);
        path.addPath(inner);
        return path;
      }

      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const g = canvas.getContext('2d');
      const crest = outline(() => 0), behind = outline(() => -band);
      // 遮罩與墨色共用輪廓。只在準備素材時畫柔邊，播放時交給瀏覽器調整尺寸。
      g.fillStyle = '#000';
      g.filter = 'blur(2.1px)';
      g.globalAlpha = .77;
      g.fill(crest);
      g.globalAlpha = 1;
      g.fill(behind);
      const mask = canvas.toDataURL();
      const wash = ring(outline((fine) => band * (.45 + .35 * fine)), behind);
      const rim = ring(crest, outline((fine, fold) => -band * (.2 + .17 * fine) * (.55 + .45 * fold)));
      const veins = ring(outline((fine) => -band * (.52 - .2 * fine)),
        outline((fine, fold) => -band * (.53 - .2 * fine + .10 * (1 + fold))));
      function pigment(colors) {
        g.clearRect(0, 0, size, size);
        g.filter = 'blur(2.4px)';
        g.globalAlpha = .34;
        g.fillStyle = colors[0];
        g.fill(wash, 'evenodd');
        g.filter = 'none';
        g.globalAlpha = .5;
        g.fillStyle = colors[1];
        g.fill(rim, 'evenodd');
        g.globalAlpha = .58;
        g.fillStyle = colors[2];
        g.fill(veins, 'evenodd');
        return canvas.toDataURL();
      }
      // 墨色用 AI 三色（Afterglow）：前緣外側暈開的暖橘、前緣粉、後方紋路藍；淺深兩向共用
      const lumos = pigment(['#ffb347', '#ff4f8b', '#3d8bff']);
      const nox = lumos;
      // 前緣光暈：沿墨水輪廓描三層柔光（外粉大暈、暖橘中暈、白熱細線）。畫在四邊各多 GLOW_PAD 的畫布上，柔光才不會被裁掉
      const gc = document.createElement('canvas');
      gc.width = gc.height = size + GLOW_PAD * 2;
      const gg = gc.getContext('2d');
      gg.translate(GLOW_PAD, GLOW_PAD);
      gg.lineJoin = 'round';
      [[crest, 'blur(10px)', .7, '#ff4f8b', band * 2.2], [outline(() => band * .5), 'blur(5px)', .65, '#ffb347', band * 1.1], [crest, 'blur(1.2px)', .9, '#ffffff', band * .25]]
        .forEach(([path, filter, alpha, color, width]) => { gg.filter = filter; gg.globalAlpha = alpha; gg.strokeStyle = color; gg.lineWidth = width; gg.stroke(path); });
      const glow = gc.toDataURL();
      const wand = document.createElement('canvas');
      wand.width = 720;
      wand.height = Math.round(wand.width * .07);
      drawElder(wand, wand.width, wand.height);
      wandArt = { mask, lumos, nox, glow, wand, wandUrl: wand.toDataURL(), size, radius };   // wandUrl：杖身光流的遮罩
      return wandArt;
    }
    /* 魔杖燒穿的 WebGL 版：依實際螢幕解析度逐幀畫燒穿邊緣（不會像放大的圖一樣糊）。
       · 燒穿：洞緣外側一圈寬窄不一的焦黑帶與淡烤痕（蓋在舊畫面上），洞緣一圈三色餘燼火線、焦黑帶裡零星閃爍的火點、最前緣白熱細線
       · 輪廓：照抄 prepareWandArt() 的「角度 → 半徑」公式，縮放倍率每幀從墨水元素（當驅動器、不顯示）讀，和 CSS 換色遮罩同一組關鍵影格，一定對齊
       · 熱浪：先用低頻噪聲偏移像素座標再算距離（取代 SVG 位移濾鏡）
       · 不規則推進：邊緣疊兩層隨時間流動的噪聲，像紙張燃燒有快有慢
       · 虹彩：餘燼顏色是橘→粉→藍，依邊緣角度＋時間循環
       畫布與程式只建立一次、之後每次轉場重用；不支援或 context 遺失時回傳 null，改用圖片版 */
    let wandGl;
    function getWandGl() {
      if (wandGl !== undefined) return wandGl;
      wandGl = null;
      const cv = document.createElement('canvas');
      cv.className = 'wand-gl';
      cv.setAttribute('aria-hidden', 'true');
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
      if (!gl) return null;
      const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      const FS = `precision highp float;
uniform vec2 R,C;uniform float K,A,T,HZ,D;
const float RAD=140.544,BAND=10.681;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}
float shape(float a){
  float co=sin(3.*a+.9)*.44+sin(5.*a-1.7)*.31+sin(8.*a+.5)*.25;
  float w=a+.063*sin(7.*a)+.034*sin(13.*a-.8);
  float fi=sin(14.*w+.9)*.48+sin(23.*w-1.1)*.34+sin(32.*w)*.18;
  return RAD*(1.+.22*(co+.42*fi));
}
vec3 iri(float x){x=fract(x)*3.;vec3 o=vec3(.58,.9,1.),pk=vec3(.62,.46,1.),b=vec3(1.,.6,.66);   /* 彗星色：青白 → 紫 → 粉橘 */return x<1.?mix(o,pk,x):x<2.?mix(pk,b,x-1.):mix(b,o,x-2.);}
void main(){
  vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  vec2 hz=vec2(n2(q*.018/D+vec2(T*2.1,-T*1.3)),n2(q*.022/D+vec2(-T*1.7,T*2.4)+9.))-.5;
  q+=hz*HZ*D;
  vec2 v=q-C;float a=atan(v.y,v.x);
  float d=length(v)-K*shape(a);
  float w=max(K*BAND,6.*D);
  float nb=fbm(q*.03/D+vec2(T*.6,-T*.4));
  float df=d+(nb-.5)*10.*D+(n2(q*.13/D-T*1.5)-.5)*3.*D;
  float ph=a/6.2832*2.+T*.35;
  vec3 tint=iri(ph),warm=iri(ph-.15);
  /* 焦黑帶：洞緣外側（舊畫面上）一圈燒焦的深色，寬度隨噪聲忽寬忽窄（燃燒不均）；再往外一層淡淡的烤痕 */
  float cw=w*(1.1+2.4*fbm(q*.012/D+vec2(3.1,T*.2)))+8.*D;
  float x=df/cw;
  float charA=step(0.,df)*(1.-smoothstep(.45,1.,x))*(.82+.18*nb);
  float scorch=step(0.,df)*(1.-smoothstep(.8,2.6,x))*.4;
  /* 餘燼（魔杖三色）：洞緣一圈發亮的火線＋焦黑帶裡零星閃爍的火點；最前緣白熱細線、外圈薄薄的光 */
  float fl=.72+.28*sin(T*21.+a*37.+nb*14.);
  float ember=smoothstep(-w*.3,0.,df)*(1.-smoothstep(0.,cw*.4,df))*fl;
  float sp=smoothstep(.6,.76,fbm(q*.085/D+vec2(-T*.9,T*1.4)))*charA*(1.-x)*(.6+.4*fl);
  float line=exp(-abs(df)/(1.4*D));
  float glow=exp(-max(df,0.)/(26.*D))*smoothstep(-w*.3,0.,df)*.3;
  float ab=max(charA,scorch);
  vec3 base=mix(vec3(.22,.2,.4),vec3(.04,.04,.11),smoothstep(.2,.8,charA/max(ab,.001)))*ab;   /* 燒穿外緣是深藍紫的夜空，不是焦黑 */
  vec3 em=tint*ember*1.35+warm*sp*1.6+vec3(1.)*line*.85+tint*glow;
  em=1.-exp(-em*1.2);
  float ea=clamp(ember*.9+sp+line*.8+glow*.5,0.,1.);
  gl_FragColor=vec4(base*(1.-ea)+em,max(ab,ea))*A;
}`;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('wandSwap shader', gl.getShaderInfoLog(s)); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const al = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      const U = {}; for (const k of ['R', 'C', 'K', 'A', 'T', 'HZ', 'D']) U[k] = gl.getUniformLocation(pr, k);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); wandGl = null; });
      wandGl = {
        cv, gl,
        // 每次轉場開始：依畫面尺寸設定畫布
        size(W, H, D, center) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.C, center[0] * D, center[1] * D); gl.uniform1f(U.D, D); this.D = D; },
        // k＝墨水目前的縮放倍率（每個貼圖 px 對應幾個 CSS px）；alpha＝墨水透明度；t＝秒；hz＝熱浪位移 px
        draw(k, alpha, t, hz) { gl.uniform1f(U.K, k * this.D); gl.uniform1f(U.A, alpha); gl.uniform1f(U.T, t); gl.uniform1f(U.HZ, hz); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      };
      return wandGl;
    }
    /* 照片魔杖：魔杖外觀直接用照片（去背後的原圖像素），不重新上色。
       · 照片（去背橫條 PNG）在 lab/assets.js 的 LAB_ASSETS.wand；載入失敗時改用程式畫的魔杖
       · 照片在本機預先旋轉、去白底與地上的影子，裁成橫條 PNG（杖尖在左）再注入；魔杖元素的高度照這張圖的比例
       · 角度同照片（44.8°）；蓄力時沿杖身流向杖尖的三色柔光、杖尖施法光只在動畫中短暫疊上，結束即回到原圖 */
    let wandPhoto = null;
    async function loadWandPhoto() {
      if (wandPhoto) return wandPhoto;
      const src = window.LAB_ASSETS?.wand;   // 照片在 lab/assets.js
      if (!src) return null;
      const im = new Image();
      im.src = src;
      await im.decode();
      // 圖已預先處理成去背的橫條 PNG（杖尖在左、高＝長 × 0.07，杖尾喇叭口完整），這裡只讀出透明度與明暗
      const W = im.naturalWidth, H = im.naturalHeight, N = W * H;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(im, 0, 0);
      wandPhoto = { cv, W, H, url: cv.toDataURL() };
      return wandPhoto;
    }
    /* 照片魔杖的 WebGL 卡通著色（畫布與程式只建立一次）；不支援時回傳 null，改用照片原圖。
       · 立體：照片的透明度模糊後當高度（邊緣低、中間高＝圓柱截面），再疊上明暗當木紋起伏，算出每個像素的法線
       · 手繪感：固有色減少色階（木紋簡化）、光影量化成亮／中／暗 3 階色塊、高光是一條硬邊亮線、外緣一圈粗細不一的深色描邊
       · 動態：施法時一道高光沿杖身從握柄流向杖尖，邊緣反光帶光流的顏色；杖尖附近映出施法光
       · 結果畫回 2D 魔杖畫布（不直接用 WebGL 畫布顯示，避免合成進轉場畫面時顏色被壓暗） */
    function wandShade(photo) {
      if (photo.shade !== undefined) return photo.shade;
      photo.shade = null;
      const { W, H } = photo, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
      if (!gl) return null;
      // 高度圖：魔杖剪影（白）模糊，邊緣自然變成圓弧
      const hm = document.createElement('canvas'); hm.width = W; hm.height = H;
      const hg = hm.getContext('2d'); hg.fillStyle = '#000'; hg.fillRect(0, 0, W, H);
      const sil = document.createElement('canvas'); sil.width = W; sil.height = H;
      const sg2 = sil.getContext('2d'); sg2.drawImage(photo.cv, 0, 0); sg2.globalCompositeOperation = 'source-in'; sg2.fillStyle = '#fff'; sg2.fillRect(0, 0, W, H);
      hg.filter = `blur(${Math.max(3, H * .07).toFixed(1)}px)`; hg.drawImage(sil, 0, 0);
      const FS = `precision mediump float;
varying vec2 v;uniform sampler2D P,HM,PB;uniform vec2 S;uniform float K,SW,RI,TI;uniform vec3 RC,TC;
float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hh(vec2 q){return sqrt(texture2D(HM,q).r);}   /* 只用剪影的圓弧，不帶木紋起伏（色塊才平順） */
void main(){
  vec4 c=texture2D(P,v);
  if(c.a<.004){gl_FragColor=vec4(0.);return;}
  vec3 al=c.rgb/max(c.a,.001);
  vec2 px=1./S;
  float dx=hh(v+vec2(px.x,0.))-hh(v-vec2(px.x,0.)),dy=hh(v+vec2(0.,px.y))-hh(v-vec2(0.,px.y));
  vec3 n=normalize(vec3(-dx*K,-dy*K,1.));
  vec3 L=normalize(vec3(-.3,-.7,.65)),V=vec3(0.,0.,1.),Hv=normalize(L+V);
  /* 固有色：用模糊過的照片（去掉細碎木紋），只對亮度分 4 階（保留色相，咖啡色不會偏掉） */
  vec4 pb=texture2D(PB,v);
  vec3 pc=pb.rgb/max(pb.a,.001);
  float pl=max(lu(pc),.02);
  vec3 base=pc*(floor(pl*4.+.5)/4.+.06)/pl;
  float nl=max(dot(n,L),0.);
  float tone=nl>.6?1.15:nl>.25?.92:.7;                                                  /* 亮／中／暗 3 階 */
  float nh=max(dot(n,Hv),0.);
  float hl=step(.965,nh);                                                                /* 硬邊亮線 */
  float band=exp(-pow((v.x-SW)*6.,2.));
  float sw=band*step(.55,max(dot(n,normalize(vec3(0.,-.55,1.))),0.));                 /* 光流掃過：一條平塗亮帶 */
  float rim=step(.5,1.-max(n.z,0.));
  float tipL=step(.5,exp(-v.x*S.x/(S.y*2.2)));
  vec3 col=base*tone+vec3(1.,.95,.82)*hl*.8+RC*(sw*.55+rim*.35)*RI+TC*TI*tipL*.35;
  /* 描邊：靠近剪影邊緣（高度低）的地方塗深色；寬度沿杖身用噪聲忽粗忽細，像毛筆線 */
  float hgt=texture2D(HM,v).r;
  float ink=(.3+.1*sin(v.x*S.x*.045)+.06*sin(v.x*S.x*.13+1.7));
  float edge=1.-smoothstep(ink-.04,ink+.03,hgt);
  col=mix(col,vec3(.1,.065,.055),edge);
  gl_FragColor=vec4(col*c.a,c.a);
}`;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('wandShade shader', gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
      const tex = (unit, src) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val); };
      const pbc = document.createElement('canvas'); pbc.width = W; pbc.height = H;
      const pbg = pbc.getContext('2d'); pbg.filter = `blur(${Math.max(2, H * .04).toFixed(1)}px)`; pbg.drawImage(photo.cv, 0, 0);   // 模糊的固有色：去掉細碎木紋
      tex(0, photo.cv); tex(1, hm); tex(2, pbc);
      const U = {}; for (const k of ['P', 'HM', 'PB', 'S', 'K', 'SW', 'RI', 'TI', 'RC', 'TC']) U[k] = gl.getUniformLocation(pr, k);
      gl.uniform1i(U.P, 0); gl.uniform1i(U.HM, 1); gl.uniform1i(U.PB, 2); gl.uniform2f(U.S, W, H); gl.uniform1f(U.K, Math.max(8, H * .2)); gl.viewport(0, 0, W, H);
      // sw：高光沿杖身的位置（0＝杖尖、1＝握柄）；ri／rc：光流強度與顏色；ti／tc：杖尖施法光
      photo.shade = (sw, ri, rc, ti, tc) => {
        if (gl.isContextLost()) return null;
        gl.uniform1f(U.SW, sw); gl.uniform1f(U.RI, ri); gl.uniform3f(U.RC, ...rc); gl.uniform1f(U.TI, ti); gl.uniform3f(U.TC, ...tc);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
        return cv;
      };
      return photo.shade;
    }
    loadWandPhoto().catch(() => {});   // 照片魔杖：一開頁就載入，點擊時已備妥

    function wandSwap(next, apply) {
      if (sh.busy) return;
      if (!document.startViewTransition || document.hidden || document.body.classList.contains('reduce')
          || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
      const startedAt = performance.now();
      let art;
      try { art = prepareWandArt(); }
      catch { apply(); return; }
      const lumos = next === 'light', W = innerWidth, H = innerHeight, C = [W / 2, H / 2];
      const th = wandPhoto ? 44.8 : 42;   // 杖身朝右下；照片魔杖照照片本身的角度
      const dx = Math.cos(th * Math.PI / 180), dy = Math.sin(th * Math.PI / 180);
      // 杖尖（施法點）在畫面正中央，墨水從中央展開；魔杖往右下延伸，尾端可以超出畫面
      // 照片魔杖：杖尖到畫面邊緣距離的 1.41 倍（原本整支放進畫面的 0.94 倍再放大一半）；程式畫的魔杖為 1.5 倍
      const WL = Math.min(C[0] / dx, C[1] / dy) * (wandPhoto ? 1.41 : 1.5);
      const tip = C;
      const WH = WL * (wandPhoto ? wandPhoto.H / wandPhoto.W : 0.07);   // 照片魔杖照圖片比例
      const RV = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - tip[0], y - tip[1]))) + 140;   // 墨水從杖尖擴散到最遠的角落
      const useInkMask = CSS.supports('mask-composite', 'exclude');
      const seedRadius = Math.max(23, Math.min(52, Math.min(W, H) * .072));
      const textureSpan = (radius) => radius * art.size / art.radius;
      const finalSpan = textureSpan(RV * 1.26);
      const fx = document.createElement('div'); fx.className = 'wand-fx' + (lumos ? ' lumos' : ' nox'); fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = `
        <div class="wand-halo" style="left:${tip[0]}px;top:${tip[1]}px"></div>
        <div class="wand" style="left:${tip[0]}px;top:${(tip[1] - WH / 2).toFixed(1)}px;width:${WL.toFixed(0)}px;height:${WH.toFixed(1)}px;rotate:${th}deg"><canvas class="wand-cv"></canvas><span class="wand-flow"><i></i></span><i class="wand-tip"></i></div>
`;
      let wc = fx.querySelector('.wand-cv');
      const photo = wandPhoto;   // 照片魔杖（私人 Artifact 版本才有）
      // 魔杖一律用 2D 畫布畫原圖：照片魔杖就是照片本身的像素（不用 WebGL——WebGL 畫布合成進轉場畫面時顏色會被壓暗）
      const wsrc = photo ? photo.cv : art.wand;
      wc.width = wsrc.width;
      wc.height = wsrc.height;
      const wg = wc.getContext('2d');
      wg.drawImage(wsrc, 0, 0);
      // 杖身光流只出現在杖身輪廓內：用魔杖圖當遮罩
      const flow = fx.querySelector('.wand-flow');
      flow.style.webkitMaskImage = flow.style.maskImage = `url("${photo ? photo.url : art.wandUrl}")`;
      if (photo) flow.style.display = 'none';   // 照片魔杖：不疊 CSS 光流（screen 疊色會蓋掉照片紋理），改由下面的 2D 柔光只打在杖身上
      // 杖尖星塵碎片：全螢幕畫布（燒穿的火星灰燼另用一張）
      const sparkCv = document.createElement('canvas');
      sparkCv.className = 'wand-sparks';
      const DPR = Math.min(1.5, devicePixelRatio || 1);
      sparkCv.width = Math.round(W * DPR); sparkCv.height = Math.round(H * DPR);
      fx.append(sparkCv);
      const pigment = new Image();
      pigment.className = 'wand-ink';
      pigment.style.left = tip[0] + 'px'; pigment.style.top = tip[1] + 'px';   // 墨水從杖尖擴散
      pigment.alt = '';
      pigment.src = lumos ? art.lumos : art.nox;
      const edgeGlow = new Image();
      edgeGlow.className = 'wand-glow';
      edgeGlow.style.left = tip[0] + 'px'; edgeGlow.style.top = tip[1] + 'px';
      edgeGlow.alt = '';
      edgeGlow.src = art.glow;
      // WebGL 版：畫布畫墨水邊緣與光暈；墨水圖只當驅動器（照跑動畫、不顯示），每幀讀它的縮放與透明度
      let G = null;
      try { G = getWandGl(); } catch { G = null; }
      let haze = null;
      if (G) {
        G.size(W, H, DPR, tip);
        pigment.style.visibility = 'hidden';
        fx.prepend(G.cv, pigment);
      } else {
      // 熱浪扭曲（圖片版）：墨水與光暈包在全螢幕的一層裡套位移濾鏡（螢幕座標，波紋大小不隨墨水放大而變粗）
      haze = document.createElement('div');
      haze.className = 'wand-haze';
      // 噪點只產生一次：每格約 30px 的隨機值畫在小畫布上，濾鏡放大成全螢幕時自然變成柔和波紋（不必每幀跑 feTurbulence）
      const nw = Math.ceil(W / 30) + 4, nh = Math.ceil(H / 30) + 4, nc = document.createElement('canvas');
      nc.width = nw; nc.height = nh;
      const nctx = nc.getContext('2d'), nd = nctx.createImageData(nw, nh);
      for (let i = 0; i < nd.data.length; i += 4) { nd.data[i] = Math.random() * 255; nd.data[i + 1] = Math.random() * 255; nd.data[i + 2] = 128; nd.data[i + 3] = 255; }
      nctx.putImageData(nd, 0, 0);
      haze.innerHTML = `<svg width="0" height="0" aria-hidden="true"><filter id="wand-haze-f" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${W + 80}" height="${H + 80}" color-interpolation-filters="sRGB"><feImage href="${nc.toDataURL()}" x="-60" y="-60" width="${W + 120}" height="${H + 120}" preserveAspectRatio="none" result="n0"/><feOffset in="n0" dx="0" dy="0" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
      haze.append(pigment, edgeGlow);
      fx.prepend(haze);
      }
      const de = document.documentElement;
      de.classList.add('vt-wand');
      sh.busy = true;
      let vt;
      try {
        vt = document.startViewTransition(() => {
          apply();
          if (cleaned) return;   // 連點時這段已被跳過並收尾：不再加特效層
          if (useInkMask) de.style.setProperty('--wand-ink-mask', `url("${art.mask}")`);
          document.body.append(fx);
        });
      } catch {
        de.classList.remove('vt-wand');
        sh.busy = false;
        apply();
        return;
      }

      const listeners = new AbortController();
      const skip = () => vt.skipTransition();
      const watchdog = setTimeout(skip, Math.max(0, 1950 - (performance.now() - startedAt)));
      window.addEventListener('resize', () => {
        if (innerWidth !== W || innerHeight !== H) skip();
      }, { signal: listeners.signal });
      document.addEventListener('visibilitychange', () => { if (document.hidden) skip(); }, { signal: listeners.signal });
      vt.ready.then(() => {
        // 截圖與新配色準備已拖延時，讓兩層卡片快速交疊淡換，避免再跑完整墨流。
        if (performance.now() - startedAt > 360) {
          fx.style.opacity = '0';
          de.classList.add('vt-wand-quick');
          de.animate([{ opacity: 1 }, { opacity: 0 }], {
            pseudoElement: '::view-transition-old(root)', duration: 200, easing: 'ease-out'
          });
          return;
        }
        const DUR = 1450, C0 = 95, TAP = 230, HIT = 290, SPREAD = 850, IGN = TAP;   // 出現、微微後收（光流灌注）→ 杖尖輕點（TAP）泛起光環 → 從點下處燒開（HIT）→ 擴散 0.85 秒
        const motion = { pseudoElement: '::view-transition-old(root)', duration: DUR, fill: 'both' };
        const startSpread = HIT / DUR, endSpread = (HIT + SPREAD) / DUR;
        const spreadEase = 'cubic-bezier(.55, 0, .9, .4)';   // 由慢到快：起步慢慢滲開，越推越快衝出畫面
        const contractSize = textureSpan(seedRadius * .68);
        const seedRelease = (HIT + 85) / DUR;
        const feather = Math.round(Math.max(36, Math.min(84, Math.min(W, H) * .095)));
        if (useInkMask) {
          // 遮罩以杖尖為中心：尺寸變化時位置跟著補，墨水形狀的中心永遠在杖尖
          const mk = (span) => ({ maskSize: `100% 100%, ${span}px ${span}px`, maskPosition: `0px 0px, ${(tip[0] - span / 2).toFixed(1)}px ${(tip[1] - span / 2).toFixed(1)}px` });
          de.animate([
            { ...mk(0), offset: 0 },
            { ...mk(0), offset: IGN / DUR, easing: 'ease-in' },
            { ...mk(contractSize), offset: startSpread, easing: 'cubic-bezier(.2, 0, .35, 1)' },
            { ...mk(contractSize * 1.12), offset: seedRelease, easing: spreadEase },
            { ...mk(finalSpan), offset: endSpread },
            { ...mk(finalSpan), offset: 1 }
          ], motion);
          de.classList.add('vt-wand-ink');
        } else {
          de.style.setProperty('--wcx', tip[0] + 'px'); de.style.setProperty('--wcy', tip[1] + 'px');   // 圓形遮罩也以杖尖為中心
          de.animate([
            { '--wr': '0px', '--wf': `${feather}px`, offset: 0 },
            { '--wr': '0px', '--wf': `${feather}px`, offset: startSpread, easing: spreadEase },
            { '--wr': `${RV + feather}px`, '--wf': `${feather}px`, offset: endSpread },
            { '--wr': `${RV + feather}px`, '--wf': `${feather}px`, offset: 1 }
          ], motion);
        }

        const inkTransform = span => `translate(-50%, -50%) scale(${span / art.size})`;
        const inkFrames = [
          { opacity: 0, transform: inkTransform(textureSpan(2)) },
          { opacity: 0, transform: inkTransform(textureSpan(2)), offset: IGN / DUR, easing: 'ease-in' },   // 引燃：從一個點燒出小洞
          { opacity: 1, offset: (IGN + 60) / DUR },
          { opacity: 1, transform: inkTransform(contractSize), offset: startSpread, easing: 'ease-out' },
          { transform: inkTransform(contractSize * 1.12), offset: seedRelease, easing: spreadEase },
          { opacity: 1, offset: (HIT + SPREAD * .65) / DUR },
          { transform: inkTransform(finalSpan), offset: endSpread },
          { opacity: 0, transform: inkTransform(finalSpan), offset: 1 }
        ];
        pigment.animate(inkFrames, { duration: DUR, fill: 'both' });
        // 熱浪強度：擴散期間隨擴散加速增強、尾段收掉（最大 34px）
        const hazeFrom = performance.now() + HIT, hazeLen = SPREAD + 250;
        const hazeAt = (now) => { const p = (now - hazeFrom) / hazeLen; return p > 0 && p < 1 ? 34 * Math.sin(Math.PI * Math.min(1, p * 1.15)) ** .8 : 0; };
        if (G) {
          // WebGL 版：每幀讀驅動器的縮放（transform 矩陣）與透明度，畫一次
          const t0 = performance.now();
          // 火星與灰燼（少量）：沿燃燒邊緣產生，往外、往上飄，閃爍後熄滅；火星用魔杖三色、灰燼是深灰碎片
          const emCv = document.createElement('canvas'); emCv.className = 'wand-sparks';
          emCv.width = Math.round(W * DPR); emCv.height = Math.round(H * DPR); fx.append(emCv);
          const eg = emCv.getContext('2d'); eg.scale(DPR, DPR);
          const EMC = ['#bff4ff', '#9b7bff', '#ff8fc8', '#ffffff'], embers = [];   // 彗星色星點
          const shapeAt = (a) => { const co = Math.sin(3 * a + .9) * .44 + Math.sin(5 * a - 1.7) * .31 + Math.sin(8 * a + .5) * .25, w = a + .063 * Math.sin(7 * a) + .034 * Math.sin(13 * a - .8);
            return art.radius * (1 + .22 * (co + .42 * (Math.sin(14 * w + .9) * .48 + Math.sin(23 * w - 1.1) * .34 + Math.sin(32 * w) * .18))); };   // 同 shader 的輪廓
          let lastT = t0;
          const sparksAt = (now, k, alpha) => {
            const dt = Math.min(40, now - lastT); lastT = now;
            if (alpha > .3 && k > 0) for (let i = 0; i < 2; i++) {   // 每幀最多 2 顆，只生在畫面內的邊緣
              const a = Math.random() * Math.PI * 2, r = k * shapeAt(a), x = tip[0] + Math.cos(a) * r, y = tip[1] + Math.sin(a) * r;
              if (x < -20 || y < -20 || x > W + 20 || y > H + 20 || Math.random() < .35) continue;
              const ash = Math.random() < .3;
              embers.push({ x, y, vx: Math.cos(a) * (.03 + Math.random() * .06), vy: Math.sin(a) * .04 - .05 - Math.random() * .07, born: now, life: 500 + Math.random() * 500,
                s: ash ? 2 + Math.random() * 2.5 : .8 + Math.random() * 1.3, ash, c: EMC[(Math.random() * 4) | 0], rot: Math.random() * 6, ph: Math.random() * 6 });
            }
            eg.clearRect(0, 0, W, H);
            for (let i = embers.length - 1; i >= 0; i--) {
              const p = embers[i], f = (now - p.born) / p.life;
              if (f >= 1) { embers.splice(i, 1); continue; }
              p.vy -= .00006 * dt; p.x += (p.vx + Math.sin(now / 160 + p.ph) * .02) * dt; p.y += p.vy * dt;   // 熱氣上升、左右飄
              const fade = (1 - f) * (1 - f);
              if (p.ash) {
                eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = fade * .55; eg.fillStyle = '#1c1b3a';
                eg.save(); eg.translate(p.x, p.y); eg.rotate(p.rot + f * 4); eg.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); eg.restore();
              } else {
                eg.globalCompositeOperation = 'lighter';
                const fl = .6 + .4 * Math.sin(now / 45 + p.ph);
                eg.globalAlpha = fade * .35 * fl; eg.fillStyle = p.c; eg.beginPath(); eg.arc(p.x, p.y, p.s * 3, 0, 6.283); eg.fill();
                eg.globalAlpha = fade * fl; eg.fillStyle = '#fff'; eg.beginPath(); eg.arc(p.x, p.y, p.s * .6, 0, 6.283); eg.fill();
              }
            }
            eg.globalAlpha = 1;
          };
          const frame = (now) => {
            if (!fx.isConnected || G.gl.isContextLost()) { if (fx.isConnected) pigment.style.visibility = ''; return; }   // context 遺失：露出墨水圖
            const cs = getComputedStyle(pigment);
            const m = cs.transform && cs.transform !== 'none' ? new DOMMatrixReadOnly(cs.transform) : null;
            const k = m ? Math.hypot(m.a, m.b) : 0, alpha = +cs.opacity || 0;
            G.draw(k, alpha, (now - t0) / 1000, hazeAt(now));
            sparksAt(now, now - t0 > HIT ? k : 0, alpha);
            requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        } else {
        edgeGlow.animate(inkFrames, { duration: DUR, fill: 'both' });   // 光暈跟墨水同一組縮放，永遠貼在前緣
        // 熱浪：擴散期間邊緣像海市蜃樓一樣不規則扭動——噪點來回漂移，位移量隨擴散加速增強、尾段收掉
        const drift = haze.querySelector('feOffset'), disp = haze.querySelector('feDisplacementMap');
        const wobble = (now) => {
          if (!fx.isConnected) return;
          const p = (now - hazeFrom) / hazeLen;
          if (p >= 1) { disp.setAttribute('scale', '0'); return; }
          if (p > 0) {
            const t = now / 1000;
            drift.setAttribute('dx', (14 * Math.sin(t * 6.1)).toFixed(1)); drift.setAttribute('dy', (20 * Math.sin(t * 8.3 + 1.2)).toFixed(1));   // 噪點來回漂移＝波紋扭動
            disp.setAttribute('scale', hazeAt(now).toFixed(1));
          }
          requestAnimationFrame(wobble);
        };
        requestAnimationFrame(wobble);
        }

        // 輕點：魔杖在中央淡入、沿杖身方向微微後收（杖尖退約 34px），接著往前輕點一下（稍微超過再回位）；停在畫面上直到收尾淡出。
        // 用 translate（畫面座標，先於 rotate 套用）沿杖身方向移動
        const wand = fx.querySelector('.wand');
        const at = (px) => `${(dx * px).toFixed(1)}px ${(dy * px).toFixed(1)}px`;   // 正值＝往握柄方向退
        const wandAnim = wand.animate([
          { offset: 0, opacity: 0, translate: at(14) },
          { offset: (C0 - 60) / DUR, opacity: 0, translate: at(14), easing: 'cubic-bezier(.3, .7, .3, 1)' },
          { offset: C0 / DUR, opacity: 1 },
          { offset: (TAP - 70) / DUR, opacity: 1, translate: at(34), easing: 'cubic-bezier(.6, 0, .9, .5)' },   // 後收蓄勢
          { offset: TAP / DUR, opacity: 1, translate: at(-5), easing: 'cubic-bezier(.2, .8, .3, 1)' },          // 輕點
          { offset: (TAP + 110) / DUR, opacity: 1, translate: at(0) },
          { offset: (DUR - 320) / DUR, opacity: 1, translate: at(0), easing: 'ease-in' },   // 魔杖留到最後，收尾才淡出
          { offset: 1, opacity: 0, translate: at(0) }], { duration: DUR, fill: 'both' });
        // 點下的漣漪：兩圈三色光環（橘→粉→藍）從杖尖往外擴散、變細淡出，第二圈晚 70ms、較淡
        const RR = Math.min(W, H) * .2;
        [[0, 1], [70, .55]].forEach(([delay, a0]) => {
          const ring = document.createElement('i'); ring.className = 'wand-ripple';
          Object.assign(ring.style, { left: tip[0] + 'px', top: tip[1] + 'px', width: RR * 2 + 'px', height: RR * 2 + 'px' });
          fx.append(ring);
          ring.animate([
            { opacity: 0, transform: 'translate(-50%, -50%) scale(.05)' },
            { opacity: a0, transform: 'translate(-50%, -50%) scale(.18)', offset: .12 },
            { opacity: 0, transform: 'translate(-50%, -50%) scale(1) rotate(40deg)' }],
            { duration: 420, delay: TAP + delay, fill: 'both', easing: 'cubic-bezier(.2, .7, .3, 1)' });
        });
        // 鏡頭光暈：燒開時從落點斜向延伸一道淡光帶，沿線幾個小光圈，0.45 秒淡出
        {
          const fl = document.createElement('div'); fl.className = 'wand-flare';
          fl.style.left = tip[0] + 'px'; fl.style.top = tip[1] + 'px';
          fl.innerHTML = '<i class="fl-streak"></i>' + [[-180, 26, 'rgb(160 220 255 / .35)'], [-95, 14, 'rgb(255 170 220 / .4)'], [120, 40, 'rgb(170 150 255 / .25)'], [230, 18, 'rgb(160 220 255 / .35)']]
            .map(([d, sz, c]) => `<i class="fl-o" style="--d:${d}px;--s:${sz}px;--c:${c}"></i>`).join('');
          fx.append(fl);
          fl.animate([{ opacity: 0 }, { opacity: .9, offset: .15 }, { opacity: 0 }], { duration: 450, delay: TAP, fill: 'both', easing: 'ease-out' });
          fl.querySelector('.fl-streak').animate([{ transform: 'scaleX(.2)' }, { transform: 'scaleX(1)' }], { duration: 450, delay: TAP, fill: 'both', easing: 'cubic-bezier(.2, .8, .3, 1)' });
        }
        // 燒開的瞬間：中央亮起一個光點後散開（不閃爍）
        const ign = document.createElement('i'); ign.className = 'wand-ignite';
        ign.style.left = tip[0] + 'px'; ign.style.top = tip[1] + 'px'; fx.append(ign);
        ign.animate([
          { opacity: 0, transform: 'translate(-50%, -50%) scale(.3)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(.3)', offset: IGN / DUR },
          { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: HIT / DUR },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(1.8)', offset: (HIT + 180) / DUR },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(1.8)' }], { duration: DUR, fill: 'both' });
        // 照片魔杖打光：蓄力時三色柔光沿杖身從握柄流向杖尖，杖尖施法光照亮杖頭；光只疊在杖身像素上，結束後就是照片原圖
        if (photo) {
          const PW = wc.width, PH = wc.height;
          const glow = (x, r, rgb, a) => { if (a <= .002) return; const gr = wg.createRadialGradient(x, PH / 2, 0, x, PH / 2, r);
            const c = rgb.map((v) => Math.round(v * 255)).join(','); gr.addColorStop(0, `rgba(${c},${Math.min(1, a)})`); gr.addColorStop(1, `rgba(${c},0)`);
            wg.fillStyle = gr; wg.fillRect(Math.max(0, x - r), 0, r * 2, PH); };
          const WAND_TOON = false;   // 卡通著色（wandShade）：新魔杖圖本身是插畫上色，先關掉、直接顯示原圖；要恢復改成 true
          let shade = null; if (WAND_TOON) try { shade = wandShade(photo); } catch { shade = null; }
          const paint = (fxp, fi, fc, tip, tc) => {
            const lit3d = shade && shade(fxp, Math.min(1, fi), fc, Math.min(1.5, tip), tc);   // WebGL 立體材質；不支援就用照片原圖
            wg.globalCompositeOperation = 'source-over'; wg.clearRect(0, 0, PW, PH); wg.drawImage(lit3d || wsrc, 0, 0);
            wg.globalCompositeOperation = 'source-atop';
            glow(fxp * PW, PH * 2.2, fc, (lit3d ? .3 : .55) * fi);   // 有立體材質時柔光減半，讓高光與反光當主角
            glow(0, PH * 4, tc, (lit3d ? .25 : .38) * tip);
            wg.globalCompositeOperation = 'source-over';
          };
          const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
          const FLOWC = [[.6, .45, 1], [1, .56, .78], [.6, .9, 1], [1, 1, 1]];   // 握柄端紫 → 粉 → 青 → 到杖尖白熱（彗星色）
          const lit = () => {
            if (!fx.isConnected) return;
            const t = +wandAnim.currentTime || 0;   // 跟魔杖動畫同一條時間軸（暫停、跳轉都對齊）
            const f = Math.max(0, Math.min(1, (t - C0) / (HIT - C0))), e = f * f;   // 越流越快
            const seg = Math.min(2.999, e * 3), fc = mixc(FLOWC[Math.floor(seg)], FLOWC[Math.floor(seg) + 1], seg % 1);
            const fi = t < C0 ? 0 : t < HIT ? 1.3 * Math.min(1, f * 4) : Math.max(0, 1.3 * (1 - (t - HIT) / 160));
            let tip;
            if (lumos) tip = t < HIT - 30 ? .35 * Math.min(1, t / C0) : t < HIT + 50 ? .35 + 1.9 * (t - HIT + 30) / 80 : Math.max(0, 2.25 * (1 - (t - HIT - 50) / (DUR * .5)));
            else tip = t < C0 ? t / C0 : t < HIT - 20 ? 1 : Math.max(0, 1 - (t - HIT + 20) / 110);   // Nox：施咒時熄滅
            paint(1 - 1.15 * e, fi, fc, tip, lumos ? [1, .93, .78] : [.8, .86, 1]);
            if (t < DUR) requestAnimationFrame(lit); else paint(0, 0, [0, 0, 0], 0, [0, 0, 0]);   // 結束：回到照片原圖
          };
          requestAnimationFrame(lit);
        }
        // 杖身光流：蓄力期間一道三色光從握柄沿杖身流向杖尖，越流越快，抵達杖尖時正好甩下
        fx.querySelector('.wand-flow i').animate([
          { transform: `translateX(${WL.toFixed(0)}px)`, opacity: 1 },
          { transform: `translateX(${(-WL * .35).toFixed(0)}px)`, opacity: 1, offset: .9 },
          { transform: `translateX(${(-WL * .4).toFixed(0)}px)`, opacity: 0 }
        ], { duration: HIT - C0, delay: C0, easing: 'cubic-bezier(.5, 0, .85, .5)', fill: 'both' });
        // 杖尖星塵碎片：甩下瞬間噴出約 90 顆（避開杖身方向 42° ±40°），阻力大、很快減速，之後緩緩上飄、各自閃爍淡出。
        // 形狀：細小光點（多數）、四芒星閃光、會翻轉的菱形水晶碎片；顏色＝魔杖三色＋白
        {
          const COLORS = lumos ? ['#3fa8d8', '#7b5cf0', '#e2609e', '#e08a4a'] : ['#ffffff', '#bff4ff', '#9b7bff', '#ff8fc8'];   // 彗星色；淺底上白色看不見，改深一點的青
          const sg = sparkCv.getContext('2d');
          sg.scale(DPR, DPR);
          const TAU = 150, LIFT = .00005;   // 阻力時間常數（ms）、上飄加速度（px/ms²）
          const ps = Array.from({ length: 90 }, (_, i) => {
            const a = (42 + 40 + Math.random() * 280) * Math.PI / 180;
            const v = .25 + Math.pow(Math.random(), 1.6) * .95;   // 多數慢、少數衝得遠
            const kind = i % 9 === 0 ? 'star' : i % 5 === 0 ? 'shard' : 'dot';
            return { x: tip[0], y: tip[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 800 + Math.random() * 600, kind,
              s: kind === 'star' ? 4 + Math.random() * 4 : kind === 'shard' ? 2.5 + Math.random() * 2.5 : .6 + Math.random() * 1.2,
              c: COLORS[i % COLORS.length], ph: Math.random() * 6.283, tw: 25 + Math.random() * 40, rot: Math.random() * 6.283, spin: (Math.random() - .5) * .012, sway: Math.random() * 6.283 };
          });
          const star = (x, y, r) => {   // 四芒星：細長十字＋中心亮點
            sg.beginPath();
            for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * .16 : r, an = k * Math.PI / 4; sg.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
            sg.closePath(); sg.fill();
          };
          const t0 = performance.now() + HIT - 10;
          let last = t0;
          const step = (now) => {
            if (!fx.isConnected) return;
            if (now < t0) { requestAnimationFrame(step); return; }
            const dt = Math.min(40, now - last); last = now;
            const age = now - t0, k = Math.exp(-dt / TAU);
            sg.clearRect(0, 0, W, H);
            sg.globalCompositeOperation = lumos ? 'source-over' : 'lighter';   // 揭開淺色（Lumos）：一般疊色，發光疊加在白底上會看不見
            const core = (c) => (lumos ? c : '#fff');   // 淺底上核心用彩色
            let alive = false;
            for (const p of ps) {
              const f = age / p.life;
              if (f >= 1) continue;
              alive = true;
              p.vx *= k; p.vy = p.vy * k - LIFT * dt;   // 噴出後很快減速，接著被熱氣帶著往上飄
              p.x += (p.vx + Math.sin(age / 260 + p.sway) * .012) * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
              const tw = .55 + .45 * Math.sin(age / p.tw + p.ph);   // 各自閃爍
              const fade = Math.min(1, age / 60) * (1 - f) * (1 - f) * tw;
              sg.fillStyle = p.c;
              if (p.kind === 'dot') {
                const sp = Math.hypot(p.vx, p.vy);
                if (sp > .05) {   // 還在飛的光點：拖一條短彗尾
                  const len = Math.min(26, sp * 60);
                  sg.globalAlpha = fade * .5; sg.strokeStyle = p.c; sg.lineWidth = p.s * .9; sg.lineCap = 'round';
                  sg.beginPath(); sg.moveTo(p.x, p.y); sg.lineTo(p.x - p.vx / sp * len, p.y - p.vy / sp * len); sg.stroke();
                }
                sg.globalAlpha = fade * .3; sg.beginPath(); sg.arc(p.x, p.y, p.s * 3, 0, 6.283); sg.fill();
                sg.globalAlpha = fade; sg.fillStyle = core(p.c); sg.beginPath(); sg.arc(p.x, p.y, p.s * .7, 0, 6.283); sg.fill();
              } else if (p.kind === 'star') {
                sg.globalAlpha = fade * .25; sg.beginPath(); sg.arc(p.x, p.y, p.s * 1.1, 0, 6.283); sg.fill();
                sg.globalAlpha = fade; star(p.x, p.y, p.s * (.8 + .4 * tw));
                sg.globalAlpha = fade * .45; star(p.x, p.y, p.s * (1.8 + .8 * tw));   // 長而淡的繞射光芒
                sg.globalAlpha = fade; sg.fillStyle = core(p.c); star(p.x, p.y, p.s * .45);
              } else {   // 菱形水晶碎片：翻轉時寬度變化，亮面、暗面交替
                const fl = Math.cos(p.rot * 1.7);
                sg.save(); sg.translate(p.x, p.y); sg.rotate(p.rot);
                sg.globalAlpha = fade * (.45 + .55 * Math.abs(fl));
                sg.beginPath(); sg.moveTo(0, -p.s); sg.lineTo(p.s * .55 * Math.max(.15, Math.abs(fl)), 0); sg.lineTo(0, p.s); sg.lineTo(-p.s * .55 * Math.max(.15, Math.abs(fl)), 0); sg.closePath(); sg.fill();
                sg.restore();
              }
            }
            sg.globalAlpha = 1;
            if (alive) requestAnimationFrame(step); else sg.clearRect(0, 0, W, H);
          };
          requestAnimationFrame(step);
        }
        // 杖尖：Lumos 施咒時亮起；Nox 先亮著、施咒時熄滅
        fx.querySelector('.wand-tip').animate(lumos
          ? [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.7, transform: 'scale(.55)', offset: C0 / DUR }, { opacity: 0.7, transform: 'scale(.55)', offset: (HIT - 30) / DUR }, { opacity: 1, transform: 'scale(1.8)', offset: (HIT + 50) / DUR }, { opacity: 1, transform: 'scale(1)', offset: 0.6 }, { opacity: 0, transform: 'scale(.6)' }]
          : [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: C0 / DUR }, { opacity: 1, transform: 'scale(1.2)', offset: (HIT - 20) / DUR }, { opacity: 0, transform: 'scale(0)', offset: (HIT + 90) / DUR }, { opacity: 0, transform: 'scale(0)' }],
          { duration: DUR, fill: 'both' });
        const haloScale = (scale) => `translate(-50%, -50%) scale(${scale})`;
        fx.querySelector('.wand-halo').animate([
          { opacity: 0, transform: haloScale(.15) },
          { opacity: .16, transform: haloScale(.55), offset: .28 },
          { opacity: 0, transform: haloScale(1.1) }
        ], { duration: 500, delay: HIT, fill: 'both', easing: 'cubic-bezier(.23, 1, .32, 1)' });
      }).catch(skip);
      let cleaned = false;
      const cleanUp = () => {
        if (cleaned) return; cleaned = true;
        if (sh.skip === skipWand) sh.skip = null;
        clearTimeout(watchdog);
        listeners.abort();
        fx.remove();
        de.style.removeProperty('--wand-ink-mask');
        de.classList.remove('vt-wand', 'vt-wand-ink', 'vt-wand-quick');
        de.style.removeProperty('--wcx'); de.style.removeProperty('--wcy');
        sh.busy = false;
      };
      const skipWand = () => { try { vt.skipTransition(); } catch (e) {} cleanUp(); return vt.updateCallbackDone; };
      sh.skip = skipWand;
      vt.finished.then(cleanUp, cleanUp);
    }
    /* 深淺色轉場（黑洞／白洞，兩個方向都約 1.45 秒）：黑洞的外觀不變，畫面像海水漩渦一樣被捲進洞裡（白洞反過來湧出）
       · 做法：View Transitions 拍下舊畫面；被捲走的那一層（黑洞＝舊畫面、白洞＝新畫面）套 SVG 濾鏡 #bh-lens：
         ① 漩渦流場：切線位移、越靠中心轉越快（差速），強度隨時間累加＝內圈一直比外圈多轉，畫面被拉成繞洞的流線
         ② 螺旋揭開：一片 5 瓣的柔邊圓（形狀貼圖）跟著同一個流場扭成螺旋臂，舊畫面只留在臂裡，新配色從臂與臂的縫隙露出；
            臂的外緣描一道光子環色的亮邊（發光的前緣）
         ③ 鏡頭：徑向模糊、色差隨下落速度增強
       · 黑洞（切到深色）：中央小黑洞（彎曲的深空、閃爍的光子環）；螺旋臂越收越緊、加速捲進洞裡；收完時衝擊光環＋平移震動
       · 白洞（切到淺色）：中央白色光核；新畫面沿螺旋臂從洞裡湧出、漩渦解開攤平；爆開時衝擊光環＋震動
       · WebGL 疊加：沿螺旋流進洞裡（白洞往外）的白色泡沫流線、光塵、光暈、暗角、膠片顆粒；每一格只由時間 t 決定
       · 不支援 View Transitions 或減少動態時直接切換 */
    /* 黑洞貼圖：依畫面尺寸與方向（黑洞／白洞）計算一次並快取；網頁閒置時先算好目前尺寸的兩個方向，點擊切換時不卡 */
    const holeMaps = new Map();
    function holeMapsFor(W, H, dark) {
      const key = W + 'x' + H + (dark ? 'd' : 'l');
      if (holeMaps.has(key)) return holeMaps.get(key);
      const SPIN = dark ? 1 : -1, LOBE = 0.7, cl = (x) => Math.max(0, Math.min(1, x));
      const mapURL = (fn) => {
        const mw = 384, mh = Math.max(128, Math.round(mw * H / W)), cv = document.createElement('canvas'); cv.width = mw; cv.height = mh;
        const g = cv.getContext('2d'), im = g.createImageData(mw, mh), R = Math.hypot(mw, mh) / 2;
        for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
          const vx = (x - mw / 2) / R, vy = (y - mh / 2) / R, ed = Math.min(1, Math.min(x, mw - 1 - x, y, mh - 1 - y) / (mw * 0.12)), [dx0, dy0] = fn(vx, vy, Math.hypot(vx, vy)), dx = dx0 * ed, dy = dy0 * ed, i = (y * mw + x) * 4;   // ed：離螢幕邊緣越近扭曲越小
          im.data[i] = 128 + Math.max(-1, Math.min(1, dx)) * 127; im.data[i + 1] = 128 + Math.max(-1, Math.min(1, dy)) * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
        }
        g.putImageData(im, 0, 0); return cv.toDataURL();
      };
      // 漩渦：切線方向、內圈轉得比外圈快（像水往排水口），再帶一點往中心的流（取樣往外＝內容往內走）
      const m1 = mapURL((vx, vy, r) => { const w = 1 / (1 + Math.pow(r / 0.2, 2)) * Math.min(1, r * 6); return [vx * w * 0.5 - vy * w * 2.6 * SPIN, vy * w * 0.5 + vx * w * 2.6 * SPIN]; });
      const m2 = mapURL((vx, vy, r) => [vx * Math.min(1, r * 1.4), vy * Math.min(1, r * 1.4)]);
      const armURL = (() => {
        const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
        const g = cv.getContext('2d'), im = g.createImageData(n, n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const vx = (x - n / 2) / (n / 2), vy = (y - n / 2) / (n / 2), r = Math.hypot(vx, vy), a = Math.atan2(vy, vx);
          const edge = LOBE + (1 - LOBE) * Math.pow(0.5 + 0.5 * Math.cos(5 * (a + SPIN * 2.6 * Math.log(Math.max(r, 0.05)))), 0.7), i = (y * n + x) * 4;   // 5 條對數螺旋臂：臂尖在半徑 100%、臂間在 70%，越往內彎得越多
          im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * cl((edge - r) / 0.14));   // 臂緣羽化（越寬越柔）
        }
        g.putImageData(im, 0, 0); return cv.toDataURL();
      })();
      const o = { m1, m2, armURL };
      if (holeMaps.size > 6) holeMaps.clear();   // 視窗尺寸變很多次時不無限累積
      holeMaps.set(key, o);
      return o;
    }
    /* 黑洞的 WebGL：畫布、context、著色器程式只建立一次，之後每次轉場重用（閒置時先編譯好）；
       每次新建 context 會讓點擊卡 20–150ms，連續切換還會累積到瀏覽器的 context 上限 */
    function holeFS(D) {
      return `precision highp float;
uniform vec2 R;uniform float RS,CR,T,MODE,SHOCK,SHOCKA,LI,SP,SPIN;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float stars(vec2 q){vec2 g=floor(q),f=fract(q);float h=h1(g);vec2 c=vec2(h1(g+1.3),h1(g+2.7));return smoothstep(.09,0.,length(f-c))*step(.8,h)*(.6+.4*sin(T*.004*(1.+h*5.)+h*40.));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),d=p-.5*R;float r=length(d),ang=atan(d.y,d.x),cr=max(CR,.001),L=.5*length(R),rn=r/L;
  float fl=.75+.25*sin(T*.031+ang*7.)*sin(T*.017-ang*3.);
  float sw=exp(-pow((r-SHOCK)/(10.*${D}),2.))*SHOCKA;                                    /* 衝擊光環 */
  /* 泡沫流線：沿對數螺旋、內圈流得比外圈快（差速），斷斷續續的細白線，隨下落速度變亮；只在前緣以內 */
  float u=ang+SPIN*log(rn+.03)*2.4-SPIN*T*.006*(1.+.9/(rn+.12));
  float lane=pow(.5+.5*sin(u*9.),14.)*step(.35,h1(vec2(floor(u*9./6.2832+.5),floor(rn*14.-T*.02*SPIN))));
  float inside=RS>0.?smoothstep(RS*1.08,RS*.7,r):smoothstep(.75,.45,rn);
  float foam=lane*inside*smoothstep(.04,.14,rn)*SP*.55;
  vec3 col=vec3(0.);float a=0.;
  if(MODE<.5){
    float space=CR>0.?smoothstep(cr*4.2,cr*1.2,r):0.;                                       /* 中央小洞周圍彎曲的深空 */
    vec2 q=(d/max(r,.001))*(r-cr*cr*2.25/max(r,cr*.5));
    float st=(stars(q/(6.*${D}))+stars(q/(10.*${D})+19.)*.7)*space;
    float hring=CR>0.?exp(-pow((r-cr*1.5)/(cr*.06+1.),2.))*fl:0.;
    float hor=CR>0.?smoothstep(cr*1.03,cr*.95,r):0.;
    vec3 ein=vec3(0.);                                                                        /* 愛因斯坦環：背後星光被彎成一圈；紅外藍內的色差 */
    if(CR>0.){
      float rr=cr*2.6,w0=cr*.07+1.,wob=.7+.3*sin(ang*2.+T*.004);
      ein=vec3(exp(-pow((r-rr*1.014)/w0,2.)),exp(-pow((r-rr)/w0,2.)),exp(-pow((r-rr*.986)/w0,2.)))*wob*.95;
      ein+=vec3(.7,.8,1.)*exp(-pow((r-cr*3.6)/(w0*1.7),2.))*.28*(.6+.4*sin(-ang*3.+T*.003));
    }
    a=max(max(space*.92,hor),max(max(hring,sw),max(ein.r,max(ein.g,ein.b))));
    col=vec3(.015,.018,.028)+vec3(1.)*st+vec3(1.,.97,.92)*(hring+sw)*1.4+ein*1.25;
    col=mix(col,vec3(0.),hor);
  }else{
    float c=CR>0.?smoothstep(cr*1.05,cr*.9,r):0.;
    float glow=CR>0.?exp(-r/(cr*1.5+1.))*1.1+exp(-r/(cr*4.+1.))*.4:0.;
    a=clamp(c+glow+sw,0.,1.);col=vec3(1.,.97,.9);
  }
  vec4 o=vec4(col*a,a);
  float bloom=exp(-rn*3.2)*.22*LI;                                                          /* 光暈 */
  vec3 lc=MODE<.5?vec3(.9,.95,1.):vec3(1.,.95,.85);
  o=vec4(o.rgb+lc*(foam+bloom),max(o.a,foam+bloom));
  float vg=smoothstep(.55,1.3,rn)*.5*LI;                                                    /* 暗角 */
  o=vec4(o.rgb*(1.-vg),o.a+vg*(1.-o.a));
  float n=h1(p*.73+floor(T*.06)*vec2(13.1,7.7));                                            /* 膠片顆粒 */
  float ga=abs(n-.5)*.14*LI;o=vec4(o.rgb*(1.-ga)+vec3(step(.5,n))*ga,o.a+ga*(1.-o.a));
  gl_FragColor=o;
}`;
    }
    const HOLE_DVS = 'attribute vec2 p;attribute vec2 sa;uniform vec2 RR;varying vec2 v;void main(){v=sa;gl_Position=vec4(p.x/RR.x*2.-1.,1.-p.y/RR.y*2.,0.,1.);}';
    const HOLE_DFS = 'precision mediump float;varying vec2 v;uniform vec3 DC;void main(){float k=exp(-v.x*v.x*9.)+exp(-v.x*v.x*1.6)*.35;float a=v.y*k;gl_FragColor=vec4(DC*a,a*.7);}';
    const holeGL = { cv: null, gl: null };
    function holeGlPrep(DPR) {
      if (!holeGL.gl || holeGL.gl.isContextLost()) {
        const cv = document.createElement('canvas'); cv.className = 'bh-gl';
        const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
        if (!gl) return null;
        Object.assign(holeGL, { cv, gl });
      }
      const gl = holeGL.gl, D = DPR.toFixed(2);
      gl.__bh ||= {};
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('holeSwap shader', gl.getShaderInfoLog(o)); return o; };
      const prog = (key, vs, fs) => gl.__bh[key] || (gl.__bh[key] = (() => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); return p; })());
      prog('hole' + D, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', holeFS(D));
      prog('dust', HOLE_DVS, HOLE_DFS);
      gl.__tri ||= gl.createBuffer(); gl.__dBuf ||= gl.createBuffer();
      return gl;
    }
    function holeSwap(next, apply) {
      if (sh.busy) return;
      if (!document.startViewTransition || document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
      sh.busy = true;
      const de = document.documentElement, dark = next === 'dark', W = innerWidth, H = innerHeight, C = [W / 2, H / 2], M = Math.min(W, H), maxD = Math.hypot(W, H) / 2;
      const K = parseFloat(getComputedStyle(de).getPropertyValue('--dur')) || 1;   // 動畫速度設定（時間軸整條跟著縮放）
      const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), cl = (x) => Math.max(0, Math.min(1, x));
      // 時間軸（毫秒，速度 1 倍時）：兩個方向都在 1.45 秒內完成；HIT＝衝擊（黑洞收完、白洞爆開）
      const FORM = 150, W0 = 80, W1 = 1150, HIT = dark ? W1 : W0, FADE = dark ? W1 : 800, END = 1450, SPIN = dark ? 1 : -1;
      const LOBE = 0.7, far = maxD / LOBE + 30;   // 螺旋臂最內側在半徑的 70%；一開始最內側就在螢幕角落，馬上看得到縫隙
      const prog = (t) => cl((t - W0) / (W1 - W0)), ease = (p) => (dark ? Math.pow(p, 1.6) : 1 - Math.pow(1 - p, 1.6));   // 吸入加速、放出減速
      const armR = (t) => { const e = ease(prog(t)); return dark ? far * (1 - e) : far * e; };   // 螺旋臂外緣的半徑
      const twist = (t) => { const p = prog(t); return t < W0 ? (dark ? 0 : 1) : dark ? Math.pow(p, 1.1) : Math.pow(1 - p, 1.1); };   // 漩渦累積量：黑洞越捲越緊、白洞漸漸解開
      // 整層再轉一圈：只在螺旋臂外緣 ≤ 畫面短邊一半時轉（看得到的部分完全在畫面內，不露長方形的邊）
      const eIn = M * 0.5 / far;
      const spin = (t) => { const e = ease(prog(t)), k = dark ? cl((e - (1 - eIn)) / eIn) : 1 - cl(e / eIn); return -SPIN * 360 * (dark ? Math.pow(k, 0.8) : k); };
      const edgeR = (t) => { const r = armR(t) * 0.86; return r > 0 && r < maxD ? r : 0; };   // 給 WebGL：前緣的平均半徑
      const r0 = M * 0.028, hole = (t) => r0 * (t < FORM ? io(t / FORM) : 1 - io(cl((t - FADE) / 260)));
      const lensI = (t) => Math.pow(Math.sin(Math.PI * prog(t)), 1.3);   // 光暈、暗角、顆粒的強度
      const speed = (t) => { const p = prog(t); return t < W0 || t > W1 ? 0 : dark ? Math.pow(p, 1.6) : Math.pow(1 - p, 1.6); };   // 下落速度：黑洞越接近洞越快、白洞剛湧出最快

      /* ---- 貼圖（同一尺寸與方向只算一次，存在 holeMaps）：m1＝漩渦流場、m2＝徑向（色差、徑向模糊）、arm＝5 瓣柔邊圓（螺旋臂的形狀） ---- */
      const { m1, m2, armURL } = holeMapsFor(W, H, dark);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'bh-svg'); svg.setAttribute('aria-hidden', 'true');
      const img = (href, id) => `<feImage href="${href}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" result="${id}"/>`;
      const ch = (inp, k, out) => `<feColorMatrix in="${inp}" type="matrix" values="${[0, 1, 2].map((c) => [0, 1, 2, 3, 4].map((j) => (c === k && j === k ? 1 : 0)).join(' ')).join(' ')} 0 0 0 1 0" result="${out}"/>`;
      svg.innerHTML = `<filter id="bh-lens" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        ${img(m1, 'm1')}${img(m2, 'm2')}
        <feImage class="a-img" href="${armURL}" x="${C[0]}" y="${C[1]}" width="1" height="1" preserveAspectRatio="none" result="a0"/>
        <feDisplacementMap class="d-arm" in="a0" in2="m1" scale="0" xChannelSelector="R" yChannelSelector="G" result="arm"/>
        <feDisplacementMap class="d-warp" in="SourceGraphic" in2="m1" scale="0" xChannelSelector="R" yChannelSelector="G" result="warp"/>
        <feDisplacementMap class="d-zoom" in="warp" in2="m2" scale="0" xChannelSelector="R" yChannelSelector="G" result="zoom"/>
        <feComposite in="warp" in2="zoom" operator="arithmetic" k2=".55" k3=".45" result="rb"/>
        <feDisplacementMap class="d-ca1" in="rb" in2="m2" scale="0" xChannelSelector="R" yChannelSelector="G" result="cr"/>
        <feDisplacementMap class="d-ca2" in="rb" in2="m2" scale="0" xChannelSelector="R" yChannelSelector="G" result="cb"/>
        ${ch('cr', 0, 'r')}${ch('rb', 1, 'g')}${ch('cb', 2, 'b')}
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="col"/>
        <feComposite in="col" in2="arm" operator="in" result="cut"/>
        <feGaussianBlur in="arm" stdDeviation="6" result="armb"/>
        <feComposite in="armb" in2="arm" operator="arithmetic" k2=".28" k3="-.28" result="rim"/>
        <feFlood flood-color="${dark ? '#fff1d6' : '#fffaf0'}" result="rc"/>
        <feComposite in="rc" in2="rim" operator="in" result="rimc"/>
        <feMerge><feMergeNode in="cut"/><feMergeNode in="rimc"/></feMerge>
      </filter>`;
      document.body.append(svg);
      const q = (c) => svg.querySelector(c), aImg = q('.a-img'), dArm = q('.d-arm'), dWarp = q('.d-warp'), dZoom = q('.d-zoom'), dCa1 = q('.d-ca1'), dCa2 = q('.d-ca2');
      const lens = (t) => {   // 漩渦（流場累積）、螺旋臂、徑向模糊、色差
        const tw = (M * 0.6 * twist(t)).toFixed(1), v = speed(t), r = Math.max(0.5, armR(t));
        dWarp.setAttribute('scale', tw); dArm.setAttribute('scale', tw);
        dZoom.setAttribute('scale', (M * 0.07 * v).toFixed(1));
        dCa1.setAttribute('scale', (M * 0.022 * v).toFixed(1)); dCa2.setAttribute('scale', (-M * 0.022 * v).toFixed(1));
        aImg.setAttribute('x', (C[0] - r).toFixed(1)); aImg.setAttribute('y', (C[1] - r).toFixed(1));
        aImg.setAttribute('width', (2 * r).toFixed(1)); aImg.setAttribute('height', (2 * r).toFixed(1));
      };
      const fx = document.createElement('div'); fx.className = 'bh-fx'; fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<canvas class="bh-dust"></canvas>';
      const DPR = Math.min(1.5, devicePixelRatio || 1), dc = fx.querySelector('.bh-dust');
      let gl = null; try { gl = holeGlPrep(DPR); } catch (e) { gl = null; }
      const glc = gl ? holeGL.cv : document.createElement('canvas');   // 共用畫布：每次轉場放進這次的特效層
      glc.style.opacity = ''; fx.prepend(glc);
      for (const c of [glc, dc]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
      let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

      /* ---- 光塵：固定種子，位置只由 t 決定；沿螺旋前緣，黑洞往中央流、白洞往外噴 ---- */
      const dust = Array.from({ length: 600 }, () => ({ b: rnd() * (W1 - 350), L: 420 + rnd() * 380, k: 0.2 + rnd() * 0.8, a0: rnd() * 6.28, w: 0.6 + rnd() * 1.2 }));
      const dustAt = (q, t, R) => {   // R：這一格的前緣半徑（拖尾的前一點也用同一個，才不會拉成直線）
        const u = (t - q.b) / q.L; if (u <= 0 || u >= 1) return null;
        const rr = dark ? R * (1 - q.k * 0.45 * u * u) + q.k * 30 * (1 - u) : R * (1 + q.k * 0.25 * u);
        const a = q.a0 + SPIN * (dark ? 3.2 : 2) * u * u;
        return [C[0] + Math.cos(a) * rr, C[1] + Math.sin(a) * rr, Math.pow(Math.sin(Math.PI * u), 0.8)];
      };

      /* ---- WebGL：中央的洞、愛因斯坦環、前緣光環、泡沫流線、衝擊光環、光暈、暗角、顆粒、光塵 ---- */
      let paintGl = () => {}, paintDust = null;   // paintDust：光塵的 WebGL 版（建立失敗就用 2D 畫布）
      if (gl) {
        const D = DPR.toFixed(2);
        const pr = gl.__bh['hole' + D];   // 已由 holeGlPrep 編譯好
        if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
          gl.useProgram(pr);
          gl.bindBuffer(gl.ARRAY_BUFFER, gl.__tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          const al = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
          const U = {}; for (const k of ['R', 'RS', 'CR', 'T', 'MODE', 'SHOCK', 'SHOCKA', 'LI', 'SP', 'SPIN']) U[k] = gl.getUniformLocation(pr, k);
          gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(U.R, glc.width, glc.height); gl.uniform1f(U.MODE, dark ? 0 : 1); gl.uniform1f(U.SPIN, SPIN);
          const triBuf = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
          /* 光塵（WebGL）：每顆一段四邊形（從 30ms 前的位置拉到現在），橫向用柔邊：細亮的芯＋寬淡的光，加法疊色 */
          const pd = gl.__bh.dust;
          if (gl.getProgramParameter(pd, gl.LINK_STATUS)) {
            const dBuf = gl.__dBuf, dP = gl.getAttribLocation(pd, 'p'), dS = gl.getAttribLocation(pd, 'sa'), uRR = gl.getUniformLocation(pd, 'RR'), uDC = gl.getUniformLocation(pd, 'DC');
            const arr = new Float32Array(dust.length * 6 * 4);
            paintDust = (t, Rf) => {
              let n = 0;
              if (Rf > 0) for (const q of dust) {
                const a = dustAt(q, t, Rf), z = dustAt(q, t - 30, Rf); if (!a || !z) continue;
                let dx = a[0] - z[0], dy = a[1] - z[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
                const w = q.w * 3 * DPR, nx = -dy * w, ny = dx * w, aa = a[2] * .75;
                const P = [[z[0] * DPR + nx, z[1] * DPR + ny, -1, aa * .2], [z[0] * DPR - nx, z[1] * DPR - ny, 1, aa * .2], [a[0] * DPR + nx, a[1] * DPR + ny, -1, aa], [a[0] * DPR - nx, a[1] * DPR - ny, 1, aa]];   // 尾端淡、頭亮
                for (const k of [0, 1, 2, 2, 1, 3]) { arr.set(P[k], n); n += 4; }
              }
              if (!n) return;
              gl.useProgram(pd); gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, n), gl.DYNAMIC_DRAW);
              gl.enableVertexAttribArray(dP); gl.vertexAttribPointer(dP, 2, gl.FLOAT, false, 16, 0);
              gl.enableVertexAttribArray(dS); gl.vertexAttribPointer(dS, 2, gl.FLOAT, false, 16, 8);
              gl.uniform2f(uRR, glc.width, glc.height); gl.uniform3f(uDC, ...(dark ? [1, 1, 1] : [1, .97, .9]));
              gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
              gl.drawArrays(gl.TRIANGLES, 0, n / 4);
              gl.disable(gl.BLEND); gl.disableVertexAttribArray(dS);
              gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, triBuf); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
            };
          }
          paintGl = (t, rs, cr) => {
            const s = cl((t - HIT) / 300);   // 衝擊光環：黑洞收完／白洞爆開時從中央擴散，0.3 秒到半個畫面
            gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.RS, rs * DPR); gl.uniform1f(U.CR, cr * DPR); gl.uniform1f(U.T, t);
            gl.uniform1f(U.LI, lensI(t)); gl.uniform1f(U.SP, speed(t)); gl.uniform1f(U.SHOCK, s * M * 0.55 * DPR); gl.uniform1f(U.SHOCKA, t > HIT && s < 1 ? Math.pow(1 - s, 1.6) : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
            paintDust?.(t, rs);
          };
        }
      }
      const g2 = dc.getContext('2d');
      /* ---- 一格畫面：只由 t 決定 ---- */
      const frame = (t) => {
        lens(t);
        const R = edgeR(t), fade = 1 - cl((t - FADE) / (END - FADE));
        paintGl(t, R, hole(t));
        glc.style.opacity = dc.style.opacity = fade.toFixed(3);
        g2.setTransform(DPR, 0, 0, DPR, 0, 0); g2.clearRect(0, 0, W, H); g2.lineCap = 'round'; g2.strokeStyle = dark ? '#fff' : '#fff7e6';
        if (R > 0 && !paintDust) for (const q of dust.slice(0, 200)) {   // 2D 備援：只畫 200 顆
          const a = dustAt(q, t, R), z = dustAt(q, t - 12, R); if (!a || !z) continue;
          g2.globalAlpha = a[2] * 0.85; g2.lineWidth = q.w; g2.beginPath(); g2.moveTo(z[0], z[1]); g2.lineTo(a[0], a[1]); g2.stroke();
        }
      };
      window.__holeFrame = frame;   // 逐格檢查用：__holeFrame(t)

      de.classList.add('vt-hole', dark ? 'vt-hole-in' : 'vt-hole-out');
      lens(0);
      const vt = document.startViewTransition(() => { apply(); if (!done) document.body.append(fx); });   // 連點時這段已被跳過並收尾：不再加特效層
      let raf = 0, done = false, animStart = 0;
      const finish = () => {
        if (done) return; done = true; cancelAnimationFrame(raf); fx.remove(); svg.remove(); de.classList.remove('vt-hole', 'vt-hole-in', 'vt-hole-out'); delete window.__holeFrame;
        if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }   // 共用畫布：清空，下次轉場重用
        if (sh.skip === skipHole) sh.skip = null; sh.busy = false;
      };
      const skipHole = () => { try { vt.skipTransition(); } catch (e) {} finish(); return vt.updateCallbackDone; };
      sh.skip = skipHole;
      vt.ready.then(() => {
        // 被捲走的那一層：整層轉一圈（只在看得到的部分完全落在畫面內時）；形狀、漩渦交給濾鏡（frame 每格更新）
        const page = { pseudoElement: dark ? '::view-transition-old(root)' : '::view-transition-new(root)', duration: (W1 - W0) * K, delay: W0 * K, fill: 'both', easing: 'linear' };
        const N = 72, kf = Array.from({ length: N + 1 }, (_, i) => { const t = W0 + (i / N) * (W1 - W0); return { offset: i / N, transform: `rotate(${spin(t).toFixed(2)}deg)` }; });
        de.animate(kf, page);
        // 衝擊震動：只平移、不旋轉，0.3 秒衰減（黑洞在收完時、白洞在爆開時）；也讓轉場撐到震完
        const shake = Array.from({ length: 13 }, (_, i) => { const amp = 8 * Math.pow(1 - i / 12, 2); return { transform: `translate(${(Math.sin(i * 2.3) * amp).toFixed(1)}px, ${(Math.cos(i * 1.7) * amp).toFixed(1)}px)` }; });
        de.animate(shake, { pseudoElement: '::view-transition-group(root)', duration: 300 * K, delay: HIT * K, easing: 'linear' });
        const t0 = animStart = performance.now();
        const tick = (now) => { const t = (now - t0) / K; if (t >= END) return; frame(t); raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
      }).catch(() => {});
      vt.finished.finally(() => setTimeout(finish, animStart ? Math.max(0, END * K - (performance.now() - animStart)) : 0));   // 特效層畫到 END 就收尾（之前白洞會多等約 1 秒，期間再按會被當成連點、不播轉深色）
      setTimeout(finish, (END + 800) * K);   // 保險
    }
    // 閒置時先準備好魔杖圖、黑洞貼圖與 WebGL 程式，點擊時不卡
    if ('requestIdleCallback' in window && document.startViewTransition
        && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestIdleCallback(() => { try { prepareWandArt(); getWandGl(); } catch { /* 按下切換時可直接換色 */ } });
      const warmHole = () => requestIdleCallback(() => { try { holeMapsFor(innerWidth, innerHeight, true); holeMapsFor(innerWidth, innerHeight, false); holeGlPrep(Math.min(1.5, devicePixelRatio || 1)); auroraGlPrep(); } catch { /* 點擊時再算 */ } });
      warmHole(); addEventListener('resize', () => { clearTimeout(warmHole.t); warmHole.t = setTimeout(warmHole, 600); });   // 墨水圖與 WebGL 程式都先準備好，點擊時不卡
    }
    return { aurora: auroraSwap, wand: wandSwap, hole: holeSwap };
  },

  // 回傳 play(種類, 卡片, scene)＝有沒有接手；out(種類, 卡片)＝離場動畫或 null（null 時主牆用灰燼）
  enter({ D, hushFor, emergeStop, FLY_K, wf, EASE, theme }) {
    /* 進場（飛入，仿 iOS 解鎖）：卡片從「畫面中心 → 卡片中心」方向再往外推 32% 的位置、放大 1.5 倍收攏，
       微幅衝過頭（縮到 0.982、位置越過原位 0.6%）就停在 1。回彈幅度跟「彈跳感」設定走（無＝只收攏不回彈）。
       透明度在前 30% 就到位；離畫面中心越遠越晚到（0～140ms） */
    function flyPlay(el, delay = 0) {
      const r = el.getBoundingClientRect(), vx = r.left + r.width / 2 - innerWidth / 2, vy = r.top + r.height / 2 - innerHeight / 2;
      const k = FLY_K[theme().motion.bounce] ?? 1, T = (m, sc) => `translate(${vx * m}px, ${vy * m}px) scale(${sc})`;
      const kf = k > 0
        ? [{ transform: T(0.32, 1.5), opacity: 0, easing: 'cubic-bezier(.2, .75, .3, 1)' },
           { opacity: 1, offset: 0.3 },
           { transform: T(-0.006 * k, 1 - 0.018 * k), offset: 0.62, easing: 'cubic-bezier(.45, 0, .55, 1)' },
           { transform: 'none', opacity: 1 }]
        : [{ transform: T(0.32, 1.5), opacity: 0, easing: 'cubic-bezier(.22, 1, .36, 1)' }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }];
      return el.animate(kf, { duration: D(750), delay, fill: 'backwards' });
    }
    // 背景從 1.15 倍縮回、淡入；標題列與分類列淡入、從上方 12px 移到位（只在首次載入與重播時）
    function flyScene() {
      const out = 'cubic-bezier(.22, 1, .36, 1)';
      document.body.animate([{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: D(800), easing: out, pseudoElement: '::before', composite: 'add' });   // add：疊在玻璃背景自己的飄移上
      document.body.animate([{ opacity: 0 }], { duration: D(800), easing: out, pseudoElement: '::before' });                                          // 只給起點：淡回各風格原本的透明度
      [document.querySelector('.top'), wf].forEach((e) => e?.animate([{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { duration: D(500), delay: D(120), easing: out, fill: 'backwards' }));
    }
    // 回傳 [卡片, 動畫] 與全部結束的時間
    let tileFx = null;
    const tileLayer = () => {
      if (!tileFx || !tileFx.isConnected) { tileFx = document.createElement('div'); tileFx.className = 'tile-fx'; tileFx.setAttribute('aria-hidden', 'true'); document.body.append(tileFx); }
      return tileFx;
    };
    /* 進場（煙霧）：每張卡片的位置先冒出一團稀薄、比卡片大的霧，原地慢慢變濃、收攏成卡片的形狀；
       霧收攏到一半時卡片淡入，霧接著一塊一塊散開（聚攏與散開重疊，一氣呵成）。scene＝整面牆一起：由畫面中央往外依序凝聚。
       離場（煙霧）：卡片往右微飄並淡出（卡片本身不模糊，避免暈眩），同時一團同形狀的霧從左邊開始蒸發、邊緣散成細絲，整團被拉長往右飄散。
       霧畫在一張全畫面 WebGL 畫布上（最多同時 24 張卡片，密度上限 1，閒置就移出畫面）；不支援 WebGL 時只有卡片本身的淡入淡出 */
    const SMOKE_N = 24, SMOKE_IN = 700, SMOKE_OUT = 600;
    const smoke = { cv: null, gl: null, U: null, jobs: [], raf: 0, failed: false };
    const smokeGl = () => {
      if (smoke.failed) return null;
      if (smoke.gl && !smoke.gl.isContextLost()) return smoke.gl;
      const cv = document.createElement('canvas'); cv.className = 'smoke-fx'; cv.setAttribute('aria-hidden', 'true');
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
      if (!gl) { smoke.failed = true; return null; }
      const FS = `precision highp float;
#define N ${SMOKE_N}
uniform vec2 R;uniform float T,DPR;uniform vec4 RC[N],ST[N];uniform vec3 COL,THIN;uniform float AMAX,SHA;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/.875;}
float sdRR(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/DPR;float t=T*.001;
  vec2 w=vec2(fbm(p*.006+vec2(0.,t*.35)),fbm(p*.006+vec2(5.2,1.3)-t*.3))-.5;   /* 全畫面共用的流動扭曲 */
  float acc=0.,nn=.5,sha=0.;
  for(int i=0;i<N;i++){
    vec4 s=ST[i];if(s.x<0.)continue;
    vec4 r=RC[i];vec2 b=.5*r.zw,c=r.xy+b;float u=s.x;
    vec2 e=p-c;if(abs(e.x)>b.x+(s.y<.5?320.:150.)||abs(e.y)>b.y+150.)continue;   /* 離這張卡片很遠：跳過 */
    float dens,densS;vec2 q;
    if(s.y<.5){
      /* 蒸發：整團往右漂、被流場拉扯；左邊先散，邊緣越來越柔 */
      q=e-vec2(u*u*170.+u*30.,-u*28.)-w*u*150.;
      float n=fbm(q*vec2(.006,.02)+s.z*17.+vec2(-t*.9,0.));                                  /* 橫向拉長的紋理：像被風吹開的水氣 */
      float soft=6.+u*80.;
      vec2 qo=q+vec2(n-.5,(n-.5)*.3)*u*220.;                                                    /* 輪廓跟著紋理起伏，不留直邊 */
      float body=1.-smoothstep(-soft,soft,sdRR(qo,b,s.w)),bodyS=1.-smoothstep(-soft-24.,soft+24.,sdRR(qo-vec2(0.,12.),b,s.w));
      float xn=clamp((q.x+b.x)/(2.*b.x),0.,1.),th=u*1.5-.25;
      float f=smoothstep(th,th+.45,xn*.45+n*.75)*smoothstep(0.,.25,u)*(.8+.2*n);
      dens=body*f;densS=bodyS*f;
    }else{
      /* 凝聚：從大一圈的稀薄霧團原地變濃、收攏成卡片；收尾依紋理一塊一塊散開（邊緣、薄處先散，往中心推進），碎片往上飄 */
      float g=smoothstep(0.,.6,u),k=smoothstep(.42,1.,u);
      q=e/mix(1.3,1.,g)+w*((1.-g)*160.+k*110.)+vec2(0.,k*k*60.);
      float soft=mix(100.,6.,g)+k*30.;
      float sd=sdRR(q,b,s.w);
      float body=1.-smoothstep(-soft,soft,sd),bodyS=1.-smoothstep(-soft-24.,soft+24.,sdRR(q-vec2(0.,12.),b,s.w));
      float n=fbm(q*.011+s.z*17.+vec2(t*.25,t*.4));
      float cov=mix(.78,-.2,g),core=clamp(-sd/min(b.x,b.y),0.,1.),th=k*1.5-.2;
      float f=smoothstep(cov,cov+.5,n+.12)*mix(.4,1.,g)*(.85+.15*n)*smoothstep(th,th+.3,n*.75+core*.5)*smoothstep(0.,.15,u);
      dens=body*f;densS=bodyS*f;
    }
    if(dens>acc){acc=dens;nn=fbm(q*.02+s.z*5.+vec2(t*.2,-t*.15));}
    sha=max(sha,densS);
  }
  float a=clamp(acc,0.,1.)*AMAX;
  vec3 col=mix(THIN,COL,clamp(acc*.75+(nn-.42)*.8*(1.-acc*.55),0.,1.));                                     /* 細紋理決定明暗：稀薄處、霧的凹處偏灰，凸起處偏白，看得出體積 */
  float sa=clamp(sha,0.,1.)*SHA*(1.-a);                                                        /* 霧底下的柔和陰影（淺色才有）：跟淺底拉開層次 */
  gl_FragColor=vec4(col*a+vec3(.3,.34,.42)*sa,a+sa);
}`;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('smoke shader', gl.getShaderInfoLog(s)); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { smoke.failed = true; return null; }
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const al = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      const U = {}; for (const k of ['R', 'T', 'DPR', 'RC', 'ST', 'COL', 'THIN', 'AMAX', 'SHA']) U[k] = gl.getUniformLocation(pr, k);
      cv.addEventListener('webglcontextlost', () => { smoke.failed = true; smoke.jobs = []; cv.remove(); });
      Object.assign(smoke, { cv, gl, U });
      return gl;
    };
    // 加入一批卡片的霧（t0：相對現在的延遲毫秒）；畫布在有霧時才放進畫面
    function smokeAdd(items, mode, dur) {
      const gl = smokeGl(); if (!gl) return false;
      const now = performance.now(), rad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--r-2xl')) || 20;
      smoke.jobs = smoke.jobs.filter((j) => now < j.t0 + j.dur);
      for (const [r, t0] of items) if (smoke.jobs.length < SMOKE_N) smoke.jobs.push({ r: [r.left, r.top, r.width, r.height], mode, t0: now + t0, dur, seed: Math.random(), rad: Math.min(rad, r.width / 2, r.height / 2) });
      const { cv, U } = smoke, DPR = Math.min(1, devicePixelRatio || 1), W = Math.round(innerWidth * DPR), H = Math.round(innerHeight * DPR);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H); gl.uniform2f(U.R, W, H); gl.uniform1f(U.DPR, DPR);
      const de = document.documentElement, dk = de.dataset.theme ? de.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      gl.uniform3f(U.COL, ...(dk ? [0.86, 0.88, 0.92] : [1, 1, 1])); gl.uniform3f(U.THIN, ...(dk ? [0.55, 0.58, 0.64] : [0.76, 0.79, 0.84])); gl.uniform1f(U.AMAX, dk ? 0.48 : 0.72); gl.uniform1f(U.SHA, dk ? 0 : 0.07);   // 淺色：暗面只帶一點冷灰、霧底下墊很淡的陰影
      if (!cv.isConnected) document.body.append(cv);
      if (!smoke.raf) smoke.raf = requestAnimationFrame(smokeLoop);
      return true;
    }
    function smokeLoop(now) {
      const { gl, U, cv } = smoke; smoke.raf = 0; now = window.__smokeNow ?? now;   // 逐格檢查用：設定 __smokeNow 定住時間
      if (!gl || smoke.failed) return;
      smoke.jobs = smoke.jobs.filter((j) => now < j.t0 + j.dur);
      if (!smoke.jobs.length) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); cv.remove(); return; }
      const rc = new Float32Array(SMOKE_N * 4), st = new Float32Array(SMOKE_N * 4).fill(-1);
      smoke.jobs.forEach((j, i) => { rc.set(j.r, i * 4); st.set([now < j.t0 ? -1 : (now - j.t0) / j.dur, j.mode, j.seed, j.rad], i * 4); });
      gl.uniform4fv(U.RC, rc); gl.uniform4fv(U.ST, st); gl.uniform1f(U.T, now);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      smoke.raf = requestAnimationFrame(smokeLoop);
    }
    function smokeIn(list, scene) {
      hushFor(D(SMOKE_IN + 300));
      const cx = innerWidth / 2, cy = innerHeight / 2, md = Math.hypot(cx, cy) || 1, dur = D(SMOKE_IN);
      const items = list.map(([c, r]) => [c, r, scene ? D(Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) / md * 160) : 0]);
      smokeAdd(items.map(([, r, t0]) => [r, t0]), 1, dur);
      // 霧收攏到一半時卡片淡入（不模糊、不縮放，避免暈眩）
      for (const [c, , t0] of items) {
        emergeStop(c.el);
        c.el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], { duration: dur, delay: t0, fill: 'backwards', easing: 'ease-out' });
      }
    }
    // 離場：卡片往右微飄、淡出（換成霧，不模糊），霧再往右蒸發
    function smokeOut(list) {
      const dur = D(SMOKE_OUT);
      smokeAdd(list.map(([, r]) => [r, 0]), 0, dur);
      return { out: list.map(([c]) => { emergeStop(c.el); return [c, c.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(20px)', offset: 0.4 }, { opacity: 0, transform: 'translateX(20px)' }], { duration: dur, fill: 'forwards', easing: 'cubic-bezier(.4, 0, .6, 1)' })]; }), ms: dur };
    }
    /* 進場（疊放）：空白卡片先飛入落定（沿用飛入）→ 卡片裡的元件線稿被描出來（有框線或底色的元件描圓角外框、文字畫佔位線，
       由上而下錯開）→ 元件實際樣子由淡到清楚浮現、線稿淡出（不加收尾高光）。
       元件＝標題＋內容區往下找到的第一層 2–8 個子元素（找不到就整塊算一件）；線稿畫在 SVG 疊層上（量好位置、結束即移除），
       透明度只給起點、終點回到元件自己的值（收起的選單不會閃出來） */
    function stackParts(cell) {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const out = [];
      for (const c of [...cell.children].filter(vis)) {
        if (c.tagName === 'HEADER') { out.push(c); continue; }
        let g = c; for (let d = 0; d < 3 && g.children.length === 1; d++) g = g.children[0];
        const kids = [...g.children].filter(vis);
        if (kids.length >= 2 && kids.length <= 8) out.push(...kids); else out.push(c);
      }
      return out;
    }
    // 一張卡片的線稿：有框線或底色的元素描外框（最多 16 個）、單行文字畫佔位線（最多 12 條）；依位置由上而下排
    const alphaOf = (col) => { const m = /rgba?\(([^)]+)\)/.exec(col); if (!m) return col === 'transparent' ? 0 : 1; const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
    function wireShapes(cell, cr) {
      const cbg = getComputedStyle(cell).backgroundColor, boxes = [], texts = [];
      const shown = (e) => { for (let n = e; n && n !== cell; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) < 0.2) return false; } return true; };
      for (const e of cell.querySelectorAll('*')) {
        const r = e.getBoundingClientRect();
        if (r.width < 8 || r.height < 8 || r.bottom <= cr.top || r.top >= cr.bottom || r.right <= cr.left || r.left >= cr.right) continue;
        const s = getComputedStyle(e);
        const border = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && alphaOf(s.borderTopColor) > 0.1;
        const fill = alphaOf(s.backgroundColor) > 0.08 && s.backgroundColor !== cbg;
        if ((border || fill || e.tagName === 'svg' || e.tagName === 'CANVAS') && boxes.length < 16 && !(e.tagName === 'svg' && r.width < 24)) {
          if (!boxes.some((b) => Math.abs(b.r.left - r.left) < 3 && Math.abs(b.r.top - r.top) < 3 && Math.abs(b.r.width - r.width) < 4) && shown(e)) boxes.push({ r, rad: Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2, r.width / 2) });
          continue;
        }
        if (texts.length < 12 && r.height <= 34) {
          const tn = [...e.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
          if (tn && shown(e)) { const rg = document.createRange(); rg.selectNodeContents(tn); const tr = rg.getBoundingClientRect(); if (tr.width > 4) texts.push({ x1: tr.left + tr.height * 0.22, x2: Math.max(tr.left + tr.height * 0.22, Math.min(tr.right, cr.right - 6) - tr.height * 0.22), y: tr.top + tr.height / 2, w: Math.max(3, tr.height * 0.45) }); }   // 骨架條：粗、圓頭，蓋在文字位置
        }
      }
      const items = [...boxes.map((b) => ({ kind: 'box', ...b, k: b.r.top + b.r.left * 0.02 })), ...texts.map((t) => ({ kind: 'text', ...t, k: t.y + t.x1 * 0.02 }))];
      return items.sort((a, b) => a.k - b.k);
    }
    function stackIn(list, scene) {
      hushFor(D(1600));   // 轉場期間暫停卡片內的示範動畫，讓出運算
      const cx = innerWidth / 2, cy = innerHeight / 2, md = Math.hypot(cx, cy) || 1, NS = 'http://www.w3.org/2000/svg';
      const L = tileLayer(), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wire-svg'); L.append(svg);
      const mk = (tag, at) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); svg.append(n); return n; };
      let end = 0;
      for (const [c, r] of list) {
        const d0 = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) / md * 140;
        const shapes = wireShapes(c.el, r), parts = stackParts(c.el);   // 先量（飛入前，位置是定位後的樣子）
        flyPlay(c.el, D(d0));   // ① 空白卡片飛入
        const t0 = d0 + 460;
        // ② 線稿描出：外框沿圓角繞一圈、文字佔位線由左往右，由上而下錯開 28ms
        shapes.forEach((sh, i) => {
          const at = t0 + i * 28;
          const n = sh.kind === 'box'
            ? mk('rect', { class: 'wl', x: (sh.r.left + 0.5).toFixed(1), y: (sh.r.top + 0.5).toFixed(1), width: Math.max(1, sh.r.width - 1).toFixed(1), height: Math.max(1, sh.r.height - 1).toFixed(1), rx: sh.rad.toFixed(1), pathLength: 1 })
            : mk('line', { class: 'wl wt', x1: sh.x1.toFixed(1), x2: sh.x2.toFixed(1), y1: sh.y.toFixed(1), y2: sh.y.toFixed(1), pathLength: 1 });
          if (sh.kind === 'text') n.style.strokeWidth = sh.w.toFixed(1) + 'px';   // 骨架條粗細依字高（CSS 的 stroke-width 會蓋過屬性，用 style 設）
          n.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.5 }, { strokeDashoffset: 0, opacity: 1, offset: 0.68 }, { strokeDashoffset: 0, opacity: 0 }],   // 描完停一下，元件浮現時淡出
            { duration: D(600), delay: D(at), fill: 'both', easing: 'cubic-bezier(.45, 0, .2, 1)' });
        });
        // ③ 元件實際樣子浮現（線稿畫到它附近時開始，由淡到清楚）
        parts.forEach((e, i) => {
          const at = t0 + 300 + i * 50;   // 線稿畫完才浮現
          // 只給起點（offset: 0）：終點回到元件自己的透明度與濾鏡，收起的選單不會被閃出來；fill backwards：飛入期間先藏好
          e.animate([{ opacity: 0, offset: 0 }], { duration: D(320), delay: D(at), easing: 'ease-out', fill: 'backwards' });
          e.animate([{ filter: 'blur(2px)', offset: 0 }], { duration: D(320), delay: D(at), easing: 'ease-out' });
        });
        const done = Math.max(t0 + Math.max(0, shapes.length - 1) * 28 + 600, t0 + 300 + Math.max(0, parts.length - 1) * 50 + 320);
        end = Math.max(end, done);
      }
      if (scene) flyScene();   // 背景、標題列一起進場（不加收尾高光）
      setTimeout(() => { svg.remove(); if (!L.children.length) L.remove(); }, D(end + 300));
    }
    const kindOf = (k) => (k === 'tile' ? 'smoke' : k);
    return {
      play(k, list, scene) {
        k = kindOf(k);
        if (k === 'smoke') { smokeIn(list, scene); return true; }
        if (k === 'stack') { stackIn(list, scene); return true; }
        if (k !== 'fly') return false;
        const cx = innerWidth / 2, cy = innerHeight / 2, md = Math.hypot(cx, cy) || 1;
        list.forEach(([c, r]) => flyPlay(c.el, D(Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) / md * 140)));
        if (scene) flyScene();
        return true;
      },
      out(k, list) {
        k = kindOf(k);
        if (k === 'smoke') return smokeOut(list);
        if (k === 'fly' || k === 'stack') return { out: list.map(([c]) => [c, c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D(220), easing: EASE, fill: 'forwards' })]), ms: D(220) };
        return null;
      },
    };
  },

  silk() {
  /* 液態玻璃背景：流動絲綢（WebGL）。只在液態玻璃風格下跑；色調取主色 --primary 與 --page；
     約 30fps；分頁隱藏／暫停／轉場時停住，減少動態只畫一張 */
  {
    const root = document.documentElement;
    const cv = document.createElement('canvas'); cv.className = 'silk'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (gl) {
      const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      const FS = `precision mediump float;
uniform vec2 R;uniform float T;uniform vec3 P,BG;uniform float DK;
/* 光帶＝扭曲流場的等高線：同一個場的等高線彼此不交錯，但流場夠扭時會轉彎、繞回頭；主走向左上→右下 */
float S(vec2 p){
  vec2 q=p;
  q+=.62*vec2(sin(q.y*1.25+T*.27),cos(q.x*1.05-T*.21));
  q+=.32*vec2(sin(q.y*2.1-T*.18+1.),cos(q.x*1.85+T*.31+2.));
  q+=.12*vec2(sin(q.y*3.7+T*.4),cos(q.x*3.3-T*.35));
  float b=(q.x+q.y)*.75/.85+.5;   /* 線距：4 條鋪滿整個畫面 */
  /* 各條線各走各的：相位隨所在層 b 不同，前後層錯開、方向與時間點都不一樣（對 b 的斜率 ≥ .17，仍不交錯） */
  return b+.3*sin(b*1.6+T*.55+p.x*.5)+.12*sin(b*2.9-T*.41+(p.x-p.y)*.8);
}
float hs(float n){return fract(sin(n*127.1+3.7)*43758.55);}
void main(){
  vec2 uv=gl_FragCoord.xy/R; vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;
  float px=2./R.y, e=.003;
  float u=S(p);
  float g=max(length(vec2(S(p+vec2(e,0.))-S(p-vec2(e,0.)),S(p+vec2(0.,e))-S(p-vec2(0.,e))))/(2.*e),.05);
  float al=(p.x-p.y)*.7;                                              /* 沿線方向的位置 */
  float k0=floor(u+.5), band=0., crest=0., twin=0., haze=0.;
  /* 鄰近五條一起疊加（不只取最近一條），光暈尾巴在兩線中間不會被切出硬邊 */
  for(int n=-2;n<=2;n++){
    float k=k0+float(n), d=(u-k)/g;
    float on=step(-1.5,k)*step(k,2.5);                                /* 只留 4 條：k = -1…2 */
    float dep=clamp(hs(k+5.)*.9+.3*sin(T*.09+k*2.)+.25*sin(al*.9+k*1.7+T*.15),0.,1.);   /* 景深：每條各自清楚或糊 */
    float wid=px*(8.+46.*(.5+.5*sin(al*1.4+k*2.6+T*.23))*(.5+.5*sin(al*.6-k+T*.17)));   /* 光帶寬窄 */
    float fade=(.25+.75*smoothstep(-.5,.7,sin(al*1.15+k*2.1+T*.2)))*(.55+.45*hs(k+9.))*on;
    float sd=d*(mod(k,2.)<.5?1.:-1.);                                 /* 一側較集中、另一側長長散開 */
    float edge=px*(9.+30.*dep*dep)*1.3;                               /* 邊緣一律柔化、不留銳利邊（含 +30% 模糊） */
    band+=fade*(sd>0.?exp(-sd/(wid*(1.+1.3*dep))):exp(-sd*sd/(edge*edge)));
    crest+=fade*exp(-sd*sd/(edge*edge*1.2))*smoothstep(.15,.75,sin(al*1.9+k*3.1-T*.26)*.5+.5)/(1.+3.*dep);
    twin+=k>.5&&k<1.5?fade*exp(-pow((sd+px*30.)/(edge*.9),2.))*smoothstep(.4,1.,sin(al*.8+T*.12)):0.;   /* 一段並行雙線 */
    haze+=fade*exp(-abs(d)/.32)*(.5+.5*dep);                          /* 體積光霧 */
  }
  /* 顏色：亮部從主色往暖黃綠／淡金偏移 */
  vec3 W=vec3(1.), warm=mix(P,vec3(1.,.92,.5)*max(max(P.r,P.g),P.b),.6);
  float c=exp(-dot(p*vec2(.62,.95),p*vec2(.62,.95)));                  /* 中央 */
  vec3 o;
  if(DK>.5){
    vec3 base=mix(BG,P*.2,.62)*(.92+.2*(1.-uv.y));
    vec3 gl=mix(P,warm,.8)*.9, hl=mix(warm,W,.45);
    o=base+gl*(band*.95+haze*.32)+hl*(crest*1.25+twin*.8);
    o*=1.-.38*c;
  } else {
    vec3 base=mix(BG,P,.06);
    vec3 tint=mix(BG,mix(P,warm,.5),.62), ln=mix(P,warm,.35)*.75+BG*.25;
    float m=1.-.45*c;
    o=mix(base,tint,clamp((band*.9+haze*.3)*m,0.,1.));
    o=mix(o,mix(BG,W,.7),clamp(haze*.15,0.,1.));
    o=mix(o,ln,clamp((crest*.8+twin*.55)*m,0.,1.));
  }
  gl_FragColor=vec4(o,1.);
}`;
      const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        const U = {}; for (const k of ['R', 'T', 'P', 'BG', 'DK']) U[k] = gl.getUniformLocation(pr, k);
        // 任何 CSS 顏色 → [r,g,b] 0~1（借 2D 畫布換算，oklch／color-mix 都吃）
        const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); px.canvas.width = px.canvas.height = 1;
        const rgb = (c) => { px.clearRect(0, 0, 1, 1); px.fillStyle = '#000'; px.fillStyle = c || '#000'; px.fillRect(0, 0, 1, 1); const d = px.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; };
        const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; document.body.append(probe);
        const read = (v) => { probe.style.color = 'var(' + v + ')'; return rgb(getComputedStyle(probe).color); };
        let on = false, raf = 0, t = Math.random() * 40, last = 0, dur = 1, still = false;
        const colors = () => {
          if (!on) return;
          const bg = read('--page');
          gl.uniform3fv(U.P, read('--primary'));   // 色調只跟主色
          gl.uniform3fv(U.BG, bg); gl.uniform1f(U.DK, (bg[0] * .3 + bg[1] * .59 + bg[2] * .11) < .4 ? 1 : 0);
          dur = parseFloat(getComputedStyle(root).getPropertyValue('--dur')) || 1;
          still = document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
          draw();
        };
        const size = () => {
          const k = Math.min(devicePixelRatio || 1, 1.5),   // 細亮線要清楚：不再降半解析度
            w = Math.round(innerWidth * k), hh = Math.round(innerHeight * k);
          if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); gl.uniform2f(U.R, w, hh); }
        };
        const draw = () => { size(); gl.uniform1f(U.T, t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
        const stopped = () => still || document.hidden || document.body.classList.contains('paused') || document.body.classList.contains('hush');
        const loop = (now) => {
          raf = 0; if (!on) return;
          const dt = last ? Math.min(now - last, 100) : 0;
          if (dt === 0 || dt >= 30) {   // 約 30fps
            last = now; if (!stopped()) { t += dt / 1000 * .213 / dur; draw(); }   // 流速（原 .32 減 1/3）
          }
          if (!stopped()) raf = requestAnimationFrame(loop); else last = 0;
        };
        const kick = () => { if (on && !raf && !stopped()) raf = requestAnimationFrame(loop); };
        const sync = () => {
          const want = root.getAttribute('data-ui') === 'glass';
          if (want !== on) {
            on = want; cv.classList.toggle('on', on); root.classList.toggle('silk-on', on);
            if (on) { colors(); requestAnimationFrame(() => cv.classList.add('shown')); }
            else { cv.classList.remove('shown'); cancelAnimationFrame(raf); raf = 0; last = 0; cv.width = cv.height = 1; }
          } else if (on) colors();
          kick();
        };
        let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); };
        new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ['data-ui', 'data-theme', 'style'] });
        new MutationObserver(later).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        matchMedia('(prefers-color-scheme: dark)').addEventListener('change', later);
        document.addEventListener('visibilitychange', kick);
        addEventListener('resize', () => { if (on) draw(); });
        cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); on = false; cv.classList.remove('on'); root.classList.remove('silk-on'); });
        sync();
      }
    }
  }
  },

  hover() {
    // 液態玻璃：滑過卡片時，光澤跟著滑鼠位置；Y2K：閃卡傾斜與全息光帶跟著滑鼠（--px／--py：0～1）
    document.querySelector('#wall').addEventListener('pointermove', (e) => {
      const ui = document.documentElement.dataset.ui; if (ui !== 'glass' && ui !== 'y2k') return;
      const c = e.target.closest('#wall > .cell'); if (!c) return;
      const b = c.getBoundingClientRect(); const x = e.clientX - b.left, y = e.clientY - b.top;
      if (ui === 'glass') { c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px'); }
      else { c.style.setProperty('--px', Math.min(1, Math.max(0, x / b.width)).toFixed(3)); c.style.setProperty('--py', Math.min(1, Math.max(0, y / b.height)).toFixed(3)); }
    }, { passive: true });
  },

  // 天氣（提案元件）：把主牆的 <template id="lab-c-wx"> 換成卡片、跑示範；回傳規格頁用的 WX／WX_LOCS 與各表的天氣資料
  weather({ $, $$, own, loopOn, tween, held, paused, hush, ANIM }) {
    document.getElementById('lab-c-wx')?.replaceWith(document.createRange().createContextualFragment("<section class=\"cell w2 h2\" id=\"c-wx\">\n      <header>天氣<em>weather</em></header>\n      <div class=\"body\"></div>\n    </section>"));
  /* 天氣（c-wx）：示範資料（6 個外勤地點：晴、多雲、豪雨、高溫、低溫、颱風）與畫面產生（展示牆卡片與規格頁變體共用）。
     只回答「能不能出外勤、什麼時候出」：一句外勤建議、今日時段圖表、未來 5 天；體感、降雨、風收進滑過顯示 */
  // 天氣圖示（Filled 樣式，參考 iOS 天氣）：太陽實心暖黃、雲實心灰、雨滴藍、閃電暖黃；雲疊在太陽上時描一圈卡片色分開
  const WX_ICON = {
    sun: '<circle class="su" cx="12" cy="12" r="5"/><path class="sr" d="M12 2.6v1.6M12 19.8v1.6M5.4 5.4l1.1 1.1M17.5 17.5l1.1 1.1M2.6 12h1.6M19.8 12h1.6M5.4 18.6l1.1-1.1M17.5 6.5l1.1-1.1"/>',
    pc: '<circle class="su" cx="9" cy="9" r="4.2"/><path class="sr" d="M9 2.3v1.2M3.9 4.4l.9.9M14.1 4.4l-.9.9M2.3 9h1.2"/><path class="cl ed" d="M9 20.5h8.2a3.6 3.6 0 0 0 .4-7.18A5.1 5.1 0 0 0 7.9 14.3 3.1 3.1 0 0 0 9 20.5z"/>',
    cloud: '<path class="cl" d="M7 19h10.2a4.3 4.3 0 0 0 .5-8.57A6.2 6.2 0 0 0 5.9 11.6 3.75 3.75 0 0 0 7 19z"/>',
    rain: '<path class="cl" d="M7 15h10.2a4.1 4.1 0 0 0 .5-8.17A6 6 0 0 0 5.9 7.9 3.6 3.6 0 0 0 7 15z"/><path class="dr" d="M8.6 17.6l-.9 2.6M12.6 17.6l-.9 2.6M16.6 17.6l-.9 2.6"/>',
    storm: '<path class="cl" d="M7 14h10.2a4.1 4.1 0 0 0 .5-8.17A6 6 0 0 0 5.9 6.9 3.6 3.6 0 0 0 7 14z"/><path class="bo" d="M13.2 12.4 9.6 17.2h2.6l-1.4 4.6 4.4-5.8h-2.7l1.4-3.6z"/>',
    snow: '<path class="sn" d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5"/>',
    typhoon: '<path class="ty" fill-rule="evenodd" d="M12 7.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zm0 2.6a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"/><path class="ty" d="M15.2 3.4C9.6 2.2 4.6 5.4 3.8 11.2l2.6-.2C7.3 7.6 10 5.7 13.4 5.9z"/><path class="ty" d="M8.8 20.6c5.6 1.2 10.6-2 11.4-7.8l-2.6.2c-.9 3.4-3.6 5.3-7 5.1z"/>',
  };
  const wxIcon = (k) => `<svg class="wxi" data-k="${k}" viewBox="0 0 24 24" aria-hidden="true">${WX_ICON[k]}</svg>`;
  const WX_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  const WX_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
  const WX_FX = { sun: 0, cloud: 1, rain: 2, heat: 3, frost: 4, typhoon: 5 };
  const WX_PHOTO = { sun: 0, cloud: 0, rain: 0, heat: 0, frost: 1, typhoon: 1 };   // 0＝台東稻田、1＝合歡山
  // 多語系：天氣元件自帶字串表（跟展示牆的預覽語言連動；切換語言時整張重新產生，螢幕閱讀器說明也一起換）
  const WXT = {"zh":{"upd":"{0} 更新","hilo":"高 {0}° · 低 {1}°","day":"當日","week":"當週","now":"現在","hour":"{0}時","hourA":"{0} 時","today":"今天","wd":["週日","週一","週二","週三","週四","週五","週六"],"lab":{"sun":"晴","pc":"晴時多雲","cloud":"多雲","rain":"雨","storm":"雷陣雨","snow":"降雪","typhoon":"颱風"},"st":{"sun":"晴","cloud":"多雲","rain":"多雲轉豪雨","heat":"晴，炎熱","frost":"低溫，有霧","typhoon":"颱風，強風豪雨"},"alert":{"rain":"豪雨特報","heat":"高溫警示","frost":"低溫特報","typhoon":"颱風警報"},"site":["變電站 A","辦公室 E","機房 B","基地台 C","中繼站 D","港區站 F"],"area":["台中市西屯區","台北市信義區","新北市板橋區","高雄市楠梓區","南投縣仁愛鄉（合歡山）","基隆市中正區"],"sumWeek":"本週 {0} 天適合外勤，{1}不建議","sumWeekAll":"本週每天都適合外勤","sep":"、","frost":"入夜後降到 {0}°，注意保暖與路面濕滑","heat":"{0}–{1} 時最熱，避免長時間戶外作業","allTy":"今天全天風雨偏大，建議改期","allRain":"今天全天雨勢偏大，建議改期","rangeTy":"{0}–{1} 時風雨最大，建議避開","rangeRain":"{0}–{1} 時雨勢最大，建議避開","wet":"{0}–{1} 時降雨機率高，建議避開這段時間外勤","mid":"{0} 時後可能下雨，記得帶雨具","dry":"今天降雨機率低，適合外勤","colon":"：","comma":"，","siteBtn":"外勤地點：{0}，{1}","siteList":"外勤地點","tabs":"時段","dayList":"當日天氣（每 2 小時）","weekList":"一週天氣","nowGrp":"{0}，現在 {1}，{2} 度，最高 {3} 度、最低 {4} 度","hourItem":"{0}，{1}，{2} 度，降雨機率 {3}%","noGo":"，不建議外勤","dayItem":"{0} {1}，{2} 到 {3} 度，降雨 {4}%，{5}","ok":"適合外勤","bad":"不建議外勤"},"en":{"upd":"Updated {0}","hilo":"H {0}° · L {1}°","day":"Today","week":"Week","now":"Now","hour":"{0}:00","hourA":"{0}:00","today":"Today","wd":["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],"lab":{"sun":"Sunny","pc":"Partly cloudy","cloud":"Cloudy","rain":"Rain","storm":"Thunderstorms","snow":"Snow","typhoon":"Typhoon"},"st":{"sun":"Sunny","cloud":"Cloudy","rain":"Cloudy, heavy rain later","heat":"Sunny and hot","frost":"Cold and foggy","typhoon":"Typhoon, gales and heavy rain"},"alert":{"rain":"Heavy rain advisory","heat":"Heat warning","frost":"Cold advisory","typhoon":"Typhoon warning"},"site":["Substation A","Office E","Server room B","Base station C","Relay station D","Harbor station F"],"area":["Xitun, Taichung","Xinyi, Taipei","Banqiao, New Taipei","Nanzi, Kaohsiung","Ren'ai, Nantou (Mt. Hehuan)","Zhongzheng, Keelung"],"sumWeek":"{0} good days for field work; avoid {1}","sumWeekAll":"Good for field work every day this week","sep":", ","frost":"Dropping to {0}° tonight; dress warm, roads may be slick","heat":"Hottest {0}:00–{1}:00; limit long outdoor work","allTy":"Strong wind and rain all day; reschedule","allRain":"Heavy rain all day; reschedule","rangeTy":"Worst wind and rain {0}:00–{1}:00; avoid","rangeRain":"Heaviest rain {0}:00–{1}:00; avoid","wet":"Rain likely {0}:00–{1}:00; avoid field work then","mid":"Rain possible after {0}:00; bring rain gear","dry":"Low chance of rain; good for field work","colon":": ","comma":", ","siteBtn":"Site: {0}, {1}","siteList":"Sites","tabs":"Period","dayList":"Today, every 2 hours","weekList":"This week","nowGrp":"{0}, now {1}, {2} degrees, high {3}, low {4}","hourItem":"{0}, {1}, {2} degrees, {3}% chance of rain","noGo":", not advised for field work","dayItem":"{0} {1}, {2} to {3} degrees, {4}% rain, {5}","ok":"good for field work","bad":"not advised for field work"},"ja":{"upd":"{0} 更新","hilo":"最高 {0}° · 最低 {1}°","day":"今日","week":"週間","now":"今","hour":"{0}時","hourA":"{0}時","today":"今日","wd":["日","月","火","水","木","金","土"],"lab":{"sun":"晴れ","pc":"晴れ時々曇り","cloud":"曇り","rain":"雨","storm":"雷雨","snow":"雪","typhoon":"台風"},"st":{"sun":"晴れ","cloud":"曇り","rain":"曇りのち大雨","heat":"晴れ、猛暑","frost":"低温、霧","typhoon":"台風、暴風と大雨"},"alert":{"rain":"大雨注意報","heat":"高温注意情報","frost":"低温注意報","typhoon":"台風警報"},"site":["変電所 A","オフィス E","サーバー室 B","基地局 C","中継局 D","港湾局 F"],"area":["台中市西屯区","台北市信義区","新北市板橋区","高雄市楠梓区","南投県仁愛郷（合歓山）","基隆市中正区"],"sumWeek":"今週の外勤適日は {0} 日、{1}は非推奨","sumWeekAll":"今週は毎日外勤に適しています","sep":"・","frost":"夜は {0}° まで下がります。防寒と路面の滑りに注意","heat":"{0}–{1}時が最も暑く、長時間の屋外作業は避けて","allTy":"終日風雨が強く、日程変更を推奨","allRain":"終日雨が強く、日程変更を推奨","rangeTy":"{0}–{1}時は風雨が最も強く、避けてください","rangeRain":"{0}–{1}時は雨が最も強く、避けてください","wet":"{0}–{1}時は降水確率が高く、外勤は避けて","mid":"{0}時以降は雨の可能性、雨具を","dry":"降水確率は低く、外勤に適しています","colon":"：","comma":"、","siteBtn":"外勤先：{0}、{1}","siteList":"外勤先","tabs":"期間","dayList":"今日の天気（2 時間ごと）","weekList":"週間天気","nowGrp":"{0}、現在 {1}、{2} 度、最高 {3} 度、最低 {4} 度","hourItem":"{0}、{1}、{2} 度、降水確率 {3}%","noGo":"、外勤非推奨","dayItem":"{0} {1}、{2}〜{3} 度、降水 {4}%、{5}","ok":"外勤に適する","bad":"外勤非推奨"},"th":{"upd":"อัปเดต {0}","hilo":"สูง {0}° · ต่ำ {1}°","day":"วันนี้","week":"สัปดาห์","now":"ตอนนี้","hour":"{0}:00","hourA":"{0}:00 น.","today":"วันนี้","wd":["อา.","จ.","อ.","พ.","พฤ.","ศ.","ส."],"lab":{"sun":"แจ่มใส","pc":"มีเมฆบางส่วน","cloud":"มีเมฆมาก","rain":"ฝนตก","storm":"พายุฝนฟ้าคะนอง","snow":"หิมะ","typhoon":"ไต้ฝุ่น"},"st":{"sun":"ท้องฟ้าแจ่มใส","cloud":"มีเมฆมาก","rain":"มีเมฆ ต่อมาฝนตกหนัก","heat":"แดดจัด อากาศร้อนจัด","frost":"อากาศหนาว มีหมอก","typhoon":"ไต้ฝุ่น ลมแรง ฝนตกหนัก"},"alert":{"rain":"เตือนฝนตกหนัก","heat":"เตือนอากาศร้อนจัด","frost":"เตือนอากาศหนาว","typhoon":"เตือนภัยไต้ฝุ่น"},"site":["สถานีไฟฟ้า A","สำนักงาน E","ห้องเซิร์ฟเวอร์ B","สถานีฐาน C","สถานีทวนสัญญาณ D","สถานีท่าเรือ F"],"area":["ซีถุน ไถจง","ซินอี้ ไทเป","ป่านเฉียว นิวไทเป","หนานจื่อ เกาสง","เหรินอ้าย หนานโถว (เขาเหอฮวน)","จงเจิ้ง จีหลง"],"sumWeek":"เหมาะออกภาคสนาม {0} วัน ไม่แนะนำ {1}","sumWeekAll":"สัปดาห์นี้เหมาะออกภาคสนามทุกวัน","sep":", ","frost":"คืนนี้ลดลงถึง {0}° แต่งกายให้อบอุ่น ระวังถนนลื่น","heat":"ร้อนที่สุด {0}:00–{1}:00 เลี่ยงงานกลางแจ้งนาน ๆ","allTy":"ลมและฝนแรงทั้งวัน ควรเลื่อนนัด","allRain":"ฝนตกหนักทั้งวัน ควรเลื่อนนัด","rangeTy":"ลมฝนแรงที่สุด {0}:00–{1}:00 ควรหลีกเลี่ยง","rangeRain":"ฝนหนักที่สุด {0}:00–{1}:00 ควรหลีกเลี่ยง","wet":"โอกาสฝนสูง {0}:00–{1}:00 เลี่ยงงานภาคสนาม","mid":"อาจมีฝนหลัง {0}:00 พกอุปกรณ์กันฝน","dry":"โอกาสฝนต่ำ เหมาะออกภาคสนาม","colon":": ","comma":", ","siteBtn":"สถานที่: {0}, {1}","siteList":"สถานที่","tabs":"ช่วงเวลา","dayList":"วันนี้ ทุก 2 ชั่วโมง","weekList":"สัปดาห์นี้","nowGrp":"{0}, ตอนนี้ {1}, {2} องศา, สูงสุด {3} ต่ำสุด {4}","hourItem":"{0}, {1}, {2} องศา, โอกาสฝน {3}%","noGo":", ไม่แนะนำออกภาคสนาม","dayItem":"{0} {1}, {2} ถึง {3} องศา, ฝน {4}%, {5}","ok":"เหมาะออกภาคสนาม","bad":"ไม่แนะนำออกภาคสนาม"},"de":{"upd":"Aktualisiert {0}","hilo":"H {0}° · T {1}°","day":"Heute","week":"Woche","now":"Jetzt","hour":"{0} Uhr","hourA":"{0} Uhr","today":"Heute","wd":["So","Mo","Di","Mi","Do","Fr","Sa"],"lab":{"sun":"Sonnig","pc":"Teils bewölkt","cloud":"Bewölkt","rain":"Regen","storm":"Gewitter","snow":"Schnee","typhoon":"Taifun"},"st":{"sun":"Sonnig","cloud":"Bewölkt","rain":"Bewölkt, später Starkregen","heat":"Sonnig und heiß","frost":"Kalt und neblig","typhoon":"Taifun, Sturm und Starkregen"},"alert":{"rain":"Starkregenwarnung","heat":"Hitzewarnung","frost":"Kältewarnung","typhoon":"Taifunwarnung"},"site":["Umspannwerk A","Büro E","Serverraum B","Basisstation C","Relaisstation D","Hafenstation F"],"area":["Xitun, Taichung","Xinyi, Taipeh","Banqiao, Neu-Taipeh","Nanzi, Kaohsiung","Ren’ai, Nantou (Hehuan-Berg)","Zhongzheng, Keelung"],"sumWeek":"{0} Tage geeignet; nicht empfohlen: {1}","sumWeekAll":"Diese Woche jeden Tag für Außeneinsätze geeignet","sep":", ","frost":"Nachts bis {0}°; warm anziehen, Glättegefahr","heat":"Am heißesten {0}–{1} Uhr; lange Arbeit im Freien meiden","allTy":"Ganztägig Sturm und Regen; Termin verschieben","allRain":"Ganztägig Starkregen; Termin verschieben","rangeTy":"Stärkster Sturm {0}–{1} Uhr; meiden","rangeRain":"Stärkster Regen {0}–{1} Uhr; meiden","wet":"Regen wahrscheinlich {0}–{1} Uhr; Einsätze meiden","mid":"Ab {0} Uhr Regen möglich; Regenschutz mitnehmen","dry":"Kaum Regen; gut für Außeneinsätze","colon":": ","comma":", ","siteBtn":"Einsatzort: {0}, {1}","siteList":"Einsatzorte","tabs":"Zeitraum","dayList":"Heute, alle 2 Stunden","weekList":"Diese Woche","nowGrp":"{0}, jetzt {1}, {2} Grad, Höchstwert {3}, Tiefstwert {4}","hourItem":"{0}, {1}, {2} Grad, Regenwahrscheinlichkeit {3}%","noGo":", für Außeneinsätze nicht empfohlen","dayItem":"{0} {1}, {2} bis {3} Grad, Regen {4}%, {5}","ok":"für Außeneinsätze geeignet","bad":"für Außeneinsätze nicht empfohlen"}};
  const wxLang = () => { if (window.__wallLang) return window.__wallLang; try { return localStorage.getItem('wall-lang') || 'zh'; } catch (e) { return 'zh'; } };
  const wt = (k, ...a) => { const D = WXT[wxLang()] || WXT.zh; let v = D[k] ?? WXT.zh[k]; return typeof v === 'string' ? v.replace(/\{(\d)\}/g, (_, n) => a[+n]) : v; };
  const wxN = (L, key) => wt(key)[WX_LOCS.indexOf(L)];   // 地點名稱、地區
  const wxDayName = (d) => d === '今天' ? wt('today') : wt('wd')['日一二三四五六'.indexOf(d.slice(-1))];
  const wxSt = (L) => wt('st')[L.fx], wxAl = (L) => wt('alert')[L.fx];
  // fx：天氣窗景象；days：一週 [星期, 圖示, 高, 低, 適合外勤, 降雨 %]
  const WX_LOCS = [
    { site: '變電站 A', area: '台中市西屯區', k: 'sun', st: '晴', t: 28, hi: 31, lo: 22, feel: 30, pop: 10, wind: 2, fx: 'sun',
      days: [['今天', 'sun', 31, 22, 1, 10], ['週五', 'pc', 30, 22, 1, 20], ['週六', 'cloud', 29, 21, 1, 30], ['週日', 'rain', 26, 20, 0, 70], ['週一', 'pc', 28, 21, 1, 20], ['週二', 'sun', 30, 22, 1, 10], ['週三', 'sun', 31, 23, 1, 10]] },
    { site: '辦公室 E', area: '台北市信義區', k: 'cloud', st: '多雲', t: 25, hi: 27, lo: 21, feel: 26, pop: 20, wind: 3, fx: 'cloud',
      days: [['今天', 'cloud', 27, 21, 1, 20], ['週五', 'pc', 28, 22, 1, 20], ['週六', 'rain', 25, 21, 0, 70], ['週日', 'cloud', 26, 21, 1, 30], ['週一', 'sun', 29, 22, 1, 10], ['週二', 'pc', 28, 22, 1, 20], ['週三', 'cloud', 27, 21, 1, 30]] },
    { site: '機房 B', area: '新北市板橋區', k: 'rain', st: '多雲轉豪雨', t: 24, hi: 26, lo: 21, feel: 26, pop: 80, wind: 4, fx: 'rain', alert: ['warn', '豪雨特報'],
      days: [['今天', 'rain', 26, 21, 0, 80], ['週五', 'rain', 25, 20, 0, 70], ['週六', 'cloud', 26, 21, 1, 40], ['週日', 'pc', 28, 22, 1, 20], ['週一', 'sun', 30, 23, 1, 10], ['週二', 'sun', 30, 23, 1, 10], ['週三', 'pc', 29, 22, 1, 20]] },
    { site: '基地台 C', area: '高雄市楠梓區', k: 'sun', st: '晴，炎熱', t: 36, hi: 37, lo: 28, feel: 41, pop: 0, wind: 1, fx: 'heat', alert: ['warn', '高溫警示'],
      days: [['今天', 'sun', 37, 28, 0, 0], ['週五', 'sun', 36, 28, 0, 0], ['週六', 'pc', 34, 27, 1, 10], ['週日', 'storm', 32, 26, 0, 60], ['週一', 'pc', 33, 27, 1, 20], ['週二', 'sun', 35, 27, 0, 0], ['週三', 'pc', 34, 27, 1, 10]] },
    { site: '中繼站 D', area: '南投縣仁愛鄉（合歡山）', k: 'cloud', st: '低溫，有霧', t: 4, hi: 9, lo: 1, feel: 0, pop: 20, wind: 5, fx: 'frost', alert: ['warn', '低溫特報'],
      days: [['今天', 'cloud', 9, 1, 1, 20], ['週五', 'cloud', 6, -1, 0, 60], ['週六', 'cloud', 8, 0, 1, 20], ['週日', 'sun', 11, 2, 1, 0], ['週一', 'pc', 10, 2, 1, 10], ['週二', 'cloud', 8, 1, 1, 30], ['週三', 'cloud', 5, -2, 0, 70]] },
    { site: '港區站 F', area: '基隆市中正區', k: 'typhoon', st: '颱風，強風豪雨', t: 23, hi: 25, lo: 22, feel: 22, pop: 100, wind: 12, fx: 'typhoon', alert: ['danger', '颱風警報'],
      days: [['今天', 'typhoon', 25, 22, 0, 100], ['週五', 'typhoon', 25, 22, 0, 100], ['週六', 'rain', 27, 23, 0, 80], ['週日', 'cloud', 28, 23, 1, 30], ['週一', 'sun', 30, 24, 1, 10], ['週二', 'sun', 31, 24, 1, 0], ['週三', 'pc', 30, 24, 1, 20]] },
  ];
  const wxSite = (L, btn) => btn
    ? `<div class="wx-pick"><button type="button" class="wx-site" aria-haspopup="listbox" aria-expanded="false" aria-label="${wt('siteBtn', wxN(L, 'site'), wxN(L, 'area'))}">${WX_PIN}<span>${wxN(L, 'site')}</span><small>${wxN(L, 'area')}</small>${WX_DOWN}</button>
        <div class="wx-menu" role="listbox" aria-label="${wt('siteList')}" hidden>${WX_LOCS.map((x, i) => `<button type="button" role="option" data-i="${i}" aria-selected="${x === L}">${wxIcon(x.k)}<span>${wxN(x, 'site')}</span><small>${wxN(x, 'area')}</small></button>`).join('')}</div></div>`
    : `<span class="wx-site">${WX_PIN}<span>${wxN(L, 'site')}</span><small>${wxN(L, 'area')}</small></span>`;
  const wxLab = (k) => wt('lab')[k];
  const WX_WIN = '<div class="wx-win" aria-hidden="true"><div class="wx-glass"><i class="wx-shade"><b></b></i></div></div>';
  // 當日 8–20 時的降雨機率（依天氣）；溫度用當天高低溫做出 13 時左右最高的曲線
  const WX_POP = { sun: [0, 0, 5, 10, 10, 10, 5, 5, 0, 0, 0, 0, 0], cloud: [10, 10, 20, 20, 30, 30, 20, 20, 20, 10, 10, 10, 10], rain: [20, 30, 30, 40, 50, 60, 80, 90, 90, 80, 70, 40, 30],
    heat: [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 0, 0, 0], frost: [20, 20, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20], typhoon: [90, 90, 100, 100, 100, 100, 100, 100, 100, 100, 90, 90, 80] };
  const WX_NOW = 0;   // 當日從「現在」（10 時）開始，已過去的時段不顯示
  const wxHours = (L) => Array.from({ length: 15 }, (_, i) => WX_POP[L.fx][Math.min(i, WX_POP[L.fx].length - 1)]).map((p, i) => {
    const t = Math.round(L.lo + (L.hi - L.lo) * Math.max(0, Math.sin(Math.PI * (i + 3) / 14)));
    const k = L.fx === 'typhoon' ? 'typhoon' : p >= 60 ? 'rain' : p >= 30 ? 'cloud' : L.fx === 'frost' ? 'cloud' : L.k === 'sun' ? 'sun' : 'pc';
    return [8 + i, k, t, p];
  }).filter((_, i) => i >= 2 && i % 2 === 0);
  // 當週：每天早／午／晚 [溫度, 降雨 %]
  const wxPeriods = (L) => L.days.flatMap(([, , hi, lo, , p]) => [[Math.round(lo + (hi - lo) * .35), Math.round(p * .8)], [hi, p], [Math.round(lo + (hi - lo) * .4), Math.min(100, Math.round(p * 1.1))]]);
  // 警示的影響時段：從當日資料推算一句話（滑過標籤顯示、也給螢幕閱讀器）
  const wxAlertNote = (L) => {
    if (!L.alert) return '';
    const H = wxHours(L), wet = H.filter((x) => x[3] >= 60), hot = H.filter((x) => x[2] >= L.hi - 1);
    const ty = L.fx === 'typhoon';
    if (L.fx === 'frost') return wt('frost', L.lo);
    if (L.fx === 'heat' && hot.length) return wt('heat', hot[0][0], hot[hot.length - 1][0] + 2);
    if (wet.length === H.length) return wt(ty ? 'allTy' : 'allRain');
    if (wet.length) return wt(ty ? 'rangeTy' : 'rangeRain', wet[0][0], wet[wet.length - 1][0] + 2);
    return '';
  };
  const wxNow = (L) => `<div class="wx-now" role="group" aria-label="${wt('nowGrp', wxN(L, 'site') + (L.alert ? wt('comma') + wxAl(L) + wt('colon') + wxAlertNote(L) : ''), wxSt(L), L.t, L.hi, L.lo)}">${wxIcon(L.k)}<b class="num" aria-hidden="true">${L.t}</b><span aria-hidden="true">°C</span>
      <div class="wx-ns" aria-hidden="true">${L.alert ? `<span class="wx-tag" data-lv="${L.alert[0]}">${wxAl(L)}</span>` : ""}<b>${wxSt(L)}</b><span>${wt('hilo', L.hi, L.lo)}</span></div></div>`;
  // 溫度色階（參考 iOS 天氣）：冷＝圖表藍、舒適＝成功綠、偏熱＝警示、炎熱＝危險；沿用主題語意色
  const WX_TS = [[6, 'var(--c1)'], [17, 'var(--success)'], [25, 'var(--warn)'], [33, 'var(--danger)']];
  const wxTC = (t) => {
    if (t <= WX_TS[0][0]) return WX_TS[0][1];
    for (let i = 1; i < WX_TS.length; i++) if (t <= WX_TS[i][0]) return `color-mix(in oklab, ${WX_TS[i][1]} ${Math.round((t - WX_TS[i - 1][0]) / (WX_TS[i][0] - WX_TS[i - 1][0]) * 100)}%, ${WX_TS[i - 1][1]})`;
    return WX_TS[WX_TS.length - 1][1];
  };
  // 降雨 %：低於 30% 不顯示（減少雜訊），60% 以上加粗
  const wxRain = (p) => p >= 30 ? `<small class="wx-rp${p >= 60 ? ' hi' : ''}">${p}%</small>` : '<small class="wx-rp"></small>';
  // 圖表上方的一句摘要：直接回答「能不能出、什麼時候出」
  const wxSum = (L, view) => {
    if (view === 'week') { const bad = L.days.filter((d) => !d[4]).map((d) => wxDayName(d[0])); return bad.length ? wt('sumWeek', 7 - bad.length, bad.join(wt('sep'))) : wt('sumWeekAll'); }
    if (L.alert && wxAlertNote(L)) return wxAlertNote(L);
    const H = wxHours(L), wet = H.filter((x) => x[3] >= 60), mid = H.filter((x) => x[3] >= 30);
    if (wet.length) return wt('wet', wet[0][0], wet[wet.length - 1][0] + 2);
    if (mid.length) return wt('mid', mid[0][0]);
    return wt('dry');
  };
  const wxDay = (L) => {
    const H = wxHours(L), T7 = H.map((x) => x[2]), lo = Math.min(...T7), hi = Math.max(...T7);
    const ty = (t) => 14 + (1 - (t - lo) / Math.max(1, hi - lo)) * 28, X = (i) => i * 10 + 5;   /* 拿掉降雨柱後，折線用到 14–42 */
    const line = H.map(([, , t], i) => `${i ? 'L' : 'M'}${X(i)} ${ty(t).toFixed(1)}`).join(' ');
    const id = 'wxd' + (++wxGid);
    const stops = H.map(([, , t], i) => `<stop offset="${(i / 6).toFixed(3)}" style="stop-color:${wxTC(t)}"/>`).join('');
    const pos = (i, y) => `left:${((i + .5) / 7 * 100).toFixed(2)}%;top:${(y / 60 * 100).toFixed(1)}%`;
    const lab = (h, i) => i === WX_NOW ? wt('now') : wt('hourA', h);
    return `<div class="wx-dc"><i class="wx-nowcol" style="--n:${WX_NOW}" aria-hidden="true"></i>
      <div class="wx-dt" aria-hidden="true">${H.map(([h, k, , p], i) => `<span>${wxIcon(k)}${wxRain(p)}</span>`).join('')}</div>
      <div class="wx-plot">
        <svg viewBox="0 0 70 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="65" y2="0">${stops}</linearGradient></defs><path fill="url(#${id})" fill-opacity=".14" d="${line} L65 58 L5 58 Z"/><path class="tl" stroke="url(#${id})" d="${line}"/></svg>
        ${H.map(([h, k, t], i) => `<b class="wx-pv" style="${pos(i, ty(t))};--k:${i}">${t}°</b><i class="wx-dot" style="${pos(i, ty(t))};--k:${i};background:${wxTC(t)}"></i>`).join('')}
      </div>
      <div class="wx-days" role="list" aria-label="${wt('dayList')}">${H.map(([h, k, t, p], i) => `<span role="listitem" class="${p >= 60 ? 'no' : ''}" aria-label="${wt('hourItem', lab(h, i), wxLab(k), t, p)}${p >= 60 ? wt('noGo') : ''}">${i === WX_NOW ? wt('now') : wt('hour', h)}</span>`).join('')}</div></div>`;   /* 時間放最下方，跟當週的日期列對齊 */
  };
  let wxGid = 0;
  // 當週（參考 iOS 天氣 10 天預報）：每天一根直立的溫度範圍條，7 天共用同一把尺；條的顏色依溫度由低到高；今天標出現在溫度
  const wxWeek = (L) => {
    const D7 = L.days, lo = Math.min(...D7.map((d) => d[3])), hi = Math.max(...D7.map((d) => d[2])), f = (t) => ((t - lo) / Math.max(1, hi - lo)).toFixed(3);
    return `<div class="wx-wc">
      <div class="wx-rg" role="list" aria-label="${wt('weekList')}">${D7.map(([d, k, h, l, ok, p], i) => `<div class="wx-rc" role="listitem" style="--k:${i}" aria-label="${wt('dayItem', wxDayName(d), wxLab(k), l, h, p, wt(ok ? 'ok' : 'bad'))}"><span class="wx-ri" aria-hidden="true">${wxIcon(k)}${wxRain(p)}</span><b>${h}°</b><i class="wx-rb" aria-hidden="true"><i class="wx-rf" style="--a:${f(l)};--b:${f(h)};--tl:${wxTC(l)};--th:${wxTC(h)}"></i>${i === 0 ? `<i class="wx-rn" style="--y:${f(Math.min(h, Math.max(l, L.t)))}"></i>` : ''}</i><small>${l}°</small></div>`).join('')}</div>
      <div class="wx-days" aria-hidden="true">${D7.map(([d, , , , ok]) => `<span class="${ok ? 'ok' : ''}">${wxDayName(d)}</span>`).join('')}</div></div>`;
  };
  const wxTabs = (view) => `<div class="wx-tabs" role="tablist" aria-label="${wt('tabs')}">${[['day', wt('day')], ['week', wt('week')]].map(([v, n]) => `<button type="button" role="tab" data-v="${v}" aria-selected="${v === view}">${n}</button>`).join('')}</div>`;
  // 整個元件：地點＋當日／當週切換、現在天氣、當日逐時或當週圖表、車窗；win＝false 時不放車窗；btn＝地點可點（展示牆卡片）
  const WX = (L, { view = 'day', win = true, btn = false } = {}) => `<div class="wx"><div class="wx-top">${wxSite(L, btn)}<small class="wx-upd">${wt('upd', '10:00')}</small></div>${wxNow(L)}${wxTabs(view)}<p class="wx-sum">${wxSum(L, view)}</p><div class="wx-pane" role="tabpanel">${view === 'week' ? wxWeek(L) : wxDay(L)}</div>${win ? WX_WIN : ''}</div>`;

  /* 天氣窗（WebGL，高鐵車窗）：窗外是真實風景照（台東稻田／合歡山）依天氣調色、慢慢捲動，天氣效果疊在前景；溫度右側的空白處畫一片窗外景象，不疊在任何文字上；窗外遠山、樹叢田野、電線桿分層往左捲動（視差），整片景色明顯上下晃動、輕微傾斜、偶爾顛一下（颱風加倍）
     · 天空漸層（深色模式偏夜色）＋三層噪聲雲（用上下取樣差做出受光面與陰影、各層速度不同）＋太陽光暈、光芒與鏡頭光斑
     · 雨：背景斜雨絲＋玻璃上的水珠（真的折射窗內景象、帶高光）、大水珠下滑留下較清楚的水痕、玻璃起霧
     · 高溫：強光＋熱浪扭曲窗內景象（越下方越強）＋上升的暖色顆粒　· 低溫：飄雪＋窗框長出樹枝狀霜花與閃光
     · 多雲：雲量多、太陽偶爾從雲縫透出　· 颱風：雲層螺旋旋轉、強風斜雨、被風捲過的樹葉、水珠被吹斜
     示範沒暫停、卡片在畫面內才畫；減少動態時停在靜止畫面 */
  const WXWIN_FS = `precision highp float;
uniform vec2 R;uniform float T,MODE,A,DK,G,DPR,PI,VL,VA,RR;uniform sampler2D P0,P1,V;uniform vec2 PL,IA;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return s;}
float sdRR(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
bool is(float m){return abs(MODE-m)<.5;}
float wet(){return is(2.)||is(5.)?1.:0.;}
float L3(vec3 c){return dot(c,vec3(.3,.55,.15));}
/* 真實風景照（PI：0＝台東稻田、1＝合歡山）：取照片上半～中段；照片還沒載入時用天空漸層 */
vec3 photo(vec2 t){
  t=clamp(t,vec2(.001),vec2(.999));
  if(PI<.5)return PL.x>.5?texture2D(P0,t).rgb:mix(vec3(.82,.86,.9),vec3(.55,.62,.4),step(.3,t.y));
  return PL.y>.5?texture2D(P1,t).rgb:mix(vec3(.7,.72,.76),vec3(.32,.42,.28),step(.3,t.y));
}
/* 依天氣調色：晴＝暖、飽和、把陰天的白天空換成藍天；多雲＝略灰冷；雨＝灰暗偏藍；高溫＝暖橘泛白；低溫＝冷藍、亮處泛白；颱風＝很暗、去飽和 */
vec3 grade(vec3 c,float vy){
  float l=L3(c);vec3 g=c;
  float skyM=smoothstep(.62,.86,l)*smoothstep(.5,.15,vy);
  if(is(0.)){g=mix(vec3(l),c,1.18)*vec3(1.04,1.02,.96);g=mix(g,mix(vec3(.36,.6,.93),vec3(.74,.86,.97),vy*2.2),skyM*.85);}
  if(is(1.)){g=mix(vec3(l),c,.78)*vec3(.96,.98,1.03);}
  if(is(2.)){g=mix(vec3(l),c,.55)*vec3(.74,.79,.88);}
  if(is(3.)){g=mix(vec3(l),c,.95)*vec3(1.07,.97,.84);g=mix(g,vec3(.98,.88,.72),skyM*.35);}   /* 暖色但不泛白，保留田野細節 */
  if(is(4.)){g=mix(vec3(l),c,.6)*vec3(.88,.95,1.04)+.03;}   /* 低溫：冷色、略降飽和 */
  if(is(5.)){g=mix(vec3(l),c,.4)*vec3(.58,.62,.68);}
  return g;
}
vec3 scene2(vec3 col,vec2 uv,float asp);
vec3 scene(vec2 p){
  vec2 S=R/DPR;float asp=S.x/S.y;
  vec2 uv=p/S.y;
  if(is(3.)){float k=smoothstep(.2,.9,uv.y),hz=exp(-pow((uv.y-.42)/.08,2.));   /* 熱浪：越往下越強；地平線一帶海市蜃樓般抖動 */
    uv.x+=(sin(uv.y*64.+T*9.)*.007+sin(uv.y*23.-T*5.)*.005+vn(vec2(uv.x*20.,uv.y*40.-T*3.))*.006)*k+sin(uv.x*30.+T*11.)*.004*hz;
    uv.y+=(sin(uv.x*38.+T*6.)*.004+vn(vec2(uv.x*14.+T,uv.y*30.-T*4.))*.006)*k;}
  if(VL>.5){   /* 海景影片（正面固定鏡頭）：放大 1.35 倍留出可平移的寬度，依深度分層往左捲動，補回列車前進感 */
    float zm=max(1.,asp/VA)*1.35,w=asp/(VA*zm),span=1.-w,a0=.15*span;
    float v=.43+(uv.y-.5)/zm,x0=uv.x/asp*w;
    float spd=mix(.004,.03,smoothstep(.42,.95,v));   /* 遠山（地平線以上）同速很慢，近處海面越往下越快 */
    float ph=fract(T*spd/(span-a0)+.2);   /* 每列各自循環，最後 15% 與下一圈開頭交叉淡化 */
    vec3 cA=texture2D(V,clamp(vec2(a0+ph*(span-a0)+x0,v),vec2(.002),vec2(.998))).rgb,cB=texture2D(V,clamp(vec2(a0+(ph-1.)*(span-a0)+x0,v),vec2(.002),vec2(.998))).rgb;
    vec3 c=mix(cA,cB,smoothstep(.85,1.,ph));
    c=clamp((c-.07)*1.3,0.,1.);c=mix(vec3(L3(c)),c,is(0.)||is(1.)?1.5:1.75);   /* 原片是陰天、偏灰霧：拉開對比、大幅提高飽和；色溫維持中性 */
    return scene2(grade(c,v),uv,asp);
  }
  float ia=PI<.5?IA.x:IA.y,zh=1.65;   /* 窗內只取照片上半～中段：天空、地平線、近處田野都看得到 */
  float v=(uv.y+.03)/zh,lx=uv.x/(zh*ia),vw=asp/(zh*ia),span=max(.05,1.-vw),a0=.15*span;
  /* 視差：每一列的捲動速度依深度——地平線（v≈.3）以上幾乎不動，越往下（越近）越快 */
  float spd=mix(.0035,.03,smoothstep(.43,.66,v));   /* 樹叢以上同速（不會被拉斜），更近的田野才加速 */
  /* 接縫：每列各自循環；最後 15% 與下一圈開頭交叉淡化 */
  float ph=fract(T*spd/(span-a0)+.13);
  vec3 cA=photo(vec2(a0+ph*(span-a0)+lx,v)),cB=photo(vec2(a0+(ph-1.)*(span-a0)+lx,v));
  return scene2(grade(mix(cA,cB,smoothstep(.85,1.,ph)),v),uv,asp);
}
vec3 scene2(vec3 col,vec2 uv,float asp){
  /* 太陽光暈（晴、高溫；多雲、低溫很淡） */
  float sun=is(0.)?1.:is(1.)?0.:is(3.)?1.:is(4.)?.12:0.;
  if(sun>0.){vec2 sp=vec2(asp*.78,.16);float sd=length(uv-sp);vec3 sc=is(3.)?vec3(1.,.85,.6):vec3(1.,.96,.84);
    col+=sc*(smoothstep(.06,.048,sd)*.85+exp(-sd*9.)*.45+exp(-sd*2.6)*.18)*sun;
    col+=sc*pow(.5+.5*sin(atan(uv.y-sp.y,uv.x-sp.x)*12.+T*.2),12.)*exp(-sd*4.)*.12*sun;}
  /* 前景天氣：斜雨／颱風雨（雨絲較粗、較亮） */
  if(wet()>.5){float sl=is(5.)?-1.2:-.55,spd=is(5.)?3.4:2.4;vec2 q=vec2(uv.x+uv.y*sl,uv.y);
    float ln=q.x*70.,id=floor(ln),fx=fract(ln),o=h(vec2(id,1.)),yy=fract(q.y*1.1+T*spd*(.8+o*.6)+o*10.);
    col=mix(col,vec3(.92,.95,1.),smoothstep(0.,.04,fx)*smoothstep(.24,.12,fx)*smoothstep(.3,0.,yy)*step(.4,h(vec2(id,2.)))*.7);}
  if(is(4.)){   /* 冷天霧氣：兩層噪聲霧緩慢往左飄，地平線附近最濃、上下漸淡 */
    float band=exp(-pow((uv.y-.42)/.22,2.)),fo=0.;
    for(int L=0;L<2;L++){float fl=float(L);fo+=smoothstep(.35,.85,fbm(vec2(uv.x*(1.6+fl)+T*(.025+fl*.02)+fl*5.,uv.y*(4.+fl*2.)-T*.01)))*(.6-fl*.15);}
    col=mix(col,DK>.5?vec3(.42,.47,.55):vec3(.86,.9,.94),clamp(.22+band*.35+fo*band*.6,0.,.82));
  }
  if(is(3.)){   /* 灼熱：整體偏暖、亮部泛橘白，太陽周圍大片橘紅眩光，地面上方一層熱霧 */
    vec2 sp2=vec2(asp*.78,.16);float sd2=length(uv-sp2);
    col=mix(col,col*vec3(1.12,.9,.68),.35);
    col+=vec3(1.,.5,.15)*exp(-sd2*2.2)*.3+vec3(1.,.85,.55)*exp(-sd2*6.)*.25;
    col=mix(col,vec3(1.,.82,.6),smoothstep(.35,.75,uv.y)*.12*(.6+.4*sin(T*1.5+uv.x*6.)));
  }
  if(DK>.5)col=col*vec3(.34,.38,.52)+vec3(.012,.018,.045);   /* 深色：夜色 */
  return col;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/DPR,S=R/DPR;
  vec3 col=scene(p);
  float rr=min(RR,min(S.x,S.y)*.5),dw=sdRR(p-S*.5,S*.5,rr);   /* 窗形：圓角方形（同 CSS） */
  if(wet()>.5){   /* 車窗水珠：被風往後（往左）吹成斜向水痕，水珠折射窗外景象 */
    vec2 off=vec2(0.);float m=0.;vec2 g=floor(p/10.);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 cc=g+vec2(float(i),float(j));float r1=h(cc),r2=h(cc+7.3),r3=h(cc+3.1);
      if(r3<.42*G){vec2 c=(cc+.2+.6*vec2(r1,r2))*10.;float r=1.+2.3*r1*r1;vec2 v=(p-c)/r;float d=dot(v,v);if(d<1.){off=v*r;m=max(m,smoothstep(1.,.7,d));}}}
    vec2 dir=normalize(vec2(-1.,is(5.)?.25:.45));float cw=14.;
    vec2 rp=vec2(dot(p,vec2(-dir.y,dir.x)),dot(p,dir));float id=floor(rp.x/cw),rc=h(vec2(id,4.1));
    if(rc<.55){float sp=(50.+60.*h(vec2(id,8.2)))*(is(5.)?1.8:1.),L=S.x+S.y+60.,ss=mod(T*sp+rc*900.,L)-30.,ax=id*cw+cw*.5,r=2.4+1.6*h(vec2(id,2.2));
      vec2 v=vec2(rp.x-ax,rp.y-ss)/vec2(r,r*1.25);float d=dot(v,v);if(d<1.){off=vec2(v.x*dir.y,v.y)*r*1.3;m=max(m,smoothstep(1.,.7,d));}
      col=mix(col,col*1.1+.03,step(rp.y,ss)*exp(-(ss-rp.y)/36.)*exp(-pow((rp.x-ax)/1.1,2.))*.6);}
    col=mix(col,DK>.5?vec3(.18,.22,.28):vec3(.84,.88,.92),.12);
    if(m>0.){vec3 rc2=scene(p-off*2.4);vec3 n=normalize(vec3(off/3.5,1.));float hl=pow(max(dot(n,normalize(vec3(-.4,-.6,.7))),0.),22.);col=mix(col,rc2*1.04+hl*.7,m);col*=1.-m*smoothstep(.55,1.,length(off)/3.5)*.25;}
  }
  if(is(4.)){   /* 少許結霜：窗角與窗緣 */
    float e=-dw,n=fbm(p*.045),grow=G*(14.4+20.8*fbm(p*.012+2.));   /* 窗緣一圈霜，角落最厚（範圍再縮 20%） */
    float reg=max(smoothstep(grow,grow-11.,e-n*13.),smoothstep(G*56.,G*56.-21.,length(min(p,S-p))-n*22.));
    vec2 fp=p+vec2(fbm(p*.08),fbm(p*.08+3.))*10.;   /* 冰晶紋：較大的羽狀枝晶＋細紋 */
    float a1=pow(abs(sin((fp.x+fp.y)*.26+n*9.)),8.),a2=pow(abs(sin((fp.x-fp.y)*.23+n*8.)),8.),a3=pow(abs(sin(fp.y*.32+n*6.)),10.),a4=pow(abs(sin((fp.x+fp.y)*.9+n*4.)),18.)*.6;
    float spk=step(.97,h(floor(p/4.)))*smoothstep(.35,0.,length(fract(p/4.)-.5))*(.5+.5*sin(T*5.+h(floor(p/4.)+2.)*40.));
    col=mix(col,DK>.5?vec3(.75,.86,.98):vec3(.96,.99,1.),reg*(.348*(.3+.7*max(max(a1,a2),max(a3,a4)))+.132)*(DK>.5?.25:1.));col+=spk*reg*.36*(DK>.5?.3:1.);   /* 深色：結霜再淡一半 */   /* 不透明度降 40% */
    col=mix(col,DK>.5?vec3(.5,.56,.64):vec3(.9,.93,.96),smoothstep(-22.,0.,dw)*(DK>.5?.12:.3));   /* 玻璃邊緣起霧（深色較淡） */
  }
  if(dw>-9.&&!is(4.)){float k=smoothstep(-9.,0.,dw);vec2 nrm=normalize(p-S*.5);col.r=mix(col.r,scene(p-nrm*k*3.).r,k*.8);col.b=mix(col.b,scene(p+nrm*k*3.).b,k*.8);}   /* 玻璃厚度：窗緣色散 */
  if(is(3.))col+=vec3(1.,.42,.12)*smoothstep(-30.,0.,dw)*(.16+.05*sin(T*2.));   /* 高溫：窗緣灼熱光暈 */
  col+=vec3(1.)*smoothstep(-3.,-1.2,dw)*smoothstep(0.,-1.2,dw)*.25*smoothstep(.2,-.6,(p.x+p.y)/(S.x+S.y)-.5);   /* 密封條內緣高光（左上） */
  gl_FragColor=vec4(col*A,A);
}`;
  function wxWin() {
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('wxWin shader', gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, WXWIN_FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const k of ['R', 'T', 'MODE', 'A', 'DK', 'G', 'DPR', 'PI', 'P0', 'P1', 'PL', 'IA', 'V', 'VL', 'VA', 'RR']) U[k] = gl.getUniformLocation(pr, k);
    const PL = [0, 0], IA = [1.5, 1.5];   // 舊的風景照路徑（已不載入照片，只剩影片載入前的漸層）
    gl.uniform1i(U.P0, 0); gl.uniform1i(U.P1, 1);
    // 海報：影片第一格，先放進影片貼圖（單元 2），影片畫格到了再覆蓋
    { const src = window.LAB_ASSETS?.wxPoster;
      if (src) { const im = new Image(); im.onload = () => {
        if (gl.isContextLost() || VL) return;
        gl.activeTexture(gl.TEXTURE2); vtx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, vtx);
        for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); VL = 1; VA = im.naturalWidth / im.naturalHeight; dirty = true;
      }; im.src = src; } }
    // 行車影片：data URI 轉 Blob URL，看得到車窗才播放；每一個新畫格上傳成貼圖（單元 2）
    let vid = null, vtx = null, vt = -1, VL = 0, VA = 432 / 470;
    gl.uniform1i(U.V, 2);
    const vsrc = window.LAB_ASSETS?.wxVid;
    if (vsrc) {
      vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto';
      fetch(vsrc).then((r) => r.blob()).then((b) => { vid.src = URL.createObjectURL(b); }).catch(() => {});
      vid.addEventListener('loadeddata', () => { VA = vid.videoWidth / vid.videoHeight || VA; dirty = true; });
    }
    const vUp = () => {
      if (!vid || vid.readyState < 2 || vid.currentTime === vt) return;
      vt = vid.currentTime; gl.activeTexture(gl.TEXTURE2);
      if (!vtx) { vtx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, vtx); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); }
      else gl.bindTexture(gl.TEXTURE_2D, vtx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid); VL = 1; dirty = true;
    };
    let DPR = 1, vis = false, t = 7, last = 0, mode = 'sun', next = 'sun', a = 0, g = 0, raf = 0, dirty = true;
    let RRpx = 30;   // 玻璃圓角（CSS px），跟著外觀設定
    const rad = () => { const g = cv.closest('.wx-glass'); if (g) RRpx = parseFloat(getComputedStyle(g).borderTopLeftRadius) || 0; dirty = true; };
    const size = () => { rad(); DPR = Math.max(2, Math.min(3, devicePixelRatio || 1));   // 窗很小：至少 2 倍解析度，景象才細緻
      const w = cv.clientWidth, hh = cv.clientHeight; if (!w || !hh) return; cv.width = Math.round(w * DPR); cv.height = Math.round(hh * DPR); dirty = true; };
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }, { rootMargin: '60px' }).observe(cv);
    const still = () => document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now) {
      raf = 0;
      if (!vis || gl.isContextLost() || !cv.width) { if (vis) raf = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min(50, now - last) : 16; last = now;
      const run = !(paused() || hush() || held.has('c-wx')) && !still();
      const k = 1 / Math.max(.25, ANIM() || 1);
      // 換景象：先淡出、換模式、再淡入；水珠、霜慢慢長出（減少動態時直接到位）
      if (next !== mode) { a = still() ? 0 : Math.max(0, a - dt / 220); if (a === 0) { mode = next; g = still() ? 1 : 0; } } else a = still() ? 1 : Math.min(1, a + dt / 380);
      if (run) { t += dt / 1000 * k; g = Math.min(1, g + dt / 2400 * k); dirty = true; }
      if (vid) { const want = run && vis; if (want && vid.paused && vid.src) { vid.playbackRate = Math.min(4, k * .8); vid.play().catch(() => {}); } else if (!want && !vid.paused) vid.pause(); vUp(); }
      if (dirty || a < 1) {
        const de = document.documentElement, dk = de.dataset.theme ? de.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.MODE, WX_FX[mode]); gl.uniform1f(U.A, a); gl.uniform1f(U.DK, dk ? 1 : 0); gl.uniform1f(U.G, g); gl.uniform1f(U.DPR, DPR); gl.uniform1f(U.PI, WX_PHOTO[mode]); gl.uniform2f(U.PL, PL[0], PL[1]); gl.uniform2f(U.IA, IA[0], IA[1]); gl.uniform1f(U.VL, VL); gl.uniform1f(U.VA, VA); gl.uniform1f(U.RR, RRpx);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
        dirty = run;
      }
      raf = requestAnimationFrame(tick);
    }
    new MutationObserver(rad).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'data-ui'] });   // 主題、圓角設定改變時重算
    return { cv, set(fx, instant) { next = fx; if (instant) { mode = fx; a = 1; g = 0; } dirty = true; }, frame(tt, fx, gg = 1) { t = tt; mode = next = fx; a = 1; g = gg; dirty = true; } };   // frame：逐格檢查用
  }

  /* 天氣卡片：每 ~6 秒換一個示範地點：車窗窗簾拉下、換內容與窗外景色、窗簾拉上（數字滾動、內容錯開淡入）；暫停示範後點地點鈕換下一個 */
  {
    const sleep = own('c-wx'), loop = (d, fn) => loopOn(sleep, d, fn);
    const body = $('#c-wx .body');
    let cur = 0, win = null;
    try { win = wxWin(); } catch (e) { win = null; }
    window.__wxWin = win;   // 逐格檢查用
    let winEl = null, busy = false, view = 'day';
    const render = (i, anim) => {
      const L = WX_LOCS[i]; cur = i;
      body.innerHTML = WX(L, { btn: true, view });
      const w = $('.wx', body);
      if (winEl) $('.wx-win', w).replaceWith(winEl);   // 車窗（含窗簾與 WebGL 畫布）只建立一次，換內容時整個搬過去
      else { winEl = $('.wx-win', w); if (win) $('.wx-glass', winEl).prepend(win.cv); }
      if (anim) {
        $('.wx-pane > *', w).classList.add('wx-fade');
      }
      return L;
    };
    // 換地點：窗簾拉下（0.42 秒）→ 換內容與窗外景色 → 稍停後拉上
    const wait = (ms) => new Promise((r) => setTimeout(r, ms * ANIM()));
    const go = async (i) => {
      if (busy) return; busy = true;
      winEl.classList.add('shut'); await wait(460);
      const from = WX_LOCS[cur].t, L = render(i, stillWx()); win?.set(L.fx, true);
      if (!stillWx()) {   // 跟卡片進場同一套過渡：地點 → 溫度從上一個地點滾到新值 → 折線揭露 → 圓點、降雨柱依序
        const w = $('.wx', body), n = $('.wx-now .num', w); w.classList.add('wx-enter'); n.textContent = from;
        setTimeout(() => tween(from, L.t, 1200, (x) => { n.textContent = Math.round(x); }), 150 * ANIM());
        setTimeout(() => w.classList.remove('wx-enter'), 2700 * ANIM());
      }
      await wait(160); winEl.classList.remove('shut'); busy = false;
    };
    win?.set(render(0, false).fx, true);
    addEventListener('wall-lang', () => { if (!busy) render(cur, false); });   // 換預覽語言：重新產生文字（車窗沿用）
    // 卡片進場：進入畫面時播放一次（減少動態時不播）
    const stillWx = () => document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const enter = () => {
      const w = $('.wx', body); if (!w || stillWx()) return;
      // 先停在起始狀態（內容藏起、窗簾關上），等卡片本身淡入過半才開始播，避免跟展示牆的卡片進場重疊
      w.classList.add('wx-enter', 'wx-hold');
      const n = $('.wx-now .num', w), to = WX_LOCS[cur].t; n.textContent = '0';
      const sh = $('.wx-shade', winEl); sh.style.transition = 'none'; winEl.classList.add('shut'); sh.offsetWidth; sh.style.transition = '';
      const cell = $('#c-wx'), t0 = performance.now();
      const start = () => {
        if (+getComputedStyle(cell).opacity < .5 && performance.now() - t0 < 3000) { setTimeout(start, 40); return; }
        w.classList.remove('wx-hold');
        setTimeout(() => tween(0, to, 1200, (x) => { n.textContent = Math.round(x); }), 150 * ANIM());
        setTimeout(() => { if (!busy) winEl.classList.remove('shut'); }, 390 * ANIM());
        setTimeout(() => w.classList.remove('wx-enter'), 2700 * ANIM());
      };
      start();
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); enter(); } }, { threshold: .35 });
    io.observe($('#c-wx'));
    const menuOpen = () => !!$('.wx-menu:not([hidden])', body);
    loop(3200, async () => { if (!menuOpen() && !$('.wx-enter', body)) await go((cur + 1) % WX_LOCS.length); await sleep(6000); });
    // 地點下拉選單：隨時可用（不必暫停示範）
    const setMenu = (open) => { const m = $('.wx-menu', body), b = $('.wx-site', body); if (!m) return; m.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) ($('[aria-selected="true"]', m) || m.firstElementChild).focus(); };
    body.addEventListener('click', (e) => {
      if (e.target.closest('.wx-site')) { setMenu(!menuOpen()); return; }
      const o = e.target.closest('.wx-menu [role="option"]'); if (o) { setMenu(false); if (+o.dataset.i !== cur) go(+o.dataset.i); }
    });
    body.addEventListener('keydown', (e) => {
      if (!menuOpen()) return;
      const opts = $$('.wx-menu [role="option"]', body), k = opts.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.stopPropagation(); setMenu(false); $('.wx-site', body).focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(k + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length].focus(); }
    });
    document.addEventListener('pointerdown', (e) => { if (menuOpen() && !e.target.closest('#c-wx .wx-pick')) setMenu(false); });
    // 當日／當週：只換下方內容（淡入），不拉窗簾
    body.addEventListener('click', (e) => {
      const b = e.target.closest('.wx-tabs button'); if (!b || b.dataset.v === view) return;
      e.stopPropagation(); view = b.dataset.v;
      $$('.wx-tabs button', body).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      const pane = $('.wx-pane', body); pane.innerHTML = view === 'week' ? wxWeek(WX_LOCS[cur]) : wxDay(WX_LOCS[cur]); $('.wx-sum', body).textContent = wxSum(WX_LOCS[cur], view);
      pane.firstElementChild.classList.add('wx-fade');
    });
  }
    return {
      WX, WX_LOCS,
      SLUG: { 'c-wx': 'weather' },
      CMP_THUMB: {
      "c-wx": "<rect class=\"f\" x=\"4\" y=\"4\" width=\"26\" height=\"13\" rx=\"3\"/><circle class=\"p\" cx=\"11\" cy=\"10.5\" r=\"3\"/><path class=\"l\" d=\"M18 9h8M18 13h6M6 22h4M14 22h4M22 22h4\"/><path class=\"pl\" d=\"M6 27l6-2 6 1 6-3\"/><path class=\"l\" d=\"M34 6h10M34 11h10M34 16h10M34 21h10M34 26h10\"/>",
      },
      DOC: {
      'c-wx': { s: '提案', d: '外勤地點的現在天氣，可切換當日逐時（時間、溫度、降雨率）與當週圖表（降雨面積＋溫度折線，每天早／午／晚）。右側的高鐵車窗用 WebGL 畫出當地天氣景象，切換地點時拉窗簾換景。', u: ['工單、案件旁：排外勤前看現場天氣', '色帶看出今天哪段時間適合出門'], x: ['地圖、雷達、空氣品質：用專門的天氣服務', '只要溫度一個數字：用標籤'], st: 'OK、Warn、Danger；景象：晴、多雲、雨、高溫、低溫、颱風', a: ['逐時每格、當週圖表都有完整文字說明', '當日／當週用 tablist／tab', '車窗是裝飾（aria-hidden），減少動態時停止移動'], r: 'app-weather・shared/components/weather.ts', k: 'weather forecast rain alert 天氣 預報 降雨 外勤' },
      },
      SPEC: {
      'c-wx': {
        wide: true,
        v: [
          ['當日', '現在天氣＋逐時（時間、溫度、降雨率）；現在那格淡底', WX(WX_LOCS[0]), '<app-weather [site]="site" view="day" />'],
          ['當週', '降雨面積＋溫度折線，每天早／午／晚；標出每天最高溫', WX(WX_LOCS[2], { view: 'week' }), '<app-weather [site]="site" view="week" />'],
          ['颱風', '整週降雨面積很高', WX(WX_LOCS[5], { view: 'week' })],
          ['精簡', '不含車窗：放在工單旁', WX(WX_LOCS[1], { win: false }), '<app-weather [site]="site" [window]="false" />'],
        ],
      },
      },
      REL_ICON: {
      'c-wx': '<path d="M7 18.5h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 11.5 3.5 3.5 0 0 0 7 18.5z"/><path d="M15 4.5v1M19.2 6.3l-.7.7M21 10.5h-1"/>',
      },
    };
  },
};
