import { booleanAttribute, Component, computed, ElementRef, input, viewChild } from '@angular/core';
import { HEAT_LEVELS, heatCellClass, heatCellText, heatColLabels, heatMax, heatWrapClass, type HeatCell } from '@wucarson/amoebic-core/heatmap';
import { cellTipHandlers } from './celltip';

export type { HeatCell };

/**
 * 熱度格：越深越多，滑過顯示數量。規則在 core/heatmap.ts。
 *   <div ccHeatmap label="近 20 週每日工單量" [cells]="cells" [colLabels]="months" [rowLabels]="days" unit="件"></div>
 */
@Component({
  selector: '[ccHeatmap]',
  host: { '[class]': 'cls()', '[style.--hm-rows]': 'rows() !== 7 ? rows() : null' },
  template: `<div class="hm-g"><div class="hm-y" aria-hidden="true">@for (r of rowIdx(); track $index) {<span>{{ rowLabels()[r] ?? '' }}</span>}</div><div class="hm-s"><div class="hm-x" aria-hidden="true">@for (x of cols(); track x.col) {<span [style.grid-column]="x.col">{{ x.label }}</span>}</div><ol #ol class="hm" [attr.aria-label]="label()" (mouseover)="tip.over($event)" (mouseleave)="tip.leave()">@for (c of cells(); track $index) {<li [class]="cellCls(c.value, top()) ?? ''"><span class="sr-t">{{ cellText(c, unit()) }}</span></li>}</ol></div></div><div class="hm-lg" aria-hidden="true"><span>少</span>@for (l of levels; track l) {<i [class]="l ? 'l' + l : ''"></i>}<span>多</span></div><span #tt class="tt fix" aria-hidden="true"></span>`,
})
export class Heatmap {
  /** 量什麼、哪段期間 */
  readonly label = input.required<string>();
  /** 一欄一欄由上往下排；日曆可用 calendarCells() 產生 */
  readonly cells = input.required<HeatCell[]>();
  /** 每欄幾格（日曆 7） */
  readonly rows = input(7);
  readonly rowLabels = input<string[]>([]);
  /** 每欄的標籤（空字串＝不標） */
  readonly colLabels = input<string[]>([]);
  /** 最深那級的值（預設＝最大值） */
  readonly max = input<number>();
  readonly unit = input<string>();
  readonly size = input<'md' | 'lg'>('md');
  /** 撐滿寬度（時段格） */
  readonly fill = input(false, { transform: booleanAttribute });
  private readonly ol = viewChild.required<ElementRef<HTMLElement>>('ol');
  private readonly tt = viewChild.required<ElementRef<HTMLElement>>('tt');
  protected readonly tip = cellTipHandlers(this.ol, this.tt);
  protected readonly cls = computed(() => heatWrapClass(this.size(), this.fill()));
  protected readonly top = computed(() => this.max() ?? heatMax(this.cells()));
  protected readonly rowIdx = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
  protected readonly cols = computed(() => heatColLabels(this.colLabels()));
  protected readonly levels = HEAT_LEVELS;
  protected readonly cellCls = heatCellClass;
  protected readonly cellText = heatCellText;
}
