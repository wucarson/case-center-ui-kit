/**
 * 指令面板 command-palette（contracts/command-palette.json）：⌘K／Ctrl+K 打開 dialog.cmdp-dl（畫面上方；小螢幕全螢幕）。
 * 輸入框 role=combobox（aria-controls 指到結果、aria-activedescendant 指到目前這項）；結果 role=listbox，每組 role=group＋標題。
 * 上下移動（到底繞回、跳過停用）、Home／End、Enter 執行並關閉；Esc 先清掉輸入，再按一次關閉，焦點回到原位。
 * 原則：每個指令畫面上都要有其他地方能做到，面板只是捷徑。
 */
import type { IconName } from './icons';

export interface CommandItem { id: string; label: string; icon?: IconName; description?: string; shortcut?: string; disabled?: boolean }
export interface CommandGroup { label: string; items: CommandItem[] }
export const COMMAND_TEXT = { placeholder: '搜尋頁面、案件或動作…', input: '搜尋指令', results: '結果', loading: '搜尋中…', emptyHint: '換個關鍵字，或用案件編號搜尋', dialog: '指令面板' };
export const commandEmpty = (q: string) => `找不到「${q}」`;

/** 篩選名稱與說明（不分大小寫）；同一個 id 只留第一個；空的群組拿掉 */
export function filterCommands(groups: CommandGroup[], q: string): CommandGroup[] {
  const k = q.trim().toLowerCase();
  if (!k) return groups;
  const seen = new Set<string>();
  return groups.map((g) => ({ label: g.label, items: g.items.filter((it) => (it.label.toLowerCase().includes(k) || (it.description ?? '').toLowerCase().includes(k)) && !seen.has(it.id) && !!seen.add(it.id)) })).filter((g) => g.items.length);
}
export const flatCommands = (groups: CommandGroup[]) => groups.flatMap((g) => g.items);
/** 第一個沒停用的（輸入後自動成為目前這項） */
export const firstEnabled = (items: CommandItem[]) => Math.max(0, items.findIndex((it) => !it.disabled));
/** 上下移動：到底繞回，跳過停用 */
export function moveActive(items: CommandItem[], at: number, d: 1 | -1) {
  const n = items.length;
  if (!n) return -1;
  let i = at;
  for (let s = 0; s < n; s++) { i = (i + d + n) % n; if (!items[i].disabled) return i; }
  return at;
}
/** 快捷鍵：mod+k（Mac ⌘K、其他 Ctrl+K） */
export function isHotkey(e: KeyboardEvent, combo = 'mod+k') {
  const ks = combo.toLowerCase().split('+'), key = ks[ks.length - 1];
  const mod = ks.includes('mod'), mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return e.key.toLowerCase() === key && (!mod || (mac ? e.metaKey : e.ctrlKey)) && (ks.includes('shift') === e.shiftKey);
}
