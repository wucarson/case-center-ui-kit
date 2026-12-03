import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, Injector, input, PLATFORM_ID, effect, untracked, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { frameMarkup, type IconData } from 'pulsoicon-core';
import { makeFrame, scaleAlign } from '../../dist/core.js';
import { mountIcon, replaceIcon, type AmoebicPlayer } from '../../dist/dom.js';
type IconVariant='outline'|'filled'|'duotone';
type IconWeight='ultralight'|'thin'|'light'|'regular'|'medium'|'semibold'|'bold'|'heavy'|'black';
type IconScale='small'|'medium'|'large';
let serial=0;
@Component({selector:'amoebic-icon',exportAs:'amoebicIcon',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{style:'display:contents',ngSkipHydration:'true'},template:`<svg #svg [attr.width]="frame().attrs['width']" [attr.height]="frame().attrs['height']" viewBox="0 0 24 24" [attr.fill]="'none'" [attr.stroke]="color()" [attr.stroke-width]="frame().attrs['stroke-width']" stroke-linecap="round" stroke-linejoin="round" [attr.role]="label() ? 'img' : null" [attr.aria-hidden]="label() ? null : 'true'" [attr.aria-label]="label()" [attr.data-amoebic-icon]="icon().key" [attr.data-variant]="frame().attrs['data-variant']" class="amoebic-icon" style="overflow:visible" [style.vertical-align]="align()" [innerHTML]="markup()"></svg>`})
export class AmoebicIcon {
  readonly icon=input.required<IconData>();readonly variant=input<IconVariant>('outline');readonly size=input<number|string>(24);readonly color=input('currentColor');readonly strokeWidth=input<number|string|undefined>(undefined);readonly weight=input<IconWeight|undefined>(undefined);readonly scale=input<IconScale|undefined>(undefined);readonly label=input<string>();readonly animated=input(true,{transform:booleanAttribute});readonly autoAnimated=input(true,{transform:booleanAttribute});readonly play=input<boolean|'once'|'loop'>();readonly transition=input<'replace'|undefined>(undefined);
  private readonly id='amoebic-ng-'+serial++;private readonly sanitizer=inject(DomSanitizer);private readonly injector=inject(Injector);private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));private readonly svg=viewChild<ElementRef<SVGSVGElement>>('svg');private player?:AmoebicPlayer;private shown='';
  protected readonly frame=computed(()=>makeFrame(this.icon(),{variant:this.variant(),size:this.size(),color:this.color(),strokeWidth:this.strokeWidth(),weight:this.weight(),scale:this.scale(),label:this.label(),maskId:this.id}));
  protected readonly align=computed(()=>{const s=this.scale();return s?scaleAlign(s):null;});
  private readonly html=computed(()=>this.frame().children.map(c=>frameMarkup(c,{})).join(''));
  protected readonly markup=computed(()=>this.sanitizer.bypassSecurityTrustHtml(this.html()));
  private readonly renderEffect=effect(onCleanup=>{const frame=this.frame(),html=this.html(),svg=this.svg()?.nativeElement;if(!this.browser||!svg)return;const pending=afterNextRender(()=>{const before=this.shown;this.shown=html;this.player?.destroy();this.player=mountIcon(svg,frame,untracked(()=>({animated:this.animated(),autoAnimated:this.autoAnimated(),play:this.play()})));if(untracked(this.transition)==='replace'&&before&&before!==html)void replaceIcon(svg,before).catch(()=>{});},{injector:this.injector});onCleanup(()=>pending.destroy());});
  private readonly optionsEffect=effect(()=>{const options={animated:this.animated(),autoAnimated:this.autoAnimated(),play:this.play()};untracked(()=>this.player?.update(options));});
  constructor(){inject(DestroyRef).onDestroy(()=>this.player?.destroy());}
  startAnimation(){return this.player?.startAnimation()??Promise.resolve();}stopAnimation(){return this.player?.stopAnimation()??Promise.resolve();}
  appear(){return this.player?.appear()??Promise.resolve();}disappear(){return this.player?.disappear()??Promise.resolve();}
}
