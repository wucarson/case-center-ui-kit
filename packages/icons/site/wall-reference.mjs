export function referenceMarkup(icSvg,esc,usage){
    const ICP_RULES = [
      ['<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>', '24×24 格線、2px 邊距', '圖形落在 2 到 22 之間；圓形半徑 9、方形邊長 16，看起來一樣大。'],
      ['<path d="M5 12h14"/><circle cx="5" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', '9 段粗細、清楚端點', '粗細對應字重，預設 Regular（1.8px），和同字重文字一致；圓端點，16／20／24px 保留清楚留白。'],
      ['<rect x="4" y="6" width="16" height="13" rx="2"/><path d="M8 11h8M8 15h5"/>', '案卷與流轉', '索引軌整理案件、交接口傳遞工作、節點串接里程碑；每個輪廓只畫一次，細節以留白與鏤空呈現。'],
      ['<circle cx="8" cy="8" r="4"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><path d="M4 20l4-6 4 6zM14 17h6"/>', '同一造型，三種樣式', 'Outline 保留線框、Filled 填滿本體並鏤空細節、Duotone 使用淡色本體與清楚輪廓；尺寸、比例與語意保持一致。'],
      ['<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/>', '顏色跟著文字', '一律用 currentColor；語意色（成功、警示、危險）只給狀態圖示，不拿來裝飾。'],
      ['<path d="M8 5v14l11-7z"/>', '四種動畫用法', '播一次回應操作；持續表示進行中；進出場用於出現與消失；互換用於切換狀態。'],
    ];
const ICP_USAGE=usage;
return `<section class="icp-doc" aria-labelledby="icp-rule-t"><h2 id="icp-rule-t">設計規範</h2><p class="icp-lead">以下造型規範適用於 46 個 Amoebic 客製圖示；PulsoIcon 保留原有造型與支援樣式。</p><div class="icp-rules">${ICP_RULES.map(([ic, t, d]) => `<div><span class="icp-ri">${icSvg(ic)}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div></section>
        <section class="icp-doc" aria-labelledby="icp-use-t"><h2 id="icp-use-t">用法</h2><p class="icp-lead">圖示跟著文字顏色（currentColor）；旁邊已有文字時對螢幕閱讀器隱藏，只有圖示的按鈕一定要有 aria-label。</p>${ICP_USAGE.map(([t, c]) => `<div class="icp-code"><div class="icp-code-h"><span>${t}</span><button type="button" data-copy-code>${icSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>')}<span>複製</span></button></div><pre><code>${esc(c)}</code></pre></div>`).join('')}</section>`;
}
