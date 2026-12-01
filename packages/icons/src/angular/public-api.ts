import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, Injector, input, PLATFORM_ID, effect, untracked, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { frameMarkup, type IconData } from 'pulsoicon-core';
import { makeFrame } from '../../dist/core.js';
import { mountIcon, type FacetPlayer } from '../../dist/dom.js';
type IconVariant='outline'|'filled'|'duotone';
let serial=0;
@Component({selector:'facet-icon',exportAs:'facetIcon',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{style:'display:contents',ngSkipHydration:'true'},template:`<svg #svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" [attr.fill]="'none'" [attr.stroke]="color()" [attr.stroke-width]="strokeWidth()" stroke-linecap="round" stroke-linejoin="round" [attr.role]="label() ? 'img' : null" [attr.aria-hidden]="label() ? null : 'true'" [attr.aria-label]="label()" [attr.data-facet-icon]="icon().key" [attr.data-variant]="frame().attrs['data-variant']" class="facet-icon" style="overflow:visible" [innerHTML]="markup()"></svg>`})
export class FacetIcon {
  readonly icon=input.required<IconData>();readonly variant=input<IconVariant>('outline');readonly size=input<number|string>(24);readonly color=input('currentColor');readonly strokeWidth=input<number|string>(1.8);readonly label=input<string>();readonly animated=input(true,{transform:booleanAttribute});readonly autoAnimated=input(true,{transform:booleanAttribute});readonly play=input<boolean>();
  private readonly id='facet-ng-'+serial++;private readonly sanitizer=inject(DomSanitizer);private readonly injector=inject(Injector);private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));private readonly svg=viewChild<ElementRef<SVGSVGElement>>('svg');private player?:FacetPlayer;
  protected readonly frame=computed(()=>makeFrame(this.icon(),{variant:this.variant(),size:this.size(),color:this.color(),strokeWidth:this.strokeWidth(),label:this.label(),maskId:this.id}));
  protected readonly markup=computed(()=>this.sanitizer.bypassSecurityTrustHtml(this.frame().children.map(c=>frameMarkup(c,{})).join('')));
  private readonly renderEffect=effect(onCleanup=>{const frame=this.frame(),svg=this.svg()?.nativeElement;if(!this.browser||!svg)return;const pending=afterNextRender(()=>{this.player?.destroy();this.player=mountIcon(svg,frame,untracked(()=>({animated:this.animated(),autoAnimated:this.autoAnimated(),play:this.play()})));},{injector:this.injector});onCleanup(()=>pending.destroy());});
  private readonly optionsEffect=effect(()=>{const options={animated:this.animated(),autoAnimated:this.autoAnimated(),play:this.play()};untracked(()=>this.player?.update(options));});
  constructor(){inject(DestroyRef).onDestroy(()=>this.player?.destroy());}
  startAnimation(){return this.player?.startAnimation()??Promise.resolve();}stopAnimation(){return this.player?.stopAnimation()??Promise.resolve();}
}
