import { Component, provideZonelessChangeDetection, type Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
import { Demo } from './demo';
import { FormsDemo } from './forms';
import { ListPage } from './pages/list-page';
import { DetailPage } from './pages/detail-page';
import { FormPage } from './pages/form-page';
import { Dashboard } from './pages/dashboard';

// ?page=…：版型範例頁；?forms：表單整合測試頁；其餘是比對工具截圖用的展示頁
const PAGES: Record<string, Type<unknown>> = { 'list-page': ListPage, 'detail-page': DetailPage, 'form-page': FormPage, dashboard: Dashboard };
const q = new URLSearchParams(location.search), view = PAGES[q.get('page') || ''];

@Component({ selector: 'cc-demo', imports: [NgComponentOutlet], template: `<main class="ly-main"><ng-container *ngComponentOutlet="view" /></main>` })
class PageHost { protected readonly view = view; }

const root = view ? PageHost : q.has('forms') ? FormsDemo : Demo;
bootstrapApplication(root, { providers: [provideZonelessChangeDetection()] }).catch((e) => console.error(e));
