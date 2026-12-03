# @wucarson/amoebic-core

Amoebic UI 的共用邏輯（純 TypeScript，不依賴框架）：class、aria、鍵盤規則、圖示。React、Vue、Angular 套件都建在它上面，會自動帶入，一般不用直接安裝。

要自己包其他框架的元件時才直接用：

```ts
import { buttonClass } from '@wucarson/amoebic-core/button';
buttonClass({ variant: 'outline', size: 'sm' });   // 回傳要加的 class
```
