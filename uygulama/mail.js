// Gmail: günlük raporu okur, kullanıcının açtığı bir maili okur (IMAP, ikisi de salt okunur) ve onayladığı cevabı gönderir (SMTP).
'use strict';
const tls = require('tls');
const net = require('net');
const crypto = require('crypto');

const SORGU = '{subject:"Gmail Öncelik Raporu" subject:"Gmail Priority Report"} from:me newer_than:7d';

class Imap {
  constructor(o) { this.o = o; this.buf = Buffer.alloc(0); this.n = 0; this.wait = null; }
  baglan() {
    return new Promise((res, rej) => {
      const { host = 'imap.gmail.com', port = 993, guvenli = true } = this.o;
      this.s = guvenli ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });
      this.s.setTimeout(25000, () => this.s.destroy(new Error('Gmail cevap vermedi')));
      this.s.on('data', d => { this.buf = Buffer.concat([this.buf, d]); this.bak(); });
      this.s.on('error', e => { this.hata = e; this.wait ? this.wait.rej(e) : rej(e); });
      this.s.on('close', () => { if (this.wait) this.wait.rej(this.hata || new Error('Bağlantı kapandı')); });
      this.wait = { tag: '*', res, rej };
    });
  }
  // Cevabı satır satır okur; {n} literallerini ham bayt olarak ayırır.
  bak() {
    if (!this.wait) return;
    let i = 0, satir = '', lits = [], out = [];
    for (;;) {
      const j = this.buf.indexOf('\r\n', i);
      if (j < 0) return;
      satir += this.buf.toString('latin1', i, j); i = j + 2;
      const m = satir.match(/\{(\d+)\}$/);
      if (m && !satir.startsWith('+')) {
        const n = +m[1];
        if (this.buf.length < i + n) return;
        lits.push(this.buf.subarray(i, i + n)); i += n; continue;
      }
      out.push({ satir, lits });
      const w = this.wait, bitti = w.tag === '*' || satir.startsWith(w.tag + ' ') || (w.devam && satir.startsWith('+'));
      if (bitti) {
        this.buf = this.buf.subarray(i); this.wait = null;
        if (satir.startsWith(w.tag + ' ') && w.tag !== '*' && !/^\S+ OK/i.test(satir)) return w.rej(Object.assign(new Error(satir.replace(/^\S+ /, '')), { imap: true }));
        return w.res(out);
      }
      satir = ''; lits = [];
    }
  }
  bekle(tag, devam) { return new Promise((res, rej) => { this.wait = { tag, res, rej, devam }; this.bak(); }); }
  async komut(c, literal) {
    const tag = 'a' + ++this.n;
    this.s.write(`${tag} ${c}\r\n`);
    if (literal) {
      const r = await this.bekle(tag, true);
      if (!r.at(-1).satir.startsWith('+')) throw new Error('Gmail aramayı kabul etmedi');
      this.s.write(Buffer.concat([literal, Buffer.from('\r\n')]));
    }
    return this.bekle(tag);
  }
}

const GIRIS_HATA = 'Gmail girişi kabul edilmedi. Adresi ve uygulama şifresini kontrol et.';
async function gir(c, kullanici, sifre) {
  await c.baglan();
  const q = s => '"' + s.replace(/[\\"]/g, '\\$&') + '"';
  if (/[\r\n]/.test(kullanici + sifre)) throw new Error('Geçersiz karakter');
  try { await c.komut(`LOGIN ${q(kullanici)} ${q(sifre)}`); }
  catch (e) { throw e.imap ? new Error(GIRIS_HATA) : e; }
}
async function raporGetir({ kullanici, sifre, ...o }) {
  const c = new Imap(o);
  try {
    await gir(c, kullanici, sifre);
    await c.komut('EXAMINE INBOX'); // salt okunur
    const lit = Buffer.from(SORGU, 'utf8');
    const r = await c.komut(`UID SEARCH CHARSET UTF-8 X-GM-RAW {${lit.length}}`, lit);
    const ids = (r.map(x => x.satir).find(x => /^\* SEARCH/i.test(x)) || '').split(' ').slice(2).filter(Boolean).map(Number);
    const uid = Math.max(...ids, 0);
    if (!uid) return null;
    const f = await c.komut(`UID FETCH ${uid} (BODY.PEEK[])`);
    const ham = f.find(x => x.lits.length)?.lits[0];
    if (!ham) return null;
    c.s.write('z LOGOUT\r\n');
    return mailiCoz(ham);
  } finally { c.s && c.s.destroy(); }
}

/* ---------- MIME ---------- */
function basliklar(t) {
  const h = {};
  for (const l of t.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) { const i = l.indexOf(':'); if (i > 0) h[l.slice(0, i).toLowerCase()] ??= l.slice(i + 1).trim(); }
  return h;
}
const yazi = (buf, cs) => { try { return new TextDecoder((cs || 'utf-8').toLowerCase()).decode(buf); } catch { return buf.toString('utf8'); } };
const qp = s => Buffer.from(s.replace(/[ \t]+$/gm, '').replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))), 'latin1');
const kelime = s => (s || '').replace(/\?=\s+=\?/g, '?==?').replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi, (_, cs, e, d) => yazi(e.toLowerCase() === 'b' ? Buffer.from(d, 'base64') : qp(d.replace(/_/g, ' ')), cs));
function parcalar(buf, der = 0) {
  const s = buf.toString('latin1'), k = s.match(/\r?\n\r?\n/);
  const h = basliklar(k ? s.slice(0, k.index) : s), govde = k ? s.slice(k.index + k[0].length) : '';
  const ct = h['content-type'] || 'text/plain', b = ct.match(/boundary="?([^";]+)"?/i);
  if (/^multipart\//i.test(ct) && b && der < 8) {
    const ps = govde.split('--' + b[1]).slice(1).filter(p => !p.startsWith('--'));
    return { h, l: ps.flatMap(p => parcalar(Buffer.from(p.replace(/^\r?\n/, '').replace(/\r?\n$/, ''), 'latin1'), der + 1).l) };
  }
  const e = (h['content-transfer-encoding'] || '').toLowerCase();
  const ic = e === 'base64' ? Buffer.from(govde, 'base64') : e === 'quoted-printable' ? qp(govde) : Buffer.from(govde, 'latin1');
  return { h, l: [{ tur: ct.split(';')[0].trim().toLowerCase(), metin: yazi(ic, (ct.match(/charset="?([^";]+)/i) || [])[1]) }] };
}

/* ---------- rapor -> bölümler (yalnızca düz metin ve http bağlantıları kalır) ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', uuml: 'ü', Uuml: 'Ü', ouml: 'ö', Ouml: 'Ö', ccedil: 'ç', Ccedil: 'Ç', auml: 'ä', Auml: 'Ä', szlig: 'ß' };
const coz = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e] ?? m; const n = /x/i.test(e[1]) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const temiz = s => s.replace(/\s+/g, ' ').trim();

// Gmail bağlayıcısı bağlantıları google.com/url?q=… yönlendirmesine sarabilir; asıl adres çıkarılır.
const asilAdres = u => { try { const x = new URL(u), q = /^(www\.)?google\.com$/i.test(x.hostname) && x.pathname === '/url' && x.searchParams.get('q'); return /^https?:\/\//i.test(q || '') ? q : u; } catch { return u; } };
function satirlar(html) {
  html = html.replace(/<(style|script|head|title)\b[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  const out = []; let cur = { t: '', b: '', l: [], tur: 'p' }, link = null, kalin = 0;
  const bitir = tur => { const t = temiz(cur.t); if (t || cur.l.length) out.push({ tur: cur.tur, t, b: temiz(cur.b), l: cur.l }); cur = { t: '', b: '', l: [], tur }; };
  for (const p of html.split(/(<[^>]*>)/)) {
    const m = p.match(/^<\s*(\/?)\s*([a-z][a-z0-9]*)/i);
    if (!m) { const x = coz(p); if (link) link.ad += x; else { cur.t += x; if (kalin) cur.b += x; } continue; }
    const kapa = !!m[1], tag = m[2].toLowerCase();
    if (/^h[1-6]$/.test(tag)) bitir(kapa ? 'p' : tag);
    else if (tag === 'li') bitir(kapa ? 'p' : 'li');
    else if (tag === 'br') bitir(cur.tur === 'li' ? 'li2' : cur.tur);
    else if (/^(p|div|ul|ol|table|tr|td|hr|section|blockquote)$/.test(tag)) bitir('p');
    else if (tag === 'b' || tag === 'strong') kalin = kapa ? Math.max(0, kalin - 1) : kalin + 1;
    else if (tag === 'a') {
      if (!kapa) { const u = coz((p.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i) || []).slice(2).find(Boolean) || ''); link = { ad: '', u: /^https?:\/\//i.test(u) ? asilAdres(u) : '' }; }
      else if (link) { const ad = temiz(link.ad); if (link.u && ad) cur.l.push({ ad: ad.slice(0, 120), u: link.u }); else cur.t += ad; link = null; }
    }
  }
  bitir('p');
  return out;
}
function duzSatirlar(txt) {
  return txt.split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(s => {
    const l = []; s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, ad, u) => (l.push({ ad, u: asilAdres(u) }), '')).replace(/<?(https?:\/\/[^\s>)]+)[>)]?/g, (_, u) => (l.push({ ad: 'Bağlantıyı aç', u: asilAdres(u) }), ''));
    const bas = /^(#{1,6}\s+|\d+[.)]\s+)/.test(s) && !l.length, li = /^[-*•]\s+/.test(s);
    const b = (s.match(/\*\*(.+?)\*\*/) || [])[1] || '';
    return { tur: bas ? 'h2' : li ? 'li' : 'p', t: temiz(s.replace(/^(#{1,6}|[-*•])\s+/, '').replace(/\*\*/g, '')), b, l };
  });
}
function bolumle(sat) {
  const bol = []; let b = null, son = null;
  for (const s of sat) {
    // Bazı günler başlıklar düz kalın satır olarak gelebilir: "2. Yakında işlem gerektiren"
    const bas = /^h[1-6]$/.test(s.tur) || (/^\d+[.)]\s/.test(s.t) && s.b === s.t && !s.l.length);
    if (bas) { if (/Gmail.*(Rapor|Report)/i.test(s.t)) continue; b = { baslik: s.t.replace(/^\d+[.)]\s*/, '').slice(0, 120), kayit: [] }; bol.push(b); son = null; continue; }
    if (!b) continue; // raporun giriş kısmı
    if (/^Not:/i.test(s.t)) { son = null; continue; }
    const yeni = s.tur === 'li' || !son || (s.b && s.t.startsWith(s.b) && s.tur !== 'li2');
    if (yeni) {
      let ad = s.b && s.t.startsWith(s.b) ? s.b : '', not = temiz(ad ? s.t.slice(ad.length) : s.t).replace(/^[:\-–—]\s*/, '');
      son = { ad: ad.replace(/:$/, '').slice(0, 200), not: not.replace(/[:\-–—]\s*$/, '').slice(0, 600), link: s.l.slice(0, 5) };
      b.kayit.push(son);
    } else { son.not = temiz(son.not + ' ' + s.t).slice(0, 600); son.link.push(...s.l.slice(0, 5)); }
  }
  return bol.filter(x => x.kayit.length);
}
function metinCoz(txt) { return bolumle(/<(h\d|p|li|div)\b/i.test(txt) ? satirlar(txt) : duzSatirlar(txt)); }
function mailiCoz(buf) {
  const { h, l } = parcalar(buf), html = l.find(p => p.tur === 'text/html'), duz = l.find(p => p.tur === 'text/plain');
  let bolum = html ? bolumle(satirlar(html.metin)) : [];
  if (!bolum.length && duz) bolum = bolumle(duzSatirlar(duz.metin));
  const d = new Date(h.date);
  return { konu: kelime(h.subject).slice(0, 200), tarih: isNaN(d) ? null : d.toISOString(), id: h['message-id'] || '', bolum };
}

/* ---------- tek bir konuşmayı okuma ve cevaplama ---------- */
// Gmail bağlantısındaki kimlik: "#all/1a2b…" (onaltılık) ya da "#all/thread-f:123" (ondalık). IMAP ondalık ister.
function kimlikCoz(x) { const m = /^(?:thread-f:(\d{10,20})|([0-9a-f]{14,16}))$/i.exec(String(x || '')); return m ? m[1] || BigInt('0x' + m[2]).toString() : null; }
const ADRES = /^[^\s<>@"\\,;:]+@[a-z0-9.-]+\.[a-z0-9-]+$/i;
function adresAl(h) { const a = (/<([^<>\s]+@[^<>\s]+)>/.exec(h || '') || /([^\s<>,;"]+@[^\s<>,;"]+)/.exec(h || '') || [])[1] || ''; return ADRES.test(a) ? a : ''; }
const idler = r => (r.map(x => x.satir).find(x => /^\* SEARCH/i.test(x)) || '').split(' ').slice(2).filter(x => /^\d+$/.test(x)).map(Number);
function mesajCoz(ham) {
  const { h, l } = parcalar(ham), duz = l.find(p => p.tur === 'text/plain' && p.metin.trim()), html = l.find(p => p.tur === 'text/html');
  const metin = duz ? duz.metin : html ? satirlar(html.metin).map(s => [s.t, ...s.l.map(x => x.ad)].filter(Boolean).join(' ')).join('\n') : '';
  const t = new Date(h.date);
  return { kimden: kelime(h.from).slice(0, 200), adres: adresAl(h.from), yanit: adresAl(h['reply-to']) || adresAl(h.from), kime: adresAl(h.to), konu: kelime(h.subject).slice(0, 300), tarih: isNaN(t) ? null : t.toISOString(), id: h['message-id'] || '', ref: h.references || '',
    ek: l.some(p => !/^(text|multipart)\//.test(p.tur)), metin: metin.replace(/\r/g, '').replace(/^>.*$/gm, '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 6000) };
}
async function konuOku({ kullanici, sifre, kimlik, ...o }) {
  const c = new Imap(o);
  try {
    await gir(c, kullanici, sifre);
    // Arşivlenmiş mailler de bulunsun diye "Tüm Postalar" açılır; adı dile göre değişir, \All işaretinden tanınır.
    const kutu = (await c.komut('LIST "" "*"')).map(x => /^\* LIST \([^)]*\\All\b[^)]*\) (?:"[^"]*"|NIL) (.+)$/i.exec(x.satir)).find(Boolean);
    await c.komut(`EXAMINE ${kutu ? kutu[1] : 'INBOX'}`); // salt okunur
    let konu = kimlik, L = idler(await c.komut(`UID SEARCH X-GM-THRID ${konu}`));
    if (!L.length) { // bağlantı konuşmanın değil, içindeki bir mailin kimliği olabilir
      const [u] = idler(await c.komut(`UID SEARCH X-GM-MSGID ${kimlik}`));
      const t = u && (await c.komut(`UID FETCH ${u} (X-GM-THRID)`)).map(x => /X-GM-THRID (\d+)/.exec(x.satir)).find(Boolean);
      if (t) { konu = t[1]; L = idler(await c.komut(`UID SEARCH X-GM-THRID ${konu}`)); }
    }
    if (!L.length) throw new Error('Bu maili bağlı Gmail hesabında bulamadım. Silinmiş ya da başka bir hesapta olabilir.');
    const giden = new Set(idler(await c.komut(`UID SEARCH X-GM-THRID ${konu} X-GM-RAW "in:sent"`)));
    L = L.sort((a, b) => a - b).slice(-6);
    const f = await c.komut(`UID FETCH ${L.join(',')} (BODY.PEEK[]<0.400000>)`);
    const mailler = f.filter(x => x.lits.length).map(x => ({ ...mesajCoz(x.lits[0]), benden: giden.has(+(/UID (\d+)/.exec(x.satir) || [])[1]) }));
    if (!mailler.length) throw new Error('Mail okunamadı. Birazdan yeniden dene.');
    c.s.write('z LOGOUT\r\n');
    const son = mailler.filter(m => !m.benden).at(-1) || mailler.at(-1);
    return { mailler, konu: son.konu, alici: son.yanit, gelen: son.kime, id: son.id, ref: son.ref };
  } finally { c.s && c.s.destroy(); }
}

// Başlıkta ASCII dışı harf varsa RFC 2047 ile, harfleri bölmeden kodlar.
function baslikYaz(s) {
  s = String(s || '').replace(/[\r\n\t]+/g, ' ').trim(); if (/^[\x20-\x7e]*$/.test(s)) return s;
  const p = ['']; for (const k of s) { if (Buffer.byteLength(p.at(-1) + k) > 42) p.push(''); p[p.length - 1] += k; }
  return p.map(x => `=?UTF-8?B?${Buffer.from(x).toString('base64')}?=`).join('\r\n ');
}
function cevapYaz({ kullanici, alici, konu, id, ref, metin }) {
  const kimlikler = [...`${ref || ''} ${id || ''}`.matchAll(/<[^<>\s]+>/g)].map(x => x[0]), son = kimlikler.at(-1);
  return [`From: ${kullanici}`, `To: ${alici}`, `Subject: ${baslikYaz(/^\s*(re|ynt|yan|aw|sv)\s*:/i.test(konu) ? konu : 'Re: ' + konu)}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${crypto.randomUUID()}@${kullanici.split('@')[1]}>`,
    ...(son ? [`In-Reply-To: ${son}`, `References: ${[...new Set(kimlikler)].slice(-10).join('\r\n ')}`] : []),
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', Buffer.from(metin.replace(/\r?\n/g, '\r\n')).toString('base64').replace(/.{76}(?=.)/g, '$&\r\n'), ''].join('\r\n');
}
async function gonder({ kullanici, sifre, host = 'smtp.gmail.com', port = 465, guvenli = true, ...m }) {
  if (!ADRES.test(kullanici) || !ADRES.test(m.alici)) throw new Error('Alıcı adresi okunamadı, bu maili Gmail’den cevapla.');
  const s = guvenli ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });
  let buf = '', bek = null, hata = null, yollandi = false;
  const bak = () => { const k = /^(?:\d{3}-.*\r\n)*(\d{3}) .*\r\n/.exec(buf); if (bek && k) { const b = bek; bek = null; buf = buf.slice(k[0].length); b.res(+k[1]); } else if (bek && hata) { const b = bek; bek = null; b.rej(hata); } };
  s.setEncoding('latin1'); s.setTimeout(25000, () => s.destroy(new Error('Gmail cevap vermedi')));
  s.on('data', x => { buf += x; bak(); }); s.on('error', e => { hata = e; bak(); }); s.on('close', () => { hata ??= new Error('Bağlantı kapandı'); bak(); });
  const yaz = async (x, ...kodlar) => { if (x) s.write(x + '\r\n'); const k = await new Promise((res, rej) => { bek = { res, rej }; bak(); }); if (!kodlar.includes(k)) throw Object.assign(new Error(k === 535 || k === 534 ? GIRIS_HATA : `Gmail maili kabul etmedi (${k}).`), { kabulYok: true }); };
  const b64 = x => Buffer.from(x).toString('base64');
  try {
    await yaz('', 220); await yaz('EHLO localhost', 250); await yaz('AUTH LOGIN', 334); await yaz(b64(kullanici), 334); await yaz(b64(sifre), 235);
    await yaz(`MAIL FROM:<${kullanici}>`, 250); await yaz(`RCPT TO:<${m.alici}>`, 250, 251); await yaz('DATA', 354);
    yollandi = true; await yaz(cevapYaz({ kullanici, ...m }) + '\r\n.', 250); s.write('QUIT\r\n');
  } catch (e) {
    // Metin gittikten sonra bağlantı koptuysa mail ulaşmış olabilir; ikinci kez göndertme.
    throw yollandi && !e.kabulYok ? new Error('Bağlantı koptu, mailin gidip gitmediği belli değil. Yeniden göndermeden önce Gmail’de Gönderilenler’e bak.') : e;
  } finally { s.destroy(); }
}
module.exports = { raporGetir, mailiCoz, metinCoz, kimlikCoz, konuOku, gonder, cevapYaz };
