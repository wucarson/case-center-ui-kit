// @layout list-page  @expect layout:empty-state
// 不符合 UX 的清單頁（原生列表，不是表格）：主要按鈕在列表下方、沒有空狀態
export default function NoticeList({ items }: { items: { id: string; title: string }[] }) {
  return (
    <main>
      <h1>通知</h1>
      <input type="search" placeholder="搜尋通知" aria-label="搜尋通知" />
      <ul>
        {items.map((n) => <li key={n.id}>{n.title}</li>)}
      </ul>
      <button className="btn btn-primary">全部標為已讀</button> {/* @expect layout:primary-in-head */}
    </main>
  );
}
