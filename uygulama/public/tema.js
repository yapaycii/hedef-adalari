// Tema: "acik", "koyu" ya da "sistem" (bilgisayarın ayarını izler). Seçim bu tarayıcıda saklanır; sayfa çizilmeden önce uygulanır.
(() => {
  const m = matchMedia('(prefers-color-scheme: dark)');
  const uygula = () => { const t = localStorage.getItem('tema') || 'sistem'; document.documentElement.dataset.tema = t === 'sistem' ? (m.matches ? 'koyu' : 'acik') : t; };
  window.temaSec = t => { localStorage.setItem('tema', t); uygula(); };
  window.temaSecili = () => localStorage.getItem('tema') || 'sistem';
  m.addEventListener('change', uygula); uygula();
})();
