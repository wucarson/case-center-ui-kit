// 變形 a 的動態：每一格都由時間 t 直接算出（可倒轉、可拖曳）。形狀之間用彈簧相加，中途換形狀也不會跳。
import { MARKS, N, M, rrect, ellipse, toPath } from './shapes.js';
import { createGlass, hex } from './glass.js';
import { LETTERS, WIDTH, letterSVG } from './wordmark.js';
const S = 1.28, own = (p) => p.map(([x, y]) => [(x - 64) * S, (y - 66) * S]);
const A = { body: own(MARKS.a.body), hole: own(MARKS.a.hole) };
const dot = (r) => [ellipse(0, 0, r, r), ellipse(-14, 0, .01, .01, 0, M)];
// 時間點（秒）：按鈕 → 按下 → 開關 → 打開 → 卡片；每一段到位後會停一下
const BTN = 2.05, PRESS = 2.86, SW = 3.3, ON = 4.0, CARD = 4.7, HOME = 5.95;
// 兩種動態。keys：[開始秒數, 外輪廓, 圓孔, 彈簧速度, 阻尼, 柔軟度（預設 1）]；back：縮小並讓出文字位置；word：文字滑出；end：進入待機
export const KINDS = {
  // 聚合變形：水滴匯聚成 a，再依序變成元件，最後回到 a
  morph: { keys: [
    [0, ...dot(.01)], [.5, A.body, A.hole, 7.6, .74, 1.3],
    [BTN, rrect(0, 0, 196, 64, 20), rrect(0, 0, 76, 9, 4.5, M), 12, .68],
    [SW, rrect(0, 0, 136, 78, 39), ellipse(-29, 0, 28, 28, 0, M), 12, .74],
    [ON, null, ellipse(29, 0, 28, 28, 0, M), 16, .7],
    [CARD, rrect(0, 0, 224, 140, 26), ellipse(-72, -30, 21, 21, 0, M), 9.6, .74],
    [HOME, A.body, A.hole, 10.5, .6],
  ],
  // 慣性：[最大的時間點, 傾斜, 擠壓, 浮起]，每次變形都帶著身體一起動
  sway: [[1.0, .20, 0, 0], [BTN + .2, -.09, .07, -7], [SW + .2, .08, -.06, -6], [ON + .16, .035, .03, 0], [CARD + .2, -.08, .07, -8], [HOME + .24, .16, -.09, -6]],
  // 預備：[變形時間, 縮放, 擠壓]，先往反方向收一下，觀眾才知道要動了
  prep: [[BTN, -.05, -.10], [SW, .02, .08], [CARD, -.10, .04], [HOME, .05, -.05]],
  // 停留：[開始, 結束]，停住時同一個姿勢繼續微微長大，不完全靜止
  hold: [[1.35, BTN], [BTN + .4, PRESS], [ON + .3, CARD], [CARD + .5, HOME]],
  back: HOME, word: HOME + .5, dot: HOME + 1.05, end: 8.3 },
  // 注入：透明的空杯，由下往上注滿
  fill: { keys: [[0, A.body, A.hole]], sway: [[.7, -.045, 0, 0], [1.4, .05, 0, 0], [2.1, -.04, 0, 0], [3.2, .09, -.04, -6]], prep: [[2.75, .04, -.04]], hold: [[2.2, 2.7]], back: 2.75, word: 3.2, dot: 3.75, end: 5.1 },
};
// 匯聚的六滴水沿弧線匯入。[起點角度, 終點 x, y, 半徑, 出發時間]
const DROPS = [[2.7, -34, -22, 17, 0], [-.5, 40, -34, 14, .08], [1.1, 48, 40, 15, .16], [3.9, -20, -40, 12, .24], [2.0, -26, 34, 16, .32], [.2, 42, 4, 12, .40]];
const spring = (t, w, z) => { if (t <= 0) return 0; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => 1 - (1 - clamp(v)) ** 3;

// 平滑的一起一落，相鄰兩段左右交替會接成連續的擺動
const push = (t) => Math.exp(-((t / .2) ** 2));
const glide = (v) => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };   // 起訖速度與加速度都是 0
function shape(KEYS, t, which, n) {
  const idx = which === 'body' ? 1 : 2, out = KEYS[0][idx].map((p) => [...p]); let from = KEYS[0][idx];
  for (let k = 1; k < KEYS.length; k++) {
    const [t0, , , w, z, soft = 1] = KEYS[k], to = KEYS[k][idx]; if (!to) continue; if (t <= t0) break;
    for (let i = 0; i < n; i++) {
      // 像水流：從一側先動、帶著另一側跟上（方向每段輪流），圓孔再晚一點，像細胞核被帶著走
      const flow = .5 + .5 * Math.max(-1, Math.min(1, (to[i][0] * (k % 2 ? 1 : -1) + to[i][1] * .5) / 100)), late = which === 'body' ? .13 * flow : .05 + .06 * flow, s = spring(t - t0 - soft * late, w, z);
      out[i][0] += (to[i][0] - from[i][0]) * s; out[i][1] += (to[i][1] - from[i][1]) * s;
    }
    from = to;
  }
  return out;
}

// i 的點從 i 自己長出來：先蹲低 → 頂端鼓起、往上拉長 → 頸部變細、斷開 → 水滴彈到定位，筆畫縮回
const TOP = -33, DOT = -47.5, R = 6.6, SNAP = .68;   // 筆畫頂端、點的位置與半徑、斷開的時間（秒）
function grow(el, q) {
  const [stem, neck, dot] = el.children, e = glide((q - .12) / (SNAP - .12)), s = q - SNAP, off = s > 0;
  const dip = 5 * glide(q / .14) * (1 - glide((q - .12) / .2)), wave = off ? Math.exp(-s * 8) : 0;
  const top = off ? TOP - 4.5 * wave * Math.cos(s * 25) : TOP + dip - (4.5 + dip) * e;
  const y0 = TOP + dip, y = off ? DOT - 7.5 * wave * Math.cos(s * 21) : y0 + (DOT - 7.5 - y0) * e;
  const r = 4.9 + (R - 4.9) * glide((q - .16) / .3), st = off ? .16 * wave * Math.cos(s * 21 + .5) : .16 * Math.sin(Math.PI * Math.min(1, e * 1.1) * .5) * e;   // 往上拉時變長，落定時壓扁一下
  stem.setAttribute('d', `M0 ${top.toFixed(2)}V-5`); stem.style.strokeWidth = (10 + dip * .34 - (off ? 0 : e * 1.1)).toFixed(2);
  const rx = r * (1 - st), ry = r * (1 + st), tint = `color-mix(in srgb, var(--lg) ${(glide((q - .2) / .3) * 100).toFixed(1)}%, var(--ink))`;
  dot.setAttribute('cy', y.toFixed(2)); dot.setAttribute('rx', rx.toFixed(2)); dot.setAttribute('ry', ry.toFixed(2)); dot.style.opacity = q > .1 ? 1 : 0;
  dot.style.fill = off ? '' : 'url(#lg-neck)';   // 還相連時，水滴、頸部與筆畫共用同一道漸層，看不出接縫
  // 頸部：越拉越細；斷開後兩端的尖角很快縮回
  const a = top - 1.4, b = y + ry * .5, w0 = 4.7, w1 = rx * .86, back = off ? glide(s / .13) : 0; let d = '';
  if (q > .12 && !off) { const w = 5.2 - 6.2 * e ** 5, h = Math.max(0, a - b) * .42; d = `M${-w0} ${a}C${-w} ${a - h} ${-w} ${b + h} ${-w1} ${b}H${w1}C${w} ${b + h} ${w} ${a - h} ${w0} ${a}Z`; }
  else if (off && back < 1) { const mid = (a + b) / 2, ta = a - 3.4 + (mid - a + 3.4) * (1 - back), tb = b + 4.6 + (mid - b - 4.6) * (1 - back); d = `M${-w0} ${a}Q-.6 ${a - 2.6} 0 ${ta}Q.6 ${a - 2.6} ${w0} ${a}ZM${-w1} ${b}Q-.6 ${b + 3.6} 0 ${tb}Q.6 ${b + 3.6} ${w1} ${b}Z`; }
  neck.setAttribute('d', d);
  const gr = el.querySelector('linearGradient'); gr.setAttribute('y1', a); gr.setAttribute('y2', Math.min(a - 3, off ? b : y - ry * (.3 - 1.25 * e ** 4))); gr.lastElementChild.style.stopColor = tint;
}

export function createLogo(scene, { onTime } = {}) {
  scene.innerHTML = '<svg class="lg-s" viewBox="0 0 640 280"></svg><canvas class="lg-g"></canvas><svg class="lg-t" viewBox="0 0 640 280"></svg>';
  const svg = scene.querySelector('.lg-s'), top = scene.querySelector('.lg-t'), cv = scene.querySelector('.lg-g');
  let glass = null, look = 'glass', col = [0, 0, 0], off = [0, 0, 0], dark = 0; try { glass = createGlass(cv); } catch (e) { console.warn('玻璃質感無法使用，改用平面', e); }
  svg.innerHTML = '<g class="lg-ws"></g>'   // 文字在標誌後面，從柄的背後滑出
    + '<g class="lg-m"><path class="lg-b" fill-rule="evenodd"/></g>';
  top.innerHTML = '<g class="lg-m"><g class="lg-l"><rect x="-36" y="-42" width="104" height="10" rx="5"/><rect x="-36" y="-22" width="68" height="8" rx="4"/><rect x="-93" y="16" width="186" height="32" rx="10"/></g></g>';
  const $ = (s) => svg.querySelector(s), g = $('.lg-m'), body = $('.lg-b'), g2 = top.querySelector('.lg-m'), lines = [...top.querySelectorAll('.lg-l rect')], word = $('.lg-ws'); let letters = [];
  const WS = .75, W = WIDTH * WS, HW = 76; let kind = KINDS.morph, isMorph = true; word.innerHTML = LETTERS.map((l) => '<g>' + letterSVG(l) + '</g>').join(''); letters = [...word.children].map((el, i) => ({ el, x: LETTERS[i].x * WS }));
  word.querySelector('.lg-dot').insertAdjacentHTML('beforebegin', '<path fill="url(#lg-neck)"/><defs><linearGradient id="lg-neck" gradientUnits="userSpaceOnUse" x1="0" x2="0"><stop offset="0" style="stop-color:var(--ink)"/><stop offset="1"/></linearGradient></defs>'); { const g = word.querySelector('defs'); g.parentNode.append(g); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 0, playing = false, last = 0, raf = 0, seen = true, rate = 1;
  const aim = { x: 0, y: 0, on: 0 }, lean = { x: 0, y: 0 };

  function render() {
    const b = shape(kind.keys, t, 'body', N), h = shape(kind.keys, t, 'hole', M), small = .72;
    const home = glide((t - kind.back) / .95), k = 1 - (1 - small) * home;
    const total = HW * 2 * small + 20 + W, x = 320 - (total / 2 - HW * small) * home;
    const pr = isMorph ? 1 - .085 * glide((t - PRESS) / .1) * (1 - glide((t - PRESS - .1) / .26)) : .9 + .1 * glide(t / .9);
    let rot = 0, sq = 0, lift = 0; for (const [t0, a, b2, c] of kind.sway) { const v = push(t - t0); rot += a * v; sq += b2 * v; lift += c * v; }
    let swell = 0; for (const [t0, a, b2] of kind.prep) { const v = Math.exp(-(((t - t0 + .05) / .13) ** 2)); swell += a * v; sq += b2 * v; }
    for (const [a, b2] of kind.hold) swell += .024 * clamp((t - a) / (b2 - a)) * (1 - glide((t - b2) / .3));
    if (isMorph) { const v = Math.exp(-(((t - ON + .06) / .1) ** 2)) * 5; for (const p of h) p[0] -= v; }   // 圓鈕先往左退一點，再滑過去
    lift -= Math.sin(Math.PI * home) * 13;   // 讓位給文字時走弧線
    const wide = (1 + sq) * (1 + swell), tall = (1 + swell) / (1 + sq);   // 壓扁就變寬，面積不變
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const idle = reduce.matches ? 0 : Math.max(clamp((t - kind.end + .6) / 1.2), isMorph ? .7 * clamp((t - 1.15) / .4) * (1 - clamp((t - BTN) / .35)) : .5 * clamp((t - 1.8) / .5) * (1 - clamp((t - kind.back) / .5)));   // 停在 a 的時候也保持呼吸
    for (const [pts, hole] of [[b, 0], [h, 1]]) for (const p of pts) {
      const a = Math.atan2(p[1], p[0]), r = Math.hypot(p[0], p[1]) || 1, ux = p[0] / r, uy = p[1] / r;
      if (idle) {
        const wob = hole ? 0 : (1.5 * Math.sin(3 * a + t * 1.5) + 1.1 * Math.sin(2 * a - t * 1.05)) * idle, pull = hole ? 0 : Math.max(0, ux * lean.x + uy * lean.y) ** 2 * 13;
        p[0] += ux * wob + lean.x * (hole ? 5 : pull); p[1] += uy * wob + lean.y * (hole ? 5 : pull);
      }
      const px = p[0] * wide, py = p[1] * tall; p[0] = px * cr - py * sr; p[1] = px * sr + py * cr + lift;
    }
    const place = `translate(${x.toFixed(2)} ${140}) scale(${(k * pr).toFixed(4)})`; g.setAttribute('transform', place); g2.setAttribute('transform', `${place} translate(0 ${lift.toFixed(2)}) rotate(${(rot * 57.2958).toFixed(2)}) scale(${wide.toFixed(4)} ${tall.toFixed(4)})`);
    const solid = !!glass, z = k * pr;
    body.setAttribute('d', toPath(b) + toPath(h)); body.style.opacity = solid ? 0 : 1; cv.style.visibility = solid ? '' : 'hidden';
    // 開關：先是關閉的灰，圓鈕滑到右邊時轉主色
    const offK = !isMorph ? 0 : glide((t - SW - .04) / .36) * (1 - glide((t - ON - .04) / .36));
    body.style.fill = offK ? `color-mix(in srgb, var(--lg-off) ${(offK * 100).toFixed(1)}%, var(--lg))` : 'var(--lg)';
    if (solid) {
      const at = (p) => [x + p[0] * z, 140 + p[1] * z], hr = h.reduce((a, p) => [a[0] + p[0] / M, a[1] + p[1] / M], [0, 0]), size = Math.sqrt(h.reduce((a, p) => a + (p[0] - hr[0]) ** 2 + (p[1] - hr[1]) ** 2, 0) / M);
      const drops = !isMorph ? [] : DROPS.map(([a, dx, dy, r, t0]) => {
        const at = (q) => { const f = clamp(q / 1.05), e = f * f * f * (f * (f * 6 - 15) + 10), far = 215 * (1 - e), turn = a + 2.3 * e; return [x + (dx * e + Math.cos(turn) * far) * z, 140 + (dy * e + Math.sin(turn) * far * .66) * z]; };
        const q = t - t0, [X, Y] = at(q), [X2, Y2] = at(q + .016), gone = clamp((q - .84) / .8), size = (r * ease(q / .35) - gone * gone * (3 - 2 * gone) * 52) * S * z;
        return [X, Y, size, (X2 - X) / 16, (Y2 - Y) / 16];   // 後兩個是速度，用來拉長水滴
      });
      const up = clamp((t - .45) / 1.75), level = kind === KINDS.fill ? 50 - 112 * (up * up * (3 - 2 * up)) : -200, slosh = kind === KINDS.fill ? Math.min(1, Math.max(0, t - .3) * 3) * (1 - .45 * up) : 0;
      glass({ drops, level: level < -61 ? -200 : level, slosh, flat: look === 'flat' ? 1 : 0, body: b.map(at), hole: h.map(at), view: [640, 280], unit: S * z, open: clamp(size / 5), color: col.map((v, i) => v + (off[i] - v) * offK), dark, lean: [lean.x + rot * 2.2, lean.y - lift * .03], time: t, mid: [x, 140] });
    }
    lines.forEach((l, i) => { const v = !isMorph ? 0 : glide((t - CARD - .3 - i * .07) / .36) * (1 - glide((t - kind.back - .02) / .34)); l.style.opacity = v * [1, .7, .28][i]; l.setAttribute('transform', `translate(${((1 - v) * -14).toFixed(2)} 0)`); });
    const wx = x + HW * small + 20;
    letters.forEach(({ el, x: lx }, i) => {
      const q = t - kind.word - i * .038, v = spring(q, 9.5, .72), X = wx + lx - (1 - v) * 30, Y = 160.5 + (1 - v) * 9;
      el.setAttribute('transform', `translate(${X.toFixed(2)} ${Y.toFixed(2)}) scale(${WS})`); el.style.opacity = ease(q / .4);
      if (el.querySelector('.lg-dot')) grow(el, t - kind.dot);
    });
    cv.style.opacity = clamp(t / (kind === KINDS.fill ? .3 : .08));
  }
  function tick(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (playing) { t += dt * (t < kind.end ? rate : 1); }
    lean.x += (aim.x * aim.on - lean.x) * Math.min(1, dt * 9); lean.y += (aim.y * aim.on - lean.y) * Math.min(1, dt * 9);
    render(); onTime?.(Math.min(t, kind.end), playing && t < kind.end);
    if (reduce.matches && t >= kind.end) { playing = false; onTime?.(kind.end, false); }
    run();
  }
  function run() { if (playing && seen && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  const api = {
    play() { t = 0; playing = true; run(); },
    toggle() { if (playing && t < kind.end) playing = false; else if (t >= kind.end) return api.play(); else playing = true; run(); onTime?.(Math.min(t, kind.end), playing); },
    seek(v) { playing = false; t = v; render(); onTime?.(t, false); if (v >= kind.end && !reduce.matches) { playing = true; run(); } },
    speed(v) { rate = v; },
    get end() { return kind.end; },
    kind(k) { kind = KINDS[k]; isMorph = k === 'morph'; reduce.matches ? api.seek(kind.end) : api.play(); },
    // 顏色、尺寸或質感改變後重畫
    paint(v = look) { look = v; const s = getComputedStyle(document.documentElement); col = hex(s.getPropertyValue('--primary')); off = hex(s.getPropertyValue('--lg-off')); dark = document.documentElement.dataset.theme === 'dark' ? 1 : 0; const w = Math.min(2400, Math.round(scene.clientWidth * 2)); if (w && cv.width !== w) { cv.width = w; cv.height = Math.round(w * 280 / 640); } render(); },
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(scene);
  document.addEventListener('visibilitychange', run);
  scene.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const c = g.getBoundingClientRect(), x = e.clientX - c.left - c.width / 2, y = e.clientY - c.top - c.height / 2, d = Math.hypot(x, y) || 1; aim.x = x / d; aim.y = y / d; aim.on = Math.min(1, d / 40) * Math.max(0, 1 - Math.max(0, d - 120) / 260); });
  scene.addEventListener('pointerleave', () => { aim.on = 0; });
  new ResizeObserver(() => api.paint()).observe(scene); api.paint();
  reduce.matches ? api.seek(kind.end) : api.play();
  return api;
}
