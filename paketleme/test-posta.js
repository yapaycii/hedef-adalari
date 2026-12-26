// Bölümün aciliyeti ve mail bağlantıları doğru okunuyor mu?  node paketleme/test-posta.js
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const s = fs.readFileSync(path.join(__dirname, '..', 'uygulama', 'public', 'app.js'), 'utf8');
const al = s.slice(s.indexOf('const aciliyet = '), s.indexOf('const aciliyetIkon'));
const aciliyet = new Function(`${al}\nreturn aciliyet;`)();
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
