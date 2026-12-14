/**
 * 按鍵 kbd（contracts/kbd.json）：一個按鍵一個 <kbd>；'mod+K'：Mac 顯示 ⌘、其他系統顯示 Ctrl。
 */
const MAC: Record<string, string> = { mod: '⌘', alt: '⌥', shift: '⇧', ctrl: '⌃', enter: '↵' };
const PC: Record<string, string> = { mod: 'Ctrl', alt: 'Alt', shift: 'Shift', ctrl: 'Ctrl', enter: 'Enter' };

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const shortcutKeys = (combo: string, mac = isMac()) => combo.split('+').map((k) => (mac ? MAC : PC)[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k));
export const kbdClass = (raised?: boolean, pressed?: boolean) => ['kbd', raised && 'raised', pressed && 'is-press'].filter(Boolean).join(' ');
