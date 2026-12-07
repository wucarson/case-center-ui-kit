import { Component, signal } from '@angular/core';
import { ListItem, PeriodPicker, SegmentedBar, StatRow } from '@wucarson/amoebic-angular';
import { NOTICES, SEGMENTS, STATS, TODAY } from '../../../shared/pages';

@Component({
  selector: 'app-dashboard',
  imports: [ListItem, PeriodPicker, SegmentedBar, StatRow],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly period = signal<'month' | '30d' | '90d' | 'custom'>('month');
  protected readonly today = TODAY;
  protected readonly stats = STATS;
  protected readonly segments = SEGMENTS;
  protected readonly notices = NOTICES;
}
