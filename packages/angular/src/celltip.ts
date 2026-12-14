import { ElementRef } from '@angular/core';
import { cellFromEvent, hideCellTip, markCell, showCellTip } from '@wucarson/amoebic-core/celltip';

/** 運作狀況條、熱度格共用：滑過格子顯示提示、加 .hv；離開收起 */
export function cellTipHandlers(ol: () => ElementRef<HTMLElement>, tip: () => ElementRef<HTMLElement>) {
  return {
    over(e: MouseEvent) { const li = cellFromEvent(e, ol().nativeElement); if (li) { markCell(ol().nativeElement, li); showCellTip(tip().nativeElement, li); } },
    leave() { markCell(ol().nativeElement, null); hideCellTip(tip().nativeElement); },
  };
}
