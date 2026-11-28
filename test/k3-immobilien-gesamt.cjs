// THE BLOCK – Prüfung Immobilien (A5a Wohnung) in der Gesamtwelt (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1536-ausbau-a; Bauzettel docs/plan/bauzettel-immobilien-ab.md).
// Regel 11 (F75): die eigene Wohnung als Unterschlupf mit der echten Polizei II (rein, raus, Fahndung) und den übrigen Kernen in einer Welt (src/k3/gesamt.js, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung in gesamt.js geschrieben (Ausgangswert art/karte3/immobilien-gesamt-ausgangswert.txt). Daten: D der Probe-Spieldatei Gamedesign (F58) plus art/karte3/immobilien-daten.json (k3im,
// in der Probe-Spieldatei der Spur dieselbe Datei). Aufruf: node test/k3-immobilien-gesamt.cjs [--ohne-gegenproben] [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GI1 Immobilien in der Gesamtwelt', 'GI2 Fahndung der echten Polizei', 'GI3 Wohnung als Unterschlupf', 'GI4 Gleichlauf', 'GI5 Mietshaus: Miete der echten Wirtschaft'];
const SOLL = { spielsek: 30 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const IMD = fs.readFileSync(path.join(ROOT, 'art/karte3/immobilien-daten.json'), 'utf8');
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD) }), TAG = 86400, ID = JSON.parse(IMD);
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Immobilien in der Gesamtwelt (test/k3-immobilien-gesamt.cjs) ===');
const W1 = ID.wohnungen.find(x => x.s === 'einfach'), W2 = ID.wohnungen.filter(x => x.s === 'einfach')[1];
function welt(saat = 7) { const T = GS.baue(M, neueD(), { saat, start: TAG + 10 * 3600 }); T.W.spieler = { x: W1.x, y: W1.y, blick: 0, tempo: 0 }; if (T.G) T.G.schoepfe('sp:konto', 300000000, 's', 'entwickler'); return T; }
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const an = (T, X) => { T.W.spieler.x = X.x; T.W.spieler.y = X.y; };
const fahndung = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gi' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
let summe1 = null;

{ const f = [], T = welt(); if (!T.Im) f.push('Immobilien sind in der Gesamtwelt nicht angemeldet (gesamt.js, M.IM, D.k3im)'); else { spielmin(T, 1); if (T.Im.wohnungen.size !== ID.wohnungen.length) f.push(T.Im.wohnungen.size + ' Wohnungen'); if (!T.W.systeme.some(e => e.name === 'immobilien' && e.s === T.Im)) f.push('nicht in der Welt angemeldet (fehlt in Prüfsumme und Takt)'); }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'angemeldet, ' + ID.wohnungen.length + ' Wohnungen'); }

{ const f = [], T = welt(); if (!T.Im || !T.P) f.push('Fall leer'); else { spielmin(T, 1); an(T, W1); fahndung(T); spielmin(T, 1); an(T, W1); const st = T.P.fahndung.stufe, r = T.Im.kaufen(W1.id);
    if (!(st >= 1)) f.push('Fall leer: Stufe ' + st); else if (r.ok || r.grund !== 'gesucht') f.push('gesucht (Stufe ' + st + ') gekauft: ' + JSON.stringify(r)); }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'gesucht: kein Kauf'); }

{ const f = []; let beleg = '';
  const T = welt(); if (!T.Im || !T.Q) f.push('Fall leer');
  else { spielmin(T, 1); an(T, W2); const r0 = T.Q.rein(); if (r0.ok || r0.grund !== 'keine_tuer') f.push('rein an einer fremden Wohnung zu verkaufen: ' + JSON.stringify(r0)); if (T.Q.drin) T.Q.raus();
    an(T, W1); const k = T.Im.kaufen(W1.id); if (!k.ok) f.push('Fall leer: Kauf ' + JSON.stringify(k));
    else { const r = T.Q.rein(); spielmin(T, 1); if (!r.ok || !T.Q.drin || T.Q.drin.id !== W1.id) f.push('rein an der eigenen Wohnung: ' + JSON.stringify(r) + ', drin ' + JSON.stringify(T.Q.drin));
      const v = T.Im.verkaufen(W1.id); if (v.ok || v.grund !== 'drinnen') f.push('Verkauf von drinnen: ' + JSON.stringify(v));
      const u = T.Q.umziehen(); if (!u.ok) f.push('umziehen in der eigenen Wohnung: ' + JSON.stringify(u));
      const o = T.Q.raus(); spielmin(T, 1); if (!o.ok || T.Q.drin) f.push('raus: ' + JSON.stringify(o));
      const v2 = T.Im.verkaufen(W1.id); spielmin(T, 1); const r2 = T.Q.rein(); if (!v2.ok || r2.ok || r2.grund !== 'keine_tuer') f.push('nach dem Verkauf rein: ' + JSON.stringify([v2, r2]));
      summe1 = T.W.pruefsumme(); beleg = W1.id + ': gekauft, rein (Polizei II), umziehen, raus, verkauft (' + v2.erloes_pf / 100 + ' DM), danach kein Unterschlupf; fremde Wohnung: keine Tür'; } }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg); }

{ const f = []; if (summe1 === null) f.push('Fall leer: GI3 lief nicht'); else { const T = welt(); spielmin(T, 1); an(T, W2); T.Q.rein(); if (T.Q.drin) T.Q.raus(); an(T, W1); T.Im.kaufen(W1.id); T.Q.rein(); spielmin(T, 1); T.Im.verkaufen(W1.id); T.Q.umziehen(); T.Q.raus(); spielmin(T, 1); T.Im.verkaufen(W1.id); spielmin(T, 1); T.Q.rein();
    const s2 = T.W.pruefsumme(); if (s2 !== summe1) f.push('Prüfsumme ' + s2 + ' ≠ ' + summe1); }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + summe1); }

// ---------- GI5 (A5b): Mietshaus kaufen, über den Monatswechsel springen – die Miete des Hauses aus der echten Wirtschaft liegt im Mietfach, abholen ----------
{ const f = []; let beleg = '';
  const T = welt(), M1 = (ID.haeuser || []).find(h => h.s === 'einfach'); if (!T.Im || !M1 || !T.Im.kaufe_haus) f.push('Fall leer');
  else { spielmin(T, 1); an(T, M1); const k = T.Im.kaufe_haus(M1.id); if (!k.ok) f.push('Fall leer: Kauf ' + JSON.stringify(k));
    else { const H = T.Wi.haeuser.find(x => x.id === M1.haus), m = T.Wi.miete_hh(H), mt = T.Wi.T.monat_tage, ab0 = T.Wi.z.abfluss_pf; T.W.uhr.t = (mt + 1) * TAG + 10 * 3600; spielmin(T, 1);
      const F = T.G.stand(T.Im.mietfach(M1.id)), im = F ? F.s + F.w : 0; if (im !== m) f.push('Mietfach nach dem Monatswechsel ' + im + ' statt ' + m + ' Pf (Haken vermieter verbunden?)');
      an(T, M1); const b0 = T.G.stand('sp:bar').s + T.G.stand('sp:bar').w, r = T.Im.miete_abholen(M1.id); if (!r.ok || T.G.stand('sp:bar').s + T.G.stand('sp:bar').w - b0 !== m) f.push('abholen: ' + JSON.stringify(r));
      beleg = M1.id + ' gekauft (' + k.preis_pf / 100 + ' DM), Miete ' + m / 100 + ' DM im Monat aus der Wirtschaft ins Mietfach, abgeholt'; } }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg); }

const gruen = erg.filter(e => e.ok).length;
const MU = [
  ['GI3 Unterschlüpfe nicht verbunden', 'if (T.Q) T.Q.o.unterschlupfe = () => T.Im.unterschlupfe();', ''],
  ['GI2 Fahndung nicht verbunden', 'T.Im = new M.IM.Immobilien({ wirtschaft: T.Wi, geld: G, daten: D.k3im, fahndung: stufe,', 'T.Im = new M.IM.Immobilien({ wirtschaft: T.Wi, geld: G, daten: D.k3im, fahndung: () => 0,'],
  ['GI3 drinnen nicht verbunden', "drin: () => (T.Q && T.Q.drin && T.Q.drin.art === 'unterschlupf' ? T.Q.drin.id : null),", 'drin: () => null,'],
  ['GI5 Vermieter nicht verbunden', 'if (T.Wi) T.Wi.vermieter = H => T.Im.vermieter(H);', ''],
  ['GI1 Immobilien melden sich nicht an', "W.melde_an('immobilien', 'folgen', T.Im); T.Im.verbinde(W);", 'T.Im.verbinde(W);']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !A_.includes('--ausgangswert')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'immo-gesamt-mut-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/immobilien-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/immobilien-gesamt-ausgangswert.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
