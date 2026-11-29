// THE BLOCK – Prüfung Flohmarkt in der Gesamtwelt (Paket A8b, Ausbau-Lauf 10 der Spur A, 29.11.2026, Auftrag 2026-11-29-0158-ausbau-a; Bauzettel docs/plan/bauzettel-fund-ab.md Abschnitt 7).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „handelt am Stand“ und „hat einen eigenen Stand“ mit dem echten Fund (Tasche),
// der echten Wirtschaft (Topf der Bewohner, Trödler), Polizei II (Festnahme, Gewahrsam, drinnen), dem eigenen Auto und den Fahrgast-Kernen in einer Welt (src/k3/gesamt.js baue,
// markierte Stelle AUSBAU-A). Vor der Verknüpfung geschrieben; Ausgangswert am Zusammenbau ohne Flohmarkt: art/karte3/flohmarkt-gesamt-ausgangswert.txt.
// Daten: D der Probe-Spieldatei Gamedesign (F58) plus fund-daten.json (k3fd) und flohmarkt-daten.json (k3fm), je Welt eine eigene Kopie (F71). Sollwerte in SOLL (F66).
// Aufruf: node test/k3-flohmarkt-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GM1 Flohmarkt in der Gesamtwelt', 'GM2 Festnahme, Gewahrsam und drinnen', 'GM3 im eigenen Auto und als Fahrgast', 'GM4 echte Wirtschaft: eigener Stand und Trödler', 'GM5 Gleichlauf und unberührt'];
const SOLL = { spielsek: 30, ankauf_teil: 3, ankauf_rund: 10, gebuehr_pf: 2000, nah_m: 2.5 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund') };
  if (fs.existsSync(path.join(DIR, 'flohmarkt.js'))) M.FM = lade('flohmarkt');
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const IMD = fs.readFileSync(path.join(ROOT, 'art/karte3/immobilien-daten.json'), 'utf8'), FDS = fs.readFileSync(path.join(ROOT, 'art/karte3/fund-daten.json'), 'utf8'), FMS = fs.readFileSync(path.join(ROOT, 'art/karte3/flohmarkt-daten.json'), 'utf8'), FMD = JSON.parse(FMS);
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS) }), D0 = neueD(), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Flohmarkt in der Gesamtwelt (test/k3-flohmarkt-gesamt.cjs) ===');
const nach = (a, b) => (a.id < b.id ? -1 : 1);
const TR = D0.k3w.laeden.filter(l => l.art === 'troedel' && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1).sort(nach);
// Samstag (Tag 5), 9 Uhr: alle 24 Stände stehen
const tag0 = 5, saat = 7, S0 = FMD.staende[0], S1 = FMD.staende[1], E = FMD.eigen;
function welt(o = {}) {
  const T = GS.baue(o.ohneKern ? Object.assign({}, M, { FM: undefined }) : M, neueD(), { saat, start: tag0 * TAG + 9 * 3600 });
  T.W.spieler = { x: S0.x, y: S0.y, blick: 0, tempo: 0 };
  if (T.G) T.G.schoepfe('sp:bar', 100000, 's', 'entwickler');
  return T;
}
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const an = (T, X) => { T.W.spieler.x = X.x; T.W.spieler.y = X.y; };
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gm' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
const nul = o => Object.values(o).every(v => v === 0);
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
const ankauf = w => Math.floor(w / SOLL.ankauf_teil / SOLL.ankauf_rund) * SOLL.ankauf_rund;
const billigstes = A => A.reduce((b, x, k) => (x.preis_pf < A[b].preis_pf ? k : b), 0);

// ---------- GM1 angemeldet, Stände aus D.k3fm, Kauf in die Tasche des Funds der Welt, Geld in den echten Topf der Bewohner ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Fm) f.push('Flohmarkt ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.FM, D.k3fm)');
  else if (!T.Fd) f.push('Fall leer: kein Fund');
  else {
    if (!T.W.systeme.some(e => e.name === 'flohmarkt' && e.s === T.Fm)) f.push('nicht in der Welt angemeldet (fehlt in Prüfsumme und Takt)');
    if (T.Fm.fd !== T.Fd) f.push('Flohmarkt benutzt nicht den Fund der Welt');
    spielmin(T, 1); const S = T.Fm.staende(); if (!Array.isArray(S) || S.filter(s => s.auf).length !== FMD.staende.length) f.push('Stände am Samstag: ' + (Array.isArray(S) ? S.filter(s => s.auf).length : S));
    // das Angebot hängt an der Saat der Welt (eine Saat für alle Kerne): gleich der reinen Funktion mit dieser Saat
    { const P = M.FM.angebot(saat, tag0, 0, M.FD), A0 = T.Fm.angebot(S0.id); if (!Array.isArray(A0) || A0.length !== P.length || A0.some((x, k) => x.wert_pf !== P[k].wert_pf || x.preis_pf !== P[k].preis_pf)) f.push('Angebot nicht aus der Saat der Welt (' + saat + ')'); }
    const A = T.Fm.angebot(S0.id), i = A.length ? billigstes(A) : -1, pid = T.Wi.pool.id, p0 = T.G.stand(pid).s + T.G.stand(pid).w, b0 = bar(T);
    if (i < 0) f.push('Fall leer: kein Angebot'); else {
      const r = T.Fm.kaufe(S0.id, i), b1 = bar(T);
      if (!r || !r.ok || b0.s - b1.s !== A[i].preis_pf || T.G.stand(pid).s + T.G.stand(pid).w - p0 !== A[i].preis_pf) f.push('Kauf: ' + JSON.stringify(r) + ', bar −' + (b0.s - b1.s));
      if (T.Fd.tasche.length !== 1 || T.Fd.tasche[0].wert_pf !== A[i].wert_pf) f.push('Tasche des Funds: ' + JSON.stringify(T.Fd.tasche));
      beleg = FMD.staende.length + ' Stände am Samstag; Stück für ' + (A[i].preis_pf / 100).toFixed(2) + ' DM in die Tasche des Funds der Welt, Geld in den Topf der Bewohner';
    }
    spielmin(T, 1); if (!nul(T.G.pruefe()) || !nul(T.Fm.pruefe()) || !nul(T.Fd.pruefe())) f.push('Prüfung: ' + JSON.stringify([T.G.pruefe(), T.Fm.pruefe(), T.Fd.pruefe()]));
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GM2 Festnahme durch Polizei II: im Gewahrsam kein Handel und kein Stand; ein offener Stand schließt; drinnen ebenso ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Fm || !T.Q || !T.P) f.push('Fall leer: ' + JSON.stringify([!!T.Fm, !!T.Q, !!T.P]));
  else {
    spielmin(T, 1); const A = T.Fm.angebot(S0.id); T.Fm.kaufe(S0.id, billigstes(A)); an(T, E); const s0 = T.Fm.stand_auf(0.5); if (!s0 || !s0.ok) f.push('Fall leer: Stand ' + JSON.stringify(s0));
    fahndung_hier(T); spielmin(T, 1); const fn = T.Q.festnahme(); spielmin(T, 1);
    if (!T.Q.gewahrsam) f.push('Fall leer: Festnahme ' + JSON.stringify(fn));
    else {
      if (T.Fm.eigen) f.push('eigener Stand nach der Festnahme offen');
      an(T, S1); const a = T.Fm.kaufe(S1.id, 0); if (!a || a.ok || a.grund !== 'gewahrsam') f.push('im Gewahrsam kaufen: ' + JSON.stringify(a));
      const b = T.Fm.biete(S1.id, 0, 100); if (!b || b.ok || b.grund !== 'gewahrsam') f.push('im Gewahrsam bieten: ' + JSON.stringify(b));
      an(T, E); const c = T.Fm.stand_auf(0.5); if (!c || c.ok || c.grund !== 'gewahrsam') f.push('im Gewahrsam Stand: ' + JSON.stringify(c));
      // drinnen (echter Zustand der Polizei II)
      const alt = T.Q.drin, ag = T.Q.gewahrsam; T.Q.gewahrsam = null; T.Q.drin = { art: 'unterschlupf', id: 'gm' }; an(T, S1); const d = T.Fm.kaufe(S1.id, 0); an(T, E); const e = T.Fm.stand_auf(0.5); T.Q.drin = alt; T.Q.gewahrsam = ag;
      if (!d || d.ok || d.grund !== 'drinnen' || !e || e.ok || e.grund !== 'drinnen') f.push('drinnen: ' + JSON.stringify([d, e]));
      beleg = 'Festnahme schließt den eigenen Stand; im Gewahrsam und drinnen weder Kaufen, Bieten noch Stand';
    }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GM3 im eigenen Auto und als Fahrgast (Bus, Straßenbahn, Taxi): kein Handel, kein Stand; ein offener Stand schließt beim Einsteigen ----------
{
  const f = [];
  const T = welt(); if (!T.Fm) f.push('Fall leer');
  else {
    spielmin(T, 1); T.auto = { id: 'A1', farbe: 0, v: 0 }; const a = T.Fm.kaufe(S0.id, 0); T.auto = null; if (!a || a.ok || a.grund !== 'unterwegs') f.push('Auto kaufen: ' + JSON.stringify(a));
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k + ' fehlt'); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Fm.biete(S0.id, 0, 100); T[k].fahrt = alt; if (!r || r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast bieten: ' + JSON.stringify(r)); }
    const z = T.Fm.kaufe(S0.id, 0); if (!z || !z.ok) f.push('Fall leer: zu Fuß kaufen ' + JSON.stringify(z));
    an(T, E); for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) continue; const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Fm.stand_auf(0.5); T[k].fahrt = alt; if (!r || r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast Stand: ' + JSON.stringify(r)); }
    const s = T.Fm.stand_auf(0.5); if (!s || !s.ok) f.push('Fall leer: Stand ' + JSON.stringify(s)); else { T.auto = { id: 'A1', farbe: 0, v: 0 }; spielmin(T, 1); T.auto = null; if (T.Fm.eigen) f.push('Stand im Auto offen'); }
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Auto und als Fahrgast (Bus, Bahn, Taxi): weder Kaufen, Bieten noch Stand; Einsteigen schließt den Stand');
}

// ---------- GM4 echte Wirtschaft: eigener Stand verkauft sauber aus dem Topf der Bewohner; Gekauftes nimmt der echte Trödler zu einem Drittel ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Fm || !T.Wi || !TR.length) f.push('Fall leer');
  else {
    spielmin(T, 1); let n = 0; for (const S of FMD.staende.slice(0, 6)) { an(T, S); const A = T.Fm.angebot(S.id); if (A.length) { const r = T.Fm.kaufe(S.id, billigstes(A)); if (r && r.ok) n++; } }
    if (n < 6) f.push('Fall leer: ' + n + ' gekauft');
    // die Hälfte am eigenen Stand (Faktor 0,1: fast sicher verkauft) bis 12 Uhr, Rest beim Trödler
    const pid = T.Wi.pool.id, b0 = bar(T), p0 = T.G.stand(pid).s; an(T, E); const s = T.Fm.stand_auf(0.1); if (!s || !s.ok) f.push('Stand: ' + JSON.stringify(s));
    T.W.uhr.t = tag0 * TAG + 12 * 3600; spielmin(T, 2); T.Fm.stand_zu(); const b1 = bar(T), v = T.Fm.z.verkauf_pf;
    if (!(T.Fm.z.verkauft > 0) || b1.s - b0.s + SOLL.gebuehr_pf !== v || b1.w !== b0.w || p0 - T.G.stand(pid).s + SOLL.gebuehr_pf !== v) f.push('eigener Stand: ' + T.Fm.z.verkauft + ' verkauft für ' + v + ', bar +' + (b1.s - b0.s) + ' sauber / +' + (b1.w - b0.w) + ' schwarz');
    if (T.Fd.tasche.length) { const L = TR.find(l => l.auf && l.auf.samstag) || TR[0], soll = T.Fd.tasche.reduce((a, x) => a + ankauf(x.wert_pf), 0); T.W.uhr.t = tag0 * TAG + 12.5 * 3600; spielmin(T, 1); T.W.spieler.x = L.tuer[0]; T.W.spieler.y = L.tuer[1]; const r = T.Fd.verkaufe(L.id); if (!r || !r.ok || r.pf !== soll) f.push('Trödler ' + L.id + ': ' + JSON.stringify(r) + ' statt ' + soll); }
    spielmin(T, 1); if (!nul(T.G.pruefe()) || !nul(T.Wi.pruefe())) f.push('Geld/Wirtschaft: ' + JSON.stringify([T.G.pruefe(), T.Wi.pruefe()]));
    beleg = n + ' Stücke gekauft, ' + T.Fm.z.verkauft + ' am eigenen Stand für ' + (v / 100).toFixed(2) + ' DM (sauber aus dem Topf der Bewohner), Rest beim Trödler';
  }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GM5 Gleichlauf (zwei gleiche Welten) und unberührt (ohne Handlung alle Töpfe wie in der Welt ohne Kern) ----------
{
  const f = []; let s1 = null;
  const lauf = o => { const T = welt(o); spielmin(T, 20); if (T.Fm && o.handle) { const A = T.Fm.angebot(S0.id); T.Fm.biete(S0.id, 0, 100); T.Fm.kaufe(S0.id, A.length ? billigstes(A) : 0); an(T, E); T.Fm.stand_auf(0.4); } spielmin(T, 5); return T; };
  const A = lauf({ handle: true }), B = lauf({ handle: true }); if (!A.Fm) f.push('Fall leer'); else { s1 = A.W.pruefsumme(); if (s1 !== B.W.pruefsumme()) f.push('zwei gleiche Welten: ' + s1 + ' / ' + B.W.pruefsumme()); }
  const C = lauf({}), O = lauf({ ohneKern: true }); let ab = 0; for (const t of O.G.toepfe()) { const u = C.G.stand(t.id); if (!u || u.s !== t.s || u.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Flohmarkt ohne Handlung');
  if (O.Fm) f.push('Welt ohne Kern hat einen Flohmarkt');
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + s1 + '; ohne Handlung alle Töpfe wie ohne Kern');
}
const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen des Flohmarkts in gesamt.js (markierte Stelle AUSBAU-A, Paket A8b)
const MU = [
  ['GM1 Flohmarkt meldet sich nicht an', "W.melde_an('flohmarkt', 'folgen', T.Fm); T.Fm.verbinde(W);", 'T.Fm.verbinde(W);'],
  ['GM1 eigener Fund statt des Funds der Welt', 'T.Fm = new M.FM.Flohmarkt({ fund: T.Fd,', 'T.Fm = new M.FM.Flohmarkt({ fund: new M.FD.Fund({ wirtschaft: T.Wi, geld: G, daten: D.k3fd, laeden: D.k3w }),'],
  ['GM1 Wertmodell fehlt', 'fundmodul: M.FD, geld: G,', 'fundmodul: null, geld: G,'],
  ['GM4 eigener Topf statt der Wirtschaft der Welt', 'fundmodul: M.FD, geld: G, wirtschaft: T.Wi, daten: D.k3fm,', 'fundmodul: M.FD, geld: G, wirtschaft: { pool: G.topf(\'hh:flohmarkt\', \'hh\', \'stadt\') }, daten: D.k3fm,'],
  ['GM2 Gewahrsam nicht verbunden', 'drin: () => !!(T.Q && T.Q.drin), gewahrsam: () => !!(T.Q && T.Q.gewahrsam),', 'drin: () => !!(T.Q && T.Q.drin), gewahrsam: () => false,'],
  ['GM2 drinnen nicht verbunden', 'drin: () => !!(T.Q && T.Q.drin), gewahrsam: () => !!(T.Q && T.Q.gewahrsam),', 'drin: () => false, gewahrsam: () => !!(T.Q && T.Q.gewahrsam),'],
  ['GM3 nur Fahrgast zählt', '(T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || T.auto)', '(T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt))'],
  ['GM3 nur das Auto zählt', '(T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt) || (T.MT && T.MT.fahrt) || T.auto)', 'T.auto)'],
  ['GM5 andere Saat', 'daten: D.k3fm, saat: o.saat ?? 1,', 'daten: D.k3fm, saat: 99,']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flohmarkt-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/flohmarkt-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/flohmarkt-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau gesamt.js ohne Flohmarkt (vor Paket A8b):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
