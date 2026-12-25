// Gmail'den yalnızca günlük raporu okur (IMAP, salt okunur) ve bölümlere ayırır.
'use strict';
const tls = require('tls');
const net = require('net');

const SORGU = 'subject:("Gmail Öncelik Raporu") from:me newer_than:7d';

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

async function raporGetir({ kullanici, sifre, ...o }) {
  const c = new Imap(o);
  try {
    await c.baglan();
    const q = s => '"' + s.replace(/[\\"]/g, '\\$&') + '"';
    if (/[\r\n]/.test(kullanici + sifre)) throw new Error('Geçersiz karakter');
    try { await c.komut(`LOGIN ${q(kullanici)} ${q(sifre)}`); }
    catch (e) { throw e.imap ? new Error('Gmail girişi kabul edilmedi. Adresi ve uygulama şifresini kontrol et.') : e; }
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
      if (!kapa) { const u = coz((p.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i) || []).slice(2).find(Boolean) || ''); link = { ad: '', u: /^https?:\/\//i.test(u) ? u : '' }; }
      else if (link) { const ad = temiz(link.ad); if (link.u && ad) cur.l.push({ ad: ad.slice(0, 120), u: link.u }); else cur.t += ad; link = null; }
    }
  }
  bitir('p');
  return out;
}
function duzSatirlar(txt) {
  return txt.split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(s => {
    const l = []; s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, ad, u) => (l.push({ ad, u }), '')).replace(/<?(https?:\/\/[^\s>)]+)[>)]?/g, (_, u) => (l.push({ ad: 'Bağlantıyı aç', u }), ''));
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
    if (bas) { if (/Gmail.*Rapor/i.test(s.t)) continue; b = { baslik: s.t.replace(/^\d+[.)]\s*/, '').slice(0, 120), kayit: [] }; bol.push(b); son = null; continue; }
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
module.exports = { raporGetir, mailiCoz, metinCoz };
