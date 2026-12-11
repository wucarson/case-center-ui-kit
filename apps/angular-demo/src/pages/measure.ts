import { Component } from '@angular/core';
import { Gauge, Meter, Sparkline, StatTrend } from '@wucarson/amoebic-angular';
import { MEASURE } from '../../../shared/pages';

/** 量測範例：趨勢統計卡、儀表、量表、迷你趨勢線，戰情室情境。平常只用主色，跨過門檻才換色。 */
@Component({
  selector: 'app-measure',
  imports: [Gauge, Meter, Sparkline, StatTrend],
  templateUrl: './measure.html',
})
export class Measure {
  protected readonly m = MEASURE;
  protected last(v: number[]) { return v[v.length - 1]; }
}
