import { useState } from 'react';
import '@wucarson/amoebic-styles/components.css'; // @expect imports
import { formatDate } from '@wucarson/amoebic-core/date'; // @expect imports
import { Button, Checkbox, Combo, DataTable, FormField, Tooltip, RadioGroup, StatusBadge, Switch, TagSearch, TextField } from '@wucarson/amoebic-react';
import { Button as MyButton } from './my-button';

type Row = { id: number; status: string };
const rows: Array<Row> = [];
const limit = (a: number, b: number) => (a < b ? a : b);

export function App() {
  const [on, setOn] = useState<boolean>(false);
  const p = { label: '通知' };
  const cols = [{ key: 'status', label: '狀態' }];
  return (
    <main>
      {/* ── 該抓的 ── */}
      <button onClick={() => setOn(!on)}>儲存</button> {/* @expect hand-made */}
      <select><option value="">請選擇</option><option>低</option><option>中</option><option>高</option></select> {/* @expect hand-made:<RadioGroup> */}
      <select>{cols.map((c) => <option key={c.key}>{c.label}</option>)}</select> {/* @expect hand-made:<Combo> */}
      <select multiple><option>A</option><option>B</option></select> {/* @expect hand-made:<MultiSelect> */}
      <input type="checkbox" /> {/* @expect hand-made:<Checkbox> */}
      <div><label><input type="checkbox" name="tags" />急件</label> {/* @expect hand-made:<CheckboxList> */}
        <label><input type="checkbox" name="tags" />待回覆</label></div>
      <div role="switch" aria-checked="false" tabIndex={0}>通知</div> {/* @expect hand-made */}
      <div style={{ color: '#1a66f0', borderRadius: 10 }}>卡片</div> {/* @expect hard-coded */}
      <div style="background: #1b67ef">字串樣式</div> {/* @expect hard-coded */}
      <div className="tgr on" role="switch" aria-checked="false" tabIndex={0}><span className="tg"><i /></span></div> {/* @expect markup */}
      <button className="btn btn-primary" type="button">送出</button> {/* @expect markup */}
      <span className="seg" role="radiogroup">分段</span> {/* @expect markup */}
      <Switch checked={on} onChange={setOn} /> {/* @expect a11y-name */}
      <Button icon="trash" variant="ghost" /> {/* @expect a11y-name */}
      <Combo items={['A', 'B']} value="A" onChange={() => {}} /> {/* @expect a11y-name */}
      <FormField label="分組方式"> {/* @expect pattern */}
        <RadioGroup aria-label="分組方式" options={['A', 'B']} value="A" onChange={() => {}} />
      </FormField>
      <DataTable label="案件" columns={cols} rows={rows.map((r) => ({ ...r, status: '<span class="bdg">' + r.status + '</span>' }))} /> {/* @expect pattern */}
      {/* amoebic-ignore hand-made */} {/* @expect ignore */}
      <button type="button">沒寫原因的例外不算數</button> {/* @expect hand-made */}

      <div style={{ marginTop: 24, fontSize: '13px' }}>間距字級</div> {/* @expect hard-coded:var(--space-6) */}
      <div className="ly-filters">
        <TagSearch label="搜尋" value="" onChange={() => {}} />
        <TagSearch label="再一個" value="" onChange={() => {}} /> {/* @expect pattern:一個 .ly-filters */}
      </div>
      <header className="ly-panel-head"><h2>工單</h2><Button>新增</Button></header> {/* @expect pattern:區塊標題列 */}
      <footer className="ly-actions">
        <Button type="submit">送出</Button> {/* @expect pattern:不在最後 */}
        <Button variant="outline">取消</Button> {/* @expect pattern:一大一小 */}
      </footer>

      <header className="ly-head"><h1>案件</h1><Button>編輯</Button></header>
      <form className="ly-panel">
        <footer className="ly-actions"><Button variant="outline" size="lg">取消</Button><Button size="lg">儲存</Button></footer> {/* @expect pattern:已有主要按鈕 */}
      </form>

      {/* ── 不該抓的 ── */}
      <div className="ly-filters"><TagSearch label="搜尋" value="" onChange={() => {}} /></div>
      <header className="ly-panel-head"><h2>工單</h2><div className="ly-tools"><Button variant="outline" size="sm">新增</Button></div></header>
      <footer className="ly-actions"><Button variant="outline" size="lg">取消</Button><Button type="submit">送出</Button></footer>
      <div className="ly-stack" data-gap="3" style={{ padding: 'var(--space-4)' }}>積木</div>
      <Button>儲存</Button>
      <Button icon="trash" aria-label="刪除" variant="ghost" />
      <Button icon="plus">新增</Button>
      <MyButton>專案自己的同名元件</MyButton>
      <Switch label="通知" checked={on} onChange={setOn} />
      <Switch aria-label="通知" checked={on} onChange={setOn} />
      <Switch {...p} checked={on} onChange={setOn} />
      <TextField label="名稱" value="" onChange={() => {}} />
      <FormField label="分組方式" group>
        <RadioGroup aria-label="分組方式" options={['A', 'B']} value="A" onChange={() => {}} />
      </FormField>
      <DataTable label="案件" columns={cols} rows={rows} cells={{ status: (r) => <StatusBadge label={String(r.status)} tone="ok" /> }} />
      <DataTable label="勾選" columns={cols} rows={rows} cells={{ pick: (r) => <Checkbox aria-label={String(r.id)} /> }} /> {/* @expect pattern:selectable */}
      <DataTable label="勾選" columns={cols} rows={rows} selectable />
      <Button variant="outline" icon="search" aria-label="搜尋" title="搜尋" /> {/* @expect pattern:Tooltip */}
      <Tooltip label="搜尋"><Button variant="outline" icon="search" aria-label="搜尋" /></Tooltip>
      <div style={{ width: '100%', color: 'var(--color-ink)', padding: 'var(--space-2)' }}>{limit(1, 2)}</div>
      <div className="tgr on" role="switch" aria-checked="true" tabIndex={0} aria-label="通知"><span className="tg"><i /></span></div>
      <div className={on ? 'tgr on' : 'tgr'} role="switch" aria-checked={on} tabIndex={0} aria-label="通知"><span className="tg"><i /></span></div>
      <div className="card toolbar">專案自己的 class</div>
      {/* amoebic-ignore hand-made: 第三方嵌入的播放器按鈕，外觀由對方控制 */}
      <button type="button">播放</button>
    </main>
  );
}
