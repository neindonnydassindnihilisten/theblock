// THE BLOCK – Prüfung Arbeit: Anstellung bei Läden und Betrieben (Ausbau-Lauf 2 der Spur A, 27.11.2026, Auftrag 2026-11-27-2122-ausbau-a; Bauzettel docs/plan/bauzettel-arbeit-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/arbeit-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in
// test/k3-arbeit-mutationen.cjs. Werte, gegen die gemessen wird, stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern.
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, daten/wirtschaft.json, art/karte3/geld-orte.json, Gehwege, npc-daten – F58).
// Fassung 2 (Ausbau-Lauf 3, 28.11.2026, Auftrag 2026-11-28-0139-ausbau-a): Nachträge nach dem zweiten Prüfer (27 von 31 Fehlervarianten grün, 11 Fehler im Kern) – Fälle je Befund, A4 neu (jeder Topf der Stadt an jedem Tag).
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
  kundschaft_min: 30, sicht: { job_schicht: 12, job_kundschaft: 15, job_unbesetzt: 15 }, hoeren: { job_schicht: 0, job_kundschaft: 0, job_unbesetzt: 6 }, hingehen_anteil: 0.25, laeden_mit_stelle_min: 100,
  gewichte: { job_schicht: { schauen: 30, ignorieren: 70 }, job_kundschaft: { einmischen: 25, schauen: 15, ignorieren: 60 }, job_unbesetzt: { gaffen: 30, schauen: 40, ignorieren: 30 } } };
// so viele Fehler zeigt eine rote Prüfung (ALLE=1: alle – für den Ausgangswert am alten Kern)
const ZEIG = process.env.ALLE ? 99 : 8;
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
// Nachtrag Lauf 3 (zweiter Prüfer): Bäckerei mit kurzem Samstag und Sonntag zu, Laden rund um die Uhr, Laden mit Tür weit von der Mitte, Kneipe mit genau einem freien Platz
const BAECK = wahl(l => l.art === 'baeckerei' && frei(l) >= 1 && l.auf.samstag && !l.auf.sonntag && l.auf.samstag[1] < l.auf.werktag[1]), RUND = wahl(l => SOLL.ungelernt.includes(l.art) && frei(l) >= 1 && l.auf.werktag && l.auf.werktag[0] === 0 && l.auf.werktag[1] === 1440);
const FERN = wahl(l => SOLL.ungelernt.includes(l.art) && frei(l) >= 1 && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 30 && l.auf.werktag && l.auf.werktag[0] <= 540 && l.auf.werktag[1] >= 720), EINPLATZ = wahl(l => l.art === 'kneipe' && frei(l) === 1);
// eine Welt: Geld, Wirtschaft I, Betriebe, Arbeit – jede mit eigener Kopie der Daten (F71); Schritte von 60 Spielsekunden (Tempo 1 800) wie die Langläufe
function welt(o = {}) {
  const wd = o.daten || kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: 0, tempo: o.tempo ?? 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false, unterwegs: false }; let a = null;
  if (o.mitKern !== false) { a = new AR.Arbeit({ wirtschaft: w, geld: g, betriebe: b, tabellen: TAB, daten: wd, sicht: ND.laeden, fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, regeln: o.regeln }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W); }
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
      T.zs.unterwegs = true; erw('im Wagen (Auto, Bus, Bahn, Taxi)', T.a.auskunft(K.id), 'unterwegs'); T.zs.unterwegs = false;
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
    // ---- Nachträge Lauf 3 (28.11.2026, zweiter Prüfer) ----
    // Laden mit Tür weit von der Mitte: auch an der Ladenmitte ist man „am Laden“ (Tür oder Mitte, wie Betriebe); Kneipe genau bei Ladenschluss nach Mitternacht; Samstag und Sonntag
    { const T = welt(), FL = FERN[0], N = KNEIPE[0], BK2 = BAECK[0];
      if (!FL || !N || !BK2 || !(N.auf.werktag[1] > 1440)) f.push('Fall leer: Laden mit ferner Tür, Kneipe über Mitternacht oder Bäckerei fehlen');
      else {
        const dx = FL.x - FL.tuer[0], dy = FL.y - FL.tuer[1], n = Math.hypot(dx, dy), weg = d => { T.W.spieler = { x: FL.x + dx / n * d, y: FL.y + dy / n * d, blick: 0 }; };
        bis(T.W, 1, 10); weg(0); erw('an der Ladenmitte (Tür ' + n.toFixed(0) + ' m entfernt)', T.a.auskunft(FL.id), true);
        weg(SOLL.nah_m + 0.1); erw('8,1 m hinter der Ladenmitte', T.a.auskunft(FL.id), 'zu_weit'); weg(SOLL.nah_m - 0.1); erw('7,9 m hinter der Ladenmitte', T.a.auskunft(FL.id), true);
        const zu = N.auf.werktag[1] - 1440;
        bis(T.W, 2, 0, zu - 1); vor(T.W, N); erw('Kneipe 1 Minute vor Ladenschluss nach Mitternacht', T.a.auskunft(N.id), true); bis(T.W, 2, 0, zu); erw('Kneipe genau bei Ladenschluss nach Mitternacht', T.a.auskunft(N.id), 'zu');
        const sa = BK2.auf.samstag;
        bis(T.W, 5, 0, sa[1] - 1); vor(T.W, BK2); erw('Samstag 1 Minute vor Schluss', T.a.auskunft(BK2.id), true); bis(T.W, 5, 0, sa[1]); erw('Samstag bei Schluss (werktags noch offen)', T.a.auskunft(BK2.id), 'zu');
        bis(T.W, 6, 10); erw('Sonntag zu', T.a.auskunft(BK2.id), 'zu');
      }
      merke(T, 'A2c'); }
    // eigene Zeiten am Wochenende über Mitternacht (Datenkopie): Samstag bis 1 Uhr, Sonntag zu – Sonntag 0:30 noch offen (vom Samstag), Montag 0:30 zu
    { const wd = kopie(WD), k = wd.laeden.find(l => l.id === K.id); k.auf = { werktag: [360, 1320], samstag: [360, 1500], sonntag: null }; const T = welt({ daten: wd });
      bis(T.W, 6, 0, 30); vor(T.W, K); erw('Sonntag 0:30 Uhr (Samstag bis 1 Uhr offen)', T.a.auskunft(K.id), true); bis(T.W, 7, 0, 30); erw('Montag 0:30 Uhr (Sonntag zu)', T.a.auskunft(K.id), 'zu'); merke(T, 'A2d'); }
    pruef('A2 Stelle annehmen', !f.length, faelle.length + ' Fälle (' + K.id + ' Kiosk): ' + faelle.slice(0, 6).join(', ') + ' …' + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
  }
  if (f.length && !erg.some(e => e.name === 'A2 Stelle annehmen')) pruef('A2 Stelle annehmen', false, f.join(' · '));
}

// ---------- A3 Schicht und Lohn ----------
{
  const f = [], K = KIOSK[0], N = KNEIPE[0], T = welt(), auf = K.auf.werktag, L = T.w.laeden.get(K.id), beleg = [];
  const lohn = (name, r, min, soll_pf, b0, k0) => { const b1 = bar(T.g), k1 = st(T.g, L.kasse); beleg.push(name + ' ' + (r.lohn_pf / 100).toFixed(2));
    if (!r.ok || r.min !== min || r.lohn_pf !== soll_pf) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + min + ' min / ' + soll_pf + ' Pf');
    if (b1.s - b0.s !== soll_pf || b1.w !== b0.w) f.push(name + ': bar sauber +' + (b1.s - b0.s) + ', schwarz +' + (b1.w - b0.w) + ' statt +' + soll_pf + ' sauber'); if (k0 !== null && k1 !== k0) f.push(name + ': Kasse des Ladens um ' + (k1 - k0) + ' Pf anders (Fassung 2: der Lohn läuft nur durch die Kasse)'); };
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
  // ---- Nachträge Lauf 3 (28.11.2026, zweiter Prüfer und eigene Befunde) ----
  // 8 Stunden zählen echte Minuten, auch unbezahlte: 3 h + 50 min + Rest – die dritte Schicht endet nach 250 Minuten; die Grenze gilt für den Spieler, nicht je Stelle
  { const T4 = welt(); bis(T4.W, 1, 6); vor(T4.W, K); T4.a.annehmen(K.id); const r1 = schicht(T4, K, 1, 6, 180), r2 = schicht(T4, K, 1, 10, 50); bis(T4.W, 1, 12); vor(T4.W, K); const rb = T4.a.beginnen(); bis(T4.W, 1, 20); const e = endeEv(T4);
    if (!r1.ok || !r2.ok || r2.min !== 50 || !rb.ok || !e || e.min !== 250 || e.grund !== 'acht_stunden') f.push('3 h + 50 min + Rest: ' + JSON.stringify([r2, e]) + ' statt 250 min');
    T4.a.kuendigen(); vor(T4.W, KIOSK[1]); const an = T4.a.annehmen(KIOSK[1].id), rb2 = T4.a.beginnen(); if (!an.ok || rb2.ok || rb2.grund !== 'genug_fuer_heute') f.push('zweite Stelle am selben Tag nach 8 Stunden: ' + JSON.stringify([an, rb2])); merke(T4, 'A3 8h'); }
  // Zeitsprung und sofort beenden (kein Schritt dazwischen): bezahlt wird nie über das Ende der Schicht hinaus (8 Stunden)
  { const T9 = welt(); bis(T9.W, 1, 8); vor(T9.W, K); T9.a.annehmen(K.id); const b0 = bar(T9.g), rb = T9.a.beginnen(); T9.W.uhr.t += 20 * 3600; const r = T9.a.beenden(), b1 = bar(T9.g);
    if (!rb.ok || !r.ok || r.min !== SOLL.tag_max_min || b1.s - b0.s !== 32 * SOLL.viertel_pf) f.push('20 Stunden vorgespult und beendet: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s)); }
  // Schicht über Mitternacht: die Minuten nach Mitternacht zählen für den neuen Spieltag (Kneipe 20–1 Uhr = 240 + 60; am neuen Tag bleiben 420 Minuten)
  if (N && N.auf.werktag[1] > 1440) { const T5 = welt(), nach = N.auf.werktag[1] - 1440; bis(T5.W, 1, 20); vor(T5.W, N); const an = T5.a.annehmen(N.id), rb = T5.a.beginnen(); bis(T5.W, 2, 2); const e1 = endeEv(T5);
    bis(T5.W, 2, 11); vor(T5.W, N); const rb2 = T5.a.beginnen(); bis(T5.W, 2, 23); const e2 = endeEv(T5);
    if (!an.ok || !rb.ok || !e1 || e1.min !== 240 + nach || !rb2.ok || !e2 || e2.min !== SOLL.tag_max_min - nach || e2.grund !== 'acht_stunden') f.push('über Mitternacht: ' + JSON.stringify([e1, e2]) + ' statt ' + (240 + nach) + ' und ' + (SOLL.tag_max_min - nach) + ' min');
    beleg.push('20–1 Uhr, am neuen Tag noch ' + (e2 ? e2.min : '–') + ' min'); merke(T5, 'A3 Mitternacht'); }
  // Laden rund um die Uhr offen: Mitternacht ist kein Ladenschluss – 20 Uhr + 8 Stunden = 4 Uhr
  { const H = RUND[0]; if (!H) f.push('Fall leer: kein Laden rund um die Uhr'); else { const T6 = welt(); bis(T6.W, 1, 20); vor(T6.W, H); const an = T6.a.annehmen(H.id), rb = T6.a.beginnen(); bis(T6.W, 2, 6); const e = endeEv(T6);
    if (!an.ok || !rb.ok || !e || e.min !== SOLL.tag_max_min || e.grund !== 'acht_stunden') f.push('rund um die Uhr, 20 Uhr + 8 h: ' + JSON.stringify([an, rb, e])); beleg.push(H.art + ' über Mitternacht ' + (e ? e.min : '–') + ' min'); merke(T6, 'A3 rund um die Uhr'); } }
  // Samstag: kürzere Zeiten (Bäckerei bis 14 Uhr), Sonntag zu
  { const B = BAECK[0]; if (!B) f.push('Fall leer: keine Bäckerei mit kurzem Samstag'); else { const T7 = welt(), sa = B.auf.samstag; bis(T7.W, 4, 10); vor(T7.W, B); const an = T7.a.annehmen(B.id); bis(T7.W, 5, 0, sa[1] - 60); vor(T7.W, B); const rb = T7.a.beginnen(); bis(T7.W, 5, 20); const e = endeEv(T7);
    if (!an.ok || !rb.ok || !e || e.min !== 60 || e.grund !== 'feierabend') f.push('Samstag bis ' + sa[1] / 60 + ' Uhr: ' + JSON.stringify([an, rb, e])); bis(T7.W, 6, 10); vor(T7.W, B); const rs = T7.a.beginnen(); if (rs.ok || rs.grund !== 'zu') f.push('Sonntag beginnen: ' + JSON.stringify(rs)); merke(T7, 'A3 Samstag'); } }
  // Monat über zwei Stellen, Schicht über den Monatsersten (zählt zum Monat ihres Beginns), „Monat voll“ wird erreicht und ist kein Fehltag
  if (N && KNEIPE[1] && N.auf.werktag[1] > 1440) { const T8 = welt(), N2 = KNEIPE[1], nacht = N.auf.werktag[1] - 22 * 60; bis(T8.W, 29, 22); vor(T8.W, N); const b0 = bar(T8.g), an = T8.a.annehmen(N.id), rb = T8.a.beginnen(); bis(T8.W, 30, 3); const b1 = bar(T8.g);
    if (!an.ok || !rb.ok || b1.s - b0.s !== Math.floor(nacht / 15) * SOLL.viertel_pf) f.push('Schicht über den Monatsersten: bar +' + (b1.s - b0.s));
    let voll = null, weg = null;
    for (let d = 30; d < 60; d++) { if (d === 40) { T8.a.kuendigen(); bis(T8.W, d, 11); vor(T8.W, N2); const a2 = T8.a.annehmen(N2.id); if (!a2.ok) f.push('Fall leer: zweite Kneipe ' + JSON.stringify(a2)); }
      const X = d < 40 ? N : N2; bis(T8.W, d, 11); vor(T8.W, X); if (!T8.a.stelle && weg === null) weg = d; const r = T8.a.beginnen(); if (!r.ok && r.grund === 'monat_voll' && voll === null) voll = d; bis(T8.W, d, 20); }
    const b2 = bar(T8.g);
    if (b2.s - b1.s !== SOLL.monat_max_pf) f.push('Monat über zwei Stellen: ' + (b2.s - b1.s) + ' statt ' + SOLL.monat_max_pf + ' Pf (die Nacht zum Monatsersten gehört zum Monat davor)');
    if (voll === null) f.push('Fall leer: „Monat voll“ nie erreicht'); if (weg !== null || !T8.a.stelle) f.push('nach „Monat voll“ entlassen (Stelle weg am Tag ' + weg + ')');
    bis(T8.W, 60, 11); vor(T8.W, N2); const rn = T8.a.beginnen(); if (!rn.ok) f.push('neuer Monat nach „Monat voll“: ' + JSON.stringify(rn));
    beleg.push('Monat über zwei Kneipen ' + (b2.s - b1.s) / 100 + ' DM, voll ab Tag ' + voll + ', Stelle bleibt'); merke(T8, 'A3 zwei Stellen'); }
  else f.push('Fall leer: zwei Kneipen über Mitternacht fehlen');
  pruef('A3 Schicht und Lohn', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- A4 Der Laden zahlt nicht mehr: der Lohn kommt aus dem Topf der Bewohner über die Kasse des Ladens (Fassung 2, Lauf 3, 28.11.2026 – nach den Befunden des zweiten Prüfers) ----------
{
  const f = [], K = KIOSK[0], E = EINPLATZ[0], beleg = [], TAGE = 2 * SOLL.monat_tage + 2;
  // zwei Welten, gleiche Saat: ohne Job und mit Job (Kiosk bis Tag 11, gekündigt; ab Tag 14 eine Kneipe mit nur einem freien Platz, auch in der Nacht zum Monatsersten; ab Tag 40 nichts mehr).
  // Verglichen wird nach jedem Spieltag jeder Geldtopf der Stadt: gleich bis auf das Bargeld des Spielers und den Topf der Bewohner – der Job verändert keine Kasse, an keinem Tag.
  const lauf = mit => { const T = welt({ saat: 5 }), pid = T.w.pool.id, fl = { ausgleich: 0, lohn: 0, fremd: 0, kasse: {} }, ob = T.g.buche.bind(T.g), kassen = new Map([...T.w.laeden.values()].map(L => [L.kasse, L.id])), tage = []; let lohn = 0, voll = 0;
    T.g.buche = (von, nach, x, gr, o2) => { const ok = ob(von, nach, x, gr, o2); if (!ok) return ok;
      if (gr === 'lohn_ausgleich') { if (von === pid && kassen.has(nach)) { fl.ausgleich += x; fl.kasse[kassen.get(nach)] = (fl.kasse[kassen.get(nach)] || 0) + x; } else fl.fremd++; }
      if (gr === 'lohn') { if (kassen.has(von) && nach === 'sp:bar') fl.lohn += x; else fl.fremd++; }
      return ok; };
    const arbeite = (l, d, von, bis_std) => { bis(T.W, d, von); vor(T.W, l); if (!mit) { bis(T.W, d, bis_std); return; } const b0 = bar(T.g), r = T.a.beginnen(); bis(T.W, d, bis_std); if (T.a.schicht) T.a.beenden(); const b1 = bar(T.g);
      if (r.ok) lohn += b1.s - b0.s; else if (r.grund === 'monat_voll') voll++; else f.push('Fall leer: Schicht Tag ' + d + ' ' + JSON.stringify(r)); if (b1.w !== b0.w) f.push('Lohn als Schwarzgeld, Tag ' + d); };
    for (let d = 0; d < TAGE; d++) {
      if (mit && d === 0) { bis(T.W, 0, 7); vor(T.W, K); const a = T.a.annehmen(K.id); if (!a.ok) f.push('Fall leer: annehmen ' + JSON.stringify(a)); }
      if (d < 12 && d % 7 < 5) arbeite(K, d, 7, 16);
      if (mit && d === 12) T.a.kuendigen();
      if (mit && d === 14) { bis(T.W, 14, 11, 30); vor(T.W, E); const a = T.a.annehmen(E.id); if (!a.ok) f.push('Fall leer: annehmen Kneipe ' + JSON.stringify(a)); }
      if (d === 30) arbeite(E, 30, 0, 2);
      if (d >= 14 && d < 40) arbeite(E, d, 12, 21);
      bis(T.W, d + 1, 0); merke(T, 'A4 ' + (mit ? 'mit' : 'ohne') + ' Tag ' + d); const r = new Map(); for (const [id, t] of T.g.t) r.set(id, t.s + t.w); tage.push(r);
    }
    return { T, lohn, voll, fl, tage, pid }; };
  if (!E || !(E.auf.werktag[1] > 1440)) f.push('Fall leer: keine Kneipe mit genau einem freien Platz');
  else {
    const o = lauf(false), m = lauf(true), ende = TAGE - 1; let abw = 0, erste = '';
    for (let d = 0; d < TAGE; d++) for (const [id, v] of o.tage[d]) { if (id === 'sp:bar' || id === o.pid) continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!erste) erste = 'nach Tag ' + d + ' ' + id + ': ' + v2 + ' statt ' + v + ' Pf'; } }
    if (o.tage[0].size < 1000) f.push('Fall leer: nur ' + o.tage[0].size + ' Töpfe');
    if (abw) f.push(abw + ' Topf-Stände weichen ab (erste: ' + erste + ') – der Job verändert die Stadt');
    // Monat 1: 10 Tage Kiosk + Kneipe bis zum Deckel (1 650 DM, danach „Monat voll“); Monat 2: 10 Tage Kneipe zu 8 Stunden = 768 DM
    const soll = SOLL.monat_max_pf + 10 * 32 * SOLL.viertel_pf;
    if (m.lohn !== soll || !(m.voll >= 1)) f.push('Fall leer: Lohn ' + m.lohn + ' statt ' + soll + ' Pf, „Monat voll“ ' + m.voll + '×');
    if (m.tage[ende].get('sp:bar') - o.tage[ende].get('sp:bar') !== m.lohn) f.push('Bargeld des Spielers +' + (m.tage[ende].get('sp:bar') - o.tage[ende].get('sp:bar')) + ' statt +' + m.lohn);
    if (m.fl.lohn !== m.lohn || m.fl.ausgleich !== m.lohn || m.fl.fremd) f.push('Buchungen: Lohn Kasse → Spieler ' + m.fl.lohn + ', Ausgleich Topf → Kasse ' + m.fl.ausgleich + ', fremde ' + m.fl.fremd + ' statt je ' + m.lohn + ' und 0');
    if (m.fl.kasse[K.id] !== 10 * 32 * SOLL.viertel_pf || m.fl.kasse[K.id] + (m.fl.kasse[E.id] || 0) !== m.lohn) f.push('Ausgleich je Laden: ' + JSON.stringify(m.fl.kasse));
    if (o.fl.lohn || o.fl.ausgleich || o.fl.fremd) f.push('Lohn-Buchungen ohne Job: ' + JSON.stringify(o.fl));
    const gm = x => { let s = 0; for (const v of x.tage[ende].values()) s += v; return s; }, mehr = gm(m) - gm(o);
    // Geldmenge: es kommt der Lohn dazu (er fehlt dem Topf der Bewohner und kommt den Haushalten im Folgemonat von auswärts) – bis auf den Rundungsrest der Verteilung des Topfs (je Haus und Monat höchstens 1 Pfennig)
    const rest = m.tage[ende].get(o.pid) - o.tage[ende].get(o.pid), grenze = m.T.w.haeuser.length * 2;
    if (mehr !== m.lohn + rest || Math.abs(rest) > grenze) f.push('Geldmenge der Stadt mit Job +' + mehr + ' Pf, Topf der Bewohner ' + rest + ' Pf anders (Rundungsrest höchstens ' + grenze + ' Pf)');
    beleg.push('62 Tage, 2 Läden (Kiosk, Kneipe mit einem freien Platz): Lohn ' + m.lohn / 100 + ' DM, jeder der ' + o.tage[0].size + ' Töpfe außer Bargeld und Topf der Bewohner an jedem Tag gleich; Ausgleich Topf → Kasse ' + m.fl.ausgleich / 100 + ' DM; Geldmenge +' + (mehr / 100).toFixed(2) + ' DM (Zufluss von auswärts +' + ((m.T.w.z.zufluss_pf - o.T.w.z.zufluss_pf) / 100).toFixed(2) + ' DM)');
  }
  // Topf der Bewohner ohne sauberes Geld (gemessen: kommt nicht vor): es gibt nur, was der Topf an sauberem Geld hat; Schwarzgeld wird nie Lohn; die Kasse des Ladens bleibt, wie sie ist; nichts bleibt offen
  { const T = welt(), L = T.w.laeden.get(K.id), pid = T.w.pool.id; bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); const rb = T.a.beginnen(); minuten(T.W, 60);
    const leere = (sauber, schwarz) => { const p = st(T.g, pid); if (p > 0) T.g.vernichte(pid, p, 'entwickler'); if (sauber) T.g.schoepfe(pid, sauber, 's', 'entwickler'); if (schwarz) T.g.schoepfe(pid, schwarz, 'w', 'entwickler'); };
    leere(pf(5), pf(500)); const b0 = bar(T.g), k0 = st(T.g, L.kasse), r = T.a.beenden(), b1 = bar(T.g), k1 = st(T.g, L.kasse);
    if (!rb.ok || !r.ok || r.lohn_pf !== pf(5) || b1.s - b0.s !== pf(5) || b1.w !== b0.w || k1 !== k0 || st(T.g, pid) !== pf(500)) f.push('Topf mit 5 DM sauber und 500 DM schwarz: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s) + ', Kasse ' + (k1 - k0) + ', Topf ' + st(T.g, pid));
    const rb2 = T.a.beginnen(); minuten(T.W, 60); leere(0, pf(500)); const k2 = st(T.g, L.kasse), r2 = T.a.beenden(), b2 = bar(T.g);
    if (!rb2.ok || r2.lohn_pf !== 0 || b2.s !== b1.s || b2.w !== b1.w || st(T.g, L.kasse) !== k2) f.push('Topf nur mit Schwarzgeld: ' + JSON.stringify(r2));
    const rb3 = T.a.beginnen(); minuten(T.W, 60); leere(pf(1000), 0); const r3 = T.a.beenden(), b3 = bar(T.g);
    if (!rb3.ok || r3.lohn_pf !== 4 * SOLL.viertel_pf || b3.s - b2.s !== 4 * SOLL.viertel_pf) f.push('nach dem leeren Topf wird nichts nachgezahlt, nur die neue Schicht: ' + JSON.stringify(r3) + ', bar +' + (b3.s - b2.s));
    beleg.push('Topf leer: 5 DM, 0 DM, danach wieder ' + (b3.s - b2.s) / 100 + ' DM je Stunde'); merke(T, 'A4 Topf leer'); }
  // der Monatsdeckel zählt nur gezahlten Lohn (Deckel für diesen Fall 20 DM): eine Stunde bei leerem Topf (nichts gezahlt), danach drei Stunden – zusammen genau 20 DM
  { const T = welt({ regeln: { monat_max_pf: 2000 } }), pid = T.w.pool.id; bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); const b0 = bar(T.g); T.a.beginnen(); minuten(T.W, 60);
    const p = T.g.stand(pid), ps = p.s, pw = p.w; if (ps + pw > 0) T.g.vernichte(pid, ps + pw, 'entwickler'); const r0 = T.a.beenden(); T.g.schoepfe(pid, pf(1e6), 's', 'entwickler');
    const rr = []; for (let i = 0; i < 3; i++) { const rb = T.a.beginnen(); minuten(T.W, 60); rr.push(rb.ok ? T.a.beenden().lohn_pf : rb.grund); } const b1 = bar(T.g);
    if (!r0.ok || r0.lohn_pf !== 0 || b1.s - b0.s !== 2000) f.push('Deckel 20 DM nach einer unbezahlten Stunde: bar +' + (b1.s - b0.s) + ' statt +2000 Pf ' + JSON.stringify([r0, rr])); merke(T, 'A4 Deckel gezahlt'); }
  pruef('A4 Laden zahlt nicht mehr', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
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
  // ---- Nachträge Lauf 3 (28.11.2026, zweiter Prüfer und eigene Befunde) ----
  // Kündigen mitten in der Schicht: bezahlt bis dahin (60 + 30 Minuten = 6 Viertelstunden)
  { const T = an(), b0 = bar(T.g); minuten(T.W, 30); const k = T.a.kuendigen(), b1 = bar(T.g); minuten(T.W, 1); const e = endeEv(T); if (!k.ok || b1.s - b0.s !== 6 * SOLL.viertel_pf || !e || e.grund !== 'gekuendigt' || e.min !== 90 || T.a.schicht || T.a.stelle) f.push('kündigen in der Schicht: bar +' + (b1.s - b0.s) + ' ' + JSON.stringify(e)); merke(T, 'A5 kündigen'); }
  // Festnahme und Pleite melden kein „Schichtende“ an der Tür (das melden Polizei und Betriebe selbst)
  { const T = an(); T.zs.gewahrsam = true; minuten(T.W, 2); if (T.a.schicht) f.push('Fall leer: Festnahme'); if (T.ev.some(x => x.art === 'job_schicht' && x.daten.was === 'ende')) f.push('Festnahme meldet „Schichtende“ an der Tür'); }
  { const T = an(); const pz = T.b.pleite_erzwingen(K.id); minuten(T.W, 2); if (!pz.ok || T.a.schicht) f.push('Fall leer: Pleite'); if (T.ev.some(x => x.art === 'job_schicht' && x.daten.was === 'ende')) f.push('Pleite meldet „Schichtende“ an der Tür'); }
  // gesucht genau ab Stufe 1: keine neue Schicht
  { const T = an(); T.a.beenden(); T.zs.stufe = SOLL.gesucht_ab; const r = T.a.beginnen(); if (r.ok || r.grund !== 'gesucht') f.push('Schicht beginnen bei Stufe ' + SOLL.gesucht_ab + ': ' + JSON.stringify(r)); T.zs.stufe = SOLL.gesucht_ab - 1; const r2 = T.a.beginnen(); if (!r2.ok) f.push('Schicht beginnen bei Stufe ' + (SOLL.gesucht_ab - 1) + ': ' + JSON.stringify(r2)); }
  // in einen Wagen steigen (Auto, Bus, Bahn, Taxi) ist weggehen, auch wenn der Wagen vor der Tür steht: Schicht endet, bezahlt bis dahin, „unbesetzt“; im Wagen beginnt keine Schicht
  { const T = an(), b0 = bar(T.g); T.zs.unterwegs = true; minuten(T.W, 2); const b1 = bar(T.g), e = endeEv(T), r = T.a.beginnen(); T.zs.unterwegs = false; const r2 = T.a.beginnen();
    if (T.ev.filter(x => x.art === 'job_unbesetzt').length !== 1 || !e || e.grund !== 'verlassen' || b1.s - b0.s !== 4 * SOLL.viertel_pf) f.push('in den Wagen gestiegen: ' + JSON.stringify(e) + ', bar +' + (b1.s - b0.s)); if (r.ok || r.grund !== 'im_wagen') f.push('im Wagen eine Schicht beginnen: ' + JSON.stringify(r)); if (!r2.ok) f.push('nach dem Aussteigen beginnen: ' + JSON.stringify(r2)); merke(T, 'A5 Wagen'); }
  // weggehen und vorspulen: bezahlt nur, solange der Spieler am Laden war (60 Minuten), „unbesetzt“ wird gemeldet
  { const T = an(), b0 = bar(T.g); vor(T.W, K, 100); T.W.uhr.t += 10 * 3600; T.W.laufe(180); const b1 = bar(T.g), e = endeEv(T), u = T.ev.filter(x => x.art === 'job_unbesetzt').length;
    if (T.a.schicht || b1.s - b0.s !== 4 * SOLL.viertel_pf || !e || e.grund !== 'verlassen' || u !== 1) f.push('weggehen und 10 Stunden vorspulen: bar +' + (b1.s - b0.s) + ' statt +' + 4 * SOLL.viertel_pf + ', ' + u + '× unbesetzt, ' + JSON.stringify(e)); beleg.push('weg und vorgespult: 60 min bezahlt'); merke(T, 'A5 vorspulen'); }
  // weggehen, eine Stunde vorspulen und selbst beenden (kein Schritt dazwischen): bezahlt bis der Spieler zuletzt am Laden gesehen wurde (60 Minuten)
  { const T = an(), b0 = bar(T.g); vor(T.W, K, 100); T.W.uhr.t += 3600; const r = T.a.beenden(), b1 = bar(T.g); if (!r.ok || r.min !== 60 || b1.s - b0.s !== 4 * SOLL.viertel_pf) f.push('aus der Ferne beenden: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s)); }
  // Pleite und Neueröffnung in einem Zeitsprung (16 Tage): bezahlt bis zur Pleite, Stelle weg, kein Rauswurf mit Sperre beim Nachmieter
  { const T = an(), pz = T.b.pleite_erzwingen(K.id), b0 = bar(T.g); T.W.uhr.t += 16 * TAG; T.W.laufe(120); const b1 = bar(T.g); bis(T.W, 18, 10); vor(T.W, K); const q = T.a.auskunft(K.id);
    if (!pz.ok) f.push('Fall leer: Pleite vor dem Sprung'); if (T.b.S.get(K.id).stand !== 'offen') f.push('Fall leer: Laden nach 17 Tagen nicht wieder offen');
    if (T.a.stelle || T.a.schicht || b1.s - b0.s !== 4 * SOLL.viertel_pf || !q.ok) f.push('Sprung über Pleite und Neueröffnung: bar +' + (b1.s - b0.s) + ' statt +' + 4 * SOLL.viertel_pf + ', Stelle ' + !!T.a.stelle + ', danach ' + JSON.stringify(q)); beleg.push('Sprung über Pleite'); merke(T, 'A5 Sprung Pleite'); }
  // den Laden kaufen, in dem man angestellt ist: Stelle weg (keine Stelle im eigenen Betrieb), die Schicht ist bis dahin bezahlt
  { const T = an(); T.g.schoepfe('sp:bar', pf(1e6), 's', 'entwickler'); const kz = T.b.kaufen(K.id), b0 = bar(T.g); minuten(T.W, 2); const b1 = bar(T.g), w = letzte(T, 'arbeit_stelle_weg');
    if (!kz.ok) f.push('Fall leer: Kauf ' + JSON.stringify(kz)); else if (T.a.stelle || T.a.schicht || !w || w.daten.grund !== 'eigener_betrieb' || b1.s - b0.s !== 4 * SOLL.viertel_pf) f.push('eigenen Arbeitgeber gekauft: Stelle ' + !!T.a.stelle + ', bar +' + (b1.s - b0.s) + ', ' + JSON.stringify(w && w.daten)); beleg.push('Laden gekauft → Stelle weg'); merke(T, 'A5 gekauft'); }
  pruef('A5 Schicht endet', !f.length, beleg.join(', ') + '; beginnen nur mit Stelle, nah, offen, einmal' + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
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
    bis(T.W, 21, 8); if (!T.a.stelle || T.a.stelle.schichten !== 15) f.push('3 Wochen jeden Arbeitstag: ' + JSON.stringify(T.a.stelle)); if (T.a.min_tag.size > 2) f.push('gearbeitete Minuten vergangener Tage nicht vergessen (' + T.a.min_tag.size + ' Tage gemerkt)');
    vor(T.W, K); const k = T.a.kuendigen(), q = T.a.auskunft(K.id); if (!k.ok || T.a.stelle || !q.ok) f.push('kündigen: ' + JSON.stringify([k, q])); if (T.a.kuendigen().ok) f.push('kündigen ohne Stelle ok');
    bis(T.W, 30, 8); if (T.ev.some(e => e.art === 'arbeit_stelle_weg' && e.daten.grund === 'fehltage')) f.push('nach der Kündigung noch Fehltage gezählt'); beleg.push('15 Schichten in 3 Wochen, gekündigt ohne Sperre'); merke(T, 'A6b'); }
  // Zeitsprung: eine Woche vorgespult ohne Schicht → weg (auch wenn nur ein Schritt gerechnet wird)
  { const T = welt(); bis(T.W, 0, 8); vor(T.W, K); T.a.annehmen(K.id); T.W.uhr.t += 7 * TAG; T.W.laufe(120); if (T.a.stelle) f.push('eine Woche vorgespult: Stelle noch da'); beleg.push('Vorspulen 1 Woche → weg'); }
  // ---- Nachträge Lauf 3 (28.11.2026, zweiter Prüfer und eigene Befunde) ----
  if (!KNEIPE[0] || !(KNEIPE[0].auf.werktag[1] > 1440)) f.push('Fall leer: keine Kneipe über Mitternacht');
  else { const N = KNEIPE[0];
    // jede Nacht 23:30–1 Uhr (Di–Fr): 30 Minuten vor und 60 nach Mitternacht – die Minuten nach Mitternacht zählen für den neuen Tag, kein Rauswurf
    { const T = welt(); bis(T.W, 0, 12); vor(T.W, N); T.a.annehmen(N.id); for (const d of [1, 2, 3, 4]) { bis(T.W, d, 23, 30); vor(T.W, N); const r = T.a.beginnen(); if (!r.ok) f.push('Fall leer: Nachtschicht Tag ' + d + ' ' + JSON.stringify(r)); bis(T.W, d + 1, 2); }
      bis(T.W, 7, 12); if (!T.a.stelle) f.push('jede Nacht 23:30–1 Uhr gearbeitet und trotzdem entlassen'); merke(T, 'A6 Nacht'); }
    // 22:30–0:30 (vom Spieler beendet): die laufende Schicht zählt beim Tageswechsel für den alten Tag (90 Minuten)
    { const T = welt(); bis(T.W, 0, 12); vor(T.W, N); T.a.annehmen(N.id); for (const d of [1, 2, 3]) { bis(T.W, d, 22, 30); vor(T.W, N); const r = T.a.beginnen(); bis(T.W, d + 1, 0, 30); const e = T.a.beenden(); if (!r.ok || !e.ok || e.min !== 120) f.push('Fall leer: Schicht 22:30–0:30 Tag ' + d + ' ' + JSON.stringify([r, e])); }
      bis(T.W, 4, 12); if (!T.a.stelle) f.push('drei Nächte 22:30–0:30 Uhr gearbeitet und trotzdem entlassen'); merke(T, 'A6 Nacht 2'); }
    // dritter Fehltag mit laufender Schicht (Do 23:30 begonnen): Rauswurf um Mitternacht, die Schicht ist bis dahin bezahlt (2 Viertelstunden), keine Schicht ohne Stelle
    { const T = welt(); bis(T.W, 0, 12); vor(T.W, N); T.a.annehmen(N.id); bis(T.W, 3, 23, 30); vor(T.W, N); const b0 = bar(T.g), r = T.a.beginnen(); bis(T.W, 4, 0, 5); const b1 = bar(T.g);
      if (!r.ok) f.push('Fall leer: Schicht Do 23:30 ' + JSON.stringify(r)); if (T.a.stelle || T.a.schicht || b1.s - b0.s !== 2 * SOLL.viertel_pf) f.push('Rauswurf bei laufender Schicht: Stelle ' + !!T.a.stelle + ', Schicht ' + !!T.a.schicht + ', bar +' + (b1.s - b0.s)); merke(T, 'A6 Rauswurf in der Schicht'); }
  }
  // Rauswurf beim Vorspulen (eine Woche in einem Schritt): Sperre 14 Tage ab dem Rauswurf (Freitag, Tag 4, 0 Uhr), nicht ab dem Sprungziel; abgelaufene Sperren werden vergessen
  { const T = welt(); bis(T.W, 0, 8); vor(T.W, K); T.a.annehmen(K.id); T.W.uhr.t += 7 * TAG; T.W.laufe(120); bis(T.W, 4 + SOLL.sperre_tage - 1, 21, 59); vor(T.W, K); let q = T.a.auskunft(K.id); if (q.ok || q.grund !== 'gesperrt') f.push('Sprung: 13,9 Tage nach dem Rauswurf ' + JSON.stringify(q));
    bis(T.W, 4 + SOLL.sperre_tage, 6); q = T.a.auskunft(K.id); if (!q.ok) f.push('Sprung: 14 Tage nach dem Rauswurf (Tag 18) ' + JSON.stringify(q)); if (T.a.sperre.size !== 0) f.push('abgelaufene Sperre nicht vergessen (' + T.a.sperre.size + ')'); merke(T, 'A6 Sprung Sperre'); }
  // Vorspulen in Tagesschritten (Knopf der Probe): der Rauswurf steht im Kern zum Nachlesen, auch wenn der Ereignis-Kanal die Meldung verwirft
  { const T = welt(); bis(T.W, 0, 8); vor(T.W, K); T.a.annehmen(K.id); for (let i = 0; i < 5; i++) { T.W.uhr.t += TAG; T.W.laufe(60); } const z = T.a.zuletzt && T.a.zuletzt.weg;
    if (T.a.stelle || !z || z.grund !== 'fehltage' || z.laden !== K.id) f.push('5 Tage vorgespult: Rauswurf nicht nachlesbar ' + JSON.stringify(T.a.zuletzt || null)); }
  // Ruhetag: ein Laden, der werktags zu hat (Datenkopie), zählt werktags keine Fehltage
  { const wd = kopie(WD), k = wd.laeden.find(l => l.id === K.id); k.auf = { werktag: null, samstag: [360, 1320], sonntag: [360, 1320] }; const T = welt({ daten: wd }); bis(T.W, 5, 10); vor(T.W, K); const a = T.a.annehmen(K.id); bis(T.W, 12, 10);
    if (!a.ok) f.push('Fall leer: Laden nur am Wochenende ' + JSON.stringify(a)); else if (!T.a.stelle) f.push('Laden werktags zu: trotzdem Fehltage gezählt'); merke(T, 'A6 Ruhetag'); }
  pruef('A6 Zuverlässigkeit', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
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
    for (const e of s.concat(k)) { if (Math.hypot(e.x - ND.laeden[K.id][0], e.y - ND.laeden[K.id][1]) > 0.01 || e.reichweite !== SOLL.sicht[e.art] || e.daten.laden !== K.id || e.von !== 'arbeit') f.push(e.art + ' falsch: ' + JSON.stringify([e.x, e.y, e.reichweite, e.von, e.daten])); }
    if (je('job_unbesetzt').length) f.push('„unbesetzt“ ohne Verlassen'); beleg.push('3 h 50 min: 2 Schicht-Ereignisse, ' + k.length + '× Kundschaft an der Tür'); }
  // Zeitsprung in der Schicht: nicht mehr Ereignisse, als die Grenze des Kanals zulässt (höchstens eines je Schritt)
  { const T = welt(); bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); T.a.beginnen(); const n0 = T.ev.length; T.W.uhr.t += 6 * 3600; T.W.laufe(600); const n = T.ev.filter(e => e.art === 'job_kundschaft').length; if (n > 1) f.push('Zeitsprung 6 h: ' + n + '× Kundschaft in den 10 Minuten danach'); }
  // ---- Nachträge Lauf 3 (28.11.2026, zweiter Prüfer) ----
  // Tabelle der Job-Arten in npc.js gegen die Sollwerte (Sicht, Hören, Schwere, Klasse, Gewichte): dort rechnet NPC I, nicht mit der Reichweite des Ereignisses
  for (const a of JOB) { const A = N3.ARTEN[a]; if (!A || A.sehen !== SOLL.sicht[a] || A.hoeren !== SOLL.hoeren[a] || A.schwere !== 1 || A.klasse !== 'job' || JSON.stringify(A.g) !== JSON.stringify(SOLL.gewichte[a])) f.push('npc.js ARTEN.' + a + ': ' + JSON.stringify(A)); }
  // „Laden unbesetzt“: Ort, Reichweite und Absender wie die anderen Job-Ereignisse; alle Job-Ereignisse liegen am Sichtpunkt des Ladens (npc-daten), nicht in der Wand
  { const T = welt(), P = ND.laeden[K.id]; bis(T.W, 1, 8); vor(T.W, K); T.a.annehmen(K.id); T.a.beginnen(); minuten(T.W, 5); vor(T.W, K, 60); minuten(T.W, 2); const u = T.ev.filter(e => e.art === 'job_unbesetzt');
    if (u.length !== 1) f.push('Fall leer: ' + u.length + '× unbesetzt'); else if (u[0].reichweite !== SOLL.sicht.job_unbesetzt || u[0].von !== 'arbeit' || u[0].daten.laden !== K.id) f.push('job_unbesetzt falsch: ' + JSON.stringify([u[0].reichweite, u[0].von, u[0].daten]));
    for (const e of T.ev.filter(e2 => JOB.includes(e2.art))) if (Math.hypot(e.x - P[0], e.y - P[1]) > 0.01) f.push(e.art + ' liegt nicht am Sichtpunkt des Ladens: ' + JSON.stringify([e.x, e.y]) + ' statt ' + JSON.stringify(P.slice(0, 2))); }
  // mit Leuten (NPC I, Gehwegnetz der Spieldatei): Passanten sehen die Kundschaft – einige gehen hin, einige schauen; keine Zeugen, keine Meldung, keine Panik
  {
    const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
    if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
      cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
    const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8')), gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
    const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
    const zaehl = { wahr: 0, hin: 0, schau: 0, gaff: 0, sonst: 0, zeugen: 0, boese: 0, laeden: 0 };
    // an mehreren Kiosken mit Tür am Gehweg, je eine Welt (eigene Daten): normale Zeit (30 Runden je Sekunde, 1 Runde = 1 Spielsekunde)
    // Nachtrag Lauf 3 (zweiter Prüfer): dazu Läden, deren Türpunkt (wirtschaft.json) von keinem Gehwegpunkt in 15 m zu sehen ist, ihr Sichtpunkt (npc-daten) aber schon – auch dort müssen Passanten die Job-Ereignisse wahrnehmen
    const VERDECKT = (() => { const W = new K3.Welt({ saat: 11 }), F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: 0 }), n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel });
      const sieht = p => F.gehwege.some(gw => Math.hypot(gw.x - p[0], gw.y - p[1]) <= 15 && n.frei(gw.x, gw.y, p[0], p[1]));
      return wahl(l => SOLL.ungelernt.includes(l.art) && l.art !== 'kiosk' && frei(l) >= 1 && l.tuer && l.auf.werktag && l.auf.werktag[0] <= 570 && l.auf.werktag[1] >= 720 && !sieht(l.tuer) && sieht(ND.laeden[l.id])).slice(0, 8); })();
    for (const L of KIOSK.slice(0, 12).concat(VERDECKT)) {
      const wd = kopie(WD), W = new K3.Welt({ saat: 11 }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
      W.uhr.t = TAG + 10 * 3600; W.spieler = { x: L.tuer[0], y: L.tuer[1], blick: 0 };
      const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: 0 }); W.melde_an('fuss', 'leute', F);
      W.melde_an('geld', 'folgen', g); W.melde_an('wirtschaft', 'stadt', w); g.verbinde(W); w.verbinde(W);
      const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
      const a = new AR.Arbeit({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd, sicht: ND.laeden, fahndung: () => 0, gewahrsam: () => false }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W);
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
      if (VERDECKT.includes(L)) { zaehl.v_laeden = (zaehl.v_laeden || 0) + 1; if (!(n.z.wahrgenommen - wb)) zaehl.v_null = (zaehl.v_null || 0) + 1; }
      // wer hingeht, steht nach einer Weile nah an der Tür
      if (d('einmischen') > 0) { for (let i = 0; i < 600; i++) W.schritt(); let nah = 0; for (const m of F.leute) { const r = n.r.get(m.nr), q = F.lage(m); if (Math.hypot(q.x - L.tuer[0], q.y - L.tuer[1]) <= 6) nah++; } zaehl.nah = (zaehl.nah || 0) + nah; }
      // Arbeitsplatz verlassen: „Laden unbesetzt“ – Passanten bleiben stehen (gaffen) oder schauen; keiner flieht, meldet oder geht hin
      { for (let i = 0; i < 1500; i++) W.schritt(); setzeLeute(); for (let i = 0; i < 5; i++) W.schritt(); const ju = Object.assign({}, n.z.je), wu = n.z.wahrgenommen; { const ux = L.tuer[0] - L.x, uy = L.tuer[1] - L.y, un = Math.hypot(ux, uy) || 1; W.spieler = { x: L.tuer[0] + ux / un * 40, y: L.tuer[1] + uy / un * 40, blick: 0 }; } for (let i = 0; i < 60; i++) W.schritt();
        const du = a2 => (n.z.je[a2] || 0) - (ju[a2] || 0); if (ev.filter(e => e.art === 'job_unbesetzt').length !== 1) f.push(L.id + ': kein „unbesetzt“ nach dem Weggehen');
        zaehl.u_wahr = (zaehl.u_wahr || 0) + n.z.wahrgenommen - wu; zaehl.u_steht = (zaehl.u_steht || 0) + du('gaffen') + du('schauen'); zaehl.u_gaff = (zaehl.u_gaff || 0) + du('gaffen'); zaehl.u_sonst = (zaehl.u_sonst || 0) + du('einmischen') + du('fliehen') + du('melden');
        zaehl.zeugen += n.zeugen.length; zaehl.boese += ev.filter(e => e.art === 'zeuge_will_melden' || e.art === 'panik').length; }
      if (!Object.values(g.pruefe()).every(v => v === 0)) geldFehler.push('A7 ' + L.id);
    }
    if (!(zaehl.v_laeden >= 3)) f.push('Fall leer: nur ' + (zaehl.v_laeden || 0) + ' Läden mit verdecktem Türpunkt (von ' + VERDECKT.length + ')'); else if (zaehl.v_null) f.push(zaehl.v_null + ' von ' + zaehl.v_laeden + ' Läden mit verdecktem Türpunkt: kein Passant nimmt Schichtbeginn oder Kundschaft wahr');
    const ant = zaehl.wahr ? zaehl.hin / zaehl.wahr : 0;
    if (zaehl.laeden < 4 || zaehl.wahr < 40) f.push('Fall leer: ' + zaehl.laeden + ' Kioske, ' + zaehl.wahr + ' Passanten nahmen die Kundschaft wahr');
    else { if (Math.abs(ant - SOLL.hingehen_anteil) > 0.12) f.push('hingehen ' + (100 * ant).toFixed(0) + ' % statt rund ' + 100 * SOLL.hingehen_anteil + ' %'); if (!(zaehl.schau > 0)) f.push('keiner schaut'); if (zaehl.gaff || zaehl.sonst) f.push('Kundschaft: ' + zaehl.gaff + '× gaffen, ' + zaehl.sonst + '× fliehen/melden');
      if (!(zaehl.b_schau > 0) || zaehl.b_sonst) f.push('Schichtbeginn: ' + zaehl.b_schau + '× schauen, ' + zaehl.b_sonst + '× anderes (von ' + zaehl.b_wahr + ')');
      if (!(zaehl.u_gaff > 0) || !(zaehl.u_steht > zaehl.u_gaff) || zaehl.u_sonst || !(zaehl.u_steht >= 0.5 * zaehl.u_wahr)) f.push('unbesetzt: ' + zaehl.u_steht + ' von ' + zaehl.u_wahr + ' bleiben stehen oder schauen (davon ' + zaehl.u_gaff + ' gaffen), ' + zaehl.u_sonst + '× anderes');
      if (zaehl.zeugen || zaehl.boese) f.push('Job-Ereignisse machen ' + zaehl.zeugen + ' Zeugen, ' + zaehl.boese + ' Meldungen/Panik'); if (!(zaehl.nah > 0)) f.push('wer hingeht, kommt nicht an der Tür an'); }
    beleg.push('mit Leuten an ' + zaehl.laeden + ' Läden: ' + zaehl.wahr + ' nahmen die Kundschaft wahr, ' + zaehl.hin + ' gingen hin (' + (100 * ant).toFixed(0) + ' %), ' + zaehl.schau + ' schauten; Schichtbeginn: ' + zaehl.b_schau + ' von ' + zaehl.b_wahr + ' schauten; unbesetzt: ' + zaehl.u_steht + ' von ' + zaehl.u_wahr + ' blieben stehen oder schauten; ' + (zaehl.v_laeden || 0) + ' Läden mit verdecktem Türpunkt, davon ' + (zaehl.v_null || 0) + ' ohne Wahrnehmung; 0 Zeugen, 0 Meldungen');
  }
  pruef('A7 Ereignisse und Leute', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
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
  // Nachtrag Lauf 3 (zweiter Prüfer): Öffnungszeiten der Arbeit = Öffnungszeiten der Wirtschaft (eine Wahrheit) – jeder Laden, jede halbe Stunde einer Woche
  { let ungleich = 0, erste = ''; for (const l of WD.laeden) { const L = T.w.laeden.get(l.id); for (let hm = 0; hm < 7 * 48; hm++) { const t = 14 * TAG + hm * 1800, tag = Math.floor(t / TAG), mi = (t - tag * TAG) / 60;
      if ((T.a.fenster(L, t) !== null) !== T.w.offen(L, tag, mi)) { ungleich++; if (!erste) erste = l.id + ' Tag ' + tag + ' Minute ' + mi; } } }
    if (ungleich) f.push('Öffnungszeiten Arbeit ≠ Wirtschaft an ' + ungleich + ' Stellen (erste: ' + erste + ')'); }
  // jeder Laden mit Stelle meldet den Schichtbeginn am Sichtpunkt des Ladens (npc-daten), an dem NPC I auch die Ereignisse der Betriebe sieht (mitgelesen vor der Grenze des Kanals)
  { const T2 = welt(), om = T2.W.ereignisse.melde.bind(T2.W.ereignisse), orte = new Map(); T2.W.ereignisse.melde = (art, e) => { if (art === 'job_schicht' && e.daten.was === 'beginn') orte.set(e.daten.laden, [e.x, e.y]); return om(art, e); };
    bis(T2.W, 2, 12); let falsch = 0, n = 0; for (const l of WD.laeden) { vor(T2.W, l, 1); if (!T2.a.annehmen(l.id).ok) continue; T2.a.beginnen(); T2.a.kuendigen(); n++; const p = orte.get(l.id), q = ND.laeden[l.id];
      if (!p || !q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01) { falsch++; if (falsch <= 3) f.push(l.id + ': Schichtbeginn gemeldet bei ' + JSON.stringify(p || null) + ' statt am Sichtpunkt ' + JSON.stringify(q ? q.slice(0, 2) : null)); } }
    if (falsch > 3) f.push('… insgesamt ' + falsch + ' Läden mit falschem Ort'); if (n < SOLL.laeden_mit_stelle_min) f.push('Fall leer: nur ' + n + ' Läden für den Ort der Ereignisse'); }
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
  // Nachtrag Lauf 3 (zweiter Prüfer): die Prüfsumme unterscheidet, bei welchem Laden die Stelle, die Schicht und die Sperre liegen
  { const ps = (l, wie) => { const T = welt({ saat: 9 }); bis(T.W, 0, 8); vor(T.W, l); const a = T.a.annehmen(l.id); if (!a.ok) f.push('Fall leer: Prüfsumme ' + l.id); if (wie === 'schicht') T.a.beginnen(); if (wie === 'sperre') { T.W.uhr.t += 7 * TAG; T.W.laufe(120); if (T.a.stelle) f.push('Fall leer: Prüfsumme Sperre'); } return T.W.pruefsumme(); };
    for (const wie of ['stelle', 'schicht', 'sperre']) if (ps(KIOSK[0], wie) === ps(KIOSK[1], wie)) f.push('Prüfsumme gleich, obwohl ' + wie + ' bei einem anderen Laden'); }
  if (!f.length && !MUT && !arg('--kern') && !arg('--npc')) fs.writeFileSync(path.join(ROOT, 'art/karte3/arbeit-probelauf.json'), JSON.stringify({ summe: p1.summe, schichten: p1.schichten, lohn_pf: p1.lohn_pf, stand: 'test/k3-arbeit.cjs' }) + '\n');
  pruef('A9 Gleichlauf', !f.length, (p1 ? 'Probelauf zweimal ' + p1.summe + ' (' + p1.schichten + ' Schichten, ' + (p1.lohn_pf / 100).toFixed(2) + ' DM Lohn)' : '–') + '; mit Kern ohne Job = ohne Kern (' + o.g.t.size + ' Geldtöpfe nach 40 Tagen gleich)' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

// ---------- Langlauf (Fassung 2, Lauf 3, 28.11.2026): 240 Spieltage, jeden Arbeitstag 8 Stunden in einem schwachen Laden – gegen denselben Lauf ohne Job (nur im vollen Lauf) ----------
// Der zweite Prüfer maß am alten Kern: der Job trieb L063 und L140 in die Pleite (Kasse im Monat um den Lohn niedriger). Gemessen: Tage in Not, Pleiten, jeder Topf am Ende, kleinster Stand des Topfs der Bewohner.
let langlauf = '';
if (!MUT) {
  const SCHWACH = WD.laeden.find(l => l.id === 'L140' && SOLL.ungelernt.includes(l.art) && frei(l) >= 1) || KIOSK[0], TAGE = 240, von = Math.ceil(SCHWACH.auf.werktag[0] / 60) + 1;
  const lauf = mit => { const T = welt({ saat: 3 }), L = T.w.laeden.get(SCHWACH.id), pid = T.w.pool.id; let lohn = 0, not = 0, topf_min = Infinity, schichten = 0; if (mit) { bis(T.W, 0, von); vor(T.W, SCHWACH); T.a.annehmen(SCHWACH.id); }
    for (let d = 0; d < TAGE; d++) {
      if (d % 7 < 5) { bis(T.W, d, von); vor(T.W, SCHWACH); topf_min = Math.min(topf_min, T.g.stand(pid).s);
        if (mit) { if (!T.a.stelle && T.b.S.get(SCHWACH.id).stand === 'offen') T.a.annehmen(SCHWACH.id); const b0 = bar(T.g); if (T.a.stelle && T.a.beginnen().ok) { bis(T.W, d, von + 9); lohn += bar(T.g).s - b0.s; schichten++; } } }
      bis(T.W, d + 1, 0); if (st(T.g, L.kasse) < L.fix_pf) not++; merke(T, 'Langlauf Tag ' + d); }
    const toepfe = new Map(); let summe = 0; for (const [id, t] of T.g.t) { toepfe.set(id, t.s + t.w); summe += t.s + t.w; }
    return { lohn, not, summe, toepfe, pid, topf_min, schichten, pleiten: T.b.z.pleiten, pl: T.b.S.get(SCHWACH.id).pleiten, zufluss: T.w.z.zufluss_pf }; };
  const o = lauf(false), m = lauf(true); let ungleich = 0; for (const [id, v] of o.toepfe) if (id !== 'sp:bar' && id !== o.pid && m.toepfe.get(id) !== v) ungleich++;
  langlauf = 'Langlauf ' + TAGE + ' Spieltage, jeden Arbeitstag 8 h in ' + SCHWACH.id + ' (' + SCHWACH.art + '): ' + m.schichten + ' Schichten, Lohn ' + (m.lohn / 100).toFixed(2) + ' DM; Tage in Not mit Job ' + m.not + ', ohne ' + o.not + '; Pleiten des Ladens ' + m.pl + ' / ' + o.pl + ', der Stadt ' + m.pleiten + ' / ' + o.pleiten
    + '; Töpfe ungleich (außer Bargeld und Topf der Bewohner) ' + ungleich + ' von ' + o.toepfe.size + '; Geldmenge mit Job +' + ((m.summe - o.summe) / 100).toFixed(2) + ' DM, Zufluss von auswärts +' + ((m.zufluss - o.zufluss) / 100).toFixed(2) + ' DM; Topf der Bewohner vor Schichtbeginn nie unter ' + (Math.min(o.topf_min, m.topf_min) / 1e8).toFixed(2) + ' Mio. DM sauber';
  log('    ' + langlauf);
  if (ungleich || m.not !== o.not || m.pleiten !== o.pleiten || m.pl !== o.pl || !(m.lohn > 0) || m.toepfe.get('sp:bar') - o.toepfe.get('sp:bar') !== m.lohn) geldFehler.push('Langlauf: der Job verändert die Stadt (' + ungleich + ' Töpfe, Not ' + m.not + '/' + o.not + ', Pleiten ' + m.pleiten + '/' + o.pleiten + ') oder Bargeld ≠ Lohn');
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
