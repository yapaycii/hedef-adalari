// Bulut eşitleme: bilgisayardaki veri ile kullanıcının kendi Cloudflare'indeki kopyayı birleştirir. Ağ ve disk işi server.js'te.
'use strict';
const { isDeepStrictEqual: ayni } = require('util');
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const kimlikli = L => Array.isArray(L) && L.every(x => nesne(x) && x.id !== undefined);
const idler = L => (L || []).map(x => x.id);
// Gün iki tarafta ayrı ayrı açılınca aynı plan iki farklı id ile gelir; iki tarafta aynı görevse tek sayılır.
const gorevMi = x => typeof x.t === 'string' && typeof x.min === 'number';
const ikiz = (x, y) => gorevMi(x) && gorevMi(y) && (x.planId || y.planId ? x.planId === y.planId : x.t === y.t && (x.g || null) === (y.g || null));

// Üç yönlü birleştirme. taban: son eşitlenen hal, a: bilgisayar, b: bulut. Aynı alan iki yerde de değiştiyse buluttaki (telefondaki) geçerlidir.
function birlestir(taban, a, b, ad) {
  if (ayni(a, b) || ayni(b, taban)) return a;
  if (ayni(a, taban)) return b;
  if (a === undefined) return b; // biri sildi, diğeri değiştirdi: değişen kalır
  if (b === undefined) return a;
  if ((ad === 'xp' || ad === 'done') && [a, b].every(x => typeof x === 'number')) return typeof taban === 'number' ? Math.max(0, a + b - taban) : Math.max(a, b);
  if (nesne(a) && nesne(b)) {
    const t = nesne(taban) ? taban : {}, r = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const v = birlestir(t[k], a[k], b[k], k); if (v !== undefined) r[k] = v; }
    if (typeof r.done === 'number' && typeof r.total === 'number') r.done = Math.min(r.done, r.total);
    return r;
  }
  if (kimlikli(a) && kimlikli(b)) {
    const T = kimlikli(taban) ? taban : [], bul = (L, id) => L.find(x => x.id === id), yeniA = a.filter(x => !bul(T, x.id));
    const cift = new Map(); // buluttaki yeni kayıt -> bilgisayardaki ikizi
    for (const y of b) if (!bul(T, y.id) && !bul(a, y.id)) { const x = yeniA.find(x => !bul(b, x.id) && ikiz(x, y) && ![...cift.values()].includes(x)); if (x) cift.set(y, x); }
    const atla = new Set([...cift].map(([y, x]) => x.done && !y.done ? y.id : x.id));
    const [once, sonra] = ayni(idler(a), idler(T)) ? [b, a] : [a, b], r = [];
    for (const id of new Set([...idler(once), ...idler(sonra)])) { if (atla.has(id)) continue; const v = birlestir(bul(T, id), bul(a, id), bul(b, id)); if (v !== undefined) r.push(v); }
    return r;
  }
  return b;
}
module.exports = { birlestir, ayni };
