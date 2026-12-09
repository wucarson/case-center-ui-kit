import { Button, Icon } from '@wucarson/amoebic-react';
import { ERRORS, ERROR_TRACE, type ErrorAction, type ErrorCode } from '../../../shared/pages';

/** 錯誤頁：狀態碼（淡、讀屏不念）→ 標題 → 說明 → 一個主要＋一個次要 → 追蹤編號。?code=404｜403｜500｜maintenance｜offline */
export default function ErrorPage() {
  const code = (new URLSearchParams(location.search).get('code') || '404') as ErrorCode;
  const e = ERRORS[code] || ERRORS['404'];
  const run = (a: ErrorAction) => (a.act === 'back' ? history.back() : a.act === 'reload' ? location.reload() : location.assign(a.href || '/'));
  const page = (
    <div className="ly-page ly-error" data-layout="error-page">
      {e.code ? <p className="ly-error-code" aria-hidden="true">{e.code}</p> : e.icon && <span className="ly-error-icon"><Icon name={e.icon} /></span>}
      <h1 className="ly-error-title">{e.title}</h1>
      <p className="ly-error-msg">{e.msg}</p>
      {(e.primary || e.secondary || e.link) && (
        <div className="ly-error-actions">
          {e.secondary && <Button variant="outline" size="lg" onClick={() => run(e.secondary!)}>{e.secondary.label}</Button>}
          {e.link && <a href={e.link.href}>{e.link.label}</a>}
          {e.primary && <Button size="lg" icon={e.primary.icon} onClick={() => run(e.primary!)}>{e.primary.label}</Button>}
        </div>
      )}
      {e.trace && <p className="ly-error-foot">追蹤編號 <code>{ERROR_TRACE.id}</code>・{ERROR_TRACE.time}</p>}
    </div>
  );
  // 維護中、離線：還沒進系統，整頁置中；其他放在外框的內容區
  return code === 'maintenance' || code === 'offline' ? <main className="ly-error-page">{page}</main> : <main className="ly-main">{page}</main>;
}
