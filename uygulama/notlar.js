// Hedeflerin durumunu ve Claude'un notlarını okunur dosyalar olarak Notlar klasörüne yazar.
'use strict';
const fs = require('fs'), path = require('path');
const IMZA = '<!-- Bu dosyayı Hedef Adaları yazar. Buradaki elle değişiklikler bir sonraki kayıtta silinir. -->';
const gunAd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' }); };
const dosyaAd = s => (s.replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/[. ]+$/, '').trim() || 'Hedef').slice(0, 60);
function hedef(g, v) {
  const gunler = Object.keys(v.days || {}).sort().reverse(), kayit = [];
  for (const d of gunler) { const L = v.days[d].tasks.filter(t => t.g === g.id && t.done), e = (g.elle || []).filter(e => e.d === d); if (L.length || e.length) kayit.push(`### ${gunAd(d)}`, ...L.map(t => `- ${t.t}${t.ayrinti ? `, ${t.why}` : ''} (${t.min} dk)${t.not ? `\n  - Not: ${t.not}` : ''}`), ...e.map(e => `- ${e.n > 0 ? '+' : ''}${e.n} adım: ${e.t}`), ''); }
  const plan = (v.plans || []).filter(p => p.g === g.id && p.haftalik).map(p => `- ${p.gunler?.length === 7 ? 'her gün' : p.gunler?.length ? p.gunler.map(g => ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][g]).join(', ') : new Date(p.date + 'T12:00').toLocaleDateString('tr', { weekday: 'long' })}${p.saat ? ' ' + p.saat : ''}: ${p.t} (${p.min} dk)`);
  return [IMZA, `# ${g.name}`, '', `${g.aim ? g.aim + '. ' : ''}${g.tur === 'aliskanlik' && g.al ? `Alışkanlık: ${g.al.t}, ${g.al.min} dk` : `Hedef tarih: ${gunAd(g.due)}`}`, '', '## İlerleme', ...g.ms.map(m => `- ${m.t}: ${m.done}/${m.total}`), '', ...((g.notlar || []).length ? ['## Notlarım', ...g.notlar.map(x => `- ${gunAd(x.d)}: ${x.x.replace(/\n/g, '\n  ')}`), ''] : []), ...(plan.length ? ['## Haftalık düzen', ...plan, ''] : []), "## Claude'un hatırladıkları", ...((g.hafiza || []).map(h => `- ${h.x} (${gunAd(h.d)})`)), ...(g.hafiza?.length ? [] : ['Henüz not yok.']), '', '## Neler yaptın', ...(kayit.length ? kayit : ['Henüz kayıt yok.'])].join('\n') + '\n';
}
function notlariYaz(klasor, v) {
  fs.mkdirSync(klasor, { recursive: true }); const yazilan = new Set();
  const genel = v.notlar?.length ? [{ name: 'Genel notlar', x: [IMZA, '# Genel notlar', '', ...v.notlar.map(n => `- ${gunAd(n.d)}: ${n.x.replace(/\n/g, '\n  ')}`)].join('\n') + '\n' }] : [];
  for (const g of [...v.goals, ...genel]) {
    let ad = dosyaAd(g.name); while (yazilan.has(ad.toLowerCase() + '.md')) ad += ' 2'; ad += '.md'; yazilan.add(ad.toLowerCase());
    const f = path.join(klasor, ad), x = g.x || hedef(g, v), eski = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
    if (eski === x || (eski !== null && !eski.startsWith(IMZA))) continue; // kullanıcının kendi dosyasına dokunma
    fs.writeFileSync(f, x);
  }
  // Adı değişen ya da silinen hedeflerin, uygulamanın kendi yazdığı eski dosyaları kalmasın.
  for (const f of fs.readdirSync(klasor)) if (f.endsWith('.md') && !yazilan.has(f.toLowerCase()) && fs.readFileSync(path.join(klasor, f), 'utf8').startsWith(IMZA)) fs.unlinkSync(path.join(klasor, f));
}
module.exports = { notlariYaz };
