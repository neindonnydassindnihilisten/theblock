// THE BLOCK – Prüfung Fundsachen in der Gesamtwelt (Paket A8a, Ausbau-Lauf 9 der Spur A, 29.11.2026, Auftrag 2026-11-29-0010-ausbau-a; Bauzettel docs/plan/bauzettel-fund-ab.md).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „wühlt“ und „verkauft beim Trödler“ mit der echten Wirtschaft und den echten Betrieben
// (Kasse, Pleite), Polizei II (Festnahme, Gewahrsam), dem eigenen Auto und den Fahrgast-Kernen in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung geschrieben; Ausgangswert am Zusammenbau ohne Fund: art/karte3/fund-gesamt-ausgangswert.txt. Daten: D der Probe-Spieldatei Gamedesign (F58) plus art/karte3/fund-daten.json (k3fd),
// je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66). Aufruf: node test/k3-fund-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GF1 Fund in der Gesamtwelt', 'GF2 Festnahme, Gewahrsam und drinnen', 'GF3 im eigenen Auto und als Fahrgast', 'GF4 Trödler der echten Wirtschaft', 'GF5 Gleichlauf und unberührt'];
const SOLL = { spielsek: 30, ankauf_teil: 3, ankauf_rund: 10 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor') };
  if (fs.existsSync(path.join(DIR, 'fund.js'))) M.FD = lade('fund');
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const IMD = fs.readFileSync(path.join(ROOT, 'art/karte3/immobilien-daten.json'), 'utf8'), FDS = fs.readFileSync(path.join(ROOT, 'art/karte3/fund-daten.json'), 'utf8'), FD = JSON.parse(FDS);
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS) }), D0 = neueD(), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Fundsachen in der Gesamtwelt (test/k3-fund-gesamt.cjs) ===');
const nach = (a, b) => (a.id < b.id ? -1 : 1);
const TR = D0.k3w.laeden.filter(l => l.art === 'troedel' && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1).sort(nach);
const tag0 = 1, saat = 7;
// Tonnen, an deren Tür an Tag d kein Sperrmüll steht, mit Inhalt der Art (aus der reinen Funktion des Kerns, gegen die die Welt geprüft wird)
const tonnenMit = (d, art) => { if (!M.FD) return []; const S = new Set([...M.FD.sperrmuell(saat, d, FD.tonnen), ...M.FD.sperrmuell(saat, d - 1, FD.tonnen)]);
  return FD.tonnen.filter(t => { if (S.has(t.haus)) return false; const I = M.FD.inhalt(saat, d, t); return art === 'geld' ? I.pf > 0 : I.stuecke.some(s => s.art === art); }); };
const K = tonnenMit(tag0, 'kram'), G = tonnenMit(tag0, 'geld');
function welt(o = {}) {
  const T = GS.baue(o.ohneFund ? Object.assign({}, M, { FD: undefined }) : M, neueD(), { saat, start: tag0 * TAG + 10 * 3600 });
  T.W.spieler = { x: TR[0].tuer[0] + 30, y: TR[0].tuer[1], blick: 0, tempo: 0 };
  return T;
}
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const an = (T, X) => { T.W.spieler.x = X.x; T.W.spieler.y = X.y; };
const vor_tuer = (T, L) => { T.W.spieler.x = L.tuer[0]; T.W.spieler.y = L.tuer[1]; };
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gf' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
const nul = o => Object.values(o).every(v => v === 0);
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
const ankauf = w => Math.floor(w / SOLL.ankauf_teil / SOLL.ankauf_rund) * SOLL.ankauf_rund;
let summe1 = null;

// ---------- GF1 Fund in der Gesamtwelt: angemeldet, Dinge aus D.k3fd, Kram in die Tasche, Kleingeld aus dem echten Topf der Bewohner ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Fd) f.push('Fund ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.FD, D.k3fd)');
  else if (K.length < 5 || G.length < 2) f.push('Fall leer: ' + K.length + ' Tonnen mit Kram, ' + G.length + ' mit Kleingeld');
  else {
    if (!T.W.systeme.some(e => e.name === 'fund' && e.s === T.Fd)) f.push('nicht in der Welt angemeldet (fehlt in Prüfsumme und Takt)');
    spielmin(T, 1); const D = T.Fd.dinge(); if (D.filter(x => x.art === 'tonne').length !== FD.tonnen.length || D.filter(x => x.art === 'container').length !== FD.container.length) f.push('Dinge ' + D.length + ' statt ' + FD.tonnen.length + ' + ' + FD.container.length + ' + Sperrmüll');
    an(T, K[0]); const r = T.Fd.wuehle(); const I = M.FD.inhalt(saat, tag0, K[0]); if (!r.ok || T.Fd.tasche.length !== 1 || T.Fd.tasche[0].wert_pf !== I.stuecke[0].wert_pf) f.push('Kram: ' + JSON.stringify(r));
    const pid = T.Wi.pool.id, p0 = T.G.stand(pid).s, b0 = bar(T); an(T, G[0]); const r2 = T.Fd.wuehle(), I2 = M.FD.inhalt(saat, tag0, G[0]), b1 = bar(T);
    if (!r2.ok || b1.s - b0.s !== I2.pf || b1.w !== b0.w || p0 - T.G.stand(pid).s !== I2.pf) f.push('Kleingeld: ' + JSON.stringify(r2) + ', bar +' + (b1.s - b0.s) + ', Topf −' + (p0 - T.G.stand(pid).s));
    spielmin(T, 1); if (!nul(T.G.pruefe()) || !nul(T.Fd.pruefe())) f.push('Prüfung Geld/Fund: ' + JSON.stringify([T.G.pruefe(), T.Fd.pruefe()]));
    beleg = D.length + ' Dinge an Tag ' + tag0 + '; Kram ' + I.stuecke[0].wert_pf / 100 + ' DM in die Tasche; Kleingeld ' + I2.pf / 100 + ' DM aus dem Topf der Bewohner';
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GF2 Festnahme durch Polizei II: im Gewahrsam weder Durchwühlen noch Verkaufen; die Tasche bleibt (Wahl A8a, kippbar) ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Fd || !T.Q || !T.P) f.push('Fall leer: ' + JSON.stringify([!!T.Fd, !!T.Q, !!T.P]));
  else {
    spielmin(T, 1); an(T, K[0]); T.Fd.wuehle(); const n0 = T.Fd.tasche.length; if (n0 !== 1) f.push('Fall leer: Tasche ' + n0);
    an(T, K[1]); fahndung_hier(T); spielmin(T, 1); const fn = T.Q.festnahme(); spielmin(T, 1);
    if (!T.Q.gewahrsam) f.push('Fall leer: Festnahme ' + JSON.stringify(fn));
    else {
      an(T, K[1]); const a = T.Fd.wuehle(); if (a.ok || a.grund !== 'gewahrsam') f.push('im Gewahrsam wühlen: ' + JSON.stringify(a));
      vor_tuer(T, TR[0]); const b = T.Fd.verkaufe(TR[0].id); if (b.ok || b.grund !== 'gewahrsam') f.push('im Gewahrsam verkaufen: ' + JSON.stringify(b));
      if (T.Fd.tasche.length !== n0) f.push('Tasche nach der Festnahme ' + T.Fd.tasche.length + ' statt ' + n0);
      // Fassung 2 (Befund 10): drinnen (Polizei II, Unterschlupf oder Lackierer) weder Durchwühlen noch Verkaufen – echter Zustand der Polizei II
      const alt = T.Q.drin, ag = T.Q.gewahrsam; T.Q.gewahrsam = null; T.Q.drin = { art: 'unterschlupf', id: 'gf' }; an(T, K[2]); const c = T.Fd.wuehle(); vor_tuer(T, TR[0]); const e = T.Fd.verkaufe(TR[0].id); T.Q.drin = alt; T.Q.gewahrsam = ag;
      if (c.ok || c.grund !== 'drinnen' || e.ok || e.grund !== 'drinnen') f.push('drinnen: ' + JSON.stringify([c, e]));
      beleg = 'Festnahme: im Gewahrsam weder Durchwühlen noch Verkaufen, Tasche bleibt (' + n0 + ')';
    }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GF3 im eigenen Auto und als Fahrgast (Bus, Straßenbahn, Taxi): weder Durchwühlen noch Verkaufen ----------
{
  const f = [];
  const T = welt(); if (!T.Fd) f.push('Fall leer');
  else {
    spielmin(T, 1); an(T, K[0]); T.auto = { id: 'A1', farbe: 0, v: 0 }; const a = T.Fd.wuehle(); T.auto = null; if (a.ok || a.grund !== 'unterwegs') f.push('Auto wühlen: ' + JSON.stringify(a));
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k + ' fehlt'); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Fd.wuehle(); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast wühlen: ' + JSON.stringify(r)); }
    const e = T.Fd.wuehle(); if (!e.ok) f.push('Fall leer: zu Fuß wühlen ' + JSON.stringify(e));
    vor_tuer(T, TR[0]); T.auto = { id: 'A1', farbe: 0, v: 0 }; const b = T.Fd.verkaufe(TR[0].id); T.auto = null; if (b.ok || b.grund !== 'unterwegs') f.push('Auto verkaufen: ' + JSON.stringify(b));
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) continue; const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Fd.verkaufe(TR[0].id); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast verkaufen: ' + JSON.stringify(r)); }
    const c = T.Fd.verkaufe(TR[0].id); if (!c.ok || c.n !== 1) f.push('zu Fuß verkaufen: ' + JSON.stringify(c));
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Auto und als Fahrgast (Bus, Bahn, Taxi): weder Durchwühlen noch Verkaufen; zu Fuß beides');
}

// ---------- GF4 Trödler der echten Wirtschaft und Betriebe: ein Drittel, Kasse gleich; nach der Pleite (echte Betriebe) kauft er nicht ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Fd || !T.Be || TR.length < 2) f.push('Fall leer: ' + JSON.stringify([!!T.Fd, !!T.Be, TR.length]));
  else {
    spielmin(T, 1); for (const t of K.slice(0, 4)) { an(T, t); T.Fd.wuehle(); }
    const soll = T.Fd.tasche.reduce((a, s) => a + ankauf(s.wert_pf), 0), L = T.Wi.laeden.get(TR[0].id), k0 = { s: T.G.stand(L.kasse).s, w: T.G.stand(L.kasse).w };
    vor_tuer(T, TR[0]); const b0 = bar(T), r = T.Fd.verkaufe(TR[0].id), b1 = bar(T), k1 = T.G.stand(L.kasse);
    if (!r.ok || r.pf !== soll || b1.s - b0.s !== soll || k1.s !== k0.s || k1.w !== k0.w) f.push('Verkauf: ' + JSON.stringify(r) + ' statt ' + soll + ', Kasse ' + (k1.s - k0.s));
    // ein Trödler, dessen Tür über 8 m von der Mitte liegt: an der Tür verkaufen geht (Türen aus D.k3w)
    const TW = TR.find(l => Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 8.2); if (!TW) f.push('Fall leer: kein Trödler mit Tür über 8,2 m'); else { an(T, K[5]); T.Fd.wuehle(); vor_tuer(T, TW); const rt = T.Fd.verkaufe(TW.id); if (!rt.ok) f.push('an der Tür von ' + TW.id + ': ' + JSON.stringify(rt)); }
    an(T, K[4]); T.Fd.wuehle(); vor_tuer(T, TR[1]); const pz = T.Be.pleite_erzwingen(TR[1].id); if (!pz || !pz.ok) f.push('Fall leer: Pleite ' + JSON.stringify(pz)); else { const r2 = T.Fd.verkaufe(TR[1].id); if (r2.ok || r2.grund !== 'zu') f.push('nach der Pleite: ' + JSON.stringify(r2)); }
    spielmin(T, 1); if (!nul(T.G.pruefe())) f.push('Geld: ' + JSON.stringify(T.G.pruefe()));
    beleg = '4 Stücke → ' + (soll / 100).toFixed(2) + ' DM, Kasse ' + TR[0].id + ' gleich; ' + TR[1].id + ' nach der Pleite zu';
  }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GF5 Gleichlauf (zwei gleiche Welten) und unberührt (ohne Handlung alle Töpfe wie in der Welt ohne Kern) ----------
{
  const f = []; let s1 = null;
  const lauf = o => { const T = welt(o); spielmin(T, 20); if (T.Fd && o.wuehle) { an(T, K[0]); T.Fd.wuehle(); } spielmin(T, 5); return T; };
  const A = lauf({ wuehle: true }), B = lauf({ wuehle: true }); if (!A.Fd) f.push('Fall leer'); else { s1 = A.W.pruefsumme(); if (s1 !== B.W.pruefsumme()) f.push('zwei gleiche Welten: ' + s1 + ' / ' + B.W.pruefsumme()); }
  const C = lauf({}), O = lauf({ ohneFund: true }); let ab = 0; for (const t of O.G.toepfe()) { const u = C.G.stand(t.id); if (!u || u.s !== t.s || u.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Fund ohne Handlung');
  if (O.Fd) f.push('Welt ohne Kern hat einen Fund');
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + s1 + '; ohne Handlung alle Töpfe wie ohne Kern');
}
const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen des Funds in gesamt.js (markierte Stelle AUSBAU-A, Paket A8a)
const MU = [
  ['GF1 Fund meldet sich nicht an', "W.melde_an('fund', 'folgen', T.Fd); T.Fd.verbinde(W);", 'T.Fd.verbinde(W);'],
  ['GF1 eigener Topf statt der Wirtschaft der Welt', 'T.Fd = new M.FD.Fund({ wirtschaft: T.Wi, geld: G,', 'T.Fd = new M.FD.Fund({ wirtschaft: new M.W3.Wirtschaft({ daten: JSON.parse(JSON.stringify(D.k3w)), tabellen: D.k3wt, geld: G }), geld: G,'],
  ['GF2 Gewahrsam nicht verbunden', "daten: D.k3fd, laeden: D.k3w, gewahrsam: () => !!(T.Q && T.Q.gewahrsam), drin:", 'daten: D.k3fd, laeden: D.k3w, gewahrsam: () => false, drin:'],
  ['GF2 drinnen nicht verbunden', 'drin: () => !!(T.Q && T.Q.drin),\n        unterwegs: () => !!(T.auto || (T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt) || (T.TX && T.TX.fahrt)) });\n      W.melde_an(\'fund\'', 'drin: () => false,\n        unterwegs: () => !!(T.auto || (T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt) || (T.TX && T.TX.fahrt)) });\n      W.melde_an(\'fund\''],
  ['GF3 Auto zählt nicht', "(T.TX && T.TX.fahrt)) });\n      W.melde_an('fund'", "(T.TX && T.TX.fahrt)) && false });\n      W.melde_an('fund'"],
  ['GF3 nur das Auto zählt', "(T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt) || (T.TX && T.TX.fahrt)) });\n      W.melde_an('fund'", "false) });\n      W.melde_an('fund'"],
  // „ohne Betriebe“ ist keine Gegenprobe: die Wirtschaft kennt die Pleite selbst (gemessen Lauf 9: GF4 grün ohne T.Be) – die Übergabe bleibt für den Stand „leer“ (wie A3)
  ['GF4 Türen der Läden fehlen', 'daten: D.k3fd, laeden: D.k3w, gewahrsam:', 'daten: D.k3fd, laeden: null, gewahrsam:'],
  ['GF5 andere Saat', 'betriebe: T.Be || null, saat: o.saat ?? 1,\n        daten: D.k3fd', 'betriebe: T.Be || null, saat: 99,\n        daten: D.k3fd']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fund-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/fund-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/fund-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau gesamt.js ohne Fund (vor Paket A8a):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
