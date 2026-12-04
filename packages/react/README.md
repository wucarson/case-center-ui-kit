# @wucarson/amoebic-react

Amoebic UI 的 React 元件（React 18 以上），共 35 個。外觀和[元件展示牆](https://wucarson.github.io/case-center-ui-kit/)一致。

## 安裝
```sh
npm i @wucarson/amoebic-react @wucarson/amoebic-styles @wucarson/amoebic-tokens
```
套件發佈在 GitHub Packages：專案根目錄要有 `.npmrc`，並設好 `GITHUB_TOKEN`（見 [安裝說明](https://github.com/wucarson/case-center-ui-kit#安裝)）。

## 使用
```tsx
import '@wucarson/amoebic-styles/components.css';   // 入口引入一次
import { Button, TextField } from '@wucarson/amoebic-react';

<TextField label="案件名稱" required value={title} onChange={(e) => setTitle(e.target.value)} />
<Button variant="primary" onClick={save}>儲存</Button>
```

## 給 AI
[`AI.md`](AI.md)：使用規則、元件清單、什麼時候改用別的元件。用 AI 寫程式時，在專案的 `AGENTS.md` 指向這份檔案。
