// THE BLOCK – Prüfung Arbeit: Anstellung bei Läden und Betrieben (Ausbau-Lauf 2 der Spur A, 27.11.2026, Auftrag 2026-11-27-2122-ausbau-a; Bauzettel docs/plan/bauzettel-arbeit-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/arbeit-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in
// test/k3-arbeit-mutationen.cjs. Werte, gegen die gemessen wird, stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern.
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, daten/wirtschaft.json, art/karte3/geld-orte.json, Gehwege, npc-daten – F58).
// Aufruf: node test/k3-arbeit.cjs [--ohne-gegenproben]      intern: --kern <datei> | --npc <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')), { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const N3 = require(arg('--npc') || path.join(ROOT, 'src/k3/npc.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), ND = lies('art/karte3/npc-daten.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/arbeit.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['A1 Geld stimmt', 'A2 Stelle annehmen', 'A3 Schicht und Lohn', 'A4 Laden zahlt nicht mehr', 'A5 Schicht endet', 'A6 Zuverlässigkeit', 'A7 Ereignisse und Leute', 'A8 Daten des Spiels', 'A9 Gleichlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { stunde_pf: 960, viertel_pf: 240, tag_max_min: 480, monat_max_pf: 165000, nah_m: 8, weg_m: 25, arbeitstag_min: 60, fehltage: 3, sperre_tage: 14, gesucht_ab: 1, monat_tage: 30, lohn_netto_pf: 165000,
  ungelernt: ['kiosk', 'spaeti', 'imbiss', 'currywurst', 'kneipe', 'hafenkneipe', 'cafe', 'baeckerei', 'fleischer', 'supermarkt', 'discounter', 'kaufhalle', 'getraenke', 'getraenkemarkt', 'tankstelle', 'videothek', 'waschsalon', 'troedel', 'blumen',
    'klamotten', 'schuhe', 'drogerie', 'baumarkt', 'fischhalle', 'spielhalle', 'club', 'hotel', 'lager', 'spedition', 'schrottplatz', 'werkstatt', 'reifen', 'bootswerft'],
  kundschaft_min: 30, sicht: { job_schicht: 12, job_kundschaft: 15, job_unbesetzt: 15 }, hingehen_anteil: 0.25, laeden_mit_stelle_min: 100 };
const pf = dm => Math.round(dm * 100);
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Arbeit: Anstellung bei Läden und Betrieben (test/k3-arbeit.cjs) ===');
let AR; try { AR = require(KERN); if (!AR.Arbeit) throw new Error('kein Arbeit im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/arbeit-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Hilfen ----------
const kopie = o => JSON.parse(JSON.stringify(o));
const BEN = {}; for (const x of WD.benannte) if (x.arbeit) BEN[x.arbeit] = (BEN[x.arbeit] || 0) + 1;
const frei = l => l.ap - (BEN[l.id] || 0);
const wahl = f => WD.laeden.filter(f).sort((a, b) => a.id < b.id ? -1 : 1);
const KIOSK = wahl(l => l.art === 'kiosk' && l.tuer && frei(l) >= 1 && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1), KNEIPE = wahl(l => l.art === 'kneipe' && frei(l) >= 1), BANK = wahl(l => l.art === 'bank');
// eine Welt: Geld, Wirtschaft I, Betriebe, Arbeit – jede mit eigener Kopie der Daten (F71); Schritte von 60 Spielsekunden (Tempo 1 800) wie die Langläufe
function welt(o = {}) {
  const wd = o.daten || kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: 0, tempo: o.tempo ?? 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false }; let a = null;
  if (o.mitKern !== false) { a = new AR.Arbeit({ wirtschaft: w, geld: g, betriebe: b, tabellen: TAB, daten: wd, fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, b, a, ev, zs };
}
const nul = o => Object.values(o).every(v => v === 0);
let geldFehler = [];
const merke = (T, wo) => { const p = [T.g.pruefe(), T.w.pruefe(), T.a ? T.a.pruefe() : {}]; if (!p.every(nul)) geldFehler.push(wo + ': ' + JSON.stringify(p)); };
const st = (g, id) => { const T = g.stand(id); return T ? T.s + T.w : 0; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w });
const bis = (W, tag, std = 0, min = 0) => { const z = tag * TAG + std * 3600 + min * 60; if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
const minuten = (W, n) => W.laufe(n * 60);
// Spieler in d Metern vor der Tür (weg von der Ladenmitte – so ist die Tür der nächste Punkt des Ladens)
const vor = (W, l, d = 1) => { const t = l.tuer || [l.x, l.y], dx = t[0] - l.x, dy = t[1] - l.y, n = Math.hypot(dx, dy) || 1, u = l.tuer ? [dx / n, dy / n] : [1, 0]; W.spieler = { x: t[0] + u[0] * d, y: t[1] + u[1] * d, blick: 0 }; };
const letzte = (T, art) => T.ev.filter(e => e.art === art).slice(-1)[0];
const endeEv = T => { const e = letzte(T, 'arbeit_schicht_ende'); return e ? e.daten : null; };
// eine Schicht von … bis …, vom Spieler beendet; liefert das Ergebnis von beenden()
const schicht = (T, l, tag, von_std, minu) => { bis(T.W, tag, von_std); vor(T.W, l); const r = T.a.beginnen(); if (!r.ok) return { ok: false, grund: 'beginnen: ' + r.grund }; minuten(T.W, minu); return T.a.beenden(); };

// ---------- A2 Stelle annehmen ----------
{
  const f = [], K = KIOSK[0], K2 = KIOSK[1], K3_ = KIOSK[2], BK = BANK[0], faelle = [];
  if (!K || !K2 || !K3_ || !BK) f.push('Fall leer: Kioske/Bank fehlen');
  else {
    const erw = (name, r, soll) => { faelle.push(name); if (soll === true ? !r.ok : (r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
    // Spielstart: Tag 0 (Montag), Kiosk offen 6–22 Uhr
    { const T = welt(), auf = K.auf.werktag;
      bis(T.W, 0, 0, auf[0] - 1); vor(T.W, K); erw('1 Minute vor dem Öffnen', T.a.auskunft(K.id), 'zu'); erw('annehmen vor dem Öffnen', T.a.annehmen(K.id), 'zu');
      bis(T.W, 0, 0, auf[0]); erw('beim Öffnen (Tag 0)', T.a.auskunft(K.id), true);
      vor(T.W, K, SOLL.nah_m + 0.1); erw('8,1 m vor der Tür', T.a.auskunft(K.id), 'zu_weit'); vor(T.W, K, SOLL.nah_m - 0.1); erw('7,9 m vor der Tür', T.a.auskunft(K.id), true);
      vor(T.W, BK); bis(T.W, 0, 10); erw('Bank (Ausbildung nötig)', T.a.auskunft(BK.id), 'keine_ausbildung'); erw('unbekannter Laden', T.a.auskunft('L999x'), 'nicht_moeglich');
      vor(T.W, K); T.zs.stufe = SOLL.gesucht_ab; erw('gesucht (Stufe 1)', T.a.auskunft(K.id), 'gesucht'); erw('annehmen gesucht', T.a.annehmen(K.id), 'gesucht'); T.zs.stufe = 0;
      T.zs.gewahrsam = true; erw('im Gewahrsam', T.a.auskunft(K.id), 'gewahrsam'); T.zs.gewahrsam = false;
      if (T.a.stelle) f.push('nach lauter Ablehnungen eine Stelle');
      erw('annehmen', T.a.annehmen(K.id), true); if (!T.a.stelle || T.a.stelle.id !== K.id) f.push('Stelle nicht gemerkt');
      vor(T.W, K2); erw('zweite Stelle', T.a.auskunft(K2.id), 'hat_stelle'); erw('zweite Stelle annehmen', T.a.annehmen(K2.id), 'hat_stelle'); if (!T.a.stelle || T.a.stelle.id !== K.id) f.push('zweite Stelle hat die erste ersetzt');
      bis(T.W, 0, 0, auf[1] - 1); T.a.kuendigen(); vor(T.W, K); erw('1 Minute vor Ladenschluss', T.a.auskunft(K.id), true); bis(T.W, 0, 0, auf[1]); erw('bei Ladenschluss', T.a.auskunft(K.id), 'zu');
      merke(T, 'A2'); }
    // eigener Betrieb, leerer Laden, kein freier Platz
    { const wd = kopie(WD); let n = 0; for (const x of wd.benannte) if (!x.arbeit && x.lage === 'ohne' && n < K3_.ap) { x.arbeit = K3_.id; x.lage = 'arbeit'; n++; }
      const T = welt({ daten: wd }); bis(T.W, 1, 10); T.g.schoepfe('sp:bar', pf(1e6), 's', 'entwickler');
      if (n < K3_.ap) f.push('Fall leer: nur ' + n + ' Benannte ohne Arbeit für „kein Platz“'); else { vor(T.W, K3_); erw('alle Plätze mit Benannten besetzt', T.a.auskunft(K3_.id), 'kein_platz'); }
      vor(T.W, K, 1); const kz = T.b.kaufen(K.id); if (!kz.ok) f.push('Fall leer: Kauf ' + JSON.stringify(kz)); else erw('eigener Betrieb', T.a.auskunft(K.id), 'eigener_betrieb');
      vor(T.W, K2); const pz = T.b.pleite_erzwingen(K2.id); if (!pz.ok) f.push('Fall leer: Pleite'); else erw('leerer Laden', T.a.auskunft(K2.id), 'zu');
      merke(T, 'A2b'); }
    pruef('A2 Stelle annehmen', !f.length, faelle.length + ' Fälle (' + K.id + ' Kiosk): ' + faelle.slice(0, 6).join(', ') + ' …' + (f.length ? ' · FEHLER ' + f.slice(0, 8).join(' · ') : ''));
  }
  if (f.length && !erg.some(e => e.name === 'A2 Stelle annehmen')) pruef('A2 Stelle annehmen', false, f.join(' · '));
}

// ---------- A3 Schicht und Lohn ----------
{
  const f = [], K = KIOSK[0], N = KNEIPE[0], T = welt(), auf = K.auf.werktag, L = T.w.laeden.get(K.id), beleg = [];
  const lohn = (name, r, min, soll_pf, b0, k0) => { const b1 = bar(T.g), k1 = st(T.g, L.kasse); beleg.push(name + ' ' + (r.lohn_pf / 100).toFixed(2));
    if (!r.ok || r.min !== min || r.lohn_pf !== soll_pf) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + min + ' min / ' + soll_pf + ' Pf');
    if (b1.s - b0.s !== soll_pf || b1.w !== b0.w) f.push(name + ': bar sauber +' + (b1.s - b0.s) + ', schwarz +' + (b1.w - b0.w) + ' statt +' + soll_pf + ' sauber'); if (k0 !== null && k0 - k1 !== soll_pf) f.push(name + ': Kasse −' + (k0 - k1) + ' statt −' + soll_pf); };
  bis(T.W, 1, 8); vor(T.W, K); const an = T.a.annehmen(K.id); if (!an.ok) f.push('Fall leer: annehmen ' + JSON.stringify(an));
  // 2 Stunden → 19,20 DM; Viertelstunden: 44 → 2, 45 → 3, 59 → 3 (die Kasse wird nur in diesen Minuten vom Lohn berührt? nein – darum Kasse nur bei der kurzen Schicht geprüft)
  { const b0 = bar(T.g); const r = schicht(T, K, 1, 8, 120); lohn('2 h', r, 120, 8 * SOLL.viertel_pf, b0, null); }
  for (const [m, v, h] of [[44, 2, 11], [45, 3, 13], [59, 3, 15]]) { bis(T.W, 1, h); vor(T.W, K); const b0 = bar(T.g); const rb = T.a.beginnen(); minuten(T.W, m); const k0 = st(T.g, L.kasse), r = T.a.beenden(); if (!rb.ok) f.push('Fall leer: ' + m + ' min'); lohn(m + ' min', r, m, v * SOLL.viertel_pf, b0, k0); }
  // 8-Stunden-Grenze: eine Schicht von 6 Uhr bis nach 15 Uhr endet von selbst nach 480 Minuten; danach heute keine mehr
  { bis(T.W, 2, 0, auf[0]); vor(T.W, K); const b0 = bar(T.g), rb = T.a.beginnen(); bis(T.W, 2, 15); const e = endeEv(T), b1 = bar(T.g);
    if (!rb.ok || !e || e.grund !== 'acht_stunden' || e.min !== SOLL.tag_max_min || e.lohn_pf !== 32 * SOLL.viertel_pf || b1.s - b0.s !== 32 * SOLL.viertel_pf || T.a.schicht) f.push('8 Stunden: ' + JSON.stringify(e) + ', bar +' + (b1.s - b0.s));
    if (rb.ok && rb.bis !== 2 * TAG + auf[0] * 60 + SOLL.tag_max_min * 60) f.push('8 Stunden: beginnen nennt das Ende ' + rb.bis);
    const r2 = T.a.beginnen(); if (r2.ok || r2.grund !== 'genug_fuer_heute') f.push('nach 8 Stunden noch eine Schicht: ' + JSON.stringify(r2)); beleg.push('8 h ' + (e ? e.lohn_pf / 100 : '–')); }
  // zwei Schichten am Tag: 3 h + Rest – die zweite endet nach 5 h
  { const r1 = schicht(T, K, 3, 6, 180); bis(T.W, 3, 10); vor(T.W, K); const rb = T.a.beginnen(); bis(T.W, 3, 20); const e = endeEv(T);
    if (!r1.ok || r1.min !== 180 || !rb.ok || !e || e.min !== 300 || e.grund !== 'acht_stunden' || e.lohn_pf !== 20 * SOLL.viertel_pf) f.push('zwei Schichten am Tag: ' + JSON.stringify([r1, e])); }
  // Ladenschluss beendet die Schicht (20–22 Uhr = 120 Minuten)
  { bis(T.W, 4, 0, auf[1] - 120); vor(T.W, K); const rb = T.a.beginnen(); bis(T.W, 4, 23, 30); const e = endeEv(T);
    if (!rb.ok || !e || e.grund !== 'feierabend' || e.min !== 120 || e.lohn_pf !== 8 * SOLL.viertel_pf || T.a.schicht) f.push('Ladenschluss: ' + JSON.stringify(e)); beleg.push('bis Ladenschluss ' + (e ? e.min : '–') + ' min'); }
  // Zeitsprung mitten in der Schicht (eine Woche vor): bezahlt wird nur bis zum Ende der Schicht (8 Stunden)
  // (gelesen an den Zählern des Kerns und am Bargeld: beim Nachrechnen einer Woche in einem Schritt verwirft der Ereignis-Kanal Meldungen über 200 je Spielminute, F69)
  { bis(T.W, 7, 8); vor(T.W, K); const b0 = bar(T.g), m0 = T.a.z.minuten, n0 = T.a.z.schichten, rb = T.a.beginnen(); T.W.uhr.t += 7 * TAG; T.W.laufe(120); const b1 = bar(T.g), min = T.a.z.minuten - m0;
    if (!rb.ok || min !== SOLL.tag_max_min || T.a.z.schichten - n0 !== 1 || b1.s - b0.s !== 32 * SOLL.viertel_pf || b1.w !== b0.w) f.push('Zeitsprung: ' + min + ' min, bar +' + (b1.s - b0.s)); if (T.a.schicht) f.push('Zeitsprung: Schicht läuft weiter'); beleg.push('Zeitsprung 7 Tage ' + min + ' min'); }
  merke(T, 'A3');
  // Kneipe über Mitternacht offen (11–25 Uhr): Schicht ab 22 Uhr endet um 1 Uhr (180 Minuten)
  if (!N || !(N.auf.werktag[1] > 1440)) f.push('Fall leer: keine Kneipe über Mitternacht');
  else { const T2 = welt(); bis(T2.W, 1, 22); vor(T2.W, N); const an2 = T2.a.annehmen(N.id), rb = T2.a.beginnen(); bis(T2.W, 2, 3); const e = endeEv(T2), soll = N.auf.werktag[1] - 22 * 60;
    if (!an2.ok || !rb.ok || !e || e.grund !== 'feierabend' || e.min !== soll || e.lohn_pf !== Math.floor(soll / 15) * SOLL.viertel_pf) f.push('Kneipe über Mitternacht: ' + JSON.stringify([an2, rb, e]));
    // nach Mitternacht (0:30, Laden noch offen vom Vortag): beginnen geht, Ende um 1 Uhr
    bis(T2.W, 3, 0, 30); vor(T2.W, N); const rb2 = T2.a.beginnen(); bis(T2.W, 3, 3); const e2 = endeEv(T2), soll2 = N.auf.werktag[1] - 1440 - 30;
    if (!rb2.ok || !e2 || e2.min !== soll2) f.push('Kneipe nach Mitternacht: ' + JSON.stringify([rb2, e2])); beleg.push('Kneipe 22–1 Uhr ' + (e ? e.min : '–') + ' min'); merke(T2, 'A3 Kneipe'); }
  // Monatsdeckel: jeden Arbeitstag 8 Stunden → im Spielmonat genau 1 650 DM, im nächsten Monat wieder Lohn
  { const T3 = welt(); bis(T3.W, 0, 7); vor(T3.W, K); T3.a.annehmen(K.id); const b0 = bar(T3.g); let tage = 0, voll = null;
    for (let d = 0; d < SOLL.monat_tage; d++) { if (d % 7 >= 5) continue; bis(T3.W, d, 7); vor(T3.W, K); const rb = T3.a.beginnen(); if (!rb.ok) { if (rb.grund === 'monat_voll' && voll === null) voll = d; continue; } tage++; bis(T3.W, d, 16); }
    const b1 = bar(T3.g); if (b1.s - b0.s !== SOLL.monat_max_pf) f.push('Monatsdeckel: ' + (b1.s - b0.s) + ' statt ' + SOLL.monat_max_pf + ' Pf in ' + tage + ' Arbeitstagen');
    if (tage !== 22) f.push('Fall leer: Monatsdeckel ' + tage + ' Arbeitstage');
    bis(T3.W, SOLL.monat_tage, 7); vor(T3.W, K); const rn = T3.a.beginnen(); bis(T3.W, SOLL.monat_tage, 16); const b2 = bar(T3.g);
    if (!rn.ok || b2.s - b1.s !== 32 * SOLL.viertel_pf) f.push('neuer Monat: ' + JSON.stringify(rn) + ', bar +' + (b2.s - b1.s)); beleg.push('Monat ' + ((b1.s - b0.s) / 100) + ' DM in ' + tage + ' Tagen'); merke(T3, 'A3 Monat'); }
  pruef('A3 Schicht und Lohn', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, 8).join(' · ') : ''));
}

// ---------- A4 Der Laden zahlt nicht mehr (Ausgleich aus dem Topf der Bewohner), Forderung ----------
{
  const f = [], K = KIOSK[0], beleg = [];
  // zwei Welten, gleiche Saat: ohne Job und mit 10 Schichten zu 8 Stunden im ersten Monat; verglichen nach der Lohnzahlung des zweiten Monatsersten
  // Gemessen an den Buchungen (der Topf der Bewohner ist kein Bestand – er wird jeden Monat an die Haushalte verteilt): Kasse → Topf und Topf → Kasse („lohn_ausgleich“)
  const lauf = mit => { const T = welt({ saat: 5 }); let lohn = 0; const kid = T.w.laeden.get(K.id).kasse, pid = T.w.pool.id, fl = { anTopf: 0, ausgleich: 0, n: 0, andere: 0 }, ob = T.g.buche.bind(T.g);
    T.g.buche = (von, nach, x, gr, o2) => { const ok = ob(von, nach, x, gr, o2); if (ok && von === kid && nach === pid) fl.anTopf += x; if (ok && gr === 'lohn_ausgleich') { if (von === pid && nach === kid) { fl.ausgleich += x; fl.n++; } else fl.andere++; } return ok; };
    if (mit) { bis(T.W, 0, 7); vor(T.W, K); T.a.annehmen(K.id); }
    for (let d = 0; d < 12; d++) { if (d % 7 >= 5 || !mit) continue; bis(T.W, d, 7); vor(T.W, K); T.a.beginnen(); bis(T.W, d, 16); lohn += endeEv(T).lohn_pf; }
    if (mit) T.a.kuendigen(); bis(T.W, 2 * SOLL.monat_tage + 2, 0); merke(T, 'A4 ' + (mit ? 'mit' : 'ohne'));
    return { T, lohn, fl, kasse: st(T.g, T.w.laeden.get(K.id).kasse), bar: st(T.g, 'sp:bar') }; };
  const o = lauf(false), m = lauf(true);
  if (m.lohn !== 10 * 32 * SOLL.viertel_pf) f.push('Fall leer: Lohn ' + m.lohn);
  if (m.bar - o.bar !== m.lohn) f.push('Bargeld des Spielers +' + (m.bar - o.bar) + ' statt +' + m.lohn);
  if (m.kasse !== o.kasse) f.push('Kasse des Ladens nach zwei Monaten ' + m.kasse + ' statt ' + o.kasse + ' (ohne Job) – der Laden zahlt ' + (o.kasse - m.kasse) + ' Pf mehr');
  if (m.fl.ausgleich !== m.lohn || m.fl.n !== 1 || m.fl.andere) f.push('Ausgleich Topf → Kasse ' + m.fl.ausgleich + ' in ' + m.fl.n + ' Buchungen (fremde: ' + m.fl.andere + ') statt einmal ' + m.lohn);
  if (o.fl.ausgleich || o.fl.n) f.push('Ausgleich ohne Job: ' + o.fl.ausgleich);
  if (m.fl.anTopf !== o.fl.anTopf || !(o.fl.anTopf > 0)) f.push('Kasse → Topf der Bewohner mit Job ' + m.fl.anTopf + ', ohne ' + o.fl.anTopf + ' (muss gleich sein: der Ausgleich kommt einzeln zurück)');
  beleg.push('10 Schichten: Lohn ' + m.lohn / 100 + ' DM, Kasse nach zwei Monaten gleich (' + (m.kasse / 100).toFixed(2) + ' DM), Kasse → Topf ' + (m.fl.anTopf / 100).toFixed(2) + ' DM in beiden Welten, Ausgleich Topf → Kasse einmal ' + m.fl.ausgleich / 100 + ' DM');
  // Forderung: Kasse ohne sauberes Geld → nichts gezahlt, Rest bleibt stehen; nur Schwarzgeld in der Kasse zählt nicht; später mitgezahlt
  { const T = welt(), L = T.w.laeden.get(K.id); bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); T.a.beginnen(); minuten(T.W, 60);
    const k = st(T.g, L.kasse); if (k > 0) T.g.vernichte(L.kasse, k, 'entwickler'); T.g.schoepfe(L.kasse, pf(500), 'w', 'entwickler');
    const b0 = bar(T.g), r = T.a.beenden(), b1 = bar(T.g);
    if (!r.ok || r.lohn_pf !== 4 * SOLL.viertel_pf || r.gezahlt_pf !== 0 || r.offen_pf !== 4 * SOLL.viertel_pf || b1.s !== b0.s || b1.w !== b0.w) f.push('leere Kasse (nur Schwarzgeld): ' + JSON.stringify(r) + ', bar ' + JSON.stringify([b0, b1]));
    // die Kasse wird jeweils unmittelbar vor dem Schichtende gesetzt (in der Stunde dazwischen verkauft der Laden)
    const setze = (sauber, schwarz) => { const k2 = st(T.g, L.kasse); if (k2 > 0) T.g.vernichte(L.kasse, k2, 'entwickler'); if (sauber) T.g.schoepfe(L.kasse, sauber, 's', 'entwickler'); if (schwarz) T.g.schoepfe(L.kasse, schwarz, 'w', 'entwickler'); };
    T.a.beginnen(); minuten(T.W, 60); setze(pf(5), pf(500)); const r2 = T.a.beenden(), b2 = bar(T.g);
    if (r2.gezahlt_pf !== pf(5) || r2.offen_pf !== 8 * SOLL.viertel_pf - pf(5) || b2.s - b1.s !== pf(5) || b2.w !== b1.w) f.push('Kasse mit 5 DM sauber: ' + JSON.stringify(r2));
    T.a.beginnen(); minuten(T.W, 60); setze(pf(1000), 0); const r3 = T.a.beenden(), b3 = bar(T.g);
    if (r3.offen_pf !== 0 || b3.s - b0.s !== 12 * SOLL.viertel_pf || b3.w !== b0.w) f.push('Forderung später nicht mitgezahlt: ' + JSON.stringify(r3) + ', bar +' + (b3.s - b0.s));
    beleg.push('Forderung: 0 → 5 DM → Rest gezahlt (' + (b3.s - b0.s) / 100 + ' DM für 3 h)'); merke(T, 'A4 Forderung'); }
  pruef('A4 Laden zahlt nicht mehr', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, 8).join(' · ') : ''));
}

// ---------- A5 Schicht endet ----------
{
  const f = [], K = KIOSK[0], beleg = [];
  const an = () => { const T = welt(); bis(T.W, 1, 8); vor(T.W, K); const a = T.a.annehmen(K.id), b = T.a.beginnen(); if (!a.ok || !b.ok) f.push('Fall leer: A5 ' + JSON.stringify([a, b])); minuten(T.W, 60); return T; };
  // verlassen: 24 m noch nicht, 26 m ja – bezahlt bis dahin, Ereignis „Laden unbesetzt“
  { const T = an(); vor(T.W, K, SOLL.weg_m - 1); minuten(T.W, 15); if (!T.a.schicht) f.push('24 m vor der Tür: Schicht beendet');
    vor(T.W, K, SOLL.weg_m + 1); minuten(T.W, 2); const e = endeEv(T);
    if (T.a.schicht || !e || e.grund !== 'verlassen' || !(e.min >= 75 && e.min <= 77) || e.lohn_pf !== 5 * SOLL.viertel_pf) f.push('26 m vor der Tür: ' + JSON.stringify(e)); if (!T.a.stelle) f.push('verlassen: Stelle weg');
    if (T.ev.filter(x => x.art === 'job_unbesetzt').length !== 1) f.push('verlassen: ' + T.ev.filter(x => x.art === 'job_unbesetzt').length + '× „unbesetzt“'); beleg.push('verlassen nach ' + (e ? e.min : '–') + ' min'); merke(T, 'A5 verlassen'); }
  // Festnahme: Schicht endet, bezahlt bis dahin, kein „unbesetzt“
  { const T = an(); T.zs.gewahrsam = true; minuten(T.W, 2); const e = endeEv(T); if (T.a.schicht || !e || e.grund !== 'festnahme' || e.lohn_pf !== 4 * SOLL.viertel_pf) f.push('Festnahme: ' + JSON.stringify(e));
    if (T.ev.some(x => x.art === 'job_unbesetzt')) f.push('Festnahme: „unbesetzt“ gemeldet'); const r = T.a.beginnen(); if (r.ok || r.grund !== 'gewahrsam') f.push('im Gewahrsam beginnen: ' + JSON.stringify(r)); beleg.push('Festnahme'); merke(T, 'A5 Festnahme'); }
  // Pleite des Ladens: Schicht endet, Stelle weg, kein Lohn aus der leeren Kasse nötig – was die Kasse beim Schließen hatte, ist verteilt
  { const T = an(); const pz = T.b.pleite_erzwingen(K.id); minuten(T.W, 2); const e = endeEv(T), w = letzte(T, 'arbeit_stelle_weg');
    if (!pz.ok) f.push('Fall leer: Pleite'); if (T.a.schicht || T.a.stelle || !e || e.grund !== 'pleite' || !w || w.daten.grund !== 'pleite') f.push('Pleite: ' + JSON.stringify([e, w && w.daten, !!T.a.stelle]));
    vor(T.W, KIOSK[1]); const r = T.a.auskunft(KIOSK[1].id); if (!r.ok) f.push('nach der Pleite keine neue Stelle möglich: ' + JSON.stringify(r)); beleg.push('Pleite'); merke(T, 'A5 Pleite'); }
  // Fahndung beginnt während der Schicht: sie läuft weiter (die Polizei sieht ihn wie sonst), eine neue beginnt nicht
  { const T = an(); T.zs.stufe = 2; minuten(T.W, 30); if (!T.a.schicht) f.push('Fahndung: laufende Schicht beendet'); const r = T.a.beenden(); if (!r.ok || r.min !== 90) f.push('Fahndung: beenden ' + JSON.stringify(r));
    const r2 = T.a.beginnen(); if (r2.ok || r2.grund !== 'gesucht') f.push('gesucht beginnen: ' + JSON.stringify(r2)); T.zs.stufe = 0; const r3 = T.a.beginnen(); if (!r3.ok) f.push('nach der Fahndung beginnen: ' + JSON.stringify(r3)); beleg.push('Fahndung'); merke(T, 'A5 Fahndung'); }
  // beginnen: zu weit, Laden zu, läuft schon, ohne Stelle; beenden ohne Schicht
  { const T = welt(); bis(T.W, 1, 8); vor(T.W, K); let r = T.a.beginnen(); if (r.ok || r.grund !== 'keine_stelle') f.push('ohne Stelle beginnen: ' + JSON.stringify(r)); r = T.a.beenden(); if (r.ok) f.push('beenden ohne Schicht ok');
    T.a.annehmen(K.id); vor(T.W, K, SOLL.nah_m + 0.5); r = T.a.beginnen(); if (r.ok || r.grund !== 'zu_weit') f.push('8,5 m beginnen: ' + JSON.stringify(r)); vor(T.W, K, SOLL.nah_m - 0.5); r = T.a.beginnen(); if (!r.ok) f.push('7,5 m beginnen: ' + JSON.stringify(r));
    r = T.a.beginnen(); if (r.ok || r.grund !== 'laeuft') f.push('zweimal beginnen: ' + JSON.stringify(r)); T.a.beenden(); bis(T.W, 1, 23); vor(T.W, K); r = T.a.beginnen(); if (r.ok || r.grund !== 'zu') f.push('nach Ladenschluss beginnen: ' + JSON.stringify(r)); }
  pruef('A5 Schicht endet', !f.length, beleg.join(', ') + '; beginnen nur mit Stelle, nah, offen, einmal' + (f.length ? ' · FEHLER ' + f.slice(0, 8).join(' · ') : ''));
}

// ---------- A6 Zuverlässigkeit ----------
{
  const f = [], K = KIOSK[0], beleg = [];
  // Montag (Tag 0) angenommen, ohne Schicht; Di, Mi fehlen; Do 60 Minuten → bleibt. Fr fehlt, Sa/So zählen nicht, Mo fehlt, Di 59 Minuten (zählt nicht) → nach Dienstag weg
  { const T = welt(); bis(T.W, 0, 8); vor(T.W, K); T.a.annehmen(K.id); bis(T.W, 3, 8); if (!T.a.stelle) f.push('nach 2 Fehltagen (Annahmetag zählt nicht) schon weg');
    const r = schicht(T, K, 3, 9, SOLL.arbeitstag_min); if (!r.ok) f.push('Fall leer: Schicht Do ' + JSON.stringify(r)); bis(T.W, 7, 23); if (!T.a.stelle) f.push('Fr + Wochenende + Mo: weg, obwohl erst 2 Fehltage (Wochenende darf nicht zählen)');
    bis(T.W, 8, 9); const r2 = schicht(T, K, 8, 9, SOLL.arbeitstag_min - 1); if (!r2.ok) f.push('Fall leer: Schicht Di ' + JSON.stringify(r2)); bis(T.W, 8, 23, 58); if (!T.a.stelle) f.push('vor Ablauf des dritten Fehltags weg');
    bis(T.W, 9, 0, 2); const w = letzte(T, 'arbeit_stelle_weg'); if (T.a.stelle || !w || w.daten.grund !== 'fehltage') f.push('3 Fehltage (Fr, Mo, Di mit 59 min): Stelle noch da ' + JSON.stringify(w && w.daten));
    // Sperre 14 Spieltage ab dem Rauswurf (Tag 9, 0 Uhr): Tag 22, 21:59 noch gesperrt; Tag 23, 6 Uhr wieder möglich
    bis(T.W, 9, 10); vor(T.W, K); let q = T.a.auskunft(K.id); if (q.ok || q.grund !== 'gesperrt') f.push('nach dem Rauswurf: ' + JSON.stringify(q)); vor(T.W, KIOSK[1]); q = T.a.auskunft(KIOSK[1].id); if (!q.ok) f.push('anderer Laden nach dem Rauswurf: ' + JSON.stringify(q));
    bis(T.W, 9 + SOLL.sperre_tage - 1, 21, 59); vor(T.W, K); q = T.a.auskunft(K.id); if (q.ok || q.grund !== 'gesperrt') f.push('13,9 Tage nach dem Rauswurf: ' + JSON.stringify(q));
    bis(T.W, 9 + SOLL.sperre_tage, 6); q = T.a.auskunft(K.id); if (!q.ok) f.push('14 Tage nach dem Rauswurf: ' + JSON.stringify(q)); beleg.push('Mo angenommen, Do 60 min → bleibt; Fr, Mo, Di (59 min) → weg am Mi 0 Uhr, 14 Tage gesperrt'); merke(T, 'A6'); }
  // jeden Arbeitstag eine Stunde: bleibt über 3 Wochen; Kündigen: ohne Sperre
  { const T = welt(); bis(T.W, 0, 8); vor(T.W, K); T.a.annehmen(K.id); for (let d = 0; d < 21; d++) { if (d % 7 >= 5) continue; const r = schicht(T, K, d, 9, 60); if (!r.ok) f.push('Tag ' + d + ': ' + JSON.stringify(r)); }
    bis(T.W, 21, 8); if (!T.a.stelle || T.a.stelle.schichten !== 15) f.push('3 Wochen jeden Arbeitstag: ' + JSON.stringify(T.a.stelle));
    vor(T.W, K); const k = T.a.kuendigen(), q = T.a.auskunft(K.id); if (!k.ok || T.a.stelle || !q.ok) f.push('kündigen: ' + JSON.stringify([k, q])); if (T.a.kuendigen().ok) f.push('kündigen ohne Stelle ok');
    bis(T.W, 30, 8); if (T.ev.some(e => e.art === 'arbeit_stelle_weg' && e.daten.grund === 'fehltage')) f.push('nach der Kündigung noch Fehltage gezählt'); beleg.push('15 Schichten in 3 Wochen, gekündigt ohne Sperre'); merke(T, 'A6b'); }
  // Zeitsprung: eine Woche vorgespult ohne Schicht → weg (auch wenn nur ein Schritt gerechnet wird)
  { const T = welt(); bis(T.W, 0, 8); vor(T.W, K); T.a.annehmen(K.id); T.W.uhr.t += 7 * TAG; T.W.laufe(120); if (T.a.stelle) f.push('eine Woche vorgespult: Stelle noch da'); beleg.push('Vorspulen 1 Woche → weg'); }
  pruef('A6 Zuverlässigkeit', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, 8).join(' · ') : ''));
}

// ---------- A7 Ereignisse und Leute ----------
{
  const f = [], K = KIOSK[0], beleg = [], JOB = ['job_schicht', 'job_kundschaft', 'job_unbesetzt'], tuer = K.tuer;
  // ohne Leute: Zahl, Ort und Reichweite der Ereignisse einer Schicht von 4 Stunden; ohne Schicht keins
  { const T = welt(); bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); minuten(T.W, 30); if (T.ev.some(e => JOB.includes(e.art))) f.push('Job-Ereignis ohne Schicht');
    // Schicht 9:00–12:50: Kundschaft um 9:30, 10:00, … 12:30 = 7×
    bis(T.W, 1, 9); T.a.beginnen(); bis(T.W, 1, 12, 50); T.a.beenden(); bis(T.W, 2, 8);
    const je = a => T.ev.filter(e => e.art === a), s = je('job_schicht'), k = je('job_kundschaft');
    if (s.length !== 2 || s[0].daten.was !== 'beginn' || s[1].daten.was !== 'ende') f.push('Schicht-Ereignisse: ' + JSON.stringify(s.map(e => e.daten)));
    if (k.length !== 7) f.push('Kundschaft in 3 h 50 min: ' + k.length + '× statt 7× (alle ' + SOLL.kundschaft_min + ' Minuten)');
    for (let i = 1; i < k.length; i++) if (Math.abs((k[i].tt - k[i - 1].tt) / 60 - SOLL.kundschaft_min) > 1.01) f.push('Kundschaft-Abstand ' + (k[i].tt - k[i - 1].tt) / 60 + ' min');
    for (const e of s.concat(k)) { if (Math.hypot(e.x - tuer[0], e.y - tuer[1]) > 0.01 || e.reichweite !== SOLL.sicht[e.art] || e.daten.laden !== K.id || e.von !== 'arbeit') f.push(e.art + ' falsch: ' + JSON.stringify([e.x, e.y, e.reichweite, e.von, e.daten])); }
    if (je('job_unbesetzt').length) f.push('„unbesetzt“ ohne Verlassen'); beleg.push('3 h 50 min: 2 Schicht-Ereignisse, ' + k.length + '× Kundschaft an der Tür'); }
  // Zeitsprung in der Schicht: nicht mehr Ereignisse, als die Grenze des Kanals zulässt (höchstens eines je Schritt)
  { const T = welt(); bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); T.a.beginnen(); const n0 = T.ev.length; T.W.uhr.t += 6 * 3600; T.W.laufe(60); const n = T.ev.filter(e => e.art === 'job_kundschaft').length; if (n > 1) f.push('Zeitsprung 6 h: ' + n + '× Kundschaft in einem Schritt'); }
  // mit Leuten (NPC I, Gehwegnetz der Spieldatei): Passanten sehen die Kundschaft – einige gehen hin, einige schauen; keine Zeugen, keine Meldung, keine Panik
  {
    const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
    if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
      cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
    const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8')), gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
    const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
    const zaehl = { wahr: 0, hin: 0, schau: 0, gaff: 0, sonst: 0, zeugen: 0, boese: 0, laeden: 0 };
    // an mehreren Kiosken mit Tür am Gehweg, je eine Welt (eigene Daten): normale Zeit (30 Runden je Sekunde, 1 Runde = 1 Spielsekunde)
    for (const L of KIOSK.slice(0, 12)) {
      const wd = kopie(WD), W = new K3.Welt({ saat: 11 }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
      W.uhr.t = TAG + 10 * 3600; W.spieler = { x: L.tuer[0], y: L.tuer[1], blick: 0 };
      const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: 0 }); W.melde_an('fuss', 'leute', F);
      W.melde_an('geld', 'folgen', g); W.melde_an('wirtschaft', 'stadt', w); g.verbinde(W); w.verbinde(W);
      const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
      const a = new AR.Arbeit({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd, fahndung: () => 0, gewahrsam: () => false }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W);
      const ev = []; W.ereignisse.hoere(e => ev.push(e));
      // Läufer auf den Gehwegen bis 14 m um die Tür
      const setzeLeute = () => { let z = 0; for (const gw of F.gehwege) { if (Math.hypot(gw.x - L.tuer[0], gw.y - L.tuer[1]) > 14 || z >= 40) continue; for (let k = 0; k < 4; k++) { const m = F.neu(gw.i, gw.l * (0.15 + 0.23 * k), k % 2 === 0); if (m) z++; } } return z; };
      const gesetzt = setzeLeute(); if (gesetzt < 6) continue;
      for (let i = 0; i < 30; i++) W.schritt();
      const an = a.annehmen(L.id), bg = a.beginnen(); if (!an.ok || !bg.ok) { f.push('Fall leer: ' + L.id + ' ' + JSON.stringify([an, bg])); continue; }
      const jb = Object.assign({}, n.z.je), wb = n.z.wahrgenommen;
      for (let i = 0; i < 90; i++) W.schritt();                                    // Schichtbeginn: schauen
      { const db = a2 => (n.z.je[a2] || 0) - (jb[a2] || 0); zaehl.b_wahr = (zaehl.b_wahr || 0) + n.z.wahrgenommen - wb; zaehl.b_schau = (zaehl.b_schau || 0) + db('schauen'); zaehl.b_sonst = (zaehl.b_sonst || 0) + db('gaffen') + db('einmischen') + db('fliehen') + db('melden'); }
      const j0 = Object.assign({}, n.z.je), w0 = n.z.wahrgenommen;
      W.uhr.t += SOLL.kundschaft_min * 60; for (let i = 0; i < 60; i++) W.schritt();   // Kundschaft
      const k = ev.filter(e => e.art === 'job_kundschaft').length; if (k !== 1) { f.push(L.id + ': ' + k + '× Kundschaft nach 30 Minuten'); continue; }
      const d = a2 => (n.z.je[a2] || 0) - (j0[a2] || 0);
      zaehl.wahr += n.z.wahrgenommen - w0; zaehl.hin += d('einmischen'); zaehl.schau += d('schauen'); zaehl.gaff += d('gaffen'); zaehl.sonst += d('fliehen') + d('melden');
      zaehl.zeugen += n.zeugen.length; zaehl.boese += ev.filter(e => e.art === 'zeuge_will_melden' || e.art === 'panik').length; zaehl.laeden++;
      // wer hingeht, steht nach einer Weile nah an der Tür
      if (d('einmischen') > 0) { for (let i = 0; i < 600; i++) W.schritt(); let nah = 0; for (const m of F.leute) { const r = n.r.get(m.nr), q = F.lage(m); if (Math.hypot(q.x - L.tuer[0], q.y - L.tuer[1]) <= 6) nah++; } zaehl.nah = (zaehl.nah || 0) + nah; }
      // Arbeitsplatz verlassen: „Laden unbesetzt“ – Passanten bleiben stehen (gaffen) oder schauen; keiner flieht, meldet oder geht hin
      { for (let i = 0; i < 1500; i++) W.schritt(); setzeLeute(); for (let i = 0; i < 5; i++) W.schritt(); const ju = Object.assign({}, n.z.je), wu = n.z.wahrgenommen; W.spieler = { x: L.tuer[0] + 40, y: L.tuer[1], blick: 0 }; for (let i = 0; i < 60; i++) W.schritt();
        const du = a2 => (n.z.je[a2] || 0) - (ju[a2] || 0); if (ev.filter(e => e.art === 'job_unbesetzt').length !== 1) f.push(L.id + ': kein „unbesetzt“ nach dem Weggehen');
        zaehl.u_wahr = (zaehl.u_wahr || 0) + n.z.wahrgenommen - wu; zaehl.u_steht = (zaehl.u_steht || 0) + du('gaffen') + du('schauen'); zaehl.u_gaff = (zaehl.u_gaff || 0) + du('gaffen'); zaehl.u_sonst = (zaehl.u_sonst || 0) + du('einmischen') + du('fliehen') + du('melden');
        zaehl.zeugen += n.zeugen.length; zaehl.boese += ev.filter(e => e.art === 'zeuge_will_melden' || e.art === 'panik').length; }
      if (!Object.values(g.pruefe()).every(v => v === 0)) geldFehler.push('A7 ' + L.id);
    }
    const ant = zaehl.wahr ? zaehl.hin / zaehl.wahr : 0;
    if (zaehl.laeden < 4 || zaehl.wahr < 40) f.push('Fall leer: ' + zaehl.laeden + ' Kioske, ' + zaehl.wahr + ' Passanten nahmen die Kundschaft wahr');
    else { if (Math.abs(ant - SOLL.hingehen_anteil) > 0.12) f.push('hingehen ' + (100 * ant).toFixed(0) + ' % statt rund ' + 100 * SOLL.hingehen_anteil + ' %'); if (!(zaehl.schau > 0)) f.push('keiner schaut'); if (zaehl.gaff || zaehl.sonst) f.push('Kundschaft: ' + zaehl.gaff + '× gaffen, ' + zaehl.sonst + '× fliehen/melden');
      if (!(zaehl.b_schau > 0) || zaehl.b_sonst) f.push('Schichtbeginn: ' + zaehl.b_schau + '× schauen, ' + zaehl.b_sonst + '× anderes (von ' + zaehl.b_wahr + ')');
      if (!(zaehl.u_gaff > 0) || !(zaehl.u_steht > zaehl.u_gaff) || zaehl.u_sonst || !(zaehl.u_steht >= 0.5 * zaehl.u_wahr)) f.push('unbesetzt: ' + zaehl.u_steht + ' von ' + zaehl.u_wahr + ' bleiben stehen oder schauen (davon ' + zaehl.u_gaff + ' gaffen), ' + zaehl.u_sonst + '× anderes');
      if (zaehl.zeugen || zaehl.boese) f.push('Job-Ereignisse machen ' + zaehl.zeugen + ' Zeugen, ' + zaehl.boese + ' Meldungen/Panik'); if (!(zaehl.nah > 0)) f.push('wer hingeht, kommt nicht an der Tür an'); }
    beleg.push('mit Leuten an ' + zaehl.laeden + ' Kiosken: ' + zaehl.wahr + ' nahmen die Kundschaft wahr, ' + zaehl.hin + ' gingen hin (' + (100 * ant).toFixed(0) + ' %), ' + zaehl.schau + ' schauten; Schichtbeginn: ' + zaehl.b_schau + ' von ' + zaehl.b_wahr + ' schauten; unbesetzt: ' + zaehl.u_steht + ' von ' + zaehl.u_wahr + ' blieben stehen oder schauten; 0 Zeugen, 0 Meldungen');
  }
  pruef('A7 Ereignisse und Leute', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, 8).join(' · ') : ''));
}

// ---------- A8 Daten des Spiels ----------
{
  const f = [], T = welt(), gruende = {}; let ok = 0; const arten = new Set(WD.laeden.map(l => l.art));
  for (const a of SOLL.ungelernt) if (!arten.has(a)) f.push('Art „' + a + '“ gibt es in den Daten nicht');
  // Mittwoch (Tag 2), 12 Uhr: jeder Laden antwortet; Stelle genau dort, wo Art, Platz und Öffnungszeit passen (eigene Rechnung aus den Daten)
  bis(T.W, 2, 12);
  for (const l of WD.laeden) { vor(T.W, l, 1); const r = T.a.auskunft(l.id), a = l.auf && l.auf.werktag, offen = !!a && 720 >= a[0] && 720 < a[1];
    const soll = !SOLL.ungelernt.includes(l.art) ? 'keine_ausbildung' : frei(l) < 1 ? 'kein_platz' : !offen ? 'zu' : true;
    if (r.ok) ok++; else gruende[r.grund] = (gruende[r.grund] || 0) + 1;
    if (soll === true ? !r.ok : (r.ok || r.grund !== soll)) f.push(l.id + ' (' + l.art + '): ' + JSON.stringify(r) + ' statt ' + soll);
    if (r.ok && r.stunde_pf !== SOLL.stunde_pf) f.push(l.id + ': Stundenlohn ' + r.stunde_pf); }
  if (ok < SOLL.laeden_mit_stelle_min) f.push('nur ' + ok + ' Läden mit Stelle');
  pruef('A8 Daten des Spiels', !f.length, WD.laeden.length + ' Läden am Mittwoch 12 Uhr: ' + ok + ' mit Stelle zu ' + (SOLL.stunde_pf / 100).toFixed(2) + ' DM je Stunde, sonst ' + JSON.stringify(gruende) + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}

// ---------- A9 Gleichlauf ----------
{
  const f = [];
  const p1 = AR.probelauf ? AR.probelauf({ K3, G3, W3, B3 }, { daten: kopie(WD), tabellen: TAB, orte: kopie(GO) }) : null, p2 = AR.probelauf ? AR.probelauf({ K3, G3, W3, B3 }, { daten: kopie(WD), tabellen: TAB, orte: kopie(GO) }) : null;
  if (!p1) f.push('kein Probelauf im Kern'); else { if (p1.summe !== p2.summe) f.push('Probelauf zweimal: ' + p1.summe + ' ≠ ' + p2.summe); if (!(p1.schichten >= 10) || !(p1.lohn_pf > 0) || p1.fehler) f.push('Probelauf leer oder mit Fehlern: ' + JSON.stringify(p1)); }
  // mit Kern, aber ohne Job = ohne Kern: alle Geldtöpfe gleich nach 40 Spieltagen (der Kern verändert die Wirtschaft nicht, solange niemand arbeitet)
  const toepfe = T => { const r = {}; for (const [id, t] of T.g.t) r[id] = [t.s, t.w]; return JSON.stringify(r); };
  const o = welt({ mitKern: false, saat: 9 }), m = welt({ saat: 9 }); bis(o.W, 40, 0); bis(m.W, 40, 0);
  if (toepfe(o) !== toepfe(m)) f.push('Welt mit Kern ohne Job ≠ Welt ohne Kern'); if (m.ev.some(e => e.von === 'arbeit')) f.push('Ereignisse ohne Job');
  if (o.g.t.size < 1000) f.push('Fall leer: nur ' + o.g.t.size + ' Töpfe');
  if (!f.length && !MUT && !arg('--kern') && !arg('--npc')) fs.writeFileSync(path.join(ROOT, 'art/karte3/arbeit-probelauf.json'), JSON.stringify({ summe: p1.summe, schichten: p1.schichten, lohn_pf: p1.lohn_pf, stand: 'test/k3-arbeit.cjs' }) + '\n');
  pruef('A9 Gleichlauf', !f.length, (p1 ? 'Probelauf zweimal ' + p1.summe + ' (' + p1.schichten + ' Schichten, ' + (p1.lohn_pf / 100).toFixed(2) + ' DM Lohn)' : '–') + '; mit Kern ohne Job = ohne Kern (' + o.g.t.size + ' Geldtöpfe nach 40 Tagen gleich)' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

// ---------- Langlauf: 60 Spieltage, jeden Arbeitstag 8 Stunden im Kiosk – gegen denselben Lauf ohne Job (nur im vollen Lauf) ----------
let langlauf = '';
if (!MUT) {
  const K = KIOSK[0], lauf = mit => { const T = welt({ saat: 3 }); let lohn = [0, 0]; if (mit) { bis(T.W, 0, 7); vor(T.W, K); T.a.annehmen(K.id); }
    for (let d = 0; d < 60; d++) { if (mit && d % 7 < 5) { bis(T.W, d, 7); vor(T.W, K); if (T.a.stelle && T.a.beginnen().ok) { bis(T.W, d, 16); lohn[Math.floor(d / 30)] += endeEv(T).lohn_pf; } } bis(T.W, d + 1, 0); merke(T, 'Langlauf Tag ' + d); }
    let summe = 0; for (const t of T.g.t.values()) summe += t.s + t.w; return { lohn, summe, pleiten: T.b.z.pleiten, stelle: !!(T.a && T.a.stelle), bar: st(T.g, 'sp:bar') }; };
  const o = lauf(false), m = lauf(true);
  langlauf = 'Langlauf 60 Spieltage, jeden Arbeitstag 8 h im Kiosk ' + K.id + ': Lohn Monat 1 ' + (m.lohn[0] / 100).toFixed(2) + ' DM, Monat 2 ' + (m.lohn[1] / 100).toFixed(2) + ' DM (Deckel ' + SOLL.monat_max_pf / 100 + '); Bargeld des Spielers +' + ((m.bar - o.bar) / 100).toFixed(2) + ' DM; Geldmenge der Stadt mit Job ' + (m.summe / 1e8).toFixed(3) + ' Mio. DM, ohne ' + (o.summe / 1e8).toFixed(3) + ' Mio. DM (Unterschied ' + ((m.summe - o.summe) / 100).toFixed(2) + ' DM); Pleiten ' + m.pleiten + ' / ' + o.pleiten + '; Stelle am Ende ' + (m.stelle ? 'da' : 'weg');
  log('    ' + langlauf);
  if (m.lohn[0] > SOLL.monat_max_pf || m.lohn[1] > SOLL.monat_max_pf || m.bar - o.bar !== m.lohn[0] + m.lohn[1]) geldFehler.push('Langlauf: Lohn über dem Deckel oder Bargeld ≠ Lohn');
}
pruef('A1 Geld stimmt', !geldFehler.length, 'geld.pruefe(), wirtschaft.pruefe() und arbeit.pruefe() nach jedem Fall und jedem Tag des Langlaufs 0' + (geldFehler.length ? ' · FEHLER ' + geldFehler.slice(0, 3).join(' · ') : ''));

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-arbeit-mutationen.cjs'))) {
  const MU = require('./k3-arbeit-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arbeit-mut-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-arbeit-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('npc.js') ? '--npc' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    // ein Kern, der nicht lädt oder abbricht, ist keine erkannte Mutation (F68, F73): es zählt nur eine rote Prüfung
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));   // höchstens 2 gleichzeitig
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/arbeit-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
