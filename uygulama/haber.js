// Haberler: konu başına RSS okur. Claude kullanmaz.
'use strict';
const VARLIK = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const coz = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, k) => { if (k[0] !== '#') return VARLIK[k.toLowerCase()] ?? m; const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : +k.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const duz = s => coz(coz(s)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const al = (x, e) => (x.match(new RegExp(`<${e}(?:\\s[^>]*)?>([\\s\\S]*?)</${e}>`, 'i')) || [])[1] || '';
function ayikla(xml) {
  return (xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || []).map(x => {
    let u = coz(al(x, 'link')).trim(); if (!u) u = coz((x.match(/<link[^>]*href="([^"]+)"/i) || [])[1]);
    const kaynak = duz(al(x, 'source') || al(x, 'News:Source')).slice(0, 60); let ad = duz(al(x, 'title')).slice(0, 220); if (kaynak && ad.endsWith(' - ' + kaynak)) ad = ad.slice(0, -kaynak.length - 3);
    const t = new Date(coz(al(x, 'pubDate') || al(x, 'published') || al(x, 'updated')));
    return { ad, u, metin: ad + ' ' + duz(al(x, 'description') || al(x, 'summary')), kaynak, t: isNaN(t) ? null : t.toISOString() };
  }).filter(h => h.ad && /^https?:\/\//i.test(h.u));
}
const site = k => /^[\w-]+(\.[\w-]+)+(\/[\w./-]*)?$/.test(k);
const adres = (k, dil) => /^https:\/\//i.test(k) ? k : 'https://www.bing.com/news/search?' + new URLSearchParams({ q: site(k) ? 'site:' + k : k, format: 'rss', setlang: dil === 'en' ? 'en' : 'tr', cc: dil === 'en' ? 'US' : 'TR', qft: 'sortbydate="1"' });
// Arama sonucu, haberin kendi adresini "url" parametresinde taşır; aracı sayfa yerine doğrudan o kullanılır.
const dogrudan = u => { try { const x = new URL(u); if (/(^|\.)bing\.com$/i.test(x.hostname)) { const y = x.searchParams.get('url'); return y && /^https?:\/\//i.test(y) ? new URL(y).href : null; } return x.href; } catch { return null; } };
// Aramanın getirdiği alakasız haberleri ele: konunun bütün kelimeleri, yoksa en azından ilk kelimesi geçmeli.
function ilgili(k, L) {
  if (site(k) || /^https:/i.test(k)) return L;
  const kok = k.toLocaleLowerCase('tr').split(/[^\p{L}\p{N}]+/u).filter(x => x.length > 1).map(x => x.length > 5 ? x.slice(0, 5) : x), var_ = (h, x) => new RegExp(`(^|[^\\p{L}\\p{N}])${x}`, 'u').test(h.metin.toLocaleLowerCase('tr'));
  if (!kok.length) return L; const hep = L.filter(h => kok.every(x => var_(h, x))); return hep.length ? hep : L.filter(h => var_(h, kok[0]));
}
async function konu(k, ilk = k, dil = 'tr') {
  try {
    const r = await fetch(adres(k, dil), { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error();
    const x = (await r.text()).slice(0, 4e6); if (!/<(rss|feed|rdf)/i.test(x)) throw new Error();
    const gor = new Set(), sinir = new Date(Date.now() - 14 * 864e5).toISOString();
    const L = ilgili(k, ayikla(x)).map(h => ({ ad: h.ad, u: dogrudan(h.u), kaynak: h.kaynak, t: h.t })).filter(h => h.u && (!h.t || h.t > sinir) && !gor.has(h.ad) && gor.add(h.ad));
    const kelime = k.trim().split(/\s+/); if (!L.length && kelime.length > 1 && !site(k)) return konu(kelime[0], ilk, dil); // dar konu boşsa ana kelimeyle bir kez daha
    return { konu: ilk, haber: L.sort((a, b) => (b.t || '').localeCompare(a.t || '')).slice(0, 6) };
  } catch { return { konu: ilk, haber: [], hata: /^https:/i.test(k) ? 'Bu adresten haber akışı okunamadı.' : 'Haberler alınamadı.' }; }
}
module.exports = { haberGetir: async (konular, dil) => Promise.all(konular.slice(0, 12).map(k => konu(k, k, dil))), ayikla };
