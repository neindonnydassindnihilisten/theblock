// THE BLOCK – Ladetest „Wagentypen im Verkehr“ B2 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-wagentypen-ab.md).
// Lädt die Datei, prüft Kern und Daten der Wagentypen und dass die Blase des Motors sie hat, springt an die beiden Sprungpunkte (Hafen am Tag, Meile in der Nacht) und rechnet über die
// Spielschleife des Motors (__schritt) je 3 echte Minuten: jeder neue Wagen der Stadt trägt ein Modell des Katalogs mit dessen Länge, keiner entsteht außerhalb seiner Zone oder Zeit
// (eigene Rechnung aus D.k3typ und den Vierteln), es fahren verschiedene Modelle, am Hafen auch lange; keine Zusammenstöße. Gegenprobe: Gamedesign-Probe (ohne Typen) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-wagentypen-welt.cjs [datei] [--gegenprobe]   → „B2 WELT: ok“ oder „B2 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const SOLL = { punkte: [['Test: Verkehr B – Wagentypen Hafen (Tag)', 12, true], ['Test: Verkehr B – Wagentypen Meile (Nacht)', 22, false]], gruppe: 'Neu zum Testen', sekunden: 180, modelle_min: 5, erzeugt_min: 15 };
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(() => ({ kern: !!(window.K3 && window.K3.Wagentypen), daten: !!(typeof D !== 'undefined' && D.k3typ), probe: !!(window.__wagentypen && window.__wagentypen()), blase: !!(window.__k3 && __k3().B && __k3().B.o.typen) }));
  if (!k.kern) f.push('Kern Wagentypen fehlt in der Datei'); if (!k.daten) f.push('D.k3typ fehlt'); if (!k.probe || !k.blase) f.push('die Blase des Motors hat keine Wagentypen');
  if (k.kern && k.blase) for (const [nm, uhr, lang] of SOLL.punkte) {
    const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, nm);
    if (!o) { f.push('Sprungpunkt fehlt: ' + nm); continue; } if (!GR.gruppeOk(o.k) || o.soll < 100) { f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + nm); continue; }
    const e = await p.evaluate(([o, S, uhr]) => {
      sprung(o.i); __kam.modus = 1; const { V, W } = __k3(); W.uhr.stelle(uhr);
      const T = D.k3typ, KAT = new Map(T.fahrzeuge.map(f => [f.id, f])), innen = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const zonen = (x, y) => { const v = D.k3v.viertel.find(q => innen(q.p, x, y)); return v ? Object.keys(T.zonen).filter(z => T.zonen[z].includes(v.n)) : []; };
      const zeit = h => h >= 20 || h < 6 ? 'nacht' : h < 8 ? 'frueh' : 'tag';
      const bekannt = new Set(V.autos.map(a => a.nr)), z0 = V.z.zusammenstoss, aus = { erzeugt: 0, ohne: 0, laenge: [], ort: [], lang: 0, modelle: {} };
      for (let s = 0; s < S.sekunden * 30; s++) { __schritt(1 / 30, 1);
        for (const a of V.autos) { if (bekannt.has(a.nr)) continue; bekannt.add(a.nr); if (a.typ) continue; aus.erzeugt++; const m = KAT.get(a.modell); if (!m) { aus.ohne++; continue; }
          aus.modelle[a.modell] = (aus.modelle[a.modell] || 0) + 1; if (Math.abs(a.l - m.laenge_m) > 1e-9) aus.laenge.push(a.modell); if (a.l > 6) aus.lang++;
          const q = V.lage(a), zn = zonen(q.x, q.y), zt = zeit(W.uhr.stunde);
          if ((m.zonen.length && !m.zonen.some(z => zn.includes(z))) || (m.zeit && m.zeit !== zt && !(m.zeit === 'tag' && zt === 'frueh'))) aus.ort.push(a.modell + ' bei ' + zn.join('/') + ' ' + zt); } }
      // Fassung 2 (Befund 21 des zweiten Prüfers B1e/B2): die Wagentypen der Seite würfeln an diesem Ort für die Klasse „groß“ Modelle der Zone (am Hafen tags), und nie außerhalb
      const TY = __wagentypen().T, ZZ = new K3.Zufall(5), sp = W.spieler, zone = uhr === 12 ? 'hafen' : 'meile'; let inZone = 0, falsch = 0;
      for (let i = 0; i < 300; i++) { const m = TY.waehle(uhr === 12 ? 'gross' : 'chef', sp.x, sp.y, { stunde: uhr, werktag: true, fenster: uhr >> 1 }, ZZ, {}); const k = m && KAT.get(m.id);
        if (k && k.zonen.includes(zone)) inZone++; if (k && k.zonen.length && !k.zonen.some(z => zonen(sp.x, sp.y).includes(z))) falsch++; }
      aus.zone = zone; aus.inZone = inZone; aus.zoneFalsch = falsch; aus.zonenHier = zonen(sp.x, sp.y).join('/');
      return Object.assign(aus, { stoss: V.z.zusammenstoss - z0, uhr: W.uhr.text() }); }, [o, SOLL, uhr]);
    const nm2 = nm.replace(/^Test: Verkehr B – /, ''), n = Object.keys(e.modelle).length;
    r.push(nm2 + ' (' + e.uhr + '): ' + e.erzeugt + ' neue Wagen, ' + n + ' Modelle, ' + e.lang + ' über 6 m: ' + Object.entries(e.modelle).sort((a, b) => b[1] - a[1]).map(x => x[1] + '× ' + x[0]).join(', '));
    if (e.erzeugt < SOLL.erzeugt_min) f.push('Fall leer: ' + nm2 + ' nur ' + e.erzeugt + ' neue Wagen'); if (e.ohne) f.push(nm2 + ': ' + e.ohne + ' Wagen ohne Modell');
    if (n < SOLL.modelle_min) f.push(nm2 + ': nur ' + n + ' Modelle'); if (e.laenge.length) f.push(nm2 + ': Länge nicht aus dem Katalog: ' + e.laenge.slice(0, 3).join(', '));
    if (e.ort.length) f.push(nm2 + ': außerhalb von Zone oder Zeit: ' + e.ort.slice(0, 3).join('; ')); if (lang && !e.lang) f.push('Fall leer: ' + nm2 + ' kein langes Modell'); if (e.stoss) f.push(nm2 + ': ' + e.stoss + ' Zusammenstöße');
    r.push('  am Punkt (Zonen ' + e.zonenHier + '): 300 Würfe ' + (uhr === 12 ? '„groß“' : '„Chef“') + ', davon Modelle der Zone „' + e.zone + '“ ' + e.inZone + ', außerhalb ihrer Zone ' + e.zoneFalsch);
    if (!e.inZone && uhr === 12) f.push(nm2 + ': am Punkt würfelt die Seite für „groß“ kein Modell der Zone Hafen'); if (e.zoneFalsch) f.push(nm2 + ': ' + e.zoneFalsch + ' Würfe außerhalb der Zone');
    await p.screenshot({ path: 'b2_welt_' + uhr + '.png' }); }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || '/home/claude/theblock/dist/der-block-karte3-probe-b.html';
  const { f, r } = await pruefe(datei); console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne Typen): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne Typen): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B2 WELT: FEHLER ' + JSON.stringify(f) : 'B2 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
