// @layout error-page  @expect layout:way-out
// 不符合 UX 的錯誤頁：只有文字，沒有按鈕或連結
export default function ServerError() {
  return (
    <main>
      <div className="error">
        <h1>系統發生錯誤</h1>
        <p>請稍後再試。</p>
      </div>
    </main>
  );
}
