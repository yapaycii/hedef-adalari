// Paketin dili: ilk açılış, dosya adları, notlar ve iki dil arasında yedek.  node paketleme/test-dil.js <Türkçe uygulama klasörü> <İngilizce uygulama klasörü>
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const [TR, EN] = [process.argv[2] || path.join(__dirname, '..', 'uygulama'), process.argv[3]], G = fs.mkdtempSync(path.join(os.tmpdir(), 'ha-dil-'));
const veri = { goals: [{ id: 'g', name: 'Deneme', due: '2027-01-02', ms: [{ id: 'm', t: 'A', done: 1, total: 2 }], notlar: [{ d: '2026-12-01', x: 'bir' }] }], days: {}, plans: [], notlar: [{ d: '2026-12-01', x: 'genel' }], topics: [], journal: {}, xp: 0 };
async function ac(uyg, port, k, is) {
  const s = spawn(process.execPath, [path.join(uyg, 'server.js'), `--port=${port}`, `--veri=${path.join(G, k)}`, `--notlar=${path.join(G, k + '-n')}`], { stdio: 'ignore', env: { ...process.env, YAPAYCI_PENCERE: '1' } }), A = `http://127.0.0.1:${port}`;
  const ist = async (y, o = {}) => { const r = await fetch(A + y, { ...o, headers: { Origin: A, 'Content-Type': 'application/json' } }); const t = await r.text(); assert.ok(r.ok, y + ' ' + t.slice(0, 200)); return /json/.test(r.headers.get('content-type')) ? JSON.parse(t) : t; };
  try { for (let i = 0; ; i++) try { await ist('/api/ben'); break; } catch (e) { if (i > 40) throw e; await new Promise(r => setTimeout(r, 200)); } return await is(ist); } finally { s.kill(); }
}
const dene = (uyg, port, dil, D, not, yedek) => ac(uyg, port, dil, async ist => {
  assert.match(await ist('/api/dil.js'), new RegExp(`DIL = "${dil}"`));
  const rev = (await ist('/api/veri')).rev; await ist('/api/veri', { method: 'PUT', body: JSON.stringify({ rev, veri }) });
  await new Promise(r => setTimeout(r, 3500));
  const L = fs.readdirSync(path.join(G, dil)), N = path.join(G, dil + '-n'); for (const f of D) assert.ok(L.includes(f), `${f} yok: ${L}`);
  assert.ok(fs.existsSync(path.join(N, not[0]))); assert.ok(fs.readFileSync(path.join(N, 'Deneme.md'), 'utf8').includes(not[1]));
  if (yedek) { await ist('/api/yedek/yukle', { method: 'POST', body: JSON.stringify(yedek) }); assert.equal((await ist('/api/veri')).veri.goals[0].name, 'Öteki'); assert.deepEqual(fs.readdirSync(path.join(G, dil)).sort(), L.sort()); }
  const y = await ist('/api/yedek'); y.dosyalar = Object.fromEntries(Object.entries(y.dosyalar).map(([a, x]) => [a, x.replace('Deneme', 'Öteki')])); return y;
});
(async () => {
  const t = await dene(TR, 4381, 'tr', ['veri.json', 'ayar.json', 'yedek', 'foto'], ['Genel notlar.md', '## Notlarım']);
  if (EN) { const e = await dene(EN, 4382, 'en', ['data.json', 'settings.json', 'backup', 'photos'], ['General notes.md', '## My notes'], t); await ac(TR, 4381, 'tr', async ist => { await ist('/api/yedek/yukle', { method: 'POST', body: JSON.stringify(e) }); assert.equal((await ist('/api/veri')).veri.goals[0].name, 'Öteki'); }); }
  console.log('tamam');
})().catch(e => { console.error(e); process.exitCode = 1; });
