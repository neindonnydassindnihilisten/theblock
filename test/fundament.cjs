// THE BLOCK – Prüfung des Fundaments (Auftrag 2026-12-10-1832-fundament, Bauzettel docs/plan/bauzettel-fundament.md Abschnitt 5).
// Vor dem Bau geschrieben (Regel „erst messen, dann bauen“). Läuft ohne Bild in Node: node test/fundament.cjs [--json]
// Prüft FU1–FU9; FU10/FU11 (Spieldatei im Browser, Stadt unverändert) stehen in test/fundament-welt.cjs bzw. pruef_sturz.py/pruef_reste.py.
// Gegenproben: FUNDAMENT_GEGENPROBE=<name> schaltet im Kern eine absichtlich falsche Fassung ein (Liste in GEGENPROBEN unten); jede muss hier rot werden.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const KERN = process.env.FUNDAMENT_KERN || path.join(ROOT, 'tools/fundament/fundament.js');   // FUNDAMENT_KERN: Gegenprobe (test/fundament-gegenproben.cjs)
const ergebnis = [];
function pruefe(nr, text, fn) {
  let ok = false, info = '';
  try { const r = fn(); ok = !!r.ok; info = r.info || ''; } catch (e) { ok = false; info = 'Fehler: ' + (e && e.message || e); }
  ergebnis.push({ nr, ok, text, info });
}
let F = null;
try { F = require(KERN); } catch (e) { F = null; }
const ohneKern = () => ({ ok: false, info: 'Kern fehlt (' + path.relative(ROOT, KERN) + ')' });
const SEK = F ? F.SCHRITTE_JE_SEK : 60;          // Schritte je Sekunde: Wahl Dudel (Karte 1); die Prüfung gilt für jeden Wert
const RUNDEN_10MIN = 10 * 60 / 2 * SEK;          // 10 Spielminuten = 20 s echte Zeit

// ---------- Probe-System: bewegt Punkte nach Befehlen und eigenem Zufall, meldet Ereignisse, hat Zustand ----------
function probeSystem(W, o = {}) {
  const z = W.zufall('probe');
  const s = { punkte: [], zaehler: 0, gehoert: [], schnapp: null, springeRufe: [] };
  for (let i = 0; i < (o.punkte || 20); i++) s.punkte.push({ x: z.zahl() * 2304, z: z.zahl() * 2304, vx: 0, vz: 0 });
  W.anmelden('probe', {
    reihe: 'leute',
    schritt(W, dt) {
      const plan = o.befehle && o.befehle[W.runde];            // Befehle hängen an der Runde, nicht an der echten Zeit
      if (plan) for (const p of s.punkte) { p.vx = plan.vx; p.vz = plan.vz; }
      for (const p of s.punkte) { p.x += (p.vx + (z.zahl() - 0.5)) * dt; p.z += (p.vz + (z.zahl() - 0.5)) * dt; }
      s.zaehler++;
      if (o.meldeJeRunde && W.runde % o.meldeJeRunde === 0) W.ereignisse.melde('probe_tat', { x: s.punkte[0].x, z: s.punkte[0].z, taeter: 'probe-0' });
      if (o.schnappRunde && W.runde === o.schnappRunde) s.schnapp = { pruef: W.pruefsumme(), t: W.uhr.t };
    },
    springe(von, bis, W) {
      s.springeRufe.push([von, bis]);
      for (let i = 0; i < (o.sprungMeldungen || 0); i++) W.ereignisse.melde('probe_sprung', { t: von + (bis - von) * (i + 0.5) / o.sprungMeldungen, x: 0, z: 0 });
    },
    hoere: { arten: ['probe_tat', 'probe_sprung'], fn(e) { s.gehoert.push({ nr: e.nr, runde: W.runde, art: e.art }); } },
    zustand: {
      lies() { return { punkte: s.punkte.map(p => [p.x, p.z, p.vx, p.vz]), zaehler: s.zaehler }; },
      pruefe(d) { return !!d && Array.isArray(d.punkte) && d.punkte.every(p => Array.isArray(p) && p.length === 4 && p.every(Number.isFinite)) && Number.isInteger(d.zaehler); },
      schreibe(d) { s.punkte = d.punkte.map(p => ({ x: p[0], z: p[1], vx: p[2], vz: p[3] })); s.zaehler = d.zaehler; }
    }
  });
  return s;
}
const befehle = { 1: { vx: 1.4, vz: 0 }, 300: { vx: 0, vz: -5.6 }, 900: { vx: -2.3, vz: 2.3 }, 2000: { vx: 0, vz: 0 } };

// ---------- FU1 gleiche Welt bei jeder Bildrate ----------
pruefe('FU1', 'Gleiche Prüfsumme nach 10 Spielminuten bei 60, 20, 7 Bildern/s und stotternden Bildzeiten', () => {
  if (!F) return ohneKern();
  const raten = { '60': () => 1 / 60, '20': () => 1 / 20, '7': () => 1 / 7, stottern: (i) => [1 / 144, 1 / 30, 0.25, 1 / 60, 0.004][i % 5] };
  const summen = {};
  for (const [name, dtf] of Object.entries(raten)) {
    const W = F.neueWelt({ saat: 1996 }), s = probeSystem(W, { befehle, schnappRunde: RUNDEN_10MIN });
    let i = 0; while (!s.schnapp && i < 1e6) W.bild(dtf(i++));
    summen[name] = s.schnapp ? s.schnapp.pruef + '@' + s.schnapp.t.toFixed(3) : 'nie erreicht';
  }
  const werte = new Set(Object.values(summen));
  // höchstens 5 Schritte je Bild (sonst Todesspirale); Takt „alle“: ein System mit alle: 6 läuft 10-mal in 60 Runden mit dt = 6 Schritte
  const M = F.neueWelt({ saat: 2 }); M.bild(1.0); const max5 = M.runde === 5;
  const T = F.neueWelt({ saat: 2 }), takt = []; T.anmelden('takt', { reihe: 'stadt', alle: 6, ohneZustand: true, schritt(W, dt) { takt.push(dt); } });
  for (let i = 0; i < 60; i++) T.schritt(); const alle = takt.length === 10 && takt.every(d => Math.abs(d - 6 / SEK) < 1e-12);
  return { ok: werte.size === 1 && !werte.has('nie erreicht') && max5 && alle, info: JSON.stringify(summen) + ` · 5 je Bild ${max5} · Takt alle 6: ${takt.length}-mal` };
});

// ---------- FU2 zwei Welten, gleiche Befehle ----------
pruefe('FU2', 'Zwei Welten ohne Bild mit denselben Befehlen: gleiche Prüfsumme nach 10 Minuten; andere Saat: andere Prüfsumme', () => {
  if (!F) return ohneKern();
  const lauf = (saat) => { const W = F.neueWelt({ saat }); probeSystem(W, { befehle }); for (let i = 0; i < RUNDEN_10MIN; i++) W.schritt(); return W.pruefsumme(); };
  const a = lauf(7), b = lauf(7), c = lauf(8);
  return { ok: a === b && a !== c, info: `a=${a} b=${b} andere Saat=${c}` };
});

// ---------- FU3 Uhr ----------
pruefe('FU3', 'Uhr: 48 min echt = 1 Spieltag, Pause hält an, Wochentag und Datum über Monatsgrenzen', () => {
  if (!F) return ohneKern();
  const W = F.neueWelt({ saat: 1, datum: '1996-10-28', stunde: 8 });
  const t0 = W.uhr.t;
  for (let i = 0; i < 48 * 60 * SEK; i++) W.schritt();
  const tag = Math.abs(W.uhr.t - t0 - 86400) < 1e-6;
  const vorPause = W.uhr.t; W.pause(true); for (let i = 0; i < 100; i++) W.bild(0.1); const pause = W.uhr.t === vorPause; W.pause(false);
  const W2 = F.neueWelt({ saat: 1, datum: '1996-10-30', stunde: 23 }); W2.springe(3 * 86400);
  const d = W2.uhr.datum(), soll = new Date(Date.UTC(1996, 10, 2)), wt = (soll.getUTCDay() + 6) % 7;   // 0 = Montag
  const datum = d.jahr === 1996 && d.monat === 11 && d.tag === 2 && W2.uhr.wochentag === wt && W2.uhr.stunde === 23;
  return { ok: tag && pause && datum, info: `Tag=${tag} Pause=${pause} Datum=${JSON.stringify(d)} Wochentag=${W2.uhr.wochentag} (soll ${wt})` };
});

// ---------- FU4 Zeitsprung ----------
pruefe('FU4', 'Zeitsprung über 3 Tage mit 1 000 Meldungen: jedes System genau einmal, 0 verworfen, Uhr genau, Meldungen kommen an', () => {
  if (!F) return ohneKern();
  const W = F.neueWelt({ saat: 3 }); const s = probeSystem(W, { sprungMeldungen: 1000 });
  const zweit = { rufe: 0 }; W.anmelden('zweit', { reihe: 'stadt', springe() { zweit.rufe++; } });
  const von = W.uhr.t; W.springe(3 * 86400);
  const uhr = W.uhr.t === von + 3 * 86400;
  W.schritt(); W.schritt();
  const angekommen = s.gehoert.filter(g => g.art === 'probe_sprung').length;
  const teil1 = s.springeRufe.length === 1 && s.springeRufe[0][0] === von && s.springeRufe[0][1] === von + 3 * 86400 && zweit.rufe === 1 && uhr && W.ereignisse.verworfen === 0 && angekommen === 1000;
  const info1 = `Rufe probe=${s.springeRufe.length} zweit=${zweit.rufe} Uhr=${uhr} verworfen=${W.ereignisse.verworfen} angekommen=${angekommen}`;
  const tVor = W.uhr.t, ungueltig = [Infinity, -5, 0, NaN, 400 * 86400].every(x => W.springe(x) === false) && W.uhr.t === tVor;
  let innen = null; W.springe(60, (W) => { innen = W.springe(60); }); const verschachtelt = innen === false;
  // 1 h Sprung mit 200 Meldungen je Spielminute (12 000) bei 3 500 Figuren: keine geht verloren, keine Runde danach über 8 ms (Befund zweiter Prüfer 4)
  const V = F.neueWelt({ saat: 4 }), z = F.zufall(4); for (let i = 0; i < 3500; i++) V.stufen.figur('p' + i, z.zahl() * 2304, z.zahl() * 2304); V.stufen.spieler(1000, 1000);
  let n12 = 0; V.ereignisse.hoere(() => n12++, ['viel']);
  V.anmelden('viel', { reihe: 'stadt', ohneZustand: true, springe(von, bis, W) { for (let m = 0; m < 60; m++) for (let i = 0; i < 200; i++) W.ereignisse.melde('viel', { t: von + m * 60 + i * 0.25, x: (i * 37) % 2304, z: (i * 91) % 2304, taeter: 'x' + i }); } });
  V.springe(3600); let maxMs = 0; for (let i = 0; i < 60; i++) { const a = process.hrtime.bigint(); V.schritt(); maxMs = Math.max(maxMs, Number(process.hrtime.bigint() - a) / 1e6); }
  const flut = n12 === 12000 && V.ereignisse.verworfen === 0 && maxMs < 8;
  const ok = teil1 && ungueltig && verschachtelt && flut;
  return { ok, info: `${info1} · ungültige Sprünge abgelehnt ${ungueltig} · Sprung im Sprung abgelehnt ${verschachtelt} · 12 000 Meldungen: an ${n12}, längste Runde ${maxMs.toFixed(2)} ms` };
});

// ---------- FU5 Ereignisweg ----------
pruefe('FU5', 'Ereignis: gemeldet in Runde n, an in Runde n+1; Zeugen nach Sicht und Gehör; über 200 je Spielminute gezählt; Chronik eine Spielwoche, dann Zahl je Gebiet', () => {
  if (!F) return ohneKern();
  const W = F.neueWelt({ saat: 5 });
  // Zeugen: vier Figuren um den Tatort (1000, 1000); eine Wand blockt die Sicht zur Figur 'hinterwand'
  W.stufen.spieler(1000, 1000);
  W.stufen.figur('nah10', 1010, 1000); W.stufen.figur('hinterwand', 1000, 1012); W.stufen.figur('hoer40', 1040, 1000); W.stufen.figur('weg200', 1200, 1000);
  W.setzeSicht((ax, az, bx, bz) => !(bz > az + 5));                 // alles „hinter“ z+5 ist verdeckt
  let gemeldetIn = -1; const an = [];
  W.anmelden('melder', { reihe: 'leute', schritt(W) { if (W.runde === 10) { gemeldetIn = W.runde; W.ereignisse.melde('schlag', { x: 1000, z: 1000, taeter: 'spieler', sicht: 30, hoer: 50 }); } } });
  W.ereignisse.hoere(e => an.push({ runde: W.runde, e }), ['schlag']);
  for (let i = 0; i < 15; i++) W.schritt();
  const e = an[0] && an[0].e, zeugen = e ? Object.fromEntries((e.zeugen || []).map(z => [z.id, z.gesehen ? 'gesehen' : 'gehört'])) : {};
  const weg = an.length === 1 && an[0].runde === gemeldetIn + 1;
  const zeugenOk = zeugen.nah10 === 'gesehen' && zeugen.hinterwand === 'gehört' && zeugen.hoer40 === 'gehört' && !('weg200' in zeugen);
  // Grenze: 250 Meldungen in derselben Spielminute → 200 verteilt, 50 gezählt
  const W2 = F.neueWelt({ saat: 6 }); let n = 0; W2.ereignisse.hoere(() => n++, ['flut']);
  W2.anmelden('flut', { reihe: 'folgen', schritt(W) { if (W.runde === 1) for (let i = 0; i < 250; i++) W.ereignisse.melde('flut', { x: 0, z: 0 }); } });
  for (let i = 0; i < 3; i++) W2.schritt();
  const grenze = n === 200 && W2.ereignisse.verworfen === 50;
  // Chronik (Dudel, 10.12., 18:40): die Tat mit Zeugen steht einzeln drin, nach 6 Tagen noch, nach 8 Tagen nur als Zahl je Gebiet
  W.setzeGebiet(() => 'Probe');
  const c0 = W.chronik.taten.length === 1 && JSON.stringify(W.chronik.taten[0].gesehen) === '["nah10"]';
  W.springe(6 * 86400); const c6 = W.chronik.taten.length === 1;
  W.springe(2 * 86400); const c8 = W.chronik.taten.length === 0 && W.chronik.gebiete['–'] === 1;
  // Hörer bekommt nur seine Arten (Meldungen mit eigener Zeit in einer früheren Spielminute: die jetzige ist schon voll)
  let fremdeArt = 0; W2.ereignisse.hoere(() => fremdeArt++, ['schlag']); W2.anmelden('flut2', { reihe: 'folgen', ohneZustand: true, schritt(W) { if (W.runde === 5) W.ereignisse.melde('flut', { x: 0, z: 0, t: W.uhr.t - 120 }); } }); for (let i = 0; i < 3; i++) W2.schritt();
  let eigeneArt = 0; W2.ereignisse.hoere(() => eigeneArt++, ['flut']); W2.anmelden('flut3', { reihe: 'folgen', ohneZustand: true, schritt(W) { if (W.runde === 8) W.ereignisse.melde('flut', { x: 0, z: 0, t: W.uhr.t - 240 }); } }); for (let i = 0; i < 3; i++) W2.schritt();
  const filter = fremdeArt === 0 && eigeneArt === 1;   // Gegenstück: der Hörer für „flut“ bekommt sie (sonst wäre die Probe zahnlos)
  // ferne Zeugen nur als Zahl (Bauzettel 2.4)
  const W3 = F.neueWelt({ saat: 8 }); W3.stufen.spieler(0, 0); W3.stufen.figur('fernzeuge', 2000, 2000); W3.schritt(); let e3 = null; W3.ereignisse.hoere(e => { e3 = e; }, ['schuss']);
  W3.ereignisse.melde('schuss', { x: 2005, z: 2000, taeter: 'jemand', sicht: 60, hoer: 200 }); W3.schritt();
  const fern = !!e3 && e3.zeugen.length === 0 && e3.zeugenFern === 1 && W3.chronik.taten.length === 1;
  // Chronik, Taten aus einem Sprung in umgekehrter Zeitfolge (Befund 7); der Melder gibt die Zeugen selbst mit
  const W4 = F.neueWelt({ saat: 9 }); const v4 = W4.uhr.t;
  W4.anmelden('rueck', { reihe: 'stadt', ohneZustand: true, springe(von, bis, W) { if (bis - von === 7 * 86400) { W.ereignisse.melde('tat', { t: von + 6 * 86400, taeter: 'a', zeugen: [{ id: 'z', gesehen: true }] }); W.ereignisse.melde('tat', { t: von + 0.5 * 86400, taeter: 'b', zeugen: [{ id: 'z', gesehen: true }] }); } } });
  W4.springe(7 * 86400); W4.schritt(); const vor4 = W4.chronik.taten.length; W4.springe(86400);
  const sortiert = vor4 === 2 && W4.chronik.taten.length === 1 && W4.chronik.taten[0].taeter === 'a';
  // Chronik faltet auch im normalen Lauf ohne Sprung (Befund 8): 7 Spieltage und eine Spielminute Schritte
  const W5 = F.neueWelt({ saat: 10 }); W5.ereignisse.melde('tat', { taeter: 'c', zeugen: [{ id: 'z', gesehen: false }] }); W5.schritt();
  const lauf5 = W5.chronik.taten.length === 1; for (let i = 0; i < (7 * 86400 + 120) / (F.DT * F.TEMPO); i++) W5.schritt();
  const normal = lauf5 && W5.chronik.taten.length === 0 && W5.chronik.gebiete['–'] === 1;
  const chronik = c0 && c6 && c8 && filter && fern && sortiert && normal;
  return { ok: weg && zeugenOk && grenze && chronik, info: `Weg=${weg} Zeugen=${JSON.stringify(zeugen)} Grenze: verteilt ${n}, verworfen ${W2.ereignisse.verworfen} · Chronik: sofort ${c0}, nach 6 Tagen ${c6}, nach 8 Tagen ${c8} ${JSON.stringify(W.chronik.gebiete)}, unsortiert ${sortiert}, ohne Sprung ${normal} · Arten-Filter ${filter} · fern als Zahl ${fern}` };
});

// ---------- FU6 Speicherweg ----------
pruefe('FU6', 'Speichern → Text → frische Welt → Laden: gleiche Prüfsumme, auch nach 10 weiteren Minuten; kaputt/fehlt/fremd abgelehnt ohne Änderung', () => {
  if (!F) return ohneKern();
  const A = F.neueWelt({ saat: 11 }); probeSystem(A, { befehle, meldeJeRunde: 97 });
  for (let i = 0; i < RUNDEN_10MIN; i++) A.schritt();
  const text = A.speichere();
  const B = F.neueWelt({ saat: 999 }); probeSystem(B, { befehle, meldeJeRunde: 97 }); B.zufall('verkehr').zahl(); B.rest = 0.01;
  const r = B.lade(text); const restNull = B.rest === 0;
  const neuerStrom = A.zufall('leute').zahl() === B.zufall('leute').zahl();
  const gleich = r.ok && A.pruefsumme() === B.pruefsumme();
  for (let i = 0; i < RUNDEN_10MIN; i++) { A.schritt(); B.schritt(); }
  const weiter = A.pruefsumme() === B.pruefsumme();
  const proben = {};
  const versuch = (name, aendern) => {
    const C = F.neueWelt({ saat: 5 }); probeSystem(C); const vor = C.pruefsumme();
    const d = JSON.parse(text); aendern(d); const rr = C.lade(JSON.stringify(d));
    proben[name] = !rr.ok && !!rr.grund && C.pruefsumme() === vor;
  };
  versuch('kaputt', d => { d.teile.probe.punkte[0] = 'x'; F.siegeln(d); });
  versuch('fehlt', d => { delete d.teile.probe; F.siegeln(d); });
  versuch('siegel', d => { d.teile.probe.zaehler += 1; });                        // ohne neues Siegel
  versuch('fremd', d => { d.teile.unbekannt = { x: 1 }; F.siegeln(d); });          // Teil, den diese Welt nicht kennt
  versuch('stufen_doppelt', d => { d.teile.stufen.figuren.push(['p', 1, 1, 'fern'], ['p', 2, 2, 'fern']); F.siegeln(d); });
  versuch('stufen_kontingent', d => { for (let i = 0; i < 200; i++) d.teile.stufen.figuren.push(['n' + i, 1, 1, 'nah']); F.siegeln(d); });
  versuch('halb', d => { d.teile.uhr = { t: 'kaputt' }; F.siegeln(d); });         // Uhr kaputt: Probe darf vorher nicht schon geschrieben sein
  const vollstaendig = A.fehlende().length === 0 && 'probe' in JSON.parse(text).teile && 'uhr' in JSON.parse(text).teile && 'ereignisse' in JSON.parse(text).teile;
  // Rückrollen: pruefe sagt gut, schreibe wirft – nichts darf geändert bleiben (Befund 2)
  const R = F.neueWelt({ saat: 12 }); const rz = { v: 1 }; R.anmelden('a', { reihe: 'stadt', zustand: { lies: () => ({ v: rz.v }), pruefe: () => true, schreibe: d => { rz.v = d.v; } } });
  R.anmelden('wirft', { reihe: 'folgen', zustand: { lies: () => ({}), pruefe: () => true, schreibe: () => { throw new Error('kaputt beim Schreiben'); } } });
  const rText = (() => { const S = F.neueWelt({ saat: 12 }); const sz = { v: 42 }; S.anmelden('a', { reihe: 'stadt', zustand: { lies: () => ({ v: sz.v }), pruefe: () => true, schreibe: () => {} } }); S.anmelden('wirft', { reihe: 'folgen', zustand: { lies: () => ({}), pruefe: () => true, schreibe: () => {} } }); S.schritt(); return S.speichere(); })();
  const rVor = R.pruefsumme(), rr = R.lade(rText), zurueck = !rr.ok && /schreiben/.test(rr.grund) && R.pruefsumme() === rVor && rz.v === 1;
  const ok = gleich && weiter && neuerStrom && restNull && Object.values(proben).every(Boolean) && vollstaendig && zurueck;
  return { ok, info: `geladen=${r.ok} gleich=${gleich} weiter=${weiter} neuer Strom gleich=${neuerStrom} rest=0 ${restNull} Gegenstände=${JSON.stringify(proben)} vollständig=${vollstaendig} Rückrollen=${zurueck}` };
});

// ---------- FU7 Stufen ----------
// Drei Stufen nah, mittel, fern (Dudel, 10.12., 18:39, Karte „Wie viele Stufen“).
pruefe('FU7', 'Stufen nah/mittel/fern mit 3 500 Probe-Punkten: Kontingente gehalten, kein Flackern an beiden Grenzen, Wechsel je Runde begrenzt, Runde unter 4 ms', () => {
  if (!F) return ohneKern();
  const W = F.neueWelt({ saat: 21 }), z = F.zufall(21), K = W.stufen.grenzen;
  for (let i = 0; i < 3500; i++) W.stufen.figur('p' + i, z.zahl() * 2304, z.zahl() * 2304);
  // dichte Ecke: 400 Punkte im Umkreis von 60 m (mehr als das Kontingent nah)
  for (let i = 0; i < 400; i++) W.stufen.figur('d' + i, 1500 + (z.zahl() - .5) * 120, 1500 + (z.zahl() - .5) * 120);
  let maxNah = 0, maxMittel = 0, maxWechsel = 0, zeit = 0, runden = 0;
  const weg = [[200, 200], [1500, 1500], [2100, 400]];
  for (const [x, zz] of weg) { W.stufen.spieler(x, zz); for (let i = 0; i < 300; i++) { const a = process.hrtime.bigint(); W.schritt(); zeit += Number(process.hrtime.bigint() - a) / 1e6; runden++; maxNah = Math.max(maxNah, W.stufen.zahl('nah')); maxMittel = Math.max(maxMittel, W.stufen.zahl('mittel')); maxWechsel = Math.max(maxWechsel, W.stufen.wechselLetzteRunde); } }
  // Flackern: eigene, dünne Welt (sonst misst die Prüfung das Kontingent oder den Nachlauf nach einem Sprung des Spielers – Befund 10.12., 18:5x).
  // Spieler steht erst ruhig knapp außerhalb, dann pendelt er so, dass der Punkt zwischen „knapp drinnen“ und „knapp draußen“ wechselt.
  const R = F.neueWelt({ saat: 22 }); R.stufen.figur('rand', 1000, 1000); for (let i = 0; i < 20; i++) R.stufen.figur('q' + i, 1000 + i * 37, 1300 - i * 11);
  const pendel = (grenze) => { R.stufen.spieler(1000 + grenze + 8, 1000); for (let i = 0; i < 60; i++) R.schritt(); let w = 0, vorher = R.stufen.ist('rand');
    for (let i = 0; i < 400; i++) { R.stufen.spieler(1000 + (i % 2 ? grenze - 3 : grenze + 8), 1000); R.schritt(); const st = R.stufen.ist('rand'); if (st !== vorher) w++; vorher = st; } return w; };
  const wechsel = pendel(K.nah), wechselM = pendel(K.mittel);
  // nichts hängt: nach dem Sprung des Spielers weit weg ist der Punkt nach begrenzter Zeit fern
  R.stufen.spieler(1000, 1100); for (let i = 0; i < 60; i++) R.schritt(); const vorFern = R.stufen.ist('rand');
  R.stufen.spieler(0, 2304); let rundenBisFern = 0; while (R.stufen.ist('rand') !== 'fern' && rundenBisFern < 10 * SEK) { R.schritt(); rundenBisFern++; }
  const mittel = zeit / runden;
  // Zeit wie im Spiel: 2 Spieler, Meldungsschübe (200 je Spielminute, 30 Taten wirken lange), Spieler springen alle 10 Runden; p99 je ganze Runde
  const L = F.neueWelt({ saat: 23 }), zl = F.zufall(23); for (let i = 0; i < 3500; i++) L.stufen.figur('p' + i, zl.zahl() * 2304, zl.zahl() * 2304);
  L.anmelden('schub', { reihe: 'folgen', ohneZustand: true, schritt(W) { if (W.runde % 120 === 1) for (let i = 0; i < 200; i++) W.ereignisse.melde(i < 30 ? 'schiesserei' : 'laerm', { x: zl.zahl() * 2304, z: zl.zahl() * 2304, taeter: 't' + i, dauer: i < 30 ? 3600 : 30, tat: i < 30 }); } });
  const zeiten = []; for (let i = 0; i < 1200; i++) { if (i % 10 === 0) { L.stufen.spieler(zl.zahl() * 2304, zl.zahl() * 2304, 's1'); L.stufen.spieler(zl.zahl() * 2304, zl.zahl() * 2304, 's2'); } const a = process.hrtime.bigint(); L.schritt(); zeiten.push(Number(process.hrtime.bigint() - a) / 1e6); }
  zeiten.sort((a, b) => a - b); const p99 = zeiten[Math.floor(zeiten.length * 0.99)], spitze = zeiten[zeiten.length - 1];
  // Heben bei vollem Mittel-Kontingent (Befund 5): Zeuge einer Tat weit weg von den Spielern wird binnen 10 Runden mittel
  W.stufen.spieler(1500, 1500); for (let i = 0; i < 30; i++) W.schritt(); W.stufen.figur('zeuge', 200, 2200); for (let i = 0; i < 30; i++) W.schritt();
  const vollM = W.stufen.zahl('mittel') === K.kontingentMittel; W.ereignisse.melde('schuss', { x: 205, z: 2200, taeter: 'jemand', dauer: 600 });
  let gehoben = -1; for (let i = 0; i < 10; i++) { W.schritt(); if (W.stufen.ist('zeuge') !== 'fern') { gehoben = i + 1; break; } }
  // Kein Wechsel von oder nach nah im Bild (Grundsatz 8); außer Sicht wechselt er sofort
  const B2 = F.neueWelt({ saat: 24 }); B2.stufen.figur('blick', 1000, 1000); B2.stufen.spieler(1010, 1000); B2.schritt(); let imBild = true; B2.stufen.setzeImBild(() => imBild);
  B2.stufen.spieler(1300, 1000); for (let i = 0; i < 5; i++) B2.schritt(); const bleibt = B2.stufen.ist('blick') === 'nah'; imBild = false; B2.schritt(); const geht = B2.stufen.ist('blick') !== 'nah';
  // Neue Figur (jemand tritt aus einer Tür, Stufe 2 Runde 3, 12.12.): auch im Bild wird sie beim ersten Einstufen sofort nah – sonst liefe sie im Takt „fern“ vor den Augen des Spielers. Danach gilt die Regel wie für alle; „neu“ reist im Spielstand mit.
  const B3 = F.neueWelt({ saat: 26 }); B3.stufen.spieler(1000, 1000); B3.stufen.setzeImBild(() => true); B3.schritt(); B3.stufen.figur('tuer', 1040, 1000); B3.schritt(); const neuNah = B3.stufen.ist('tuer') === 'nah';
  B3.stufen.spieler(1400, 1000); for (let i = 0; i < 5; i++) B3.schritt(); const neuDanach = B3.stufen.ist('tuer') === 'nah';
  const B4 = F.neueWelt({ saat: 27 }); B4.stufen.spieler(1000, 1000); B4.stufen.setzeImBild(() => true); B4.schritt(); B4.stufen.figur('tuer2', 1040, 1000); const st4 = B4.speichere();
  const B5 = F.neueWelt({ saat: 27 }); B5.stufen.setzeImBild(() => true); const l5 = B5.lade(st4); B5.schritt(); B4.schritt(); const neuGeladen = l5.ok && B5.stufen.ist('tuer2') === 'nah' && B4.pruefsumme() === B5.pruefsumme();
  // Takt der Mittelstufe: mittel rechnet jede sechste Runde, nah jede Runde
  const T6 = F.neueWelt({ saat: 25 }); T6.stufen.figur('m', 1300, 1000); T6.stufen.figur('n', 1010, 1000); T6.stufen.spieler(1000, 1000); T6.schritt(); let dm = 0, dn = 0;
  for (let i = 0; i < 60; i++) { T6.schritt(); if (T6.stufen.istDran('m')) dm++; if (T6.stufen.istDran('n')) dn++; }
  const takt = T6.stufen.ist('m') === 'mittel' && dm === 10 && dn === 60;
  // Abstand zum nächsten Spieler (Stufe 2, 12.12.: wer bei vollem Kontingent fern bleibt, aber nah am Spieler geht, braucht ihn): nach jeder Runde aktuell, unbekannte Figur unendlich, auch nach dem Laden
  T6.stufen.spieler(1900, 1000, 's2'); T6.schritt(); const abstand = typeof T6.stufen.abstand === 'function' && Math.abs(T6.stufen.abstand('m') - 300) < 1e-9 && Math.abs(T6.stufen.abstand('n') - 10) < 1e-9 && T6.stufen.abstand('gibtsnicht') === Infinity
    && (() => { T6.stufen.figur('frisch', 1005, 1000); if (T6.stufen.abstand('frisch') !== Infinity) return false; const st = T6.speichere(), Z = F.neueWelt({ saat: 25 }); if (!Z.lade(st).ok || Z.stufen.abstand('m') !== Infinity) return false; Z.schritt(); return Math.abs(Z.stufen.abstand('m') - 300) < 1e-9 && Math.abs(Z.stufen.abstand('frisch') - 5) < 1e-9; })();
  const ok = maxNah <= K.kontingentNah && maxMittel <= K.kontingentMittel && maxMittel > 0 && maxWechsel <= K.wechselJeRunde && wechsel <= 1 && wechselM <= 1 && vorFern === 'nah' && R.stufen.ist('rand') === 'fern' && mittel < 4 && p99 < 4 && vollM && gehoben > 0 && bleibt && geht && takt && neuNah && neuDanach && neuGeladen && abstand;
  return { ok, info: `max nah ${maxNah}/${K.kontingentNah}, max mittel ${maxMittel}/${K.kontingentMittel}, max Wechsel ${maxWechsel}/${K.wechselJeRunde}, Flackern nah ${wechsel} mittel ${wechselM}, vorher ${vorFern}, bis fern ${rundenBisFern} Runden, Runde im Mittel ${mittel.toFixed(3)} ms · wie im Spiel p99 ${p99.toFixed(2)} ms, Spitze ${spitze.toFixed(2)} ms · Heben bei vollem Kontingent (${vollM}) nach ${gehoben} Runden · im Bild bleibt ${bleibt}, außer Sicht ${geht} · neue Figur im Bild sofort nah ${neuNah}, danach wie alle ${neuDanach}, nach dem Laden ${neuGeladen} · Takt mittel ${dm}/60, nah ${dn}/60 · Abstand zum nächsten Spieler ${abstand}` };
});

// ---------- FU8 Tasten ----------
// Soll: Gesamtplan Teil F „Tasten einzeln“ (F2, F4, F5, 10.12.) und Stufe 3 S3-1 (G Hupe), S3-2 (Strg links Hinablassen). Stelle der Taste (KeyboardEvent.code).
const TASTEN_SOLL = {
  vor: ['KeyW'], links: ['KeyA'], zurueck: ['KeyS'], rechts: ['KeyD'], rennen: ['ShiftLeft', 'ShiftRight'], springen: ['Space'], handbremse: ['Space'],
  handlung: ['KeyE'], auto: ['KeyF'], menue: ['KeyQ'], stadtplan: ['KeyM'], sicht: ['KeyV'], gang1: ['Digit1'], gang2: ['Digit2'], gang3: ['Digit3'], gang4: ['Digit4'],
  rueckwaerts: ['KeyR'], hupe: ['KeyG'], armbanduhr: ['KeyZ'] /* deutsche Tastatur: Y */, portemonnaie: ['KeyB'], beutel: ['Tab'], pause: ['Escape'], hinablassen: ['ControlLeft'],
  kamera_links: ['ArrowLeft'], kamera_rechts: ['ArrowRight'], kamera_hoch: ['ArrowUp'], kamera_runter: ['ArrowDown'], schulter: []
};
pruefe('FU8', 'Tastentabelle gleich Teil F; Motor fragt keine Taste direkt ab; Test-Tasten nur im Entwickler-Modus', () => {
  const datei = path.join(ROOT, 'daten/tasten.json');
  if (!fs.existsSync(datei)) return { ok: false, info: 'daten/tasten.json fehlt' };
  const T = JSON.parse(fs.readFileSync(datei, 'utf8')).handlungen, abw = [];
  for (const [h, soll] of Object.entries(TASTEN_SOLL)) { const ist = T[h] && T[h].tasten || null; if (!ist || JSON.stringify([...ist].sort()) !== JSON.stringify([...soll].sort()) || T[h].entwickler) abw.push(h + ': ' + JSON.stringify(ist)); }
  for (const [h, v] of Object.entries(T)) if (!(h in TASTEN_SOLL) && !v.entwickler) abw.push(h + ': nicht in Teil F und nicht Entwickler');
  // Doppelt belegt außerhalb der erlaubten Paare (Leertaste zu Fuß/Auto, WASD zu Fuß/Auto stehen als eine Handlung)
  const belegt = {}; for (const [h, v] of Object.entries(T)) for (const k of v.tasten) (belegt[k] = belegt[k] || []).push(h);
  const doppelt = Object.entries(belegt).filter(([k, hs]) => hs.length > 1 && !(k === 'Space' && hs.every(h => ['springen', 'handbremse', 'flug_hoch'].includes(h))) && !(k === 'ControlLeft' && hs.every(h => ['hinablassen', 'flug_runter'].includes(h))));
  const motor = fs.readFileSync(path.join(ROOT, 'tools/grund/grund_motor.html'), 'utf8');
  // kein Tastenname im Motor (die Tabelle wird hineingebaut und steht nicht in grund_motor.html); dazu keine Abfrage über e.key (Befund 10)
  const direkt = (motor.match(/['"](Key[A-Z]|Digit\d|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Control(Left|Right)|Space|Escape|Tab)['"]|\.(Key[A-Z]|Digit\d|Arrow(Up|Down|Left|Right)|ShiftLeft|ShiftRight|ControlLeft|Space)\b|e\.key\b|startsWith\(['"](Arrow|Key|Digit)/g) || []);
  return { ok: abw.length === 0 && doppelt.length === 0 && direkt.length === 0, info: `Abweichungen ${abw.length} ${abw.slice(0, 4).join('; ')} · doppelt ${JSON.stringify(doppelt)} · direkte Abfragen im Motor ${direkt.length}` };
});

// ---------- FU9 kein Math.random in der Simulation, kein Preis außerhalb der Warentabelle ----------
pruefe('FU9', 'Kein Math.random im Kern; Preise nur in daten/waren.json', () => {
  if (!F) return ohneKern();
  const kern = fs.readFileSync(KERN, 'utf8').replace(/\/\/.*$/gm, '');
  const zufall = (kern.match(/Math\.random/g) || []).length;
  const waren = path.join(ROOT, 'daten/waren.json'); const W = fs.existsSync(waren) ? JSON.parse(fs.readFileSync(waren, 'utf8')) : null;
  const tabelle = !!W && typeof W.waren === 'object' && typeof F.ware === 'function';
  const motor = fs.readFileSync(path.join(ROOT, 'tools/grund/grund_motor.html'), 'utf8');
  const preise = ((kern + motor).match(/["']?preis\w*["']?\s*[:=]\s*["']?\d/gi) || []).length;
  return { ok: zufall === 0 && tabelle && preise === 0, info: `Math.random ${zufall}, Warentabelle ${tabelle}, Preise im Code ${preise}` };
});

// ---------- Ausgabe ----------
const gruen = ergebnis.filter(e => e.ok).length;
if (process.argv.includes('--json')) console.log(JSON.stringify(ergebnis));
else { for (const e of ergebnis) console.log(`${e.ok ? 'grün' : 'ROT '} ${e.nr} ${e.text}\n      ${e.info}`); console.log(`Fundament: ${gruen} von ${ergebnis.length} grün` + (process.env.FUNDAMENT_GEGENPROBE ? ` (Gegenprobe ${process.env.FUNDAMENT_GEGENPROBE})` : '')); }
process.exit(gruen === ergebnis.length ? 0 : 1);
