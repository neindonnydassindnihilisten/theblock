// THE BLOCK – Ladetest „Verkehrsdynamik“ B3 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-dynamik-ab.md).
// Lädt die Datei, prüft Probe-Knöpfe und Sprungpunkte, springt an den Bus-Halt und lässt dort über die Spielschleife des Motors (__schritt) Autos eine Panne haben, bis eines vorbeigefahren ist
// (Zähler des Kerns V.z.vorbei, dazu eigene Sicht: ein Wagen derselben Spur ist am Stehenden vorbei); dann am Ampel-Übergang ein Einsatzwagen, bis Wagen vor ihm rechts ran fahren. Keine Zusammenstöße,
// keine Fehler der Seite. Gegenprobe: die Gamedesign-Probe (ohne B3) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-dynamik-welt.cjs [datei] [--gegenprobe]   → „B3 WELT: ok“ oder „B3 WELT: FEHLER …“
const { chromium } = require('playwright');
const SOLL = { halt: 'Test: Verkehr B – Autos fahren am haltenden Bus vorbei', stau: 'Test: Verkehr B – Stau an der Ampel löst sich, Einsatzwagen', gruppe: 'Neu zum Testen',
  versuche: 8, panne_s: 40, einsatz_s: 45 };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(() => ({ probe: !!(window.__dynamik && window.__dynamik()), kern: !!(window.__k3 && __k3().V && typeof __k3().V.vorbeiSchritt === 'function') }));
  if (!k.probe) f.push('Probe Verkehrsdynamik (Knöpfe) fehlt'); if (!k.kern) f.push('der Verkehr des Motors hat kein Vorbeifahren (Kern B3 fehlt)');
  const ort = async n => { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (o.k !== SOLL.gruppe || o.soll < 100) { f.push('Sprungpunkt nicht in „' + SOLL.gruppe + '“ oder ohne Text: ' + n); return null; } return o; };
  const oh = await ort(SOLL.halt), os_ = await ort(SOLL.stau);
  if (k.probe && k.kern && oh) {
    const e = await p.evaluate(([o, S]) => { sprung(o.i); __kam.modus = 1; const { V } = __k3(), Y = __dynamik(), z0 = V.z.zusammenstoss, v0 = V.z.vorbei || 0; let eigen = 0, pannen = 0;
      for (let s = 0; s < 20 * 30; s++) __schritt(1 / 30, 1);
      for (let n = 0; n < S.versuche && !eigen; n++) { const x = Y.panne(); if (!x) { for (let s = 0; s < 5 * 30; s++) __schritt(1 / 30, 1); continue; } pannen++;
        const seg = x.seg, hinter = new Set(V.seg.get(seg).autos.filter(a => a.d < x.d).map(a => a.nr));
        for (let s = 0; s < S.panne_s * 30 && !eigen; s++) { __schritt(1 / 30, 1); if (s % 15) continue; for (const a of V.seg.get(seg).autos) if (hinter.has(a.nr) && a.d - a.l > x.d + 0.5) eigen++; } }
      return { pannen, vorbei: (V.z.vorbei || 0) - v0, eigen, stoss: V.z.zusammenstoss - z0 }; }, [oh, SOLL]);
    r.push('Bus-Halt: ' + e.pannen + ' Pannen, vorbeigefahren (Kern) ' + e.vorbei + ', eigene Sicht ' + e.eigen + ', Zusammenstöße ' + e.stoss);
    if (!e.pannen) f.push('Fall leer: kein Auto vor dir für eine Panne'); else if (!e.eigen || !e.vorbei) f.push('an der Panne fuhr in ' + e.pannen + ' Versuchen keiner vorbei (Kern ' + e.vorbei + ', eigene Sicht ' + e.eigen + ')');
    if (e.stoss) f.push('Bus-Halt: ' + e.stoss + ' Zusammenstöße');
    await p.screenshot({ path: 'b3_welt_halt.png' }); }
  if (k.probe && k.kern && os_) {
    const e = await p.evaluate(([o, S]) => { sprung(o.i); __kam.modus = 1; const { V } = __k3(), Y = __dynamik(), z0 = V.z.zusammenstoss; let platz = 0, einsaetze = 0, links = 0;
      for (let s = 0; s < 20 * 30; s++) __schritt(1 / 30, 1);
      for (let n = 0; n < S.versuche && !platz; n++) { const x = Y.einsatz(); if (!x) { for (let s = 0; s < 5 * 30; s++) __schritt(1 / 30, 1); continue; } einsaetze++;
        for (let s = 0; s < S.einsatz_s * 30 && !platz; s++) { __schritt(1 / 30, 1); platz = Math.max(platz, V.autos.filter(a => a.platz && a.platz.wegen === x).length); if (x.links > 0) links++; } x.einsatz = false; }
      return { einsaetze, platz, links, stoss: V.z.zusammenstoss - z0, rot: V.z.einsatz_rot || 0 }; }, [os_, SOLL]);
    r.push('Ampel: ' + e.einsaetze + ' Einsatzwagen, rechts ran ' + e.platz + ' Wagen, Einsatz bei Rot ' + e.rot + ', Zusammenstöße ' + e.stoss);
    if (!e.einsaetze) f.push('Fall leer: kein Auto hinter dir für den Einsatzwagen'); else if (!e.platz) f.push('vor dem Einsatzwagen fuhr in ' + e.einsaetze + ' Versuchen keiner rechts ran');
    if (e.stoss) f.push('Ampel: ' + e.stoss + ' Zusammenstöße');
    await p.screenshot({ path: 'b3_welt_ampel.png' }); }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei); console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B3): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B3): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B3 WELT: FEHLER ' + JSON.stringify(f) : 'B3 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
