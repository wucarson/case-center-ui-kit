/**
 * 錯誤頁主視覺：霓虹燈管彎成狀態碼或圖示（WebGL）。玻璃管、發光芯、光暈分層。
 * 轉角是大圓角一路彎過去，不加零件；兩端收成小金屬頭。
 * 游標靠近（手機上點一下）那段燈管變亮、光暈擴大並灑在頁面上，離開後慢慢暗回；換情況時舊字逐段熄滅，新字像真的霓虹燈一支支閃兩下後亮起。
 * 交叉的地方看得出前後：後面那支管子在交叉處變暗。管徑跟著字的大小縮放，手機上比較細。
 *
 *   <div class="ly-error-art" aria-hidden="true"><p class="ly-error-code">404</p></div>
 *   const art = mountErrorArt(host, { code: '404' });   // 不支援 WebGL 時回傳 null，留著裡面的文字狀態碼
 *   art?.show('429');                                   // 換情況
 *   art?.destroy();                                     // 元件卸載時
 *
 * - 純裝飾：外層加 aria-hidden，標題與說明仍是文字
 * - 燈管顏色一律跟隨主色，情況用動態區分：每種情況都偶爾有一段接觸不良閃一下（5xx 連閃兩下、較頻繁）；429／503 慢慢呼吸；維護中時鐘外圈全亮，一道較亮的光沿外圈慢慢繞，像進度在跑
 * - 點燈管（一個數字一支；圖示整個算一支）：1–3 下接觸不良急閃；連點 4–9 下玻璃出現裂縫、越點越長；第 10 下破裂（亮一下、碎片掉落、燈芯熄滅），之後那支不再反應。
 *   停手超過 2 秒連點次數歸零，裂縫保留；換情況或重新載入才換新燈管。breakable: false 可關閉
 * - 減少動態（prefers-reduced-motion，或 motion: 0）：完整點亮、不閃；點了照樣出現裂縫與破裂，但不閃、不掉碎片
 * - 畫面捲出視窗或分頁切走時暫停；主題、主色改變時自動更新
 */

/** 沒有狀態碼的情況畫圖示（24×24 線條路徑）；離線用完整的訊號弧加斜線 */
export const ERROR_ART_ICONS: Record<string, string> = {
  '401': 'M7 11h10a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3',
  maintenance: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17zM12 7.5V12l3 2',
  offline: 'M2 8.8a15 15 0 0 1 20 0M5.2 12.3a10 10 0 0 1 13.6 0M8.6 15.8a5 5 0 0 1 6.8 0M12 19.6v.01M3.5 3.5l17 17',   // 訊號斷線：完整的三道訊號弧＋圓點，斜線最後畫、壓在弧上
  browser: 'M4.5 4.5h15A1.5 1.5 0 0 1 21 6v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15V6a1.5 1.5 0 0 1 1.5-1.5zM9 20h6M12 16.5V20',
};

/** 情況的性質：5xx＝危險（閃爍較急），429、503＝警示（慢慢呼吸）；顏色一律用主色 */
export const errorArtTone = (code: string): 'danger' | 'warn' | '' =>
  /^5\d\d$/.test(code) && code !== '503' ? 'danger' : code === '429' || code === '503' ? 'warn' : '';

/** 0–9 的燈管中心線：一筆彎成（24×32 格，字身 x 4–20、y 4–28） */
const DIGITS: Record<string, string> = {
  '0': 'M11 28H10Q4 28 4 22V10Q4 4 10 4H14Q20 4 20 10V22Q20 28 14 28H13',
  '1': 'M7 9.8L9.8 7Q12.5 4.3 12.5 8.2V28',
  '2': 'M4.5 10C4.5 6.2 7.6 4 12 4C16.4 4 19.5 6.2 19.5 10C19.5 13.6 16.8 15.6 13.6 18L6.8 23.4Q4 25.6 4 26.6Q4 28 7.2 28H20',
  '3': 'M4.5 7.6C6 5.2 8.6 4 12 4C16.4 4 19.2 6.2 19.2 9.8C19.2 13.2 16.4 15.6 11 15.6C17 15.6 20 18.2 20 22C20 25.8 16.8 28 12 28C8.4 28 5.6 26.8 4 24.4',
  '4': 'M14.5 4L5.6 17.4Q3.2 21 7.4 21H20.5M16 11.5V28',
  '5': 'M19 4H9.6Q6.6 4 6.4 7L5.6 13.2Q7.8 11.6 11.6 11.6C16.6 11.6 20 14.4 20 19.6C20 24.8 16.6 28 11.8 28C8.4 28 5.6 26.8 4 24.6',
  '6': 'M18.4 6.4C16.8 4.8 14.6 4 12.2 4C7 4 4 8.4 4 16C4 24 7.2 28 12 28C16.8 28 20 24.8 20 20.2C20 15.6 16.8 12.6 12.2 12.6C8.4 12.6 5.4 14.6 4.4 17.6',
  '7': 'M4.5 4H16.6Q20.8 4 19 8L10 28',
  '8': 'M10.8 28C6.8 28 4 25.6 4 22C4 18.6 6.8 16.6 12 15.4C16.6 14.4 19 12.6 19 9.6C19 6.2 16 4 12 4C8 4 5 6.2 5 9.6C5 12.6 7.4 14.4 12 15.4C17.2 16.6 20 18.6 20 22C20 25.6 17.2 28 13.2 28',
  '9': 'M5.6 25.6C7.2 27.2 9.4 28 11.8 28C17 28 20 23.6 20 16C20 8 16.8 4 12 4C7.2 4 4 7.2 4 11.8C4 16.4 7.2 19.4 11.8 19.4C15.6 19.4 18.6 17.4 19.6 14.4',
};
const ADV = 23;   // 字距：字身寬 16，左右各留約 1.5 管徑

export interface ErrorArtOptions {
  /** 狀態碼（'404'）或圖示情況（'401'、'maintenance'、'offline'、'browser'） */
  code: string;
  /** 動畫速度倍率；0＝不播動畫。可傳函式（設定會變時）。不給時跟隨系統的減少動態設定 */
  motion?: number | (() => number);
  /** 點燈管會閃、裂、破（預設 true）；false＝點了沒有反應 */
  breakable?: boolean;
}
export interface ErrorArt {
  show(code: string): void;
  destroy(): void;
}

/** 畫布比主視覺大一圈（左右 PX、上下 PY 像素），光暈與游標的光有地方擴散，不會被方框切掉 */
const PX = 28, PY = 44;

const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
/** 游標亮度場：游標附近累積能量，每幀衰減 */
const FS_FIELD = `precision mediump float;
uniform sampler2D D;uniform vec2 P;uniform float K,AS,IN,R2;varying vec2 v;
void main(){float e=texture2D(D,v).r;vec2 q=(v-P)*vec2(AS,1.);e=max(e*K-.004,0.)+IN*exp(-dot(q,q)/R2)*(1.-e);gl_FragColor=vec4(e,0.,0.,1.);}`;
/**
 * 燈管合成。T1：R＝發光芯剖面、G＝沿筆畫的進度、B＝筆畫編號；T2：R＝玻璃管、G＝管壁高光、B＝金屬明暗、A＝金屬範圍；
 * T3：R＝近光暈、G＝遠光暈、B＝投影、A＝管緣外框；S：每段筆畫的點亮長度、亮度、起點偏移、是否有繞圈的亮光
 */
const FS_NEON = `precision mediump float;
uniform sampler2D T1,T2,T3,S,E;uniform vec3 cP,cLo,cHi;uniform vec2 PF;uniform float DK,GL,BR;varying vec2 v;
vec4 ov(vec4 o,vec3 c,float a){return vec4(c*a,a)+o*(1.-a);}
void main(){
  vec2 u=vec2(v.x,1.-v.y);
  vec4 a=texture2D(T1,u),b=texture2D(T2,u),c=texture2D(T3,u);
  float e=texture2D(E,v).r,id=floor(a.b*255./16.+.5);
  vec4 st=texture2D(S,vec2((id-.5)/16.,.5));
  float head=st.r*1.1-.05,pg=a.g-st.b;
  if(pg<0.)pg+=1.;
  float lit=(1.-smoothstep(head-.012,head+.012,pg))*(st.a<.99?.72+.28*pow(pg,3.):1.);
  float on=id>.5?lit*st.g:GL,boost=1.+e*1.1;
  float em=a.r*on*BR*boost;
  vec3 hot=mix(cP,vec3(1.),clamp(smoothstep(.5,1.,a.r)*mix(.3,.75,DK)*(.7+.3*boost),0.,1.));
  float gA=(c.r*.62+c.g*.45*(1.+e*.9))*on*BR*boost*(1.+e*.8)*mix(.4,1.,DK);
  vec4 o=vec4(0.);
  o=ov(o,cP*(1.-DK)*.4,c.b*mix(.2,.42,DK)*(1.-b.r));
  o=ov(o,cP,e*smoothstep(0.,.3,c.g)*mix(.22,.34,DK)*on);   // 熄滅的燈管：游標靠近也不灑光
  o=ov(o,cP,clamp(gA,0.,.88));
  o=ov(o,mix(mix(cLo,cHi,.55),cP,.18+.3*on),b.r*mix(.26,.2,DK));
  o=ov(o,cP*mix(.82,1.,DK),c.a*mix(.4,.3,DK)*(.45+.55*on));
  o=ov(o,hot,clamp(em*1.2,0.,1.));
  o=ov(o,vec3(1.),b.g*b.r*mix(.5,.42,DK));
  vec3 mc=mix(cLo,cHi,b.b)+cP*(c.r*on*.45+c.g*on*.15);
  o=ov(o,mc,b.a);
  vec2 ed=min(v,1.-v)/PF;
  gl_FragColor=o*smoothstep(0.,1.,min(ed.x,ed.y));   // 多留的邊上慢慢淡出，看不到畫布的邊
}`;

type P = [number, number];
type RGB = [number, number, number];
/** g＝屬於第幾支燈管（一個數字一支；圖示整個算一支） */
interface Stroke { pts: P[]; len: number; closed: boolean; dot: boolean; g: number }

const LX = -0.45, LY = -0.89;   // 光從左上來
const norm = (x: number, y: number): P => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const parseColor = (s: string): RGB | null => {
  const n = (s.match(/[\d.]+/g) || []).map(Number);
  if (n.length < 3 || n.slice(0, 3).some(isNaN)) return null;
  return s.startsWith('color(') ? [n[0], n[1], n[2]] : [n[0] / 255, n[1] / 255, n[2] / 255];
};
const lum = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const mix3 = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const gray = (l: number, a = 1) => { const v = Math.round(Math.max(0, Math.min(1, l)) * 255); return `rgba(${v},${v},${v},${a})`; };
const ease = (k: number) => k * k * (3 - 2 * k);
const clamp01 = (k: number) => Math.max(0, Math.min(1, k));

/** 把字或圖示換成燈管：取樣路徑、縮放置中 */
function geometry(code: string, W: number, H: number) {
  const NS = 'http://www.w3.org/2000/svg', icon = ERROR_ART_ICONS[code];
  const parts = icon ? icon.split(/(?=M)/).map((d) => ({ d, dx: 0, g: 0 })) : [...code].flatMap((ch, i) => (DIGITS[ch] ? DIGITS[ch].split(/(?=M)/).map((d) => ({ d, dx: i * ADV, g: i })) : []));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none';
  document.body.append(svg);
  const raw = parts.map(({ d, dx }) => {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.append(p);
    const L = p.getTotalLength(), n = Math.max(1, Math.ceil(L / 0.12)), out: P[] = [];
    for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((L * i) / n); out.push([q.x + dx, q.y]); }
    return out;
  });
  svg.remove();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of raw) for (const [x, y] of s) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const iw = W - PX * 2, ih = H - PY * 2;   // 主視覺本身的大小（畫布四周多留了邊）
  const k = Math.min((iw * 0.76) / Math.max(1, x1 - x0), (ih * 0.55) / Math.max(1, y1 - y0));
  const tw = Math.max(3, Math.min(11, k * (icon ? 1.9 : 2.3)));   // 管徑跟著字的大小：手機上字小、管子也細
  const ox = W / 2 - ((x0 + x1) / 2) * k, oy = PY + ih * 0.43 - ((y0 + y1) / 2) * k;
  const strokes: Stroke[] = raw.map((r, idx) => {
    const pts = r.map(([x, y]) => [x * k + ox, y * k + oy] as P);
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const a = pts[0], b = pts[pts.length - 1];
    return { pts, len, closed: len > tw * 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) < tw * 0.4, dot: len < tw * 0.6, g: parts[idx].g };
  });
  return { strokes, tw };
}

/** 兩端：位置與朝外的方向 */
const endsOf = (s: Stroke): [P, P][] => {
  const p = s.pts, n = p.length - 1, m = Math.min(4, n);
  return [[p[0], norm(p[0][0] - p[m][0], p[0][1] - p[m][1])], [p[n], norm(p[n][0] - p[n - m][0], p[n][1] - p[n - m][1])]];
};

/** 交叉處：後畫的那段（含同一支管子繞回來的地方），取出前後約 1.6 管徑的一小段，重畫在上面 */
function crossings(strokes: Stroke[], tw: number): Stroke[] {
  const out: Stroke[] = [], hits: { s: number; i: number }[] = [];
  strokes.forEach((sb, b) => {
    if (sb.dot) return;
    const pb = sb.pts, step = sb.len / Math.max(1, pb.length - 1), m = Math.max(2, Math.round((tw * 1.6) / step));
    for (let j = 0; j < pb.length; j += 3) {
      if (!sb.closed && Math.min(j, pb.length - 1 - j) * step < tw * 1.2) continue;   // 管子末端接到別的管子（T 字接頭）不算交叉，直接融在一起
      let hit = false;
      for (let a = 0; a <= b && !hit; a++) {
        const sa = strokes[a]; if (sa.dot) continue;
        const pa = sa.pts, lim = a === b ? j : pa.length;
        for (let i = 0; i < lim; i += 3) {
          if (a === b) {
            const gap = (j - i) * step; if (gap < tw * 3) continue;
            if (sa.closed && (pa.length - 1 - j + i) * step < tw * 3) continue;
          }
          if (Math.hypot(pa[i][0] - pb[j][0], pa[i][1] - pb[j][1]) < tw * 0.75) { hit = true; break; }
        }
      }
      if (!hit || hits.some((h) => h.s === b && Math.abs(h.i - j) * step < tw * 2.5)) continue;
      hits.push({ s: b, i: j });
      const pts = pb.slice(Math.max(0, j - m), Math.min(pb.length, j + m + 1));
      out.push({ pts, len: (pts.length - 1) * step, closed: false, dot: false, g: sb.g });
    }
  });
  return out;
}

export function mountErrorArt(host: HTMLElement, opts: ErrorArtOptions): ErrorArt | null {
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!ctx) return null;
  const gl: WebGLRenderingContext = ctx;
  const sh = (type: number, src: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const program = (fs: string) => {
    const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const pf = program(FS_FIELD), pr = program(FS_NEON);
  if (!pf || !pr) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.disable(gl.BLEND);
  const uni = (p: WebGLProgram, names: string) => Object.fromEntries(names.split(' ').map((n) => [n, gl.getUniformLocation(p, n)]));
  const UF = uni(pf, 'D P K AS IN R2'), UR = uni(pr, 'T1 T2 T3 S E cP cLo cHi PF DK GL BR');
  const texture = (f: number) => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  // 游標亮度場：兩張貼圖輪流讀寫
  const FW = 48; let FH = 20, cur = 0;
  const field = [0, 1].map(() => ({ t: texture(gl.LINEAR), fb: gl.createFramebuffer()! }));
  const clearField = () => {
    const z = new Uint8Array(FW * FH * 4);
    for (const f of field) { gl.bindTexture(gl.TEXTURE_2D, f.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FW, FH, 0, gl.RGBA, gl.UNSIGNED_BYTE, z); gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.t, 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  // 兩組燈管貼圖：換情況時先在另一組建好新字
  const sets = [0, 1].map(() => [texture(gl.NEAREST), texture(gl.NEAREST), texture(gl.NEAREST)]);
  let set = 0;
  const stTex = texture(gl.NEAREST), stData = new Uint8Array(64);
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { inset: `-${PY}px -${PX}px`, width: `calc(100% + ${PX * 2}px)`, height: `calc(100% + ${PY * 2}px)`, pointerEvents: 'none' });
  // 裂縫與碎片畫在疊在上面的 2D 畫布（和燈管畫布同位置、同大小）
  const ovc = document.createElement('canvas'), ox = ovc.getContext('2d');
  ovc.setAttribute('aria-hidden', 'true'); ovc.style.cssText = cv.style.cssText;
  host.append(cv, ovc); host.classList.add('is-on');

  const motion = () => { const m = typeof opts.motion === 'function' ? opts.motion() : opts.motion; return m ?? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1); };
  let code = opts.code, pending: string | null = null, W = 0, H = 0, raf = 0, seen = true, last = 0, time = 0, tint = 0;
  let phase: 'on' | 'off' | 'idle' = 'on', pt = 0, n = 0, tw = 6, next: Built | null = null;
  const head = new Float32Array(16).fill(-0.05), head0 = new Float32Array(16), bri = new Float32Array(16).fill(1);
  const flick = { j: -1, t: 0, next: 1.2 };
  const ptr = { x: -1e4, y: -1e4, on: false, pulse: 0 };
  let shown: Built | null = null;   // 目前顯示的燈管（點選判斷、畫裂縫用）

  // ---- 點燈管：閃、裂、破 ----
  /** 裂縫記在筆畫上的相對位置（j＝筆畫、t＝沿筆畫 0–1、len＝長度幾倍管徑），換尺寸後照樣畫得回去 */
  type Crack = { j: number; t: number; len: number; seed: number };
  /** 一支燈管：連點次數、上次點的時間、裂縫、是否破了、正在播的閃爍（k：0 接觸不良、1 有裂縫、2 不穩小閃、3 破裂） */
  type Tube = { hits: number; last: number; cracks: Crack[]; dead: boolean; fl: number; k: number };
  type Shard = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; life: number; pts: P[] };
  /** 火花：破的瞬間往外噴的亮點，拖一小段尾巴；煙：從破口慢慢往上飄、變大、變淡 */
  type Spark = { x: number; y: number; vx: number; vy: number; life: number; w: number };
  type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number; delay: number };
  let tubes: Tube[] = [], shards: Shard[] = [], sparks: Spark[] = [], puffs: Puff[] = [], ovDirty = true;
  const tubeOf = (g: number) => (tubes[g] ??= { hits: 0, last: -1e9, cracks: [], dead: false, fl: -1, k: 0 });
  const resetTubes = () => { tubes = []; shards = []; sparks = []; puffs = []; ovDirty = true; };
  /** 閃爍曲線：[亮度, 到這個時間為止]；最後一段之後恢復 1（破裂的最後是 0） */
  const FLICKS: [number, number][][] = [
    [[0.15, 0.05], [1, 0.1], [0.25, 0.16], [0.9, 0.24], [0.4, 0.3]],
    [[0.1, 0.05], [0.9, 0.1], [0.2, 0.15], [0.7, 0.22], [0.05, 0.3], [0.6, 0.38], [0.3, 0.44], [0.85, 0.5], [0.5, 0.55]],
    [[0.35, 0.06], [0.8, 0.1], [0.5, 0.14]],
    [[1, 0.06], [0.1, 0.12], [0.8, 0.18], [0.05, 0.26], [0.4, 0.3], [0, 0.34]],
  ];
  const flickAt = (k: number, t: number) => { for (const [b, e] of FLICKS[k]) if (t < e) return b; return -1; };
  /** 簡單的固定亂數：同一條裂縫每次畫都一樣 */
  const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

  type Built = { imgs: ImageData[]; n: number; tw: number; strokes: Stroke[] };
  const cache = new Map<string, Built>();
  /** 畫出燈管的各層，合成三張貼圖；同一個情況、同一個尺寸只算一次 */
  function build(c: string): Built {
    const key = `${c}|${cv.width}x${cv.height}`, hit = cache.get(key);
    if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
    const out = paint(c);
    cache.set(key, out); if (cache.size > 6) cache.delete(cache.keys().next().value!);
    return out;
  }
  const upload = (b: Built, into: WebGLTexture[]) => b.imgs.forEach((img, k) => { gl.bindTexture(gl.TEXTURE_2D, into[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); });
  function paint(c: string): Built {
    const { strokes, tw } = geometry(c, W, H), cw = cv.width, ch = cv.height, s = cw / W;
    const layer = () => {
      const el = document.createElement('canvas'); el.width = cw; el.height = ch;
      const x = el.getContext('2d', { willReadFrequently: true })!; x.setTransform(s, 0, 0, s, 0, 0); x.lineCap = x.lineJoin = 'round';
      x.fillStyle = x.strokeStyle = '#fff'; return x;
    };
    const line = (x: CanvasRenderingContext2D, pts: P[]) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); };
    const tube = (x: CanvasRenderingContext2D, st: Stroke, w: number) => {
      if (st.dot) { x.beginPath(); x.arc(st.pts[0][0], st.pts[0][1], w / 2, 0, 7); x.fill(); return; }
      line(x, st.pts); if (st.closed) x.closePath(); x.lineWidth = w; x.stroke();
    };
    // 金屬頭：太短的燈管不裝；末端接在別支管子上（如赤道接外圈）也不裝，讓它融進去
    const touches = (p: P, self: Stroke) => strokes.some((o) => o !== self && o.pts.some((q, i) => i % 3 === 0 && Math.hypot(q[0] - p[0], q[1] - p[1]) < tw * 0.7));
    const ends = strokes.filter((st) => !st.dot && !st.closed && st.len > tw * 4).flatMap((st) => endsOf(st).filter(([p]) => !touches(p, st)).map(([p, d]) => [p, d, st.len] as [P, P, number]));


    // 發光芯：由粗到細疊出圓管剖面；靠近電極頭的地方偏暗
    const coreOf = (st: Stroke) => { for (const [w, a] of [[0.96, 0.3], [0.74, 0.45], [0.5, 0.7], [0.24, 1]]) { C.globalAlpha = a; tube(C, st, tw * w); } C.globalAlpha = 1; };
    const C = layer();
    for (const st of strokes) coreOf(st);
    // 交叉處：後畫的那段在上面，先挖掉周圍再重畫，下面的管子就在交叉處變暗
    const cross = crossings(strokes, tw);
    const front = (x: CanvasRenderingContext2D, piece: Stroke, w: number, a: number, redraw: () => void) => {
      // 平頭：只處理交叉這一小段，兩頭不會多挖或多畫出圓弧
      x.save(); x.lineCap = 'butt'; x.globalCompositeOperation = 'destination-out'; x.globalAlpha = a; x.strokeStyle = '#000'; tube(x, piece, w); x.restore();
      x.lineCap = 'butt'; redraw(); x.lineCap = 'round';
    };
    for (const pc of cross) front(C, pc, tw * 1.75, 0.8, () => coreOf(pc));
    C.globalCompositeOperation = 'destination-out';
    for (const [p, t, len] of ends) {
      const cx = p[0] - t[0] * tw * 0.2, cy = p[1] - t[1] * tw * 0.2, g = C.createRadialGradient(cx, cy, 0, cx, cy, Math.min(tw * 1.9, len * 0.16));
      g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); C.fillStyle = g; C.fillRect(cx - tw * 2, cy - tw * 2, tw * 4, tw * 4);
    }
    // 沿筆畫的進度與筆畫編號：每個像素取最近的取樣點（管身內以後畫、在上面的為準）。不用 canvas 畫，邊緣反鋸齒不會把相鄰的值混成錯的
    const prog = new Uint8Array(cw * ch), sid = new Uint8Array(cw * ch);
    {
      const band = tw * 1.7, body = tw * 0.55, grid = new Map<string, number[]>(), sx: number[] = [], sy: number[] = [], sp: number[] = [], si: number[] = [];
      strokes.forEach((st, j) => {
        const p = st.pts, m = p.length - 1;
        for (let i = 0; i <= m; i += st.dot ? m + 1 : 2) {
          const k = sx.length; sx.push(p[i][0]); sy.push(p[i][1]); sp.push(m ? i / m : 0); si.push(Math.min(15, j + 1));
          const key = `${Math.floor(p[i][0] / band)},${Math.floor(p[i][1] / band)}`; (grid.get(key) ?? grid.set(key, []).get(key)!).push(k);
        }
      });
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
        const px = (x + 0.5) / s, py = (y + 0.5) / s, gx = Math.floor(px / band), gy = Math.floor(py / band);
        let near = -1, nd = band * band, top = -1;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const k of grid.get(`${gx + dx},${gy + dy}`) ?? []) {
          const d = (sx[k] - px) ** 2 + (sy[k] - py) ** 2;
          if (d < nd) { nd = d; near = k; }
          if (d < body * body && k > top) top = k;
        }
        const k = top >= 0 ? top : near;
        if (k >= 0) { prog[y * cw + x] = Math.round(sp[k] * 255); sid[y * cw + x] = si[k] * 16; }
      }
    }
    // 玻璃管、管緣外框、管壁高光
    const G = layer(); for (const st of strokes) tube(G, st, tw);
    for (const pc of cross) front(G, pc, tw * 1.6, 0.55, () => tube(G, pc, tw));
    const ring = (st: Stroke) => { R.globalCompositeOperation = 'source-over'; tube(R, st, tw + 1.8); R.globalCompositeOperation = 'destination-out'; tube(R, st, tw - 0.4); };
    const R = layer(); for (const st of strokes) tube(R, st, tw + 1.8); R.globalCompositeOperation = 'destination-out'; for (const st of strokes) tube(R, st, tw - 0.4);
    R.lineCap = 'butt'; for (const pc of cross) ring(pc); R.lineCap = 'round';
    // 管壁反光：上緣一道亮線，下緣一道很淡的反光
    const Hl = layer();
    const shine = (st: Stroke) => {
      const p = st.pts;
      if (st.dot) { Hl.beginPath(); Hl.arc(p[0][0] + LX * tw * 0.18, p[0][1] + LY * tw * 0.18, tw * 0.1, 0, 7); Hl.fill(); return; }
      for (const [off, w, a] of [[0.25, 0.15, 1], [-0.3, 0.08, 0.32]]) {
        Hl.globalAlpha = a; Hl.lineWidth = Math.max(0.6, tw * w);
        for (let i = 0; i < p.length - 1; i += 2) {
          const e = Math.min(p.length - 1, i + 2), d = norm(p[e][0] - p[i][0], p[e][1] - p[i][1]), nx = -d[1], ny = d[0];
          const f = Math.max(-1, Math.min(1, (nx * LX + ny * LY) * 2.5)) * tw * off;
          Hl.beginPath(); Hl.moveTo(p[i][0] + nx * f, p[i][1] + ny * f); Hl.lineTo(p[e][0] + nx * f, p[e][1] + ny * f); Hl.stroke();
        }
      }
      Hl.globalAlpha = 1;
    };
    for (const st of strokes) shine(st);
    for (const pc of cross) front(Hl, pc, tw * 1.6, 1, () => shine(pc));
    // 兩端的小金屬頭：和管子幾乎同寬，不凸出
    const M = layer();
    const band = (c0: P, t: P, len: number, wid: number, rad: number, lo: number, hi: number, extra?: (side: number) => void) => {
      M.save(); M.translate(c0[0], c0[1]); M.rotate(Math.atan2(t[1], t[0]));
      const side = -t[1] * LX + t[0] * LY >= 0 ? 1 : -1, g = M.createLinearGradient(0, (side * wid) / 2, 0, (-side * wid) / 2);
      g.addColorStop(0, gray(hi)); g.addColorStop(0.3, gray(hi * 0.9)); g.addColorStop(0.62, gray((hi + lo) / 2)); g.addColorStop(1, gray(lo));
      M.fillStyle = g; M.beginPath(); M.roundRect(-len / 2, -wid / 2, len, wid, rad); M.fill();
      M.strokeStyle = gray(1, 0.75); M.lineWidth = tw * 0.07; M.beginPath(); M.moveTo(-len / 2 + rad, side * wid * 0.3); M.lineTo(len / 2 - rad, side * wid * 0.3); M.stroke();
      extra?.(side); M.restore();
    };
    for (const [p, t] of ends) band([p[0] + t[0] * tw * 0.1, p[1] + t[1] * tw * 0.1], t, tw * 0.8, tw * 1.06, tw * 0.3, 0.2, 0.8, () => {
      M.fillStyle = gray(0.9); M.beginPath(); M.roundRect(-tw * 0.4, -tw * 0.55, tw * 0.12, tw * 1.1, tw * 0.05); M.fill();
    });
    // 投影、光暈：模糊
    const blur = (src: HTMLCanvasElement, r: number, dx = 0, dy = 0) => {
      const el = document.createElement('canvas'); el.width = cw; el.height = ch;
      const x = el.getContext('2d', { willReadFrequently: true })!;
      if (typeof x.filter === 'string') { x.filter = `blur(${r * s}px)`; x.drawImage(src, dx * s, dy * s); }
      else {
        const k = Math.max(1, r * s * 0.7), sm = document.createElement('canvas'); sm.width = Math.max(1, Math.round(cw / k)); sm.height = Math.max(1, Math.round(ch / k));
        const y = sm.getContext('2d')!; y.imageSmoothingQuality = 'high'; y.drawImage(src, dx * s / k, dy * s / k, sm.width, sm.height);
        x.imageSmoothingQuality = 'high'; x.drawImage(sm, 0, 0, cw, ch);
      }
      return x.getImageData(0, 0, cw, ch).data;
    };
    const SH = layer(); SH.setTransform(1, 0, 0, 1, 0, 0); SH.drawImage(G.canvas, 0, 0); SH.drawImage(M.canvas, 0, 0);
    const near = blur(C.canvas, tw * 0.55), far = blur(C.canvas, tw * 2.6), shadow = blur(SH.canvas, tw * 0.35, tw * 0.12, tw * 0.42);
    const d = (x: CanvasRenderingContext2D) => x.getImageData(0, 0, cw, ch).data;
    const dc = d(C), dg = d(G), dr = d(R), dh = d(Hl), dm = d(M);
    const t1 = new ImageData(cw, ch), t2 = new ImageData(cw, ch), t3 = new ImageData(cw, ch);
    for (let i = 0; i < t1.data.length; i += 4) {
      t1.data[i] = dc[i + 3]; t1.data[i + 1] = prog[i >> 2]; t1.data[i + 2] = sid[i >> 2]; t1.data[i + 3] = 255;
      t2.data[i] = dg[i + 3]; t2.data[i + 1] = dh[i + 3]; t2.data[i + 2] = dm[i]; t2.data[i + 3] = dm[i + 3];
      t3.data[i] = near[i + 3]; t3.data[i + 1] = far[i + 3]; t3.data[i + 2] = shadow[i + 3]; t3.data[i + 3] = dr[i + 3];
    }
    return { imgs: [t1, t2, t3], n: Math.min(15, strokes.length), tw, strokes: strokes.slice(0, 15) };
  }

  let cP: RGB = [0.1, 0.4, 0.94], cLo: RGB = [0.2, 0.22, 0.26], cHi: RGB = [0.85, 0.87, 0.9], dark = 0, needColor = true;
  function colors() {
    const read = (v: string) => { cv.style.color = v; return parseColor(getComputedStyle(cv).color); };
    const p = read('var(--primary, #1a66f0)');
    const ink = read('var(--ink, #0f172a)'), sf = read('var(--surface, #fff)');
    needColor = !p || !ink || !sf;   // 讀不到就保留舊色，下一幀再讀
    if (p) cP = p;
    if (ink && sf) {
      dark = lum(sf) < 0.4 ? 1 : 0;
      const [lo, hi] = lum(ink) < lum(sf) ? [ink, sf] : [sf, ink];
      cLo = mix3(lo, [0.3, 0.33, 0.38], 0.4); cHi = mix3(hi, [0.86, 0.88, 0.92], 0.3);
    }
  }

  /** 每段筆畫的點亮位置、亮度、通電閃光 */
  function states(dt: number) {
    pt += dt;
    bri.fill(1);
    if (phase === 'off') {
      const k = Math.min(1, pt / 0.4);
      for (let j = 0; j < 16; j++) head[j] = Math.min(head0[j], (1 - ease(k)) * 1.1 - 0.05);
      if (k >= 1 && pending !== null && next) swap();
    } else if (phase === 'on') {
      let done = true;
      for (let j = 0; j < n; j++) {
        const t = pt - j * 0.16;
        head[j] = t < 0 ? -0.05 : 1.05;
        bri[j] = t < 0.05 ? 0.85 : t < 0.1 ? 0.05 : t < 0.16 ? 0.6 : t < 0.22 ? 0.1 : t < 0.5 ? 0.55 + 0.45 * ease((t - 0.22) / 0.28) : 1;
        if (t < 0.5) done = false;
      }
      if (done) { phase = 'idle'; flick.j = -1; flick.next = 1.6 + Math.random(); }
    }
    // 每種情況都偶爾有一段燈管接觸不良：5xx 連閃兩下、較頻繁；其他情況只暗一下、間隔較長
    if (phase === 'idle' && n) {
      const hard = errorArtTone(code) === 'danger';
      if (flick.j < 0 && (flick.next -= dt) <= 0) { flick.j = Math.floor(Math.random() * n); flick.t = 0; }
      if (flick.j >= 0) {
        const t = (flick.t += dt);
        bri[flick.j] = hard
          ? (t < 0.07 ? 0.22 : t < 0.13 ? 1 : t < 0.2 ? 0.3 : t < 0.42 ? 0.65 + (0.35 * (t - 0.2)) / 0.22 : 1)
          : (t < 0.06 ? 0.4 : t < 0.3 ? 0.72 + (0.28 * (t - 0.06)) / 0.24 : 1);
        if (t > 0.45) { flick.j = -1; flick.next = hard ? 1.4 + Math.random() * 1.6 : 3 + Math.random() * 3; }
      }
    }
    // 點出來的閃爍；有裂縫的燈管偶爾自己不穩一下（裂縫越多越常）
    tubes.forEach((tb, g) => {
      if (!tb) return;
      if (tb.fl < 0 && !tb.dead && tb.cracks.length && Math.random() < dt * 0.15 * tb.cracks.length) { tb.fl = 0; tb.k = 2; }
      if (tb.fl < 0) return;
      const b = flickAt(tb.k, (tb.fl += dt));
      if (b < 0) { tb.fl = -1; return; }
      shown?.strokes.forEach((st, j) => { if (st.g === g) bri[j] = Math.min(bri[j], b); });
    });
  }

  /** 一條裂縫（像玻璃）：被點的地方一道橫過管子的環狀裂紋，兩邊各拉出一道轉折很直的主裂紋，偶爾分出一小段斜紋 */
  function crackLines(st: Stroke, c: Crack): P[][] {
    const r = rng(c.seed), p = st.pts, m = p.length - 1, step = st.len / Math.max(1, m) || 1;
    const at = (i: number) => { i = Math.max(0, Math.min(m, Math.round(i))); const a = p[Math.max(0, i - 2)], b = p[Math.min(m, i + 2)], d = norm(b[0] - a[0], b[1] - a[1]); return [p[i][0], p[i][1], -d[1], d[0], d[0], d[1]]; };
    if (st.dot || !m) { const [x, y] = p[0]; return [[[x - tw * 0.3, y - tw * 0.15], [x + tw * 0.05, y + tw * 0.05], [x + tw * 0.28, y - tw * 0.25]]]; }
    const c0 = c.t * m, half = (c.len * tw) / 2 / step, gap = Math.max(1, (tw * 0.6) / step), out: P[][] = [];
    // 環狀裂紋：橫過管子，中間稍微彎
    { const [x, y, nx, ny, tx, ty] = at(c0), bend = (r() - 0.5) * tw * 0.5; out.push([-0.46, 0, 0.46].map((k, q) => [x + nx * k * tw + tx * (q === 1 ? bend : 0), y + ny * k * tw + ty * (q === 1 ? bend : 0)] as P)); }
    for (const dir of [-1, 1]) {
      const line: P[] = []; let o = (r() - 0.5) * tw * 0.3;
      for (let s = 0; s <= half + 0.01; s += gap) {
        const [x, y, nx, ny] = at(c0 + dir * s);
        o = Math.max(-0.38 * tw, Math.min(0.38 * tw, o + (r() - 0.5) * tw * 0.42));   // 每段只轉一點，像玻璃裂紋的折線
        line.push([x + nx * o, y + ny * o]);
        if (s > 0 && r() < 0.18) { const side = o > 0 ? 1 : -1, [x2, y2, nx2, ny2] = at(c0 + dir * (s + gap * 0.8)); out.push([[x + nx * o, y + ny * o], [x2 + nx2 * side * tw * 0.44, y2 + ny2 * side * tw * 0.44]]); }
      }
      if (line.length > 1) out.push(line);
    }
    return out;
  }
  /** 裂縫與碎片 */
  function paintOverlay() {
    ovDirty = false;
    if (!ox || !W) return;
    if (ovc.width !== cv.width || ovc.height !== cv.height) { ovc.width = cv.width; ovc.height = cv.height; }
    const s = cv.width / W;
    ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, ovc.width, ovc.height); ox.setTransform(s, 0, 0, s, 0, 0);
    if (!shown) return;
    const w = Math.max(0.5, tw * 0.05); ox.lineCap = ox.lineJoin = 'round';
    for (const tb of tubes) if (tb) for (const c of tb.cracks) {
      const st = shown.strokes[c.j]; if (!st) continue;
      const lines = crackLines(st, c);
      // 先畫一道偏暗的影子（亮的燈芯上也看得到），再畫玻璃裂紋的亮線
      for (const [col, d, lw] of [['rgba(0,0,0,.22)', w * 0.5, w * 1.1], ['rgba(255,255,255,.8)', 0, w]] as [string, number, number][]) {
        ox.strokeStyle = col; ox.lineWidth = lw;
        for (const l of lines) { ox.beginPath(); ox.moveTo(l[0][0] + d, l[0][1] + d); for (let i = 1; i < l.length; i++) ox.lineTo(l[i][0] + d, l[i][1] + d); ox.stroke(); }
      }
    }
    // 煙畫在最下面：灰色柔邊圓，靠近畫布邊緣時淡掉（不會被畫布的邊切出直線）
    const fadeEdge = (x: number, y: number) => clamp01(Math.min(x, W - x, y, H - y) / 32);
    const smoke = dark ? '200,206,216' : '120,126,136';
    for (const pf of puffs) {
      if (pf.delay > 0) continue;
      const a = Math.sin(Math.PI * clamp01(pf.life)) ** 1.5 * 0.2 * fadeEdge(pf.x, pf.y);
      if (a <= 0.005) continue;
      const g = ox.createRadialGradient(pf.x, pf.y, 0, pf.x, pf.y, pf.r);
      g.addColorStop(0, `rgba(${smoke},${a})`); g.addColorStop(0.55, `rgba(${smoke},${a * 0.45})`); g.addColorStop(1, `rgba(${smoke},0)`);
      ox.fillStyle = g; ox.beginPath(); ox.arc(pf.x, pf.y, pf.r, 0, 7); ox.fill();
    }
    const glass = cHi.map((v) => Math.round(v * 255)).join(',');
    for (const sh of shards) {
      const a = clamp01(sh.life);
      ox.save(); ox.translate(sh.x, sh.y); ox.rotate(sh.a);
      ox.beginPath(); sh.pts.forEach(([x, y], i) => (i ? ox.lineTo(x * sh.s, y * sh.s) : ox.moveTo(x * sh.s, y * sh.s))); ox.closePath();
      ox.fillStyle = `rgba(${glass},${0.45 * a})`; ox.fill();
      ox.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ox.lineWidth = Math.max(0.5, tw * 0.06); ox.stroke();
      ox.restore();
    }
    // 火花畫在最上面：頭白、尾巴由黃轉橘、帶橘色光暈；深色底用疊加發光，淺色底用一般疊色（疊加在淺色上會變白看不到）
    if (sparks.length) {
      ox.save(); ox.globalCompositeOperation = dark ? 'lighter' : 'source-over'; ox.lineCap = 'round';
      ox.shadowColor = 'rgba(255,140,40,.9)'; ox.shadowBlur = tw * 1.1 * s;
      for (const sp of sparks) {
        const a = clamp01(sp.life), tail = 0.03 + 0.03 * a;
        ox.strokeStyle = dark ? `rgba(255,${Math.round(150 + 90 * a)},${Math.round(60 + 140 * a * a)},${a})` : `rgba(255,${Math.round(120 + 70 * a)},${Math.round(20 + 60 * a)},${a})`;
        ox.lineWidth = sp.w * (0.5 + 0.5 * a);
        ox.beginPath(); ox.moveTo(sp.x, sp.y); ox.lineTo(sp.x - sp.vx * tail, sp.y - sp.vy * tail); ox.stroke();
        ox.fillStyle = dark ? `rgba(255,255,235,${a})` : `rgba(255,214,120,${a})`; ox.beginPath(); ox.arc(sp.x, sp.y, sp.w * 0.7, 0, 7); ox.fill();
      }
      ox.restore();
    }
  }
  /** 點到哪一支燈管：最近的筆畫取樣點，離管子中心 1.3 管徑內才算 */
  const hitTube = (e: PointerEvent) => {
    if (!shown || !W) return null;
    const r = cv.getBoundingClientRect(), z = r.width / W || 1, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z;
    let bd = (tw * 1.3) ** 2, bj = -1, bi = 0;
    shown.strokes.forEach((st, j) => st.pts.forEach((q, i) => { if (i % 2) return; const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; bj = j; bi = i; } }));
    return bj < 0 ? null : { j: bj, i: bi, t: bi / Math.max(1, shown.strokes[bj].pts.length - 1), x, y };
  };
  function hit(tb: Tube, h: NonNullable<ReturnType<typeof hitTube>>) {
    const t = performance.now(), sp = motion(), seed = () => (Math.random() * 1e9) | 0;
    if (t - tb.last > 2000) tb.hits = 0;   // 停手超過 2 秒：重新計數（裂縫保留）
    tb.last = t; tb.hits++;
    if (tb.hits >= 10) {
      tb.dead = true; tb.k = 3;
      for (let q = 0; q < 3; q++) tb.cracks.push({ j: h.j, t: h.t, len: 2.4 + q * 1.6, seed: seed() });
      if (sp) {
        ptr.x = h.x; ptr.y = h.y; ptr.pulse = 0.3;   // 破的瞬間亮一下
        const st = shown!.strokes[h.j], p = st.pts, m = p.length - 1, span = Math.max(2, Math.round((tw * 1.6) / (st.len / Math.max(1, m) || 1)));
        for (let q = 0; q < 14; q++) {
          const i = Math.max(0, Math.min(m, h.i + Math.round((Math.random() - 0.5) * 2 * span))), k = Math.random();
          const ang = [0, 1, 2].map((v) => (v * Math.PI * 2) / 3 + (Math.random() - 0.5) * 1.2);
          shards.push({ x: p[i][0] + (Math.random() - 0.5) * tw * 0.6, y: p[i][1] + (Math.random() - 0.5) * tw * 0.6, vx: (Math.random() - 0.5) * 140, vy: -50 - Math.random() * 130,
            a: Math.random() * 6, va: (Math.random() - 0.5) * 14, s: tw * (0.22 + k * 0.38), life: 0.8 + Math.random() * 0.4, pts: ang.map((v) => [Math.cos(v), Math.sin(v)] as P) });
        }
        // 火花：從破口往四面噴（偏上），很快落下熄掉
        const [bx, by] = p[h.i];
        for (let q = 0; q < 32; q++) {
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7, v = 140 + Math.random() * 300;
          sparks.push({ x: bx, y: by, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life: 0.45 + Math.random() * 0.5, w: Math.max(1.1, tw * (0.16 + Math.random() * 0.14)) });
        }
        // 煙：火花之後陸續冒出一縷縷淡煙，往上飄、邊飄邊散開
        for (let q = 0; q < 16; q++) {
          puffs.push({ x: bx + (Math.random() - 0.5) * tw * 0.8, y: by - Math.random() * tw * 0.4, vx: (Math.random() - 0.5) * 22, vy: -45 - Math.random() * 40,
            r: tw * (0.45 + Math.random() * 0.35), life: 1, delay: 0.05 + q * 0.05 + Math.random() * 0.05 });
        }
      }
    } else {
      if (tb.hits >= 4) tb.cracks.push({ j: h.j, t: h.t, len: 1.2 + (tb.hits - 3) * 0.9, seed: seed() });
      tb.k = tb.hits >= 4 ? 1 : 0;
    }
    tb.fl = sp ? 0 : -1;
    ovDirty = true;
    if (!sp) { paintOverlay(); draw(); }
  }
  const brightness = () => {
    const tone = errorArtTone(code);
    if (!motion()) return 1;
    if (tone === 'warn') return 0.8 + 0.2 * Math.cos((time * Math.PI * 2) / 4);
    if (code === 'maintenance') return 1;
    return 1 + 0.02 * Math.sin(time * 6.1) * Math.sin(time * 2.3);
  };

  function step(dt: number) {
    const src = field[cur], dst = field[1 - cur];
    gl.useProgram(pf); gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, FW, FH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(UF.D, 0);
    gl.uniform2f(UF.P, ptr.x / W, 1 - ptr.y / H); gl.uniform1f(UF.K, Math.exp(-dt / 0.28)); gl.uniform1f(UF.AS, W / H);
    gl.uniform1f(UF.IN, ptr.on || ptr.pulse > 0 ? 1 - Math.exp(-dt / (ptr.pulse > 0 ? 0.05 : 0.1)) : 0);
    ptr.pulse = Math.max(0, ptr.pulse - dt);
    const r = Math.max(tw * 3.4, 22) / H; gl.uniform1f(UF.R2, r * r);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); cur = 1 - cur;
  }

  function draw() {
    if (needColor) colors();
    shown?.strokes.forEach((st, j) => { const tb = tubes[st.g]; if (tb?.dead && tb.fl < 0) bri[j] = 0; });   // 破掉的燈管：燈芯熄滅
    for (let j = 0; j < 16; j++) {
      stData[j * 4] = Math.round(clamp01((head[j] + 0.05) / 1.1) * 255); stData[j * 4 + 1] = Math.round(clamp01(bri[j]) * 255);
      const sweep = code === 'maintenance' && j === 0;   // 維護中：外圈一道較亮的光繞著跑
      stData[j * 4 + 2] = sweep && motion() ? Math.round((((time / 8) % 1) * 255)) % 255 : 0; stData[j * 4 + 3] = sweep ? 200 : 255;
    }
    gl.bindTexture(gl.TEXTURE_2D, stTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, stData);
    let gsum = 0; for (let j = 0; j < n; j++) gsum += clamp01(head[j]) * bri[j];
    gl.useProgram(pr); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const t = sets[set];
    [t[0], t[1], t[2], stTex, field[cur].t].forEach((x, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); });
    gl.uniform1i(UR.T1, 0); gl.uniform1i(UR.T2, 1); gl.uniform1i(UR.T3, 2); gl.uniform1i(UR.S, 3); gl.uniform1i(UR.E, 4);
    gl.uniform3fv(UR.cP, cP); gl.uniform3fv(UR.cLo, cLo); gl.uniform3fv(UR.cHi, cHi);
    gl.uniform2f(UR.PF, PX / W, PY / H); gl.uniform1f(UR.DK, dark); gl.uniform1f(UR.GL, n ? gsum / n : 0); gl.uniform1f(UR.BR, brightness());
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** 換上已經建好的新字 */
  function swap() {
    set = 1 - set; code = pending!; pending = null; n = next!.n; tw = next!.tw; shown = next; next = null; colors(); resetTubes();
    phase = 'on'; pt = 0; head.fill(-0.05);
  }
  /** 不播動畫：直接完整點亮 */
  function still() {
    if (pending !== null) { if (!next) { next = build(pending); upload(next, sets[1 - set]); } swap(); }
    phase = 'idle'; head.fill(1.05); bri.fill(1);
    draw(); if (ovDirty) paintOverlay();
  }

  function tick(now: number) {
    raf = 0;
    const sp = motion();
    if (!sp) { still(); return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000) * sp; last = now;
    time += dt;
    if ((tint += dt) > 0.5) { tint = 0; colors(); }
    states(dt); step(dt); draw();
    if (shards.length) {   // 碎片：往外噴、受重力往下掉、邊轉邊淡出
      for (const sh of shards) { sh.vy += 760 * dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.a += sh.va * dt; sh.life -= dt / 1.1; }
      shards = shards.filter((sh) => sh.life > 0); ovDirty = true;
    }
    if (sparks.length) {   // 火花：受重力、有空氣阻力，壽命短
      const drag = Math.exp(-dt * 2.2);
      for (const sp of sparks) { sp.vx *= drag; sp.vy = sp.vy * drag + 620 * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt / 0.7; }
      sparks = sparks.filter((sp) => sp.life > 0); ovDirty = true;
    }
    if (puffs.length) {   // 煙：往上飄、越飄越慢、邊飄邊變大，約 1.6 秒散掉
      for (const pf of puffs) {
        if ((pf.delay -= dt) > 0) continue;
        pf.vy *= Math.exp(-dt * 0.9); pf.vx += (Math.random() - 0.5) * 60 * dt;
        pf.x += pf.vx * dt; pf.y += pf.vy * dt; pf.r += tw * 1.8 * dt; pf.life -= dt / 1.6;
      }
      puffs = puffs.filter((pf) => pf.life > 0); ovDirty = true;
    }
    if (ovDirty) paintOverlay();
    loop();
  }
  const loop = () => { if (!raf && seen && document.visibilityState === 'visible') raf = requestAnimationFrame(tick); };

  function resize() {
    if (!host.clientWidth || !host.clientHeight) return;
    const nw = host.clientWidth + PX * 2, nh = host.clientHeight + PY * 2;
    if (nw === W && nh === H) return;
    W = nw; H = nh;
    const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * k)); cv.height = Math.max(1, Math.round(r.height * k));
    FH = Math.max(8, Math.round((FW * H) / W)); clearField();
    cache.clear();
    const b = build(code); upload(b, sets[set]); n = b.n; tw = b.tw; shown = b; ovDirty = true;
    if (pending !== null) { next = build(pending); upload(next, sets[1 - set]); }
    motion() ? loop() : still();
  }

  const onMove = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect(), z = r.width / W || 1, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, pad = H * 0.2;
    ptr.on = x > -pad && y > -pad && x < W + pad && y < H + pad; ptr.x = x; ptr.y = y;
    if (ptr.on) loop();
  };
  const onLeave = () => { ptr.on = false; };
  const onDown = (e: PointerEvent) => {
    const h = opts.breakable === false ? null : hitTube(e), tb = h && tubeOf(shown!.strokes[h.j].g);
    if (tb?.dead) return;   // 破掉的燈管：點了沒有反應
    if (e.pointerType !== 'mouse') { onMove(e); ptr.pulse = 0.35; ptr.on = false; }   // 手機：點一下亮一下
    if (h && tb && phase === 'idle' && e.button <= 0) hit(tb, h);
    loop();
  };
  const onVis = () => loop();
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(() => resize());
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = 0; loop(); } });
  const mo = new MutationObserver(() => { colors(); if (!motion()) draw(); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });

  colors(); resize(); ro.observe(host); io.observe(host);

  return {
    show(nextCode: string) {
      if (nextCode === (pending ?? code)) return;
      pending = nextCode; next = null;
      if (!motion()) { if (W) still(); return; }
      head0.set(head); phase = 'off'; pt = 0; last = 0; loop();
      // 新字在熄滅動畫期間才建，換情況的當下不會卡
      setTimeout(() => { if (pending === nextCode && W && !next) { const b = build(nextCode); upload(b, sets[1 - set]); next = b; } }, 30);
    },
    destroy() {
      cancelAnimationFrame(raf); raf = 0; ro.disconnect(); io.disconnect(); mo.disconnect();
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown); document.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', onVis);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); ovc.remove(); host.classList.remove('is-on');
    },
  };
}
