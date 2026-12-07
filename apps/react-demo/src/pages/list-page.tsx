import { useState } from 'react';
import { Button, DataTable, EmptyState, FilterChips, ListItem, Pagination, StatusBadge, TagSearch, type TableSort } from '@wucarson/amoebic-react';
import { CASE_COLS, CASE_FILTERS, CASE_ROWS, CASE_TAGS, NOTICES, TODAY } from '../../../shared/pages';

/** 清單頁：標題列（唯一主要操作）→ 篩選 → 表格＋分頁；篩選沒結果給「清除篩選」。下方另示範一列一則訊息用列表項目。 */
export default function ListPage() {
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState(CASE_FILTERS);
  const [sort, setSort] = useState<TableSort>({ key: 'due', dir: 'asc' });
  const [page, setPage] = useState(1);
  const rows = CASE_ROWS.filter((r) => !q || r.nm.includes(q) || r.id.includes(q));
  return (
    <div className="ly-page" data-layout="list-page">
      <header className="ly-head">
        <h1>案件</h1>
        <div className="ly-tools"><Button variant="outline">匯出</Button><Button>新增案件</Button></div>
      </header>
      <div className="ly-filters">
        <TagSearch label="搜尋案件" placeholder="搜尋案號、名稱" tags={CASE_TAGS} value={q} onChange={setQ} />
        <FilterChips items={filters} onChange={setFilters} aria-label="已套用的篩選" />
      </div>
      <section className="ly-body">
        {rows.length ? (
          <>
            <DataTable label="案件列表" columns={CASE_COLS} rows={rows} sort={sort} onSortChange={setSort} today={TODAY} cells={{ status: (r) => <StatusBadge label={String(r.status)} tone={r.tone as 'active'} /> }} />
            <Pagination total={56} page={page} pageSize={20} onPageChange={setPage} />
          </>
        ) : (
          <EmptyState tone="warn" heading="找不到符合的案件" text="試試放寬篩選條件" action="清除篩選" onAction={() => { setQ(''); setFilters([]); }} />
        )}
        <section className="ly-panel" aria-labelledby="notice-h">
          <h2 id="notice-h">最新通知</h2>
          <ul className="lst">
            {NOTICES.map((n) => <ListItem key={n.id} heading={n.heading} text={n.text} time={n.time} icon={n.icon} tone={n.tone} unread={n.unread} href={'#notice-' + n.id} />)}
          </ul>
        </section>
      </section>
    </div>
  );
}
