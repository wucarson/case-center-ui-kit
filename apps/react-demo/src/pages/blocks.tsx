import { useState } from 'react';
import { Button, FilterChips, ListItem, Menu, MultiSelect, Segmented, StatusBadge, TagSearch, TextField } from '@wucarson/amoebic-react';
import { BLOCK, CASE_FILTERS, CASE_TAGS } from '../../../shared/pages';

/** 積木範例：組合積木（blocks/*.json）用元件＋排列積木拼成，不寫自訂 CSS。@block 標記之間是給 AI 的範例。 */
export default function Blocks() {
  const [q, setQ] = useState('');
  const [depts, setDepts] = useState<string[]>([]);
  const [view, setView] = useState(0);
  const [filters, setFilters] = useState(CASE_FILTERS);
  return (
    <div className="ly-page">
      <header className="ly-head"><h1>積木範例</h1></header>
      <section className="ly-body">
        {/* @block filter-bar */}
        <div className="ly-filters">
          <TagSearch label="搜尋案件" placeholder="搜尋案號、名稱" tags={CASE_TAGS} value={q} onChange={setQ} />
          <MultiSelect noun="部門" options={BLOCK.depts} value={depts} onChange={setDepts} />
          <FilterChips items={filters} onChange={setFilters} aria-label="已套用的篩選" />
          <div className="ly-tools"><Segmented aria-label="檢視方式" options={BLOCK.views} value={view} onChange={setView} size="sm" /></div>
        </div>
        {/* @end */}
        {/* @block bulk-bar */}
        <div className="ly-row" role="region" aria-label="批次操作">
          <span>已選 3 筆</span>
          <div className="ly-tools"><Button variant="outline" size="sm">指派</Button><Button variant="destructive" size="sm">刪除</Button></div>
        </div>
        {/* @end */}
        <div className="ly-grid" data-cols="3">
          {/* @block card-head */}
          <section className="ly-panel" aria-labelledby="card-h">
            <header className="ly-panel-head">
              <h2 id="card-h">C-2087 北區機房巡檢</h2>
              <StatusBadge label="進行中" tone="active" />
              <div className="ly-tools"><Menu label="更多操作" items={BLOCK.menu} /></div>
            </header>
            <p>王小明・12-20 到期</p>
          </section>
          {/* @end */}
          {/* @block section-actions */}
          <section className="ly-panel" aria-labelledby="due-h">
            <header className="ly-panel-head">
              <h2 id="due-h">即將到期</h2>
              <div className="ly-tools"><Button variant="outline" size="sm">查看全部</Button></div>
              <p>7 天內到期的工單</p>
            </header>
            <ul className="lst">
              {BLOCK.due.map((d) => <ListItem key={d.id} heading={d.heading} text={d.text} time={d.time} icon={d.icon} tone={d.tone} />)}
            </ul>
          </section>
          {/* @end */}
          {/* @block form-actions */}
          <form className="ly-panel" aria-labelledby="form-h" noValidate onSubmit={(e) => e.preventDefault()}>
            <h2 id="form-h">快速新增</h2>
            <div className="ly-stack" data-gap="3">
              <TextField label="工單名稱" required placeholder="例如：機房巡檢" />
              <TextField label="地點" optional placeholder="例如：北區機房" />
            </div>
            <footer className="ly-actions">
              <Button variant="outline" size="lg">取消</Button>
              <Button type="submit" size="lg">建立</Button>
            </footer>
          </form>
          {/* @end */}
        </div>
      </section>
    </div>
  );
}
