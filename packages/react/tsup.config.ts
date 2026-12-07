import { defineConfig } from 'tsup';

// react、@wucarson/amoebic-core 不打包進來（peer／dependency），使用端只會有一份
// banner 'use client'：元件用到 hooks，Next.js App Router 的 Server Component 可以直接引入（其他 React 專案會忽略這行）
export default defineConfig({ entry: ['src/index.ts'], format: ['esm'], dts: true, clean: true, target: 'es2022', external: ['react', 'react-dom', /^@wucarson\/amoebic-/], banner: { js: "'use client';" } });
