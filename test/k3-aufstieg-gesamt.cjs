// THE BLOCK – Prüfung Aufstieg (Ruf) in der Gesamtwelt (Paket A4, Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1440-ausbau-a; Bauzettel docs/plan/bauzettel-aufstieg-ab.md).
// Regel 11 des Kurzstands (F75): der Ruf liest Betriebe und Leute II – hier mit den echten Kernen in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A): ein echter Ladenüberfall,
// ein echter Raub an einem Läufer (Leute II, berauben), Polizei und Leute laufen mit. Vor der Verknüpfung in gesamt.js geschrieben (Ausgangswert art/karte3/aufstieg-gesamt-ausgangswert.txt).
// Daten: das Objekt D der Probe-Spieldatei Gamedesign (F58), je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66). Aufruf: node test/k3-aufstieg-gesamt.cjs [--ohne-gegenproben] [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GR1 Ruf in der Gesamtwelt', 'GR2 Ladenüberfall', 'GR3 Raub an einem Läufer', 'GR4 Gleichlauf', 'GR5 Stiller Alarm an die Polizei', 'GR6 Festnahme kostet Ruf'];
const SOLL = { ueberfall: 2, raub: 1, spielsek: 30, festnahme_anteil: 0.25 };   // A12b: Festnahme kostet ein Viertel des Rufs (abgerundet)
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), neueD = () => JSON.parse(DSTR), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Aufstieg in der Gesamtwelt (test/k3-aufstieg-gesamt.cjs) ===');
const KIOSK = D0.k3w.laeden.filter(l => l.art === 'kiosk' && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1).sort((a, b) => a.id < b.id ? -1 : 1)[0];
const MARKT = D0.orte.find(o => o.n === 'Test: Leute II – Markt (ansprechen, bedrohen, bestechen)');
function welt(saat = 7) { const T = GS.baue(M, neueD(), { saat, start: TAG + 12 * 3600 }); T.W.spieler = { x: KIOSK.tuer[0], y: KIOSK.tuer[1], blick: 0, tempo: 0 }; return T; }
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const an_tuer = T => { T.W.spieler.x = KIOSK.tuer[0]; T.W.spieler.y = KIOSK.tuer[1]; };
let summe1 = null;

// ---------- GR1 angemeldet, Ruf 0 ----------
{ const f = [], T = welt(); if (!T.Au) f.push('Aufstieg ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.AU)'); else { spielmin(T, 1); if (T.Au.ruf !== 0) f.push('Ruf am Start ' + T.Au.ruf); }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'angemeldet, Ruf 0'); }

// ---------- GR2 echter Ladenüberfall (7 echte Sekunden an der Tür) ----------
{ const f = []; let beleg = '';
  const T = welt(); if (!T.Au || !T.Be) f.push('Fall leer'); else { spielmin(T, 1); an_tuer(T); const b0 = T.Be.z.beute_pf, r = T.Be.ueberfall(KIOSK.id); T.W.laufe_echt(8); T.W.laufe_echt(0.2);
    const bt = T.Be.z.beute_pf - b0; if (!r.ok || !(bt > 0)) f.push('Fall leer: Überfall ' + JSON.stringify(r) + ', Beute ' + bt); else if (T.Au.ruf !== SOLL.ueberfall) f.push('Überfall mit ' + bt / 100 + ' DM Beute: Ruf ' + T.Au.ruf + ' statt ' + SOLL.ueberfall);
    summe1 = T.W.pruefsumme(); beleg = KIOSK.id + ' überfallen (' + bt / 100 + ' DM): Ruf ' + T.Au.ruf; }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg); }

// ---------- GR3 echter Raub an einem Läufer am Markt (Leute II): wer nachgibt und Geld hat, gibt Beute – Ruf +1 ----------
{ const f = []; let beleg = '';
  const T = welt(); if (!T.Au || !T.N2 || !T.F) f.push('Fall leer: ' + JSON.stringify([!!T.Au, !!T.N2, !!T.F]));
  else { T.W.spieler.x = MARKT.x; T.W.spieler.y = MARKT.z; spielmin(T, 2); const versucht = new Set(); let mit = 0, ohne = 0, r0 = T.Au.ruf;
    for (let k = 0; k < 40 && mit < 1; k++) { const m = T.F.leute.find(q => !versucht.has(q.nr) && T.F.K[q.e][2] === 'gehweg'); if (!m) { spielmin(T, 1); continue; } versucht.add(m.nr);
      const q = T.F.lage(m); T.W.spieler.x = q.x + 1; T.W.spieler.y = q.y; const b0 = T.N2.z.beute_pf, a = T.N2.berauben(m); T.W.laufe_echt(0.2);
      if (T.N2.z.beute_pf > b0) { mit++; if (T.Au.ruf !== r0 + SOLL.raub) f.push('Raub mit Beute: Ruf ' + T.Au.ruf + ' statt ' + (r0 + SOLL.raub)); } else { ohne++; if (T.Au.ruf !== r0) f.push('Raub ohne Beute (' + (a && a.ausgang) + '): Ruf ' + T.Au.ruf); } r0 = T.Au.ruf; }
    if (!mit) f.push('Fall leer: kein Raub mit Beute in ' + versucht.size + ' Versuchen'); beleg = mit + ' Raub mit Beute (+1), ' + ohne + ' ohne (0)'; }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg); }

// ---------- GR4 Gleichlauf ----------
{ const f = []; if (summe1 === null) f.push('Fall leer: GR2 lief nicht'); else { const T = welt(); spielmin(T, 1); an_tuer(T); T.Be.ueberfall(KIOSK.id); T.W.laufe_echt(8); T.W.laufe_echt(0.2); const s2 = T.W.pruefsumme(); if (s2 !== summe1) f.push('Prüfsumme ' + s2 + ' ≠ ' + summe1); }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + summe1); }

// ---------- GR5 stiller Alarm (A12b, Entscheidung des Projektinhabers 29.11.): zweiter Überfall im aufgerüsteten Kiosk → der Laden meldet sofort (Quelle „laden“), auch wenn der Spieler noch dort ist ----------
{ const f = []; let beleg = '';
  const T = welt(); if (!T.Be || !T.P) f.push('Fall leer'); else { spielmin(T, 1); an_tuer(T);
    const nrs = () => T.W.ereignisse.aktiv.filter(e => e.art === 'ueberfall_laden' && e.daten && e.daten.laden === KIOSK.id).map(e => e.nr);
    T.Be.ueberfall(KIOSK.id); T.W.laufe_echt(8); T.W.laufe_echt(2); const n1 = nrs()[0], m1 = T.P.meldungen.filter(m => m.quelle === 'laden' && m.tat === n1).length;
    if (n1 === undefined) f.push('Fall leer: erster Überfall ohne Ereignis'); else if (m1) f.push('erster Überfall: Laden meldet sofort (' + m1 + ')');
    an_tuer(T); const r2 = T.Be.ueberfall(KIOSK.id); T.W.laufe_echt(8); T.W.laufe_echt(2); const n2 = nrs().find(n => n !== n1);
    const m2 = T.P.meldungen.filter(m => m.quelle === 'laden' && m.tat === n2).length, offen = T.P.laden.filter(q => q.key === n2).length;
    if (!r2.ok || n2 === undefined) f.push('Fall leer: zweiter Überfall ' + JSON.stringify(r2)); else if (m2 !== 1 || offen) f.push('zweiter Überfall (aufgerüstet): ' + m2 + ' Meldungen des Ladens, ' + offen + ' verzögerte noch offen');
    beleg = KIOSK.id + ': erster Überfall ohne Sofortmeldung, zweiter stiller Alarm → Meldung des Ladens ' + m2 + ', Fahndung Stufe ' + T.P.fahndung.stufe; }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg); }

// ---------- GR6 Festnahme (Zähler der Polizei II) kostet ein Viertel des Rufs (A12b, Entscheidung des Projektinhabers 29.11.) ----------
{ const f = []; const T = welt(); if (!T.Au || !T.Q) f.push('Fall leer'); else { spielmin(T, 1); T.Au.ruf = 41; T.Q.z.festnahmen = (T.Q.z.festnahmen || 0) + 1; spielmin(T, 0.2);
    const soll = 41 - Math.floor(41 * SOLL.festnahme_anteil); if (T.Au.ruf !== soll) f.push('Ruf nach Festnahme ' + T.Au.ruf + ' statt ' + soll); }
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'Ruf 41 → ' + T.Au.ruf + ' nach einer Festnahme der Polizei II'); }

const gruen = erg.filter(e => e.ok).length;
const MU = [
  ['GR2 Betriebe nicht übergeben', 'T.Au = new M.AU.Aufstieg({ betriebe: T.Be || null, npc2: T.N2 || null });', 'T.Au = new M.AU.Aufstieg({ npc2: T.N2 || null });'],
  ['GR3 Leute II nicht übergeben', 'T.Au = new M.AU.Aufstieg({ betriebe: T.Be || null, npc2: T.N2 || null });', 'T.Au = new M.AU.Aufstieg({ betriebe: T.Be || null });'],
  ['GR1 Aufstieg meldet sich nicht an', "W.melde_an('aufstieg', 'folgen', T.Au); T.Au.verbinde(W);", 'T.Au.verbinde(W);'],
  // A12b (Lauf 15): stiller Alarm und Festnahme
  ['GR5 stiller Alarm nicht verbunden', 'alarm: a => { const P = T.P; if (!P) return true;', 'alarm: null, x: a => { const P = T.P; if (!P) return true;'],
  ['GR5 Alarm meldet nicht', "if (!Ta.gemeldet) P.meldung(Ta, 'laden', true, 'alarm'); P.laden =", 'P.laden ='],
  ['GR5 verzögerte Meldung bleibt', 'P.laden = P.laden.filter(q => q.key !== a.nr); return true; } });', 'return true; } });'],
  ['GR6 Festnahme nicht verbunden', 'if (T.Au.festnahmen === null) T.Au.festnahmen = () => (T.Q ? T.Q.z.festnahmen : 0);', '']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !A_.includes('--ausgangswert')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aufstieg-gesamt-mut-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/aufstieg-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/aufstieg-gesamt-ausgangswert.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
