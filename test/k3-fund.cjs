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
const PRUEF = ['F1 Geld stimmt', 'F2 Orte und Inhalt', 'F3 Durchwühlen', 'F4 Leer und neu', 'F5 Verkaufen', 'F6 Sammlung', 'F7 Gleichlauf', 'F8 Ereignisse'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { wuehl_m: 1.5, tasche_max: 8, nah_m: 8, troedel: 'troedel',
  tonne: { kram: 0.06, ton: 0.01, ton_mix: 0.03, geld: 0.02 }, container: { kram: 0.12, ton: 0.01, ton_mix: 0.03, geld: 0.04 },
  sperr_p: 0.01, sperr_tage: 2, sperr_n: [0.50, 0.35, 0.15], sperr_ton: 0.25, sperr_ton_mix: 0.50,
  kram_dm: [2, 40], kram_mittel_dm: 2 + 38 / 4, faktor: { arm: 0.6, einfach: 0.9, wohlhabend: 1.4 },
  ton: { kassette: [0.50, 300], platte: [0.30, 1000], cd: [0.20, 800] }, ton_nr: 40, geld_dm: [2, 10], ankauf: 1 / 3, ankauf_rund_pf: 10,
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
  const zs = { gewahrsam: false, unterwegs: false }; let k = null;
  if (o.mitKern !== false) { k = new FU.Fund({ wirtschaft: w, geld: g, betriebe: b, daten: kopie(FD), laeden: wd, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, saat: o.saat ?? 1, regeln: o.regeln });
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
const vor = (W, l0, d = 1) => { const l = WD.laeden.find(x => x.id === l0.id) || l0, t = l.tuer || [l.x, l.y], dx = t[0] - l.x, dy = t[1] - l.y, n = Math.hypot(dx, dy) || 1, u = l.tuer ? [dx / n, dy / n] : [1, 0]; an(W, t[0] + u[0] * d, t[1] + u[1] * d); };
const erwarte = (f, name, r, soll) => { if (soll === true ? !(r && r.ok) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };
const SAAT = 1;
// Sperrmüll, der an Tag d steht (Start d oder d − 1) – aus der reinen Funktion des Kerns, gegen die die Welt geprüft wird
const sperrHaus = (saat, d) => new Set([...FU.sperrmuell(saat, d, FD.tonnen), ...FU.sperrmuell(saat, d - 1, FD.tonnen)]);
// Tonnen, an deren Tür an Tag d kein Sperrmüll steht und deren Inhalt an Tag d diese Art hat
const tonnenMit = (saat, d, art) => { const S = sperrHaus(saat, d); return FD.tonnen.filter(t => !S.has(t.haus) && (() => { const I = FU.inhalt(saat, d, t); return art === 'nichts' ? !I.stuecke.length && !I.pf : art === 'geld' ? I.pf > 0 : I.stuecke.some(s => s.art === art); })()); };
const WERT = s => (s && Number.isInteger(s.wert_pf)) ? s.wert_pf : NaN;
const ankauf = w => Math.floor(w * SOLL.ankauf / SOLL.ankauf_rund_pf) * SOLL.ankauf_rund_pf;

// ---------- F2 Orte und Inhalt ----------
{
  const f = [], beleg = [];
  // Orte aus den Daten: je bewohntes Haus eine Tonne an der Haustür des Gehwegnetzes; Container an den Arten; nichts doppelt
  const wohn = WD.haeuser.filter(h => h.b > 0), T = welt(); minuten(T.W, 2);
  const D0 = T.k.dinge(), ton = D0.filter(d => d.art === 'tonne'), con = D0.filter(d => d.art === 'container'), spe = D0.filter(d => d.art === 'sperrmuell');
  if (ton.length !== wohn.length) f.push('Tonnen ' + ton.length + ' statt ' + wohn.length + ' bewohnte Häuser');
  if (con.length !== WD.laeden.filter(l => SOLL.container_arten.includes(l.art)).length) f.push('Container ' + con.length + ' statt ' + WD.laeden.filter(l => SOLL.container_arten.includes(l.art)).length);
  if (new Set(D0.map(d => d.id)).size !== D0.length) f.push('Dinge mit gleicher Kennung');
  { let ab = 0; for (const t of ton) { const i = GW.tueren[t.haus], p = i == null ? null : GW.punkte[i]; if (!p || Math.hypot(p[0] - t.x, p[1] - t.y) > 0.11) ab++; } if (ab) f.push(ab + ' Tonnen nicht an der Haustür'); }
  // Inhalt: fest, hängt an Saat und Tag
  { const t = FD.tonnen[17]; if (JSON.stringify(FU.inhalt(5, 3, t)) !== JSON.stringify(FU.inhalt(5, 3, t))) f.push('Inhalt nicht fest');
    // Art des Inhalts (nichts / Kram / Tonträger / Kleingeld) je Tonne: unabhängig gezogen gleich in rund 83 % (0,91² + 0,06² + …), hängt sie nicht an Saat oder Tag, in 100 % (Lauf 9, Gegenprobe)
    const art = I => I.pf ? 'g' : I.stuecke.length ? I.stuecke[0].art[0] : '-'; let gs = 0, gt = 0;
    for (let d = 0; d < 20; d++) for (const x of FD.tonnen) { const a = art(FU.inhalt(5, d, x)); if (a === art(FU.inhalt(6, d, x))) gs++; if (a === art(FU.inhalt(5, d + 1, x))) gt++; }
    const N = 20 * FD.tonnen.length; if (gs > 0.9 * N) f.push('andere Saat: ' + (100 * gs / N).toFixed(1) + ' % gleiche Art'); if (gt > 0.9 * N) f.push('anderer Tag: ' + (100 * gt / N).toFixed(1) + ' % gleiche Art');
    // Sperrmüll hängt an Saat und Tag: zwei Saaten oder zwei Tage haben kaum dieselben Häuser
    { let gl = 0, glt = 0, n = 0; for (let d = 0; d < 20; d++) { const a = new Set(FU.sperrmuell(5, d, FD.tonnen)), b = FU.sperrmuell(6, d, FD.tonnen), c = FU.sperrmuell(5, d + 1, FD.tonnen); n += a.size; gl += b.filter(h => a.has(h)).length; glt += c.filter(h => a.has(h)).length; }
      if (!(n > 300)) f.push('Fall leer: Sperrmüll ' + n); else { if (gl > 0.2 * n) f.push('Sperrmüll andere Saat: ' + gl + ' von ' + n + ' gleich'); if (glt > 0.2 * n) f.push('Sperrmüll anderer Tag: ' + glt + ' von ' + n + ' gleich'); } } }
  // Anteile je Art im Band (Band kleiner als der kleinste Fehler, LA16)
  const zaehle = (liste, tage, saat) => { const z = { n: 0, kram: 0, ton: 0, geld: 0, nm: 0, ton_m: 0, kram_n: [0, 0, 0, 0], tonart: {}, nr: new Set(), geld_dm: {}, wert: { arm: [], einfach: [], wohlhabend: [] } };
    for (let d = 0; d < tage; d++) for (const x of liste) { const I = FU.inhalt(saat, d, x), mix = x.mix === 1; mix ? z.nm++ : z.n++;
      const kr = I.stuecke.filter(s => s.art === 'kram'), tt = I.stuecke.filter(s => s.art === 'tontraeger');
      if (kr.length) z.kram++; z.kram_n[Math.min(3, kr.length)]++; if (tt.length) mix ? z.ton_m++ : z.ton++; if (I.pf > 0) { z.geld++; z.geld_dm[I.pf / 100] = (z.geld_dm[I.pf / 100] || 0) + 1; }
      for (const s of kr) z.wert[x.s].push(WERT(s) / 100); for (const s of tt) { z.tonart[s.sorte + ':' + s.wert_pf] = (z.tonart[s.sorte + ':' + s.wert_pf] || 0) + 1; z.nr.add(s.nr); } }
    return z; };
  const band = (name, ist, soll, b) => { if (!(Math.abs(ist - soll) <= b)) f.push(name + ' ' + (100 * ist).toFixed(2) + ' % statt ' + (100 * soll).toFixed(2) + ' % (±' + (100 * b).toFixed(2) + ')'); };
  { const z = zaehle(FD.tonnen, 200, 7), alle = z.n + z.nm;
    band('Tonne Kram', z.kram / alle, SOLL.tonne.kram, 0.003); band('Tonne Kleingeld', z.geld / alle, SOLL.tonne.geld, 0.002); band('Tonne Tonträger ohne Mixtape', z.ton / z.n, SOLL.tonne.ton, 0.002); band('Tonne Tonträger nahe Mixtape', z.ton_m / z.nm, SOLL.tonne.ton_mix, 0.004);
    if (z.kram_n[2] || z.kram_n[3]) f.push('Tonne mit mehr als einem Stück Kram');
    // Kleingeld 2–10 DM in ganzen Mark, gleich verteilt
    const dms = Object.keys(z.geld_dm).map(Number).sort((a, b) => a - b); if (dms[0] !== SOLL.geld_dm[0] || dms[dms.length - 1] !== SOLL.geld_dm[1] || dms.some(v => !Number.isInteger(v)) || dms.length !== SOLL.geld_dm[1] - SOLL.geld_dm[0] + 1) f.push('Kleingeld-Werte ' + dms.join(','));
    else for (const v of dms) band('Kleingeld ' + v + ' DM', z.geld_dm[v] / z.geld, 1 / dms.length, 0.02);
    // Tonträger: Kassette 50 % (3 DM), Platte 30 % (10 DM), CD 20 % (8 DM); Nummern 1–40
    const tsum = Object.values(z.tonart).reduce((a, b) => a + b, 0); for (const [s, [p, w]] of Object.entries(SOLL.ton)) band('Tonträger ' + s, (z.tonart[s + ':' + w] || 0) / tsum, p, 0.025);
    if (Object.keys(z.tonart).some(k => !SOLL.ton[k.split(':')[0]] || SOLL.ton[k.split(':')[0]][1] !== +k.split(':')[1])) f.push('Tonträger mit falscher Sorte oder Wert: ' + Object.keys(z.tonart).join(','));
    if (z.nr.size !== SOLL.ton_nr || [...z.nr].some(n => !Number.isInteger(n) || n < 1 || n > SOLL.ton_nr)) f.push('Tonträger-Nummern ' + z.nr.size + ' (' + Math.min(...z.nr) + '–' + Math.max(...z.nr) + ') statt 1–' + SOLL.ton_nr);
    // Wert des Krams: 2–40 DM × Schicht; Mittel 11,50 DM × Faktor (±4 %); Reihenfolge arm < einfach < wohlhabend
    for (const s of ['arm', 'einfach', 'wohlhabend']) { const L = z.wert[s], fk = SOLL.faktor[s]; if (L.length < 300) { f.push('Fall leer: ' + L.length + ' Stücke Kram aus ' + s); continue; }
      const m = L.reduce((a, b) => a + b, 0) / L.length, lo = Math.min(...L), hi = Math.max(...L);
      if (L.some(v => !Number.isInteger(v * 100) || v * 100 % 100 !== 0)) f.push(s + ': Wert nicht in ganzen Mark');
      if (lo < Math.max(1, Math.round(SOLL.kram_dm[0] * fk)) || hi > Math.round(SOLL.kram_dm[1] * fk)) f.push(s + ': Wert ' + lo + '–' + hi + ' DM statt ' + Math.max(1, Math.round(SOLL.kram_dm[0] * fk)) + '–' + Math.round(SOLL.kram_dm[1] * fk));
      if (Math.abs(m / (SOLL.kram_mittel_dm * fk) - 1) > 0.04) f.push(s + ': Mittel ' + m.toFixed(2) + ' DM statt ' + (SOLL.kram_mittel_dm * fk).toFixed(2));
      beleg.push(s + ' Kram im Mittel ' + m.toFixed(2) + ' DM (' + L.length + ')'); }
    beleg.push('Tonnen 200 Tage: Kram ' + (100 * z.kram / alle).toFixed(2) + ' %, Kleingeld ' + (100 * z.geld / alle).toFixed(2) + ' %, Tonträger ' + (100 * z.ton / z.n).toFixed(2) + ' / nahe Mixtape ' + (100 * z.ton_m / z.nm).toFixed(2) + ' %'); }
  { const z = zaehle(FD.container, 3000, 7), alle = z.n + z.nm;
    band('Container Kram', z.kram / alle, SOLL.container.kram, 0.008); band('Container Kleingeld', z.geld / alle, SOLL.container.geld, 0.005);
    if (z.n) band('Container Tonträger ohne Mixtape', z.ton / z.n, SOLL.container.ton, 0.003); if (z.nm) band('Container Tonträger nahe Mixtape', z.ton_m / z.nm, SOLL.container.ton_mix, 0.012);
    if (!z.n) f.push('Fall leer: kein Container ohne Mixtape-Nähe'); beleg.push('Container ' + (100 * z.kram / alle).toFixed(1) + ' % Kram, ' + (100 * z.geld / alle).toFixed(1) + ' % Kleingeld'); }
  // Sperrmüll: 1 % der Wohnhäuser je Tag; 1–3 Stück Kram (50/35/15), Tonträger 25 % (nahe Mixtape 50 %), kein Kleingeld
  { let n = 0, s = 0; const S = []; for (let d = 0; d < 300; d++) { const M = FU.sperrmuell(7, d, FD.tonnen); n += FD.tonnen.length; s += M.length; if (d < 150) for (const h of M) S.push([d, FD.tonnen.find(t => t.haus === h)]); }
    band('Sperrmüll je Tag', s / n, SOLL.sperr_p, 0.0008);
    const kn = [0, 0, 0, 0], tn = [0, 0], tm = [0, 0]; let geld = 0;
    for (const [d, t] of S) { const I = FU.inhalt(7, d, { id: 'S' + t.haus + '_' + d, art: 'sperrmuell', haus: t.haus, s: t.s, mix: t.mix, x: t.x, y: t.y }), kr = I.stuecke.filter(q => q.art === 'kram').length, tt = I.stuecke.filter(q => q.art === 'tontraeger').length;
      kn[Math.min(3, kr)]++; (t.mix ? tm : tn)[tt ? 1 : 0]++; if (I.pf) geld++; if (tt > 1) f.push('Sperrmüll mit ' + tt + ' Tonträgern'); }
    if (kn[0]) f.push(kn[0] + ' Sperrmüll ohne Kram');
    const ns = kn[1] + kn[2] + kn[3]; for (let i = 0; i < 3; i++) band('Sperrmüll ' + (i + 1) + ' Stück', kn[i + 1] / ns, SOLL.sperr_n[i], 0.025);
    band('Sperrmüll Tonträger', tn[1] / (tn[0] + tn[1]), SOLL.sperr_ton, 0.025); if (tm[0] + tm[1] < 200) f.push('Fall leer: ' + (tm[0] + tm[1]) + ' Sperrmüll nahe Mixtape'); else band('Sperrmüll Tonträger nahe Mixtape', tm[1] / (tm[0] + tm[1]), SOLL.sperr_ton_mix, 0.06);
    if (geld) f.push(geld + ' Sperrmüll mit Kleingeld');
    beleg.push('Sperrmüll ' + (100 * s / n).toFixed(3) + ' % je Tag; Stücke ' + kn.slice(1).join('/') + '; Tonträger ' + (100 * tn[1] / (tn[0] + tn[1])).toFixed(1) + ' %'); }
  // in der Welt: Sperrmüll steht genau am Starttag und am Tag danach – auch am Spielstart (Tag 0: der Sperrmüll vom Vortag steht schon da) und an einem anderen Starttag
  { for (const [start, d] of [[0, 0], [0, 4], [3 * TAG + 12 * 3600, 3], [3 * TAG + 12 * 3600, 5]]) { const T2 = welt({ saat: SAAT, start }); bis(T2.W, d, 13); minuten(T2.W, 1);
      const ist = new Set(T2.k.dinge().filter(x => x.art === 'sperrmuell').map(x => x.haus)), soll = sperrHaus(SAAT, d);
      if (ist.size !== soll.size || [...soll].some(h => !ist.has(h))) f.push('Start ' + start / 3600 + ' h, Tag ' + d + ': Sperrmüll ' + ist.size + ' statt ' + soll.size);
      if (!FU.sperrmuell(SAAT, d - 1, FD.tonnen).length || !FU.sperrmuell(SAAT, d, FD.tonnen).length) f.push('Fall leer: kein Sperrmüll an Tag ' + d + ' oder davor'); }
    // genau zwei Tage: am dritten Tag ist der Sperrmüll eines Tags weg
    { const T3 = welt({ saat: SAAT }); bis(T3.W, 7, 13); const ist = new Set(T3.k.dinge().filter(x => x.art === 'sperrmuell').map(x => x.id)); const alt = FU.sperrmuell(SAAT, 5, FD.tonnen).filter(h => !sperrHaus(SAAT, 7).has(h));
      if (!alt.length) f.push('Fall leer: Sperrmüll von Tag 5'); if (alt.some(h => ist.has('S' + h + '_5'))) f.push('Sperrmüll von Tag 5 steht an Tag 7 noch'); }
    beleg.push('Sperrmüll in der Welt = Starttag und Tag danach (Spielstart, anderer Starttag), am dritten Tag weg'); }
  merke(T, 'F2');
  pruef('F2 Orte und Inhalt', !f.length, ton.length + ' Tonnen, ' + con.length + ' Container, ' + spe.length + ' Sperrmüll an Tag 0; ' + beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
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
  { const d = 4, T = welt({ regeln: { tasche_max: 1 } }), TR = TROEDEL[0]; bis(T.W, d, 9);
    const S = FU.sperrmuell(SAAT, d, FD.tonnen).map(h => FD.tonnen.find(t => t.haus === h)).find(t => FU.inhalt(SAAT, d, { id: 'S' + t.haus + '_' + d, art: 'sperrmuell', haus: t.haus, s: t.s, mix: t.mix, x: t.x, y: t.y }).stuecke.length >= 2);
    if (!S || !TR) f.push('Fall leer: Sperrmüll mit 2 Stücken');
    else { const sid = 'S' + S.haus + '_' + d, I = FU.inhalt(SAAT, d, { id: sid, art: 'sperrmuell', haus: S.haus, s: S.s, mix: S.mix, x: S.x, y: S.y }); an(T.W, S.x, S.y); const r1 = T.k.wuehle();
      if (!r1 || !r1.ok || r1.ding !== sid || T.k.tasche.length !== 1 || WERT(T.k.tasche[0]) !== WERT(I.stuecke[0]) || T.k.tasche[0].art !== I.stuecke[0].art) f.push('Sperrmüll zuerst, erstes Stück: ' + JSON.stringify(r1) + ' statt ' + sid + ' mit ' + JSON.stringify(I.stuecke[0]));
      erwarte(f, 'Tasche 1 voll', T.k.wuehle(), 'tasche_voll');
      const L = T.w.laeden.get(TR.id); vor(T.W, L); T.k.verkaufe(TR.id); an(T.W, S.x, S.y); const r2 = T.k.wuehle(); if (!r2 || !r2.ok || r2.ding !== sid || WERT(T.k.tasche[0]) !== WERT(I.stuecke[1])) f.push('zweites Stück: ' + JSON.stringify(r2) + ' statt Wert ' + WERT(I.stuecke[1]));
      for (let i = 2; i < I.stuecke.length; i++) { vor(T.W, L); T.k.verkaufe(TR.id); an(T.W, S.x, S.y); T.k.wuehle(); }
      vor(T.W, L); T.k.verkaufe(TR.id); an(T.W, S.x, S.y); const r3 = T.k.wuehle(); if (!r3 || !r3.ok || r3.ding !== 'T' + S.haus) f.push('nach dem leeren Sperrmüll die Tonne: ' + JSON.stringify(r3)); beleg.push('Sperrmüll ' + sid + ' mit ' + I.stuecke.length + ' Stücken, Griff für Griff; danach die Tonne derselben Tür'); }
    merke(T, 'F3 d'); }
  pruef('F3 Durchwühlen', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- F4 Leer und neu ----------
{
  const f = [], beleg = [];
  // Tonne an Tag d leer bis Mitternacht, am nächsten Tag mit dem Inhalt des neuen Tags – auch über Mitternacht und nach einem Zeitsprung über Tage
  { const T = welt(), d = 5, both = FD.tonnen.filter(t => FU.inhalt(SAAT, d, t).stuecke.length && FU.inhalt(SAAT, d + 1, t).stuecke.length && FU.inhalt(SAAT, d + 6, t).stuecke.length && ![d, d + 1, d + 6].some(x => sperrHaus(SAAT, x).has(t.haus)));
    if (both.length < 2) f.push('Fall leer: ' + both.length + ' Tonnen mit Kram an Tag d, d+1 und d+6');
    else { const t = both[0]; bis(T.W, d, 23, 58); an(T.W, t.x, t.y); const r0 = T.k.wuehle(); if (!r0 || !r0.ok) f.push('Tag d: ' + JSON.stringify(r0));
      minuten(T.W, 1); erwarte(f, '23:59 noch leer', T.k.wuehle(), 'leer');
      minuten(T.W, 2); const n0 = T.k.tasche.length, r1 = T.k.wuehle(); if (!r1 || !r1.ok || T.k.tasche.length !== n0 + 1 || WERT(T.k.tasche[n0]) !== WERT(FU.inhalt(SAAT, d + 1, t).stuecke[0])) f.push('nach Mitternacht: ' + JSON.stringify(r1) + ' statt Inhalt von Tag d+1');
      T.W.uhr.t += 5 * TAG; T.W.laufe(60); const n1 = T.k.tasche.length, r2 = T.k.wuehle(); if (!r2 || !r2.ok || T.k.tasche.length !== n1 + 1 || WERT(T.k.tasche[n1]) !== WERT(FU.inhalt(SAAT, d + 6, t).stuecke[0])) f.push('nach 5 Tagen Sprung: ' + JSON.stringify(r2) + ' statt Inhalt von Tag d+6');
      erwarte(f, 'nach dem Sprung zweimal', T.k.wuehle(), 'leer');
      // Sprung ohne Schritt danach (die Uhr springt, dann gleich „Durchwühlen“): schon der neue Tag
      { const T4 = welt(); bis(T4.W, d, 10); T4.W.uhr.t += TAG; an(T4.W, t.x, t.y); const r4 = T4.k.wuehle(); if (!r4 || !r4.ok || !T4.k.tasche.length || WERT(T4.k.tasche[0]) !== WERT(FU.inhalt(SAAT, d + 1, t).stuecke[0])) f.push('Sprung ohne Schritt: ' + JSON.stringify(r4) + ' statt Inhalt von Tag d+1'); } beleg.push(t.id + ': leer bis 23:59, neu um 0:01, nach einem Sprung über 5 Tage der Inhalt des Tags'); }
    // eine Tonne, die an Tag d nicht angefasst wird, gibt an Tag d+1 nur den Inhalt von d+1 (nichts stapelt sich)
    const z = FD.tonnen.filter(t => FU.inhalt(SAAT, d, t).stuecke.length && !FU.inhalt(SAAT, d + 1, t).stuecke.length && !FU.inhalt(SAAT, d + 1, t).pf && ![d, d + 1].some(x => sperrHaus(SAAT, x).has(t.haus)));
    const T2 = welt(); bis(T2.W, d + 1, 10); if (!z.length) f.push('Fall leer: Tonne voll an d, leer an d+1'); else { an(T2.W, z[0].x, z[0].y); const r = T2.k.wuehle(); if (!r || !r.ok || r.stuecke.length) f.push('Inhalt vom Vortag gestapelt: ' + JSON.stringify(r)); }
    merke(T, 'F4 a'); }
  // Sperrmüll: leer bleibt leer am Tag danach; am dritten Tag ist er weg (die Tonne derselben Tür bleibt)
  { const d = 6, T = welt(), M = FU.sperrmuell(SAAT, d, FD.tonnen).map(h => FD.tonnen.find(t => t.haus === h)).filter(t => !FU.sperrmuell(SAAT, d + 1, FD.tonnen).includes(t.haus) && !FU.sperrmuell(SAAT, d + 2, FD.tonnen).includes(t.haus) && !FU.sperrmuell(SAAT, d - 1, FD.tonnen).includes(t.haus) && !FU.sperrmuell(SAAT, d + 1, FD.tonnen).includes(t.haus));
    if (M.length < 2) f.push('Fall leer: Sperrmüll an Tag ' + d);
    else { const s = M[0], sid = 'S' + s.haus + '_' + d; bis(T.W, d, 10); an(T.W, s.x, s.y); const r = T.k.wuehle(); if (!r || !r.ok || r.ding !== sid) f.push('Sperrmüll Tag d: ' + JSON.stringify(r));
      // die Tonne derselben Tür ist ein eigenes Ding: einmal durchwühlen, dann steht nur noch der leere Sperrmüll da
      T.k.wuehle(); bis(T.W, d + 1, 10); const D1 = T.k.dinge().filter(x => x.id === sid); if (D1.length !== 1) f.push('Tag d+1: Sperrmüll ' + D1.length + '-mal da statt einmal');
      const r1 = T.k.wuehle(sid); if (r1 && r1.ok) f.push('Tag d+1: leerer Sperrmüll gibt wieder etwas: ' + JSON.stringify(r1)); else erwarte(f, 'Tag d+1 leer', r1, 'leer');
      bis(T.W, d + 2, 10); if (T.k.dinge().some(x => x.id === sid)) f.push('Tag d+2: Sperrmüll steht noch');
      const s2 = M[1], sid2 = 'S' + s2.haus + '_' + d; bis(T.W, d + 2, 11); an(T.W, s2.x, s2.y); const r2 = T.k.wuehle(sid2); erwarte(f, 'Tag d+2 nicht durchwühlter Sperrmüll ist weg', r2, 'nichts_hier');
      beleg.push(sid + ' leer am Tag danach, weg am dritten Tag'); }
    // Sperrmüll vom Vortag, nicht angefasst: am Tag danach mit vollem Inhalt
    const T3 = welt(), s3 = M[1]; if (s3) { const sid3 = 'S' + s3.haus + '_' + d, I = FU.inhalt(SAAT, d, { id: sid3, art: 'sperrmuell', haus: s3.haus, s: s3.s, mix: s3.mix, x: s3.x, y: s3.y }); bis(T3.W, d + 1, 15); an(T3.W, s3.x, s3.y); const r = T3.k.wuehle(sid3);
      if (!r || !r.ok || r.stuecke.length !== Math.min(SOLL.tasche_max, I.stuecke.length)) f.push('Sperrmüll vom Vortag: ' + JSON.stringify(r) + ' statt ' + I.stuecke.length + ' Stücke'); }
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
    an(T1.W, N[0].x, N[0].y); T1.k.wuehle(); T1.W.laufe(60); T2.W.laufe(60); if (T1.W.pruefsumme() === T2.W.pruefsumme()) f.push('Prüfsumme sieht die leere Tonne nicht');
    an(T2.W, N[0].x, N[0].y); T2.k.wuehle(); T1.W.laufe(60); T2.W.laufe(60); if (T1.W.pruefsumme() !== T2.W.pruefsumme()) f.push('gleiches Durchwühlen, verschiedene Prüfsumme');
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
