// 寫死的顏色、圓角、陰影：完全等於某個 token 時直接給 token（--fix 可自動換），相近時列出最接近的
import { color, colorsIn } from '../util.mjs';

const COLOR_PROPS = /^(color|background|background-color|border(-(top|right|bottom|left|block|inline))?(-color)?|outline(-color)?|fill|stroke|caret-color|accent-color|text-decoration-color|column-rule-color)$/;
const RADIUS = /^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/;

export default {
  name: 'hard-coded',
  level: 'error',
  explain: [
    '抓：專案樣式、style 屬性、樣式物件裡寫死的色碼（#hex、rgb()、hsl()、white…）、圓角 px、陰影。',
    '修：值完全等於 token 時換成 var(--token)（npx amoebic check --fix 自動換）；只是相近時訊息列出最接近的 token，確認後再換。',
    '不抓：自訂變數的定義（--color-primary: #xxx 是改主題的正規做法）、var() 的備用值。',
    '資料本身的顏色（例：使用者自選的標籤色）寫例外：/* amoebic-ignore hard-coded: 使用者自選色 */',
  ],
  check(m, ix, report) {
    const T = ix.$tables;
    for (const d of m.decls) {
      if (d.prop.startsWith('--')) continue;
      if (/shadow$/.test(d.prop) && d.value !== 'none' && !/^var\(/.test(d.value)) {
        const exact = T.shadow(d.value);
        if (exact) { report({ at: d.at, msg: `陰影 → var(${exact})`, fix: edit(d, 0, d.value.length, `var(${exact})`) }); continue; }
        if (colorsIn(d.value, false).length) { report({ at: d.at, msg: '陰影寫死 → var(--shadow-raise|shadow|shadow-pop|inset)' }); continue; }
      }
      if (RADIUS.test(d.prop)) {
        for (const x of d.value.matchAll(/\b(\d+(?:\.\d+)?)px\b/g)) {
          if (x[1] === '0') continue;
          const px = x[1] + 'px', exact = T.radius(px);
          if (exact) report({ at: d.at, msg: `${px} → var(${exact})`, fix: edit(d, x.index, px.length, `var(${exact})`) });
          else { const n = T.nearRadius(px); report({ at: d.at, msg: `圓角 ${px} ≈ var(${n.name})（${n.v}）` }); }
        }
        continue;
      }
      for (const c of colorsIn(d.value, COLOR_PROPS.test(d.prop))) {
        const exact = T.exact(c.lit);
        if (exact) { report({ at: d.at, msg: `${c.lit} → var(${exact})`, fix: edit(d, c.at, c.lit.length, `var(${exact})`) }); continue; }
        const n = T.nearest(c.lit), a = color(c.lit).a;
        // 半透明：給「token 混透明」的寫法，不要拿不透明的 token 來比
        if (a < 1) report({ at: d.at, msg: `${c.lit} ≈ color-mix(in srgb, var(${n.name}) ${Math.round(a * 100)}%, transparent)` });
        else report({ at: d.at, msg: `${c.lit} ≈ var(${n.name})（${n.v}）` });
      }
    }
  },
};

// 換掉值裡的一段；樣式物件的數字值（borderRadius: 8）要連引號一起換
function edit(d, off, len, text) {
  if (d.obj && !d.obj.quote) return { start: d.vs, end: d.vs + d.obj.raw.length, text: `'${text}'` };
  return { start: d.vs + off, end: d.vs + off + len, text };
}
