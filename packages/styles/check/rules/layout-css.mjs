// 自己寫排版、卡片樣式（警告）：排列積木（.ly-stack／.ly-row／.ly-grid）、區塊卡片（.ly-panel）已經有的，不要再寫一份
import { splitSel } from '../parse.mjs';
import { compounds } from '../util.mjs';

// 只做排列的屬性：整條規則只有這些，就是在做排列積木的事
const ARRANGE = /^(display|flex-direction|flex-flow|flex-wrap|gap|row-gap|column-gap|align-items|align-content|justify-content|justify-items|place-items|place-content|grid-template-columns|grid-template-rows|grid-auto-flow|grid-auto-rows|grid-auto-columns|min-width)$/;
const CARD = { bg: /^background(-color)?$/, radius: /^border(-.+)?-radius$/, shadow: /^box-shadow$/, pad: /^padding(-.+)?$/ };

export default {
  name: 'layout-css',
  level: 'warn',
  explain: [
    '抓 1：一條樣式只寫排列（display: flex／grid 加 gap、方向、對齊、欄數）→ 改用排列積木，間距用 data-gap（--space-* 級距）：',
    '   直向 <div class="ly-stack" data-gap="3">、橫向可換行 <div class="ly-row">、等寬格線 <div class="ly-grid" data-cols="3">（窄時自動減欄，不用寫 @media）。',
    '抓 2：自己做卡片（底色＋圓角，再加陰影或內距）→ <section class="ly-panel">，標題列用 <header class="ly-panel-head">。',
    '不抓：inline-flex、還有其他外觀屬性的樣式、元件草稿（amoebic-custom）自己的 class、:root。',
    '說明：npx amoebic explain 堆疊｜橫排｜格線｜區塊卡片',
  ],
  check(m, ix, report) {
    for (const r of m.rules) {
      if (!r.sel || r.sel.startsWith('@') || r.keep) continue;
      const alts = splitSel(r.sel);
      // 草稿元件、根元素、套件自己的 class 不管（套件 class 另由 class-override 檢查）
      if (alts.every((alt) => { const last = compounds(alt).at(-1); return !last || /^(:root|html|body)$/.test(alt.trim()) || last.cls.some((c) => ix.$custom?.has(c) || ix.$classes?.has(c)); })) continue;
      const props = r.decls.map((d) => d.prop).filter((p) => !p.startsWith('--'));
      if (!props.length) continue;
      const display = r.decls.find((d) => d.prop === 'display')?.value.trim();
      if ((display === 'flex' || display === 'grid') && props.every((p) => ARRANGE.test(p)) && props.some((p) => p !== 'display' && p !== 'min-width')) {
        const grid = display === 'grid', col = r.decls.some((d) => d.prop === 'flex-direction' && /column/.test(d.value));
        report({ at: r.at, msg: `${alts[0].trim()} 只做排列 → 改用 ${grid ? '<div class="ly-grid" data-cols="2|3|4">' : col ? '<div class="ly-stack" data-gap="1–8">' : '<div class="ly-row" data-gap="1–8">'}，不寫排版 CSS` });
        continue;
      }
      const has = (k) => props.some((p) => CARD[k].test(p));
      if (has('bg') && has('radius') && (has('shadow') || has('pad'))) report({ at: r.at, msg: `${alts[0].trim()} 自己做卡片 → <section class="ly-panel">（標題列 .ly-panel-head）` });
    }
  },
};
