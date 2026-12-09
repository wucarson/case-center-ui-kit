import { Button, Sidebar, TagSearch } from '@wucarson/amoebic-react';
import { useState } from 'react';
import { CASE_TAGS, SHELL } from '../../../shared/pages';
import Dashboard from './dashboard';

/** 外框：側欄（帳號在底部）＋頂部列（768px 以下的選單鈕｜系統狀態 → 搜尋 → 通知）＋內容區。 */
export default function Shell() {
  const [page, setPage] = useState('home');
  const [open, setOpen] = useState(false);
  return (
    <div className="ly-shell">
      <aside className={open ? 'ly-nav open' : 'ly-nav'}>
        <Sidebar groups={SHELL.groups} value={page} onChange={(k) => { setPage(k); setOpen(false); }} brand={SHELL.brand} user={SHELL.user} aria-label="主選單" />
      </aside>
      <header className="ly-top">
        <div className="ly-top-start">
          <Button variant="ghost" icon="menu" className="ly-top-menu" aria-label={open ? '關閉選單' : '開啟選單'} aria-expanded={open} onClick={() => setOpen(!open)} />
        </div>
        <div className="ly-top-end">
          <span className="ly-top-status"><span>連線正常</span></span>
          <TagSearch tags={CASE_TAGS} label="搜尋案件、工單" placeholder="搜尋（⌘K）" className="ly-top-search" />
          <Button variant="ghost" icon="bell" className="ly-top-bell" data-count={SHELL.notices} aria-label={`通知 ${SHELL.notices} 則`} />
        </div>
      </header>
      <main className="ly-main"><Dashboard /></main>
    </div>
  );
}
