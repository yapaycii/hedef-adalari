// Bilgisayar ve telefon ayrı ayrı değişince hiçbir şey kaybolmuyor mu?  node paketleme/test-bulut.js
'use strict';
const assert = require('assert'), { birlestir } = require('../uygulama/esitle.js');
const kop = x => structuredClone(x), g = (id, t, o = {}) => ({ id, t, min: 10, ...o });
const T = { xp: 10, goals: [{ id: 'h', ms: [{ id: 'm', t: 'A1', done: 3, total: 5 }] }], days: { d1: { tasks: [g('a', 'A'), g('b', 'B')], dropped: [] } }, notes: [{ id: 'n', x: 'eski' }], journal: {}, plans: [{ id: 'p' }] };
const f = (x, y, taban = T) => { const a = kop(T), b = kop(T); x(a); y(b); return birlestir(taban, a, b); };
const bos = () => { };
assert.deepEqual(f(bos, bos), T);
assert.equal(f(a => { a.xp = 12; }, bos).xp, 12); assert.equal(f(bos, b => { b.xp = 12; }).xp, 12);
let r = f(a => { a.days.d1.tasks[0].done = true; a.xp = 15; a.goals[0].ms[0].done = 4; a.journal.d1 = { note: 'pc' }; }, b => { b.days.d1.tasks[1].done = true; b.xp = 13; b.goals[0].ms[0].done = 5; b.notes.push({ id: 'y', x: 'tel' }); });
assert.deepEqual(r.days.d1.tasks.map(t => t.done), [true, true]); assert.equal(r.xp, 18); assert.equal(r.goals[0].ms[0].done, 5); assert.equal(r.journal.d1.note, 'pc'); assert.equal(r.notes.length, 2);
r = f(a => { a.notes = []; a.xp = 11; }, b => { b.plans = []; }); assert.equal(r.notes.length, 0); assert.equal(r.plans.length, 0);
assert.equal(f(a => { a.notes = []; }, b => { b.notes[0].x = 'yeni'; }).notes[0].x, 'yeni'); // silinen ama değişen kalır
assert.equal(f(a => { a.notes[0].x = 'pc'; }, b => { b.notes[0].x = 'tel'; }).notes[0].x, 'tel');
// Aynı gün iki yerde açıldı: planlı görev tek kalır, biten tercih edilir
r = f(a => { a.days.d2 = { tasks: [g('x', 'Kurs', { planId: 'p', done: true }), g('q', 'Yalnız pc')] }; }, b => { b.days.d2 = { tasks: [g('z', 'Kurs', { planId: 'p' }), g('w', 'Yalnız tel')] }; });
assert.deepEqual(r.days.d2.tasks.map(t => t.t).sort(), ['Kurs', 'Yalnız pc', 'Yalnız tel']); assert.equal(r.days.d2.tasks.find(t => t.planId).done, true);
// Bir tarafta sıralama
assert.deepEqual(f(a => { a.xp = 1; }, b => { b.days.d1.tasks.reverse(); b.xp = 2; }).days.d1.tasks.map(t => t.id), ['b', 'a']);
// Taban yokken (yeni bağlanan bilgisayar) sayılar toplanmaz
assert.equal(f(a => { a.xp = 11; }, b => { b.xp = 20; }, null).xp, 20);
// Alışveriş listesi: iki yerden eklenen kalır, telefonda alınan bilgisayardan da gider
const A = { ...T, alisveris: [{ id: 's', t: 'süt' }, { id: 'e', t: 'ekmek' }] }, pc = kop(A), tel = kop(A); pc.alisveris.push({ id: 'y', t: 'yumurta' }); tel.alisveris.shift(); tel.alisveris.push({ id: 'p', t: 'peynir' });
assert.deepEqual(birlestir(A, pc, tel).alisveris.map(x => x.t).sort(), ['ekmek', 'peynir', 'yumurta']);
assert.equal(birlestir(T, { ...T, alisveris: [{ id: '1', t: 'a' }] }, { ...T, alisveris: [{ id: '2', t: 'b' }] }).alisveris.length, 2);
console.log('tamam');
