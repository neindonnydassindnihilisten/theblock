// THE BLOCK – Prüfung NPC II: Beförderung, Erinnerung, Gerüchte, Ansprechen / Bedrohen / Berauben / Bestechen, Plaudern, Benannte sichtbar
// (Gamedesign-Lauf 6, 26.11.2026, Auftrag 2026-11-26-0019-gamedesign; Bauzettel docs/plan/bauzettel-npc2-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/npc2-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-npc2-mutationen.cjs;
// eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68).
// Sollwerte stehen in der Tabelle SOLL dieses Tests (F66): Anteile, Schwellen, Erinnerung, Gerücht und Plangültigkeit rechnet der Test selbst nach.
// Daten wie die Probe-Spieldatei (F58): Gehwegnetz gerundet wie welt3.py, npc-daten.json, npc2-daten.json, Belegung, lage.json, Geld mit den Haus-Töpfen von Wirtschaft I.
// Aufruf: node test/k3-npc2.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')); const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')); const { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const N3 = require(path.join(ROOT, 'src/k3/npc.js')), L3 = require(path.join(ROOT, 'src/k3/leute.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js'));
const A_ = process.argv, MUT = A_.includes('--mutation');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const ND = lies('art/karte3/npc-daten.json'), ND2 = lies('art/karte3/npc2-daten.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json'), WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/npc2.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['B1 Beförderung', 'B2 Erinnerung', 'B3 Gerüchte', 'B4 Ansprechen', 'B5 Bedrohen und Berauben', 'B6 Geld', 'B7 Plaudern', 'B8 Benannte sichtbar', 'B9 Freunde', 'B10 Gleichlauf und unberührt', 'B11 Benannte voll: Schweigen als Zahl'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 und 5 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = {
  wohnung_m: 300, max: 3000, kontakt_m: 3,
  erinnerung: { erkennt: -10, freundlich: 5, bedroht: -40, beraubt: -60, bestochen: 10, abgelehnt: -10, grenze: 100, halb_tage: 7, freund_anteil: 0.5 },
  taeter_spieler: ['ueberfall_laden', 'schutzgeld_gefordert', 'schutzgeld_abgeholt', 'bedrohung', 'raub_passant'],
  schwere: { ueberfall_laden: 3, schutzgeld_gefordert: 1, schutzgeld_abgeholt: 1, bedrohung: 1, raub_passant: 2, geld_ueberfall_spieler: 2 },
  geruecht: { je_sehendem: 2, max_je_tat: 20, tragen: 2, deckel: 0.5, halb_tage: 7, vorfall_tage: 7 },
  hoerensagen_mag: -20, hoerensagen_angst: 10,
  ansprechen: p => ({ freundlich: 50 + p.mag - 0.3 * p.jaehzorn, knapp: 30, abweisend: 10 + 0.3 * p.jaehzorn - p.mag, ausweichen: p.mag < -30 ? 0.5 * p.angst : 0 }),
  bedrohen: p => ({ nachgeben: p.angst + 20 + (p.kennt ? 20 : 0), fliehen: 0.5 * p.angst, wehren: p.alter === 'alt' ? 0 : p.jaehzorn * (1 - p.angst / 100) * 0.8, melden: 0.4 * p.gesetz }),
  steht_s: 4, schweigt_tage: { eingeschuechtert: 7, bestochen: 14 },
  beute_dm: { arm: [5, 40], einfach: [20, 120], wohlhabend: [50, 300] },
  bestechen: (gesetz, s, mag, f) => (10 + 0.5 * gesetz * s) * (mag < -30 ? 2 : 1) * f, bestechen_faktor: [0.8, 1.2], melden_ab_gesetz: 60,
  plaudern: { abstand_m: 2, dauer: [8, 20], anteil: [0.02, 0.06], pause_s: 120 },
  sichtbar: { ring: [35, 110], erste_m: 15, unterwegs_m: 30, draussen_m: 60, nachlauf_s: 1.5 },
  freunde_max: 9, freund_hilft_m: 30,
  fuss_sha1: 'c8f4f3729e1923b6c68bbbbfb9d23b3513dbb4a8', leute_sha1: 'be315da51dbbe11fc63334e0bc11f54e79779102'
};
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung NPC II (test/k3-npc2.cjs) ===');
let M2; try { M2 = require(KERN); if (!M2.Npc2) throw new Error('kein Npc2 im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/npc2-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Gehwegnetz genau wie in der Spieldatei (welt3.py, D['k3f']) ----------
const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8'));
const gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
// ---------- eigene Hilfen des Tests ----------
const innen = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
const viertelVon = (x, y) => LG.viertel.findIndex(v => innen(v.p, x, y));
const HAUS = new Map(ND2.haeuser.map(h => [h[0], h]));
const PERS = new Map(ND2.personen.map(p => [p.id, p]));
const klasse = a => a < 25 ? 'jung' : a >= 60 ? 'alt' : 'mittel';
const wo = (pers, t) => L3.Leute.prototype.wo.call({ p: [pers], orte: ND2.orte }, 0, t);
const sichtbarerZustand = (l) => l && l.x !== null && ((l.unterwegs && l.mittel === 'fuss') || (!l.unterwegs && (l.taetigkeit === 'draussen' || l.taetigkeit === 'treffen')));
const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
function welt(x, y, o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 3 }); W.uhr.t = (o.tag ?? 1) * TAG + (o.stunde ?? 14) * 3600; W.spieler = { x, y, blick: 0 };
  const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: o.faktor ?? 1.5 }); W.melde_an('fuss', 'leute', F);
  const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
  const g = new G3.Geld({ orte: GO }), w = new W3.Wirtschaft({ daten: WD, tabellen: TAB, geld: g });
  let n2 = null;
  if (o.mitNpc2 !== false) { n2 = new M2.Npc2(F, n, Object.assign({ daten: ND2, geld: g, wuerfel: K3.wuerfel, Leute: L3.Leute }, o.opt || {})); W.melde_an('npc2', 'leute', n2); n2.verbinde(W); }
  const ev = []; W.ereignisse.hoere(e => ev.push(e));
  return { W, F, n, n2, g, w, ev };
}
const echt = (T, s) => { const k = Math.round(s * 30); for (let i = 0; i < k; i++) T.W.schritt(); };
// ein Läufer auf dem nächsten Gehweg bei (x, y); Spieler 1 m daneben
function laeufer(T, x, y, profil, nah = 1) {
  const F = T.F; let best = null, bd = 1e9;
  for (const g of F.gehwege) { const d = Math.hypot(g.x - x, g.y - y); if (d < bd) { bd = d; best = g; } }
  const m = F.neu(best.i, best.l / 2, true), q = F.lage(m);
  if (profil) m.npc = Object.assign({ gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 30, gesetz: 50 }, profil);
  T.W.spieler = { x: q.x + nah, y: q.y, blick: Math.PI };
  return m;
}
const P0 = (() => { const O = n => LG.orte.find(o => o.n.startsWith(n)).p; return { markt: O('Markt'), bahnhof: O('Bahnhof') }; })();
const kioskBei = (x, y) => WD.laeden.filter(l => l.art === 'kiosk' && ND.laeden[l.id] && ND.laeden[l.id][2]).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
const nullGeld = g => { const p = g.pruefe(); return Object.values(p).every(v => v === 0) ? null : p; };
const anteil = (c, k, n) => (c[k] || 0) / n;
function erwartet(gw) { const s = Object.values(gw).reduce((a, b) => a + Math.max(0, b), 0), r = {}; for (const [k, v] of Object.entries(gw)) r[k] = Math.max(0, v) / s; return r; }

// ---------- gemeinsamer Fall: Überfall am Kiosk nahe dem Markt mit Zeugen (Tag 1, 14 Uhr) ----------
// belebteste Stelle am Markt (welt3.py, gemessen 25.11.2026): der Laden mit Tür, der ihr am nächsten liegt
const MKD = [1102.5, 1732.5], K = WD.laeden.filter(l => ND.laeden[l.id] && ND.laeden[l.id][2]).sort((a, b) => Math.hypot(ND.laeden[a.id][0] - MKD[0], ND.laeden[a.id][1] - MKD[1]) - Math.hypot(ND.laeden[b.id][0] - MKD[0], ND.laeden[b.id][1] - MKD[1]))[0], KT = ND.laeden[K.id];
const U = welt(KT[0], KT[1], { faktor: 3, saat: 7 });
echt(U, 10);
const t_u0 = U.W.uhr.t;
U.W.ereignisse.melde('ueberfall_laden', { x: K.x, y: K.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: K.id } });
echt(U, 0.2);
const ZU = U.n.zeugen.filter(z => z.art === 'ueberfall_laden');
const t_u = U.W.uhr.t;

// ---------- B1 Beförderung ----------
{
  const f = [], n2 = U.n2;
  const zNr = new Set(ZU.map(z => z.nr));
  if (zNr.size < 3) f.push('zu wenige Zeugen im Fall: ' + zNr.size);
  for (const nr of zNr) if (!n2.id_von(nr)) f.push('Zeuge ' + nr + ' nicht befördert');
  const fremd = U.F.leute.filter(m => !zNr.has(m.nr)), vor = n2.befoerderte.filter(r => !zNr.has(r.nr));
  if (vor.length) f.push(vor.length + ' ohne Kontakt befördert');
  if (n2.befoerderte.length !== new Set(n2.befoerderte.map(r => r.nr)).size) f.push('ein Läufer mehrfach befördert');
  // Kontakt: ansprechen eines Nicht-Zeugen
  const m1 = fremd.find(m => U.F.K[m.e][2] === 'gehweg');
  if (m1) { const q = U.F.lage(m1); U.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; U.n2.ansprechen(m1); if (!n2.id_von(m1.nr)) f.push('angesprochen, nicht befördert'); const id = n2.id_von(m1.nr); U.n2.ansprechen(m1); if (n2.id_von(m1.nr) !== id) f.push('zweimal befördert'); }
  // jeder Beförderte: Wohnung, Vorbild, Plan, ab_tag, Profil
  let geprueft = 0;
  for (const r of n2.befoerderte) {
    geprueft++;
    const h = HAUS.get(r.haus); if (!h) { f.push(r.id + ': Haus ' + r.haus + ' fehlt'); continue; }
    if ('H:' + r.haus !== r.wohnung) f.push(r.id + ': Wohnung ' + r.wohnung);
    const d = Math.hypot(h[1] - r.ort[0], h[2] - r.ort[1]), naechstes = Math.min(...ND2.haeuser.map(k => Math.hypot(k[1] - r.ort[0], k[2] - r.ort[1])));
    if (d > SOLL.wohnung_m && d > naechstes + 0.01) f.push(r.id + ': Wohnung ' + d.toFixed(0) + ' m weg');
    const vb = PERS.get(r.vorbild); if (!vb) { f.push(r.id + ': Vorbild fehlt'); continue; }
    if (vb.viertel !== h[3]) f.push(r.id + ': Vorbild aus ' + vb.viertel + ' statt ' + h[3]);
    if (vb.crew) f.push(r.id + ': Vorbild ist Crew ' + vb.crew);
    const gleich = ND2.personen.some(p => !p.crew && p.viertel === h[3] && p.schicht === h[4] && klasse(p.alter) === r.profil.alter);
    if (gleich && (vb.schicht !== h[4] || klasse(vb.alter) !== r.profil.alter)) f.push(r.id + ': Vorbild passt nicht (Schicht/Alter)');
    if (r.arbeit !== vb.arbeit || r.kneipe !== vb.kneipe || r.lage !== vb.lage) f.push(r.id + ': Arbeit/Kneipe/Lage nicht vom Vorbild');
    for (const [art, pl] of Object.entries(r.plan)) {
      if (!pl.length || pl[0][0] !== 0 || pl[pl.length - 1][1] !== 1440) f.push(r.id + ' ' + art + ': Plan nicht 0–1440');
      for (let i = 1; i < pl.length; i++) if (pl[i][0] !== pl[i - 1][1]) f.push(r.id + ' ' + art + ': Lücke bei ' + pl[i][0]);
      for (const s of pl) { if (!ND2.orte[s[3]]) f.push(r.id + ': Ort ' + s[3] + ' unbekannt'); if (vb.wohnung !== r.wohnung && s[3] === vb.wohnung) f.push(r.id + ': Wohnung des Vorbilds im Plan'); }
      if (JSON.stringify(pl.map(s => [s[0], s[1], s[2], s[4]])) !== JSON.stringify(vb.plan[art].map(s => [s[0], s[1], s[2], s[4]]))) f.push(r.id + ' ' + art + ': Zeiten nicht vom Vorbild');
    }
    if (!JSON.stringify(r.plan).includes('"' + r.wohnung + '"')) f.push(r.id + ': neue Wohnung nicht im Plan');
    if (r.ab_tag !== Math.floor(r.t / TAG) + 1) f.push(r.id + ': gilt ab Tag ' + r.ab_tag);
  }
  for (const z of ZU) { const r = n2.rec(n2.id_von(z.nr)), m = U.F.leute.find(q => q.nr === z.nr); if (r && m && JSON.stringify(r.profil) !== JSON.stringify(m.npc)) f.push('Profil geändert bei ' + r.id); }
  // Obergrenze und Spielstart (Tag 0)
  const T0 = welt(P0.bahnhof[0], P0.bahnhof[1], { tag: 0, stunde: 8, opt: { max: 3 } }); echt(T0, 1);
  const ms = []; for (let i = 0; i < 5; i++) { const m = laeufer(T0, P0.bahnhof[0] + i * 25, P0.bahnhof[1], { angst: 30 }); T0.n2.ansprechen(m); ms.push(m); }
  const nb = ms.filter(m => T0.n2.id_von(m.nr)).length;
  if (nb !== 3 || T0.n2.z.voll !== 2) f.push('Obergrenze: ' + nb + ' befördert, voll ' + T0.n2.z.voll);
  if (T0.n2.befoerderte.some(r => r.ab_tag !== 1)) f.push('Tag 0: ab_tag ' + T0.n2.befoerderte.map(r => r.ab_tag));
  { let a = null; for (let i = 0; i < 30 && !(a && a.ausgang === 'nachgeben'); i++) { const m = laeufer(T0, P0.bahnhof[0] + i, P0.bahnhof[1] + 40, { angst: 100, jaehzorn: 0, gesetz: 0 }); a = T0.n2.berauben(m); T0.n.r.delete(m.nr); } if (!a || a.ausgang !== 'nachgeben' || !(a.beute_pf > 0)) f.push('voll: Raub bringt ' + JSON.stringify(a)); }
  pruef('B1 Beförderung', !f.length, zNr.size + ' Zeugen → ' + zNr.size + ' Beförderte, ohne Kontakt keiner (' + fremd.length + ' Läufer), ' + geprueft + ' geprüft (Wohnung bis ' + SOLL.wohnung_m + ' m, Vorbild aus dem Viertel, Plan lückenlos, ab morgen, Profil gleich); Obergrenze 3 von 5, Tag 0 ab Tag 1' + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}
// ---------- B2 Erinnerung ----------
{
  const f = [], n2 = U.n2, E = SOLL.erinnerung;
  // nur wer dich erkennen kann (sah, höchstens 25 m: Beschreibung von NPC I), mag dich danach weniger; die anderen merken sich nur den Vorfall
  const je = new Map(); for (const z of ZU) je.set(z.nr, (je.get(z.nr) || 0) + (z.beschreibung ? E.erkennt * SOLL.schwere.ueberfall_laden : 0));
  for (const z of ZU) { const r = n2.rec(n2.id_von(z.nr)); if (!r.letzter || r.letzter.art !== 'ueberfall_laden') f.push('Zeuge ' + r.id + ' ohne Vorfall'); if (r.kennt !== !!z.beschreibung && !r.kennt) f.push('Zeuge ' + r.id + ': kennt ' + r.kennt); }
  for (const [nr, soll] of je) { const id = n2.id_von(nr), r = n2.rec(id), soll2 = soll + (r.hoerensagen ? SOLL.hoerensagen_mag : 0); if (Math.abs(n2.mag(id, t_u) - soll2) > 0.01) f.push('Zeuge ' + id + ': ' + n2.mag(id, t_u) + ' statt ' + soll2); }
  // Abklingen: nach 7 Spieltagen die Hälfte
  let m0 = 0, m7 = 0;
  // Spieler als Opfer: Zeugen werden befördert, mögen ihn aber nicht weniger
  const T = welt(P0.markt[0], P0.markt[1], { faktor: 3, saat: 11 }); echt(T, 3);
  const zo = T.F.leute.slice(0, 4).map(m => ({ nr: m.nr, sah: true, hoerte: true, d: 5, reaktion: 'schauen' }));
  T.n2.verarbeite({ art: 'geld_ueberfall_spieler', nr: 9001 }, [T.W.spieler.x, T.W.spieler.y], zo);
  if (zo.length < 3) f.push('zu wenige Läufer für „Spieler als Opfer“');
  for (const z of zo) { const id = T.n2.id_von(z.nr); if (!id) f.push('Opfer-Zeuge nicht befördert'); else { const r = T.n2.rec(id); if (Math.abs(T.n2.mag(id, T.W.uhr.t) - (r.hoerensagen ? SOLL.hoerensagen_mag : 0)) > 0.01 || r.letzter) f.push('Spieler als Opfer: mag ' + T.n2.mag(id, T.W.uhr.t) + ', Vorfall ' + JSON.stringify(r.letzter)); } }
  if (T.n2.geruecht.some(x => x)) f.push('Spieler als Opfer: Gerücht ' + T.n2.geruecht.filter(x => x));
  // Kontakte: bedroht, beraubt, freundlich (einmal je Tag), bestochen / abgelehnt, Grenze
  const C = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 2 }); echt(C, 1);
  const mag = (m) => C.n2.mag(C.n2.id_von(m.nr), C.W.uhr.t), start = m => { C.n2.befoerdere(m, 'test'); const r = C.n2.rec(C.n2.id_von(m.nr)); r.mag = 0; r.t_mag = C.W.uhr.t; r.hoerensagen = false; return r; };
  let m = laeufer(C, P0.bahnhof[0], P0.bahnhof[1], { angst: 100, jaehzorn: 0, gesetz: 0 }); start(m); C.n2.bedrohen(m); if (Math.abs(mag(m) - E.bedroht) > 0.01) f.push('bedroht: ' + mag(m));
  { const id = C.n2.id_von(m.nr); m0 = C.n2.mag(id, C.W.uhr.t); m7 = C.n2.mag(id, C.W.uhr.t + E.halb_tage * TAG); if (Math.abs(m7 - m0 / 2) > 1 || !(m0 < -30)) f.push('nach 7 Tagen ' + m7 + ' statt ' + m0 / 2); }   // Abklingen: nach 7 Spieltagen die Hälfte
  m = laeufer(C, P0.bahnhof[0] + 30, P0.bahnhof[1], { angst: 100, jaehzorn: 0, gesetz: 0 }); start(m); C.n2.berauben(m); if (Math.abs(mag(m) - E.beraubt) > 0.01) f.push('beraubt: ' + mag(m));
  C.n2.berauben(m); C.n2.berauben(m); if (Math.abs(mag(m) + E.grenze) > 0.01) f.push('dreimal beraubt: ' + mag(m) + ' (Grenze −100)');
  let fr = 0, mf = null; for (let i = 0; i < 40 && fr < 2; i++) { const q = laeufer(C, P0.bahnhof[0] + 60, P0.bahnhof[1] + i, { angst: 0, jaehzorn: 0 }); start(q).mag = 80; const a = C.n2.ansprechen(q); if (a.ausgang === 'freundlich') { mf = q; fr++; } }
  if (mf) { const r = C.n2.rec(C.n2.id_von(mf.nr)); r.mag = 0; r.t_mag = C.W.uhr.t; r.gruss_tag = -1; let k = 0; for (let i = 0; i < 30; i++) { r.mag = 0; r.t_mag = C.W.uhr.t; const a = C.n2.ansprechen(mf); if (a.ausgang === 'freundlich') { k++; if (k === 1 && Math.abs(mag(mf) - E.freundlich) > 0.01) f.push('freundlich: ' + mag(mf)); if (k === 2) { if (Math.abs(mag(mf)) > 0.01) f.push('zweimal am Tag +5'); break; } } } }
  else f.push('keine freundliche Antwort bei mag 80');
  C.g.schoepfe('sp:bar', 100000, 'w', 'entwickler');
  m = laeufer(C, P0.bahnhof[0] + 90, P0.bahnhof[1], { gesetz: 0 }); start(m); let b = C.n2.bestechen(m, 500); if (b.ausgang !== 'nimmt' || Math.abs(mag(m) - E.bestochen) > 0.01) f.push('bestochen: ' + JSON.stringify(b) + ' mag ' + mag(m));
  m = laeufer(C, P0.bahnhof[0] + 120, P0.bahnhof[1], { gesetz: 100 }); start(m); b = C.n2.bestechen(m, 5); if (b.ausgang !== 'lehnt_ab' || Math.abs(mag(m) - E.abgelehnt) > 0.01) f.push('abgelehnt: ' + JSON.stringify(b) + ' mag ' + mag(m));
  // Freunde: halbe Wirkung, deren Freunde nichts
  let fall = null;
  for (const p of ND2.personen) { const fs1 = C.n2.freunde(p.id); if (fs1.length < 2) continue; const ff = fs1.flatMap(x => C.n2.freunde(x)).filter(x => x !== p.id && !fs1.includes(x)); if (ff.length) { fall = { p, fs1, ff }; break; } }
  if (!fall) f.push('kein Benannter mit Freunden von Freunden');
  else {
    const mb = laeufer(C, P0.bahnhof[0] + 150, P0.bahnhof[1], { angst: 100, jaehzorn: 0, gesetz: 0 }); C.n2.binde(mb, fall.p.id); C.n2.bedrohen(mb); echt(C, 0.1);
    for (const x of fall.fs1) if (Math.abs(C.n2.mag(x, C.W.uhr.t)) > 0.01) f.push('Freund ' + x + ' weiß es sofort: ' + C.n2.mag(x, C.W.uhr.t));
    C.W.uhr.t = (Math.floor(C.W.uhr.t / TAG) + 1) * TAG + 5; C.W.schritt();
    for (const x of fall.fs1) { if (Math.abs(C.n2.mag(x, C.W.uhr.t) - E.bedroht * E.freund_anteil) > 0.01) f.push('Freund ' + x + ' am nächsten Tag: ' + C.n2.mag(x, C.W.uhr.t)); const rf = C.n2.rec(x); if (!rf.letzter || rf.letzter.viertel !== -1) f.push('Freund ' + x + ' trägt das Gerücht: ' + JSON.stringify(rf.letzter)); }
    for (const x of fall.ff) if (Math.abs(C.n2.mag(x, C.W.uhr.t)) > 0.01) f.push('Freund des Freundes ' + x + ': ' + C.n2.mag(x, C.W.uhr.t));
  }
  pruef('B2 Erinnerung', !f.length, je.size + ' Zeugen des Überfalls (erkennt −30, sonst 0), nach 7 Tagen halb (' + m0 + ' → ' + m7.toFixed(1) + '), Spieler als Opfer: ' + zo.length + ' Zeugen ohne Änderung; bedroht −40, beraubt −60, Grenze −100, freundlich +5 einmal am Tag, bestochen +10, abgelehnt −10; Freunde halb (' + (fall ? fall.fs1.length : 0) + '), deren Freunde 0 (' + (fall ? fall.ff.length : 0) + ')' + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}
// ---------- B3 Gerüchte ----------
{
  const f = [], n2 = U.n2, G = SOLL.geruecht, v = viertelVon(KT[0], KT[1]);
  const sah = ZU.filter(z => z.sah).length, soll = Math.min(G.max_je_tat, G.je_sehendem * SOLL.schwere.ueberfall_laden * sah);
  const g0 = n2.geruecht.slice();
  if (Math.abs(g0[v] - soll) > 0.01) f.push('Viertel ' + LG.viertel[v].n + ': ' + g0[v] + ' statt ' + soll + ' (' + sah + ' sahen)');
  g0.forEach((x, i) => { if (i !== v && x !== 0) f.push('Gerücht in ' + LG.viertel[i].n + ': ' + x); });
  // ohne Zeugen, die sahen, und bei Streit nichts
  const T = welt(P0.markt[0], P0.markt[1], { faktor: 3, saat: 5 }); echt(T, 3);
  T.W.ereignisse.melde('streit', { x: T.W.spieler.x, y: T.W.spieler.y, reichweite: 30, dauer: 60, von: 'spieler' });
  T.W.ereignisse.melde('geld_ueberfall_spieler', { x: T.W.spieler.x, y: T.W.spieler.y, reichweite: 0, dauer: 60, von: 'geld', daten: {} }); echt(T, 0.3);
  if (T.n2.geruecht.some(x => x !== 0)) f.push('Gerücht ohne Tat des Spielers: ' + T.n2.geruecht.filter(x => x));
  const vA = viertelVon(T.W.spieler.x, T.W.spieler.y), OB = P0.bahnhof, vB = viertelVon(OB[0], OB[1]), li = T.F.leute.slice(0, 4).map(m => ({ nr: m.nr, sah: true, hoerte: true, d: 10, reaktion: 'schauen' }));
  T.n2.verarbeite({ art: 'ueberfall_laden', nr: 9002 }, OB, li);   // 4 Sehende × 2 × 3 = 24 → höchstens 20 je Tat, im Viertel des Orts (nicht des Spielers)
  if (vA === vB || vB < 0 || li.length < 4 || Math.abs(T.n2.geruecht[vB] - Math.min(G.max_je_tat, G.je_sehendem * 3 * li.length)) > 0.01 || T.n2.geruecht[vA] !== 0) f.push('Gerücht im Viertel des Orts: ' + JSON.stringify([vA, vB, T.n2.geruecht[vA], T.n2.geruecht[vB]]));
  // Weitertragen am nächsten Spieltag: test rechnet selbst (Abklingen, dann je Benanntem mit frischem Vorfall in die Viertel von Wohnung, Arbeit, Kneipe)
  const erwTag = (n2x, tagNeu) => { const halb = Math.pow(0.5, 1 / G.halb_tage), erw = n2x.geruecht.map(x => x * halb), schnapp = erw.slice();
    const vorf = n2x.alle().filter(r => r.letzter && r.letzter.t >= tagNeu * TAG - G.vorfall_tage * TAG && r.letzter.viertel >= 0).sort((a, b) => a.id < b.id ? -1 : 1);
    for (const r of vorf) for (const o of [r.wohnung, r.arbeit, r.kneipe]) { const O = o && ND2.orte[o]; if (!O || O.x === null) continue; const tv = viertelVon(O.x, O.y), sv = r.letzter.viertel; if (tv < 0 || tv === sv) continue; if (erw[tv] < schnapp[sv] * G.deckel) erw[tv] = Math.min(erw[tv] + G.tragen, schnapp[sv] * G.deckel); }
    return { erw, vorf }; };
  const { erw, vorf } = erwTag(n2, Math.floor(U.W.uhr.t / TAG) + 1);
  U.W.uhr.t = (Math.floor(U.W.uhr.t / TAG) + 1) * TAG + 5; U.W.schritt();
  const nach = n2.geruecht.slice(); let getragen = 0;
  nach.forEach((x, i) => { if (Math.abs(x - erw[i]) > 0.01) f.push('Tag 2, ' + LG.viertel[i].n + ': ' + x.toFixed(2) + ' statt ' + erw[i].toFixed(2)); if (i !== v && x > 0) getragen++; });
  if (!getragen) f.push('nicht weitergetragen (' + vorf.length + ' Benannte mit Vorfall)');
  // Deckel beim Weitertragen: kleines Gerücht (4), viele Träger in ein anderes Viertel → dort höchstens die Hälfte
  { const T3 = welt(P0.markt[0], P0.markt[1], { saat: 41 }); echt(T3, 1); const sv = viertelVon(P0.markt[0], P0.markt[1]); T3.n2.geruecht[sv] = 4;
    const tr = ND2.personen.filter(p => { const O = ND2.orte[p.wohnung]; const tv = viertelVon(O.x, O.y); return tv >= 0 && tv !== sv; }).slice(0, 6);
    for (const p of tr) T3.n2.rec(p.id).letzter = { art: 'ueberfall_laden', t: T3.W.uhr.t, viertel: sv };
    const tg = Math.floor(T3.W.uhr.t / TAG) + 1, e3 = erwTag(T3.n2, tg).erw; T3.W.uhr.t = tg * TAG + 5; T3.W.schritt();
    T3.n2.geruecht.forEach((x, i) => { if (Math.abs(x - e3[i]) > 0.01) f.push('Deckel, ' + LG.viertel[i].n + ': ' + x.toFixed(2) + ' statt ' + e3[i].toFixed(2)); });
    if (Math.max(...T3.n2.geruecht.filter((x, i) => i !== sv)) > 4 * 0.5 + 1e-9) f.push('Weitertragen über die Hälfte des Ursprungs'); }
  // Abklingen ohne neue Taten über 7 Tage im Ursprungsviertel und Grenze 100
  const a0 = n2.geruecht[v]; for (let d = 2; d <= 8; d++) { U.W.uhr.t = (Math.floor(U.W.uhr.t / TAG) + 1) * TAG + 5; U.W.schritt(); }
  const a7 = n2.geruecht[v]; if (Math.abs(a7 / a0 - 0.5) > 0.02) f.push('7 Tage: ' + (a7 / a0).toFixed(3) + ' statt 0,5');
  for (let k = 0; k < 12; k++) { U.W.ereignisse.melde('ueberfall_laden', { x: K.x, y: K.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: K.id } }); echt(U, 0.1); }
  if (n2.geruecht.some(x => x < 0 || x > 100)) f.push('außerhalb 0–100: ' + Math.max(...n2.geruecht));
  pruef('B3 Gerüchte', !f.length, 'Überfall mit ' + sah + ' Sehenden → ' + g0[v] + ' in ' + LG.viertel[v].n + ', sonst 0; Streit und Spieler als Opfer: 0; am nächsten Tag in ' + getragen + ' Viertel weitergetragen (' + vorf.length + ' Träger), 7 Tage später ' + (a7 / a0).toFixed(2) + ' des Werts; höchstens ' + Math.max(...n2.geruecht).toFixed(1) + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}
// ---------- B4 Ansprechen ----------
{
  const f = [], N = 1500;
  const T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 9, opt: { max: 100000 } }); echt(T, 1);
  const weit = laeufer(T, P0.bahnhof[0], P0.bahnhof[1], { angst: 30 }, 5); const a5 = T.n2.ansprechen(weit);
  if (a5.ausgang !== 'zu_weit' || T.n2.id_von(weit.nr)) f.push('5 m: ' + JSON.stringify(a5));
  const w35 = laeufer(T, P0.bahnhof[0] + 10, P0.bahnhof[1], { angst: 30 }, 3.5); const a35 = T.n2.ansprechen(w35); if (a35.ausgang !== 'zu_weit') f.push('3,5 m: ' + JSON.stringify(a35));
  // auf einem Übergang bleibt keiner stehen
  const iu = T.F.K.findIndex((e, i) => e[2] === 'uebergang' && Math.hypot(T.F.P[e[0]][0] - P0.bahnhof[0], T.F.P[e[0]][1] - P0.bahnhof[1]) < 200), mu = T.F.neu(iu, T.F.K[iu][3] / 2, true); mu.quert = true; mu.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 0, jaehzorn: 0, gesetz: 50 };
  let ue = 0; for (let i = 0; i < 20; i++) { const q = T.F.lage(mu); T.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; T.n.r.delete(mu.nr); T.n2.ansprechen(mu); T.n2.bedrohen(mu); T.n.r.delete(mu.nr); T.W.schritt(); if (T.F.leute.includes(mu) && T.F.K[mu.e][2] === 'uebergang' && mu.v === 0) ue++; }
  if (ue) f.push(ue + '× auf dem Übergang stehen geblieben');
  const fall = (prof, mag) => { const c = {}; for (let i = 0; i < N; i++) { const m = laeufer(T, P0.bahnhof[0] + (i % 40), P0.bahnhof[1] + Math.floor(i / 40), prof); T.n2.befoerdere(m, 'test'); const r = T.n2.rec(T.n2.id_von(m.nr)); r.mag = mag; r.t_mag = T.W.uhr.t; r.hoerensagen = false; const a = T.n2.ansprechen(m); c[a.ausgang] = (c[a.ausgang] || 0) + 1; T.F.entferne(m, 'test'); } return c; };
  const pA = { angst: 30, jaehzorn: 80 }, cA = fall(pA, 50), eA = erwartet(SOLL.ansprechen(Object.assign({ mag: 50 }, pA)));
  const pB = { angst: 80, jaehzorn: 50 }, cB = fall(pB, -60), eB = erwartet(SOLL.ansprechen(Object.assign({ mag: -60 }, pB)));
  for (const [c, e, nm] of [[cA, eA, 'A'], [cB, eB, 'B']]) for (const k of Object.keys(e)) if (Math.abs(anteil(c, k, N) - e[k]) > 0.035) f.push(nm + ' ' + k + ': ' + anteil(c, k, N).toFixed(3) + ' statt ' + e[k].toFixed(3));
  if (anteil(cA, 'freundlich', N) < 0.55) f.push('mag +50: freundlich nur ' + anteil(cA, 'freundlich', N));
  if (anteil(cB, 'ausweichen', N) + anteil(cB, 'abweisend', N) < 0.70) f.push('mag −60, ängstlich: ausweichen + abweisend nur ' + (anteil(cB, 'ausweichen', N) + anteil(cB, 'abweisend', N)).toFixed(2));
  // steht 4 s, Blick zu dir, dann altes Tempo
  let st = null;
  for (let i = 0; i < 40 && !st; i++) { const m = laeufer(T, P0.bahnhof[0] + 80, P0.bahnhof[1] + i * 3, { angst: 0, jaehzorn: 0 }); const v0 = m.v; T.n2.befoerdere(m, 'test'); const r = T.n2.rec(T.n2.id_von(m.nr)); r.mag = 80; r.t_mag = T.W.uhr.t; const a = T.n2.ansprechen(m); if (a.ausgang !== 'freundlich') continue;
    const sp = T.W.spieler; let steht = 0, blick = 0, nach = null; for (let k = 0; k < 6 * 30; k++) { T.W.schritt(); if (m.v === 0) { steht += 1 / 30; const q = T.F.lage(m); let w = Math.atan2(sp.y - q.y, sp.x - q.x) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))); blick = Math.max(blick, w); } else if (nach === null) nach = m.v; }
    st = { steht, blick: blick * 180 / Math.PI, v0, nach }; }
  if (!st || st.steht < SOLL.steht_s - 0.5 || st.steht > SOLL.steht_s + 0.5 || st.blick > 20 || st.nach !== st.v0) f.push('steht: ' + JSON.stringify(st));
  // zweimal hintereinander angesprochen: danach wieder das alte Tempo
  { const m = laeufer(T, P0.bahnhof[0] + 120, P0.bahnhof[1], { angst: 0, jaehzorn: 0 }), v0 = m.v; T.n2.ansprechen(m); T.n2.ansprechen(m); T.n.r.delete(m.nr); for (let k = 0; k < 6 * 30; k++) T.W.schritt(); if (!T.n.r.has(m.nr) && m.v !== v0) f.push('zweimal angesprochen: Tempo ' + m.v + ' statt ' + v0); }
  pruef('B4 Ansprechen', !f.length, 'bis 3 m (3,5 m und 5 m: ' + a35.ausgang + '); mag +50: ' + Object.entries(cA).map(([k, v]) => k + ' ' + (100 * v / N).toFixed(0) + ' %').join(', ') + '; mag −60 ängstlich: ' + Object.entries(cB).map(([k, v]) => k + ' ' + (100 * v / N).toFixed(0) + ' %').join(', ') + '; steht ' + (st ? st.steht.toFixed(2) : '–') + ' s, Blick ±' + (st ? st.blick.toFixed(0) : '–') + '°, danach altes Tempo' + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}
// ---------- B5 Bedrohen und Berauben ----------
{
  const f = [], N = 1500;
  const T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 13, opt: { max: 100000 } }); echt(T, 1);
  const fall = (prof, geld = false, hs = false) => { const c = {}; for (let i = 0; i < N; i++) { const m = laeufer(T, P0.bahnhof[0] + (i % 40), P0.bahnhof[1] + Math.floor(i / 40), prof); T.n2.befoerdere(m, 'test'); const r = T.n2.rec(T.n2.id_von(m.nr)); r.hoerensagen = hs; r.kennt = false; r.mag = 0; const a = geld ? T.n2.berauben(m) : T.n2.bedrohen(m); c[a.ausgang] = (c[a.ausgang] || 0) + 1; T.n.r.delete(m.nr); T.F.entferne(m, 'test'); } return c; };
  const pA = { angst: 80, jaehzorn: 20, gesetz: 50 }, cA = fall(pA), eA = erwartet(SOLL.bedrohen(Object.assign({ kennt: false }, pA)));
  const pB = { angst: 10, jaehzorn: 90, gesetz: 20 }, cB = fall(pB, true), eB = erwartet(SOLL.bedrohen(Object.assign({ kennt: false }, pB)));
  const pC = { angst: 40, jaehzorn: 90, gesetz: 20, alter: 'alt' }, cC = fall(pC);
  const pD = { angst: 30, jaehzorn: 60, gesetz: 40 }, cD = fall(pD, false, true), eD = erwartet(SOLL.bedrohen(Object.assign({}, pD, { angst: pD.angst + SOLL.hoerensagen_angst, kennt: true })));   // kennt dich vom Hörensagen
  for (const [c, e, nm] of [[cA, eA, 'ängstlich'], [cB, eB, 'mutig'], [cD, eD, 'Hörensagen']]) for (const k of Object.keys(e)) if (Math.abs(anteil(c, k, N) - e[k]) > 0.035) f.push(nm + ' ' + k + ': ' + anteil(c, k, N).toFixed(3) + ' statt ' + e[k].toFixed(3));
  if (anteil(cA, 'nachgeben', N) + anteil(cA, 'fliehen', N) < 0.70) f.push('ängstlich: nachgeben + fliehen ' + (anteil(cA, 'nachgeben', N) + anteil(cA, 'fliehen', N)).toFixed(2));
  if (anteil(cB, 'wehren', N) < 0.15) f.push('mutig: wehren ' + anteil(cB, 'wehren', N));
  if (cC.wehren) f.push('alt wehrt sich ' + cC.wehren + '×');
  // Folgen: nachgeben → schweigt 7 Tage, „will melden“ weg; wehren → einmischen, fliehen → fliehen, melden → melden + zeuge_will_melden
  const X = welt(KT[0], KT[1], { faktor: 3, saat: 31 }); echt(X, 10);
  X.W.ereignisse.melde('ueberfall_laden', { x: K.x, y: K.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: K.id } }); echt(X, 0.2);
  const zx = X.n.zeugen.filter(z => z.art === 'ueberfall_laden'), zeuge = zx.find(z => z.will_melden && X.F.leute.some(m => m.nr === z.nr)) || zx.find(z => X.F.leute.some(m => m.nr === z.nr)), mz = zeuge && X.F.leute.find(m => m.nr === zeuge.nr);
  let ok_s = null;
  if (mz) { X.n.zeugen.push({ ereignis: 9003, art: 'schutzgeld_gefordert', nr: mz.nr, sah: true, hoerte: true, d: 3, beschreibung: true, reaktion: 'melden', will_melden: true, t: X.W.uhr.t });
    mz.npc = Object.assign({}, mz.npc, { angst: 100, jaehzorn: 0, gesetz: 0 }); X.n.r.delete(mz.nr); let a; for (let i = 0; i < 30; i++) { const q = X.F.lage(mz); X.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; a = X.n2.bedrohen(mz); if (a.ausgang === 'nachgeben') break; X.n.r.delete(mz.nr); echt(X, 0.1); }
    const id = X.n2.id_von(mz.nr), t = X.W.uhr.t; ok_s = { a: a.ausgang, s6: X.n2.schweigt(id, t + 6 * TAG), s8: X.n2.schweigt(id, t + 8 * TAG), wm: X.n.zeugen.filter(z => z.nr === mz.nr && SOLL.taeter_spieler.includes(z.art) && z.will_melden).length, vorher: zeuge.will_melden };
    if (ok_s.a !== 'nachgeben' || !ok_s.s6 || ok_s.s8 || ok_s.wm) f.push('eingeschüchtert: ' + JSON.stringify(ok_s));
    echt(X, SOLL.steht_s + 0.5); const rf = X.n.r.get(mz.nr); if (X.F.leute.includes(mz) && (!rf || rf.art !== 'fliehen')) f.push('nach dem Nachgeben: ' + (rf && rf.art));
    // eine neue Tat, die er sieht: er ruft nicht die Polizei (NPC I fragt NPC II)
    mz.npc.gesetz = 100; mz.npc.angst = 0; if (!X.n.o.schweigt || !X.n.o.schweigt(mz)) f.push('NPC I weiß nicht, dass er schweigt');
    const e0 = X.ev.length; for (let k = 0; k < 4; k++) { X.n.r.delete(mz.nr); X.W.ereignisse.melde('ueberfall_laden', { x: K.x, y: K.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: K.id } }); echt(X, 0.1); const rr = X.n.r.get(mz.nr); if (rr && rr.art === 'melden') f.push('Eingeschüchterter ruft die Polizei'); }
    if (X.ev.slice(e0).some(e => e.art === 'zeuge_will_melden' && e.daten && e.daten.nr === mz.nr)) f.push('Eingeschüchterter meldet'); }
  // Bestochener Zeuge: seine Einträge verlieren „will melden“
  const zb = zx.find(z => z.nr !== (mz && mz.nr) && X.F.leute.some(m => m.nr === z.nr));
  if (zb) { const mb = X.F.leute.find(m => m.nr === zb.nr), q = X.F.lage(mb); X.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; X.g.schoepfe('sp:bar', 10000000, 'w', 'entwickler'); X.n.zeugen.push({ ereignis: 9004, art: 'bedrohung', nr: mb.nr, will_melden: true, t: X.W.uhr.t });
    const b = X.n2.bestechen(mb, 100000); if (b.ausgang !== 'nimmt' || X.n.zeugen.some(z => z.nr === mb.nr && SOLL.taeter_spieler.includes(z.art) && z.will_melden)) f.push('bestochen, meldet noch: ' + JSON.stringify(b)); }
  else f.push('kein zweiter Zeuge für Bestechen');
  if (!mz) f.push('Zeuge nicht mehr da');
  const PF = { wehren: { angst: 0, jaehzorn: 100, gesetz: 0 }, fliehen: { angst: 100, jaehzorn: 0, gesetz: 0 }, melden: { angst: 0, jaehzorn: 0, gesetz: 100 } };
  const T5 = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 37 }); echt(T5, 1);   // eigene Welt: die Anteile oben melden in einer Spielminute mehr Ereignisse, als der Kanal nimmt (Grenze 200)
  const folge = (aus) => { const T = T5; for (let i = 0; i < 60; i++) { const m = laeufer(T, P0.bahnhof[0] + 50, P0.bahnhof[1] + (i % 20), PF[aus]); T.n.r.delete(m.nr); const e0 = T.ev.length; const a = T.n2.bedrohen(m); echt(T, 0.1); if (a.ausgang !== aus) { T.n.r.delete(m.nr); T.F.entferne(m, 'test'); continue; } const r = T.n.r.get(m.nr); const ev = T.ev.slice(e0); T.F.entferne(m, 'test'); return { r: r && r.art, ev: ev.map(e => e.art + ':' + (e.daten && (e.daten.opfer ?? e.daten.nr))), nr: m.nr }; } return null; };
  const fw = folge('wehren'), ff = folge('fliehen'), fm = folge('melden');
  if (!fw || fw.r !== 'einmischen') f.push('wehren: ' + JSON.stringify(fw));
  if (!ff || ff.r !== 'fliehen') f.push('fliehen: ' + JSON.stringify(ff));
  if (!fm || fm.r !== 'melden' || !fm.ev.includes('zeuge_will_melden:' + fm.nr)) f.push('melden: ' + JSON.stringify(fm));
  for (const x of [fw, ff, fm]) if (x && !x.ev.includes('bedrohung:' + x.nr)) f.push('kein Ereignis „bedrohung“ mit Opfer: ' + JSON.stringify(x));
  // Ereignis mit Zeugen, das Opfer ist kein Zeuge (am Markt, viele Läufer)
  const V = welt(P0.markt[0], P0.markt[1], { faktor: 3, saat: 21 }); echt(V, 3);
  let zv = null; for (let k = 0; k < 20 && !zv; k++) { const ms = V.F.leute.filter(m => V.F.K[m.e][2] === 'gehweg'); const m = ms[k % ms.length]; if (!m) break; const q = V.F.lage(m); V.W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; V.n2.berauben(m); echt(V, 0.2); const z = V.n.zeugen.filter(z => z.art === 'raub_passant'); if (z.length) zv = { z: z.length, opfer: z.some(q2 => q2.nr === m.nr) }; }
  if (!zv || zv.opfer) f.push('Raub: Zeugen ' + JSON.stringify(zv));
  pruef('B5 Bedrohen und Berauben', !f.length, 'ängstlich: ' + Object.entries(cA).map(([k, v]) => k + ' ' + (100 * v / N).toFixed(0) + ' %').join(', ') + '; mutig, jähzornig (Geld her): ' + Object.entries(cB).map(([k, v]) => k + ' ' + (100 * v / N).toFixed(0) + ' %').join(', ') + '; alt wehrt sich ' + (cC.wehren || 0) + '×; eingeschüchtert schweigt 7 Tage (' + JSON.stringify(ok_s) + '); wehren/fliehen/melden → NPC I, Meldung; Raub: ' + (zv ? zv.z : 0) + ' Zeugen, Opfer nicht darunter' + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}
// ---------- B6 Geld ----------
{
  const f = [];
  const T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 17, opt: { max: 100000 } }); echt(T, 1);
  const g = T.g, bar = () => { const s = g.stand('sp:bar'); return s.s + s.w; }, st = id => { const s = g.stand(id); return { s: s.s, w: s.w }; };
  // Beute: im Rahmen der Schicht, höchstens der Haus-Topf, schwarz, genau vom Haus der Wohnung
  let n = 0, schichten = {}, leer = null;
  const ORTE6 = [P0.bahnhof, LG.orte.find(o => o.n.startsWith('Endstelle')).p, P0.markt];   // einfach, arm (Platte Ost), wohlhabend (Altstadt)
  for (let i = 0; i < 450; i++) {
    const O6 = ORTE6[Math.floor(i / 150)], j = i % 150;
    const m = laeufer(T, O6[0] + (j % 30) * 3, O6[1] + Math.floor(j / 30) * 3, { angst: 100, jaehzorn: 0, gesetz: 0 });
    T.n2.befoerdere(m, 'test'); const r = T.n2.rec(T.n2.id_von(m.nr)), H = 'hh:' + r.haus, b0 = st('sp:bar');
    if (n === 5) { const h0 = st(H), vorh = h0.s + h0.w; if (vorh > 300) g.buche(H, 'hh:lohn', vorh - 300, 'test'); leer = 300; }
    const hv = g.stand(H), vorher = hv.s + hv.w;
    const a = T.n2.berauben(m); T.n.r.delete(m.nr);
    const h1 = st(H), b1 = st('sp:bar');
    if (a.ausgang !== 'nachgeben') { if (h1.s + h1.w !== vorher || b1.s + b1.w !== b0.s + b0.w) f.push('ohne Nachgeben Geld bewegt'); T.F.entferne(m, 'test'); continue; }
    n++; schichten[HAUS.get(r.haus)[4]] = (schichten[HAUS.get(r.haus)[4]] || 0) + 1;
    const B = SOLL.beute_dm[HAUS.get(r.haus)[4]], b = a.beute_pf;
    if (b % 100 || (b > vorher) || (b < B[0] * 100 && b !== vorher) || b > B[1] * 100) f.push(r.id + ' (' + HAUS.get(r.haus)[4] + '): Beute ' + b / 100 + ' DM, Haus hatte ' + vorher / 100);
    if (vorher - (h1.s + h1.w) !== b || b1.w - b0.w !== b || b1.s !== b0.s) f.push(r.id + ': Buchung falsch');
    T.F.entferne(m, 'test');
  }
  if (n < 60 || ['arm', 'einfach', 'wohlhabend'].some(k => !(schichten[k] >= 5))) f.push('Raube mit Nachgeben je Schicht: ' + JSON.stringify(schichten));
  // Bestechen: angenommen genau dann, wenn Betrag ≥ Schwelle (Test rechnet)
  g.schoepfe('sp:bar', 10000000, 'w', 'entwickler'); echt(T, 2.5);   // neue Spielminute: die Raube oben haben die Grenze des Ereignis-Kanals (200 je Spielminute) ausgeschöpft
  let an = 0, ab = 0, kg = 0; const zufall = new K3.Zufall(99);
  for (let i = 0; i < 300; i++) {
    const ges = Math.floor(zufall.zahl() * 101), dm = 5 + Math.floor(zufall.zahl() * 200), mag0 = zufall.zahl() < 0.3 ? -50 : 0, zeuge = zufall.zahl() < 0.3;
    const m = laeufer(T, P0.bahnhof[0] + (i % 30) * 3, P0.bahnhof[1] + 40 + Math.floor(i / 30) * 3, { gesetz: ges }); T.n2.befoerdere(m, 'test'); const r = T.n2.rec(T.n2.id_von(m.nr)); r.mag = mag0; r.t_mag = T.W.uhr.t; r.hoerensagen = false;
    if (zeuge) r.bezeugt.push({ art: 'ueberfall_laden', t: T.W.uhr.t - 3600 });
    if (i % 5 === 0) r.bezeugt.push({ art: 'ueberfall_laden', t: T.W.uhr.t - 2 * TAG });   // älter als 24 Spielstunden: zählt nicht
    const s = zeuge ? 3 : 1, fk = SOLL.bestechen_faktor[0] + (SOLL.bestechen_faktor[1] - SOLL.bestechen_faktor[0]) * K3.wuerfel(T.W.saat, 'npc2-bestechen', r.id), soll_pf = Math.round(SOLL.bestechen(ges, s, mag0, fk) * 100);
    const H = 'hh:' + r.haus, h0 = st(H), b0 = bar(), ev0 = T.ev.length;
    const a = T.n2.bestechen(m, dm); echt(T, 0.04);
    const h1 = st(H), d = (h1.s + h1.w) - (h0.s + h0.w);
    const nimmt = dm * 100 >= soll_pf;
    if ((a.ausgang === 'nimmt') !== nimmt) f.push(r.id + ': ' + dm + ' DM bei Schwelle ' + soll_pf / 100 + ' → ' + a.ausgang);
    if (a.ausgang === 'nimmt') { an++; if (d !== dm * 100 || b0 - bar() !== dm * 100) f.push(r.id + ': Bestechung falsch gebucht'); if (!T.n2.schweigt(r.id, T.W.uhr.t + 13 * TAG) || T.n2.schweigt(r.id, T.W.uhr.t + 15 * TAG)) f.push(r.id + ': schweigt nicht 14 Tage'); }
    else { ab++; if (d !== 0 || b0 !== bar()) f.push(r.id + ': abgelehnt, aber Geld bewegt'); const meldet = T.ev.slice(ev0).some(e => e.art === 'zeuge_will_melden' && e.daten && e.daten.nr === m.nr); if (meldet !== (ges >= SOLL.melden_ab_gesetz && zeuge)) f.push(r.id + ': Gesetz ' + ges + ', Zeuge ' + zeuge + ', ruft Polizei ' + meldet); }
    T.n.r.delete(m.nr); T.F.entferne(m, 'test');
  }
  // das eigene Opfer: Schwelle mit der Schwere der Tat an ihm (Raub 2)
  for (let i = 0; i < 20; i++) { const m = laeufer(T, P0.bahnhof[0] + i * 3, P0.bahnhof[1] - 30, { gesetz: 80, angst: 0, jaehzorn: 0 }); T.n2.berauben(m); T.n.r.delete(m.nr); T.n2.lass_halt(m); const r = T.n2.rec(T.n2.id_von(m.nr));
    const fk = SOLL.bestechen_faktor[0] + (SOLL.bestechen_faktor[1] - SOLL.bestechen_faktor[0]) * K3.wuerfel(T.W.saat, 'npc2-bestechen', r.id), soll_pf = Math.round(SOLL.bestechen(80, 2, T.n2.mag(r.id), fk) * 100), dm = Math.round(soll_pf / 100) + (i % 2 ? 2 : -2);
    const a = T.n2.bestechen(m, dm); if ((a.ausgang === 'nimmt') !== (dm * 100 >= soll_pf)) f.push('Opfer ' + r.id + ': ' + dm + ' DM bei Schwelle ' + soll_pf / 100 + ' → ' + a.ausgang); T.n.r.delete(m.nr); T.F.entferne(m, 'test'); }
  // ein Benannter der Karte: Beute aus seinem eigenen Bargeld (p:<Id>, Wirtschaft I); zweimal am selben Tag: nichts mehr
  { const p = ND2.personen.find(q => { const S = g.stand('p:' + q.id); return !q.crew && S && S.s + S.w > 5000; }), m = laeufer(T, P0.bahnhof[0], P0.bahnhof[1] + 60, { angst: 100, jaehzorn: 0, gesetz: 0 }); T.n2.binde(m, p.id);
    let a, k = 0; const v0 = st('p:' + p.id); do { T.n.r.delete(m.nr); T.n2.lass_halt(m); a = T.n2.berauben(m); } while (a.ausgang !== 'nachgeben' && ++k < 30);
    const v1 = st('p:' + p.id); if (a.ausgang !== 'nachgeben' || !(a.beute_pf > 0) || (v0.s + v0.w) - (v1.s + v1.w) !== a.beute_pf) f.push('Benannter ' + p.id + ': ' + JSON.stringify(a));
    let b2 = null; for (let j = 0; j < 30; j++) { T.n.r.delete(m.nr); T.n2.lass_halt(m); const x = T.n2.berauben(m); if (x.ausgang === 'nachgeben') { b2 = x; break; } } if (!b2 || b2.beute_pf !== 0) f.push('zweimal am Tag beraubt: ' + JSON.stringify(b2)); }
  // kein Geld: nichts passiert, keiner befördert
  const T2 = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 19 }); echt(T2, 1); const m2 = laeufer(T2, P0.bahnhof[0], P0.bahnhof[1], { gesetz: 0 }); const a2 = T2.n2.bestechen(m2, 5000);
  if (a2.ausgang !== 'kein_geld' || T2.n2.id_von(m2.nr)) f.push('ohne Geld: ' + JSON.stringify(a2)); else kg++;
  const ng = nullGeld(g) || nullGeld(T2.g) || nullGeld(U.g); if (ng) f.push('Geld-Prüfung ' + JSON.stringify(ng));
  pruef('B6 Geld', !f.length, n + ' Raube (je Schicht des Hauses ' + JSON.stringify(schichten) + '; leeres Haus mit ' + (leer / 100) + ' DM), Beute im Rahmen und genau vom Haus der Wohnung als Schwarzgeld; Bestechen ' + an + '× genommen, ' + ab + '× abgelehnt – genau nach der Schwelle, Geld nur bei „nimmt“; ohne Geld nichts (' + kg + '); Geld-Prüfung 0' + (f.length ? ' · FEHLER ' + f.slice(0, 6).join(' · ') : ''));
}
// ---------- B7 Plaudern ----------
{
  const f = []; let mitte = 0, n = 0, starts = 0, durch = [], uebergang = 0, erzwungen = null;
  for (const saat of [3, 4]) {
    const T = welt(P0.markt[0], P0.markt[1], { faktor: 3, saat, stunde: 11 }); const P = T.n2.plausch, laufend = new Map();
    for (let k = 0; k < 300 * 30; k++) {
      T.W.schritt();
      const da = new Map(T.F.leute.map(m => [m.nr, m]));
      for (const [nr, p] of P) if (!laufend.has(nr)) {
        const m = da.get(nr), o = da.get(p.mit); starts++;
        if (!m || !o) { f.push('Plaudern mit Fehlendem'); continue; }
        const qa = T.F.lage(m), qb = T.F.lage(o);
        if (!['gehweg', 'weg'].includes(T.F.K[m.e][2])) f.push('Plaudern auf ' + T.F.K[m.e][2]);
        if (Math.hypot(qa.x - qb.x, qa.y - qb.y) > SOLL.plaudern.abstand_m + 0.3) f.push('Abstand beim Start ' + Math.hypot(qa.x - qb.x, qa.y - qb.y).toFixed(2));
        laufend.set(nr, { t: k / 30, v0: p.v0, m, mit: p.mit });
      }
      for (const [nr, L] of [...laufend]) if (!P.has(nr)) {
        laufend.delete(nr); const reakt = T.n.r.has(nr) || T.n.r.has(L.mit) || !da.has(L.mit), d = k / 30 - L.t;
        if (!reakt && T.F.leute.includes(L.m)) { durch.push(d); if (d < SOLL.plaudern.dauer[0] - 0.1 || d > SOLL.plaudern.dauer[1] + 0.1) f.push('Dauer ' + d.toFixed(1)); if (L.m.v !== L.v0) f.push('Tempo danach ' + L.m.v + ' statt ' + L.v0); }
      }
      for (const [nr, p] of P) { const m = da.get(nr); if (m && m.v !== 0 && !T.n.r.has(nr)) f.push('plaudert und geht'); if (!P.has(p.mit)) f.push('plaudert allein (Partner weg oder fertig)'); }
      if (k % 15 === 0) { mitte += P.size / Math.max(1, T.F.leute.length); n++; for (const m of T.F.leute) if (T.F.K[m.e][2] === 'uebergang' && m.v === 0) uebergang++; }
      if (saat === 4 && k === 200 * 30) {   // zwei Läufer nahe beim Spieler plaudern, dann „Gefahr“: die Reaktion von NPC I beendet das Plaudern, danach gehen sie im alten Tempo
        const sp = T.W.spieler, c = T.F.leute.filter(m => ['gehweg', 'weg'].includes(T.F.K[m.e][2]) && !T.n.r.has(m.nr) && !P.has(m.nr) && m.v > 0).sort((a, b) => { const qa = T.F.lage(a), qb = T.F.lage(b); return Math.hypot(qa.x - sp.x, qa.y - sp.y) - Math.hypot(qb.x - sp.x, qb.y - sp.y); }).slice(0, 2);
        if (c.length === 2) { T.n2.halte(c[0], c[1].nr, 15, P); T.n2.halte(c[1], c[0].nr, 15, P); erzwungen = c; } else f.push('kein Paar zum Plaudern');
        T.W.ereignisse.melde('gefahr', { x: sp.x, y: sp.y, reichweite: 60, dauer: 60, von: 'spieler' }); }
    }
    if (saat === 4) { for (const m of erzwungen || []) if (T.F.leute.includes(m) && m.v === 0 && !T.n.r.has(m.nr) && !P.has(m.nr)) f.push('nach Plaudern und Reaktion steht ' + m.nr + ' für immer');
      const steh = T.F.leute.filter(m => m.v === 0 && !T.n.r.has(m.nr) && !P.has(m.nr) && !(T.F.K[m.e][2] === 'uebergang' && m.s === 0)); if (steh.length) f.push(steh.length + ' Läufer stehen 100 s nach „Gefahr“ ohne Grund'); }
  }
  const a = mitte / n; if (a < SOLL.plaudern.anteil[0] || a > SOLL.plaudern.anteil[1]) f.push('Anteil plaudernd ' + (100 * a).toFixed(1) + ' %');
  if (uebergang) f.push(uebergang + '× steht jemand auf einem Übergang');
  pruef('B7 Plaudern', !f.length, '2 × 300 s am Markt: im Mittel ' + (100 * a).toFixed(1) + ' % der Läufer plaudern (Ziel ' + SOLL.plaudern.anteil.map(x => x * 100).join('–') + ' %), ' + starts + ' Starts (je Läufer gezählt), Dauer ' + (durch.length ? Math.min(...durch).toFixed(1) + '–' + Math.max(...durch).toFixed(1) : '–') + ' s, danach altes Tempo; „Gefahr“ beendet es, keiner bleibt stehen; nie auf einem Übergang' + (f.length ? ' · FEHLER ' + [...new Set(f)].slice(0, 6).join(' · ') : ''));
}
// ---------- B8 Benannte sichtbar ----------
{
  const f = [], O = ND2.orte['G:38'], T = welt(O.x, O.y, { tag: 1, stunde: 15, saat: 23, faktor: 1 }), S = SOLL.sichtbar;
  const gesehen = new Map(), falsch = new Map(); let mehrfach = 0, spawns = 0, max = 0;
  for (let k = 0; k < 240 * 30; k++) {
    T.W.schritt(); if (k % 15) continue;
    const t = T.W.uhr.t, sp = T.W.spieler, je = new Map();
    for (const m of T.F.leute) {
      if (!m.benannt) continue; je.set(m.benannt, (je.get(m.benannt) || 0) + 1);
      const r = T.n2.rec(m.benannt), pers = r && r.plan ? r : PERS.get(m.benannt), q = T.F.lage(m);
      if (!gesehen.has(m.benannt + '#' + m.nr)) {
        gesehen.set(m.benannt + '#' + m.nr, true); spawns++; const erste = T.n2.pruef_n <= 1;
        const l = wo(pers, t), d = Math.hypot(q.x - sp.x, q.y - sp.y);
        if (!sichtbarerZustand(l)) f.push(m.benannt + ' erscheint, Plan: ' + (l && l.taetigkeit));
        else { const ds = Math.hypot(q.x - l.x, q.y - l.y); if (ds > (l.unterwegs ? S.unterwegs_m : S.draussen_m) + 3) f.push(m.benannt + ' erscheint ' + ds.toFixed(0) + ' m vom Ort des Plans'); }
        if (!erste && (d < S.ring[0] - 0.5 || T.F.sieht(q, sp))) f.push(m.benannt + ' erscheint im Bild (' + d.toFixed(0) + ' m)');
        if (erste && d < S.erste_m - 0.5) f.push(m.benannt + ' erste Füllung ' + d.toFixed(0) + ' m');
      }
      const l = wo(pers, t);
      if (!sichtbarerZustand(l) && !T.F.sieht(q, sp)) { const a = (falsch.get(m.nr) || 0) + 0.5; falsch.set(m.nr, a); if (a > S.nachlauf_s) f.push(m.benannt + ' bleibt nach Ende des Abschnitts (' + (l && l.taetigkeit) + ')'); } else falsch.delete(m.nr);
    }
    for (const [id, z] of je) if (z > 1) { mehrfach++; f.push(id + ' doppelt'); }
    max = Math.max(max, je.size);
  }
  // Profil bei zwei Auftritten gleich (erscheine zweimal)
  const id = ND2.personen.find(p => !p.crew).id, g1 = T.F.gehwege[100];
  const a1 = T.n2.erscheine(id, g1.i, g1.l / 2, true), p1 = JSON.stringify(a1.npc); T.F.entferne(a1, 'test'); T.n2.schritt(1 / 30, T.W);
  const a2 = T.n2.erscheine(id, g1.i, g1.l / 3, false), p2 = JSON.stringify(a2.npc);
  const pa = PERS.get(id); if (p1 !== p2 || (klasse(pa.alter) === 'alt') !== (a1.npc.alter === 'alt')) f.push('Profil: ' + p1 + ' / ' + p2 + ' (Alter ' + pa.alter + ')');
  if (!spawns) f.push('kein Benannter erschienen');
  pruef('B8 Benannte sichtbar', !f.length, '240 s am Grün G:38, 15 Uhr: ' + spawns + ' Auftritte Benannter, höchstens ' + max + ' zugleich; jeder laut Plan zu Fuß/draußen und nah am Ort des Plans, ungesehen erschienen, nach Ende des Abschnitts ab; nie doppelt; Profil beim zweiten Auftritt gleich' + (f.length ? ' · FEHLER ' + [...new Set(f)].slice(0, 6).join(' · ') : ''));
}
// ---------- B9 Freunde ----------
{
  const f = [], T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 29 }); echt(T, 1);
  const z = new K3.Zufall(5); let gr = 0, sum = 0;
  for (let i = 0; i < 300; i++) {
    const p = ND2.personen[Math.floor(z.zahl() * ND2.personen.length)], fs1 = T.n2.freunde(p.id);
    if (fs1.length > SOLL.freunde_max) f.push(p.id + ': ' + fs1.length + ' Freunde');
    gr = Math.max(gr, fs1.length); sum += fs1.length;
    for (const x of fs1) { const q = PERS.get(x); if (!q) { f.push(x + ' unbekannt'); continue; } if (!T.n2.freunde(x).includes(p.id)) f.push(p.id + ' → ' + x + ' nicht beidseitig');
      if (!((p.arbeit && p.arbeit === q.arbeit) || (p.kneipe && p.kneipe === q.kneipe) || p.wohnung === q.wohnung)) f.push(p.id + ' – ' + x + ': nichts gemeinsam'); }
  }
  // Freund in Sicht mischt sich ein
  let hilft = null;
  for (const p of ND2.personen) { const fs1 = T.n2.freunde(p.id).filter(x => klasse(PERS.get(x).alter) !== 'alt'); if (!fs1.length || klasse(p.alter) === 'alt') continue;
    const mb = laeufer(T, P0.bahnhof[0], P0.bahnhof[1], { angst: 100, jaehzorn: 0, gesetz: 0 }); T.n2.binde(mb, p.id);
    const qb = T.F.lage(mb), g = T.F.gehwege.filter(q => Math.hypot(q.x - qb.x, q.y - qb.y) > 6 && Math.hypot(q.x - qb.x, q.y - qb.y) < 25)[0];
    const mf = T.n2.erscheine(fs1[0], g.i, g.l / 2, true); mf.npc.alter = 'mittel'; T.W.spieler = { x: qb.x + 1, y: qb.y, blick: 0 };
    T.n2.bedrohen(mb); echt(T, 0.1); const r = T.n.r.get(mf.nr); hilft = { freund: fs1[0], art: r && r.art, d: +Math.hypot(T.F.lage(mf).x - qb.x, T.F.lage(mf).y - qb.y).toFixed(1) }; break; }
  if (!hilft || hilft.art !== 'einmischen') f.push('Freund hilft nicht: ' + JSON.stringify(hilft));
  for (const [fall, ab, alt] of [['alt', [6, 25], true], ['40 m', [38, 45], false]]) {
    const p = ND2.personen.find(q => klasse(q.alter) !== 'alt' && T.n2.freunde(q.id).length && !T.F.leute.some(m => m.benannt === q.id)), fid = T.n2.freunde(p.id).find(x => !T.F.leute.some(m => m.benannt === x));
    const mb = laeufer(T, P0.bahnhof[0] + 200, P0.bahnhof[1], { angst: 100, jaehzorn: 0, gesetz: 0 }); T.n2.binde(mb, p.id); const qb = T.F.lage(mb);
    const g = T.F.gehwege.filter(q => { const d = Math.hypot(q.x - qb.x, q.y - qb.y); return d > ab[0] && d < ab[1]; })[0]; if (!g || !fid) { f.push('Fall ' + fall + ' nicht gebaut'); continue; }
    const mf = T.n2.erscheine(fid, g.i, g.l / 2, true); mf.npc.alter = alt ? 'alt' : 'mittel'; mf.npc.jaehzorn = 100; mf.npc.angst = 0; T.W.spieler = { x: qb.x + 1, y: qb.y, blick: 0 };
    T.n2.bedrohen(mb); const r = T.n.r.get(mf.nr); if (r && r.art === 'einmischen') f.push('Freund (' + fall + ') hilft');
    T.F.entferne(mf, 'test'); T.F.entferne(mb, 'test'); }
  pruef('B9 Freunde', !f.length, '300 Benannte: im Mittel ' + (sum / 300).toFixed(1) + ', höchstens ' + gr + ' Freunde, beidseitig, nur gleiche Arbeit/Kneipe/Wohnung; Freund in ' + (hilft ? hilft.d : '–') + ' m mischt sich ein, ein alter oder 40 m entfernter nicht' + (f.length ? ' · FEHLER ' + [...new Set(f)].slice(0, 6).join(' · ') : ''));
}
// ---------- B10 Gleichlauf und unberührt ----------
{
  const f = [];
  const p1 = M2.probelauf(K3, N3, M2, Fuss, Blase, L3, G3, W3, K3FD, ND, ND2, BEL, LG.viertel, WD, TAB, GO), p2 = M2.probelauf(K3, N3, M2, Fuss, Blase, L3, G3, W3, K3FD, ND, ND2, BEL, LG.viertel, WD, TAB, GO);
  if (p1.summe !== p2.summe || !(p1.befoerdert > 3)) f.push('Probelauf ' + JSON.stringify([p1, p2]));
  if (!f.length && !MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/npc2-probelauf.json'), JSON.stringify({ summe: p1.summe, befoerdert: p1.befoerdert, plaudern: p1.plaudern, stand: 'test/k3-npc2.cjs' }) + '\n');
  // ohne Plaudern und Benannte, ohne Kontakt: Läufer wie ohne Kern
  const [x, y] = P0.bahnhof, A = welt(x, y, { saat: 5, stunde: 17, opt: { plaudern: false, benannte: false } }), B = welt(x, y, { saat: 5, stunde: 17, mitNpc2: false });
  for (let i = 0; i < 120 * 30; i++) { A.W.schritt(); B.W.schritt(); }
  const la = A.F.leute.map(m => { const q = Fuss.prototype.lage.call(A.F, m); return [m.nr, q.x.toFixed(4), q.y.toFixed(4), m.v]; }), lb = B.F.leute.map(m => { const q = Fuss.prototype.lage.call(B.F, m); return [m.nr, q.x.toFixed(4), q.y.toFixed(4), m.v]; });
  if (JSON.stringify(la) !== JSON.stringify(lb) || la.length < 5) f.push('Läufer mit Kern ≠ ohne (' + la.length + '/' + lb.length + ')');
  const sha = d => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, d))).digest('hex');
  if (sha('src/k3/fuss.js') !== SOLL.fuss_sha1) f.push('fuss.js geändert'); if (sha('src/k3/leute.js') !== SOLL.leute_sha1) f.push('leute.js geändert');
  // AUSBAU-A (Lauf 2, LA5): eigener Dateiname je Prozess – zwei gleichzeitige Gegenproben schrieben dieselbe Datei, B10 wurde zufällig rot und zählte als „erkannt“
  const tmp = path.join(os.tmpdir(), 'npc2-daten-frisch-' + process.pid + '.json'); cp.execSync('python3 tools/karte3/npc2_daten.py ' + tmp, { cwd: ROOT, stdio: 'ignore' });
  if (fs.readFileSync(tmp, 'utf8') !== fs.readFileSync(path.join(ROOT, 'art/karte3/npc2-daten.json'), 'utf8')) f.push('npc2-daten.json nicht frisch');
  pruef('B10 Gleichlauf und unberührt', !f.length, 'Probelauf zweimal ' + p1.summe + ' = ' + p2.summe + ' (' + p1.befoerdert + ' befördert, ' + p1.plaudern + '× geplaudert); ohne Plaudern/Benannte und ohne Kontakt: ' + la.length + ' Läufer wie ohne Kern; fuss.js, leute.js unverändert; npc2-daten.json frisch' + (f.length ? ' · FEHLER ' + f.join(' · ') : ''));
}

// ---------- B11 Benannte voll: Schweigen als Zahl je Läufer (AUSBAU-A, Paket A1, 27.11.2026; Bauzettel docs/plan/bauzettel-offene-punkte-ab.md) ----------
// Entscheidung nach Vorschlag (uebergabe-gamedesign.md 5.1 f): ist die Obergrenze der Benannten erreicht, schweigt ein Bestochener trotzdem (ohne Beförderung);
// dasselbe für Eingeschüchterte (gleiche Ursache). Gefragt wird über die Schnittstellen des Spiels: der Haken von NPC I (Läufer) und nur die Nummer (Polizei, Melder außer Sicht).
{
  const f = [], ST = SOLL.schweigt_tage, faelle = [];
  const fragt = (T, m) => ({ laeufer: !!(T.n.o.schweigt && T.n.o.schweigt(m)), nummer: !!(T.n.o.schweigt && T.n.o.schweigt({ nr: m.nr })) });
  const zeugeWill = (T, m, nr) => T.n.zeugen.push({ ereignis: nr, art: 'ueberfall_laden', nr: m.nr, sah: true, hoerte: true, d: 3, beschreibung: true, reaktion: 'melden', will_melden: true, t: T.W.uhr.t });
  const willNoch = (T, m) => T.n.zeugen.filter(z => z.nr === m.nr && SOLL.taeter_spieler.includes(z.art) && z.will_melden).length;
  // prüft die Dauer beidseitig knapp (F70): bis kurz vor Ablauf ja, kurz danach nein – an der Uhr der Welt, nicht an einem Feld des Kerns
  const dauer = (T, m, tage, name) => { const t0 = T.W.uhr.t; T.W.uhr.t = t0 + (tage - 0.1) * TAG; const vor = fragt(T, m); T.W.uhr.t = t0 + (tage + 0.1) * TAG; const nach = fragt(T, m); T.W.uhr.t = t0;
    if (!vor.laeufer || !vor.nummer) f.push(name + ': schweigt nach ' + (tage - 0.1) + ' Tagen nicht mehr'); if (nach.laeufer || nach.nummer) f.push(name + ': schweigt nach ' + (tage + 0.1) + ' Tagen noch'); };
  for (const tag of [0, 9]) {
    const T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 17, tag, stunde: 11, opt: { max: 0 } }); echt(T, 1);
    T.g.schoepfe('sp:bar', 500000, 'w', 'entwickler');
    // a) eingeschüchtert: gibt nach → schweigt 7 Tage; wer nicht nachgibt, schweigt nicht
    let ma = null, nicht = 0;
    for (let i = 0; i < 40 && !ma; i++) { const m = laeufer(T, P0.bahnhof[0] + i * 4, P0.bahnhof[1] + 40, { angst: 100, jaehzorn: 0, gesetz: 0 }); zeugeWill(T, m, 9100 + i); const a = T.n2.bedrohen(m);
      if (a.ausgang === 'nachgeben') ma = m; else { nicht++; const q = fragt(T, m); if (q.laeufer || q.nummer) f.push('Tag ' + tag + ': ' + a.ausgang + ' und schweigt'); } T.n.r.delete(m.nr); }
    if (!ma) { f.push('Fall leer: Tag ' + tag + ' keiner gab nach'); continue; }
    // wer sich wehrt, flieht oder melden will, schweigt nicht (mutig, jähzornig: gibt selten nach)
    for (let i = 0; i < 12; i++) { const m = laeufer(T, P0.bahnhof[0] + i * 4, P0.bahnhof[1] + 60, { angst: 0, jaehzorn: 100, gesetz: 50 }); zeugeWill(T, m, 9150 + i); const a = T.n2.bedrohen(m);
      if (a.ausgang !== 'nachgeben') { nicht++; const q = fragt(T, m); if (q.laeufer || q.nummer) f.push('Tag ' + tag + ': ' + a.ausgang + ' und schweigt'); } T.n.r.delete(m.nr); }
    if (nicht < 3) f.push('Fall leer: Tag ' + tag + ' nur ' + nicht + ' gaben nicht nach');
    const qa = fragt(T, ma); if (!qa.laeufer || !qa.nummer) f.push('Tag ' + tag + ': eingeschüchtert (voll) schweigt nicht ' + JSON.stringify(qa)); if (willNoch(T, ma)) f.push('Tag ' + tag + ': eingeschüchtert (voll) will noch melden');
    dauer(T, ma, ST.eingeschuechtert, 'Tag ' + tag + ' eingeschüchtert');
    // eine neue Tat, die er sieht: er ruft nicht die Polizei
    { const K = kioskBei(T.F.lage(ma).x, T.F.lage(ma).y), q = T.F.lage(ma); ma.npc = Object.assign({}, ma.npc, { gesetz: 100, angst: 0 }); let rief = 0;
      for (let k = 0; k < 4; k++) { T.n.r.delete(ma.nr); T.W.ereignisse.melde('ueberfall_laden', { x: q.x + 2, y: q.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: K.id } }); echt(T, 0.1); const rr = T.n.r.get(ma.nr); if (rr && rr.art === 'melden') rief++; }
      if (rief) f.push('Tag ' + tag + ': Eingeschüchterter (voll) ruft die Polizei ' + rief + '×'); }
    // b) bestochen: nimmt → schweigt 14 Tage, Geld gebucht; c) lehnt ab → schweigt nicht
    const mb = laeufer(T, P0.bahnhof[0] + 10, P0.bahnhof[1] - 30, { angst: 30, jaehzorn: 0, gesetz: 0 }); zeugeWill(T, mb, 9200);
    const b0 = T.g.stand('sp:bar').s + T.g.stand('sp:bar').w, rb = T.n2.bestechen(mb, 100), b1 = T.g.stand('sp:bar').s + T.g.stand('sp:bar').w;
    if (rb.ausgang !== 'nimmt' || b0 - b1 !== 10000) f.push('Fall leer: Tag ' + tag + ' Bestechung ' + JSON.stringify(rb) + ', bar ' + (b0 - b1));
    else { const qb = fragt(T, mb); if (!qb.laeufer || !qb.nummer) f.push('Tag ' + tag + ': bestochen (voll) schweigt nicht ' + JSON.stringify(qb)); if (willNoch(T, mb)) f.push('Tag ' + tag + ': bestochen (voll) will noch melden'); dauer(T, mb, ST.bestochen, 'Tag ' + tag + ' bestochen'); }
    const mc = laeufer(T, P0.bahnhof[0] - 20, P0.bahnhof[1] - 30, { angst: 30, jaehzorn: 0, gesetz: 100 }); zeugeWill(T, mc, 9300);
    const rc = T.n2.bestechen(mc, 5), qc = fragt(T, mc);
    if (rc.ausgang !== 'lehnt_ab') f.push('Fall leer: Tag ' + tag + ' 5 DM bei Gesetz 100 → ' + rc.ausgang); else if (qc.laeufer || qc.nummer) f.push('Tag ' + tag + ': lehnt ab und schweigt');
    // d) ein Unbeteiligter schweigt nicht; niemand wurde befördert (sonst prüft der Fall nicht „voll“)
    const md = laeufer(T, P0.bahnhof[0] + 30, P0.bahnhof[1] - 30, { angst: 30 }), qd = fragt(T, md); if (qd.laeufer || qd.nummer) f.push('Tag ' + tag + ': Unbeteiligter schweigt');
    if (T.n2.befoerderte.length !== 0 || !(T.n2.z.voll >= 3)) f.push('Fall leer: Tag ' + tag + ' befördert ' + T.n2.befoerderte.length + ', voll ' + T.n2.z.voll);
    faelle.push('Tag ' + tag + ': ' + nicht + ' gaben nicht nach, 1 gab nach, 1 nahm 100 DM, 1 lehnte 5 DM ab');
  }
  // e) Grenze: ein Platz frei – der Erste wird Benannter (schweigt über seine Akte), der Zweite nicht (schweigt als Zahl); beide schweigen
  { const T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat: 19, opt: { max: 1 } }); echt(T, 1); T.g.schoepfe('sp:bar', 500000, 'w', 'entwickler'); const erg2 = [];
    for (let i = 0; i < 2; i++) { const m = laeufer(T, P0.bahnhof[0] + 15 + i * 12, P0.bahnhof[1] - 30, { angst: 30, jaehzorn: 0, gesetz: 0 }); zeugeWill(T, m, 9400 + i); const r = T.n2.bestechen(m, 100), q = fragt(T, m); erg2.push({ a: r.ausgang, id: !!T.n2.id_von(m.nr), q });
      if (r.ausgang !== 'nimmt') f.push('Fall leer: Grenze ' + i + ' ' + r.ausgang); else if (!q.laeufer || !q.nummer) f.push('Grenze: ' + (i ? 'der Zweite (voll)' : 'der Erste (Benannter)') + ' schweigt nicht'); }
    if (!(erg2[0] && erg2[0].id) || (erg2[1] && erg2[1].id)) f.push('Fall leer: Grenze befördert ' + JSON.stringify(erg2.map(e => e.id)));
  }
  // ---------- Nachträge Lauf 2 (27.11.2026, zweiter Prüfer zu A1: 10 von 21 Fehlervarianten blieben grün; Lehre LA3) ----------
  // Zahlen im Zustand ohne Einträge (Stand vor A1): 12 Zähler, 4 Größen, je Viertel das Gerücht, Summe „mag“ – eigene Rechnung des Tests
  const VZ = 12 + 4 + ND2.viertel.length + 1;
  const zeugeArt = (T, m, nr, art, alt_s = 0) => T.n.zeugen.push({ ereignis: nr, art, nr: m.nr, sah: true, hoerte: true, d: 3, beschreibung: true, reaktion: 'schauen', will_melden: false, t: T.W.uhr.t - alt_s });
  const vollWelt = (saat, max = 0) => { const T = welt(P0.bahnhof[0], P0.bahnhof[1], { saat, tag: 9, stunde: 11, opt: { max } }); echt(T, 1); T.g.schoepfe('sp:bar', 5000000, 'w', 'entwickler'); return T; };
  const bar = T => T.g.stand('sp:bar').s + T.g.stand('sp:bar').w;
  // f) ein Zeuge ohne Akte ist nicht billiger zu kaufen (Prüfer C1): Schwelle nach der Schwere der bezeugten Tat (10 + 0,5 × Gesetz × Schwere) × 0,8–1,2
  { const T = vollWelt(23), B = SOLL.bestechen, FK = SOLL.bestechen_faktor, S = SOLL.schwere; let i = 0;
    const neuer = (gesetz) => laeufer(T, P0.bahnhof[0] + (i++) * 5, P0.bahnhof[1] - 40, { angst: 30, jaehzorn: 0, gesetz });
    const lauf = (name, gesetz, art, alt_s, dm, soll_s, soll_aus, meldet) => { const m = neuer(gesetz); if (art) zeugeArt(T, m, 9500 + i, art, alt_s); T.n.r.delete(m.nr);
      const b0 = bar(T), r = T.n2.bestechen(m, dm), b1 = bar(T), lo = Math.floor(B(gesetz, soll_s, 0, FK[0]) * 100), hi = Math.ceil(B(gesetz, soll_s, 0, FK[1]) * 100), rr = T.n.r.get(m.nr);
      if (!(r.schwelle_pf >= lo && r.schwelle_pf <= hi)) f.push('ohne Akte, ' + name + ': Schwelle ' + r.schwelle_pf / 100 + ' DM statt ' + lo / 100 + '–' + hi / 100 + ' DM');
      if (r.ausgang !== soll_aus) f.push('ohne Akte, ' + name + ': ' + dm + ' DM → ' + r.ausgang + ' statt ' + soll_aus);
      if ((b0 - b1) !== (soll_aus === 'nimmt' ? dm * 100 : 0)) f.push('ohne Akte, ' + name + ': gebucht ' + (b0 - b1));
      if (meldet !== undefined && (!!(rr && rr.art === 'melden')) !== meldet) f.push('ohne Akte, ' + name + ': geht ' + (meldet ? 'nicht ' : '') + 'melden');
      return r; };
    // Zeuge eines Ladenüberfalls (Schwere 3), Gesetz 100: 128–192 DM – 100 DM reichen nicht (alter Stand: 48–72 DM, er nahm), er geht die Bestechung melden; 200 DM reichen
    const r1 = lauf('Überfall-Zeuge, 100 DM', 100, 'ueberfall_laden', 0, 100, S.ueberfall_laden, 'lehnt_ab', true);
    lauf('Überfall-Zeuge, 200 DM', 100, 'ueberfall_laden', 0, 200, S.ueberfall_laden, 'nimmt');
    // Zeuge eines Raubs (Schwere 2): 88–132 DM; Zeuge einer Bedrohung (Schwere 1): 48–72 DM
    const r2 = lauf('Raub-Zeuge, 80 DM', 100, 'raub_passant', 0, 80, S.raub_passant, 'lehnt_ab', true);
    const r3 = lauf('Bedrohungs-Zeuge, 80 DM', 100, 'bedrohung', 0, 80, S.bedrohung, 'nimmt');
    // gleiche Würfel für alle ohne Akte: die Schwellen stehen genau im Verhältnis der Formel
    if (Math.abs(r1.schwelle_pf / r3.schwelle_pf - B(100, 3, 0, 1) / B(100, 1, 0, 1)) > 0.01 || Math.abs(r2.schwelle_pf / r3.schwelle_pf - B(100, 2, 0, 1) / B(100, 1, 0, 1)) > 0.01) f.push('ohne Akte: Schwellen nicht im Verhältnis der Schwere (' + [r1, r2, r3].map(r => r.schwelle_pf / 100).join(' / ') + ' DM)');
    // was älter ist als ein Spieltag, zählt nicht mehr (wie mit Akte); der Spieler als Opfer ist keine Tat des Spielers; wer nichts sah, hat nichts zu melden
    lauf('Überfall vor über einem Tag', 100, 'ueberfall_laden', TAG + 60, 80, 1, 'nimmt');
    lauf('Spieler war das Opfer', 100, 'geld_ueberfall_spieler', 0, 80, 1, 'nimmt');
    lauf('Unbeteiligter, 20 DM', 100, null, 0, 20, 1, 'lehnt_ab', false);
    if (T.n2.befoerderte.length !== 0) f.push('Fall leer: f befördert ' + T.n2.befoerderte.length);
  }
  // g) die Zahl hängt an genau dieser Nummer (Prüfer N04), auch wer vorher nichts bezeugt hat, schweigt (N23); keine Akte, kein „mag“ (N07); Prüfsumme (N08)
  { const T = vollWelt(29); const z0 = T.n2.zustand().length; if (z0 !== VZ) f.push('Zustand ohne Einträge: ' + z0 + ' statt ' + VZ + ' Zahlen (Prüfsumme ändert sich ohne Einträge)');
    for (let i = 0; i < 90; i++) laeufer(T, P0.bahnhof[0] + i * 3, P0.bahnhof[1] + 50, { angst: 30 });
    const m = laeufer(T, P0.bahnhof[0] + 12, P0.bahnhof[1] - 30, { angst: 30, jaehzorn: 0, gesetz: 0 }), r = T.n2.bestechen(m, 100), q = fragt(T, m);
    if (r.ausgang !== 'nimmt') f.push('Fall leer: g ' + r.ausgang); else {
      if (!q.laeufer || !q.nummer) f.push('wer vorher nichts bezeugt hat, schweigt nach der Bestechung nicht');
      let fremd = 0, n = 0; for (let k = 0; k <= m.nr + 400; k++) if (k !== m.nr) { n++; if (fragt(T, { nr: k }).nummer) fremd++; } for (const o of T.F.leute) if (o !== m && fragt(T, o).laeufer) fremd++;
      if (n < 400) f.push('Fall leer: g nur ' + n + ' fremde Nummern'); if (fremd) f.push(fremd + ' fremde Läufer schweigen mit (Zahl hängt nicht an der Nummer)');
      const z1 = T.n2.zustand(); if (z1.length !== VZ + 2) f.push('Zustand mit einem Eintrag: ' + z1.length + ' statt ' + (VZ + 2) + ' Zahlen');
      if (T.n2.befoerderte.length !== 0 || T.n2.id_von(m.nr) || m.benannt || T.n2.rec('voll') || T.n2.mag('voll') !== 0 || z1[z1.length - 1] !== 0) f.push('Namenloser bekam eine Akte oder ein „mag“ (' + JSON.stringify({ b: T.n2.befoerderte.length, id: T.n2.id_von(m.nr), rec: !!T.n2.rec('voll'), mag: T.n2.mag('voll'), summe: z1[z1.length - 1] }) + ')');
    }
  }
  // h) genau an der Grenze (N01) und über die Tageswechsel (N05, N06, N14): Bestechung an Tag 9, 11 Uhr → schweigt bis Tag 23, 11 Uhr; der Eintrag wird am ersten Tageswechsel danach gelöscht
  { const T = vollWelt(31), m = laeufer(T, P0.bahnhof[0] + 12, P0.bahnhof[1] - 30, { angst: 30, jaehzorn: 0, gesetz: 0 }), t0 = T.W.uhr.t, r = T.n2.bestechen(m, 100), bis = t0 + ST.bestochen * TAG, nr = { nr: m.nr };
    const still = t => { const a = T.W.uhr.t; T.W.uhr.t = t; const q = fragt(T, nr).nummer; T.W.uhr.t = a; return q; };
    const ueber = tag => { T.W.uhr.t = tag * TAG - 3; echt(T, 0.3); if (Math.floor(T.W.uhr.t / TAG) !== tag) f.push('Fall leer: h Tageswechsel ' + tag + ' nicht erreicht'); };
    if (r.ausgang !== 'nimmt' || Math.floor(t0 / TAG) !== 9) f.push('Fall leer: h ' + r.ausgang); else {
      if (!still(bis - 1)) f.push('schweigt 1 s vor Ablauf nicht mehr'); if (still(bis)) f.push('schweigt genau bei Ablauf noch (Benannte: bis > t)');
      ueber(10); if (!still(T.W.uhr.t)) f.push('nach dem ersten Tageswechsel schweigt er nicht mehr (Tag 10 von 23)'); if (T.n2.zustand().length !== VZ + 2) f.push('Eintrag am ersten Tageswechsel gelöscht');
      ueber(23); if (!still(23 * TAG + 10 * 3600)) f.push('am letzten Tag (Tag 23, 10 Uhr) schweigt er nicht mehr – zu früh gelöscht'); if (still(23 * TAG + 12 * 3600)) f.push('Tag 23, 12 Uhr: schweigt noch');
      if (T.n2.zustand().length !== VZ + 2) f.push('Eintrag vor Ablauf gelöscht (Tageswechsel 23)');
      ueber(24); if (T.n2.zustand().length !== VZ) f.push('abgelaufener Eintrag nach dem Tageswechsel 24 nicht gelöscht (hängt für immer)'); if (still(T.W.uhr.t)) f.push('Tag 24: schweigt noch');
    }
  }
  // i) die längere Frist gilt (N10): bestochen (14 Tage), danach bedroht und nachgegeben (7 Tage) → weiter 14 Tage; umgekehrt: erst eingeschüchtert, dann bestochen → 14 Tage ab der Bestechung
  { const T = vollWelt(37); let ok1 = false, ok2 = false;
    for (let i = 0; i < 30 && !ok1; i++) { const m = laeufer(T, P0.bahnhof[0] + i * 4, P0.bahnhof[1] + 40, { angst: 100, jaehzorn: 0, gesetz: 0 }); const r = T.n2.bestechen(m, 100); if (r.ausgang !== 'nimmt') continue; const a = T.n2.bedrohen(m); T.n.r.delete(m.nr);
      if (a.ausgang === 'nachgeben') { ok1 = true; dauer(T, m, ST.bestochen, 'bestochen, dann eingeschüchtert'); } }
    for (let i = 0; i < 30 && !ok2; i++) { const m = laeufer(T, P0.bahnhof[0] + i * 4, P0.bahnhof[1] + 64, { angst: 100, jaehzorn: 0, gesetz: 0 }); const a = T.n2.bedrohen(m); T.n.r.delete(m.nr); if (a.ausgang !== 'nachgeben') continue;
      const r = T.n2.bestechen(m, 100); if (r.ausgang === 'nimmt') { ok2 = true; dauer(T, m, ST.bestochen, 'eingeschüchtert, dann bestochen'); } }
    if (!ok1 || !ok2) f.push('Fall leer: i ' + ok1 + ' ' + ok2);
  }
  // j) später doch befördert (Prüfer C2; im Spiel nur über den Probe-Knopf „Obergrenze wieder …“): das Schweigen geht in die Akte über, die Zahl verschwindet
  { const T = vollWelt(41), m = laeufer(T, P0.bahnhof[0] + 12, P0.bahnhof[1] - 30, { angst: 30, jaehzorn: 0, gesetz: 0 }), r = T.n2.bestechen(m, 100);
    if (r.ausgang !== 'nimmt' || T.n2.id_von(m.nr)) f.push('Fall leer: j ' + r.ausgang); else {
      T.n2.R = Object.assign({}, T.n2.R, { max: SOLL.max }); T.n2.ansprechen(m);
      if (!T.n2.id_von(m.nr)) f.push('Fall leer: j nicht befördert'); else { const q = fragt(T, m);
        if (!q.laeufer || !q.nummer) f.push('nach der Beförderung schweigt der Bestochene nicht mehr ' + JSON.stringify(q)); dauer(T, m, ST.bestochen, 'bestochen, dann befördert');
        if (T.n2.zustand().length !== VZ) f.push('nach der Beförderung bleibt die Zahl neben der Akte stehen'); }
    }
  }
  // k) jeder Ausgang außer „nachgeben“ einzeln: wer flieht, sich wehrt oder melden geht, schweigt nicht (LA5: „fliehen“ kam in den Fällen a nie geprüft vor – die Gegenprobe galt nur durch einen Zufall in B10 als erkannt)
  { const T = vollWelt(43), n = { fliehen: 0, wehren: 0, melden: 0 }; let i = 0;
    for (const prof of [{ angst: 100, jaehzorn: 0, gesetz: 0 }, { angst: 0, jaehzorn: 100, gesetz: 100 }]) for (let k = 0; k < 40; k++) { const m = laeufer(T, P0.bahnhof[0] + (i % 30) * 4, P0.bahnhof[1] + 40 + Math.floor(i / 30) * 16, prof); i++; const a = T.n2.bedrohen(m); T.n.r.delete(m.nr); if (i % 20 === 0) echt(T, 2.1);
      if (n[a.ausgang] === undefined) continue; n[a.ausgang]++; const q = fragt(T, m); if (q.laeufer || q.nummer) f.push('ohne Akte: ' + a.ausgang + ' und schweigt'); }
    for (const [k2, v] of Object.entries(n)) if (v < 3) f.push('Fall leer: k nur ' + v + '× ' + k2);
  }
  pruef('B11 Benannte voll: Schweigen als Zahl', !f.length, faelle.join('; ') + '; schweigen ' + ST.eingeschuechtert + ' bzw. ' + ST.bestochen + ' Spieltage (je 0,1 Tag davor ja, danach nein), gefragt über den Haken von NPC I und über die Nummer; Grenze 1 Platz: Benannter und Namenloser schweigen; ohne Akte: Schwelle nach Schwere (Überfall 128–192, Raub 88–132, Bedrohung 48–72 DM bei Gesetz 100), Zahl nur an dieser Nummer (über 400 fremde geprüft), keine Akte, genau bis zum Ablauf, Eintrag über Tageswechsel 10 und 23 gehalten und am 24. gelöscht, längere Frist gilt, nach Beförderung in der Akte' + (f.length ? ' · FEHLER ' + [...new Set(f)].slice(0, 24).join(' · ') : ''));
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-npc2-mutationen.cjs'))) {
  const MU = require('./k3-npc2-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'npc2-mut-'));
  // Lehre LA2: ein fehlendes Komma macht aus zwei Zeilen der Liste einen Zugriff – der Eintrag ist dann „undefined“ und zwei Gegenproben fehlen
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (nach „' + ((MU[loch - 1] || [])[0] || 'Anfang') + '“) ist keine Zeile mit 4 Texten'); process.exit(1); } }
  log('Gegenproben (Mutationen, test/k3-npc2-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    // ein Kern, der nicht lädt („Kern fehlt“), ist keine erkannte Mutation (F68)
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rot = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + rot + ')' : out.split('\n').filter(Boolean).slice(-1)[0])]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));   // höchstens 2 gleichzeitig
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length; const ok = rot === MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/npc2-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(ok && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
