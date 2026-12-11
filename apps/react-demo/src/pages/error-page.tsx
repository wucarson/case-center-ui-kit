import { useEffect, useState } from 'react';
import { Button, ErrorArt, Icon } from '@wucarson/amoebic-react';
import { ERRORS, ERROR_TRACE, copyPageUrl, isFullPageError, type ErrorAction, type ErrorCode } from '../../../shared/pages';

/** 錯誤頁：主視覺（霓虹燈管彎成狀態碼或圖示，讀屏不念）→ 標題 → 說明 → 一個主要＋一個次要 → 追蹤編號。?code=見 ERROR_CODES */
export default function ErrorPage() {
  const code = (new URLSearchParams(location.search).get('code') || '404') as ErrorCode;
  const e = ERRORS[code] || ERRORS['404'];
  // 429：倒數結束才能重試；複製網址：按下後改成「已複製」
  const [left, setLeft] = useState(e.wait ?? 0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const run = (a: ErrorAction) => {
    if (a.act === 'back') history.back();
    else if (a.act === 'reload') location.reload();
    else if (a.act === 'copy') copyPageUrl().then(() => setCopied(true), () => {});
    else location.assign(a.href || '/');
  };
  const p = e.primary;
  const primaryLabel = p && (left > 0 ? `${p.label}（${left} 秒）` : copied ? '已複製網址' : p.label);
  const page = (
    <div className="ly-page ly-error" data-layout="error-page">
      <ErrorArt code={code}>{e.code ? <p className="ly-error-code">{e.code}</p> : e.icon && <span className="ly-error-icon"><Icon name={e.icon} /></span>}</ErrorArt>
      <h1 className="ly-error-title">{e.title}</h1>
      <p className="ly-error-msg">{e.msg}</p>
      {(p || e.secondary || e.link) && (
        <div className="ly-error-actions">
          {e.secondary && <Button variant="outline" size="lg" onClick={() => run(e.secondary!)}>{e.secondary.label}</Button>}
          {e.link && <a href={e.link.href}>{e.link.label}</a>}
          {p && <Button size="lg" icon={copied ? 'check' : p.icon} disabled={left > 0} onClick={() => run(p)}>{primaryLabel}</Button>}
        </div>
      )}
      {e.trace && <p className="ly-error-foot">追蹤編號 <code>{ERROR_TRACE.id}</code>・{ERROR_TRACE.time}</p>}
    </div>
  );
  return isFullPageError(code) ? <main className="ly-error-page">{page}</main> : <main className="ly-main">{page}</main>;
}
