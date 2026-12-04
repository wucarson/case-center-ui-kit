// 引入：元件樣式、token 各在入口引入一次；用到的套件要列在 package.json（以專案為單位檢查）
const STYLES = /^~?@wucarson\/amoebic-styles(\/components\.css)?$/;
const TOKENS = /^~?@wucarson\/amoebic-tokens\/tokens\.css$/;

export default {
  name: 'imports',
  level: 'error',
  explain: [
    '抓：沒引入元件樣式、引入兩次以上；用了 var(--color-*) 等 token 卻沒引入 tokens.css；import 了 @wucarson/amoebic-* 但 package.json 沒列。',
    '修：入口（main.ts、App.vue、styles.css）各引入一次：',
    "   import '@wucarson/amoebic-tokens/tokens.css';  import '@wucarson/amoebic-styles/components.css';",
    "   Angular styles.css：@import '@wucarson/amoebic-tokens/tokens.css'; @import '@wucarson/amoebic-styles';",
    '   套件裝法：npm i @wucarson/amoebic-<框架> @wucarson/amoebic-styles @wucarson/amoebic-tokens',
  ],
  /** 單一檔案的事實（存行號，可快取；專案層再合併） */
  facts(m) {
    const f = { styles: [], tokens: [], pkgs: [], uses: [], defs: [...m.tokenDefs] };   // 位置都存行號
    for (const i of m.imports) {
      if (STYLES.test(i.spec)) f.styles.push(m.line(i.at));
      else if (TOKENS.test(i.spec)) f.tokens.push(m.line(i.at));
      const p = i.spec.replace(/^~/, '').match(/^@wucarson\/amoebic-[\w-]+/);
      if (p) f.pkgs.push([p[0], m.line(i.at)]);
    }
    for (const [name, at] of m.tokenUses) f.uses.push([name, m.line(at)]);
    return f;
  },
  project(p, report) {
    // 入口檔（main.*、index.*、styles.*）排前面：重複時留入口那一處
    const entry = (f) => (/(^|\/)(main|index|styles?|global)\.\w+$/.test(f.rel) ? 0 : 1);
    const all = (k) => p.files.flatMap((f) => f.facts[k].map((at) => ({ f, at }))).sort((a, b) => entry(a.f) - entry(b.f));
    const styles = all('styles'), tokens = all('tokens');
    const pkgUse = p.files.flatMap((f) => f.facts.pkgs.map(([name, at]) => ({ f, at, name })));
    const fwUse = pkgUse.find((x) => /amoebic-(react|vue|angular)$/.test(x.name));
    const ng = p.fw === 'angular';
    if ((fwUse || p.fwDep) && !styles.length) {
      const at = fwUse || { f: p.pkgFile, at: 1 };
      report(at.f, at.at, ng ? "沒引入元件樣式 → styles.css 加 @import '@wucarson/amoebic-styles';" : "沒引入元件樣式 → 入口加 import '@wucarson/amoebic-styles/components.css';");
    }
    for (const x of styles.slice(1)) report(x.f, x.at, `元件樣式重複引入（第一次：${styles[0].f.rel}:${styles[0].at}）→ 刪掉這行`);
    for (const x of tokens.slice(1)) report(x.f, x.at, `tokens.css 重複引入（第一次：${tokens[0].f.rel}:${tokens[0].at}）→ 刪掉這行`);
    if (!tokens.length) {
      // 只算專案自己沒定義的 token（自己在 :root 定義了 --color-x，就不需要 tokens.css 提供）
      const defs = new Set(p.files.flatMap((f) => f.facts.defs));
      for (const f of p.files) {
        const u = f.facts.uses.find(([name]) => !defs.has(name));
        if (u) { report(f, u[1], `用了 ${u[0]} 但沒引入 tokens.css → ${ng ? "styles.css 加 @import '@wucarson/amoebic-tokens/tokens.css';" : "入口加 import '@wucarson/amoebic-tokens/tokens.css';"}`); break; }
      }
    }
    if (p.deps) {
      const seen = new Set();
      for (const x of pkgUse) {
        if (p.deps.has(x.name) || seen.has(x.name)) continue;
        seen.add(x.name);
        report(x.f, x.at, `package.json 沒列 ${x.name} → npm i ${x.name}`);
      }
    }
  },
};
