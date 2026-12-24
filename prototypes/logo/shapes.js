// 標誌造型：每個形狀都由「柔和相融的幾何」算出輪廓，再等距取樣成相同點數，任兩個形狀之間都能平順變形。
// 座標系 128×128，中心 (64,64)。
export const N = 144, M = 56;   // 外輪廓、圓孔的取樣點數

const circle = (x, y, r) => (px, py) => Math.hypot(px - x, py - y) - r;
const capsule = (ax, ay, bx, by, r1, r2 = r1) => (px, py) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t) - (r1 + (r2 - r1) * t);
};
// 相融：k 越大，交界越圓滑
const melt = (k, ...fs) => (x, y) => fs.map((f) => f(x, y)).reduce((a, b) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; });

// 從中心往外找輪廓（形狀都是由中心可直視的），再依弧長等距取樣，起點固定在正上方
function trace(sdf, cx, cy, n, soft = 3) {
  const raw = [];
  for (let i = 0; i < 1440; i++) {
    const a = -Math.PI / 2 + i / 1440 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let lo = 0, hi = 120; for (let r = 120; r > 0; r -= 1) if (sdf(cx + c * r, cy + s * r) <= 0) { lo = r; hi = r + 1; break; }
    for (let j = 0; j < 16; j++) { const m = (lo + hi) / 2; sdf(cx + c * m, cy + s * m) <= 0 ? lo = m : hi = m; }
    raw.push([cx + c * lo, cy + s * lo]);
  }
  // 平滑：消掉相融交界的曲率突變，輪廓才會像液體
  let p = resample(raw, 720); const w = Math.round(soft * 4), g = Array.from({ length: 2 * w + 1 }, (_, i) => Math.exp(-(((i - w) / (w / 2 || 1)) ** 2) / 2)), G = g.reduce((a, b) => a + b);
  p = p.map((_, i) => { let x = 0, y = 0; g.forEach((k, j) => { const q = p[(i + j - w + 720) % 720]; x += q[0] * k; y += q[1] * k; }); return [x / G, y / G]; });
  return resample(p, n);
}
function resample(raw, n) {
  const L = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const out = []; let j = 0;
  for (let i = 0; i < n; i++) { const t = L[raw.length] * i / n; while (L[j + 1] < t) j++; const a = raw[j], b = raw[(j + 1) % raw.length], k = (t - L[j]) / (L[j + 1] - L[j] || 1); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  return out;
}
// 圓角矩形／橢圓：給動態用的元件形狀與圓孔
export function rrect(cx, cy, w, h, r, n = N) {
  r = Math.min(r, w / 2, h / 2); const raw = [], x = w / 2 - r, y = h / 2 - r;
  const arc = (ox, oy, a0) => { for (let i = 0; i <= 60; i++) { const a = a0 + i / 60 * Math.PI / 2; raw.push([cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r]); } };
  raw.push([cx, cy - h / 2]); arc(x, -y, -Math.PI / 2); arc(x, y, 0); arc(-x, y, Math.PI / 2); arc(-x, -y, Math.PI);
  return resample(raw, n);
}
export function ellipse(cx, cy, rx, ry, rot = 0, n = N) {
  const c = Math.cos(rot), s = Math.sin(rot), raw = [];
  for (let i = 0; i < 360; i++) { const a = -Math.PI / 2 - rot + i / 360 * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; raw.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return resample(raw, n);
}

// 平滑封閉曲線（Catmull-Rom 轉貝茲）
export function toPath(p, d = 2) {
  const n = p.length, f = (v) => +v.toFixed(d); let s = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; s += 'C' + f(b[0] + (c[0] - a[0]) / 6) + ' ' + f(b[1] + (c[1] - a[1]) / 6) + ' ' + f(c[0] - (e[0] - b[0]) / 6) + ' ' + f(c[1] - (e[1] - b[1]) / 6) + ' ' + f(c[0]) + ' ' + f(c[1]); }
  return s + 'Z';
}

const P = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
export const MARKS = {
  // A 變形 a：偏心的碗＋右側短柄，右下伸出一小段
  a: {
    body: trace(melt(13, circle(52, 63, 44), capsule(98, 34, 98, 90, 12.5), capsule(98, 90, 110, 104, 12.5, 11.5)), 67, 66, N, 4.5),
    hole: ellipse(51, 63, 12.3, 13.5, .25, M),
  },
  // A 小尺寸專用（32px 以下）：圓孔更大、缺口更深、尾巴更長
  as: {
    body: trace(melt(9, circle(51, 66, 45), capsule(100, 34, 100, 92, 13), capsule(100, 92, 110, 105, 13, 12.5)), 68, 66, N, 2.5),
    hole: ellipse(50, 66, 13.8, 15, .2, M),
  },
  // A 前一版，留作比較
  a0: {
    body: trace(melt(20, circle(53, 65, 44), capsule(98, 37, 98, 90, 13), capsule(98, 90, 112, 103, 13, 11)), 64, 66, N, 4),
    hole: ellipse(52, 66, 18.5, 21, .3, M),
  },
  // B 細胞分裂：一大一小，中間還連著
  b: {
    body: trace(melt(30, circle(43, 81, 36), circle(92, 38, 27)), 68, 59, N, 5),
    hole: ellipse(43, 81, 14.5, 14.5, 0, M), hole2: ellipse(92, 38, 10.5, 10.5, 0, M),
  },
  // C 形狀變換：圓形收緊一個角，介於圓形和圓角方形之間；圓孔像開關的圓鈕
  c: {
    body: trace((x, y) => { const r = x > 64 && y > 64 ? 17 : 53, qx = Math.abs(x - 64) - 53 + r, qy = Math.abs(y - 64) - 53 + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }, 64, 64, N, 3),
    hole: ellipse(78, 50, 18, 18, 0, M),
  },
  // D 三足：一個核心、三支長短不一的觸角
  d: {
    body: (() => { const c = [63, 70], [a1, a2, a3] = [-1.72, .36, 2.5]; return trace(melt(22, circle(...c, 25), capsule(...c, ...P(...c, 50, a1), 11, 15), capsule(...c, ...P(...c, 49, a2), 11, 13.5), capsule(...c, ...P(...c, 45, a3), 11, 16)), ...c, N, 4); })(),
    hole: ellipse(63, 70, 11.5, 11.5, 0, M),
  },
};
export const markPath = (k) => { const m = MARKS[k]; return [m.body, m.hole, m.hole2].filter(Boolean).map((p) => toPath(p)).join(''); };
