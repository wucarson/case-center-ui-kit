// 常見組合用錯（警告）：群組欄位沒加 group；表格儲存格塞 HTML 字串
export default {
  name: 'pattern',
  level: 'warn',
  explain: [
    '抓 1：單選、勾選清單、日期放在 FormField 裡卻沒加 group（React／Vue：group；Angular：[group]="true"）。沒加會多包一層框、標籤也對不到群組。',
    '抓 2：用 DataTable 的檔案裡把 HTML 字串塞進儲存格（dangerouslySetInnerHTML、v-html、[innerHTML]、"<span…>" 字串）。',
    '修 2：儲存格放元件用自訂儲存格：React cells={{ key: (row) => <StatusBadge … /> }}、Vue <template #cell-key="{ row }">、Angular <ng-template ccCell="key" let-row>。',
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
    if (!m.els.some((el) => el.comp === 'DataTable')) return;
    for (const el of m.els) for (const k of ['dangerouslySetInnerHTML', 'v-html', 'innerHTML']) if (el.a[k]) report({ at: el.at, msg: `${k} 塞 HTML → 表格儲存格改用 ${m.fw === 'react' ? 'cells' : m.fw === 'vue' ? '#cell-欄位' : 'ccCell'}` });
    for (const s of m.htmlStrings) report({ at: s, msg: `HTML 字串 → 表格儲存格改用 ${m.fw === 'react' ? 'cells' : m.fw === 'vue' ? '#cell-欄位' : 'ccCell'}` });
  },
};
