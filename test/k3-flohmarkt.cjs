// THE BLOCK – Prüfung Flohmarkt: Stände, Angebot, Kaufen, Feilschen, eigener Stand (Ausbau-Lauf 10 der Spur A, 29.11.2026, Auftrag 2026-11-29-0158-ausbau-a;
// Bauzettel docs/plan/bauzettel-fund-ab.md Abschnitt 7). Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/flohmarkt-ausgangswert.txt).
// Gegenproben sind Mutationen des Kerns (F65) in test/k3-flohmarkt-mutationen.cjs. Sollwerte stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern.
// Läuft auf denselben Daten wie die Probe-Spieldatei (flohmarkt-daten.json, fund-daten.json, wirtschaft.json, daten/wirtschaft.json, geld-orte – F58).
// Eine Prüfung stürzt unter keinem verfälschten Kern ab (LA8): jedes Ergebnis wird vor dem Lesen geprüft, Geld am Bargeld gemessen.
// Aufruf: node test/k3-flohmarkt.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const FU = require(path.join(ROOT, 'src/k3/fund.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), FD = lies('art/karte3/fund-daten.json'), FMD = lies('art/karte3/flohmarkt-daten.json');
const KOERPER = lies('art/karte3/stadt-haeuser/haeuser.json').koerper;
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/flohmarkt.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['M1 Geld stimmt', 'M2 Stände und Zeiten', 'M3 Angebot', 'M4 Kaufen', 'M5 Feilschen', 'M6 Eigener Stand', 'M7 Kein Kreislauf', 'M8 Gleichlauf und Ereignisse'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 7.4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { staende: 24, seiten: { sued: 8, nord: 8, west: 4, ost: 4 }, abstand_min: 6, werktag_staende: 4,
  zeiten: { werktag: [10, 18], wochenende: [8, 16] }, nah_m: 2.5, weg_m: 10, stueck: [3, 6], ton_anteil: 0.30, kram_faktor: 0.9,
  // Fassung 2 (nach dem zweiten Prüfer): Anfangspreis = Wert, Untergrenze 0,7–0,9, Preise und Gebote in 50 Pf, unter der Hälfte kein Entgegenkommen, Aufbau in den ersten 2 Stunden, 70 %
  preis_auf: 1.0, unter: [0.7, 0.9], schritt_pf: 50, halb: 0.5, aufbau_h: 2, faktor_max: 5, geduld: 3, gebuehr_pf: 2000, p_max: 0.7, k: { werktag: 0.006, wochenende: 0.03 }, ereignis_s: 60, tasche: 8 };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Flohmarkt (test/k3-flohmarkt.cjs) ===');
let FM; try { FM = require(KERN); if (!FM.Flohmarkt || !FM.angebot || !FM.heute || !FM.chance) throw new Error('kein Flohmarkt im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/flohmarkt-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Hilfen ----------
const kopie = o => JSON.parse(JSON.stringify(o));
const pf = dm => Math.round(dm * 100);
const typ = tag => (((tag % 7) + 7) % 7) < 5 ? 'werktag' : 'wochenende';
const AUF = tag => SOLL.zeiten[typ(tag)];
// erster Tag ab d0 mit dieser Art (werktag / samstag / sonntag)
const naechster = (d0, art) => { for (let d = d0; d < d0 + 8; d++) { const w = ((d % 7) + 7) % 7; if (art === 'werktag' ? w < 5 : art === 'samstag' ? w === 5 : w === 6) return d; } return -1; };
// eine volle Welt: Geld, Wirtschaft I, Betriebe, Fund, Flohmarkt – jede mit eigener Kopie der Daten (F71); Schritte von 60 Spielsekunden (Tempo 1 800)
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 0, tempo: o.tempo ?? 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { gewahrsam: false, unterwegs: false, drin: false };
  const fd = new FU.Fund({ wirtschaft: w, geld: g, betriebe: b, daten: kopie(FD), laeden: wd, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin, saat: o.saat ?? 1 });
  W.melde_an('fund', 'folgen', fd); fd.verbinde(W);
  let m = null;
  if (o.mitKern !== false) { m = new FM.Flohmarkt({ fund: fd, fundmodul: FU, geld: g, wirtschaft: w, daten: kopie(FMD), gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin, saat: o.saat ?? 1, regeln: o.regeln });
    W.melde_an('flohmarkt', 'folgen', m); m.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, b, fd, m, ev, zs, pid: w.pool.id };
}
// eine leichte Welt ohne Wirtschaft (nur Geld, Topf der Bewohner, Fund, Flohmarkt) – für Zählungen über viele Markttage (die Wirtschaft liest der Flohmarkt nur als Topf)
function leicht(o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 0, tempo: o.tempo ?? 1800 } }), g = new G3.Geld({ orte: kopie(GO) }); W.melde_an('geld', 'folgen', g); g.verbinde(W);
  const pool = g.topf('hh:lohn', 'hh', 'stadt'); g.schoepfe(pool.id, pf(10000000), 's', 'entwickler'); const w = { pool };
  const zs = { gewahrsam: false, unterwegs: false, drin: false };
  const fd = new FU.Fund({ wirtschaft: w, geld: g, daten: kopie(FD), laeden: WD, saat: o.saat ?? 1 }); W.melde_an('fund', 'folgen', fd); fd.verbinde(W);
  const m = new FM.Flohmarkt({ fund: fd, fundmodul: FU, geld: g, wirtschaft: w, daten: kopie(FMD), gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin, saat: o.saat ?? 1, regeln: o.regeln });
  W.melde_an('flohmarkt', 'folgen', m); m.verbinde(W); W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, fd, m, ev, zs, pid: pool.id };
}
const nul = o => Object.values(o || {}).every(v => v === 0);
let geldFehler = [];
const merke = (T, wo) => { const p = [T.g.pruefe(), T.w.pruefe ? T.w.pruefe() : {}, T.fd.pruefe(), T.m ? T.m.pruefe() : {}]; if (!p.every(nul)) geldFehler.push(wo + ': ' + JSON.stringify(p)); };
const st = (g, id) => { const T = g.stand(id); return T ? T.s + T.w : 0; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w });
const bis = (W, tag, std = 0, min = 0) => { const z = tag * TAG + std * 3600 + min * 60; if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
const minuten = (W, n) => W.laufe(n * 60);
const an = (W, x, y) => { W.spieler = { x, y, blick: 0 }; };
const STAND = id => FMD.staende.find(s => s.id === id), EIGEN = FMD.eigen;
const erwarte = (f, name, r, soll) => { if (soll === true ? !(r && r.ok) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const SAAT = 1;
// Stücke mit festem Wert für Fälle am eigenen Stand (wie ein Fund – Kram, Sorte 1)
const stueck = (wert_pf, sorte = 1) => ({ art: 'kram', sorte, wert_pf });
const fuelle = (T, n, wert_pf) => { while (T.fd.tasche.length < n) T.fd.tasche.push(stueck(wert_pf, 1 + (T.fd.tasche.length % 12))); };
const genug = (T, dm = 1000) => T.g.schoepfe('sp:bar', pf(dm), 's', 'entwickler');
// ein Stand, der an Tag d steht, und ein Stück seines Angebots nach einer Bedingung
const stand_mit = (d, f) => { for (const nr of FM.heute(SAAT, d)) { const A = FM.angebot(SAAT, d, nr, FU); const i = A.findIndex(f); if (i >= 0) return { nr, id: FMD.staende[nr].id, i, s: A[i], A }; } return null; };
const auf50 = p => Math.ceil(p / SOLL.schritt_pf) * SOLL.schritt_pf;
const ANF = w => auf50(Math.round(w * SOLL.preis_auf));
// Gegengebot: ab der Hälfte des Preises die Mitte (nie unter der Untergrenze), darunter kein Entgegenkommen
const GEGEN = (preis, b, unter) => b >= SOLL.halb * preis ? Math.max(unter, auf50((preis + b) / 2)) : preis;
// Preis am eigenen Stand: Faktor × Wert auf 50 Pf gerundet, mindestens 50 Pf
const PE = (w, f) => Math.max(SOLL.schritt_pf, Math.round(f * w / SOLL.schritt_pf) * SOLL.schritt_pf);
const CH = (preis, wert, t) => preis >= SOLL.p_max * wert ? 0 : SOLL.k[t] * (1 - preis / (SOLL.p_max * wert));

// ---------- M2 Stände und Zeiten ----------
{
  const f = [], beleg = [];
  // Plätze aus den Daten: im Grundstück, in keinem Körper, Abstand ≥ 6 m, Seiten 8/8/4/4
  { const [x0, y0, x1, y1] = FMD.grund, drin = (px, py, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if ((ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax) c = !c; } return c; };
    const alle = FMD.staende.concat([EIGEN]); if (FMD.staende.length !== SOLL.staende) f.push(FMD.staende.length + ' Stände statt ' + SOLL.staende);
    for (const [s_, n] of Object.entries(SOLL.seiten)) if (FMD.staende.filter(x => x.seite === s_).length !== n) f.push('Seite ' + s_ + ' nicht ' + n);
    for (const s of alle) { if (!(s.x > x0 && s.x < x1 && s.y > y0 && s.y < y1)) f.push(s.id + ' außerhalb'); for (const k of KOERPER) if (Math.abs(k.p[0][0] - s.x) < 200 && Math.abs(k.p[0][1] - s.y) < 200 && drin(s.x, s.y, k.p)) f.push(s.id + ' in ' + k.haus); }
    let amin = Infinity; for (const a of alle) for (const b of alle) if (a !== b) amin = Math.min(amin, Math.hypot(a.x - b.x, a.y - b.y)); if (!(amin >= SOLL.abstand_min)) f.push('Abstand ' + amin.toFixed(2));
    beleg.push(alle.length + ' Plätze, kleinster Abstand ' + amin.toFixed(2) + ' m'); }
  // Welt: die Stände des Kerns sind die der Daten; am Wochenende alle, werktags genau 4 (verschieden je Tag)
  const T = welt(); minuten(T.W, 1);
  { const S = T.m.staende(); if (!Array.isArray(S) || S.length !== SOLL.staende || S.some((s, i) => !s || s.id !== FMD.staende[i].id || s.x !== FMD.staende[i].x || s.y !== FMD.staende[i].y)) f.push('staende() nicht die Plätze der Daten'); }
  const auf = () => { const S = T.m.staende(); return Array.isArray(S) ? S.filter(s => s && s.auf).map(s => s.id) : []; };
  const grenzen = []; const mengen = new Set();
  for (let d = 0; d < 21; d++) {
    const [von, bisH] = AUF(d), voll = typ(d) === 'wochenende';
    bis(T.W, d, von - 1, 59); if (auf().length) grenzen.push('Tag ' + d + ' ' + (von - 1) + ':59 offen');
    bis(T.W, d, von); const a = auf(); if (a.length !== (voll ? SOLL.staende : SOLL.werktag_staende)) grenzen.push('Tag ' + d + ' ' + von + ':00 ' + a.length + ' Stände');
    if (!voll) mengen.add(a.join(','));
    // fester Zufall: die Liste der reinen Funktion ist die der Welt
    const h = FM.heute(SAAT, d); if (!Array.isArray(h) || h.map(n => FMD.staende[n] && FMD.staende[n].id).join(',') !== a.join(',')) grenzen.push('Tag ' + d + ' heute() ≠ Welt');
    bis(T.W, d, bisH - 1, 59); if (auf().length !== a.length) grenzen.push('Tag ' + d + ' ' + (bisH - 1) + ':59 ' + auf().length);
    bis(T.W, d, bisH); if (auf().length) grenzen.push('Tag ' + d + ' ' + bisH + ':00 noch offen');
  }
  if (grenzen.length) f.push(...grenzen.slice(0, 6));
  if (mengen.size < 10) f.push('werktags nur ' + mengen.size + ' verschiedene Stand-Mengen an 15 Tagen');
  beleg.push('21 Tage: Grenzen der Zeiten genau, werktags ' + mengen.size + ' verschiedene Mengen zu 4');
  // Spielstart an einem Samstag um 9 Uhr: der Markt ist sofort da; anderer Starttag
  { const T2 = welt({ start: 5 * TAG + 9 * 3600 }); minuten(T2.W, 1); const S = T2.m.staende(); const n = Array.isArray(S) ? S.filter(s => s && s.auf).length : -1; if (n !== SOLL.staende) f.push('Start Samstag 9 Uhr: ' + n + ' Stände'); }
  { const T3 = welt({ start: 2 * TAG + 12 * 3600 }); minuten(T3.W, 1); const S = T3.m.staende(); const n = Array.isArray(S) ? S.filter(s => s && s.auf).length : -1; if (n !== SOLL.werktag_staende) f.push('Start Mittwoch 12 Uhr: ' + n + ' Stände'); }
  pruef('M2 Stände und Zeiten', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M3 Angebot ----------
{
  const f = [], beleg = [];
  const TAGE = 2000; let n = 0, ton = 0, kram = 0, kr_w = [], tonw = {}, nr = new Set(), je_n = { 3: 0, 4: 0, 5: 0, 6: 0 }, staende = 0, rmin = Infinity, rmax = 0, auf_fehler = 0, unter_fehler = 0, form = 0;
  for (let d = 0; d < TAGE; d++) for (const s of FM.heute(SAAT, d)) {
    const A = FM.angebot(SAAT, d, s, FU); staende++;
    if (!Array.isArray(A)) { form++; continue; }
    je_n[A.length] = (je_n[A.length] ?? 0) + 1;
    for (const x of A) { n++; const w = x.wert_pf;
      if (!Number.isInteger(w) || w <= 0) { form++; continue; }
      if (x.art === 'tontraeger') { ton++; tonw[x.sorte + ':' + w] = (tonw[x.sorte + ':' + w] || 0) + 1; nr.add(x.nr); } else if (x.art === 'kram') { kram++; kr_w.push(w / 100); } else form++;
      if (x.preis_pf !== ANF(w)) auf_fehler++;
      if (!(x.unter_pf >= SOLL.unter[0] * w && x.unter_pf <= auf50(SOLL.unter[1] * w)) || x.unter_pf % SOLL.schritt_pf) unter_fehler++;
      if (x.unter_pf > x.preis_pf) unter_fehler++;
      // u liegt in ((Untergrenze − 50 Pf) / Wert, Untergrenze / Wert]
      if (w >= 3000) { rmin = Math.min(rmin, (x.unter_pf - SOLL.schritt_pf) / w); rmax = Math.max(rmax, x.unter_pf / w); } } }
  if (form) f.push(form + ' Stücke ohne gültige Form');
  for (const k of [3, 4, 5, 6]) if (Math.abs(je_n[k] / staende - 0.25) > 0.015) f.push(k + ' Stücke: ' + (100 * je_n[k] / staende).toFixed(1) + ' % statt 25 %');
  if (Object.keys(je_n).some(k => (+k < SOLL.stueck[0] || +k > SOLL.stueck[1]) && je_n[k])) f.push('Stückzahl außerhalb 3–6: ' + JSON.stringify(je_n));
  if (Math.abs(ton / n - SOLL.ton_anteil) > 0.008) f.push('Tonträger ' + (100 * ton / n).toFixed(2) + ' % statt 30 % (±0,8)');
  // Wert wie ein Fund der Schicht „einfach“: Kram (2 + 38·x³) × 0,9 DM gerundet, Mittel (2 + 38/4) × 0,9
  // (Minimum und Maximum ohne Ausbreiten der Liste – viele Stücke sprengen sonst den Stapel)
  { const mn = kr_w.reduce((a, b) => Math.min(a, b), Infinity), mx = kr_w.reduce((a, b) => Math.max(a, b), -Infinity), mi = kr_w.reduce((a, b) => a + b, 0) / kr_w.length, soll = (2 + 38 / 4) * SOLL.kram_faktor;
    if (mn !== Math.max(1, Math.round(2 * SOLL.kram_faktor)) || mx > Math.round(40 * SOLL.kram_faktor) || mx < Math.round(40 * SOLL.kram_faktor) - 2) f.push('Kram-Spanne ' + mn + '–' + mx + ' DM');
    if (Math.abs(mi - soll) > 0.25) f.push('Kram im Mittel ' + mi.toFixed(2) + ' statt ' + soll.toFixed(2) + ' DM');
    beleg.push(n + ' Stücke an ' + staende + ' Ständen über ' + TAGE + ' Tage: Tonträger ' + (100 * ton / n).toFixed(1) + ' %, Kram ' + mn + '–' + mx + ' DM, Mittel ' + mi.toFixed(2) + ' DM'); }
  { const ks = Object.keys(tonw).sort().join(','); if (ks !== 'cd:800,kassette:200,platte:300') f.push('Tonträger-Werte ' + ks); if (nr.size !== 40 || [...nr].some(x => x < 1 || x > 40)) f.push('Nummern ' + nr.size);
    const anteil = s_ => (tonw[s_] || 0) / ton; if (Math.abs(anteil('kassette:200') - 0.45) > 0.02 || Math.abs(anteil('cd:800') - 0.15) > 0.015) f.push('Tonträger-Sorten ' + JSON.stringify(tonw)); }
  if (auf_fehler) f.push(auf_fehler + ' Anfangspreise nicht Wert × ' + SOLL.preis_auf + ' aufgerundet auf 50 Pf');
  if (unter_fehler) f.push(unter_fehler + ' Untergrenzen außerhalb [0,7; 0,9] × Wert, nicht in 50 Pf oder über dem Preis');
  // Befund v14: die Untergrenze jedes Stands ist eigen gezogen – gleiche Stücknummer an zwei Ständen am selben Tag hat nur selten fast dieselbe Untergrenze je Wert
  { let n2 = 0, gl = 0; for (let d = 0; d < 2000; d++) { if (typ(d) !== 'wochenende') continue; const a = FM.angebot(SAAT, d, 0, FU), b = FM.angebot(SAAT, d, 1, FU);
      for (let i = 0; i < Math.min(a.length, b.length); i++) { if (a[i].wert_pf < 1000 || b[i].wert_pf < 1000) continue; n2++; if (Math.abs(a[i].unter_pf / a[i].wert_pf - b[i].unter_pf / b[i].wert_pf) < 0.05) gl++; } }
    if (!(n2 > 50) || gl > 0.7 * n2) f.push('Untergrenzen zweier Stände gleich gezogen: ' + gl + ' von ' + n2 + ' fast gleich'); }
  // beide Enden der Untergrenze werden erreicht (Stücke ab 30 DM): u nahe 0,8 und nahe 1,0
  if (!(rmin <= SOLL.unter[0]) || !(rmax >= SOLL.unter[1] - 0.02)) f.push('Untergrenze reicht nur von ' + rmin.toFixed(3) + ' bis ' + rmax.toFixed(3) + ' × Wert');
  // fest: zweimal gleich; andere Saat und anderer Tag anders
  { const d = naechster(30, 'samstag'), a = JSON.stringify(FM.angebot(SAAT, d, 3, FU)); if (a !== JSON.stringify(FM.angebot(SAAT, d, 3, FU))) f.push('Angebot nicht fest');
    let gs = 0, gt = 0, N = 0; for (let x = 0; x < 60; x++) for (let s = 0; s < 24; s++) { N++; const A = JSON.stringify(FM.angebot(SAAT, x, s, FU)); if (A === JSON.stringify(FM.angebot(2, x, s, FU))) gs++; if (A === JSON.stringify(FM.angebot(SAAT, x + 1, s, FU))) gt++; }
    if (gs > N * 0.05) f.push('andere Saat: ' + gs + ' von ' + N + ' gleich'); if (gt > N * 0.05) f.push('anderer Tag: ' + gt + ' von ' + N + ' gleich'); }
  // die Welt zeigt das Angebot der reinen Funktion (ohne die Untergrenze)
  { const T = welt(), d = naechster(5, 'samstag'); bis(T.W, d, 9); const s = FMD.staende[0], A = T.m.angebot(s.id), P = FM.angebot(SAAT, d, 0, FU);
    if (!Array.isArray(A) || A.length !== P.length || A.some((x, i) => !x || x.wert_pf !== P[i].wert_pf || x.preis_pf !== P[i].preis_pf || x.art !== P[i].art)) f.push('angebot() der Welt ≠ reine Funktion');
    if (Array.isArray(A) && A.some(x => x && 'unter_pf' in x)) f.push('angebot() verrät die Untergrenze'); }
  pruef('M3 Angebot', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M4 Kaufen ----------
{
  const f = [], beleg = [];
  const d = naechster(5, 'samstag'), C = stand_mit(d, x => x.art === 'kram'), CT = stand_mit(d, x => x.art === 'tontraeger');
  if (!C || !CT) f.push('Fall leer: Stand mit Kram / Tonträger');
  else {
    const S = STAND(C.id);
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x + SOLL.nah_m, S.y); const b0 = bar(T.g).s, p0 = st(T.g, T.pid), r = T.m.kaufe(C.id, C.i);
      erwarte(f, 'Kauf genau 2,5 m', r, true); if (r && r.ok && (b0 - bar(T.g).s !== C.s.preis_pf || st(T.g, T.pid) - p0 !== C.s.preis_pf || r.pf !== C.s.preis_pf)) f.push('Kauf: −' + (b0 - bar(T.g).s) + ' / Topf +' + (st(T.g, T.pid) - p0) + ' statt ' + C.s.preis_pf);
      if (T.fd.tasche.length !== 1 || !T.fd.tasche[0] || T.fd.tasche[0].wert_pf !== C.s.wert_pf) f.push('Tasche nach dem Kauf ' + JSON.stringify(T.fd.tasche));
      erwarte(f, 'dasselbe Stück zweimal', T.m.kaufe(C.id, C.i), 'weg');
      const A = T.m.angebot(C.id); if (!Array.isArray(A) || !A[C.i] || !A[C.i].weg) f.push('gekauftes Stück nicht als weg angezeigt');
      merke(T, 'M4 a');
      // am nächsten Markttag neues Angebot, das Stück ist wieder da (andere Ware)
      bis(T.W, d + 1, 9); const A2 = T.m.angebot(C.id); if (!Array.isArray(A2) || A2.some(x => x && x.weg)) f.push('am nächsten Tag noch weg');
      if (Array.isArray(A2) && JSON.stringify(A2.map(x => x.wert_pf)) !== JSON.stringify(FM.angebot(SAAT, d + 1, C.nr, FU).map(x => x.wert_pf))) f.push('nächster Tag: nicht das neue Angebot'); }
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x + 2.6, S.y); erwarte(f, '2,6 m', T.m.kaufe(C.id, C.i), 'zu_weit');
      an(T.W, S.x, S.y); erwarte(f, 'unbekannter Stand', T.m.kaufe('FM99', 0), 'nicht_moeglich'); erwarte(f, 'unbekanntes Stück', T.m.kaufe(C.id, 99), 'nicht_moeglich');
      T.zs.gewahrsam = true; erwarte(f, 'Gewahrsam', T.m.kaufe(C.id, C.i), 'gewahrsam'); T.zs.gewahrsam = false;
      T.zs.unterwegs = true; erwarte(f, 'Wagen', T.m.kaufe(C.id, C.i), 'unterwegs'); T.zs.unterwegs = false;
      T.zs.drin = true; erwarte(f, 'drinnen', T.m.kaufe(C.id, C.i), 'drinnen'); T.zs.drin = false;
      fuelle(T, SOLL.tasche, 500); erwarte(f, 'Tasche voll', T.m.kaufe(C.id, C.i), 'tasche_voll'); T.fd.tasche.length = SOLL.tasche - 1; erwarte(f, 'Tasche 7 von 8', T.m.kaufe(C.id, C.i), true);
      if (T.fd.tasche.length !== SOLL.tasche) f.push('Tasche nach dem 8. Stück ' + T.fd.tasche.length); }
    // kein Geld; Schwarzgeld zuerst
    { const T = welt(); bis(T.W, d, 9); an(T.W, S.x, S.y); const b = bar(T.g); if (b.s + b.w > 0) T.g.vernichte('sp:bar', b.s + b.w, 'entwickler');
      T.g.schoepfe('sp:bar', C.s.preis_pf - 1, 's', 'entwickler'); erwarte(f, '1 Pf zu wenig', T.m.kaufe(C.id, C.i), 'kein_geld'); if (T.fd.tasche.length) f.push('ohne Geld trotzdem in der Tasche');
      // Fassung 2 (Befund 15): nur sauberes Geld – Schwarzgeld zählt nicht (sonst käme es am eigenen Stand sauber zurück)
      T.g.schoepfe('sp:bar', C.s.preis_pf, 'w', 'entwickler'); erwarte(f, 'nur Schwarzgeld', T.m.kaufe(C.id, C.i), 'kein_geld'); T.g.schoepfe('sp:bar', 1, 's', 'entwickler'); const b0 = bar(T.g); erwarte(f, 'sauber genug', T.m.kaufe(C.id, C.i), true); const b1 = bar(T.g);
      if (b0.s - b1.s !== C.s.preis_pf || b0.w !== b1.w) f.push('Kauf: sauber −' + (b0.s - b1.s) + ', schwarz −' + (b0.w - b1.w) + ' statt nur sauber'); merke(T, 'M4 Schwarzgeld'); }
    // Tonträger: in die Sammlung des Funds
    { const T = welt(); bis(T.W, d, 9); genug(T); const S2 = STAND(CT.id); an(T.W, S2.x, S2.y); const r = T.m.kaufe(CT.id, CT.i); erwarte(f, 'Tonträger', r, true);
      if (!T.fd.sammlung.has(CT.s.nr)) f.push('Tonträger ' + CT.s.nr + ' nicht in der Sammlung'); const q = T.fd.tasche[0]; if (!q || q.art !== 'tontraeger' || q.nr !== CT.s.nr || q.sorte !== CT.s.sorte) f.push('Tonträger in der Tasche ' + JSON.stringify(q)); }
    // zu: vor 8 Uhr, nach 16 Uhr, werktags ein Stand, der heute nicht steht
    { const T = welt(); bis(T.W, d, 7, 59); genug(T); an(T.W, S.x, S.y); erwarte(f, '7:59', T.m.kaufe(C.id, C.i), 'zu'); bis(T.W, d, 16); erwarte(f, '16:00', T.m.kaufe(C.id, C.i), 'zu');
      const dw = naechster(d + 2, 'werktag'), h = new Set(FM.heute(SAAT, dw)), weg = FMD.staende.findIndex((s, i) => !h.has(i)), da = FMD.staende.findIndex((s, i) => h.has(i));
      // eine Prüfung stürzt unter keinem verfälschten Kern ab (LA8): fehlt ein freier Platz, ist das ein Befund
      bis(T.W, dw, 11); if (weg < 0 || da < 0) f.push('werktags: ' + h.size + ' Stände – kein freier oder kein besetzter Platz'); else { const Sw = FMD.staende[weg]; an(T.W, Sw.x, Sw.y); erwarte(f, 'werktags kein Stand hier', T.m.kaufe(Sw.id, 0), 'zu');
      const Sd = FMD.staende[da]; an(T.W, Sd.x, Sd.y); erwarte(f, 'werktags ein Stand, der steht', T.m.kaufe(Sd.id, 0), true); } }
    beleg.push('Kauf zum angesagten Preis (Topf der Bewohner +, nur sauberes Geld), alle 12 Ablehnungsgründe, Tonträger in der Sammlung, am nächsten Markttag neues Angebot');
  }
  pruef('M4 Kaufen', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M5 Feilschen ----------
{
  const f = [], beleg = [];
  const d = naechster(5, 'sonntag'), C = stand_mit(d, x => x.art === 'kram' && x.unter_pf >= 800 && x.preis_pf - x.unter_pf >= 300);
  if (!C) f.push('Fall leer: Stück mit Spielraum');
  else {
    const S = STAND(C.id), u = C.s.unter_pf, p = C.s.preis_pf;
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x, S.y); const b0 = bar(T.g).s, r = T.m.biete(C.id, C.i, u); erwarte(f, 'Gebot genau auf der Untergrenze', r, true); if (r && r.ok && (b0 - bar(T.g).s !== u || r.pf !== u)) f.push('Gebot ' + u + ': −' + (b0 - bar(T.g).s)); merke(T, 'M5 a');
      // Befund v13: das Ereignis nennt den bezahlten Betrag
      minuten(T.W, 1); const e = T.ev.filter(x => x.art === 'flohmarkt_handel').slice(-1)[0]; if (!e || !e.daten || e.daten.pf !== u) f.push('Ereignis nennt ' + (e && e.daten && e.daten.pf) + ' statt ' + u); }
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x, S.y); const b0 = bar(T.g).s, r = T.m.biete(C.id, C.i, u - SOLL.schritt_pf);
      if (!r || r.ok || r.grund !== 'zu_wenig' || r.gegen !== GEGEN(p, u - SOLL.schritt_pf, u)) f.push('50 Pf unter der Untergrenze: ' + JSON.stringify(r) + ' statt Gegengebot ' + GEGEN(p, u - SOLL.schritt_pf, u));
      if (bar(T.g).s !== b0) f.push('abgelehntes Gebot kostet Geld');
      const A = T.m.angebot(C.id); if (!Array.isArray(A) || !A[C.i] || A[C.i].preis_pf !== GEGEN(p, u - SOLL.schritt_pf, u)) f.push('neuer Preis nicht angesagt: ' + JSON.stringify(A && A[C.i]));
      // Kaufen zahlt danach den neuen Preis
      const b1 = bar(T.g).s, r2 = T.m.kaufe(C.id, C.i); if (!r2 || !r2.ok || b1 - bar(T.g).s !== GEGEN(p, u - SOLL.schritt_pf, u)) f.push('Kauf nach Gegengebot ' + JSON.stringify(r2)); }
    // Befund 5: ein Gebot unter der Hälfte bringt kein Entgegenkommen (verrät die Untergrenze nicht); genau ab der Hälfte (auf 50 Pf aufgerundet) die Mitte
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x, S.y); const h = auf50(SOLL.halb * p), r = T.m.biete(C.id, C.i, h - SOLL.schritt_pf); if (!r || r.ok || r.gegen !== p) f.push('Gebot knapp unter der Hälfte: ' + JSON.stringify(r) + ' statt Preis ' + p);
      const r2 = T.m.biete(C.id, C.i, h), soll2 = GEGEN(p, h, u); if (!r2 || r2.ok || r2.gegen !== soll2 || !(soll2 < p)) f.push('Gebot genau ab der Hälfte: ' + JSON.stringify(r2) + ' statt ' + soll2);
      const b0 = bar(T.g).s, r3 = T.m.biete(C.id, C.i, p + 5000); if (!r3 || !r3.ok || b0 - bar(T.g).s !== soll2) f.push('Gebot über dem Preis: −' + (b0 - bar(T.g).s) + ' statt ' + soll2); }
    // Geduld: die dritte Ablehnung heißt „verärgert“ (ohne neuen Preis) – nur dieser Händler, nur heute
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x, S.y); for (let k = 0; k < SOLL.geduld; k++) { const r = T.m.biete(C.id, C.i, 100), soll = k < SOLL.geduld - 1 ? 'zu_wenig' : 'veraergert'; if (!r || r.ok || r.grund !== soll) f.push('Gebot ' + (k + 1) + ': ' + JSON.stringify(r) + ' statt ' + soll); }
      erwarte(f, 'nach 3 Ablehnungen bieten', T.m.biete(C.id, C.i, p), 'veraergert'); erwarte(f, 'nach 3 Ablehnungen kaufen', T.m.kaufe(C.id, C.i), 'veraergert');
      const anderes = C.A.findIndex((x, i) => i !== C.i); if (anderes >= 0) erwarte(f, 'anderes Stück desselben Händlers', T.m.kaufe(C.id, anderes), 'veraergert');
      const O = FM.heute(SAAT, d).map(n => FMD.staende[n]).find(s => s.id !== C.id); an(T.W, O.x, O.y); erwarte(f, 'anderer Händler', T.m.kaufe(O.id, 0), true);
      const dn = naechster(d + 1, 'samstag'); bis(T.W, dn, 9); an(T.W, S.x, S.y); erwarte(f, 'nächster Markttag wieder', T.m.kaufe(C.id, 0), true); }
    // zwei Ablehnungen, dann angenommen: nicht verärgert
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x, S.y); T.m.biete(C.id, C.i, 100); T.m.biete(C.id, C.i, 100); erwarte(f, 'drittes Gebot auf der Untergrenze', T.m.biete(C.id, C.i, u), true);
      const anderes = C.A.findIndex((x, i) => i !== C.i); if (anderes >= 0) erwarte(f, 'danach anderes Stück', T.m.kaufe(C.id, anderes), true); }
    // ungültige Gebote
    { const T = welt(); bis(T.W, d, 9); genug(T); an(T.W, S.x, S.y); for (const b of [0, -100, 1.5, 100.2, NaN, Infinity, '500', null, 120, 75, u - 1]) erwarte(f, 'Gebot ' + String(b), T.m.biete(C.id, C.i, b), 'ungueltig');
      const r = T.m.biete(C.id, C.i, 100); if (!r || r.grund !== 'zu_wenig') f.push('ungültige Gebote zählten als Ablehnung: ' + JSON.stringify(r));
      const r2 = T.m.biete(C.id, C.i, 100); if (!r2 || r2.grund !== 'zu_wenig') f.push('zweites gültiges Gebot ' + JSON.stringify(r2)); }
    beleg.push('Untergrenze ' + u + ' Pf angenommen, ' + (u - SOLL.schritt_pf) + ' abgelehnt (Gegengebot ' + GEGEN(p, u - SOLL.schritt_pf, u) + '), unter der Hälfte kein Entgegenkommen, Gebot über dem Preis zahlt den Preis, verärgert beim 3., ungültige Gebote (auch nicht in 50 Pf) zählen nicht');
  }
  pruef('M5 Feilschen', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M6 Eigener Stand ----------
let langlauf6 = '';
{
  const f = [], beleg = [];
  const d = naechster(5, 'samstag'), E = EIGEN;
  // Gebühr einmal je Markttag; zu, zu weit, nichts anzubieten, ungültig, kein Geld, Sperren
  { const T = welt(); bis(T.W, d, 7, 59); genug(T); fuelle(T, 2, 10000); an(T.W, E.x, E.y); erwarte(f, 'eigener Stand 7:59', T.m.stand_auf(0.5), 'zu');
    bis(T.W, d, 8); an(T.W, E.x + 2.6, E.y); erwarte(f, 'eigener Stand 2,6 m', T.m.stand_auf(0.5), 'zu_weit');
    an(T.W, E.x + SOLL.nah_m, E.y); for (const x of [0, -1, NaN, 6, '0.5']) erwarte(f, 'Faktor ' + String(x), T.m.stand_auf(x), 'ungueltig');
    T.zs.gewahrsam = true; erwarte(f, 'Gewahrsam', T.m.stand_auf(0.5), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'Wagen', T.m.stand_auf(0.5), 'unterwegs'); T.zs.unterwegs = false;
    T.zs.drin = true; erwarte(f, 'drinnen', T.m.stand_auf(0.5), 'drinnen'); T.zs.drin = false;
    const b0 = bar(T.g).s, p0 = st(T.g, T.pid); erwarte(f, 'eigener Stand auf', T.m.stand_auf(0.5), true); if (b0 - bar(T.g).s !== SOLL.gebuehr_pf || st(T.g, T.pid) - p0 !== SOLL.gebuehr_pf) f.push('Gebühr −' + (b0 - bar(T.g).s) + ' / Topf +' + (st(T.g, T.pid) - p0));
    T.m.stand_zu(); if (T.m.eigen) f.push('stand_zu ließ den Stand offen'); const b1 = bar(T.g).s; erwarte(f, 'wieder auf am selben Tag', T.m.stand_auf(0.6), true); if (b1 !== bar(T.g).s) f.push('zweite Gebühr am selben Tag');
    T.m.stand_zu(); bis(T.W, d + 1, 8, 30); an(T.W, E.x, E.y); fuelle(T, 2, 10000); const b2 = bar(T.g).s; erwarte(f, 'am Sonntag auf', T.m.stand_auf(0.5), true); if (b2 - bar(T.g).s !== SOLL.gebuehr_pf) f.push('Sonntag keine neue Gebühr');
    // Befund v02: Faktor ändern bei offenem Stand nur zu Fuß, nah, zur Marktzeit, gültig
    T.zs.gewahrsam = true; erwarte(f, 'Faktor ändern im Gewahrsam', T.m.stand_auf(0.3), 'gewahrsam'); T.zs.gewahrsam = false; erwarte(f, 'Faktor 6 bei offenem Stand', T.m.stand_auf(6), 'ungueltig');
    an(T.W, E.x + 2.6, E.y); erwarte(f, 'Faktor ändern aus 2,6 m', T.m.stand_auf(0.3), 'zu_weit'); an(T.W, E.x, E.y); erwarte(f, 'Faktor ändern', T.m.stand_auf(0.3), true); if (!T.m.eigen || T.m.eigen.faktor !== 0.3) f.push('Faktor nicht geändert'); T.m.stand_zu();
    // Befund 7: aufmachen nur in den ersten 2 Marktstunden (Sonntag 8–10 Uhr); Gebühr nur mit sauberem Geld (Befund 15)
    bis(T.W, d + 1, 8 + SOLL.aufbau_h - 1, 59); erwarte(f, 'aufmachen 9:59 (heute bezahlt)', T.m.stand_auf(0.5), true); T.m.stand_zu(); bis(T.W, d + 1, 8 + SOLL.aufbau_h); erwarte(f, 'aufmachen 10:00', T.m.stand_auf(0.5), 'zu_spaet');
    { const U = welt(); bis(U.W, d, 9); fuelle(U, 2, 10000); an(U.W, E.x, E.y); const q = bar(U.g); if (q.s + q.w) U.g.vernichte('sp:bar', q.s + q.w, 'entwickler'); U.g.schoepfe('sp:bar', pf(100), 'w', 'entwickler'); erwarte(f, 'Gebühr mit Schwarzgeld', U.m.stand_auf(0.5), 'kein_geld');
      U.g.schoepfe('sp:bar', SOLL.gebuehr_pf, 's', 'entwickler'); erwarte(f, 'Gebühr sauber', U.m.stand_auf(0.5), true); if (bar(U.g).w !== pf(100) || bar(U.g).s !== 0) f.push('Gebühr: ' + JSON.stringify(bar(U.g))); }
    T.fd.tasche.length = 0; erwarte(f, 'leere Tasche', T.m.stand_auf(0.5), 'nichts_anzubieten');
    fuelle(T, 1, 10000); const b = bar(T.g); T.g.vernichte('sp:bar', b.s + b.w, 'entwickler'); bis(T.W, naechster(d + 2, 'samstag'), 9); an(T.W, E.x, E.y); erwarte(f, 'Gebühr ohne Geld', T.m.stand_auf(0.5), 'kein_geld');
    merke(T, 'M6 a'); }
  // schließt: 9,9 m bleibt, 10,1 m zu; Marktende; Wagen, Gewahrsam, drinnen; leere Tasche
  { const fall = (name, tu, offen) => { const T = welt(); bis(T.W, d, 9); genug(T); fuelle(T, 8, 100000); an(T.W, E.x, E.y); const r = T.m.stand_auf(0.69); if (!r || !r.ok) { f.push(name + ': Stand nicht auf ' + JSON.stringify(r)); return null; }
      tu(T); minuten(T.W, 2); if (!!T.m.eigen !== offen) f.push(name + ': Stand ' + (T.m.eigen ? 'offen' : 'zu') + ' statt ' + (offen ? 'offen' : 'zu')); return T; };
    fall('9,9 m', T => an(T.W, E.x + 9.9, E.y), true); fall('genau 10 m', T => an(T.W, E.x + SOLL.weg_m, E.y), true); fall('10,1 m', T => an(T.W, E.x + 10.1, E.y), false);
    fall('Wagen', T => { T.zs.unterwegs = true; }, false); fall('Gewahrsam', T => { T.zs.gewahrsam = true; }, false); fall('drinnen', T => { T.zs.drin = true; }, false);
    fall('Tasche leer', T => { T.fd.tasche.length = 0; }, false);
    { const T = fall('bis 15:58', T => bis(T.W, d, 15, 56), true); if (T) { bis(T.W, d, 16, 1); if (T.m.eigen) f.push('Stand nach 16 Uhr offen'); const n0 = T.m.z.verkauft; bis(T.W, d, 18); if (T.m.z.verkauft !== n0) f.push('Verkauf nach Marktende'); } } }
  // ab 70 % des Werts kauft niemand (ganzer Samstag, 8 Stück, Wert 100 DM, Faktor 0,7 → 70 DM); darunter (65 DM: erwartet 8 Verkäufe am Tag) wird verkauft
  { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 10000); genug(T); T.m.stand_auf(SOLL.p_max); bis(T.W, b, 16, 5); if (T.m.z.verkauft) f.push(T.m.z.verkauft + ' Verkäufe bei 70 % des Werts');
    bis(T.W, b + 1, 8); an(T.W, E.x, E.y); T.m.stand_auf(0.65); bis(T.W, b + 1, 16, 5); if (!T.m.z.verkauft) f.push('kein Verkauf bei 65 % am ganzen Sonntag');
    if (T.m.z.verkauft && T.m.z.verkauf_pf !== T.m.z.verkauft * 6500) f.push('Verkauf zu ' + T.m.z.verkauf_pf + ' Pf für ' + T.m.z.verkauft + ' Stück statt je 6 500'); }
  // Kaufchance: reine Funktion genau; in der Welt über viele Markttage im Band (Tasche wird nach jedem Schritt auf 8 aufgefüllt, Wert 10 DM)
  { for (const t of ['werktag', 'wochenende']) for (const [p, w] of [[100, 1000], [300, 1000], [500, 1000], [790, 1000], [800, 1000], [900, 1000], [4000, 10000], [7999, 10000]]) { const c = FM.chance(p, w, t); if (!(Math.abs(c - CH(p, w, t)) < 1e-12)) f.push('chance(' + p + ', ' + w + ', ' + t + ') = ' + c + ' statt ' + CH(p, w, t)); }
    const zaehle = (art, tage, faktor) => { const T = leicht(); let min = 0, n0 = 0, erwart = 0, gebuehr = 0;
      for (let x = 0, gez = 0; gez < tage && x < 200; x++) { if (typ(x) !== art) continue; gez++; const [von, bisH] = AUF(x); bis(T.W, x, von); an(T.W, E.x, E.y); fuelle(T, 8, 1000); genug(T, 50); const b0 = bar(T.g).s; T.m.stand_auf(faktor); gebuehr += b0 - bar(T.g).s;
        while (T.W.uhr.t < x * TAG + bisH * 3600) { minuten(T.W, 1); fuelle(T, 8, 1000); } T.m.stand_zu(); min += (bisH - von) * 60; }
      erwart = min * 8 * CH(Math.round(faktor * 10) * 100, 1000, art); return { n: T.m.z.verkauft, erwart, gebuehr, T }; };
    // Stichprobe so groß, dass das Band (±8 % / ±15 %) rund drei Streuungen ist (gemessen: 8 Tage reichten nicht, Lauf 10)
    const a = zaehle('wochenende', 24, 0.4), b = zaehle('werktag', 40, 0.4);
    if (!(Math.abs(a.n - a.erwart) <= 0.08 * a.erwart)) f.push('Wochenende ' + a.n + ' Verkäufe statt ' + a.erwart.toFixed(0) + ' (±8 %)');
    if (!(Math.abs(b.n - b.erwart) <= 0.15 * b.erwart)) f.push('werktags ' + b.n + ' Verkäufe statt ' + b.erwart.toFixed(0) + ' (±15 %)');
    if (a.gebuehr !== 24 * SOLL.gebuehr_pf || b.gebuehr !== 40 * SOLL.gebuehr_pf) f.push('Gebühren ' + a.gebuehr + ' / ' + b.gebuehr);
    // Ereignisse: eins je Verkauf (nach einem Schritt mehr)
    minuten(a.T.W, 1); const ev = a.T.ev.filter(e => e.art === 'flohmarkt_handel'); if (ev.length !== a.n || ev.some(e => e.reichweite !== 0 || e.dauer !== SOLL.ereignis_s)) f.push('Ereignisse ' + ev.length + ' für ' + a.n + ' Verkäufe');
    beleg.push('Kaufchance: 24 Samstage/Sonntage ' + a.n + ' Verkäufe (erwartet ' + a.erwart.toFixed(0) + '), 40 Werktage ' + b.n + ' (erwartet ' + b.erwart.toFixed(0) + ')'); }
  // Zeitsprung = Schritt für Schritt: gleiche Verkäufe; Sprung über Marktende verkauft nur bis 16 Uhr
  { const lauf = sprung => { const T = leicht(); bis(T.W, d, 8); an(T.W, E.x, E.y); fuelle(T, 8, 5000); genug(T); T.m.stand_auf(0.4);
      if (sprung) { T.W.uhr.t = d * TAG + 12 * 3600; minuten(T.W, 1); } else bis(T.W, d, 12, 1); return { n: T.m.z.verkauft, pf: T.m.z.verkauf_pf, tasche: T.fd.tasche.length, offen: !!T.m.eigen, T }; };
    const s = lauf(false), j = lauf(true); if (s.n !== j.n || s.pf !== j.pf || s.tasche !== j.tasche) f.push('Sprung ' + j.n + ' / ' + j.pf + ' Pf, Schritt für Schritt ' + s.n + ' / ' + s.pf + ' Pf');
    if (!s.n) f.push('Fall leer: 4 Stunden ohne Verkauf');
    // (aufmachen um 15 Uhr nur mit verlängertem Aufbau – die Regel „erste 2 Stunden“ prüft der Fall oben)
    const T = leicht({ regeln: { aufbau_h: 8 } }); bis(T.W, d, 15); an(T.W, E.x, E.y); fuelle(T, 8, 5000); genug(T); T.m.stand_auf(0.4); T.W.uhr.t = (d + 1) * TAG + 12 * 3600; minuten(T.W, 1);
    const U = leicht({ regeln: { aufbau_h: 8 } }); bis(U.W, d, 15); an(U.W, E.x, E.y); fuelle(U, 8, 5000); genug(U); U.m.stand_auf(0.4); bis(U.W, d, 16, 1);
    if (!U.m.z.verkauft) f.push('Fall leer: 15–16 Uhr ohne Verkauf');
    if (T.m.z.verkauft !== U.m.z.verkauft || T.m.eigen) f.push('Sprung über Marktende: ' + T.m.z.verkauft + ' statt ' + U.m.z.verkauft + (T.m.eigen ? ', Stand noch offen' : ''));
    beleg.push('Sprung von 8 auf 12 Uhr: ' + j.n + ' Verkäufe wie Schritt für Schritt'); }
  // Topf der Bewohner leer: kein Verkauf, das Stück bleibt
  { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 5000); genug(T); T.m.stand_auf(0.1); const p = st(T.g, T.pid); T.g.vernichte(T.pid, p, 'entwickler');
    bis(T.W, b, 12); if (T.m.z.verkauft || T.fd.tasche.length !== 8) f.push('Topf leer: ' + T.m.z.verkauft + ' Verkäufe, Tasche ' + T.fd.tasche.length); merke(T, 'M6 Topf leer'); }
  // Geld des Verkaufs ist sauber und kommt aus dem Topf
  { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 5000); genug(T); T.m.stand_auf(0.302); const b0 = bar(T.g), p0 = st(T.g, T.pid); bis(T.W, b, 12); const b1 = bar(T.g);
    // Preis = Faktor × Wert auf ganze Mark gerundet: 0,302 × 50 DM = 15,10 → 15 DM
    if (!T.m.z.verkauft || b1.w !== b0.w || b1.s - b0.s !== T.m.z.verkauf_pf || p0 - st(T.g, T.pid) !== T.m.z.verkauf_pf || T.m.z.verkauf_pf !== T.m.z.verkauft * 1500) f.push('Verkaufsgeld: +' + (b1.s - b0.s) + ' sauber, +' + (b1.w - b0.w) + ' schwarz, Topf −' + (p0 - st(T.g, T.pid)) + ', Zähler ' + T.m.z.verkauf_pf);
    if (T.fd.tasche.length !== 8 - T.m.z.verkauft) f.push('Tasche ' + T.fd.tasche.length + ' nach ' + T.m.z.verkauft + ' Verkäufen'); }
  // mindestens 50 Pf: Kassetten (2 DM) zum Faktor 0,1 kosten 50 Pf, nicht 20 Pf (Befund 16: auch Stücke für 1 DM werden so verkauft)
  { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 200); genug(T); T.m.stand_auf(0.1); bis(T.W, b, 16, 5);
    if (!T.m.z.verkauft || T.m.z.verkauf_pf !== T.m.z.verkauft * 50) f.push('Mindestpreis: ' + T.m.z.verkauft + ' Stück für ' + T.m.z.verkauf_pf + ' Pf statt je 50 Pf'); }
  // Befund v10: gerundet, nicht abgeschnitten – 0,38 × 10 DM = 3,80 → 4,00 DM
  { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 1000); genug(T); T.m.stand_auf(0.38); bis(T.W, b, 12);
    if (!T.m.z.verkauft || T.m.z.verkauf_pf !== T.m.z.verkauft * PE(1000, 0.38) || PE(1000, 0.38) !== 400) f.push('Rundung: ' + T.m.z.verkauft + ' Stück für ' + T.m.z.verkauf_pf + ' Pf'); }
  // Befund v08: Sperre nach einem Zeitsprung – der Stand schließt ohne Nachrechnen; Befund 17: Faktor ändern und Zumachen rechnen die offenen Minuten zuerst nach
  { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 1000); genug(T); T.m.stand_auf(0.3); T.zs.gewahrsam = true; T.W.uhr.t += 3600; minuten(T.W, 1);
    if (T.m.z.verkauft || T.m.eigen) f.push('Sperre nach dem Sprung: ' + T.m.z.verkauft + ' verkauft, Stand ' + (T.m.eigen ? 'offen' : 'zu')); }
  { const lauf = wie => { const T = leicht(), b = naechster(5, 'samstag'); bis(T.W, b, 8); an(T.W, E.x, E.y); fuelle(T, 8, 1000); genug(T); T.m.stand_auf(0.3); T.W.uhr.t += 3600; wie(T); return T.m.z.verkauf_pf; };
    const schritt = lauf(T => minuten(T.W, 1)), zu = lauf(T => T.m.stand_zu()), neu = lauf(T => { T.m.stand_auf(0.1); T.m.stand_zu(); });
    if (!schritt) f.push('Fall leer: eine Stunde ohne Verkauf'); if (zu !== schritt) f.push('Zumachen nach einem Sprung: ' + zu + ' statt ' + schritt + ' Pf'); if (neu !== schritt) f.push('Faktor ändern nach einem Sprung: ' + neu + ' statt ' + schritt + ' Pf (rückwirkend)'); }
  // genaues Nachrechnen (fester Zufall je Minute und Platz in der Tasche, FM.kunde): Aufmachen mitten in einer Minute, die letzte Minute vor Marktende, ein Sprung vom Freitag auf den Samstag
  { const nach = (vals, faktor, art, m0, m1, nach_minute, auff_bis = Infinity) => { const T = vals.slice(); let n = 0, pfx = 0; for (let m = m0; m < m1 && T.length; m++) { const L = T.slice(); for (let i = 0; i < L.length; i++) { const w = L[i], pr = PE(w, faktor), q = CH(pr, w, art); if (q > 0 && FM.kunde(SAAT, m, i) < q) { T.splice(T.indexOf(w), 1); n++; pfx += pr; } } if (nach_minute && m < auff_bis) nach_minute(T); } return { n, pf: pfx, rest: T }; };
    let k = 0; const neu = () => 1000 + 10 * (k++), auff = T => { while (T.length < 8) T.push(neu()); };
    const lauf = (d, h0, s0, h1, faktor, aufuellen, sprung, sprung_danach, regeln) => { k = 0; const T = leicht({ tempo: 900, regeln }), t0 = d * TAG + h0 * 3600 + s0; T.W.laufe(t0 - T.W.uhr.t); an(T.W, E.x, E.y); genug(T);
      k = 0; while (T.fd.tasche.length < 8) T.fd.tasche.push(stueck(neu())); const r = T.m.stand_auf(faktor); if (!r || !r.ok) return { fehler: JSON.stringify(r) };
      if (sprung) { T.W.uhr.t = sprung; T.W.laufe(30); } else while (T.W.uhr.t < h1) { T.W.laufe(30); if (aufuellen) while (T.fd.tasche.length < 8) T.fd.tasche.push(stueck(neu())); }
      if (sprung_danach) { T.W.uhr.t = sprung_danach; T.W.laufe(30); }
      return { n: T.m.z.verkauft, pf: T.m.z.verkauf_pf, rest: T.fd.tasche.map(x => x.wert_pf) }; };
    const gleich = (a, b) => a && b && a.n === b.n && a.pf === b.pf && JSON.stringify(a.rest) === JSON.stringify(b.rest);
    const q3 = CH(PE(1000, 0.3), 1000, 'wochenende'), sams = []; for (let d = 5; d < 400; d += 7) sams.push(d);
    // (a) aufmachen um 8:00:30 – die Minute 8:00 zählt nicht (Befund v12): ein Samstag, an dem in Minute 8:00 ein Wurf trifft
    const da = sams.find(d => [...Array(8).keys()].some(i => FM.kunde(SAAT, d * 1440 + 480, i) < q3));
    if (da === undefined) f.push('Fall leer: kein Samstag mit Treffer um 8:00'); else { const ist = lauf(da, 8, 30, da * TAG + 9 * 3600 + 30, 0.3, true); k = 0; const v = [...Array(8)].map(neu), soll = nach(v, 0.3, 'wochenende', da * 1440 + 481, da * 1440 + 540, auff);
      if (!gleich(ist, soll)) f.push('Aufmachen 8:00:30 bis 9 Uhr: ' + JSON.stringify([ist.n, ist.pf]) + ' statt ' + JSON.stringify([soll.n, soll.pf])); }
    // (b) ganzer Samstag Schritt für Schritt bis 15:59 (aufgefüllt), dann ein Sprung auf 16:05: die Minute 15:59 zählt, 16:00 nicht mehr (Befund v03) –
    //     ein Samstag, an dem in Minute 16:00 noch ein Verkauf wäre (Nachrechnung bis 16:01 anders als bis 16:00)
    const sim_b = (d, m1) => { k = 0; const v = [...Array(8)].map(neu); return nach(v, 0.3, 'wochenende', d * 1440 + 480, m1, auff, d * 1440 + 959); };
    const db = sams.find(d => { const a = sim_b(d, d * 1440 + 960), b = sim_b(d, d * 1440 + 961); return a.n !== b.n; });
    if (db === undefined) f.push('Fall leer: kein Samstag mit Verkauf in der Minute 16:00'); else { const ist = lauf(db, 8, 0, db * TAG + 15 * 3600 + 59 * 60, 0.3, true, null, db * TAG + 16 * 3600 + 300); const soll = sim_b(db, db * 1440 + 960);
      if (!gleich(ist, soll)) f.push('ganzer Samstag, Sprung über 16 Uhr: ' + JSON.stringify([ist.n, ist.pf]) + ' statt ' + JSON.stringify([soll.n, soll.pf])); }
    // (c) Freitag 10 Uhr aufmachen, Sprung auf Samstag 12 Uhr: der Freitag wird bis 18 Uhr mit der Kaufchance werktags nachgerechnet (Befund v11)
    //     Faktor 0,6: werktags wird nur ein Teil verkauft (am Wochenende fast alles) – so unterscheiden sich die Ergebnisse auch in der Zahl
    { const dc = 4 + 7 * 3, ist = lauf(dc, 10, 0, 0, 0.6, false, (dc + 1) * TAG + 12 * 3600); k = 0; const v = [...Array(8)].map(neu), soll = nach(v, 0.6, 'werktag', dc * 1440 + 600, dc * 1440 + 1080);
      if (!gleich(ist, soll) || ist.fehler) f.push('Freitag → Samstag: ' + JSON.stringify(ist) + ' statt ' + JSON.stringify([soll.n, soll.pf])); else if (!soll.n) f.push('Fall leer: Freitag ohne Verkauf'); }
    // (d) zwei Treffer in einer Minute an benachbarten Plätzen: beide Stücke verkauft (der Wurf gilt je Platz zu Beginn der Minute, LA20 a)
    { const q1 = CH(PE(1000, 0.1), 1000, 'wochenende'); let hit = null; for (const d of sams) { for (let m = d * 1440 + 480; m < d * 1440 + 600 && !hit; m++) for (let i = 0; i < 7; i++) if (FM.kunde(SAAT, m, i) < q1 && FM.kunde(SAAT, m, i + 1) < q1) { hit = [d, m]; break; } if (hit) break; }
      if (!hit) f.push('Fall leer: keine Minute mit zwei Treffern nebeneinander'); else { const [d, m] = hit, mm = m - d * 1440, ist = lauf(d, Math.floor(mm / 60), (mm % 60) * 60, (m + 1) * 60, 0.1, false); k = 0; const v = [...Array(8)].map(neu), soll = nach(v, 0.1, 'wochenende', m, m + 1);
        if (!gleich(ist, soll) || !(soll.n >= 2)) f.push('zwei Treffer in einer Minute: ' + JSON.stringify([ist.n, ist.pf]) + ' statt ' + JSON.stringify([soll.n, soll.pf])); } }
    beleg.push('genau nachgerechnet: Aufmachen 8:00:30, ganzer Samstag bis 15:59 mit Sprung über 16 Uhr, Sprung Freitag → Samstag, zwei Treffer in einer Minute'); }

  pruef('M6 Eigener Stand', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M7 Kein Kreislauf ----------
{
  const f = [], beleg = [];
  let n = 0, schlecht = 0, troedel = 0;
  for (let d = 0; d < 60; d++) for (const s of FM.heute(SAAT, d)) for (const x of FM.angebot(SAAT, d, s, FU)) { n++;
    if (!(x.unter_pf >= SOLL.p_max * x.wert_pf) || !(x.unter_pf >= SOLL.unter[0] * x.wert_pf)) schlecht++;
    // der höchste Preis, zu dem ein Besucher noch kauft, liegt unter der Untergrenze
    for (const t of ['werktag', 'wochenende']) if (FM.chance(x.unter_pf, x.wert_pf, t) !== 0) schlecht++;
    if (FU.ankauf_pf(x.wert_pf) >= x.unter_pf) troedel++; }
  if (schlecht) f.push(schlecht + ' Stücke, mit denen Kaufen und am eigenen Stand Verkaufen Geld bringt');
  if (troedel) f.push(troedel + ' Stücke kauft der Trödler zu mehr als der Untergrenze');
  // in der Welt: zur Untergrenze kaufen, am eigenen Stand knapp unter 80 % anbieten – Verlust je Stück
  { const d = naechster(5, 'samstag'), T = welt(); bis(T.W, d, 8); genug(T); let bezahlt = 0, k = 0;
    for (const nr of FM.heute(SAAT, d)) { if (T.fd.tasche.length >= SOLL.tasche) break; const S = FMD.staende[nr]; an(T.W, S.x, S.y); const A = FM.angebot(SAAT, d, nr, FU);
      for (let i = 0; i < A.length && T.fd.tasche.length < SOLL.tasche; i++) { const r = T.m.biete(S.id, i, A[i].unter_pf); if (r && r.ok) { bezahlt += r.pf; k++; } } }
    const b0 = bar(T.g).s; an(T.W, EIGEN.x, EIGEN.y); T.m.stand_auf(SOLL.p_max - 0.001); bis(T.W, d, 16, 5); const zurueck = bar(T.g).s - b0 + SOLL.gebuehr_pf;
    if (!k) f.push('Fall leer: nichts gekauft'); const verk = T.m.z.verkauft; if (verk && zurueck >= bezahlt * verk / k) f.push('Kreislauf: ' + verk + ' Stück für ' + zurueck + ' Pf verkauft, bezahlt im Mittel ' + (bezahlt / k).toFixed(0));
    beleg.push(n + ' Stücke an 60 Tagen: Untergrenze immer ≥ 0,7 × Wert; Kauf von ' + k + ' Stück zur Untergrenze (' + bezahlt + ' Pf), am eigenen Stand ' + verk + ' verkauft für ' + zurueck + ' Pf ohne Gebühr');
    merke(T, 'M7'); }
  pruef('M7 Kein Kreislauf', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M8 Gleichlauf und Ereignisse ----------
{
  const f = [], beleg = [];
  const d = naechster(5, 'samstag'), C = stand_mit(d, x => x.art === 'kram' && x.preis_pf >= 1500 && x.preis_pf - x.unter_pf >= 300 && x.unter_pf - 250 >= SOLL.halb * x.preis_pf);
  const handlung = T => { bis(T.W, d, 9); genug(T); const S = STAND(C.id); an(T.W, S.x, S.y); T.m.biete(C.id, C.i, C.s.unter_pf - 50); T.m.kaufe(C.id, (C.i + 1) % C.A.length); an(T.W, EIGEN.x, EIGEN.y); fuelle(T, 4, 3000); T.m.stand_auf(0.5); bis(T.W, d, 13); };
  if (!C) f.push('Fall leer');
  else {
    const a = welt(), b = welt(); handlung(a); handlung(b); if (a.W.pruefsumme() !== b.W.pruefsumme()) f.push('Prüfsumme zweier gleicher Welten verschieden');
    // Welt mit Kern ohne Handlung = Welt ohne Kern (jeder Topf)
    const o = welt({ mitKern: false }), m = welt(); bis(o.W, d, 13); bis(m.W, d, 13); let abw = 0; for (const [id, t] of o.g.t) { const t2 = m.g.stand(id); if (!t2 || t2.s !== t.s || t2.w !== t.w) abw++; } if (abw) f.push(abw + ' Töpfe verschieden ohne Handlung');
    // die Prüfsumme sieht den Preis nach dem Gegengebot, die Zahl der Ablehnungen und den eigenen Stand
    { const T = welt(); bis(T.W, d, 9); genug(T); const S = STAND(C.id); an(T.W, S.x, S.y); const s0 = T.W.pruefsumme(); T.m.biete(C.id, C.i, 100); const s1 = T.W.pruefsumme(); if (s1 === s0) f.push('Prüfsumme sieht das Gegengebot nicht');
      const U = welt(); bis(U.W, d, 9); genug(U); an(U.W, S.x, S.y); U.m.biete(C.id, C.i, 100); U.m.biete(C.id, C.i, 100); const V = welt(); bis(V.W, d, 9); genug(V); an(V.W, S.x, S.y); V.m.biete(C.id, C.i, 100); V.m.biete(C.id, C.i, 100);
      // gleiche Preise, andere Zahl der Ablehnungen: das dritte Gebot liegt in V auf dem neuen Preis (angenommen wäre Kauf) – stattdessen wird in V die Zahl verfälscht
      if (V.m.H && typeof V.m.H.get === 'function') { const h = V.m.H.get(C.id); if (h) { h.abgelehnt = (h.abgelehnt || 0) + 1; if (U.W.pruefsumme() === V.W.pruefsumme()) f.push('Prüfsumme sieht die Zahl der Ablehnungen nicht'); } else f.push('Fall leer: Händler-Stand H fehlt'); } else f.push('Fall leer: Händler-Stand H fehlt');
      // zwei Welten mit derselben Gebühr: in der einen bleibt der eigene Stand offen, in der anderen wird er gleich wieder zugemacht
      // Befund (Gegenprobe „Prüfsumme ohne Preise“): gleiche Zähler, anderer neuer Preis
      { const u = C.s.unter_pf, p = C.s.preis_pf, b1 = u - SOLL.schritt_pf, b2 = u - 5 * SOLL.schritt_pf;
        if (!(b2 >= SOLL.halb * p) || GEGEN(p, b1, u) === GEGEN(p, b2, u)) f.push('Fall leer: kein Stück mit zwei verschiedenen Gegengeboten');
        else { const X = welt(), Y = welt(); for (const [Q, b] of [[X, b1], [Y, b2]]) { bis(Q.W, d, 9); genug(Q); an(Q.W, S.x, S.y); Q.m.biete(C.id, C.i, b); } if (X.W.pruefsumme() === Y.W.pruefsumme()) f.push('Prüfsumme sieht den neuen Preis nicht'); } }
      const E1 = welt(), E2 = welt(); for (const E of [E1, E2]) { bis(E.W, d, 9); genug(E); an(E.W, EIGEN.x, EIGEN.y); fuelle(E, 2, 3000); E.m.stand_auf(0.5); } E2.m.stand_zu();
      if (E1.W.pruefsumme() === E2.W.pruefsumme()) f.push('Prüfsumme sieht den eigenen Stand nicht'); }
    // Ereignisse: eins je Kauf, keins je abgelehntem Gebot
    { const T = welt(); bis(T.W, d, 9); genug(T); const S = STAND(C.id); an(T.W, S.x, S.y); T.m.biete(C.id, C.i, 100); T.m.biete(C.id, C.i, 100); minuten(T.W, 1); const n1 = T.ev.filter(e => e.art === 'flohmarkt_handel').length;
      T.m.kaufe(C.id, C.i); minuten(T.W, 1); const E = T.ev.filter(e => e.art === 'flohmarkt_handel'); if (n1 !== 0 || E.length !== 1 || E[0].reichweite !== 0 || E[0].dauer !== SOLL.ereignis_s) f.push('Ereignisse: ' + n1 + ' nach zwei Ablehnungen, ' + E.length + ' nach dem Kauf ' + JSON.stringify(E[0] || {})); }
    beleg.push('Prüfsumme fest; ohne Handlung jeder Topf gleich; Prüfsumme sieht Gegengebot, Ablehnungen, eigenen Stand; ein Ereignis je Handel');
  }
  pruef('M8 Gleichlauf und Ereignisse', !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg.join('; '));
}

// ---------- M1 Geld stimmt: zwei Welten mit und ohne Flohmarkt über 34 Tage – jeder Topf außer Bargeld und Topf der Bewohner nach jedem Tag gleich (LA6) ----------
let langlauf = '';
{
  const f = [], TAGE = 34;
  const lauf = mit => { const T = welt({ saat: 5, mitKern: mit }), tage = [], je = { kauf: 0, gebuehr: 0, verkauf: 0, kleingeld: 0, tage_stand: 0, wert_verkauft: 0 };
    if (mit) T.g.schoepfe('sp:bar', pf(500), 's', 'entwickler'); else T.g.schoepfe('sp:bar', pf(500), 's', 'entwickler');
    const nah = FD.tonnen.slice().sort((a, b) => Math.hypot(a.x - EIGEN.x, a.y - EIGEN.y) - Math.hypot(b.x - EIGEN.x, b.y - EIGEN.y)).slice(0, 40);
    for (let d = 0; d < TAGE; d++) {
      const [von, bisH] = AUF(d);
      if (mit) {
        if (typ(d) === 'werktag') { bis(T.W, d, 9); for (const x of nah) { an(T.W, x.x, x.y); const b0 = bar(T.g).s, r = T.fd.wuehle(x.id); if (r && r.ok) je.kleingeld += bar(T.g).s - b0; }
          // werktags: an einem Stand das billigste Stück zum halben Preis bieten (meist abgelehnt), dann kaufen, wenn noch Platz
          bis(T.W, d, von, 30); const nr = FM.heute(5, d)[0], S = FMD.staende[nr]; an(T.W, S.x, S.y); const A = T.m.angebot(S.id);
          if (Array.isArray(A) && A.length) { const i = A.reduce((b, x, k) => x.preis_pf < A[b].preis_pf ? k : b, 0); T.m.biete(S.id, i, Math.round(A[i].preis_pf / 2)); const b0 = bar(T.g).s, r = T.m.kaufe(S.id, i); if (r && r.ok) je.kauf += b0 - bar(T.g).s; } }
        else { bis(T.W, d, von); an(T.W, EIGEN.x, EIGEN.y); const wert = T.fd.tasche.reduce((a, s) => a + s.wert_pf, 0), b0 = bar(T.g).s, r = T.m.stand_auf(0.5);
          if (r && r.ok) { je.tage_stand++; je.gebuehr += b0 - bar(T.g).s; const v0 = T.m.z.verkauf_pf; bis(T.W, d, bisH, 1); je.verkauf += T.m.z.verkauf_pf - v0; je.wert_verkauft += wert - T.fd.tasche.reduce((a, s) => a + s.wert_pf, 0); } }
      } else minuten(T.W, 3);
      bis(T.W, d + 1, 0); merke(T, 'M1 ' + (mit ? 'mit' : 'ohne') + ' Tag ' + d); const m = new Map(); for (const [id, t] of T.g.t) m.set(id, t.s + t.w); tage.push(m);
    }
    return { T, tage, je, pid: T.pid }; };
  const o = lauf(false), m = lauf(true), ende = TAGE - 1; let abw = 0, erste = '';
  for (let d = 0; d < TAGE; d++) for (const [id, v] of o.tage[d]) { if (id === 'sp:bar' || id === o.pid) continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!erste) erste = 'nach Tag ' + d + ' ' + id + ': ' + v2 + ' statt ' + v + ' Pf'; } }
  if (o.tage[0].size < 1000) f.push('Fall leer: nur ' + o.tage[0].size + ' Töpfe');
  if (abw) f.push(abw + ' Topf-Stände weichen ab (erste: ' + erste + ') – der Flohmarkt verändert die Stadt');
  if (!(m.je.kauf > 0) || !(m.je.verkauf > 0) || !(m.je.gebuehr > 0)) f.push('Fall leer: ' + JSON.stringify(m.je));
  const plus = m.tage[ende].get('sp:bar') - o.tage[ende].get('sp:bar'), soll = m.je.kleingeld + m.je.verkauf - m.je.kauf - m.je.gebuehr; if (plus !== soll) f.push('Bargeld des Spielers ' + plus + ' statt ' + soll);
  if (m.T.m && (m.T.m.z.kauf_pf !== m.je.kauf || m.T.m.z.gebuehr_pf !== m.je.gebuehr || m.T.m.z.verkauf_pf !== m.je.verkauf)) f.push('Zähler des Kerns ' + JSON.stringify(m.T.m.z) + ' ≠ gemessen ' + JSON.stringify(m.je));
  langlauf = TAGE + ' Tage mit und ohne Flohmarkt: jeder der ' + o.tage[0].size + ' Töpfe außer Bargeld und Topf der Bewohner an jedem Tag gleich; werktags 40 Tonnen und ein Kauf, am Wochenende eigener Stand zu 0,5: ' +
    m.je.tage_stand + ' Markttage mit Stand, Gebühren ' + (m.je.gebuehr / 100).toFixed(2) + ' DM, Verkauf ' + (m.je.verkauf / 100).toFixed(2) + ' DM (beim Trödler ein Drittel: ' + (m.je.wert_verkauft / 300).toFixed(2) + ' DM), Käufe ' + (m.je.kauf / 100).toFixed(2) + ' DM' +
    '; je Markttag mit Stand (8 Spielstunden) nach Gebühr ' + ((m.je.verkauf - m.je.gebuehr) / 100 / Math.max(1, m.je.tage_stand)).toFixed(2) + ' DM, je Spielstunde ' + ((m.je.verkauf - m.je.gebuehr) / 100 / Math.max(1, m.je.tage_stand) / 8).toFixed(2) + ' DM (Tagelohn 8 DM)';
  for (const x of f) geldFehler.push(x);
}
pruef('M1 Geld stimmt', !geldFehler.length, (geldFehler.length ? 'FEHLER ' + geldFehler.slice(0, ZEIG).join(' · ') + ' · ' : 'pruefe() aller Kerne nach jedem Fall 0; ') + langlauf);

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-flohmarkt-mutationen.cjs'))) {
  const MU = require('./k3-flohmarkt-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flohmarkt-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-flohmarkt-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    // ein Kern, der nicht lädt oder abbricht, ist keine erkannte Mutation (F68, F73): es zählt nur eine rote Prüfung
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));   // höchstens 2 gleichzeitig
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/flohmarkt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
