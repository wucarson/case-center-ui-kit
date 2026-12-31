import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { accountButtonClass, accountHas, accountInitial, accountItemClass, accountLabel, accountPanelClass, type AccountItem, type AccountLanguage, type AccountView } from '@wucarson/amoebic-core/account';
import { PanelControl, focusPanel } from '@wucarson/amoebic-core/panel';
import { sound, soundSummary } from '@wucarson/amoebic-core/sound';
import { Icon } from './Icon';
import { SoundSettings, useSound } from './SoundToggle';
import { cx, styleOf } from './util';

export type { AccountItem, AccountLanguage };
export interface AccountMenuProps {
  name: string;
  /** 職稱或角色 */
  role?: string;
  /** 頭像文字；預設姓名第一個字 */
  initial?: string;
  /** 個人設定、登出等 */
  items: AccountItem[];
  /** 手機選單放音效（頂部列有 SoundToggle 時開） */
  sound?: boolean;
  /** 手機選單放深色模式：目前是否深色；不給就不顯示 */
  dark?: boolean;
  onDarkChange?: (dark: boolean) => void;
  /** 手機選單放語言；不給就不顯示 */
  languages?: AccountLanguage[];
  language?: string;
  onLanguageChange?: (value: string) => void;
  /** 只畫面板，不浮起（展示用） */
  inline?: boolean;
  className?: string;
  style?: string | CSSProperties;
}

/** 帳號選單：電腦是頭像下方的選單；手機從底部滑出，並收進音效、深色模式、語言。規則在 core/account.ts。 */
export function AccountMenu({ name, role, initial, items, sound: withSound, dark, onDarkChange, languages, language, onLanguageChange, inline, className, style }: AccountMenuProps) {
  const s = useSound(), [open, setOpen] = useState(false), [view, setView] = useState<AccountView>('main');
  const btn = useRef<HTMLButtonElement>(null), dlg = useRef<HTMLDialogElement>(null), ctl = useRef<PanelControl | null>(null), now = useRef(view), from = useRef<AccountView | null>(null);
  now.current = view;
  const go = (v: AccountView) => { from.current = now.current; setView(v); };
  useEffect(() => {
    if (inline) return;
    const c = new PanelControl(dlg.current!, btn.current!, { sheet: true, change: (o) => { from.current = null; if (o) setView('main'); setOpen(o); }, back: () => { if (now.current === 'main') return false; go('main'); return true; } });
    ctl.current = c; return () => c.destroy();
  }, [inline]);
  // 換層後焦點：進下一層＝返回鈕；回上一層＝剛才那一列
  useEffect(() => { if (!from.current || !open) return; if (view === 'main') focusPanel(dlg.current, `[data-to="${from.current}"]`); else focusPanel(dlg.current); from.current = null; }, [view, open]);
  const muted = !!withSound && !s.on, a = accountInitial(name, initial), close = () => ctl.current?.close();
  const x = <button type="button" className="acm-x end" aria-label="關閉" onClick={close}><Icon name="x" /></button>;
  const sub = (title: string, body: ReactNode) => <><div className="acm-h"><button type="button" className="acm-x" aria-label="返回" onClick={() => go('main')}><Icon name="chevronLeft" /></button><div><b>{title}</b></div>{x}</div>{body}</>;
  const tg = <span className="tg"><i /></span>;
  const body = view === 'sound' ? sub('音量與音色', <SoundSettings bare />)
    : view === 'lang' ? sub('語言', <div role="radiogroup" aria-label="語言">{languages?.map((l) => <button key={l.value} type="button" className="acm-i" role="radio" aria-checked={l.value === language} onClick={() => { onLanguageChange?.(l.value); go('main'); }}><span>{l.label}</span><Icon name="check" /></button>)}</div>)
    : <>
      <div className="acm-h"><i className="acm-a" aria-hidden="true">{a}</i><div><b>{name}</b>{role && <small>{role}</small>}</div>{x}</div>
      {(withSound || dark !== undefined || languages) && <div className="acm-m">
        {withSound && <><button type="button" className="acm-i" role="switch" aria-checked={s.on} onClick={() => sound.set({ on: !s.on })}><Icon name="volume" /><span>音效</span>{tg}</button>
          <button type="button" className="acm-i" data-to="sound" onClick={() => go('sound')}><Icon name="tune" /><span>音量與音色</span><small>{soundSummary(s)}</small><Icon name="chevronRight" className="go" /></button></>}
        {dark !== undefined && <button type="button" className="acm-i" role="switch" aria-checked={dark} onClick={() => onDarkChange?.(!dark)}><Icon name="moon" /><span>深色模式</span>{tg}</button>}
        {languages && <button type="button" className="acm-i" data-to="lang" onClick={() => go('lang')}><Icon name="globe" /><span>語言</span><small>{languages.find((l) => l.value === language)?.label}</small><Icon name="chevronRight" className="go" /></button>}
      </div>}
      <div className="acm-n">{items.map((it) => <button key={it.label} type="button" className={accountItemClass(it.danger)} onClick={() => { close(); it.onSelect?.(); }}>{it.icon && <Icon name={it.icon} />}<span>{it.label}</span></button>)}</div>
    </>;
  if (inline) return <div className={cx(accountPanelClass(true), className)} style={styleOf(style)} role="group" aria-label="帳號選單">{body}</div>;
  return (
    <div className={cx('acm', className)} data-has={accountHas(withSound, dark, languages)} style={styleOf(style)}>
      <button ref={btn} type="button" className={accountButtonClass(muted)} aria-label={accountLabel(name, muted)} aria-haspopup="dialog" aria-expanded={open} onClick={() => ctl.current?.toggle()}><i aria-hidden="true">{a}</i><span>{name}</span></button>
      <dialog ref={dlg} className={accountPanelClass()} aria-label="帳號選單">{body}</dialog>
    </div>
  );
}
