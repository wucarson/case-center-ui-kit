import { useState } from 'react';
import { Button, Drawer } from '@wucarson/amoebic-react';

/** ?drawer：浮起抽屜的整合測試頁（焦點移入與回到原按鈕、Esc、點遮罩、鎖住捲動） */
export function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <main style={{ padding: 'var(--layout-gap)', height: '200vh' }}>
      <Button id="dw-open" variant="outline" onClick={() => setOpen(true)}>開啟抽屜</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="D-0998 首頁輪播圖更新" footer={<><Button variant="outline" onClick={() => setOpen(false)}>取消</Button><Button size="sm">儲存</Button></>}>
        <input id="dw-in" aria-label="備註" />
      </Drawer>
    </main>
  );
}
