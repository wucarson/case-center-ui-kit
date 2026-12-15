import { useState } from 'react';
import { Button, CommandPalette, Drawer, type CommandGroup } from '@wucarson/amoebic-react';

const CMDS: CommandGroup[] = [{ label: '頁面', items: [{ id: 'overview', icon: 'overview', label: '總覽' }, { id: 'perf', icon: 'chart', label: '成員績效' }] }];

/** ?drawer：浮起抽屜、指令面板的整合測試頁（焦點移入與回到原按鈕、Esc、點遮罩、鎖住捲動；⌘K／Ctrl+K） */
export function DrawerDemo() {
  const [open, setOpen] = useState(false), [ran, setRan] = useState('');
  return (
    <main style={{ padding: 'var(--layout-gap)', height: '200vh' }}>
      <Button id="dw-open" variant="outline" onClick={() => setOpen(true)}>開啟抽屜</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="D-0998 首頁輪播圖更新" footer={<><Button variant="outline" onClick={() => setOpen(false)}>取消</Button><Button size="sm">儲存</Button></>}>
        <input id="dw-in" aria-label="備註" />
      </Drawer>
      <output id="cp-out">{ran}</output>
      <CommandPalette groups={CMDS} onSelect={(it) => setRan(it.id)} />
    </main>
  );
}
