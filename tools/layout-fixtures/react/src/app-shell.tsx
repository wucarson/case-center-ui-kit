// @layout shell
// 外框：頂部列的通知鈕只有圖示、沒有名稱
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="ly-shell">
      <aside className="ly-nav"><nav><a href="/" aria-current="page">首頁</a></nav></aside>
      <header className="ly-top">
        <div className="ly-top-end">
          <button type="button" className="b2 ico" aria-label="搜尋"><svg viewBox="0 0 24 24" /></button>
          <button type="button" className="b2 ico"><svg viewBox="0 0 24 24" /></button> {/* @expect layout:top-icon-labels */}
        </div>
      </header>
      <main className="ly-main">{children}</main>
    </div>
  );
}
