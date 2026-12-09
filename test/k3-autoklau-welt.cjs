// THE BLOCK – Ladetest „Autos klauen“ B6 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md).
// Lädt die Datei, prüft Kern, Systeme der Welt, Arten in NPC I, Knöpfe und Sprungpunkte. Am Bahnhof: Taste F neben einem geparkten Auto → nach 3 s sitzt die Figur in einem neuen Wagen des Motors
// an der Stelle des Platzes; dann neben einem stehenden Wagen des Verkehrs → nach 1,5 s ist er aus dem Verkehr, der Fahrer ist Melder der Polizei; „Anzeige jetzt“ und „Streife 25 m neben dich“
// → Fahndung. Probelauf der Seite = Node auf denselben Daten (Prüfsumme). Keine Fehler der Seite. Gegenprobe: eine Probe ohne B6 (Gamedesign-Probe) muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-autoklau-welt.cjs [datei] [--gegenprobe]   → „B6 WELT: ok“ oder „B6 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const SOLL = { orte: ['Test: Verkehr B – Auto aufbrechen (Bahnhof)', 'Test: Verkehr B – Fahrer herausziehen (Ampel Bahnhof)', 'Test: Verkehr B – gesuchtes Auto (Sachfahndung)'], gruppe: 'Neu zum Testen',
  knoepfe: ['Anzeige jetzt', 'Streife 25 m neben dich', 'Zettel Autos klauen'], arten: { auto_aufbruch: 'verbrechen', auto_raub: 'verbrechen', auto_alarm: 'laerm' }, aufbruch_s: 3, raus_s: 1.5, lage_m: 0.1 };
function nodeProbe(datei) {
  const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DS = null;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DS = s.slice(i, j + 1); break; } } }
  const D = JSON.parse(DS), d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = D[x];
  const L = n => require(path.join(ROOT, 'src/k3', n + '.js'));
  const M = { K3: L('fundament'), G3: L('geld'), W3: L('wirtschaft'), LW: L('lieferwagen'), B3: L('betriebe'), V3: L('verkehr'), FU: L('fuss'), L3: L('leute'), N3: L('npc'), M2: L('npc2'), P3: L('polizei'), P2: L('polizei2'),
    OE: L('oepnv'), MF: L('mitfahren'), TX: L('taxi'), SB: L('strassenbahn'), WT: L('wagentypen'), VL: L('verkehrsleute'), PW: L('polizeiwagen'), AK: L('autoklau') };
  return M.AK.probelauf(L('gesamt'), M, d);
}
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(S => { const v = window.__autoklau && window.__autoklau(); const tx = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].map(x => x.textContent), A = window.K3 && window.K3.Npc3 && window.K3.Npc3.ARTEN;
    return { probe: !!v, kern: !!(window.K3 && window.K3.Autoklau3), system: !!(v && v.W.systeme.some(e => e.name === 'autoklau' && e.stufe === 'folgen')), vor: !!(v && v.W.systeme.some(e => e.name === 'autoklau_vor' && e.stufe === 'stadt')),
      arten: A ? Object.keys(S.arten).filter(a => A[a] && A[a].klasse === S.arten[a]).length : 0, knoepfe: S.knoepfe.filter(n => tx.some(t => t.startsWith(n))).length }; }, SOLL);
  if (!k.kern) f.push('Kern Autoklau fehlt'); if (!k.probe) f.push('Probe Autoklau fehlt'); if (!k.system) f.push('kein System „autoklau“ in „folgen“'); if (!k.vor) f.push('kein Helfer „autoklau_vor“ in „stadt“');
  if (k.arten !== Object.keys(SOLL.arten).length) f.push('Arten in NPC I fehlen oder falsche Klasse (' + k.arten + ' von ' + Object.keys(SOLL.arten).length + ')'); if (k.knoepfe !== SOLL.knoepfe.length) f.push('Knöpfe fehlen (' + k.knoepfe + ' von ' + SOLL.knoepfe.length + ')');
  const orte = []; for (const n of SOLL.orte) { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (!GR.gruppeOk(o.k) || o.soll < 100) f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + n); else orte.push(o); }
  const taste = () => p.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', key: 'f' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF', key: 'f' })); });
  const klick = n => p.evaluate(n => { const x = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(e => e.textContent.startsWith(n)); if (x) x.click(); return !!x; }, n);
  if (k.probe && orte.length === SOLL.orte.length) {
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); }, orte[0]);
    // (1) geparkt: neben den nächsten belegten Platz (Gehwegseite: weg von der Spur), F
    const a = await p.evaluate(() => { const { V, W } = __autoklau(), sp = __sp; let best = null, bd = Infinity;
      for (const q of D.k3v.netz.parken) { if (V.belegt.get(q.id) !== 'fest') continue; const d = Math.hypot(q.x - sp.x, q.y - sp.z); if (d < bd) { bd = d; best = q; } }
      const P = D.k3v.netz.richtungen[best.richtung].spuren[0].p; let mx = 0, my = 0, md = Infinity; for (const c of P) { const d = Math.hypot(c[0] - best.x, c[1] - best.y); if (d < md) { md = d; mx = c[0]; my = c[1]; } }
      const n = Math.hypot(best.x - mx, best.y - my) || 1; sp.x = best.x + (best.x - mx) / n * 1.85; sp.z = best.y + (best.y - my) / n * 1.85; for (let s = 0; s < 2; s++) __schritt(1 / 30, 1);
      for (const c of karren) if (Math.hypot(c.x - sp.x, c.z - sp.z) < 3.4) return { platz: best.id, motor: true }; return { platz: best.id, x: best.x, y: best.y, ab: bd }; });
    if (a.motor) f.push('Fall leer: ein Wagen des Motors steht am Platz'); else {
      await taste(); const e = await p.evaluate(S => { const v = __autoklau(), r0 = v.AK.runde; for (let s = 0; s < (S.aufbruch_s + 0.2) * 30; s++) __schritt(1 / 30, 1);
        const c = typeof imAuto !== 'undefined' ? imAuto : null; return { geklaut: v.AK.z.geklaut, aufbrueche: v.AK.z.aufbrueche, drin: !!c, neu: !!(c && c.n === '[geklaut]'), x: c ? c.x : null, z: c ? c.z : null, n: karren.length }; }, SOLL);
      const d = e.drin ? Math.hypot(e.x - a.x, e.z - a.y) : null;
      r.push('geparkt (' + a.platz + ', ' + a.ab.toFixed(0) + ' m vom Sprungpunkt): ' + (e.neu ? 'im neuen Wagen ' + d.toFixed(2) + ' m vom Platz' : 'nicht drin') + ', Aufbrüche ' + e.aufbrueche);
      if (!e.neu) f.push('nach F und 3 s nicht im geklauten Wagen'); else if (d > SOLL.lage_m) f.push('geklauter Wagen ' + d.toFixed(2) + ' m neben dem Platz');
      await p.screenshot({ path: 'b6_welt_aufbruch.png' }); }
    // (2) Verkehr: aussteigen (wie der Motor: imAuto frei), neben einen stehenden Wagen des Zufallsverkehrs, F
    const g = await p.evaluate(() => { const { V, AK } = __autoklau(), sp = __sp; imAuto = null; let c = null;
      for (let s = 0; s < 40 * 30 && !c; s++) { if (s % 15 === 0) c = V.autos.filter(a => AK.klaubar(a) && Math.abs(a.v) < 0.3 && Math.hypot(V.koerper(a).x - sp.x, V.koerper(a).y - sp.z) < 150).sort((x, y) => x.nr - y.nr)[0] || null; if (!c) __schritt(1 / 30, 1); }
      if (!c) return null; const q = V.koerper(c), nah = (x, y) => { let m = Infinity; for (const z of D.k3v.netz.parken) if (V.belegt.get(z.id) === 'fest' && Math.hypot(z.x - x, z.y - y) < m) m = Math.hypot(z.x - x, z.y - y); return m; };
      const L = [1, -1].map(l => ({ x: q.x - Math.sin(q.a) * l * 1.85, y: q.y + Math.cos(q.a) * l * 1.85 })).sort((u, w) => nah(w.x, w.y) - nah(u.x, u.y))[0]; sp.x = L.x; sp.z = L.y; __schritt(1 / 30, 1); return { nr: c.nr }; });
    if (!g) f.push('Fall leer: kein stehender Wagen bis 150 m in 40 s'); else {
      await taste(); const e = await p.evaluate(S => { const v = __autoklau(); for (let s = 0; s < (S.raus_s + 0.2) * 30; s++) __schritt(1 / 30, 1);
        const ev = v.W.ereignisse, c = typeof imAuto !== 'undefined' ? imAuto : null, w = v.AK.wagen[v.AK.wagen.length - 1], P = __polizei().P;
        return { geklaut: v.AK.z.geklaut, im: !!(c && w && w.k === c), herkunft: w ? w.herkunft : null, imVerkehr: v.V.autos.some(a => a.nr === w.nr && w.herkunft === 'verkehr'), melder: P.melder.size, raube: v.AK.z.raube, wie: v.AK.z.fahrer_melden ? 'melden' : v.AK.z.fahrer_fliehen ? 'fliehen' : v.AK.z.fahrer_fern ? 'fern' : '?' }; }, SOLL);
      r.push('Verkehr (Wagen ' + g.nr + '): ' + (e.im ? 'im Wagen (' + e.herkunft + ')' : 'nicht drin') + ', noch im Verkehr: ' + e.imVerkehr + ', Fahrer: ' + e.wie + ', Melder der Polizei ' + e.melder);
      if (!e.im || e.herkunft !== 'verkehr') f.push('nach F und 1,5 s nicht im Wagen aus dem Verkehr'); if (e.imVerkehr) f.push('geklauter Wagen noch im Verkehr'); if (e.wie === 'melden' && !e.melder) f.push('Fahrer meldet, ist aber kein Melder der Polizei'); if (e.wie === '?') f.push('kein Fahrer nach dem Herausziehen');
      // (3) Sachfahndung über die Knöpfe
      await klick('Anzeige jetzt'); await p.evaluate(() => { for (let s = 0; s < 15; s++) __schritt(1 / 30, 1); }); await klick('Streife 25 m neben dich');
      const h = await p.evaluate(() => { for (let s = 0; s < 45; s++) __schritt(1 / 30, 1); const v = __autoklau(), P = __polizei().P; return { gesucht: v.AK.wagen.filter(w => w.gesucht).length, stufe: P.fahndung.stufe, erkannt: v.AK.z.erkannt, auto: P.fahndung.beschreibung && P.fahndung.beschreibung.auto, mk: P.merkmale().auto, meldung: v.meldung() }; });
      r.push('Sachfahndung: gesucht ' + h.gesucht + ', erkannt ' + h.erkannt + ', Stufe ' + h.stufe + ', Beschreibung ' + h.auto + ' (du: ' + h.mk + ')');
      if (!h.gesucht) f.push('„Anzeige jetzt“: kein Wagen gesucht'); if (!h.stufe) f.push('Streife 25 m neben dir erkennt den gesuchten Wagen nicht'); else if (h.auto !== h.mk) f.push('Beschreibung ohne das Auto');
    }
    // Probelauf: Seite = Node
    const pl = await p.evaluate(() => { const K = window.K3, M = { K3: K, G3: K.Geld3, W3: K.Wirtschaft3, LW: K.Lieferwagen3, B3: K.Betriebe3, V3: K.Verkehr3, FU: { Fuss: K.Fuss }, L3: K.Leute3, N3: K.Npc3, M2: K.Npc23, P3: K.Polizei3, P2: K.Polizei2K3,
      OE: K.Oepnv3, MF: K.Mitfahren3, TX: K.Taxi3, SB: K.Strassenbahn3, WT: { Wagentypen: K.Wagentypen }, VL: K.Verkehrsleute3, PW: K.Polizeiwagen3, AK: K.Autoklau3 }; const d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = JSON.parse(JSON.stringify(D[x]));
      return K.Autoklau3.probelauf(K.Gesamt3, M, d); });
    const pn = nodeProbe(datei);
    r.push('Probelauf: Seite ' + pl.summe + ' (geklaut ' + pl.geklaut + ', ' + pl.platz + '), Node ' + pn.summe + ' (geklaut ' + pn.geklaut + ')'); if (pl.summe !== pn.summe) f.push('Probelauf: Seite ≠ Node'); if (!pl.geklaut) f.push('Fall leer: im Probelauf nichts geklaut');
  }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
  let erg; try { erg = await pruefe(datei); } catch (e) { erg = { f: ['Abbruch: ' + e.message], r: [] }; } const { f, r } = erg;
  console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B6): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B6): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B6 WELT: FEHLER ' + JSON.stringify(f) : 'B6 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
