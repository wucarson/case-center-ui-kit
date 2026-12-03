export const PAGE_SIZE=404;
export function filterIcons(icons,{category='',query='',completeOnly=false}={}){
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return icons.filter(e=>(!category||(category==='facet'?e.source==='facet':e.category===category))&&(!completeOnly||e.variants.length===3)&&words.every(w=>(e.key+' '+e.label+' '+e.tags).toLowerCase().includes(w)));
}
export function pageIcons(icons,page,size=PAGE_SIZE){const pages=Math.max(1,Math.ceil(icons.length/size));const current=Math.min(Math.max(0,page),pages-1);return {page:current,pages,total:icons.length,entries:icons.slice(current*size,(current+1)*size)};}
/**
 * line：數字＝strokeWidth（舊寫法）；字串＝weight 名稱。
 * opts.scale：small／medium／large，取代 size。opts.anim：once｜loop｜appear｜replace。opts.alt：互換對象（圖示項目，或 'variant' 表示 Outline↔Filled）。
 */
export function frameworkSnippet(e,framework,variant='outline',size=24,line=1.8,opts={}){
  const {scale,anim='once',alt}=opts,n=e.name,v=e.variants.includes(variant)?variant:'outline',from=`@wucarson/amoebic-icons/icons/${e.key}`;
  const swapIcon=anim==='replace'&&alt&&alt!=='variant',swapVariant=anim==='replace'&&alt==='variant',swap=swapIcon||swapVariant,other=v==='filled'?'outline':'filled',handle=anim==='appear';
  const imports=`import { ${n} } from '${from}';`+(swapIcon?`\nimport { ${alt.name} } from '@wucarson/amoebic-icons/icons/${alt.key}';`:'');
  const named=typeof line==='string';
  const extra=[anim==='loop'?'play="loop"':'',swap?'transition="replace"':''];
  if(framework==='react'){
    const props=[swapIcon?`icon={on ? ${alt.name} : ${n}}`:`icon={${n}}`,swapVariant?`variant={on ? '${other}' : '${v}'}`:`variant="${v}"`,scale?`scale="${scale}"`:`size={${size}}`,named?`weight="${line}"`:`strokeWidth={${line}}`,...extra,handle?'ref={icon}':''].filter(Boolean).join(' ');
    const head=swap?`import { useState } from 'react';\n`:handle?`import { useRef } from 'react';\n`:'';
    const body=swap?`  const [on, setOn] = useState(false);\n`:handle?`  const icon = useRef<IconHandle>(null); // icon.current?.appear()／disappear()\n`:'';
    return `${head}import { AmoebicIcon${handle?', type IconHandle':''} } from '@wucarson/amoebic-icons/react';\n${imports}\n\nexport function Example() {\n${body}  return <button type="button"${swap?' onClick={() => setOn(!on)}':''}>\n    <AmoebicIcon ${props} />\n    ${e.label}\n  </button>;\n}`;
  }
  if(framework==='vue'){
    const props=[swapIcon?`:icon="on ? ${alt.name} : ${n}"`:`:icon="${n}"`,swapVariant?`:variant="on ? '${other}' : '${v}'"`:`variant="${v}"`,scale?`scale="${scale}"`:`:size="${size}"`,named?`weight="${line}"`:`:stroke-width="${line}"`,...extra,handle?'ref="icon"':''].filter(Boolean).join(' ');
    const head=swap||handle?`import { ref } from 'vue';\n`:'';
    const body=swap?`const on = ref(false);\n`:handle?`const icon = ref(); // icon.value?.appear()／disappear()\n`:'';
    return `<script setup lang="ts">\n${head}import { AmoebicIcon } from '@wucarson/amoebic-icons/vue';\n${imports}\n${body}</script>\n\n<template>\n  <button type="button"${swap?' @click="on = !on"':''}>\n    <AmoebicIcon ${props} />\n    ${e.label}\n  </button>\n</template>`;
  }
  const props=[swapIcon?'[icon]="on ? alt : icon"':'[icon]="icon"',swapVariant?`[variant]="on ? '${other}' : '${v}'"`:`variant="${v}"`,scale?`scale="${scale}"`:`[size]="${size}"`,named?`weight="${line}"`:`[strokeWidth]="${line}"`,...extra,handle?'#glyph="amoebicIcon"':''].filter(Boolean).join(' ');
  const fields=`readonly icon = ${n};`+(swapIcon?` readonly alt = ${alt.name};`:'')+(swap?' on = false;':'');
  const note=handle?'\n  <!-- glyph.appear()／glyph.disappear() -->':'';
  return `import { Component } from '@angular/core';\nimport { AmoebicIcon } from '@wucarson/amoebic-icons/angular';\n${imports}\n\n@Component({\n  selector: 'app-example',\n  imports: [AmoebicIcon],\n  template: \`<button type="button"${swap?' (click)="on = !on"':''}>\n    <amoebic-icon ${props} />\n    ${e.label}\n  </button>${note}\`,\n})\nexport class Example { ${fields} }`;
}
