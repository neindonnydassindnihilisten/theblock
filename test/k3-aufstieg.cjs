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
const PRUEF = ['R1 Grundlagen', 'R2 Ladenüberfall', 'R3 Schutzgeld', 'R4 Raub an Passanten', 'R5 Ruf aus späteren Paketen', 'R6 Größere Dinger', 'R7 Unberührt', 'R8 Langlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { ueberfall: 2, laden_tage: 7, schutz: 2, raub: 1, raub_tag_max: 3, quellen: { taxi_fahrt: 1, kurier: 1, ticken: 1, auftrag: 3 }, heist: 10,
  dinge: [['juwelier', 12, null], ['transporter', 35, 'juwelier'], ['bank', 70, 'transporter']] };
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
  if (o.mitKern !== false) { a = new AU.Aufstieg({ betriebe: b, npc2: n2, regeln: o.regeln }); W.melde_an('aufstieg', 'folgen', a); a.verbinde(W); }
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
