// THE BLOCK – Welttest Bausystem in der Spieldatei (Strang M, Paket K3b; Auftrag 2026-12-10-0019-k3b; Bauzettel docs/plan/bauzettel-bauen-mh.md Abschnitt 8).
// Vor dem Einbau geschrieben (Regel 14; Ausgangswert auf der Hauptfassung vor K3b). Aufruf aus einem Arbeitsordner:
//   node --max-old-space-size=6000 /home/claude/theblock/test/k3-bauen-welt.cjs <datei> [--gegenprobe=<art>]
//  BW0 lädt ohne Seitenfehler; Bau-Kern in der Welt der Seite als letztes System nach dem Growhaus (wie gesamt_c.js in Node); D.bau = art/karte3/bauplaetze.json
//  BW1 Bauplatz: Sprungpunkt am Bauplatz B1 (Bau.platz_hier), Baustoff auf dem Hof; Auswahl „Bau anfangen“ = Katalog des Kerns; Tafel zeigt Platz und Baustoff wie der Kern; anfangen wirkt im Kern
//  BW2 Körper: gezeichnet wird genau jeder Platz mit Baustelle oder mit einer Stufe über dem, was die Karte schon trägt; Stand und Höhe folgen Baugrube → Rohbau → fertig; arbeiten = Uhr +2 h
//  BW3 Baumarkt: Sprungpunkt am offenen Baumarkt mit Geld; Auswahl „liefern lassen“ = Mengen 1 … Platz auf dem Hof; bestellen = Kasse + (n · 10 DM + 25 DM), Lieferung in 24 h
//  BW4 Amt: Sprungpunkt am offenen Amt mit Geld und Brief; schmieren = 300 DM an person:amt, schmier_bis = jetzt + 30 Tage
//  BW5 Zeit: Schlafen am Bett bis über die Fristen – Lieferung liegt auf dem Hof (nicht vorher), der Besuch des Amts ist abgewendet
//  BW6 Speichern am Bett → Seite trägt den Bau; Laden (Neuladen) → Plätze, Baustoff, Amt wieder da; Seite ohne Bau lädt frisch
//  BW7 Sprungpunkte „Test: Bauen – …“ in „Neu zum Testen“
// Soll aus Kernen und Daten (Bau, G, Wi, Ba, D.k3w.laeden, art/karte3/bauplaetze.json, D.orte), nie aus der Schicht (LM14, LM28). --gegenprobe=<art> öffnet mit ?bauGegenprobe=<art>.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { letztes: 'BW0', varianten: 'BW1', tafel: 'BW1', zeichnen: 'BW2', stufe: 'BW2', menge: 'BW3', seite: 'BW6', laden: 'BW6' };
if (!datei) { console.log('Aufruf: node k3-bauen-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const BP = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/bauplaetze.json'), 'utf8'));
const PRUEF = ['BW0', 'BW1', 'BW2', 'BW3', 'BW4', 'BW5', 'BW6', 'BW7'];
const SPRUNG = { platz: 'Test: Bauen – Bauplatz (anfangen und arbeiten)', markt: 'Test: Bauen – Baustoff im Baumarkt', amt: 'Test: Bauen – Amt (Brief und Schmieren)' };
const BETT = 'Test: Kesselhaus – Bett (Schlafen, Speichern)';
// Soll aus dem Bauzettel (Abschnitt 5, W-K3-2/3/7) – nicht aus dem Kern
const SOLL = { mat_pf: 1000, liefer_pf: 2500, liefer_s: 24 * 3600, schmier_pf: 30000, schmier_s: 30 * 86400, arbeit_s: 2 * 3600, hof_max: 200, stellplatz1: { mat: 6, h: 4 } };
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const J = x => JSON.stringify(x);
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync(process.env.BELEG ? path.resolve(process.env.BELEG) : 'bauen-welt.txt', beleg.join('\n') + '\n');
}
const warte = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('=== Welttest Bausystem (test/k3-bauen-welt.cjs) · ' + path.basename(datei) + ' · sha1 ' + sha + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const url = 'file://' + path.resolve(datei) + '?uhr=9&menue=1' + (GEGEN ? '&bauGegenprobe=' + GEGEN : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true || window.__fehler, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const sprung = n => ev(n => { const i = D.orte.findIndex(o => o.n === n); if (i < 0) return false; window.sprung(i); return true; }, n);
  const angebote = () => ev(() => window.__aktionen().alle().map(x => x.h));
  const tue = (h, arg) => ev(([h, arg]) => { const a = window.__aktionen(), x = a.alle().find(q => q.h === h); return a.tue(h, arg === undefined ? null : { arg }, x ? x.ziel : null); }, [h, arg]);
  const varianten = h => ev(h => (window.__aktionen().varianten(h) || []).map(v => v.arg), h);
  const schritte = async (n = 4) => { const u0 = await ev(() => window.__aktionen().T.W.runde); for (let i = 0; i < 60; i++) { await warte(500); const u = await ev(() => window.__aktionen().T.W.runde); if (u - u0 >= n) return; } };
  // Lage aus dem Kern (Soll), nicht aus der Schicht
  const bau = () => ev(() => { const T = window.__aktionen().T, B = T.Bau; if (!B) return null;
    const b = T.G.stand('sp:bar'); return { hier: B.platz_hier(), plaetze: B.plaetze(), material: B.material, lieferungen: B.lieferungen.map(l => Object.assign({}, l)), amt: B.amt.map(A => Object.assign({}, A)),
      schmier_bis: B.schmier_bis, uhr: T.W.uhr.t, bar: b.s + b.w, z: Object.assign({}, B.z) }; });
  const tafel = () => ev(() => { const e = document.getElementById('bauTafel'); if (!e || getComputedStyle(e).display === 'none') return null; return { text: e.innerText, platz: e.dataset.platz || null, material: e.dataset.material || null }; });
  const gez = () => ev(() => (window.__bauSchicht && window.__bauSchicht.gezeichnet ? window.__bauSchicht.gezeichnet() : null));
  // Soll der Körper: jeder Platz mit Baustelle oder mit Stufe über der Belegung der Karte (art/karte3/bauplaetze.json „belegt“)
  const sollKoerper = P => P.filter(p => { const b = BP.bauplaetze.find(q => q.id === p.id), s0 = b.belegt ? b.belegt.stufe : 0; return p.baustelle || p.stufe > s0; })
    .map(p => ({ id: p.id, stand: p.baustelle ? p.baustelle.stand : 'fertig', bauteil: p.baustelle ? p.baustelle.bauteil : p.bauteil })).sort((a, b) => (a.id < b.id ? -1 : 1));
  const istKoerper = G => (G || []).map(k => ({ id: k.id, stand: k.stand, bauteil: k.bauteil })).sort((a, b) => (a.id < b.id ? -1 : 1));
  try {
    await page.goto('file://' + path.resolve(datei) + '?menue=0'); await ev(() => { localStorage.removeItem('theblock-menue-seiten'); localStorage.removeItem('theblock-menue-einst'); });
    await page.goto(url); await bereit();
    await page.keyboard.press('Enter'); await warte(900);   // Hauptmenü → Spiel (ohne ?anfang: kein Ladeblatt, W-K1b-1)
    // ---------- BW0 ----------
    const l0 = await ev(() => { const a = window.__aktionen && window.__aktionen(), T = a && a.T; return { bau: !!(T && T.Bau), systeme: T ? T.W.systeme.map(e => e.name) : [], d: typeof D !== 'undefined' && D.bau ? D.bau : null }; });
    log('BW0 Bau ' + l0.bau + ' · Systeme (letzte 3) ' + J(l0.systeme.slice(-3)) + ' · D.bau ' + (l0.d ? l0.d.bauplaetze.length + ' Plätze' : 'fehlt') + ' · Fehler ' + fehler.length);
    ok('BW0', l0.bau, 'kein T.Bau in der Welt der Aktionsschicht');
    ok('BW0', l0.systeme[l0.systeme.length - 1] === 'bauen' && l0.systeme[l0.systeme.length - 2] === 'growhaus', 'Bauen nicht letztes System nach dem Growhaus: ' + J(l0.systeme.slice(-3)));
    ok('BW0', l0.d && J(l0.d.bauplaetze) === J(BP.bauplaetze) && J(l0.d.grundstueck) === J(BP.grundstueck), 'D.bau ≠ art/karte3/bauplaetze.json');
    ok('BW0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    if (!l0.bau) throw new Error('ohne Bau-Kern nichts weiter zu messen');
    // ---------- BW1 Bauplatz ----------
    const s1 = await sprung(SPRUNG.platz); await schritte(4);
    const b1 = await bau(); const v1 = await varianten('bau_anfangen'); const a1 = await angebote();
    const kat1 = await ev(() => window.__aktionen().T.Bau.katalog('B1'));
    log('BW1 Sprung ' + s1 + ' · hier ' + b1.hier + ' · Baustoff ' + b1.material + ' · Katalog ' + J(kat1.map(k => k.bauteil + k.stufe)) + ' · Auswahl ' + J(v1) + ' · Angebote ' + J(a1.filter(h => h.startsWith('bau_'))));
    ok('BW1', s1 && b1.hier === 'B1', 'Sprungpunkt fehlt oder nicht an B1: ' + s1 + ' ' + b1.hier);
    ok('BW1', b1.material >= SOLL.stellplatz1.mat, 'Sprungpunkt bringt keinen Baustoff auf den Hof: ' + b1.material);
    ok('BW1', kat1.length >= 1 && J([...v1].sort()) === J(kat1.filter(k => k.mat <= b1.material).map(k => k.bauteil).sort()), 'Auswahl „Bau anfangen“ ≠ Katalog des Kerns mit genug Baustoff: ' + J(v1));
    const v1leer = await ev(() => { const B = window.__aktionen().T.Bau, m = B.material; B.material = 0; const V = (window.__aktionen().varianten('bau_anfangen') || []).length; B.material = m; return V; });
    ok('BW1', v1leer === 0, 'ohne Baustoff trotzdem Bauteile angeboten (Kern sagt kein_material): ' + v1leer);
    ok('BW1', a1.includes('bau_anfangen') && a1.includes('bau_katalog'), 'anfangen/Katalog nicht angeboten: ' + J(a1.filter(h => h.startsWith('bau_'))));
    await warte(800); const t1 = await tafel();
    log('BW1 Tafel ' + J(t1));
    ok('BW1', t1 && t1.platz === 'B1' && Number(t1.material) === b1.material && t1.text.includes(String(b1.material)), 'Tafel zeigt nicht Platz und Baustoff wie der Kern: ' + J(t1));
    const r1 = await tue('bau_anfangen', 'stellplatz'); await schritte(2); const b1b = await bau(); const P1 = b1b.plaetze.find(p => p.id === 'B1');
    log('BW1 anfangen ' + J(r1) + ' · B1 ' + J(P1) + ' · Baustoff ' + b1.material + ' → ' + b1b.material);
    ok('BW1', r1 && r1.ok && P1.baustelle && P1.baustelle.bauteil === 'stellplatz' && P1.baustelle.stand === 'baugrube' && b1.material - b1b.material === SOLL.stellplatz1.mat, 'Anfangen wirkt nicht im Kern: ' + J([r1, P1]));
    // ---------- BW2 Körper ----------
    await warte(800); const g2a = await gez();
    log('BW2 gezeichnet (Baugrube) ' + J(g2a) + ' · Soll ' + J(sollKoerper(b1b.plaetze)));
    ok('BW2', g2a && J(istKoerper(g2a)) === J(sollKoerper(b1b.plaetze)), 'Körper ≠ Plätze mit Baustelle oder neuer Stufe (Baugrube): ' + J(istKoerper(g2a)));
    const u0 = (await bau()).uhr; const r2 = await tue('bau_arbeiten'); await schritte(2); const b2 = await bau(); const P2 = b2.plaetze.find(p => p.id === 'B1');
    await warte(800); const g2b = await gez();
    log('BW2 arbeiten ' + J(r2 && { ok: r2.ok, grund: r2.grund }) + ' · Uhr +' + Math.round(b2.uhr - u0) + ' s · B1 ' + J(P2 && P2.baustelle) + ' · gezeichnet ' + J(g2b));
    ok('BW2', r2 && r2.ok && b2.uhr - u0 >= SOLL.arbeit_s && b2.uhr - u0 <= SOLL.arbeit_s + 600, 'arbeiten ≠ Uhr +2 h: ' + J(r2) + ' ' + (b2.uhr - u0));
    ok('BW2', P2.baustelle && P2.baustelle.stand === 'rohbau' && g2b && J(istKoerper(g2b)) === J(sollKoerper(b2.plaetze)), 'Rohbau nicht als Körper: ' + J([P2.baustelle, istKoerper(g2b)]));
    const hA = g2a && (g2a.find(k => k.id === 'B1') || {}).hoehe, hB = g2b && (g2b.find(k => k.id === 'B1') || {}).hoehe;
    const r2b = await tue('bau_arbeiten'); await schritte(2); const b2c = await bau(); const P2c = b2c.plaetze.find(p => p.id === 'B1'); await warte(800); const g2c = await gez();
    const hC = g2c && (g2c.find(k => k.id === 'B1') || {}).hoehe;
    log('BW2 arbeiten ' + J(r2b && { ok: r2b.ok, grund: r2b.grund }) + ' · B1 ' + J({ bauteil: P2c.bauteil, stufe: P2c.stufe, baustelle: P2c.baustelle }) + ' · gezeichnet ' + J(g2c) + ' · Höhen ' + J([hA, hB, hC]));
    ok('BW2', P2c.stufe === 1 && !P2c.baustelle && g2c && J(istKoerper(g2c)) === J(sollKoerper(b2c.plaetze)), 'fertige Stufe nicht als Körper: ' + J([P2c, istKoerper(g2c)]));
    ok('BW2', typeof hA === 'number' && typeof hB === 'number' && typeof hC === 'number' && hA < hB && hB <= hC, 'Höhe wächst nicht Baugrube < Rohbau ≤ fertig: ' + J([hA, hB, hC]));
    ok('BW2', !(g2c || []).some(k => k.id === 'B4' || k.id === 'B5'), 'Körper auf Plätzen, die die Karte schon trägt (B4/B5): ' + J(g2c));
    // Körper liegt auf dem Bauplatz (Mitte im Umriss, Boden = Höhe des Platzes aus den Daten)
    const K = (g2c || []).find(k => k.id === 'B1'), D1 = BP.bauplaetze.find(b => b.id === 'B1');
    ok('BW2', K && K.ecken >= 30 && Math.hypot(K.x - D1.x, K.z - D1.y) < 0.5 && Math.abs(K.y0 - D1.h) < 0.05, 'Körper im Puffer nicht auf dem Bauplatz: ' + J(K) + ' Platz ' + J([D1.x, D1.y, D1.h]));
    const KA = (g2a || []).find(k => k.id === 'B1'); ok('BW2', KA && KA.y0 < D1.h - 0.1 && KA.y1 <= D1.h + 0.05, 'Baugrube nicht eingesenkt: ' + J(KA));
    // ---------- BW3 Baumarkt ----------
    const s3 = await sprung(SPRUNG.markt); await schritte(4);
    const k3 = await ev(() => { const T = window.__aktionen().T, L = D.k3w.laeden.find(l => l.art === 'baumarkt'), G = T.G, t = T.W.uhr.t, tag = Math.floor(t / 86400);
      const Lw = T.Wi.laeden.get(L.id); const k = G.stand('kasse:' + L.id), b = G.stand('sp:bar'), B = T.Bau;
      return { id: L.id, offen: T.Wi.offen(Lw, tag, (t - tag * 86400) / 60), kasse: k ? k.s + k.w : 0, bar: b.s + b.w, frei: 200 - B.material - B.lieferungen.reduce((a, l) => a + l.n, 0), d: Math.hypot((L.tuer ? L.tuer[0] : L.x) - T.W.spieler.x, (L.tuer ? L.tuer[1] : L.y) - T.W.spieler.y) }; });
    const a3 = await angebote(); const v3 = await varianten('bau_bestellen');
    log('BW3 Sprung ' + s3 + ' · Baumarkt ' + J(k3) + ' · Angebote ' + J(a3.filter(h => h.startsWith('bau_'))) + ' · Auswahl ' + J(v3));
    ok('BW3', s3 && k3.d <= 8 && k3.offen, 'Vorbedingung: Sprung nicht am offenen Baumarkt: ' + J(k3));
    ok('BW3', k3.bar >= 20 * SOLL.mat_pf + SOLL.liefer_pf, 'Vorbedingung: Sprungpunkt bringt kein Geld mit: ' + k3.bar);
    ok('BW3', a3.includes('bau_bestellen'), 'liefern lassen nicht angeboten');
    const geht3 = Math.min(k3.frei, Math.floor((k3.bar - SOLL.liefer_pf) / SOLL.mat_pf));   // Soll: Platz auf dem Hof und Bargeld (Kern: hof_voll, kein_geld)
    ok('BW3', v3.length >= 2 && v3.every(n => Number.isInteger(n) && n >= 1 && n <= geht3) && new Set(v3).size === v3.length && v3.includes(Math.min(20, geht3)) && v3.includes(geht3), 'Auswahl Mengen nicht 1 … was Hof und Bargeld zulassen (mit 20 und dem Höchsten): ' + J(v3) + ' geht ' + geht3);
    const b3 = await bau(); const r3 = await tue('bau_bestellen', 20); const b3b = await bau();
    const k3b = await ev(id => { const k = window.__aktionen().T.G.stand('kasse:' + id); return k ? k.s + k.w : 0; }, k3.id);
    log('BW3 bestellen 20 ' + J(r3) + ' · Kasse ' + k3.kasse + ' → ' + k3b + ' · Bar ' + b3.bar + ' → ' + b3b.bar + ' · Lieferungen ' + J(b3b.lieferungen));
    const pf3 = 20 * SOLL.mat_pf + SOLL.liefer_pf, L3 = b3b.lieferungen.find(l => l.n === 20 && !b3.lieferungen.some(q => q.t === l.t));
    ok('BW3', r3 && r3.ok && k3b - k3.kasse === pf3 && b3.bar - b3b.bar === pf3, 'Bestellen: Kasse/Bargeld ≠ 20 · 10 DM + 25 DM: ' + J([k3.kasse, k3b, b3.bar, b3b.bar]));
    ok('BW3', L3 && Math.abs(L3.t - (b3.uhr + SOLL.liefer_s)) <= 600, 'Lieferung nicht nach 24 Spielstunden: ' + J(b3b.lieferungen) + ' Uhr ' + b3.uhr);
    // ---------- BW4 Amt ----------
    const s4 = await sprung(SPRUNG.amt); await schritte(4); const b4 = await bau();
    const k4 = await ev(() => { const T = window.__aktionen().T, L = D.k3w.laeden.find(l => l.art === 'amt'), t = T.W.uhr.t, tag = Math.floor(t / 86400), p = T.G.stand('person:amt');
      return { id: L.id, offen: T.Wi.offen(T.Wi.laeden.get(L.id), tag, (t - tag * 86400) / 60), amt: p ? p.s + p.w : 0, d: Math.hypot((L.tuer ? L.tuer[0] : L.x) - T.W.spieler.x, (L.tuer ? L.tuer[1] : L.y) - T.W.spieler.y) }; });
    const offen4 = b4.amt.filter(A => !A.erledigt); const a4 = await angebote();
    log('BW4 Sprung ' + s4 + ' · Amt ' + J(k4) + ' · offene Briefe ' + J(offen4) + ' · Bar ' + b4.bar + ' · Angebote ' + J(a4.filter(h => h.startsWith('bau_'))));
    ok('BW4', s4 && k4.d <= 8 && k4.offen, 'Vorbedingung: Sprung nicht am offenen Amt: ' + J(k4));
    ok('BW4', offen4.length >= 1 && offen4.every(A => A.besuch_t > b4.uhr) && b4.bar >= SOLL.schmier_pf, 'Sprungpunkt bringt keinen offenen Brief oder kein Geld: ' + J(offen4) + ' ' + b4.bar);
    ok('BW4', a4.includes('bau_schmieren'), 'Schmieren nicht angeboten');
    const r4 = await tue('bau_schmieren'); const b4b = await bau(); const amt4 = await ev(() => { const p = window.__aktionen().T.G.stand('person:amt'); return p ? p.s + p.w : 0; });
    log('BW4 schmieren ' + J(r4) + ' · person:amt ' + k4.amt + ' → ' + amt4 + ' · schmier_bis ' + b4b.schmier_bis + ' (Uhr ' + b4.uhr + ')');
    ok('BW4', r4 && r4.ok && amt4 - k4.amt === SOLL.schmier_pf && b4.bar - b4b.bar === SOLL.schmier_pf && Math.abs(b4b.schmier_bis - (b4.uhr + SOLL.schmier_s)) <= 600, 'Schmieren wirkt nicht: ' + J([r4, k4.amt, amt4, b4b.schmier_bis]));
    // ---------- BW5 Zeit ----------
    await sprung(BETT); await schritte(3);
    const ziel5 = Math.max(L3 ? L3.t : 0, ...offen4.map(A => A.besuch_t)); const m0 = (await bau()).material; let vorher = null, n5 = 0;
    for (let i = 0; i < 12; i++) { const b = await bau(); if (b.uhr > ziel5 + 60) break; if (L3 && b.uhr < L3.t) vorher = b.material; const r = await tue('kh_schlafen'); n5++; if (!(r && r.ok)) { log('BW5 Schlafen abgelehnt ' + J(r)); break; } await schritte(2); }
    const b5 = await bau(); const A5 = b5.amt.filter(A => offen4.some(o => o.nr === A.nr));
    log('BW5 ' + n5 + '× geschlafen · Uhr ' + b5.uhr + ' (Ziel ' + ziel5 + ') · Baustoff ' + m0 + ' → ' + b5.material + ' (kurz vor der Lieferung ' + vorher + ') · Lieferungen ' + J(b5.lieferungen) + ' · Amt ' + J(A5));
    ok('BW5', b5.uhr > ziel5, 'Uhr nicht über die Fristen: ' + b5.uhr + ' / ' + ziel5);
    ok('BW5', L3 && b5.material - m0 === 20 && !b5.lieferungen.some(l => l.t === L3.t), 'Lieferung liegt nicht auf dem Hof: ' + m0 + ' → ' + b5.material);
    ok('BW5', vorher === m0, 'Lieferung vor der Zeit (letzter Blick vor der Frist): ' + vorher + ' statt ' + m0);   // zweiter Prüfer K3b, Befund 12: der Blick vor der Frist ist Pflicht
    ok('BW5', A5.length >= 1 && A5.every(A => A.erledigt === 'abgewendet'), 'Besuch des Amts nicht abgewendet: ' + J(A5));
    // ---------- BW6 Speichern und Laden ----------
    const vor = await ev(() => window.__aktionen().T.Bau.zustand_lies());
    const r6 = await tue('kh_speichern');
    const seite = await ev(() => { const m = window.__menue(), b = m.buch(); const s = b.seiten[b.seiten.length - 1]; return s ? { nr: s.nr, bau: (b.staende[s.nr] && b.staende[s.nr].zusatz && b.staende[s.nr].zusatz.bauen) || null } : null; });   // MH-M Ü1: der Zustand steht im Spielstand der Seite (Block zusatz), nicht mehr in der Seite
    const kern = x => x && Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'aus'));   // ganzer Zustand außer dem Ausgang der Ereignisse (zweiter Prüfer K3b, Befund 9)
    log('BW6 Speichern ' + J(r6 && { ok: r6.ok, grund: r6.grund }) + ' · Seite ' + J(seite && { nr: seite.nr, bau: kern(seite.bau) }));
    ok('BW6', r6 && r6.ok, 'Speichern am Bett abgelehnt: ' + J(r6));
    ok('BW6', vor.plaetze.B1.stufe === 1 && vor.material > 0 && vor.amt.length >= 1, 'Vorbedingung: nichts gebaut/kein Baustoff/kein Amt – BW6 hätte nichts gemessen: ' + J(kern(vor)));
    ok('BW6', seite && seite.bau && J(kern(seite.bau)) === J(kern(vor)), 'Seite trägt den Bau nicht: ' + J(seite && kern(seite.bau)));
    if (seite && seite.bau) {
      await ev(nr => { window.__menue().fuehre({ art: 'neu_laden', nr }); }, seite.nr);
      await warte(2000); await bereit(); await schritte(4);
      const nach = await ev(() => { const a = window.__aktionen && window.__aktionen(); return a && a.T.Bau ? a.T.Bau.zustand_lies() : null; });
      const diag = await ev(nr => { const T = window.__aktionen().T, b = window.__menue().buch(), s = b.seiten.find(q => q.nr === nr), st = b.staende[nr];
        const B2 = new window.K3.Bauen3.Bauen({ T, daten: D, wuerfel: window.K3.wuerfel }); return { schreibbar: B2.zustand_schreibe(JSON.parse(JSON.stringify(st.zusatz.bauen))), t: [s.t, st && st.t, T.W.uhr.t], ort: [s.ort, st && st.ort], gh: T.Gh.wasser, menue: window.__menue().m.zustand, txt: (document.getElementById('menueBlatt') || {}).innerText }; }, seite.nr);
      log('BW6 nach dem Laden ' + J(kern(nach)) + ' · Seite in frischen Kern ' + J(diag));
      ok('BW6', diag.schreibbar && diag.schreibbar.ok, 'Seite lässt sich nicht in einen frischen Kern schreiben: ' + J(diag));
      ok('BW6', nach && J(kern(nach)) === J(kern(seite.bau)), 'Bau nach dem Laden anders: ' + J(kern(nach)));
      await warte(800); const g6 = await gez(); const p6 = await ev(() => window.__aktionen().T.Bau.plaetze());
      ok('BW6', g6 && J(istKoerper(g6)) === J(sollKoerper(p6)), 'Körper nach dem Laden ≠ Kern: ' + J(istKoerper(g6)));
      // eine Seite ohne Bau (Stand vor K3b), geladen OHNE Neuladen in der Welt, die gerade gebaut hat: danach frisch – nur die Belegung der Karte (zweiter Prüfer K3b, Befunde 7/8)
      const hatte = await ev(() => window.__aktionen().T.Bau.plaetze().find(p => p.id === 'B1').stufe);
      await ev(nr => { const k = 'theblock-menue-seiten', b = JSON.parse(localStorage.getItem(k)); const s = b.seiten.find(q => q.nr === nr); delete s.bau; const st = b.staende[nr]; if (st) { delete st.zusatz; st.fassung = 4; st.siegel = window.K3.Spielstand3.siegel(st); } localStorage.setItem(k, JSON.stringify(b)); const s2 = window.__menue().buch().seiten.find(q => q.nr === nr); delete s2.bau; { const b = window.__menue().buch(); const st = b.staende[nr]; if (st) { delete st.zusatz; st.fassung = 4; st.siegel = window.K3.Spielstand3.siegel(st); } } }, seite.nr);   /* Buch im Speicher der Seite ebenso; MH-M Ü1: Stand vor Ü1 (Fassung 4) */   /* Buch im Speicher der Seite ebenso */
      const lade6 = await ev(nr => { const m = window.__menue(); m.fuehre({ art: 'laden', nr }); return m.m.zustand; }, seite.nr);
      await warte(1500); await schritte(4);
      // Laden ohne Neuladen geht nur in einer frischen Welt (spielstand.js _frisch: Runde 0) – dort ist der Bau ohnehin frisch. Nach dem Spielen lehnt der Spielstand ab („nicht_frisch“):
      // dann darf die Ladehülle den Bau NICHT anfassen (sie wirkt nur bei r.ok). Danach der Weg, der wirklich lädt: Neuladen mit der Seite ohne Bau.
      const nach6 = await ev(() => window.__aktionen().T.Bau.zustand_lies()); const txt6 = await ev(() => (document.getElementById('menueBlatt') || {}).innerText || '');
      log('BW6 Laden ohne Neuladen nach dem Spielen: Menü ' + lade6 + ' · ' + J((txt6.match(/\[Laden[^\]]*\]/) || [''])[0]) + ' · B1 vorher Stufe ' + hatte + ', danach ' + nach6.plaetze.B1.stufe);
      ok('BW6', hatte === 1, 'Vorbedingung: die Welt trägt vor dem Laden keinen Bau – nicht messbar');
      ok('BW6', /nicht_frisch|läuft schon/.test(txt6) ? J(kern(nach6)) === J(kern(nach)) : nach6.plaetze.B1.stufe === 0, 'abgelehntes Laden hat den Bau verändert bzw. geladenes nicht frisch: ' + J(kern(nach6)));
      await ev(() => { window.__menue().fuehre({ art: 'weiter' }); });
      await ev(nr => { window.__menue().fuehre({ art: 'neu_laden', nr }); }, seite.nr);
      await warte(2000); await bereit(); await schritte(4);
      const frisch = await ev(() => { const a = window.__aktionen && window.__aktionen(); return a && a.T.Bau ? a.T.Bau.zustand_lies() : null; });
      log('BW6 Seite ohne Bau → ' + J(kern(frisch)));
      const belegt = id => { const b = BP.bauplaetze.find(q => q.id === id); return b.belegt ? [b.belegt.bauteil, b.belegt.stufe] : [null, 0]; };
      ok('BW6', frisch && frisch.material === 0 && frisch.amt.length === 0 && frisch.schmier_bis === null && Object.keys(frisch.plaetze).every(id => J([frisch.plaetze[id].bauteil, frisch.plaetze[id].stufe]) === J(belegt(id)) && !frisch.plaetze[id].baustelle),
        'Seite ohne Bau lädt nicht frisch: ' + J(kern(frisch)));
    }
    // ---------- BW7 Sprungpunkte ----------
    const orte = await ev(N => N.map(n => { const o = D.orte.find(q => q.n === n); return o ? o.k : null; }), Object.values(SPRUNG));
    log('BW7 ' + J(orte));
    ok('BW7', orte.every(k => k === 'Neu zum Testen'), 'Sprungpunkte nicht in „Neu zum Testen“: ' + J(orte));
    await sprung(SPRUNG.platz); await schritte(3); await warte(1500);
    await page.screenshot({ path: 'bauen-welt.jpg', type: 'jpeg', quality: 70 }).catch(() => {});
    ok('BW0', !fehler.length, 'Seitenfehler im Lauf: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { log('ABBRUCH ' + String(e && e.stack || e).slice(0, 600)); }
  await br.close(); ende();
})();
