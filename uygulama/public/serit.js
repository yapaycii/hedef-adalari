// Üst şerit: küçült, büyüt ve kapat düğmeleri. <y-pencere></y-pencere> şeridin en sağına konur; tarayıcıda, Mac'te ve telefonda görünmez.
// Kaynak: uygulamalar/ortak/tasarim/serit.js. Uygulamadaki kopyayı değiştirme.
'use strict';
const Serit = (() => {
  const w = window.chrome && window.chrome.webview, kok = document.documentElement, yolla = m => { if (w) w.postMessage(m); };
  const soz = { kucult: ['Minimize', 'Küçült'], buyut: ['Maximize', 'Büyüt'], onceki: ['Restore', 'Önceki boyut'], kapat: ['Close', 'Kapat'] };
  const ad = k => soz[k][kok.lang === 'tr' ? 1 : 0], cizim = d => `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="${d}"/></svg>`;
  const ic = () => { const b = kok.classList.contains('y-buyuk'); return [['kucult', 'M0 5h10', 'kucult'], ['buyut', b ? 'M2.500 2.500v-2h7v7h-2M.5 2.500h7v7h-7z' : 'M.5.5h9v9h-9z', b ? 'onceki' : 'buyut'], ['kapat', 'M0 0l10 10M10 0L0 10', 'kapat']].map(([k, d, s]) => `<button type="button" tabindex="-1" class="y-p-${k}" data-pencere="${k}" aria-label="${ad(s)}">${cizim(d)}</button>`).join(''); };
  const ciz = () => { document.querySelectorAll('y-pencere').forEach(e => { const h = ic(); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }), yer(); };
  // Büyüt düğmesinin yerini pencereye bildirir: Windows'un yerleşim önerileri orada açılsın.
  let son = ''; const yer = () => { const b = document.querySelector('y-pencere .y-p-buyut'), r = b && b.getBoundingClientRect(), o = devicePixelRatio, m = 'bolge:' + (r && r.width ? [innerWidth * o - r.left * o, r.top * o, r.width * o, r.height * o].map(Math.round).join() : '0,0,0,0'); if (m !== son) yolla(son = m); };
  if (w) {
    kok.classList.add('y-kabuk');
    w.addEventListener('message', e => { const f = /^ust-(geldi|gitti|basti)$/.exec(e.data); if (f) document.querySelectorAll('.y-p-buyut').forEach(b => { b.classList.toggle('y-ustunde', f[1] !== 'gitti'); });
      if (e.data === 'buyuk' || e.data === 'normal') { kok.classList.toggle('y-buyuk', e.data === 'buyuk'); ciz(); } });
    customElements.define('y-pencere', class extends HTMLElement { connectedCallback() { this.innerHTML = this.dataset.h = ic(); requestAnimationFrame(yer); } });
    addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pencere]'); if (b) yolla(b.dataset.pencere); });
    const u = document.createElement('div'); u.className = 'y-ustkenar'; u.addEventListener('pointerdown', e => { if (!e.button) yolla('ust'); });
    const koy = () => { document.body.append(u); yolla('durum'); yer(); }; document.body ? koy() : addEventListener('DOMContentLoaded', koy); addEventListener('resize', yer); addEventListener('load', yer);
    const dil = () => { yolla('dil:' + (kok.lang === 'tr' ? 'tr' : 'en')); ciz(); }; new MutationObserver(dil).observe(kok, { attributes: true, attributeFilter: ['lang'] }); dil();
  }
  return { kabukta: !!w, cik: () => yolla('cik') };
})();
