<script setup lang="ts">
import { defineComponent, h, ref, type Component } from 'vue';
import { CASES, SCRA_ALERTS, SCRA_CHIPS, SCRA_DOT, SPLIT_PANE, TOP_BOX, TOP_LIST, TOP_ROWS } from '../../shared/cases';
import { AvatarGroup, Button, Callout, Checkbox, CheckboxList, Combo, ConfirmDialog, DatePicker, DetailTabs, EmptyState, FormField, InfoPopover, Tooltip, ListItem, Menu, MenuPanel, MultiSelect, Pagination, PeriodPicker, RadioGroup, Segmented, Sidebar, Skeleton, StarToggle, StatusBadge, Stepper, Switch, Tabs, TextField, TimePicker, Timeline, Toast, DragSort, FilterChips, HoldConfirm, SegmentedBar, StatRow, TagSearch, Upload, DataTable, DueCell, SortTh } from '@wucarson/amoebic-vue';
import { BarChart, LineChart, PieChart, StackedChart } from '@wucarson/amoebic-vue';
import { Gauge, Meter, Sparkline, StatTrend } from '@wucarson/amoebic-vue';
import { Accordion, Breadcrumb, Busy, Drawer, Progress, ProgressRing, RangeSlider, Slider, Spinner } from '@wucarson/amoebic-vue';
import { Copy, Countdown, DataList, Heatmap, Highlight, Kbd, Mark, Odometer, Uptime } from '@wucarson/amoebic-vue';
import { AccountMenu, AlertList, SoundToggle, RefreshStatus, StatusGrid } from '@wucarson/amoebic-vue';
import { Avatar, Card, Code, CodeBlock, FileList, Link, Pager, Toc } from '@wucarson/amoebic-vue';
import { CommandPalette, Splitter, Tree } from '@wucarson/amoebic-vue';
import { Banner, NumberInput, ScrollArea } from '@wucarson/amoebic-vue';
import { BackToTop, CardSection, CardSections, Divider, Editable, Expand, Label, Toolbar, ToolbarButton, ToolbarSeparator, ToolbarText } from '@wucarson/amoebic-vue';

// Master UI 第一批
const labelOf = (p: Record<string, any>) => { const { text, ...rest } = p; return h(Label, rest as any, () => text); };
const labelCase = (p: Record<string, any>) => (p.items ? h('div', { class: 'lbls' }, p.items.map(labelOf)) : labelOf(p));
const ink = { style: 'color:var(--ink)' };
const sectionsCase = ({ sections, ...p }: Record<string, any>) => h(CardSections, p as any, () => sections.map((s: any) => h(CardSection, { key: s.heading, heading: s.heading, extra: s.extra }, () => h(DataList, { items: s.items, stacked: true, valueSize: 'lg', style: '--dli-col:88px' } as any))));
const dividerCase = (p: Record<string, any>) => (p.kind === 'rows' ? [h('span', '基本資料'), h(Divider), h('span', '聯絡方式')]
  : p.kind === 'stats' ? [h('span', ['今日發電 ', h('b', ink, '1,284 kWh')]), h(Divider, { vertical: true }), h('span', ['可用率 ', h('b', ink, '99.2%')])] : h(Divider, p as any));
const editableCase = (p: Record<string, any>) => { const { value, maxLength, ...rest } = p; return h(Editable, { ...rest, modelValue: value, maxlength: maxLength } as any); };
const toolbarCase = (p: Record<string, any>) => { const { items, ...rest } = p; return h(Toolbar, rest as any, () => items.map((it: any) => (!it ? h(ToolbarSeparator) : it.text ? h(ToolbarText, () => it.text) : h(ToolbarButton, it)))); };
const expandCase = (p: Record<string, any>) => { const { text, ...rest } = p; return h(Expand, { ...rest, style: 'max-width:420px' } as any, () => text); };
const TopCase = defineComponent({ inheritAttrs: false, setup(_, { attrs }) { const sc = ref<HTMLElement | null>(null); return () => h('div', { class: 'tt-box', style: TOP_BOX }, [h('div', { ref: sc, class: 'tt-sc', tabindex: 0, 'aria-label': '告警紀錄' }, [h('ol', { style: TOP_LIST }, TOP_ROWS.map((t) => h('li', t)))]), h(BackToTop, { target: sc.value, ...attrs } as any)]); } });

// 第 4 批：公告條的 text 放插槽；數字輸入 defaultValue → v-model 初值、readOnly → readonly、field 是外框標籤；捲動區的 alerts／chips 是示意內容
const bannerCase = (p: Record<string, any>) => { const { text, ...rest } = p; return h(Banner, rest as any, () => text); };
const numCase = (p: Record<string, any>) => { const { field, help, defaultValue, readOnly, ...rest } = p; const n = h(NumberInput, { ...rest, modelValue: defaultValue, readonly: readOnly } as any); return field ? h(FormField, { label: field, help, group: true } as any, () => n) : n; };
const scraCase = (p: Record<string, any>) => { const { alerts, chips, ...rest } = p; return h(ScrollArea, rest as any, () => chips ? h('div', { class: 'b4-chips' }, SCRA_CHIPS.map((t) => h('span', { class: 'b4-chip' }, t)))
  : h('ul', { class: 'b4-al' }, SCRA_ALERTS.slice(0, alerts).map(([s, w, t, tm]) => h('li', [h('i', { class: 'b4-dot ' + s }, [h('span', { class: 'sr-t' }, SCRA_DOT[s])]), h('div', [h('b', w), h('span', t)]), h('time', tm)])))); };

// 放在 FormField 裡的下拉／多選：field 是外框的設定
const inField = (C: Component) => (p: Record<string, any>) => { const { field, ...rest } = p; return h(FormField, field, () => h(C, { ...rest, inField: true })); };
// 群組外框裡放單選：radio 是 RadioGroup 的設定
const groupField = (p: Record<string, any>) => { const { radio, ...rest } = p; return h(FormField, { ...rest, group: true } as any, () => h(RadioGroup, radio)); };
// 列表項目：items 每一列放進同一個 <ul class="lst">
const listItems = (p: Record<string, any>) => h('ul', { class: 'lst', style: 'width:100%' }, (p.items as Record<string, any>[]).map((it) => h(ListItem, it as any)));
// 迷你趨勢線：row＝清單的一列；text＝放在句子裡（字串和線交錯）
const sparkCase = (p: Record<string, any>) => { const { row, text, ...rest } = p; return row
  ? h('div', { class: 'spl', style: 'width:100%' }, [h('div', { class: row.hi ? 'spr hi' : 'spr' }, [h('span', row.label), h(Sparkline, rest as any), h('b', { class: 'num' }, row.num)])])
  : h('p', { class: 'spk-p' }, (text as any[]).map((t) => (typeof t === 'string' ? t : h(Sparkline, t)))); };
// 提示：外層 .tt-demo，觸發按鈕放插槽
const tooltipCase = (p: Record<string, any>) => { const { icon, btn, ...rest } = p; return h('div', { class: 'tt-demo' }, [h(Tooltip, rest as any, () => h(Button, { variant: 'outline', icon, 'aria-label': btn } as any))]); };
// 第 1 批：載入中（文字、按鈕、區域重新載入）、抽屜（示意的欄位清單＋操作列）
const spinnerCase = (p: Record<string, any>) => { const { text, button, busy, ...rest } = p; return button ? h(Button, { size: 'sm', loading: true } as any, () => button)
  : busy !== undefined ? h(Busy, { busy, text: rest.busyText, label: '本月工單', class: 'spn-box', style: 'width:100%' } as any, () => [h('div', [h('span', '新增'), h('b', '128')]), h('div', [h('span', '結案'), h('b', '96')])])
  : h(Spinner, rest as any, text ? () => text : undefined); };
const drawerCase = (p: Record<string, any>) => { const { footer, ...rest } = p; return h(Drawer, rest as any, { default: () => h('dl', { class: 'dw-kv' }, [h('dt', '負責人'), h('dd', '李小美'), h('dt', '到期日'), h('dd', '11 月 20 日'), h('dt', '狀態'), h('dd', '進行中')]), ...(footer ? { footer: () => [h(Button, { variant: 'outline' } as any, () => '取消'), h(Button, { size: 'sm' } as any, () => '儲存')] } : {}) }); };
// 頁籤：示範頁自己記住選中的值，點了會切換
const tabsCase = (C: any) => defineComponent({ inheritAttrs: false, setup(_, { attrs }) { const v = ref(attrs.value as string); return () => h(C, { ...attrs, value: v.value, 'onUpdate:value': (x: string) => { v.value = x; } } as any); } }) as Component;
const ComboCase = tabsCase(Combo), MultiCase = tabsCase(MultiSelect), DateCase = tabsCase(DatePicker);
const TabsCase = tabsCase(Tabs), DetailTabsCase = tabsCase(DetailTabs);
const sliderCase = (p: Record<string, any>) => { const { range, ...rest } = p; return h(range ? RangeSlider : Slider, rest as any); };
const progressCase = (p: Record<string, any>) => { const { ring, ...rest } = p; return h(ring ? ProgressRing : Progress, rest as any); };
// 量表：外層 .mts
// 標記：text＝Highlight；children＝單獨的 Mark（放插槽）
const markCase = (p: Record<string, any>) => { const { children, ...rest } = p; return p.text !== undefined ? h(Highlight, rest as any) : h(Mark, rest as any, () => children); };
const meterCase = (p: Record<string, any>) => h('div', { class: 'mts', style: 'width:100%' }, [h(Meter, p as any)]);
// 自訂儲存格：badge 欄用插槽放狀態徽章
const withRetry = (C: any) => (p: Record<string, any>) => h(C, { ...p, onRetry: () => {} } as any);
const [LineCase, BarCase, StackCase, PieCase] = [LineChart, BarChart, StackedChart, PieChart].map((C) => withRetry(C) as unknown as Component);
const badgeTable = (p: Record<string, any>) => { const { badge, ...rest } = p; return h(DataTable, { ...rest, onRetry: () => {} } as any, { ['cell-' + badge]: ({ row }: { row: Record<string, any> }) => h(StatusBadge, { label: row[badge], tone: row.tone }) }); };

/** 展示頁：把 shared/cases.ts 的每個案例用元件畫出來，給 tools/compare.mjs 截圖比對 */
// 分隔欄：first／second 是兩欄的文字，外面包展示牆的面板樣式
const splitCase = (p: Record<string, any>) => { const { first, second, ...rest } = p; return h(Splitter, rest as any, { first: () => h('div', { style: SPLIT_PANE }, first), second: () => h('div', { style: SPLIT_PANE }, second) }); };
// 內容與導覽：act／foot＝按鈕文字；before／after＝句子前後的文字；click＝可點
const cardCase = ({ body, act, foot, ...p }: any) => h(Card, p, { ...(body && { default: () => body }), ...(act && { actions: () => h(Button, { variant: 'outline' }, () => act) }), ...(foot && { footer: () => h(Button, { variant: 'outline' }, () => foot) }) });
const linkCase = ({ text, before, after, ...p }: any) => (before ? h('p', { class: 'lnk-p' }, [before, h(Link, p, () => text), after]) : h(Link, p, () => text));
const avatarCase = ({ click, ...p }: any) => h(Avatar, { ...p, ...(click && { onClick: () => {} }) });
const codeCase = ({ inline, ...p }: any) => (inline ? h('p', { class: 'lnk-p' }, ['把 ', h(Code, null, () => 'staleAfter'), ' 設成 ', h(Code, null, () => '60'), ' 秒。']) : h(CodeBlock, p));
for (const f of [cardCase, linkCase, avatarCase, codeCase]) (f as any).inheritAttrs = false;
const RENDER: Record<string, (p: Record<string, unknown>) => Component> = {
  button: () => Button,
  switch: () => Switch,
  checkbox: (p) => (p.list ? CheckboxList : Checkbox),
  'radio-group': () => RadioGroup,
  segmented: () => Segmented,
  'form-field': (p) => (p.radio ? (groupField as unknown as Component) : TextField),
  combo: (p) => (p.field ? (inField(ComboCase) as unknown as Component) : ComboCase),
  'multi-select': (p) => (p.field ? (inField(MultiCase) as unknown as Component) : MultiCase),
  menu: (p) => (p.inline ? MenuPanel : Menu),
  dialog: () => ConfirmDialog,
  toast: () => Toast,
  'info-popover': () => InfoPopover,
  progress: () => progressCase as unknown as Component,
  spinner: () => spinnerCase as unknown as Component,
  breadcrumb: () => Breadcrumb,
  accordion: () => Accordion,
  drawer: () => drawerCase as unknown as Component,
  slider: () => sliderCase as unknown as Component,
  tooltip: () => tooltipCase as unknown as Component,
  'date-picker': () => DateCase,
  'time-picker': () => TimePicker,
  'period-picker': () => PeriodPicker,
  pagination: () => Pagination,
  stepper: () => Stepper,
  sidebar: () => Sidebar,
  tabs: () => TabsCase,
  'status-badge': () => StatusBadge,
  callout: () => Callout,
  'empty-state': () => EmptyState,
  timeline: () => Timeline,
  'list-item': () => listItems as unknown as Component,
  'avatar-group': () => AvatarGroup,
  skeleton: () => Skeleton,
  'star-toggle': () => StarToggle,
  'detail-tabs': () => DetailTabsCase,
  'tag-search': () => TagSearch,
  'hold-to-confirm': () => HoldConfirm,
  'drag-sort': () => DragSort,
  upload: () => Upload,
  'filter-chips': () => FilterChips,
  'stat-row': () => StatRow,
  'segmented-bar': () => SegmentedBar,
  'stat-trend': () => StatTrend,
  sparkline: () => sparkCase as unknown as Component,
  gauge: () => Gauge,
  meter: () => meterCase as unknown as Component,
  'data-list': () => DataList,
  uptime: () => Uptime,
  'status-grid': () => StatusGrid,
  'alert-list': () => AlertList,
  'sound-toggle': () => SoundToggle,
  'account-menu': () => AccountMenu,
  'refresh-status': () => RefreshStatus,
  card: () => cardCase as unknown as Component,
  link: () => linkCase as unknown as Component,
  avatar: () => avatarCase as unknown as Component,
  'file-list': () => FileList,
  'code-block': () => codeCase as unknown as Component,
  toc: () => Toc,
  pager: () => Pager,
  heatmap: () => Heatmap,
  countdown: () => Countdown,
  odometer: () => Odometer,
  copy: () => Copy,
  kbd: () => Kbd,
  mark: () => markCase as unknown as Component,
  tree: () => Tree,
  'command-palette': () => CommandPalette,
  splitter: () => splitCase as unknown as Component,
  label: () => labelCase as unknown as Component,
  'card-sections': () => sectionsCase as unknown as Component,
  divider: () => dividerCase as unknown as Component,
  editable: () => editableCase as unknown as Component,
  toolbar: () => toolbarCase as unknown as Component,
  expand: () => expandCase as unknown as Component,
  'back-to-top': () => TopCase,
  banner: () => bannerCase as unknown as Component,
  'number-input': () => numCase as unknown as Component,
  'scroll-area': () => scraCase as unknown as Component,
  'line-chart': () => LineCase,
  'bar-chart': () => BarCase,
  'stacked-chart': () => StackCase,
  'pie-chart': () => PieCase,
  'data-table': (p) => (p.badge ? (badgeTable as unknown as Component) : p.columns ? (withRetry(DataTable) as unknown as Component) : p.state ? SortTh : DueCell),
};
const only = new URLSearchParams(location.search).get('c');
const list = Object.entries(CASES).filter(([n]) => (!only || n === only) && RENDER[n]).flatMap(([n, cs]) => cs.map((c) => ({ n, c })));
</script>

<template>
  <main class="cases">
    <div v-for="{ n, c } in list" :key="n + c.id" class="case" :data-c="n" :data-id="c.id" :data-interact="c.interact ? JSON.stringify(c.interact) : undefined">
      <component :is="c.wrapTag === 'span' ? 'span' : 'div'" v-if="c.wrap" :class="c.wrapClass" :style="c.wrap">
        <template v-if="c.group"><component :is="RENDER[n](p)" v-for="(p, i) in c.group" :key="i" v-bind="p" /></template>
        <component :is="RENDER[n](c.props ?? {})" v-else v-bind="c.props" />
      </component>
      <template v-else-if="c.group"><component :is="RENDER[n](p)" v-for="(p, i) in c.group" :key="i" v-bind="p" /></template>
      <component :is="RENDER[n](c.props ?? {})" v-else v-bind="c.props" />
    </div>
  </main>
</template>
