// Posta maddesinin günü ve bölümün aciliyeti doğru okunuyor mu?  node paketleme/test-posta.js
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const s = fs.readFileSync(path.join(__dirname, '..', 'uygulama', 'public', 'app.js'), 'utf8');
const al = s.slice(s.indexOf('const POSTA_AY'), s.indexOf('const aciliyetIkon'));
const { postaGunu, aciliyet } = new Function(`${s.match(/^const iso = .*$/m)[0]}\n${al}\nreturn { postaGunu, aciliyet };`)();
const gun = (not, rapor = '2026-12-26T09:40:43') => postaGunu({ ad: '', not }, rapor);
assert.equal(gun('(a@b.c, 24 Aralık 11.33; hatırlatma): x'), '2026-12-24');
assert.equal(gun('(a@b.c, 25 Aralık 22.10 ve 26 Aralık 08.05): x'), '2026-12-26');
assert.equal(gun('(25 December 17:31) x'), '2026-12-25');
assert.equal(gun('(a@b.c, 26 Aralık 08.05): son gün (24 Aralık)'), '2026-12-26');
assert.equal(gun('tarih yok, 24 Aralık parantezsiz'), '2026-12-26');
assert.equal(gun('(son gün 15 Ocak) x'), '2026-12-26');
assert.equal(gun('(a@b.c, 31 Aralık 23.10): x', '2027-01-01T09:10:00'), '2026-12-31');
assert.deepEqual(['Kritik / acil', 'Bugün veya yakında işlem gerektiren', 'Önemli ama acil olmayan', 'Bilgilendirme', 'Critical / urgent', 'Needs action today or soon', 'Important but not urgent', 'For information'].map(baslik => aciliyet({ baslik })), [0, 1, 2, 3, 0, 1, 2, 3]);

// Yönlendirmeye sarılmış Gmail bağlantısı çözülür ve Cevapla düğmesinin aradığı kimlik bulunur.
const { metinCoz, kimlikCoz } = require('../uygulama/mail.js');
const mailAnahtar = new Function(`${s.match(/^const mailAnahtar = .*$/m)[0]}\nreturn mailAnahtar;`)();
const sarili = 'https://www.google.com/url?q=https://mail.google.com/mail/?authuser%3Da@example.com%23all/thread-f:1885567583982604240&source=gmail&ust=1&sa=E';
const link = u => metinCoz(`<h2>Kritik / acil</h2><p><strong>A</strong>: b <a href="${u.replace(/&/g, '&amp;')}">E-posta</a></p>`)[0].kayit[0].link[0].u;
assert.equal(link(sarili), 'https://mail.google.com/mail/?authuser=a@example.com#all/thread-f:1885567583982604240');
assert.equal(kimlikCoz(mailAnahtar(link(sarili))), '1885567583982604240');
assert.equal(mailAnahtar(metinCoz(`# Kritik\n- **A** b [E-posta](${sarili})`)[0].kayit[0].link[0].u), 'thread-f:1885567583982604240');
for (const u of ['https://example.com/url?q=https://x.y/', 'https://www.google.com/url?q=javascript:alert(1)', 'https://mail.google.com/mail/#all/1a2b1b959b790c48']) assert.equal(link(u), u);
console.log('tamam');
