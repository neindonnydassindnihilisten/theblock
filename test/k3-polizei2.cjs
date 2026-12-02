// THE BLOCK – Prüfung Polizei II: Loswerden (Kleidung, Auto, Lackierer, Untertauchen, Uniform), Zugriff, Festnahme, Gewahrsam, Kaution, bis morgen sitzen
// (Gamedesign-Lauf 8, 26.11.2026, Auftrag 2026-11-26-0618-gamedesign; Bauzettel docs/plan/bauzettel-polizei2-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/polizei2-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-polizei2-mutationen.cjs;
// eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68). Sollwerte in SOLL (F66); Abstände, Fahrzeit und Öffnungszeiten rechnet der Test selbst.
// Fahndungen entstehen über die Schnittstelle von Polizei I (tat, meldung); jeder Fall prüft zuerst, dass es Fahndung und Einheit gibt (F69). Grenzen beidseitig, Tag 0 dabei (F67, F70).
// Daten wie die Probe-Spieldatei (F58): Gehwegnetz und Spurnetz gerundet wie welt3.py, npc-daten.json (Wände), polizei-daten.json, polizei2-daten.json, geld-orte.json.
// Aufruf: node test/k3-polizei2.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')); const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')); const { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const N3 = require(path.join(ROOT, 'src/k3/npc.js')), PM = require(path.join(ROOT, 'src/k3/polizei.js')), GM = require(path.join(ROOT, 'src/k3/geld.js'));
const A_ = process.argv, MUT = A_.includes('--mutation');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const ND = lies('art/karte3/npc-daten.json'), PD = lies('art/karte3/polizei-daten.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json'), GO = lies('art/karte3/geld-orte.json');
let PD2 = null; try { PD2 = lies('art/karte3/polizei2-daten.json'); } catch (e) { PD2 = null; }
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/polizei2.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['Q1 Kleidung', 'Q2 Auto und Lackierer', 'Q3 Untertauchen', 'Q4 Uniform', 'Q5 Zugriff', 'Q6 Festnahme', 'Q7 Folgen der Festnahme', 'Q8 Kaution', 'Q9 Bis morgen sitzen', 'Q10 Gleichlauf und unberührt'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  laden_m: 8, jacke_pf: 13900, lack_pf: 180000, lack_s: 1800, werkstatt_m: 15, steht_v: 1, unterschlupf_m: 5,
  enttarnen_m: 10, enttarnen_echt: 20, zugriff_neu_m: 8, verlieren_echt: 10, rueck_v: 4, wenden_m: 40, zu_fuss_v: 3, zu_fuss_max: 30, festnahme_m: 8, sek_m: 15, festnahme_echt: 3,
  kaution_pf: { 1: 50000, 2: 200000, 3: 500000 }, frei_stunde: 8, frei_min_s: 2 * 3600, erkennen_m: 40, spielsek: 30,
  v_einsatz: r => Math.min(17, 1.2 * r.tempo), spur_m: 0.5,
  sha1_von: '148d447', unberuehrt: ['src/k3/polizei.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/leute.js']
};
const erg = [], MESS = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Polizei II (test/k3-polizei2.cjs) ===');
let P2M; try { P2M = require(KERN); if (!P2M.Polizei2) throw new Error('kein Polizei2 im Modul'); if (!PD2) throw new Error('polizei2-daten.json fehlt'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/polizei2-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Gehwegnetz und Spurnetz genau wie in der Spieldatei (welt3.py) – F58 ----------
const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8'));
const K3V_DATEI = path.join(os.tmpdir(), 'polizei-k3v.json');
if (!fs.existsSync(K3V_DATEI) || fs.statSync(K3V_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/spurnetz.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_N=json.load(open('art/karte3/spurnetz.json'));_r=lambda P: [[round(x, 1), round(y, 1)] for x, y in P];json.dump(dict(knoten=[dict(id=k['id'], art=k['art'], regel=k['regel']) for k in _N['knoten']],richtungen=[dict({k: v for k, v in r.items() if k not in ('strasse', 'spuren')}, spuren=[dict(i=q['i'], p=_r(q['p']), l=q['l'], d=q['d']) for q in r['spuren']]) for r in _N['richtungen']],boegen=[dict(id=b['id'], knoten=b['knoten'], von=b['von'], nach=b['nach'], art=b['art'], p=_r(b['p']), l=b['l'], tempo=b['tempo'], feinde=b['feinde'], weicht=b['weicht']) for b in _N['boegen']]),open('${K3V_DATEI}','w'))"`, { cwd: ROOT });
const SN = JSON.parse(fs.readFileSync(K3V_DATEI, 'utf8'));
const gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
// ---------- eigene Hilfen des Tests ----------
const RL = SN.richtungen.map(r => r.spuren[0].p), RLEN = SN.richtungen.map(r => r.spuren[0].l);
const punktAuf = (r, d) => { const P = RL[r]; let rest = Math.max(0, Math.min(d, RLEN[r])); for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (rest <= l || i === P.length - 1) { const t = l ? Math.min(1, rest / l) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } rest -= l; } return P[P.length - 1]; };
// seitlich neben der Spur: Punkt (r, d) plus off Meter quer zur Fahrrichtung (Richtungen mit genau zwei Linienpunkten: gerade)
const quer = (r, d, off) => { const P = RL[r], dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1], L = Math.hypot(dx, dy), [x, y] = punktAuf(r, d); return [x - dy / L * off, y + dx / L * off]; };
const RG = new Map(); for (const b of SN.boegen) { const l = RG.get(b.von[0]) || []; if (!l.includes(b.nach[0])) l.push(b.nach[0]); RG.set(b.von[0], l); }
function fahrzeit(r0, d0, r1, d1, v = SOLL.v_einsatz) {
  const vr = r => v(SN.richtungen[r]); if (r0 === r1 && d1 >= d0) return (d1 - d0) / vr(r0);
  const dist = new Map([[r0, (RLEN[r0] - d0) / vr(r0)]]), fertig = new Set(); let best = Infinity;
  for (;;) { let r = null, rd = Infinity; for (const [k, v2] of dist) if (!fertig.has(k) && v2 < rd) { rd = v2; r = k; } if (r === null || rd >= best) break; fertig.add(r);
    for (const r2 of RG.get(r) || []) { if (r2 === r1) best = Math.min(best, rd + d1 / vr(r1)); const nd = rd + RLEN[r2] / vr(r2); if (!fertig.has(r2) && nd < (dist.has(r2) ? dist.get(r2) : Infinity)) dist.set(r2, nd); } }
  return best;
}
// Öffnungszeiten (wirtschaft.json → auf): Tag 0 = Montag; Minuten [von, bis)
const offen = (auf, t) => { if (!auf) return true; const tag = Math.floor(t / 86400) % 7, min = Math.floor((t % 86400) / 60), z = tag < 5 ? auf.werktag : tag === 5 ? auf.samstag : auf.sonntag; return !!z && min >= z[0] && min < z[1]; };
// ---------- Welt ----------
const TAG = 86400;
const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
function welt(o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 3 }); W.uhr.t = (o.tag ?? 1) * TAG + (o.stunde ?? 14) * 3600 + (o.minute ?? 0) * 60; W.spieler = Object.assign({ x: 60, y: 60, blick: 0 }, o.spieler || {});
  const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: o.faktor ?? 0 }); W.melde_an('fuss', 'leute', F); F.R_WEG = 1e9;
  const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
  const G = new GM.Geld({ orte: GO }); W.melde_an('geld', 'stadt', G); G.verbinde(W);
  for (const l of [...PD2.klamotten, ...PD2.werkstaetten]) G.topf('kasse:' + l.id, 'kasse', l.id);
  const T = { W, F, n, G, auto: o.auto || null, tempo: 0, merk: { kleidung: 'k0', auto: null } };
  T.p = new PM.Polizei(F, n, { daten: PD, netz: SN, wuerfel: K3.wuerfel, arten: N3.ARTEN, laeden: ND.laeden, merkmale: () => Object.assign({}, T.merk) });
  W.melde_an('polizei', 'leute', T.p); T.p.verbinde(W);
  if (!o.ohneP2) { T.q = new P2M.Polizei2(T.p, { daten: JSON.parse(JSON.stringify(PD2)), geld: G, wuerfel: K3.wuerfel, auto: () => T.auto, lackiere: (f, id) => { T.gemalt = [id, f]; if (T.auto && T.auto.id === id) T.auto.farbe = f; }, tempo: () => T.tempo }); W.melde_an('polizei2', 'leute', T.q); T.q.verbinde(W); }
  T.ev = []; W.ereignisse.hoere(e => T.ev.push(e));
  echt(T, 0.1); parke(T);
  return T;
}
const echt = (T, s, jede) => { const k = Math.round(s * 30); for (let i = 0; i < k; i++) { T.W.schritt(); if (jede) jede(i); } };
const spiel = (T, s, jede) => echt(T, s / SOLL.spielsek, jede);
const ECKE = (() => { let b = null, bd = 1e9; for (const r of SN.richtungen) { const p = RL[r.id][0], d = Math.hypot(p[0] - 2250, p[1] - 250); if (d < bd) { bd = d; b = r.id; } } return b; })();
const parke = T => { for (const u of T.p.einheiten) if (u.art === 'streife') T.p.stelle(u, ECKE, 1, { halt: true }); };
const kurz = a => a.slice(0, 6).join('; ') + (a.length > 6 ? ' … (' + a.length + ')' : '');
const geldBar = T => { const b = T.G.stand('sp:bar'); return [b.s, b.w]; };
const gib = (T, dm, sorte = 's', topf = 'sp:bar') => T.G.schoepfe(topf, Math.round(dm * 100), sorte, 'entwickler');
// Fahndung über die Schnittstelle von Polizei I: n Raube (Schwere 2) am Ort (x, y), gemeldet von einem Zeugen mit Beschreibung → Punkte 2n
let TATNR = 0;
function fahnde(T, stufe, x, y) { const n = { 1: 1, 2: 3, 3: 6 }[stufe]; for (let i = 0; i < n; i++) { const Tt = T.p.tat({ nr: 'q' + (++TATNR), art: 'raub_passant', x, y, daten: {} }); T.p.meldung(Tt, 'zeuge', true, 1); } return T.p.fahndung.stufe; }
function sperre(T, r, d) { const u = T.p.neue_einheit('sperre'); u.zustand = 'steht'; u.r = r; u.d = d; u.platz = null; return u; }
function sek(T, r, d) { const u = T.p.neue_einheit('sek'); u.zustand = 'steht'; u.r = r; u.d = d; return u; }
const weg = u => { u.r = null; };
// gerade Hauptstraßen mit freier Sicht quer zur Spur bis 22 m (Wände wie NPC I) und Platz an beiden Enden
let _ww = null; const WW = () => _ww || (_ww = welt({ ohneP2: true }));
const GERADE = SN.richtungen.filter(r => r.kl === 'haupt' && RLEN[r.id] > 150 && RL[r.id].length === 2).map(r => r.id);
const FREI = [];
for (const r of GERADE) { if (FREI.length >= 6) break; for (const d of [60, 80, 100]) { const [x, y] = punktAuf(r, d); let ok = true; for (const off of [2, 4, 8, 10, 12, 16, 20, 22]) for (const s of [-1, 1]) { const q = quer(r, d, s * off); if (!WW().n.frei(x, y, q[0], q[1])) ok = false; } for (const dd of [-45, 45]) { const z = punktAuf(r, d + dd); if (!WW().n.frei(x, y, z[0], z[1])) ok = false; } if (ok) { FREI.push([r, d]); break; } } }
// Stellen mit freier Sicht auf einer Seite bis 39 m (Beamte laufen vom Wagen zum Spieler)
const FREI39 = []; for (const r of GERADE) { if (FREI39.length >= 1) break; for (const d of [60, 80, 100]) { const [x, y] = punktAuf(r, d); let ok = true; for (let off = 2; off <= 39; off += 1) { const q = quer(r, d, off); if (!WW().n.frei(x, y, q[0], q[1])) { ok = false; break; } } if (ok) { FREI39.push([r, d]); break; } } }
// ein Ort hinter einer Wand: Einheit auf der Spur, Spieler 4–7 m entfernt, Wand dazwischen
const WAND = (() => { for (const R_ of SN.richtungen) { const r = R_.id; if (RL[r].length !== 2 || RLEN[r] < 60) continue; for (let d = 20; d < RLEN[r] - 20; d += 10) { const [x, y] = punktAuf(r, d); for (let a = 0; a < 16; a++) for (const rad of [5, 6, 7]) { const px = x + Math.cos(a * Math.PI / 8) * rad, py = y + Math.sin(a * Math.PI / 8) * rad; if (!WW().n.frei(x, y, px, py)) return { r, d, x: px, y: py, rad }; } } } return null; })();
// Spieler an (x, y); Fahndung Stufe s mit Kleidung k0 am Ort; liefert T
function fall(o = {}) { const T = welt(o); const [x, y] = o.ort || [60, 60]; T.W.spieler = { x, y, blick: 0 }; if (o.stufe) fahnde(T, o.stufe, o.tatort ? o.tatort[0] : x, o.tatort ? o.tatort[1] : y); return T; }
const fest = T => T.ev.filter(e => e.art === 'festnahme').length;
// Festnahme-Zeit: echte Sekunden bis zum Ereignis (höchstens bis s)
function bisFest(T, s, jede) { const t0 = T.W.runde; let t = null; echt(T, s, i => { if (jede) jede(i); if (t === null && T.q.gewahrsam) t = (T.W.runde - t0) / 30; }); return t; }
if (!FREI.length) { console.log('Fall leer: keine freie gerade Hauptstraße'); process.exit(1); }
const [R0, D0] = FREI[0], [R1, D1] = FREI[1] || FREI[0];

// ---------- Q1 Kleidung ----------
{
  const f = []; let faelle = 0; const L = PD2.klamotten[0], A = L.auf;
  if (!PD2.klamotten.length) f.push('keine Kleidungsläden (Fall leer)');
  // Öffnungszeiten und Abstand (beidseitig)
  for (const [tag, st, mi, abst, soll] of [[0, 7, 0, 7.9, true], [0, 6, 59, 2, false], [0, 18, 30, 2, false], [0, 18, 29, 2, true], [6, 12, 0, 2, false], [0, 12, 0, 8.1, false], [5, 13, 0, 2, true]]) {
    const T = welt({ tag, stunde: st, minute: mi }); gib(T, 200); T.W.spieler = { x: L.x + abst, y: L.y, blick: 0 }; const b0 = geldBar(T), k0 = T.q.kleidung; faelle++;
    const r = T.q.kaufe_kleidung(); const ok = !!(r && r.ok);
    if (soll !== offen(A, T.W.uhr.t) && abst < 8) f.push('Soll-Tabelle falsch bei ' + tag + '/' + st + ':' + mi);
    if (ok !== soll) f.push('kaufen Tag ' + tag + ' ' + st + ':' + String(mi).padStart(2, '0') + ' bei ' + abst + ' m: ' + (ok ? 'ja' : 'nein'));
    const b1 = geldBar(T), kasse = T.G.stand('kasse:' + L.id);
    if (ok) { if (b0[0] + b0[1] - b1[0] - b1[1] !== SOLL.jacke_pf || kasse.s + kasse.w !== SOLL.jacke_pf) f.push('Preis ' + (b0[0] + b0[1] - b1[0] - b1[1]) + ' Pf statt ' + SOLL.jacke_pf); if (T.q.kleidung === k0) f.push('Kleidung gleich nach dem Kauf'); }
    else if (b1[0] !== b0[0] || b1[1] !== b0[1] || T.q.kleidung !== k0) f.push('abgelehnt und doch gebucht/umgezogen');
  }
  // zu wenig Geld
  { const T = welt({ tag: 0, stunde: 10 }); T.W.spieler = { x: L.x, y: L.y, blick: 0 }; const b0 = geldBar(T); faelle++; T.G.vernichte('sp:bar', b0[0] + b0[1], 'entwickler'); gib(T, 100);
    const r = T.q.kaufe_kleidung(); if (r && r.ok) f.push('mit 100 DM gekauft'); }
  // unbeobachtet umgezogen → nicht erkannt; beobachtet → erkannt (Beschreibung neu); ohne Fahndung keine Beschreibung
  { const [r, d] = FREI[0];
    for (const beob of [false, true]) {
      const [px, py] = quer(r, d, 3); const T = welt({ tag: 0, stunde: 10 }); gib(T, 200); T.W.spieler = { x: px, y: py, blick: 0 };
      fahnde(T, 1, px, py); const u = sperre(T, r, d + 20); if (!beob) weg(u); if (!T.p.fahndung.stufe) { f.push('Fall leer: keine Fahndung'); continue; } faelle++;
      // Kaufen hier über den Kern: Laden „vor der Tür“ an den Spieler verlegt (nur Ort, gleiche Öffnungszeiten)
      T.q.D.klamotten = [Object.assign({}, L, { x: px, y: py })];
      const k0 = T.q.kleidung; const rr = T.q.kaufe_kleidung(); if (!rr || !rr.ok) { f.push('Kauf am Ort scheiterte'); continue; }
      if (!beob) { u.r = r; u.d = d + 20; } const s0 = T.p.z.sichtungen; echt(T, 2);
      const erkannt = T.p.z.sichtungen > s0; if (erkannt !== beob) f.push((beob ? 'beobachtet' : 'unbeobachtet') + ' umgezogen: ' + (erkannt ? 'erkannt' : 'nicht erkannt'));
      if (beob && (!T.p.fahndung.beschreibung || T.p.fahndung.beschreibung.kleidung !== T.q.kleidung)) f.push('beobachtet: Beschreibung nicht neu');
      if (!beob && T.p.fahndung.beschreibung && T.p.fahndung.beschreibung.kleidung !== k0) f.push('unbeobachtet: Beschreibung trotzdem neu'); }
    const T = welt({ tag: 0, stunde: 10 }); gib(T, 200); const [px, py] = quer(r, d, 3); T.W.spieler = { x: px, y: py, blick: 0 }; sperre(T, r, d + 20); T.q.D.klamotten = [Object.assign({}, L, { x: px, y: py })]; T.q.kaufe_kleidung(); echt(T, 1); faelle++;
    if (T.p.fahndung.beschreibung || T.p.fahndung.stufe) f.push('ohne Fahndung: Beschreibung oder Stufe nach dem Kauf'); }
  // im Auto nicht; Samstag 15 Uhr zu (samstags bis 14 Uhr); gesehen, aber nicht erkannt → Beschreibung bleibt; Laden pleite (Rückruf aus Betriebe) → kein Kauf
  { const T = welt({ tag: 0, stunde: 10, auto: { id: 'A1', farbe: 1 } }); gib(T, 200); T.W.spieler = { x: L.x, y: L.y, blick: 0 }; faelle++; const r = T.q.kaufe_kleidung(); if (r && r.ok) f.push('im Auto gekauft'); }
  { const T = welt({ tag: 5, stunde: 15 }); gib(T, 200); T.W.spieler = { x: L.x, y: L.y, blick: 0 }; faelle++; if (offen(A, T.W.uhr.t)) f.push('Soll-Tabelle Samstag'); const r = T.q.kaufe_kleidung(); if (r && r.ok) f.push('Samstag 15 Uhr gekauft'); }
  { const [r, d] = FREI[0], [px, py] = quer(r, d, 3); const T = welt({ tag: 0, stunde: 10 }); gib(T, 200); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.kleidung = 'k8'; sperre(T, r, d + 20); echt(T, 1); faelle++;
    T.q.D.klamotten = [Object.assign({}, L, { x: px, y: py })]; const rr = T.q.kaufe_kleidung(); if (!rr || !rr.ok) f.push('Kauf (gesehen, nicht erkannt) scheiterte'); if (!T.p.fahndung.beschreibung || T.p.fahndung.beschreibung.kleidung !== 'k0') f.push('gesehen, nicht erkannt umgezogen: Beschreibung neu'); }
  { const T = welt({ tag: 0, stunde: 10 }); gib(T, 200); T.W.spieler = { x: L.x, y: L.y, blick: 0 }; T.q.o.offen = id => id !== L.id; faelle++; const r = T.q.kaufe_kleidung(); if (r && r.ok) f.push('im geschlossenen (pleite) Laden gekauft'); }
  pruef(PRUEF[0], !f.length && faelle >= 15, faelle + ' Fälle (Mo 7:00/6:59/18:29/18:30, So, Sa 13/15 Uhr, 7,9/8,1 m, zu wenig Geld, im Auto, unbeobachtet/beobachtet/gesehen-nicht-erkannt umgezogen, ohne Fahndung, pleite)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q2 Auto und Lackierer ----------
{
  const f = []; let faelle = 0; const Wk = PD2.werkstaetten[0];
  // anderes Auto → nicht erkannt; gleiches Auto → erkannt
  for (const [neu, soll] of [[{ id: 'A7', farbe: 2 }, false], [{ id: 'A1', farbe: 2 }, true]]) {
    const [px, py] = quer(R0, D0, 3); const T = welt({ auto: { id: 'A1', farbe: 2 } }); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py);
    const B = T.p.fahndung.beschreibung; if (!B || B.auto !== 'A1/2' || B.kleidung) f.push('Beschreibung im Auto: ' + JSON.stringify(B)); T.auto = neu; sperre(T, R0, D0 + 20); const s0 = T.p.z.sichtungen; echt(T, 2); faelle++;
    if ((T.p.z.sichtungen > s0) !== soll) f.push('Auto ' + neu.id + ': ' + (soll ? 'nicht erkannt' : 'erkannt')); }
  // Lackieren: nur im Auto, steht, bis 15 m; 1 800 DM; 30 Spielminuten drin; neue Farbe
  for (const [abst, auto, tempo, soll, tag] of [[14.9, true, 0, true, 0], [15.1, true, 0, false, 0], [5, false, 0, false, 0], [5, true, 3, false, 0], [5, true, 0.9, true, 0], [5, true, 0, false, 6]]) {
    const T = welt({ tag, stunde: 10, auto: auto ? { id: 'A1', farbe: 2 } : null }); if (soll && !offen(Wk.auf, T.W.uhr.t)) f.push('Soll-Tabelle: Werkstatt zu'); T.tempo = tempo; gib(T, 2000); T.W.spieler = { x: Wk.x + abst, y: Wk.y, blick: 0 }; const b0 = geldBar(T); faelle++;
    const r = T.q.lackieren(); const ok = !!(r && r.ok); if (ok !== soll) { f.push('lackieren Tag ' + tag + ' ' + abst + ' m, ' + (auto ? 'Auto ' + tempo + ' m/s' : 'zu Fuß') + ': ' + (ok ? 'ja' : 'nein')); continue; }
    if (!ok) { const b1 = geldBar(T); if (b1[0] !== b0[0] || b1[1] !== b0[1]) f.push('abgelehnt und gebucht'); continue; }
    const b1 = geldBar(T), ka = T.G.stand('kasse:' + Wk.id); if (b0[0] + b0[1] - b1[0] - b1[1] !== SOLL.lack_pf || ka.s + ka.w !== SOLL.lack_pf) f.push('Lack kostet ' + (b0[0] + b0[1] - b1[0] - b1[1]) + ' Pf');
    spiel(T, SOLL.lack_s - 60); if (!T.q.drin) f.push('nach 29 Spielminuten schon draußen'); if (T.auto.farbe !== 2) f.push('Farbe vor dem Ende neu');
    spiel(T, 120); if (T.q.drin) f.push('nach 31 Spielminuten noch drin'); if (T.auto.farbe === 2) f.push('Farbe gleich nach dem Lackieren'); }
  // aussteigen vor den Augen der Polizei: sie kennt jetzt auch die Kleidung; unbeobachtet ausgestiegen: zu Fuß nicht erkannt
  for (const beob of [true, false]) { const [px, py] = quer(R0, D0, 3); const T = welt({ auto: { id: 'A1', farbe: 2 } }); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); const u = sperre(T, R0, D0 + 20); echt(T, 1); faelle++;
    if (!beob) weg(u); T.auto = null; echt(T, 1); if (!beob) { u.r = R0; u.d = D0 + 20; } const s0 = T.p.z.sichtungen; echt(T, 2); const ja = T.p.z.sichtungen > s0;
    if (ja !== beob) f.push((beob ? 'beobachtet' : 'unbeobachtet') + ' ausgestiegen: zu Fuß ' + (ja ? 'erkannt' : 'nicht erkannt')); if (beob && (!T.p.fahndung.beschreibung || T.p.fahndung.beschreibung.kleidung !== T.q.kleidung)) f.push('beobachtet ausgestiegen: Kleidung nicht in der Beschreibung'); }
  // drin keine Sichtung, nach dem Lackieren nicht erkannt (Stufe 3: die Fahndung dauert länger als das Lackieren); beobachtet → verbrannt
  { const [px, py] = quer(R0, D0, 3); const T = welt({ auto: { id: 'A1', farbe: 2 } }); gib(T, 2000); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 3, px, py); T.q.D.werkstaetten = [Object.assign({}, Wk, { x: px, y: py })];
    const r = T.q.lackieren(); faelle++; if (!r || !r.ok) f.push('lackieren am Ort scheiterte'); else { const u = sperre(T, R0, D0 + 7); const s0 = T.p.z.sichtungen; spiel(T, 600); if (T.p.z.sichtungen > s0) f.push('drin gesehen'); if (T.q.gewahrsam) f.push('drin festgenommen');
      spiel(T, SOLL.lack_s); if (T.q.drin) f.push('Lackierer dauert zu lang'); if (!T.p.fahndung.stufe) f.push('Fall leer: Fahndung schon zu Ende'); u.d = D0 + 20; const s1 = T.p.z.sichtungen; echt(T, 2); if (T.p.z.sichtungen > s1 || T.q.gewahrsam) f.push('nach dem Lackieren erkannt'); } }
  { const [px, py] = quer(R0, D0, 3); const T = welt({ auto: { id: 'A1', farbe: 2 } }); gib(T, 2000); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.D.werkstaetten = [Object.assign({}, Wk, { x: px, y: py })];
    sperre(T, R0, D0 + 20); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, Math.max(0, D0 - 55), { halt: true }); faelle++;
    const r = T.q.lackieren(); if (!r || !r.ok) f.push('beobachtet: lackieren abgelehnt (soll: verbrannt)'); else { const tf = bisFest(T, 120); if (tf === null) f.push('beobachtet beim Lackieren: keine Festnahme in 120 s');
      if (!T.ev.some(e => e.art === 'verbrannt')) f.push('kein Ereignis verbrannt'); } }
  // Blickkontakt hält 0,5 s: Einheit 0,3 s weg → beim Aussteigen erkannt; 0,7 s weg → nicht
  for (const [gap, soll] of [[0.3, true], [0.7, false]]) { const [px, py] = quer(R0, D0, 3); const T = welt({ auto: { id: 'A1', farbe: 2 } }); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); const u = sperre(T, R0, D0 + 20); echt(T, 1); faelle++;
    weg(u); T.auto = null; echt(T, gap); u.r = R0; u.d = D0 + 20; echt(T, 0.2); const kl = !!(T.p.fahndung.beschreibung && T.p.fahndung.beschreibung.kleidung === T.q.kleidung); if (kl !== soll) f.push('Blickkontakt nach ' + gap + ' s: Kleidung ' + (kl ? 'bekannt' : 'unbekannt')); }
  // das Auto kommt zur Beschreibung: zu Fuß gesucht, vor ihren Augen eingestiegen, 1 s ohne Sicht → im Auto erkannt
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); const u = sperre(T, R0, D0 + 20); echt(T, 1); T.auto = { id: 'A5', farbe: 4 }; echt(T, 0.5); weg(u); echt(T, 1); u.r = R0; u.d = D0 + 20; const s0 = T.p.z.sichtungen; echt(T, 1.5); faelle++;
    if (!(T.p.z.sichtungen > s0)) f.push('vor ihren Augen eingestiegen: im Auto nicht erkannt'); if (!T.p.fahndung.beschreibung || T.p.fahndung.beschreibung.auto !== 'A5/4') f.push('Auto nicht in der Beschreibung'); }
  // genau 1 m/s: nein; 10 Lackierungen nacheinander: nie die alte Farbe, 10 Spielsekunden vor dem Ende drin, 10 danach draußen
  { const T = welt({ tag: 0, stunde: 8, auto: { id: 'A1', farbe: 2 } }); T.tempo = 1; gib(T, 2000); T.W.spieler = { x: Wk.x + 2, y: Wk.y, blick: 0 }; faelle++; const r = T.q.lackieren(); if (r && r.ok) f.push('lackieren bei 1 m/s'); T.tempo = 0;
    gib(T, 20000); let gleich = 0, n = 0; for (let i = 0; i < 10; i++) { const alt = T.auto.farbe; const r2 = T.q.lackieren(); if (!r2 || !r2.ok) { f.push('Lackierung ' + i + ' abgelehnt: ' + JSON.stringify(r2)); break; } n++;
      spiel(T, SOLL.lack_s - 10); if (!T.q.drin) f.push('10 Spielsekunden vor dem Ende draußen'); spiel(T, 20); if (T.q.drin) f.push('10 Spielsekunden nach dem Ende noch drin'); if (T.auto.farbe === alt) gleich++; }
    if (gleich || n < 10) f.push(gleich + ' von ' + n + ' Lackierungen mit alter Farbe'); }
  pruef(PRUEF[1], !f.length && faelle >= 16, faelle + ' Fälle (anderes/gleiches Auto, 14,9/15,1 m, zu Fuß, 3/0,9 m/s, Sonntag, 29/31 Spielminuten, aussteigen beobachtet/unbeobachtet, drin, beobachtet)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q3 Untertauchen ----------
{
  const f = []; let faelle = 0; const S = PD2.unterschlupfe[0];
  for (const [abst, auto, soll] of [[4.9, false, true], [5.1, false, false], [2, true, false]]) { const T = welt({ auto: auto ? { id: 'A1', farbe: 1 } : null }); T.W.spieler = { x: S.x + abst, y: S.y, blick: 0 }; faelle++;
    const r = T.q.rein(); if (!!(r && r.ok) !== soll) f.push('rein bei ' + abst + ' m' + (auto ? ' im Auto' : '') + ': ' + (r && r.ok ? 'ja' : 'nein')); }
  // drin: keine Sichtung, keine Festnahme; die Fahndung läuft nach Polizei I ab (20 Spielminuten ab der Meldung)
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; const t0 = T.W.uhr.t; faelle++;
    const r = T.q.rein(); if (!r || !r.ok) f.push('rein am Ort scheiterte'); else { sperre(T, R0, D0 + 6); const s0 = T.p.z.sichtungen; spiel(T, 1140, () => { if (T.p.z.sichtungen > s0 || T.q.gewahrsam) f.push('drin gesehen oder festgenommen'); });
      if (!T.p.fahndung.stufe) f.push('Fahndung vor 19 Spielminuten zu Ende'); spiel(T, 120); if (T.p.fahndung.stufe) f.push('Fahndung nach 21 Spielminuten drin noch an'); }
    // umziehen drin kostenlos; draußen nicht
    const b0 = geldBar(T), k0 = T.q.kleidung, u1 = T.q.umziehen(); if (!u1 || !u1.ok || T.q.kleidung === k0) f.push('drin umziehen ging nicht'); const b1 = geldBar(T); if (b1[0] !== b0[0] || b1[1] !== b0[1]) f.push('umziehen kostet');
    T.q.raus(); if (T.q.drin) f.push('raus ging nicht'); const k1 = T.q.kleidung, u2 = T.q.umziehen(); if ((u2 && u2.ok) || T.q.kleidung !== k1) f.push('draußen umgezogen'); }
  // beobachtet beim Hineingehen → verbrannt → Streife fährt zur Tür → Festnahme dort
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; faelle++;
    sperre(T, R0, D0 + 20); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, Math.max(0, D0 - 55), { halt: true });
    const r = T.q.rein(); if (!r || !r.ok) f.push('beobachtet: rein abgelehnt'); else { const t = bisFest(T, 150); if (t === null) f.push('verbrannt: keine Festnahme in 150 s'); else if (st.zustand !== 'streife' && st.zustand !== 'halt') f.push('nach der Festnahme Streife im Zustand ' + st.zustand); } }
  // unbeobachtet hineingegangen, Streife fährt vorbei: kein Zugriff zur Tür
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; faelle++;
    T.q.rein(); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 - 30, { halt: true }); echt(T, 15); if (st.zustand === 'zugriff' || T.q.gewahrsam) f.push('unbeobachtet drin: Zugriff'); }
  // verbrannt ohne freie Streife: letzter Ort = Tür, Fahndung endet nicht, solange er drin ist; die Sperre bleibt stehen
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; for (const u of T.p.einheiten) u.zustand = 'aus'; const u = sperre(T, R0, D0 + 70); T.W.spieler = { x: 300, y: 300, blick: 0 }; echt(T, 0.5); T.W.spieler = { x: px, y: py, blick: 0 }; u.d = D0 + 20; faelle++;
    const r = T.q.rein(); if (!r || !r.verbrannt) f.push('erkannt hineingegangen: nicht verbrannt'); const o = T.p.fahndung.ort; if (!o || Math.hypot(o.x - px, o.y - py) > 0.5) f.push('verbrannt: letzter Ort nicht die Tür');
    spiel(T, 1500); if (!T.p.fahndung.stufe) f.push('verbrannt drin: Fahndung endete'); if (u.zustand !== 'steht' || u.d !== D0 + 20) f.push('Sperre fuhr zur Tür (' + u.zustand + ')'); }
  // gesehen, aber nicht erkannt (andere Kleidung) → nicht verbrannt; ohne Fahndung nie verbrannt
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.kleidung = 'k8'; T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; sperre(T, R0, D0 + 20); echt(T, 0.5); faelle++;
    const r = T.q.rein(); if (!r || !r.ok || r.verbrannt) f.push('gesehen, nicht erkannt: ' + JSON.stringify(r)); }
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; sperre(T, R0, D0 + 20); faelle++;
    const r = T.q.rein(); echt(T, 0.2); if (!r || r.verbrannt || T.ev.some(e => e.art === 'verbrannt')) f.push('ohne Fahndung verbrannt'); }
  // verbrannt, eine Streife 20 m vor der Tür: drin umgezogen und gleich wieder raus → sie weiß, wer herauskommt → Festnahme
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); T.q.D.unterschlupfe = [Object.assign({}, S, { x: px, y: py })]; const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 - 20, { halt: true }); faelle++;
    const r = T.q.rein(); if (!r || !r.verbrannt) f.push('raus-Fall: nicht verbrannt (Fall leer)'); T.q.umziehen(); T.q.raus(); if (bisFest(T, 8) === null) f.push('verbrannt, umgezogen, raus vor der Streife: nicht festgenommen'); }
  pruef(PRUEF[2], !f.length && faelle >= 10, faelle + ' Fälle (4,9/5,1 m, im Auto, drin 19/21 Spielminuten, umziehen drin/draußen, verbrannt, Streife fährt vorbei, verbrannt ohne Streife, gesehen-nicht-erkannt, ohne Fahndung, umgezogen raus)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q4 Uniform ----------
{
  const f = []; let faelle = 0; const UW = PD2.uniform.find(u => u.art === 'wache'), US = UW;
  if (!UW || !US) f.push('Uniform-Orte fehlen (Fall leer)');
  else {
    for (const [ort, stufe, tag, st, abst, soll] of [[UW, 0, 1, 23, 2, true], [UW, 1, 1, 14, 2, false], [UW, 0, 0, 10, 7.9, true], [UW, 0, 0, 10, 8.1, false], [UW, 0, 6, 10, 2, true], [UW, 0, 0, 6, 2, true]]) {
      const T = welt({ tag, stunde: st }); T.W.spieler = { x: ort.x + abst, y: ort.y, blick: 0 }; if (stufe) fahnde(T, stufe, 60, 60); faelle++;
      const r = T.q.uniform(); const ok = !!(r && r.ok); if (ok !== soll) f.push(ort.art + ' Stufe ' + stufe + ' Tag ' + tag + ' ' + st + ' Uhr ' + abst + ' m: ' + (ok ? 'ja' : 'nein'));
      if (ok && T.q.kleidung !== 'uniform') f.push('Uniform genommen, Kleidung ' + T.q.kleidung); if (!ok && T.q.kleidung === 'uniform') f.push('abgelehnt und doch Uniform'); }
    // in Uniform nicht nach der Beschreibung erkannt
    // (an der Wache gibt es mit Fahndung keine Uniform – hier wird sie als vorher genommen gesetzt)
    { const [px, py] = quer(R0, D0, 3); const T = welt({ tag: 0, stunde: 10 }); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); faelle++;
      T.q.kleidung = 'uniform'; const u = sperre(T, R0, D0 + 20); const s0 = T.p.z.sichtungen; echt(T, 3); if (T.p.z.sichtungen > s0) f.push('in Uniform erkannt'); weg(u); }
    // enttarnt: 20 s bis 10 m (19 s nein, 10,1 m nein, Wand nein)
    for (const [abst, s, soll, wand] of [[9.9, 21, true, false], [9.9, 19, false, false], [10.1, 30, false, false], [0, 30, false, true]]) {
      const T = welt({ tag: 0, stunde: 10 }); let px, py; const st = T.p.einheiten.find(u => u.art === 'streife');
      if (wand && !WAND) { f.push('kein Wand-Fall'); continue; } if (wand) { px = WAND.x; py = WAND.y; } else [px, py] = quer(R0, D0, abst);
      // erst unbeobachtet die Uniform nehmen, dann kommt die Streife
      T.W.spieler = { x: px, y: py, blick: 0 }; T.q.D.uniform = [Object.assign({}, US, { x: px, y: py })]; const r = T.q.uniform(); if (!r || !r.ok || T.p.fahndung.stufe) { f.push('Uniform nehmen scheiterte (Fall leer)'); continue; } faelle++;
      if (wand) T.p.stelle(st, WAND.r, WAND.d, { halt: true }); else T.p.stelle(st, R0, D0, { halt: true });
      echt(T, s); const ja = T.ev.some(e => e.art === 'enttarnt') || T.p.meldungen.some(m => m.art === 'uniform_missbrauch'); if (ja !== soll) f.push('enttarnt ' + (wand ? 'hinter der Wand' : abst + ' m') + ' nach ' + s + ' s: ' + (ja ? 'ja' : 'nein'));
      if (ja && T.p.fahndung.stufe && (!T.p.fahndung.beschreibung || T.p.fahndung.beschreibung.kleidung !== 'uniform')) f.push('enttarnt: Beschreibung nicht Uniform');
      if (ja && !T.ev.some(e => e.art === 'enttarnt')) f.push('kein Ereignis enttarnt'); }
    // beobachtet beim Nehmen → Fahndung mit Beschreibung Uniform
    { const [px, py] = quer(R0, D0, 3); const T = welt({ tag: 0, stunde: 10 }); T.W.spieler = { x: px, y: py, blick: 0 }; T.q.D.uniform = [Object.assign({}, US, { x: px, y: py })]; sperre(T, R0, D0 + 20); faelle++;
      T.q.uniform(); echt(T, 0.5); if (!T.p.fahndung.stufe || !T.p.fahndung.beschreibung || T.p.fahndung.beschreibung.kleidung !== 'uniform') f.push('beobachtet genommen: Stufe ' + T.p.fahndung.stufe); if (T.p.fahndung.punkte !== 2) f.push('beobachtet genommen: ' + T.p.fahndung.punkte + ' Punkte statt 2'); const mu = T.p.meldungen.find(m => m.art === 'uniform_diebstahl'); if (!mu || mu.quelle !== 'polizei') f.push('Uniform-Diebstahl nicht als von der Polizei gesehen gemeldet'); }
    // im Auto keine Uniform; enttarnt: 2 Punkte und danach keine neuen; nicht am Stück (15 s, 2 s weg, 15 s): nein; im Auto: nein
    { const T = welt({ tag: 0, stunde: 10, auto: { id: 'A1', farbe: 1 } }); T.W.spieler = { x: UW.x, y: UW.y, blick: 0 }; faelle++; const r = T.q.uniform(); if (r && r.ok) f.push('Uniform im Auto genommen'); }
    const ent = (o) => { const T = welt({ tag: 0, stunde: 10 }); const [px, py] = quer(R0, D0, 9.5); T.W.spieler = { x: px, y: py, blick: 0 }; T.q.D.uniform = [Object.assign({}, UW, { x: px, y: py })]; T.q.uniform(); const u = sperre(T, R0, D0); if (o.auto) T.auto = { id: 'A1', farbe: 1 }; faelle++; return { T, u }; };
    { const { T } = ent({}); echt(T, 21); if (T.p.fahndung.punkte !== 2) f.push('enttarnt: ' + T.p.fahndung.punkte + ' Punkte statt 2'); const mu = T.p.meldungen.find(m => m.art === 'uniform_missbrauch'); if (!mu || mu.quelle !== 'polizei') f.push('Uniform-Missbrauch nicht als von der Polizei gesehen gemeldet'); echt(T, 25); if (T.p.fahndung.punkte !== 2) f.push('nach dem Enttarnen weiter Punkte: ' + T.p.fahndung.punkte); }
    { const { T, u } = ent({}); echt(T, 15); weg(u); echt(T, 2); u.r = R0; u.d = D0; echt(T, 15); if (T.p.fahndung.stufe) f.push('enttarnt ohne 20 s am Stück'); }
    { const { T } = ent({ auto: true }); echt(T, 25); if (T.p.fahndung.stufe) f.push('im Auto enttarnt'); }
  }
  pruef(PRUEF[3], !f.length && faelle >= 16, faelle + ' Fälle (Wache ohne/mit Fahndung, 7,9/8,1 m, Sonntag, 6 und 23 Uhr, im Auto, nicht erkannt, enttarnt 21/19 s, 10,1 m, Wand, nicht am Stück, im Auto, 2 Punkte, beobachtet genommen 2 Punkte)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q5 Zugriff ----------
{
  const f = []; let faelle = 0;
  // eine haltende Streife 35 m hinter dem Spieler erkennt ihn und fährt heran, bleibt auf der Spur
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 - 35, { halt: true }); faelle++;
    const ab = () => { const q = T.p.lage(st); return Math.hypot(q.x - px, q.y - py); }, d0 = ab(); let neben = 0;
    const tf = bisFest(T, 15, () => { const q = T.p.lage(st); if (q) { const [sx, sy] = punktAuf(q.r, q.d); if (Math.hypot(sx - q.x, sy - q.y) > SOLL.spur_m) neben++; } });
    const soll = fahrzeit(R0, D0 - 35, R0, D0) + SOLL.festnahme_echt;
    MESS.push('35 m dahinter ' + (tf === null ? '–' : tf.toFixed(1)) + ' s'); if (tf === null) f.push('Zugriff: keine Festnahme in 15 s (Abstand am Anfang ' + d0.toFixed(1) + ' m)'); else if (tf < SOLL.festnahme_echt || tf > soll + 1.5) f.push('Zugriff: Festnahme nach ' + tf.toFixed(1) + ' s (Soll ' + SOLL.festnahme_echt + '–' + (soll + 1.5).toFixed(1) + ')');
    if (neben) f.push(neben + ' Lagen neben der Spur'); }
  // Streife 20 m vor ihm auf derselben Spur: wendet bzw. fährt zurück (4 m/s) statt um den Block, Festnahme nach (20 − 8) ÷ 4 + 3 s
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 + 20, { halt: true }); faelle++;
    let weit = 0; const tf = bisFest(T, 15, () => { const q = T.p.lage(st); if (q && !T.q.gewahrsam && Math.hypot(q.x - px, q.y - py) > 25) weit++; }); const lo = (20 - Math.sqrt(SOLL.festnahme_m ** 2 - 9)) / SOLL.rueck_v + SOLL.festnahme_echt;
    MESS.push('20 m davor ' + (tf === null ? '–' : tf.toFixed(1)) + ' s'); if (tf === null) f.push('Streife vor ihm: keine Festnahme in 15 s'); else if (tf < lo - 0.5 || tf > lo + 1.5) f.push('Streife vor ihm: Festnahme nach ' + tf.toFixed(1) + ' s (Soll ' + lo.toFixed(1) + ')'); if (weit) f.push('Streife vor ihm fuhr weg (' + weit + ' Runden über 25 m)'); }
  // Sicht verloren: Spieler weit weg → nach 10 echten Sekunden wieder Suche (Polizei I), letzter Ort bleibt die Sichtung
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 - 38, { halt: true });
    let za = null; echt(T, 3, () => { if (za === null && st.zustand === 'zugriff') za = T.W.runde; }); faelle++;
    if (za === null) f.push('kein Zugriff in 3 s'); else { const ort = Object.assign({}, T.p.fahndung.ort); T.W.spieler = { x: 60, y: 60, blick: 0 };
      echt(T, SOLL.verlieren_echt - 0.6); if (st.zustand !== 'zugriff') f.push('Sicht nach ' + (SOLL.verlieren_echt - 0.6) + ' s schon aufgegeben (' + st.zustand + ')');
      echt(T, 1.4); if (st.zustand === 'zugriff') f.push('nach ' + (SOLL.verlieren_echt + 0.8) + ' s ohne Sicht noch im Zugriff'); else if (st.zustand !== 'sucht') f.push('nach dem Verlieren ' + st.zustand + ' statt sucht');
      const o2 = T.p.fahndung.ort; if (!o2 || Math.hypot(o2.x - ort.x, o2.y - ort.y) > 0.01) f.push('letzter Ort nach dem Verlieren verändert'); if (Math.hypot(ort.x - px, ort.y - py) > 2) f.push('letzter Ort nicht die Sichtung'); } }
  // ohne Erkennen (andere Kleidung) kein Zugriff
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); T.q.kleidung = 'k9'; const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 - 20, { halt: true }); faelle++;
    echt(T, 6); if (st.zustand === 'zugriff' || T.q.gewahrsam) f.push('andere Kleidung: Zugriff'); }
  // Streife 35 m vor ihm: wendet (bis 40 m)
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, R0, D0 + 35, { halt: true }); faelle++;
    const tf = bisFest(T, 15), lo = (35 - Math.sqrt(SOLL.festnahme_m ** 2 - 9)) / SOLL.rueck_v + SOLL.festnahme_echt; MESS.push('35 m davor ' + (tf === null ? '–' : tf.toFixed(1)) + ' s'); if (tf === null || tf < lo - 0.5 || tf > lo + 1.5) f.push('Streife 35 m vor ihm: Festnahme ' + (tf === null ? 'keine' : 'nach ' + tf.toFixed(1) + ' s') + ' (Soll ' + lo.toFixed(1) + ')'); }
  // Nacht: 30 m um 23 Uhr kein Zugriff (Erkennweite 24 m), um 14 Uhr schon
  for (const [st_, soll] of [[23, false], [14, true]]) { const [px, py] = quer(R0, D0, 3); const T = welt({ stunde: st_ }); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const u = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(u, R0, D0 - 30, { halt: true }); echt(T, 1); faelle++;
    if ((u.zustand === 'zugriff') !== soll) f.push(st_ + ' Uhr 30 m: ' + (soll ? 'kein Zugriff' : 'Zugriff')); }
  // neu planen: Spieler 6 m weiter → Ziel bleibt; 20 m weiter (sichtbar) → nach höchstens 1,2 s Ziel bei ihm
  { const T = welt(); let [px, py] = quer(R0, D0, 3); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const u = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(u, R0, D0 - 30, { halt: true }); echt(T, 0.2); faelle++;
    if (u.zustand !== 'zugriff' || !u.zz) f.push('neu planen: kein Zugriff (Fall leer)'); else { [px, py] = quer(R0, D0 + 6, 3); T.W.spieler = { x: px, y: py, blick: 0 }; const z0 = Object.assign({}, u.zz); echt(T, 1.2); if (Math.hypot(u.zz.x - z0.x, u.zz.y - z0.y) > 0.01) f.push('6 m weiter: neu geplant');
      [px, py] = quer(R0, D0 + 26, 3); T.W.spieler = { x: px, y: py, blick: 0 }; echt(T, 1.2); if (Math.hypot(u.zz.x - px, u.zz.y - py) > 0.5) f.push('20 m weiter: nach 1,2 s nicht neu geplant'); } }
  // im Zugriff, dann unbeobachtet in den Unterschlupf: nach 10 echten Sekunden sucht die Streife wieder
  { const [px, py] = quer(R0, D0, 3); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const u = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(u, R0, D0 - 38, { halt: true }); echt(T, 0.5); faelle++;
    const S = PD2.unterschlupfe[1]; T.W.spieler = { x: S.x, y: S.y, blick: 0 }; const r = T.q.rein(); if (!r || !r.ok || r.verbrannt) f.push('Unterschlupf fern: ' + JSON.stringify(r)); echt(T, SOLL.verlieren_echt + 0.8); if (u.zustand !== 'sucht') f.push('Spieler drin: Streife nach ' + (SOLL.verlieren_echt + 0.8) + ' s ' + u.zustand); }
  // Stufe 1: höchstens eine Streife im Einsatz, auf der Suche oder im Zugriff (auch nach dem Zugriff schickt Polizei I keine weitere)
  { const T = welt(); const [px, py] = quer(R0, D0, 3); T.W.spieler = { x: px, y: py, blick: 0 }; T.p.einheiten.forEach((u, i) => T.p.stelle(u, GERADE[(i * 7 + 3) % GERADE.length], 10)); fahnde(T, 1, px, py); let mx = 0, zg = 0; faelle++;
    bisFest(T, 240, () => { if (T.q.gewahrsam) return; const n = T.p.einheiten.filter(u => u.art === 'streife' && ['einsatz', 'sucht', 'zugriff'].includes(u.zustand)).length; mx = Math.max(mx, n); if (T.p.einheiten.some(u => u.zustand === 'zugriff')) zg++; });
    if (!zg) f.push('Stufe-1-Fall ohne Zugriff (Fall leer)'); if (mx > 1) f.push('Stufe 1: ' + mx + ' Streifen gleichzeitig'); }
  pruef(PRUEF[4], !f.length && faelle >= 10, faelle + ' Fälle (heranfahren auf der Spur, Streife 20/35 m vor ihm wendet, Sicht verloren 9,4/10,8 s, andere Kleidung, Nacht 30 m, neu planen 6/20 m, drin ohne Sicht, Stufe 1 eine Streife)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q6 Festnahme ----------
{
  const f = []; let faelle = 0;
  const sfall = (o) => { const [r, d] = o.wand ? [WAND.r, WAND.d] : [R0, D0]; const [px, py] = o.wand ? [WAND.x, WAND.y] : quer(r, d, o.abst); const T = welt({ auto: o.auto ? { id: 'A1', farbe: 3 } : null }); T.W.spieler = { x: px, y: py, blick: 0 };
    if (o.stufe !== 0) fahnde(T, o.stufe || 1, px, py); if (o.kleidung) T.q.kleidung = o.kleidung; T.tempo = o.tempo || 0; (o.sek ? sek : sperre)(T, r, d); faelle++; return T; };
  for (const [o, s, soll, was] of [[{ abst: 7.9 }, 3.25, true, '7,9 m 3,25 s'], [{ abst: 7.9 }, 2.9, false, '7,9 m 2,9 s'], [{ abst: 8.1 }, 6, false, '8,1 m'], [{ wand: true }, 6, false, 'Wand'], [{ abst: 5, kleidung: 'k9' }, 6, false, 'andere Kleidung'],
    [{ abst: 5, stufe: 0 }, 6, false, 'ohne Fahndung'], [{ abst: 5, auto: true, tempo: 3 }, 6, false, 'fahrendes Auto'], [{ abst: 5, auto: true, tempo: 0.5 }, 3.25, true, 'stehendes Auto'], [{ abst: 14.9, sek: true }, 3.25, true, 'SEK 14,9 m'], [{ abst: 15.1, sek: true }, 6, false, 'SEK 15,1 m'], [{ abst: 8.1, sek: false }, 6, false, 'Sperre 8,1 m']]) {
    if (o.wand && !WAND) { f.push('kein Wand-Fall'); continue; }
    const T = sfall(o); if (o.stufe !== 0 && !T.p.fahndung.stufe) { f.push(was + ': keine Fahndung (Fall leer)'); continue; } echt(T, s); const ja = !!T.q.gewahrsam; if (ja !== soll) f.push(was + ': ' + (ja ? 'festgenommen' : 'nicht festgenommen')); }
  // am Stück: 2 s nah, 1 s weg (20 m), 2 s nah → keine Festnahme
  { const T = sfall({ abst: 5 }); const nah = quer(R0, D0, 5), fern = quer(R0, D0, 20); echt(T, 2); T.W.spieler = { x: fern[0], y: fern[1], blick: 0 }; echt(T, 1); T.W.spieler = { x: nah[0], y: nah[1], blick: 0 }; echt(T, 2); if (T.q.gewahrsam) f.push('nicht am Stück und doch festgenommen'); echt(T, 1.5); if (!T.q.gewahrsam) f.push('danach 3,5 s am Stück und nicht festgenommen'); }
  // verbrannte Tür: SEK 12 m → Festnahme (bis 15 m); Sperre hinter der Wand → keine
  { const [px, py] = quer(R0, D0, 12); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); for (const u of T.p.einheiten) u.zustand = 'aus'; T.q.D.unterschlupfe = [Object.assign({}, PD2.unterschlupfe[0], { x: px, y: py })];
    sek(T, R0, D0); faelle++; const r = T.q.rein(); if (!r || !r.verbrannt) f.push('SEK-Tür: nicht verbrannt (Fall leer)'); else if (bisFest(T, 4) === null) f.push('SEK 12 m vor der verbrannten Tür: keine Festnahme'); }
  if (WAND) { const T = welt(); T.W.spieler = { x: WAND.x, y: WAND.y, blick: 0 }; fahnde(T, 1, WAND.x, WAND.y); for (const u of T.p.einheiten) u.zustand = 'aus'; T.q.D.unterschlupfe = [Object.assign({}, PD2.unterschlupfe[0], { x: WAND.x, y: WAND.y })];
    T.q.rein(); T.q.verbrenne(); sperre(T, WAND.r, WAND.d); faelle++; echt(T, 6); if (T.q.gewahrsam) f.push('verbrannte Tür hinter der Wand: festgenommen'); }
  // Beamte steigen aus: Spieler 12 bzw. 22 m neben der Spur → Festnahme nach (d − 8) ÷ 3 + 3 s (± Anfahrt); 39 m: nie (höchstens 30 m vom Wagen)
  for (const d of [12, 22, 39]) { const [r, dd] = d === 39 ? (FREI39[0] || [null, null]) : [R0, D0]; if (r === null) { f.push('keine Stelle mit 39 m freier Sicht (Fall leer)'); continue; }
    const [px, py] = quer(r, dd, d); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, 300, 300); const st = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(st, r, dd, { halt: true }); faelle++;
    const soll = (d - SOLL.festnahme_m) / SOLL.zu_fuss_v + SOLL.festnahme_echt, tf = bisFest(T, 15); MESS.push(d + ' m neben der Spur ' + (tf === null ? '–' : tf.toFixed(1)) + ' s');
    if (d > SOLL.zu_fuss_max + SOLL.festnahme_m) { if (tf !== null) f.push('Spieler ' + d + ' m neben der Spur: festgenommen nach ' + tf.toFixed(1) + ' s'); if (st.zustand !== 'zugriff') f.push(d + ' m: kein Zugriff (Fall leer)'); }
    else if (tf === null || tf < soll - 0.5 || tf > soll + 2.5) f.push('Spieler ' + d + ' m neben der Spur: Festnahme ' + (tf === null ? 'keine' : 'nach ' + tf.toFixed(1) + ' s') + ' (Soll ' + soll.toFixed(1) + ')'); }
  pruef(PRUEF[5], !f.length && faelle >= 17, faelle + ' Fälle (7,9 m 3,25/2,9 s, 8,1 m, Wand, Kleidung, ohne Fahndung, fahrendes/stehendes Auto, SEK 14,9/15,1 m, Sperre, am Stück, Tür SEK 12 m, Tür hinter der Wand, Beamte laufen 12/22/39 m)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q7 Folgen der Festnahme ----------
{
  const f = []; let faelle = 0;
  const [px, py] = quer(R0, D0, 4); const T = welt(); gib(T, 300, 'w'); gib(T, 120, 's'); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py);
  T.q.inventar.waffen.push('pistole'); T.q.inventar.ware = 3; T.q.kleidung = 'uniform'; T.p.fahndung.beschreibung = Object.assign({}, T.p.fahndung.beschreibung, { kleidung: 'uniform' });
  // ein Melder, der noch unterwegs ist (außer Sicht), und eine Tat, die noch niemand gemeldet hat
  const Talt = T.p.tat({ nr: 'q-alt', art: 'raub_passant', x: px, y: py, daten: {} }); T.p.neuer_melder(777, Talt.key, true, { x: 1500, y: 900 });
  const b0 = geldBar(T), k0 = T.G.stand('sp:konto').s; sperre(T, R0, D0); echt(T, 3.5); faelle++;
  if (!T.q.gewahrsam) f.push('keine Festnahme (Fall leer)');
  else {
    if (T.q.inventar.waffen.length || T.q.inventar.ware) f.push('Inventar nicht eingezogen'); const ez = T.q.gewahrsam.eingezogen || {}; if (ez.waffen !== 1 || ez.ware !== 3 || !ez.uniform) f.push('eingezogen: ' + JSON.stringify(ez));
    if (T.q.kleidung === 'uniform') f.push('Uniform nicht eingezogen'); const b1 = geldBar(T); if (b1[0] !== b0[0] || b1[1] !== b0[1] || T.G.stand('sp:konto').s !== k0) f.push('Geld bei der Festnahme verändert');
    if (T.p.fahndung.stufe || T.p.fahndung.punkte) f.push('Fahndung läuft weiter'); if (T.p.einheiten.some(u => u.art !== 'streife' || u.zustand === 'zugriff')) f.push('Einheiten nicht zurück: ' + T.p.einheiten.map(u => u.art + '/' + u.zustand));
    if (T.p.melder.size) f.push('Melder nach der Festnahme noch unterwegs'); const W_ = PD2.wache; if (!T.q.gewahrsam.ort || Math.hypot(T.q.gewahrsam.ort.x - W_.x, T.q.gewahrsam.ort.y - W_.y) > 0.5) f.push('Gewahrsam nicht an der Wache');
    echt(T, 0.1); if (fest(T) !== 1) f.push('Ereignis festnahme ' + fest(T) + '-mal');
    T.p.meldung(Talt, 'zeuge', true, 778); echt(T, 0.5); if (T.p.fahndung.stufe) f.push('alte Tat öffnet nach der Festnahme eine Fahndung');
  }
  // ein Laden, der noch anrufen wollte, ruft nach der Festnahme nicht mehr an
  { const [px, py] = quer(R0, D0, 4); const T = welt(); T.W.spieler = { x: px, y: py, blick: 0 }; const L = PD2.klamotten[0]; T.W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 60, von: 'betriebe', daten: { laden: L.id } }); echt(T, 0.2);
    fahnde(T, 1, px, py); sperre(T, R0, D0); echt(T, 3.5); faelle++; if (!T.q.gewahrsam) f.push('Laden-Fall: keine Festnahme'); else { const zl = T.p.z.laden; spiel(T, 600); if (T.p.z.laden !== zl) f.push('Laden ruft nach der Festnahme noch an'); } }
  pruef(PRUEF[6], !f.length && faelle >= 2, 'Inventar 1 Waffe + 3 Ware und Uniform eingezogen, Bargeld 420 DM und Konto gleich, Fahndung 0, Einheiten zurück, Melder weg, alte Tat ohne neue Fahndung, Gewahrsam an der Wache' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q8 Kaution ----------
function festnehmen(stufe, o = {}) { const [px, py] = quer(R0, D0, 4); const T = welt(o); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, stufe, px, py); sperre(T, R0, D0); echt(T, 3.5); return T; }
{
  const f = []; let faelle = 0;
  for (const s of [1, 2, 3]) { const T = festnehmen(s); faelle++; if (!T.q.gewahrsam) { f.push('Stufe ' + s + ': keine Festnahme (Fall leer)'); continue; } if (T.q.gewahrsam.kaution !== SOLL.kaution_pf[s]) f.push('Stufe ' + s + ': Kaution ' + T.q.gewahrsam.kaution + ' Pf statt ' + SOLL.kaution_pf[s]); }
  // Stufe 1: 300 DM schwarz + 400 sauber bar, 4 000 DM Konto → schwarz zuerst: bar 200 sauber, Konto unverändert (nur Bargeld)
  { const T = festnehmen(1); faelle++; const b = T.G.stand('sp:bar'); T.G.vernichte('sp:bar', b.s + b.w, 'entwickler'); gib(T, 300, 'w'); gib(T, 400, 's'); gib(T, 4000, 's', 'sp:konto'); const vs0 = T.G.bilanz.vs, vw0 = T.G.bilanz.vw;
    const r = T.q.kaution(); if (!r || !r.ok) f.push('Kaution mit genug Geld abgelehnt'); const b1 = T.G.stand('sp:bar'), K = T.G.stand('sp:konto');
    if (b1.w !== 0 || b1.s !== 20000 || K.s !== 400000) f.push('nach der Kaution bar ' + b1.s + '/' + b1.w + ', Konto ' + K.s); if (T.G.bilanz.vw - vw0 !== 30000 || T.G.bilanz.vs - vs0 !== 20000) f.push('Senke: schwarz ' + (T.G.bilanz.vw - vw0) + ', sauber ' + (T.G.bilanz.vs - vs0));
    if (T.q.gewahrsam) f.push('nach der Kaution noch in Gewahrsam'); if (!T.ev.some(e => e.art === 'freigelassen') ) { echt(T, 0.1); if (!T.ev.some(e => e.art === 'freigelassen')) f.push('kein Ereignis freigelassen'); }
    const p = T.G.pruefe(); for (const [k, v] of Object.entries(p)) if (v) f.push('Geld-Prüfung ' + k + ' = ' + v); }
  // genau 500 DM bar: geht
  { const T = festnehmen(1); faelle++; const b = T.G.stand('sp:bar'); T.G.vernichte('sp:bar', b.s + b.w, 'entwickler'); gib(T, 500, 's'); const r = T.q.kaution(); if (!r || !r.ok) f.push('genau 500 DM: abgelehnt'); }
  // zu wenig bar (499,99 DM, Konto 10 000 DM zählt nicht): nichts gebucht, bleibt in Gewahrsam
  { const T = festnehmen(1); faelle++; const b = T.G.stand('sp:bar'); T.G.vernichte('sp:bar', b.s + b.w, 'entwickler'); gib(T, 499.99, 's'); gib(T, 10000, 's', 'sp:konto'); const b0 = geldBar(T); const r = T.q.kaution(); if (T.G.stand('sp:konto').s !== 1000000) f.push('Kaution griff aufs Konto');
    if (r && r.ok) f.push('Kaution mit 499,99 DM'); const b1 = geldBar(T); if (b1[0] !== b0[0] || b1[1] !== b0[1]) f.push('zu wenig und doch gebucht'); if (!T.q.gewahrsam) f.push('zu wenig und frei'); }
  // ohne Gewahrsam keine Kaution
  { const T = welt(); gib(T, 1000); faelle++; const b0 = geldBar(T); const r = T.q.kaution(); if (r && r.ok) f.push('Kaution ohne Festnahme'); const b1 = geldBar(T); if (b1[0] !== b0[0]) f.push('ohne Festnahme gebucht'); }
  pruef(PRUEF[7], !f.length && faelle >= 7, faelle + ' Fälle (Stufe 1/2/3, schwarz zuerst, nur Bargeld, genau 500 DM, 499,99 DM mit vollem Konto, ohne Festnahme)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q9 Bis morgen sitzen ----------
{
  const f = []; let faelle = 0;
  const sollFrei = t => { let c = Math.floor(t / TAG) * TAG + SOLL.frei_stunde * 3600; while (c < t + SOLL.frei_min_s) c += TAG; return c; };
  for (const [st, mi] of [[14, 0], [3, 0], [1, 0], [23, 0], [5, 50], [6, 10]]) { const T = festnehmen(1, { stunde: st, minute: mi }); faelle++; if (!T.q.gewahrsam) { f.push(st + ' Uhr: keine Festnahme (Fall leer)'); continue; }
    const t0 = T.q.gewahrsam.seit, s = sollFrei(t0); if (T.q.gewahrsam.frei_t !== s) f.push(st + ' Uhr: frei um ' + ((T.q.gewahrsam.frei_t % TAG) / 3600).toFixed(2) + ' Uhr Tag ' + Math.floor(T.q.gewahrsam.frei_t / TAG) + ' statt Tag ' + Math.floor(s / TAG));
    T.W.uhr.t = s - 60; echt(T, 0.1); if (!T.q.gewahrsam) f.push(st + ' Uhr: eine Spielminute vorher frei');
    T.W.uhr.t = s + 30; echt(T, 0.1); if (T.q.gewahrsam) f.push(st + ' Uhr: nach der Zeit nicht frei'); echt(T, 0.1); const fr = T.ev.filter(e => e.art === 'freigelassen'); if (fr.length !== 1) f.push(st + ' Uhr: freigelassen ' + fr.length + '-mal'); }
  pruef(PRUEF[8], !f.length && faelle >= 6, faelle + ' Festnahmen (14, 3, 1, 23, 5:50, 6:10 Uhr): frei um 8 Uhr, frühestens 2 Spielstunden, eine Spielminute vorher nicht' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- Q10 Gleichlauf und unberührt ----------
{
  const f = [];
  const lauf = (mitP2) => { const T = welt({ saat: 21, tag: 0, stunde: 9, ohneP2: !mitP2 }); for (const u of T.p.einheiten) u.zustand = 'streife'; const L = PD2.klamotten[0];
    T.W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 60, von: 'betriebe', daten: { laden: L.id } }); const z = []; spiel(T, 1800, i => { if (i % 30 === 0) z.push(T.p.zustand().join(',')); }); return { z: z.join('|'), summe: T.W.pruefsumme(), st: T.p.z.fahndungen }; };
  const a = lauf(true), b = lauf(true), c = lauf(false);
  // Sichtungen: mit Polizei II genauso oft wie ohne (Streife 30 m, 1 s)
  const sichtz = mit => { const [px, py] = quer(R0, D0, 3); const T = welt({ ohneP2: !mit }); T.W.spieler = { x: px, y: py, blick: 0 }; fahnde(T, 1, px, py); const u = T.p.einheiten.find(u => u.art === 'streife'); T.p.stelle(u, R0, D0 - 30, { halt: true }); const s0 = T.p.z.sichtungen; echt(T, 1); return T.p.z.sichtungen - s0; };
  const sa = sichtz(true), sb = sichtz(false); if (sa !== sb || !sb) f.push('Sichtungen mit Polizei II ' + sa + ', ohne ' + sb); if (a.summe !== b.summe) f.push('Prüfsumme ' + a.summe + ' ≠ ' + b.summe); if (a.z !== c.z) f.push('Polizei I mit Polizei II anders als ohne'); if (!a.st) f.push('Gleichlauf ohne Fahndung (Fall leer)');
  // AUSBAU-A (Paket A1, 27.11.2026): npc2.js gegen den Stand der Berichtigung „Schweigen als Zahl“ mit den Nachträgen aus Lauf 2 (0ce007d), die übrigen wie bisher
  const STAND_A = { 'src/k3/npc2.js': '0ce007d', 'src/k3/npc.js': 'b687a8f' };   // npc.js: Job-Ereignisse (Paket A2 und A3, Klasse „job“), Art „ticken“ (Paket A6a, Lauf 6)
  for (const d of SOLL.unberuehrt) { const alt = cp.execSync('git show ' + (STAND_A[d] || SOLL.sha1_von) + ':' + d, { cwd: ROOT }).toString(); if (fs.readFileSync(path.join(ROOT, d), 'utf8') !== alt) f.push(d + ' geändert'); }
  // AUSBAU-C Anfang (Paket C4, 29.11.2026): npc.js, polizei.js und npc2.js tragen zusätzlich je einen Block AUSBAU-C (Taten aus dem Kampf) – ohne ihn müssen sie dem Stand oben gleichen – Zusammenführen 02.12.: verglichen wird mit dem Stand von Spur A (STAND_A), wo es einen gibt
  for (const d of ['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/npc2.js']) { const i = f.indexOf(d + ' geändert'); if (i >= 0 && fs.readFileSync(path.join(ROOT, d), 'utf8').replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, '') === cp.execSync('git show ' + (STAND_A[d] || SOLL.sha1_von) + ':' + d, { cwd: ROOT }).toString()) f.splice(i, 1); }
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  // AUSBAU-C Ende
  if (!MUT) { const tmp = path.join(os.tmpdir(), 'polizei2-daten-frisch.json'); cp.execSync('python3 tools/karte3/polizei2_daten.py ' + tmp, { cwd: ROOT, stdio: 'ignore' });
    if (fs.readFileSync(tmp, 'utf8') !== fs.readFileSync(path.join(ROOT, 'art/karte3/polizei2-daten.json'), 'utf8')) f.push('polizei2-daten.json nicht frisch'); }
  let pl = null; if (P2M.probelauf) { pl = [P2M.probelauf(K3, N3, PM, P2M, GM, Fuss, Blase, K3FD, ND, PD, PD2, GO, SN, BEL, LG.viertel), P2M.probelauf(K3, N3, PM, P2M, GM, Fuss, Blase, K3FD, ND, PD, PD2, GO, SN, BEL, LG.viertel)];
    if (pl[0].summe !== pl[1].summe) f.push('Probelauf ' + pl[0].summe + ' ≠ ' + pl[1].summe); if (!pl[0].festnahme) f.push('Probelauf ohne Festnahme: ' + JSON.stringify(pl[0]));
    if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/polizei2-probelauf.json'), JSON.stringify(pl[0]) + '\n'); } else f.push('kein Probelauf');
  pruef(PRUEF[9], !f.length, 'Prüfsumme ' + a.summe + ' zweimal; Polizei I mit und ohne Polizei II gleich (' + a.st + ' Fahndung); ' + SOLL.unberuehrt.length + ' Dateien wie ' + SOLL.sha1_von + ' (npc2.js wie 0ce007d)' + '; Probelauf ' + (pl ? pl[0].summe : '–') + (f.length ? ': ' + kurz(f) : ''));
}

log('Gemessen (Festnahme, echte Sekunden ab Start): ' + MESS.join(' · '));
const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && !A_.includes('--kern') && fs.existsSync(path.join(__dirname, 'k3-polizei2-mutationen.cjs'))) {
  const MU = require('./k3-polizei2-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pol2-mut-'));
  log('Gegenproben (Mutationen, test/k3-polizei2-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    // ein Kern, der nicht lädt („Kern fehlt“), ist keine erkannte Mutation (F68)
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/polizei2-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
