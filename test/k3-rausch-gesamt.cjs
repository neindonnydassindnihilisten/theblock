// THE BLOCK – Prüfung Ware nehmen A10b in der Gesamtwelt (Paket A10b, Ausbau-Lauf 13 der Spur A, 29.11.2026, Auftrag 2026-11-29-0759-ausbau-a; Bauzettel docs/plan/bauzettel-sucht-ab.md Teil A10b).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „nimmt Ware“ mit der echten Tasche (ware.js), der echten Sucht (sucht.js), Polizei II (Gewahrsam,
// drinnen, Festnahme), dem eigenen Auto und den Fahrgast-Kernen in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung geschrieben; Ausgangswert am Zusammenbau ohne Rausch: art/karte3/rausch-gesamt-ausgangswert.txt. Daten: D der Probe-Spieldatei Gamedesign (F58) plus
// keine eigenen Daten, je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66). Aufruf: node test/k3-sucht-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GR1 Rausch in der Gesamtwelt', 'GR2 Gewahrsam und Festnahme der Polizei II', 'GR3 am Steuer, als Fahrgast, drinnen', 'GR4 Gleichlauf und unberührt'];
// Sollwerte aus dem Bauzettel Abschnitt 10 ([Ware 5]: tempo 1,32, puste 3; Raucher ruhig: Puste 0,9)
const SOLL = { spielsek: 30, w5_tempo: 1.32, w5_puste: 3, raucher_puste: 0.9, w5_rausch_s: 45 * 60 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt'), TF: lade('telefon') };
  M.SU = lade('sucht'); if (fs.existsSync(path.join(DIR, 'rausch.js'))) M.RA = lade('rausch');
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const lies = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = lies('art/karte3/immobilien-daten.json'), FDS = lies('art/karte3/fund-daten.json'), FMS = lies('art/karte3/flohmarkt-daten.json');
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS) }), D0 = neueD(), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Ware nehmen A10b in der Gesamtwelt (test/k3-rausch-gesamt.cjs) ===');
const saat = 7, START = TAG + 11 * 3600;
function welt(o = {}) { const T = GS.baue(o.ohne ? Object.assign({}, M, { RA: undefined }) : M, neueD(), { saat, start: START }); T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; return T; }
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const bar = T => T.G.stand('sp:bar').s + T.G.stand('sp:bar').w;
const ok = r => !!(r && r.ok);
const nah = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
// ---------- GR1 angemeldet, mit der Tasche der Ware und der Sucht der Welt ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Ra) f.push('Rausch ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.RA)');
  else {
    if (!T.W.systeme.some(e => e.name === 'rausch' && e.s === T.Ra)) f.push('nicht in der Welt angemeldet');
    spielmin(T, 1); if (!T.Wa) f.push('Fall leer: keine Ware'); else {
      T.Wa.einlege('w5', 2); const n0 = T.Wa.tasche.w5, b0 = bar(T), r = T.Ra.nimm('w5'); spielmin(T, 1);
      if (!ok(r) || T.Wa.tasche.w5 !== n0 - 1 || bar(T) !== b0) f.push('Nehmen aus der Tasche der Welt: ' + JSON.stringify(r) + ' Tasche ' + n0 + '→' + T.Wa.tasche.w5);
      const w = T.Ra.wirkung(), L = T.Su.lage(); if (L.stufe !== 'raucher' || !nah(w.tempo, SOLL.w5_tempo) || !nah(w.puste, SOLL.w5_puste * SOLL.raucher_puste)) f.push('Wirkung mit der Sucht der Welt: ' + JSON.stringify(w) + ' Sucht ' + JSON.stringify(L));
      // die Sucht der Welt in der Entwöhnung (24 h ohne Kippe): Puste 0,95 – die Wirkung liest also wirklich T.Su
      T.W.uhr.t += TAG; spielmin(T, 1); const w2 = T.Ra.wirkung(); if (!nah(w2.puste, T.Su.wirkung().puste) || T.Su.lage().stufe !== 'entwoehnung') f.push('nach 24 h: Puste ' + w2.puste + ' statt ' + T.Su.wirkung().puste);
      beleg = '[Ware 5] aus der Tasche der Welt (' + n0 + '→' + T.Wa.tasche.w5 + '), Bargeld gleich; Wirkung tempo ' + w.tempo + ', puste ' + w.puste + ' (mal Raucher 0,9); nach 24 h die Puste der Entwöhnung';
    }
    spielmin(T, 1); if (Object.values(T.G.pruefe()).some(v => v) || Object.values(T.Ra.pruefe()).some(v => v) || Object.values(T.Wa.pruefe()).some(v => v)) f.push('Prüfung Geld/Rausch/Ware');
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
// ---------- GR2 Gewahrsam der echten Polizei II: kein Nehmen; die Festnahme leert die Tasche, der Rausch läuft weiter ----------
{
  const f = [];
  const T = welt(); if (!T.Ra || !T.Q || !T.P) f.push('Fall leer'); else {
    spielmin(T, 1); T.Wa.einlege('w2', 3); T.Ra.nimm('w2'); const s = T.W.spieler, Tt = T.P.tat({ nr: 'gr', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); spielmin(T, 1); T.Q.festnahme(); spielmin(T, 1);
    if (!T.Q.gewahrsam) f.push('Fall leer: keine Festnahme'); else {
      if (T.Wa.in_tasche() !== 0) f.push('Tasche nach der Festnahme: ' + T.Wa.in_tasche());
      if (T.Ra.lage('w2').phase !== 'rausch') f.push('Rausch nach der Festnahme: ' + JSON.stringify(T.Ra.lage('w2')));
      T.Wa.einlege('w2', 1); const a = T.Ra.nimm('w2'); if (a.ok || a.grund !== 'gewahrsam') f.push('Nehmen im Gewahrsam: ' + JSON.stringify(a)); }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'Festnahme leert die Tasche (Ware), der Rausch läuft weiter; im Gewahrsam kein Nehmen');
}
// ---------- GR3 am Steuer und als Fahrgast nicht, drinnen ja ----------
{
  const f = [];
  const T = welt(); if (!T.Ra) f.push('Fall leer'); else {
    spielmin(T, 1); T.Wa.einlege('w3', 5);
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Ra.nimm('w3'); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast: ' + JSON.stringify(r)); }
    T.auto = { id: 'A1', farbe: 0, v: 0 }; const r = T.Ra.nimm('w3'); T.auto = null; if (r.ok || r.grund !== 'am_steuer') f.push('am Steuer: ' + JSON.stringify(r));
    const ag = T.Q.drin; T.Q.drin = { art: 'unterschlupf', id: 'gr' }; const d = T.Ra.nimm('w3'); T.Q.drin = ag; if (!ok(d)) f.push('drinnen: ' + JSON.stringify(d));
    if (T.Wa.tasche.w3 !== 4) f.push('Tasche ' + T.Wa.tasche.w3 + ' statt 4');
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'als Fahrgast in Bus, Bahn, Taxi und am Steuer nicht; im Unterschlupf ja');
}
// ---------- GR4 Gleichlauf und unberührt ----------
{
  const f = []; let s1 = null;
  const lauf = o => { const T = welt(o); spielmin(T, 10); if (T.Ra && o.nimm) { T.Wa.einlege('w1', 1); T.Ra.nimm('w1'); } spielmin(T, 5); return T; };
  const A = lauf({ nimm: true }), B = lauf({ nimm: true }); if (!A.Ra) f.push('Fall leer'); else { s1 = A.W.pruefsumme(); if (s1 !== B.W.pruefsumme()) f.push('zwei gleiche Welten: andere Prüfsumme'); if (s1 === lauf({}).W.pruefsumme()) f.push('Prüfsumme der Welt sieht das Stück nicht'); }
  const C = lauf({}), O = lauf({ ohne: true }); let ab = 0; for (const t of O.G.toepfe()) { const u = C.G.stand(t.id); if (!u || u.s !== t.s || u.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Rausch ohne Handlung');
  if (O.Ra) f.push('Welt ohne Kern hat einen Rausch');
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + s1 + ', anders mit einem Stück; ohne Handlung alle Töpfe wie ohne Kern');
}
const gruen = erg.filter(e => e.ok).length;
const MU = [
  ['GR1 Rausch meldet sich nicht an', "W.melde_an('rausch', 'folgen', T.Ra); T.Ra.verbinde(W);", 'T.Ra.verbinde(W);'],
  ['GR1 ohne die Sucht der Welt', 'T.Ra = new M.RA.Rausch({ ware: T.Wa, sucht: T.Su || null,', 'T.Ra = new M.RA.Rausch({ ware: T.Wa, sucht: null,'],
  ['GR1 eigene Tasche statt der Welt', 'T.Ra = new M.RA.Rausch({ ware: T.Wa, sucht: T.Su || null,', 'T.Ra = new M.RA.Rausch({ ware: new M.WA.Ware({ wirtschaft: T.Wi, geld: G, daten: D.k3w }), sucht: T.Su || null,'],
  ['GR2 Gewahrsam nicht verbunden', 'gewahrsam: () => Boolean(T.Q && T.Q.gewahrsam), auto: am_steuer,', 'gewahrsam: () => false, auto: am_steuer,'],
  ['GR3 am Steuer nicht verbunden', 'const am_steuer = () => Boolean(T.auto), fahrgast', 'const am_steuer = () => false, fahrgast'],
  ['GR3 Fahrgast zählt nicht', 'fahrgast = () => Boolean((T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt));', 'fahrgast = () => false;'],
  ['GR3 nur das Taxi zählt', 'fahrgast = () => Boolean((T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt));', 'fahrgast = () => Boolean(T.TX && T.TX.fahrt);'],
  ['GR3 drinnen gesperrt', 'fahrgast = () => Boolean((T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt));', 'fahrgast = () => Boolean((T.Q && T.Q.drin) || (T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt));']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rausch-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/rausch-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/rausch-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau gesamt.js ohne Rausch (vor Paket A10b):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
