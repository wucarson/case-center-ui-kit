// npx amoebic check 測試樣本：行尾 @expect <規則> 表示這一行一定要被抓到；沒標的行一定不能被抓。
// 這個專案沒引入 tokens.css，所以 App.vue 第一個用 token 變數的地方要被抓（imports）。
import '@wucarson/amoebic-styles/components.css';
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
