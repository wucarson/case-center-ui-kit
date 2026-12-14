// 讀屏名稱：元件需要 label／aria-label 卻沒給
const has = (el, ...names) => names.some((n) => el.a[n]);

export default {
  name: 'a11y-name',
  level: 'error',
  explain: [
    '抓：需要讀屏名稱的元件沒給：開關、勾選沒有 label 也沒有 aria-label；只有圖示的按鈕沒有 aria-label；下拉、日期、表單欄位等必填的 label 沒給。',
    '修：有可見文字就給 label；沒有可見文字給 aria-label（說明這個控制項做什麼，例：aria-label="刪除案件"）。',
    '不抓：屬性用展開（{...p}、v-bind="p"）的元素。',
  ],
  check(m, ix, report) {
    for (const el of m.els) {
      if (!el.comp || el.spread) continue;
      const tag = m.fw === 'angular' ? Object.keys(ix.ng).find((k) => ix.ng[k].name === el.comp && el.a[k] !== undefined) || el.comp : el.comp;
      const label = (m.fw === 'angular' ? `[${tag}]` : `<${tag}>`);
      if (ix.label.either.includes(el.comp) && !el.hasText && !has(el, 'label', 'aria-label', 'aria-labelledby', 'ariaLabel')) report({ at: el.at, msg: `${label} 沒有讀屏名稱 → 加 label 或 aria-label` });
      else if (ix.label.iconOnly.includes(el.comp) && el.a.icon && !el.hasText && !has(el, 'aria-label', 'aria-labelledby', 'ariaLabel', 'title')) report({ at: el.at, msg: `${label} 只有圖示 → 加 aria-label` });
      // Angular 的 label 可能用選擇器本身傳（例：<span ccTooltip="搜尋">）
      else if (ix.label.required.includes(el.comp) && !has(el, 'label') && !(m.fw === 'angular' && (el.a[tag]?.bound || el.a[tag]?.v))) report({ at: el.at, msg: `${label} 缺 label` });
    }
  },
};
