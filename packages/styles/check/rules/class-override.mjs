// 覆寫元件 class：專案樣式選到套件的 class，改了外觀（版面類屬性除外）
import { splitSel } from '../parse.mjs';
import { compounds } from '../util.mjs';

// 只影響擺放位置與大小的屬性：允許（例：.toolbar > .btn { margin-left: auto }）
const LAYOUT = /^(width|min-width|max-width|height|min-height|max-height|margin(-.+)?|flex|flex-(grow|shrink|basis)|grid-(area|column|row)(-.+)?|align-self|justify-self|place-self|order|position|inset(-.+)?|top|right|bottom|left|z-index|visibility|box-sizing)$/;

function hint(sel, props) {
  const s = sel.toLowerCase();
  if (props.some((p) => /^(outline|box-shadow)/.test(p)) && /focus/.test(s)) return '--state-focus-ring';
  if (/:disabled|\.dis\b|\.is-off|aria-disabled/.test(s)) return '--state-disabled-bg／-fg／-border';
  if (/\.on\b|\.sel\b|aria-(checked|selected|current)|:checked/.test(s)) return props.some((p) => /background/.test(p)) ? '--state-selected-bg 或 --state-checked' : '--state-selected-fg 或 --state-checked-fg';
  if (/:hover/.test(s)) return '--state-hover-bg';
  if (props.every((p) => /radius/.test(p))) return '--control-radius';
  if (props.every((p) => /^padding/.test(p))) return '--control-padding-x';
  if (props.every((p) => /^(color|background(-color)?|border(-color)?)$/.test(p))) return '--color-*（改主題色）';
  return '--state-*／--control-*';
}

export default {
  name: 'class-override',
  level: 'error',
  explain: [
    '抓：專案樣式選到套件元件的 class（例：.btn { background }、.seg .on { color }），改到外觀。',
    '修：改 token，元件會一起變：狀態 --state-hover-bg、--state-selected-bg/fg、--state-checked、--state-disabled-*、--state-focus-ring；尺寸 --control-height-sm|md|lg、--control-padding-x、--control-radius。',
    '   只想改某一處：在外層包一層 class，在外層設 token（.danger-zone { --state-checked: var(--color-danger) }）。',
    '不抓：只改擺放位置與大小（width、margin、flex、grid、position…）、設定 --* 變數。',
  ],
  check(m, ix, report) {
    for (const r of m.rules) {
      if (r.sel.startsWith('@')) continue;
      const props = r.decls.map((d) => d.prop).filter((p) => !p.startsWith('--') && !LAYOUT.test(p));
      if (r.decls.some((d) => d.prop === 'display' && d.value !== 'none')) props.push('display');
      if (!props.length) continue;
      const hit = splitSel(r.sel).find((alt) => {
        const cs = compounds(alt);
        const last = cs[cs.length - 1];
        if (!last) return false;
        if (last.cls.some((c) => ix.$distinct.has(c))) return true;
        // 選到套件元件裡面的元素：最後一段沒有專案自己的 class，前面有套件 class
        return last.cls.every((c) => ix.$classes.has(c)) && cs.slice(0, -1).some((c) => c.cls.some((k) => ix.$distinct.has(k)));
      });
      if (!hit) continue;
      const uniq = [...new Set(props)];
      report({ at: r.at, msg: `${hit} { ${uniq.slice(0, 3).join(', ')}${uniq.length > 3 ? '…' : ''} } → 改 ${hint(hit, uniq)}` });
    }
  },
};
