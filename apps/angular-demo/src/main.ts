import { Component, provideZonelessChangeDetection, type Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
import { Demo } from './demo';
import { FormsDemo } from './forms';
import { LiveDemo } from './live';
import { DrawerDemo } from './overlay';
import { ListPage } from './pages/list-page';
import { DetailPage } from './pages/detail-page';
import { FormPage } from './pages/form-page';
import { Dashboard } from './pages/dashboard';
import { ErrorPage } from './pages/error-page';
import { Blocks } from './pages/blocks';
import { Charts } from './pages/charts';
import { Measure } from './pages/measure';
import { Shell } from './pages/shell';

// ?page=…：版型範例頁；?forms：表單整合測試頁；?drawer：抽屜整合測試頁；?live：戰情室元件整合測試頁；其餘是比對工具截圖用的展示頁
const PAGES: Record<string, Type<unknown>> = { 'list-page': ListPage, 'detail-page': DetailPage, 'form-page': FormPage, dashboard: Dashboard, 'error-page': ErrorPage, shell: Shell, blocks: Blocks, charts: Charts, measure: Measure };
const q = new URLSearchParams(location.search), view = PAGES[q.get('page') || ''];

@Component({ selector: 'cc-demo', imports: [NgComponentOutlet], template: `@if (full) {<ng-container *ngComponentOutlet="view" />} @else {<main class="ly-main"><ng-container *ngComponentOutlet="view" /></main>}` })
class PageHost { protected readonly view = view; protected readonly full = ([ErrorPage, Shell] as Type<unknown>[]).includes(view); }   // 錯誤頁、外框自己決定外層，不包 ly-main

const root = view ? PageHost : q.has('live') ? LiveDemo : q.has('forms') ? FormsDemo : q.has('drawer') ? DrawerDemo : Demo;
bootstrapApplication(root, { providers: [provideZonelessChangeDetection()] }).catch((e) => console.error(e));
