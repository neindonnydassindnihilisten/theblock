// THE BLOCK – Prüfung Labor in der Gesamtwelt (Paket A6b, Ausbau-Lauf 8 der Spur A, 28.11.2026, Auftrag 2026-11-28-2309-ausbau-a; Bauzettel docs/plan/bauzettel-ware-ab.md, Abschnitt 7).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „hat ein Labor“ mit den echten Immobilien (Kauf, Verkauf, Unterschlupf), der echten Ware (Tasche),
// Polizei I (Fahndung), Polizei II (Festnahme, Gewahrsam, Einziehen der Tasche, drinnen), dem eigenen Auto und den Fahrgast-Kernen in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung geschrieben; Ausgangswert am Zusammenbau ohne Labor: art/karte3/labor-gesamt-ausgangswert.txt. Daten: D der Probe-Spieldatei Gamedesign (F58) plus art/karte3/immobilien-daten.json (k3im),
// je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66). Aufruf: node test/k3-labor-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GL1 Labor in der Gesamtwelt', 'GL2 Festnahme und Gewahrsam', 'GL3 Fahndung der echten Polizei', 'GL4 im eigenen Auto und als Fahrgast', 'GL5 Verkauf und Unterschlupf', 'GL6 Gleichlauf und unberührt'];
const SOLL = { spielsek: 30, kosten_pf: 4500000, takt_s: 3600 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const IMD = fs.readFileSync(path.join(ROOT, 'art/karte3/immobilien-daten.json'), 'utf8'), ID = JSON.parse(IMD);
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD) }), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Labor in der Gesamtwelt (test/k3-labor-gesamt.cjs) ===');
// die erste einfache Wohnung nach Kennung (wie test/k3-immobilien-gesamt.cjs W1)
const W1 = ID.wohnungen.find(x => x.s === 'einfach');
function welt(o = {}) {
  const T = GS.baue(o.ohneLabor ? Object.assign({}, M, { LA: undefined }) : M, neueD(), { saat: o.saat ?? 7, start: TAG + 10 * 3600 });
  T.W.spieler = { x: W1.x, y: W1.y, blick: 0, tempo: 0 };
  if (T.G) { T.G.schoepfe('sp:konto', 300000000, 's', 'entwickler'); T.G.schoepfe('sp:bar', 5000000, 'w', 'entwickler'); }
  return T;
}
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
// Zeit vergeht an einem Ort ohne Wirkung (LA9 a): die Uhr springt, dann ein kurzer Schritt (wie die Vorspul-Knöpfe der Probe)
const vor = (T, s) => { T.W.uhr.t += s; spielmin(T, 0.1); };
const an = (T, X) => { T.W.spieler.x = X.x; T.W.spieler.y = X.y; };
const weg = T => { T.W.spieler.x = W1.x + 40; T.W.spieler.y = W1.y; };
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gl' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
const menge = T => { let s = 0; for (const t of T.G.toepfe()) s += t.s + t.w; return s; };
const nul = o => Object.values(o).every(v => v === 0);
// Wohnung kaufen und Labor einrichten (gibt die Antworten zurück)
// Lauf 17: seit A12b nimmt der Kauf das Schwarzgeld zuerst – der Kaufpreis kommt als Schwarzgeld dazu, damit das Bargeld für das Labor bleibt (jeder Kauf über kaufW1)
const kaufW1 = T => { if (T.G) T.G.schoepfe('sp:bar', W1.preis_dm * 100, 'w', 'entwickler'); return T.Im.kaufen(W1.id); };
const richte_ein = (T, sorte = 'w9') => { spielmin(T, 1); an(T, W1); const k = kaufW1(T); const r = T.La ? T.La.einrichte(W1.id, sorte) : { ok: false, grund: 'kein Kern' }; return { k, r }; };
let summe1 = null;

// ---------- GL1 Labor in der Gesamtwelt: angemeldet, Einrichten mit echter Wohnung und echtem Geld, Herstellen nach der Spieluhr, Abholen in die echte Tasche ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.La) f.push('Labor ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.LA)');
  else if (!T.Im || !T.Wa) f.push('Fall leer: ' + JSON.stringify([!!T.Im, !!T.Wa]));
  else {
    if (!T.W.systeme.some(e => e.name === 'labor' && e.s === T.La)) f.push('nicht in der Welt angemeldet (fehlt in Prüfsumme und Takt)');
    spielmin(T, 1); an(T, W1); const k = kaufW1(T); if (!k.ok) f.push('Fall leer: Kauf ' + JSON.stringify(k));
    const m0 = menge(T), b0 = T.G.stand('sp:bar').w, r = T.La.einrichte(W1.id, 'w9');
    if (!r.ok) f.push('Einrichten: ' + JSON.stringify(r)); else { if (m0 - menge(T) !== SOLL.kosten_pf) f.push('Geldmenge −' + (m0 - menge(T)) + ' statt −' + SOLL.kosten_pf); if (b0 - T.G.stand('sp:bar').w !== SOLL.kosten_pf) f.push('Schwarzgeld −' + (b0 - T.G.stand('sp:bar').w)); }
    weg(T); vor(T, 3 * SOLL.takt_s); const l = T.La.lager(W1.id); if (l !== 3) f.push('nach 3 Spielstunden ' + l + ' Stück statt 3');
    an(T, W1); const t0 = T.Wa.in_tasche(), a = T.La.abhole(W1.id); if (!a.ok || a.n !== 3 || T.Wa.in_tasche() !== t0 + 3) f.push('Abholen: ' + JSON.stringify(a) + ', Tasche ' + T.Wa.in_tasche());
    spielmin(T, 1); if (!nul(T.La.pruefe()) || !nul(T.G.pruefe()) || !nul(T.Wa.pruefe())) f.push('Prüfungen ' + JSON.stringify([T.La.pruefe(), T.G.pruefe(), T.Wa.pruefe()]));
    beleg = 'Wohnung ' + W1.id + ' gekauft, Labor 45 000 DM (Schwarzgeld, nach auswärts), 3 Spielstunden → 3 Stück, abgeholt in die Tasche';
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
// ---------- GL2 Festnahme durch Polizei II: die abgeholte Ware wird eingezogen, das Labor bleibt und stellt weiter her; im Gewahrsam kein Einrichten, kein Abholen ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.La || !T.Q || !T.P) f.push('Fall leer: ' + JSON.stringify([!!T.La, !!T.Q, !!T.P]));
  else {
    const { r } = richte_ein(T); if (!r.ok) f.push('Fall leer: Einrichten ' + JSON.stringify(r));
    weg(T); vor(T, 2 * SOLL.takt_s); an(T, W1); const a = T.La.abhole(W1.id); if (!a.ok || a.n !== 2) f.push('Fall leer: Abholen ' + JSON.stringify(a));
    weg(T); fahndung_hier(T); spielmin(T, 1); const fn = T.Q.festnahme(); spielmin(T, 1);
    if (!T.Q.gewahrsam) f.push('Fall leer: Festnahme ' + JSON.stringify(fn));
    else {
      const ez = T.Q.gewahrsam.eingezogen || {}; if (ez.ware !== 2 || T.Wa.in_tasche() !== 0) f.push('eingezogen ' + ez.ware + ', Tasche ' + T.Wa.in_tasche() + ' (2 / 0)');
      if (!T.La.labore.has(W1.id)) f.push('nach der Festnahme kein Labor');
      an(T, W1); const b = T.La.abhole(W1.id), c = T.La.einrichte(W1.id, 'w2'); if (b.ok || b.grund !== 'gewahrsam' || c.ok || c.grund !== 'gewahrsam') f.push('im Gewahrsam: ' + JSON.stringify([b, c]));
      // das Labor stellt im Gewahrsam weiter her: eine Spielstunde später ein Stück mehr
      const l0 = T.La.lager(W1.id); vor(T, SOLL.takt_s); const l1 = T.La.lager(W1.id); if (l1 !== l0 + 1) f.push('im Gewahrsam ' + l0 + ' → ' + l1 + ' nach einer Spielstunde');
      beleg = 'Festnahme: 2 abgeholte Stück eingezogen, Labor bleibt und stellt weiter her; im Gewahrsam weder Abholen noch Einrichten';
    }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
// ---------- GL3 Fahndung der echten Polizei: gesucht kein Einrichten (nichts abgebucht); Abholen geht (Bauzettel: nur das Einrichten ist gesperrt) ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.La || !T.P) f.push('Fall leer');
  else {
    spielmin(T, 1); an(T, W1); const k = kaufW1(T); if (!k.ok) f.push('Fall leer: Kauf ' + JSON.stringify(k));
    fahndung_hier(T); spielmin(T, 1); an(T, W1); const st = T.P.fahndung.stufe, b0 = T.G.stand('sp:bar').w, r = T.La.einrichte(W1.id, 'w9');
    if (!(st >= 1)) f.push('Fall leer: Stufe ' + st); else if (r.ok || r.grund !== 'gesucht' || T.La.labore.size || T.G.stand('sp:bar').w !== b0) f.push('gesucht (Stufe ' + st + '): ' + JSON.stringify(r));
    // ohne Fahndung einrichten, dann gesucht abholen
    const U = welt(); const { r: r2 } = richte_ein(U); weg(U); vor(U, SOLL.takt_s); an(U, W1); fahndung_hier(U); spielmin(U, 1); an(U, W1); const st2 = U.P.fahndung.stufe, a = U.La.abhole(W1.id);
    if (!r2.ok || !(st2 >= 1)) f.push('Fall leer: ' + JSON.stringify([r2, st2])); else if (!a.ok || a.n !== 1) f.push('gesucht abholen: ' + JSON.stringify(a));
    beleg = 'Stufe ' + st + ': Einrichten abgewiesen, nichts abgebucht; gesucht abholen: 1 Stück';
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
// ---------- GL4 im eigenen Auto und als Fahrgast (Bus, Straßenbahn, Taxi): weder Einrichten noch Abholen ----------
{
  const f = [];
  const T = welt(); if (!T.La) f.push('Fall leer');
  else {
    spielmin(T, 1); an(T, W1); kaufW1(T); T.auto = { id: 'A1', farbe: 0, v: 0 }; const a = T.La.einrichte(W1.id, 'w9'); T.auto = null;
    if (a.ok || a.grund !== 'unterwegs') f.push('Auto einrichten: ' + JSON.stringify(a));
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k + ' fehlt'); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.La.einrichte(W1.id, 'w9'); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast einrichten: ' + JSON.stringify(r)); }
    const e = T.La.einrichte(W1.id, 'w9'); if (!e.ok) f.push('Fall leer: zu Fuß einrichten ' + JSON.stringify(e));
    weg(T); vor(T, SOLL.takt_s); an(T, W1); T.auto = { id: 'A1', farbe: 0, v: 0 }; const b = T.La.abhole(W1.id); T.auto = null; if (b.ok || b.grund !== 'unterwegs') f.push('Auto abholen: ' + JSON.stringify(b));
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) continue; const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.La.abhole(W1.id); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast abholen: ' + JSON.stringify(r)); }
    const c = T.La.abhole(W1.id); if (!c.ok || c.n !== 1) f.push('zu Fuß abholen: ' + JSON.stringify(c));
  }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Auto und als Fahrgast (Bus, Bahn, Taxi): weder Einrichten noch Abholen; zu Fuß beides');
}
// ---------- GL5 Verkauf über die echten Immobilien: Labor weg; drinnen (Unterschlupf von Polizei II) abholen geht, verkaufen nicht ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.La || !T.Q) f.push('Fall leer');
  else {
    const { r } = richte_ein(T); if (!r.ok) f.push('Fall leer: Einrichten ' + JSON.stringify(r));
    weg(T); vor(T, 2 * SOLL.takt_s); an(T, W1); const rein = T.Q.rein(); if (!rein.ok || !T.Q.drin || T.Q.drin.id !== W1.id) f.push('Fall leer: rein ' + JSON.stringify(rein));
    else { const a = T.La.abhole(W1.id); if (!a.ok || a.n !== 2) f.push('drinnen abholen: ' + JSON.stringify(a)); const v = T.Im.verkaufen(W1.id); if (v.ok) f.push('Verkauf von drinnen ging'); T.Q.raus(); }
    vor(T, SOLL.takt_s); an(T, W1); const l0 = T.La.lager(W1.id), v = T.Im.verkaufen(W1.id); if (!v.ok) f.push('Fall leer: Verkauf ' + JSON.stringify(v));
    const b = T.La.abhole(W1.id); spielmin(T, 1); if (T.La.labore.size || b.ok || b.grund !== 'kein_labor' || T.La.lager(W1.id) !== 0) f.push('nach dem Verkauf: ' + JSON.stringify([[...T.La.labore.keys()], b]));
    if (T.La.z.verloren !== 1) f.push('verloren ' + T.La.z.verloren + ' statt 1');
    beleg = 'drinnen 2 Stück abgeholt (Verkauf von drinnen gesperrt); verkauft mit ' + l0 + ' Stück im Lager: Labor weg';
  }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}
// ---------- GL6 Gleichlauf (zwei gleiche Welten) und unberührt (ohne Labor eingerichtet: alle Töpfe wie in der Welt ohne Kern) ----------
{
  const f = [];
  const folge = T => { richte_ein(T); weg(T); vor(T, 5 * SOLL.takt_s); an(T, W1); if (T.La) T.La.abhole(W1.id); spielmin(T, 1); return T.W.pruefsumme(); };
  const s1 = folge(welt()), s2 = folge(welt()); if (s1 !== s2) f.push('Prüfsumme ' + s1 + ' ≠ ' + s2); summe1 = s1;
  const toepfe = T => { const r = {}; for (const [id, t] of T.G.t) r[id] = [t.s, t.w]; return JSON.stringify(r); };
  const gang = T => { spielmin(T, 1); an(T, W1); kaufW1(T); weg(T); vor(T, 3 * SOLL.takt_s); spielmin(T, 1); return toepfe(T); };
  const A = welt(), B = welt({ ohneLabor: true }); if (!A.La || B.La) f.push('Fall leer: ' + JSON.stringify([!!A.La, !!B.La]));
  else if (gang(A) !== gang(B)) f.push('Welt mit Labor-Kern (nichts eingerichtet) ≠ Welt ohne Kern');
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + s1 + '; ohne eingerichtetes Labor alle Töpfe wie ohne Kern');
}
const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen des Labors in gesamt.js (markierte Stelle AUSBAU-A, Paket A6b)
const MU = [
  ['GL1 Labor meldet sich nicht an', "W.melde_an('labor', 'folgen', T.La); T.La.verbinde(W);", 'T.La.verbinde(W);'],
  ['GL2 Gewahrsam nicht verbunden', 'fahndung: stufe, gewahrsam: () => !!(T.Q && T.Q.gewahrsam), unterwegs: () =>', 'fahndung: stufe, gewahrsam: () => false, unterwegs: () =>'],
  ['GL3 Fahndung nicht verbunden', 'geld: G,\n        fahndung: stufe, gewahrsam: () => !!(T.Q && T.Q.gewahrsam), unterwegs: () =>', 'geld: G,\n        fahndung: () => 0, gewahrsam: () => !!(T.Q && T.Q.gewahrsam), unterwegs: () =>'],
  ['GL4 Auto zählt nicht', "(T.TX && T.TX.fahrt)) });\n      W.melde_an('labor'", "(T.TX && T.TX.fahrt)) && false });\n      W.melde_an('labor'"],
  ['GL4 nur das Auto zählt', "(T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt) || (T.TX && T.TX.fahrt)) });\n      W.melde_an('labor'", "false) });\n      W.melde_an('labor'"],
  ['GL5 eigene Wohnungsliste statt der Immobilien der Welt', 'T.La = new M.LA.Labor({ immobilien: T.Im,', 'T.La = new M.LA.Labor({ immobilien: new M.IM.Immobilien({ wirtschaft: T.Wi, geld: G, daten: JSON.parse(JSON.stringify(D.k3im)) }),'],
  ['GL1 eigene Tasche statt der Ware der Welt', 'ware: T.Wa, geld: G,\n', 'ware: new M.WA.Ware({ wirtschaft: T.Wi, geld: G, daten: D.k3w }), geld: G,\n']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'labor-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/labor-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/labor-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau gesamt.js ohne Labor (vor Paket A6b):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
