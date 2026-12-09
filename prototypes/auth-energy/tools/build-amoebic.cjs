// 從元件庫 repo（Amoebic UI）產生戰情室樣式：tokens.css＋components.css 只作用在 .warroom 內，固定深色主題。
// 用法：node tools/build-amoebic.cjs [元件庫路徑]
const fs=require('fs'),path=require('path');
const kit=path.resolve(process.argv[2]||path.join(__dirname,'../../..'));
const postcss=require(require.resolve('postcss',{paths:[kit]}));
const styles=path.join(kit,'packages/styles'),tokens=path.join(kit,'packages/tokens/tokens.css');
const version=require(path.join(styles,'package.json')).version;
const hoisted=[],scoped=[];
function convert(file){
  const root=postcss.parse(fs.readFileSync(file,'utf8'),{from:file});
  root.walkAtRules('media',rule=>{if(/prefers-color-scheme:\s*dark/.test(rule.params))rule.remove();});   // 固定深色，不跟隨系統
  root.walkRules(rule=>{
    if(rule.parent?.type==='atrule'&&/keyframes/.test(rule.parent.name))return;
    const selectors=rule.selectors.flatMap(s=>{
      if(/:root:not\(\[data-theme=['"]light['"]\]\)/.test(s)||/\[data-theme=['"]light['"]\]/.test(s))return[];
      if(s.trim()==='.dark')return[];
      return[s.replace(/:root\[data-theme=['"]dark['"]\]/g,':scope').replace(/:root/g,':scope')];
    });
    if(!selectors.length)rule.remove();else rule.selectors=selectors;
  });
  root.each(node=>{
    if(node.type==='atrule'&&/^(-webkit-)?keyframes$|^property$|^font-face$/.test(node.name))hoisted.push(node.toString());
    else if(node.type!=='comment')scoped.push(node.toString());
  });
}
convert(tokens);convert(path.join(styles,'components.css'));
const out=`/* 自動產生，勿手改：node tools/build-amoebic.cjs
   來源：Amoebic UI @wucarson/amoebic-styles ${version}（tokens.css＋components.css）
   只作用在 .warroom（戰情室）內，固定深色主題；登入卡片不受影響。主色對應見 style.css 的「戰情室主色」。 */
${hoisted.join('\n')}
@scope (.warroom) {
${scoped.join('\n')}
}
`;
fs.writeFileSync(path.join(__dirname,'../amoebic.generated.css'),out);
console.log('amoebic',version,(out.length/1024).toFixed(0)+'KB',hoisted.length,'hoisted',scoped.length,'scoped');
