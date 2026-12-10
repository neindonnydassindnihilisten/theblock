// THE BLOCK – Prüfung „Ein Speicherweg, Teil b: eigene Autos und Inventar“ (Strang M, Paket Ü1b; Auftrag 2026-12-10-0818-ue1b; Bauzettel docs/plan/bauzettel-speicherweg-mh.md Abschnitt Ü1b).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert: art/karte3/ue1/speicherweg-b-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-speicherweg-b.cjs   (SPWB_GEGEN=<art>: absichtlich falscher Kern – Gegenproben, siehe unten)
// SWB1 Autos und Inventar sind angemeldet (fehlende({streng}) leer) · SWB2 eigene Autos: Speichern → JSON → frische Welt → Laden gibt dieselben Wagen (Lage, Zustand, Tuning, Wrack in der Garage),
//   sie stehen in Autoklau (einsteigbar), ein Spielschritt danach ändert nichts, ein neuer Kauf bekommt eine neue Kennung, ein Wrack lässt sich holen
// SWB3 Inventar: Getragenes, Tasche, Sturmhaube auf, Beute und Ablagen gleich nach dem Laden (auch Tempo und „vermummt“)
// SWB4 kaputte Teile (unbekanntes Modell, doppelte Kennung, Tuning über der Stufe, fremdes Ding, Sturmhaube auf ohne Sturmhaube, fremde Ablage, zu viel getragen) → abgelehnt, nichts geändert
// SWB6 (zweiter Prüfer Ü1b, Befund 7): ein Stand, den die Kerne auf ihrem eigenen Weg erzeugen (Tuning am Tuner, Nitro ab Werk, Wrack abgeschleppt, Ausrüstung im Laden gekauft, kleine Beute ohne Tasche), wird angenommen und gleich geladen
// SWB7 (Befund 5): ein zweites Laden in dieselbe Welt wird abgelehnt (nicht_frisch)
// SWB5 ein Stand der Fassung 5 ohne diese beiden Teile (gespeichert mit Ü1) lädt, Autos und Inventar bleiben frisch (W-Ü1b-2)
// Das Soll kommt aus den Kernen (AH.besitz, AK.wagen, I.getragen, I.lagerung) – nie aus dem Spielstand (LM14).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const PRUEF = ['SWB1', 'SWB2', 'SWB3', 'SWB4', 'SWB5', 'SWB6', 'SWB7'];
const GEGEN = process.env.SPWB_GEGEN || '';
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); } };
const J = x => JSON.stringify(x);

const html = fs.readFileSync(path.join(ROOT, process.env.SPWB_DATEI || 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const SP3 = require(path.join(ROOT, 'src/k3/spielstand.js'));

// ---------- Gegenproben (nach dem Laden der Module) ----------
const huelle = (name, f) => { if (typeof SP3[name] === 'function') { const o = SP3[name]; SP3[name] = (...a) => f(o(...a)); } };
// autos_fehlt: Autos nicht angemeldet → SWB1, SWB2 rot
if (GEGEN === 'autos_fehlt' && SP3.melde_kerne_an) { const o = SP3.melde_kerne_an; SP3.melde_kerne_an = (Sp, T, x) => { const A = T.AH; T.AH = null; try { return o(Sp, T, x); } finally { T.AH = A; } }; }
// tuning: Laden vergisst das Tuning → SWB2 rot
if (GEGEN === 'tuning') huelle('teil_autos', t => { const s = t.schreibe; t.schreibe = d => s(Object.assign({}, d, { besitz: d.besitz.map(e => Object.assign({}, e, { tuning: {} })) })); return t; });
// wagen: Laden legt die Wagen nicht in Autoklau (nicht einsteigbar, nicht auf der Straße) → SWB2 rot
if (GEGEN === 'wagen') huelle('teil_autos', t => { const s = t.schreibe; t.schreibe = d => { const r = s(d); const AH = t.quelle; for (const e of AH.besitz) if (AH.AK.wagen.includes(e.w)) AH.AK.nimm(e.w); return r; }; return t; });
// zaehler: Laden setzt die Kennungs-Zählung nicht → SWB2 rot (der nächste Kauf hieße wieder E1)
if (GEGEN === 'zaehler') huelle('teil_autos', t => { const s = t.schreibe; t.schreibe = d => { const r = s(d); t.quelle.n = 0; return r; }; return t; });
// lager: Laden vergisst die Ablagen → SWB3 rot
if (GEGEN === 'lager') huelle('teil_inventar', t => { const s = t.schreibe; t.schreibe = d => s(Object.assign({}, d, { lagerung: [] })); return t; });
// pruef: Prüfung nimmt alles an → SWB4 rot
if (GEGEN === 'pruef') { huelle('teil_autos', t => { t.pruefe = () => true; return t; }); huelle('teil_inventar', t => { t.pruefe = () => true; return t; }); }
// sperre: Laden sperrt die Bordsteinplätze unter den Wagen nicht (zweiter Prüfer Befund 4) → SWB2 rot
if (GEGEN === 'sperre') huelle('teil_autos', t => { const s = t.schreibe; t.schreibe = d => { const r = s(d), AK = t.quelle.AK; for (const [id] of [...AK.sperre]) { AK.sperre.delete(id); AK.V.belegt.delete(id); } return r; }; return t; });
// zu_streng: Prüfung lehnt Nitro ab (ein echter Stand wäre unladbar) → SWB6 rot
if (GEGEN === 'zu_streng') huelle('teil_autos', t => { const p = t.pruefe; t.pruefe = d => p(d) && !d.besitz.some(e => e.tuning.nitro); return t; });
// doppelt: zweites Laden erlaubt (Befund 5) → SWB7 rot
if (GEGEN === 'doppelt' && SP3.Spielstand) SP3._doppelt = true;
// streng: ein Teil, der im Stand fehlt, wird abgelehnt (wie vor Ü1b) → SWB5 rot
if (GEGEN === 'streng' && SP3.Spielstand) SP3._nachgereicht_aus = true;

function welt() { return nodeWelt(html, 11 * 3600, 1).T; }
const bar = T => { const t = T.G.stand('sp:bar'); return t ? t.s + t.w : null; };
// Soll am Kern: die eigenen Wagen, wie sie in der Welt stehen
const autosAmKern = T => ({ n: T.AH.n, besitz: T.AH.besitz.map(e => { const w = e.w; return { id: e.id, modell: e.modell, name: e.name, preis_dm: e.preis_dm, kaputt: !!e.kaputt,
  x: +w.x.toFixed(3), y: +w.y.toFixed(3), a: +(w.a || 0).toFixed(3), zustand: w.zustand ?? 100, tuning: w.tuning, fahrwerte: w.fahrwerte, farbe: w.farbe, l: w.l, b: w.b, in_ak: T.AK.wagen.includes(w), sperre: [...T.AK.sperre].filter(([, x]) => x === w).map(x => x[0]).sort(), belegt: [...T.AK.sperre].filter(([, x]) => x === w).every(([id]) => T.AK.V.belegt.has(id)) }; }) });
const invAmKern = T => ({ getragen: T.I.getragen, tasche: T.I.tasche, auf: T.I.auf, lagerung: [...T.I.lagerung.entries()].filter(([, L]) => L.length).sort(), tempo: T.I.tempo_faktor(), vermummt: T.I.vermummt() });

// eine Welt mit zwei eigenen Wagen (einer getunt und angeschlagen, einer Wrack in der Garage) und vollem Inventar mit Ablage
function veraendert() {
  const T = welt(), H = T.AH.haendler[0], s = T.W.spieler;
  s.x = H.x + 10; s.y = H.y; T.W.schritt();
  T.G.schoepfe('sp:bar', 10000000, 's', 'entwickler');
  const k1 = T.AH.kaufe(T.AH.angebot[1].modell), k2 = T.AH.kaufe(T.AH.angebot[0].modell);
  if (!k1.ok || !k2.ok) throw new Error('Kauf ging nicht: ' + J([k1, k2]));
  const w1 = k1.w; w1.tuning = { motor: 2, reifen: 1, nitro: 1 }; w1.fahrwerte = T.AH.fahrwerte(w1.tuning); w1.zustand = 40;
  // w1 bleibt auf seinem Stellplatz (dort ist der Bordsteinplatz gesperrt – zweiter Prüfer Befund 4)
  const e2 = T.AH.eintrag(k2.w.besitz); k2.w.zustand = 0; T.AK.nimm(k2.w); e2.kaputt = true; k2.w.kaputt = true;
  T.W.schritt();
  // Inventar: Sturmhaube (auf), Brecheisen, Tasche, große Beute; in einem Versteck Handschuhe und Seil
  const I = T.I; I.getragen.push({ d: 'sturmhaube' }, { d: 'brecheisen' }); I.tasche = true; I.auf = true;
  const pb = I.packe_beute('[Platzhalter-Beute]', 3.5, 650000); if (!pb.ok) throw new Error('Beute: ' + J(pb));
  const U = T.Q.D.unterschlupfe[0]; I.lager_von(U.id).push({ d: 'handschuhe' }, { d: 'seil' });
  T.W.schritt();
  return T;
}

versuch('SWB1', () => {
  const T = welt();
  ok('SWB1', !!T.AH && !!T.I, 'Autohändler oder Inventar fehlt in der Node-Welt');
  const f = T.Sp.fehlende({ streng: true });
  ok('SWB1', f.length === 0, 'fehlende({streng}) meldet: ' + J(f));
  const Z = T.Sp.lies().zusatz || {};
  ok('SWB1', Z.autos && Array.isArray(Z.autos.besitz), 'Autos stehen nicht im Spielstand');
  ok('SWB1', Z.inventar && Array.isArray(Z.inventar.getragen), 'Inventar steht nicht im Spielstand');
  log('SWB1 angemeldet: ' + T.Sp.angemeldet().join(', ') + ' · fehlende(streng): ' + J(f));
});

let gespeichert = null, vorherA = null, vorherI = null;
versuch('SWB2', () => {
  const T = veraendert();
  const r = T.Sp.speichere({ entwickler: true }); ok('SWB2', r && r.ok, 'speichere: ' + J(r && r.grund)); if (!r || !r.ok) return;
  gespeichert = JSON.parse(J(r.stand)); vorherA = autosAmKern(T); vorherI = invAmKern(T);
  ok('SWB2', vorherA.besitz.length === 2 && vorherA.besitz.some(e => e.kaputt) && vorherA.besitz.some(e => !e.kaputt && e.in_ak && e.tuning.motor === 2), 'Ausgangslage falsch (Prüfung zahnlos): ' + J(vorherA).slice(0, 300));
  const T2 = welt();
  ok('SWB2', T2.AH.besitz.length === 0, 'frische Welt hat schon eigene Wagen');
  const l = T2.Sp.lade(JSON.parse(J(gespeichert))); ok('SWB2', l && l.ok && !l.warnung, 'lade: ' + J(l)); if (!l || !l.ok) return;
  const nach = autosAmKern(T2);
  ok('SWB2', J(nach) === J(vorherA), 'Autos nach Laden ≠ vorher:\n  ' + J(nach).slice(0, 400) + '\n  Soll ' + J(vorherA).slice(0, 400));
  ok('SWB2', vorherA.besitz.some(e => e.sperre.length), 'Ausgangslage ohne gesperrten Bordsteinplatz (zahnlos für die Sperre)');
  // 40 Spielschritte in beiden Welten (zweiter Prüfer Befund 8: nach 30 Schritten kommt ein Wagen auf die Spur): gleich wie in der Welt, die gespeichert hat
  for (let i = 0; i < 40; i++) { T.W.schritt(); T2.W.schritt(); }
  const a40 = autosAmKern(T), b40 = autosAmKern(T2);
  ok('SWB2', J(b40) === J(a40), 'Autos nach 40 Schritten anders als in der gespeicherten Welt:\n  ' + J(b40).slice(0, 300) + '\n  Soll ' + J(a40).slice(0, 300));
  // ein neuer Kauf bekommt eine neue Kennung (keine doppelte E1)
  const H = T2.AH.haendler[0]; T2.W.spieler.x = H.x + 10; T2.W.spieler.y = H.y;
  T2.G.schoepfe('sp:bar', 10000000, 's', 'entwickler');
  const k3 = T2.AH.kaufe(T2.AH.angebot[0].modell);
  ok('SWB2', k3.ok && !vorherA.besitz.some(e => e.id === k3.e.id), 'neuer Kauf nach Laden: ' + J(k3.ok ? k3.e.id : k3.grund) + ' (Kennungen vorher ' + vorherA.besitz.map(e => e.id) + ')');
  // das Wrack lässt sich reparieren und holen
  const wr = T2.AH.besitz.find(e => e.kaputt); const h = wr ? T2.AH.hole(wr.id) : null;
  ok('SWB2', h && h.ok && h.dm > 0 && T2.AK.wagen.includes(wr.w), 'Wrack holen nach Laden: ' + J(h && (h.ok ? h.dm : h.grund)));
  // einsteigen in den heilen Wagen (Autoklau versuche, wie Taste F)
  { const e1 = T2.AH.besitz.find(e => !e.kaputt && e.id !== (k3.ok ? k3.e.id : '')), w = e1.w; T2.W.spieler.x = w.x + Math.cos(w.a + Math.PI / 2) * 1.6; T2.W.spieler.y = w.y + Math.sin(w.a + Math.PI / 2) * 1.6;
    const v = T2.AK.versuche(); ok('SWB2', v && v.ok, 'einsteigen nach Laden: ' + J(v)); }
  // zweiter Durchgang auf der geladenen Welt
  const T3 = welt(), r2 = (() => { const T4 = welt(); T4.Sp.lade(JSON.parse(J(gespeichert))); return T4.Sp.speichere({ entwickler: true }); })();
  if (r2 && r2.ok) { const l3 = T3.Sp.lade(JSON.parse(J(r2.stand))); ok('SWB2', l3 && l3.ok && autosAmKern(T3).besitz.length === 2 && J(autosAmKern(T3).besitz.map(e => e.tuning)) === J(vorherA.besitz.map(e => e.tuning)), 'zweiter Durchgang: ' + J(l3)); }
  else ok('SWB2', false, 'zweites Speichern: ' + J(r2));
  log('SWB2 Autos: ' + vorherA.besitz.map(e => e.id + ' ' + e.modell + (e.kaputt ? ' Wrack' : ' Zustand ' + e.zustand + ' Tuning ' + J(e.tuning))).join('; ') + ' · nach Laden gleich · neuer Kauf ' + (k3.ok ? k3.e.id : '-') + ' · Wrack geholt ' + J(h && h.dm) + ' DM');
});

versuch('SWB3', () => {
  if (!gespeichert) { ok('SWB3', false, 'kein Stand'); return; }
  ok('SWB3', vorherI.getragen.length === 3 && vorherI.tasche && vorherI.auf && vorherI.lagerung.length === 1 && vorherI.vermummt, 'Ausgangslage falsch (zahnlos): ' + J(vorherI));
  const T2 = welt(); const f = J(invAmKern(T2));
  ok('SWB3', f !== J(vorherI), 'frische Welt hat schon dasselbe Inventar');
  const l = T2.Sp.lade(JSON.parse(J(gespeichert))); ok('SWB3', l && l.ok, 'lade: ' + J(l)); if (!l || !l.ok) return;
  T2.W.schritt();
  const nach = invAmKern(T2);
  ok('SWB3', J(nach) === J(vorherI), 'Inventar nach Laden ≠ vorher:\n  ' + J(nach) + '\n  Soll ' + J(vorherI));
  log('SWB3 Inventar: ' + J(vorherI));
});

function kaputtProbe(n, aendere, grundSoll) {
  if (!gespeichert || !gespeichert.zusatz) { ok(n, false, 'kein gespeicherter Stand mit zusatz'); return null; }
  const S = JSON.parse(J(gespeichert)); aendere(S); S.siegel = SP3.siegel(S);
  const T = welt(), v = { bar: bar(T), t: T.W.uhr.t, a: J(autosAmKern(T)), i: J(invAmKern(T)), ak: T.AK.wagen.length };
  const r = T.Sp.lade(S);
  ok(n, r && !r.ok && String(r.grund).startsWith(grundSoll), 'kaputter Stand angenommen oder falscher Grund: ' + J(r) + ' Soll ' + grundSoll);
  ok(n, T.W.uhr.t === v.t && bar(T) === v.bar && J(autosAmKern(T)) === v.a && J(invAmKern(T)) === v.i && T.AK.wagen.length === v.ak, 'nach Ablehnung etwas geändert');
  return r;
}
versuch('SWB4', () => {
  const r = [];
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].modell = '[gibt es nicht]'; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[1].id = S.zusatz.autos.besitz[0].id; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].tuning.motor = 9; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.n = 0; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.inventar.getragen.push({ d: '[fremdes Ding]' }); }, 'kaputt:zusatz.inventar'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.inventar.getragen = S.zusatz.inventar.getragen.filter(x => x.d !== 'sturmhaube'); }, 'kaputt:zusatz.inventar'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.inventar.lagerung.push(['[keine Ablage]', [{ d: 'seil' }]]); }, 'kaputt:zusatz.inventar'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.inventar.tasche = false; }, 'kaputt:zusatz.inventar'));   // große Beute ohne Tasche
  // zweiter Prüfer Ü1b, Befunde 1 und 2: was der Kern nie erzeugt
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].preis_dm = 1; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].l = 500; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].zustand = -50; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].farbe = 999; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { const e = S.zusatz.autos.besitz.find(x => x.kaputt); e.zustand = 100; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.autos.besitz[0].name = '[falsch]'; }, 'kaputt:zusatz.autos'));
  r.push(kaputtProbe('SWB4', S => { const T0 = welt(); const W1 = [...T0.Im.wohnungen.keys()][0]; S.zusatz.inventar.lagerung.push([W1, [{ d: 'seil' }]]); S.zusatz.inventar.lagerung.sort((a, b) => (a[0] < b[0] ? -1 : 1)); }, 'kaputt:zusatz.inventar'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.inventar.getragen.push({ d: 'sprengmittel' }); }, 'kaputt:zusatz.inventar'));
  r.push(kaputtProbe('SWB4', S => { S.zusatz.inventar.lagerung[0][1].push({ d: 'tresorbohrer' }); }, 'kaputt:zusatz.inventar'));
  log('SWB4 abgelehnt: ' + r.map(x => x && x.grund).join(', '));
});

versuch('SWB5', () => {
  if (!gespeichert) { ok('SWB5', false, 'kein Stand'); return; }
  const S = JSON.parse(J(gespeichert)); delete S.zusatz.autos; delete S.zusatz.inventar; S.siegel = SP3.siegel(S);
  const T = welt(), a0 = J(autosAmKern(T)), i0 = J(invAmKern(T));
  const r = T.Sp.lade(S); ok('SWB5', r && r.ok, 'Stand ohne Autos/Inventar (Ü1) abgelehnt: ' + J(r));
  if (r && r.ok) { ok('SWB5', J(autosAmKern(T)) === a0 && J(invAmKern(T)) === i0, 'Autos/Inventar nicht frisch'); ok('SWB5', T.L.leben === gespeichert.zusatz.leben.leben, 'übrige Teile nicht geladen'); }
  log('SWB5 Fassung 5 ohne autos/inventar: ' + J(r));
});

versuch('SWB6', () => {
  const T = welt(), AH = T.AH, s = T.W.spieler, H = AH.haendler[0];
  s.x = H.x + 10; s.y = H.y; T.W.schritt(); T.G.schoepfe('sp:bar', 100000000, 's', 'entwickler');
  // Nitro ab Werk: jedes Modell mit Nitro ab Werk kaufen
  const ab = [...AH.nitro_ab_werk].filter(m => AH.angebot.some(a => a.modell === m)); const kn = ab.map(m => AH.kaufe(m)); ok('SWB6', ab.length && kn.every(k => k.ok), 'Nitro ab Werk kaufen: ' + J(kn.map(k => k.ok || k.grund)));
  // Tuning am Tuner: den billigsten Wagen kaufen, zum Tuner stellen, einsteigen (T.auto), zwei Stufen Motor
  const k = AH.kaufe(AH.angebot[0].modell); ok('SWB6', k.ok, 'Kauf: ' + J(k.grund));
  const Tu = AH.tuner[0], w = k.w; T.AK.nimm(w); Object.assign(w, { x: Tu.x + 5, y: Tu.y, v: 0 }); T.AK.aufnehmen(w); T.auto = w;
  const t1 = AH.tune('motor'), t2 = AH.tune('motor'); T.auto = null; ok('SWB6', t1.ok && t2.ok && w.tuning.motor === 2, 'Tuning am Tuner: ' + J([t1, t2]));
  // Wrack über den Kern: der erste Nitro-Wagen auf Zustand 0, Spieler weit weg → abgeschleppt
  if (kn[0] && kn[0].ok) { kn[0].w.zustand = 0; s.x = H.x + 3000; s.y = H.y; for (let i = 0; i < 3; i++) T.W.schritt(); ok('SWB6', AH.eintrag(kn[0].w.besitz).kaputt, 'Wrack nicht abgeschleppt'); }
  // Ausrüstung im Laden gekauft, kleine Beute ohne Tasche
  const I = T.I, L = I.D.laeden.find(x => x.sortiment.includes('sturmhaube') && !x.unter_der_hand) || I.D.laeden[0];
  s.x = L.x + 0.5; s.y = L.y; T.W.schritt();
  const kb = I.kaufe('sturmhaube'); ok('SWB6', kb.ok, 'Sturmhaube kaufen: ' + J(kb));
  const pb = I.packe_beute('[Platzhalter-Beute]', 0.4, 120000); ok('SWB6', pb.ok && !I.tasche, 'kleine Beute ohne Tasche: ' + J(pb));
  T.W.schritt();
  const r = T.Sp.speichere({ entwickler: true }); ok('SWB6', r.ok, 'speichere: ' + J(r.grund)); if (!r.ok) return;
  const vA = J(autosAmKern(T)), vI = J(invAmKern(T));
  const T2 = welt(), l = T2.Sp.lade(JSON.parse(J(r.stand)));
  ok('SWB6', l.ok, 'Stand aus dem Kern-Weg abgelehnt: ' + J(l));
  if (l.ok) { ok('SWB6', J(autosAmKern(T2)) === vA, 'Autos ungleich: ' + J(autosAmKern(T2)).slice(0, 300)); ok('SWB6', J(invAmKern(T2)) === vI, 'Inventar ungleich: ' + J(invAmKern(T2))); }
  log('SWB6 Kern-Weg: ' + AH.besitz.map(e => e.id + ' ' + e.modell + (e.kaputt ? ' Wrack' : ' ' + J(e.w.tuning))).join('; ') + ' · Inventar ' + vI + ' · lade ' + J(l));
});
versuch('SWB7', () => {
  if (!gespeichert) { ok('SWB7', false, 'kein Stand'); return; }
  const T = welt(), l1 = T.Sp.lade(JSON.parse(J(gespeichert))), n1 = T.AH.besitz.length, l2 = T.Sp.lade(JSON.parse(J(gespeichert)));
  ok('SWB7', l1.ok && !l2.ok && l2.grund === 'nicht_frisch', 'zweites Laden in dieselbe Welt: ' + J([l1, l2]));
  ok('SWB7', T.AH.besitz.length === n1, 'nach dem zweiten Laden ' + T.AH.besitz.length + ' Wagen, Soll ' + n1);
  log('SWB7 zweites Laden: ' + J(l2));
});

let n = 0; const z = [];
for (const p of PRUEF) { const f = E[p] || []; if (!f.length) n++; z.push(p + (f.length ? ' ROT' : ' grün') + (f.length ? ': ' + f.slice(0, 4).join(' | ') : '')); }
const aus = (GEGEN ? 'GEGENPROBE ' + GEGEN + '\n' : '') + z.join('\n') + '\nERGEBNIS: ' + n + ' von ' + PRUEF.length + '\n' + beleg.join('\n') + '\n';
console.log(aus);
if (process.env.SPWB_AUS) fs.writeFileSync(process.env.SPWB_AUS, aus);
process.exit(n === PRUEF.length ? 0 : 1);
