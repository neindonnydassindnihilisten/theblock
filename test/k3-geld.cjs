// THE BLOCK – Prüfung Geld, Fassung 2 (Gamedesign-Lauf 25.11.2026, Auftrag 2026-11-25-1135-gamedesign; Bauzettel docs/plan/bauzettel-geld-gd.md, Abschnitt 5).
// Fassung 1 vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/geld-ausgangswert.txt). Fassung 2 nach dem zweiten Prüfer (25.11.):
// 9 von 12 eingebauten Fehlern waren durchgerutscht → jede Regel hat jetzt eigene Grenzfälle, und die Gegenproben sind ECHTE FEHLER IM KERN:
// der Test baut verfälschte Kopien von src/k3/geld.js (MUTATIONEN unten) und lässt sich selbst darauf laufen – jede muss mindestens eine Prüfung rot machen (F56).
// Läuft auf denselben Daten wie die Probe-Spieldatei: art/karte3/geld-orte.json, Türen aus haeuser.json (F58).
// Aufruf: node test/k3-geld.cjs [--kurz]      intern: --kern <datei> --mutation (ohne Gegenproben und ohne Schreiben)
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const ORTE = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
const LAEDEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/stadt-haeuser/laeden.json'), 'utf8')).laeden;
const HAEUSER = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/stadt-haeuser/haeuser.json'), 'utf8')).koerper;
const A_ = process.argv; const KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/geld.js');
const PRUEF = ['G1 Summe', 'G2 nie negativ', 'G3 schwarz nur über Waschen sauber', 'G4 nur sauber, wo verlangt', 'G5 Quellen und Senken benannt', 'G6 Verlust', 'G7 Automat', 'G7b Schalter', 'G8 Monatstakt', 'G9 Anzeige', 'G10 Gleichlauf', 'G11 Daten des Spiels', 'G12 Langlauf'];
let G3;
try { G3 = require(KERN); } catch (e) {
  console.log('Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')');
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – fehlt');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen, Gegenproben 0 – Kern fehlt'); process.exit(1);
}
const { Geld, pf } = G3;
const erg = []; const gp = [];
const log = MUT ? () => {} : console.log;
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok, beleg }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
function gegen(name, schlaegt_an, beleg) { gp.push({ name, ok: !!schlaegt_an }); log((schlaegt_an ? '  ✔ Gegenprobe ' : '  ✗ Gegenprobe NICHT ERKANNT ') + name + ' – ' + beleg); }
const null0 = p => Object.values(p).every(v => v === 0);

function welt(o = {}) {                                     // frische Welt mit Geld; tempo: Spielsekunden je echter Sekunde
  const W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 8 * 3600, tempo: o.tempo ?? K3.SPIELSEK_JE_SEK } });
  const g = new Geld({ orte: ORTE, regeln: o.regeln }); W.melde_an('geld', 'folgen', g); g.verbinde(W);
  return { W, g };
}
const stand = (g, id) => { const t = g.stand(id); return { s: t.s, w: t.w }; };
const summeAlle = g => { let s = 0, w = 0; for (const t of g.toepfe()) { s += t.s; w += t.w; } return { s, w }; };
function bilanzOk(g, buch) { const a = summeAlle(g); return a.s === buch.s && a.w === buch.w; }   // eigene Bilanz des Tests gegen alle Töpfe
const eigen = ORTE.automaten.find(a => a.eigene && a.schalter), fremd = ORTE.automaten.find(a => !a.eigene && a.art === 'bank');
const hin = (W, o, dx = 0) => { W.spieler = { x: o.x + dx, y: o.y, blick: 0 }; };
const zeit = (W, wtag, h, m = 0) => { W.uhr.t = (Math.floor(W.uhr.t / 86400 / 7) + 1) * 7 * 86400 + wtag * 86400 + h * 3600 + m * 60; };   // nächste Woche, Wochentag 0 = Montag

log('=== Prüfung Geld (test/k3-geld.cjs, Fassung 2) ===');
log('Daten: art/karte3/geld-orte.json – %d Automaten, %d Verstecke', ORTE.automaten.length, ORTE.verstecke.length);

// ---------- G1, G2, G3, G5 ----------
{
  const { g } = welt(); const buch = summeAlle(g);
  let ok1 = stand(g, 'sp:bar').s === pf(50) && stand(g, 'sp:bar').w === 0;
  g.topf('npc:test', 'npc', 'test');
  ok1 = ok1 && g.schoepfe('sp:bar', pf(500), 'w', 'entwickler'); buch.w += pf(500);
  ok1 = ok1 && g.schoepfe('sp:bar', pf(200), 's', 'entwickler'); buch.s += pf(200);
  ok1 = ok1 && g.buche('sp:bar', 'npc:test', pf(120), 'test', { wie: 'schwarz_zuerst' });
  const n1 = stand(g, 'npc:test'); ok1 = ok1 && n1.w === pf(120) && n1.s === 0;
  ok1 = ok1 && g.buche('sp:bar', 'npc:test', pf(450), 'test', { wie: 'schwarz_zuerst' });
  const n2 = stand(g, 'npc:test'); ok1 = ok1 && n2.w === pf(500) && n2.s === pf(70);
  ok1 = ok1 && g.vernichte('npc:test', pf(10), 'tod', { wie: 'nur_sauber' }); buch.s -= pf(10);
  pruef('G1 Summe', ok1 && bilanzOk(g, buch) && null0(g.pruefe()), 'Bilanz Test = Töpfe ' + JSON.stringify(summeAlle(g)) + ', pruefe ' + JSON.stringify(g.pruefe()));
  const vor = summeAlle(g), ab0 = g.z.abgewiesen;
  const r1 = g.buche('sp:bar', 'npc:test', pf(100000), 'test'), r2 = g.vernichte('sp:bar', pf(100000), 'tod'), r3 = g.buche('sp:bar', 'npc:test', -5, 'test'), r4 = g.buche('sp:bar', 'npc:test', 0.5, 'test');
  let neg = 0; for (const t of g.toepfe()) if (t.s < 0 || t.w < 0) neg++;
  const nach = summeAlle(g);
  pruef('G2 nie negativ', !r1 && !r2 && !r3 && !r4 && vor.s === nach.s && vor.w === nach.w && g.z.abgewiesen === ab0 + 4 && neg === 0 && g.pruefe().negativ === 0, 'ungedeckt, negativ, Bruchteil abgewiesen: ' + (g.z.abgewiesen - ab0) + ', negative Töpfe ' + neg);
  // G3: schwarz → sauber nur über wasche in der Kasse eines angemeldeten Betriebs, nur gedeckt; Konto nimmt nie Schwarzgeld
  const ohne = g.wasche('kein-betrieb', pf(100));
  g.betrieb_an('waschsalon'); g.buche('npc:test', 'kasse:waschsalon', pf(300), 'test', { wie: 'nur_schwarz' });
  const k0 = stand(g, 'kasse:waschsalon');
  const zuviel = g.wasche('waschsalon', pf(301));
  const mit = g.wasche('waschsalon', pf(100)); if (mit) { buch.w -= pf(100); buch.s += pf(100); }
  const k1 = stand(g, 'kasse:waschsalon');
  const umw = g.buche('npc:test', 'sp:bar', pf(10), 'test', { wie: 'umwidmen' });
  const kw1 = g.buche('npc:test', 'sp:konto', pf(10), 'test', { wie: 'nur_schwarz' });
  const kw2 = g.schoepfe('sp:konto', pf(10), 'w', 'entwickler');
  g.topf('kasse:fremd', 'kasse', 'fremd'); g.buche('npc:test', 'kasse:fremd', pf(50), 'test', { wie: 'nur_schwarz' }); const fremdW = g.wasche('fremd', pf(10));   // Kasse da, aber kein angemeldeter Betrieb
  g.topf('npc:schwarz', 'npc', 'schwarz'); g.buche('npc:test', 'npc:schwarz', pf(50), 'test', { wie: 'nur_schwarz' });
  const kw3 = g.buche('npc:schwarz', 'sp:konto', pf(10), 'test');                                  // nur Schwarzgeld da, Standard „schwarz zuerst“ → abgewiesen
  const kw4 = g.buche('npc:test', 'sp:konto', pf(10), 'test');                                     // beides da → nur sauber aufs Konto
  const p3 = g.pruefe();
  pruef('G3 schwarz nur über Waschen sauber', !ohne && !zuviel && mit && !umw && !kw1 && !kw2 && !fremdW && !kw3 && kw4 && k1.w === k0.w - pf(100) && k1.s === k0.s + pf(100) && stand(g, 'sp:konto').w === 0 && null0(p3) && bilanzOk(g, buch),
        'ohne Betrieb, fremde Kasse, über den Bestand, „umwidmen“, Schwarzgeld aufs Konto (buche nur_schwarz/Standard, schoepfe) abgewiesen; gemischt → nur sauber aufs Konto; 100 DM gewaschen; pruefe ' + JSON.stringify(p3));
  const q0 = g.z.unbekannt;
  const u1 = g.schoepfe('sp:bar', pf(1000), 's', 'toeten'), u2 = g.schoepfe('sp:bar', pf(1000), 's', 'stunt'), u3 = g.vernichte('sp:bar', pf(1), 'irgendwo');
  pruef('G5 Quellen und Senken benannt', !u1 && !u2 && !u3 && g.z.unbekannt === q0 + 3 && !G3.QUELLEN.some(q => /toet|stunt|drift|sprung|serie/.test(q)) && bilanzOk(g, buch), 'unbekannt abgewiesen: ' + (g.z.unbekannt - q0) + ' (Quellen: ' + G3.QUELLEN.join(', ') + ' · Senken: ' + G3.SENKEN.join(', ') + ')');
  if (!MUT) {                                               // am Kern vorbei verändert: pruefe() muss es sehen
    const t = g.stand('npc:test'); t.w += 100; gegen('pruefe: Schwarzgeld am Kern vorbei', g.pruefe().schwarz_abweichung === 100, JSON.stringify(g.pruefe())); t.w -= 100;
    const s0 = t.s; t.s = -1; gegen('pruefe: Topf auf −1 Pf', g.pruefe().negativ === 1, 'negativ ' + g.pruefe().negativ); t.s = s0;
    t.w -= 100; t.s += 100; gegen('pruefe: schwarz → sauber am Kern vorbei', g.pruefe().sauber_ohne_quelle === 100 && g.pruefe().schwarz_abweichung === -100, JSON.stringify(g.pruefe())); t.w += 100; t.s -= 100;
    const K = g.stand('sp:konto'); K.w += 1; K.s -= 1; gegen('pruefe: Schwarzgeld auf dem Konto', g.pruefe().konto_schwarz === 1, JSON.stringify(g.pruefe())); K.w -= 1; K.s += 1;
  }
}
// ---------- G4 ----------
{
  const { W, g } = welt(); g.vernichte('sp:bar', pf(50), 'tod'); g.schoepfe('sp:bar', pf(5000), 'w', 'entwickler'); g.topf('kasse:autohaendler', 'kasse', 'autohaendler');
  const vor = stand(g, 'sp:bar'); const kauf = g.bezahle('kasse:autohaendler', pf(1400), { nurSauber: true, grund: 'auto' }); const nach = stand(g, 'sp:bar');
  zeit(W, 0, 10); hin(W, eigen); const ein = g.einzahlen(eigen.id, pf(100)); const k = stand(g, 'sp:konto');
  pruef('G4 nur sauber, wo verlangt', !kauf && !ein.ok && ein.grund === 'kein_sauberes' && nach.w === vor.w && k.w === 0 && k.s === 0, 'Auto mit Schwarzgeld abgewiesen, schwarzes Bargeld nicht einzahlbar (' + ein.grund + '), Konto ' + JSON.stringify(k));
  const { g: g2 } = welt(); g2.schoepfe('sp:bar', pf(10), 'w', 'entwickler'); g2.topf('kasse:kiosk', 'kasse', 'kiosk');
  g2.bezahle('kasse:kiosk', pf(15), { grund: 'kippen' }); const s = stand(g2, 'sp:bar'), kk = stand(g2, 'kasse:kiosk');
  pruef('G4b normaler Kauf: schwarz zuerst', s.w === 0 && s.s === pf(45) && kk.w === pf(10) && kk.s === pf(5), 'bar ' + JSON.stringify(s) + ', Kasse ' + JSON.stringify(kk));
}
// ---------- G6 ----------
{
  const { W, g } = welt(); zeit(W, 0, 10);
  const e0 = { tod: g.welt.ereignisse.zaehler.geld_verloren || 0 };
  g.verliere_bar('tod'); g.verliere_bar('tod'); W.schritt();                  // zweites Mal mit 0 DM: kein Ereignis
  const nurEins = (W.ereignisse.zaehler.geld_verloren || 0) - e0.tod === 1;
  g.schoepfe('sp:bar', pf(3000), 'w', 'entwickler'); g.schoepfe('sp:bar', pf(2000), 's', 'entwickler');
  hin(W, eigen); g.einzahlen(eigen.id, pf(1000));
  const v = ORTE.verstecke[0]; hin(W, v); g.ins_versteck(v.id, pf(1500));
  const vor = { k: stand(g, 'sp:konto'), v: stand(g, 'sp:versteck:' + v.id), b: stand(g, 'sp:bar') };
  g.topf('npc:raeuber', 'npc', 'raeuber'); g.verliere_bar('ueberfall', 'npc:raeuber'); g.verliere_bar('ueberfall', 'npc:raeuber');
  const r = stand(g, 'npc:raeuber'), b1 = stand(g, 'sp:bar');
  g.schoepfe('sp:bar', pf(300), 's', 'entwickler'); g.verliere_bar('tod'); W.schritt();
  const nach = { k: stand(g, 'sp:konto'), v: stand(g, 'sp:versteck:' + v.id), b: stand(g, 'sp:bar') }, Z = W.ereignisse.zaehler;
  const evOk = (Z.geld_verloren || 0) === g.ev.geld_verloren && g.ev.geld_verloren === 2 && (Z.geld_ueberfall_spieler || 0) === 1 && g.ev.geld_ueberfall_spieler === 1;
  pruef('G6 Verlust', nurEins && evOk && r.s === vor.b.s && r.w === vor.b.w && b1.s === 0 && b1.w === 0 && nach.b.s + nach.b.w === 0 && nach.k.s === vor.k.s && nach.v.s === vor.v.s && nach.v.w === vor.v.w && null0(g.pruefe()),
        'Räuber bekam ' + JSON.stringify(r) + ' = Bargeld vorher; Konto ' + JSON.stringify(nach.k) + ' und Versteck ' + JSON.stringify(nach.v) + ' unverändert; Ereignisse Welt ' + JSON.stringify(Z) + ' = Kern ' + JSON.stringify(g.ev) + ' (bei 0 DM keins)');
}
// ---------- G7: Automat ----------
{
  const { W, g } = welt(); zeit(W, 0, 10); g.schoepfe('sp:bar', pf(5000), 's', 'entwickler');
  hin(W, eigen); const e1 = g.einzahlen(eigen.id, pf(4000));
  hin(W, eigen, 3.5); const f1 = g.abheben(eigen.id, pf(100)); hin(W, eigen, 2.9); const n1 = g.abheben(eigen.id, pf(10));
  hin(W, eigen);
  const f2 = g.abheben(eigen.id, pf(15)), k0 = stand(g, 'sp:konto').s;
  const o1 = g.abheben(eigen.id, pf(600)), o2 = g.abheben(eigen.id, pf(390)), f3 = g.abheben(eigen.id, pf(10)), k1 = stand(g, 'sp:konto').s;
  hin(W, fremd); zeit(W, 1, 10);
  const o3 = g.abheben(fremd.id, pf(100)), k2 = stand(g, 'sp:konto').s;
  const o4 = g.abheben(fremd.id, pf(500)), k3 = stand(g, 'sp:konto').s;                // über 400 DM: 1 % = 5 DM
  const ok = e1.ok && !f1.ok && f1.grund === 'zu_weit' && n1.ok && !f2.ok && f2.grund === 'stueckelung' && o1.ok && o2.ok && !f3.ok && f3.grund === 'tagesgrenze' &&
             k0 - k1 === pf(990) && o3.ok && k1 - k2 === pf(104) && o4.ok && k2 - k3 === pf(505) && null0(g.pruefe());
  // ungedeckt: Konto reicht für den Betrag, nicht für die Gebühr
  const { W: W4, g: g4 } = welt(); zeit(W4, 0, 10); hin(W4, fremd); g4.schoepfe('sp:konto', pf(100), 's', 'entwickler'); const u = g4.abheben(fremd.id, pf(100)); const ue = g4.abheben(eigen.id, pf(10));
  pruef('G7 Automat', ok && !u.ok && u.grund === 'ungedeckt' && !ue.ok, '3,5 m zu weit, 2,9 m geht; 15 DM, über 1 000 DM am Tag abgewiesen; eigene Bank frei (−990), fremd 100 + 4 DM (−' + (k1 - k2) / 100 + '), 500 + 5 DM (−' + (k2 - k3) / 100 + '); 100 DM bei 100 DM Konto am fremden Automaten: ' + u.grund);
}
// ---------- G7b: Schalter (Mo–Fr 8:30–16, Do bis 18, Mittag 12:30–14 zu; nur eigene Bank; nah) und Ausweis ab 20 000 DM am Tag ----------
{
  const { W, g } = welt(); g.schoepfe('sp:bar', pf(100000), 's', 'entwickler'); hin(W, eigen);
  const versuch = (wt, h, m) => { zeit(W, wt, h, m); return g.einzahlen(eigen.id, pf(10)).ok; };
  const soll = [[0, 8, 29, false], [0, 8, 30, true], [0, 12, 29, true], [0, 12, 30, false], [0, 13, 59, false], [0, 14, 0, true], [0, 15, 59, true], [0, 16, 0, false],
                [3, 17, 59, true], [3, 18, 0, false], [4, 15, 59, true], [5, 10, 0, false], [6, 10, 0, false]];
  const falsch = soll.filter(([wt, h, m, o]) => versuch(wt, h, m) !== o).map(x => x.slice(0, 3).join('/'));
  zeit(W, 1, 10); hin(W, eigen, 3.5); const weit = g.einzahlen(eigen.id, pf(10)); hin(W, fremd); const fr = g.einzahlen(fremd.id, pf(10));
  hin(W, eigen); const v = ORTE.verstecke[0]; const vw = (hin(W, v, 3.5), g.ins_versteck(v.id, pf(10)));
  // Ausweis: genau 20 000 DM → Ereignis; 19 990 → keins; 15 000 + 5 000 am selben Tag → eins (Stückelung); am nächsten Tag neu
  const { W: W2, g: g2 } = welt(); g2.schoepfe('sp:bar', pf(200000), 's', 'entwickler'); hin(W2, eigen);
  zeit(W2, 0, 10); g2.einzahlen(eigen.id, pf(19990)); W2.schritt(); const a1 = W2.ereignisse.zaehler.geld_einzahlung_ausweis || 0;
  zeit(W2, 0, 10); g2.einzahlen(eigen.id, pf(20000)); W2.schritt(); const a2 = W2.ereignisse.zaehler.geld_einzahlung_ausweis || 0;
  zeit(W2, 0, 10); g2.einzahlen(eigen.id, pf(15000)); g2.einzahlen(eigen.id, pf(5000)); g2.einzahlen(eigen.id, pf(5000)); W2.schritt(); const a3 = W2.ereignisse.zaehler.geld_einzahlung_ausweis || 0;
  pruef('G7b Schalter', !falsch.length && !weit.ok && weit.grund === 'zu_weit' && !fr.ok && fr.grund === 'kein_schalter' && !vw && a1 === 0 && a2 === 1 && a3 === 2,
        soll.length + ' Uhrzeiten (Sa/So, 8:29/8:30, Mittag, 16:00, Do 18:00) ' + (falsch.length ? 'FALSCH: ' + falsch.join(', ') : 'richtig') + '; Schalter und Versteck aus 3,5 m abgewiesen; fremde Bank ohne Schalter; Ausweis: 19 990 → ' + a1 + ', 20 000 → ' + (a2 - a1) + ', 15 000 + 5 000 + 5 000 → ' + (a3 - a2));
}
// ---------- G8: Monatstakt und Rückstand (Schnelllauf: 1 Runde = 1 Spielstunde) ----------
function monatslauf(tage, einzahlung = 50) {
  const { W, g } = welt({ tempo: 3600 * 30 }); zeit(W, 0, 10); hin(W, eigen); g.einzahlen(eigen.id, pf(einzahlung));
  const k0 = stand(g, 'sp:konto').s; const n = W.laufe(tage * 86400);
  return { W, g, k0, k1: stand(g, 'sp:konto').s, n, geb: g.z.kontofuehrung };
}
{
  const a = monatslauf(90), b = monatslauf(360);
  const okA = a.geb === 3 && a.k0 - a.k1 === pf(18), okB = b.geb === 12 && b.k1 === 0 && b.g.rueckstand('sp:konto') === pf(22) && null0(b.g.pruefe());
  pruef('G8 Monatstakt', okA && okB, '90 Tage: ' + a.geb + ' Abbuchungen (−' + (a.k0 - a.k1) / 100 + ' DM, ' + a.n + ' Runden); 360 Tage: ' + b.geb + ', Konto ' + b.k1 / 100 + ' DM, Rückstand ' + b.g.rueckstand('sp:konto') / 100 + ' DM');
  const g = b.g, W = b.W;
  g.schoepfe('sp:konto', pf(10), 's', 'entwickler'); const r1 = g.rueckstand('sp:konto'), kk1 = stand(g, 'sp:konto').s;    // Gutschrift tilgt teilweise
  g.schoepfe('sp:konto', pf(500), 's', 'entwickler'); const r2 = g.rueckstand('sp:konto'), kk2 = stand(g, 'sp:konto').s;   // und dann ganz
  g.monatsabschluss(); const kk3 = stand(g, 'sp:konto').s;
  pruef('G8b Rückstand', r1 === pf(12) && kk1 === 0 && r2 === 0 && kk2 === pf(488) && kk3 === pf(482) && null0(g.pruefe()), 'Gutschrift 10 DM → Rückstand ' + r1 / 100 + ', Konto ' + kk1 / 100 + '; 500 DM → Rückstand ' + r2 / 100 + ', Konto ' + kk2 / 100 + '; nächster Monat −6 → ' + kk3 / 100);
  // Einzahlung am Schalter tilgt ebenso (teilweise)
  const { W: W3, g: g3 } = welt(); g3.monatsabschluss(); g3.monatsabschluss(); zeit(W3, 0, 10); hin(W3, eigen); g3.einzahlen(eigen.id, pf(5));
  pruef('G8c Einzahlung tilgt', g3.rueckstand('sp:konto') === pf(7) && stand(g3, 'sp:konto').s === 0, 'Rückstand 12 DM, 5 DM eingezahlt → Rückstand ' + g3.rueckstand('sp:konto') / 100 + ' DM');
}
// ---------- G9: Anzeige ----------
{
  const { W, g } = welt(); zeit(W, 0, 10); const m0 = g.meldungen.length;
  g.topf('npc:x', 'npc', 'x'); g.schoepfe('npc:x', pf(100), 'w', 'entwickler'); const m1 = g.meldungen.length;
  g.schoepfe('sp:bar', pf(500), 's', 'entwickler'); const m2 = g.meldungen.length;
  hin(W, fremd); g.schoepfe('sp:konto', pf(500), 's', 'entwickler');
  const m3 = g.meldungen.length; g.abheben(fremd.id, pf(100)); const neu = g.meldungen.slice(m3 - m0 > 0 ? m3 : m3);
  const okInhalt = neu.length === 2 && neu.some(x => x.topf === 'sp:konto' && x.delta === -pf(104)) && neu.some(x => x.topf === 'sp:bar' && x.delta === pf(100));
  const m4 = g.meldungen.length; g.monatsabschluss(); const mon = g.meldungen.slice(m4);
  pruef('G9 Anzeige', m1 === m0 && m2 === m1 + 1 && okInhalt && mon.length === 1 && mon[0].delta === -pf(6), 'fremder Topf 0 Meldungen, Geld dazu 1, Abheben mit Gebühr genau 2 (' + neu.map(x => x.topf + ' ' + x.delta / 100).join(', ') + '), Kontoführung 1');
}
// ---------- G12 Langlauf, G10 Gleichlauf ----------
function langlauf(saat, handlungen, monate) {
  const { W, g } = welt({ saat, tempo: 3600 * 30 });
  const Z = new K3.Zufall(saat).strang('test-geld'); g.topf('npc:raeuber', 'npc', 'raeuber'); g.betrieb_an('kiosk');
  const buch = summeAlle(g); let fehler = 0, erste = null; const stunden = monate * 30 * 24, je = handlungen / stunden; let rest = 0, n = 0;
  for (let h = 0; h < stunden; h++) {
    W.schritt(); rest += je;
    while (rest >= 1) {
      rest -= 1; n++; const a = Z.ganz(10), betrag = pf(10 * (1 + Z.ganz(50))), ort = Z.wahl(ORTE.automaten), v = Z.wahl(ORTE.verstecke);
      if (a === 0) { const so = Z.zahl() < 0.5 ? 's' : 'w'; if (g.schoepfe('sp:bar', betrag, so, 'entwickler')) buch[so] += betrag; }
      else if (a === 1) { hin(W, ort); g.abheben(ort.id, betrag); }
      else if (a === 2) { hin(W, ort); g.einzahlen(ort.id, betrag); }
      else if (a === 3) { hin(W, v); g.ins_versteck(v.id, betrag); }
      else if (a === 4) { hin(W, v); g.aus_versteck(v.id, betrag); }
      else if (a === 5) g.bezahle('kasse:kiosk', betrag, { grund: 'test' });
      else if (a === 6) { const w0 = stand(g, 'sp:bar').w; if (g.bezahle('kasse:kiosk', betrag, { nurSauber: true, grund: 'test' }) && stand(g, 'sp:bar').w !== w0) fehler++; }
      else if (a === 7 && Z.zahl() < 0.05) { const b = stand(g, 'sp:bar'); g.verliere_bar('tod'); buch.s -= b.s; buch.w -= b.w; }
      else if (a === 8 && Z.zahl() < 0.05) g.verliere_bar('ueberfall', 'npc:raeuber');
      else if (a === 9) { const m = Math.min(betrag, stand(g, 'kasse:kiosk').w); if (g.wasche('kiosk', m)) { buch.w -= m; buch.s += m; } }
      const p = g.pruefe(); if (!bilanzOk(g, buch) || !null0(p) || stand(g, 'sp:konto').w) { fehler++; if (!erste) erste = { n, a, p, sum: summeAlle(g), buch: { ...buch } }; }
    }
  }
  return { W, g, n, fehler, erste, summe: W.pruefsumme() };
}
{
  const HL = KURZ || MUT ? 3000 : 20000, MON = KURZ || MUT ? 3 : 12;
  const t0 = Date.now(); const a = langlauf(7, HL, MON); const ms = Date.now() - t0;
  pruef('G12 Langlauf', a.fehler === 0 && a.n >= HL * 0.99 && a.g.z.kontofuehrung === MON, a.n + ' Handlungen über ' + MON + ' Spielmonate, Fehler ' + a.fehler + (a.erste ? ' (erste: ' + JSON.stringify(a.erste) + ')' : '') + ', Kontoführungen ' + a.g.z.kontofuehrung + ', abgewiesen ' + a.g.z.abgewiesen + ', ' + ms + ' ms');
  const b = langlauf(7, HL, MON), c = langlauf(8, HL, MON);
  pruef('G10 Gleichlauf', a.summe === b.summe && a.summe !== c.summe, 'Saat 7: ' + a.summe + ' / ' + b.summe + ' · Saat 8: ' + c.summe + ' (der Kern selbst braucht keinen Zufall)');
  if (!MUT) gegen('Prüfsumme sieht den Geldstand', (() => { const t = b.g.stand('sp:konto'); t.s += 1; const x = b.W.pruefsumme(); t.s -= 1; return x !== b.summe; })(), '1 Pf mehr auf dem Konto ändert die Prüfsumme');
  const pl = G3.probelauf(K3, ORTE, 7);
  pruef('G10b Probelauf (Node gegen Browser, siehe test/k3-geld-welt.cjs)', pl.summe === G3.probelauf(K3, ORTE, 7).summe, 'Prüfsumme ' + pl.summe + ', ' + pl.handlungen + ' Handlungen');
  if (!MUT) {
    const f = path.join(ROOT, 'art/karte3/geld-probelauf.json'), txt = JSON.stringify({ saat: 7, summe: pl.summe, handlungen: pl.handlungen, automaten: ORTE.automaten.length }) + '\n';
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== txt) { fs.writeFileSync(f, txt); log('  (art/karte3/geld-probelauf.json neu geschrieben – Probe-Spieldatei neu bauen)'); }
    const toepfe = {}; for (const t of a.g.toepfe()) toepfe[t.id] = (t.s + t.w) / 100;
    log('  Kennzahlen Langlauf: ' + JSON.stringify(toepfe) + ' · Meldungen ' + a.g.z.meldungen + ' · Ereignisse ' + JSON.stringify(a.W.ereignisse.zaehler));
  }
}
// ---------- G11: Daten des Spiels (gemessen gegen haeuser.json, nicht gegen die Eingabe des Werkzeugs) ----------
function pruefOrte(O) {
  const fehl = [], ids = new Set();
  for (const a of O.automaten) {
    if (ids.has(a.laden)) fehl.push(a.id + ': Laden doppelt'); ids.add(a.laden);
    const l = LAEDEN.find(x => x.id === a.laden); if (!l || !['bank', 'post'].includes(l.art) || l.leer) { fehl.push(a.id + ': kein Laden Bank/Post'); continue; }
    if (a.bank !== l.name || a.eigene !== (l.name === O.eigene_bank) || a.schalter !== (l.art === 'bank' && l.name === O.eigene_bank)) fehl.push(a.id + ': Bank/eigene/Schalter passen nicht');
    const k = HAEUSER.filter(x => x.tuer && ((x.laeden || []).includes(a.laden) || x.laden === a.laden));
    if (!k.length) { fehl.push(a.id + ': kein Körper mit Tür für ' + a.laden); continue; }
    // Paket H1d (Lauf H 10, 09.12.2026, Okay „Okay, H1d vor H2a Rest“, Meldung „Die bankautomaten auch“): der Automat steht nicht mehr in der Tür (vorher ≤ 3 m = auf dem Türpunkt),
    // sondern neben der Ladentür an der Wand, frei von Tür- und Fensterzonen (test/k3-dinge-frei.cjs D1–D5): mindestens 1,5 m von der Tür und an einer Wand seines eigenen Ladens (Zugehörigkeit statt Abstandsgrenze, zweiter Prüfer Befund 10).
    // Ersatz nach dem zweiten Prüfer H1d (Befund 10): statt einer aus dem Ergebnis abgelesenen Grenze die Zugehörigkeit – der Automat steht an einer Wand (≤ 0,7 m) eines Körpers SEINES Ladens
    const d = Math.min(...k.map(x => Math.hypot(x.tuer[0] - a.x, x.tuer[1] - a.y))); if (d < 1.5) fehl.push(a.id + ': ' + d.toFixed(1) + ' m – in der Ladentür (H1d)');
    const ds = (q, A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / L)); return Math.hypot(q[0] - A[0] - t * dx, q[1] - A[1] - t * dy); };
    const anWand = HAEUSER.filter(x => x.p && ((x.laeden || []).includes(a.laden) || x.laden === a.laden)).some(x => x.p.some((p, i) => ds([a.x, a.y], p, x.p[(i + 1) % x.p.length]) <= 0.7));
    if (!anWand) fehl.push(a.id + ': nicht an der Wand seines Ladens ' + a.laden + ' (' + d.toFixed(1) + ' m von der Tür)');
  }
  const soll = LAEDEN.filter(l => ['bank', 'post'].includes(l.art) && !l.leer).length; if (soll !== O.automaten.length) fehl.push(O.automaten.length + ' Automaten für ' + soll + ' Banken/Post');
  if (O.verstecke.length !== 2) fehl.push(O.verstecke.length + ' Verstecke');
  return fehl;
}
{
  const fehl = pruefOrte(ORTE);
  const { W } = welt(); const pl = [...W.plaetze.p.values()].filter(q => q.art === 'geldautomat'); const naechst = W.plaetze.naechste('geldautomat', eigen.x, eigen.y)[0];
  pruef('G11 Daten des Spiels', !fehl.length && pl.length === ORTE.automaten.length && naechst && naechst[1] === eigen.id, ORTE.automaten.length + ' Automaten, je an der Wand ihres Ladens und nicht in der Tür (haeuser.json, H1d), Bank/eigene/Schalter stimmig; ' + pl.length + ' Plätze „geldautomat“' + (fehl.length ? '; FEHLER ' + fehl.join(' · ') : ''));
  if (!MUT) {
    const f1 = JSON.parse(JSON.stringify(ORTE)); f1.automaten[0].x += 20; const f2 = JSON.parse(JSON.stringify(ORTE)); f2.automaten.push(f2.automaten[0]); f2.automaten.pop(); f2.automaten[1] = Object.assign({}, f2.automaten[0]);
    const f3 = JSON.parse(JSON.stringify(ORTE)); f3.automaten.forEach(a => { a.eigene = !a.eigene; });
    gegen('G11 (verfälschte Orte durch dieselbe Prüfung)', pruefOrte(f1).length > 0 && pruefOrte(f2).length > 0 && pruefOrte(f3).length > 0, '20 m neben der Tür: ' + pruefOrte(f1)[0] + ' · Automat doppelt: ' + pruefOrte(f2)[0] + ' · eigene vertauscht: ' + pruefOrte(f3)[0]);
  }
}

// ---------- Gegenproben: echte Fehler im Kern (verfälschte Kopien) müssen rot werden ----------
const MUTATIONEN = [
  ['Schalter am Wochenende offen', "      if (!u.werktag) return false;\n", ''],
  ['Schalter ab 6 Uhr', 'h >= this.R.schalter_von', 'h >= 6'],
  ['keine Mittagspause', "      if (h >= this.R.mittag_von && h < this.R.mittag_bis) return false;\n", ''],
  ['Do nicht länger', 'u.wochentag === 3 ? this.R.schalter_do_bis', 'u.wochentag === 9 ? this.R.schalter_do_bis'],
  ['Versteck ohne Nähe', "      if (!this._nah(V)) return null;\n", ''],
  ['Einzahlen ohne Nähe', "      if (!this._nah(A)) return { ok: this._nein(), grund: 'zu_weit' };\n      if (!A.schalter)", "      if (!A.schalter)"],
  ['Waschen ohne Deckung', "      if (T.w < b) return this._nein();", ''],
  ['Waschen ohne Betrieb', "      if (!this.betriebe.has(betrieb)) return this._nein();\n", ''],
  ['Schwarzgeld per buche aufs Konto', "const art = N.art === 'konto' ? 'nur_sauber' : wie;", 'const art = wie;'],
  ['Schwarzgeld per buche aufs Konto (nur_schwarz)', "      if (N.art === 'konto' && wie === 'nur_schwarz') return this._nein();", ''],
  ['Schwarzgeld per schoepfe aufs Konto', "      if (N.art === 'konto' && sorte === 'w') return this._nein();", ''],
  ['Ausweis schon ab 1 000 DM', 'pf(this.R.ausweis_ab) && vor + b >= pf(this.R.ausweis_ab)', 'pf(1000) && vor + b >= pf(1000)'],
  ['Ausweis „mehr als“ statt „oder mehr“', 'vor + b >= pf(this.R.ausweis_ab)', 'vor + b > pf(this.R.ausweis_ab)'],
  ['Ausweis ohne Stückelung', 'const vor = e && e.tag === tag ? e.pf : 0;', 'const vor = 0;'],
  ['Rückstand nicht bei Gutschrift getilgt', 'for (const id of this._gut) this._tilge(this.t.get(id));', ''],
  ['Rückstand nur ganz getilgt', 'z = Math.min(r, K.s); if (z > 0)', 'z = r; if (z > 0 && K.s >= r)'],
  ['Abheben ohne Deckung', 'if (K.s < b + geb) return', 'if (false) return'],
  ['Gebühr auch an der eigenen Bank', 'if (A.eigene) return 0;', ''],
  ['Gebühr über 400 DM pauschal', 'b <= pf(this.R.gebuehr_ab) ?', 'true ?'],
  ['Tagesgrenze aus', 'if (this.abgehoben.pf + b > pf(this.R.tag_grenze))', 'if (false)'],
  ['Stückelung aus', '|| b % pf(this.R.stueckelung)', ''],
  ['Quelle „toeten“', "const QUELLEN = ['start', 'entwickler', 'auswaerts'];", "const QUELLEN = ['start', 'entwickler', 'auswaerts', 'toeten'];"],
  ['Tod nimmt auch Verstecke', "this._vorgang(() => { B.s = 0; B.w = 0;", "for (const T of this.t.values()) if (T.art === 'versteck') { this.bilanz.vs += T.s; this.bilanz.vw += T.w; T.s = 0; T.w = 0; } this._vorgang(() => { B.s = 0; B.w = 0;"],
  ['Überfall nimmt auch das Konto', "this._vorgang(() => this._bewege(B, N, s, w));", "this._vorgang(() => { this._bewege(B, N, s, w); const K = this.t.get('sp:konto'); this._bewege(K, N, K.s, 0); });"],
  ['Ereignis auch bei 0 DM', "        if (!(s + w)) return true;                                                         // nichts verloren", "        // nichts verloren"],
  ['Meldung je Buchung statt je Handlung', 'if (!this._vg) { this._melde(T.id, d); return; }', '{ this._melde(T.id, d); return; }'],
  ['Monat 25 Tage', 'monat_tage: 30,', 'monat_tage: 25,'],
  ['Kontoführung 5 DM', 'kontofuehrung: 6,', 'kontofuehrung: 5,'],
  ['normaler Kauf sauber zuerst', "const wie = o.nurSauber ? 'nur_sauber' : 'schwarz_zuerst';", "const wie = o.nurSauber ? 'nur_sauber' : 'sauber_zuerst';"],
  ['nur sauber beim Kauf aus', "const wie = o.nurSauber ? 'nur_sauber' : 'schwarz_zuerst';", "const wie = 'schwarz_zuerst';"],
  ['Nähe 5 m', 'nah: 3,', 'nah: 5,'],
];
if (!MUT) {
  const quelle = fs.readFileSync(KERN, 'utf8'), ord = fs.mkdtempSync(path.join(os.tmpdir(), 'geld-mut-'));
  let n = 0;
  for (const [name, alt, neu] of MUTATIONEN) {
    const k = quelle.split(alt).length - 1;
    if (k !== 1) { gegen('Mutation „' + name + '“', false, 'Stelle ' + k + '× gefunden statt 1× – Mutation passt nicht mehr zum Kern'); continue; }
    const f = path.join(ord, 'geld-' + (n++) + '.js'); fs.writeFileSync(f, quelle.replace(alt, neu));
    const r = cp.spawnSync(process.execPath, [__filename, '--kern', f, '--mutation'], { encoding: 'utf8', timeout: 120000 });
    const rot = (r.stdout || '').trim().split('\n').pop();
    gegen('Mutation „' + name + '“', r.status === 1, r.status === 1 ? rot : 'BLEIBT GRÜN (' + rot + ')');
  }
  fs.rmSync(ord, { recursive: true, force: true });
}
const okP = erg.filter(e => e.ok).length, okG = gp.filter(e => e.ok).length;
console.log(MUT ? 'rot: ' + erg.filter(e => !e.ok).map(e => e.name).join(', ') : 'ERGEBNIS: ' + okP + ' von ' + erg.length + ' Prüfungen, Gegenproben ' + okG + ' von ' + gp.length);
process.exit(okP === erg.length && okG === gp.length ? 0 : 1);
