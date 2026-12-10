import { createApp, h, type Component } from 'vue';
import '@wucarson/amoebic-styles/components.css';
import '../../shared/case.css';
import Demo from './Demo.vue';
import Forms from './Forms.vue';
import ListPage from './pages/list-page.vue';
import DetailPage from './pages/detail-page.vue';
import FormPage from './pages/form-page.vue';
import Dashboard from './pages/dashboard.vue';

// ?page=…：版型範例頁；?forms：表單整合測試頁；其餘是比對工具截圖用的展示頁
const PAGES: Record<string, Component> = { 'list-page': ListPage, 'detail-page': DetailPage, 'form-page': FormPage, dashboard: Dashboard };
const q = new URLSearchParams(location.search), page = PAGES[q.get('page') || ''];
createApp(page ? { render: () => h('main', { class: 'ly-main' }, [h(page)]) } : q.has('forms') ? Forms : Demo).mount('#app');
