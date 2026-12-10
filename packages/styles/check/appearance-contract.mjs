// 下載包與檢查器共用的外觀契約。此檔無 Node／DOM 依賴；portable:build 亦產生瀏覽器版本。
export const APPEARANCE_ATTRIBUTES = ['data-ui', 'data-density', 'data-tabs', 'data-ic', 'data-cues'];
export const CUE_CSS = `
/* 純灰階模式：連圖示、圖片、漸層與自繪圖表亦不保留彩度。 */
:root[data-theme="gray"] { filter: grayscale(1); color-scheme: dark; }
/* 非顏色辨識：原有文字、勾選與滑塊位置仍保留；加強模式補足選取標記。 */
:root[data-cues="enhanced"] :is(.tab.on, .dtab.on, .seg .on, .pg nav .on) { font-weight: 700; text-decoration: underline; text-underline-offset: .25em; }
:root[data-cues="enhanced"] :is(.btn, .b2, .dd-t, .ms-t, .pg nav span, .tab, .dtab, .starb):focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
`;

/** 以相對亮度推導無彩度色，保留原配對的亮度關係；支援匯出器使用的 hex／rgb。 */
export function grayscaleValue(value) {
  const gray = rgb => {
    const y = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s,v,i) => s + v * [.2126,.7152,.0722][i], 0);
    return Math.round(255 * (y <= .0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - .055));
  };
  return String(value).replace(/#([a-f\d]{6}|[a-f\d]{3})(?![a-f\d])/gi, (_, hex) => {
    if (hex.length === 3) hex = [...hex].map(c => c + c).join('');
    const n = gray([0,2,4].map(i => parseInt(hex.slice(i,i+2),16))).toString(16).padStart(2,'0');
    return '#' + n.repeat(3);
  }).replace(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(\s*(?:[,/]\s*[\d.]+)?\s*)\)/g, (_,r,g,b,a) => { const n = gray([r,g,b].map(Number)); return `rgb(${n} ${n} ${n}${a.trim() ? ' / ' + a.replace(/[,/\s]/g,'') : ''})`; });
}

export function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
  return JSON.stringify(value);
}

export function appearancePayload(contract) {
  const { appearanceId, ...payload } = contract;
  return canonical(payload);
}

export function validateAppearance(contract) {
  const errors = [];
  if (contract?.schemaVersion !== 1 || contract.locked !== true) errors.push('外觀契約格式或鎖定設定錯誤');
  for (const [key, value] of Object.entries(contract?.attributes || {})) {
    if (!APPEARANCE_ATTRIBUTES.includes(key) || typeof value !== 'string') errors.push('不支援的外觀屬性：' + key);
  }
  // 舊版鎖定檔仍可使用；帶 contractVersion 的新包必須完整。
  if (contract?.contractVersion !== undefined) {
    if (contract.contractVersion !== 1) errors.push('不支援的外觀契約版本');
    for (const key of ['style', 'type', 'color', 'shape', 'depth', 'motion', 'layout', 'accessibility']) {
      if (!contract.settings?.[key]) errors.push('缺少外觀設定：' + key);
    }
    if (!['follow', 'gray'].includes(contract.settings?.color?.darkBase)) errors.push('深色基底設定錯誤');
    if (!['standard', 'enhanced'].includes(contract.settings?.accessibility?.cues)) errors.push('辨識提示設定錯誤');
    if (!/^[a-f0-9]{64}$/.test(contract.appearanceId || '')) errors.push('缺少外觀指紋');
    if (!['light', 'dark', 'gray', 'system'].includes(contract.modePreference)) errors.push('色版偏好錯誤');
    if (!['light', 'dark', 'gray'].every(k => contract.palette?.[k])) errors.push('缺少淺色、深色或灰階實際色票');
    if (!contract.sourceRevision) errors.push('缺少元件來源版本');
    if (!contract.accessibility?.series || !contract.accessibility?.requiredChecks) errors.push('缺少色覺友善規則');
    for (const name of ['components.css', 'tokens.css', 'appearance.generated.js', 'accessibility.json']) {
      if (!/^[a-f0-9]{64}$/.test(contract.sha256?.[name] || '')) errors.push('缺少檔案指紋：' + name);
    }
  }
  return errors;
}

export function accessibilityRules(settings) {
  const symbols = ['circle', 'rect', 'triangle', 'diamond', 'pin', 'roundRect', 'arrow', 'emptyCircle'];
  const lines = ['solid', 'dashed', 'dotted', 'solid', 'dashed', 'dotted', 'solid', 'dashed'];
  return {
    schemaVersion: 1,
    cues: settings.cues,
    directLabels: settings.chartLabels,
    patterns: settings.chartPatterns,
    series: symbols.map((symbol, i) => ({ index: i, symbol, lineType: lines[i], label: String(i + 1) })),
    thresholds: { normalText: 4.5, largeText: 3, meaningfulGraphics: 3 },
    requiredChecks: ['灰階下可辨識', '紅綠與藍黃色覺模擬', '狀態有文字或圖示', '系列有線型、標記或直接標籤', '鍵盤操作與資料替代呈現'],
    scope: '選取與焦點樣式已套用；圖表線型、標記與標籤規則供圖表整合使用，不代表所有圖型已完成無障礙驗證。',
  };
}

export function contrastRatio(a, b) {
  const parse = s => {
    s = String(s).trim();
    if (/^#[\da-f]{3}$/i.test(s)) s = '#' + [...s.slice(1)].map(c => c + c).join('');
    if (/^#[\da-f]{6}$/i.test(s)) return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
    const m = s.match(/^rgba?\(([^)]+)\)$/);
    if (!m || /%/.test(m[1])) return null;
    const n = m[1].match(/[\d.]+/g)?.map(Number);
    return n?.length >= 3 && (n.length === 3 || n[3] === 1) ? n.slice(0, 3).map(v => v / 255) : null;
  };
  const luminance = s => { const rgb = parse(s); return rgb && rgb.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0); };
  const x = luminance(a), y = luminance(b);
  return x === null || y === null ? null : (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

export function contrastReport(palette) {
  const checks = [];
  for (const mode of ['light', 'dark', 'gray'].filter(k => palette[k])) {
    const p = palette[mode];
    for (const [fg, bg, minimum] of [['ink', 'surface', 4.5], ['muted', 'surface', 4.5], ['label', 'surface', 4.5], ['on-primary', 'primary', 4.5], ['ok-fg', 'ok-bg', 4.5], ['warn-fg', 'warn-bg', 4.5], ['danger-fg', 'danger-bg', 4.5], ['info-fg', 'info-bg', 4.5]]) {
      const ratio = contrastRatio(p[fg], p[bg]);
      checks.push({ mode, foreground: fg, background: bg, ratio, minimum, result: ratio === null ? 'manual' : ratio >= minimum ? 'pass' : 'fail' });
    }
  }
  return { checks, status: checks.some(c => c.result === 'fail') ? 'needs-adjustment' : checks.some(c => c.result === 'manual') ? 'manual-review' : 'sampled-pairs-pass', note: '只檢查列出的實色文字配對；透明合成、焦點、圖表、狀態與實際互動仍需驗收。' };
}
