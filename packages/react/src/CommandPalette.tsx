import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { COMMAND_TEXT, commandEmpty, filterCommands, firstEnabled, flatCommands, isHotkey, moveActive, type CommandGroup, type CommandItem } from '@wucarson/amoebic-core/command';
import { highlightParts, markClass } from '@wucarson/amoebic-core/mark';
import { useControlled } from './form';
import { Icon } from './Icon';
import { Kbd } from './Kbd';
import { cx, styleOf } from './util';

export type { CommandGroup, CommandItem };
export interface CommandPaletteProps {
  groups: CommandGroup[];
  /** 最近使用：還沒輸入時列在最前面 */
  recent?: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItem) => void;
  /** 快捷鍵（預設 mod+k：Mac ⌘K、其他 Ctrl+K）；false＝不綁 */
  hotkey?: string | false;
  /** 直接放在頁面裡（不是對話框）：展示、或放在側欄 */
  inline?: boolean;
  /** 輸入的字（受控） */
  query?: string;
  defaultQuery?: string;
  /** 給了就改成遠端搜尋：不在本地篩選，groups 就是結果 */
  onSearch?: (q: string) => void;
  loading?: boolean;
  /** 找不到時的第二行說明 */
  emptyText?: string;
  /** 底部的按鍵說明 */
  footer?: boolean;
  /** 快捷鍵用 Mac 符號（預設依系統） */
  mac?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 指令面板：⌘K／Ctrl+K 搜尋頁面、案件、動作並直接執行。規則在 core/command.ts。 */
export function CommandPalette({ groups, recent, open, defaultOpen, onOpenChange, onSelect, hotkey = 'mod+k', inline, query, defaultQuery, onSearch, loading, emptyText = COMMAND_TEXT.emptyHint, footer = true, mac, className, style }: CommandPaletteProps) {
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange, false);
  const [q, setQ] = useControlled(query, defaultQuery, undefined, '');
  const [at, setAt] = useState(-1), [press, setPress] = useState(-1);
  const dlg = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null), back = useRef<HTMLElement | null>(null);
  const id = useId();
  const shown = useMemo(() => {
    const all = recent?.length ? [{ label: '最近使用', items: recent }, ...groups] : groups;
    return onSearch ? groups : q.trim() ? filterCommands(all, q) : all;
  }, [groups, recent, q, onSearch]);
  const flat = flatCommands(shown);
  const act = at >= 0 && at < flat.length ? at : flat.length ? firstEnabled(flat) : -1;

  useEffect(() => {
    if (inline || hotkey === false) return;
    const on = (e: globalThis.KeyboardEvent) => { if (isHotkey(e, hotkey)) { e.preventDefault(); setOpen(!isOpen); } };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [inline, hotkey, isOpen, setOpen]);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (isOpen && !d.open) { back.current = document.activeElement as HTMLElement | null; d.showModal(); input.current?.focus(); }
    if (!isOpen && d.open) { d.close(); back.current?.focus?.(); }
  }, [isOpen]);

  const search = (v: string) => { setQ(v); setAt(-1); onSearch?.(v); };
  const close = () => { if (!inline) { setOpen(false); search(''); } };
  const run = (it: CommandItem | undefined) => { if (!it || it.disabled) return; onSelect?.(it); close(); };
  const esc = () => (q ? search('') : close());
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') setAt(moveActive(flat, act, k === 'ArrowDown' ? 1 : -1));
    else if (k === 'Home' || k === 'End') setAt(k === 'Home' ? moveActive(flat, -1, 1) : moveActive(flat, 0, -1));
    else if (k === 'Enter') run(flat[act]);
    else if (k === 'Escape') esc();
    else return;
    e.preventDefault();
  };

  let i = 0;
  const panel = (
    <div className={cx('cmdp', className)} style={inline ? styleOf(style) : undefined}>
      <div className="cmdp-q"><Icon name="search" /><input ref={input} role="combobox" aria-expanded="true" aria-controls={id + '-l'} aria-autocomplete="list" aria-activedescendant={act >= 0 ? `${id}-o${act}` : undefined}
        aria-label={COMMAND_TEXT.input} placeholder={COMMAND_TEXT.placeholder} value={q} onChange={(e) => search(e.target.value)} onKeyDown={onKey} /></div>
      {loading && <div className="cmdp-s" role="status"><span className="spn sm" aria-hidden="true" />{COMMAND_TEXT.loading}</div>}
      <div className="cmdp-l" role="listbox" id={id + '-l'} aria-label={COMMAND_TEXT.results}>
        {shown.map((g, gi) => (
          <div key={g.label} className="cmdp-g" role="group" aria-labelledby={`${id}-g${gi}`}><div className="cmdp-h" id={`${id}-g${gi}`}>{g.label}</div>
            {g.items.map((it) => {
              const k = i++, on = k === act;
              return (
                <div key={it.id} className={cx('cmdp-o', on && 'hl', on && press === k && 'is-press', it.disabled && 'dis')} role="option" id={`${id}-o${k}`} aria-selected={on} aria-disabled={it.disabled ? 'true' : undefined}
                  onMouseMove={() => { if (!it.disabled && k !== act) setAt(k); }} onPointerDown={(e) => { e.preventDefault(); if (!it.disabled) { setAt(k); setPress(k); } }}
                  onPointerUp={() => setPress(-1)} onPointerLeave={() => setPress(-1)} onClick={() => run(it)}>
                  {it.icon && <Icon name={it.icon} />}
                  <span className="cmdp-t">{highlightParts(it.label, q.trim()).map((p, j) => (p.match ? <mark key={j} className={markClass()}>{p.text}</mark> : p.text))}</span>
                  {it.description && <span className="cmdp-d">{it.description}</span>}
                  {it.shortcut && <Kbd keys={it.shortcut} mac={mac} />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {!loading && q.trim() && !flat.length && <div className="cmdp-e" role="status"><b>{commandEmpty(q.trim())}</b>{emptyText}</div>}
      {footer && <div className="cmdp-f" aria-hidden="true"><span><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd>移動</span><span><kbd className="kbd">↵</kbd>開啟</span><span><kbd className="kbd">Esc</kbd>關閉</span></div>}
    </div>
  );
  if (inline) return panel;
  return (
    <dialog ref={dlg} className="cmdp-dl" aria-label={COMMAND_TEXT.dialog} style={styleOf(style)} onCancel={(e) => { e.preventDefault(); esc(); }} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      {isOpen && panel}
    </dialog>
  );
}
