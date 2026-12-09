// THE BLOCK – Prüfung des Bau-Kerns src/k3/bauen.js (Strang M, Paket K3a; Auftrag 2026-12-09-2319-k3; Bauzettel docs/plan/bauzettel-bauen-mh.md Abschnitt 4).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/bauen-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-bauen.cjs   (BU_NUR=BU4 nur eine Prüfung; BU_KERN=<datei> prüft eine verfälschte Fassung, test/k3-bauen-mutationen.cjs; BU_AKT=<datei> eine verfälschte Aktionsschicht)
// BU1 Bauplätze · BU2 liefern lassen · BU3 selbst holen · BU4 klauen · BU5 jedes Bauteil in jeder Stufe · BU6 Zwischenstände · BU7 Amt · BU8 Schmieren · BU9 Nutzen · BU10 Zustand · BU11 Ränder
// Das Soll kommt aus den Daten (art/karte3/bauplaetze.json, D.k3w, daten/fahrzeuge.json, daten/preise.json), anderen Kernen (G, Wi, fundament.js) oder steht hier (Bauzettel Abschnitt 5) – nie aus dem Kern (LM14, LM28).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.BU_KERN || path.join(ROOT, 'src/k3/bauen.js');
const PRUEF = ['BU1', 'BU2', 'BU3', 'BU4', 'BU5', 'BU6', 'BU7', 'BU8', 'BU9', 'BU10', 'BU11'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const NUR = process.env.BU_NUR ? process.env.BU_NUR.split(',') : null;
const versuch = (n, f) => { if (NUR && !NUR.includes(n)) return; E[n] = E[n] || []; try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 400)); } };
const J = x => JSON.stringify(x);
const H = 3600, TAG = 86400;

// ---------- Soll (Bauzettel Abschnitt 5) ----------
const STUFEN = {
  stellplatz: [[6, 4], [15, 10], [40, 30]], werkstatt: [[4, 3], [20, 16], [35, 30]], lager: [[10, 8], [25, 20], [35, 24]], anbau: [[3, 2], [20, 16], [15, 8]],
  einfriedung: [[8, 6], [40, 40], [15, 10]], zwinger: [[4, 3], [12, 10]], sitzplatz: [[3, 2], [8, 6]], sportecke: [[3, 2], [6, 3]]
};
const preise = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/preise.json'), 'utf8')).preise;
const SOLL = { mat_pf: 1000, liefer_pf: 2500, liefer_h: 24, ladung: 40, hof: 200, klau_n: 10, klau_h: 24, arbeit_h: 2, amt_p: 0.3, besuch_h: 48, strafe_pf: preise.strafe * 100, schmier_pf: 30000, schmier_tage: 30, laden_m: 8 };
const FZ = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/fahrzeuge.json'), 'utf8'));
const TRANSPORTER = (Array.isArray(FZ) ? FZ : FZ.fahrzeuge).filter(f => f.klasse === 'arbeiter').map(f => f.id).concat(['bulli_alt', 'kipper']);
const BP = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/bauplaetze.json'), 'utf8'));
const K3F = require(path.join(ROOT, 'src/k3/fundament.js'));

let BAU = null;
try { delete require.cache[require.resolve(KERN)]; BAU = require(KERN); if (!BAU || !BAU.Bauen) throw new Error('kein Bau-Kern im Modul'); }
catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + String(e.message).slice(0, 120)); BAU = null; }
const ersetze = (orig, neu) => { if (!neu) return; const m = require.resolve(orig); delete require.cache[m]; require.cache[m] = { id: m, filename: m, loaded: true, exports: require(neu) }; };
ersetze(path.join(ROOT, 'src/k3/aktionen.js'), process.env.BU_AKT);

const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const AK3 = require(path.join(ROOT, 'src/k3/aktionen.js'));
const BA = require(path.join(ROOT, 'src/k3/basis.js')), GH = require(path.join(ROOT, 'src/k3/growhaus.js'));
function welt(uhr = 11 * H) {
  const w = nodeWelt(html, uhr, 1), T = w.T;
  w.D.bau = JSON.parse(JSON.stringify(BP));
  // über gesamt_c.js (MH-M K3, Modul BAU nach GH) – dieselbe Stelle wie die Seite
  require(path.join(ROOT, 'src/k3/gesamt_c.js')).haenge_an({ K3: K3F, BA, GH, BAU }, w.D, T);
  const n = T.W.systeme.map(s => s.name);
  if (!T.Bau || n[n.length - 1] !== 'bauen' || n[n.length - 2] !== 'growhaus') throw new Error('gesamt_c.js hängt Bauen nicht nach dem Growhaus als letztes System an: ' + n.slice(-3).join(','));
  w.A = new AK3.Aktionen({ T, daten: w.D });
  return w;
}
const an = (T, x, y) => { T.W.spieler.x = x; T.W.spieler.y = y; delete T.W.spieler.h; };
const platz = id => BP.bauplaetze.find(b => b.id === id);
const an_platz = (T, id) => { const b = platz(id); an(T, b.x, b.y); };
const am_hof = T => an(T, BP.grundstueck.hof[0], BP.grundstueck.hof[1]);
const bar = T => { const b = T.G.stand('sp:bar'); return b.s + b.w; };
const kasse = (T, id) => { const k = T.G.stand('kasse:' + id); return k ? k.s + k.w : 0; };
const alles_geld = T => { let n = 0; for (const t of T.G.toepfe()) n += t.s + t.w; return n; };
const gib = (T, pf) => T.G.schoepfe('sp:bar', pf, 's', 'entwickler');
const leer = T => { const b = bar(T); if (b > 0) T.G.vernichte('sp:bar', b, 'auswaerts', { wie: 'schwarz_zuerst' }); };
const offen = (T, L) => { const t = T.W.uhr.t, tag = Math.floor(t / TAG); return T.Wi.offen(T.Wi.laeden.get(L.id), tag, (t - tag * TAG) / 60); };
const vor = (T, h) => { T.W.uhr.t += h * H; T.W.schritt(); };
// Ereignisse des Kerns gehen nach einem Zeitsprung erst in der nächsten Spielminute hinaus (Ausgang in bauen.js): 61 Schritte laufen lassen
const minute = T => { for (let i = 0; i < 61; i++) T.W.schritt(); };
const bis = (T, L, soll) => { for (let i = 0; i < 24 * 8 && offen(T, L) !== soll; i++) vor(T, 1); return offen(T, L) === soll; };
const an_laden = (T, L) => an(T, L.tuer ? L.tuer[0] : L.x, L.tuer ? L.tuer[1] : L.y);
const baumarkt = w => w.D.k3w.laeden.find(l => l.art === 'baumarkt');
const amt = w => w.D.k3w.laeden.find(l => l.art === 'amt');
const ereignisse = (T, art) => { const L = []; T.W.ereignisse.hoere(e => L.push(e), [art]); return L; };
// Material per Lieferung auf den Hof (der Weg wird in BU2 geprüft)
function material(w, n) {
  const T = w.T, L = baumarkt(w); gib(T, n * SOLL.mat_pf + SOLL.liefer_pf + 100);
  if (!bis(T, L, true)) throw new Error('Baumarkt nie offen'); an_laden(T, L);
  const m0 = T.Bau.material, r = T.Bau.bestelle(L.id, n); if (!r.ok) throw new Error('bestellen: ' + J(r));
  vor(T, SOLL.liefer_h + 0.1); if (T.Bau.material !== m0 + n) throw new Error('Lieferung kam nicht: ' + m0 + ' → ' + T.Bau.material);
}
const stand = (T, id) => T.Bau.plaetze().find(p => p.id === id);
// eine Stufe über die Aktionsschicht bauen: anfangen, dann arbeiten, bis fertig
function baue(w, id, teil, n_soll, mit_amt_ruhe = true) {
  const T = w.T, A = w.A, s0 = (stand(T, id).bauteil === teil ? stand(T, id).stufe : 0), [m, h] = STUFEN[teil][s0];
  if (mit_amt_ruhe) T.Bau.schmier_bis = Infinity;   // Amt hier aus dem Weg (BU7/BU8 prüfen es) – Feld des Kerns, Bauzettel 5.7
  material(w, m); an_platz(T, id);
  const m0 = T.Bau.material, r = A.tue('bau_anfangen', id, teil);
  if (!r.ok) return { ok: false, warum: 'anfangen ' + J(r.roh || r) };
  if (T.Bau.material !== m0 - m) return { ok: false, warum: 'Material ' + m0 + ' → ' + T.Bau.material + ' statt −' + m };
  const t0 = T.W.uhr.t; let k = 0, zwischen = [];
  while (stand(T, id).baustelle && k < 100) { const a = A.tue('bau_arbeiten', id); if (!a.ok) return { ok: false, warum: 'arbeiten ' + J(a.roh || a) }; k++; const b = stand(T, id).baustelle; zwischen.push(b ? b.stand : 'fertig'); }
  const dt = (T.W.uhr.t - t0) / H, S = stand(T, id);
  if (S.bauteil !== teil || S.stufe !== s0 + 1) return { ok: false, warum: 'Stufe ' + J(S) };
  if (k !== Math.ceil(h / SOLL.arbeit_h) || !(dt - k * SOLL.arbeit_h >= -1e-9 && dt - k * SOLL.arbeit_h <= k * 5 / 3600)) return { ok: false, warum: 'Arbeit ' + k + '× / ' + dt + ' h statt ' + Math.ceil(h / SOLL.arbeit_h) + '×' };
  return { ok: true, zwischen };
}

if (BAU) {
  // ---------- BU1 Bauplätze ----------
  versuch('BU1', () => {
    const w = welt(), T = w.T, P = T.Bau.plaetze();
    ok('BU1', P.length === BP.bauplaetze.length && BP.bauplaetze.length === 7, 'Plätze: ' + P.length + ' / Daten ' + BP.bauplaetze.length);
    for (const b of BP.bauplaetze) {
      const p = P.find(q => q.id === b.id); if (!p) { ok('BU1', false, 'fehlt ' + b.id); continue; }
      ok('BU1', J(p.erlaubt) === J(b.erlaubt), b.id + ' erlaubt ' + J(p.erlaubt));
      const soll = b.belegt ? [b.belegt.bauteil, b.belegt.stufe] : [null, 0];
      ok('BU1', p.bauteil === soll[0] && p.stufe === soll[1], b.id + ' belegt ' + J([p.bauteil, p.stufe]) + ' statt ' + J(soll));
      const K = T.Bau.katalog(b.id), soll_k = b.erlaubt.filter(t => !b.belegt || t === b.belegt.bauteil).map(t => { const s = b.belegt && b.belegt.bauteil === t ? b.belegt.stufe : 0; return s < STUFEN[t].length ? [t, s + 1, STUFEN[t][s][0], STUFEN[t][s][1]] : null; }).filter(Boolean);
      ok('BU1', J(K.map(k => [k.bauteil, k.stufe, k.mat, k.h])) === J(soll_k), b.id + ' Katalog ' + J(K.map(k => [k.bauteil, k.stufe, k.mat, k.h])) + ' statt ' + J(soll_k));
    }
    // Handlungen am Platz nur dort: an B1 angeboten, an B3 nicht B1
    an_platz(T, 'B1'); const ang = w.A.angebote().map(a => a.h); ok('BU1', ['bau_katalog', 'bau_anfangen'].every(h => ang.includes(h)), 'an B1 nicht angeboten: ' + J(ang)); ok('BU1', !ang.includes('bau_arbeiten'), 'Arbeiten ohne Baustelle angeboten');
    an(T, BP.grundstueck.tor[0] + 200, BP.grundstueck.tor[1]); ok('BU1', !w.A.angebote().some(a => a.h.startsWith('bau_') && a.h !== 'bau_schmieren' && !/kaufen|bestellen|abholen|klauen/.test(a.h)), 'Bau-Handlung 200 m vom Tor angeboten');
    an_platz(T, 'B3'); ok('BU1', w.A.tue('bau_anfangen', 'B1', 'stellplatz').ok === false, 'B1 von B3 aus angefangen');
  });

  // ---------- BU2 liefern lassen ----------
  versuch('BU2', () => {
    const w = welt(), T = w.T, L = baumarkt(w); leer(T);
    ok('BU2', bis(T, L, true), 'Baumarkt nie offen');
    an_laden(T, L); ok('BU2', !T.Bau.bestelle(L.id, 5).ok, 'ohne Geld bestellt');
    gib(T, 100000); const g0 = alles_geld(T), b0 = bar(T), k0 = kasse(T, L.id), m0 = T.Bau.material, ev = ereignisse(T, 'bau_lieferung');
    const r = w.A.tue('bau_bestellen', L.id, 12); ok('BU2', r.ok, 'bestellen über die Aktionsschicht: ' + J(r.roh || r));
    const soll = 12 * SOLL.mat_pf + SOLL.liefer_pf;
    ok('BU2', b0 - bar(T) === soll && kasse(T, L.id) - k0 === soll && alles_geld(T) === g0, 'Geld: bar −' + (b0 - bar(T)) + ' Kasse +' + (kasse(T, L.id) - k0) + ' Summe ' + (alles_geld(T) - g0) + ' statt ' + soll);
    ok('BU2', T.Bau.material === m0, 'Material sofort da');
    vor(T, SOLL.liefer_h - 0.5); ok('BU2', T.Bau.material === m0, 'Material vor 24 h da');
    vor(T, 1); ok('BU2', T.Bau.material === m0 + 12, 'nach 24,5 h nicht da: ' + T.Bau.material);
    minute(T); ok('BU2', ev.length === 1, 'Ereignis bau_lieferung: ' + ev.length);   // Ereignisse kommen im nächsten Schritt an (fundament.js verteile)
    // Sprung über die Frist: einmal, nicht doppelt
    an_laden(T, L); bis(T, L, true); an_laden(T, L); const m1 = T.Bau.material; T.Bau.bestelle(L.id, 3); T.W.uhr.t += 3 * TAG; T.W.schritt(); T.W.schritt();
    ok('BU2', T.Bau.material === m1 + 3, 'Sprung 3 Tage: ' + (T.Bau.material - m1) + ' statt 3');
    // zu, zu weit, Hof voll, falscher Laden
    bis(T, L, false); an_laden(T, L); ok('BU2', T.Bau.bestelle(L.id, 1).grund === 'zu', 'bei geschlossenem Laden: ' + J(T.Bau.bestelle(L.id, 1)));
    bis(T, L, true); an(T, (L.tuer ? L.tuer[0] : L.x) + SOLL.laden_m + 2, L.tuer ? L.tuer[1] : L.y); ok('BU2', T.Bau.bestelle(L.id, 1).grund === 'zu_weit', 'zu weit bestellt');
    an_laden(T, L); ok('BU2', T.Bau.bestelle(L.id, SOLL.hof - T.Bau.material + 1).grund === 'hof_voll', 'über den Hof hinaus bestellt');
    const K = w.D.k3w.laeden.find(l => l.art === 'kiosk'); an_laden(T, K); ok('BU2', T.Bau.bestelle(K.id, 1).grund === 'falscher_laden', 'am Kiosk bestellt: ' + J(T.Bau.bestelle(K.id, 1)));
    // Angebote (Befund 17): offen → bestellen, nicht klauen; zu → umgekehrt
    bis(T, L, true); an_laden(T, L); let ang = w.A.angebote().map(a => a.h); ok('BU2', ang.includes('bau_bestellen') && !ang.includes('bau_klauen') && !ang.includes('bau_abholen'), 'Angebot offen zu Fuß: ' + J(ang.filter(h => h.startsWith('bau_'))));
    bis(T, L, false); an_laden(T, L); ang = w.A.angebote().map(a => a.h); ok('BU2', !ang.includes('bau_bestellen') && ang.includes('bau_klauen'), 'Angebot zu: ' + J(ang.filter(h => h.startsWith('bau_'))));
  });

  // ---------- BU3 selbst holen ----------
  versuch('BU3', () => {
    const w = welt(), T = w.T, L = baumarkt(w); gib(T, 100000); bis(T, L, true); an_laden(T, L);
    ok('BU3', T.Bau.hole_ab(L.id, 5).grund === 'kein_transporter', 'zu Fuß abgeholt: ' + J(T.Bau.hole_ab(L.id, 5)));
    T.auto = { id: 'X1', modell: 'kompakt', x: T.W.spieler.x, y: T.W.spieler.y }; ok('BU3', T.Bau.hole_ab(L.id, 5).grund === 'kein_transporter', 'im Kompaktwagen abgeholt');
    T.auto = { id: 'X2', x: T.W.spieler.x, y: T.W.spieler.y }; ok('BU3', T.Bau.hole_ab(L.id, 5).grund === 'kein_transporter', 'im Wagen ohne Modell abgeholt');
    let alle = true; for (const m of TRANSPORTER) { T.auto = { id: 'T-' + m, modell: m, x: T.W.spieler.x, y: T.W.spieler.y }; const r = T.Bau.hole_ab(L.id, 1); if (!r.ok) { alle = false; ok('BU3', false, 'Transporter ' + m + ': ' + J(r)); } T.Bau.ladung = null; }
    ok('BU3', alle, 'nicht jeder Transporter');
    T.auto = { id: 'V1', modell: 'kastenwagen', x: T.W.spieler.x, y: T.W.spieler.y };
    const b0 = bar(T), r = w.A.tue('bau_abholen', L.id, 30); ok('BU3', r.ok && b0 - bar(T) === 30 * SOLL.mat_pf, 'abholen über die Aktionsschicht (ohne Aufpreis): ' + J(r.roh || r) + ' bar −' + (b0 - bar(T)));
    ok('BU3', T.Bau.hole_ab(L.id, SOLL.ladung - 30 + 1).grund === 'zu_viel', 'über 40 geladen');
    ok('BU3', T.Bau.hole_ab(L.id, SOLL.ladung - 30).ok, 'bis 40 nicht geladen');
    // gemessen vom Wagen (Aktionsschicht von): Figur 30 m weg, Wagen am Laden → geht; Wagen 30 m weg, Figur am Laden → nicht
    { const lx = L.tuer ? L.tuer[0] : L.x, ly = L.tuer ? L.tuer[1] : L.y, l0 = T.Bau.ladung.n; T.Bau.ladung.n = 30;
      an(T, lx + 30, ly); T.auto.x = lx; T.auto.y = ly; const a1 = w.A.tue('bau_abholen', L.id, 1); ok('BU3', a1.ok, 'Wagen am Laden, Figur weg: ' + J(a1.roh || a1));
      an(T, lx, ly); T.auto.x = lx + 30; T.auto.y = ly; const a2 = w.A.tue('bau_abholen', L.id, 1); ok('BU3', !a2.ok, 'Wagen 30 m weg abgeholt');
      T.auto.x = lx; T.auto.y = ly; T.Bau.ladung.n = l0; }
    const m0 = T.Bau.material;
    ok('BU3', !T.Bau.lade_ab().ok, 'am Baumarkt abgeladen');
    am_hof(T); T.auto.x = T.W.spieler.x; T.auto.y = T.W.spieler.y;
    T.auto = { id: 'V2', modell: 'kastenwagen', x: T.W.spieler.x, y: T.W.spieler.y }; ok('BU3', !T.Bau.lade_ab().ok, 'aus einem anderen Wagen abgeladen');
    T.auto = { id: 'V1', modell: 'kastenwagen', x: T.W.spieler.x, y: T.W.spieler.y };
    const a = w.A.tue('bau_abladen', null); ok('BU3', a.ok && T.Bau.material === m0 + SOLL.ladung && !T.Bau.ladung, 'abladen auf dem Hof: ' + J(a.roh || a) + ' Material ' + (T.Bau.material - m0));
    // Abladen am Tor draußen (5 m vor der Mauer) nicht
    T.Bau.ladung = { auto: 'V1', n: 3 }; const tx = BP.grundstueck.tor[0] + 6, ty = BP.grundstueck.tor[1]; an(T, tx, ty); T.auto.x = tx; T.auto.y = ty; ok('BU3', !T.Bau.lade_ab().ok, 'vor dem Tor abgeladen');
    // Hofgrenze beim Abladen: Rest bleibt im Wagen
    am_hof(T); T.auto.x = T.W.spieler.x; T.auto.y = T.W.spieler.y; T.Bau.ladung = { auto: 'V1', n: 40 }; T.Bau.material = SOLL.hof - 5;
    const h = T.Bau.lade_ab(); ok('BU3', h.ok && T.Bau.material === SOLL.hof && T.Bau.ladung && T.Bau.ladung.n === 35, 'Hof voll: ' + J(h) + ' Ladung ' + J(T.Bau.ladung));
    // Ladung in einem anderen Wagen gilt als verloren, wenn man neu abholt (W-K3-10)
    T.Bau.material = 0; bis(T, L, true); an_laden(T, L); T.auto = { id: 'V3', modell: 'pritsche', x: T.W.spieler.x, y: T.W.spieler.y };
    const v0 = T.Bau.z.verloren, h2 = T.Bau.hole_ab(L.id, 2); ok('BU3', h2.ok && T.Bau.ladung.auto === 'V3' && T.Bau.ladung.n === 2 && T.Bau.z.verloren - v0 === 35, 'neuer Transporter: ' + J(h2) + ' ' + J(T.Bau.ladung));
    T.auto = null;
  });

  // ---------- BU4 klauen ----------
  versuch('BU4', () => {
    const w = welt(), T = w.T, L = baumarkt(w); leer(T);
    bis(T, L, true); an_laden(T, L); ok('BU4', T.Bau.klaue(L.id).grund === 'offen', 'bei offenem Laden geklaut: ' + J(T.Bau.klaue(L.id)));
    bis(T, L, false); an_laden(T, L); const ev = ereignisse(T, 'verdaechtiges_verhalten'), g0 = alles_geld(T);
    const r = w.A.tue('bau_klauen', L.id); ok('BU4', r.ok && T.Bau.traegt === SOLL.klau_n, 'klauen über die Aktionsschicht: ' + J(r.roh || r) + ' trägt ' + T.Bau.traegt);
    T.W.schritt(); ok('BU4', ev.length === 1 && Math.hypot(ev[0].x - T.W.spieler.x, ev[0].y - T.W.spieler.y) < 1 && ev[0].von === 'spieler', 'Ereignis verdaechtiges_verhalten: ' + J(ev.map(e => [e.x, e.y, e.von])));
    ok('BU4', alles_geld(T) === g0, 'Geld beim Klauen bewegt');
    ok('BU4', T.Bau.klaue(L.id).grund === 'traegt_schon', 'zweimal geklaut, ohne abzuliefern');
    const m0 = T.Bau.material; am_hof(T); T.W.schritt(); ok('BU4', T.Bau.material === m0 + SOLL.klau_n && T.Bau.traegt === 0, 'auf dem Grundstück nicht abgelegt: ' + (T.Bau.material - m0));
    an_laden(T, L); const zu = offen(T, L) === false; ok('BU4', zu && T.Bau.klaue(L.id).grund === 'gesperrt', 'in derselben Nacht wieder geklaut');
    vor(T, SOLL.klau_h + 0.1); bis(T, L, false); an_laden(T, L); ok('BU4', T.Bau.klaue(L.id).ok, 'nach 24 h nicht wieder');
    // im Auto aufs Grundstück: nicht abgelegt; zu Fuß dann schon
    am_hof(T); T.auto = { id: 'K', modell: 'kompakt', x: T.W.spieler.x, y: T.W.spieler.y }; const m1 = T.Bau.material; T.W.schritt(); ok('BU4', T.Bau.material === m1 && T.Bau.traegt === SOLL.klau_n, 'im Auto abgelegt');
    T.auto = null; T.W.schritt(); ok('BU4', T.Bau.material === m1 + SOLL.klau_n, 'zu Fuß nicht abgelegt');
    // Hof voll: nicht klauen (sonst bliebe der Rest für immer getragen)
    T.Bau.material = SOLL.hof - 5; vor(T, SOLL.klau_h + 0.1); bis(T, L, false); an_laden(T, L); ok('BU4', T.Bau.klaue(L.id).grund === 'hof_voll', 'bei vollem Hof geklaut: ' + J(T.Bau.klaue(L.id)));
  });

  // ---------- BU5 jedes Bauteil in jeder Stufe; BU6 Zwischenstände ----------
  versuch('BU5', () => {
    const gebaut = {};
    const plan1 = [['B1', 'stellplatz', 3], ['B2', 'lager', 3], ['B5', 'werkstatt', 3], ['B4', 'anbau', 3], ['B7', 'einfriedung', 3], ['B6', 'zwinger', 2], ['B3', 'sitzplatz', 2]];
    const plan2 = [['B2', 'werkstatt', 3], ['B3', 'anbau', 3], ['B6', 'sportecke', 2], ['B2x', null, 0]];
    for (const plan of [plan1, plan2]) {
      const w = welt(), T = w.T;
      for (const [id, teil, bis_s] of plan) {
        if (!teil) continue;
        let s = stand(T, id).bauteil === teil ? stand(T, id).stufe : 0;
        if (s > 0) gebaut[teil + s] = 'Daten';
        while (s < bis_s) {
          const r = baue(w, id, teil); s++;
          ok('BU5', r.ok, id + ' ' + teil + ' Stufe ' + s + ': ' + r.warum); if (!r.ok) break; gebaut[teil + s] = id;
          { const o = ['baugrube', 'rohbau', 'fertig'], z = r.zwischen.map(x => o.indexOf(x)); ok('BU6', z[z.length - 1] === 2 && z.every((v, i) => v >= 0 && (i === 0 || v >= z[i - 1])) && z.slice(0, -1).every(v => v < 2), id + ' Zwischenstände ' + J(r.zwischen)); }
        }
      }
    }
    const fehlt = []; for (const t of Object.keys(STUFEN)) for (let s = 1; s <= STUFEN[t].length; s++) if (!gebaut[t + s] || gebaut[t + s] === 'Daten') fehlt.push(t + s);
    ok('BU5', fehlt.length === 0, 'nicht selbst gebaut: ' + fehlt.join(','));
    log('BU5 gebaut: ' + Object.keys(gebaut).length + ' Stufen ' + J(gebaut));
  });

  // ---------- BU6 Zwischenstände genau ----------
  versuch('BU6', () => {
    const w = welt(), T = w.T, ev_f = ereignisse(T, 'bau_fertig'); T.Bau.schmier_bis = Infinity; material(w, 40); an_platz(T, 'B1');
    const r = T.Bau.beginne('B1', 'stellplatz'); ok('BU6', r.ok && stand(T, 'B1').baustelle.stand === 'baugrube' && stand(T, 'B1').stufe === 0, 'Anfang: ' + J(stand(T, 'B1')));
    T.Bau.arbeite('B1'); ok('BU6', stand(T, 'B1').baustelle.stand === 'rohbau' && Math.abs(stand(T, 'B1').baustelle.anteil - 0.5) < 1e-9, 'nach 2 von 4 h: ' + J(stand(T, 'B1').baustelle));
    T.Bau.arbeite('B1'); ok('BU6', !stand(T, 'B1').baustelle && stand(T, 'B1').stufe === 1, 'nach 4 h: ' + J(stand(T, 'B1')));
    // Carport (10 h): nach 2 h Baugrube (1/5 < 1/3), nach 4 h Rohbau
    T.Bau.beginne('B1', 'stellplatz'); T.Bau.arbeite('B1'); ok('BU6', stand(T, 'B1').baustelle.stand === 'baugrube', 'Carport 2/10: ' + J(stand(T, 'B1').baustelle));
    T.Bau.arbeite('B1'); ok('BU6', stand(T, 'B1').baustelle.stand === 'rohbau', 'Carport 4/10: ' + J(stand(T, 'B1').baustelle));
    ok('BU6', stand(T, 'B1').stufe === 1, 'Stufe steigt vor dem Ende');
    minute(T); ok('BU6', ev_f.length === 1 && ev_f[0].daten && ev_f[0].daten.platz === 'B1' && ev_f[0].daten.stufe === 1, 'Ereignis bau_fertig: ' + J(ev_f.map(e => e.daten)));
    // angeboten: anfangen nur ohne Baustelle, arbeiten nur mit (Befund 17)
    an_platz(T, 'B1'); const ang = w.A.angebote().map(a => a.h); ok('BU6', ang.includes('bau_arbeiten') && !ang.includes('bau_anfangen'), 'Angebote mit Baustelle: ' + J(ang.filter(h => h.startsWith('bau_'))));
  });

  // ---------- BU7 Amt ----------
  versuch('BU7', () => {
    // Soll des Briefs aus fundament.js: wuerfel(saat, 'bau-amt', platz, stufe, nr) < 0,3; nr = laufende Nummer der fertigen Stufe
    const w = welt(), T = w.T, saat = T.W.saat, Am = amt(w), ev_b = ereignisse(T, 'amt_brief'), ev_v = ereignisse(T, 'amt_besuch');
    let n = 0, soll_briefe = 0; const k_amt0 = kasse(T, Am.id);
    const brief_soll = (id, s) => K3F.wuerfel(saat, 'bau-amt', id, s, n) < SOLL.amt_p;
    const plan = [['B1', 'stellplatz'], ['B1', 'stellplatz'], ['B1', 'stellplatz'], ['B2', 'lager'], ['B2', 'lager'], ['B2', 'lager'], ['B7', 'einfriedung'], ['B7', 'einfriedung'], ['B6', 'zwinger'], ['B6', 'zwinger'], ['B3', 'sitzplatz'], ['B3', 'sitzplatz']];
    for (const [id, teil] of plan) {
      const s = (stand(T, id).bauteil === teil ? stand(T, id).stufe : 0) + 1, vorher = T.Bau.amt.length;
      gib(T, 10000000); const r = baue(w, id, teil, 0, false); if (!r.ok) { ok('BU7', false, id + ' ' + J(r)); return; }
      n++; const soll = brief_soll(id, s); if (soll) soll_briefe++;
      const neu = T.Bau.amt.length - vorher; ok('BU7', neu === (soll ? 1 : 0), id + ' Stufe ' + s + ' Nr ' + n + ': Brief ' + neu + ' statt ' + (soll ? 1 : 0));
    }
    ok('BU7', soll_briefe >= 2 && soll_briefe <= plan.length - 2, 'Messung zahnlos: ' + soll_briefe + ' von ' + plan.length + ' Briefen nach fundament.js');
    minute(T); ok('BU7', ev_b.length === T.Bau.amt.length, 'Ereignisse amt_brief ' + ev_b.length + ' statt ' + T.Bau.amt.length);
    for (const A of T.Bau.amt) ok('BU7', Math.abs(A.besuch_t - A.brief_t - SOLL.besuch_h * H) < 1e-6, 'Besuch nicht 48 h nach dem Brief: ' + J(A));
    // ein Besuch, der noch aussteht: nicht vor der Zeit
    const offen_ = T.Bau.amt.find(A => !A.erledigt);
    ok('BU7', !!offen_, 'kein Besuch steht aus (Prüfung „nicht vor der Zeit“ zahnlos)');
    if (offen_) { T.W.uhr.t = offen_.besuch_t - 60; T.W.schritt(); ok('BU7', !offen_.erledigt, 'Besuch vor der Zeit'); }
    // alle Besuche mit Geld: Strafe in die Kasse des Amts, Stufen bleiben
    const st0 = J(T.Bau.plaetze().map(p => [p.bauteil, p.stufe]));
    T.W.uhr.t += 3 * TAG; T.W.schritt(); minute(T);
    const strafen = T.Bau.amt.filter(A => A.erledigt === 'strafe').length;
    ok('BU7', strafen === T.Bau.amt.length && kasse(T, Am.id) - k_amt0 === strafen * SOLL.strafe_pf, 'Strafen ' + strafen + ' von ' + T.Bau.amt.length + ', Kasse +' + (kasse(T, Am.id) - k_amt0));
    ok('BU7', J(T.Bau.plaetze().map(p => [p.bauteil, p.stufe])) === st0, 'trotz Strafe abgerissen');
    ok('BU7', ev_v.length === T.Bau.amt.length && ev_v.every(e => e.daten && e.daten.ausgang === 'strafe'), 'Ereignisse amt_besuch: ' + J(ev_v.map(e => e.daten)));
    // ohne Geld: Abriss der Stufe, die den Brief zog (weiterbauen, bis ein Brief kommt; dann Bargeld leer)
    let abriss = false;
    for (const [id, teil] of [['B7', 'einfriedung'], ['B4', 'anbau'], ['B4', 'anbau'], ['B5', 'werkstatt'], ['B5', 'werkstatt']]) {
      const s = (stand(T, id).bauteil === teil ? stand(T, id).stufe : 0) + 1, vorher = T.Bau.amt.length;
      gib(T, 10000000); const r = baue(w, id, teil, 0, false); if (!r.ok) { ok('BU7', false, id + ' ' + J(r)); return; }
      n++; ok('BU7', (T.Bau.amt.length - vorher) === (brief_soll(id, s) ? 1 : 0), id + ' Stufe ' + s + ': Brief falsch');
      if (T.Bau.amt.length === vorher) continue;
      const A1 = T.Bau.amt[T.Bau.amt.length - 1]; leer(T); const k1 = kasse(T, Am.id);
      T.W.uhr.t = A1.besuch_t + 1; T.W.schritt(); const nach = stand(T, A1.platz);
      ok('BU7', A1.erledigt === 'abriss' && nach.stufe === A1.stufe - 1 && (A1.stufe > 1 ? nach.bauteil === A1.bauteil : nach.bauteil === null) && kasse(T, Am.id) === k1, 'Abriss: ' + J(A1) + ' nachher ' + J([nach.bauteil, nach.stufe]));
      abriss = true; break;
    }
    ok('BU7', abriss, 'kein Brief in den weiteren Stufen (Abriss nicht geprüft)');
    // Abriss bei höherer Stufe mit Baustelle: nur die jüngste Stufe weg, Material der Baustelle zurück (W-K3-6)
    { const w3 = welt(), T3 = w3.T; baue(w3, 'B1', 'stellplatz'); baue(w3, 'B1', 'stellplatz'); material(w3, 40); an_platz(T3, 'B1'); T3.Bau.beginne('B1', 'stellplatz');
      const m3 = T3.Bau.material; T3.Bau.schmier_bis = null; T3.Bau.amt.push({ nr: 1, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: T3.W.uhr.t, besuch_t: T3.W.uhr.t + 10, erledigt: null }); T3.Bau.amt_nr = 1; leer(T3);
      T3.W.uhr.t += 20; T3.W.schritt(); const S3 = stand(T3, 'B1');
      ok('BU7', S3.stufe === 1 && S3.bauteil === 'stellplatz' && !S3.baustelle && T3.Bau.material === m3 + STUFEN.stellplatz[2][0], 'Abriss oben mit Baustelle: ' + J(S3) + ' Material ' + (T3.Bau.material - m3)); }
    // zwei Welten gleich (fester Zufall)
    const w2 = welt(); for (const [id, teil] of plan.slice(0, 6)) { gib(w2.T, 10000000); baue(w2, id, teil, 0, false); }
    const a1 = T.Bau.amt.filter(a => ['B1', 'B2'].includes(a.platz)).map(a => [a.platz, a.stufe]), a2 = w2.T.Bau.amt.map(a => [a.platz, a.stufe]);
    ok('BU7', J(a1) === J(a2), 'zwei Welten verschieden: ' + J(a1) + ' / ' + J(a2));
  });

  // ---------- BU8 Schmieren ----------
  versuch('BU8', () => {
    const w = welt(), T = w.T, Am = amt(w); leer(T);
    if (bis(T, Am, false)) { an_laden(T, Am); gib(T, 50000); ok('BU8', T.Bau.schmiere(Am.id).grund === 'zu', 'bei geschlossenem Amt geschmiert: ' + J(T.Bau.schmiere(Am.id))); leer(T); } else ok('BU8', false, 'Amt nie zu (Prüfung zahnlos)');
    bis(T, Am, true); an_laden(T, Am); ok('BU8', T.Bau.schmiere(Am.id).grund === 'kein_geld', 'ohne Geld geschmiert: ' + J(T.Bau.schmiere(Am.id)));
    gib(T, 50000);
    an(T, (Am.tuer ? Am.tuer[0] : Am.x) + SOLL.laden_m + 2, Am.tuer ? Am.tuer[1] : Am.y); ok('BU8', T.Bau.schmiere(Am.id).grund === 'zu_weit', 'zu weit geschmiert');
    an_laden(T, Am); const L = baumarkt(w); an_laden(T, L); ok('BU8', T.Bau.schmiere(L.id).grund === 'falscher_laden', 'im Baumarkt geschmiert');
    // einen Brief erzwingen: Stufen bauen, bis einer kommt (fester Zufall) – vorher nicht schmieren
    let brief = null; const plan = [['B1', 'stellplatz'], ['B1', 'stellplatz'], ['B1', 'stellplatz'], ['B2', 'lager'], ['B2', 'lager'], ['B2', 'lager'], ['B7', 'einfriedung'], ['B7', 'einfriedung'], ['B7', 'einfriedung']];
    for (const [id, teil] of plan) { gib(T, 10000000); baue(w, id, teil, 0, false); brief = T.Bau.amt.find(a => !a.erledigt); if (brief) break; }
    ok('BU8', !!brief, 'kein Brief in ' + plan.length + ' Stufen (Prüfung zahnlos)');
    if (brief) {
      leer(T); gib(T, 50000); bis(T, Am, true); if (T.W.uhr.t >= brief.besuch_t) ok('BU8', false, 'Amt erst nach dem Besuch offen');
      an_laden(T, Am); const k0 = alles_geld(T), b1 = bar(T);
      const r = w.A.tue('bau_schmieren', Am.id); ok('BU8', r.ok && b1 - bar(T) === SOLL.schmier_pf && alles_geld(T) === k0, 'schmieren über die Aktionsschicht: ' + J(r.roh || r) + ' bar −' + (b1 - bar(T)));
      const P = T.G.stand('person:amt'); ok('BU8', P && P.s + P.w >= SOLL.schmier_pf, 'Geld nicht bei der Person: ' + J(P));
      const st = stand(T, brief.platz).stufe, b2 = bar(T); T.W.uhr.t = brief.besuch_t + 1; T.W.schritt();
      ok('BU8', brief.erledigt === 'abgewendet' && stand(T, brief.platz).stufe === st && bar(T) === b2, 'Besuch nach Schmieren: ' + J(brief) + ' bar ' + (bar(T) - b2));
      // keine neuen Briefe während 30 Tagen
      const n0 = T.Bau.amt.length; for (const [id, teil] of [['B6', 'zwinger'], ['B6', 'zwinger'], ['B3', 'sitzplatz'], ['B3', 'sitzplatz']]) { gib(T, 10000000); baue(w, id, teil, 0, false); }
      ok('BU8', T.Bau.amt.length === n0, 'Briefe trotz Schmieren: ' + (T.Bau.amt.length - n0));
      ok('BU8', Math.abs(T.Bau.schmier_bis - (r.roh.t + SOLL.schmier_tage * TAG)) < 1e-6, 'Schmieren wirkt nicht 30 Tage: ' + (T.Bau.schmier_bis - r.roh.t) / TAG);
      // nach 30 Tagen wieder: ein Besuch kurz vor dem Ende wird abgewendet, einer danach nicht
      const t1 = r.roh.t + SOLL.schmier_tage * TAG; gib(T, 1000000);
      T.Bau.amt.push({ nr: T.Bau.amt_nr + 1, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: t1 - 3 * TAG, besuch_t: t1 - 60, erledigt: null }, { nr: T.Bau.amt_nr + 2, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: t1 - 2 * TAG, besuch_t: t1 + 60, erledigt: null }); T.Bau.amt_nr += 2;
      const a = T.Bau.amt.slice(-2); T.W.uhr.t = Math.max(T.W.uhr.t, t1 + 120); T.W.schritt();
      ok('BU8', a[0].erledigt === 'abgewendet' && a[1].erledigt === 'strafe', 'Grenze 30 Tage: ' + J(a.map(x => x.erledigt)));
    }
  });

  // ---------- BU9 Nutzen ----------
  versuch('BU9', () => {
    const w = welt(), T = w.T, N0 = T.Bau.nutzen();
    ok('BU9', N0.stellplaetze === BP.grundstueck.stellplaetze && N0.werkstatt === 1 && N0.ertrag === 1 && N0.lager === 0 && !N0.versteckt && !N0.sicher && N0.hund === 0, 'Anfang: ' + J(N0));
    baue(w, 'B1', 'stellplatz'); ok('BU9', T.Bau.nutzen().stellplaetze === BP.grundstueck.stellplaetze + 1 && !T.Bau.nutzen().versteckt, 'Stellplatz: ' + J(T.Bau.nutzen()));
    baue(w, 'B1', 'stellplatz'); ok('BU9', T.Bau.nutzen().versteckt === 1 && !T.Bau.nutzen().sicher, 'Carport: ' + J(T.Bau.nutzen()));
    baue(w, 'B1', 'stellplatz'); ok('BU9', T.Bau.nutzen().sicher === 1 && T.Bau.nutzen().stellplaetze === BP.grundstueck.stellplaetze + 1, 'Garage: ' + J(T.Bau.nutzen()));
    const L = [50, 150, 300]; for (let s = 0; s < 3; s++) { baue(w, 'B2', 'lager'); ok('BU9', T.Bau.nutzen().lager === L[s] && (s < 2 ? !T.Bau.nutzen().lager_schutz : T.Bau.nutzen().lager_schutz), 'Lager ' + (s + 1) + ': ' + J(T.Bau.nutzen())); }
    for (let s = 2; s <= 3; s++) { baue(w, 'B5', 'werkstatt'); ok('BU9', T.Bau.nutzen().werkstatt === s, 'Werkstatt ' + s + ': ' + J(T.Bau.nutzen())); }
    for (let s = 1; s <= 3; s++) { baue(w, 'B7', 'einfriedung'); ok('BU9', T.Bau.nutzen().schutz === s && T.Bau.nutzen().sichtschutz === (s >= 2), 'Einfriedung ' + s + ': ' + J(T.Bau.nutzen())); }
    baue(w, 'B6', 'zwinger'); ok('BU9', T.Bau.nutzen().hund === 0, 'Hütte = Hund'); baue(w, 'B6', 'zwinger'); ok('BU9', T.Bau.nutzen().hund === 1, 'Zwinger ohne Hund');
    baue(w, 'B3', 'sitzplatz'); ok('BU9', T.Bau.nutzen().treff === 1, 'Sitzecke'); baue(w, 'B3', 'sitzplatz'); ok('BU9', T.Bau.nutzen().treff === 2, 'Grillplatz');
    for (let s = 2; s <= 3; s++) { baue(w, 'B4', 'anbau'); ok('BU9', T.Bau.nutzen().ertrag === s, 'Anbau ' + s + ': ' + J(T.Bau.nutzen())); }
    const w2 = welt(); baue(w2, 'B6', 'sportecke'); ok('BU9', w2.T.Bau.nutzen().training === 1, 'Korb'); baue(w2, 'B6', 'sportecke'); ok('BU9', w2.T.Bau.nutzen().training === 2, 'Hantelbank');
    baue(w2, 'B2', 'stellplatz'); ok('BU9', w2.T.Bau.nutzen().stellplaetze === BP.grundstueck.stellplaetze + 1, 'Stellplatz auf B2 zählt nicht');
  });

  // ---------- BU10 Zustand ----------
  versuch('BU10', () => {
    const w = welt(), T = w.T; baue(w, 'B1', 'stellplatz'); material(w, 20); an_platz(T, 'B2'); T.Bau.beginne('B2', 'lager'); T.Bau.arbeite('B2');
    const L = baumarkt(w); gib(T, 100000); bis(T, L, true); an_laden(T, L); T.Bau.bestelle(L.id, 7);
    T.Bau.schmier_bis = T.W.uhr.t + 5 * TAG; T.Bau.amt.push({ nr: 99, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: T.W.uhr.t, besuch_t: T.W.uhr.t + 2 * TAG, erledigt: null }); T.Bau.amt_nr = 99;
    const Z = JSON.parse(JSON.stringify(T.Bau.zustand_lies()));
    const w2 = welt(T.W.uhr.t), T2 = w2.T; T2.W.uhr.t = T.W.uhr.t;
    const r = T2.Bau.zustand_schreibe(JSON.parse(JSON.stringify(Z))); ok('BU10', r && r.ok, 'schreiben: ' + J(r));
    ok('BU10', J(T2.Bau.zustand_lies()) === J(Z), 'hin und zurück verschieden');
    ok('BU10', stand(T2, 'B1').stufe === 1 && stand(T2, 'B2').baustelle && stand(T2, 'B2').baustelle.bauteil === 'lager', 'Plätze: ' + J(T2.Bau.plaetze()));
    // Wirkung: weiterarbeiten, Lieferung kommt, Schmieren wirkt
    an_platz(T2, 'B2'); let k = 0; while (stand(T2, 'B2').baustelle && k < 20) { T2.Bau.arbeite('B2'); k++; }
    ok('BU10', stand(T2, 'B2').stufe === 1 && k === 3, 'Weiterbauen nach dem Laden: ' + k + ' × statt 3');
    const m0 = T2.Bau.material; vor(T2, SOLL.liefer_h + 1); ok('BU10', T2.Bau.material === m0 + 7, 'Lieferung nach dem Laden: ' + (T2.Bau.material - m0));
    T2.W.uhr.t += 2 * TAG; T2.W.schritt(); const a = T2.Bau.amt.find(x => x.nr === 99); ok('BU10', a && a.erledigt === 'abgewendet', 'Amt nach dem Laden: ' + J(a));
    // kaputt: nichts geändert
    const vor_ = J(T2.Bau.zustand_lies());
    const Z2 = JSON.parse(vor_), mit = f => { const x = JSON.parse(vor_); f(x); return x; };
    const faelle = [null, 7, {}, mit(x => { x.plaetze.B1 = { bauteil: 'garage', stufe: 1, baustelle: null }; }), mit(x => { x.material = -1; }), mit(x => { x.plaetze.B1 = { bauteil: 'stellplatz', stufe: 4, baustelle: null }; }),
      mit(x => { x.plaetze.B9 = { bauteil: null, stufe: 0, baustelle: null }; }), mit(x => { x.plaetze.B7 = { bauteil: 'stellplatz', stufe: 1, baustelle: null }; }),
      mit(x => { x.lieferungen = [{ t: 1, n: -3 }]; }), mit(x => { x.lieferungen = [{ t: 1, n: SOLL.hof }]; x.material = 1; }), mit(x => { x.amt = [{ nr: 1, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: 0, besuch_t: 1, erledigt: null }, { nr: 1, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: 0, besuch_t: 1, erledigt: null }]; x.amt_nr = 1; }),
      mit(x => { x.amt = [{ nr: 5, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: 0, besuch_t: 1, erledigt: null }]; x.amt_nr = 2; }), mit(x => { x.amt = [{ nr: 1, platz: 'B1', bauteil: 'stellplatz', stufe: 1, brief_t: 0, besuch_t: 1, erledigt: 'vielleicht' }]; x.amt_nr = 1; }),
      mit(x => { x.ladung = { auto: 'A', n: SOLL.ladung + 1 }; }), mit(x => { x.klau_bis = { L999: 5 }; }), mit(x => { delete x.z.stufen; }), mit(x => { x.nr = -1; }), mit(x => { x.aus = [{ art: 5 }]; }),
      (() => { const x = JSON.parse(J(Z)); x.plaetze.B2.baustelle.getan_s = x.plaetze.B2.baustelle.soll_s; return x; })(), mit(x => { x.schmier_bis = 'morgen'; }), mit(x => { x.traegt = SOLL.klau_n + 1; })];
    ok('BU10', T2.Bau.zustand_schreibe(Z2).ok, 'eigener Zustand abgelehnt (Fälle zahnlos)'); T2.Bau.zustand_schreibe(JSON.parse(vor_));
    for (const kaputt of faelle) {
      const rr = T2.Bau.zustand_schreibe(kaputt); ok('BU10', rr && rr.ok === false && J(T2.Bau.zustand_lies()) === vor_, 'kaputt angenommen: ' + J(kaputt).slice(0, 120));
    }
  });

  // ---------- BU11 Ränder ----------
  versuch('BU11', () => {
    const w = welt(), T = w.T; T.Bau.schmier_bis = Infinity; material(w, 100); an_platz(T, 'B1');
    ok('BU11', T.Bau.beginne('B1', 'lager').grund === 'nicht_erlaubt', 'Lager auf B1');
    ok('BU11', T.Bau.beginne('B1', 'garage').grund === 'nicht_erlaubt', 'unbekanntes Bauteil');
    ok('BU11', T.Bau.beginne('B2', 'stellplatz').grund === 'zu_weit', 'B2 von B1 aus');
    ok('BU11', T.Bau.arbeite('B1').grund === 'keine_baustelle', 'Arbeit ohne Baustelle');
    T.Bau.beginne('B1', 'stellplatz'); ok('BU11', T.Bau.beginne('B1', 'stellplatz').grund === 'baustelle', 'zweimal angefangen');
    while (stand(T, 'B1').baustelle) T.Bau.arbeite('B1');
    an_platz(T, 'B5'); ok('BU11', T.Bau.beginne('B5', 'werkstatt').ok, 'Werkstatt Stufe 2 auf B5'); while (stand(T, 'B5').baustelle) T.Bau.arbeite('B5');
    an_platz(T, 'B2'); T.Bau.beginne('B2', 'lager'); while (stand(T, 'B2').baustelle) T.Bau.arbeite('B2');
    ok('BU11', T.Bau.beginne('B2', 'werkstatt').grund === 'belegt', 'anderes Bauteil auf belegtem Platz');
    const w2 = welt(); w2.T.Bau.schmier_bis = Infinity; for (let i = 0; i < 3; i++) baue(w2, 'B1', 'stellplatz'); material(w2, 50); an_platz(w2.T, 'B1'); ok('BU11', w2.T.Bau.beginne('B1', 'stellplatz').grund === 'hoechste_stufe', 'über Garage hinaus');
    const w3 = welt(); an_platz(w3.T, 'B1'); ok('BU11', w3.T.Bau.beginne('B1', 'stellplatz').grund === 'kein_material', 'ohne Material');
    material(w3, 6); an_platz(w3.T, 'B1'); w3.T.auto = { id: 'A', modell: 'kastenwagen', x: w3.T.W.spieler.x, y: w3.T.W.spieler.y }; ok('BU11', w3.T.Bau.beginne('B1', 'stellplatz').grund === 'im_auto', 'im Auto angefangen'); w3.T.auto = null;
    w3.T.Q.gewahrsam = true; ok('BU11', w3.T.Bau.beginne('B1', 'stellplatz').grund === 'gewahrsam', 'in Gewahrsam angefangen'); w3.T.Q.gewahrsam = false;
    const t0 = w3.T.W.uhr.t, m0 = w3.T.Bau.material; w3.T.Bau.beginne('B1', 'stellplatz'); an(w3.T, 0, 0); ok('BU11', w3.T.Bau.arbeite('B1').grund === 'zu_weit' && w3.T.W.uhr.t === t0, 'weit weg gearbeitet');
    ok('BU11', w3.T.Bau.material === m0 - 6, 'Material beim Anfang nicht verbraucht');
    ok('BU11', w3.T.Bau.R.crew === false, 'Crew baut schon (K3: vorbereitet, aus)');
    { const Wa = w3.T.Wa, u = Wa.unterwegs; Wa.unterwegs = () => true; an_platz(w3.T, 'B1'); ok('BU11', w3.T.Bau.arbeite('B1').grund === 'unterwegs', 'unterwegs gearbeitet'); Wa.unterwegs = u; }
  });
}

// ---------- Ergebnis ----------
let gruen = 0; const zeilen = [];
for (const n of PRUEF) {
  if (NUR && !NUR.includes(n)) { zeilen.push(n + ': nicht geprüft'); continue; }
  const f = E[n] || ['nicht gelaufen']; if (f.length === 0) { gruen++; zeilen.push(n + ': grün'); } else zeilen.push(n + ': ROT – ' + f.slice(0, 6).join(' | '));
}
for (const z of zeilen) log(z);
const ges = NUR ? NUR.length : PRUEF.length;
log('ERGEBNIS: ' + gruen + ' von ' + ges + ' Prüfungen grün');
if (process.env.BU_BELEG) fs.writeFileSync(process.env.BU_BELEG, beleg.join('\n') + '\n');
process.exit(gruen === ges ? 0 : 1);
