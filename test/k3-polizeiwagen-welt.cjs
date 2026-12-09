// THE BLOCK – Ladetest „Polizei als Autos im Verkehr“ B5 in der Probe-Spieldatei der Spur B (Ausbau-Lauf B 7, 29.11.2026, Auftrag 2026-11-29-0112-ausbau-b; Bauzettel docs/plan/bauzettel-polizeiwagen-ab.md).
// Lädt die Datei, prüft Kern, System der Welt, Knöpfe und Sprungpunkte. Am Bahnhof setzt der Knopf eine Streife 180 m hinter die Figur: sie bekommt außer Sicht einen Wagen im Verkehr (Motor-Sicht),
// nach dem Umdrehen wird der Balken gezeichnet und keine Marke mehr für sie; am Markt meldet der Knopf einen Unfall – eine Streife fährt hin; „Fahndung hier“ gibt eine Fahndung.
// Probelauf der Seite = Node auf denselben Daten (Prüfsumme). Keine Fehler der Seite. Gegenprobe: die Probe ohne B5 (Stand vor Lauf 7) bzw. die Gamedesign-Probe muss rot sein.
// Aufruf (aus einem Arbeitsordner): node /home/claude/theblock/test/k3-polizeiwagen-welt.cjs [datei] [--gegenprobe]   → „B5 WELT: ok“ oder „B5 WELT: FEHLER …“
const { chromium } = require('playwright');
const GR = require('./k3-gruppe.cjs').art(process.argv.slice(2).find(a => a.endsWith('.html')) || '');   // M0: Gruppen-Erwartung (Probe der Spur oder Hauptfassung), test/k3-gruppe.cjs
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const SOLL = { bahnhof: 'Test: Verkehr B – Streife im Verkehr (Bahnhof)', markt: 'Test: Verkehr B – Polizei kommt zum Unfall (Markt)', fest: 'Test: Verkehr B – Festnahme mit Streifenwagen', gruppe: 'Neu zum Testen',
  knoepfe: ['Unfall hier melden', 'Fahndung hier', 'Streife 180 m hinter dich', 'Zettel Polizeiwagen'], wagen_s: 3, unfall_s: 1 };
function nodeProbe(datei, ort) {
  const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DS = null;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; } if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DS = s.slice(i, j + 1); break; } } }
  const D = JSON.parse(DS), d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = D[x];
  const L = n => require(path.join(ROOT, 'src/k3', n + '.js'));
  const M = { K3: L('fundament'), G3: L('geld'), W3: L('wirtschaft'), LW: L('lieferwagen'), B3: L('betriebe'), V3: L('verkehr'), FU: L('fuss'), L3: L('leute'), N3: L('npc'), M2: L('npc2'), P3: L('polizei'), P2: L('polizei2'),
    OE: L('oepnv'), MF: L('mitfahren'), TX: L('taxi'), SB: L('strassenbahn'), WT: L('wagentypen'), VL: L('verkehrsleute'), PW: L('polizeiwagen') };
  return M.PW.probelauf(L('gesamt'), M, d, ort);
}
async function pruefe(datei) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const f = [], r = [];
  const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => f.push(e.message)); p.on('console', m => { if (m.type() === 'error') f.push('console: ' + m.text()); });
  await p.goto('file://' + datei + '?uhr=12');
  try { await p.waitForFunction('window.__fertig||window.__fehler', null, { timeout: 180000 }); } catch (e) { f.push('lädt nicht in 180 s'); }
  const k = await p.evaluate(S => { const v = window.__polizeiwagen && window.__polizeiwagen(); const tx = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].map(x => x.textContent);
    return { probe: !!v, kern: !!(window.K3 && window.K3.Polizeiwagen3), system: !!(v && v.W.systeme.some(e => e.name === 'polizeiwagen' && e.stufe === 'folgen')), knoepfe: S.knoepfe.filter(n => tx.some(t => t.startsWith(n))).length }; }, SOLL);
  if (!k.kern) f.push('Kern Polizeiwagen fehlt'); if (!k.probe) f.push('Probe Polizeiwagen fehlt'); if (!k.system) f.push('kein System „polizeiwagen“ in „folgen“'); if (k.knoepfe !== SOLL.knoepfe.length) f.push('Knöpfe fehlen (' + k.knoepfe + ' von ' + SOLL.knoepfe.length + ')');
  const ort = async n => { const o = await p.evaluate(n => { const i = D.orte.findIndex(q => q.n === n); return i < 0 ? null : { i, k: D.orte[i].k, soll: (D.orte[i].soll || '').length, x: D.orte[i].x, z: D.orte[i].z, blick: D.orte[i].blick }; }, n);
    if (!o) f.push('Sprungpunkt fehlt: ' + n); else if (!GR.gruppeOk(o.k) || o.soll < 100) { f.push('Sprungpunkt nicht in ' + GR.name + ' oder ohne Text: ' + n); return null; } return o; };
  const ob = await ort(SOLL.bahnhof), om = await ort(SOLL.markt), of = await ort(SOLL.fest);
  const klick = n => p.evaluate(n => { const x = [...document.querySelectorAll('#devknoepfe button, #uiFenster .ui-inhalt button')].find(e => e.textContent.startsWith(n)); if (x) x.click(); return !!x; }, n);
  if (k.probe && ob) {
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); }, ob);
    await klick('Streife 180 m hinter dich');
    const e = await p.evaluate(S => { for (let s = 0; s < S.wagen_s * 30; s++) __schritt(1 / 30, 1); const { PW, P, V, W } = __polizeiwagen(), m = (__polizeiwagen().meldung() || '').split(' ')[0], u = P.einheiten.find(x => x.id === m);
      const W_ = u && PW.hat(u), a = W_ ? W_.a : null, sp = W.spieler; let blick = null; if (a) { const k = V.koerper(a); blick = V.imBlick(a, q => k3sicht(q, sp)); }
      return { u: m, wagen: !!a, nr: a ? a.nr : null, ab: a ? Math.hypot(V.koerper(a).x - sp.x, V.koerper(a).y - sp.y) : null, blick, erschienen: PW.z.erschienen }; }, SOLL);
    r.push('Bahnhof, „Streife 180 m hinter dich“: ' + e.u + (e.wagen ? ' hat einen Wagen (' + e.ab.toFixed(0) + ' m, ' + (e.blick ? 'im Blick!' : 'außer Sicht') + ')' : ' ohne Wagen'));
    if (!e.wagen) f.push('Fall leer: nach dem Knopf kein Polizeiwagen'); else if (e.blick) f.push('Polizeiwagen erscheint im Blick');
    if (e.wagen) { // umdrehen, ein Bild zeichnen: Balken da, keine Marke für diese Einheit
      await p.evaluate(() => { const { V, W } = __polizeiwagen(), a = V.autos.find(x => x.typ === 'polizei'); const k = V.koerper(a), sp = W.spieler; __sp.b = 0; W.spieler.blick = Math.atan2(k.y - sp.y, k.x - sp.x); __kam.modus = 1; });
      await p.waitForTimeout(1500); const z = await p.evaluate(() => { const v = __polizeiwagen(); return { balken: v.balken(), marken: v.marken(), einheiten: v.P.einheiten.length }; });
      r.push('gezeichnet: Balken ' + z.balken + ', Marken ' + z.marken + ' von ' + z.einheiten + ' Einheiten'); if (!z.balken) f.push('Balken des Polizeiwagens wird nicht gezeichnet'); if (z.marken >= z.einheiten) f.push('Marke auch für die Einheit mit Wagen');
      await p.screenshot({ path: 'b5_welt_bahnhof.png' }); }
  }
  if (k.probe && om) {
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); }, om); await klick('Unfall hier melden');
    const e = await p.evaluate(S => { for (let s = 0; s < S.unfall_s * 30; s++) __schritt(1 / 30, 1); const { PW, P } = __polizeiwagen(); return { unfall: P.einheiten.filter(u => u.zustand === 'unfall').map(u => u.id), meld: PW.z.unfall_meldungen }; }, SOLL);
    r.push('Markt, „Unfall hier melden“: Meldungen ' + e.meld + ', zum Unfall: ' + (e.unfall.join(', ') || 'keine')); if (!e.unfall.length) f.push('nach der Unfall-Meldung fährt keine Streife');
  }
  if (k.probe && of) {
    await p.evaluate(o => { sprung(o.i); __kam.modus = 1; for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); }, of); await klick('Fahndung hier');
    const e = await p.evaluate(() => { for (let s = 0; s < 30; s++) __schritt(1 / 30, 1); const { P } = __polizeiwagen(); return { stufe: P.fahndung.stufe, einsatz: P.einheiten.filter(u => u.zustand === 'einsatz').length }; });
    r.push('„Fahndung hier“: Stufe ' + e.stufe + ', im Einsatz ' + e.einsatz); if (!e.stufe) f.push('„Fahndung hier“ gibt keine Fahndung');
    // Probelauf: Seite = Node
    const pl = await p.evaluate(o => { const K = window.K3, M = { K3: K, G3: K.Geld3, W3: K.Wirtschaft3, LW: K.Lieferwagen3, B3: K.Betriebe3, V3: K.Verkehr3, FU: { Fuss: K.Fuss }, L3: K.Leute3, N3: K.Npc3, M2: K.Npc23, P3: K.Polizei3, P2: K.Polizei2K3,
      OE: K.Oepnv3, MF: K.Mitfahren3, TX: K.Taxi3, SB: K.Strassenbahn3, WT: { Wagentypen: K.Wagentypen }, VL: K.Verkehrsleute3, PW: K.Polizeiwagen3 }; const d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = JSON.parse(JSON.stringify(D[x]));
      return K.Polizeiwagen3.probelauf(K.Gesamt3, M, d, { x: o.x, y: o.z, blick: o.blick }); }, of);
    const pn = nodeProbe(datei, { x: of.x, y: of.z, blick: of.blick });
    r.push('Probelauf: Seite ' + pl.summe + ' (Wagen ' + pl.wagen + ', Stufe ' + pl.stufe + '), Node ' + pn.summe + ' (Wagen ' + pn.wagen + ')'); if (pl.summe !== pn.summe) f.push('Probelauf: Seite ≠ Node'); if (!pl.wagen) f.push('Fall leer: im Probelauf kein Polizeiwagen');
  }
  await b.close(); return { f, r };
}
(async () => {
  const av = process.argv.slice(2), gegen = av.includes('--gegenprobe'), datei = av.find(a => !a.startsWith('--')) || path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
  let erg; try { erg = await pruefe(datei); } catch (e) { erg = { f: ['Abbruch: ' + e.message], r: [] }; } const { f, r } = erg;
  console.log('Datei: ' + datei.split('/').pop()); for (const x of r) console.log('  ' + x);
  if (gegen) { console.log(f.length ? 'Gegenprobe (ohne B5): rot – richtig: ' + f.slice(0, 3).join(' · ') : 'Gegenprobe (ohne B5): GRÜN – FEHLER'); process.exit(f.length ? 0 : 1); }
  console.log(f.length ? 'B5 WELT: FEHLER ' + JSON.stringify(f) : 'B5 WELT: ok'); process.exit(f.length ? 1 : 0);
})();
