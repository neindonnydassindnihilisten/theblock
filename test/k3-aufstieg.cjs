// THE BLOCK – Prüfung Aufstieg: Ruf als Leiter (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1440-ausbau-a; Bauzettel docs/plan/bauzettel-aufstieg-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/aufstieg-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-aufstieg-mutationen.cjs.
// Sollwerte stehen in der Tabelle SOLL dieses Tests (F66). Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, daten/wirtschaft.json, geld-orte – F58); echte Überfälle und echtes Schutzgeld über betriebe.js.
// Der Raub an Passanten wird hier über den Zähler gemeldet, den Leute II führt (z.beute_pf); der echte Raub läuft in test/k3-aufstieg-gesamt.cjs.
// Aufruf: node test/k3-aufstieg.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/aufstieg.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['R1 Grundlagen', 'R2 Ladenüberfall', 'R3 Schutzgeld', 'R4 Raub an Passanten', 'R5 Ruf aus späteren Paketen', 'R6 Größere Dinger', 'R7 Unberührt', 'R8 Langlauf', 'R9 Befunde des zweiten Prüfers', 'R10 Entscheidungen 29.11. (Festnahme, Gleiches, Vielfalt)'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { ueberfall: 2, laden_tage: 7, schutz: 2, raub: 1, raub_tag_max: 3, quellen: { taxi_fahrt: 1, kurier: 1, ticken: 1, auftrag: 3 }, heist: 10,
  dinge: [['juwelier', 12, null], ['transporter', 35, 'juwelier'], ['bank', 70, 'transporter']],
  // A12b (Lauf 15, vom Projektinhaber entschieden 29.11.; Zahlen nach Vorschlag): Festnahme −25 %, gleiche Tat in 7 Spieltagen halb so viel (gerundet), Vielfalt 2/3/4 Arten
  festnahme_anteil: 0.25, gleich_tage: 7, gleich_faktor: 0.5, gleich_quellen: ['ueberfall', 'schutzgeld', 'raub', 'heist'], vielfalt: { juwelier: 2, transporter: 3, bank: 4 } };
// R1–R9 prüfen die Grundregeln ohne die neuen Regeln von A12b (gleich_quellen leer, keine Vielfalt); R10 prüft die neuen Regeln mit den Zahlen des Kerns
const NEUTRAL = { gleich_quellen: [], vielfalt: {} };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Aufstieg: Ruf als Leiter (test/k3-aufstieg.cjs) ===');
let AU; try { AU = require(KERN); if (!AU.Aufstieg) throw new Error('kein Aufstieg im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/aufstieg-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const kopie = o => JSON.parse(JSON.stringify(o));
const wahl = f => WD.laeden.filter(f).sort((a, b) => a.id < b.id ? -1 : 1);
const mitTuer = l => l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1;
// Läden mit Tür, die handeln (überfallbar) und einzeln sind (Schutzgeld), werktags ab spätestens 9 Uhr bis mindestens 18 Uhr offen
const LADEN = (() => { const g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: kopie(WD), tabellen: TAB, geld: g }), b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: kopie(WD) });
  return wahl(l => mitTuer(l) && b.S.get(l.id).handel && b.einzel(b.S.get(l.id).L) && l.auf && l.auf.werktag && l.auf.werktag[0] <= 540 && l.auf.werktag[1] >= 1080 && l.auf.samstag && l.auf.samstag[0] <= 540 && l.auf.samstag[1] >= 780); })();
// eine Welt: Geld, Wirtschaft I, Betriebe, Aufstieg; Leute II nur als Zähler (z.beute_pf); Schritte von 1 Spielsekunde (Tempo 30), Zeitsprünge über die Uhr
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? (TAG + 9 * 3600), tempo: 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const n2 = { z: { beute_pf: 0 } }; let a = null;
  if (o.mitKern !== false) { const fz = { n: 0 }; a = new AU.Aufstieg({ betriebe: o.ohneBetriebe ? null : b, npc2: o.ohneNpc2 ? null : n2, regeln: o.neu ? o.regeln : Object.assign({}, NEUTRAL, o.regeln || {}), festnahmen: o.neu ? () => fz.n : undefined }); a.__fz = fz; W.melde_an('aufstieg', 'folgen', a); a.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  return { W, g, w, b, a, n2, wd };
}
const sek = (W, n) => W.laufe(n);
const bis = (W, tag, std = 0, min = 0) => { const z = tag * TAG + std * 3600 + min * 60; if (z > W.uhr.t) { W.uhr.t = z - 1; W.laufe(1); } };
const vor = (W, l, d = 1) => { const t = l.tuer, dx = t[0] - l.x, dy = t[1] - l.y, n = Math.hypot(dx, dy) || 1; W.spieler = { x: t[0] + dx / n * d, y: t[1] + dy / n * d, blick: 0 }; };
const weg = W => { W.spieler = { x: 0, y: 0, blick: 0 }; };
// echter Überfall: am Laden bleiben, bis er fertig ist (7 echte Sekunden), dann ein Schritt (Ereignisse wirken in der nächsten Runde)
const ueberfall = (T, l) => { vor(T.W, l); const r = T.b.ueberfall(l.id); sek(T.W, 7 * 30 + 5); weg(T.W); sek(T.W, 2); return r; };
const beute = T => T.b.z.beute_pf;
const nul = o => Object.values(o).every(v => v === 0);
const fehlerAus = f => (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : '');

// ---------- R1 Grundlagen ----------
{
  const f = [], T = welt(); sek(T.W, 5);
  if (T.a.ruf !== 0) f.push('Ruf am Start ' + T.a.ruf); if (!nul(T.a.pruefe())) f.push('pruefe ' + JSON.stringify(T.a.pruefe()));
  // die Prüfsumme sieht Ruf, Sperre je Laden, Schutzgeld je Laden, Raub des Tages, geschaffte Dinger
  const s0 = T.W.pruefsumme(), ps = [];
  T.a.gib('kurier'); ps.push(T.W.pruefsumme());
  const L = LADEN[0]; bis(T.W, 1, 12); const s1 = T.W.pruefsumme(); ueberfall(T, L); ps.push(T.W.pruefsumme());
  T.n2.z.beute_pf += 500; sek(T.W, 1); ps.push(T.W.pruefsumme());
  // Schutzgeld als Stand der Betriebe (kassiert_pf), ohne eine Woche zu warten: gesetzt wie nach einem Kassieren
  vor(T.W, L); T.b.schutzgeld_fordern(L.id); sek(T.W, 1); const s2 = T.W.pruefsumme(); T.b.S.get(L.id).schutz.kassiert_pf = 100; sek(T.W, 1); weg(T.W); ps.push(T.W.pruefsumme()); ps.unshift(s1); ps.push(s2);
  if (new Set([s0, ...ps]).size !== ps.length + 1) f.push('Prüfsumme unterscheidet nicht jeden Schritt: ' + JSON.stringify([s0, ...ps]));
  if (T.a.ruf !== SOLL.quellen.kurier + SOLL.ueberfall + SOLL.schutz + SOLL.raub) f.push('Ruf ' + T.a.ruf + ' statt ' + (SOLL.quellen.kurier + SOLL.ueberfall + SOLL.schutz + SOLL.raub));
  // jedes Feld des Zustands zählt in der Prüfsumme (Gegenproben „Prüfsumme ohne …“)
  { const q0 = T.W.pruefsumme(); T.a.ruf++; const q1 = T.W.pruefsumme(); T.a.ruf--; const lid = [...T.a.laden.keys()][0], lt = T.a.laden.get(lid); if (lid === undefined) f.push('Fall leer: keine Sperre'); T.a.laden.set(lid, lt + 60); const q2 = T.W.pruefsumme(); T.a.laden.set(lid, lt); if (q1 === q0 || q2 === q0) f.push('Prüfsumme sieht ' + (q1 === q0 ? 'den Ruf ' : '') + (q2 === q0 ? 'die Sperre je Laden' : '') + ' nicht'); }
  const T2 = welt(); sek(T2.W, 5); T2.a.gib('kurier'); const T3 = welt(); sek(T3.W, 5); T3.a.gib('kurier'); if (T2.W.pruefsumme() !== T3.W.pruefsumme()) f.push('Prüfsumme nicht fest');
  pruef(PRUEF[0], !f.length, 'Ruf 0 am Start, Prüfsumme sieht jede Quelle' + fehlerAus(f));
}

// ---------- R2 Ladenüberfall ----------
{
  const f = [], beleg = [];
  if (LADEN.length < 3) f.push('Fall leer: nur ' + LADEN.length + ' Läden');
  else {
    const [L1, L2, L3] = LADEN;
    // echter Überfall mittags: +2; derselbe Laden am selben Tag noch einmal: 0; ein zweiter Laden am selben Tag: +2
    { const T = welt(); bis(T.W, 1, 12); const b0 = beute(T), r = ueberfall(T, L1), b1 = beute(T); const r1 = T.a.ruf;
      if (!r.ok || !(b1 > b0)) f.push('Fall leer: Überfall ' + L1.id + ' ' + JSON.stringify(r) + ', Beute ' + (b1 - b0));
      else if (r1 !== SOLL.ueberfall) f.push('Überfall mit Beute: Ruf ' + r1 + ' statt ' + SOLL.ueberfall);
      sek(T.W, 600); const b2 = beute(T); ueberfall(T, L1); if (beute(T) > b2 && T.a.ruf !== r1) f.push('derselbe Laden am selben Tag: Ruf ' + T.a.ruf + ' statt ' + r1); if (!(beute(T) > b2)) f.push('Fall leer: zweiter Überfall ohne Beute');
      const b3 = beute(T); ueberfall(T, L2); if (!(beute(T) > b3)) f.push('Fall leer: Überfall ' + L2.id); else if (T.a.ruf !== r1 + SOLL.ueberfall) f.push('zweiter Laden am selben Tag: Ruf ' + T.a.ruf + ' statt ' + (r1 + SOLL.ueberfall));
      if (T.a.zuletzt && T.a.zuletzt.quelle !== 'ueberfall') f.push('zuletzt ' + JSON.stringify(T.a.zuletzt));
      beleg.push(L1.id + ' überfallen: +' + r1 + ', noch einmal: 0, ' + L2.id + ': +' + SOLL.ueberfall); }
    // derselbe Laden nach 6,9 und nach 7,1 Spieltagen (echte Überfälle; der Sprung über die Tage liegt direkt davor – dabei verwirft der Ereignis-Kanal viel, der Ruf hängt nicht daran, LA10);
    // ein Ereignis „ueberfall_laden“ ohne Überfall (wie es die Proben anderer Kerne melden) bringt nichts
    { const T = welt(), ruf = () => T.a.ruf, U = (tag, std) => { bis(T.W, tag, std); const b0 = beute(T), r = ueberfall(T, L3); if (!r.ok || !(beute(T) > b0)) f.push('Fall leer: Überfall Tag ' + tag + ' ' + std + ' Uhr ' + JSON.stringify(r)); return ruf(); };
      const a = U(1, 12), b = U(8, 12 - 2.4 - 0.1), c = U(8, 12 + 2.4 + 0.2);
      if (a !== SOLL.ueberfall || b !== a || c !== a + SOLL.ueberfall) f.push('derselbe Laden nach 0 / 6,9 / 7,1 Tagen: Ruf ' + [a, b, c].join(' / ') + ' statt 2 / 2 / 4');
      T.W.ereignisse.melde('ueberfall_laden', { x: L1.x, y: L1.y, von: 'betriebe', daten: { laden: L1.id, beute: 500 } }); T.W.ereignisse.melde('schutzgeld_abgeholt', { x: L1.x, y: L1.y, von: 'betriebe', daten: { laden: L1.id, betrag: 500 } }); sek(T.W, 2);
      if (ruf() !== c) f.push('gemeldete Ereignisse ohne Tat: Ruf ' + ruf() + ' statt ' + c);
      beleg.push('derselbe Laden: nach 6,9 Tagen nichts, nach 7,1 Tagen +2 (direkt nach einem Sprung); Ereignisse ohne Tat: nichts'); }
    // nach einem Überfall mit Beute einer auf eine leere Kasse (andere Laden): kein Ruf
    { const T = welt(); bis(T.W, 1, 12); ueberfall(T, L1); const r1 = T.a.ruf, K = T.w.laeden.get(L3.id).kasse, k = T.g.stand(K); if (k.s + k.w > 0) T.g.vernichte(K, k.s + k.w, 'entwickler'); const b0 = beute(T), r = ueberfall(T, L3);
      if (r1 !== SOLL.ueberfall || !r.ok || beute(T) !== b0) f.push('Fall leer: Überfall mit, dann ohne Beute ' + JSON.stringify([r1, r, beute(T) - b0])); else if (T.a.ruf !== r1) f.push('Überfall ohne Beute nach einem mit Beute: Ruf ' + T.a.ruf + ' statt ' + r1); }
    // Zähler der Betriebe, die beim Anmelden schon stehen (Spielstand, später angemeldet): kein Ruf
    { const T = welt(); T.b.z.ueberfaelle = 4; T.b.z.beute_pf = 90000; T.b.S.get(L1.id).ueberfall_mm = Math.floor(T.W.uhr.t / 60) - 600; sek(T.W, 3); if (T.a.ruf !== 0) f.push('Zähler beim Start: Ruf ' + T.a.ruf + ' statt 0'); }
    // echter Überfall auf eine leere Kasse: keine Beute, kein Ruf
    { const T = welt(); bis(T.W, 1, 12); const K = T.w.laeden.get(L2.id).kasse, k = T.g.stand(K); if (k.s + k.w > 0) T.g.vernichte(K, k.s + k.w, 'entwickler'); const b0 = beute(T), r = ueberfall(T, L2);
      if (!r.ok) f.push('Fall leer: Überfall auf leere Kasse ' + JSON.stringify(r)); else if (beute(T) !== b0 || T.a.ruf !== 0) f.push('leere Kasse: Beute ' + (beute(T) - b0) + ', Ruf ' + T.a.ruf + ' statt 0'); }
  }
  pruef(PRUEF[1], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- R3 Schutzgeld ----------
{
  const f = [], beleg = [], [L1, L2] = LADEN;
  const T = welt(); bis(T.W, 1, 10); vor(T.W, L1); const r = T.b.schutzgeld_fordern(L1.id); sek(T.W, 2); const a = T.a.ruf;
  if (!r.ok) f.push('Fall leer: fordern ' + JSON.stringify(r)); else if (a !== 0) f.push('Fordern gibt Ruf ' + a);
  // Kassieren am selben Tag: nichts offen (Betrag 0) – kein Ruf, und das sperrt den Laden nicht
  vor(T.W, L1); const k0 = T.b.schutzgeld_abholen(L1.id); sek(T.W, 2); const b = T.a.ruf; if (!k0.ok || k0.betrag !== 0) f.push('Fall leer: Kassieren am selben Tag ' + JSON.stringify(k0)); else if (b !== 0) f.push('Kassieren mit Betrag 0 gibt Ruf ' + b);
  // eine Woche später: offen – Kassieren mit Betrag: +2; noch eine Woche: wieder Betrag, aber kein Ruf mehr
  bis(T.W, 9, 10); vor(T.W, L1); const k1 = T.b.schutzgeld_abholen(L1.id); sek(T.W, 2); const c = T.a.ruf; if (!k1.ok || !(k1.betrag > 0)) f.push('Fall leer: Kassieren nach einer Woche ' + JSON.stringify(k1)); else if (c !== SOLL.schutz) f.push('erstes Kassieren: Ruf ' + c + ' statt ' + SOLL.schutz);
  bis(T.W, 16, 10); vor(T.W, L1); const k2 = T.b.schutzgeld_abholen(L1.id); sek(T.W, 2); const d = T.a.ruf; if (!k2.ok || !(k2.betrag > 0)) f.push('Fall leer: zweites Kassieren ' + JSON.stringify(k2)); else if (d !== c) f.push('zweites Kassieren: Ruf ' + d + ' statt ' + c);
  // ein anderer Laden: +2
  vor(T.W, L2); T.b.schutzgeld_fordern(L2.id); bis(T.W, 23, 10); vor(T.W, L2); const k3 = T.b.schutzgeld_abholen(L2.id); sek(T.W, 2); if (!k3.ok || !(k3.betrag > 0)) f.push('Fall leer: anderer Laden ' + JSON.stringify(k3)); else if (T.a.ruf !== d + SOLL.schutz) f.push('anderer Laden: Ruf ' + T.a.ruf + ' statt ' + (d + SOLL.schutz));
  beleg.push('fordern 0, Betrag 0 nichts, erstes Kassieren +2, zweites 0, anderer Laden +2');
  pruef(PRUEF[2], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- R4 Raub an Passanten (Zähler von Leute II) ----------
{
  const f = [], T = welt(), raub = pf => { T.n2.z.beute_pf += pf; sek(T.W, 2); return T.a.ruf; };
  { const T0 = welt(); T0.n2.z.beute_pf = 12000; sek(T0.W, 3); if (T0.a.ruf !== 0) f.push('Beute-Zähler beim Start: Ruf ' + T0.a.ruf + ' statt 0'); }
  const v = [raub(0), raub(1500), raub(800), raub(2000), raub(1200)];
  if (JSON.stringify(v) !== JSON.stringify([0, 1, 2, 3, 3])) f.push('Raub ohne Beute, dann vier mit Beute am selben Tag: ' + JSON.stringify(v) + ' statt [0,1,2,3,3]');
  bis(T.W, 2, 9); const w1 = raub(500); if (w1 !== 4) f.push('am nächsten Tag: Ruf ' + w1 + ' statt 4');
  // zwei Raube in einem Schritt zählen beide (bis zum Deckel); ein Zeitsprung über drei Tage zählt einen neuen Tag
  // zwei Raube vor einem Zeitsprung (ohne Schritt dazwischen) erkennt der Kern als einen: er sieht nur den Zähler der Beute (Wahl Lauf 5; ein Spieler kann zwischen zwei Schritten nur einmal rauben)
  T.n2.z.beute_pf += 300; T.n2.z.beute_pf += 300; T.W.uhr.t += 3 * TAG; sek(T.W, 2); const w2 = T.a.ruf; if (w2 !== 5) f.push('Raub vor einem Zeitsprung über drei Tage: Ruf ' + w2 + ' statt 5 (ein Raub erkannt, am Tag, an dem er gesehen wird)');
  raub(100); raub(100); const w3 = raub(100); if (w3 !== 7) f.push('danach am selben Tag: Ruf ' + w3 + ' statt 7 (Deckel 3 am Tag)');
  pruef(PRUEF[3], !f.length, 'Raub mit Beute +1, höchstens 3 am Tag, neuer Tag wieder' + fehlerAus(f));
}

// ---------- R5 Ruf aus späteren Paketen ----------
{
  const f = [], T = welt(); sek(T.W, 2); let soll = 0;
  for (const [q, n] of Object.entries(SOLL.quellen)) { const r = T.a.gib(q); soll += n; if (!r || !r.ok || T.a.ruf !== soll) f.push(q + ': ' + JSON.stringify(r) + ', Ruf ' + T.a.ruf + ' statt ' + soll); }
  for (const q of ['heist', 'ueberfall', 'pfand', 'xyz']) { const r = T.a.gib(q); if (!r || r.ok || T.a.ruf !== soll) f.push('gib(' + q + ') angenommen: ' + JSON.stringify(r)); }
  pruef(PRUEF[4], !f.length, Object.entries(SOLL.quellen).map(([q, n]) => q + ' +' + n).join(', ') + '; Heist nur über geschafft, unbekannte Quellen abgelehnt' + fehlerAus(f));
}

// ---------- R6 Größere Dinger ----------
{
  const f = [], T = welt(); sek(T.W, 2);
  const setze = n => { while (T.a.ruf < n) T.a.gib('kurier'); };
  setze(SOLL.dinge[0][1] - 1); { const r = T.a.darf('juwelier'); if (!r || r.ok || r.grund !== 'ruf' || r.fehlt !== 1) f.push('11 Ruf, Juwelier: ' + JSON.stringify(r)); }
  { const r = T.a.geschafft('juwelier'); if (!r || r.ok) f.push('geschafft ohne darf: ' + JSON.stringify(r)); if (T.a.ruf !== SOLL.dinge[0][1] - 1) f.push('geschafft ohne darf gibt Ruf'); }
  setze(SOLL.dinge[0][1]); { const r = T.a.darf('juwelier'); if (!r || !r.ok) f.push('12 Ruf, Juwelier: ' + JSON.stringify(r)); }
  setze(SOLL.dinge[1][1] + 5); { const r = T.a.darf('transporter'); if (!r || r.ok || r.grund !== 'vorher' || r.vorher !== 'juwelier') f.push('40 Ruf ohne Juwelier, Transporter: ' + JSON.stringify(r)); }
  { const r0 = T.a.ruf, r = T.a.geschafft('juwelier'); if (!r || !r.ok || T.a.ruf !== r0 + SOLL.heist) f.push('Juwelier geschafft: ' + JSON.stringify(r) + ', Ruf +' + (T.a.ruf - r0)); }
  { const r = T.a.darf('transporter'); if (!r || !r.ok) f.push('Transporter nach Juwelier: ' + JSON.stringify(r)); }
  setze(SOLL.dinge[2][1] + 3); { const r = T.a.darf('bank'); if (!r || r.ok || r.grund !== 'vorher' || r.vorher !== 'transporter') f.push('Bank ohne Transporter: ' + JSON.stringify(r)); }
  { const r = T.a.darf('kasino'); if (!r || r.ok || r.grund !== 'unbekannt') f.push('unbekanntes Ding: ' + JSON.stringify(r)); }
  // ein Ding mit genug Ruf und dem vorigen, aber zu wenig Ruf beim Transporter (35): genau an der Grenze
  { const T2 = welt(); sek(T2.W, 2); while (T2.a.ruf < SOLL.dinge[0][1]) T2.a.gib('kurier'); T2.a.geschafft('juwelier'); while (T2.a.ruf < SOLL.dinge[1][1] - 1) T2.a.gib('kurier');
    const a = T2.a.darf('transporter'); T2.a.gib('kurier'); const b = T2.a.darf('transporter'); if (!a || a.ok || a.fehlt !== 1 || !b || !b.ok) f.push('Transporter mit 34 / 35 Ruf: ' + JSON.stringify([a, b])); }
  pruef(PRUEF[5], !f.length, SOLL.dinge.map(d => d[0] + ' ab ' + d[1] + (d[2] ? ' nach ' + d[2] : '')).join(', ') + '; geschafft +10' + fehlerAus(f));
}

// ---------- R7 Unberührt: mit Kern ohne Taten = ohne Kern ----------
{
  const f = [];
  const lauf = mit => { const T = welt({ mitKern: mit }); bis(T.W, 35, 0); const r = {}; for (const [id, t] of T.g.t) r[id] = [t.s, t.w]; return { geld: JSON.stringify(r), w: JSON.stringify(T.w.zustand ? T.w.zustand() : 0), b: JSON.stringify(T.b.zustand ? T.b.zustand() : 0), n: T.g.t.size }; };
  const a = lauf(false), b = lauf(true); if (a.geld !== b.geld || a.w !== b.w || a.b !== b.b) f.push('Welt mit Kern ohne Taten ≠ ohne Kern'); if (a.n < 1000) f.push('Fall leer: ' + a.n + ' Töpfe');
  pruef(PRUEF[6], !f.length, '34 Spieltage (über einen Monatswechsel): ' + a.n + ' Töpfe, Wirtschaft und Betriebe gleich' + fehlerAus(f));
}

// ---------- R9 Befunde des zweiten Prüfers (Lauf 5): B-Fälle am alten Kern einzeln rot (F79, art/karte3/aufstieg-ausgangswert-lauf5.txt); L-Fälle schließen Lücken (Fehlervarianten V1–V16) ----------
const R9 = {};
{
  const f = [], fall = (n, fn) => { const g0 = f.length; try { fn(); } catch (e) { f.push(n + ': Abbruch ' + e.message); } R9[n] = f.length === g0; };
  const [L1, L2, L3] = LADEN;
  fall('B1 Schutzgeld vor dem Anmelden bringt nichts', () => { const T = welt(); T.b.S.get(L1.id).schutz = { woche_pf: 25000, offen_pf: 0, seit: 1, kassiert_pf: 25000 }; sek(T.W, 3); if (T.a.ruf !== 0) f.push('B1 Schutzgeld vor dem Anmelden: Ruf ' + T.a.ruf + ' statt 0'); });
  fall('B2 Namen aus dem Prototyp sind keine Dinger', () => { const T = welt(); sek(T.W, 2); const a = T.a.darf('toString'), b = T.a.geschafft('constructor'), c = T.a.gib('constructor');
    if (!a || a.ok || !b || b.ok || !c || c.ok || T.a.ruf !== 0) f.push('B2 toString/constructor: ' + JSON.stringify([a, b, c]) + ', Ruf ' + T.a.ruf); });
  fall('B4 zwei Überfälle in derselben Spielminute', () => { const T = welt(); bis(T.W, 1, 12); vor(T.W, L1); T.b.ueberfall(L1.id); sek(T.W, 7 * 30 + 5); vor(T.W, L2); const r = T.b.ueberfall(L2.id);
    // der zweite endet in derselben Spielminute wie der erste (Uhr gehalten, wie bei einem sehr langsamen Takt): die Betriebe setzen dieselbe ueberfall_mm
    const t1 = T.W.uhr.t; for (let k = 0; k < 7 * 30 + 5; k++) { T.W.uhr.t = t1; T.W.schritt(); } weg(T.W); sek(T.W, 2);
    if (!r.ok || T.b.S.get(L1.id).ueberfall_mm !== T.b.S.get(L2.id).ueberfall_mm) f.push('B4 Fall leer: ' + JSON.stringify([r, T.b.S.get(L1.id).ueberfall_mm, T.b.S.get(L2.id).ueberfall_mm]));
    else if (T.a.ruf !== 2 * SOLL.ueberfall || !T.a.laden.has(L2.id)) f.push('B4 zwei Läden in derselben Minute: Ruf ' + T.a.ruf + ', gesperrt ' + JSON.stringify([...T.a.laden.keys()])); });
  fall('B5 zuletzt zeigt den Kern, nicht die Angaben des Aufrufers', () => { const T = welt(); sek(T.W, 2); T.a.gib('kurier', { ruf: 999, n: 50, quelle: 'heist' }); const z = T.a.zuletzt;
    if (!z || z.ruf !== 1 || z.n !== 1 || z.quelle !== 'kurier') f.push('B5 zuletzt: ' + JSON.stringify(z)); });
  // Lücken (Varianten des zweiten Prüfers)
  fall('L Tagesgrenze um Mitternacht', () => { const T = welt(), raub = pf => { T.n2.z.beute_pf += pf; sek(T.W, 2); };
    bis(T.W, 1, 11); raub(500); raub(500); raub(500); bis(T.W, 1, 13); raub(500); const a = T.a.ruf; bis(T.W, 1, 23, 50); const T2 = welt({ start: TAG + 23 * 3600 + 50 * 60 }); const r2 = pf => { T2.n2.z.beute_pf += pf; sek(T2.W, 2); };
    sek(T2.W, 2); r2(500); r2(500); r2(500); bis(T2.W, 2, 0, 10); r2(500); const b = T2.a.ruf; bis(T2.W, 2, 5); r2(500); r2(500); const c = T2.a.ruf;
    if (a !== 3 || b !== 4 || c !== 6) f.push('Tagesgrenze: 3 Raube 11 Uhr + 1 um 13 Uhr → ' + a + ' (3); 3 um 23:50 + 1 um 0:10 → ' + b + ' (4); dann 2 um 5 Uhr → ' + c + ' (6)');
    for (const T_ of [T, T2]) if (!nul(T_.a.pruefe())) f.push('pruefe nach dem Deckel ' + JSON.stringify(T_.a.pruefe())); });
  fall('L Kleinstbeträge (50 Pf)', () => { const T = welt(); bis(T.W, 1, 12); const K = T.w.laeden.get(L1.id).kasse, k = T.g.stand(K); T.g.vernichte(K, k.s + k.w, 'entwickler'); T.g.schoepfe(K, 50, 's', 'entwickler');
    const b0 = beute(T); ueberfall(T, L1); const a = T.a.ruf, bt = beute(T) - b0; T.n2.z.beute_pf += 50; sek(T.W, 2); const c = T.a.ruf;
    const T2 = welt(); bis(T2.W, 1, 10); vor(T2.W, L2); T2.b.schutzgeld_fordern(L2.id); bis(T2.W, 8, 10); const K2 = T2.w.laeden.get(L2.id).kasse, k2 = T2.g.stand(K2); T2.g.vernichte(K2, k2.s + k2.w, 'entwickler'); T2.g.schoepfe(K2, 50, 's', 'entwickler'); vor(T2.W, L2); const kz = T2.b.schutzgeld_abholen(L2.id); sek(T2.W, 2);
    if (bt !== 50 || a !== SOLL.ueberfall || c !== a + SOLL.raub || !kz.ok || kz.betrag !== 50 || T2.a.ruf !== SOLL.schutz) f.push('50 Pf: Überfall (Beute ' + bt + ') → ' + a + ', Raub → ' + c + ', Schutzgeld ' + JSON.stringify(kz) + ' → ' + T2.a.ruf); });
  fall('L Sperre genau 7 Tage', () => { const T = welt(), U = (tag) => { bis(T.W, tag, 12); const b0 = beute(T); ueberfall(T, L3); if (!(beute(T) > b0)) f.push('Fall leer: Überfall Tag ' + tag); return T.a.ruf; };
    const a = U(1), b = U(8); const m = T.a.laden.get(L3.id); if (a !== SOLL.ueberfall || b !== 2 * SOLL.ueberfall) f.push('genau 7,0 Tage später: Ruf ' + [a, b].join(' / ') + ' statt 2 / 4 (ab 7 Tagen wieder)'); });
  fall('L Überfall ohne Beute sperrt nicht', () => { const T = welt(); bis(T.W, 1, 12); const K = T.w.laeden.get(L1.id).kasse, k = T.g.stand(K); T.g.vernichte(K, k.s + k.w, 'entwickler'); ueberfall(T, L1);
    bis(T.W, 4, 12); const b0 = beute(T); ueberfall(T, L1); if (!(beute(T) > b0)) f.push('Fall leer: zweiter Überfall'); else if (T.a.ruf !== SOLL.ueberfall) f.push('Überfall ohne Beute, 3 Tage später mit Beute: Ruf ' + T.a.ruf + ' statt 2'); });
  fall('L Prüfsumme sieht Schutzgeld-Läden, geschaffte Dinger, Raub des Tages', () => { const T = welt(); sek(T.W, 2); const q0 = T.W.pruefsumme();
    T.a.schutz.add('L001'); const q1 = T.W.pruefsumme(); T.a.schutz.delete('L001'); T.a.geschafft_.set('juwelier', 1); const q2 = T.W.pruefsumme(); T.a.geschafft_.delete('juwelier'); T.a.raub_heute++; const q3 = T.W.pruefsumme(); T.a.raub_heute--;
    // gleich große Änderung ohne Größenwechsel: anderer Laden im Set
    T.a.schutz.add('L001'); const q4 = T.W.pruefsumme(); T.a.schutz.delete('L001'); T.a.schutz.add('L002'); const q5 = T.W.pruefsumme(); T.a.schutz.delete('L002');
    if (q1 === q0 || q2 === q0 || q3 === q0 || q4 === q5) f.push('Prüfsumme: ' + JSON.stringify([q0, q1, q2, q3, q4, q5])); });
  fall('L zuletzt und naechstes', () => { const T = welt(); sek(T.W, 2); T.a.gib('kurier'); if (!T.a.zuletzt || T.a.zuletzt.ruf !== T.a.ruf) f.push('zuletzt.ruf ' + JSON.stringify(T.a.zuletzt));
    const n0 = T.a.naechstes(); while (T.a.ruf < 12) T.a.gib('kurier'); T.a.geschafft('juwelier'); const n1 = T.a.naechstes();
    if (!n0 || n0.ding !== 'juwelier' || n0.ok || n0.fehlt !== 11 || !n1 || n1.ding !== 'transporter' || n1.ok || n1.fehlt !== 35 - T.a.ruf) f.push('naechstes: ' + JSON.stringify([n0, n1])); });
  fall('L ohne Leute II und ohne Betriebe', () => { const T = welt({ ohneNpc2: true }); bis(T.W, 1, 12); ueberfall(T, L1); const a = T.a.ruf;
    if (a !== SOLL.ueberfall) f.push('ohne Leute II: Überfall → ' + a);
    const T3 = welt({ ohneBetriebe: true }); sek(T3.W, 2); T3.n2.z.beute_pf += 500; sek(T3.W, 2); if (T3.a.ruf !== SOLL.raub) f.push('ohne Betriebe: Raub → ' + T3.a.ruf); });
  pruef('R9 Befunde des zweiten Prüfers', !f.length, Object.entries(R9).map(([n, ok]) => (ok ? '✔ ' : '✗ ') + n).join(' · ') + fehlerAus(f));
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/aufstieg-ausgangswert-lauf5.txt'), 'Ausgangswert R9 am Kern Fassung 1 (Lauf 5):\n' + Object.entries(R9).map(([n, ok]) => (ok ? '  grün ' : '  ROT  ') + n).join('\n') + '\n' + f.join('\n') + '\n');
}

// ---------- R10 Entscheidungen 29.11. (A12b): Festnahme kostet Ruf, Gleiches bringt weniger, Stufen brauchen Vielfalt ----------
{
  const f = [], beleg = [];
  try {
    // (a) Überfälle an vier verschiedenen Läden am selben Tag: 2, 1, 1, 0 (gerundet 2 × 0,5^k); nach 7 Spieltagen wieder 2
    { const T = welt({ neu: true }); sek(T.W, 3); const L4 = LADEN.slice(0, 5), z = [];
      for (const l of L4.slice(0, 4)) { const r0 = T.a.ruf; ueberfall(T, l); z.push(T.a.ruf - r0); }
      const soll = [0, 1, 2, 3].map(k => Math.round(SOLL.ueberfall * Math.pow(SOLL.gleich_faktor, k))); if (JSON.stringify(z) !== JSON.stringify(soll)) f.push('Überfälle in Folge ' + JSON.stringify(z) + ' statt ' + JSON.stringify(soll));
      if (L4.slice(0, 4).some(l => !(T.b.S.get(l.id).ueberfall_mm >= 0))) f.push('Fall leer: nicht jeder Überfall gelang');
      const tag = Math.floor(T.W.uhr.t / TAG); bis(T.W, tag + SOLL.gleich_tage + 1, 10); const r0 = T.a.ruf; ueberfall(T, L4[4]); if (T.a.ruf - r0 !== SOLL.ueberfall) f.push('nach ' + SOLL.gleich_tage + ' Tagen: +' + (T.a.ruf - r0) + ' statt +' + SOLL.ueberfall);
      beleg.push('Überfälle ' + z.join('/') + ', nach 8 Tagen +' + (T.a.ruf - r0)); }
    // (b) Raub: 1, 1, 0 (gerundet); Ticken, Kurier, Auftrag ohne Abnahme
    { const T = welt({ neu: true }); sek(T.W, 3); const z = []; for (let i = 0; i < 3; i++) { const r0 = T.a.ruf; T.n2.z.beute_pf += 100; sek(T.W, 2); z.push(T.a.ruf - r0); }
      if (JSON.stringify(z) !== JSON.stringify([1, 1, 0])) f.push('Raub in Folge ' + JSON.stringify(z) + ' statt [1,1,0]');
      const t0 = T.a.ruf; for (let i = 0; i < 4; i++) T.a.gib('ticken'); if (T.a.ruf - t0 !== 4) f.push('Ticken 4 × ergab +' + (T.a.ruf - t0) + ' statt +4');
      beleg.push('Raub ' + z.join('/') + ', Ticken ohne Abnahme'); }
    // (c) Vielfalt: Ruf 15 aus einer Art reicht nicht für den Juwelier; eine zweite Art macht ihn möglich; Transporter braucht 3, Bank 4 Arten
    { const T = welt({ neu: true }); sek(T.W, 3); for (let i = 0; i < 5; i++) T.a.gib('auftrag');
      const d1 = T.a.darf('juwelier'); if (d1.ok || d1.grund !== 'vielfalt' || d1.fehlt !== 1) f.push('Juwelier mit einer Art: ' + JSON.stringify(d1));
      T.a.gib('ticken'); const d2 = T.a.darf('juwelier'); if (!d2.ok) f.push('Juwelier mit zwei Arten: ' + JSON.stringify(d2));
      // danach Arten auftrag, ticken, heist (3): Transporter ab Ruf 35 möglich; Bank ab Ruf 70 erst mit einer vierten Art (Raub)
      T.a.geschafft('juwelier'); while (T.a.ruf < 35) T.a.gib('auftrag'); const d3 = T.a.darf('transporter'); if (!d3.ok) f.push('Transporter mit 3 Arten und Ruf ' + T.a.ruf + ': ' + JSON.stringify(d3));
      T.a.geschafft('transporter'); while (T.a.ruf < 70) T.a.gib('auftrag'); const d4 = T.a.darf('bank'); if (d4.ok || d4.grund !== 'vielfalt' || d4.fehlt !== 1) f.push('Bank mit 3 Arten: ' + JSON.stringify(d4));
      T.n2.z.beute_pf += 100; sek(T.W, 2); const d5 = T.a.darf('bank'); if (!d5.ok) f.push('Bank mit 4 Arten: ' + JSON.stringify(d5) + ' Arten ' + T.a.arten.size);
      beleg.push('Vielfalt: Juwelier ab 2 Arten, Bank erst mit der 4. Art'); }
    // (d) Festnahme: Ruf 15 → 12 (−floor 25 %); zwei Festnahmen in einem Sprung → zweimal; Zähler sinkt (neue Welt) → neuer Ausgangswert, kein Abzug
    { const T = welt({ neu: true }); sek(T.W, 3); for (let i = 0; i < 5; i++) T.a.gib('auftrag'); T.a.__fz.n = 1; sek(T.W, 2); if (T.a.ruf !== 15 - Math.floor(15 * SOLL.festnahme_anteil)) f.push('nach einer Festnahme Ruf ' + T.a.ruf + ' statt ' + (15 - Math.floor(15 * SOLL.festnahme_anteil)));
      const r1 = T.a.ruf; T.a.__fz.n = 3; sek(T.W, 2); const e2 = r1 - Math.floor(r1 * 0.25), e3 = e2 - Math.floor(e2 * 0.25); if (T.a.ruf !== e3) f.push('zwei Festnahmen: Ruf ' + T.a.ruf + ' statt ' + e3);
      const r2 = T.a.ruf; T.a.__fz.n = 0; sek(T.W, 2); if (T.a.ruf !== r2) f.push('Zähler kleiner: Ruf ' + T.a.ruf + ' statt ' + r2); T.a.__fz.n = 1; sek(T.W, 2); if (T.a.ruf !== r2 - Math.floor(r2 * 0.25)) f.push('nach neuem Ausgangswert: ' + T.a.ruf);
      if (!nul(T.a.pruefe())) f.push('pruefe ' + JSON.stringify(T.a.pruefe()));
      beleg.push('Festnahme 15 → ' + (15 - Math.floor(15 * SOLL.festnahme_anteil)) + ', zweimal ' + e3); }
    // (d2) Lauf 16, zweiter Prüfer A12b (X5, X12): eine Festnahme lässt die Arten stehen; Festnahmen vor dem ersten Schritt (Zähler schon 2) kosten nichts
    { const T = welt({ neu: true }); T.a.__fz.n = 2; for (let i = 0; i < 5; i++) T.a.gib('auftrag'); T.a.gib('ticken'); sek(T.W, 3); sek(T.W, 2);
      if (T.a.ruf !== 5 * SOLL.quellen.auftrag + SOLL.quellen.ticken) f.push('Festnahmen vor dem Anmelden kosteten Ruf: ' + T.a.ruf + ' statt ' + (5 * SOLL.quellen.auftrag + SOLL.quellen.ticken));
      const a0 = T.a.arten.size; T.a.__fz.n = 3; sek(T.W, 2); if (T.a.arten.size !== a0 || a0 !== 2) f.push('Arten nach der Festnahme ' + T.a.arten.size + ' statt ' + a0 + ' (Soll 2)');
      beleg.push('Festnahme lässt ' + T.a.arten.size + ' Arten'); }
    // (d3) Lauf 16 (Gegenproben Lauf 15 nicht erkannt): Fenster 7 Tage – ein zweiter Überfall nach 4 Tagen (anderer Laden) bringt die Hälfte; eine Art ohne Ruf zählt nicht (Überfall mit Wert 0)
    { const T = welt({ neu: true }); sek(T.W, 3); const [A, B] = LADEN; ueberfall(T, A); const tag = Math.floor(T.W.uhr.t / TAG); bis(T.W, tag + 4, 10); const r0 = T.a.ruf; ueberfall(T, B);
      const soll = Math.round(SOLL.ueberfall * SOLL.gleich_faktor); if (T.a.ruf - r0 !== soll) f.push('zweiter Überfall nach 4 Tagen +' + (T.a.ruf - r0) + ' statt +' + soll);
      if (!(T.b.S.get(B.id).ueberfall_mm >= 0)) f.push('Fall leer: Überfall nach 4 Tagen gelang nicht'); beleg.push('nach 4 Tagen +' + (T.a.ruf - r0)); }
    { const T = welt({ neu: true, regeln: { ueberfall: 0 } }); sek(T.W, 3); ueberfall(T, LADEN[0]); if (!(T.b.S.get(LADEN[0].id).ueberfall_mm >= 0)) f.push('Fall leer: Überfall mit Wert 0');
      if (T.a.arten.has('ueberfall')) f.push('Überfall ohne Ruf zählt als Art'); }
    // (f) Lauf 17, zweiter Prüfer A12b (X1, X7, X8, X10): Kante des Fensters genau 7 Tage (eine Sekunde davor halb, genau darauf voll); Abnahme auch bei Schutzgeld und Heist;
    // geschafft meldet den Ruf nach der Abnahme
    { const mach = () => { const T = welt({ neu: true }); sek(T.W, 3); for (let i = 0; i < 4; i++) T.a.gib('auftrag'); T.a.gib('ticken'); return T; };
      for (const [dt, soll] of [[SOLL.gleich_tage * TAG - 1, Math.round(SOLL.heist * SOLL.gleich_faktor)], [SOLL.gleich_tage * TAG, SOLL.heist]]) {
        const T = mach(), t0 = T.W.uhr.t, r1 = T.a.geschafft('juwelier'); if (!r1.ok || r1.n !== SOLL.heist) { f.push('Fall leer: erster Juwelier ' + JSON.stringify(r1)); continue; }
        T.W.uhr.t = t0 + dt; const r0 = T.a.ruf, r2 = T.a.geschafft('juwelier');
        if (!r2.ok || r2.n !== soll) f.push('Heist nach ' + dt + ' s: +' + (r2 && r2.n) + ' statt +' + soll);
        if (r2.ok && (r2.ruf !== T.a.ruf || T.a.ruf - r0 !== r2.n)) f.push('geschafft meldet n ' + r2.n + ', Ruf ' + r2.ruf + ' – echt +' + (T.a.ruf - r0) + ', Ruf ' + T.a.ruf); }
      beleg.push('Kante 7 Tage: Heist ' + Math.round(SOLL.heist * SOLL.gleich_faktor) + ' / ' + SOLL.heist);
      // Schutzgeld bei zwei Läden in Folge: 2, 1
      const T = welt({ neu: true }); sek(T.W, 3); const z = [];
      for (const l of LADEN.slice(0, 2)) { const r0 = T.a.ruf; T.b.S.get(l.id).schutz = { woche_pf: 25000, offen_pf: 0, seit: 1, kassiert_pf: 25000 }; sek(T.W, 2); z.push(T.a.ruf - r0); }
      const sz = [0, 1].map(k => Math.round(SOLL.schutz * Math.pow(SOLL.gleich_faktor, k))); if (JSON.stringify(z) !== JSON.stringify(sz)) f.push('Schutzgeld in Folge ' + JSON.stringify(z) + ' statt ' + JSON.stringify(sz));
      beleg.push('Schutzgeld ' + z.join('/')); }
    // (e) die Prüfsumme sieht die neuen Zustände
    { const A = welt({ neu: true }), B = welt({ neu: true }); sek(A.W, 3); sek(B.W, 3); A.n2.z.beute_pf += 100; B.a.gib('ticken'); sek(A.W, 2); sek(B.W, 2); if (A.W.pruefsumme() === B.W.pruefsumme()) f.push('Prüfsumme sieht Arten und Fenster nicht'); }
    { const A = welt({ neu: true }), B = welt({ neu: true }); sek(A.W, 3); sek(B.W, 3); for (let i = 0; i < 3; i++) A.a.gib('ticken'); B.a.gib('ticken'); B.a.gib('taxi_fahrt'); B.a.gib('kurier'); sek(A.W, 2); sek(B.W, 2);
      if (A.a.ruf !== B.a.ruf) f.push('Fall: Ruf ungleich'); else if (A.W.pruefsumme() === B.W.pruefsumme()) f.push('Prüfsumme sieht die Zahl der Arten nicht'); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[9], !f.length, beleg.join('; ') + fehlerAus(f));
}

// ---------- R8 Langlauf: 40 Spieltage, jeden Werktag ein echter Überfall reihum an 10 Läden und ein Raub ----------
let langlauf = '';
{
  const f = [], T = welt(), reihe = LADEN.slice(0, 10), erreicht = {}; let n = 0, ohne = 0;
  if (reihe.length < 10) f.push('Fall leer: nur ' + reihe.length + ' Läden');
  else for (let d = 1; d <= 40; d++) {
    if (d % 7 < 6) { bis(T.W, d, 12); const L = reihe[n % 10]; n++; const b0 = beute(T); ueberfall(T, L); if (!(beute(T) > b0)) ohne++; T.n2.z.beute_pf += 1000; sek(T.W, 2); }
    for (const [ding, ab] of SOLL.dinge) if (erreicht[ding] === undefined && T.a.ruf >= ab) erreicht[ding] = d;
    if (!nul(T.a.pruefe())) f.push('Tag ' + d + ': pruefe ' + JSON.stringify(T.a.pruefe()));
  }
  // jeder Überfall an einem Laden, der vor 10 Werktagen zuletzt dran war: alle bringen Ruf
  const soll = (n - ohne) * SOLL.ueberfall + n * SOLL.raub; if (T.a.ruf !== soll) f.push('Ruf ' + T.a.ruf + ' statt ' + soll + ' (' + n + ' Überfälle, ' + ohne + ' ohne Beute)'); if (ohne > 3) f.push(ohne + ' Überfälle ohne Beute');
  langlauf = '40 Spieltage, ' + n + ' Überfälle reihum und ' + n + ' Raube: Ruf ' + T.a.ruf + '; erreicht ' + SOLL.dinge.map(d => d[0] + ' (' + d[1] + ') an Tag ' + (erreicht[d[0]] ?? '–')).join(', ');
  pruef(PRUEF[7], !f.length, langlauf + fehlerAus(f));
}

const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-aufstieg-mutationen.cjs'))) {
  const MU = require('./k3-aufstieg-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aufstieg-mut-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-aufstieg-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/aufstieg-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
