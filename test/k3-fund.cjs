// THE BLOCK – Prüfung Fundsachen: Sachen durchwühlen, Tasche, Sammlung, Ankauf beim Trödler (Ausbau-Lauf 9 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-fund-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/fund-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-fund-mutationen.cjs.
// Werte, gegen die gemessen wird, stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern. Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/fund-daten.json,
// wirtschaft.json, daten/wirtschaft.json, geld-orte – F58). Eine Prüfung stürzt unter keinem verfälschten Kern ab (LA8): Geld wird am Bargeld gemessen, Ergebnisse werden vor dem Lesen geprüft.
// Aufruf: node test/k3-fund.cjs [--ohne-gegenproben]      intern: --kern <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), FD = lies('art/karte3/fund-daten.json'), GW = lies('art/karte3/gehwege.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/fund.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['F1 Geld stimmt', 'F2 Orte und Inhalt', 'F3 Durchwühlen', 'F4 Leer und neu', 'F5 Verkaufen', 'F6 Sammlung', 'F7 Gleichlauf', 'F8 Ereignisse', 'F9 Befunde des zweiten Prüfers'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { wuehl_m: 1.5, tasche_max: 8, nah_m: 8, troedel: 'troedel',
  tonne: { kram: 0.06, ton: 0.01, ton_mix: 0.03, geld: 0.02 }, container: { kram: 0.12, ton: 0.01, ton_mix: 0.03, geld: 0.04 },
  // Fassung 2 (nach dem zweiten Prüfer): Bewohner des Platzes, Termin je Viertel, 24 Stunden leer, Kleingeld in Groschen, Tonträger nach 1996
  bewohner: [20, 0.5, 3], sperr_p: 0.08, sperr_zyklus: 30, sperr_erst: 3, sperr_abstand: 4, sperr_ab_h: -8, sperr_bis_h: 9, leer_h: 24,
  sperr_n: [0.50, 0.35, 0.15], sperr_ton: 0.25, sperr_ton_mix: 0.50,
  kram_dm: [2, 40], kram_mittel_dm: 2 + 38 / 4, faktor: { arm: 0.6, einfach: 0.9, wohlhabend: 1.4 }, kram_sorten: 12,
  ton: { kassette: [0.45, 200], platte: [0.40, 300], cd: [0.15, 800] }, ton_nr: 40, geld_pf: [50, 500, 10], ankauf: 1 / 3, ankauf_rund_pf: 10, ereignis_s: 60,
  container_arten: ['lager', 'spedition', 'schrottplatz', 'bootswerft', 'baumarkt', 'fischhalle', 'supermarkt', 'kaufhalle', 'discounter'] };
const ZEIG = process.env.ALLE ? 99 : 8;
const pf = dm => Math.round(dm * 100);
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Fundsachen (test/k3-fund.cjs) ===');
let FU; try { FU = require(KERN); if (!FU.Fund || !FU.inhalt || !FU.sperrmuell) throw new Error('kein Fund im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/fund-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Hilfen ----------
const kopie = o => JSON.parse(JSON.stringify(o));
const wahl = f => WD.laeden.filter(f).sort((a, b) => a.id < b.id ? -1 : 1);
const mitTuer = l => l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1;
const TROEDEL = wahl(l => l.art === 'troedel' && mitTuer(l)), KIOSK = wahl(l => l.art === 'kiosk' && mitTuer(l));
// eine Welt: Geld, Wirtschaft I, Betriebe, Fund – jede mit eigener Kopie der Daten (F71); Schritte von 60 Spielsekunden (Tempo 1 800)
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 0, tempo: o.tempo ?? 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { gewahrsam: false, unterwegs: false, drin: false }; let k = null;
  if (o.mitKern !== false) { k = new FU.Fund({ wirtschaft: w, geld: g, betriebe: b, daten: kopie(FD), laeden: wd, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin, saat: o.saat ?? 1, regeln: o.regeln });
    W.melde_an('fund', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, b, k, ev, zs, wd };
}
const nul = o => Object.values(o).every(v => v === 0);
let geldFehler = [];
const merke = (T, wo) => { const p = [T.g.pruefe(), T.w.pruefe(), T.k ? T.k.pruefe() : {}]; if (!p.every(nul)) geldFehler.push(wo + ': ' + JSON.stringify(p)); };
const st = (g, id) => { const T = g.stand(id); return T ? T.s + T.w : 0; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w });
const bis = (W, tag, std = 0, min = 0) => { const z = tag * TAG + std * 3600 + min * 60; if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
const minuten = (W, n) => W.laufe(n * 60);
const an = (W, x, y) => { W.spieler = { x, y, blick: 0 }; };
// Paket H1d (Lauf H 10, 09.12.2026, Okay „Okay, H1d vor H2a Rest“): Sperrmüll steht an seinem eigenen Platz `sp` neben der Tonne, nicht mehr auf ihr – die Figur stellt sich für den Sperrmüll an sp
const SP = t => t.sp || [t.x, t.y], nah14 = t => Math.hypot(SP(t)[0] - t.x, SP(t)[1] - t.y) <= 1.4;
const vor = (W, l0, d = 1) => { const l = WD.laeden.find(x => x.id === l0.id) || l0, t = l.tuer || [l.x, l.y], dx = t[0] - l.x, dy = t[1] - l.y, n = Math.hypot(dx, dy) || 1, u = l.tuer ? [dx / n, dy / n] : [1, 0]; an(W, t[0] + u[0] * d, t[1] + u[1] * d); };
const erwarte = (f, name, r, soll) => { if (soll === true ? !(r && r.ok) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const SAAT = 1;
// Sperrmüll, der an Tag d steht (Start d oder d − 1) – aus der reinen Funktion des Kerns, gegen die die Welt geprüft wird
// Fassung 2: Sperrmüll zum Termin an Tag d steht vom Vorabend 16 Uhr bis 9 Uhr – an Tag d (ganzer Tag) können Sperrmüll von d und d + 1 vor der Tür stehen
const sperrHaus = (saat, d) => new Set([...FU.sperrmuell(saat, d, FD.tonnen), ...FU.sperrmuell(saat, d + 1, FD.tonnen)]);
const MAL = t => t.art !== 'tonne' || !(t.b > 0) ? 1 : Math.min(SOLL.bewohner[2], Math.max(SOLL.bewohner[1], t.b / SOLL.bewohner[0]));
const VIERTEL = [...new Set(FD.tonnen.map(t => t.v))].sort(), TERMIN = v => (SOLL.sperr_erst + SOLL.sperr_abstand * VIERTEL.indexOf(v)) % SOLL.sperr_zyklus;
const sperrDing = (h, d) => { const t = FD.tonnen.find(x => x.haus === h); return { id: 'S' + h + '_' + d, art: 'sperrmuell', haus: h, b: t.b, v: t.v, s: t.s, mix: t.mix, x: t.x, y: t.y, tag: d }; };
// Termine: der erste Tag ab d0 mit Sperrmüll im Viertel v
const terminTag = (d0, v) => { for (let d = d0; d < d0 + SOLL.sperr_zyklus; d++) if (d % SOLL.sperr_zyklus === TERMIN(v)) return d; return -1; };
// Tonnen, an deren Tür an Tag d kein Sperrmüll steht und deren Inhalt an Tag d diese Art hat
const tonnenMit = (saat, d, art) => { const S = sperrHaus(saat, d); return FD.tonnen.filter(t => !S.has(t.haus) && (() => { const I = FU.inhalt(saat, d, t); return art === 'nichts' ? !I.stuecke.length && !I.pf : art === 'geld' ? I.pf > 0 : I.stuecke.some(s => s.art === art); })()); };
const WERT = s => (s && Number.isInteger(s.wert_pf)) ? s.wert_pf : NaN;
const ankauf = w => Math.floor(w * SOLL.ankauf / SOLL.ankauf_rund_pf) * SOLL.ankauf_rund_pf;

// ---------- F2 Orte und Inhalt ----------
{
  const f = [], beleg = [];
  // Orte aus den Daten: Tonnenplätze (Altbau je Haus an der Haustür, Platte einer je Block), Container an den Arten; nichts doppelt; jedes Ding an seinem Punkt das nächste (außer Sperrmüll am Tonnenplatz)
  const T = welt(); minuten(T.W, 2);
  const D0 = T.k.dinge(), ton = D0.filter(d => d.art === 'tonne'), con = D0.filter(d => d.art === 'container'), spe = D0.filter(d => d.art === 'sperrmuell');
  { const wohn = WD.haeuser.filter(h => h.b > 0), abgedeckt = new Set(FD.tonnen.flatMap(t => t.haeuser)); if (wohn.some(h => !abgedeckt.has(h.id)) || abgedeckt.size !== wohn.length) f.push('bewohnte Häuser ohne Tonnenplatz: ' + wohn.filter(h => !abgedeckt.has(h.id)).length);
    if (ton.length !== FD.tonnen.length) f.push('Tonnen ' + ton.length + ' statt ' + FD.tonnen.length); const bw = FD.tonnen.reduce((a, t) => a + t.b, 0), bs = wohn.reduce((a, h) => a + h.b, 0); if (bw !== bs) f.push('Bewohner der Plätze ' + bw + ' statt ' + bs);
    beleg.push(FD.tonnen.length + ' Tonnenplätze für ' + wohn.length + ' Häuser (' + FD.tonnen.filter(t => t.platte).length + ' Müllplätze im Plattenbau)'); }
  if (con.length !== WD.laeden.filter(l => SOLL.container_arten.includes(l.art)).length) f.push('Container ' + con.length + ' statt ' + WD.laeden.filter(l => SOLL.container_arten.includes(l.art)).length);
  if (con.some(c => c.s !== 'einfach')) f.push('Container mit Schicht eines Hauses');
  if (new Set(D0.map(d => d.id)).size !== D0.length) f.push('Dinge mit gleicher Kennung');
  // Paket H1d (Lauf H 10, 09.12.2026, Auftrag 2026-12-09-1348-h1d, Okay „Okay, H1d vor H2a Rest“): die Tonne steht nicht mehr IN der Haustür, sondern daneben an der Wand
  // (Regeln D1–D6 in test/k3-dinge-frei.cjs). Hier: t.tuer ist die Haustür des Hauses (wie vorher x/y), die Tonne höchstens 35 m davon (Hofseite bei schmalem Gehweg) und nicht auf dem Türpunkt.
  { let ab = 0, weit = 0, drauf = 0; for (const t of FD.tonnen) { const i = GW.tueren[t.haus], p = i == null ? null : GW.punkte[i]; const q = t.tuer || [t.x, t.y]; if (!p || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.11) ab++; else { const d = Math.hypot(p[0] - t.x, p[1] - t.y); if (d > 35) weit++; if (d < 0.5) drauf++; } }
    // Zugehörigkeit (zweiter Prüfer H1d, Befund 11): die Tonne steht an einer Wand (≤ 0,7 m) eines Körpers ihres Hauses, sonst höchstens an einem fremden Haus ohne Laden (höchstens 2 %; Einzelheiten test/k3-dinge-frei.cjs D7)
    { const HK = lies('art/karte3/stadt-haeuser/haeuser.json').koerper.filter(k => k.p && k.k && k.teil !== 'og' && k.teil !== 'oberlicht'), ds = (q, A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy || 1e-9, u = Math.max(0, Math.min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / L)); return Math.hypot(q[0] - A[0] - u * dx, q[1] - A[1] - u * dy); };
      const anW = (t, ks) => ks.some(k => k.p.some((p, i) => ds([t.x, t.y], p, k.p[(i + 1) % k.p.length]) <= 0.7)); let fremd = 0, laden = 0;
      for (const t of FD.tonnen) { const hs = new Set(t.haeuser || [t.haus]); const nah = HK.filter(k => k.p.some(p => Math.abs(p[0] - t.x) < 60 && Math.abs(p[1] - t.y) < 60));
        if (!anW(t, nah.filter(k => hs.has(k.haus)))) { fremd++; if (anW(t, nah.filter(k => (k.laeden || []).length || k.laden))) laden++; } }
      if (laden) f.push(laden + ' Tonnen an einem fremden Laden'); if (fremd > FD.tonnen.length * 0.02) f.push(fremd + ' Tonnen nicht am eigenen Haus (> 2 %)'); }
    if (ab) f.push(ab + ' Tonnen ohne die Haustür ihres Hauses'); if (weit) f.push(weit + ' Tonnen weiter als 35 m von der Haustür'); if (drauf) f.push(drauf + ' Tonnen auf dem Türpunkt (H1d)'); }
  { const A = ton.concat(con); let n = 0; for (const a of A) for (const b of A) if (a !== b && Math.hypot(a.x - b.x, a.y - b.y) < 0.05) n++; if (n) f.push(n + ' Dinge am selben Punkt'); }
  // Inhalt: fest, hängt an Saat und Tag – an einem Ding, das etwas enthält (Befund 17: der alte Fall prüfte eine leere Tonne)
  { const t = FD.tonnen.find(x => FU.inhalt(5, 3, x).stuecke.some(q => q.art === 'kram')); if (!t) f.push('Fall leer: Tonne mit Kram'); else if (JSON.stringify(FU.inhalt(5, 3, t)) !== JSON.stringify(FU.inhalt(5, 3, t))) f.push('Inhalt nicht fest');
    const c = FD.container.find(x => FU.inhalt(5, 3, x).stuecke.length) || FD.container.find(x => FU.inhalt(5, 4, x).stuecke.length); if (c) { const dd = FU.inhalt(5, 3, c).stuecke.length ? 3 : 4; if (JSON.stringify(FU.inhalt(5, dd, c)) !== JSON.stringify(FU.inhalt(5, dd, c))) f.push('Inhalt Container nicht fest'); }
    // Art des Inhalts je Tonne: unabhängig gezogen gleich in rund 83 %, hängt sie nicht an Saat oder Tag, in 100 %
    const art = I => I.pf ? 'g' : I.stuecke.length ? I.stuecke[0].art[0] : '-'; let gs = 0, gt = 0;
    for (let d = 0; d < 20; d++) for (const x of FD.tonnen) { const a = art(FU.inhalt(5, d, x)); if (a === art(FU.inhalt(6, d, x))) gs++; if (a === art(FU.inhalt(5, d + 1, x))) gt++; }
    const N = 20 * FD.tonnen.length; if (gs > 0.9 * N) f.push('andere Saat: ' + (100 * gs / N).toFixed(1) + ' % gleiche Art'); if (gt > 0.9 * N) f.push('anderer Tag: ' + (100 * gt / N).toFixed(1) + ' % gleiche Art'); }
  // Anteile je Art im Band (Band kleiner als der kleinste Fehler, LA16); Sollwert je Tonne = Anteil × Bewohner / 20 (0,5- bis 3-fach)
  const band = (name, ist, soll, b) => { if (!(Math.abs(ist - soll) <= b)) f.push(name + ' ' + (100 * ist).toFixed(3) + ' % statt ' + (100 * soll).toFixed(3) + ' % (±' + (100 * b).toFixed(3) + ')'); };
  { const TAGE = 400, z = { kram: 0, ton: 0, ton_m: 0, geld: 0, n: 0, nm: 0, e_kram: 0, e_geld: 0, e_ton: 0, e_ton_m: 0, tonart: {}, nr: new Set(), sorte: {}, geldw: {}, wert: { arm: [], einfach: [], wohlhabend: [] }, mehr: 0 };
    for (let d = 0; d < TAGE; d++) for (const x of FD.tonnen) { const I = FU.inhalt(7, d, x), m = MAL(x), kr = I.stuecke.filter(q => q.art === 'kram'), tt = I.stuecke.filter(q => q.art === 'tontraeger');
      z.e_kram += SOLL.tonne.kram * m; z.e_geld += SOLL.tonne.geld * m; if (x.mix) { z.nm++; z.e_ton_m += SOLL.tonne.ton_mix * m; } else { z.n++; z.e_ton += SOLL.tonne.ton * m; }
      if (kr.length) z.kram++; if (kr.length + tt.length > 1) z.mehr++; if (tt.length) x.mix ? z.ton_m++ : z.ton++; if (I.pf > 0) { z.geld++; z.geldw[I.pf] = (z.geldw[I.pf] || 0) + 1; }
      for (const q of kr) { z.wert[x.s].push(WERT(q) / 100); z.sorte[q.sorte] = (z.sorte[q.sorte] || 0) + 1; } for (const q of tt) { z.tonart[q.sorte + ':' + q.wert_pf] = (z.tonart[q.sorte + ':' + q.wert_pf] || 0) + 1; z.nr.add(q.nr); } }
    const alle = z.n + z.nm; band('Tonne Kram', z.kram / alle, z.e_kram / alle, 0.002); band('Tonne Kleingeld', z.geld / alle, z.e_geld / alle, 0.0012); band('Tonne Tonträger ohne Mixtape', z.ton / z.n, z.e_ton / z.n, 0.0012); band('Tonne Tonträger nahe Mixtape', z.ton_m / z.nm, z.e_ton_m / z.nm, 0.003);
    if (z.mehr) f.push(z.mehr + ' Tonnen mit mehr als einem Stück');
    // Bewohner wirken: Plätze mit vielen Bewohnern haben mehr Kram als Plätze mit wenigen
    { const wen = FD.tonnen.filter(t => t.b <= 8), viel = FD.tonnen.filter(t => t.b >= 40), q = L => { let k = 0, n = 0; for (let d = 0; d < 200; d++) for (const t of L) { n++; if (FU.inhalt(7, d, t).stuecke.some(x => x.art === 'kram')) k++; } return k / n; };
      const a = q(wen), c = q(viel); band('Kram an Plätzen bis 8 Bewohner', a, SOLL.tonne.kram * wen.reduce((s_, t) => s_ + MAL(t), 0) / wen.length, 0.004); band('Kram an Plätzen ab 40 Bewohnern', c, SOLL.tonne.kram * viel.reduce((s_, t) => s_ + MAL(t), 0) / viel.length, 0.006);
      beleg.push('Kram an Plätzen bis 8 Bewohner ' + (100 * a).toFixed(1) + ' %, ab 40 ' + (100 * c).toFixed(1) + ' %'); }
    // Kleingeld 0,50–5,00 DM in Groschen, gleich verteilt
    const pfs = Object.keys(z.geldw).map(Number).sort((a, b) => a - b), [g0, g1, gs_] = SOLL.geld_pf, nW = (g1 - g0) / gs_ + 1;
    if (pfs[0] !== g0 || pfs[pfs.length - 1] !== g1 || pfs.some(v => (v - g0) % gs_) || pfs.length !== nW) f.push('Kleingeld-Werte ' + pfs.length + ' (' + pfs[0] + '–' + pfs[pfs.length - 1] + ' Pf)');
    else { let mx = 0; for (const v of pfs) mx = Math.max(mx, Math.abs(z.geldw[v] / z.geld - 1 / nW)); if (mx > 0.006) f.push('Kleingeld nicht gleich verteilt (größte Abweichung ' + (100 * mx).toFixed(2) + ' %)'); }
    const tsum = Object.values(z.tonart).reduce((a, b) => a + b, 0); for (const [q, [pp, w]] of Object.entries(SOLL.ton)) band('Tonträger ' + q, (z.tonart[q + ':' + w] || 0) / tsum, pp, 0.02);
    if (Object.keys(z.tonart).some(k => !SOLL.ton[k.split(':')[0]] || SOLL.ton[k.split(':')[0]][1] !== +k.split(':')[1])) f.push('Tonträger mit falscher Sorte oder Wert: ' + Object.keys(z.tonart).join(','));
    if (z.nr.size !== SOLL.ton_nr || [...z.nr].some(n => !Number.isInteger(n) || n < 1 || n > SOLL.ton_nr)) f.push('Tonträger-Nummern ' + z.nr.size + ' statt 1–' + SOLL.ton_nr);
    // Sorten des Krams: Platzhalter 1–12, gleich verteilt
    { const ks = Object.keys(z.sorte).map(Number), n = Object.values(z.sorte).reduce((a, b) => a + b, 0); if (ks.length !== SOLL.kram_sorten || Math.min(...ks) !== 1 || Math.max(...ks) !== SOLL.kram_sorten) f.push('Sorten des Krams ' + ks.join(','));
      else for (const k of ks) band('Sorte ' + k, z.sorte[k] / n, 1 / SOLL.kram_sorten, 0.01); }
    // arm: nur 8 Plätze (alle im Plattenbau) – dort 3 000 Tage, damit das Band (4 %) mehr als 2,5 Standardfehler ist
    { const L = []; for (let d = 0; d < 3000; d++) for (const x of FD.tonnen.filter(t => t.s === 'arm')) for (const q of FU.inhalt(7, d, x).stuecke) if (q.art === 'kram') L.push(WERT(q) / 100); z.wert.arm = L; }
    for (const q of ['arm', 'einfach', 'wohlhabend']) { const L = z.wert[q], fk = SOLL.faktor[q]; if (L.length < 300) { f.push('Fall leer: ' + L.length + ' Stücke Kram aus ' + q); continue; }
      const m = L.reduce((a, b) => a + b, 0) / L.length, lo = Math.min(...L), hi = Math.max(...L);
      if (L.some(v => Math.round(v * 100) % 100 !== 0)) f.push(q + ': Wert nicht in ganzen Mark');
      if (lo < Math.max(1, Math.round(SOLL.kram_dm[0] * fk)) || hi > Math.round(SOLL.kram_dm[1] * fk)) f.push(q + ': Wert ' + lo + '–' + hi + ' DM statt ' + Math.max(1, Math.round(SOLL.kram_dm[0] * fk)) + '–' + Math.round(SOLL.kram_dm[1] * fk));
      if (Math.abs(m / (SOLL.kram_mittel_dm * fk) - 1) > 0.04) f.push(q + ': Mittel ' + m.toFixed(2) + ' DM statt ' + (SOLL.kram_mittel_dm * fk).toFixed(2));
      beleg.push(q + ' Kram im Mittel ' + m.toFixed(2) + ' DM (' + L.length + ')'); }
    beleg.push('Tonnen ' + TAGE + ' Tage: Kram ' + (100 * z.kram / alle).toFixed(2) + ' % (Soll ' + (100 * z.e_kram / alle).toFixed(2) + '), Kleingeld ' + (100 * z.geld / alle).toFixed(2) + ' %'); }
  { let n = 0, nm = 0, k = 0, g = 0, t = 0, tm = 0; for (let d = 0; d < 3000; d++) for (const x of FD.container) { const I = FU.inhalt(7, d, x); x.mix ? nm++ : n++; if (I.stuecke.some(q => q.art === 'kram')) k++; if (I.pf) g++; if (I.stuecke.some(q => q.art === 'tontraeger')) x.mix ? tm++ : t++; }
    band('Container Kram', k / (n + nm), SOLL.container.kram, 0.008); band('Container Kleingeld', g / (n + nm), SOLL.container.geld, 0.005); band('Container Tonträger ohne Mixtape', t / n, SOLL.container.ton, 0.003); if (nm) band('Container Tonträger nahe Mixtape', tm / nm, SOLL.container.ton_mix, 0.012);
    if (!n) f.push('Fall leer: kein Container ohne Mixtape-Nähe'); beleg.push('Container ' + (100 * k / (n + nm)).toFixed(1) + ' % Kram'); }
  // Sperrmüll: nur am Termin des Viertels (Tag 3, 7, 11 … im 30-Tage-Kreis), dort 8 % der Tonnenplätze; 1–3 Stück Kram (50/35/15), Tonträger 25 % (nahe Mixtape 50 %), kein Kleingeld; hängt an Saat und Tag
  { let n = 0, s_ = 0, falsch = 0; const kn = [0, 0, 0, 0], tn = [0, 0], tm = [0, 0]; let geld = 0;
    let gleich = 0, mehr = 0; for (let d = 0; d < 1500; d++) { const M = FU.sperrmuell(7, d, FD.tonnen), k = d % SOLL.sperr_zyklus; for (const h of M) { const t = FD.tonnen.find(x => x.haus === h); if (TERMIN(t.v) !== k) falsch++; } s_ += M.length; n += FD.tonnen.filter(t => TERMIN(t.v) === k).length;
      if (d < 1500) for (const h of M) { const I = FU.inhalt(7, d, sperrDing(h, d)), kr = I.stuecke.filter(q => q.art === 'kram').length, tt = I.stuecke.filter(q => q.art === 'tontraeger').length, t = FD.tonnen.find(x => x.haus === h);
        if (kr >= 2) { mehr++; const w = I.stuecke.filter(q => q.art === 'kram').map(WERT); if (w.every(v => v === w[0])) gleich++; }
        kn[Math.min(3, kr)]++; (t.mix ? tm : tn)[tt ? 1 : 0]++; if (I.pf) geld++; if (tt > 1) f.push('Sperrmüll mit ' + tt + ' Tonträgern'); } }
    if (falsch) f.push(falsch + ' Sperrmüll außerhalb des Termins seines Viertels');
    band('Sperrmüll am Termin', s_ / n, SOLL.sperr_p, 0.006);
    for (const v of VIERTEL) { const d = terminTag(0, v); if (!FU.sperrmuell(7, d, FD.tonnen).length && FD.tonnen.filter(t => t.v === v).length > 30) f.push('Viertel ' + v + ' ohne Sperrmüll am Termin Tag ' + d); }
    if (kn[0]) f.push(kn[0] + ' Sperrmüll ohne Kram');
    // Lauf 9, Gegenproben: 1 500 Tage (rund 13 000 Sperrmüll), Bänder kleiner als die kleinste Verfälschung (0,05)
    const ns = kn[1] + kn[2] + kn[3]; for (let i = 0; i < 3; i++) band('Sperrmüll ' + (i + 1) + ' Stück', kn[i + 1] / ns, SOLL.sperr_n[i], 0.015);
    band('Sperrmüll Tonträger', tn[1] / (tn[0] + tn[1]), SOLL.sperr_ton, 0.015); if (tm[0] + tm[1] < 1000) f.push('Fall leer: ' + (tm[0] + tm[1]) + ' Sperrmüll nahe Mixtape'); else band('Sperrmüll Tonträger nahe Mixtape', tm[1] / (tm[0] + tm[1]), SOLL.sperr_ton_mix, 0.04);
    if (!(mehr > 500) || gleich > 0.3 * mehr) f.push('Sperrmüll mit mehreren Stücken: ' + gleich + ' von ' + mehr + ' mit lauter gleichen Werten');
    if (geld) f.push(geld + ' Sperrmüll mit Kleingeld');
    { let gl = 0, m = 0; for (let d = 0; d < 60; d++) { const a = new Set(FU.sperrmuell(5, d, FD.tonnen)); m += a.size; gl += FU.sperrmuell(6, d, FD.tonnen).filter(h => a.has(h)).length; } if (gl > 0.25 * m) f.push('Sperrmüll andere Saat: ' + gl + ' von ' + m + ' gleich'); }
    { let gl = 0, m = 0; for (let d = 0; d < 30; d++) { const a = new Set(FU.sperrmuell(5, d, FD.tonnen)); m += a.size; gl += FU.sperrmuell(5, d + 30, FD.tonnen).filter(h => a.has(h)).length; } if (gl > 0.25 * m) f.push('Sperrmüll im nächsten Kreis gleich: ' + gl + ' von ' + m); }
    beleg.push('Sperrmüll am Termin ' + (100 * s_ / n).toFixed(2) + ' % der Plätze des Viertels; Stücke ' + kn.slice(1).join('/') + '; Tonträger ' + (100 * tn[1] / (tn[0] + tn[1])).toFixed(1) + ' %'); }
  // in der Welt: Sperrmüll zum Termin an Tag d steht von d − 1, 16:00 bis d, 9:00 (Minute davor / danach) – auch am Spielstart und an einem anderen Starttag; Felder wie der Tonnenplatz
  { const d = terminTag(31, VIERTEL[0]), M = FU.sperrmuell(SAAT, d, FD.tonnen), da = (T2) => new Set(T2.k.dinge().filter(x => x.art === 'sperrmuell' && x.tag === d).map(x => x.haus));
    if (M.length < 5) f.push('Fall leer: Sperrmüll am Termin ' + d);
    else for (const [start, z] of [[0, [-8 * 60 - 1, false]], [0, [-8 * 60 + 1, true]], [0, [9 * 60 - 1, true]], [0, [9 * 60 + 1, false]], [d * TAG - 3 * 3600, [-60, true]], [d * TAG + 8 * 3600, [8 * 60 + 30, true]]]) {
      const T2 = welt({ saat: SAAT, start }), ziel = d * TAG + z[0] * 60; if (ziel > T2.W.uhr.t) T2.W.laufe(ziel - T2.W.uhr.t); const ist = da(T2);
      if (z[1] ? (ist.size !== M.length || M.some(h => !ist.has(h))) : ist.size) f.push('Start ' + (start / 3600).toFixed(0) + ' h, ' + (z[0] / 60).toFixed(2) + ' h zum Termin: ' + ist.size + ' statt ' + (z[1] ? M.length : 0));
      if (z[1]) for (const h of [M.find(h => FD.tonnen.find(x => x.haus === h).s !== 'einfach'), M.find(h => FD.tonnen.find(x => x.haus === h).mix === 1)]) { if (!h) { f.push('Fall leer: Sperrmüll an Tag ' + d + ' ohne Platz der Schicht ≠ einfach oder nahe Mixtape'); continue; }
        const q = T2.k.dinge().find(x => x.art === 'sperrmuell' && x.haus === h), t = FD.tonnen.find(x => x.haus === h); if (!q || q.s !== t.s || q.mix !== t.mix || q.b !== t.b || q.x !== SP(t)[0] || q.y !== SP(t)[1]) f.push('Sperrmüll-Felder ≠ Tonnenplatz (Lage sp, H1d): ' + JSON.stringify(q)); } }
    beleg.push('Sperrmüll in der Welt vom Vorabend 16 Uhr bis 9 Uhr (Spielstart, anderer Starttag)'); }
  merke(T, 'F2');
  pruef('F2 Orte und Inhalt', !f.length, ton.length + ' Tonnen, ' + con.length + ' Container, ' + spe.length + ' Sperrmüll am Spielstart; ' + beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F3 Durchwühlen ----------
{
  const f = [], beleg = [];
  // Kram in einer Tonne: 1,6 m nichts, 1,4 m das Stück; im Wagen und im Gewahrsam nicht; danach leer
  { const T = welt(), d = 3, K = tonnenMit(SAAT, d, 'kram'); bis(T.W, d, 10); if (K.length < 20) f.push('Fall leer: ' + K.length + ' Tonnen mit Kram');
    else { const t = K[0], I = FU.inhalt(SAAT, d, t);
      an(T.W, t.x + SOLL.wuehl_m + 0.1, t.y); erwarte(f, '1,6 m', T.k.wuehle(), 'nichts_hier');
      an(T.W, t.x + SOLL.wuehl_m - 0.1, t.y); T.zs.unterwegs = true; erwarte(f, 'im Wagen', T.k.wuehle(), 'unterwegs'); T.zs.unterwegs = false;
      T.zs.gewahrsam = true; erwarte(f, 'im Gewahrsam', T.k.wuehle(), 'gewahrsam'); T.zs.gewahrsam = false;
      if (T.k.tasche.length !== 0) f.push('vor dem Durchwühlen schon ' + T.k.tasche.length + ' in der Tasche');
      const b0 = bar(T.g), r = T.k.wuehle(), b1 = bar(T.g);
      if (!r || !r.ok || r.ding !== t.id || T.k.tasche.length !== I.stuecke.length || JSON.stringify(T.k.tasche.map(s => [s.art, s.wert_pf])) !== JSON.stringify(I.stuecke.map(s => [s.art, s.wert_pf]))) f.push('1,4 m: ' + JSON.stringify(r) + ', Tasche ' + JSON.stringify(T.k.tasche) + ' statt ' + JSON.stringify(I.stuecke));
      if (b1.s - b0.s !== I.pf || b1.w !== b0.w) f.push('Bargeld beim Kram +' + (b1.s - b0.s));
      erwarte(f, 'zweimal', T.k.wuehle(), 'leer'); beleg.push('Kram ' + WERT(I.stuecke[0]) / 100 + ' DM aus ' + t.id + ' (1,4 m ja, 1,6 m nein)'); }
    // das nächste Ding: zwei Tonnen liegen nie näher als 4,1 m (Daten) – mit Reichweite 3 m (Regel überschrieben) nimmt er von der Mitte aus die nähere
    const SH = new Set([...sperrHaus(SAAT, d), ...sperrHaus(SAAT, d - 1)]), paar = (() => { for (const a of FD.tonnen) for (const b of FD.tonnen) if (a !== b && !SH.has(a.haus) && !SH.has(b.haus) && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 8 && Math.hypot(a.x - b.x, a.y - b.y) > 4 && Math.hypot(a.x - b.x, a.y - b.y) < 5.5) return [a, b]; return null; })();
    if (!paar) f.push('Fall leer: kein Tonnenpaar 4–5,5 m');
    else { const T2 = welt({ regeln: { wuehl_m: 3 } }); bis(T2.W, d, 10); const [a, c] = paar, ux = (c.x - a.x), uy = (c.y - a.y), L = Math.hypot(ux, uy);
      // zuerst die Seite der späteren Tonne in den Daten (Lauf 9: sonst fand die Gegenprobe „das erste statt das nächste“ zufällig das Richtige)
      an(T2.W, a.x + ux / L * (L / 2 + 0.2), a.y + uy / L * (L / 2 + 0.2)); const r2 = T2.k.wuehle(); if (!r2 || !r2.ok || r2.ding !== c.id) f.push('nächstes Ding: ' + JSON.stringify(r2) + ' statt ' + c.id);
      an(T2.W, a.x + ux / L * (L / 2 - 0.2), a.y + uy / L * (L / 2 - 0.2)); const r = T2.k.wuehle(); if (!r || !r.ok || r.ding !== a.id) f.push('nächstes Ding (andere Seite): ' + JSON.stringify(r) + ' statt ' + a.id);
      // beide in Reichweite, die nähere leer: dann die andere
      an(T2.W, a.x + ux / L * (L / 2 - 0.2), a.y + uy / L * (L / 2 - 0.2)); erwarte(f, 'beide leer', T2.k.wuehle(), 'leer'); merke(T2, 'F3 a2'); }
    merke(T, 'F3 a'); }
  // Kleingeld: bar und sauber, genau der Betrag, aus dem Topf der Bewohner; „nichts drin“ macht leer
  { const T = welt(), d = 2, K = tonnenMit(SAAT, d, 'geld'), N = tonnenMit(SAAT, d, 'nichts'); bis(T.W, d, 9);
    if (K.length < 10 || N.length < 10) f.push('Fall leer: ' + K.length + ' Tonnen mit Kleingeld, ' + N.length + ' leere');
    else { const t = K[0], I = FU.inhalt(SAAT, d, t), pid = T.w.pool.id, p0 = st(T.g, pid); an(T.W, t.x, t.y); const b0 = bar(T.g), r = T.k.wuehle(), b1 = bar(T.g);
      if (!r || !r.ok || r.pf !== I.pf || b1.s - b0.s !== I.pf || b1.w !== b0.w || p0 - st(T.g, pid) !== I.pf) f.push('Kleingeld: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s) + ' sauber / +' + (b1.w - b0.w) + ' schwarz, Topf −' + (p0 - st(T.g, pid)) + ' statt ' + I.pf);
      const n = N[0]; an(T.W, n.x, n.y); const rn = T.k.wuehle(); if (!rn || !rn.ok || rn.stuecke.length || rn.pf) f.push('nichts drin: ' + JSON.stringify(rn)); erwarte(f, 'nichts drin, zweimal', T.k.wuehle(), 'leer');
      // Topf der Bewohner ohne sauberes Geld: kein Kleingeld (nichts aus dem Nichts), die Tonne bleibt trotzdem leer
      const t2 = K[1], I2 = FU.inhalt(SAAT, d, t2), p = st(T.g, pid); if (p > 0) T.g.vernichte(pid, p, 'entwickler'); T.g.schoepfe(pid, pf(500), 'w', 'entwickler');
      an(T.W, t2.x, t2.y); const b2 = bar(T.g), r2 = T.k.wuehle(), b3 = bar(T.g); if (b3.s + b3.w !== b2.s + b2.w) f.push('Kleingeld aus einem Topf ohne sauberes Geld: +' + (b3.s + b3.w - b2.s - b2.w)); if (!r2 || !r2.ok) f.push('Topf leer: ' + JSON.stringify(r2));
      beleg.push('Kleingeld ' + I.pf / 100 + ' DM bar, sauber, aus dem Topf der Bewohner; Topf ohne sauberes Geld zahlt nichts (' + I2.pf / 100 + ' DM entfallen)'); }
    merke(T, 'F3 b'); }
  // Tasche voll: 8 Stücke aus 8 Tonnen, die neunte bleibt voll (nicht leer); nach dem Verkauf kommt das Stück heraus
  { const T = welt(), d = 1, K = tonnenMit(SAAT, d, 'kram'), TR = TROEDEL[0]; bis(T.W, d, 9);
    if (K.length < 12 || !TR) f.push('Fall leer: Tasche voll');
    else { for (const t of K.slice(0, SOLL.tasche_max)) { an(T.W, t.x, t.y); T.k.wuehle(); }
      if (T.k.tasche.length !== SOLL.tasche_max) f.push('nach ' + SOLL.tasche_max + ' Tonnen mit Kram: ' + T.k.tasche.length + ' in der Tasche');
      const t9 = K[SOLL.tasche_max]; an(T.W, t9.x, t9.y); erwarte(f, 'neunte Tonne bei voller Tasche', T.k.wuehle(), 'tasche_voll'); if (T.k.tasche.length !== SOLL.tasche_max) f.push('Tasche ' + T.k.tasche.length + ' nach „voll“');
      // mit voller Tasche: eine Tonne ohne Stück wird trotzdem durchwühlt (und ist danach leer), Kleingeld kommt an
      const N9 = tonnenMit(SAAT, d, 'nichts')[0], G9 = tonnenMit(SAAT, d, 'geld')[0]; an(T.W, N9.x, N9.y); const rn = T.k.wuehle(); if (!rn || !rn.ok || rn.stuecke.length) f.push('volle Tasche, leere Tonne: ' + JSON.stringify(rn)); erwarte(f, 'volle Tasche, leere Tonne zweimal', T.k.wuehle(), 'leer');
      an(T.W, G9.x, G9.y); const bg = bar(T.g), rg = T.k.wuehle(); if (!rg || !rg.ok || bar(T.g).s - bg.s !== FU.inhalt(SAAT, d, G9).pf) f.push('volle Tasche, Kleingeld: ' + JSON.stringify(rg));
      vor(T.W, T.w.laeden.get(TR.id)); const rv = T.k.verkaufe(TR.id); if (!rv || !rv.ok) f.push('Verkauf: ' + JSON.stringify(rv));
      an(T.W, t9.x, t9.y); const r9 = T.k.wuehle(); if (!r9 || !r9.ok || T.k.tasche.length !== 1) f.push('nach dem Verkauf: ' + JSON.stringify(r9) + ', Tasche ' + T.k.tasche.length); beleg.push('Tasche 8, die neunte Tonne bleibt voll bis nach dem Verkauf'); }
    merke(T, 'F3 c'); }
  // Sperrmüll mit mehreren Stücken und Tasche 1 (Regel überschrieben): ein Stück je Griff, der Rest bleibt; Sperrmüll vor Tonne an derselben Tür
  // Fassung 2: am Morgen des Termins (7 Uhr, vor der Abfuhr um 9); verkauft wird erst beim Öffnen des Trödlers – der Sperrmüll steht dann nicht mehr, darum Tasche 1 und Verkauf am Vorabend (16:30)
  { let d = terminTag(4, 'Altstadt'); while ((d - 1) % 7 === 6) d += SOLL.sperr_zyklus; const T = welt({ regeln: { tasche_max: 1 } }), TR = TROEDEL[0]; bis(T.W, d - 1, 16, 30);
    const S = FU.sperrmuell(SAAT, d, FD.tonnen).map(h => FD.tonnen.find(t => t.haus === h)).find(t => nah14(t) && FU.inhalt(SAAT, d, sperrDing(t.haus, d)).stuecke.length >= 2);
    if (!S || !TR) f.push('Fall leer: Sperrmüll mit 2 Stücken');
    else if ((d - 1) % 7 === 6) f.push('Fall leer: Vorabend ist Sonntag (Trödler zu)');
    else { const sid = 'S' + S.haus + '_' + d, I = FU.inhalt(SAAT, d, sperrDing(S.haus, d)); an(T.W, SP(S)[0], SP(S)[1]); const r1 = T.k.wuehle();
      if (!r1 || !r1.ok || r1.ding !== sid || T.k.tasche.length !== 1 || WERT(T.k.tasche[0]) !== WERT(I.stuecke[0]) || T.k.tasche[0].art !== I.stuecke[0].art) f.push('Sperrmüll zuerst, erstes Stück: ' + JSON.stringify(r1) + ' statt ' + sid + ' mit ' + JSON.stringify(I.stuecke[0]));
      // Fassung 2 (Befund 19): bei voller Tasche nimmt er das nächste nehmbare Ding am Ort – hier die Tonne derselben Tür, wenn sie nichts oder nur Kleingeld hat; sonst „Tasche voll“
      const IT = FU.inhalt(SAAT, d - 1, FD.tonnen.find(t => t.haus === S.haus)), tonne_nehmbar = !IT.stuecke.length, rt = T.k.wuehle();
      if (tonne_nehmbar ? (!rt || !rt.ok || rt.ding !== 'T' + S.haus) : (!rt || rt.ok || rt.grund !== 'tasche_voll')) f.push('Tasche 1 voll (Tonne ' + (tonne_nehmbar ? 'nehmbar' : 'mit Stück') + '): ' + JSON.stringify(rt));
      const L = T.w.laeden.get(TR.id); vor(T.W, L); T.k.verkaufe(TR.id); an(T.W, SP(S)[0], SP(S)[1]); const r2 = T.k.wuehle(); if (!r2 || !r2.ok || r2.ding !== sid || WERT(T.k.tasche[0]) !== WERT(I.stuecke[1])) f.push('zweites Stück: ' + JSON.stringify(r2) + ' statt Wert ' + WERT(I.stuecke[1]));
      for (let i = 2; i < I.stuecke.length; i++) { vor(T.W, L); T.k.verkaufe(TR.id); an(T.W, SP(S)[0], SP(S)[1]); T.k.wuehle(); }
      vor(T.W, L); T.k.verkaufe(TR.id); an(T.W, SP(S)[0], SP(S)[1]); const r3 = T.k.wuehle(); if (tonne_nehmbar ? (!r3 || r3.ok || r3.grund !== 'leer') : (!r3 || !r3.ok || r3.ding !== 'T' + S.haus)) f.push('nach dem leeren Sperrmüll die Tonne: ' + JSON.stringify(r3)); beleg.push('Sperrmüll ' + sid + ' mit ' + I.stuecke.length + ' Stücken, Griff für Griff; danach die Tonne derselben Tür'); }
    merke(T, 'F3 d'); }
  pruef('F3 Durchwühlen', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F4 Leer und neu ----------
{
  const f = [], beleg = [];
  // Fassung 2 (Befund 8 „eine Weile leer“): Tonne nach dem Durchwühlen 24 Spielstunden leer, danach mit dem Inhalt des laufenden Tags – auch über Mitternacht und nach einem Zeitsprung
  { const T = welt(), d = 5, both = FD.tonnen.filter(t => FU.inhalt(SAAT, d, t).stuecke.length && FU.inhalt(SAAT, d + 1, t).stuecke.length && FU.inhalt(SAAT, d + 7, t).stuecke.length && ![d, d + 1, d + 7].some(x => sperrHaus(SAAT, x).has(t.haus)));
    if (both.length < 2) f.push('Fall leer: ' + both.length + ' Tonnen mit Stück an Tag d, d+1 und d+7');
    else { const t = both[0]; bis(T.W, d, 23, 58); an(T.W, t.x, t.y); const r0 = T.k.wuehle(); if (!r0 || !r0.ok) f.push('Tag d: ' + JSON.stringify(r0));
      minuten(T.W, 3); erwarte(f, '0:01 noch leer (keine Minute „eine Weile“)', T.k.wuehle(), 'leer');
      bis(T.W, d + 1, 23, 56); erwarte(f, '23:56 am Tag danach noch leer (23 h 58)', T.k.wuehle(), 'leer');
      minuten(T.W, 3); const n0 = T.k.tasche.length, r1 = T.k.wuehle(); if (!r1 || !r1.ok || T.k.tasche.length !== n0 + 1 || WERT(T.k.tasche[n0]) !== WERT(FU.inhalt(SAAT, d + 1, t).stuecke[0])) f.push('nach 24 Stunden: ' + JSON.stringify(r1) + ' statt Inhalt von Tag d+1');
      T.W.uhr.t += 6 * TAG - 3600; T.W.laufe(60); const n1 = T.k.tasche.length, r2 = T.k.wuehle(); if (!r2 || !r2.ok || T.k.tasche.length !== n1 + 1 || WERT(T.k.tasche[n1]) !== WERT(FU.inhalt(SAAT, d + 7, t).stuecke[0])) f.push('nach 6 Tagen Sprung: ' + JSON.stringify(r2) + ' statt Inhalt von Tag d+7');
      erwarte(f, 'nach dem Sprung zweimal', T.k.wuehle(), 'leer');
      // Sprung ohne Schritt danach (die Uhr springt, dann gleich „Durchwühlen“): schon der neue Tag
      { const t4 = both.find(x => JSON.stringify(FU.inhalt(SAAT, d, x)) !== JSON.stringify(FU.inhalt(SAAT, d + 1, x))), T4 = welt(); bis(T4.W, d, 10); T4.W.uhr.t += TAG; an(T4.W, t4.x, t4.y); const r4 = T4.k.wuehle();
        if (!r4 || !r4.ok || JSON.stringify(r4.stuecke) !== JSON.stringify(FU.inhalt(SAAT, d + 1, t4).stuecke)) f.push('Sprung ohne Schritt: ' + JSON.stringify(r4) + ' statt Inhalt von Tag d+1'); }
      beleg.push(t.id + ': leer 24 Spielstunden (auch über Mitternacht), danach der Inhalt des Tags; nach einem Sprung über 6 Tage der Inhalt des Tags'); }
    // eine Tonne, die an Tag d nicht angefasst wird, gibt an Tag d+1 nur den Inhalt von d+1 (nichts stapelt sich)
    const z = FD.tonnen.filter(t => FU.inhalt(SAAT, d, t).stuecke.length && !FU.inhalt(SAAT, d + 1, t).stuecke.length && !FU.inhalt(SAAT, d + 1, t).pf && ![d, d + 1].some(x => sperrHaus(SAAT, x).has(t.haus)));
    const T2 = welt(); bis(T2.W, d + 1, 10); if (!z.length) f.push('Fall leer: Tonne voll an d, leer an d+1'); else { an(T2.W, z[0].x, z[0].y); const r = T2.k.wuehle(); if (!r || !r.ok || r.stuecke.length) f.push('Inhalt vom Vortag gestapelt: ' + JSON.stringify(r)); }
    merke(T, 'F4 a'); }
  // Sperrmüll: durchwühlt bleibt er leer, bis er um 9 Uhr abgefahren ist; nicht angefasst ist er am Morgen voll; nach 9 Uhr ist er weg, die Tonne derselben Tür bleibt
  { const d = terminTag(40, 'Nordvorstadt'), T = welt(), M = FU.sperrmuell(SAAT, d, FD.tonnen).map(h => FD.tonnen.find(t => t.haus === h));
    if (M.length < 2) f.push('Fall leer: Sperrmüll an Tag ' + d);
    else { const s1 = M.find(nah14) || M[0], sid = 'S' + s1.haus + '_' + d; bis(T.W, d - 1, 18); an(T.W, SP(s1)[0], SP(s1)[1]); const r = T.k.wuehle(); if (!r || !r.ok || r.ding !== sid) f.push('Sperrmüll am Vorabend: ' + JSON.stringify(r));
      bis(T.W, d, 8); if (T.k.dinge().filter(x => x.id === sid).length !== 1) f.push('8 Uhr: Sperrmüll nicht genau einmal da');
      const r1 = T.k.wuehle(sid); erwarte(f, '8 Uhr: durchwühlter Sperrmüll', r1, 'leer');
      bis(T.W, d, 9, 1); if (T.k.dinge().some(x => x.id === sid)) f.push('9:01 Uhr: Sperrmüll steht noch');
      const r2 = T.k.wuehle(sid); erwarte(f, '9:01 Uhr: abgefahren', r2, 'nichts_hier');
      const T3 = welt(), s3 = M[1], sid3 = 'S' + s3.haus + '_' + d, I = FU.inhalt(SAAT, d, sperrDing(s3.haus, d)); bis(T3.W, d, 8, 30); an(T3.W, s3.x, s3.y); const r3 = T3.k.wuehle(sid3);
      if (!r3 || !r3.ok || r3.stuecke.length !== Math.min(SOLL.tasche_max, I.stuecke.length)) f.push('Sperrmüll am Morgen, nicht angefasst: ' + JSON.stringify(r3) + ' statt ' + I.stuecke.length + ' Stücke');
      beleg.push(sid + ' am Vorabend durchwühlt, bis 9 Uhr leer, danach weg'); }
    merke(T, 'F4 b'); }
  // Container: wie die Tonne, ein Tag
  { const d = 9, C = FD.container.filter(c => FU.inhalt(SAAT, d, c).stuecke.length || FU.inhalt(SAAT, d, c).pf);
    let c = null, dd = d; for (let x = d; x < d + 60 && !c; x++) { c = FD.container.find(q => (FU.inhalt(SAAT, x, q).stuecke.length || FU.inhalt(SAAT, x, q).pf) && (FU.inhalt(SAAT, x + 1, q).stuecke.length || FU.inhalt(SAAT, x + 1, q).pf)); dd = x; }
    if (!c) f.push('Fall leer: Container zwei Tage voll ' + C.length);
    else { const T = welt(); bis(T.W, dd, 12); an(T.W, c.x, c.y); const r = T.k.wuehle(); if (!r || !r.ok || r.ding !== c.id) f.push('Container: ' + JSON.stringify(r)); erwarte(f, 'Container zweimal', T.k.wuehle(), 'leer');
      bis(T.W, dd + 1, 12); const r1 = T.k.wuehle(); if (!r1 || !r1.ok || (!r1.stuecke.length && !r1.pf)) f.push('Container am nächsten Tag: ' + JSON.stringify(r1)); beleg.push(c.id + ' leer bis zum nächsten Tag'); merke(T, 'F4 c'); } }
  pruef('F4 Leer und neu', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F5 Verkaufen ----------
{
  const f = [], beleg = [];
  const d = 2, T = welt(), K = tonnenMit(SAAT, d, 'kram'), TR = TROEDEL[0], TR2 = TROEDEL[1], KI = KIOSK[0];
  bis(T.W, d, 9);
  if (K.length < 10 || !TR || !TR2 || !KI) f.push('Fall leer: Verkaufen');
  else { const L = T.w.laeden.get(TR.id);
    vor(T.W, L); erwarte(f, 'leere Tasche', T.k.verkaufe(TR.id), 'nichts_zu_verkaufen');
    for (const t of K.slice(0, 5)) { an(T.W, t.x, t.y); T.k.wuehle(); }
    const werte = T.k.tasche.map(WERT), soll = werte.reduce((a, w) => a + ankauf(w), 0);
    if (T.k.tasche.length !== 5) f.push('Fall leer: ' + T.k.tasche.length + ' Stücke');
    vor(T.W, T.w.laeden.get(KI.id)); erwarte(f, 'am Kiosk', T.k.verkaufe(KI.id), 'kein_troedel');
    erwarte(f, 'unbekannter Laden', T.k.verkaufe('L999x'), 'nicht_moeglich');
    vor(T.W, L, SOLL.nah_m + 0.1); erwarte(f, '8,1 m', T.k.verkaufe(TR.id), 'zu_weit');
    vor(T.W, L, 1); T.zs.gewahrsam = true; erwarte(f, 'Gewahrsam', T.k.verkaufe(TR.id), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'unterwegs', T.k.verkaufe(TR.id), 'unterwegs'); T.zs.unterwegs = false;
    vor(T.W, L, SOLL.nah_m - 0.1); const pid = T.w.pool.id, p0 = st(T.g, pid), k0 = { s: T.g.stand(L.kasse).s, w: T.g.stand(L.kasse).w }, b0 = bar(T.g), r = T.k.verkaufe(TR.id), b1 = bar(T.g), k1 = T.g.stand(L.kasse);
    if (!r || !r.ok || r.pf !== soll || r.n !== 5 || b1.s - b0.s !== soll || b1.w !== b0.w || k1.s !== k0.s || k1.w !== k0.w || p0 - st(T.g, pid) !== soll || T.k.tasche.length) f.push('7,9 m: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s) + ' / +' + (b1.w - b0.w) + ', Kasse ' + (k1.s - k0.s) + ' / ' + (k1.w - k0.w) + ', Topf −' + (p0 - st(T.g, pid)) + ' statt ' + soll + ' (Werte ' + werte.join(',') + ')');
    beleg.push('5 Stücke (Wert ' + (werte.reduce((a, b) => a + b, 0) / 100).toFixed(2) + ' DM) → ' + (soll / 100).toFixed(2) + ' DM, Kasse gleich, Topf zahlt');
    // ein Drittel, abgerundet auf 10 Pf: am einzelnen Stück gegen den Wert
    { let falsch = 0; for (let w = 100; w <= 5600; w += 100) if (ankauf(w) !== FU.ankauf_pf(w)) falsch++; if (falsch) f.push(falsch + ' Ankaufpreise falsch (z. B. 4 DM → ' + FU.ankauf_pf(400) + ' statt ' + ankauf(400) + ')'); }
    // zu (vor dem Öffnen, Sonntag), leerer Laden
    for (const t of K.slice(5, 8)) { an(T.W, t.x, t.y); T.k.wuehle(); }
    bis(T.W, d + 1, 0, TR.auf.werktag[0] - 1); vor(T.W, L); erwarte(f, 'eine Minute vor dem Öffnen', T.k.verkaufe(TR.id), 'zu');
    bis(T.W, 6, 12); vor(T.W, L); erwarte(f, 'Sonntag', T.k.verkaufe(TR.id), 'zu');
    bis(T.W, 7, 10); const L2 = T.w.laeden.get(TR2.id); vor(T.W, L2); const pz = T.b.pleite_erzwingen(TR2.id); if (!pz || !pz.ok) f.push('Fall leer: Pleite ' + TR2.id); else erwarte(f, 'leerer Laden', T.k.verkaufe(TR2.id), 'zu');
    // Topf der Bewohner mit wenig sauberem Geld: nur die Stücke, die er zahlen kann; der Rest bleibt in der Tasche
    vor(T.W, L); const p = st(T.g, pid); if (p > 0) T.g.vernichte(pid, p, 'entwickler'); const erst = ankauf(WERT(T.k.tasche[0])); T.g.schoepfe(pid, erst, 's', 'entwickler'); T.g.schoepfe(pid, pf(300), 'w', 'entwickler');
    const n0 = T.k.tasche.length, b2 = bar(T.g), r2 = T.k.verkaufe(TR.id), b3 = bar(T.g);
    if (n0 < 3) f.push('Fall leer: ' + n0 + ' Stücke'); else if (!r2 || !r2.ok || r2.n !== 1 || b3.s - b2.s !== erst || b3.w !== b2.w || T.k.tasche.length !== n0 - 1) f.push('Topf mit ' + erst + ' Pf sauber: ' + JSON.stringify(r2) + ', bar +' + (b3.s - b2.s) + ', Tasche ' + T.k.tasche.length);
    T.g.vernichte(pid, st(T.g, pid), 'entwickler'); erwarte(f, 'Topf ganz leer', T.k.verkaufe(TR.id), 'kein_geld');
    merke(T, 'F5'); }
  // nur Kram verkaufen: Tonträger bleiben in der Tasche
  { const T2 = welt(); let tt = null, dd = 0; for (let x = 0; x < 40 && !tt; x++) { if (x % 7 === 6) continue; tt = tonnenMit(SAAT, x, 'tontraeger').find(t => FU.inhalt(SAAT, x, t).stuecke.length === 1); dd = x; }
    const K2 = tt ? tonnenMit(SAAT, dd, 'kram') : []; if (!tt || !K2.length || !TR) f.push('Fall leer: Tonträger');
    else { bis(T2.W, dd, 9); an(T2.W, tt.x, tt.y); T2.k.wuehle(); an(T2.W, K2[0].x, K2[0].y); T2.k.wuehle(); vor(T2.W, T2.w.laeden.get(TR.id));
      const r = T2.k.verkaufe(TR.id, 'kram'); if (!r || !r.ok || r.n !== 1 || T2.k.tasche.length !== 1 || T2.k.tasche[0].art !== 'tontraeger') f.push('nur Kram: ' + JSON.stringify(r) + ', Tasche ' + JSON.stringify(T2.k.tasche));
      erwarte(f, 'nur Kram, keiner mehr', T2.k.verkaufe(TR.id, 'kram'), 'nichts_zu_verkaufen'); beleg.push('„nur Kram“ lässt den Tonträger in der Tasche'); merke(T2, 'F5 b'); } }
  pruef('F5 Verkaufen', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F6 Sammlung ----------
{
  const f = [], beleg = [];
  // Tonträger-Funde über 60 Tage an allen Tonnen nahe Mixtape: jede Nummer zählt einmal, verkauft bleibt sie gezählt
  const T = welt(), TR = TROEDEL[0]; let n = 0, doppelt = 0; const nrs = new Set();
  for (let d = 0; d < 60 && T.k.sammlung.size < SOLL.ton_nr; d++) { if (d % 7 === 6) continue; bis(T.W, d, 9);
    const L = tonnenMit(SAAT, d, 'tontraeger').filter(t => FU.inhalt(SAAT, d, t).stuecke.length === 1).slice(0, 6);
    for (const t of L) { const I = FU.inhalt(SAAT, d, t); an(T.W, t.x, t.y); const r = T.k.wuehle(); if (r && r.ok && I.stuecke[0]) { n++; if (nrs.has(I.stuecke[0].nr)) doppelt++; nrs.add(I.stuecke[0].nr); } }
    if (T.k.sammlung.size !== nrs.size) { f.push('Tag ' + d + ': Sammlung ' + T.k.sammlung.size + ' statt ' + nrs.size + ' verschiedene'); break; }
    vor(T.W, T.w.laeden.get(TR.id)); T.k.verkaufe(TR.id); if (T.k.sammlung.size !== nrs.size) { f.push('nach dem Verkauf Sammlung ' + T.k.sammlung.size + ' statt ' + nrs.size); break; } }
  if (n < 30 || !doppelt) f.push('Fall leer: ' + n + ' Tonträger, ' + doppelt + ' doppelte');
  if ([...T.k.sammlung].some(x => !nrs.has(x))) f.push('Sammlung enthält Nummern, die nicht gefunden wurden');
  beleg.push(n + ' Tonträger gefunden, ' + doppelt + ' doppelt, Sammlung ' + T.k.sammlung.size + ' von ' + SOLL.ton_nr);
  merke(T, 'F6');
  pruef('F6 Sammlung', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F7 Gleichlauf ----------
{
  const f = [], beleg = [];
  const M = { K3, G3, W3, B3 }, D = { daten: WD, tabellen: TAB, orte: GO, fund: FD };
  const a = FU.probelauf(M, D), b = FU.probelauf(M, D);
  if (!a || a.summe !== b.summe) f.push('Probelauf zweimal verschieden: ' + (a && a.summe) + ' / ' + (b && b.summe));
  if (!a || !(a.stuecke > 10) || !(a.verkauf_pf > 0) || a.fehler) f.push('Probelauf: ' + JSON.stringify(a));
  // Welt mit Kern ohne Handlung = Welt ohne Kern (jeder Topf nach 3 Tagen)
  { const o = welt({ mitKern: false }), m = welt(); bis(o.W, 3, 6); bis(m.W, 3, 6); let ab = 0; for (const [id, t] of o.g.t) { const t2 = m.g.stand(id); if (!t2 || t2.s !== t.s || t2.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Kern ohne Handlung'); }
  // Prüfsumme unterscheidet Tasche, Leer-Liste, Sammlung
  { const d = 2, T1 = welt(), T2 = welt(), K = tonnenMit(SAAT, d, 'kram'), N = tonnenMit(SAAT, d, 'nichts'); bis(T1.W, d, 9); bis(T2.W, d, 9);
    const s0 = T1.W.pruefsumme(); if (s0 !== T2.W.pruefsumme()) f.push('zwei gleiche Welten, verschiedene Prüfsumme');
    // Fassung 2: der Zeitpunkt des Griffs gehört zum Zustand (24 Stunden leer) – gleiches Durchwühlen heißt zur selben Spielzeit
    const T0 = welt(); bis(T0.W, d, 9); an(T1.W, N[0].x, N[0].y); T1.k.wuehle(); an(T2.W, N[0].x, N[0].y); T2.k.wuehle(); T0.W.laufe(60); T1.W.laufe(60); T2.W.laufe(60);
    if (T1.W.pruefsumme() === T0.W.pruefsumme()) f.push('Prüfsumme sieht die leere Tonne nicht'); if (T1.W.pruefsumme() !== T2.W.pruefsumme()) f.push('gleiches Durchwühlen, verschiedene Prüfsumme');
    // dieselbe Tonne eine Minute später durchwühlt: anderer Zustand (bis wann sie leer ist)
    { const A1 = welt(), A2 = welt(); bis(A1.W, d, 9); bis(A2.W, d, 9); an(A1.W, N[1].x, N[1].y); an(A2.W, N[1].x, N[1].y); A1.k.wuehle(); A1.W.laufe(60); A2.W.laufe(60); A2.k.wuehle(); A1.W.laufe(60); A2.W.laufe(60);
      if (A1.W.pruefsumme() === A2.W.pruefsumme()) f.push('Prüfsumme sieht die Zeit des Griffs nicht'); }
    an(T1.W, K[0].x, K[0].y); T1.k.wuehle(); T1.W.laufe(60); T2.W.laufe(60); if (T1.W.pruefsumme() === T2.W.pruefsumme()) f.push('Prüfsumme sieht die Tasche nicht');
    // jeder Teil für sich, bei gleichen Zählern und gleicher Länge (Lauf 9: die Zähler allein verrieten jede Änderung)
    const T3 = welt(); bis(T3.W, d, 9); const tt = tonnenMit(SAAT, d, 'tontraeger')[0]; if (tt && K[1]) { an(T3.W, tt.x, tt.y); T3.k.wuehle(); an(T3.W, K[1].x, K[1].y); T3.k.wuehle();
      const s1 = T3.W.pruefsumme(), nr = [...T3.k.sammlung][0]; T3.k.sammlung.delete(nr); T3.k.sammlung.add(nr === 1 ? 2 : 1); if (T3.W.pruefsumme() === s1) f.push('Prüfsumme sieht die Nummern der Sammlung nicht'); T3.k.sammlung.delete(nr === 1 ? 2 : 1); T3.k.sammlung.add(nr);
      const s2 = T3.W.pruefsumme(), st0 = T3.k.tasche.find(x => x.art === 'kram'); if (st0) { st0.wert_pf += 100; if (T3.W.pruefsumme() === s2) f.push('Prüfsumme sieht die Tasche nicht'); st0.wert_pf -= 100; } else f.push('Fall leer: Kram in der Tasche');
      const s3 = T3.W.pruefsumme(), O = [...T3.k.offen.values()][0]; if (O) { O.pf += 100; if (T3.W.pruefsumme() === s3) f.push('Prüfsumme sieht die angefangenen Dinge nicht'); O.pf -= 100; } else f.push('Fall leer: angefangenes Ding');
      if (T3.W.pruefsumme() !== s1) f.push('Prüfsumme nach dem Zurücksetzen anders'); } else f.push('Fall leer: Tonträger Tag 2'); }
  beleg.push('Probelauf zweimal ' + (a && a.summe) + ' (' + (a && a.stuecke) + ' Stücke, ' + (a && (a.verkauf_pf / 100).toFixed(2)) + ' DM verkauft, ' + (a && (a.geld_pf / 100).toFixed(2)) + ' DM Kleingeld)');
  pruef('F7 Gleichlauf', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F8 Ereignisse ----------
{
  const f = [], beleg = [];
  const d = 3, T = welt(), K = tonnenMit(SAAT, d, 'kram'), N = tonnenMit(SAAT, d, 'nichts'); bis(T.W, d, 9);
  const e0 = T.ev.filter(e => e.art === 'fund_wuehlen').length;
  an(T.W, K[0].x, K[0].y); T.k.wuehle(); an(T.W, N[0].x, N[0].y); T.k.wuehle(); T.k.wuehle(); an(T.W, K[0].x + 5, K[0].y + 5); T.k.wuehle(); minuten(T.W, 2);
  const E = T.ev.filter(e => e.art === 'fund_wuehlen').slice(e0);
  if (E.length !== 2) f.push(E.length + ' Ereignisse für 2 Durchwühlen (ein leeres, ein „nichts hier“ zählen nicht)');
  if (E.some(e => e.reichweite !== 0 || e.von !== 'fund')) f.push('Ereignis mit Reichweite ' + E.map(e => e.reichweite).join(',') + ' von ' + E.map(e => e.von).join(','));
  if (E.length === 2 && (E[0].daten.ding !== K[0].id || E[1].daten.ding !== N[0].id)) f.push('Ereignisse nennen ' + E.map(e => e.daten.ding).join(',') + ' statt ' + K[0].id + ',' + N[0].id);
  // nach einem Sprung über 8 Tage (Kanal voll, LA10): Kleingeld kommt trotzdem an, die Tasche stimmt
  { const T2 = welt(); bis(T2.W, 1, 9); T2.W.uhr.t += 8 * TAG; T2.W.laufe(60); const dd = 9, G = tonnenMit(SAAT, dd, 'geld'); if (!G.length) f.push('Fall leer: Kleingeld Tag 9');
    else { const I = FU.inhalt(SAAT, dd, G[0]); an(T2.W, G[0].x, G[0].y); const b0 = bar(T2.g); T2.k.wuehle(); if (bar(T2.g).s - b0.s !== I.pf) f.push('nach dem Sprung: Kleingeld +' + (bar(T2.g).s - b0.s) + ' statt ' + I.pf); beleg.push('nach dem Sprung über 8 Tage: Kleingeld ' + I.pf / 100 + ' DM angekommen'); } merke(T2, 'F8 b'); }
  beleg.push(E.length + ' Ereignisse „fund_wuehlen“, Reichweite 0');
  merke(T, 'F8');
  pruef('F8 Ereignisse', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F9 Befunde des zweiten Prüfers (Lauf 9): jede grüne Fehlervariante ein Fall; am Kern Fassung 1 gemessen (F79, art/karte3/fund-ausgangswert-f9.txt) ----------
{
  const f = [], F9 = {};
  const fall = (name, fn) => { const n0 = f.length; try { fn(); } catch (e) { f.push(name + ': ABBRUCH ' + e.message); } F9[name] = f.length === n0; };
  const d = 2, K = tonnenMit(SAAT, d, 'kram'), TR = TROEDEL[0], TT = tonnenMit(SAAT, d, 'tontraeger').filter(t => FU.inhalt(SAAT, d, t).stuecke.length === 1);
  fall('V1 Tonträger zum Drittel', () => { const T = welt(); bis(T.W, d, 9); if (!TT.length) return f.push('V1 Fall leer'); an(T.W, TT[0].x, TT[0].y); T.k.wuehle(); const w = WERT(T.k.tasche[0]); vor(T.W, TR); const b0 = bar(T.g).s, r = T.k.verkaufe(TR.id);
    if (!r || !r.ok || bar(T.g).s - b0 !== ankauf(w)) f.push('V1 Tonträger ' + w + ' Pf: +' + (bar(T.g).s - b0) + ' statt ' + ankauf(w)); });
  fall('V2 Schwarzgeld in der Kasse des Trödlers', () => { const T = welt(); bis(T.W, d, 9); const L = T.w.laeden.get(TR.id); T.g.schoepfe(L.kasse, pf(500), 'w', 'entwickler'); an(T.W, K[0].x, K[0].y); T.k.wuehle(); vor(T.W, TR);
    const k0 = { s: T.g.stand(L.kasse).s, w: T.g.stand(L.kasse).w }, b0 = bar(T.g), r = T.k.verkaufe(TR.id), b1 = bar(T.g), k1 = T.g.stand(L.kasse);
    if (!r || !r.ok || b1.w !== b0.w || b1.s - b0.s !== r.pf || k1.s !== k0.s || k1.w !== k0.w) f.push('V2 Spieler +' + (b1.s - b0.s) + ' sauber / +' + (b1.w - b0.w) + ' schwarz, Kasse ' + (k1.s - k0.s) + ' / ' + (k1.w - k0.w)); });
  fall('V3 V4 V16 Wagen, Gewahrsam, drinnen auch mit Kennung und „nur Kram“', () => { const T = welt(); bis(T.W, d, 9); const t = K[1]; an(T.W, t.x, t.y);
    T.zs.unterwegs = true; erwarte(f, 'V3 im Wagen mit Kennung', T.k.wuehle(t.id), 'unterwegs'); T.zs.unterwegs = false; T.zs.gewahrsam = true; erwarte(f, 'Gewahrsam mit Kennung', T.k.wuehle(t.id), 'gewahrsam'); T.zs.gewahrsam = false;
    T.zs.drin = true; erwarte(f, 'drinnen', T.k.wuehle(), 'drinnen'); erwarte(f, 'drinnen mit Kennung', T.k.wuehle(t.id), 'drinnen'); T.zs.drin = false; T.k.wuehle(t.id);
    vor(T.W, TR); T.zs.gewahrsam = true; erwarte(f, 'V4 Gewahrsam, nur Kram', T.k.verkaufe(TR.id, 'kram'), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'V16 Wagen, nur Kram', T.k.verkaufe(TR.id, 'kram'), 'unterwegs'); T.zs.unterwegs = false;
    T.zs.drin = true; erwarte(f, 'drinnen verkaufen', T.k.verkaufe(TR.id), 'drinnen'); erwarte(f, 'drinnen, nur Kram', T.k.verkaufe(TR.id, 'kram'), 'drinnen'); T.zs.drin = false; erwarte(f, 'danach zu Fuß draußen', T.k.verkaufe(TR.id), true); });
  fall('V5 Ereignis 60 Sekunden', () => { const T = welt(); bis(T.W, d, 9); an(T.W, K[2].x, K[2].y); T.k.wuehle(); minuten(T.W, 2); const e = T.ev.filter(x => x.art === 'fund_wuehlen').slice(-1)[0]; if (!e || e.dauer !== SOLL.ereignis_s) f.push('V5 Dauer ' + (e && e.dauer)); });
  fall('V8 Kleingeld bei leerem Topf ist weg, die Tonne leer', () => { const G = tonnenMit(SAAT, d, 'geld'), T = welt(); bis(T.W, d, 9); const pid = T.w.pool.id, p = st(T.g, pid); if (p > 0) T.g.vernichte(pid, p, 'entwickler');
    an(T.W, G[0].x, G[0].y); T.k.wuehle(); T.g.schoepfe(pid, pf(100000), 's', 'entwickler'); const b0 = bar(T.g).s; erwarte(f, 'V8 nach dem Auffüllen', T.k.wuehle(), 'leer'); if (bar(T.g).s !== b0) f.push('V8 Kleingeld später nachgezahlt'); });
  fall('V9 V10 genau auf der Grenze (8,0 m, 1,5 m)', () => { const T = welt(); bis(T.W, d, 9); const t = K[3]; an(T.W, t.x + SOLL.wuehl_m, t.y); erwarte(f, 'V10 genau 1,5 m', T.k.wuehle(), true);
    // genau 8 m von der Tür auf einer Achse (ohne Rundung), weiter von der Mitte weg
    const L = WD.laeden.find(x => x.id === TR.id), sx = L.tuer[0] >= L.x ? 1 : -1; an(T.W, L.tuer[0] + sx * SOLL.nah_m, L.tuer[1]); if (Math.hypot(L.x - T.W.spieler.x, L.y - T.W.spieler.y) < SOLL.nah_m) f.push('V9 Fall: Mitte näher als die Tür');
    erwarte(f, 'V9 genau 8 m', T.k.verkaufe(TR.id), true); });
  fall('V11 Prüfsumme sieht Nummer und Sorte in der Tasche', () => { const T = welt(); bis(T.W, d, 9); if (!TT.length) return f.push('V11 Fall leer'); an(T.W, TT[0].x, TT[0].y); T.k.wuehle(); an(T.W, K[4].x, K[4].y); T.k.wuehle();
    const tt = T.k.tasche.find(x => x.art === 'tontraeger'), kr = T.k.tasche.find(x => x.art === 'kram'), s0 = T.W.pruefsumme(); tt.nr = tt.nr === 1 ? 2 : 1; if (T.W.pruefsumme() === s0) f.push('V11 Nummer des Tonträgers nicht in der Prüfsumme');
    T.W.pruefsumme(); const s1 = T.W.pruefsumme(); kr.sorte = kr.sorte === 1 ? 2 : 1; if (T.W.pruefsumme() === s1) f.push('V11 Sorte des Krams nicht in der Prüfsumme'); });
  fall('V13 Sammlung zählt nur, was in die Tasche kommt', () => { let dd = 0, S = null; for (let x = 33; x < 400 && !S; x++) { const M = FU.sperrmuell(SAAT, x, FD.tonnen); for (const h of M) { const I = FU.inhalt(SAAT, x, sperrDing(h, x)); if (I.stuecke.length >= 2 && I.stuecke[I.stuecke.length - 1].art === 'tontraeger') { S = FD.tonnen.find(t => t.haus === h); dd = x; break; } } }
    if (!S) return f.push('V13 Fall leer'); const T = welt({ regeln: { tasche_max: 1 } }); bis(T.W, dd, 7); an(T.W, SP(S)[0], SP(S)[1]); T.k.wuehle('S' + S.haus + '_' + dd); if (T.k.sammlung.size) f.push('V13 Sammlung ' + T.k.sammlung.size + ' – der Tonträger liegt noch im Sperrmüll'); });
  fall('V15 Verkauf überspringt, was der Topf nicht zahlen kann', () => { const T = welt(); bis(T.W, d, 9); const KK = K.slice(5, 12).map(t => [t, WERT(FU.inhalt(SAAT, d, t).stuecke[0])]).sort((a, b) => b[1] - a[1]);
    const teuer = KK[0], billig = KK.find(x => ankauf(x[1]) < ankauf(teuer[1])); if (!billig) return f.push('V15 Fall leer'); for (const [t] of [teuer, billig]) { an(T.W, t.x, t.y); T.k.wuehle(); }
    vor(T.W, TR); const pid = T.w.pool.id, p = st(T.g, pid); if (p > 0) T.g.vernichte(pid, p, 'entwickler'); T.g.schoepfe(pid, ankauf(billig[1]), 's', 'entwickler'); const b0 = bar(T.g).s, r = T.k.verkaufe(TR.id);
    if (!r || !r.ok || r.n !== 1 || bar(T.g).s - b0 !== ankauf(billig[1]) || T.k.tasche.length !== 1 || WERT(T.k.tasche[0]) !== teuer[1]) f.push('V15 ' + JSON.stringify(r) + ', Tasche ' + JSON.stringify(T.k.tasche.map(WERT))); });
  fall('V14 das nächste Ding, nicht der Sperrmüll zuerst', () => { let fund = null; for (let x = 33; x < 300 && !fund; x++) { const M = new Set(FU.sperrmuell(SAAT, x, FD.tonnen)); for (const a of FD.tonnen) { if (!M.has(a.haus)) continue; const c = FD.tonnen.find(b => b !== a && !M.has(b.haus) && Math.hypot(a.x - b.x, a.y - b.y) > 4 && Math.hypot(a.x - b.x, a.y - b.y) < 5.2); if (c) { fund = [a, c, x]; break; } } }
    if (!fund) return f.push('V14 Fall leer'); const [a, c, x] = fund, T = welt({ regeln: { wuehl_m: 3 } }); bis(T.W, x, 7); const L = Math.hypot(c.x - a.x, c.y - a.y); an(T.W, a.x + (c.x - a.x) / L * (L / 2 + 0.3), a.y + (c.y - a.y) / L * (L / 2 + 0.3));
    if (Math.hypot(T.W.spieler.x - a.x, T.W.spieler.y - a.y) > 3) f.push('V14 Fall: Sperrmüll außer Reichweite'); const r = T.k.wuehle(); if (!r || !r.ok || r.ding !== c.id) f.push('V14 ' + JSON.stringify(r) + ' statt ' + c.id + ' (Sperrmüll an ' + a.id + ' weiter weg)'); });
  fall('V18 ohne Welt kein Absturz', () => { const g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: kopie(WD), tabellen: TAB, geld: g }), k = new FU.Fund({ wirtschaft: w, geld: g, daten: kopie(FD), laeden: WD }); const r = k.wuehle(); if (!r || r.ok) f.push('V18 ' + JSON.stringify(r)); });
  pruef('F9 Befunde des zweiten Prüfers', !f.length, Object.entries(F9).map(([n, ok]) => (ok ? '✔ ' : '✗ ') + n).join(' · ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/fund-ausgangswert-f9.txt'), 'Ausgangswert F9 am Kern ' + path.relative(ROOT, KERN) + ' (Lauf 9, ' + new Date().toISOString() + '):\n' + Object.entries(F9).map(([n, ok]) => (ok ? '  grün ' : '  ROT  ') + n).join('\n') + '\n' + f.join('\n') + '\n');
}

// ---------- F1 Geld stimmt: zwei Welten mit und ohne Fund über einen Monatswechsel – jeder Topf außer Bargeld und Topf der Bewohner nach jedem Spieltag gleich (LA6) ----------
let langlauf = '';
{
  const f = [], TAGE = 34, TR = TROEDEL[0];
  const lauf = mit => { const T = welt({ saat: 5 }), tage = [], je = { geld: 0, verkauf: 0, stuecke: 0, ton: 0, dinge: 0 };
    // feste Runde je Tag: die 40 Tonnen nächst dem Trödler, 2 Container, der Sperrmüll in 400 m; um 17 Uhr beim Trödler alles verkaufen (sonntags nicht)
    const ort = TR.tuer, nah = FD.tonnen.slice().sort((a, b) => Math.hypot(a.x - ort[0], a.y - ort[1]) - Math.hypot(b.x - ort[0], b.y - ort[1])).slice(0, 40), con = FD.container.slice(0, 2);
    for (let d = 0; d < TAGE; d++) {
      bis(T.W, d, 10);
      if (mit) { const sp = T.k.dinge().filter(x => x.art === 'sperrmuell' && Math.hypot(x.x - ort[0], x.y - ort[1]) < 400);
        for (const x of [...sp, ...nah, ...con]) { an(T.W, x.x, x.y); const b0 = bar(T.g), r = T.k.wuehle(x.id); if (r && r.ok) { je.dinge++; je.geld += bar(T.g).s - b0.s; je.stuecke += r.stuecke.length; je.ton += r.stuecke.filter(s => s.art === 'tontraeger').length; } } } else minuten(T.W, 3);
      bis(T.W, d, 17); if (mit && d % 7 !== 6) { vor(T.W, T.w.laeden.get(TR.id)); const b0 = bar(T.g), r = T.k.verkaufe(TR.id); if (r && r.ok) je.verkauf += bar(T.g).s - b0.s; }
      bis(T.W, d + 1, 0); merke(T, 'F1 ' + (mit ? 'mit' : 'ohne') + ' Tag ' + d); const m = new Map(); for (const [id, t] of T.g.t) m.set(id, t.s + t.w); tage.push(m);
    }
    return { T, tage, je, pid: T.w.pool.id }; };
  const o = lauf(false), m = lauf(true), ende = TAGE - 1; let abw = 0, erste = '';
  for (let d = 0; d < TAGE; d++) for (const [id, v] of o.tage[d]) { if (id === 'sp:bar' || id === o.pid) continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!erste) erste = 'nach Tag ' + d + ' ' + id + ': ' + v2 + ' statt ' + v + ' Pf'; } }
  if (o.tage[0].size < 1000) f.push('Fall leer: nur ' + o.tage[0].size + ' Töpfe');
  if (abw) f.push(abw + ' Topf-Stände weichen ab (erste: ' + erste + ') – der Fund verändert die Stadt');
  if (!(m.je.geld > 0) || !(m.je.verkauf > 0) || !(m.je.ton > 0)) f.push('Fall leer: ' + JSON.stringify(m.je));
  const plus = m.tage[ende].get('sp:bar') - o.tage[ende].get('sp:bar'); if (plus !== m.je.geld + m.je.verkauf) f.push('Bargeld des Spielers +' + plus + ' statt +' + (m.je.geld + m.je.verkauf));
  // der Topf der Bewohner wird von der Wirtschaft laufend gefüllt und geleert (wirtschaft.js _zu/_ab) – seine Tagesbilanz ist kein Maß; jede einzelne Buchung prüfen F3 und F5
  langlauf = TAGE + ' Tage mit und ohne Fund: jeder der ' + o.tage[0].size + ' Töpfe außer Bargeld und Topf der Bewohner an jedem Tag gleich; je Tag im Mittel ' + (m.je.dinge / TAGE).toFixed(1) + ' Dinge durchwühlt, ' + (m.je.stuecke / TAGE).toFixed(1) + ' Stücke (' + m.je.ton + ' Tonträger in ' + TAGE + ' Tagen), Kleingeld ' + (m.je.geld / TAGE / 100).toFixed(2) + ' DM, Verkauf ' + (m.je.verkauf / TAGE / 100).toFixed(2) + ' DM';
  for (const x of f) geldFehler.push(x);
}
pruef('F1 Geld stimmt', !geldFehler.length, (geldFehler.length ? 'FEHLER ' + geldFehler.slice(0, ZEIG).join(' · ') + ' · ' : 'geld.pruefe(), wirtschaft.pruefe() und fund.pruefe() nach jedem Fall 0; ') + langlauf);

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-fund-mutationen.cjs'))) {
  const MU = require('./k3-fund-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fund-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-fund-mutationen.cjs):'); let rot = 0; const R = [];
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
    fs.writeFileSync(path.join(ROOT, 'art/karte3/fund-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
