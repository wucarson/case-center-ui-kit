// npx amoebic check 測試樣本：行尾 @expect <規則> 表示這一行一定要被抓到；沒標的行一定不能被抓。
import '@wucarson/amoebic-tokens/tokens.css';
import '@wucarson/amoebic-styles/components.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './app.css';

createRoot(document.getElementById('root')!).render(<App />);
