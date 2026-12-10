/**
 * 錯誤頁主視覺：WebGL 光點聚成狀態碼或圖示；換情況時炸散、以彈簧曲線重組；游標靠近會推開光點。
 *
 *   <div class="ly-error-art" aria-hidden="true"><p class="ly-error-code">404</p></div>
 *   const art = mountErrorArt(host, { code: '404' });   // 不支援 WebGL 時回傳 null，留著裡面的文字狀態碼
 *   art?.show('429');                                   // 換情況
 *   art?.destroy();                                     // 元件卸載時
 *
 * - 純裝飾：外層加 aria-hidden，標題與說明仍是文字
 * - 減少動態（prefers-reduced-motion，或 motion: 0）：直接停在組好的畫面，不播動畫
 * - 畫面捲出視窗或分頁切走時暫停
 * - 顏色取外層的 --primary；5xx 混入 --danger，429／503 混入 --warn；主題、主色改變時自動更新
 */

/** 沒有狀態碼的情況畫圖示（24×24 線條路徑，同錯誤頁圖示） */
export const ERROR_ART_ICONS: Record<string, string> = {
  '401': 'M7 11h10a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3',
  maintenance: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17zM12 7.5V12l3 2',
  offline: 'M3.5 3.5l17 17M8.5 15.5a5 5 0 0 1 5.6-.9M5.2 12.1a9.6 9.6 0 0 1 3.2-2.1M12 19.5v.01M16.6 11a9.6 9.6 0 0 1 2.2 1.1M2 8.8a14.6 14.6 0 0 1 3.7-2.3M10.7 5.1A14.5 14.5 0 0 1 22 8.8',
  browser: 'M4.5 4.5h15A1.5 1.5 0 0 1 21 6v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15V6a1.5 1.5 0 0 1 1.5-1.5zM9 20h6M12 16.5V20',
};

/** 情況的色調：5xx 偏危險色，429、503 偏警示色，其餘只用主色 */
export const errorArtTone = (code: string): 'danger' | 'warn' | '' =>
  /^5\d\d$/.test(code) && code !== '503' ? 'danger' : code === '429' || code === '503' ? 'warn' : '';

export interface ErrorArtOptions {
  /** 狀態碼（'404'）或圖示情況（'401'、'maintenance'、'offline'、'browser'） */
  code: string;
  /** 動畫速度倍率；0＝不播動畫。可傳函式（設定會變時）。不給時跟隨系統的減少動態設定 */
  motion?: number | (() => number);
}
export interface ErrorArt {
  show(code: string): void;
  destroy(): void;
}

const VS = `attribute vec2 p;attribute float m;attribute float a;attribute float s;uniform vec2 R;uniform float Z;varying float vm;varying float va;
void main(){vec2 q=p/R*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);gl_PointSize=s*Z;vm=m;va=a;}`;
const FS = `precision mediump float;uniform vec3 C1;uniform vec3 C2;varying float vm;varying float va;
void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.12,d)*va;gl_FragColor=vec4(mix(C1,C2,vm)*k,k);}`;

/** 解析計算後的顏色；還沒顯示（display: none）時讀不到，回傳 null */
const parseColor = (s: string): [number, number, number] | null => {
  const n = (s.match(/[\d.]+/g) || []).map(Number);
  if (n.length < 3 || n.slice(0, 3).some(isNaN)) return null;
  return s.startsWith('color(') ? [n[0], n[1], n[2]] : [n[0] / 255, n[1] / 255, n[2] / 255];
};

export function mountErrorArt(host: HTMLElement, opts: ErrorArtOptions): ErrorArt | null {
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!ctx) return null;
  const gl: WebGLRenderingContext = ctx;
  const sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  ['p', 'm', 'a', 's'].forEach((name, i) => {
    const loc = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, i ? 1 : 2, gl.FLOAT, false, 20, [0, 8, 12, 16][i]);
  });
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uR = U('R'), uZ = U('Z'), uC1 = U('C1'), uC2 = U('C2');
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  cv.setAttribute('aria-hidden', 'true');
  host.append(cv); host.classList.add('is-on');

  const motion = () => { const m = typeof opts.motion === 'function' ? opts.motion() : opts.motion; return m ?? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1); };
  let code = opts.code, W = 0, H = 0, N = 0, step = 3, raf = 0, seen = true, last = 0, time = 0, tint = 0;
  // 每個光點：位置、速度、目標、延遲（秒）、亮度、大小、色調
  let px: Float32Array, py: Float32Array, vx: Float32Array, vy: Float32Array, tx: Float32Array, ty: Float32Array, wait: Float32Array, al: Float32Array, sz: Float32Array, mx: Float32Array, seed: Float32Array;
  let data = new Float32Array(0);
  const ptr = { x: 0, y: 0, on: false };

  /** 把字或圖示畫在離屏畫布，取格點上有顏色的位置當目標 */
  function sample(c: string): [number, number][] {
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const g = o.getContext('2d', { willReadFrequently: true })!;
    g.fillStyle = g.strokeStyle = '#000';
    const icon = ERROR_ART_ICONS[c];
    if (icon) {
      const k = (H * 0.86) / 24; g.translate(W / 2 - 12 * k, H / 2 - 12 * k); g.scale(k, k);
      g.lineWidth = 3.2; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(icon));
    } else {
      const fam = getComputedStyle(host).fontFamily || 'sans-serif';
      let fs = H * 0.98; g.font = `800 ${fs}px ${fam}`;
      const w = g.measureText(c).width; if (w > W * 0.94) { fs *= (W * 0.94) / w; g.font = `800 ${fs}px ${fam}`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, W / 2, H / 2 + fs * 0.04);
    }
    const img = g.getImageData(0, 0, W, H).data, out: [number, number][] = [];
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
      if (img[((y | 0) * W + (x | 0)) * 4 + 3] > 120) out.push([x + (Math.random() - 0.5) * step * 0.5, y + (Math.random() - 0.5) * step * 0.5]);
    }
    for (let i = out.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  /** 換目標：光點多於格點時，多的變成字旁邊的淡淡光塵 */
  function target(c: string) {
    const pts = sample(c), C = pts.length || 1, tone = errorArtTone(c);
    for (let i = 0; i < N; i++) {
      const [x, y] = pts[i % C] || [W / 2, H / 2], dust = i >= C;
      const r = dust ? step * (0.8 + Math.random() * 2.2) : 0, ang = Math.random() * Math.PI * 2;
      tx[i] = x + Math.cos(ang) * r; ty[i] = y + Math.sin(ang) * r;
      al[i] = dust ? 0.1 + Math.random() * 0.14 : 0.75 + Math.random() * 0.25;
      mx[i] = seed[i] < (tone ? 0.32 : 0.22) ? 1 : 0;
    }
  }

  let c1: [number, number, number] = [0.1, 0.4, 0.94], c2: [number, number, number] = [0.6, 0.75, 1];
  let needColor = true;
  function colors() {
    const read = (v: string) => { cv.style.color = v; return parseColor(getComputedStyle(cv).color); };
    const tone = errorArtTone(code);
    const a = read('var(--primary, #1a66f0)'), b = tone ? read(`var(--${tone}, ${tone === 'danger' ? '#ef3340' : '#f59e0b'})`) : read('color-mix(in srgb, var(--primary, #1a66f0) 45%, #fff)');
    needColor = !a || !b;   // 讀不到就保留舊色，下一幀再讀
    if (a) c1 = a; if (b) c2 = b;
  }

  function draw() {
    if (needColor) colors();
    const z = cv.getBoundingClientRect().width / W || 1;
    for (let i = 0, o = 0; i < N; i++, o += 5) { data[o] = px[i]; data[o + 1] = py[i]; data[o + 2] = mx[i]; data[o + 3] = al[i]; data[o + 4] = sz[i]; }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uR, W, H); gl.uniform1f(uZ, z * Math.min(2, devicePixelRatio || 1)); gl.uniform3fv(uC1, c1); gl.uniform3fv(uC2, c2);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, N);
  }

  function snap() { for (let i = 0; i < N; i++) { px[i] = tx[i]; py[i] = ty[i]; vx[i] = vy[i] = 0; wait[i] = 0; } draw(); }

  /** 一幀：延遲中自由飛行減速；之後彈簧拉回目標（帶回彈），加上呼吸漂移與游標推力 */
  function tick(now: number) {
    raf = 0;
    const sp = motion();
    if (!sp) { snap(); return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000) * sp, f = dt * 60; last = now; time += dt;
    if ((tint += dt) > 0.5) { tint = 0; colors(); }   // 主色可能由 class、樣式表切換（不一定動到 <html> 屬性）：播放中每半秒重讀
    const R = Math.max(28, H * 0.32);
    for (let i = 0; i < N; i++) {
      if (wait[i] > 0) { wait[i] -= dt; vx[i] *= Math.pow(0.93, f); vy[i] *= Math.pow(0.93, f); }
      else {
        const gx = tx[i] + Math.sin(time * 1.3 + seed[i] * 40) * 0.6, gy = ty[i] + Math.cos(time * 1.1 + seed[i] * 70) * 0.6;
        vx[i] = (vx[i] + (gx - px[i]) * 0.055 * f) * Math.pow(0.83, f);
        vy[i] = (vy[i] + (gy - py[i]) * 0.055 * f) * Math.pow(0.83, f);
      }
      if (ptr.on) {
        const dx = px[i] - ptr.x, dy = py[i] - ptr.y, d = Math.hypot(dx, dy);
        if (d < R && d > 0.01) { const k = (1 - d / R) * 1.5 * f; vx[i] += (dx / d) * k; vy[i] += (dy / d) * k; }
      }
      px[i] += vx[i] * f; py[i] += vy[i] * f;
    }
    draw(); loop();
  }
  const loop = () => { if (!raf && seen && document.visibilityState === 'visible') raf = requestAnimationFrame(tick); };

  /** 重新量尺寸：光點數依面積（約 350–1800），格距依高度 */
  function resize(first: boolean) {
    const nw = host.clientWidth, nh = host.clientHeight;
    if (!nw || !nh || (nw === W && nh === H)) return;
    const sx = W ? nw / W : 1, sy = H ? nh / H : 1;
    W = nw; H = nh;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    const n = Math.max(350, Math.min(1800, Math.round((W * H) / 26)));
    step = Math.max(2.2, H / 46);
    if (n !== N) {
      const old = { px, py };
      N = n; data = new Float32Array(N * 5);
      [px, py, vx, vy, tx, ty, wait, al, sz, mx, seed] = Array.from({ length: 11 }, () => new Float32Array(N));
      for (let i = 0; i < N; i++) {
        seed[i] = Math.random(); sz[i] = step * (0.9 + Math.random() * 0.5);
        if (old.px && i < old.px.length) { px[i] = old.px[i] * sx; py[i] = old.py[i] * sy; }
        else { const a = Math.random() * Math.PI * 2, d = Math.max(W, H) * (0.6 + Math.random() * 0.3); px[i] = W / 2 + Math.cos(a) * d; py[i] = H / 2 + Math.sin(a) * d; wait[i] = first ? Math.random() * 0.35 : 0; }
      }
    } else for (let i = 0; i < N; i++) { px[i] *= sx; py[i] *= sy; sz[i] = step * (0.9 + seed[i] * 0.5); }
    target(code);
    motion() ? loop() : snap();
  }

  const onMove = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect(), z = r.width / W || 1, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, pad = H * 0.4;
    ptr.on = x > -pad && y > -pad && x < W + pad && y < H + pad; ptr.x = x; ptr.y = y;
  };
  const onLeave = () => { ptr.on = false; };
  const onVis = () => loop();
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(() => resize(false));
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; loop(); } });
  const mo = new MutationObserver(() => { colors(); if (!motion()) draw(); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });

  colors(); resize(true); ro.observe(host); io.observe(host);

  return {
    show(next: string) {
      if (next === code) return;
      code = next; colors(); target(code);
      if (!motion()) { snap(); return; }
      // 炸散：往外推（中心越近越用力），再錯開時間飛向新字
      for (let i = 0; i < N; i++) {
        const dx = px[i] - W / 2, dy = py[i] - H / 2, d = Math.hypot(dx, dy) || 1, k = 3 + Math.random() * 5;
        vx[i] += (dx / d) * k + (Math.random() - 0.5) * 3; vy[i] += (dy / d) * k + (Math.random() - 0.5) * 3;
        wait[i] = 0.12 + Math.random() * 0.26;
      }
      last = 0; loop();
    },
    destroy() {
      cancelAnimationFrame(raf); raf = 0; ro.disconnect(); io.disconnect(); mo.disconnect();
      removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', onVis);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); host.classList.remove('is-on');
    },
  };
}
