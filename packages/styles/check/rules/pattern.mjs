// 常見組合用錯（警告）：群組欄位沒加 group；表格儲存格塞 HTML 字串或自己放核取方塊；組合積木（blocks/*.json）拼錯
const inCls = (el, c) => { for (let p = el.parent; p; p = p.parent) if (p.cls?.includes(c)) return p; return null; };
const sizeOf = (el) => (el.a.size ? (el.a.size.bound ? null : el.a.size.v) : isPrimaryEl(el) ? 'lg' : 'sm');   // 主要按鈕預設 lg（48），其他預設 sm（32）
const isPrimaryEl = (el) => !el.a.variant || el.a.variant.v === 'primary';
const isPrimary = (el) => el.comp === 'Button' && !el.spread && (!el.a.variant || el.a.variant.v === 'primary');
const under = (root) => { const out = [], stack = [...root.kids].reverse(); while (stack.length) { const k = stack.pop(); out.push(k); stack.push(...[...k.kids].reverse()); } return out; };
export default {
  name: 'pattern',
  level: 'warn',
  explain: [
    '抓 1：單選、勾選清單、日期放在 FormField 裡卻沒加 group（React／Vue：group；Angular：[group]="true"）。沒加會多包一層框、標籤也對不到群組。',
    '抓 2：用 DataTable 的檔案裡把 HTML 字串塞進儲存格（dangerouslySetInnerHTML、v-html、[innerHTML]、"<span…>" 字串），或自己放核取方塊做勾選（改用 selectable）。',
    '修 2：儲存格放元件用自訂儲存格：React cells={{ key: (row) => <StatusBadge … /> }}、Vue <template #cell-key="{ row }">、Angular <ng-template ccCell="key" let-row>。',
    '抓 3（篩選列）：同一個 .ly-filters 放了兩個以上搜尋框（TagSearch）→ 留一個。 抓 4（區塊標題＋動作）：.ly-panel-head 裡用主要按鈕 → 改 outline 或 ghost、size sm；主要按鈕留給頁面標題列。',
    '抓 5（表單操作列）：主要按鈕不在最後 → 取消在前、送出在最後；按鈕一大一小（主要預設 48、其他 32）→ 都加 size="lg"。',
    '抓 6（表單操作列）：頁面標題列（.ly-head）已有主要按鈕，卡片（.ly-panel）裡的表單又用主要按鈕 → 一頁只留一個主要按鈕，卡片裡的送出改 outline、兩顆一樣大。',
    '抓 7：按鈕用 title 當提示（出現慢、樣式不一致、鍵盤和觸控看不到）→ 外面包 Tooltip（Angular：<span ccTooltip="…">），按鈕本身仍給 aria-label。',
    '組合積木的完整寫法：npx amoebic explain 篩選列｜區塊標題＋動作｜表單操作列 --code',
  ],
  check(m, ix, report) {
    const { field, inner } = ix.group;
    for (const el of m.els) {
      if (el.comp !== field || el.spread || el.a.group) continue;
      const stack = [...el.kids];
      while (stack.length) {
        const k = stack.pop();
        if (k.comp === field) continue;
        if (inner.includes(k.comp)) {
          report({ at: el.at, msg: `${m.fw === 'angular' ? '[ccFormField]' : `<${field}>`} 裡有 ${m.fw === 'angular' ? `[${Object.keys(ix.ng).find((a) => ix.ng[a].name === k.comp)}]` : `<${k.comp}>`} → 加 ${m.fw === 'angular' ? '[group]="true"' : 'group'}` });
          break;
        }
        stack.push(...k.kids);
      }
    }
    // 組合積木
    const bars = new Map();
    for (const el of m.els) if (el.comp === 'TagSearch') { const bar = inCls(el, 'ly-filters'); if (bar) (bars.get(bar) || bars.set(bar, []).get(bar)).push(el); }
    for (const list of bars.values()) for (const el of list.slice(1)) report({ at: el.at, msg: `篩選列第 ${list.indexOf(el) + 1} 個搜尋框 → 一個 .ly-filters 只放一個 ${m.fw === 'angular' ? '[ccTagSearch]' : '<TagSearch>'}` });
    for (const el of m.els) if (isPrimary(el) && inCls(el, 'ly-panel-head')) report({ at: el.at, msg: `區塊標題列用主要按鈕 → variant="outline"（或 ghost）size="sm"` });
    for (const el of m.els) {
      if (!el.cls?.includes('ly-actions')) continue;
      const btns = under(el).filter((k) => k.comp === 'Button');
      const i = btns.findIndex(isPrimary);
      if (i >= 0 && i < btns.length - 1) report({ at: btns[i].at, msg: '表單操作列的主要按鈕不在最後 → 取消（outline）在前、送出（主要）放最後' });
      const sizes = btns.map(sizeOf), want = i >= 0 ? sizes[i] : sizes[0];
      const odd = btns.find((b, k) => sizes[k] && want && sizes[k] !== want);
      if (odd) report({ at: odd.at, msg: `表單操作列按鈕一大一小（${want === 'lg' ? '主要 48、這顆 32' : '這顆 48、主要 32'}）→ 都用 size="lg"` });
    }
    // 一頁一個主要按鈕：標題列已有，卡片裡的小表單就不再用主要
    if (m.els.some((el) => isPrimary(el) && inCls(el, 'ly-head'))) for (const el of m.els) if (isPrimary(el) && inCls(el, 'ly-actions') && inCls(el, 'ly-panel')) report({ at: el.at, msg: '頁面標題列已有主要按鈕 → 卡片裡的送出改 variant="outline"，兩顆一樣大（一頁只留一個主要按鈕）' });
    // 按鈕用 title 當提示 → Tooltip
    const tip = m.fw === 'angular' ? '<span ccTooltip="…">' : '<Tooltip label="…">';
    for (const el of m.els) if (el.comp === 'Button' && el.a.title && !el.spread) report({ at: el.at, msg: `按鈕用 title 當提示 → 外面包 ${tip}，按鈕本身留 aria-label` });
    if (!m.els.some((el) => el.comp === 'DataTable')) return;
    for (const el of m.els) for (const k of ['dangerouslySetInnerHTML', 'v-html', 'innerHTML']) if (el.a[k]) report({ at: el.at, msg: `${k} 塞 HTML → 表格儲存格改用 ${m.fw === 'react' ? 'cells' : m.fw === 'vue' ? '#cell-欄位' : 'ccCell'}` });
    // 儲存格裡自己放核取方塊：Vue 插槽、Angular ng-template 是子元素；React cells 屬性裡的 JSX 不會解析成元素，直接找標籤文字
    const inTable = (el) => { for (let p = el.parent; p; p = p.parent) if (p.comp === 'DataTable') return true; return false; };
    const sel = m.fw === 'react' ? 'selectable selected={…} onSelectedChange={…}' : m.fw === 'vue' ? 'selectable v-model:selected' : 'selectable [(selected)]';
    const msg = `表格儲存格裡放核取方塊 → 改用 DataTable 的 ${sel}（全選、半選、選中列底色、讀屏都內建）`;
    for (const el of m.els) if (el.comp === 'Checkbox' && inTable(el)) report({ at: el.at, msg });
    if (m.fw === 'react') for (const t of m.els) if (t.comp === 'DataTable' && t.end) for (const x of m.text.slice(t.at, t.end).matchAll(/<Checkbox\b/g)) report({ at: t.at + x.index, msg });
    for (const s of m.htmlStrings) report({ at: s, msg: `HTML 字串 → 表格儲存格改用 ${m.fw === 'react' ? 'cells' : m.fw === 'vue' ? '#cell-欄位' : 'ccCell'}` });
  },
};
