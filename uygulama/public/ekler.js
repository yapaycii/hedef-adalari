'use strict';
/* Hedef Adaları ek özellikleri: seri ve haftalık özet, zamanlayıcı, alışkanlıklar, çalışma programı ayarı,
   paylaşım kartı, yedek, telefondan erişim ve güncelleme. app.js bu nesneleri kendi ekran ve eylemlerine ekler. */
const EK = { V: {}, A: {}, F: {}, sessiz: ['kart', 'kartindir', 'pdurak', 'telac', 'telkapa', 'telyenile', 'yedekal', 'yedekevet', 'guncbak', 'guncac', 'htur', 'haftayorum'] };

/* ---------- seri ---------- */
const gunYapildi = k => (D.days[k]?.tasks || []).some(t => t.done);
function genelSeri() { let d = gunYapildi(U.today) ? U.today : ekle(U.today, -1), n = 0; while (gunYapildi(d) && n < 3650) { n++; d = ekle(d, -1); } return n; }
function enUzunSeri() { let en = 0, n = 0, once = null; for (const k of Object.keys(D.days).filter(gunYapildi).sort()) { n = once && fark(once, k) === 1 ? n + 1 : 1; en = Math.max(en, n); once = k; } return en; }
// Alışkanlıkta ve çalışma programında seri yalnız çalışma günlerinde sayılır; diğer hedeflerde seri yok.
const hedefGunleri = g => g.tur === 'aliskanlik' ? g.al?.gunler : g.program?.haftaGun || null;
function hedefSeri(g) {
  const set = hedefGunleri(g); if (!set?.length) return 0;
  const yap = k => (D.days[k]?.tasks || []).some(t => t.g === g.id && t.done), bas = g.tur !== 'aliskanlik' && g.program ? g.program.bas : g.basla || U.today;
  let d = yap(U.today) ? U.today : ekle(U.today, -1), n = 0;
  for (let k = 0; k < 1500 && d >= bas; d = ekle(d, -1), k++) { if (!set.includes(haftaGunu(d))) continue; if (yap(d)) n++; else break; }
  return n;
}
const ALEV = '<svg class="alev" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.8 3.6 5.2 5.4 5.2 10.4A5.2 5.2 0 0 1 12 18.6a5.2 5.2 0 0 1-5.2-5.4c0-2.1 1-3.6 2.1-4.7.3 1.7 1 2.7 2.1 3.1-.1-3.4-.4-6.1 1-9.1Z"/></svg>';
const seriRozet = g => { const n = hedefSeri(g); return n >= 2 ? `<span class="seri-r" title="${tx('{0} gün seri', n)}">${ALEV}${n}</span>` : ''; };

/* ---------- haftalık özet ---------- */
const haftaBasi = d => ekle(d, -(haftaGunu(d) - 1));
const sure_ = t => t.gercek || t.min;
function haftaVeri(bas) {
  const r = { n: 0, dk: 0, gun: 0, hd: {}, not: {} };
  for (let i = 0; i < 7; i++) {
    const k = ekle(bas, i); if (k > U.today) break; const L = (D.days[k]?.tasks || []).filter(t => t.done); if (L.length) r.gun++;
    for (const t of L) { r.n++; r.dk += sure_(t); const h = gorevAda(t) || ''; r.hd[h] = (r.hd[h] || 0) + sure_(t); if (t.not) (r.not[h] ??= []).push(t.not); }
  }
  return r;
}
const gunDk = k => (D.days[k]?.tasks || []).filter(t => t.done).reduce((a, t) => a + sure_(t), 0);
const kisaSure = m => m < 60 ? tx('{0} dk', m) : m % 60 ? tx('{0} sa {1} dk', Math.floor(m / 60), m % 60) : tx('{0} sa', m / 60);
function haftaKarti() {
  const bas = ekle(haftaBasi(U.today), -7), O = haftaVeri(bas);
  if (haftaGunu(U.today) > 2 || D.ozetKapat === bas || !O.n) return '';
  const en = Object.entries(O.hd).sort((a, b) => b[1] - a[1])[0];
  return `<section class="card stack hk"><h2>${tx('Geçen haftan')}</h2><p>${tx('{0} görev bitirdin, {1} çalıştın.', O.n, kisaSure(O.dk))}${en ? ' ' + tx('En çok: {0}.', esc(G(en[0])?.name || tx('Günlük|ada'))) : ''}${genelSeri() >= 2 ? ' ' + tx('Serin {0} gün.', genelSeri()) : ''}</p><div class="row"><button class="pri" data-a="scr" data-v="ozet">${tx('Özete bak')}</button><button data-a="ozetkapat" data-v="${bas}">${tx('Kapat')}</button></div></section>`;
}
EK.A.ozetkapat = v => { D.ozetKapat = v; save(); };
EK.V.ozet = () => {
  const bu = haftaBasi(U.today), H = haftaVeri(bu), O = haftaVeri(ekle(bu, -7)), seri = genelSeri(), yil = U.today.slice(0, 4);
  const yilL = Object.keys(D.days).filter(k => k.startsWith(yil)).flatMap(k => D.days[k].tasks.filter(t => t.done)), yilDk = yilL.reduce((a, t) => a + sure_(t), 0);
  const kar = (a, b) => b ? `<span class="small ${a >= b ? 'iyi' : 'az'}">${a >= b ? '↑' : '↓'} ${tx('geçen hafta {0}', b)}</span>` : '';
  const hd = [...D.goals.map(g => [g.id, g.name]), ['', tx('Günlük|ada')]].map(([id, ad]) => ({ id, ad, dk: H.hd[id] || 0 })).filter(x => x.dk || G(x.id)).sort((a, b) => b.dk - a.dk), enCok = Math.max(1, ...hd.map(x => x.dk));
  const haftalar = [...Array(8)].map((_, i) => { const b = ekle(bu, (i - 7) * 7); return { b, dk: haftaVeri(b).dk }; }), hm = Math.max(1, ...haftalar.map(x => x.dk));
  const isiBas = ekle(bu, -16 * 7), isi = [...Array(17 * 7)].map((_, i) => { const k = ekle(isiBas, i), m = gunDk(k); return `<i class="h${k > U.today ? 'x' : m === 0 ? 0 : m < 30 ? 1 : m < 60 ? 2 : m < 120 ? 3 : 4}" title="${kisa(k)}: ${kisaSure(m)}"></i>`; }).join('');
  const gb = ekle(bu, -7), yorum = D.haftaYorum?.hafta === gb ? D.haftaYorum.x : '';
  return `<div class="stack"><div class="row sb"><h1>${tx('Özet')}</h1><button class="pri" data-a="kart">${tx('Paylaşım kartı')}</button></div>
  <div class="ozetg"><section class="card stat"><span class="small soft">${tx('Bu hafta')}</span><b>${H.n}</b><span>${tx('görev')}</span>${kar(H.n, O.n)}</section><section class="card stat"><span class="small soft">${tx('Çalışma süresi')}</span><b>${kisaSure(H.dk)}</b><span>${tx('{0} gün çalıştın', H.gun)}</span>${kar(H.dk, O.dk) && `<span class="small ${H.dk >= O.dk ? 'iyi' : 'az'}">${H.dk >= O.dk ? '↑' : '↓'} ${tx('geçen hafta {0}', kisaSure(O.dk))}</span>`}</section><section class="card stat"><span class="small soft">${tx('Seri')}</span><b>${ALEV}${seri}</b><span>${tx('gün, en uzunu {0}', enUzunSeri())}</span></section><section class="card stat"><span class="small soft">${tx('{0} toplamı', yil)}</span><b>${yilL.length}</b><span>${tx('görev, {0}', kisaSure(yilDk))}</span></section></div>
  <div class="bento iki"><section class="card stack"><h2>${tx('Bu hafta hedeflerin')}</h2>${hd.map(x => `<div class="ms"><div><span>${esc(x.ad)}${G(x.id) ? seriRozet(G(x.id)) : ''}</span><span class="soft">${kisaSure(x.dk)}</span></div>${bar(x.dk, enCok)}</div>`).join('') || `<p class="soft">${tx('Henüz hedef yok.')}</p>`}
  <h2>${tx('Geçen hafta')}</h2><p>${O.n ? tx('{0} görev, {1}, {2} gün.', O.n, kisaSure(O.dk), O.gun) : tx('Geçen hafta kayıt yok.')}</p>${yorum ? `<p class="ozet">${esc(yorum)}</p>` : ''}${U.durum.claude !== false && O.n && !yorum ? `<div><button class="lite" data-a="haftayorum">${tx('Claude geçen haftamı yorumlasın')}</button></div>` : ''}</section>
  <section class="card stack"><h2>${tx('Son 8 hafta')}</h2><div class="vbars">${haftalar.map(x => `<div title="${kisa(x.b)}: ${kisaSure(x.dk)}"><i style="height:${Math.max(2, x.dk / hm * 100)}%"></i><span class="small soft">${kisa(x.b).split(' ')[0]}</span></div>`).join('')}</div>
  <h2>${tx('Son 17 hafta')}</h2><div class="isi" role="img" aria-label="${tx('Günlük çalışma haritası')}">${isi}</div><p class="small soft">${tx('Her kare bir gün; renk koyulaştıkça o gün daha çok çalışmışsın.')}</p></section></div></div>`;
};
EK.A.haftayorum = async (_, b) => {
  b.disabled = true; b.textContent = tx('Claude bakıyor…'); const bas = ekle(haftaBasi(U.today), -7), H = haftaVeri(bas);
  const girdi = `Geçen hafta: ${uzun(bas)} - ${uzun(ekle(bas, 6))}\nToplam: ${H.n} görev, ${H.dk} dakika, 7 günün ${H.gun} gününde çalıştı. Genel seri: ${genelSeri()} gün.\nHedefler:\n${D.goals.map(g => `- ${g.name}${g.tur === 'aliskanlik' ? ' (alışkanlık)' : ''}: ${H.hd[g.id] || 0} dakika${hedefSeri(g) ? `, seri ${hedefSeri(g)} gün` : ''}, ilerleme yüzde ${Math.round(prog(g) * 100)}${H.not[g.id] ? `. Görev notları: ${H.not[g.id].slice(-5).join(' | ')}` : ''}`).join('\n')}\n- Günlük işler: ${H.hd[''] || 0} dakika`;
  try { const r = await api('haftaozet', { body: { girdi } }); D.haftaYorum = { hafta: bas, x: r.yorum }; save(); } catch (e) { toast(e.message); } draw();
};

/* ---------- dünden kalanlar: bitmeyen görev kendiliğinden taşınmaz, yeni günde sorulur (d.devir) ---------- */
// Kendi gününde yeniden gelenler (program, alışkanlık, haftalık plan) sorulmaz. Cevaplanmayan kayıt 7 gün durur.
const kendiGelir = t => !!(t.prog || t.al || (t.planId && t.haftalik));
const devirKayit = (t, d) => ({ id: t.id, t: t.t, min: t.min, g: t.g || null, d, ...(t.onc ? { onc: t.onc } : {}), ...(t.notlar?.length ? { notlar: t.notlar } : {}), ...(t.not ? { not: t.not } : {}), ...(t.posta ? { posta: t.posta } : {}) });
function kalanlar(once, yeni) {
  const o = D.days[once], r = [];
  for (const x of [...(o.devir || []), ...(o.kayan || []), ...(o.tasks || []).filter(t => !t.done && !kendiGelir(t)).map(t => devirKayit(t, once))])
    if (fark(x.d, yeni) <= 7 && !r.some(y => y.t === x.t && y.g === x.g)) r.push(x);
  return r.slice(-12);
}
// Telefonda sonradan bitirilen ya da bugün zaten listede olan görev gösterilmez.
const devirL = d => (d.devir || []).filter(x => !D.days[x.d]?.tasks.find(t => t.id === x.id)?.done && !d.tasks.some(t => t.t === x.t && (t.g || null) === (x.g || null)));
function devirIc(d) {
  const L = devirL(d); if (!L.length) return '';
  return `<div class="devir"><div class="row sb"><b>${tx(L.every(x => fark(x.d, U.today) === 1) ? 'Dünden kalanlar' : 'Önceki günlerden kalanlar')}</b><span class="row"><button type="button" data-a="deviral">${tx(L.length > 1 ? 'Hepsini al' : 'Bugüne al')}</button><button type="button" class="lite" data-a="devirgec">${tx('Geç')}</button></span></div>
  <div>${L.map(x => `<button type="button" class="devs" data-a="deviral" data-v="${esc(x.id)}" aria-label="${esc(x.t)}: ${tx('Bugüne al')}" title="${tx('Bugüne al')}">${İ('ekle')}<span>${esc(x.t)} <span class="small soft">${G(x.g) ? esc(G(x.g).name) + ' · ' : ''}${x.min} ${tx('dk')}</span></span></button>`).join('')}</div></div>`;
}
EK.A.deviral = v => {
  const y = JSON.stringify(D), d = bugun(), L = devirL(d).filter(x => !v || x.id === v); if (!L.length) return;
  for (const { id, d: eski, ...x } of L) d.tasks.push({ ...x, id: uid(), sabit: true, g: G(x.g) ? x.g : null, why: 'Önceki günden taşındı' });
  d.devir = d.devir.filter(x => !L.some(l => l.id === x.id)); save(); geriAlToast(y, 'Bugünün planına eklendi');
};
EK.A.devirgec = () => { const y = JSON.stringify(D); bugun().devir = []; save(); geriAlToast(y, 'Kalanlar geçildi'); };

/* ---------- günüm kaydı: kalan süreye sığanlar bugün kalır, ötekiler yarın sorulur (d.kayan). Claude kullanmaz, telefonda da çalışır. ---------- */
let KY = null;
const randevu = t => !!t.saat && t.saat >= saatSimdi();
const kaySira = t => Z?.id === t.id ? 0 : randevu(t) ? 1 : t.onc > 0 ? 2 : t.al ? 3 : t.onc < 0 ? 5 : 4;
const kayL = () => sirali(bugun()).filter(t => !t.done);
function kaySec() {
  let bos = KY.sure; KY.sec = new Set();
  for (const t of kayL().map((t, i) => [t, i]).sort((a, b) => kaySira(a[0]) - kaySira(b[0]) || a[1] - b[1]).map(x => x[0])) if (kaySira(t) < 2 || t.min <= bos) { KY.sec.add(t.id); bos -= t.min; }
}
const kayTop = () => kayL().filter(t => KY.sec.has(t.id)).reduce((a, t) => a + t.min, 0);
const kayOzet = () => KY.sec.size ? tx('Bugün kalan: {0}', kisaSure(kayTop())) : tx('Bugüne görev kalmıyor.');
const kayListe = () => kayL().map(t => `<label class="kays"><input type="checkbox" value="${esc(t.id)}"${KY.sec.has(t.id) ? ' checked' : ''}><span>${esc(t.t)} <span class="small soft">${[t.saat, gorevAda(t) && G(t.g).name, `${t.min} ${tx('dk')}`].filter(Boolean).map(esc).join(' · ')}</span></span></label>`).join('');
EK.A.gunkaydi = () => {
  const s = new Date(), gece = 1440 - s.getHours() * 60 - s.getMinutes(), top = kayL().reduce((a, t) => a + t.min, 0), yuv = x => Math.max(15, Math.floor(x / 15) * 15);
  KY = { sure: Math.min(600, yuv(Math.min(top / 2, gece))) }; kaySec();
  const dug = (ik, v, ad) => ikDugme(ik, 'kaysure', v, tx(ad)).replace('<button', '<button type="button"');
  pencere(`<form id="kayf" class="stack"><div class="row sb"><h2>${tx('Günüm kaydı')}</h2><button type="button" class="ic kapatx" data-a="close" aria-label="${tx('Kapat')}">${İ('kapat')}</button></div>
  <div class="row sb"><b>${tx('Ne kadar vaktin kaldı?')}</b><div class="adim2" role="group" aria-label="${tx('Ne kadar vaktin kaldı?')}">${dug('eksi', '-1', 'Azalt')}<span class="adim2-d" id="kaysd" aria-live="polite">${sureYaz(KY.sure)}</span>${dug('ekle', '1', 'Artır')}</div></div>
  <div id="kayl">${kayListe()}</div>
  <p class="small soft">${tx('İşaretliler bugün kalır, ötekileri yarın sorarım. Tekrarlananlar kendi gününde gelir.')}</p>
  <div class="row"><button class="pri">${tx('Uygula')}</button><span class="small soft" id="kayo" aria-live="polite">${kayOzet()}</span></div></form>`, 'kucuk');
};
EK.A.kaysure = v => { const b = KY.sure, a = x => x < 60 ? 15 : 30; KY.sure = +v > 0 ? Math.min(600, b + a(b)) : Math.max(15, b - a(b - 1)); kaySec(); $('#kaysd').textContent = sureYaz(KY.sure); $('#kayl').innerHTML = kayListe(); $('#kayo').textContent = kayOzet(); };
document.addEventListener('change', e => { if (!KY || !e.target.closest?.('#kayl')) return; KY.sec[e.target.checked ? 'add' : 'delete'](e.target.value); $('#kayo').textContent = kayOzet(); });
EK.F.kayf = () => {
  const y = JSON.stringify(D), d = bugun(), giden = kayL().filter(t => !KY.sec.has(t.id)); KY = null; $('#dlg').close(); if (!giden.length) return;
  for (const t of giden) {
    if (t.planId) d.dropped.push(t.planId); if (t.prog) d.dropped.push(`p:${t.prog.k}:${t.prog.i}`); if (t.al) d.dropped.push('a:' + t.g);
    if (!kendiGelir(t)) (d.kayan ??= []).push(devirKayit(t, U.today));
  }
  d.tasks = d.tasks.filter(t => !giden.includes(t)); save(); draw(); geriAlToast(y, 'Günün kalanı yeniden düzenlendi');
};
EK.sessiz.push('gunkaydi', 'kaysure');

/* ---------- hedefte ilerleme grafiği ---------- */
// Geçmiş ayrıca saklanmaz: bugünkü ilerlemeden geriye doğru, biten görevlerin ve elle eklenenlerin adımları çıkarılır. Böylece son nokta hep çubukla aynıdır.
function ilerlemeSeri(g) {
  const pay = {}, yaz = (k, id, n) => { const m = g.ms.find(m => m.id === id); if (m && n && k >= g.basla && k <= U.today) pay[k] = (pay[k] || 0) + n / m.total / g.ms.length; };
  for (const [k, d] of Object.entries(D.days)) for (const t of d.tasks || []) if (t.g === g.id && t.done && t.adim) yaz(k, t.adim.m, t.adim.n);
  for (const e of g.elle || []) yaz(e.d, e.m, e.n);
  let v = prog(g); const r = [[U.today, v]], s = x => Math.min(1, Math.max(0, x));
  for (const k of Object.keys(pay).sort().reverse()) { r.push([k, s(v)]); v -= pay[k]; if (k > g.basla) r.push([ekle(k, -1), s(v)]); }
  r.push([g.basla, s(v)]); return r.reverse();
}
const beklenen = (g, k) => Math.min(1, Math.max(0, fark(g.basla, k) / Math.max(1, fark(g.basla, g.due))));
const yuzde = x => Math.round(x * 100);
const igYazi = (g, v, k) => `<span><i class="igc"></i>${k ? tx('{0}: %{1}', kisa(k), yuzde(v)) : tx('Şu an %{0}', yuzde(v))}</span><span><i class="igc igb"></i>${tx('Tarihe göre %{0}', yuzde(beklenen(g, k || U.today)))}</span>`;
function ilerlemeGrafik(g) {
  if (g.tur === 'aliskanlik' || !g.due || !g.basla || fark(g.basla, U.today) < 1 || g.due <= g.basla) return '';
  const S = ilerlemeSeri(g), son = g.due > U.today ? g.due : U.today, en = fark(g.basla, son), X = k => +(fark(g.basla, k) / en * 100).toFixed(2), Y = v => +(100 - v * 100).toFixed(2), N = S.map(([k, v]) => `${X(k)},${Y(v)}`), v = prog(g), x = X(U.today);
  return `<div class="ig" data-g="${esc(g.id)}"><div class="iga small soft">${igYazi(g, v)}</div><div class="igk" role="img" aria-label="${tx('İlerleme grafiği')}: ${tx('Şu an %{0}', yuzde(v))}, ${tx('Tarihe göre %{0}', yuzde(beklenen(g, U.today)))}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${N.join(' ')} ${x},100"/><polyline class="igp" points="0,100 ${X(g.due)},0${g.due < son ? ' 100,0' : ''}"/><polyline points="${N.join(' ')}"/></svg><i class="ign" style="left:${x}%;top:${Y(v)}%"></i><i class="igi" hidden></i></div><div class="row sb small soft"><span>${kisa(g.basla)}</span><span>${kisa(g.due)} ${g.due.slice(0, 4)}</span></div></div>`;
}
const igSifir = w => { const g = G(w.dataset.g); if (g) w.querySelector('.iga').innerHTML = igYazi(g, prog(g)); w.querySelector('.igi').hidden = true; };
document.addEventListener('pointermove', e => {
  const k = e.target.closest?.('.igk'); for (const w of document.querySelectorAll('.ig')) if (!w.contains(k) && !w.querySelector('.igi').hidden) igSifir(w);
  const w = k?.closest('.ig'), g = w && G(w.dataset.g); if (!g) return;
  const r = k.getBoundingClientRect(), en = fark(g.basla, g.due > U.today ? g.due : U.today), gun = ekle(g.basla, Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * en)), d = gun > U.today ? U.today : gun;
  const S = ilerlemeSeri(g), v = S.filter(x => x[0] <= d).at(-1)[1], c = k.querySelector('.igi');
  c.hidden = false; c.style.left = fark(g.basla, d) / en * 100 + '%'; w.querySelector('.iga').innerHTML = igYazi(g, v, d);
});

/* ---------- görünüm ve sayaç: bilgisayarda sunucuda (veri/gorunum.json, window.GOR), telefonda tarayıcıda durur. Uygulamanın penceresi tarayıcının localStorage'ını göremez. ---------- */
const GOR = window.GOR || null, GOR_AD = ['hedef-zaman', 'ada-yer', 'ada-en', 'ada-boy']; let gorBekle = {}, gorT = 0;
const gorAl = k => GOR && k in GOR ? GOR[k] : localStorage.getItem(k);
const gorYolla = () => { clearTimeout(gorT); const b = gorBekle; if (!Object.keys(b).length) return; gorBekle = {}; fetch('/api/gorunum', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), keepalive: true }).catch(() => { }); };
function gorYaz(k, v) { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); if (!GOR) return; GOR[k] = gorBekle[k] = v ?? null; clearTimeout(gorT); gorT = setTimeout(gorYolla, 200); }
if (GOR) {
  addEventListener('pagehide', gorYolla); const bos = !Object.keys(GOR).length;
  for (const k of GOR_AD) if (!(k in GOR) && localStorage.getItem(k) != null) gorYaz(k, localStorage.getItem(k)); // eski sürümden taşıma
  // Güncellemeden sonraki ilk açılış: eski Edge penceresi ayarları birkaç saniye sonra yollayabilir.
  if (bos && Serit.kabukta) setTimeout(async () => { try { const g = await api('gorunum'); if (!Object.keys(g).length || Object.keys(GOR).length) return; Object.assign(GOR, g); Z = zOku(); boyUygula(); zCiz(); if (!mesgul()) draw(); } catch { } }, 10000);
}

/* ---------- zamanlayıcı: görevi başlat, süre dolunca haber ver, gerçekte ne kadar çalıştığını kaydet ---------- */
const ZK = 'hedef-zaman', zOku = () => { try { return JSON.parse(gorAl(ZK)); } catch { return null; } }; let Z = zOku(), zAnahtar = '';
const zKaydet = () => gorYaz(ZK, Z && JSON.stringify(Z));
const zGecen = () => Z ? Z.gecen + (Z.son ? Date.now() - Z.son : 0) : 0;
const zGorev = () => Z && D?.days[Z.gun]?.tasks.find(t => t.id === Z.id);
const KRONO = '<svg class="krono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="7"/><path d="M12 14V10.5M10 3h4M12 3v4M18.5 7.5l1.5-1.5"/></svg>';
const zDugme = t => `<button class="ib zbtn" data-a="zbas" data-v="${t.id}" ${Z?.id === t.id ? 'aria-pressed="true"' : ''} title="${Z?.id === t.id ? tx('Sürüyor') : tx('Zamanlayıcıyı başlat')}" aria-label="${Z?.id === t.id ? tx('Sürüyor') : tx('Zamanlayıcıyı başlat')}">${KRONO}</button>`;
function zBip() {
  try { const c = new AudioContext(); [0, .35, .7].forEach(s => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.0001, c.currentTime + s); g.gain.exponentialRampToValueAtTime(.25, c.currentTime + s + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + s + .25); o.connect(g).connect(c.destination); o.start(c.currentTime + s); o.stop(c.currentTime + s + .3); }); } catch { }
}
function zCiz() {
  const e = $('#zmn'); if (!e || !D) return; const t = zGorev();
  if (!Z || !t || t.done) { if (Z) { Z = null; zKaydet(); } e.hidden = true; zAnahtar = ''; return; }
  const kalan = Math.max(0, Z.sure - zGecen()), bitti = kalan === 0, metin = bitti ? '00:00' : `${String(Math.floor(kalan / 60000)).padStart(2, '0')}:${String(Math.floor(kalan / 1000) % 60).padStart(2, '0')}`;
  const a = `${t.id}|${!!Z.son}|${bitti}`;
  if (a !== zAnahtar) {
    zAnahtar = a; e.hidden = false; e.classList.toggle('bitti', bitti);
    e.innerHTML = `<div class="zt"><b>${esc(t.t)}</b><span class="small">${bitti ? tx('Süre doldu') : Z.son ? tx('Çalışıyorsun') : tx('Duraklatıldı')}</span></div><span class="zs" role="timer"></span><div class="row">${bitti ? `<button class="pri" data-a="zbitir">${tx('Bitti olarak işaretle')}</button><button data-a="zek">${tx('+5 dk')}</button>` : `<button data-a="zdur">${tx(Z.son ? 'Duraklat' : 'Devam et')}</button><button class="pri" data-a="zbitir">${tx('Bitirdim')}</button>`}<button class="ic" data-a="ziptal" aria-label="${tx('Zamanlayıcıyı kapat')}">${İ('kapat')}</button></div>`;
  }
  e.querySelector('.zs').textContent = metin; document.title = Z.son && !bitti ? `${metin} · ${t.t}` : 'Hedef Adaları';
  if (bitti && !Z.uyari) { Z.uyari = 1; zKaydet(); zBip(); toast(tx('Süre doldu: {0}', t.t)); api('bildir', { body: { baslik: tx('Süre doldu'), metin: t.t } }).catch(() => { }); }
}
EK.A.zbas = v => {
  if (Z?.id === v) return; const t = T(v); if (!t) return;
  const o = zGorev(); if (o && zGecen() >= 60e3) o.gercek = (o.gercek || 0) + Math.round(zGecen() / 60e3);
  Z = { id: v, gun: U.today, sure: t.min * 60e3, gecen: 0, son: Date.now() }; zKaydet(); zAnahtar = ''; if ($('#dlg').open) { U.hpop = null; $('#dlg').close(); } zCiz(); save(); // sayaç pencerenin arkasında kalmasın
};
EK.A.zdur = () => { if (!Z) return; if (Z.son) { Z.gecen += Date.now() - Z.son; Z.son = null; } else Z.son = Date.now(); zKaydet(); zCiz(); };
EK.A.zek = () => { if (!Z) return; Z.sure = zGecen() + 5 * 60e3; Z.uyari = 0; Z.son ??= Date.now(); zKaydet(); zCiz(); };
EK.A.ziptal = () => { Z = null; zKaydet(); zCiz(); document.title = 'Hedef Adaları'; };
EK.A.zbitir = () => {
  const t = zGorev(), gunu = Z?.gun; if (!t) return EK.A.ziptal();
  t.gercek = (t.gercek || 0) + Math.max(1, Math.round(zGecen() / 60e3)); Z = null; zKaydet(); document.title = 'Hedef Adaları';
  if (!t.done && gunu === U.today) A.check(t.id); else save();
  zCiz();
};
setInterval(zCiz, 1000);

/* ---------- alışkanlıklar: seçilen günlerde Bugün'e kendiliğinden gelir ---------- */
function aliskanlikEsle() {
  const d = bugun(), gn = haftaGunu(U.today); let degisti = false;
  for (const g of D.goals) {
    if (g.tur !== 'aliskanlik' || !g.al) continue;
    const t = d.tasks.find(t => t.al && t.g === g.id), var_ = g.al.gunler.includes(gn);
    if (var_ && !t && !d.dropped.includes('a:' + g.id)) { d.tasks.push({ id: uid(), sabit: true, al: true, g: g.id, t: g.al.t, min: g.al.min, why: tx('Alışkanlık') }); degisti = true; }
    if (t && !t.done) { if (!var_) { d.tasks = d.tasks.filter(x => x !== t); degisti = true; } else if (t.t !== g.al.t || t.min !== g.al.min) { Object.assign(t, { t: g.al.t, min: g.al.min }); degisti = true; } }
  }
  const n = d.tasks.length; d.tasks = d.tasks.filter(t => !t.al || t.done || G(t.g)); if (n !== d.tasks.length) degisti = true;
  if (degisti) { save(); }
}
function turAyarla() {
  const f = $('#hedf'); if (!f) return; const al = f.dataset.tur === 'aliskanlik';
  f.querySelectorAll('.hedefalan input').forEach(i => i.disabled = al); f.querySelectorAll('.alalan input,.alalan textarea').forEach(i => i.disabled = !al);
  f.querySelectorAll('[data-a=htur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === f.dataset.tur));
}
EK.A.htur = v => { $('#hedf').dataset.tur = v; turAyarla(); };
const alisMetin = g => `${esc(g.al.t)}, ${g.al.min} ${tx('dk')} · ${g.al.gunler.length === 7 ? tx('her gün') : g.al.gunler.map(i => GK[i % 7]).join(' ')}`;

/* ---------- çalışma programı ayarı: bir gün daha, tekrar günü, ara verme, Claude ile güncelleme ---------- */
const programBugunIdx = g => { const t = bugun().tasks.find(t => t.prog && t.g === g.id && t.prog.k === g.program.id); return t ? t.prog.i : -1; };
function programAyarIc(g) {
  const p = g.program, s = PS(g.id), sira = p.gunler.findIndex(L => L.some(x => !x.ok)); if (sira < 0) return '';
  const ara = p.durak && U.today < p.durak;
  return `${ara ? `<div class="row bek"><span>${tx('{0} tarihine kadar ara verdin.', kisa(p.durak))}</span><button class="lite" data-a="pdevam">${tx('Devam et')}</button></div>` : ''}
  <div class="row">${ara ? '' : `<button class="lite" data-a="pekgun">${tx('Bugün bir gün daha')}</button>`}<button class="lite" data-a="ptekrar">${tx('Tekrar günü ekle')}</button>${ara ? '' : `<button class="lite" data-a="pdurak">${tx('Ara ver')}</button>`}</div>
  ${U.durum.claude === false ? '' : `<form id="pguncf" class="addf kn2"><textarea id="pgn" class="uz" rows="1" maxlength="300" placeholder="${tx('Claude\'a söyle: örneğin 3. ünite zor geldi, biraz yavaşlayalım')}" aria-label="${tx('Program için isteğin')}" ${s.gbekle ? 'disabled' : ''} required></textarea><button ${s.gbekle ? 'disabled' : ''}>${tx('Claude ile güncelle')}</button></form>`}
  ${s.gbekle ? `<div class="row bek" role="status"><span>${tx('Claude kalan programı düzenliyor…')}</span></div>` : ''}${s.gmesaj ? `<div class="row bek"><span>${esc(s.gmesaj)}</span>${p.geri ? `<button class="lite" data-a="pgerial">${tx('Geri al')}</button>` : ''}</div>` : ''}${s.ghata ? `<p class="err">${esc(s.ghata)}</p>` : ''}`;
}
const programGorevi = (p, i, j, x) => ({ id: uid(), sabit: true, g: null, t: x.t, min: x.min, prog: { k: p.id, i, j }, why: tx('Program: gün {0}/{1}', i + 1, p.gunler.length) });
EK.A.pekgun = () => {
  const g = G(U.goal), p = g.program, d = bugun(), var_ = new Set(d.tasks.filter(t => t.prog?.k === p.id).map(t => t.prog.i));
  const i = p.gunler.findIndex((L, i) => !var_.has(i) && L.some(x => !x.ok)); if (i < 0) return toast('Programda eklenecek gün kalmadı');
  p.gunler[i].forEach((x, j) => { if (!x.ok) d.tasks.push({ ...programGorevi(p, i, j, x), g: g.id }); }); save(); toast('Sıradaki gün Bugün sayfana eklendi');
};
EK.A.ptekrar = () => {
  const g = G(U.goal), p = g.program, bi = programBugunIdx(g), sira = p.gunler.findIndex(L => L.some(x => !x.ok)), yer = bi >= 0 ? bi + 1 : sira < 0 ? p.gunler.length : sira;
  const kaynak = p.gunler[Math.max(0, yer - 1)] || [];
  p.gunler.splice(yer, 0, [{ t: tx('Tekrar: {0}', kaynak.map(x => x.t).join(', ')).slice(0, 140), min: 30, ok: false }]);
  for (const gn of Object.values(D.days)) for (const t of gn.tasks) if (t.prog?.k === p.id && t.prog.i >= yer) t.prog.i++;
  save(); toast('Tekrar günü eklendi');
};
EK.A.pdurak = () => pencere(`<form id="pdurf" class="stack"><h2>${tx('Programa ara ver')}</h2><p class="soft">${tx('Seçtiğin güne kadar Bugün sayfana program görevi gelmez. Program kaldığı yerden devam eder.')}</p><div><label for="pdt">${tx('Şu güne kadar')}</label><input id="pdt" type="date" min="${ekle(U.today, 1)}" value="${ekle(U.today, 7)}" required></div><div class="row"><button class="pri">${tx('Ara ver')}</button><button type="button" data-a="close">${tx('Vazgeç')}</button></div></form>`);
EK.F.pdurf = () => { const g = G(U.goal), p = g.program, v = $('#pdt').value; if (!v || v <= U.today) return; p.durak = v; bugun().tasks = bugun().tasks.filter(t => !(t.prog?.k === p.id && !t.done)); save(); $('#dlg').close(); draw(); toast(tx('{0} tarihine kadar ara verdin.', kisa(v))); };
EK.A.pdevam = () => { delete G(U.goal).program.durak; planEsle(); save(); };
EK.F.pguncf = async () => {
  const g = G(U.goal), p = g.program, s = PS(g.id), not = $('#pgn').value.trim(); if (!not || s.gbekle) return;
  const bi = programBugunIdx(g), sira = p.gunler.findIndex(L => L.some(x => !x.ok)); if (sira < 0) return;
  const bas = bi >= 0 ? Math.max(sira, bi + 1) : sira, kalan = p.gunler.slice(bas); if (!kalan.length) return toast('Programda düzenlenecek gün kalmadı');
  Object.assign(s, { gbekle: true, ghata: '', gmesaj: '' }); progCiz(g.id);
  const girdi = `Hedef: ${g.name}${g.aim ? ` (${g.aim})` : ''}\nBugün: ${U.today}\nHedef tarih: ${g.due}\nÇalışma günleri: haftada ${p.haftaGun.length} gün (${p.haftaGun.map(i => GUN[i % 7]).join(', ')})\nHedef tarihine kadar kalan çalışma günü: ${calismaGunu(U.today, g.due, p.haftaGun)}\n\nProgramın KALAN günleri (sırayla):\n${kalan.map((L, i) => `Gün ${i + 1}: ${L.map(x => `${x.t} (${x.min} dk)`).join('; ')}`).join('\n')}\n\nKullanıcının isteği: ${not}`;
  try {
    const r = await api('program', { body: { girdi } }); if (!r.gunler.length) throw new Error(tx('Claude bu metinden bir program çıkaramadı.'));
    p.geri = p.gunler.map(L => L.map(x => ({ ...x }))); p.gunler = [...p.gunler.slice(0, bas), ...r.gunler.map(L => L.map(x => ({ t: x.t, min: x.min, ok: false })))]; s.gmesaj = r.ozet || tx('Program güncellendi'); save();
  } catch (e) { s.ghata = e.message; }
  s.gbekle = false; progCiz(g.id);
};
EK.A.pgerial = () => { const p = G(U.goal).program, s = PS(U.goal); if (p.geri) { p.gunler = p.geri; delete p.geri; s.gmesaj = ''; save(); toast('Önceki program geri geldi'); } };

/* ---------- paylaşım kartı ---------- */
const svgResim = s => new Promise((res, rej) => {
  const i = new Image(), u = URL.createObjectURL(new Blob([s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="490" ')], { type: 'image/svg+xml' }));
  i.onload = () => { res(i); URL.revokeObjectURL(u); }; i.onerror = () => { URL.revokeObjectURL(u); rej(new Error('resim')); }; i.src = u;
});
async function kartCiz() {
  try { await document.fonts?.ready; } catch { }
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  const yazi = (px, w = 600) => `${w} ${px}px Gabarito, "Segoe UI", system-ui, sans-serif`;
  const renk = ad => getComputedStyle(document.documentElement).getPropertyValue('--y-' + ad).trim(), MUR = renk('murekkep'); x.fillStyle = renk('gok'); x.fillRect(0, 0, W, H);
  const yil = U.today.slice(0, 4), L = Object.keys(D.days).filter(k => k.startsWith(yil)).flatMap(k => D.days[k].tasks.filter(t => t.done)), dk = L.reduce((a, t) => a + sure_(t), 0);
  x.fillStyle = MUR; x.font = yazi(76); x.fillText(tx('{0} hedeflerim', yil), 80, 170);
  x.font = yazi(34, 500); x.fillStyle = MUR; x.fillText(tx('{0} görev · {1} saat · en uzun seri {2} gün', L.length, Math.round(dk / 60), enUzunSeri()), 80, 230);
  const HL = D.goals.slice(0, 6), sut = HL.length <= 1 ? 1 : HL.length <= 4 ? 2 : 3, satir = Math.max(1, Math.ceil(HL.length / sut)), gen = (W - 160) / sut, yuk = (H - 300 - 150) / satir;
  for (let i = 0; i < HL.length; i++) {
    const g = HL[i], cx = 80 + (i % sut) * gen, cy = 290 + Math.floor(i / sut) * yuk, w = gen - 24, ys = Math.min(w * 245 / 220, yuk - 120), xs = ys * 220 / 245;
    try { x.drawImage(await svgResim(art(g)), cx + (w - xs) / 2, cy, xs, ys); } catch { }
    const ty = cy + ys + 44; x.fillStyle = MUR; x.font = yazi(sut === 3 ? 30 : 36); x.textAlign = 'center'; x.fillText(g.name, cx + w / 2, ty, w);
    const p = Math.round(prog(g) * 100), bw = Math.min(w - 40, 280), bx = cx + (w - bw) / 2;
    x.fillStyle = '#1c1b1822'; x.beginPath(); x.roundRect(bx, ty + 18, bw, 12, 6); x.fill(); x.fillStyle = MUR; x.beginPath(); x.roundRect(bx, ty + 18, Math.max(12, bw * p / 100), 12, 6); x.fill();
    x.fillStyle = MUR; x.font = yazi(24, 500); const sr = hedefSeri(g); x.fillText(`${DIL === 'en' ? p + '%' : '%' + p}${sr >= 2 ? ' · ' + tx('{0} gün seri', sr) : ''}`, cx + w / 2, ty + 66, w); x.textAlign = 'left';
  }
  if (!HL.length) { x.fillStyle = MUR; x.font = yazi(36, 500); x.fillText(tx('Henüz hedef yok.'), 80, 400); }
  x.fillStyle = MUR; x.font = yazi(32); x.fillText('Hedef Adaları', 80, H - 70); x.fillStyle = MUR; x.font = yazi(26, 500); x.textAlign = 'right'; x.fillText(uzun(U.today).split(',')[0], W - 80, H - 70); x.textAlign = 'left';
  return c;
}
let kartUrl = null;
EK.A.kart = async () => {
  pencere(`<div class="stack"><h2>${tx('Paylaşım kartı')}</h2><p class="soft">${tx('Hazırlanıyor…')}</p></div>`);
  try {
    const c = await kartCiz(), b = await new Promise(r => c.toBlob(r, 'image/png')); if (kartUrl) URL.revokeObjectURL(kartUrl); kartUrl = URL.createObjectURL(b);
    pencere(`<div class="stack"><h2>${tx('Paylaşım kartı')}</h2><img class="kartimg" src="${kartUrl}" alt="${tx('Hedeflerinin özet kartı')}"><p class="small soft">${tx('Kart yalnız bu bilgisayarda oluşur. İndirip istediğin yerde paylaşabilirsin.')}</p><div class="row"><button class="pri" data-a="kartindir">${tx('İndir')}</button><button data-a="close">${tx('Kapat')}</button></div></div>`);
  } catch (e) { toast(e.message); $('#dlg').close(); }
};
EK.A.kartindir = () => { const a = document.createElement('a'); a.href = kartUrl; a.download = `hedef-adalari-${U.today}.png`; document.body.append(a); a.click(); a.remove(); };

/* ---------- ayarlar bölümleri: telefon, yedek, sürüm ---------- */
const telefonBolum = u => `<div class="stack">${!u.yerel ? `<p class="small soft">${tx('Şu an telefondan bağlısın.')}</p>`
  : u.telefon ? `<p class="small soft">${tx('Telefonun bu bilgisayarla aynı Wi-Fi ağındayken aşağıdaki adresi telefonun tarayıcısına yaz. Adres bir bağlantı anahtarı içerir; kimseyle paylaşma.')}</p>${u.telefonAdres?.length ? u.telefonAdres.map(a => `<code class="adres">${esc(a)}</code>`).join('') : `<p class="err">${tx('Bu bilgisayar şu an bir ağa bağlı görünmüyor.')}</p>`}<p class="small soft">${tx('Windows güvenlik duvarı izin sorarsa "Özel ağlar" için izin ver. Bilgisayar kapalıyken ya da uygulama kapalıyken telefondan açılmaz.')}</p><div class="row"><button type="button" class="lite" data-a="telyenile">${tx('Anahtarı yenile')}</button><button type="button" class="lite" data-a="telkapa">${tx('Telefondan erişimi kapat')}</button></div>`
  : `<p class="small soft">${tx('Aynı Wi-Fi ağındaki telefonundan uygulamayı açıp görevlerini işaretleyebilirsin. İnternete açılmaz; yalnız evindeki ağdan, anahtarlı adresle erişilir.')}</p><div><button type="button" data-a="telac">${tx('Telefondan erişimi aç')}</button></div>`}${u.yerel ? bulutBolum(u.bulutBag || {}) : ''}</div>`;
const bulutBolum = b => `<h3>${tx('Bulut')}</h3>${b.adres ? `<p class="small soft">${tx('Bilgisayar kapalıyken de telefondan bu adresle açılır:')}</p><code class="adres">${esc(b.adres)}</code><p class="${b.hata ? 'err' : 'small soft'}">${b.hata ? esc(tx(b.hata)) : b.zaman ? tx('Son eşitleme: {0}', new Date(b.zaman).toLocaleTimeString(DIL, { hour: '2-digit', minute: '2-digit' })) : ''}</p><div><button type="button" class="lite" data-a="bulutkapa">${tx('Bulut bağlantısını kes')}</button></div>`
  : `<p class="small soft">${tx('Kendi Cloudflare hesabına kurduğun kopyayla eşitlenir. Hedeflerin, notların, günlüğün, alışveriş listen, haberlerin ve günün posta raporu oraya gider.')}</p><p class="small"><a href="https://github.com/yapaycii/hedef-adalari/blob/main/uygulama/bulut/KURULUM.md" target="_blank" rel="noopener noreferrer">${tx('Nasıl kurulur?')}</a></p><form id="bulutf" class="stack"><div><label for="bua">${tx('Bulut adresi')}</label><input id="bua" type="url" placeholder="https://" autocomplete="off" required></div><div><label for="bus">${tx('Bulut anahtarı')}</label><input id="bus" type="password" autocomplete="off" required></div><p id="bue" class="err" role="alert" hidden></p><div><button>${tx('Buluta bağlan')}</button></div></form>`}`;
EK.A.bulutkapa = async () => { try { await api('bulut', { body: { kapat: true } }); toast(tx('Bağlantı kesildi. Buluttaki kopya duruyor.')); } catch (e) { toast(e.message); } A.ayarlar('telefon'); };
const telefon = async o => { try { await api('telefon', { body: o }); } catch (e) { toast(e.message); } A.ayarlar('telefon'); };
EK.A.telac = () => telefon({ acik: true }); EK.A.telkapa = () => telefon({ acik: false }); EK.A.telyenile = () => telefon({ acik: true, yenile: true });
const yedekBolum = u => u.yerel === false ? `<p class="small soft">${tx('Bunu yalnız bilgisayardan yapabilirsin.')}</p>` : `<div class="stack"><p class="small soft">${tx('Bütün hedeflerin, günlüğün ve fotoğrafların tek dosyada. Yeni bilgisayara geçerken ya da güncellemeden önce al.')}</p><div class="row"><button type="button" data-a="yedekal">${tx('Yedeği indir')}</button><label class="dugme">${tx('Yedekten geri yükle')}<input type="file" id="yedekdosya" accept=".json,application/json" hidden></label></div></div>`;
EK.A.yedekal = async () => { await kaydet(); location.href = '/api/yedek'; };
let YD = null;
document.addEventListener('change', async e => {
  if (e.target.id !== 'yedekdosya') return; const f = e.target.files[0]; if (!f) return; let o;
  try { o = JSON.parse(await f.text()); if (o.uygulama !== 'hedef-adalari' || !o.dosyalar) throw 0; } catch { return toast('Bu dosya bir Hedef Adaları yedeği değil.'); }
  YD = o; pencere(`<div class="stack"><h2>${tx('Yedek geri yüklensin mi?')}</h2><p class="soft">${tx('{0} tarihli yedek yüklenecek. Şu anki verilerin önce veri/yedek klasörüne kopyalanır; hiçbir şey silinmez.', o.tarih ? uzun(iso(new Date(o.tarih))).split(',')[0] : '?')}</p><div class="row"><button class="pri" data-a="yedekevet">${tx('Geri yükle')}</button><button data-a="close">${tx('Vazgeç')}</button></div></div>`);
});
EK.A.yedekevet = async (_, b) => { b.disabled = true; b.textContent = tx('Yükleniyor…'); try { await kaydet(); await api('yedek/yukle', { body: YD }); YD = null; location.reload(); } catch (e) { toast(e.message); b.disabled = false; b.textContent = tx('Geri yükle'); } };
const guncBak = async () => { const r = await api('guncelleme'); if (r.yeni) localStorage.setItem('hedef-yeni', JSON.stringify(r.yeni)); else if (!r.hata && r.denetim) localStorage.removeItem('hedef-yeni'); seritCiz(); return r; };
EK.A.guncbak = async (_, b) => {
  b.disabled = true; let r; try { r = await guncBak(); } catch (e) { r = { hata: e.message }; } b.disabled = false;
  if (r.yeni) { A.ayarlar(); $('#ayar').scrollTop = 0; } else toast(r.hata || (r.denetim ? 'En son sürümü kullanıyorsun.' : 'Bu pakette güncelleme adresi tanımlı değil. Yeni sürüm çıkınca güncelleme dosyasını çift tıklaman yeterli.'));
};
EK.A.guncac = () => api('guncelleme/ac', { body: {} }).catch(e => toast(e.message));
EK.A.gunckur = async (v, b) => {
  b.disabled = true; b.textContent = tx('İndiriliyor…');
  try { await kaydet(); await api('guncelleme/kur', { body: {} }); } catch (e) { b.disabled = false; b.textContent = tx('Kur'); return toast(e.message); }
  const k = $('#guncs'); if (k) k.innerHTML = `<p class="small">${tx('Güncelleme kuruluyor. Uygulama birkaç saniye kapanıp yeni sürümle açılacak; verilerin olduğu gibi kalır.')}</p>`;
  Serit.cik(); // pencere açıkken program dosyaları değiştirilemez; güncelleme bitince yeniden açılır
  const bas = Date.now(), bak = async () => { try { const d = await api('durum'); if (d.surum === v) return location.reload(); } catch { } if (Date.now() - bas < 120e3) return setTimeout(bak, 2500); const k = $('#guncs'); if (k) k.innerHTML = `<p class="err">${tx('Güncelleme bitmedi gibi görünüyor. Uygulamayı Ayarlar’dan tamamen kapatıp yeniden aç; olmazsa sürüm sayfasındaki güncelleme dosyasını elle çalıştır.')}</p>`; };
  setTimeout(bak, 5000);
};
async function guncellemeOto() {
  if (U.durum.yerel === false || localStorage.getItem('hedef-gunc') === U.today) return; localStorage.setItem('hedef-gunc', U.today);
  try { await guncBak(); } catch { }
}
