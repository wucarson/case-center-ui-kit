import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { AmoebicIcon } from '../dist/react.js';
import { Cases } from '../dist/icons/cases.js';
import { BatteryCharging } from '../dist/icons/battery-charging.js';
import { SolarPanel } from '../dist/icons/solar-panel.js';
import type {IconVariant} from '../dist/core.js';
function Demo(){const [variant,setVariant]=useState<IconVariant>('outline');const [animated,setAnimated]=useState(true);return <><p>React 18：實際框架元件</p><label>樣式 <select value={variant} onChange={e=>setVariant(e.target.value as IconVariant)}><option>outline</option><option>filled</option><option>duotone</option></select></label><label><input type="checkbox" checked={animated} onChange={e=>setAnimated(e.target.checked)}/>啟用動態</label><div className="demo-grid">{[[Cases,'案件'],[BatteryCharging,'儲能'],[SolarPanel,'太陽能']].map(([icon,label])=><button key={String(label)}><AmoebicIcon icon={icon as typeof Cases} variant={variant} animated={animated}/>{String(label)}</button>)}</div></>;}
createRoot(document.getElementById('app')!).render(<Demo/>);
