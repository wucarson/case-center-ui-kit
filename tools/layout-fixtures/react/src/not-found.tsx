// @layout n/a
// 錯誤頁：不套版型，診斷標「不適用」
export default function NotFound() {
  return (
    <main>
      <div className="empty-state">
        <h1>找不到頁面</h1>
        <a className="btn" href="/">回首頁</a>
      </div>
    </main>
  );
}
