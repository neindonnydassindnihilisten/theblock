// THE BLOCK – Prüfung Immobilien A5a: Wohnung kaufen, Unterschlupf, Fach, verkaufen (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a; Bauzettel docs/plan/bauzettel-immobilien-ab.md).
// Vor dem Kern geschrieben (Regel 14, F73; Ausgangswert art/karte3/immobilien-ausgangswert.txt). Gegenproben: test/k3-immobilien-mutationen.cjs (F65). Sollwerte in SOLL (F66).
// Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, immobilien-daten.json, geld-orte, gehwege, polizei2-daten – F58). Polizei II selbst: test/k3-immobilien-gesamt.cjs.
// Aufruf: node test/k3-immobilien.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), ID = lies('art/karte3/immobilien-daten.json'), GW = lies('art/karte3/gehwege.json'), P2D = lies('art/karte3/polizei2-daten.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/immobilien.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['I1 Daten', 'I2 Kaufen', 'I3 Unterschlupf', 'I4 Fach', 'I5 Verkaufen', 'I6 Unberührt und Gleichlauf', 'I7 Lücken nach dem zweiten Prüfer'];
const TAG = 86400, pf = dm => Math.round(dm * 100);
// Lauf 17 (A5c, Auftrag des Projektinhabers 29.11., 15:3x; Fassung 3 nach dem zweiten Prüfer: Faktor aus der alten Tabelle KLASSE – einfach 0,85, wohlhabend Mittel der Klassen 3–4 = 2,05): Wohnungen je Viertel nach Bewohnern – max(min_viertel, round(Bewohner / je_bewohner)); Bewohner aus wirtschaft.json (Spur D ändert sie)
const SOLL = { je_viertel_min: 3, je_bewohner: 3000, viertel: 7, basis_dm: 180000, faktor: { arm: 0.5, einfach: 0.85, wohlhabend: 2.05 }, nah_m: 5, verkauf: 0.60, gesucht_ab: 1, laden_m: 4 };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Immobilien A5a: Wohnung (test/k3-immobilien.cjs) ===');
let IM; try { IM = require(KERN); if (!IM.Immobilien) throw new Error('kein Immobilien im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/immobilien-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const kopie = o => JSON.parse(JSON.stringify(o));
const fehlerAus = f => (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : '');
function welt(o = {}) {
  const W = new K3.Welt({ saat: 1, uhr: { start: TAG + 10 * 3600, tempo: 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: kopie(WD), tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false, unterwegs: false, drin: null }; let k = null;
  if (o.mitKern !== false) { k = new IM.Immobilien({ wirtschaft: w, geld: g, daten: kopie(ID), fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin }); W.melde_an('immobilien', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  return { W, g, w, k, zs };
}
const an = (W, x, y) => { W.spieler = { x, y, blick: 0 }; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w }), konto = g => g.stand('sp:konto').s;
const leere = (g, id) => { const T = g.stand(id); if (T.s) g.vernichte(id, T.s, 'entwickler', { wie: 'nur_sauber' }); if (T.w) g.vernichte(id, T.w, 'entwickler', { wie: 'nur_schwarz' }); };
const erwarte = (f, name, r, soll) => { if (soll === true ? !(r && r.ok) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const nul = o => Object.values(o).every(v => v === 0);
const W1 = ID.wohnungen.find(x => x.s === 'einfach'), WA = ID.wohnungen.find(x => x.s === 'arm'), WR = ID.wohnungen.find(x => x.s === 'wohlhabend'), W2 = ID.wohnungen.filter(x => x.s === 'einfach')[1];

// ---------- I1 Daten ----------
{
  const f = [], H = new Map(WD.haeuser.map(h => [h.id, h])), T = GW.tueren, P = GW.punkte, lt = WD.laeden.filter(l => l.tuer).map(l => l.tuer), us = new Set(P2D.unterschlupfe.map(u => u.haus)), je = {};
  const bew = {}; for (const h of WD.haeuser) if (h.b > 0) bew[h.v] = (bew[h.v] || 0) + h.b;
  const sollV = v => Math.max(SOLL.je_viertel_min, Math.round((bew[v] || 0) / SOLL.je_bewohner)), sollN = Object.keys(bew).reduce((a, v) => a + sollV(v), 0);
  if (ID.wohnungen.length !== sollN) f.push(ID.wohnungen.length + ' Wohnungen statt ' + sollN);
  for (const x of ID.wohnungen) { const h = H.get(x.haus); je[x.viertel] = (je[x.viertel] || 0) + 1;
    if (!h || !(h.b > 0)) { f.push(x.id + ': kein Wohnhaus'); continue; } if (T[x.haus] !== x.tuer || Math.hypot(P[x.tuer][0] - x.x, P[x.tuer][1] - x.y) > 0.06) f.push(x.id + ': Tür nicht die Gehwegtür des Hauses');
    if (lt.some(t => Math.hypot(t[0] - x.x, t[1] - x.y) <= SOLL.laden_m)) f.push(x.id + ': Ladentür bis 4 m'); if (us.has(x.haus)) f.push(x.id + ': im Haus eines Unterschlupfs');
    if (x.s !== h.s || x.viertel !== h.v || x.preis_dm !== Math.round(SOLL.basis_dm * SOLL.faktor[h.s])) f.push(x.id + ': Schicht/Viertel/Preis ' + JSON.stringify([x.s, x.viertel, x.preis_dm])); }
  if (Object.keys(je).length !== SOLL.viertel || Object.entries(je).some(([v, n]) => n !== sollV(v))) f.push('je Viertel ' + JSON.stringify(je) + ' statt ' + JSON.stringify(Object.fromEntries(Object.keys(bew).sort().map(v => [v, sollV(v)]))));
  if (new Set(ID.wohnungen.map(x => x.haus)).size !== ID.wohnungen.length) f.push('zwei Wohnungen im selben Haus');
  { const tmp = path.join(os.tmpdir(), 'immo-frisch-' + process.pid + '.json'); if (!MUT) { cp.execSync('python3 tools/karte3/immobilien_daten.py ' + tmp, { cwd: ROOT, stdio: 'ignore' }); if (fs.readFileSync(tmp, 'utf8') !== fs.readFileSync(path.join(ROOT, 'art/karte3/immobilien-daten.json'), 'utf8')) f.push('immobilien-daten.json nicht frisch'); fs.unlinkSync(tmp); } }
  if (!W1 || !WA || !WR || !W2) f.push('Fall leer: nicht jede Schicht vertreten');
  // der Kern übernimmt die Daten (Preis in Pfennig)
  { const T = welt(); const k = T.k.wohnungen.get(W1.id); if (!k || T.k.preis(W1.id) !== pf(W1.preis_dm) || T.k.wohnungen.size !== ID.wohnungen.length) f.push('Kern: ' + JSON.stringify([!!k, T.k.preis(W1.id), T.k.wohnungen.size])); }
  pruef(PRUEF[0], !f.length, ID.wohnungen.length + ' Wohnungen, je Viertel nach Bewohnern (' + Object.keys(je).sort().map(v => je[v]).join('/') + '); Preise ' + ['arm', 'einfach', 'wohlhabend'].map(s => s + ' ' + Math.round(SOLL.basis_dm * SOLL.faktor[s]) + ' DM').join(', ') + fehlerAus(f));
}

// ---------- I2 Kaufen ----------
{
  const f = [], T = welt(), g = T.g, P = pf(W1.preis_dm), pid = T.w.pool.id;
  { let r; try { r = T.k.kaufen('W999'); } catch (e) { r = { ok: false, grund: 'Abbruch ' + e.message }; } erwarte(f, 'unbekannt', r, 'nicht_moeglich'); }
  an(T.W, W1.x + SOLL.nah_m + 0.1, W1.y); g.schoepfe('sp:bar', P, 's', 'entwickler'); erwarte(f, '5,1 m', T.k.kaufen(W1.id), 'zu_weit');
  an(T.W, W1.x + SOLL.nah_m - 0.1, W1.y); T.zs.stufe = SOLL.gesucht_ab; erwarte(f, 'gesucht', T.k.kaufen(W1.id), 'gesucht'); T.zs.stufe = 0;
  T.zs.gewahrsam = true; erwarte(f, 'Gewahrsam', T.k.kaufen(W1.id), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'im Wagen', T.k.kaufen(W1.id), 'unterwegs'); T.zs.unterwegs = false;
  // A12b (vom Projektinhaber entschieden, 29.11.: „Kauf auch mit Schwarzgeld“): zu wenig Geld insgesamt (Preis − 1 Pf aus Schwarzgeld, sauberem Bargeld und Konto) → abgelehnt, nichts gebucht
  leere(g, 'sp:bar'); { const kk = konto(g); if (kk) g.vernichte('sp:konto', kk, 'entwickler', { wie: 'nur_sauber' }); } g.schoepfe('sp:bar', P - 1 - pf(300), 's', 'entwickler'); g.schoepfe('sp:bar', pf(300), 'w', 'entwickler');
  const b0 = bar(g); erwarte(f, 'Preis − 1 Pf (sauber und schwarz)', T.k.kaufen(W1.id), 'kein_geld');
  if (bar(g).s !== b0.s || bar(g).w !== b0.w || T.k.eigen(W1.id)) f.push('abgelehnter Kauf hat gebucht');
  // Reihenfolge: erst Schwarzgeld aus dem Bargeld, dann sauberes Bargeld, dann das Konto: 300 DM schwarz, 100 000 DM bar sauber, Rest vom Konto
  leere(g, 'sp:bar'); g.schoepfe('sp:bar', pf(100000), 's', 'entwickler'); g.schoepfe('sp:bar', pf(300), 'w', 'entwickler'); g.schoepfe('sp:konto', P, 's', 'entwickler');
  const k0 = konto(g), p0 = g.stand(pid).s + g.stand(pid).w, w0 = g.stand(pid).w, r = T.k.kaufen(W1.id), b1 = bar(g);
  if (!r || !r.ok || !T.k.eigen(W1.id) || b1.s !== 0 || b1.w !== 0 || k0 - konto(g) !== P - pf(100300) || g.stand(pid).s + g.stand(pid).w - p0 !== P || g.stand(pid).w - w0 !== pf(300)) f.push('Kauf: ' + JSON.stringify(r) + ', bar ' + b1.s + '/' + b1.w + ', Konto −' + (k0 - konto(g)) + ', Topf +' + (g.stand(pid).s + g.stand(pid).w - p0));
  // nur mit Schwarzgeld (reiner Barkauf schwarz) in einer frischen Welt
  { const T2 = welt(), g2 = T2.g; an(T2.W, W1.x, W1.y); leere(g2, 'sp:bar'); { const kk = konto(g2); if (kk) g2.vernichte('sp:konto', kk, 'entwickler', { wie: 'nur_sauber' }); } g2.schoepfe('sp:bar', P, 'w', 'entwickler');
    const r2 = T2.k.kaufen(W1.id); if (!r2 || !r2.ok || bar(g2).w !== 0 || !T2.k.eigen(W1.id)) f.push('nur mit Schwarzgeld: ' + JSON.stringify(r2)); if (!nul(g2.pruefe())) f.push('geld.pruefe (schwarz) ' + JSON.stringify(g2.pruefe())); }
  if (!T.k.zuletzt || T.k.zuletzt.pf !== P) f.push('zuletzt nach dem Kauf: ' + JSON.stringify(T.k.zuletzt) + ' statt Preis ' + P);
  erwarte(f, 'zweimal kaufen', T.k.kaufen(W1.id), 'gehoert_dir');
  // Preis nach Schicht in der Welt
  for (const X of [WA, WR]) if (T.k.preis(X.id) !== pf(SOLL.basis_dm * SOLL.faktor[X.s])) f.push(X.id + ' Preis ' + T.k.preis(X.id));
  if (!nul(g.pruefe())) f.push('geld.pruefe ' + JSON.stringify(g.pruefe())); if (!nul(T.k.pruefe())) f.push('pruefe ' + JSON.stringify(T.k.pruefe()));
  // Lauf 16 (Gegenprobe „I2 sauber vor schwarz“ war grün): genug sauberes Bargeld UND Schwarzgeld – das Schwarzgeld geht zuerst
  { const T2 = welt(), g2 = T2.g, P2 = pf(W2.preis_dm), h = Math.round(P2 / 2); leere(g2, 'sp:bar'); an(T2.W, W2.x, W2.y); g2.schoepfe('sp:bar', P2, 's', 'entwickler'); g2.schoepfe('sp:bar', h, 'w', 'entwickler');
    const r2 = T2.k.kaufen(W2.id), b2 = bar(g2); if (!r2 || !r2.ok || b2.w !== 0 || b2.s !== P2 - h || r2.aus_schwarz_pf !== h) f.push('Schwarzgeld zuerst: ' + JSON.stringify(r2) + ', bar ' + b2.s + '/' + b2.w); }
  pruef(PRUEF[1], !f.length, W1.id + ' für ' + W1.preis_dm + ' DM: erst Schwarzgeld, dann sauberes Bargeld, Rest vom Konto (A12b); zu wenig: kein_geld' + fehlerAus(f));
}

// ---------- I3 Unterschlupf ----------
{
  const f = [], T = welt(), g = T.g; g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler');
  if (T.k.unterschlupfe().length !== 0) f.push('ohne Kauf ' + T.k.unterschlupfe().length + ' Unterschlüpfe');
  an(T.W, W1.x, W1.y); T.k.kaufen(W1.id); an(T.W, WA.x, WA.y); T.k.kaufen(WA.id); const u = T.k.unterschlupfe();
  if (u.length !== 2 || !u.some(x => x.id === W1.id && Math.hypot(x.x - W1.x, x.y - W1.y) < 0.01) || !u.some(x => x.id === WA.id)) f.push('nach zwei Käufen: ' + JSON.stringify(u));
  an(T.W, WA.x, WA.y); const v = T.k.verkaufen(WA.id); const u2 = T.k.unterschlupfe(); if (!v || !v.ok || u2.length !== 1 || u2[0].id !== W1.id) f.push('nach dem Verkauf: ' + JSON.stringify([v, u2]));
  pruef(PRUEF[2], !f.length, 'Unterschlüpfe = eigene Wohnungen (Polizei II selbst: Gesamtwelt)' + fehlerAus(f));
}

// ---------- I4 Fach ----------
{
  const f = [], T = welt(), g = T.g; g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); an(T.W, W1.x, W1.y); T.k.kaufen(W1.id);
  leere(g, 'sp:bar'); g.schoepfe('sp:bar', pf(1000), 's', 'entwickler'); g.schoepfe('sp:bar', pf(2000), 'w', 'entwickler'); const F = T.k.fach(W1.id);
  erwarte(f, 'Fach fremde Wohnung', T.k.einlegen(W2.id, pf(10)), 'nicht_deine');
  an(T.W, W1.x + SOLL.nah_m + 0.1, W1.y); erwarte(f, 'Fach 5,1 m', T.k.einlegen(W1.id, pf(10)), 'zu_weit'); an(T.W, W1.x, W1.y);
  T.zs.unterwegs = true; erwarte(f, 'Fach im Wagen', T.k.einlegen(W1.id, pf(10)), 'unterwegs'); T.zs.unterwegs = false;
  const r = T.k.einlegen(W1.id, pf(2500)); const Ft = g.stand(F) || { s: -1, w: -1 }; if (!r || !r.ok || Ft.w !== pf(2000) || Ft.s !== pf(500) || bar(g).s !== pf(500) || bar(g).w !== 0) f.push('einlegen 2 500 DM (Schwarzgeld zuerst): ' + JSON.stringify(r) + ', Fach ' + Ft.s + '/' + Ft.w);
  const r2 = T.k.herausnehmen(W1.id, pf(2100)); if (!r2 || !r2.ok || bar(g).w !== pf(2000) || bar(g).s !== pf(600) || (g.stand(F) || { s: -1 }).s !== pf(400)) f.push('herausnehmen 2 100 DM: ' + JSON.stringify(r2) + ', bar ' + bar(g).s + '/' + bar(g).w);
  erwarte(f, 'mehr herausnehmen als drin', T.k.herausnehmen(W1.id, pf(401)), 'zu_wenig');
  if (!nul(g.pruefe())) f.push('geld.pruefe ' + JSON.stringify(g.pruefe()));
  pruef(PRUEF[3], !f.length, 'einlegen und herausnehmen, schwarz bleibt schwarz, nur eigene, nur bis 5 m' + fehlerAus(f));
}

// ---------- I5 Verkaufen ----------
{
  const f = [], T = welt(), g = T.g, pid = T.w.pool.id, P = pf(W1.preis_dm); g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); an(T.W, W1.x, W1.y);
  erwarte(f, 'nicht gekauft', T.k.verkaufen(W1.id), 'nicht_deine'); T.k.kaufen(W1.id);
  g.schoepfe('sp:bar', pf(10), 's', 'entwickler'); T.k.einlegen(W1.id, pf(10)); erwarte(f, 'Fach nicht leer', T.k.verkaufen(W1.id), 'fach_nicht_leer'); T.k.herausnehmen(W1.id, pf(10));
  T.zs.drin = W1.id; erwarte(f, 'von drinnen', T.k.verkaufen(W1.id), 'drinnen'); T.zs.drin = null;
  an(T.W, W1.x + SOLL.nah_m + 0.1, W1.y); erwarte(f, 'zu weit', T.k.verkaufen(W1.id), 'zu_weit'); an(T.W, W1.x, W1.y);
  const k0 = konto(g), p0 = g.stand(pid).s, r = T.k.verkaufen(W1.id); if (!r || !r.ok || konto(g) - k0 !== Math.round(P * SOLL.verkauf) || p0 - g.stand(pid).s !== Math.round(P * SOLL.verkauf) || T.k.eigen(W1.id)) f.push('Verkauf: ' + JSON.stringify(r) + ', Konto +' + (konto(g) - k0));
  erwarte(f, 'zweimal verkaufen', T.k.verkaufen(W1.id), 'nicht_deine');
  const b = T.k.kaufen(W1.id); if (!b || !b.ok) f.push('nach dem Verkauf wieder kaufbar: ' + JSON.stringify(b));
  // Topf der Bewohner mit wenig sauberem Geld: nur, was da ist
  { const s = g.stand(pid).s; g.vernichte(pid, s - pf(1000), 'entwickler', { wie: 'nur_sauber' }); const k1 = konto(g), r2 = T.k.verkaufen(W1.id); if (!r2 || !r2.ok || konto(g) - k1 !== pf(1000) || r2.gekuerzt_pf !== Math.round(P * SOLL.verkauf) - pf(1000)) f.push('Topf mit 1 000 DM: ' + JSON.stringify(r2) + ', Konto +' + (konto(g) - k1)); }
  if (!nul(g.pruefe())) f.push('geld.pruefe ' + JSON.stringify(g.pruefe()));
  // Lauf 18 (30.11.2026, Befund 12 des zweiten Prüfers A12b; nach Vorschlag 30.11., kippbar; Fassung 2 nach dem zweiten Prüfer Lauf 18): der Verkauf zahlt den Schwarz-Anteil des Kaufs
  // schwarz ins Bargeld (aus jedem Geld des Topfs, Schwarzgeld zuerst – der Topf zahlt sein Schwarzgeld monatlich aus), den sauberen Anteil aufs Konto (nur sauberes Geld des Topfs).
  // Fehlt dem Topf Geld, wird gekürzt; der saubere Teil wird nie mit Schwarzgeld aufgefüllt, das Bargeld bekommt nie sauberes Geld.
  { const fall = (name, anteil_w, o = {}) => { const T2 = welt(), g2 = T2.g, pid2 = T2.w.pool.id, X = o.X || W2, P2 = pf(X.preis_dm), w = o.w !== undefined ? o.w : Math.round(P2 * anteil_w); leere(g2, 'sp:bar'); an(T2.W, X.x, X.y);
      const vomKonto = o.konto || 0; if (w) g2.schoepfe('sp:bar', w, 'w', 'entwickler'); if (P2 - w - vomKonto) g2.schoepfe('sp:bar', P2 - w - vomKonto, 's', 'entwickler'); if (vomKonto) { const kk = konto(g2); if (kk) g2.vernichte('sp:konto', kk, 'entwickler', { wie: 'nur_sauber' }); g2.schoepfe('sp:konto', vomKonto, 's', 'entwickler'); }
      const k = T2.k.kaufen(X.id); if (!k || !k.ok || k.aus_schwarz_pf !== w || T2.k.wohnungen.get(X.id).schwarz_pf !== w) { f.push(name + ': Kauf ' + JSON.stringify(k) + ', schwarz_pf ' + T2.k.wohnungen.get(X.id).schwarz_pf); return; }
      if (o.vorher) o.vorher(T2, g2, pid2); an(T2.W, X.x, X.y);
      const soll = Math.round(P2 * SOLL.verkauf), soll_w = Math.round(soll * w / P2), P_ = { s: g2.stand(pid2).s, w: g2.stand(pid2).w }, gw = Math.min(soll_w, P_.s + P_.w), ts = gw - Math.min(gw, P_.w), gs = Math.min(soll - soll_w, P_.s - ts);
      const b0 = bar(g2), k0 = konto(g2), r = T2.k.verkaufen(X.id), b1 = bar(g2);
      if (!r || !r.ok || b1.w - b0.w !== gw || b1.s !== b0.s || konto(g2) - k0 !== gs || r.erloes_pf !== gw + gs || r.gekuerzt_pf !== soll - gw - gs || r.schwarz_pf !== gw) f.push(name + ': ' + JSON.stringify(r) + ', bar schwarz +' + (b1.w - b0.w) + ' (soll ' + gw + '), bar sauber +' + (b1.s - b0.s) + ', Konto +' + (konto(g2) - k0) + ' (soll ' + gs + ')');
      if (o.soll_w !== undefined && gw !== o.soll_w) f.push(name + ': Fall misst ' + gw + ' statt ' + o.soll_w + ' schwarz (Aufbau)');
      if (o.danach) o.danach(T2, g2, X, P2);
      if (!nul(g2.pruefe())) f.push(name + ': geld.pruefe ' + JSON.stringify(g2.pruefe())); if (!nul(T2.k.pruefe())) f.push(name + ': pruefe ' + JSON.stringify(T2.k.pruefe())); };
    const P2 = pf(W2.preis_dm), soll2 = Math.round(P2 * SOLL.verkauf);
    fall('ganz schwarz gekauft', 1, { soll_w: soll2 }); fall('ein Viertel schwarz', 0.25); fall('ganz sauber gekauft', 0, { soll_w: 0 }); fall('arm, drei Viertel schwarz', 0.75, { X: WA });
    // Rundung (zweiter Prüfer Lauf 18, m01/m02): ein Schwarz-Anteil, dessen 60 % auf ,2 und auf ,8 Pfennig fallen – round, nicht floor oder ceil
    for (const [q, n] of [[0.2, 'Rundung ,2'], [0.8, 'Rundung ,8']]) { let w = Math.round(P2 / 3); for (let d = 0; d < 1000; d++) { const x = soll2 * (w + d) / P2, fr = x - Math.floor(x); if (Math.abs(fr - q) < 0.1) { w += d; break; } } fall(n, 0, { w }); }
    // teils vom Konto (zweiter Prüfer m07/m08): Schwarzgeld bar, Rest vom Konto – der Schwarz-Anteil ist genau das Schwarzgeld
    fall('schwarz bar und Rest vom Konto', 0, { w: Math.round(P2 / 2), konto: P2 - Math.round(P2 / 2) });
    // ein Spielmonat dazwischen (zweiter Prüfer Lauf 18, Befund 1): der Topf hat sein Schwarzgeld ausgezahlt – der Schwarz-Anteil kommt trotzdem ganz (aus sauberem Geld, schwarz)
    fall('nach einem Spielmonat', 1, { soll_w: soll2, vorher: (T2, g2, pid2) => { T2.W.laufe(31 * TAG); if (g2.stand(pid2).w >= soll2) f.push('nach einem Spielmonat: Topf hat noch ' + g2.stand(pid2).w + ' Pf schwarz (Fall prüft nichts)'); } });
    // Topf der Bewohner hat nur noch 1 000 DM (sauber und schwarz zusammen): nur die schwarz aus, Rest gekürzt; Konto und sauberes Bargeld bleiben (nicht aufgefüllt)
    fall('Topf mit 1 000 DM', 1, { soll_w: pf(1000), vorher: (T2, g2, pid2) => { const q = g2.stand(pid2); if (q.w) g2.vernichte(pid2, q.w, 'entwickler', { wie: 'nur_schwarz' }); g2.vernichte(pid2, g2.stand(pid2).s - pf(1000), 'entwickler', { wie: 'nur_sauber' }); } });
    // gemischt bezahlt, Topf ohne sauberes Geld: der saubere Teil wird gekürzt, nicht mit Schwarzgeld aufgefüllt (m09)
    fall('gemischt, Topf ohne sauberes Geld', 0.5, { vorher: (T2, g2, pid2) => { g2.vernichte(pid2, g2.stand(pid2).s, 'entwickler', { wie: 'nur_sauber' }); g2.schoepfe(pid2, P2, 'w', 'entwickler'); } });
    // nach dem Verkauf schwarz → wieder sauber gekauft → Verkauf ganz sauber (kein alter Schwarz-Anteil bleibt hängen); vorher das Bargeld leeren – der Kauf nähme das Schwarzgeld aus dem ersten Verkauf zuerst (wie LA27)
    fall('wieder sauber gekauft', 1, { danach: (T2, g2, X, P2) => { leere(g2, 'sp:bar'); g2.schoepfe('sp:bar', P2, 's', 'entwickler'); const k2 = T2.k.kaufen(X.id), k0 = konto(g2), b0 = bar(g2).w, r2 = T2.k.verkaufen(X.id);
      if (!k2 || !k2.ok || !r2 || !r2.ok || konto(g2) - k0 !== Math.round(P2 * SOLL.verkauf) || bar(g2).w !== b0) f.push('wieder sauber gekauft: Konto +' + (konto(g2) - k0) + ', ' + JSON.stringify(r2)); } });
    // pruefe() und Prüfsumme sehen den Schwarz-Anteil (zweiter Prüfer m10, m13)
    { const T2 = welt(), g2 = T2.g; an(T2.W, W2.x, W2.y); g2.schoepfe('sp:bar', P2, 'w', 'entwickler'); T2.k.kaufen(W2.id); const X = T2.k.wohnungen.get(W2.id), z0 = JSON.stringify(T2.k.zustand());
      X.schwarz_pf = P2 + 1; if (!T2.k.pruefe().schwarz_anteil_falsch) f.push('pruefe sieht Schwarz-Anteil über dem Preis nicht'); X.schwarz_pf = P2 - 1; if (JSON.stringify(T2.k.zustand()) === z0) f.push('Prüfsumme sieht den Schwarz-Anteil nicht'); X.schwarz_pf = P2; }
  }
  pruef(PRUEF[4], !f.length, 'Verkauf 60 % zurück, Schwarz-Anteil des Kaufs schwarz ins Bargeld, sauberer Anteil aufs Konto, nur mit leerem Fach, nicht von drinnen' + fehlerAus(f));
}

// ---------- I6 Unberührt und Gleichlauf ----------
{
  const f = [];
  const lauf = mit => { const T = welt({ mitKern: mit }); T.W.laufe(35 * TAG); const r = {}; for (const [id, t] of T.g.t) if (!id.startsWith('sp:wohnung:')) r[id] = [t.s, t.w]; return JSON.stringify(r); };
  if (lauf(false) !== lauf(true)) f.push('Welt mit Kern ohne Handlung ≠ ohne Kern');
  const ps = wie => { const T = welt(); T.g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); T.W.laufe(120); if (wie) { an(T.W, W1.x, W1.y); T.k.kaufen(W1.id); } if (wie === 'fach') { T.g.schoepfe('sp:bar', 100, 's', 'entwickler'); T.k.einlegen(W1.id, 100); } an(T.W, 0, 0); T.W.laufe(120); return T.W.pruefsumme(); };
  const a = ps(null), b = ps('kauf'), c = ps('fach'), d = ps(null); if (a !== d) f.push('Prüfsumme nicht fest'); if (a === b || b === c) f.push('Prüfsumme sieht Besitz oder Fach nicht ' + JSON.stringify([a, b, c]));
  // der Zustand des Kerns selbst unterscheidet, welche Wohnung gekauft ist und wie viel im Fach liegt (gleiche Zähler)
  { const zs = (id, b) => { const T = welt(); T.g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); const X = ID.wohnungen.find(x => x.id === id); an(T.W, X.x, X.y); T.k.kaufen(id); T.g.schoepfe('sp:bar', 1000, 's', 'entwickler'); const e = T.k.einlegen(id, b); if (!e.ok) f.push('Fall leer: einlegen ' + JSON.stringify(e)); return JSON.stringify(T.k.zustand()); };
    if (zs(W1.id, 100) === zs(W2.id, 100)) f.push('Zustand unterscheidet die gekaufte Wohnung nicht'); if (zs(W1.id, 100) === zs(W1.id, 200)) f.push('Zustand unterscheidet das Fach nicht'); }
  pruef(PRUEF[5], !f.length, '35 Spieltage ohne Handlung wie ohne Kern; Prüfsumme sieht Besitz und Fach' + fehlerAus(f));
}

// ---------- I7 Lücken nach dem zweiten Prüfer (Lauf 5): jede Ablehnung bucht nichts; jede Handlung kennt Gewahrsam, Wagen, Nähe; Abstand rund; Schwarzgeld im Fach; reiner Barkauf; wie; Selbstprüfung ----------
{
  const f = [], beleg = [];
  // alle Geldtöpfe als Zahl (eine Ablehnung darf keinen ändern)
  const toepfe = g => { const r = []; for (const [id, t] of g.t) r.push(id, t.s, t.w); return r.join(','); };
  const ohneBuchung = (T, name, fn, soll) => { const a = toepfe(T.g), e0 = T.k.eigen(W1.id); let r; try { r = fn(); } catch (e) { r = { ok: false, grund: 'Abbruch ' + e.message }; } erwarte(f, name, r, soll); if (toepfe(T.g) !== a || T.k.eigen(W1.id) !== e0) f.push(name + ': abgelehnt, aber gebucht oder Besitz geändert'); };
  { const T = welt(), g = T.g; g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); g.schoepfe('sp:bar', pf(500), 'w', 'entwickler');
    an(T.W, W1.x, W1.y); T.zs.stufe = 1; ohneBuchung(T, 'kaufen gesucht', () => T.k.kaufen(W1.id), 'gesucht'); T.zs.stufe = 0;
    // A12b: der Kauf nimmt jetzt das Schwarzgeld zuerst – Schwarzgeld fürs Fach erst danach
    T.k.kaufen(W1.id); g.schoepfe('sp:bar', pf(500), 'w', 'entwickler'); T.k.einlegen(W1.id, pf(10));
    ohneBuchung(T, 'verkaufen mit Schwarzgeld im Fach', () => T.k.verkaufen(W1.id), 'fach_nicht_leer');
    T.k.herausnehmen(W1.id, pf(10)); T.zs.drin = W1.id; for (let i = 0; i < 3; i++) ohneBuchung(T, 'verkaufen von drinnen', () => T.k.verkaufen(W1.id), 'drinnen'); T.zs.drin = null;
    T.zs.gewahrsam = true; ohneBuchung(T, 'verkaufen im Gewahrsam', () => T.k.verkaufen(W1.id), 'gewahrsam'); ohneBuchung(T, 'herausnehmen im Gewahrsam', () => T.k.herausnehmen(W1.id, 1), 'gewahrsam'); T.zs.gewahrsam = false;
    T.zs.unterwegs = true; ohneBuchung(T, 'verkaufen im Wagen', () => T.k.verkaufen(W1.id), 'unterwegs'); ohneBuchung(T, 'herausnehmen im Wagen', () => T.k.herausnehmen(W1.id, 1), 'unterwegs'); T.zs.unterwegs = false;
    g.schoepfe('sp:bar', 100, 's', 'entwickler'); T.k.einlegen(W1.id, 100); an(T.W, W1.x + 300, W1.y); ohneBuchung(T, 'herausnehmen aus 300 m', () => T.k.herausnehmen(W1.id, 100), 'zu_weit'); ohneBuchung(T, 'verkaufen aus 300 m', () => T.k.verkaufen(W1.id), 'zu_weit');
    if (T.k.hier()) f.push('hier() aus 300 m: ' + T.k.hier().id); an(T.W, W1.x, W1.y); if (!T.k.hier() || T.k.hier().id !== W1.id) f.push('hier() an der Tür: ' + JSON.stringify(T.k.hier() && T.k.hier().id));
    T.k.herausnehmen(W1.id, 100); const v = T.k.verkaufen(W1.id); if (!v.ok || !nul(T.k.pruefe())) f.push('nach dem Verkauf: ' + JSON.stringify([v, T.k.pruefe()]));
    // die Selbstprüfung sieht Besitz ohne Preis (von Hand gesetzt)
    { const X = T.k.wohnungen.get(W2.id); X.eigen = true; const q = T.k.pruefe(); X.eigen = false; if (nul(q)) f.push('pruefe sieht Besitz ohne Preis nicht'); }
    if (!nul(g.pruefe())) f.push('geld.pruefe ' + JSON.stringify(g.pruefe())); beleg.push('Ablehnungen buchen nichts (gesucht, Fach mit Schwarzgeld, drinnen dreimal, Gewahrsam, Wagen, 300 m)'); }
  // Abstand rund: diagonal 3,6 / 3,6 m (5,09 m) zu weit; genau 5,0 m erlaubt; ohne Spieler zu weit
  { const T = welt(); T.g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); an(T.W, W1.x + 3.6, W1.y + 3.6); ohneBuchung(T, 'diagonal 5,09 m', () => T.k.kaufen(W1.id), 'zu_weit');
    an(T.W, W1.x, W1.y + SOLL.nah_m); erwarte(f, 'genau 5,0 m', T.k.kaufen(W1.id), true);
    const T2 = welt(); T2.g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); T2.W.spieler = null; erwarte(f, 'ohne Spieler', T2.k.kaufen(W1.id), 'zu_weit'); }
  // reiner Barkauf; zuletzt und Zähler
  { const T = welt(), P = pf(WA.preis_dm); leere(T.g, 'sp:bar'); T.g.schoepfe('sp:bar', P, 's', 'entwickler'); an(T.W, WA.x, WA.y); const r = T.k.kaufen(WA.id);
    if (!r.ok || bar(T.g).s !== 0 || !T.k.zuletzt || T.k.zuletzt.pf !== P) f.push('nur Bargeld: ' + JSON.stringify([r, bar(T.g), T.k.zuletzt]));
    const pid = T.w.pool.id, s0 = T.g.stand(pid).s; T.g.vernichte(pid, s0 - pf(100), 'entwickler', { wie: 'nur_sauber' }); const v = T.k.verkaufen(WA.id); if (!v.ok || T.k.z.gekuerzt_pf !== Math.round(P * SOLL.verkauf) - pf(100)) f.push('Kürzung gezählt: ' + JSON.stringify([v, T.k.z.gekuerzt_pf])); beleg.push('reiner Barkauf, Kürzung gezählt'); }
  // wie: nur sauber einlegen und herausnehmen
  { const T = welt(), g = T.g; g.schoepfe('sp:konto', pf(2e6), 's', 'entwickler'); an(T.W, W1.x, W1.y); T.k.kaufen(W1.id); leere(g, 'sp:bar'); g.schoepfe('sp:bar', pf(10), 's', 'entwickler'); g.schoepfe('sp:bar', pf(10), 'w', 'entwickler');
    T.k.einlegen(W1.id, pf(10), 'nur_sauber'); const F = g.stand(T.k.fach(W1.id)) || { s: -1, w: -1 }; if (F.s !== pf(10) || F.w !== 0) f.push('nur sauber einlegen: Fach ' + F.s + '/' + F.w);
    g.buche('sp:bar', T.k.fach(W1.id), pf(10), 'x', { wie: 'nur_schwarz' }); T.k.herausnehmen(W1.id, pf(10), 'nur_sauber'); if (F.s !== 0 || F.w !== pf(10)) f.push('nur sauber herausnehmen: Fach ' + F.s + '/' + F.w); beleg.push('wie wirkt'); }
  pruef(PRUEF[6], !f.length, beleg.join('; ') + fehlerAus(f));
}

const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-immobilien-mutationen.cjs'))) {
  const MU = require('./k3-immobilien-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'immo-mut-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-immobilien-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    // Feld 3 darf eine Liste von Ersetzungen als JSON sein ('[["alt","neu"],…]', Fehlervarianten mit mehreren Stellen)
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), paare = alt.startsWith('[[') ? JSON.parse(alt) : [[alt, neu]]; let s2 = src;
    for (const [a, b] of paare) { const n = s2.split(a).length - 1; if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']); s2 = s2.replace(a, b); }
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, s2);
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/immobilien-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
