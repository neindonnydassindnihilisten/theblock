// THE BLOCK – Prüfung Kleinkram: Pfand, Straßenmusik, Tagelohn (Ausbau-Lauf 3 der Spur A, 28.11.2026; Bauzettel docs/plan/bauzettel-kleinkram-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/kleinkram-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in
// test/k3-kleinkram-mutationen.cjs. Werte, gegen die gemessen wird, stehen in der Tabelle SOLL dieses Tests (F66), nicht im Kern.
// Läuft auf denselben Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, daten/wirtschaft.json, geld-orte, npc-daten, oepnv-daten, tram-daten, Gehwege – F58).
// Eine Prüfung stürzt unter keinem verfälschten Kern ab (LA8): Geld wird am Bargeld gemessen, Ergebnisse von Aufrufen werden vor dem Lesen geprüft.
// Aufruf: node test/k3-kleinkram.cjs [--ohne-gegenproben]      intern: --kern <datei> | --npc <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js')), AR = require(path.join(ROOT, 'src/k3/arbeit.js'));
const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')), { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const N3 = require(arg('--npc') || path.join(ROOT, 'src/k3/npc.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), ND = lies('art/karte3/npc-daten.json'), OE = lies('art/karte3/oepnv-daten.json'), SB = lies('art/karte3/tram-daten.json'),
  BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/kleinkram.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['K1 Geld stimmt', 'K2 Flaschen entstehen', 'K3 Aufheben', 'K4 Abgeben', 'K5 Gitarre', 'K6 Straßenmusik', 'K7 Tagelohn', 'K8 Ereignisse und Leute', 'K9 Daten und Gleichlauf', 'K10 Befunde des zweiten Prüfers'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { pfand_pf: 25, neu: [0.50, 0.35, 0.15], liegen_max: 3, heb_m: 2.5, beutel_max: 20, nah_m: 8,
  pfand_arten: ['kiosk', 'spaeti', 'supermarkt', 'kaufhalle', 'discounter', 'getraenkemarkt', 'getraenke', 'tankstelle'], trink_arten: ['kiosk', 'spaeti', 'imbiss', 'currywurst', 'kneipe', 'hafenkneipe'],
  stellen_min: 150, pfandlaeden: 51, tagelohn_betriebe: 12, gitarre_pf: 8000, lied_s: 180, zuhoerer_m: 25, muenze_p: 0.10, muenzen: { 50: 0.60, 100: 0.30, 200: 0.10 }, musik_von: 8, musik_bis: 22, platz_m: 60, platz_lieder: 20, musik_weg_m: 5,
  tagelohn_pf: 3200, tagelohn_min: 240, fenster_min: 120, tagelohn_arten: ['lager', 'spedition', 'schrottplatz', 'bootswerft', 'baumarkt', 'fischhalle'], weg_m: 25, gesucht_ab: 1,
  arten: { job_pfand: { hoeren: 0, sehen: 8, g: { schauen: 20, ignorieren: 80 } }, job_musik: { hoeren: 25, sehen: 15, g: { gaffen: 25, schauen: 30, ignorieren: 45 } }, job_tagelohn: { hoeren: 0, sehen: 12, g: { schauen: 25, ignorieren: 75 } } },
  reichweite: { job_pfand: 8, job_musik: 25, job_tagelohn: 12 } };
const ZEIG = process.env.ALLE ? 99 : 8;
const pf = dm => Math.round(dm * 100);
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Kleinkram: Pfand, Straßenmusik, Tagelohn (test/k3-kleinkram.cjs) ===');
let KK; try { KK = require(KERN); if (!KK.Kleinkram || !KK.stellen || !KK.neu_flaschen) throw new Error('kein Kleinkram im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kleinkram-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Hilfen ----------
const kopie = o => JSON.parse(JSON.stringify(o));
const BEN = {}; for (const x of WD.benannte) if (x.arbeit) BEN[x.arbeit] = (BEN[x.arbeit] || 0) + 1;
const wahl = f => WD.laeden.filter(f).sort((a, b) => a.id < b.id ? -1 : 1);
const mitTuer = l => l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1;
const KIOSK = wahl(l => l.art === 'kiosk' && mitTuer(l)), TROEDEL = wahl(l => l.art === 'troedel' && mitTuer(l)), LAGER = wahl(l => l.art === 'lager' && mitTuer(l)), BANK = wahl(l => l.art === 'bank'), PFANDHAUS = wahl(l => l.art === 'pfandhaus'),
  IMBISS = wahl(l => l.art === 'imbiss' && mitTuer(l)), KNEIPE = wahl(l => l.art === 'kneipe' && mitTuer(l));
const HALTE = OE.linien.flatMap(l => l.halte).concat(SB.linien.flatMap(l => l.halte));
// eine Welt: Geld, Wirtschaft I, Betriebe, Arbeit, Kleinkram – jede mit eigener Kopie der Daten (F71); Schritte von 60 Spielsekunden (Tempo 1 800)
function welt(o = {}) {
  const wd = o.daten || kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? 0, tempo: o.tempo ?? 1800 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false, unterwegs: false, leute: 0, frage: null }; let k = null;
  const a = new AR.Arbeit({ wirtschaft: w, geld: g, betriebe: b, tabellen: TAB, daten: wd, sicht: ND.laeden, fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs }); W.melde_an('arbeit', 'folgen', a); a.verbinde(W);
  if (o.mitKern !== false) { k = new KK.Kleinkram({ wirtschaft: w, geld: g, betriebe: b, daten: wd, sicht: ND.laeden, stellen: KK.stellen({ oepnv: OE, tram: SB, laeden: wd.laeden, sicht: ND.laeden }), leute: (x, y, r) => { zs.frage = [x, y, r]; return zs.leute; }, arbeit: a,
    fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, wuerfel: K3.wuerfel, saat: o.saat ?? 1, gitarre: !!o.gitarre, regeln: o.regeln }); W.melde_an('kleinkram', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, b, a, k, ev, zs, wd };
}
const nul = o => Object.values(o).every(v => v === 0);
let geldFehler = [];
const merke = (T, wo) => { const p = [T.g.pruefe(), T.w.pruefe(), T.k ? T.k.pruefe() : {}]; if (!p.every(nul)) geldFehler.push(wo + ': ' + JSON.stringify(p)); };
const st = (g, id) => { const T = g.stand(id); return T ? T.s + T.w : 0; };
const bar = g => ({ s: g.stand('sp:bar').s, w: g.stand('sp:bar').w });
const bis = (W, tag, std = 0, min = 0) => { const z = tag * TAG + std * 3600 + min * 60; if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
const minuten = (W, n) => W.laufe(n * 60);
const an = (W, x, y) => { W.spieler = { x, y, blick: 0 }; };
// Spieler in d Metern vor der Tür (weg von der Ladenmitte – so ist die Tür der nächste Punkt des Ladens)
const vor = (W, l, d = 1) => { const t = l.tuer || [l.x, l.y], dx = t[0] - l.x, dy = t[1] - l.y, n = Math.hypot(dx, dy) || 1, u = l.tuer ? [dx / n, dy / n] : [1, 0]; an(W, t[0] + u[0] * d, t[1] + u[1] * d); };
const liegt = T => T.k.stellen.reduce((s, q) => s + q.n, 0);
// eine Stelle mit Flaschen, in deren Nähe (10 m) keine andere Stelle liegt – so hebt der Spieler nur dort auf
const einzeln = (T, min = 1) => T.k.stellen.filter(q => q.n >= min && !T.k.stellen.some(p => p !== q && Math.hypot(p.x - q.x, p.y - q.y) < 10)).sort((p, q) => p.id < q.id ? -1 : 1);
// ein Ort ohne Stelle in 30 m (für Musik und Wege)
const FREI = (() => { const S = KK.stellen({ oepnv: OE, tram: SB, laeden: WD.laeden, sicht: ND.laeden }); for (let x = 300; x < 2000; x += 37) for (let y = 300; y < 2000; y += 41) if (!S.some(q => Math.hypot(q.x - x, q.y - y) < 150)) return [x, y]; return null; })();
const letzte = (T, art) => T.ev.filter(e => e.art === art).slice(-1)[0];
const erwarte = (f, name, r, soll) => { if (soll === true ? !(r && r.ok) : (!r || r.ok || r.grund !== soll)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + (soll === true ? 'ok' : soll)); };

// ---------- K2 Flaschen entstehen ----------
{
  const f = [], S = KK.stellen({ oepnv: OE, tram: SB, laeden: WD.laeden, sicht: ND.laeden }), beleg = [];
  // Stellen aus den Daten: Haltestellen-Schilder (gleiche Schilder nur einmal) und Sichtpunkte der Läden, in denen getrunken wird
  const schilder = new Set(HALTE.map(h => Math.round(h.sx) + ',' + Math.round(h.sy))).size, trink = WD.laeden.filter(l => SOLL.trink_arten.includes(l.art));
  if (S.length !== schilder + trink.length || S.length < SOLL.stellen_min) f.push('Stellen: ' + S.length + ' statt ' + schilder + ' Schilder + ' + trink.length + ' Läden (mindestens ' + SOLL.stellen_min + ')');
  if (new Set(S.map(q => q.id)).size !== S.length) f.push('Stellen mit gleicher Kennung');
  for (const l of trink) { const q = S.find(p => p.id === l.id), P = ND.laeden[l.id]; if (!q || Math.hypot(q.x - P[0], q.y - P[1]) > 0.01) { f.push(l.id + ': Stelle nicht am Sichtpunkt des Ladens'); break; } }
  for (const h of HALTE) if (!S.some(q => Math.hypot(q.x - h.sx, q.y - h.sy) < 1.5)) { f.push(h.id + ': kein Schild als Stelle'); break; }
  if (S.some(q => WD.laeden.some(l => l.id === q.id && !SOLL.trink_arten.includes(l.art)))) f.push('Stelle an einem Laden, in dem nicht getrunken wird');
  // neue Flaschen je Stelle und Tag: 0 / 1 / 2 mit 50 / 35 / 15 % (fester Zufall aus Saat, Tag, Stelle) – 154 Stellen × 200 Tage
  { const z = [0, 0, 0]; let n = 0, falsch = 0; for (let d = 0; d < 200; d++) for (const q of S) { const v = KK.neu_flaschen(7, d, q.id); if (v === 0 || v === 1 || v === 2) z[v]++; else falsch++; n++; }
    const ant = z.map(v => v / n); if (falsch) f.push(falsch + ' Werte außerhalb 0–2'); for (let i = 0; i < 3; i++) if (Math.abs(ant[i] - SOLL.neu[i]) > 0.015) f.push('Anteil ' + i + ' Flaschen ' + (100 * ant[i]).toFixed(1) + ' % statt ' + 100 * SOLL.neu[i] + ' %');
    if (KK.neu_flaschen(7, 3, S[0].id) !== KK.neu_flaschen(7, 3, S[0].id)) f.push('nicht fest'); let gleich = 0; for (const q of S) if (KK.neu_flaschen(7, 3, q.id) === KK.neu_flaschen(8, 3, q.id)) gleich++; if (gleich === S.length) f.push('andere Saat, gleiche Flaschen');
    let gl2 = 0; for (const q of S) if (KK.neu_flaschen(7, 3, q.id) === KK.neu_flaschen(7, 4, q.id)) gl2++; if (gl2 === S.length) f.push('anderer Tag, gleiche Flaschen'); beleg.push(S.length + ' Stellen (' + schilder + ' Schilder, ' + trink.length + ' Läden); neu je Tag ' + ant.map(v => (100 * v).toFixed(1)).join(' / ') + ' %'); }
  // in der Welt: am Spielstart (Tag 0) liegt, was der feste Zufall für Tag 0 sagt; ohne Spieler nie mehr als 3; nach 10 Tagen stapelt sich nichts
  { const T = welt({ saat: 7 }); minuten(T.W, 2); let ab = 0; for (const q of T.k.stellen) if (q.n !== KK.neu_flaschen(7, 0, q.id)) ab++; if (ab) f.push('Tag 0: ' + ab + ' Stellen weichen vom festen Zufall ab'); if (!(liegt(T) > 50)) f.push('Fall leer: am Spielstart liegen ' + liegt(T) + ' Flaschen');
    bis(T.W, 1, 0, 2); let ab1 = 0; for (const q of T.k.stellen) if (q.n !== Math.min(SOLL.liegen_max, KK.neu_flaschen(7, 0, q.id) + KK.neu_flaschen(7, 1, q.id))) ab1++; if (ab1) f.push('Tag 1: ' + ab1 + ' Stellen weichen ab (alt + neu, höchstens ' + SOLL.liegen_max + ')');
    bis(T.W, 10, 0, 2); const mx = Math.max(...T.k.stellen.map(q => q.n)), voll = T.k.stellen.filter(q => q.n === SOLL.liegen_max).length; if (mx !== SOLL.liegen_max) f.push('nach 10 Tagen liegen höchstens ' + mx + ' statt ' + SOLL.liegen_max); if (voll < 0.9 * T.k.stellen.length) f.push('Fall leer: nach 10 Tagen nur ' + voll + ' volle Stellen');
    // Zeitsprung über 5 Tage: jeder Tag wird nachgeholt (wie 5 einzelne Tage)
    const T2 = welt({ saat: 7 }); minuten(T2.W, 2); T2.W.uhr.t += 5 * TAG; T2.W.laufe(120); const T3 = welt({ saat: 7 }); bis(T3.W, 5, 0, 4); if (JSON.stringify(T2.k.stellen.map(q => q.n)) !== JSON.stringify(T3.k.stellen.map(q => q.n))) f.push('Zeitsprung 5 Tage ≠ 5 einzelne Tage');
    beleg.push('Tag 0: ' + T.k.stellen.length + ' Stellen nach festem Zufall; nach 10 Tagen ' + voll + ' Stellen voll (3)'); merke(T, 'K2'); }
  pruef('K2 Flaschen entstehen', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K3 Aufheben ----------
{
  const f = [], beleg = [];
  { const T = welt({ saat: 3 }); bis(T.W, 3, 10); const E = einzeln(T, 2); if (E.length < 6) f.push('Fall leer: nur ' + E.length + ' einzelne Stellen mit 2 Flaschen');
    else { const q = E[0], n0 = q.n;
      an(T.W, q.x + SOLL.heb_m + 0.1, q.y); minuten(T.W, 2); if (T.k.beutel !== 0 || q.n !== n0) f.push('2,6 m: aufgehoben (' + T.k.beutel + ')');
      T.zs.unterwegs = true; an(T.W, q.x + 1, q.y); minuten(T.W, 2); if (T.k.beutel !== 0) f.push('im Wagen aufgehoben'); T.zs.unterwegs = false;
      T.zs.gewahrsam = true; minuten(T.W, 2); if (T.k.beutel !== 0) f.push('im Gewahrsam aufgehoben'); T.zs.gewahrsam = false; an(T.W, FREI[0], FREI[1]); minuten(T.W, 2);
      an(T.W, q.x + SOLL.heb_m - 0.1, q.y); minuten(T.W, 2); if (T.k.beutel !== n0 || q.n !== 0) f.push('2,4 m: ' + T.k.beutel + ' im Beutel, ' + q.n + ' liegen noch (statt ' + n0 + ' und 0)');
      const e = T.ev.filter(x => x.art === 'job_pfand'); if (e.length !== 1) f.push(e.length + '× job_pfand statt 1×');
      // dieselbe Stelle am selben Tag: leer; am nächsten Tag kommt Neues nach dem festen Zufall
      minuten(T.W, 5); if (T.k.beutel !== n0) f.push('leere Stelle gibt noch Flaschen'); beleg.push(q.id + ': 2,6 m nichts, 2,4 m ' + n0 + ' Flaschen'); }
    // Beutel: höchstens 20 – die 21. bleibt liegen
    let voll = false; for (const q of einzeln(T, 1)) { if (T.k.beutel >= SOLL.beutel_max) { voll = true; const n1 = q.n, e0 = T.ev.filter(x => x.art === 'job_pfand').length; an(T.W, q.x, q.y); minuten(T.W, 2); if (T.k.beutel !== SOLL.beutel_max || q.n !== n1) f.push('voller Beutel: ' + T.k.beutel + ' Flaschen, Stelle ' + q.n + ' statt ' + n1); if (T.ev.filter(x => x.art === 'job_pfand').length !== e0) f.push('voller Beutel: Ereignis „Flaschen aufheben“ ohne Flaschen (Lauf 5)'); break; }
      const b0 = T.k.beutel, n1 = q.n; an(T.W, q.x, q.y); minuten(T.W, 2); const soll = Math.min(SOLL.beutel_max, b0 + n1); if (T.k.beutel !== soll || q.n !== n1 - (soll - b0)) f.push(q.id + ': Beutel ' + T.k.beutel + ' statt ' + soll + ', liegen ' + q.n); }
    if (!voll) f.push('Fall leer: Beutel nie voll (' + T.k.beutel + ')'); else beleg.push('Beutel voll bei ' + SOLL.beutel_max); merke(T, 'K3'); }
  pruef('K3 Aufheben', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K4 Abgeben ----------
{
  const f = [], beleg = [], K = KIOSK[0], K2 = KIOSK[1];
  const sammle = (T, n) => { for (const q of einzeln(T, 1)) { if (T.k.beutel >= n) break; an(T.W, q.x, q.y); minuten(T.W, 2); } return T.k.beutel; };
  if (!K || !K2 || !BANK[0] || !PFANDHAUS[0]) f.push('Fall leer: Kiosk, Bank oder Pfandhaus fehlen');
  else { const T = welt({ saat: 3 }), L = T.w.laeden.get(K.id), auf = K.auf.werktag; bis(T.W, 3, 0, auf[0] - 30); vor(T.W, K);
    erwarte(f, 'ohne Flaschen', T.k.abgeben(K.id), 'keine_flaschen'); const n = sammle(T, 7); if (n < 5) f.push('Fall leer: nur ' + n + ' Flaschen gesammelt');
    // die Zeit vergeht fern jeder Stelle (der Kiosk ist selbst eine Stelle: wer davor wartet, hebt dort auf – Lauf 5, LA9)
    an(T.W, FREI[0], FREI[1]); bis(T.W, 3, 0, auf[0] - 1); vor(T.W, K); erwarte(f, '1 Minute vor dem Öffnen', T.k.abgeben(K.id), 'zu'); an(T.W, FREI[0], FREI[1]); bis(T.W, 3, 0, auf[0]);
    vor(T.W, K, SOLL.nah_m + 0.1); erwarte(f, '8,1 m vor der Tür', T.k.abgeben(K.id), 'zu_weit');
    an(T.W, FREI[0], FREI[1]); bis(T.W, 3, 10); vor(T.W, BANK[0]); erwarte(f, 'Bank', T.k.abgeben(BANK[0].id), 'kein_pfand'); vor(T.W, PFANDHAUS[0]); erwarte(f, 'Pfandhaus (Leihhaus)', T.k.abgeben(PFANDHAUS[0].id), 'kein_pfand'); erwarte(f, 'unbekannter Laden', T.k.abgeben('L999x'), 'nicht_moeglich');
    vor(T.W, K, 1); T.zs.gewahrsam = true; erwarte(f, 'im Gewahrsam', T.k.abgeben(K.id), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'im Wagen', T.k.abgeben(K.id), 'unterwegs'); T.zs.unterwegs = false;
    if (T.k.beutel !== n) f.push('nach lauter Ablehnungen fehlen Flaschen');
    vor(T.W, K, SOLL.nah_m - 0.1); const b0 = bar(T.g), k0 = st(T.g, L.kasse), p0 = st(T.g, T.w.pool.id), r = T.k.abgeben(K.id), b1 = bar(T.g);
    if (!r || !r.ok || r.flaschen !== n || b1.s - b0.s !== n * SOLL.pfand_pf || b1.w !== b0.w || st(T.g, L.kasse) !== k0 || p0 - st(T.g, T.w.pool.id) !== n * SOLL.pfand_pf || T.k.beutel !== 0) f.push('abgeben: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s) + ' sauber, +' + (b1.w - b0.w) + ' schwarz, Kasse ' + (st(T.g, L.kasse) - k0) + ', Topf −' + (p0 - st(T.g, T.w.pool.id)));
    erwarte(f, 'zweimal abgeben', T.k.abgeben(K.id), 'keine_flaschen'); beleg.push(n + ' Flaschen → ' + (n * SOLL.pfand_pf / 100).toFixed(2) + ' DM sauber, Kasse gleich');
    // nach Ladenschluss; leerer Laden; Topf der Bewohner ohne sauberes Geld (nur was der Topf hat, der Rest bleibt im Beutel)
    const n2 = sammle(T, 6); an(T.W, FREI[0], FREI[1]); bis(T.W, 3, 0, auf[1]); vor(T.W, K); erwarte(f, 'bei Ladenschluss', T.k.abgeben(K.id), 'zu');
    an(T.W, FREI[0], FREI[1]); bis(T.W, 4, 10); vor(T.W, K2); const pz = T.b.pleite_erzwingen(K2.id); if (!pz.ok) f.push('Fall leer: Pleite'); else erwarte(f, 'leerer Laden', T.k.abgeben(K2.id), 'zu');
    vor(T.W, K); const pid = T.w.pool.id, p = st(T.g, pid); if (p > 0) T.g.vernichte(pid, p, 'entwickler'); T.g.schoepfe(pid, 2 * SOLL.pfand_pf + 10, 's', 'entwickler'); T.g.schoepfe(pid, pf(50), 'w', 'entwickler');
    const b2 = bar(T.g), r2 = T.k.abgeben(K.id), b3 = bar(T.g); if (n2 < 4) f.push('Fall leer: zweite Runde ' + n2 + ' Flaschen'); else if (!r2 || !r2.ok || r2.flaschen !== 2 || b3.s - b2.s !== 2 * SOLL.pfand_pf || b3.w !== b2.w || T.k.beutel !== n2 - 2) f.push('Topf mit 60 Pf sauber: ' + JSON.stringify(r2) + ', bar +' + (b3.s - b2.s) + ', Beutel ' + T.k.beutel);
    merke(T, 'K4'); }
  // Lauf 5, zweiter Prüfer (v06, v09): Nähe heißt Tür ODER Ladenmitte; Schwarzgeld in der Kasse bleibt dort – der Spieler bekommt nur sauberes Pfand, die Kasse bleibt sauber wie schwarz gleich
  { const KM = wahl(l => l.art === 'kiosk' && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > SOLL.nah_m + 0.5)[0];
    if (!KM) f.push('Fall leer: kein Kiosk mit Tür weiter als 8,5 m von der Mitte');
    else { const T = welt({ saat: 3 }), L = T.w.laeden.get(KM.id); bis(T.W, 3, 11); sammle(T, 3); an(T.W, FREI[0], FREI[1]); bis(T.W, 3, 12);
      T.g.schoepfe(L.kasse, pf(50), 'w', 'entwickler'); an(T.W, KM.x, KM.y); const n = T.k.beutel, b0 = bar(T.g), k0 = { s: T.g.stand(L.kasse).s, w: T.g.stand(L.kasse).w }, r = T.k.abgeben(KM.id), b1 = bar(T.g), k1 = T.g.stand(L.kasse);
      if (!(n > 0)) f.push('Fall leer: keine Flaschen für ' + KM.id);
      else if (!r || !r.ok || b1.s - b0.s !== n * SOLL.pfand_pf || b1.w !== b0.w || k1.s !== k0.s || k1.w !== k0.w) f.push('Ladenmitte ' + KM.id + ' (Tür ' + Math.hypot(KM.tuer[0] - KM.x, KM.tuer[1] - KM.y).toFixed(1) + ' m entfernt), Kasse mit Schwarzgeld: ' + JSON.stringify(r) + ', bar +' + (b1.s - b0.s) + ' sauber / +' + (b1.w - b0.w) + ' schwarz, Kasse ' + (k1.s - k0.s) + ' / ' + (k1.w - k0.w));
      else beleg.push('an der Ladenmitte von ' + KM.id + ' abgegeben; Schwarzgeld der Kasse bleibt'); merke(T, 'K4 Mitte'); } }
  pruef('K4 Abgeben', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K5 Gitarre ----------
{
  const f = [], beleg = [], TR = TROEDEL[0], K = KIOSK[0];
  if (!TR || !K) f.push('Fall leer: kein Trödler');
  else { const T = welt(), L = T.w.laeden.get(TR.id), auf = TR.auf.werktag; bis(T.W, 1, 10); if (T.k.gitarre) f.push('Gitarre ohne Kauf');
    vor(T.W, K); erwarte(f, 'Gitarre am Kiosk', T.k.kaufe_gitarre(K.id), 'keine_gitarre_hier');
    vor(T.W, TR); const bb = st(T.g, 'sp:bar'); if (bb > 0) T.g.vernichte('sp:bar', bb, 'entwickler'); T.g.schoepfe('sp:bar', SOLL.gitarre_pf - 1, 's', 'entwickler'); erwarte(f, 'mit 79,99 DM', T.k.kaufe_gitarre(TR.id), 'kein_geld');
    T.g.schoepfe('sp:bar', pf(100), 's', 'entwickler'); vor(T.W, TR, SOLL.nah_m + 0.1); erwarte(f, '8,1 m vor dem Trödler', T.k.kaufe_gitarre(TR.id), 'zu_weit');
    vor(T.W, TR, 1); erwarte(f, 'ohne Gitarre spielen', T.k.spiele(), 'keine_gitarre');
    const b0 = st(T.g, 'sp:bar'), k0 = st(T.g, L.kasse), r = T.k.kaufe_gitarre(TR.id); if (!r || !r.ok || !T.k.gitarre || b0 - st(T.g, 'sp:bar') !== SOLL.gitarre_pf || st(T.g, L.kasse) - k0 !== SOLL.gitarre_pf) f.push('Kauf: ' + JSON.stringify(r) + ', bar −' + (b0 - st(T.g, 'sp:bar')) + ', Kasse +' + (st(T.g, L.kasse) - k0));
    erwarte(f, 'zweite Gitarre', T.k.kaufe_gitarre(TR.id), 'hat_gitarre'); if (b0 - st(T.g, 'sp:bar') !== SOLL.gitarre_pf) f.push('zweite Gitarre kostet Geld');
    const T2 = welt(); bis(T2.W, 1, 0, auf[1]); vor(T2.W, TR); T2.g.schoepfe('sp:bar', pf(500), 's', 'entwickler'); erwarte(f, 'Trödler nach Ladenschluss', T2.k.kaufe_gitarre(TR.id), 'zu');
    beleg.push(TR.id + ': 80 DM, Kasse +80 DM, einmal'); merke(T, 'K5');
    // Lauf 5, zweiter Prüfer (v07, v08, v14): mit nur Schwarzgeld kaufen; gemischt zahlt Schwarzgeld zuerst; im Gewahrsam und im Wagen nicht
    const T3 = welt(); bis(T3.W, 1, 10); vor(T3.W, TR); const bb3 = st(T3.g, 'sp:bar'); if (bb3 > 0) T3.g.vernichte('sp:bar', bb3, 'entwickler'); T3.g.schoepfe('sp:bar', pf(100), 'w', 'entwickler');
    T3.zs.gewahrsam = true; erwarte(f, 'Gitarre im Gewahrsam', T3.k.kaufe_gitarre(TR.id), 'gewahrsam'); T3.zs.gewahrsam = false; T3.zs.unterwegs = true; erwarte(f, 'Gitarre im Wagen', T3.k.kaufe_gitarre(TR.id), 'unterwegs'); T3.zs.unterwegs = false;
    erwarte(f, 'Gitarre mit 100 DM Schwarzgeld', T3.k.kaufe_gitarre(TR.id), true);
    const T4 = welt(); bis(T4.W, 1, 10); vor(T4.W, TR); const bb4 = st(T4.g, 'sp:bar'); if (bb4 > 0) T4.g.vernichte('sp:bar', bb4, 'entwickler'); T4.g.schoepfe('sp:bar', pf(100), 's', 'entwickler'); T4.g.schoepfe('sp:bar', pf(100), 'w', 'entwickler');
    const r4 = T4.k.kaufe_gitarre(TR.id), b4 = bar(T4.g); if (!r4 || !r4.ok || b4.s !== pf(100) || b4.w !== pf(20)) f.push('100 DM sauber + 100 DM schwarz: ' + JSON.stringify(r4) + ', danach ' + b4.s / 100 + ' sauber / ' + b4.w / 100 + ' schwarz statt 100 / 20 (Schwarzgeld zuerst)'); }
  pruef('K5 Gitarre', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K6 Straßenmusik ----------
{
  const f = [], beleg = [], P = FREI, K = KIOSK[0];
  const lieder = T => T.ev.filter(e => e.art === 'kleinkram_lied'), anf = T => T.ev.filter(e => e.art === 'job_musik');
  if (!P) f.push('Fall leer: kein freier Ort');
  else {
    // Bedingungen und Takt: ein Lied dauert 3 Spielminuten, zu Beginn jedes Lieds ein Ereignis am Platz; ohne Passanten kein Geld
    { const T = welt({ gitarre: true }); bis(T.W, 1, 10); an(T.W, P[0], P[1]);
      T.zs.gewahrsam = true; erwarte(f, 'im Gewahrsam spielen', T.k.spiele(), 'gewahrsam'); T.zs.gewahrsam = false; T.zs.unterwegs = true; erwarte(f, 'im Wagen spielen', T.k.spiele(), 'unterwegs'); T.zs.unterwegs = false;
      const b0 = bar(T.g); erwarte(f, 'spielen', T.k.spiele(), true); erwarte(f, 'zweimal spielen', T.k.spiele(), 'spielt_schon'); minuten(T.W, 31); const b1 = bar(T.g), a = anf(T), l = lieder(T);
      if (a.length !== 11 || l.length !== 10) f.push('31 Minuten: ' + a.length + ' Liedanfänge, ' + l.length + ' Lieder zu Ende statt 11 und 10');
      for (const e of a) if (Math.hypot(e.x - P[0], e.y - P[1]) > 0.01 || e.reichweite !== SOLL.reichweite.job_musik || e.von !== 'kleinkram') { f.push('job_musik falsch: ' + JSON.stringify([e.x, e.y, e.reichweite, e.von])); break; }
      if (b1.s !== b0.s || b1.w !== b0.w || l.some(e => e.daten.pf)) f.push('ohne Passanten Geld: +' + (b1.s - b0.s));
      // gefragt wird nach den Passanten am Platz im Umkreis von SOLL.zuhoerer_m (25 m seit A12, Lauf 15; Lauf 5: vorher nicht geprüft)
      { const q = T.zs.frage; if (!q || Math.hypot(q[0] - P[0], q[1] - P[1]) > 0.01 || q[2] !== SOLL.zuhoerer_m) f.push('Zuhörer gefragt: ' + JSON.stringify(q) + ' statt am Platz in ' + SOLL.zuhoerer_m + ' m'); }
      // 4,9 m weg: spielt weiter; 5,1 m: hört auf
      // Lauf 5: 3 m neben dem Platz weiterspielen – die nächsten Liedanfänge liegen am Platz, nicht beim Spieler
      { const a0 = anf(T).length; an(T.W, P[0] + 3, P[1]); minuten(T.W, 4); const neu = anf(T).slice(a0); if (!neu.length) f.push('Fall leer: kein Liedanfang 3 m neben dem Platz'); for (const e of neu) if (Math.hypot(e.x - P[0], e.y - P[1]) > 0.01) { f.push('Liedanfang beim Spieler statt am Platz: ' + JSON.stringify([e.x, e.y])); break; } }
      an(T.W, P[0] + SOLL.musik_weg_m - 0.1, P[1]); minuten(T.W, 2); if (!T.k.musik) f.push('4,9 m vom Platz: hört auf'); an(T.W, P[0] + SOLL.musik_weg_m + 0.1, P[1]); minuten(T.W, 2); if (T.k.musik) f.push('5,1 m vom Platz: spielt weiter');
      an(T.W, P[0], P[1]); T.k.spiele(); T.zs.unterwegs = true; minuten(T.W, 2); if (T.k.musik) f.push('im Wagen: spielt weiter'); T.zs.unterwegs = false;
      T.k.spiele(); T.zs.gewahrsam = true; minuten(T.W, 2); if (T.k.musik) f.push('im Gewahrsam: spielt weiter'); T.zs.gewahrsam = false;
      const r = T.k.spiele(), h = T.k.hoere_auf(); if (!r.ok || !h || !h.ok || T.k.musik) f.push('aufhören: ' + JSON.stringify([r, h])); erwarte(f, 'aufhören ohne Musik', T.k.hoere_auf(), 'spielt_nicht'); merke(T, 'K6 Takt'); }
    // Münzen: 10 Passanten, viele Lieder (Grenze je Stelle für diesen Fall aufgehoben): je Passant 10 %, Münzen 50 / 100 / 200 Pf mit 60 / 30 / 10 %; sauber; aus dem Topf der Bewohner
    { const T = welt({ gitarre: true, regeln: { platz_lieder: 1e9 } }), pid = T.w.pool.id, mz = { 50: 0, 100: 0, 200: 0 }; let n = 0, summe = 0, fremd = 0, falsch = 0; const ob = T.g.buche.bind(T.g); let topf = 0;
      T.g.buche = (von, nach, x, gr, o2) => { const ok = ob(von, nach, x, gr, o2); if (ok && gr === 'strassenmusik') { if (von === pid && nach === 'sp:bar') topf += x; else fremd++; } return ok; };
      T.zs.leute = 10; const b0 = bar(T.g);
      for (let d = 1; d <= 8; d++) { bis(T.W, d, 8, 1); an(T.W, P[0], P[1]); if (!T.k.spiele().ok) f.push('Fall leer: spielen Tag ' + d); bis(T.W, d, 21, 58); T.k.hoere_auf(); }
      // Ereignisse wirken in der nächsten Runde: ein Schritt, damit das Lied, das um 21:58 Uhr am letzten Tag endet, ankommt (Lauf 5, LA9)
      minuten(T.W, 1);
      const b1 = bar(T.g); for (const e of lieder(T)) { n++; if (e.daten.zuhoerer !== 10) falsch++; for (const m of e.daten.muenzen || []) { if (mz[m] === undefined) falsch++; else mz[m]++; summe += m; } }
      const z = mz[50] + mz[100] + mz[200], erw_ = n * 10 * SOLL.muenze_p, sig = Math.sqrt(n * 10 * SOLL.muenze_p * (1 - SOLL.muenze_p));
      // Sollzahl der Lieder: 8 Tage × (8:01 bis 21:58 = 837 Minuten ÷ 3 = 279 Lieder)
      if (n !== 8 * 279) f.push('Fall leer: ' + n + ' Lieder statt ' + 8 * 279); if (falsch) f.push(falsch + ' Lieder mit falscher Zuhörerzahl oder fremder Münze');
      if (Math.abs(z - erw_) > 4 * sig) f.push(z + ' Münzen in ' + n + ' Liedern mit 10 Passanten statt rund ' + erw_.toFixed(0) + ' (±' + (4 * sig).toFixed(0) + ')');
      for (const m of [50, 100, 200]) if (Math.abs(mz[m] / z - SOLL.muenzen[m]) > 0.04) f.push('Münze ' + m + ' Pf: ' + (100 * mz[m] / z).toFixed(1) + ' % statt ' + 100 * SOLL.muenzen[m] + ' %');
      if (b1.s - b0.s !== summe || b1.w !== b0.w || topf !== summe || fremd) f.push('Geld: bar sauber +' + (b1.s - b0.s) + ', schwarz +' + (b1.w - b0.w) + ', aus dem Topf ' + topf + ', Münzen ' + summe + ', fremde Buchungen ' + fremd);
      beleg.push(n + ' Lieder mit 10 Passanten: ' + z + ' Münzen (' + [50, 100, 200].map(m => (100 * mz[m] / z).toFixed(0)).join(' / ') + ' %), ' + (summe / 100 / (n * 3 / 60)).toFixed(2) + ' DM je Stunde'); merke(T, 'K6 Münzen'); }
    // Uhrzeit: ein Lied, das vor 8 Uhr endet, bringt nichts; ab 8 Uhr ja; vor 22 Uhr ja; ab 22 Uhr nichts (100 Passanten: jedes Lied mit Geld bringt Münzen)
    { const T = welt({ gitarre: true }); T.zs.leute = 100; const geld = (tag, std, min) => { bis(T.W, tag, std, min); an(T.W, P[0] + 200 * tag, P[1]); const b0 = bar(T.g).s, r = T.k.spiele(); minuten(T.W, 4); T.k.hoere_auf(); return r.ok ? bar(T.g).s - b0 : -1; };
      const v = [geld(1, 7, 55), geld(2, 7, 58), geld(3, 21, 55), geld(4, 21, 58)]; if (v[0] !== 0 || !(v[1] > 0) || !(v[2] > 0) || v[3] !== 0) f.push('Lied endet 7:58 / 8:01 / 21:58 / 22:01 Uhr: ' + JSON.stringify(v) + ' Pf statt 0 / >0 / >0 / 0'); beleg.push('Geld nur 8–22 Uhr'); }
    // je Stelle höchstens 20 Lieder mit Geld am Spieltag; 59 m daneben ist dieselbe Stelle, 61 m eine neue; am nächsten Tag wieder
    { const T = welt({ gitarre: true }); T.zs.leute = 100; const runde = (x, n) => { an(T.W, x, P[1]); const b0 = bar(T.g).s, a0 = lieder(T).length, r = T.k.spiele(); minuten(T.W, 3 * n + 1); T.k.hoere_auf(); minuten(T.W, 1); return r.ok ? lieder(T).slice(a0).filter(e => e.daten.pf > 0).length : -1; };
      bis(T.W, 1, 9); const a = runde(P[0], 25), b = runde(P[0] + SOLL.platz_m - 1, 3), c = runde(P[0] + SOLL.platz_m + 1 + SOLL.platz_m, 3); const e61 = runde(P[0] - SOLL.platz_m - 1, 3); bis(T.W, 2, 9); const d = runde(P[0], 3);
      if (e61 !== 3) f.push('61 m auf der anderen Seite: ' + e61 + ' Lieder mit Geld statt 3 (neue Stelle)');
      if (a !== SOLL.platz_lieder || b !== 0 || c !== 3 || d !== 3) f.push('Lieder mit Geld: 25 am Platz → ' + a + ' (Soll ' + SOLL.platz_lieder + '), 59 m daneben → ' + b + ' (0), 121 m daneben → ' + c + ' (3), am nächsten Tag → ' + d + ' (3)'); beleg.push('20 Lieder je Stelle und Tag'); merke(T, 'K6 Stelle'); }
    // mit der Arbeit: während einer Schicht keine Musik; beginnt eine Schicht, endet die Musik
    { const T = welt({ gitarre: true }); bis(T.W, 1, 10); vor(T.W, K); const s1 = T.a.annehmen(K.id), s2 = T.a.beginnen(); if (!s1.ok || !s2.ok) f.push('Fall leer: Schicht ' + JSON.stringify([s1, s2])); erwarte(f, 'spielen in der Schicht', T.k.spiele(), 'bei_der_arbeit'); T.a.beenden();
      erwarte(f, 'spielen nach der Schicht', T.k.spiele(), true); const s3 = T.a.beginnen(); minuten(T.W, 2); if (!s3.ok) f.push('Fall leer: zweite Schicht'); else if (T.k.musik) f.push('Schicht begonnen: Musik läuft weiter'); }
    // Zeitsprung: nach einem Sprung endet höchstens ein Lied (kein Geld für übersprungene Zeit)
    { const T = welt({ gitarre: true }); T.zs.leute = 100; bis(T.W, 1, 10); an(T.W, P[0], P[1]); T.k.spiele(); minuten(T.W, 1); const a0 = lieder(T).length; T.W.uhr.t += 3 * 3600; T.W.laufe(120); const n = lieder(T).length - a0; if (n > 1) f.push('Zeitsprung 3 Stunden: ' + n + ' Lieder bezahlt'); }
  }
  // Lauf 5, zweiter Prüfer (v01–v05, v18)
  if (P) {
    // Lied endet genau um 8:00 (bezahlt) und genau um 22:00 (nicht bezahlt); 100 Passanten
    { const T = welt({ gitarre: true }); T.zs.leute = 100; const geld = (tag, std, min) => { bis(T.W, tag, std, min); an(T.W, P[0] + 200 * tag, P[1]); const b0 = bar(T.g).s, r = T.k.spiele(); minuten(T.W, 4); T.k.hoere_auf(); return r.ok ? bar(T.g).s - b0 : -1; };
      const v = [geld(5, 7, 57), geld(6, 21, 57)]; if (!(v[0] > 0) || v[1] !== 0) f.push('Lied endet genau 8:00 / 22:00 Uhr: ' + JSON.stringify(v) + ' Pf statt >0 / 0'); }
    // ein Lied, das um 5:03 endet, bringt nichts – auch wenn der Schritt danach erst um 10 Uhr kommt (Zeitsprung)
    { const T = welt({ gitarre: true }); T.zs.leute = 100; bis(T.W, 1, 5); an(T.W, P[0], P[1]); const b0 = bar(T.g).s; T.k.spiele(); T.W.uhr.t = TAG + 10 * 3600; T.W.laufe(60); T.k.hoere_auf();
      if (bar(T.g).s !== b0) f.push('Lied endet 5:03, Sprung auf 10 Uhr: ' + (bar(T.g).s - b0) + ' Pf statt 0'); }
    // durchspielen von 19 Uhr bis zum nächsten Mittag an einer Stelle: am ersten Tag 20 Lieder mit Geld, am zweiten wieder 20 (8 bis 9 Uhr); Nachtlieder zählen nicht für die Stelle
    { const T = welt({ gitarre: true }); T.zs.leute = 100; bis(T.W, 1, 19); an(T.W, P[0], P[1]); const r = T.k.spiele(); bis(T.W, 2, 12); T.k.hoere_auf(); minuten(T.W, 1);
      const je = [1, 2].map(d => lieder(T).filter(e => e.daten.pf > 0 && Math.floor(e.daten.t / TAG) === d).length), erst = lieder(T).filter(e => e.daten.pf > 0 && Math.floor(e.daten.t / TAG) === 2).map(e => (e.daten.t % TAG) / 3600);
      if (!r.ok) f.push('Fall leer: durchspielen'); else if (je[0] !== SOLL.platz_lieder || je[1] !== SOLL.platz_lieder || !(Math.min(...erst) >= SOLL.musik_von && Math.max(...erst) <= SOLL.musik_von + 1)) f.push('durchgespielt 19 Uhr bis Mittag: Lieder mit Geld ' + JSON.stringify(je) + ' statt 20 / 20, am zweiten Tag zwischen ' + Math.min(...erst).toFixed(2) + ' und ' + Math.max(...erst).toFixed(2) + ' Uhr'); }
    // die Münzen hängen an der Saat der Welt (andere Saat: andere Münzen; gleiche Saat: gleiche)
    { const m = saat => { const T = welt({ gitarre: true, saat }); T.zs.leute = 10; bis(T.W, 1, 10); an(T.W, P[0], P[1]); T.k.spiele(); minuten(T.W, 3 * 20 + 1); T.k.hoere_auf(); minuten(T.W, 1); return JSON.stringify(lieder(T).map(e => e.daten.muenzen)); };
      const a = m(1), b = m(2), c = m(1); if (a === b || a !== c) f.push('Münzen: Saat 1 und 2 ' + (a === b ? 'gleich' : 'verschieden') + ', Saat 1 zweimal ' + (a === c ? 'gleich' : 'verschieden')); }
  }
  pruef('K6 Straßenmusik', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K7 Tagelohn ----------
{
  const f = [], beleg = [], LGR = LAGER[0], K = KIOSK[0];
  if (!LGR || !K) f.push('Fall leer: kein Lager mit Tür');
  else { const auf = LGR.auf.werktag;
    // anheuern: Fenster, Art, einmal am Tag, gesucht, Sonntag
    { const T = welt(); bis(T.W, 1, 0, auf[0] - 1); vor(T.W, LGR); erwarte(f, '1 Minute vor dem Öffnen', T.k.anheuern(LGR.id), 'zu'); bis(T.W, 1, 0, auf[0]);
      vor(T.W, K); erwarte(f, 'Kiosk nimmt keine Tagelöhner', T.k.anheuern(K.id), 'kein_tagelohn'); erwarte(f, 'unbekannter Betrieb', T.k.anheuern('L999x'), 'nicht_moeglich');
      vor(T.W, LGR, SOLL.nah_m + 0.1); erwarte(f, '8,1 m vor dem Tor', T.k.anheuern(LGR.id), 'zu_weit'); vor(T.W, LGR, 1);
      T.zs.stufe = SOLL.gesucht_ab; erwarte(f, 'gesucht (Stufe 1)', T.k.anheuern(LGR.id), 'gesucht'); T.zs.stufe = 0; T.zs.gewahrsam = true; erwarte(f, 'im Gewahrsam', T.k.anheuern(LGR.id), 'gewahrsam'); T.zs.gewahrsam = false;
      T.zs.unterwegs = true; erwarte(f, 'im Wagen', T.k.anheuern(LGR.id), 'unterwegs'); T.zs.unterwegs = false; if (T.k.tagelohn) f.push('nach lauter Ablehnungen ein Tagelohn');
      // 4 Stunden am Stück: nach 3:59 noch nichts, nach 4:00 genau 32 DM, schwarz, aus dem Topf der Bewohner; die Kasse des Betriebs bleibt gleich
      const b0 = bar(T.g), p0 = st(T.g, T.w.pool.id), r = T.k.anheuern(LGR.id); erwarte(f, 'anheuern beim Öffnen', r, true); erwarte(f, 'zweimal anheuern', T.k.anheuern(LGR.id), 'laeuft');
      minuten(T.W, SOLL.tagelohn_min - 1); const b1 = bar(T.g); if (b1.s !== b0.s || b1.w !== b0.w || !T.k.tagelohn) f.push('nach 3:59 Stunden: bar +' + (b1.w - b0.w) + ', läuft ' + !!T.k.tagelohn);
      minuten(T.W, 1); const b2 = bar(T.g); if (b2.w - b0.w !== SOLL.tagelohn_pf || b2.s !== b0.s || T.k.tagelohn || p0 - st(T.g, T.w.pool.id) < SOLL.tagelohn_pf) f.push('nach 4:00 Stunden: schwarz +' + (b2.w - b0.w) + ', sauber +' + (b2.s - b0.s) + ', läuft ' + !!T.k.tagelohn);
      minuten(T.W, 1); if (T.ev.filter(x => x.art === 'job_tagelohn').length !== 2) f.push(T.ev.filter(x => x.art === 'job_tagelohn').length + '× job_tagelohn statt 2× (Beginn, Ende)');
      { const Pz = ND.laeden[LGR.id]; for (const e of T.ev.filter(x => x.art === 'job_tagelohn')) if (Math.hypot(e.x - Pz[0], e.y - Pz[1]) > 0.01) f.push('job_tagelohn (' + (e.daten && e.daten.was) + ') nicht am Sichtpunkt: ' + JSON.stringify([e.x, e.y])); }
      erwarte(f, 'zweiter Tagelohn am selben Tag', T.k.anheuern(LGR.id), 'heute_schon');
      beleg.push(LGR.id + ': 4 h → ' + (b2.w - b0.w) / 100 + ' DM schwarz'); merke(T, 'K7'); }
    // Fenster: 1:59 nach dem Öffnen ja, 2:00 nein; einmal am Tag auch bei einem anderen Betrieb; Sonntag zu
    { const T = welt(); bis(T.W, 1, 0, auf[0] + SOLL.fenster_min - 1); vor(T.W, LGR); const r = T.k.anheuern(LGR.id); erwarte(f, '1:59 nach dem Öffnen', r, true); const bg0 = bar(T.g), g = T.k.aufgeben(); if (bar(T.g).w !== bg0.w || bar(T.g).s !== bg0.s) f.push('aufgeben bringt Geld (Lauf 5)'); if (!g || !g.ok || T.k.tagelohn) f.push('aufgeben: ' + JSON.stringify(g));
      if (LAGER[1]) { vor(T.W, LAGER[1]); erwarte(f, 'nach dem Aufgeben am selben Tag woanders', T.k.anheuern(LAGER[1].id), 'heute_schon'); }
      const T2 = welt(); bis(T2.W, 1, 0, auf[0] + SOLL.fenster_min); vor(T2.W, LGR); erwarte(f, '2:00 nach dem Öffnen', T2.k.anheuern(LGR.id), 'zu_spaet');
      bis(T2.W, 6, 8); vor(T2.W, LGR); erwarte(f, 'Sonntag', T2.k.anheuern(LGR.id), 'zu'); bis(T2.W, 7, 8); erwarte(f, 'Montag darauf', T2.k.anheuern(LGR.id), true); }
    // vorher gehen: nichts – 24 m bleibt, 26 m bricht ab; in den Wagen steigen; Festnahme; aufgeben
    { const lauf = (weg, name) => { const T = welt(); bis(T.W, 1, 0, auf[0]); vor(T.W, LGR); const b0 = bar(T.g), r = T.k.anheuern(LGR.id); minuten(T.W, 120); weg(T); minuten(T.W, 2); const lief = !!T.k.tagelohn; vor(T.W, LGR); minuten(T.W, 130); const b1 = bar(T.g); if (!r.ok) f.push('Fall leer: ' + name); return { lief, geld: b1.w - b0.w + b1.s - b0.s, T }; };
      const a = lauf(T => vor(T.W, LGR, SOLL.weg_m - 1), '24 m'), b = lauf(T => vor(T.W, LGR, SOLL.weg_m + 1), '26 m'), c = lauf(T => { T.zs.unterwegs = true; }, 'Wagen'), d = lauf(T => { T.zs.gewahrsam = true; }, 'Festnahme');
      if (!a.lief || a.geld !== SOLL.tagelohn_pf) f.push('24 m: läuft ' + a.lief + ', Geld ' + a.geld); if (b.lief || b.geld !== 0) f.push('26 m: läuft ' + b.lief + ', Geld ' + b.geld + ' (wer geht, bekommt nichts – auch wenn er zurückkommt)');
      if (c.lief || c.geld !== 0) f.push('im Wagen: läuft ' + c.lief + ', Geld ' + c.geld); if (d.lief || d.geld !== 0) f.push('Festnahme: läuft ' + d.lief + ', Geld ' + d.geld); merke(a.T, 'K7 gehen'); beleg.push('gegangen (26 m, Wagen, Festnahme): nichts'); }
    // Zeitsprung: am Platz vorspulen → 32 DM; weggehen und vorspulen → nichts
    { const lauf = weg => { const T = welt(); bis(T.W, 1, 0, auf[0]); vor(T.W, LGR); const b0 = bar(T.g); T.k.anheuern(LGR.id); minuten(T.W, 30); if (weg) vor(T.W, LGR, 200); T.W.uhr.t += 5 * 3600; T.W.laufe(120); const b1 = bar(T.g); return b1.w - b0.w + b1.s - b0.s; };
      const a = lauf(false), b = lauf(true); if (a !== SOLL.tagelohn_pf || b !== 0) f.push('Zeitsprung 5 Stunden: am Platz ' + a + ' Pf (Soll ' + SOLL.tagelohn_pf + '), weggegangen ' + b + ' Pf (Soll 0)'); beleg.push('Vorspulen am Platz zahlt, weg nicht'); }
    // eigener Betrieb, leerer Betrieb, Schicht der Anstellung
    // eigener und leerer Betrieb: an Betrieben der Daten, die man kaufen kann bzw. die pleitegehen können (die Lager können beides nicht – Lauf 5: vorher still übersprungen, F80, LA9)
    { const T = welt(); bis(T.W, 1, 0, auf[0] + 5); T.g.schoepfe('sp:bar', pf(5e6), 's', 'entwickler');
      const TK = wahl(l => SOLL.tagelohn_arten.includes(l.art) && T.b.kaufbar(l.id))[0], TP = wahl(l => SOLL.tagelohn_arten.includes(l.art) && T.b.S.get(l.id).handel && l.id !== (TK && TK.id))[0];
      if (!TK) f.push('Fall leer: kein kaufbarer Tagelohn-Betrieb'); else { vor(T.W, TK); erwarte(f, 'vor dem Kauf', T.k.tagelohn_auskunft(TK.id), true); const kz = T.b.kaufen(TK.id); if (!kz.ok) f.push('Fall leer: Kauf ' + TK.id + ' ' + JSON.stringify(kz)); else erwarte(f, 'eigener Betrieb', T.k.anheuern(TK.id), 'eigener_betrieb'); }
      if (!TP) f.push('Fall leer: kein Tagelohn-Betrieb, der pleitegehen kann'); else { vor(T.W, TP); erwarte(f, 'vor der Pleite', T.k.tagelohn_auskunft(TP.id), true); const pz = T.b.pleite_erzwingen(TP.id); if (!pz.ok) f.push('Fall leer: Pleite ' + TP.id + ' ' + JSON.stringify(pz)); else erwarte(f, 'leerer Betrieb', T.k.anheuern(TP.id), 'zu'); }
      if (TK && TP) beleg.push('eigener Betrieb ' + TK.id + ' (' + TK.art + '), leerer ' + TP.id + ' (' + TP.art + '): kein Tagelohn'); }
    {
      const T2 = welt(); bis(T2.W, 1, 0, auf[0]); vor(T2.W, LGR); const s1 = T2.a.annehmen(LGR.id), s2 = T2.a.beginnen(); if (!s1.ok || !s2.ok) f.push('Fall leer: Schicht im Lager ' + JSON.stringify([s1, s2])); else { erwarte(f, 'Tagelohn in der Schicht', T2.k.anheuern(LGR.id), 'bei_der_arbeit'); T2.a.beenden();
        const b0 = bar(T2.g); erwarte(f, 'Tagelohn nach der Schicht', T2.k.anheuern(LGR.id), true); minuten(T2.W, 60); const s3 = T2.a.beginnen(); minuten(T2.W, 2); if (!s3.ok) f.push('Fall leer: Schicht während des Tagelohns ' + JSON.stringify(s3)); else if (T2.k.tagelohn) f.push('Schicht begonnen: Tagelohn läuft weiter');
        T2.a.beenden(); minuten(T2.W, 200); if (bar(T2.g).w !== b0.w) f.push('Tagelohn trotz Schicht der Anstellung bezahlt'); } merke(T2, 'K7 Arbeit'); }
  }
  // Lauf 5, zweiter Prüfer (v10, v11, Gegenprobe „Pleite beendet den Tagelohn nicht“): Pleite während des Tagelohns; Pleite und Neueröffnung in einem Zeitsprung; ein Betrieb mit früherer Pleite zahlt
  { const TP = wahl(l => SOLL.tagelohn_arten.includes(l.art) && welt({ mitKern: false }).b.S.get(l.id).handel)[0];
    if (!TP) f.push('Fall leer: kein Tagelohn-Betrieb, der pleitegehen kann');
    else { const a0 = TP.auf.werktag[0];
      { const T = welt(); bis(T.W, 1, 0, a0); vor(T.W, TP); const b0 = bar(T.g), r = T.k.anheuern(TP.id); minuten(T.W, 60); const pz = T.b.pleite_erzwingen(TP.id); minuten(T.W, 2); const lief = !!T.k.tagelohn; vor(T.W, TP); minuten(T.W, 200); const b1 = bar(T.g);
        if (!r.ok || !pz.ok) f.push('Fall leer: Pleite im Tagelohn ' + JSON.stringify([r, pz])); else if (lief || b1.w !== b0.w || b1.s !== b0.s) f.push('Pleite während des Tagelohns: läuft ' + lief + ', +' + (b1.w - b0.w) + ' schwarz'); }
      { const T = welt(); bis(T.W, 1, 0, a0); vor(T.W, TP); const b0 = bar(T.g), r = T.k.anheuern(TP.id); const pz = T.b.pleite_erzwingen(TP.id); T.W.uhr.t += 15 * TAG; T.W.laufe(120); const s = T.b.S.get(TP.id), b1 = bar(T.g);
        if (!r.ok || !pz.ok || s.stand !== 'offen') f.push('Fall leer: Pleite und Neueröffnung im Sprung ' + JSON.stringify([r, pz, s.stand])); else if (b1.w !== b0.w || T.k.tagelohn) f.push('Sprung über Pleite und Neueröffnung: +' + (b1.w - b0.w) + ' schwarz'); else {
          // derselbe Betrieb nach der Neueröffnung (eine Pleite im Zähler): ein neuer Tagelohn zahlt
          let d = Math.floor(T.W.uhr.t / TAG) + 1; while (d % 7 > 4) d++; bis(T.W, d, 0, a0); vor(T.W, TP); const b2 = bar(T.g), r2 = T.k.anheuern(TP.id); minuten(T.W, SOLL.tagelohn_min + 1);
          if (!r2.ok || bar(T.g).w - b2.w !== SOLL.tagelohn_pf) f.push('Betrieb mit früherer Pleite: ' + JSON.stringify(r2) + ', +' + (bar(T.g).w - b2.w) + ' statt ' + SOLL.tagelohn_pf); else beleg.push('Pleite (auch mit Neueröffnung im Sprung): nichts; danach zahlt ' + TP.id + ' wieder'); } } } }
  pruef('K7 Tagelohn', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K8 Ereignisse und Leute ----------
{
  const f = [], beleg = [];
  for (const a of Object.keys(SOLL.arten)) { const A = N3.ARTEN[a], S = SOLL.arten[a]; if (!A || A.sehen !== S.sehen || A.hoeren !== S.hoeren || A.schwere !== 1 || A.klasse !== 'job' || JSON.stringify(A.g) !== JSON.stringify(S.g)) f.push('npc.js ARTEN.' + a + ': ' + JSON.stringify(A || null)); }
  // Ort und Reichweite: Pfand an der Stelle, Tagelohn am Sichtpunkt des Betriebs
  { const T = welt({ saat: 3 }); bis(T.W, 3, 7); const q = einzeln(T, 1)[0]; if (!q) f.push('Fall leer: keine Stelle'); else { an(T.W, q.x + 1, q.y); minuten(T.W, 2); const e = letzte(T, 'job_pfand'); if (!e || Math.hypot(e.x - q.x, e.y - q.y) > 0.01 || e.reichweite !== SOLL.reichweite.job_pfand || e.von !== 'kleinkram') f.push('job_pfand: ' + JSON.stringify(e ? [e.x, e.y, e.reichweite, e.von] : null)); }
    const LGR = LAGER[0]; if (LGR) { vor(T.W, LGR); const r = T.k.anheuern(LGR.id); minuten(T.W, 2); const e = letzte(T, 'job_tagelohn'), P = ND.laeden[LGR.id]; if (!r.ok || !e || Math.hypot(e.x - P[0], e.y - P[1]) > 0.01 || e.reichweite !== SOLL.reichweite.job_tagelohn || e.von !== 'kleinkram') f.push('job_tagelohn: ' + JSON.stringify([r, e ? [e.x, e.y, e.reichweite, e.von] : null])); } }
  // mit Leuten (NPC I, Gehwegnetz der Spieldatei): beim Lied bleiben Passanten stehen oder schauen; die Zahl der Zuhörer kommt aus dem Fuß-Kern; keine Zeugen, keine Meldung, keine Panik
  {
    const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
    if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
      cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}.${process.pid}','w'))"; mv '${K3F_DATEI}.${process.pid}' '${K3F_DATEI}'`, { cwd: ROOT, shell: '/bin/sh' });
    const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8')), gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
    const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
    const z = { orte: 0, wahr: 0, steht: 0, schaut: 0, sonst: 0, zeugen: 0, boese: 0, zuh: 0, geld: 0 };
    for (const L of KIOSK.slice(0, 8)) {
      const wd = kopie(WD), W = new K3.Welt({ saat: 11 }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g }), P = ND.laeden[L.id];
      W.uhr.t = TAG + 10 * 3600; W.spieler = { x: P[0], y: P[1], blick: 0 };
      const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: 0 }); W.melde_an('fuss', 'leute', F);
      W.melde_an('geld', 'folgen', g); W.melde_an('wirtschaft', 'stadt', w); g.verbinde(W); w.verbinde(W);
      const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
      // Zahl der Passanten im Umkreis aus dem Fuß-Kern (wie in der Probe und in der Gesamtwelt)
      const leute = (x, y, r) => { let c = 0; for (const m of F.leute) { const q = F.lage(m); if (Math.hypot(q.x - x, q.y - y) <= r) c++; } return c; };
      const k = new KK.Kleinkram({ wirtschaft: w, geld: g, daten: wd, sicht: ND.laeden, stellen: [], leute, fahndung: () => 0, gewahrsam: () => false, unterwegs: () => false, wuerfel: K3.wuerfel, saat: 11, gitarre: true }); W.melde_an('kleinkram', 'folgen', k); k.verbinde(W);
      const ev = []; W.ereignisse.hoere(e => ev.push(e));
      let ges = 0; for (const gw of F.gehwege) { if (Math.hypot(gw.x - P[0], gw.y - P[1]) > 14 || ges >= 40) continue; for (let i = 0; i < 4; i++) { const m = F.neu(gw.i, gw.l * (0.15 + 0.23 * i), i % 2 === 0); if (m) ges++; } }
      if (ges < 6) continue;
      for (let i = 0; i < 30; i++) W.schritt();
      const j0 = Object.assign({}, n.z.je), w0 = n.z.wahrgenommen, b0 = g.stand('sp:bar').s, r = k.spiele(); if (!r.ok) { f.push('Fall leer: spielen bei ' + L.id + ' ' + JSON.stringify(r)); continue; }
      for (let i = 0; i < 2 * SOLL.lied_s + 30; i++) W.schritt();
      const d = a2 => (n.z.je[a2] || 0) - (j0[a2] || 0), l = ev.filter(e => e.art === 'kleinkram_lied');
      z.orte++; z.wahr += n.z.wahrgenommen - w0; z.steht += d('gaffen'); z.schaut += d('schauen'); z.sonst += d('fliehen') + d('melden') + d('einmischen'); z.zeugen += n.zeugen.length; z.boese += ev.filter(e => e.art === 'zeuge_will_melden' || e.art === 'panik').length;
      for (const e of l) z.zuh += e.daten.zuhoerer; z.geld += g.stand('sp:bar').s - b0;
      if (l.length !== 2) f.push(L.id + ': ' + l.length + ' Lieder in 6,5 Minuten statt 2');
      if (!Object.values(g.pruefe()).every(v => v === 0)) geldFehler.push('K8 ' + L.id);
    }
    if (z.orte < 4 || z.wahr < 30) f.push('Fall leer: ' + z.orte + ' Orte, ' + z.wahr + ' Passanten nahmen die Musik wahr');
    else { if (!(z.steht > 0) || !(z.schaut > 0) || z.sonst) f.push('Musik: ' + z.steht + '× stehen bleiben, ' + z.schaut + '× schauen, ' + z.sonst + '× anderes (von ' + z.wahr + ')');
      if (Math.abs(z.steht / z.wahr - 0.25) > 0.12) f.push('stehen bleiben ' + (100 * z.steht / z.wahr).toFixed(0) + ' % statt rund 25 %'); if (z.zeugen || z.boese) f.push('Musik macht ' + z.zeugen + ' Zeugen, ' + z.boese + ' Meldungen/Panik'); if (!(z.zuh > 0)) f.push('keine Zuhörer gezählt, obwohl Passanten da sind'); }
    beleg.push('Musik an ' + z.orte + ' Orten: ' + z.wahr + ' nahmen sie wahr, ' + z.steht + ' blieben stehen (' + (z.wahr ? (100 * z.steht / z.wahr).toFixed(0) : 0) + ' %), ' + z.schaut + ' schauten; im Mittel ' + (z.orte ? (z.zuh / (2 * z.orte)).toFixed(1) : 0) + ' Zuhörer je Lied, ' + (z.geld / 100).toFixed(2) + ' DM; 0 Zeugen');
  }
  pruef('K8 Ereignisse und Leute', !f.length, beleg.join('; ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K9 Daten und Gleichlauf ----------
{
  const f = [], beleg = [];
  // jeder Laden hat eine Antwort; Pfand nehmen genau die Arten der Tabelle, Tagelöhner genau die Betriebe mit Hof (Mittwoch 7:30 Uhr bzw. 12 Uhr)
  { const T = welt({ saat: 3 }); bis(T.W, 2, 12); let pfand = 0, falsch = 0; for (const l of WD.laeden) { vor(T.W, l, 1); const r = T.k.abgeben(l.id), nimmt = SOLL.pfand_arten.includes(l.art); if (nimmt) pfand++; if (!r || r.ok || (nimmt ? r.grund === 'kein_pfand' : r.grund !== 'kein_pfand')) falsch++; }
    // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen, Auswahl „Testzahlen an Daten von D“): Zahl aus den Daten statt fest (vorher SOLL.pfandlaeden = 51, Stand vor Spur D) – jeder Laden muss richtig antworten
    if (pfand < 1 || falsch) f.push('Pfand-Läden: ' + pfand + ' (aus den Daten), ' + falsch + ' falsche Antworten');
    const T2 = welt(); bis(T2.W, 2, 7, 30); let tl = 0, fa = 0; for (const l of WD.laeden) { vor(T2.W, l, 1); const r = T2.k.tagelohn_auskunft(l.id), soll = SOLL.tagelohn_arten.includes(l.art); if (r && r.ok) tl++; if (!r || (soll ? !r.ok : (r.ok || r.grund !== 'kein_tagelohn'))) fa++; }
    if (tl !== SOLL.tagelohn_betriebe || fa) f.push('Tagelohn-Betriebe: ' + tl + ' statt ' + SOLL.tagelohn_betriebe + ', ' + fa + ' falsche Antworten'); beleg.push(pfand + ' Läden nehmen Pfand, ' + tl + ' Betriebe nehmen Tagelöhner'); }
  // Probelauf zweimal gleich
  const p1 = KK.probelauf ? KK.probelauf({ K3, G3, W3, B3 }, { daten: kopie(WD), tabellen: TAB, orte: kopie(GO), sicht: ND.laeden, oepnv: OE, tram: SB }) : null, p2 = KK.probelauf ? KK.probelauf({ K3, G3, W3, B3 }, { daten: kopie(WD), tabellen: TAB, orte: kopie(GO), sicht: ND.laeden, oepnv: OE, tram: SB }) : null;
  if (!p1) f.push('kein Probelauf im Kern'); else { if (p1.summe !== p2.summe) f.push('Probelauf zweimal: ' + p1.summe + ' ≠ ' + p2.summe); if (!(p1.flaschen > 20) || !(p1.pfand_pf > 0) || !(p1.musik_pf > 0) || !(p1.tagelohn_pf > 0) || p1.fehler) f.push('Probelauf leer oder mit Fehlern: ' + JSON.stringify(p1)); }
  // mit Kern ohne Handlung = ohne Kern (der Spieler steht fern von jeder Stelle): alle Geldtöpfe gleich nach 35 Spieltagen
  { const toepfe = T => { const r = {}; for (const [id, t] of T.g.t) r[id] = [t.s, t.w]; return JSON.stringify(r); }, o = welt({ mitKern: false, saat: 9 }), m = welt({ saat: 9 }); an(o.W, FREI[0], FREI[1]); an(m.W, FREI[0], FREI[1]); bis(o.W, 35, 0); bis(m.W, 35, 0);
    if (toepfe(o) !== toepfe(m)) f.push('Welt mit Kern ohne Handlung ≠ Welt ohne Kern'); if (m.ev.some(e => e.von === 'kleinkram')) f.push('Ereignisse ohne Handlung'); if (o.g.t.size < 1000) f.push('Fall leer: nur ' + o.g.t.size + ' Töpfe'); }
  // die Prüfsumme unterscheidet Beutel, Gitarre, laufende Musik, laufenden Tagelohn und wo er läuft
  { const ps = wie => { const T = welt({ saat: 9, gitarre: wie === 'gitarre' || wie === 'musik' }); bis(T.W, 1, 7, 5); const E = einzeln(T, 1); if (wie === 'beutel') { an(T.W, E[0].x, E[0].y); minuten(T.W, 1); an(T.W, 0, 0); } else minuten(T.W, 1);
      if (wie === 'musik') { an(T.W, FREI[0], FREI[1]); T.k.spiele(); an(T.W, 0, 0); } if (wie === 'lager0' || wie === 'lager1') { const l = LAGER[wie === 'lager0' ? 0 : 1]; vor(T.W, l); T.k.anheuern(l.id); an(T.W, 0, 0); } return T.W.pruefsumme(); };
    // Lauf 5: der Zustand des Kerns selbst sieht Beutel und laufende Musik (gleiche Zähler)
    { const T = welt({ saat: 9, gitarre: true }); bis(T.W, 1, 10); an(T.W, FREI[0], FREI[1]); minuten(T.W, 1); const z0 = JSON.stringify(T.k.zustand()); T.k.beutel++; const z1 = JSON.stringify(T.k.zustand()); T.k.beutel--; if (z1 === z0) f.push('Zustand sieht den Beutel nicht');
      // gleiche Zähler, andere Stelle der Musik
      const mz = dx => { const T2 = welt({ saat: 9, gitarre: true }); bis(T2.W, 1, 10); an(T2.W, FREI[0] + dx, FREI[1]); minuten(T2.W, 1); T2.k.spiele(); return JSON.stringify(T2.k.zustand()); }; if (mz(0) === mz(10)) f.push('Zustand sieht die Musik nicht'); }
    const s = {}; for (const wie of ['nichts', 'beutel', 'gitarre', 'musik', 'lager0', 'lager1']) s[wie] = ps(wie); if (new Set(Object.values(s)).size !== 6) f.push('Prüfsummen nicht alle verschieden: ' + JSON.stringify(s)); if (ps('nichts') !== s.nichts) f.push('Prüfsumme nicht fest'); }
  // Lauf 5, zweiter Prüfer (v12, v13, v16): die Prüfsumme sieht jede Stelle und jeden Platz der Musik; eine Welt, die an Tag 5 beginnt, hat die Flaschen von Tag 5
  { const T = welt({ saat: 9, gitarre: true }); bis(T.W, 1, 10); an(T.W, FREI[0], FREI[1]); T.k.spiele(); minuten(T.W, 7); T.k.hoere_auf(); const s0 = T.W.pruefsumme(), q = T.k.stellen[5], n0 = q.n;
    q.n = (n0 + 1) % (SOLL.liegen_max + 1); const s1 = T.W.pruefsumme(); q.n = n0; const P0 = T.k.plaetze[0]; if (!P0) f.push('Fall leer: kein Platz der Musik'); else { P0.n++; const s2 = T.W.pruefsumme(); P0.n--; if (s2 === s0) f.push('Prüfsumme sieht die Lieder eines Platzes nicht'); }
    if (s1 === s0) f.push('Prüfsumme sieht die Flaschen einer Stelle nicht'); }
  { const T = welt({ saat: 7, start: 5 * TAG + 3600 }); minuten(T.W, 2); let ab = 0; for (const q of T.k.stellen) if (q.n !== KK.neu_flaschen(7, 5, q.id)) ab++; if (ab) f.push('Spielstart an Tag 5: ' + ab + ' Stellen nicht nach dem festen Zufall von Tag 5'); }
  if (!f.length && !MUT && !arg('--kern') && !arg('--npc')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kleinkram-probelauf.json'), JSON.stringify(Object.assign({ stand: 'test/k3-kleinkram.cjs' }, p1)) + '\n');
  pruef('K9 Daten und Gleichlauf', !f.length, beleg.join('; ') + (p1 ? '; Probelauf zweimal ' + p1.summe + ' (' + p1.flaschen + ' Flaschen, Pfand ' + (p1.pfand_pf / 100).toFixed(2) + ' DM, Musik ' + (p1.musik_pf / 100).toFixed(2) + ' DM, Tagelohn ' + (p1.tagelohn_pf / 100).toFixed(2) + ' DM)' : '') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
}

// ---------- K10 Befunde des zweiten Prüfers (Lauf 5, 28.11.2026): jeder Fall am alten Kern einzeln rot gemessen (F79, art/karte3/kleinkram-ausgangswert-lauf5.txt) ----------
const K10 = {};
{
  const f = [], LGR = LAGER[0], K = KIOSK[0], fall = (n, fn) => { const g0 = f.length; try { fn(); } catch (e) { f.push(n + ': Abbruch ' + e.message); } K10[n] = f.length === g0; };
  // B1 – Tagelohn, dann eine Schicht der Anstellung im selben Betrieb, Zeitsprung über ihr Ende: kein Tagelohn (die Schicht endet im selben Schritt, in dem der Kleinkram rechnet)
  fall('B1 Schicht im Zeitsprung beendet den Tagelohn', () => { const T = welt(); bis(T.W, 1, 0, LGR.auf.werktag[0]); vor(T.W, LGR); const s1 = T.a.annehmen(LGR.id), b0 = bar(T.g), r = T.k.anheuern(LGR.id), s2 = T.a.beginnen();
    T.W.uhr.t += 9 * 3600; T.W.laufe(120); const b1 = bar(T.g), z = T.k.zuletzt.tagelohn;
    if (!s1.ok || !r.ok || !s2.ok) f.push('B1 Fall leer: ' + JSON.stringify([s1, r, s2])); else if (b1.w !== b0.w || T.k.tagelohn || !z || z.grund !== 'schicht') f.push('B1 Tagelohn neben der Schicht: +' + (b1.w - b0.w) + ' schwarz, ' + JSON.stringify(z)); });
  // B2 – Musik, dann eine Schicht, Zeitsprung über ihr Ende: die Musik ist zu Ende, kein Lied aus der Schichtzeit bezahlt
  fall('B2 Schicht im Zeitsprung beendet die Musik', () => { const T = welt({ gitarre: true }); T.zs.leute = 100; bis(T.W, 1, 10); vor(T.W, K); const s1 = T.a.annehmen(K.id), r = T.k.spiele(), m0 = T.k.z.musik_pf, s2 = T.a.beginnen();
    T.W.uhr.t += 9 * 3600; T.W.laufe(120); const m1 = T.k.z.musik_pf;
    if (!s1.ok || !r.ok || !s2.ok) f.push('B2 Fall leer: ' + JSON.stringify([s1, r, s2])); else if (T.k.musik || m1 !== m0) f.push('B2 Musik neben der Schicht: läuft ' + !!T.k.musik + ', Münzen +' + (m1 - m0)); });
  // B3 – Tagelohn und Musik nicht zugleich (dieselbe Zeit zweimal bezahlt)
  fall('B3 Tagelohn und Musik nicht zugleich', () => { const T = welt({ gitarre: true }); bis(T.W, 1, 0, LGR.auf.werktag[0]); vor(T.W, LGR); const r = T.k.anheuern(LGR.id); erwarte(f, 'B3 spielen im Tagelohn', T.k.spiele(), 'tagelohn_laeuft'); T.k.aufgeben();
    const T2 = welt({ gitarre: true }); bis(T2.W, 1, 0, LGR.auf.werktag[0]); vor(T2.W, LGR); const s = T2.k.spiele(); erwarte(f, 'B3 anheuern beim Spielen', T2.k.anheuern(LGR.id), 'spielt'); if (!r.ok || !s.ok) f.push('B3 Fall leer: ' + JSON.stringify([r, s])); });
  // B4 – den Betrieb während des Tagelohns kaufen: der Tagelohn endet ohne Geld (kein Tagelohn im eigenen Betrieb)
  fall('B4 Betrieb im Tagelohn gekauft', () => { const T = welt(), TK = wahl(l => SOLL.tagelohn_arten.includes(l.art) && T.b.kaufbar(l.id))[0]; if (!TK) { f.push('B4 Fall leer: kein kaufbarer Betrieb'); return; }
    bis(T.W, 1, 0, TK.auf.werktag[0]); T.g.schoepfe('sp:bar', pf(5e6), 's', 'entwickler'); vor(T.W, TK); const r = T.k.anheuern(TK.id); minuten(T.W, 30); vor(T.W, TK); const b0 = bar(T.g).w, kz = T.b.kaufen(TK.id); minuten(T.W, SOLL.tagelohn_min);
    const z = T.k.zuletzt.tagelohn; if (!r.ok || !kz.ok) f.push('B4 Fall leer: ' + JSON.stringify([r, kz])); else if (bar(T.g).w !== b0 || T.k.tagelohn || !z || z.grund !== 'eigener_betrieb') f.push('B4 Tagelohn im gekauften Betrieb: +' + (bar(T.g).w - b0) + ' schwarz, ' + JSON.stringify(z)); });
  // B5 – ein Lied, das am Abend endet und erst nach Mitternacht abgerechnet wird (Zeitsprung), zählt für den alten Tag: am neuen Tag gibt es an der Stelle 20 Lieder mit Geld
  fall('B5 Lied vom Vortag zählt nicht für den neuen Tag', () => { const T = welt({ gitarre: true }); T.zs.leute = 100; const P = FREI; bis(T.W, 1, 21, 50); an(T.W, P[0], P[1]); T.k.spiele(); T.W.uhr.t = 2 * TAG + 9 * 3600; T.W.laufe(60); T.k.hoere_auf(); minuten(T.W, 1);
    const a0 = T.ev.filter(e => e.art === 'kleinkram_lied').length; T.k.spiele(); minuten(T.W, 3 * 25 + 1); T.k.hoere_auf(); minuten(T.W, 1); const n = T.ev.filter(e => e.art === 'kleinkram_lied').slice(a0).filter(e => e.daten.pf > 0).length;
    if (n !== SOLL.platz_lieder) f.push('B5 am neuen Tag ' + n + ' Lieder mit Geld statt ' + SOLL.platz_lieder + ' (das Lied vom Vortag zählte mit)'); });
  pruef('K10 Befunde des zweiten Prüfers', !f.length, Object.entries(K10).map(([n, ok]) => (ok ? '✔ ' : '✗ ') + n).join(' · ') + (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : ''));
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kleinkram-ausgangswert-lauf5.txt'), 'Ausgangswert K10 am Kern Fassung 1 (Lauf 5, ' + new Date().toISOString() + '):\n' + Object.entries(K10).map(([n, ok]) => (ok ? '  grün ' : '  ROT  ') + n).join('\n') + '\n' + f.join('\n') + '\n');
}

// ---------- K1 Geld stimmt: zwei Welten mit und ohne Kleinkram über einen Monatswechsel – jeder Topf außer Bargeld des Spielers und Topf der Bewohner nach jedem Spieltag gleich (LA6) ----------
let langlauf = '';
{
  const f = [], K = KIOSK[0], LGR = LAGER[0], TAGE = 34;
  const lauf = mit => { const T = welt({ saat: 5, gitarre: true }), tage = [], je = { pfand: 0, musik: 0, tagelohn: 0, flaschen: 0 }; T.zs.leute = mit ? 6 : 0;
    for (let d = 0; d < TAGE; d++) {
      // Tagelohn (werktags und samstags beim Öffnen), danach eine Runde Flaschen an 12 Stellen, abgeben am Kiosk, 10 Lieder an einem freien Ort
      if (d % 7 < 6) { bis(T.W, d, 0, LGR.auf.werktag[0]); vor(T.W, LGR); const b0 = bar(T.g); if (mit) T.k.anheuern(LGR.id); bis(T.W, d, 0, LGR.auf.werktag[0] + SOLL.tagelohn_min + 2); je.tagelohn += bar(T.g).w - b0.w; }
      bis(T.W, d, 12); if (mit) { const E = einzeln(T, 1).slice(0, 12); for (const q of E) { an(T.W, q.x, q.y); minuten(T.W, 1); } } else minuten(T.W, 12);
      vor(T.W, K); if (mit) { const b0 = bar(T.g), n = T.k.beutel, r = T.k.abgeben(K.id); if (r && r.ok) { je.pfand += bar(T.g).s - b0.s; je.flaschen += n; } }
      bis(T.W, d, 14); an(T.W, FREI[0], FREI[1]); const b0 = bar(T.g); if (mit) T.k.spiele(); minuten(T.W, 31); if (mit) T.k.hoere_auf(); je.musik += bar(T.g).s - b0.s;
      bis(T.W, d + 1, 0); merke(T, 'K1 ' + (mit ? 'mit' : 'ohne') + ' Tag ' + d); const r = new Map(); for (const [id, t] of T.g.t) r.set(id, t.s + t.w); tage.push(r);
    }
    return { T, tage, je, pid: T.w.pool.id }; };
  const o = lauf(false), m = lauf(true), ende = TAGE - 1; let abw = 0, erste = '';
  for (let d = 0; d < TAGE; d++) for (const [id, v] of o.tage[d]) { if (id === 'sp:bar' || id === o.pid) continue; const v2 = m.tage[d].get(id); if (v2 !== v) { abw++; if (!erste) erste = 'nach Tag ' + d + ' ' + id + ': ' + v2 + ' statt ' + v + ' Pf'; } }
  if (o.tage[0].size < 1000) f.push('Fall leer: nur ' + o.tage[0].size + ' Töpfe');
  if (abw) f.push(abw + ' Topf-Stände weichen ab (erste: ' + erste + ') – der Kleinkram verändert die Stadt');
  const summe = m.je.pfand + m.je.musik + m.je.tagelohn, wt = Array.from({ length: TAGE }, (_, d) => d).filter(d => d % 7 < 6).length;
  if (m.je.tagelohn !== wt * SOLL.tagelohn_pf) f.push('Fall leer: Tagelohn ' + m.je.tagelohn + ' statt ' + wt * SOLL.tagelohn_pf + ' Pf an ' + wt + ' Tagen'); if (!(m.je.flaschen > 100) || m.je.pfand !== m.je.flaschen * SOLL.pfand_pf) f.push('Fall leer: Pfand ' + m.je.pfand + ' Pf für ' + m.je.flaschen + ' Flaschen'); if (!(m.je.musik > 0)) f.push('Fall leer: Musik ' + m.je.musik);
  if (m.tage[ende].get('sp:bar') - o.tage[ende].get('sp:bar') !== summe) f.push('Bargeld des Spielers +' + (m.tage[ende].get('sp:bar') - o.tage[ende].get('sp:bar')) + ' statt +' + summe);
  if (o.je.pfand || o.je.musik || o.je.tagelohn) f.push('Geld ohne Kleinkram: ' + JSON.stringify(o.je));
  langlauf = TAGE + ' Tage mit und ohne Kleinkram: jeder der ' + o.tage[0].size + ' Töpfe außer Bargeld und Topf der Bewohner an jedem Tag gleich; je Tag im Mittel Pfand ' + (m.je.pfand / TAGE / 100).toFixed(2) + ' DM (' + (m.je.flaschen / TAGE).toFixed(1) + ' Flaschen an 12 Stellen), Musik ' + (m.je.musik / TAGE / 100).toFixed(2) + ' DM (10 Lieder, 6 Passanten), Tagelohn ' + (SOLL.tagelohn_pf / 100).toFixed(2) + ' DM an ' + wt + ' Tagen';
  for (const x of f) geldFehler.push(x);
}
pruef('K1 Geld stimmt', !geldFehler.length, (geldFehler.length ? 'FEHLER ' + geldFehler.slice(0, ZEIG).join(' · ') + ' · ' : 'geld.pruefe(), wirtschaft.pruefe() und kleinkram.pruefe() nach jedem Fall 0; ') + langlauf);

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-kleinkram-mutationen.cjs'))) {
  const MU = require('./k3-kleinkram-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kleinkram-mut-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' ist keine Zeile mit 4 Texten (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-kleinkram-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('npc.js') ? '--npc' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    // ein Kern, der nicht lädt oder abbricht, ist keine erkannte Mutation (F68, F73): es zählt nur eine rote Prüfung
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));   // höchstens 2 gleichzeitig
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/kleinkram-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + langlauf + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
