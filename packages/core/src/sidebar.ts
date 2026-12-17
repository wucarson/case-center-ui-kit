/**
 * 側邊選單（contracts/sidebar.json）：選中＝淡主色底＋填滿圖示，選中片彈性滑動；群組可收合；可收合成圖示列（滑過顯示名稱）。
 */
import type { FillIconName } from './icons';
import { cx } from './dom';

export interface SidebarItem {
  key: string;
  label: string;
  /** 線條＋填滿兩版都有的圖示（選中時換填滿）。要用其他圖示（例：@wucarson/amoebic-icons）改用各框架的自訂圖示（React renderIcon、Vue #icon 插槽、Angular iconTemplate） */
  icon?: FillIconName;
  /** 網址：有給就畫成真正的連結 <a href>（可中鍵開新分頁、右鍵複製連結）；單頁應用在換頁事件裡 preventDefault() 後自己換頁 */
  href?: string;
  /** 數量徽章 */
  count?: number;
}
export interface SidebarGroup {
  label: string;
  items: SidebarItem[];
  /** 可收合的群組（標題右邊有箭頭） */
  collapsible?: boolean;
  /** 可收合群組一開始是否展開（預設 true） */
  defaultOpen?: boolean;
}

export const sidebarClass = (collapsed?: boolean) => cx('sd-app', collapsed && 'mini');
export const sidebarItemClass = (on: boolean) => cx('sd-it', on && 'on');
export const sidebarGroupToggleClass = (open: boolean) => cx('sd-g sd-tg', !open && 'shut');
export const sidebarSubClass = (open: boolean) => cx('sd-sub', !open && 'shut');
/** 有選中項目才畫選中片 */
export const sidebarHasActive = (groups: SidebarGroup[], value?: string) => groups.some((g) => g.items.some((it) => it.key === value));
/** 各群組一開始是否展開 */
export const sidebarInitialOpen = (groups: SidebarGroup[]) => groups.map((g) => g.defaultOpen !== false);
/** 點項目要不要選中：沒有網址一律選中；有網址時，⌘／Ctrl／Shift／Alt＋點擊或中鍵交給瀏覽器（開新分頁、新視窗），不選中 */
export const sidebarPicks = (e: MouseEvent, href?: string) => !href || (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey);
export const toggleAt = (open: boolean[], k: number) => open.map((v, j) => (j === k ? !v : v));
/** 品牌列的收合鈕名稱 */
export const sidebarBrandLabel = (collapsed?: boolean) => (collapsed ? '展開側欄' : '收合側欄');
export const SIDEBAR_CHEVRON = '<path d="M6 9l6 6 6-6"/>';

/** 選中片（.sd-ind）：移到選中項目的位置與高度（量法同展示牆） */
export function placeSidebarIndicator(list: Element | null | undefined, ind: HTMLElement | null | undefined) {
  const on = list?.querySelector<HTMLElement>('.sd-it.on');
  if (on && ind) { ind.style.height = `${on.offsetHeight}px`; ind.style.transform = `translateY(${on.offsetTop}px)`; }
}
/** 收合時滑過項目：名稱提示的垂直位置 */
export const sidebarTipTop = (list: HTMLElement, el: HTMLElement) => list.offsetTop + el.offsetTop + (el.offsetHeight - 24) / 2;
