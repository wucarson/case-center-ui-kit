import { Component, signal } from '@angular/core';
import { Button, DetailTabs, StatusBadge, Timeline } from '@wucarson/amoebic-angular';
import { DETAIL } from '../../../shared/pages';

@Component({
  selector: 'app-detail-page',
  imports: [Button, DetailTabs, StatusBadge, Timeline],
  templateUrl: './detail-page.html',
})
export class DetailPage {
  protected readonly d = DETAIL;
  protected readonly tab = signal('overview');
}
