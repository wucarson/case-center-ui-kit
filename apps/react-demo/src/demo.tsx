import { createRoot } from 'react-dom/client';
import { useRef, useState, type ComponentType } from 'react';
import { CASES, SCRA_ALERTS, SCRA_CHIPS, SCRA_DOT, SPLIT_PANE, TOP_BOX, TOP_LIST, TOP_ROWS, type Case } from '../../shared/cases';
import '@wucarson/amoebic-styles/components.css';
import '../../shared/case.css';
import { AvatarGroup, Button, Callout, Checkbox, CheckboxList, Combo, ConfirmDialog, DatePicker, DetailTabs, EmptyState, FormField, InfoPopover, Tooltip, ListItem, Menu, MenuPanel, MultiSelect, Pagination, PeriodPicker, RadioGroup, Segmented, Sidebar, Skeleton, StarToggle, StatusBadge, Stepper, Switch, Tabs, TextField, TimePicker, Timeline, Toast, DragSort, FilterChips, HoldConfirm, SegmentedBar, StatRow, TagSearch, Upload, DataTable, DueCell, SortTh } from '@wucarson/amoebic-react';
import { BarChart, LineChart, PieChart, StackedChart } from '@wucarson/amoebic-react';
import { Gauge, Meter, Sparkline, StatTrend } from '@wucarson/amoebic-react';
import { Accordion, Breadcrumb, Busy, Drawer, Progress, ProgressRing, RangeSlider, Slider, Spinner } from '@wucarson/amoebic-react';
import { Copy, Countdown, DataList, Heatmap, Highlight, Kbd, Mark, Odometer, Uptime } from '@wucarson/amoebic-react';
import { CommandPalette, Splitter, Tree } from '@wucarson/amoebic-react';
import { AccountMenu, AlertList, SoundToggle, RefreshStatus, StatusGrid } from '@wucarson/amoebic-react';
import { Avatar, Card, Code, CodeBlock, FileList, Link, Pager, Toc } from '@wucarson/amoebic-react';
import { Banner, NumberInput, ScrollArea } from '@wucarson/amoebic-react';
import { BackToTop, CardSection, CardSections, Divider, Editable, Expand, Label, Toolbar, ToolbarButton, ToolbarSeparator, ToolbarText } from '@wucarson/amoebic-react';
import { styleOf } from './style';
import { FormsDemo } from './forms';
import { LiveDemo } from './live';
import { DrawerDemo } from './overlay';
import ListPage from './pages/list-page';
import DetailPage from './pages/detail-page';
import FormPage from './pages/form-page';
import Dashboard from './pages/dashboard';
import ErrorPage from './pages/error-page';
import Blocks from './pages/blocks';
import Charts from './pages/charts';
import Measure from './pages/measure';
import Shell from './pages/shell';

// 版型範例頁（?page=list-page｜detail-page｜form-page｜dashboard｜error-page｜shell）；錯誤頁、外框自己決定外層，不包 ly-main
const PAGE_VIEWS: Record<string, () => JSX.Element> = { 'list-page': ListPage, 'detail-page': DetailPage, 'form-page': FormPage, dashboard: Dashboard, 'error-page': ErrorPage, shell: Shell, blocks: Blocks, charts: Charts, measure: Measure };
const PageView = PAGE_VIEWS[new URLSearchParams(location.search).get('page') || ''];

/** 展示頁：把 shared/cases.ts 的每個案例用元件畫出來，給 tools/compare.mjs 截圖比對 */
// Master UI 第一批
function TopCase(p: any) {
  const sc = useRef<HTMLDivElement>(null);
  return <div className="tt-box" style={styleOf(TOP_BOX)}><div ref={sc} className="tt-sc" tabIndex={0} aria-label="告警紀錄"><ol style={styleOf(TOP_LIST)}>{TOP_ROWS.map((t) => <li key={t}>{t}</li>)}</ol></div><BackToTop target={sc} {...p} /></div>;
}
const labelOf = ({ text, ...p }: any) => <Label key={text} {...p}>{text}</Label>;
const ink = { color: 'var(--ink)' };

const RENDER: Record<string, ComponentType<any>> = {
  label: ({ items, ...p }: any) => (items ? <div className="lbls">{items.map(labelOf)}</div> : labelOf(p)),
  'card-sections': ({ sections, ...p }: any) => <CardSections {...p}>{sections.map((s: any) => <CardSection key={s.heading} heading={s.heading} extra={s.extra}><DataList items={s.items} stacked valueSize="lg" style="--dli-col:88px" /></CardSection>)}</CardSections>,
  divider: ({ kind, ...p }: any) => (kind === 'rows' ? <><span>基本資料</span><Divider /><span>聯絡方式</span></>
    : kind === 'stats' ? <><span>今日發電 <b style={ink}>1,284 kWh</b></span><Divider vertical /><span>可用率 <b style={ink}>99.2%</b></span></> : <Divider {...p} />),
  editable: ({ value, ...p }: any) => <Editable defaultValue={value} {...p} />,
  toolbar: ({ items, ...p }: any) => <Toolbar {...p}>{items.map((it: any, i: number) => (!it ? <ToolbarSeparator key={i} /> : it.text ? <ToolbarText key={i}>{it.text}</ToolbarText> : <ToolbarButton key={i} {...it} />))}</Toolbar>,
  expand: ({ text, ...p }: any) => <Expand {...p} style="max-width:420px">{text}</Expand>,
  'back-to-top': TopCase,
  button: Button,
  switch: Switch,
  checkbox: (p: any) => (p.list ? <CheckboxList {...p} /> : <Checkbox {...p} />),
  'radio-group': RadioGroup,
  segmented: Segmented,
  // radio：群組外框裡放單選
  'form-field': ({ radio, ...p }: any) => (radio ? <FormField {...p} group><RadioGroup {...radio} /></FormField> : <TextField {...p} />),
  // 放在 FormField 裡的下拉／多選：field 是外框的設定
  combo: ({ field, ...q }: any) => { const [v, set] = useState(q.value); const p = { ...q, value: v ?? '', onChange: set }; return field ? <FormField {...field}><Combo {...p} inField /></FormField> : <Combo {...p} />; },
  'multi-select': ({ field, ...q }: any) => { const [v, set] = useState(q.value); const p = { ...q, value: v, onChange: set }; return field ? <FormField {...field}><MultiSelect {...p} inField /></FormField> : <MultiSelect {...p} />; },
  menu: (p: any) => (p.inline ? <MenuPanel {...p} /> : <Menu {...p} />),
  dialog: ConfirmDialog,
  toast: Toast,
  'info-popover': InfoPopover,
  progress: ({ ring, ...p }: any) => (ring ? <ProgressRing {...p} /> : <Progress {...p} />),
  spinner: ({ text, button, busy, ...p }: any) => (button ? <Button size="sm" loading>{button}</Button>
    : busy !== undefined ? <Busy busy={busy} text={p.busyText} label="本月工單" className="spn-box" style="width:100%"><div><span>新增</span><b>128</b></div><div><span>結案</span><b>96</b></div></Busy>
    : <Spinner {...p}>{text}</Spinner>),
  breadcrumb: Breadcrumb,
  accordion: Accordion,
  drawer: ({ footer, ...p }: any) => (
    <Drawer {...p} footer={footer && <><Button variant="outline">取消</Button><Button size="sm">儲存</Button></>}>
      <dl className="dw-kv"><dt>負責人</dt><dd>李小美</dd><dt>到期日</dt><dd>11 月 20 日</dd><dt>狀態</dt><dd>進行中</dd></dl>
    </Drawer>),
  slider: ({ range, ...p }: any) => (range ? <RangeSlider {...p} /> : <Slider {...p} />),
  tooltip: ({ icon, btn, ...p }: any) => <div className="tt-demo"><Tooltip {...p}><Button variant="outline" icon={icon} aria-label={btn} /></Tooltip></div>,
  'date-picker': (p: any) => { const [v, set] = useState(p.value); return <DatePicker {...p} value={v} onChange={set} />; },
  'time-picker': TimePicker,
  'period-picker': PeriodPicker,
  pagination: Pagination,
  stepper: Stepper,
  sidebar: Sidebar,
  tabs: (p: any) => { const [v, set] = useState(p.value); return <Tabs {...p} value={v} onChange={set} />; },
  'status-badge': StatusBadge,
  callout: Callout,
  'empty-state': EmptyState,
  timeline: Timeline,
  'list-item': ({ items }: any) => <ul className="lst" style={{ width: '100%' }}>{items.map((p: any, i: number) => <ListItem key={i} {...p} />)}</ul>,
  'avatar-group': AvatarGroup,
  skeleton: Skeleton,
  'star-toggle': StarToggle,
  'detail-tabs': (p: any) => { const [v, set] = useState(p.value); return <DetailTabs {...p} value={v} onChange={set} />; },
  'tag-search': TagSearch,
  'hold-to-confirm': HoldConfirm,
  'drag-sort': DragSort,
  upload: Upload,
  'filter-chips': FilterChips,
  'stat-row': StatRow,
  'segmented-bar': SegmentedBar,
  'stat-trend': StatTrend,
  // 迷你趨勢線：row＝清單的一列；text＝放在句子裡（字串和線交錯）
  sparkline: ({ row, text, ...p }: any) => (row
    ? <div className="spl" style={{ width: '100%' }}><div className={row.hi ? 'spr hi' : 'spr'}><span>{row.label}</span><Sparkline {...p} /><b className="num">{row.num}</b></div></div>
    : <p className="spk-p">{text.map((t: any, i: number) => (typeof t === 'string' ? t : <Sparkline key={i} {...t} />))}</p>),
  gauge: Gauge,
  meter: (p: any) => <div className="mts" style={{ width: '100%' }}><Meter {...p} /></div>,
  'data-list': DataList,
  uptime: Uptime,
  'status-grid': StatusGrid,
  'alert-list': AlertList,
  'sound-toggle': SoundToggle,
  'account-menu': AccountMenu,
  'refresh-status': RefreshStatus,
  // 內容與導覽：btn＝按鈕文字；before／after＝句子前後的文字；click＝可點
  card: ({ body, act, foot, ...p }: any) => <Card {...p} actions={act && <Button variant="outline">{act}</Button>} footer={foot && <Button variant="outline">{foot}</Button>}>{body}</Card>,
  link: ({ text, before, after, ...p }: any) => (before ? <p className="lnk-p">{before}<Link {...p}>{text}</Link>{after}</p> : <Link {...p}>{text}</Link>),
  avatar: ({ click, ...p }: any) => <Avatar {...p} onClick={click ? () => {} : undefined} />,
  'file-list': FileList,
  'code-block': ({ inline, ...p }: any) => (inline ? <p className="lnk-p">把 <Code>staleAfter</Code> 設成 <Code>60</Code> 秒。</p> : <CodeBlock {...p} />),
  toc: Toc,
  pager: Pager,
  heatmap: Heatmap,
  countdown: Countdown,
  odometer: Odometer,
  copy: Copy,
  kbd: Kbd,
  // 標記：text＝Highlight；children＝單獨的 Mark
  mark: ({ text, ...p }: any) => (text !== undefined ? <Highlight text={text} {...p} /> : <Mark {...p} />),
  tree: Tree,
  'command-palette': CommandPalette,
  // 分隔欄：first／second 是兩欄的文字，外面包展示牆的面板樣式
  // 第 4 批：公告條的 text 是內容；數字輸入的 field 是外框標籤（FormField group）；捲動區的 alerts／chips 是示意內容
  banner: ({ text, action, ...p }: any) => <Banner {...p} action={action ? { label: action, onClick: () => {} } : undefined}>{text}</Banner>,
  'number-input': ({ field, help, ...p }: any) => (field ? <FormField label={field} help={help} group><NumberInput {...p} /></FormField> : <NumberInput {...p} />),
  'scroll-area': ({ alerts, chips, ...p }: any) => (
    <ScrollArea {...p}>{chips ? <div className="b4-chips">{SCRA_CHIPS.map((t) => <span key={t} className="b4-chip">{t}</span>)}</div>
      : <ul className="b4-al">{SCRA_ALERTS.slice(0, alerts).map(([s, w, t, tm]) => <li key={w + tm}><i className={'b4-dot ' + s}><span className="sr-t">{SCRA_DOT[s]}</span></i><div><b>{w}</b><span>{t}</span></div><time>{tm}</time></li>)}</ul>}</ScrollArea>
  ),
  splitter: ({ first, second, ...p }: any) => <Splitter {...p} first={<div style={styleOf(SPLIT_PANE)}>{first}</div>} second={<div style={styleOf(SPLIT_PANE)}>{second}</div>} />,
  'line-chart': (p: any) => <LineChart {...p} onRetry={() => {}} />,
  'bar-chart': (p: any) => <BarChart {...p} onRetry={() => {}} />,
  'stacked-chart': (p: any) => <StackedChart {...p} onRetry={() => {}} />,
  'pie-chart': (p: any) => <PieChart {...p} onRetry={() => {}} />,
  'data-table': ({ badge, ...p }: any) => (p.columns ? <DataTable {...p} onRetry={() => {}} cells={badge ? { [badge]: (r: any) => <StatusBadge label={r[badge]} tone={r.tone} /> } : undefined} /> : p.state ? <SortTh {...p} /> : <DueCell {...p} />),
};

function CaseView({ name, c }: { name: string; c: Case }) {
  const C = RENDER[name];
  const body = c.group ? c.group.map((p, i) => <C key={i} {...p} />) : <C {...c.props} />;
  return (
    <div className="case" data-c={name} data-id={c.id} data-interact={c.interact ? JSON.stringify(c.interact) : undefined}>
      {c.wrap ? (c.wrapTag === 'span' ? <span style={styleOf(c.wrap)}>{body}</span> : <div className={c.wrapClass} style={styleOf(c.wrap)}>{body}</div>) : body}
    </div>
  );
}

const only = new URLSearchParams(location.search).get('c');
// ?forms：表單整合測試頁；?drawer：抽屜整合測試頁；?live：戰情室元件整合測試頁；其餘是比對工具截圖用的展示頁
createRoot(document.getElementById('root')!).render(PageView ? ([ErrorPage, Shell].includes(PageView) ? <PageView /> : <main className="ly-main"><PageView /></main>) : new URLSearchParams(location.search).has('live') ? <LiveDemo /> : new URLSearchParams(location.search).has('forms') ? <FormsDemo /> : new URLSearchParams(location.search).has('drawer') ? <DrawerDemo /> :
  <main className="cases">
    {Object.entries(CASES).filter(([n]) => (!only || n === only) && RENDER[n]).flatMap(([n, list]) => list.map((c) => <CaseView key={n + c.id} name={n} c={c} />))}
  </main>,
);
