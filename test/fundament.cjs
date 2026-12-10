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
  return { ok: werte.size === 1 && !werte.has('nie erreicht'), info: JSON.stringify(summen) };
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
  const ok = s.springeRufe.length === 1 && s.springeRufe[0][0] === von && s.springeRufe[0][1] === von + 3 * 86400 && zweit.rufe === 1 && uhr && W.ereignisse.verworfen === 0 && angekommen === 1000;
  return { ok, info: `Rufe probe=${s.springeRufe.length} zweit=${zweit.rufe} Uhr=${uhr} verworfen=${W.ereignisse.verworfen} angekommen=${angekommen}` };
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
  const chronik = c0 && c6 && c8;
  return { ok: weg && zeugenOk && grenze && chronik, info: `Weg=${weg} Zeugen=${JSON.stringify(zeugen)} Grenze: verteilt ${n}, verworfen ${W2.ereignisse.verworfen} · Chronik: sofort ${c0}, nach 6 Tagen ${c6}, nach 8 Tagen ${c8} ${JSON.stringify(W.chronik.gebiete)}` };
});

// ---------- FU6 Speicherweg ----------
pruefe('FU6', 'Speichern → Text → frische Welt → Laden: gleiche Prüfsumme, auch nach 10 weiteren Minuten; kaputt/fehlt/fremd abgelehnt ohne Änderung', () => {
  if (!F) return ohneKern();
  const A = F.neueWelt({ saat: 11 }); probeSystem(A, { befehle, meldeJeRunde: 97 });
  for (let i = 0; i < RUNDEN_10MIN; i++) A.schritt();
  const text = A.speichere();
  const B = F.neueWelt({ saat: 999 }); probeSystem(B, { befehle, meldeJeRunde: 97 });
  const r = B.lade(text);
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
  versuch('fremd', d => { d.teile.probe.zaehler += 1; });                         // ohne neues Siegel
  versuch('halb', d => { d.teile.uhr = { t: 'kaputt' }; F.siegeln(d); });         // Uhr kaputt: Probe darf vorher nicht schon geschrieben sein
  const vollstaendig = A.fehlende().length === 0 && 'probe' in JSON.parse(text).teile && 'uhr' in JSON.parse(text).teile && 'ereignisse' in JSON.parse(text).teile;
  const ok = gleich && weiter && Object.values(proben).every(Boolean) && vollstaendig;
  return { ok, info: `geladen=${r.ok} gleich=${gleich} weiter=${weiter} Gegenstände=${JSON.stringify(proben)} vollständig=${vollstaendig}` };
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
  const ok = maxNah <= K.kontingentNah && maxMittel <= K.kontingentMittel && maxMittel > 0 && maxWechsel <= K.wechselJeRunde && wechsel <= 1 && wechselM <= 1 && vorFern === 'nah' && R.stufen.ist('rand') === 'fern' && mittel < 4;
  return { ok, info: `max nah ${maxNah}/${K.kontingentNah}, max mittel ${maxMittel}/${K.kontingentMittel}, max Wechsel ${maxWechsel}/${K.wechselJeRunde}, Flackern nah ${wechsel} mittel ${wechselM}, vorher ${vorFern}, bis fern ${rundenBisFern} Runden, Runde im Mittel ${mittel.toFixed(3)} ms` };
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
  const direkt = (motor.match(/e\.code\s*===|taste\.(Key|Arrow|Shift|Space|Digit|Control|Escape|Tab)\w*/g) || []);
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
  const preise = ((kern + motor).match(/preis\w*\s*[:=]\s*\d/gi) || []).length;
  return { ok: zufall === 0 && tabelle && preise === 0, info: `Math.random ${zufall}, Warentabelle ${tabelle}, Preise im Code ${preise}` };
});

// ---------- Ausgabe ----------
const gruen = ergebnis.filter(e => e.ok).length;
if (process.argv.includes('--json')) console.log(JSON.stringify(ergebnis));
else { for (const e of ergebnis) console.log(`${e.ok ? 'grün' : 'ROT '} ${e.nr} ${e.text}\n      ${e.info}`); console.log(`Fundament: ${gruen} von ${ergebnis.length} grün` + (process.env.FUNDAMENT_GEGENPROBE ? ` (Gegenprobe ${process.env.FUNDAMENT_GEGENPROBE})` : '')); }
process.exit(gruen === ergebnis.length ? 0 : 1);
