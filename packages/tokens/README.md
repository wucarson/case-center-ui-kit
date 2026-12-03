# @wucarson/amoebic-tokens

Amoebic UI 的設計 token：顏色（淺／深色）、圓角、字級、陰影、間距、動態，以及元件共用的狀態、控制項尺寸。

```sh
npm i @wucarson/amoebic-tokens
```
套件發佈在 GitHub Packages：專案根目錄要有 `.npmrc`，並設好 `GITHUB_TOKEN`（見 [安裝說明](https://github.com/wucarson/case-center-ui-kit#安裝)）。

```ts
import { tokens, componentVars } from '@wucarson/amoebic-tokens';
tokens.color.light.primary;        // 圖表、canvas、行內樣式用
```
```css
@import '@wucarson/amoebic-tokens/tokens.css';   /* CSS 變數：--color-*、--radius-*、--state-*、--control-*… */
```

用元件時不用另外裝：`@wucarson/amoebic-styles` 已含預設 token。
