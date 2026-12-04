// 手刻元件：套件已有對應元件，卻用原生元素或 role 自己做。
// 建議看內容挑元件（依規格檔的「不適合時改用」）：選項數量、可不可以複選、是不是一段期間。
import { shown } from '../util.mjs';

/** 某元件在這個框架的寫法：spec 規格名、comp React 元件名（同一規格有多個元件時用，例 CheckboxList） */
function name(ix, spec, fw, comp) {
  if (!comp) return shown(ix, spec, fw);
  const i = ix.names[spec].react.indexOf(comp);
  const n = ix.names[spec][fw === 'html' ? 'react' : fw]?.[i] || comp;
  return n.startsWith('<') ? n : `<${n}>`;
}

/** 同一組：有 name 用 name，沒有用祖父元素（<label><input></label> 包一層的常見寫法） */
const groupKey = (el) => (el.a.name?.v ? 'n:' + el.a.name.v : el.a.name ? null : el.parent?.parent || el.parent);
const dynamic = (el) => el.hasText || el.kids.some((k) => k.loop);

export default {
  name: 'hand-made',
  level: 'error',
  explain: [
    '抓：原生 <button>、<select>、<table>、<input type=checkbox|radio|date|time|file>，或 role="switch|tablist|radiogroup|listbox|menu|alertdialog…" 自己做的元件。',
    '建議依內容挑：<select> 2–5 個固定選項 → RadioGroup、超過 5 個或由資料產生 → Combo、multiple → MultiSelect；同一組多個勾選框 → CheckboxList；單選超過 5 個 → Combo；並排兩個日期 → PeriodPicker。',
    '修：改用 → 後面的元件，外觀、鍵盤、讀屏都由元件處理；拿不準時 npx amoebic explain <元件> 看使用時機。',
    '不抓：一般表單彈窗（<dialog>、role="dialog"，套件只有確認對話框）、Angular <button ccButton>、用套件 class 照規格拼的結構（由 markup 檢查）。',
  ],
  check(m, ix, report) {
    const N = (spec, comp) => name(ix, spec, m.fw, comp);
    const groups = new Map(), done = new Set();   // 同一組的單選、勾選、並排日期只回報第一個
    const native = m.els.filter((el) => {
      if (el.comp || !/^[a-z][a-z0-9]*$/.test(el.tag)) return false;
      const ours = (c) => ix.$distinct.has(c) || !!ix.$custom?.has(c);   // 套件結構，或專案元件草稿（amoebic-custom）
      if ([...el.cls, ...el.maybe].some(ours)) return false;
      for (let p = el.parent; p; p = p.parent) if (p.cls && p.cls.some(ours)) return false;
      return true;
    });
    const keyOf = (el, t) => (t === 'date' ? el.parent : groupKey(el));
    for (const el of native) {
      const t = el.a.type?.v?.toLowerCase();
      if (el.tag !== 'input' || !['radio', 'checkbox', 'date'].includes(t)) continue;
      const key = keyOf(el, t);
      if (key === null) continue;   // name 是變數：分不出組
      const list = groups.get(t) || groups.set(t, new Map()).get(t);
      (list.get(key) || list.set(key, []).get(key)).push(el);
    }
    const sameGroup = (el, t) => groups.get(t)?.get(keyOf(el, t)) || [el];

    for (const el of native) {
      if (done.has(el)) continue;
      const type = el.a.type?.v?.toLowerCase(), role = el.a.role?.v;
      const hit = ix.native.find((n) => (n.tag ? n.tag === el.tag && (!n.type || n.type === type) : n.role === role));
      if (!hit) continue;
      let msg = `${hit.tag ? `<${el.tag}${hit.type ? ` type="${type}"` : ''}>` : `role="${role}"`} → ${N(hit.use)}`;

      if (el.tag === 'select') {
        const opts = el.kids.filter((k) => k.tag === 'option' && k.a.value?.v !== '' && !k.a.disabled).length;
        if (el.a.multiple) msg = `<select multiple> → ${N('multi-select')}`;
        else if (opts > 5) msg = `<select>（${opts} 個選項）→ ${N('combo')}`;
        else if (opts >= 2 && !dynamic(el)) msg = `<select>（${opts} 個選項）→ ${N('radio-group')}（2–5 個選項都要看得到）`;
        else msg = `<select>（選項由資料或外部產生）→ ${N('combo')}；固定 2–5 個選項改 ${N('radio-group')}`;
      } else if (el.tag === 'input' && (type === 'radio' || type === 'checkbox' || type === 'date')) {
        const g = sameGroup(el, type);
        g.forEach((x) => done.add(x));
        const n = g.length, loop = g.some((x) => x.loop || x.parent?.loop);
        if (type === 'radio') msg = n > 5 ? `<input type="radio"> ×${n} → ${N('combo')}（超過 5 個選項）` : `<input type="radio">${n > 1 ? ` ×${n}` : ''} → ${N('radio-group')}`;
        else if (type === 'checkbox') msg = n > 1 || loop ? `<input type="checkbox">${n > 1 ? ` ×${n}` : ''}（同一組）→ ${N('checkbox', 'CheckboxList')}` : `<input type="checkbox"> → ${N('checkbox')}（切換後立即生效用 ${N('switch')}）`;
        else msg = n === 2 ? `<input type="date"> ×2 → 一段期間用 ${N('period-picker')}；各自獨立用 ${N('date-picker')}` : `<input type="date"> → ${N('date-picker')}`;
      } else if (role === 'listbox' && el.a['aria-multiselectable']?.v === 'true') {
        msg = `role="listbox" aria-multiselectable → ${N('multi-select')}`;
      } else if (role === 'radiogroup') {
        const n = el.kids.filter((k) => k.a.role?.v === 'radio').length;
        if (n > 5) msg = `role="radiogroup"（${n} 個選項）→ ${N('combo')}（超過 5 個選項）`;
      }
      report({ at: el.at, msg });
    }
  },
};
