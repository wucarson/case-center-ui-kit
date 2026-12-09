import { useRef, useState } from 'react';
import { Button, Callout, Checkbox, FormField, TextField } from '@wucarson/amoebic-react';

/** 登入頁：品牌 → 卡片（錯誤、帳號、密碼、記住我＋忘記密碼、登入）→ 版本。示範：密碼不是 demo 就顯示錯誤；送出中 1 秒。 */
export default function AuthPage() {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const pw = useRef<HTMLInputElement>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      const ok = password === 'demo';
      setError(!ok);
      if (!ok) { setPassword(''); pw.current?.focus(); }
    }, 1000);
  };
  return (
    <main className="ly-auth" data-layout="auth-page">
      <div className="ly-auth-box">
        <header className="ly-auth-brand"><span className="ly-auth-logo" aria-hidden="true">案</span><h1>案管中心</h1><p>正式環境</p></header>
        <form className="ly-auth-card" onSubmit={submit}>
          {error && <Callout tone="danger" heading="帳號或密碼錯誤" icon />}
          <TextField label="帳號" name="username" autoComplete="username" value={account} onChange={(e) => setAccount(e.target.value)} />
          <FormField label="密碼" htmlFor="pw">
            <input ref={pw} id="pw" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button variant="ghost" icon={show ? 'eyeOff' : 'eye'} className="ly-auth-reveal" aria-pressed={show} aria-label="顯示密碼" onClick={() => setShow(!show)} />
          </FormField>
          <div className="ly-auth-row"><Checkbox label="記住我" name="remember" /><a href="#forgot">忘記密碼？</a></div>
          <Button type="submit" size="lg" loading={busy} disabled={!account.trim() || !password}>登入</Button>
        </form>
        <p className="ly-auth-foot">v2.4.0・客服 02-1234-5678</p>
      </div>
    </main>
  );
}
