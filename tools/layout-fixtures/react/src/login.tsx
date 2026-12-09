// @layout auth-page
// 不符合 UX 的登入頁（原生元素）：放了導覽、註冊也用主要按鈕、帳號密碼沒有 autocomplete
export default function Login({ valid }: { valid: boolean }) {
  return (
    <main>
      <nav><a href="/">首頁</a><a href="/help">說明</a></nav> {/* @expect layout:no-nav */}
      <h1>案管中心</h1>
      <form>
        <label>帳號<input name="account" /></label> {/* @expect layout:password-autocomplete */}
        <label>密碼<input name="password" type="password" /></label> {/* @expect layout:password-autocomplete */}
        <label><input type="checkbox" name="remember" />記住我</label>
        <button type="button" className="btn btn-primary">註冊</button> {/* @expect layout:one-primary */}
        <button type="submit" className="btn btn-primary" disabled={!valid}>登入</button>
      </form>
    </main>
  );
}
