import { Component } from '@angular/core';
import { BarChart, LineChart, PieChart, StackedChart, StatRow } from '@wucarson/amoebic-angular';
import { CHART } from '../../../shared/pages';

/** 圖表範例：數字卡＋四種圖表，戰情室情境。 */
@Component({
  selector: 'app-charts',
  imports: [BarChart, LineChart, PieChart, StackedChart, StatRow],
  templateUrl: './charts.html',
})
export class Charts {
  protected readonly c = CHART;
}
