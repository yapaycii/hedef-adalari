// Hedeflerin durumunu ve Claude'un notlarını okunur dosyalar olarak Notlar klasörüne yazar.
'use strict';
const fs = require('fs'), path = require('path');
const IMZALAR = { tr: '<!-- Bu dosyayı Hedef Adaları yazar. Buradaki elle değişiklikler bir sonraki kayıtta silinir. -->', en: '<!-- Hedef Adaları writes this file. Changes made here by hand are lost at the next save. -->' };
const bizim = x => Object.values(IMZALAR).some(i => x.startsWith(i));
const gunAd = (s, yer) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString(yer, { day: 'numeric', month: 'long', year: 'numeric' }); };
const dosyaAd = s => (s.replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/[. ]+$/, '').trim() || 'Hedef Adaları').slice(0, 60);
function hedef(g, v, dil) {
  const m = (tr, en) => dil === 'en' ? en : tr, yer = dil === 'en' ? 'en-GB' : 'tr', gA = s => gunAd(s, yer), dk = m('dk', 'min');
  const gunler = Object.keys(v.days || {}).sort().reverse(), kayit = [];
  for (const d of gunler) { const L = v.days[d].tasks.filter(t => t.g === g.id && t.done), e = (g.elle || []).filter(e => e.d === d); if (L.length || e.length) kayit.push(`### ${gA(d)}`, ...L.map(t => `- ${t.t}${t.ayrinti ? `, ${t.why}` : ''} (${t.min} ${dk})${t.not ? `\n  - ${m('Not', 'Note')}: ${t.not}` : ''}`), ...e.map(e => `- ${e.n > 0 ? '+' : ''}${e.n} ${m('adım', e.n === 1 ? 'step' : 'steps')}: ${e.t}`), ''); }
  const plan = (v.plans || []).filter(p => p.g === g.id && p.haftalik).map(p => `- ${p.gunler?.length === 7 ? m('her gün', 'every day') : p.gunler?.length ? p.gunler.map(g => new Date(2023, 0, 1 + g, 12).toLocaleDateString(yer, { weekday: 'long' })).join(', ') : new Date(p.date + 'T12:00').toLocaleDateString(yer, { weekday: 'long' })}${p.saat ? ' ' + p.saat : ''}: ${p.t} (${p.min} ${dk})`);
  return [IMZALAR[dil], `# ${g.name}`, '', `${g.aim ? g.aim + '. ' : ''}${g.tur === 'aliskanlik' && g.al ? `${m('Alışkanlık', 'Habit')}: ${g.al.t}, ${g.al.min} ${dk}` : `${m('Hedef tarih', 'Target date')}: ${gA(g.due)}`}`, '', m('## İlerleme', '## Progress'), ...g.ms.map(m => `- ${m.t}: ${m.done}/${m.total}`), '', ...((g.notlar || []).length ? [m('## Notlarım', '## My notes'), ...g.notlar.map(x => `- ${gA(x.d)}: ${x.x.replace(/\n/g, '\n  ')}`), ''] : []), ...(plan.length ? [m('## Haftalık düzen', '## Weekly routine'), ...plan, ''] : []), m("## Claude'un hatırladıkları", '## What Claude remembers'), ...((g.hafiza || []).map(h => `- ${h.x} (${gA(h.d)})`)), ...(g.hafiza?.length ? [] : [m('Henüz not yok.', 'No notes yet.')]), '', m('## Neler yaptın', '## What you did'), ...(kayit.length ? kayit : [m('Henüz kayıt yok.', 'Nothing yet.')])].join('\n') + '\n';
}
function notlariYaz(klasor, v, dil) {
  dil = dil === 'en' ? 'en' : 'tr'; const genelAd = dil === 'en' ? 'General notes' : 'Genel notlar';
  fs.mkdirSync(klasor, { recursive: true }); const yazilan = new Set();
  const genel = v.notlar?.length ? [{ name: genelAd, x: [IMZALAR[dil], '# ' + genelAd, '', ...v.notlar.map(n => `- ${gunAd(n.d, dil === 'en' ? 'en-GB' : 'tr')}: ${n.x.replace(/\n/g, '\n  ')}`)].join('\n') + '\n' }] : [];
  for (const g of [...v.goals, ...genel]) {
    let ad = dosyaAd(g.name); while (yazilan.has(ad.toLowerCase() + '.md')) ad += ' 2'; ad += '.md'; yazilan.add(ad.toLowerCase());
    const f = path.join(klasor, ad), x = g.x || hedef(g, v, dil), eski = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
    if (eski === x || (eski !== null && !bizim(eski))) continue; // kullanıcının kendi dosyasına dokunma
    fs.writeFileSync(f, x);
  }
  // Adı değişen ya da silinen hedeflerin, uygulamanın kendi yazdığı eski dosyaları kalmasın.
  for (const f of fs.readdirSync(klasor)) if (f.endsWith('.md') && !yazilan.has(f.toLowerCase()) && bizim(fs.readFileSync(path.join(klasor, f), 'utf8'))) fs.unlinkSync(path.join(klasor, f));
}
module.exports = { notlariYaz };
