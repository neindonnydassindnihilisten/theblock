// THE BLOCK – Verkehr Karte 3 in der Spieldatei (Motor): lädt die Datei, springt an die Sprungpunkte „Test: Verkehr – …“ und „Test: Fußgänger – …“, rechnet 60 s Spielzeit
// über die Spielschleife des Motors (__schritt) und zählt: Fehler, Autos um den Spieler, Zusammenstöße, im Bild erzeugt, Autos ohne Freigabe.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-verkehr-motor.cjs [datei]   → „VERKEHR MOTOR: ok“ oder „… FEHLER“; Bilder k3v_<nr>.png
const { chromium } = require('playwright');
(async () => {
  const datei = process.argv[2] || '/home/claude/theblock/dist/der-block-karte3.html';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()) });
  await p.goto('file://' + datei + '?uhr=8');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 120000 }) } catch (e) { f.push('lädt nicht in 120 s') }
  const hat = await p.evaluate(() => !!(window.__k3 && window.__k3()));
  if (!hat) f.push('kein Verkehr Karte 3 in der Datei (__k3 fehlt)');
  // Netz in der Datei gleich dem vollen Spurnetz? (18.11. nachts: die Datei bekam ein verschlanktes Netz ohne 'kante' und 'einspurig' – die Gassenregeln fehlten im Spiel)
  if (hat) { const { Verkehr } = require('../src/k3/verkehr.js'); const N = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../art/karte3/spurnetz.json')));
    const voll = new Verkehr(N, {}); const soll = { gegen: voll.gegen.size, einspurig: N.richtungen.filter(r => r.einspurig).length, nahLang: voll.nahLang.size, segmente: voll.seg.size, parken: N.parken.length };
    const ist = await p.evaluate(() => { const { V } = __k3(); return { gegen: V.gegen.size, einspurig: V.N.richtungen.filter(r => r.einspurig).length, nahLang: V.nahLang.size, segmente: V.seg.size, parken: V.N.parken.length }; });
    const amp = await p.evaluate(() => { const A = __k3().ampeln || []; return { zahl: A.length, knoten: new Set(A.map(m => __k3().V.N.boegen[m.bogen].knoten)).size }; });
    console.log('Ampel-Platzhalter', JSON.stringify(amp)); if (amp.knoten < Object.keys(N.phasen).length) f.push('Ampel-Platzhalter nicht an jeder Ampel: ' + JSON.stringify(amp) + ' von ' + Object.keys(N.phasen).length + ' Ampeln');
    console.log('Netz in der Datei', JSON.stringify(ist), 'voll', JSON.stringify(soll)); if (JSON.stringify(ist) !== JSON.stringify(soll)) f.push('Netz in der Datei weicht vom Spurnetz ab: ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(soll)); }
  const erg = [];
  if (hat && !f.length) {
    await p.addStyleTag({ content: '#hilfe,#dev{display:none}' });
    const orte = await p.evaluate(() => D.orte.map((o, i) => [i, o.n, o.x, o.z, o.blick]).filter(o => o[1].startsWith('Test: Verkehr') || o[1].startsWith('Test: Fußgänger – ')));
    for (const [i, n, x, z, bl] of orte) {
      const r = await p.evaluate(([x, z, bl]) => {
        __sp.x = x; __sp.z = z; __sp.blick = __kam.gier = bl; __steht(null); __sp.y = 0; __kam.modus = 1;
        const { V, B, W, F, sprung } = __k3(); if (sprung) sprung();   // wie ein Sprung im Spiel: Umgebung neu füllen
        const vor = { ...V.z }, bvor = { ...B.z }, fvor = F ? { ...F.z } : null;
        for (let k = 0; k < 60 * 30; k++) __schritt(1 / 30, 1);        // 60 s echte Zeit in festen Bildern zu 1/30 s
        let nah = 0; for (const a of V.autos) { const q = V.lage(a); if (Math.hypot(q.x - x, q.y - z) < 150) nah++; }
        return { autos: V.autos.length, nah, zus: V.z.zusammenstoss - vor.zusammenstoss, ohne: V.z.ohne_freigabe - vor.ohne_freigabe, imBild: B.z.im_bild_erzeugt - bvor.im_bild_erzeugt, runde: W.runde, uhr: W.uhr.text(), haengt: V.z.entfernt_haengt - vor.entfernt_haengt,
          leute: F ? F.leute.length : -1, gezeichnet: __leute.length, angefahren: F ? F.z.angefahren - fvor.angefahren : 0, beiRot: F ? F.z.quer_ampel_rot - fvor.quer_ampel_rot : 0 };
      }, [x, z, bl]);
      erg.push([n, r]); console.log(n, JSON.stringify(r));
      if (r.zus || r.ohne || r.imBild || r.angefahren || r.beiRot) f.push(n + ': ' + JSON.stringify(r));
      if (r.leute < 5 || r.gezeichnet < 3) f.push(n + ': kaum Fußgänger (' + r.leute + ', gezeichnet ' + r.gezeichnet + ')');
      if (r.nah < 3 && n.startsWith('Test: Verkehr')) f.push(n + ': kaum Autos in der Nähe (' + r.nah + ')');   // an Fußgänger-Stellen (Park, Fußweg) zählen Autos nicht
      await p.screenshot({ path: 'k3v_' + i + '.png' });
    }
  }
  await b.close();
  console.log(f.length ? 'VERKEHR MOTOR: FEHLER ' + JSON.stringify(f) : 'VERKEHR MOTOR: ok'); process.exit(f.length ? 1 : 0);
})();
