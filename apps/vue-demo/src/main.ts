import { createApp, h, type Component } from 'vue';
import '@wucarson/amoebic-styles/components.css';
import '../../shared/case.css';
import Demo from './Demo.vue';
import Forms from './Forms.vue';
import Overlay from './Overlay.vue';
import Live from './Live.vue';
import ListPage from './pages/list-page.vue';
import DetailPage from './pages/detail-page.vue';
import FormPage from './pages/form-page.vue';
import Dashboard from './pages/dashboard.vue';
import ErrorPage from './pages/error-page.vue';
import Blocks from './pages/blocks.vue';
import Charts from './pages/charts.vue';
import Measure from './pages/measure.vue';
import Shell from './pages/shell.vue';

// ?page=…：版型範例頁；?forms：表單整合測試頁；?drawer：抽屜整合測試頁；?live：戰情室元件整合測試頁；其餘是比對工具截圖用的展示頁
const PAGES: Record<string, Component> = { 'list-page': ListPage, 'detail-page': DetailPage, 'form-page': FormPage, dashboard: Dashboard, 'error-page': ErrorPage, shell: Shell, blocks: Blocks, charts: Charts, measure: Measure };
const q = new URLSearchParams(location.search), page = PAGES[q.get('page') || ''];
createApp(page && ([ErrorPage, Shell] as Component[]).includes(page) ? page : page ? { render: () => h('main', { class: 'ly-main' }, [h(page)]) } : q.has('live') ? Live : q.has('forms') ? Forms : q.has('drawer') ? Overlay : Demo).mount('#app');
