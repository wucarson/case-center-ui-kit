import { Component, DestroyRef, ElementRef, afterNextRender, booleanAttribute, computed, inject, input, signal, viewChild, type Signal } from '@angular/core';
import { PanelControl } from '@wucarson/amoebic-core/panel';
import { SOUND_LEVELS, SOUND_TONES, onVolumeCommit, percent, sound, soundButtonClass, soundIcon, soundLabel, soundLevelTexts, toneKey, type SoundConfig, type SoundState, type SoundStatus, type SoundTone } from '@wucarson/amoebic-core/sound';
import { Segmented } from './choice';
import { Icon } from './icon';
import { Slider } from './slider';
import { Switch } from './switch';

export { sound, type SoundConfig, type SoundState, type SoundStatus, type SoundTone };

/** 全站共用的音效設定（在建構式或欄位初始值裡呼叫）；改設定用 sound.set({ on: false }) */
export function injectSound(): Signal<SoundState> {
  const s = signal(sound.get()), destroy = inject(DestroyRef);
  afterNextRender(() => { destroy.onDestroy(sound.subscribe(() => s.set(sound.get()))); s.set(sound.get()); });
  return s.asReadonly();
}

/** 音效設定的內容：開關、音量、兩級各自的音色。bare＝不含開關（開關在別處） */
@Component({
  selector: '[ccSoundSettings]',
  imports: [Segmented, Slider, Switch],
  host: { class: 'snd-f' },
  template: `@if (!bare()) {<div ccSwitch label="音效" [checked]="s().on" (checkedChange)="setOn($event)"></div>}<label ccSlider label="音量" [min]="10" [max]="100" [step]="10" [value]="volume()" [format]="pct" (valueChange)="setVolume($event)"></label><div class="snd-g"><div ccSegmented aria-label="告警等級" [options]="levels()" [(value)]="level"></div><div class="snd-o" role="radiogroup" [attr.aria-label]="levelName() + '的音色'">@for (t of tones; track t[0]) {<button type="button" class="b2" role="radio" [attr.aria-checked]="s()[key()] === t[0]" [attr.tabindex]="s()[key()] === t[0] ? 0 : -1" (click)="pick(t[0])" (keydown)="onKey($event, $index)">{{ t[1] }}</button>}</div></div>`,
})
export class SoundSettings {
  readonly bare = input(false, { transform: booleanAttribute });
  protected readonly s = injectSound();
  protected readonly level = signal(0);
  protected readonly tones = SOUND_TONES;
  protected readonly pct = percent;
  protected readonly volume = computed(() => Math.round(this.s().volume * 100));
  protected readonly levels = computed(() => soundLevelTexts(this.s()));
  protected readonly key = computed(() => SOUND_LEVELS[this.level()][0]);
  protected readonly levelName = computed(() => SOUND_LEVELS[this.level()][1]);
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(onVolumeCommit(el, () => { void sound.preview(this.key()); })));
  }
  protected setOn(on: boolean) { sound.set({ on }); }
  protected setVolume(v: number) { sound.set({ volume: v / 100 }); }
  protected pick(t: SoundTone) { sound.set({ [this.key()]: t }); void sound.preview(this.key()); }
  protected onKey(e: KeyboardEvent, i: number) {
    const n = toneKey(e.key, i);
    if (n === null) return;
    e.preventDefault(); this.pick(SOUND_TONES[n][0]);
    ((e.currentTarget as HTMLElement).parentElement!.children[n] as HTMLElement).focus();
  }
}

/**
 * 音效開關：點喇叭打開面板，可以靜音、調音量、選音色；設定全站共用並記在這台電腦。規則在 core/sound.ts。
 *   <div ccSoundToggle class="ly-top-snd"></div>
 */
@Component({
  selector: '[ccSoundToggle]',
  imports: [Icon, SoundSettings],
  host: { '[class.snd]': '!inline()', '[class.snd-p]': 'inline()', '[class.pin]': 'inline()', '[attr.role]': 'inline() ? "group" : null', '[attr.aria-label]': 'inline() ? "音效" : null' },
  template: `@if (inline()) {<div ccSoundSettings></div>} @else {<button #btn type="button" [class]="cls()" [attr.aria-label]="label()" aria-haspopup="dialog" [attr.aria-expanded]="open()" (click)="toggle()"><svg [ccIcon]="icon()"></svg></button><dialog #dlg class="snd-p" aria-label="音效"><div ccSoundSettings></div></dialog>}`,
})
export class SoundToggle {
  /** 只畫面板內容，不浮起（展示、設定頁用） */
  readonly inline = input(false, { transform: booleanAttribute });
  /** 固定顯示某個狀態（展示用） */
  readonly status = input<SoundStatus>();
  protected readonly open = signal(false);
  private readonly s = injectSound();
  private readonly st = computed(() => this.status() ?? this.s().status);
  protected readonly cls = computed(() => soundButtonClass(this.st()));
  protected readonly label = computed(() => soundLabel(this.st()));
  protected readonly icon = computed(() => soundIcon(this.st()));
  private readonly btn = viewChild<ElementRef<HTMLButtonElement>>('btn');
  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');
  private ctl?: PanelControl;
  constructor() { inject(DestroyRef).onDestroy(() => this.ctl?.destroy()); }
  protected toggle() { (this.ctl ??= new PanelControl(this.dlg()!.nativeElement, this.btn()!.nativeElement, { change: (o) => this.open.set(o) })).toggle(); }
}
