// THE BLOCK – Prüfung Geld (Gamedesign-Lauf 25.11.2026, Auftrag 2026-11-25-1135-gamedesign; Bauzettel docs/plan/bauzettel-geld-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60). Läuft auf denselben Daten wie die Probe-Spieldatei: art/karte3/geld-orte.json (F58).
// Jede Prüfung misst unabhängig vom Kern (Stände vorher/nachher, eigene Summen) und hat eine Gegenprobe, die anschlagen muss (F56).
// Aufruf: node test/k3-geld.cjs [--kurz]      Rückgabewert 0 nur, wenn alle Prüfungen und alle Gegenproben stimmen.
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const ORTE = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
const GEHWEGE = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/gehwege.json'), 'utf8'));
const LAEDEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/stadt-haeuser/laeden.json'), 'utf8')).laeden;
const KURZ = process.argv.includes('--kurz');
const PRUEF = ['G1 Summe', 'G2 nie negativ', 'G3 schwarz nur über Waschen sauber', 'G4 nur sauber, wo verlangt', 'G5 Quellen und Senken benannt', 'G6 Verlust', 'G7 Automat', 'G8 Monatstakt', 'G9 Anzeige', 'G10 Gleichlauf', 'G11 Daten des Spiels', 'G12 Langlauf'];
let G3;
try { G3 = require(path.join(ROOT, 'src/k3/geld.js')); } catch (e) {
  console.log('Ausgangswert: src/k3/geld.js fehlt (' + e.message.split('\n')[0] + ')');
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – fehlt');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen, Gegenproben 0 – Kern fehlt'); process.exit(1);
}
const { Geld, pf } = G3;
const erg = []; const gp = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok, beleg }); console.log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
function gegen(name, schlaegt_an, beleg) { gp.push({ name, ok: !!schlaegt_an }); console.log((schlaegt_an ? '  ✔ Gegenprobe ' : '  ✗ Gegenprobe NICHT ERKANNT ') + name + ' – ' + beleg); }

// eine frische Welt mit Geld; Uhr im Schnelllauf (tempo: Spielsekunden je echter Sekunde), Spieler am Start
function welt(o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 8 * 3600, tempo: o.tempo ?? K3.SPIELSEK_JE_SEK } });
  const g = new Geld({ orte: ORTE, regeln: o.regeln, gegenprobe: o.gegenprobe });
  W.melde_an('geld', 'folgen', g); g.verbinde(W);
  return { W, g };
}
const stand = (g, id) => { const t = g.stand(id); return { s: t.s, w: t.w }; };
const summeAlle = g => { let s = 0, w = 0; for (const t of g.toepfe()) { s += t.s; w += t.w; } return { s, w }; };
// unabhängige Bilanz: was der Test selbst geschöpft, vernichtet und gewaschen hat, gegen den Stand aller Töpfe
function bilanzOk(g, buch) { const a = summeAlle(g); return a.s === buch.s && a.w === buch.w; }
const AUT = id => ORTE.automaten.find(a => a.id === id);
const eigen = ORTE.automaten.find(a => a.eigene && a.schalter), fremd = ORTE.automaten.find(a => !a.eigene);
function hin(W, o) { W.spieler = { x: o.x, y: o.y, blick: 0 }; }

console.log('=== Prüfung Geld (test/k3-geld.cjs) ===');
console.log('Daten: art/karte3/geld-orte.json – %d Automaten, %d Verstecke', ORTE.automaten.length, ORTE.verstecke.length);

// ---------- G1, G2, G3, G5: Buchungen, Quellen, Senken, Waschen ----------
{
  const { g } = welt(); const buch = summeAlle(g);           // Startgeld ist schon geschöpft (Quelle „start“)
  const st = stand(g, 'sp:bar');
  let ok1 = st.s === pf(50) && st.w === 0;
  g.topf('npc:test', 'npc', 'test');
  ok1 = ok1 && g.schoepfe('sp:bar', pf(500), 'w', 'entwickler'); buch.w += pf(500);
  ok1 = ok1 && g.schoepfe('sp:bar', pf(200), 's', 'entwickler'); buch.s += pf(200);
  ok1 = ok1 && g.buche('sp:bar', 'npc:test', pf(120), 'test', { wie: 'schwarz_zuerst' });
  const n1 = stand(g, 'npc:test'); ok1 = ok1 && n1.w === pf(120) && n1.s === 0;
  ok1 = ok1 && g.buche('sp:bar', 'npc:test', pf(450), 'test', { wie: 'schwarz_zuerst' });       // 380 schwarz + 70 sauber
  const n2 = stand(g, 'npc:test'); ok1 = ok1 && n2.w === pf(500) && n2.s === pf(70);
  ok1 = ok1 && g.vernichte('npc:test', pf(10), 'tod', { wie: 'nur_sauber' }); buch.s -= pf(10);
  pruef('G1 Summe', ok1 && bilanzOk(g, buch) && Object.values(g.pruefe()).every(v => v === 0), 'Bilanz Test = Töpfe (' + JSON.stringify(summeAlle(g)) + '), pruefe() ' + JSON.stringify(g.pruefe()));
  // G2: ungedeckt abgewiesen, nichts verändert
  const vor = summeAlle(g), ab0 = g.z.abgewiesen;
  const r1 = g.buche('sp:bar', 'npc:test', pf(100000), 'test'); const r2 = g.vernichte('sp:bar', pf(100000), 'tod');
  const r3 = g.buche('npc:test', 'sp:bar', pf(1), 'test', { wie: 'nur_schwarz' }) && g.buche('sp:bar', 'npc:test', -5, 'test');
  const nachher = summeAlle(g); let neg = 0; for (const t of g.toepfe()) if (t.s < 0 || t.w < 0) neg++;
  pruef('G2 nie negativ', !r1 && !r2 && !r3 && vor.s === nachher.s + 0 && g.z.abgewiesen >= ab0 + 3 && neg === 0 && g.pruefe().negativ === 0, 'ungedeckt/negativ abgewiesen: ' + (g.z.abgewiesen - ab0) + ', negative Töpfe ' + neg);
  // G3: schwarz → sauber nur über wasche mit angemeldetem Betrieb
  const b0 = stand(g, 'npc:test');
  const ohne = g.wasche('npc:test', 'npc:test', pf(100), 'kein-betrieb');
  g.betrieb_an('waschsalon-test');
  const mit = g.wasche('npc:test', 'npc:test', pf(100), 'waschsalon-test');
  const b1 = stand(g, 'npc:test'); if (mit) { buch.w -= pf(100); buch.s += pf(100); }   // Waschen verschiebt zwischen den Sorten (eigene Bilanz des Tests)
  const kein_weg = !g.buche('npc:test', 'sp:bar', pf(10), 'test', { wie: 'umwidmen' });           // es gibt keinen anderen Weg
  const p3 = g.pruefe();
  pruef('G3 schwarz nur über Waschen sauber', !ohne && mit && kein_weg && b1.w === b0.w - pf(100) && b1.s === b0.s + pf(100) && p3.sauber_ohne_quelle === 0 && p3.schwarz_abweichung === 0 && g.z.gewaschen === pf(100), 'ohne Betrieb abgewiesen, mit Betrieb 100 DM gewaschen, „umwidmen“ abgewiesen, pruefe ' + JSON.stringify(p3));
  // G5
  const q0 = g.z.unbekannt;
  const u1 = g.schoepfe('sp:bar', pf(1000), 's', 'toeten'); const u2 = g.schoepfe('sp:bar', pf(1000), 's', 'stunt'); const u3 = g.vernichte('sp:bar', pf(1), 'irgendwo');
  pruef('G5 Quellen und Senken benannt', !u1 && !u2 && !u3 && g.z.unbekannt === q0 + 3 && !G3.QUELLEN.includes('toeten') && bilanzOk(g, buch), 'unbekannt abgewiesen: ' + (g.z.unbekannt - q0) + ' (Quellen: ' + G3.QUELLEN.join(', ') + ' · Senken: ' + G3.SENKEN.join(', ') + ')');
  // Gegenproben G1, G2, G3: am Kern vorbei verändern – pruefe() muss es sehen
  const t = g.stand('npc:test'); t.w += 100;
  gegen('G1 (Schwarzgeld am Kern vorbei dazu)', g.pruefe().schwarz_abweichung !== 0 && !bilanzOk(g, buch), JSON.stringify(g.pruefe())); t.w -= 100;
  t.s = -1; gegen('G2 (Topf direkt auf −1 Pf)', g.pruefe().negativ === 1, 'negativ ' + g.pruefe().negativ); t.s = b1.s;
  t.w -= 100; t.s += 100; gegen('G3 (schwarz → sauber am Kern vorbei)', g.pruefe().sauber_ohne_quelle === 100 && g.pruefe().schwarz_abweichung === -100, JSON.stringify(g.pruefe())); t.w += 100; t.s -= 100;
  gegen('G5 (Prüfung zählt wirklich)', Object.values(g.pruefe()).every(v => v === 0), 'nach dem Zurücksetzen wieder 0: ' + JSON.stringify(g.pruefe()));
}

// ---------- G4: nur sauber, wo verlangt ----------
{
  function fall(gegenprobe) {
    const { W, g } = welt({ gegenprobe }); g.vernichte('sp:bar', pf(50), 'tod');       // Startgeld weg, dann nur schwarz
    g.schoepfe('sp:bar', pf(5000), 'w', 'entwickler'); g.topf('kasse:autohaendler', 'kasse', 'autohaendler');
    const vor = stand(g, 'sp:bar');
    const kauf = g.bezahle('kasse:autohaendler', pf(1400), { nurSauber: true, grund: 'auto' });
    const nach = stand(g, 'sp:bar');
    W.uhr.stelle(10); hin(W, eigen); const ein = g.einzahlen(eigen.id, pf(100));
    const k = stand(g, 'sp:konto');
    return { verletzt: nach.w < vor.w || k.w > 0 || k.s > 0, kauf, ein: ein.ok, k };
  }
  const a = fall(null);
  pruef('G4 nur sauber, wo verlangt', !a.kauf && !a.ein && !a.verletzt, 'Auto mit Schwarzgeld abgewiesen, schwarzes Bargeld nicht einzahlbar, Konto ' + JSON.stringify(a.k));
  const b = fall('nurSauber');
  gegen('G4 (Regel „nur sauber“ ausgeschaltet)', b.verletzt, 'unabhängige Messung sieht Schwarzgeld im Kauf/Konto: ' + JSON.stringify(b.k));
  // dazu: normaler Kauf nimmt schwarz zuerst
  const { g } = welt(); g.schoepfe('sp:bar', pf(10), 'w', 'entwickler'); g.topf('kasse:kiosk', 'kasse', 'kiosk');
  g.bezahle('kasse:kiosk', pf(15), { grund: 'kippen' }); const s = stand(g, 'sp:bar'), k = stand(g, 'kasse:kiosk');
  pruef('G4b normaler Kauf: schwarz zuerst', s.w === 0 && s.s === pf(45) && k.w === pf(10) && k.s === pf(5), 'bar ' + JSON.stringify(s) + ', Kasse ' + JSON.stringify(k));
}

// ---------- G6: Verlust (Tod, Überfall) ----------
{
  function fall(gegenprobe) {
    const { W, g } = welt({ gegenprobe }); W.uhr.stelle(10);
    g.schoepfe('sp:bar', pf(3000), 'w', 'entwickler'); g.schoepfe('sp:bar', pf(2000), 's', 'entwickler');
    hin(W, eigen); g.einzahlen(eigen.id, pf(1000));
    const v = ORTE.verstecke[0]; hin(W, v); g.ins_versteck(v.id, pf(1500));
    const vor = { k: stand(g, 'sp:konto'), v: stand(g, 'sp:versteck:' + v.id), b: stand(g, 'sp:bar') };
    g.topf('npc:raeuber', 'npc', 'raeuber');
    g.verliere_bar('ueberfall', 'npc:raeuber');
    const r = stand(g, 'npc:raeuber'), b1 = stand(g, 'sp:bar');
    g.schoepfe('sp:bar', pf(300), 's', 'entwickler'); const ev0 = g.z.ereignis_verloren;
    g.verliere_bar('tod');
    const nach = { k: stand(g, 'sp:konto'), v: stand(g, 'sp:versteck:' + v.id), b: stand(g, 'sp:bar') };
    W.schritt();                                                                  // Ereignisse wirken in der nächsten Runde
    return { ok: r.s === vor.b.s && r.w === vor.b.w && b1.s === 0 && b1.w === 0 && nach.b.s === 0 && nach.b.w === 0 && nach.k.s === vor.k.s && nach.v.s === vor.v.s && nach.v.w === vor.v.w,
             beleg: 'Räuber bekam ' + JSON.stringify(r) + ' (Bargeld vorher ' + JSON.stringify(vor.b) + '), Konto ' + JSON.stringify(nach.k) + ', Versteck ' + JSON.stringify(nach.v) + ', Ereignisse geld_verloren ' + (W.ereignisse.zaehler.geld_verloren || 0),
             ev: (W.ereignisse.zaehler.geld_verloren || 0), p: g.pruefe() };
  }
  const a = fall(null);
  pruef('G6 Verlust', a.ok && a.ev === 1 && Object.values(a.p).every(v => v === 0), a.beleg);
  const b = fall('verlust');
  gegen('G6 (Tod nimmt auch das Versteck)', !b.ok, b.beleg);
}

// ---------- G7: Automat ----------
{
  const { W, g } = welt(); W.uhr.stelle(10); g.schoepfe('sp:bar', pf(5000), 's', 'entwickler');
  hin(W, eigen); const e1 = g.einzahlen(eigen.id, pf(4000));
  const weg = { x: eigen.x + 10, y: eigen.y }; hin(W, weg); const f1 = g.abheben(eigen.id, pf(100));
  hin(W, eigen);
  const f2 = g.abheben(eigen.id, pf(15));
  const k0 = stand(g, 'sp:konto').s;
  const o1 = g.abheben(eigen.id, pf(600)), o2 = g.abheben(eigen.id, pf(400));
  const f3 = g.abheben(eigen.id, pf(10));                                         // über der Tagesgrenze
  const k1 = stand(g, 'sp:konto').s;
  hin(W, fremd); W.laufe(86400);                                                   // nächster Tag
  const o3 = g.abheben(fremd.id, pf(100)); const k2 = stand(g, 'sp:konto').s;
  const voll = g.abheben(fremd.id, pf(10000));
  const ok = e1.ok && !f1.ok && f1.grund === 'zu_weit' && !f2.ok && f2.grund === 'stueckelung' && o1.ok && o2.ok && !f3.ok && f3.grund === 'tagesgrenze' &&
             k0 - k1 === pf(1000) && o3.ok && k1 - k2 === pf(104) && !voll.ok && Object.values(g.pruefe()).every(v => v === 0);
  pruef('G7 Automat', ok, 'zu weit, 15 DM, über 1 000 DM am Tag abgewiesen; eigene Bank frei (−1 000), fremd 100 + 4 DM Gebühr (−' + (k1 - k2) / 100 + ' DM); ungedeckt: ' + voll.grund);
  // Schalter: nur Mo–Fr 8:30–16:00 (Do bis 18:00), nur eigene Bank; > 20 000 DM → Ausweis-Ereignis
  const { W: W2, g: g2 } = welt(); g2.schoepfe('sp:bar', pf(30000), 's', 'entwickler'); hin(W2, eigen);
  W2.uhr.stelle(17); const z1 = g2.einzahlen(eigen.id, pf(100));                   // Montag 17 Uhr: zu
  W2.uhr.t += 3 * 86400; W2.uhr.stelle(17, 30); const z2 = g2.einzahlen(eigen.id, pf(100));   // Donnerstag 17:30: offen
  hin(W2, fremd); const z3 = g2.einzahlen(fremd.id, pf(100));
  hin(W2, eigen); const z4 = g2.einzahlen(eigen.id, pf(25000)); W2.schritt();
  const aus = W2.ereignisse.zaehler.geld_einzahlung_ausweis || 0;
  pruef('G7b Schalter', !z1.ok && z1.grund === 'geschlossen' && z2.ok && !z3.ok && z3.grund === 'kein_schalter' && z4.ok && aus === 1, 'Mo 17:00 zu, Do 17:30 offen, fremde Bank ohne Schalter, 25 000 DM → Ausweis-Ereignis ' + aus);
  const { W: W3, g: g3 } = welt({ gegenprobe: 'tagesgrenze' }); W3.uhr.stelle(10); g3.schoepfe('sp:bar', pf(5000), 's', 'entwickler'); hin(W3, eigen); g3.einzahlen(eigen.id, pf(4000));
  const a1 = g3.abheben(eigen.id, pf(1000)), a2 = g3.abheben(eigen.id, pf(500));
  gegen('G7 (Tagesgrenze ausgeschaltet)', a1.ok && a2.ok, 'zweite Abhebung am selben Tag ging durch: ' + a2.ok);
}

// ---------- G8: Monatstakt (Schnelllauf: 1 Runde = 1 Spielstunde) ----------
function monatslauf(tage, regeln) {
  const { W, g } = welt({ tempo: 3600 * 30, regeln });
  W.uhr.stelle(10); hin(W, eigen); g.einzahlen(eigen.id, pf(50));
  const k0 = stand(g, 'sp:konto').s; const n = W.laufe(tage * 86400);
  return { W, g, k0, k1: stand(g, 'sp:konto').s, n, geb: g.z.kontofuehrung };
}
{
  const a = monatslauf(90), b = monatslauf(360);
  // 50 DM eingezahlt; 12 × 6 = 72 DM → ab Monat 9 Rückstand
  const okA = a.geb === 3 && a.k0 - a.k1 === pf(18);
  const okB = b.geb === 12 && b.k1 === 0 && b.g.rueckstand('sp:konto') === pf(72 - 50) && Object.values(b.g.pruefe()).every(v => v === 0);
  pruef('G8 Monatstakt', okA && okB, '90 Tage: ' + a.geb + ' Abbuchungen (−' + (a.k0 - a.k1) / 100 + ' DM, ' + a.n + ' Runden); 360 Tage: ' + b.geb + ', Konto ' + b.k1 / 100 + ' DM, Rückstand ' + b.g.rueckstand('sp:konto') / 100 + ' DM');
  // Rückstand wird bei der nächsten Einzahlung beglichen
  const W = b.W, g = b.g; W.uhr.t = Math.ceil(W.uhr.t / 86400 / 7) * 7 * 86400; W.uhr.stelle(10); hin(W, eigen);   // Montag 10 Uhr
  g.schoepfe('sp:bar', pf(100), 's', 'entwickler'); g.einzahlen(eigen.id, pf(100));
  pruef('G8b Rückstand beglichen', g.rueckstand('sp:konto') === 0 && stand(g, 'sp:konto').s === pf(100 - 22), 'Konto nach Einzahlung ' + stand(g, 'sp:konto').s / 100 + ' DM, Rückstand ' + g.rueckstand('sp:konto'));
  const c = monatslauf(360, { monat_tage: 25 });
  gegen('G8 (Monat falsch gesetzt: 25 Tage)', c.geb !== 12, c.geb + ' Abbuchungen statt 12');
}

// ---------- G9: Anzeige ----------
{
  const { W, g } = welt(); W.uhr.stelle(10); const m0 = g.meldungen.length;
  g.topf('npc:x', 'npc', 'x'); g.schoepfe('npc:x', pf(100), 'w', 'entwickler');                 // fremder Topf: keine Meldung
  const m1 = g.meldungen.length;
  g.schoepfe('sp:bar', pf(500), 's', 'entwickler'); const m2 = g.meldungen.length;
  hin(W, fremd); g.schoepfe('sp:konto', pf(500), 's', 'entwickler');
  const m3 = g.meldungen.length; g.abheben(fremd.id, pf(100)); const neu = g.meldungen.slice(m3);
  const okInhalt = neu.length === 2 && neu.some(x => x.topf === 'sp:konto' && x.delta === -pf(104)) && neu.some(x => x.topf === 'sp:bar' && x.delta === pf(100));
  pruef('G9 Anzeige', m1 === m0 && m2 === m1 + 1 && okInhalt, 'fremder Topf 0 Meldungen, Geld dazu 1, Abheben mit Gebühr genau 2 (' + neu.map(x => x.topf + ' ' + x.delta / 100).join(', ') + ')');
  const { W: W2, g: g2 } = welt({ gegenprobe: 'anzeige' }); W2.uhr.stelle(10); hin(W2, fremd); g2.schoepfe('sp:konto', pf(500), 's', 'entwickler');
  const a0 = g2.meldungen.length; g2.abheben(fremd.id, pf(100));
  gegen('G9 (je Buchung statt je Handlung gemeldet)', g2.meldungen.length - a0 !== 2, (g2.meldungen.length - a0) + ' Meldungen statt 2');
}

// ---------- G10, G12: Langlauf mit Zufallshandlungen, Gleichlauf ----------
function langlauf(saat, handlungen, monate) {
  const { W, g } = welt({ saat, tempo: 3600 * 30 });                       // eine Runde = eine Spielstunde
  const Z = new K3.Zufall(saat).strang('test-geld'); g.topf('npc:raeuber', 'npc', 'raeuber'); g.betrieb_an('waschsalon-test'); g.topf('kasse:kiosk', 'kasse', 'kiosk');
  const buch = summeAlle(g); let fehler = 0, erste = null; const stunden = monate * 30 * 24, je = handlungen / stunden;
  let rest = 0, n = 0;
  for (let h = 0; h < stunden; h++) {
    W.schritt(); rest += je;
    while (rest >= 1) {
      rest -= 1; n++; const a = Z.ganz(10), betrag = pf(10 * (1 + Z.ganz(50)));
      const ort = Z.wahl(ORTE.automaten), v = Z.wahl(ORTE.verstecke);
      if (a === 0) { const so = Z.zahl() < 0.5 ? 's' : 'w'; if (g.schoepfe('sp:bar', betrag, so, 'entwickler')) buch[so] += betrag; }
      else if (a === 1) { hin(W, ort); g.abheben(ort.id, betrag); }
      else if (a === 2) { hin(W, ort); g.einzahlen(ort.id, betrag); }
      else if (a === 3) { hin(W, v); g.ins_versteck(v.id, betrag); }
      else if (a === 4) { hin(W, v); g.aus_versteck(v.id, betrag); }
      else if (a === 5) g.bezahle('kasse:kiosk', betrag, { grund: 'test' });
      else if (a === 6) g.bezahle('kasse:kiosk', betrag, { nurSauber: true, grund: 'test' });
      else if (a === 7 && Z.zahl() < 0.05) { const b = stand(g, 'sp:bar'); g.verliere_bar('tod'); buch.s -= b.s; buch.w -= b.w; }
      else if (a === 8 && Z.zahl() < 0.05) g.verliere_bar('ueberfall', 'npc:raeuber');
      else if (a === 9) { const w0 = stand(g, 'kasse:kiosk').w; const m = Math.min(betrag, w0); if (g.wasche('kasse:kiosk', 'kasse:kiosk', m, 'waschsalon-test')) { buch.w -= m; buch.s += m; } }
      // nach jeder Handlung: Kontoführung ist eine Senke (Bank), Gebühren bleiben als Topf der Bank → Bilanz bleibt gleich
      const p = g.pruefe(); if (!bilanzOk(g, buch) || Object.values(p).some(v => v !== 0)) { fehler++; if (!erste) erste = { n, a, p, sum: summeAlle(g), buch: { ...buch } }; }
    }
  }
  return { W, g, n, fehler, erste, summe: W.pruefsumme() };
}
{
  const HL = KURZ ? 3000 : 20000, MON = KURZ ? 3 : 12;
  const t0 = Date.now(); const a = langlauf(7, HL, MON); const ms = Date.now() - t0;
  const geb = a.g.z.kontofuehrung;
  pruef('G12 Langlauf', a.fehler === 0 && a.n >= HL * 0.99 && geb === MON, a.n + ' Handlungen über ' + MON + ' Spielmonate, Fehler nach Handlung: ' + a.fehler + (a.erste ? ' (erste: ' + JSON.stringify(a.erste) + ')' : '') + ', Kontoführungen ' + geb + ', abgewiesen ' + a.g.z.abgewiesen + ', ' + ms + ' ms');
  const b = langlauf(7, HL, MON), c = langlauf(8, HL, MON);
  pruef('G10 Gleichlauf', a.summe === b.summe && a.summe !== c.summe, 'Saat 7: ' + a.summe + ' / ' + b.summe + ' · Saat 8: ' + c.summe);
  gegen('G10 (Prüfsumme sieht den Geldstand)', (() => { const t = b.g.stand('sp:konto'); t.s += 1; const x = b.W.pruefsumme(); t.s -= 1; return x !== b.summe; })(), '1 Pf mehr auf dem Konto ändert die Prüfsumme');
  // Probelauf im Kern (gleicher Code in Node und Browser): seine Prüfsumme liest der Ladetest der Probe-Spieldatei (F58)
  const pl = G3.probelauf(K3, ORTE, 7), pl2 = G3.probelauf(K3, ORTE, 7);
  pruef('G10b Probelauf im Kern', pl.summe === pl2.summe && pl.fehler === 0, 'Prüfsumme ' + pl.summe + ', ' + pl.handlungen + ' Handlungen, Fehler ' + pl.fehler);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/geld-probelauf.json'), JSON.stringify({ saat: 7, summe: pl.summe, handlungen: pl.handlungen, automaten: ORTE.automaten.length }) + '\n');
  // Kennzahlen des Langlaufs (für die Feinabstimmung später)
  const L = a; const toepfe = {}; for (const t of L.g.toepfe()) toepfe[t.id] = (t.s + t.w) / 100;
  console.log('  Kennzahlen Langlauf: ' + JSON.stringify(toepfe) + ' · Meldungen ' + L.g.z.meldungen + ' · Ereignisse ' + JSON.stringify(L.W.ereignisse.zaehler));
}

// ---------- G11: Daten des Spiels ----------
{
  const T = GEHWEGE.tueren, P = GEHWEGE.punkte, fehl = [];
  for (const a of ORTE.automaten) {
    const l = LAEDEN.find(x => x.id === a.laden); if (!l || !['bank', 'post'].includes(l.art)) fehl.push(a.id + ': Laden fehlt oder ist keine Bank/Post');
    if (!(a.haus in T)) { fehl.push(a.id + ': Haus ohne Tür'); continue; }
    const q = P[T[a.haus]], d = Math.hypot(q[0] - a.x, q[1] - a.y); if (d > 3) fehl.push(a.id + ': ' + d.toFixed(1) + ' m von der Tür');
  }
  const banken = LAEDEN.filter(l => ['bank', 'post'].includes(l.art) && !l.leer).length;
  const { W } = welt(); const pl = [...W.plaetze.p.values()].filter(q => q.art === 'geldautomat');
  const naechst = W.plaetze.naechste('geldautomat', eigen.x, eigen.y)[0];
  pruef('G11 Daten des Spiels', !fehl.length && banken === ORTE.automaten.length && pl.length === ORTE.automaten.length && naechst && naechst[1] === eigen.id && ORTE.verstecke.length === 2,
        ORTE.automaten.length + ' Automaten = ' + banken + ' Banken/Post, je ≤ 3 m von der Tür; ' + pl.length + ' Plätze „geldautomat“ im Fundament' + (fehl.length ? '; FEHLER ' + fehl.join(' · ') : ''));
  const falsch = JSON.parse(JSON.stringify(ORTE)); falsch.automaten[0].x += 20;
  const q = P[T[falsch.automaten[0].haus]]; gegen('G11 (Automat 20 m neben die Tür gelegt)', Math.hypot(q[0] - falsch.automaten[0].x, q[1] - falsch.automaten[0].y) > 3, 'Abstand ' + Math.hypot(q[0] - falsch.automaten[0].x, q[1] - falsch.automaten[0].y).toFixed(1) + ' m');
}

const okP = erg.filter(e => e.ok).length, okG = gp.filter(e => e.ok).length;
console.log('ERGEBNIS: %d von %d Prüfungen, Gegenproben %d von %d', okP, erg.length, okG, gp.length);
process.exit(okP === erg.length && okG === gp.length ? 0 : 1);
