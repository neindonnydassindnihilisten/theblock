// THE BLOCK – Prüfung Immobilien A5b: Mietshaus kaufen, Miete der Bewohner, abholen, verkaufen (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a; Bauzettel docs/plan/bauzettel-immobilien-ab.md Abschnitt 6).
// Vor dem Bau geschrieben (F73; Ausgangswert art/karte3/mietshaus-ausgangswert.txt). Gegenproben: test/k3-mietshaus-mutationen.cjs (Kern und Haken in wirtschaft.js). Sollwerte in SOLL (F66).
// Aufruf: node test/k3-mietshaus.cjs [--ohne-gegenproben]      intern: --kern <datei> | --wirtschaft <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(arg('--wirtschaft') || path.join(ROOT, 'src/k3/wirtschaft.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), ID = lies('art/karte3/immobilien-daten.json'), GW = lies('art/karte3/gehwege.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/immobilien.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['M1 Daten', 'M2 Kaufen', 'M3 Miete', 'M4 Abholen', 'M5 Verkaufen', 'M6 Langlauf', 'M7 Lücken nach dem zweiten Prüfer'];
const TAG = 86400, pf = dm => Math.round(dm * 100);
// Lauf 17 (A5c, Fassung 3 nach dem zweiten Prüfer: je 4 000 Bewohner, Häuser mit 10–60 Bewohnern – kein ganzer Plattenblock): Mietshäuser je Viertel nach Bewohnern – max(min_viertel, round(Bewohner / je_bewohner)); Bewohner aus wirtschaft.json
const SOLL = { je_viertel_min: 2, je_bewohner: 4000, viertel: 7, min_b: 10, max_b: 60, jahre: 12, nah_m: 5, verkauf: 0.60, miete_kopf: 285, faktor: { arm: 0.85, einfach: 1, wohlhabend: 1.6 } };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Immobilien A5b: Mietshaus (test/k3-mietshaus.cjs) ===');
let IM; try { IM = require(KERN); if (!IM.Immobilien || !IM.Immobilien.prototype.kaufe_haus) throw new Error('kein Mietshaus im Kern'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' ohne Mietshaus (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/mietshaus-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const kopie = o => JSON.parse(JSON.stringify(o));
const fehlerAus = f => (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : '');
const nul = o => Object.values(o).every(v => v === 0);
function welt(o = {}) {
  const W = new K3.Welt({ saat: 1, uhr: { start: TAG + 10 * 3600, tempo: 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: kopie(WD), tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false, unterwegs: false, drin: null };
  const k = new IM.Immobilien({ wirtschaft: w, geld: g, daten: kopie(ID), fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin }); W.melde_an('immobilien', 'folgen', k); k.verbinde(W);
  w.vermieter = H => k.vermieter(H);
  W.spieler = { x: 0, y: 0, blick: 0 }; g.schoepfe('sp:konto', pf(1e7), 's', 'entwickler');
  return { W, g, w, k, zs };
}
const an = (W, X) => { W.spieler = { x: X.x, y: X.y, blick: 0 }; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w }), konto = g => g.stand('sp:konto').s, st = (g, id) => { const T = g.stand(id); return T ? T.s + T.w : 0; };
const erwarte = (f, name, r, soll) => { if (soll === true ? !(r && r.ok) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const HS = ID.haeuser || [], M1 = HS.find(h => h.s === 'einfach'), HSH = new Map(WD.haeuser.map(h => [h.id, h]));
// Monatsmiete eines Hauses, aus den Tabellen gerechnet (nicht aus dem Kern): Bewohner ohne Benannte × 285 DM × Faktor
const miete = h => pf(HSH.get(h.haus).b * SOLL.miete_kopf * SOLL.faktor[h.s]);

// ---------- M1 Daten ----------
{
  const f = [], je = {}, wh = new Set(ID.wohnungen.map(x => x.haus)), T = GW.tueren;
  const bew = {}; for (const h of WD.haeuser) if (h.b > 0) bew[h.v] = (bew[h.v] || 0) + h.b;
  const sollV = v => Math.max(SOLL.je_viertel_min, Math.round((bew[v] || 0) / SOLL.je_bewohner)), sollN = Object.keys(bew).reduce((a, v) => a + sollV(v), 0);
  if (HS.length !== sollN) f.push(HS.length + ' Mietshäuser statt ' + sollN);
  for (const h of HS) { const H = HSH.get(h.haus); je[h.viertel] = (je[h.viertel] || 0) + 1; if (!H || H.b < SOLL.min_b || H.b > SOLL.max_b || H.b !== h.b || H.s !== h.s || H.v !== h.viertel) f.push(h.id + ': Haus ' + JSON.stringify(H)); if (T[h.haus] !== undefined && Math.hypot(GW.punkte[T[h.haus]][0] - h.x, GW.punkte[T[h.haus]][1] - h.y) > 0.06) f.push(h.id + ': x/y nicht an der Tür'); if (wh.has(h.haus)) f.push(h.id + ': Haus einer Wohnung'); if (T[h.haus] !== h.tuer) f.push(h.id + ': Tür'); }
  if (Object.keys(je).length !== SOLL.viertel || Object.entries(je).some(([v, n]) => n !== sollV(v))) f.push('je Viertel ' + JSON.stringify(je));
  const T0 = welt(); for (const h of HS) if (T0.k.preis_haus(h.id) !== SOLL.jahre * 12 * miete(h)) { f.push(h.id + ': Preis ' + T0.k.preis_haus(h.id) + ' statt ' + SOLL.jahre * 12 * miete(h)); break; }
  pruef(PRUEF[0], !f.length, HS.length + ' Mietshäuser; ' + (M1 ? M1.id + ' (' + M1.b + ' Bewohner): Miete ' + miete(M1) / 100 + ' DM im Monat, Preis ' + SOLL.jahre * 12 * miete(M1) / 100 + ' DM' : '') + fehlerAus(f));
}

// ---------- M2 Kaufen ----------
{
  const f = [], T = welt(), g = T.g, pid = T.w.pool.id, P = SOLL.jahre * 12 * miete(M1);
  erwarte(f, 'unbekannt', (() => { try { return T.k.kaufe_haus('M999'); } catch (e) { return { ok: false, grund: 'Abbruch' }; } })(), 'nicht_moeglich');
  T.W.spieler = { x: M1.x + SOLL.nah_m + 0.1, y: M1.y, blick: 0 }; erwarte(f, '5,1 m', T.k.kaufe_haus(M1.id), 'zu_weit'); an(T.W, M1);
  T.zs.stufe = 1; erwarte(f, 'gesucht', T.k.kaufe_haus(M1.id), 'gesucht'); T.zs.stufe = 0; T.zs.unterwegs = true; erwarte(f, 'im Wagen', T.k.kaufe_haus(M1.id), 'unterwegs'); T.zs.unterwegs = false;
  const k0 = konto(g), p0 = st(g, pid), r = T.k.kaufe_haus(M1.id); if (!r || !r.ok || st(g, pid) - p0 !== P || (k0 - konto(g)) + 0 > P) f.push('Kauf: ' + JSON.stringify(r) + ', Topf +' + (st(g, pid) - p0));
  erwarte(f, 'zweimal', T.k.kaufe_haus(M1.id), 'gehoert_dir'); if (!T.k.haus_eigen(M1.id)) f.push('nicht eigen');
  // A12b (vom Projektinhaber entschieden, 29.11.): auch mit Schwarzgeld – der ganze Preis schwarz bar geht; 1 Pf zu wenig nicht
  { const T2 = welt(); T2.g.vernichte('sp:konto', konto(T2.g), 'entwickler', { wie: 'nur_sauber' }); const b2 = T2.g.stand('sp:bar'); if (b2.s) T2.g.vernichte('sp:bar', b2.s, 'entwickler', { wie: 'nur_sauber' }); T2.g.schoepfe('sp:bar', P, 'w', 'entwickler'); an(T2.W, M1);
    const r2 = T2.k.kaufe_haus(M1.id); if (!r2 || !r2.ok || T2.g.stand('sp:bar').w !== 0) f.push('mit Schwarzgeld: ' + JSON.stringify(r2)); if (!nul(T2.g.pruefe())) f.push('geld.pruefe (schwarz)'); }
  { const T3 = welt(); T3.g.vernichte('sp:konto', konto(T3.g), 'entwickler', { wie: 'nur_sauber' }); const b3 = T3.g.stand('sp:bar'); if (b3.s) T3.g.vernichte('sp:bar', b3.s, 'entwickler', { wie: 'nur_sauber' }); T3.g.schoepfe('sp:bar', P - 1, 'w', 'entwickler'); an(T3.W, M1); erwarte(f, 'schwarz 1 Pf zu wenig', T3.k.kaufe_haus(M1.id), 'kein_geld'); }
  if (!nul(g.pruefe())) f.push('geld.pruefe');
  pruef(PRUEF[1], !f.length, M1.id + ' für ' + P / 100 + ' DM, auch mit Schwarzgeld (A12b)' + fehlerAus(f));
}

// ---------- M3 Miete: zwei Welten über zwei Monatswechsel – mit und ohne Haus; jeder Topf außer Spieler, Topf der Bewohner und Mietfach an jedem Tag gleich ----------
let m3 = '';
{
  const f = [], lauf = mit => { const T = welt(), tage = []; an(T.W, M1); if (mit) T.k.kaufe_haus(M1.id); else { const P = SOLL.jahre * 12 * miete(M1); T.g.buche('sp:konto', T.w.pool.id, P, 'gleich', { wie: 'nur_sauber' }); } T.W.spieler = { x: 0, y: 0, blick: 0 };
    let mon0 = null; for (let d = 1; d <= 65; d++) { T.W.laufe(TAG); const r = new Map(); for (const [id, t] of T.g.t) r.set(id, t.s + t.w); tage.push(r); }
    return { T, tage }; };
  const o = lauf(false), m = lauf(true), fach = m.T.k.mietfach(M1.id), pid = m.T.w.pool.id; let abw = 0, erste = '';
  for (let d = 0; d < o.tage.length; d++) for (const [id, v] of o.tage[d]) { if (id.startsWith('sp:') || id === pid) continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!erste) erste = 'Tag ' + (d + 1) + ' ' + id + ': ' + v2 + ' statt ' + v; } }
  if (abw) f.push(abw + ' Topf-Stände weichen ab (erste: ' + erste + ')');
  // im Mietfach: zwei Monatsmieten (die Haushalte zahlen in ihrem Monatsschritt), ohne Haus kein Mietfach
  const im = st(m.T.g, fach), soll = 2 * miete(M1); if (im !== soll) f.push('Mietfach nach zwei Monatswechseln ' + im + ' statt ' + soll + ' Pf');
  if (st(o.T.g, fach) !== 0) f.push('Mietfach ohne Haus ' + st(o.T.g, fach));
  // die Wirtschaft zahlt um genau die Miete weniger nach auswärts
  if (o.T.w.z.abfluss_pf - m.T.w.z.abfluss_pf !== soll) f.push('Abfluss nach auswärts −' + (o.T.w.z.abfluss_pf - m.T.w.z.abfluss_pf) + ' statt −' + soll);
  // nach dem ersten Monatswechsel genau eine Miete (Tag des Monatswechsels aus der Tabelle: monat_tage)
  // Lauf 17 (A5c): der Haushalt zahlt in der Minute seines Platzes (wirtschaft.js slot: Index des Hauses × 1440 / Zahl der Häuser); gemessen wird um 10 Uhr – vor dem Monatswechsel-Tag 0,
  // an diesem Tag schon eine Miete, wenn der Platz vor 10 Uhr liegt (vorher hing der Fall an einem Haus mit spätem Platz)
  { const d1 = TAB.monat_tage, z = d => m.tage[d] ? (m.tage[d].get(fach) || 0) : -1, a0 = z(d1 - 3), a = z(d1 - 2), b = z(d1);
    const hi = m.T.w.haeuser.findIndex(H => H.id === M1.haus), mi = Math.floor(hi * 1440 / m.T.w.haeuser.length), sa = mi < 600 ? miete(M1) : 0;
    if (hi < 0 || a0 !== 0 || a !== sa || b !== miete(M1)) f.push('Mietfach vor/am/nach dem ersten Monatswechsel ' + a0 + ' / ' + a + ' / ' + b + ' (Platz ' + mi + ' min, Soll ' + sa + ')'); }
  if (!nul(m.T.g.pruefe()) || !nul(m.T.w.pruefe())) f.push('Prüfung Geld/Wirtschaft');
  m3 = '65 Tage: jeder Topf außer Spieler, Topf der Bewohner und Mietfach an jedem Tag gleich; Mietfach ' + im / 100 + ' DM (2 Monatsmieten), Abfluss nach auswärts um ebenso viel kleiner';
  pruef(PRUEF[2], !f.length, m3 + fehlerAus(f));
}

// ---------- M4 Abholen ----------
{
  const f = [], T = welt(), g = T.g; an(T.W, M1); T.k.kaufe_haus(M1.id); const fach = T.k.mietfach(M1.id);
  erwarte(f, 'leer', T.k.miete_abholen(M1.id), 'leer');
  g.schoepfe(fach, pf(100), 's', 'entwickler'); g.schoepfe(fach, pf(30), 'w', 'entwickler');
  T.W.spieler = { x: M1.x + 3.6, y: M1.y + 3.6, blick: 0 }; erwarte(f, 'diagonal 5,09 m', T.k.miete_abholen(M1.id), 'zu_weit'); an(T.W, M1);
  T.zs.gewahrsam = true; erwarte(f, 'Gewahrsam', T.k.miete_abholen(M1.id), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'Wagen', T.k.miete_abholen(M1.id), 'unterwegs'); T.zs.unterwegs = false;
  const H2 = HS.find(h => h.id !== M1.id); erwarte(f, 'fremdes Haus', (an(T.W, H2), T.k.miete_abholen(H2.id)), 'nicht_deine'); an(T.W, M1);
  const b0 = bar(g), r = T.k.miete_abholen(M1.id), b1 = bar(g); if (!r || !r.ok || b1.s - b0.s !== pf(100) || b1.w - b0.w !== pf(30) || st(g, fach) !== 0) f.push('abholen: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s) + '/' + (b1.w - b0.w));
  if (!nul(g.pruefe())) f.push('geld.pruefe');
  pruef(PRUEF[3], !f.length, 'Mietfach ganz in die Tasche, wie es liegt; nur am eigenen Haus, bis 5 m, zu Fuß' + fehlerAus(f));
}

// ---------- M5 Verkaufen ----------
{
  const f = [], T = welt(), g = T.g, P = SOLL.jahre * 12 * miete(M1); an(T.W, M1); erwarte(f, 'nicht gekauft', T.k.verkaufe_haus(M1.id), 'nicht_deine'); T.k.kaufe_haus(M1.id);
  const fach = T.k.mietfach(M1.id); g.schoepfe(fach, 100, 's', 'entwickler'); erwarte(f, 'Mietfach nicht leer', T.k.verkaufe_haus(M1.id), 'fach_nicht_leer'); T.k.miete_abholen(M1.id);
  const k0 = konto(g), r = T.k.verkaufe_haus(M1.id); if (!r || !r.ok || konto(g) - k0 !== Math.round(P * SOLL.verkauf) || T.k.haus_eigen(M1.id)) f.push('Verkauf: ' + JSON.stringify(r) + ', Konto +' + (konto(g) - k0));
  // nach dem Verkauf geht die Miete wieder nach auswärts
  T.W.laufe(TAB.monat_tage * TAG); if (st(g, fach) !== 0) f.push('Miete nach dem Verkauf ins Mietfach: ' + st(g, fach));
  if (!nul(T.k.pruefe()) || !nul(g.pruefe())) f.push('Prüfung ' + JSON.stringify([T.k.pruefe(), g.pruefe()]));
  // Lauf 18 (30.11.2026, Befund 12 A12b, nach Vorschlag 30.11., kippbar): Haus mit Schwarzgeld gekauft (Bargeld schwarz) → der Verkauf zahlt den Schwarz-Anteil schwarz ins Bargeld, nichts aufs Konto
  { const T2 = welt(), g2 = T2.g, P2 = SOLL.jahre * 12 * miete(M1); an(T2.W, M1); g2.schoepfe('sp:bar', P2, 'w', 'entwickler'); const k = T2.k.kaufe_haus(M1.id), k0 = konto(g2), b0 = bar(g2), r2 = T2.k.verkaufe_haus(M1.id), b1 = bar(g2), soll = Math.round(P2 * SOLL.verkauf);
    if (!k || !k.ok || k.aus_schwarz_pf !== P2 || !r2 || !r2.ok || b1.w - b0.w !== soll || konto(g2) !== k0 || b1.s !== b0.s) f.push('Haus schwarz gekauft: ' + JSON.stringify([k, r2]) + ', bar schwarz +' + (b1.w - b0.w) + ' (soll ' + soll + '), Konto +' + (konto(g2) - k0));
    if (!nul(T2.k.pruefe()) || !nul(g2.pruefe())) f.push('Prüfung (schwarz) ' + JSON.stringify([T2.k.pruefe(), g2.pruefe()])); }
  // Fassung 2 nach dem zweiten Prüfer (Lauf 18, m06, m10, m12): gemischt bezahlt mit Anteil, der nicht glatt aufgeht; Topf ohne sauberes Geld; pruefe() sieht den Schwarz-Anteil am Haus
  { const P2 = SOLL.jahre * 12 * miete(M1), soll = Math.round(P2 * SOLL.verkauf); let w = Math.round(P2 / 3); for (let d = 0; d < 1000; d++) { const x = soll * (w + d) / P2; if (Math.abs(x - Math.floor(x) - 0.8) < 0.1) { w += d; break; } }   // ,8 Pfennig: abgerundet wäre anders (m12)
    const hfall = (name, vorher) => { const T2 = welt(), g2 = T2.g, pid2 = T2.w.pool.id; an(T2.W, M1); { const kk = konto(g2); g2.vernichte('sp:konto', kk, 'entwickler', { wie: 'nur_sauber' }); } g2.schoepfe('sp:bar', w, 'w', 'entwickler'); g2.schoepfe('sp:bar', P2 - w, 's', 'entwickler');
      const k = T2.k.kaufe_haus(M1.id); if (!k || !k.ok || k.aus_schwarz_pf !== w) { f.push(name + ': Kauf ' + JSON.stringify(k)); return; } if (vorher) vorher(g2, pid2);
      const sw = Math.round(soll * w / P2), Q = { s: g2.stand(pid2).s, w: g2.stand(pid2).w }, gw = Math.min(sw, Q.s + Q.w), ts = gw - Math.min(gw, Q.w), gs = Math.min(soll - sw, Q.s - ts), b0 = bar(g2), k0 = konto(g2), r = T2.k.verkaufe_haus(M1.id), b1 = bar(g2);
      if (!r || !r.ok || b1.w - b0.w !== gw || b1.s !== b0.s || konto(g2) - k0 !== gs || r.gekuerzt_pf !== soll - gw - gs) f.push(name + ': ' + JSON.stringify(r) + ', bar schwarz +' + (b1.w - b0.w) + ' (soll ' + gw + '), Konto +' + (konto(g2) - k0) + ' (soll ' + gs + ')');
      if (!nul(T2.k.pruefe()) || !nul(g2.pruefe())) f.push(name + ': Prüfung ' + JSON.stringify([T2.k.pruefe(), g2.pruefe()])); };
    hfall('Haus gemischt (Rundung)'); hfall('Haus gemischt, Topf ohne sauberes Geld', (g2, pid2) => { g2.vernichte(pid2, g2.stand(pid2).s, 'entwickler', { wie: 'nur_sauber' }); g2.schoepfe(pid2, P2, 'w', 'entwickler'); });
    const T3 = welt(), g3 = T3.g; an(T3.W, M1); g3.schoepfe('sp:bar', P2, 'w', 'entwickler'); T3.k.kaufe_haus(M1.id); const X3 = T3.k.haeuser.get(M1.id); X3.schwarz_pf = P2 + 1; if (!T3.k.pruefe().schwarz_anteil_falsch) f.push('pruefe sieht den Schwarz-Anteil am Haus nicht'); X3.schwarz_pf = P2; }
  pruef(PRUEF[4], !f.length, 'Verkauf 60 % zurück (Schwarz-Anteil schwarz ins Bargeld, Rest aufs Konto), nur mit leerem Mietfach; danach Miete wieder nach auswärts' + fehlerAus(f));
}

// ---------- M6 Langlauf: 3 Monate, zwei Häuser; ein Haushalt ohne Geld zahlt nichts (nichts wird negativ) ----------
{
  const f = [], T = welt(), g = T.g, [A, B] = HS; an(T.W, A); T.k.kaufe_haus(A.id); an(T.W, B); T.k.kaufe_haus(B.id); T.W.spieler = { x: 0, y: 0, blick: 0 };
  // ein Haushalt ohne Geld und ohne Einkommen in diesem Monat (Einkommen von Hand auf 0 gesetzt – sonst kommt das Einkommen im selben Monatsschritt vor der Miete)
  const HB = T.w.haeuser.find(H => H.id === B.haus), KB = g.stand(HB.topf); g.vernichte(HB.topf, KB.s + KB.w, 'entwickler'); const e0 = T.w.einkommen_hh.bind(T.w); T.w.einkommen_hh = H => (H === HB && T.W.uhr.t < (TAB.monat_tage + 1) * TAG ? 0 : e0(H)); const u0 = T.w.z.kosten_unbezahlt_pf;
  T.W.laufe(TAB.monat_tage * TAG + TAG);
  const a = st(g, T.k.mietfach(A.id)), b = st(g, T.k.mietfach(B.id)); if (a !== miete(A)) f.push(A.id + ' Mietfach ' + a + ' statt ' + miete(A)); if (!(b < miete(B))) f.push(B.id + ' (Haushalt ohne Geld) zahlte volle Miete ' + b);
  if (!(T.w.z.kosten_unbezahlt_pf - u0 >= miete(B) - b)) f.push('unbezahlte Miete nicht gezählt');
  T.W.laufe(2 * TAB.monat_tage * TAG); const a3 = st(g, T.k.mietfach(A.id)); if (a3 !== 3 * miete(A)) f.push(A.id + ' nach 3 Monaten ' + a3 + ' statt ' + 3 * miete(A));
  if (!nul(g.pruefe()) || !nul(T.w.pruefe()) || !nul(T.k.pruefe())) f.push('Prüfungen');
  pruef(PRUEF[5], !f.length, '3 Monate: ' + A.id + ' ' + a3 / 100 + ' DM Miete; ' + B.id + ' (Haushalt ohne Geld im ersten Monat) ' + b / 100 + ' DM' + fehlerAus(f));
}

// ---------- M7 Lücken nach dem zweiten Prüfer (Lauf 5) ----------
{
  const f = [], beleg = [], M2 = HS.find(h => h.id !== M1.id && h.s === 'einfach'), P = SOLL.jahre * 12 * miete(M1);
  const toepfe = g => { const r = []; for (const [id, t] of g.t) r.push(id, t.s, t.w); return r.join(','); };
  const ohneBuchung = (T, name, fn, soll) => { const a = toepfe(T.g); let r; try { r = fn(); } catch (e) { r = { ok: false, grund: 'Abbruch ' + e.message }; } erwarte(f, name, r, soll); if (toepfe(T.g) !== a) f.push(name + ': abgelehnt, aber gebucht'); };
  // Kauf: Gewahrsam, Stufe 2, Bargeld zuerst; ein Haus, das die Wirtschaft nicht kennt
  { const T = welt(), g = T.g; an(T.W, M1); T.zs.gewahrsam = true; ohneBuchung(T, 'Hauskauf im Gewahrsam', () => T.k.kaufe_haus(M1.id), 'gewahrsam'); T.zs.gewahrsam = false;
    T.zs.stufe = 2; ohneBuchung(T, 'Hauskauf bei Stufe 2', () => T.k.kaufe_haus(M1.id), 'gesucht'); T.zs.stufe = 0;
    g.schoepfe('sp:bar', pf(100000), 's', 'entwickler'); const bs = bar(g).s, k0 = konto(g), r = T.k.kaufe_haus(M1.id); if (!r.ok || bar(g).s !== 0 || k0 - konto(g) !== P - bs) f.push('Bargeld zuerst: ' + JSON.stringify([r, bar(g), k0 - konto(g)]));
    const T2 = welt(); T2.k.haeuser.set('MX', { id: 'MX', haus: 'GXX', viertel: 'x', s: 'einfach', x: 0, y: 0, eigen: false, gezahlt_pf: 0 }); T2.W.spieler = { x: 0, y: 0, blick: 0 }; ohneBuchung(T2, 'Haus ohne Haus der Wirtschaft', () => T2.k.kaufe_haus('MX'), 'nicht_moeglich'); }
  // Verkauf: Nähe, Gewahrsam, Wagen, Schwarzgeld im Mietfach – keine Buchung; der Erlös kommt aus dem Topf der Bewohner; ist der Topf knapp, wird gekürzt
  { const T = welt(), g = T.g, pid = T.w.pool.id; an(T.W, M1); T.k.kaufe_haus(M1.id); const F = T.k.mietfach(M1.id);
    T.W.spieler = { x: M1.x + 300, y: M1.y, blick: 0 }; ohneBuchung(T, 'Verkauf aus 300 m', () => T.k.verkaufe_haus(M1.id), 'zu_weit'); if (T.k.haus_hier()) f.push('haus_hier aus 300 m'); an(T.W, M1); if (!T.k.haus_hier() || T.k.haus_hier().id !== M1.id) f.push('haus_hier an der Tür');
    T.zs.gewahrsam = true; ohneBuchung(T, 'Verkauf im Gewahrsam', () => T.k.verkaufe_haus(M1.id), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; ohneBuchung(T, 'Verkauf im Wagen', () => T.k.verkaufe_haus(M1.id), 'unterwegs'); T.zs.unterwegs = false;
    g.schoepfe(F, 100, 'w', 'entwickler'); ohneBuchung(T, 'Verkauf mit Schwarzgeld im Mietfach', () => T.k.verkaufe_haus(M1.id), 'fach_nicht_leer'); T.k.miete_abholen(M1.id);
    const p0 = g.stand(pid).s, k0 = konto(g), v = T.k.verkaufe_haus(M1.id); if (!v.ok || p0 - g.stand(pid).s !== Math.round(P * SOLL.verkauf) || konto(g) - k0 !== Math.round(P * SOLL.verkauf)) f.push('Erlös aus dem Topf der Bewohner: Topf −' + (p0 - g.stand(pid).s) + ', Konto +' + (konto(g) - k0));
    // Lauf 18: das Schwarzgeld aus dem Mietfach (100 Pf) liegt jetzt im Bargeld – der Kauf nähme es zuerst, der Verkauf gäbe es schwarz zurück (Befund 12); hier geht es um den knappen Topf: Bargeld vorher ohne Schwarzgeld
    { const q = g.stand('sp:bar').w; if (q) g.vernichte('sp:bar', q, 'entwickler', { wie: 'nur_schwarz' }); }
    an(T.W, M1); T.k.kaufe_haus(M1.id); const s0 = g.stand(pid).s; g.vernichte(pid, s0 - pf(1000), 'entwickler', { wie: 'nur_sauber' }); const k1 = konto(g), v2 = T.k.verkaufe_haus(M1.id);
    if (!v2.ok || konto(g) - k1 !== pf(1000) || v2.gekuerzt_pf !== Math.round(P * SOLL.verkauf) - pf(1000)) f.push('knapper Topf: ' + JSON.stringify(v2) + ', Konto +' + (konto(g) - k1));
    { const X = T.k.haeuser.get(M2.id); T.k.vermietet.set(X.haus, 'x'); const q = T.k.pruefe(); T.k.vermietet.delete(X.haus); if (nul(q)) f.push('pruefe sieht Vermietung ohne Besitz nicht'); }
    beleg.push('Ablehnungen buchen nichts, Erlös aus dem Topf der Bewohner, Kürzung'); }
  // Miete knapp: Einkommen = Monatsmiete (Topf vorher leer) → die Miete kommt vor den übrigen Kosten ganz; Einkommen = halbe Miete → die halbe Miete ins Mietfach
  { const knapp = anteil => { const T = welt(), g = T.g; an(T.W, M1); T.k.kaufe_haus(M1.id); T.W.spieler = { x: 0, y: 0, blick: 0 }; const H = T.w.haeuser.find(x => x.id === M1.haus), K = g.stand(H.topf); g.vernichte(H.topf, K.s + K.w, 'entwickler');
      const r = T.w.miete_hh(H), e0 = T.w.einkommen_hh.bind(T.w); T.w.einkommen_hh = X => (X === H ? Math.round(r * anteil) : e0(X)); T.w.poolAnteil = 0; T.W.laufe(TAB.monat_tage * TAG); return [st(g, T.k.mietfach(M1.id)), Math.round(r * anteil)]; };
    const [a, ra] = knapp(1), [b, rb] = knapp(0.5); if (a !== ra) f.push('Einkommen = Miete: Mietfach ' + a + ' statt ' + ra + ' (Miete vor den übrigen Kosten)'); if (b !== rb) f.push('halbe Miete: Mietfach ' + b + ' statt ' + rb); beleg.push('knappe Haushalte zahlen, was sie haben, Miete zuerst'); }
  // Kauf nach dem ersten Monatswechsel: am nächsten Monatswechsel genau eine Miete
  { const T = welt(), mt = TAB.monat_tage; T.W.laufe((mt + 15) * TAG - (T.W.uhr.t - TAG - 10 * 3600)); an(T.W, M1); const r = T.k.kaufe_haus(M1.id); T.W.spieler = { x: 0, y: 0, blick: 0 }; T.W.laufe(10 * TAG); const a = st(T.g, T.k.mietfach(M1.id)); T.W.laufe(10 * TAG); const b = st(T.g, T.k.mietfach(M1.id));
    if (!r.ok || a !== 0 || b !== miete(M1)) f.push('Kauf am Tag ' + (mt + 16) + ': Mietfach nach 10 / 20 Tagen ' + a + ' / ' + b + ' statt 0 / ' + miete(M1)); }
  // Zustand des Kerns: sieht, welches Haus gekauft ist, und den Inhalt des Mietfachs (gleiche Zähler)
  { const zs = (X, b) => { const T = welt(); an(T.W, X); T.k.kaufe_haus(X.id); if (b) T.g.schoepfe(T.k.mietfach(X.id), b, 's', 'entwickler'); return JSON.stringify(T.k.zustand()); };
    if (zs(M1, 0) === zs(M2, 0)) f.push('Zustand unterscheidet das gekaufte Haus nicht'); if (zs(M1, 100) === zs(M1, 200)) f.push('Zustand unterscheidet das Mietfach nicht'); }
  pruef(PRUEF[6], !f.length, beleg.join('; ') + fehlerAus(f));
}

const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-mietshaus-mutationen.cjs'))) {
  const MU = require('./k3-mietshaus-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'miet-mut-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-mietshaus-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), paare = alt.startsWith('[[') ? JSON.parse(alt) : [[alt, neu]]; let s2 = src;
    for (const [a, b] of paare) { const n = s2.split(a).length - 1; if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']); s2 = s2.replace(a, b); }
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, s2);
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('wirtschaft.js') ? '--wirtschaft' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/mietshaus-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + m3 + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
