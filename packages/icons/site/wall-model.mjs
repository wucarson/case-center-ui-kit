export const PAGE_SIZE=404;
export function filterIcons(icons,{category='',query='',completeOnly=false}={}){
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return icons.filter(e=>(!category||(category==='facet'?e.source==='facet':e.category===category))&&(!completeOnly||e.variants.length===3)&&words.every(w=>(e.key+' '+e.label+' '+e.tags).toLowerCase().includes(w)));
}
export function pageIcons(icons,page,size=PAGE_SIZE){const pages=Math.max(1,Math.ceil(icons.length/size));const current=Math.min(Math.max(0,page),pages-1);return {page:current,pages,total:icons.length,entries:icons.slice(current*size,(current+1)*size)};}
export function frameworkSnippet(e,framework,variant='outline',size=24,strokeWidth=1.8){
  const n=e.name,v=e.variants.includes(variant)?variant:'outline',from=`@wucarson/facet-icons/icons/${e.key}`;
  if(framework==='react')return `import { FacetIcon } from '@wucarson/facet-icons/react';\nimport { ${n} } from '${from}';\n\nexport function Example() {\n  return <button type="button">\n    <FacetIcon icon={${n}} variant="${v}" size={${size}} strokeWidth={${strokeWidth}} />\n    ${e.label}\n  </button>;\n}`;
  if(framework==='vue')return `<script setup lang="ts">\nimport { FacetIcon } from '@wucarson/facet-icons/vue';\nimport { ${n} } from '${from}';\n</script>\n\n<template>\n  <button type="button">\n    <FacetIcon :icon="${n}" variant="${v}" :size="${size}" :stroke-width="${strokeWidth}" />\n    ${e.label}\n  </button>\n</template>`;
  return `import { Component } from '@angular/core';\nimport { FacetIcon } from '@wucarson/facet-icons/angular';\nimport { ${n} } from '${from}';\n\n@Component({\n  selector: 'app-example',\n  imports: [FacetIcon],\n  template: \`<button type="button">\n    <facet-icon [icon]="icon" variant="${v}" [size]="${size}" [strokeWidth]="${strokeWidth}" />\n    ${e.label}\n  </button>\`,\n})\nexport class Example { readonly icon = ${n}; }`;
}
