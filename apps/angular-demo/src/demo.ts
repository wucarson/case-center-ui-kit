import { Component } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CASES, SCRA_ALERTS, SCRA_CHIPS, SCRA_DOT, SPLIT_PANE, TOP_BOX, TOP_LIST, TOP_ROWS, type Case } from '../../shared/cases';
import { CommandPalette, Splitter, Tree } from '@wucarson/amoebic-angular';
import { Banner, NumberInput, ScrollArea } from '@wucarson/amoebic-angular';
import { BackToTop, CardSection, CardSections, Divider, Editable, Expand, Label, Toolbar, ToolbarButton, ToolbarSeparator, ToolbarText } from '@wucarson/amoebic-angular';
import { Button } from '@wucarson/amoebic-angular';
import { Checkbox, CheckboxList, RadioGroup, Segmented, StarToggle } from '@wucarson/amoebic-angular';
import { Callout, EmptyState, ListItem, Skeleton, StatusBadge, Stepper, Timeline } from '@wucarson/amoebic-angular';
import { Menu, MenuPanel } from '@wucarson/amoebic-angular';
import { Pagination } from '@wucarson/amoebic-angular';
import { Switch } from '@wucarson/amoebic-angular';
import { DetailTabs, Tabs } from '@wucarson/amoebic-angular';
import { TimePicker } from '@wucarson/amoebic-angular';
import { DatePicker, PeriodPicker } from '@wucarson/amoebic-angular';
import { AvatarGroup } from '@wucarson/amoebic-angular';
import { FieldControl, FormField } from '@wucarson/amoebic-angular';
import { Combo, MultiSelect } from '@wucarson/amoebic-angular';
import { ConfirmDialog, InfoPopover, Toast, Tooltip } from '@wucarson/amoebic-angular';
import { Sidebar } from '@wucarson/amoebic-angular';
import { HoldConfirm } from '@wucarson/amoebic-angular';
import { FilterChips, SegmentedBar, StatRow, Upload } from '@wucarson/amoebic-angular';
import { BarChart, LineChart, PieChart, StackedChart } from '@wucarson/amoebic-angular';
import { Gauge, Meter, Sparkline, StatTrend } from '@wucarson/amoebic-angular';
import { TagSearch } from '@wucarson/amoebic-angular';
import { DragSort } from '@wucarson/amoebic-angular';
import { DataTable, DueCell, SortTh, TableCell } from '@wucarson/amoebic-angular';
import { fieldCount } from '@wucarson/amoebic-core/field';
import { Icon } from '@wucarson/amoebic-angular';
import { Accordion, Breadcrumb, Busy, Drawer, DrawerFooter, Progress, ProgressRing, RangeSlider, Slider, Spinner } from '@wucarson/amoebic-angular';
import { Copy, Countdown, DataList, Heatmap, Highlight, Kbd, Mark, Odometer, Uptime } from '@wucarson/amoebic-angular';
import { AccountMenu, AlertList, SoundToggle, RefreshStatus, StatusGrid } from '@wucarson/amoebic-angular';
import { Avatar, Card, Code, CodeBlock, FileList, Link, Pager, Toc, CardActions, CardFooter } from '@wucarson/amoebic-angular';

const only = new URLSearchParams(location.search).get('c');

/**
 * 展示頁：把 shared/cases.ts 的案例用 Angular 元件畫出來，給 tools/compare.mjs 截圖比對。
 * 每個元件一個 ng-template（p＝案例參數）；外框、wrap、group 由 #box 統一處理（同 React 的 CaseView）。
 */
@Component({
  selector: 'cc-demo',
  imports: [
    NgTemplateOutlet, Button, Callout, Checkbox, CheckboxList, DetailTabs, EmptyState, Menu, MenuPanel, Pagination, RadioGroup, Segmented,
    Skeleton, StarToggle, StatusBadge, Stepper, Switch, Tabs, TimePicker, Timeline, ListItem,
    AvatarGroup, Combo, ConfirmDialog, DatePicker, FieldControl, FormField, Icon, InfoPopover, Tooltip, Accordion, Breadcrumb, Busy, Drawer, DrawerFooter, Progress, ProgressRing, RangeSlider, Slider, Spinner, MultiSelect, PeriodPicker, Sidebar, Toast,
    Tree, CommandPalette, Splitter, Banner, NumberInput, ScrollArea,
    BackToTop, CardSection, CardSections, Divider, Editable, Expand, Label, Toolbar, ToolbarButton, ToolbarSeparator, ToolbarText,
    DragSort, FilterChips, HoldConfirm, SegmentedBar, StatRow, BarChart, LineChart, PieChart, StackedChart, Gauge, Meter, Sparkline, StatTrend, TagSearch, Upload, DataTable, DueCell, SortTh, TableCell,
    Copy, Countdown, DataList, Heatmap, Highlight, Kbd, Mark, Odometer, Uptime,
    AccountMenu, AlertList, RefreshStatus, SoundToggle, StatusGrid,
    Avatar, Card, Code, CodeBlock, FileList, Link, Pager, Toc, CardActions, CardFooter,
  ],
  host: { style: 'display: block' },
  template: `@let refs = { 'line-chart': tLine, 'bar-chart': tBar, 'stacked-chart': tStack, 'pie-chart': tPie, switch: tSwitch, menu: tMenu, button: tButton, 'status-badge': tBadge, callout: tCallout, 'empty-state': tEmpty, timeline: tTimeline, 'list-item': tList, skeleton: tSkeleton, stepper: tStepper, checkbox: tCheckbox, 'radio-group': tRadio, segmented: tSegmented, tabs: tTabs, 'detail-tabs': tDetailTabs, 'star-toggle': tStar, pagination: tPagination, 'time-picker': tTime, 'form-field': tField, combo: tCombo, 'multi-select': tMulti, dialog: tDialog, toast: tToast, 'info-popover': tPopover, tooltip: tTooltip, progress: tProgress, spinner: tSpinner, breadcrumb: tCrumb, accordion: tAcc, drawer: tDrawer, slider: tSlider, 'date-picker': tDate, 'period-picker': tPeriod, sidebar: tSidebar, 'avatar-group': tAvatar, 'tag-search': tTagSearch, 'hold-to-confirm': tHold, 'drag-sort': tDrag, upload: tUpload, 'filter-chips': tChips, 'stat-row': tStat, 'segmented-bar': tSeg, 'stat-trend': tTrend, sparkline: tSpark, gauge: tGauge, meter: tMeter, 'data-table': tTable, 'data-list': tDli, uptime: tUpt, 'status-grid': tSgd, 'alert-list': tAlm, 'refresh-status': tFrs, 'sound-toggle': tSnd, 'account-menu': tAcm, card: tCrd, link: tLnk, avatar: tAva, 'file-list': tFli, 'code-block': tCod, toc: tToc, pager: tPgr, heatmap: tHm, countdown: tCd, odometer: tOdo, copy: tCpy, kbd: tKbd, mark: tMk, tree: tTree, 'command-palette': tCmdp, splitter: tSplit, banner: tBanner, 'number-input': tNum, 'scroll-area': tScra, label: tLbl, 'card-sections': tSect, divider: tDvd, editable: tEdt, toolbar: tTbar, expand: tXpd, 'back-to-top': tTop };
  <main class="cases">
    @for (e of list; track e.name) {
      @for (c of e.cases; track c.id) {
        <ng-container *ngTemplateOutlet="box; context: { $implicit: c, name: e.name, tpl: $any(refs)[e.name] }" />
      }
    }
  </main>

  <ng-template #box let-c let-name="name" let-tpl="tpl">
    <div class="case" [attr.data-c]="name" [attr.data-id]="c.id" [attr.data-interact]="interact(c)">
      @if (!c.wrap) {
        <ng-container *ngTemplateOutlet="body; context: { $implicit: c, tpl }" />
      } @else if (c.wrapTag === 'span') {
        <span [style]="c.wrap"><ng-container *ngTemplateOutlet="body; context: { $implicit: c, tpl }" /></span>
      } @else {
        <div [class]="c.wrapClass ?? ''" [style]="c.wrap"><ng-container *ngTemplateOutlet="body; context: { $implicit: c, tpl }" /></div>
      }
    </div>
  </ng-template>
  <ng-template #body let-c let-tpl="tpl">
    @if (c.group) {
      @for (p of c.group; track $index) {<ng-container *ngTemplateOutlet="tpl; context: { $implicit: p }" />}
    } @else {
      <ng-container *ngTemplateOutlet="tpl; context: { $implicit: c.props ?? {} }" />
    }
  </ng-template>

  <ng-template #tSwitch let-p><div ccSwitch [attr.aria-label]="p['aria-label'] ?? null" [checked]="p.checked" [label]="p.label" [size]="p.size ?? 'md'" [disabled]="!!p.disabled" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tMenu let-p>
    @if (p.inline) {<div class="mn pin"><div ccMenuPanel [items]="p.items"></div></div>}
    @else {<div ccMenu [items]="p.items" [label]="p.label ?? ''" [open]="!!p.defaultOpen"></div>}
  </ng-template>
  <ng-template #tButton let-p><button ccButton [variant]="p.variant ?? 'primary'" [size]="p.size" [icon]="p.icon" [loading]="!!p.loading" [done]="!!p.done" [disabled]="!!p.disabled" [attr.aria-label]="p['aria-label'] ?? null">{{ p.children ?? '' }}</button></ng-template>
  <ng-template #tBadge let-p><span ccStatusBadge [label]="p.label" [tone]="p.tone" [appearance]="p.appearance ?? 'filled'" [showIndicator]="p.showIndicator"></span></ng-template>
  <ng-template #tCallout let-p><div ccCallout [tone]="p.tone" [heading]="p.heading" [text]="p.children" [icon]="!!p.icon" [compact]="!!p.compact" [live]="!!p.live" [action]="p.action?.label"></div></ng-template>
  <ng-template #tEmpty let-p><div ccEmptyState [tone]="p.tone" [heading]="p.heading" [text]="p.text" [action]="p.action"></div></ng-template>
  <ng-template #tTimeline let-p><div ccTimeline [items]="p.items" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tList let-p><ul class="lst" style="width:100%">@for (it of p.items; track $index) {<li ccListItem [heading]="it.heading" [text]="it.text" [time]="it.time" [icon]="it.icon" [tone]="it.tone ?? 'neutral'" [href]="it.href" [action]="it.action" [unread]="!!it.unread" [selected]="!!it.selected" [disabled]="!!it.disabled"></li>}</ul></ng-template>
  <ng-template #tSkeleton let-p><div ccSkeleton [loading]="p.loading" [avatar]="p.avatar" [title]="p.title" [subtitle]="p.subtitle" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tStepper let-p><div ccStepper [steps]="p.steps" [current]="p.current" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tCheckbox let-p>
    @if (p.list) {<div ccCheckboxList [items]="p.items" [style]="p.style ?? null"></div>}
    @else {<div ccCheckbox [attr.aria-label]="p['aria-label'] ?? null" [checked]="!!p.checked" [indeterminate]="!!p.indeterminate" [selectAll]="!!p.selectAll" [disabled]="!!p.disabled" [label]="p.label" [style]="p.style ?? null"></div>}
  </ng-template>
  <ng-template #tRadio let-p><div ccRadioGroup [options]="p.options" [value]="p.value" [single]="!!p.single" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tSegmented let-p><div ccSegmented [disabled]="!!p.disabled" [options]="p.options" [value]="p.value" [size]="p.size ?? 'md'" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tTabs let-p><div ccTabs [tabs]="p.tabs" [value]="p.value" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tDetailTabs let-p><div ccDetailTabs [tabs]="p.tabs" [value]="p.value" [groupStarts]="p.groupStarts ?? []" [label]="p.label" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tStar let-p><span ccStarToggle [on]="p.on" [label]="p.label"></span></ng-template>
  <ng-template #tPagination let-p><div ccPagination [total]="p.total" [page]="p.page" [pageSize]="p.pageSize" [showSize]="p.showSize ?? true" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tTime let-p><div ccTimePicker [disabled]="!!p.disabled" [value]="p.value" [label]="p.label"></div></ng-template>
  <ng-template #tField let-p>@if (p.radio) {<div ccFormField [label]="p.label" [required]="!!p.required" [help]="p.help" [error]="p.error" [group]="true"><div ccRadioGroup [options]="p.radio.options" [value]="p.radio.value" [style]="p.radio.style ?? null"></div></div>} @else {@let fid = fieldId(p);<div ccFormField [label]="p.label" [required]="!!p.required" [optional]="!!p.optional" [readOnly]="!!p.readOnly" [disabled]="!!p.disabled" [empty]="!!p.empty" [help]="p.help" [error]="p.error" [multiline]="!!p.multiline" [counter]="count(p)" [htmlFor]="fid">@if (p.prefix) {<svg [ccIcon]="p.prefix"></svg>}@if (p.multiline) {<textarea ccFieldControl [id]="fid" [value]="p.value" [attr.placeholder]="p.placeholder ?? null" [attr.maxlength]="p.maxLength ?? null"></textarea>} @else {<input ccFieldControl [id]="fid" [value]="p.value" [attr.placeholder]="p.placeholder ?? null" [attr.maxlength]="p.maxLength ?? null" />}@if (p.suffix) {<span class="unit">{{ p.suffix }}</span>}@if (p.readOnly) {<svg ccIcon="lock"></svg>}</div>}</ng-template>
  <ng-template #tCombo let-p>
    @if (p.field) {<div ccFormField [label]="p.field.label" [required]="!!p.field.required" [error]="p.field.error"><div ccCombo [items]="p.items" [value]="p.value ?? ''" [label]="p.label" [placeholder]="p.placeholder" [invalid]="!!p.invalid"></div></div>}
    @else {<div ccCombo [disabled]="!!p.disabled" [items]="p.items" [value]="p.value ?? ''" [label]="p.label" [placeholder]="p.placeholder" [selfLabelled]="!!p.selfLabelled" [invalid]="!!p.invalid" [inlineMenu]="!!p.inlineMenu" [open]="!!p.defaultOpen" [defaultQuery]="p.defaultQuery"></div>}
  </ng-template>
  <ng-template #tMulti let-p>
    @if (p.field) {<div ccFormField [label]="p.field.label"><div ccMultiSelect [options]="p.options" [value]="p.value" [noun]="p.noun"></div></div>}
    @else {<div ccMultiSelect [disabled]="!!p.disabled" [options]="p.options" [value]="p.value" [noun]="p.noun" [single]="!!p.single" [inlineMenu]="!!p.inlineMenu" [open]="!!p.defaultOpen" [defaultQuery]="p.defaultQuery"></div>}
  </ng-template>
  <ng-template #tDialog let-p><div ccConfirmDialog [open]="p.open" [inline]="!!p.inline" [title]="p.title" [body]="p.body" [note]="p.note" [destructive]="!!p.destructive"></div></ng-template>
  <ng-template #tToast let-p><div ccToast [title]="p.title" [detail]="p.detail" [tone]="p.tone ?? 'ok'" [action]="p.action"></div></ng-template>
  <ng-template #tTooltip let-p><div class="tt-demo"><span [ccTooltip]="p.label" [shortcut]="p.shortcut" [side]="p.side ?? 'top'" [delay]="p.delay ?? 500" [defaultOpen]="!!p.defaultOpen"><button ccButton variant="outline" [icon]="p.icon" [attr.aria-label]="p.btn"></button></span></div></ng-template>
  <ng-template #tProgress let-p>@if (p.ring) {<span ccProgressRing [label]="p.label" [value]="p.value" [size]="p.size ?? 'md'" [tone]="p.tone" [detail]="p.detail" [indeterminate]="!!p.indeterminate"></span>} @else {<div ccProgress [label]="p.label" [value]="p.value" [max]="p.max" [steps]="p.steps" [size]="p.size ?? 'md'" [tone]="p.tone" [detail]="p.detail" [valueText]="p.valueText" [indeterminate]="!!p.indeterminate"></div>}</ng-template>
  <ng-template #tSpinner let-p>@if (p.button) {<button ccButton size="sm" [loading]="true">{{ p.button }}</button>} @else if (p.busy !== undefined) {<div ccBusy class="spn-box" style="width:100%" [busy]="p.busy" [text]="p.busyText" label="本月工單"><div><span>新增</span><b>128</b></div><div><span>結案</span><b>96</b></div></div>} @else {<span ccSpinner [size]="p.size ?? 'md'" [text]="p.text"></span>}</ng-template>
  <ng-template #tCrumb let-p><nav ccBreadcrumb [items]="p.items" [max]="p.max ?? 4" [defaultOpen]="!!p.defaultOpen" [style]="p.style ?? null"></nav></ng-template>
  <ng-template #tAcc let-p><div ccAccordion [items]="p.items" [single]="!!p.single" [level]="p.level"></div></ng-template>
  <ng-template #tDrawer let-p><div ccDrawer [inline]="true" [open]="true" [title]="p.title" [side]="p.side ?? 'right'" [style]="p.style"><dl class="dw-kv"><dt>負責人</dt><dd>李小美</dd><dt>到期日</dt><dd>11 月 20 日</dd><dt>狀態</dt><dd>進行中</dd></dl>@if (p.footer) {<div ccDrawerFooter><button ccButton variant="outline">取消</button><button ccButton size="sm">儲存</button></div>}</div></ng-template>
  <ng-template #tSlider let-p>@if (p.range) {<div ccRangeSlider [label]="p.label" [value]="p.value" [max]="p.max ?? 100" [step]="p.step ?? 1" [format]="p.format" [inputs]="!!p.inputs" [unit]="p.unit" [names]="p.names"></div>} @else {<label ccSlider [label]="p.label" [value]="p.value" [step]="p.step ?? 1" [format]="p.format" [showValue]="p.showValue ?? true" [disabled]="!!p.disabled"></label>}</ng-template>
  <ng-template #tPopover let-p><div ccInfoPopover [label]="p.label" [value]="p.value" [valueNote]="p.valueNote" [defaultOpen]="!!p.defaultOpen" [openDelay]="p.openDelay ?? 150">{{ p.children }}</div></ng-template>
  <ng-template #tDate let-p><div ccDatePicker [disabled]="!!p.disabled" [value]="p.value" [label]="p.label" [help]="p.help" [min]="p.min" [max]="p.max" [today]="p.today" [open]="!!p.defaultOpen"></div></ng-template>
  <ng-template #tPeriod let-p><div ccPeriodPicker [disabled]="!!p.disabled" [value]="p.value" [today]="p.today" [custom]="p.custom" [style]="p.style ?? null"></div></ng-template>
  <ng-template #tSidebar let-p><div ccSidebar [groups]="p.groups" [value]="p.value" [collapsed]="!!p.collapsed" [brand]="p.brand" [user]="p.user"></div></ng-template>
  <ng-template #tAvatar let-p><div ccAvatarGroup [people]="p.people"></div></ng-template>
  <ng-template #tTagSearch let-p><div ccTagSearch [disabled]="!!p.disabled" [tags]="p.tags" [value]="p.value" [label]="p.label"></div></ng-template>
  <ng-template #tHold let-p><div ccHoldConfirm [label]="p.label" [progress]="p.progress" [done]="!!p.done" [disabled]="!!p.disabled"></div></ng-template>
  <ng-template #tDrag let-p><div ccDragSort [items]="p.items"></div></ng-template>
  <ng-template #tUpload let-p><div ccUpload [name]="p.name" [status]="p.status" [progress]="p.progress ?? 0" [size]="p.size"></div></ng-template>
  <ng-template #tChips let-p><div ccFilterChips [items]="p.items" [shape]="p.shape"></div></ng-template>
  <ng-template #tStat let-p><div ccStatRow [items]="p.items" [lead]="!!p.lead"></div></ng-template>
  <!-- 趨勢統計卡的 style 由元件決定（--n），寬度放在外層 -->
  <ng-template #tTrend let-p><div style="width:100%"><div ccStatTrend [items]="p.items"></div></div></ng-template>
  <!-- 迷你趨勢線：row＝清單的一列；text＝放在句子裡（字串和線交錯） -->
  <ng-template #tSpark let-p>@if (p.row) {<div class="spl" style="width:100%"><div [class]="p.row.hi ? 'spr hi' : 'spr'"><span>{{ p.row.label }}</span><div ccSparkline [values]="p.values" [min]="p.min" [max]="p.max" [threshold]="p.threshold" [baseline]="p.baseline"></div><b class="num">{{ p.row.num }}</b></div></div>} @else {<p class="spk-p">@for (t of p.text; track $index) {@if (isText(t)) {{{ t }}} @else {<span ccSparkline [values]="t.values" [min]="t.min" [max]="t.max" [tone]="t.tone" [size]="t.size"></span>}}</p>}</ng-template>
  <ng-template #tGauge let-p><div ccGauge [label]="p.label" [value]="p.value" [min]="p.min ?? 0" [max]="p.max ?? 100" [warn]="p.warn" [danger]="p.danger" [unit]="p.unit ?? ''" [decimals]="p.decimals ?? 0" [goodHigh]="p.goodHigh" [size]="p.size"></div></ng-template>
  <ng-template #tDli let-p><dl ccDataList [items]="p.items" [ruled]="!!p.ruled" [stacked]="!!p.stacked" [valueSize]="p.valueSize"></dl></ng-template>
  <ng-template #tSgd let-p><div ccStatusGrid [label]="p.label" [items]="p.items" [size]="p.size ?? 'md'" [filter]="p.filter ?? null" [selected]="p.selected ?? null" [sort]="p.sort" [showCounts]="p.showCounts ?? true"></div></ng-template>
  <ng-template #tSnd let-p><div ccSoundToggle [inline]="p.inline ?? false" [status]="p.status"></div></ng-template>
  <ng-template #tAcm let-p><div ccAccountMenu [name]="p.name" [jobTitle]="p.role" [items]="p.items" [inline]="p.inline ?? false" [sound]="p.sound ?? false" [dark]="p.dark" [languages]="p.languages" [language]="p.language"></div></ng-template>
  <ng-template #tAlm let-p><div ccAlertList [label]="p.label" [items]="p.items" [size]="p.size ?? 'md'"></div></ng-template>
  <ng-template #tFrs let-p><div ccRefreshStatus [age]="p.age" [loading]="p.loading ?? false" [online]="p.online ?? true" [paused]="p.paused ?? false" [retryIn]="p.retryIn"></div></ng-template>
  <ng-template #tCrd let-p>
    @if (p.selectable) {<label ccCard [title]="p.title" [description]="p.description" selectable [selected]="!!p.selected" [disabled]="!!p.disabled" [style]="p.style ?? null"></label>}
    @else {<article ccCard [title]="p.title" [description]="p.description" [href]="p.href" [image]="p.image" [imageAlt]="p.imageAlt ?? ''" [layout]="p.layout ?? 'stack'" [disabled]="!!p.disabled" [style]="p.style ?? null">{{ p.body }}@if (p.act) {<ng-container ngProjectAs="[ccCardActions]"><div ccCardActions><button ccButton variant="outline">{{ p.act }}</button></div></ng-container>}@if (p.foot) {<ng-container ngProjectAs="[ccCardFooter]"><div ccCardFooter><button ccButton variant="outline">{{ p.foot }}</button></div></ng-container>}</article>}
  </ng-template>
  <ng-template #lnk let-p>@if (p.href) {<a ccLink [href]="p.href" [quiet]="!!p.quiet" [external]="!!p.external" [disabled]="!!p.disabled">{{ p.text }}</a>} @else {<button ccLink [disabled]="!!p.disabled">{{ p.text }}</button>}</ng-template>
  <ng-template #tLnk let-p>@if (p.before) {<p class="lnk-p">{{ p.before }}<ng-container *ngTemplateOutlet="lnk; context: { $implicit: p }" />{{ p.after }}</p>} @else {<ng-container *ngTemplateOutlet="lnk; context: { $implicit: p }" />}</ng-template>
  <ng-template #tAva let-p>@if (p.click) {<button ccAvatar [name]="p.name" [src]="p.src" [size]="p.size ?? 'md'"></button>} @else {<span ccAvatar [name]="p.name" [src]="p.src" [size]="p.size ?? 'md'" [shape]="p.shape ?? 'circle'" [status]="p.status" [color]="p.color ?? 1"></span>}</ng-template>
  <ng-template #tFli let-p><ul ccFileList [items]="p.items" [size]="p.size ?? 'md'" [actions]="p.actions ?? []"></ul></ng-template>
  <ng-template #tCod let-p>@if (p.inline) {<p class="lnk-p">把 <code ccCode>staleAfter</code> 設成 <code ccCode>60</code> 秒。</p>} @else {<div ccCodeBlock [code]="p.code" [title]="p.title" [lineNumbers]="!!p.lineNumbers" [highlight]="p.highlight" [diff]="!!p.diff" [command]="!!p.command" [defaultCopied]="!!p.defaultCopied"></div>}</ng-template>
  <ng-template #tToc let-p><nav ccToc [items]="p.items" [active]="p.active" [showLabel]="p.showLabel ?? true"></nav></ng-template>
  <ng-template #tPgr let-p><nav ccPager [prev]="p.prev" [next]="p.next"></nav></ng-template>
  <ng-template #tUpt let-p><div ccUptime [label]="p.label" [summary]="p.summary" [days]="p.days" [size]="p.size ?? 'md'" [showRange]="p.showRange ?? true"></div></ng-template>
  <ng-template #tHm let-p><div ccHeatmap [label]="p.label" [cells]="p.cells" [rows]="p.rows ?? 7" [rowLabels]="p.rowLabels ?? []" [colLabels]="p.colLabels ?? []" [unit]="p.unit" [size]="p.size ?? 'md'" [fill]="!!p.fill"></div></ng-template>
  <ng-template #tCd let-p><time ccCountdown [to]="p.to" [remaining]="p.remaining" [variant]="p.variant ?? 'default'" [units]="p.units ?? 'dhms'" [warnWithin]="p.warnWithin"></time></ng-template>
  <ng-template #tOdo let-p><span ccOdometer [value]="p.value"></span></ng-template>
  <ng-template #tCpy let-p><span ccCopy [value]="p.value" [label]="p.label" [showValue]="p.showValue ?? true" [defaultCopied]="!!p.defaultCopied"></span></ng-template>
  <ng-template #tKbd let-p><span ccKbd [keys]="p.keys" [raised]="!!p.raised" [mac]="p.mac" [pressed]="p.pressed"></span></ng-template>
  <ng-template #tTree let-p><ul ccTree [label]="p.label" [items]="p.items" [checkable]="!!p.checkable" [selected]="p.defaultSelected ?? null" [expanded]="p.defaultExpanded ?? []" [checked]="p.defaultChecked ?? []" [loading]="p.loading ?? []"></ul></ng-template>
  <ng-template #tCmdp let-p><div ccCommandPalette [inline]="!!p.inline" [groups]="p.groups" [defaultQuery]="p.defaultQuery ?? ''" [loading]="!!p.loading" [footer]="p.footer ?? true" [mac]="p.mac" [hotkey]="p.hotkey ?? 'mod+k'"></div></ng-template>
  <ng-template #tLbl let-p>@if (p.items) {<div class="lbls">@for (x of p.items; track $index) {<ng-container *ngTemplateOutlet="tLbl1; context: { $implicit: x }" />}</div>} @else {<ng-container *ngTemplateOutlet="tLbl1; context: { $implicit: p }" />}</ng-template>
  <ng-template #tLbl1 let-p><span ccLabel [tone]="p.tone ?? 'neutral'" [variant]="p.variant ?? 'soft'" [size]="p.size ?? 'md'" [pill]="!!p.pill" [icon]="p.icon" [count]="p.count" [maxWidth]="p.maxWidth">{{ p.text }}</span></ng-template>
  <ng-template #tSect let-p><div ccCardSections [variant]="p.variant ?? 'plain'" [cols]="p.cols ?? 1">@for (s of p.sections; track s.heading) {<section ccCardSection [heading]="s.heading" [extra]="s.extra"><dl ccDataList [items]="s.items" stacked valueSize="lg" style="--dli-col:88px"></dl></section>}</div></ng-template>
  <ng-template #tDvd let-p>@if (p.kind === 'rows') {<span>基本資料</span><hr ccDivider><span>聯絡方式</span>} @else if (p.kind === 'stats') {<span>今日發電 <b style="color:var(--ink)">1,284 kWh</b></span><i ccDivider vertical></i><span>可用率 <b style="color:var(--ink)">99.2%</b></span>} @else if (p.label) {<p ccDivider [label]="p.label"></p>} @else {<hr ccDivider>}</ng-template>
  <ng-template #tEdt let-p><span ccEditable [label]="p.label" [value]="p.value" [placeholder]="p.placeholder" [multiline]="!!p.multiline" [required]="!!p.required" [maxlength]="p.maxLength" [blur]="p.blur ?? 'save'" [saving]="!!p.saving" [error]="p.error" [disabled]="!!p.disabled" [defaultEditing]="!!p.defaultEditing" [defaultDraft]="p.defaultDraft"></span></ng-template>
  <ng-template #tTbar let-p><div ccToolbar [label]="p.label" [floating]="!!p.floating" [vertical]="!!p.vertical">@for (it of p.items; track $index) {@if (!it) {<i ccToolbarSeparator></i>} @else if (it.text) {<span ccToolbarText>{{ it.text }}</span>} @else {<button ccToolbarButton [label]="it.label" [icon]="it.icon" [showLabel]="!!it.showLabel" [pressed]="it.pressed" [danger]="!!it.danger" [disabled]="!!it.disabled"></button>}}</div></ng-template>
  <ng-template #tXpd let-p><div ccExpand style="max-width:420px" [lines]="p.lines" [open]="!!p.defaultOpen">{{ p.text }}</div></ng-template>
  <ng-template #tTop let-p><div class="tt-box" [style]="topBox"><div #sc class="tt-sc" tabindex="0" aria-label="告警紀錄"><ol [style]="topList">@for (t of topRows; track t) {<li>{{ t }}</li>}</ol></div><button ccBackToTop [target]="sc" [show]="p.show"></button></div></ng-template>
  <ng-template #tBanner let-p><div ccBanner [tone]="p.tone" [heading]="p.heading" [action]="p.action" [dismissible]="!!p.dismissible">{{ p.text }}</div></ng-template>
  <ng-template #tNum let-p>@if (p.field) {<div ccFormField [label]="p.field" [help]="p.help" [group]="true"><ng-container *ngTemplateOutlet="tNumIn; context: { $implicit: p }" /></div>} @else {<ng-container *ngTemplateOutlet="tNumIn; context: { $implicit: p }" />}</ng-template>
  <ng-template #tNumIn let-p><div ccNumberInput [label]="p.label" [value]="p.defaultValue" [min]="p.min" [max]="p.max" [step]="p.step ?? 1" [unit]="p.unit" [size]="p.size ?? 'md'" [width]="p.width" [invalid]="!!p.invalid" [disabled]="!!p.disabled" [readonly]="!!p.readOnly"></div></ng-template>
  <ng-template #tScra let-p><div ccScrollArea [label]="p.label" [height]="p.height" [direction]="p.direction ?? 'vertical'">@if (p.chips) {<div class="b4-chips">@for (t of chips; track t) {<span class="b4-chip">{{ t }}</span>}</div>} @else {<ul class="b4-al">@for (a of alerts.slice(0, p.alerts); track $index) {<li><i [class]="'b4-dot ' + a[0]"><span class="sr-t">{{ dot[a[0]] }}</span></i><div><b>{{ a[1] }}</b><span>{{ a[2] }}</span></div><time>{{ a[3] }}</time></li>}</ul>}</div></ng-template>
  <ng-template #tSplit let-p><div ccSplitter [default]="p.default ?? 50" [min]="p.min ?? 20" [max]="p.max ?? 80" [label]="p.label ?? '調整寬度'" [direction]="p.direction ?? 'horizontal'" [disabled]="!!p.disabled"><div ccSplitFirst [attr.style]="pane">{{ p.first }}</div><div ccSplitSecond [attr.style]="pane">{{ p.second }}</div></div></ng-template>
  <ng-template #tMk let-p>@if (p.text !== undefined) {<span ccHighlight [text]="p.text" [query]="p.query" [current]="p.current"></span>} @else {<mark ccMark [tone]="p.tone ?? 'default'">{{ p.children }}</mark>}</ng-template>
  <ng-template #tMeter let-p><div class="mts" style="width:100%"><div ccMeter [label]="p.label" [value]="p.value" [warn]="p.warn" [danger]="p.danger" [steps]="p.steps" [goodHigh]="p.goodHigh" [decimals]="p.decimals" [variant]="p.variant"></div></div></ng-template>
  <ng-template #tSeg let-p><div ccSegmentedBar [segments]="p.segments" [unit]="p.unit"></div></ng-template>
  <ng-template #tLine let-p><div ccLineChart [loading]="!!p.loading" [error]="p.error ?? false" [emptyText]="p.emptyText ?? '目前沒有資料'" [label]="p.label" [labels]="p.labels" [series]="p.series"></div></ng-template>
  <ng-template #tBar let-p><div ccBarChart [loading]="!!p.loading" [error]="p.error ?? false" [emptyText]="p.emptyText ?? '目前沒有資料'" [label]="p.label" [items]="p.items" [unit]="p.unit ?? ''"></div></ng-template>
  <ng-template #tStack let-p><div ccStackedChart [height]="p.height" [loading]="!!p.loading" [error]="p.error ?? false" [emptyText]="p.emptyText ?? '目前沒有資料'" [label]="p.label" [labels]="p.labels" [series]="p.series"></div></ng-template>
  <ng-template #tPie let-p><div ccPieChart [loading]="!!p.loading" [error]="p.error ?? false" [emptyText]="p.emptyText ?? '目前沒有資料'" [label]="p.label" [items]="p.items"></div></ng-template>
  <ng-template #tTable let-p>@if (p.badge) {<div ccDataTable [loading]="!!p.loading" [error]="p.error ?? false" [emptyText]="p.emptyText ?? '目前沒有資料'" [loadingRows]="p.loadingRows ?? 5" [label]="p.label" [columns]="p.columns" [rows]="p.rows" [cols]="p.cols" [selectable]="!!p.selectable" [selected]="p.selected ?? []" [style]="p.style ?? null"><ng-template [ccCell]="p.badge" let-row><span ccStatusBadge [label]="row[p.badge]" [tone]="row.tone"></span></ng-template></div>} @else if (p.columns) {<div ccDataTable [loading]="!!p.loading" [error]="p.error ?? false" [emptyText]="p.emptyText ?? '目前沒有資料'" [loadingRows]="p.loadingRows ?? 5" [label]="p.label" [columns]="p.columns" [rows]="p.rows" [sort]="p.sort ?? { key: null, dir: 'asc' }" [cols]="p.cols" [header]="p.header ?? true" [today]="p.today" [style]="p.style ?? null"></div>} @else if (p.state) {<span ccSortTh [label]="p.label" [state]="p.state"></span>} @else {<span ccDueCell [due]="p.due" [today]="p.today" [closed]="!!p.closed"></span>}</ng-template>`,
})
export class Demo {
  /** 有 Angular 外殼的元件（名稱＝shared/cases.ts 的 key；樣板對照在 template 的 refs） */
  protected readonly pane = SPLIT_PANE;
  // 捲動區的示意內容（告警清單、案場標籤）
  protected readonly alerts = SCRA_ALERTS;
  protected readonly chips = SCRA_CHIPS;
  protected readonly dot = SCRA_DOT;
  protected readonly topBox = TOP_BOX;
  protected readonly topList = TOP_LIST;
  protected readonly topRows = TOP_ROWS;
  private static readonly NAMES = ['line-chart', 'bar-chart', 'stacked-chart', 'pie-chart', 'label', 'card-sections', 'divider', 'editable', 'toolbar', 'expand', 'back-to-top', 'banner', 'number-input', 'scroll-area', 'tree', 'command-palette', 'splitter', 'switch', 'menu', 'button', 'status-badge', 'callout', 'empty-state', 'timeline', 'list-item', 'skeleton', 'stepper', 'checkbox', 'radio-group', 'segmented', 'tabs', 'detail-tabs', 'star-toggle', 'pagination', 'time-picker', 'form-field', 'combo', 'multi-select', 'dialog', 'toast', 'info-popover', 'tooltip', 'progress', 'spinner', 'breadcrumb', 'accordion', 'drawer', 'slider', 'date-picker', 'period-picker', 'sidebar', 'avatar-group', 'tag-search', 'hold-to-confirm', 'drag-sort', 'upload', 'filter-chips', 'stat-row', 'segmented-bar', 'stat-trend', 'sparkline', 'gauge', 'meter', 'data-table', 'data-list', 'uptime', 'status-grid', 'alert-list', 'sound-toggle', 'account-menu', 'refresh-status', 'card', 'link', 'avatar', 'file-list', 'code-block', 'toc', 'pager', 'heatmap', 'countdown', 'odometer', 'copy', 'kbd', 'mark'];
  protected readonly list = Demo.NAMES.filter((n) => !only || n === only).map((name) => ({ name, cases: CASES[name] ?? [] }));
  // 示範用的空連結不換頁（這一頁有 <base>，點 # 會離開 ?c=）
  constructor() { document.addEventListener('click', (e) => { if ((e.target as Element).closest?.('a[href="#"]')) e.preventDefault(); }); }
  protected isText(t: unknown) { return typeof t === 'string'; }
  protected interact(c: Case) { return c.interact ? JSON.stringify(c.interact) : null; }
  /** 文字欄位：每個案例一個固定的輸入框 id */
  private readonly ids = new WeakMap<object, string>();
  protected fieldId(p: object) { if (!this.ids.has(p)) this.ids.set(p, `f-${Math.random().toString(36).slice(2, 8)}`); return this.ids.get(p)!; }
  protected count(p: any) { return fieldCount(p.value, p.maxLength, p.showCount, p.counter); }
}
