import { Breadcrumb, Button, Sidebar, TagSearch } from '@wucarson/amoebic-react';
import { useEffect, useState } from 'react';
import { CASE_TAGS, SHELL, currentTheme, setTheme, shellPageLabel, watchShellSize } from '../../../shared/pages';
import Dashboard from './dashboard';

/** 外框：側欄（可收成圖示列；769–1024px 預設收合）＋頂部列區塊（側欄鈕、麵包屑｜系統狀態 → 搜尋 → 語言 → 深淺色 → 通知 → 帳號；768px 以下搜尋收成圖示鈕）＋內容區。 */
export default function Shell() {
  const [page, setPage] = useState('home');
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState(false);
  const [mini, setMini] = useState(false);
  const [phone, setPhone] = useState(false);
  useEffect(() => watchShellSize(setMini, setPhone), []);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  const menu = () => (phone ? setOpen(!open) : setMini(!mini));
  const [theme, setT] = useState(currentTheme);
  const flip = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); setT(t); };
  return (
    <div className="ly-shell">
      <aside className={open ? 'ly-nav open' : 'ly-nav'}>
        <Sidebar groups={SHELL.groups} value={page} onChange={(k) => { setPage(k); setOpen(false); }} collapsed={mini && !phone} onCollapsedChange={phone ? undefined : setMini} brand={SHELL.brand} aria-label="主選單" />
      </aside>
      <div className="ly-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
      <header className={find ? 'ly-top is-search' : 'ly-top'}>
        <div className="ly-top-start">
          <Button variant="ghost" icon="menu" className="ly-top-menu" aria-label={phone ? (open ? '關閉選單' : '開啟選單') : mini ? '展開側欄' : '收合側欄'} aria-expanded={phone ? open : !mini} onClick={menu} />
          <Breadcrumb items={[{ label: SHELL.brand.name, href: '#' }, { label: shellPageLabel(page) }]} onNavigate={(_, e) => { e.preventDefault(); setPage('home'); }} />
        </div>
        <div className="ly-top-end">
          <span className="ly-top-status"><span>連線正常</span></span>
          <TagSearch tags={CASE_TAGS} label="搜尋案件、工單" placeholder="搜尋（⌘K）" className="ly-top-search" />
          <Button variant="ghost" icon={find ? 'x' : 'search'} className="ly-top-find" aria-label={find ? '關閉搜尋' : '搜尋'} aria-expanded={find} onClick={() => setFind(!find)} />
          <Button variant="ghost" icon="globe" className="ly-top-lang" aria-haspopup="menu" aria-label="語言：繁體中文" />
          <Button variant="ghost" icon={theme === 'dark' ? 'sun' : 'moon'} className="ly-top-theme" aria-label={theme === 'dark' ? '切換成淺色模式' : '切換成深色模式'} onClick={flip} />
          <Button variant="ghost" icon="bell" className="ly-top-bell" data-count={SHELL.notices} aria-label={`通知 ${SHELL.notices} 則`} />
          <Button variant="ghost" className="ly-top-user" aria-haspopup="menu" aria-label={`帳號：${SHELL.user.name}`}><i>{SHELL.user.initial}</i><span>{SHELL.user.name}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></Button>
        </div>
      </header>
      <main className="ly-main"><Dashboard /></main>
    </div>
  );
}
