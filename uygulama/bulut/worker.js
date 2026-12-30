// Hedef Adaları'nın bulut kopyası: kullanıcının kendi Cloudflare hesabında çalışır. Arayüz ../public ile aynıdır.
// Giriş tek anahtarladır (ANAHTAR sırrı). Claude, posta bağlama ve fotoğraf bilgisayarda kalır.
const ILKDIL = 'tr'; // bilgisayar dili yollayana kadar; İngilizce pakette 'en'
const json = (o, k = 200, h = {}) => new Response(JSON.stringify(o), { status: k, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; frame-ancestors 'none'; form-action 'self'";
const sayfa = (govde, k = 200, h = {}) => new Response(`<!DOCTYPE html><html lang="${ILKDIL}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hedef Adaları</title><link rel="manifest" href="/uygulama.webmanifest"><link rel="apple-touch-icon" href="/ikon-180.png"><style>@font-face{font-family:Gabarito;src:url(/gabarito-latin.woff2) format("woff2");font-weight:400 700}@font-face{font-family:Gabarito;src:url(/gabarito-latin-ext.woff2) format("woff2");font-weight:400 700;unicode-range:U+0100-02BA,U+1E00-1E9F}body{font:15px/1.5 Gabarito,system-ui,sans-serif;background:#f6f5f0;color:#1c1b18;margin:0;padding:15vh 24px}main{max-width:340px;margin:auto}img{width:48px}h1{font-size:30px;font-weight:500;margin:10px 0 16px}input,button{font:inherit;font-size:16px;width:100%;box-sizing:border-box;min-height:44px;border-radius:8px;border:1px solid #1c1b1833;background:#fff;padding:0 12px;margin-top:8px}button{background:#1c1b18;color:#fff;border:0;cursor:pointer}[role=alert]{color:#b3261e}</style><main><img src="/ikon.svg" alt=""><h1>Hedef Adaları</h1>${govde}</main></html>`, { status: k, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP, ...h } });
const giris = (tr, hata, k) => sayfa(`<form method="post" action="/giris"><label for="k">${tr ? 'Bulut anahtarın' : 'Your cloud key'}</label><input id="k" name="k" type="password" autocomplete="current-password" required autofocus><button>${tr ? 'Aç' : 'Open'}</button></form>${hata ? `<p role="alert">${hata}</p>` : ''}`, k);
const ozet = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const hex = u => [...u].map(b => b.toString(16).padStart(2, '0')).join('');
const esit = async (a, b) => { const [x, y] = await Promise.all([ozet(a), ozet(b)]); let f = 0; for (let i = 0; i < x.length; i++) f |= x[i] ^ y[i]; return f === 0; };
const HERKESE = ['/uygulama.webmanifest', '/ikon-180.png', '/ikon-192.png', '/ikon-512.png', '/ikon-maske-512.png', '/ikon.svg', '/gabarito-latin.woff2', '/gabarito-latin-ext.woff2']; // tarayıcı bunları çerezsiz ister
const BUYUK = 1.9e6; // D1'de bir satır en çok 2 MB
let kuruldu;
const kur = db => kuruldu ??= db.prepare('CREATE TABLE IF NOT EXISTS kutu (ad TEXT PRIMARY KEY, rev INTEGER NOT NULL, deger TEXT NOT NULL)').run().catch(e => { kuruldu = undefined; throw e; });
const al = async (db, ad) => { const r = await db.prepare('SELECT rev, deger FROM kutu WHERE ad = ?').bind(ad).first(); return r && { rev: r.rev, deger: JSON.parse(r.deger) }; };
// Yalnız beklenen sürümün üstüne yazar; arada başkası yazdıysa false döner.
const yaz = async (db, ad, deger, rev) => (await db.prepare('INSERT INTO kutu (ad, rev, deger) VALUES (?1, ?2 + 1, ?3) ON CONFLICT(ad) DO UPDATE SET rev = kutu.rev + 1, deger = excluded.deger WHERE kutu.rev = ?2').bind(ad, rev, deger).run()).meta.changes > 0;

export default {
  async fetch(req, env) {
    try { return await isle(req, env); } catch (e) { console.error(e); return json({ hata: 'Bulutta bir sorun oldu, biraz sonra yeniden dene.' }, 500); }
  }
};
const turkce = async db => { await kur(db); return ((await al(db, 'ek'))?.deger?.dil || ILKDIL) === 'tr'; }; // dili bilgisayar yollar (PUT /api/ek)
async function isle(req, env) {
  const u = new URL(req.url), yol = u.pathname, A = env.ANAHTAR || '';
  if (A.length < 24) return sayfa(`<p>${ILKDIL === 'en' ? 'Setup is not finished: the ANAHTAR secret is missing or too short.' : 'Kurulum bitmedi: ANAHTAR sırrı eksik ya da çok kısa.'}</p>`, 503);
  if (req.method === 'GET' && HERKESE.includes(yol)) return env.ASSETS.fetch(req);
  const tasiyici = await esit(req.headers.get('Authorization') || '', 'Bearer ' + A); // bilgisayardaki uygulama
  if (req.method !== 'GET' && !tasiyici && req.headers.get('Origin') !== u.origin) return json({ hata: 'Yasak' }, 403);
  const oturum = hex(await ozet('oturum:' + A));
  if (yol === '/giris' && req.method === 'POST') {
    const k = String((await req.formData()).get('k') || '').trim();
    if (!await esit(k, A)) { const tr = await turkce(env.DB); return giris(tr, tr ? 'Anahtar yanlış. Bilgisayardaki anahtarı yeniden kopyala.' : 'Wrong key. Copy it again from your computer.', 401); }
    return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `ha=${oturum}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=31536000` } });
  }
  const cerez = /(?:^|;\s*)ha=([0-9a-f]{64})(?:;|$)/.exec(req.headers.get('Cookie') || '')?.[1] || '';
  if (!tasiyici && !await esit(cerez, oturum)) return yol.startsWith('/api/') ? json({ hata: 'Oturum kapanmış. Sayfayı yenileyip yeniden gir.' }, 401) : giris(await turkce(env.DB), '', 401);

  const db = env.DB; await kur(db);
  const ek = async () => (await al(db, 'ek'))?.deger || {};
  switch (`${req.method} ${yol}`) {
    case 'GET /api/ben': return json({ uygulama: 'hedef-adalari', bulut: true });
    case 'GET /api/veri': { const v = await al(db, 'veri'); return json(v ? { rev: v.rev, veri: v.deger } : { rev: 0, veri: null }); }
    case 'PUT /api/veri': {
      const m = await req.text(); if (m.length > BUYUK) return json({ hata: 'Veri bulut için çok büyük.' }, 413);
      let g; try { g = JSON.parse(m); } catch { }
      if (!Number.isInteger(g?.rev) || !Array.isArray(g.veri?.goals)) return json({ hata: 'Bozuk veri' }, 400);
      const d = JSON.stringify(g.veri); if (new TextEncoder().encode(d).length > BUYUK) return json({ hata: 'Veri bulut için çok büyük.' }, 413);
      if (await yaz(db, 'veri', d, g.rev)) return json({ rev: g.rev + 1 });
      const e = await al(db, 'veri'); return json({ hata: 'eski', rev: e.rev, veri: e.deger }, 409);
    }
    case 'PUT /api/ek': { // haberler, günün posta raporu, dil: yalnız bilgisayar yazar
      if (!tasiyici) return json({ hata: 'Yasak' }, 403);
      const m = await req.text(); if (m.length > BUYUK / 2) return json({ hata: 'Çok büyük' }, 413);
      JSON.parse(m); await db.prepare('INSERT INTO kutu (ad, rev, deger) VALUES (?, 1, ?) ON CONFLICT(ad) DO UPDATE SET rev = kutu.rev + 1, deger = excluded.deger').bind('ek', m).run(); return json({ tamam: true });
    }
    case 'GET /api/dil.js': return new Response(`window.DIL = ${JSON.stringify((await ek()).dil || ILKDIL)};`, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } });
    case 'GET /api/haber': return json((await ek()).haber || { tarih: '', konular: [] });
    case 'GET /api/posta': return json((await ek()).posta || { rapor: null });
    case 'GET /api/durum': { const e = await ek(), bos = { n: 0, token: 0 }; return json({ saat: '09:00', aksam: '20:00', sinir: 40, bildirim: false, surum: e.surum || '', yerel: false, bulut: true, claude: false, posta: !!e.posta, telefonAdres: [], bugun: bos, hafta: bos }); }
  }
  if (yol.startsWith('/api/')) return json({ hata: 'Bunu yalnız bilgisayardan yapabilirsin.' }, 403);
  // Boş buluta önce telefon yazarsa bilgisayardaki hedeflerle karışır; ilk veri bilgisayardan gelsin.
  if (yol === '/' && !await al(db, 'veri')) return sayfa('<p>Bulut hazır ama henüz boş. Bilgisayarda Ayarlar > Telefon bölümünden buluta bağlan, sonra bu sayfayı yenile.</p>');
  const d = await env.ASSETS.fetch(req), r = new Response(d.body, d); r.headers.set('Content-Security-Policy', CSP); r.headers.set('X-Content-Type-Options', 'nosniff'); r.headers.set('Cache-Control', 'no-cache'); return r;
}
