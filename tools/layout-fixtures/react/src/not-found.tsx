// @layout error-page
// 錯誤頁：有標題、有出路，沒有不符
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
