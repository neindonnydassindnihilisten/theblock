// THE BLOCK – Prüfung Polizei I: Zeuge geht melden, Aufhalten/Verhindern, Laden meldet, Punkte und Stufen, Streifen auf dem Spurnetz, Suche am letzten Ort, Sicht, Beschreibung
// (Gamedesign-Lauf 7, 26.11.2026, Auftrag 2026-11-26-0318-gamedesign; Bauzettel docs/plan/bauzettel-polizei-gd.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60; Ausgangswert art/karte3/polizei-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-polizei-mutationen.cjs;
// eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68). Sollwerte in SOLL (F66): Weg zur Meldestelle (Abstandsfeld), Fahrzeit (Wegsuche),
// Umkreis der Suche und Sicht rechnet der Test selbst nach. Jeder Fall prüft zuerst, dass er etwas enthält (F69). Spielstart Tag 0 ist dabei (F67).
// Daten wie die Probe-Spieldatei (F58): Gehwegnetz gerundet wie welt3.py, npc-daten.json, polizei-daten.json, spurnetz.json, Belegung, lage.json.
// Aufruf: node test/k3-polizei.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')); const { Fuss } = require(path.join(ROOT, 'src/k3/fuss.js')); const { Blase } = require(path.join(ROOT, 'src/k3/verkehr.js'));
const N3 = require(path.join(ROOT, 'src/k3/npc.js'));
const A_ = process.argv, MUT = A_.includes('--mutation');
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const ND = lies('art/karte3/npc-daten.json'), PD = lies('art/karte3/polizei-daten.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json'), WD = lies('art/karte3/wirtschaft.json');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/polizei.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['P1 Meldung nur mit Quelle', 'P2 Melder geht zur Meldestelle', 'P3 Verhindern und Aufhalten', 'P4 Außerhalb der Blase', 'P5 Punkte und Stufen',
  'P6 Streifen auf dem Spurnetz', 'P7 Suche am letzten Ort', 'P8 Sicht der Polizei', 'P9 Beschreibung', 'P10 Gleichlauf und unberührt'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  melden_v: 1.8, anruf_s: 120, spielsek: 30, kontakt_m: 3, aufgeben_s: 900, laden_s: 180, laden_nah_m: 8, laden_wieder_s: 30,
  schwere: { ueberfall_laden: 3, raub_passant: 2, bedrohung: 1, schutzgeld_gefordert: 1, schutzgeld_abgeholt: 1, bestechung: 1 }, gesehen_mal: 2,
  stufen: [1, 6, 12], sichtung_punkte: 1, sichtung_luecke_s: 60,
  einheiten: { 1: { streife: 1, sperre: 0, sek: 0 }, 2: { streife: 3, sperre: 2, sek: 0 }, 3: { streife: 3, sperre: 2, sek: 1 } }, streifen: 4,
  v_streife: 8, v_einsatz: r => Math.min(17, 1.2 * r.tempo), ausruecken_s: 60, eintreff_min: [8, 25],
  suche: t_echt => Math.min(400, 40 + 1 * t_echt), ende_s: { 1: 1200, 2: 2400, 3: 3600 },
  erkennen_m: 40, nacht: 0.6, nacht_von: 21, nacht_bis: 6, spur_m: 0.5, zeit_toleranz: 0.05,
  telefone: 162, je_einwohner: 1 / 510,
  sha1: { 'src/k3/fuss.js': null, 'src/k3/leute.js': null, 'src/k3/npc.js': null, 'src/k3/npc2.js': null }   // Stand aus Commit 7382d66 (Ende Lauf 6), unten gelesen
};
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Polizei I (test/k3-polizei.cjs) ===');
let PM; try { PM = require(KERN); if (!PM.Polizei) throw new Error('kein Polizei im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/polizei-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Gehwegnetz genau wie in der Spieldatei (welt3.py, D['k3f']) ----------
const K3F_DATEI = path.join(os.tmpdir(), 'npc-k3f.json');
if (!fs.existsSync(K3F_DATEI) || fs.statSync(K3F_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/gehwege.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_G=json.load(open('art/karte3/gehwege.json'));json.dump(dict(punkte=[[round(x, 1), round(y, 1)] for x, y in _G['punkte']],kanten=[e[:4] + ([dict(knoten=e[4]['knoten'], art=e[4]['art'], phase=e[4].get('phase'))] if e[2] == 'uebergang' else []) for e in _G['kanten']]),open('${K3F_DATEI}','w'))"`, { cwd: ROOT });
const K3FD = JSON.parse(fs.readFileSync(K3F_DATEI, 'utf8'));
// Spurnetz genau wie in der Spieldatei (welt3.py, D['k3v'].netz: Punkte auf 0,1 m gerundet, Python rundet) – F58
const K3V_DATEI = path.join(os.tmpdir(), 'polizei-k3v.json');
if (!fs.existsSync(K3V_DATEI) || fs.statSync(K3V_DATEI).mtimeMs < fs.statSync(path.join(ROOT, 'art/karte3/spurnetz.json')).mtimeMs)
  cp.execSync(`python3 -c "import json;_N=json.load(open('art/karte3/spurnetz.json'));_r=lambda P: [[round(x, 1), round(y, 1)] for x, y in P];json.dump(dict(knoten=[dict(id=k['id'], art=k['art'], regel=k['regel']) for k in _N['knoten']],richtungen=[dict({k: v for k, v in r.items() if k not in ('strasse', 'spuren')}, spuren=[dict(i=q['i'], p=_r(q['p']), l=q['l'], d=q['d']) for q in r['spuren']]) for r in _N['richtungen']],boegen=[dict(id=b['id'], knoten=b['knoten'], von=b['von'], nach=b['nach'], art=b['art'], p=_r(b['p']), l=b['l'], tempo=b['tempo'], feinde=b['feinde'], weicht=b['weicht']) for b in _N['boegen']]),open('${K3V_DATEI}','w'))"`, { cwd: ROOT });
const SN = JSON.parse(fs.readFileSync(K3V_DATEI, 'utf8'));
const gegend = (x, y) => Blase.prototype.gegend.call({ viertel: LG.viertel }, x, y);
const GP = K3FD.punkte, GK = K3FD.kanten;
// ---------- eigene Hilfen des Tests ----------
// Abstandsfeld zur nächsten Meldestelle über Gehweg, Ecke, Weg, Übergang; die Tür der Wache zählt als Kante zur Wache
const WACHE = PD.wachen[0], TEL = PD.telefone.map(t => t[0]);
const nbT = GP.map(() => []); GK.forEach((e, i) => { nbT[e[0]].push(i); nbT[e[1]].push(i); });
const erlaubt = i => { const e = GK[i]; return e[2] === 'gehweg' || e[2] === 'ecke' || e[2] === 'weg' || e[2] === 'uebergang' || (e[2] === 'tuer' && (e[0] === WACHE.tuer || e[1] === WACHE.tuer)); };
const FELD = new Float64Array(GP.length).fill(Infinity), ZIEL = new Int32Array(GP.length).fill(-1);
{ const h = []; const push = (d, k) => { h.push([d, k]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const t = h[0], l = h.pop(); if (h.length) { h[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < h.length && h[a][0] < h[m][0]) m = a; if (b < h.length && h[b][0] < h[m][0]) m = b; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return t; };
  for (const k of [...TEL, WACHE.tuer]) { FELD[k] = 0; ZIEL[k] = k; push(0, k); }
  while (h.length) { const [d, k] = pop(); if (d > FELD[k]) continue; for (const i of nbT[k]) { if (!erlaubt(i)) continue; const e = GK[i], o = e[0] === k ? e[1] : e[0], nd = d + e[3]; if (nd < FELD[o]) { FELD[o] = nd; ZIEL[o] = ZIEL[k]; push(nd, o); } } } }
const restVon = (F, m) => { const e = GK[m.e], z = m.vor ? e[1] : e[0], a = m.vor ? e[0] : e[1]; return Math.min(FELD[z] + (e[3] - m.s), FELD[a] + m.s); };
const zielVon = (F, m) => { const e = GK[m.e], z = m.vor ? e[1] : e[0], a = m.vor ? e[0] : e[1]; return FELD[z] + (e[3] - m.s) <= FELD[a] + m.s ? ZIEL[z] : ZIEL[a]; };
// Spurnetz: Linien je Richtung (spuren[0]) und alle Spurlinien im Gitter (Abstand einer Einheit zur Fahrbahn)
const RL = SN.richtungen.map(r => r.spuren[0].p), RLEN = SN.richtungen.map(r => r.spuren[0].l);
const SEG = new Map(); const ZS = 20;
for (const r of SN.richtungen) for (const s of r.spuren) for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i];
  for (let gx = Math.floor(Math.min(a[0], b[0]) / ZS) - 1; gx <= Math.floor(Math.max(a[0], b[0]) / ZS) + 1; gx++) for (let gy = Math.floor(Math.min(a[1], b[1]) / ZS) - 1; gy <= Math.floor(Math.max(a[1], b[1]) / ZS) + 1; gy++) { const k = gx * 10007 + gy; (SEG.get(k) || SEG.set(k, []).get(k)).push([a, b]); } }
const dPS = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
const zurSpur = (x, y) => { let m = Infinity; for (const [a, b] of SEG.get(Math.floor(x / ZS) * 10007 + Math.floor(y / ZS)) || []) m = Math.min(m, dPS(x, y, a, b)); return m; };
const punktAuf = (r, d) => { const P = RL[r]; let rest = Math.max(0, Math.min(d, RLEN[r])); for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (rest <= l || i === P.length - 1) { const t = l ? Math.min(1, rest / l) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } rest -= l; } return P[P.length - 1]; };
// Fahrzeit (echte Sekunden) im Einsatz von (r0, d0) bis (r1, d1): Länge je befahrener Richtung ÷ Einsatztempo, Bögen ohne Zeit (Bauzettel 4)
const RG = new Map(); for (const b of SN.boegen) { const l = RG.get(b.von[0]) || []; if (!l.includes(b.nach[0])) l.push(b.nach[0]); RG.set(b.von[0], l); }
function fahrzeit(r0, d0, r1, d1, v = SOLL.v_einsatz) {
  const vr = r => v(SN.richtungen[r]);
  if (r0 === r1 && d1 >= d0) return (d1 - d0) / vr(r0);
  const dist = new Map([[r0, (RLEN[r0] - d0) / vr(r0)]]), fertig = new Set(); let best = Infinity;
  for (;;) { let r = null, rd = Infinity; for (const [k, v2] of dist) if (!fertig.has(k) && v2 < rd) { rd = v2; r = k; } if (r === null || rd >= best) break; fertig.add(r);
    for (const r2 of RG.get(r) || []) { if (r2 === r1) best = Math.min(best, rd + d1 / vr(r1)); const nd = rd + RLEN[r2] / vr(r2); if (!fertig.has(r2) && nd < (dist.has(r2) ? dist.get(r2) : Infinity)) dist.set(r2, nd); } }
  return best;
}
// Sicht der Polizei (Bauzettel 4): Abstand, Nacht, keine Wand (Wände wie NPC I – Grundrisse der Körper)
const nacht = st => st >= SOLL.nacht_von || st < SOLL.nacht_bis;
// ---------- Welt ----------
const TAG = 86400;
const vStub = () => ({ phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null });
function welt(o = {}) {
  const W = new K3.Welt({ saat: o.saat ?? 3 }); W.uhr.t = (o.tag ?? 1) * TAG + (o.stunde ?? 14) * 3600; W.spieler = Object.assign({ x: 100, y: 100, blick: 0 }, o.spieler || {});
  const F = new Fuss(K3FD, vStub(), { zufall: W.zufall.strang('fuss'), blase: { beleg: BEL, gegend }, faktor: o.faktor ?? 0 }); W.melde_an('fuss', 'leute', F);
  if (o.weit !== false) F.R_WEG = 1e9;
  const n = new N3.Npc(F, { daten: ND, beleg: BEL, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
  const T = { W, F, n, still: new Set(), merk: { kleidung: 'k0', auto: null } };
  if (o.ohnePolizei) return T;
  T.p = new PM.Polizei(F, n, { daten: PD, netz: SN, wuerfel: K3.wuerfel, arten: N3.ARTEN, laeden: ND.laeden, schweigt: m => T.still.has(m.nr), merkmale: () => Object.assign({}, T.merk) });
  W.melde_an('polizei', 'leute', T.p); T.p.verbinde(W);
  T.ev = []; W.ereignisse.hoere(e => T.ev.push(e));
  return T;
}
const echt = (T, s, jede) => { const k = Math.round(s * 30); for (let i = 0; i < k; i++) { T.W.schritt(); if (jede) jede(i); } };
const spiel = (T, s, jede) => echt(T, s / SOLL.spielsek, jede);
function laeufer(T, x, y) { const F = T.F; let best = null, bd = 1e9; for (const g of F.gehwege) { const d = Math.hypot(g.x - x, g.y - y); if (d < bd) { bd = d; best = g; } } const m = F.neu(best.i, best.l / 2, true); m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 30, gesetz: 60 }; return m; }
const melde = (T, m, o = {}) => T.W.ereignisse.melde('zeuge_will_melden', { x: T.F.lage(m).x, y: T.F.lage(m).y, reichweite: 0, dauer: 1800, von: o.von || 'npc', daten: Object.assign({ ereignis: o.ereignis ?? null, art: o.art || 'raub_passant', nr: m.nr, beschreibung: o.beschreibung ?? true }, o.daten || {}) });
const tat = (T, art, x, y, daten = {}) => T.W.ereignisse.melde(art, { x, y, reichweite: (N3.ARTEN[art] || {}).sehen || 30, dauer: 60, von: art === 'ueberfall_laden' || art.startsWith('schutzgeld') ? 'betriebe' : 'spieler', daten });
const weg = (T) => { T.W.spieler = { x: 60, y: 60, blick: 0 }; };      // Spieler in die Ecke der Karte (fern jeder Einheit)
const einheitenFern = (T, x, y, m) => T.p.einheiten.every(u => { const q = T.p.lage(u); return !q || Math.hypot(q.x - x, q.y - y) > m; });
const LAEDEN = WD.laeden.filter(l => ND.laeden[l.id] && ND.laeden[l.id][2]).sort((a, b) => a.id < b.id ? -1 : 1);
const kurz = a => a.slice(0, 6).join('; ') + (a.length > 6 ? ' … (' + a.length + ')' : '');
const MKD = [1102.5, 1732.5];

// ---------- P1 Meldung nur mit Quelle ----------
let einheitPos = [];       // für P6: Lagen aller Einheiten über die Zeit
{
  const f = []; let faelle = 0;
  // a) Raub ohne Zeugen, keine Einheit in Sicht → drei Spielstunden keine Meldung, Stufe 0
  for (const [x, y, st] of [[MKD[0], MKD[1], 14], [WACHE.x + 60, WACHE.y, 23], [1500, 1300, 0]]) {
    const T = welt({ stunde: st, tag: st === 0 ? 0 : 1 }); weg(T); echt(T, 0.2);
    if (!einheitenFern(T, x, y, 60)) { f.push('Fall ' + x + ': Einheit zu nah'); continue; }
    tat(T, 'raub_passant', x, y, { opfer: -1 }); faelle++;
    spiel(T, 3 * 3600, i => { if (i % 30 === 0) for (const u of T.p.einheiten) { const q = T.p.lage(u); if (q) einheitPos.push([q.x, q.y, u.id]); } if (T.p.fahndung.stufe) f.push('Stufe ohne Quelle'); });
    if (T.p.meldungen.length) f.push('Meldung ohne Zeugen: ' + JSON.stringify(T.p.meldungen[0]).slice(0, 120));
  }
  // b) Schutzgeld: der Laden meldet nie
  { const L = LAEDEN[3], T = welt(); weg(T); echt(T, 0.2); tat(T, 'schutzgeld_gefordert', L.x, L.y, { laden: L.id }); tat(T, 'schutzgeld_abgeholt', L.x, L.y, { laden: L.id }); spiel(T, 3600); faelle++;
    if (T.p.meldungen.length) f.push('Schutzgeld gemeldet: ' + T.p.meldungen.map(m => m.quelle)); }
  // c) Überfall ohne Läufer: genau eine Meldung vom Laden, 3 Spielminuten danach
  { const L = LAEDEN[5], T = welt({ tag: 0, stunde: 9 }); weg(T); echt(T, 0.2); tat(T, 'ueberfall_laden', L.x, L.y, { laden: L.id }); const t0 = T.W.uhr.t; spiel(T, 1800); faelle++;
    const ml = T.p.meldungen; if (ml.length !== 1 || ml[0].quelle !== 'laden') f.push('Laden: ' + ml.map(m => m.quelle));
    else if (Math.abs(ml[0].t - t0 - SOLL.laden_s) > 2) f.push('Laden meldet nach ' + (ml[0].t - t0) + ' s statt ' + SOLL.laden_s); }
  pruef(PRUEF[0], !f.length && faelle >= 5, faelle + ' Fälle (Raub ohne Zeugen an 3 Stellen und Uhrzeiten, Tag 0 dabei; Schutzgeld; Überfall ohne Läufer)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- P2 Melder geht zur Meldestelle ----------
{
  const f = []; let n = 0, telefon = 0, wache = 0; const wege = [];
  const WNAH = (() => { let b = null, bd = 1e9; for (const g of GK) { if (g[2] !== 'gehweg' || g[3] < 8) continue; const k = g[0]; if (ZIEL[k] !== WACHE.tuer || ZIEL[g[1]] !== WACHE.tuer) continue; const d = FELD[k]; if (d > 10 && d < bd) { bd = d; b = [(GP[g[0]][0] + GP[g[1]][0]) / 2, (GP[g[0]][1] + GP[g[1]][1]) / 2]; } } return b; })();
  if (!WNAH) f.push('kein Gehweg, von dem die Wache die nächste Meldestelle ist');
  const starts = [[MKD[0], MKD[1]], WNAH || [WACHE.x + 30, WACHE.y + 10], [700, 1500], [1500, 900], [1300, 2000], [900, 1700], [1700, 1500], [1000, 1000]];
  for (const [x, y] of starts) {
    const T = welt({ stunde: 11 }); weg(T); echt(T, 0.1);
    const m = laeufer(T, x, y), soll = zielVon(T.F, m), rest0 = restVon(T.F, m); melde(T, m, { art: 'raub_passant' });
    const kanten = new Set(); let gesehen = null, an = null, weiterV = null, lag = null;
    for (let i = 0; i < 30 * 900 && !weiterV; i++) {
      T.W.schritt();
      const da = T.F.leute.includes(m); if (da) { kanten.add(m.e); lag = T.F.lage(m); if (an === null && TEL.some(k => Math.hypot(GP[k][0] - lag.x, GP[k][1] - lag.y) < 1.5) && m.v === 0) an = T.W.uhr.t; }
      else if (an === null) an = T.W.uhr.t;                         // durch die Tür der Wache (oder eines Hauses)
      if (!gesehen && T.p.meldungen.length) gesehen = { t: T.W.uhr.t, ml: T.p.meldungen[0], lag, da };
      if (gesehen && (!da || (m.v > 0 && T.W.uhr.t > gesehen.t + 2))) weiterV = true;
    }
    if (!gesehen) { f.push('Start ' + x + ': keine Meldung in 900 s (Rest ' + rest0.toFixed(0) + ' m)'); continue; }
    n++; wege.push(rest0);
    for (const e of kanten) if (!erlaubt(e)) f.push('Start ' + x + ': Kante ' + GK[e][2]);
    const istWache = !gesehen.da;
    if (istWache) { wache++; if (soll !== WACHE.tuer) f.push('Start ' + x + ': in ein Haus statt zur Zelle ' + soll); }
    else { telefon++; const k = TEL.find(k => Math.hypot(GP[k][0] - gesehen.lag.x, GP[k][1] - gesehen.lag.y) < 1.5); if (k === undefined) f.push('Start ' + x + ': Anruf nicht an einer Zelle'); else if (k !== soll) f.push('Start ' + x + ': Zelle ' + k + ' statt der nächsten ' + soll); }
    if (an === null || gesehen.t < an + SOLL.anruf_s - 1) f.push('Start ' + x + ': Meldung ' + (an === null ? 'ohne Ankunft' : (gesehen.t - an).toFixed(0) + ' s nach Ankunft'));
    if (gesehen.da && !weiterV) f.push('Start ' + x + ': steht nach der Meldung');
    if (gesehen.ml.quelle !== 'zeuge' || gesehen.ml.nr !== m.nr) f.push('Start ' + x + ': Quelle ' + gesehen.ml.quelle);
  }
  pruef(PRUEF[1], !f.length && n >= 7 && wache >= 1 && telefon >= 5, n + ' Melder, ' + telefon + ' an einer Zelle, ' + wache + ' an der Wache; Weg im Mittel ' + (wege.reduce((a, b) => a + b, 0) / Math.max(1, wege.length)).toFixed(0) + ' m' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- P3 Verhindern und Aufhalten ----------
{
  const f = []; let faelle = 0;
  const fall = (x, y) => { const T = welt({ stunde: 11 }); weg(T); echt(T, 0.1); const m = laeufer(T, x, y); return { T, m }; };
  // a) schweigt (NPC II: eingeschüchtert oder bestochen) unterwegs → keine Meldung
  { const { T, m } = fall(1500, 900); melde(T, m); echt(T, 3); T.still.add(m.nr); spiel(T, 3 * 3600); faelle++;
    if (T.p.meldungen.length) f.push('schweigt und meldet doch'); if (restVon(T.F, m) < 1 && T.F.leute.includes(m) && T.p.melder.has(m.nr)) f.push('schweigt, bleibt Melder'); }
  // b) aufgehalten 10 Spielminuten: kein Schritt zur Zelle, kein Anruf; danach weg → Meldung
  { const { T, m } = fall(1500, 900); melde(T, m); echt(T, 1); const r0 = restVon(T.F, m); let rmin = r0;
    spiel(T, 600, () => { const q = T.F.lage(m); T.W.spieler = { x: q.x + 2, y: q.y, blick: Math.PI }; rmin = Math.min(rmin, restVon(T.F, m)); }); faelle++;
    if (r0 - rmin > 1.5) f.push('aufgehalten und doch ' + (r0 - rmin).toFixed(1) + ' m zur Zelle');
    if (T.p.meldungen.length) f.push('aufgehalten und gemeldet');
    weg(T); spiel(T, 3 * 3600); if (T.p.meldungen.length !== 1) f.push('nach dem Aufhalten ' + T.p.meldungen.length + ' Meldungen'); }
  // c) aufgehalten 16 Spielminuten am Stück → gibt auf
  { const { T, m } = fall(700, 1500); melde(T, m); echt(T, 1);
    spiel(T, SOLL.aufgeben_s + 60, () => { const q = T.F.lage(m); T.W.spieler = { x: q.x + 2, y: q.y, blick: Math.PI }; }); weg(T); spiel(T, 3 * 3600); faelle++;
    if (T.p.meldungen.length) f.push('16 Spielminuten aufgehalten und gemeldet'); }
  // c2) 14 Spielminuten aufgehalten → meldet noch (Grenze von der anderen Seite)
  { const { T, m } = fall(700, 1500); melde(T, m); echt(T, 1);
    spiel(T, SOLL.aufgeben_s - 60, () => { const q = T.F.lage(m); T.W.spieler = { x: q.x + 2, y: q.y, blick: Math.PI }; }); weg(T); spiel(T, 3 * 3600); faelle++;
    if (T.p.meldungen.length !== 1) f.push('14 Spielminuten aufgehalten: ' + T.p.meldungen.length + ' Meldungen'); }
  // d) aufgehalten am Telefon: der Anruf beginnt danach von vorn
  { const { T, m } = fall(MKD[0], MKD[1]); melde(T, m); let am = null;
    for (let i = 0; i < 30 * 900 && am === null; i++) { T.W.schritt(); const q = T.F.lage(m); if (m.v === 0 && TEL.some(k => Math.hypot(GP[k][0] - q.x, GP[k][1] - q.y) < 1.5)) am = T.W.uhr.t; }
    if (am === null) f.push('Telefon nie erreicht'); else {
      spiel(T, 90); const q = T.F.lage(m); T.W.spieler = { x: q.x + 2, y: q.y, blick: 0 }; spiel(T, 60); weg(T); const t_weg = T.W.uhr.t; spiel(T, 600); faelle++;
      const ml = T.p.meldungen[0]; if (!ml) f.push('nach dem Telefon-Aufhalten keine Meldung'); else if (ml.t < t_weg + SOLL.anruf_s - 2) f.push('Anruf nicht neu begonnen (' + (ml.t - t_weg).toFixed(0) + ' s nach dem Weggehen)'); } }
  // e) Laden: Spieler bis 8 m davor → keine Meldung, nach dem Weggehen spätestens 30 Spielsekunden später
  { const L = LAEDEN[7], T = welt(), P = ND.laeden[L.id]; T.W.spieler = { x: P[0] + 5, y: P[1], blick: 0 }; echt(T, 0.1); tat(T, 'ueberfall_laden', L.x, L.y, { laden: L.id }); spiel(T, 1200); faelle++;
    if (T.p.meldungen.length) f.push('Laden meldet, während der Spieler davor steht');
    weg(T); const t_w = T.W.uhr.t; spiel(T, 120); const ml = T.p.meldungen[0];
    if (!ml) f.push('Laden meldet nach dem Weggehen nicht'); else if (ml.t - t_w > SOLL.laden_wieder_s + 2) f.push('Laden meldet ' + (ml.t - t_w).toFixed(0) + ' s nach dem Weggehen');
    // 9 m: meldet trotzdem (Grenze)
    const T2 = welt(); T2.W.spieler = { x: P[0] + 9, y: P[1], blick: 0 }; echt(T2, 0.1); tat(T2, 'ueberfall_laden', L.x, L.y, { laden: L.id }); spiel(T2, SOLL.laden_s + 10);
    if (Math.hypot(P[0] + 9 - L.x, P[1] - L.y) > SOLL.laden_nah_m && !T2.p.meldungen.length && Math.hypot(9, 0) > SOLL.laden_nah_m) f.push('Laden: 9 m vor der Tür gilt als aufgehalten'); }
  pruef(PRUEF[2], !f.length && faelle >= 6, faelle + ' Fälle (schweigt, 10 / 14 / 16 Spielminuten aufgehalten, am Telefon, Laden bei 5 m und 9 m)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- P4 Außerhalb der Blase ----------
{
  const f = []; let n = 0;
  for (const [x, y] of [[1500, 900], [700, 1500], [1300, 2000]]) {
    const T = welt({ stunde: 11 }); weg(T); echt(T, 0.1); const m = laeufer(T, x, y); melde(T, m); echt(T, 3);
    if (!T.F.leute.includes(m)) { f.push('Melder schon weg'); continue; }
    const rest = restVon(T.F, m), t0 = T.W.uhr.t; T.F.entferne(m, 'blase'); spiel(T, 3600); n++;
    const ml = T.p.meldungen[0], soll = t0 + rest / SOLL.melden_v * SOLL.spielsek + SOLL.anruf_s;
    if (!ml) f.push('fern: keine Meldung'); else if (Math.abs(ml.t - soll) > 60) f.push('fern: Meldung ' + ((ml.t - soll) / 60).toFixed(1) + ' Spielminuten daneben (Rest ' + rest.toFixed(0) + ' m)');
  }
  pruef(PRUEF[3], !f.length && n >= 3, n + ' Melder außerhalb der Blase' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- P5 Punkte und Stufen ----------
const zaehle = T => { const z = { streife: 0, sperre: 0, sek: 0 }; for (const u of T.p.einheiten) if (u.zustand !== 'streife' && u.zustand !== 'aus' && u.zustand !== 'halt') z[u.art] = (z[u.art] || 0) + 1; return z; };
{
  const f = []; let faelle = 0;
  const T = welt({ stunde: 15 }); weg(T); echt(T, 0.1);
  const L = LAEDEN[10], Lp = ND.laeden[L.id];
  const zeugen = [0, 1, 2].map(i => laeufer(T, Lp[0] + 10 * (i + 1), Lp[1]));
  const nr = tat(T, 'ueberfall_laden', L.x, L.y, { laden: L.id }); echt(T, 0.1);
  for (const m of zeugen) melde(T, m, { ereignis: nr, art: 'ueberfall_laden' });
  for (let i = 0; i < 30 * 1200 && (T.p.meldungen.length < 4 || T.p.melder.size); i++) T.W.schritt();
  const ml = T.p.meldungen.filter(m => m.tat === nr);
  if (ml.length < 2) f.push('Überfall: nur ' + ml.length + ' Meldungen derselben Tat (Fall enthält zu wenig)');
  if (T.p.fahndung.stufe === 0) f.push('Fahndung schon zu Ende, bevor alle gemeldet hatten');
  if (T.p.fahndung.punkte !== SOLL.schwere.ueberfall_laden) f.push('Überfall mit ' + ml.length + ' Meldungen: ' + T.p.fahndung.punkte + ' Punkte statt 3');
  if (T.p.fahndung.stufe !== 1) f.push('3 Punkte → Stufe ' + T.p.fahndung.stufe);
  const z1 = zaehle(T); if (JSON.stringify(z1) !== JSON.stringify(SOLL.einheiten[1])) f.push('Stufe 1: ' + JSON.stringify(z1)); faelle++;
  // zweiter Überfall an einem anderen Laden → 6 Punkte, Stufe 2
  const L2 = LAEDEN[20]; tat(T, 'ueberfall_laden', L2.x, L2.y, { laden: L2.id }); spiel(T, SOLL.laden_s + 60);
  if (T.p.fahndung.punkte !== 6 || T.p.fahndung.stufe !== 2) f.push('zweiter Überfall: ' + T.p.fahndung.punkte + ' Punkte, Stufe ' + T.p.fahndung.stufe);
  spiel(T, 1000); const z2 = zaehle(T); if (JSON.stringify(z2) !== JSON.stringify(SOLL.einheiten[2])) f.push('Stufe 2: ' + JSON.stringify(z2)); faelle++;
  // 5 Punkte: Stufe 1 (Grenze), dann 6: Stufe 2 – mit einem neuen Fall
  { const T2 = welt(); weg(T2); echt(T2, 0.1); const Lx = LAEDEN[30]; tat(T2, 'ueberfall_laden', Lx.x, Lx.y, { laden: Lx.id }); spiel(T2, 300);
    const ms = [laeufer(T2, 1500, 900)]; const nr2 = tat(T2, 'raub_passant', 1500, 905, { opfer: -1 }); echt(T2, 0.1); melde(T2, ms[0], { ereignis: nr2, art: 'raub_passant' });
    for (let i = 0; i < 30 * 900 && T2.p.fahndung.punkte < 5; i++) T2.W.schritt();
    if (T2.p.fahndung.punkte !== 5 || T2.p.fahndung.stufe !== 1) f.push('5 Punkte: Stufe ' + T2.p.fahndung.stufe + ' (' + T2.p.fahndung.punkte + ' Punkte)'); faelle++; }
  // dritter und vierter Überfall → 12 Punkte, Stufe 3 mit SEK
  for (const L3 of [LAEDEN[40], LAEDEN[50]]) { tat(T, 'ueberfall_laden', L3.x, L3.y, { laden: L3.id }); spiel(T, SOLL.laden_s + 60); }
  if (T.p.fahndung.punkte !== 12 || T.p.fahndung.stufe !== 3) f.push('vier Überfälle: ' + T.p.fahndung.punkte + ' Punkte, Stufe ' + T.p.fahndung.stufe);
  spiel(T, 2000); const z3 = zaehle(T); if (JSON.stringify(z3) !== JSON.stringify(SOLL.einheiten[3])) f.push('Stufe 3: ' + JSON.stringify(z3)); faelle++;
  const arten = {}; for (const u of T.p.einheiten) arten[u.art] = (arten[u.art] || 0) + 1;
  if ((arten.streife || 0) !== SOLL.streifen || (arten.sperre || 0) > 2 || (arten.sek || 0) > 1 || Object.keys(arten).some(a => !['streife', 'sperre', 'sek'].includes(a))) f.push('Einheiten: ' + JSON.stringify(arten));
  // Polizei sieht die Tat: × 2, sofort
  { const T3 = welt(); weg(T3); echt(T3, 0.1); const u = T3.p.einheiten[0], r = SN.richtungen.findIndex(r => r.kl === 'haupt' && RLEN[r.id] > 120);
    T3.p.stelle(u, r, 60, { halt: true }); const [px, py] = punktAuf(r, 80); T3.W.spieler = { x: px, y: py, blick: 0 }; echt(T3, 0.1);
    tat(T3, 'raub_passant', px, py, { opfer: -1 }); echt(T3, 0.5); faelle++;
    const m3 = T3.p.meldungen[0]; if (!m3 || m3.quelle !== 'polizei') f.push('Polizei sieht Raub (20 m): ' + (m3 ? m3.quelle : 'keine Meldung'));
    else if (T3.p.fahndung.punkte !== SOLL.schwere.raub_passant * SOLL.gesehen_mal) f.push('gesehen: ' + T3.p.fahndung.punkte + ' Punkte statt 4'); }
  pruef(PRUEF[4], !f.length && faelle >= 5, faelle + ' Fälle (Überfall mit 3 Zeugen und Laden, 2/4 Überfälle, 5 Punkte, Polizei sieht es)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- P6 Streifen auf dem Spurnetz (und P7 Suche am letzten Ort aus denselben Fällen) ----------
const p7f = []; let p7n = 0;
{
  const f = []; const zeiten = []; let abw = 0, n = 0;
  for (let i = 0; i < 40; i++) {
    const L = LAEDEN[(i * 7) % LAEDEN.length], T = welt({ saat: 100 + i, stunde: [3, 9, 14, 20][i % 4], tag: i % 5 === 0 ? 0 : 1 }); weg(T); echt(T, 0.1);
    tat(T, 'ueberfall_laden', L.x, L.y, { laden: L.id });
    let tm = null, u = null, start = null, soll = null, an = null, ziel = null;
    for (let k = 0; k < 30 * 400 && an === null; k++) {
      T.W.schritt();
      if (k % 15 === 0) for (const e of T.p.einheiten) { const q = T.p.lage(e); if (q) { einheitPos.push([q.x, q.y, e.id]); } }
      if (tm === null && T.p.meldungen.length) { tm = T.W.uhr.t; u = T.p.einheiten.find(e => e.zustand === 'einsatz'); if (!u) break; const q = T.p.lage(u); start = { r: q.r, d: q.d }; ziel = T.p.fahndung.ort; }
      if (u && u.zustand === 'sucht' && an === null) { an = T.W.uhr.t; const q = T.p.lage(u); const zp = T.p.punkt_bei(ziel.x, ziel.y); soll = SOLL.ausruecken_s + fahrzeit(start.r, start.d, zp.r, zp.d) * SOLL.spielsek; if (Math.hypot(q.x - zp.x, q.y - zp.y) > 3) f.push('Fall ' + i + ': angekommen ' + Math.hypot(q.x - zp.x, q.y - zp.y).toFixed(0) + ' m neben dem Ziel'); }
    }
    if (tm === null) { f.push('Fall ' + i + ': keine Meldung'); continue; }
    if (!u) { f.push('Fall ' + i + ': keine Einheit im Einsatz'); continue; }
    if (an === null) { f.push('Fall ' + i + ': nicht angekommen in 400 s'); continue; }
    n++; zeiten.push((an - tm) / 60);
    if (Math.abs((an - tm) - soll) > SOLL.zeit_toleranz * soll + 2) { abw++; if (abw <= 3) f.push('Fall ' + i + ': Ankunft ' + ((an - tm) / 60).toFixed(1) + ' statt ' + (soll / 60).toFixed(1) + ' Spielminuten'); }
    // P7: Suche um den letzten Ort, bis zum Ende
    if (i < 12) {
      const ort = Object.assign({}, T.p.fahndung.ort), letzte = T.p.fahndung.letzte, ab = Math.max(letzte, an); let ende = null, ziele = 0;
      for (let k = 0; k < 30 * 1500 && ende === null; k++) {
        T.W.schritt();
        if (T.p.fahndung.stufe > 0 && (T.p.fahndung.ort.x !== ort.x || T.p.fahndung.ort.y !== ort.y)) p7f.push('Fall ' + i + ': letzter Ort ohne Meldung oder Sichtung geändert');
        if (k % 15 === 0 && T.p.fahndung.stufe > 0) for (const e of T.p.einheiten) if (e.zustand === 'sucht' && e.ziel) { ziele++; const r = SOLL.suche((T.W.uhr.t - letzte) / SOLL.spielsek); if (Math.hypot(e.ziel.x - ort.x, e.ziel.y - ort.y) > r + 25) p7f.push('Fall ' + i + ': Suchziel ' + Math.hypot(e.ziel.x - ort.x, e.ziel.y - ort.y).toFixed(0) + ' m vom letzten Ort, Umkreis ' + r.toFixed(0)); }
        if (T.p.fahndung.stufe === 0) ende = T.W.uhr.t;
      }
      p7n++;
      if (!ziele) p7f.push('Fall ' + i + ': nie gesucht');
      if (ende === null) p7f.push('Fall ' + i + ': Fahndung endet nicht');
      else if (Math.abs(ende - ab - SOLL.ende_s[1]) > 60) p7f.push('Fall ' + i + ': Ende ' + ((ende - ab) / 60).toFixed(1) + ' Spielminuten nach Meldung bzw. Ankunft statt 20');
      if (ende !== null && T.p.einheiten.some(e => e.zustand === 'einsatz' || e.zustand === 'sucht')) p7f.push('Fall ' + i + ': nach dem Ende noch im Einsatz');
    }
  }
  let ab = 0, maxab = 0; for (const [x, y] of einheitPos) { const d = zurSpur(x, y); if (d > SOLL.spur_m) { ab++; maxab = Math.max(maxab, d); } }
  if (einheitPos.length < 1000) f.push('zu wenige Lagen: ' + einheitPos.length); if (ab) f.push(ab + ' von ' + einheitPos.length + ' Lagen neben der Fahrbahn (bis ' + maxab.toFixed(1) + ' m)');
  zeiten.sort((a, b) => a - b); const med = zeiten.length ? zeiten[Math.floor(zeiten.length / 2)] : NaN;
  if (!(med >= SOLL.eintreff_min[0] && med <= SOLL.eintreff_min[1])) f.push('Eintreffzeit Median ' + med.toFixed(1) + ' Spielminuten');
  if (abw) f.push(abw + ' Fälle mit Fahrzeit außerhalb ±5 %');
  pruef(PRUEF[5], !f.length && n >= 36, n + ' Einsätze (Tag 0 dabei, 3/9/14/20 Uhr), Eintreffzeit Median ' + med.toFixed(1) + ' Spielminuten (10 % ' + (zeiten[Math.floor(zeiten.length * 0.1)] || 0).toFixed(1) + ', 90 % ' + (zeiten[Math.floor(zeiten.length * 0.9)] || 0).toFixed(1) + '), ' + einheitPos.length + ' Lagen auf der Fahrbahn geprüft' + (f.length ? ': ' + kurz(f) : ''));
  log('     Eintreffzeiten (Spielminuten): ' + zeiten.map(z => z.toFixed(0)).join(' '));
}
pruef(PRUEF[6], !p7f.length && p7n >= 10, p7n + ' Fahndungen bis zum Ende verfolgt (Spieler fern, letzter Ort fest, Umkreis wächst, Ende 20 Spielminuten nach der letzten Meldung bzw. der Ankunft der ersten Einheit)' + (p7f.length ? ': ' + kurz(p7f) : ''));

// ---------- P8 Sicht der Polizei und P9 Beschreibung ----------
function sichtFall(o) {
  // eine Einheit hält auf einer langen Hauptstraße; Fahndung durch einen Laden-Überfall fern (Beschreibung = Merkmale zur Tatzeit); Spieler auf der Straße im Abstand d
  const T = welt({ stunde: o.stunde ?? 14, saat: o.saat ?? 9 }); weg(T); echt(T, 0.1);
  const L = LAEDEN[2]; if (o.merkTat) T.merk = Object.assign({}, o.merkTat);
  // Kleidung wird gleich nach der Tat gewechselt – vor der Meldung (so zeigt sich, ob die Beschreibung die Merkmale zur Tatzeit trägt)
  const jetzt = () => { T.merk = Object.assign({ kleidung: 'k0', auto: null }, o.merkJetzt || {}); };
  if (o.ohneLaden) { const m = laeufer(T, 1500, 900); const nr = tat(T, 'raub_passant', 1500, 905, { opfer: -1 }); echt(T, 0.1); jetzt(); melde(T, m, { ereignis: nr, beschreibung: false }); for (let i = 0; i < 30 * 900 && !T.p.meldungen.length; i++) T.W.schritt(); }
  else { tat(T, 'ueberfall_laden', L.x, L.y, { laden: L.id }); echt(T, 0.1); jetzt(); spiel(T, SOLL.laden_s + 10); }
  if (!T.p.meldungen.length) return { fehlt: 'keine Meldung' };
  const u = T.p.einheiten.find(e => e.zustand === 'streife') || T.p.einheiten[3];
  const r = o.r; T.p.stelle(u, r, 20, { halt: true }); const q = T.p.lage(u);
  const [px, py] = o.punkt ? o.punkt(q) : punktAuf(r, 20 + o.d);
  const frei = T.n.frei(q.x, q.y, px, py), d = Math.hypot(px - q.x, py - q.y);
  const ort0 = Object.assign({}, T.p.fahndung.ort);
  T.W.spieler = { x: px, y: py, blick: 0 }; echt(T, 1.5);
  const gesehen = T.p.fahndung.ort.x !== ort0.x || T.p.fahndung.ort.y !== ort0.y;
  return { gesehen, frei, d, T };
}
let _ww = null; const WANDW = () => _ww || (_ww = welt({ ohnePolizei: true }));
const RLANG = SN.richtungen.filter(r => r.kl === 'haupt' && RLEN[r.id] > 150 && RL[r.id].length === 2).map(r => r.id);
{
  const f = []; let faelle = 0;
  for (const r of RLANG.slice(0, 3)) {
    for (const [d, st, soll] of [[39, 14, true], [41, 14, false], [23, 23, true], [25, 23, false]]) {
      const e = sichtFall({ r, d, stunde: st }); if (e.fehlt) { f.push(e.fehlt); continue; }
      if (!e.frei) continue; faelle++;
      if (e.gesehen !== soll) f.push('r' + r + ' ' + d + ' m um ' + st + ' Uhr: ' + (e.gesehen ? 'gesehen' : 'nicht gesehen'));
    }
    const e = sichtFall({ r, d: 10, merkJetzt: { kleidung: 'k1' } }); if (!e.fehlt && e.frei) { faelle++; if (e.gesehen) f.push('andere Kleidung erkannt'); }
  }
  // Wand dazwischen: Punkt 15–30 m von der Einheit auf einem Gehweg, den eine Hauswand verdeckt
  { let wand = 0;
    for (const r of RLANG.slice(0, 12)) { if (wand >= 2) break;
      const e = sichtFall({ r, d: 0, punkt: q => { let b = null; for (const P of GP) { const dd = Math.hypot(P[0] - q.x, P[1] - q.y); if (dd > 15 && dd < 30 && !WANDW().n.frei(q.x, q.y, P[0], P[1])) { b = [P[0], P[1]]; break; } } return b || [q.x + 1000, q.y]; } });
      if (e.fehlt || e.frei || e.d > 30) continue; wand++; faelle++; if (e.gesehen) f.push('durch die Wand gesehen (' + e.d.toFixed(0) + ' m)'); }
    if (!wand) f.push('kein Fall mit Wand gefunden'); }
  // Tat vor Augen: bis zur Sichtweite der Art, nicht darüber
  for (const [d, soll] of [[25, true], [33, false]]) { const T = welt(); weg(T); echt(T, 0.1); const r = RLANG[0], u = T.p.einheiten[0]; T.p.stelle(u, r, 20, { halt: true });
    const [px, py] = punktAuf(r, 20 + d); T.W.spieler = { x: px, y: py, blick: 0 }; tat(T, 'raub_passant', px, py, { opfer: -1 }); echt(T, 0.5); faelle++;
    const ja = T.p.meldungen.some(m => m.quelle === 'polizei'); if (ja !== soll) f.push('Raub ' + d + ' m vor der Streife: ' + (ja ? 'gesehen' : 'nicht gesehen')); }
  pruef(PRUEF[7], !f.length && faelle >= 14, faelle + ' Fälle (39/41 m am Tag, 23/25 m nachts, andere Kleidung, Wand, Raub bei 25/33 m)' + (f.length ? ': ' + kurz(f) : ''));
}
{
  const f = []; let faelle = 0; const r = RLANG[1];
  const a = sichtFall({ r, d: 10, ohneLaden: true }); if (a.fehlt) f.push('ohne Beschreibung: ' + a.fehlt); else { faelle++; if (a.T.p.fahndung.beschreibung) f.push('Beschreibung ohne Zeugen, der sah'); if (a.gesehen) f.push('ohne Beschreibung gesehen'); }
  const b = sichtFall({ r, d: 10, merkTat: { kleidung: 'k2', auto: null }, merkJetzt: { kleidung: 'k0' } }); if (b.fehlt) f.push(b.fehlt); else { faelle++; if (b.gesehen) f.push('Kleidung nach der Tat gewechselt und erkannt'); if (!b.T.p.fahndung.beschreibung || b.T.p.fahndung.beschreibung.kleidung !== 'k2') f.push('Beschreibung nicht zur Tatzeit: ' + JSON.stringify(b.T.p.fahndung.beschreibung)); }
  const c = sichtFall({ r, d: 10, merkTat: { kleidung: 'k2', auto: null }, merkJetzt: { kleidung: 'k2' } }); if (c.fehlt) f.push(c.fehlt); else { faelle++; if (!c.gesehen) f.push('gleiche Kleidung nicht erkannt'); }
  const d = sichtFall({ r, d: 10, merkTat: { kleidung: 'k2', auto: 'A7' }, merkJetzt: { kleidung: 'k9', auto: 'A7' } }); if (d.fehlt) f.push(d.fehlt); else { faelle++; if (!d.gesehen) f.push('gleiches Auto nicht erkannt'); }
  const e = sichtFall({ r, d: 10, merkTat: { kleidung: 'k2', auto: 'A7' }, merkJetzt: { kleidung: 'k9', auto: 'A8' } }); if (e.fehlt) f.push(e.fehlt); else { faelle++; if (e.gesehen) f.push('anderes Auto und andere Kleidung erkannt'); }
  pruef(PRUEF[8], !f.length && faelle >= 5, faelle + ' Fälle (ohne Beschreibung, Kleidung gewechselt, gleich, gleiches Auto, anderes Auto)' + (f.length ? ': ' + kurz(f) : ''));
}

// ---------- P10 Gleichlauf und unberührt ----------
{
  const f = [];
  const lauf = () => { const T = welt({ saat: 21, faktor: 2, weit: false, spieler: { x: MKD[0], y: MKD[1] } }); echt(T, 2); const L = LAEDEN[1]; tat(T, 'ueberfall_laden', L.x, L.y, { laden: L.id }); spiel(T, 900); return T.W.pruefsumme(); };
  const s1 = lauf(), s2 = lauf(); if (s1 !== s2) f.push('Prüfsumme ' + s1 + ' ≠ ' + s2);
  const pl1 = PM.probelauf(K3, N3, PM, Fuss, Blase, K3FD, ND, PD, SN, BEL, LG.viertel, WD), pl2 = PM.probelauf(K3, N3, PM, Fuss, Blase, K3FD, ND, PD, SN, BEL, LG.viertel, WD);
  if (pl1.summe !== pl2.summe) f.push('Probelauf ' + pl1.summe + ' ≠ ' + pl2.summe); if (!(pl1.meldungen >= 1 && pl1.stufe >= 1)) f.push('Probelauf ohne Meldung: ' + JSON.stringify(pl1));
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/polizei-probelauf.json'), JSON.stringify(pl1) + '\n');
  // ohne Melder und ohne Fahndung: Läufer wie ohne Kern
  const ohne = (mit) => { const T = welt({ saat: 22, faktor: 2, weit: false, spieler: { x: MKD[0], y: MKD[1] }, ohnePolizei: !mit }); echt(T, 40); const h = crypto.createHash('sha1'); for (const m of T.F.leute) { const q = T.F.lage(m); h.update([m.nr, q.x.toFixed(3), q.y.toFixed(3), m.v.toFixed(3)].join(',')); } return h.digest('hex') + ':' + T.F.leute.length; };
  const a = ohne(false), b = ohne(true); if (a !== b) f.push('Läufer mit Kern anders als ohne');
  for (const d of Object.keys(SOLL.sha1)) { SOLL.sha1[d] = cp.execSync('git show 7382d66:' + d, { cwd: ROOT }).toString(); if (fs.readFileSync(path.join(ROOT, d), 'utf8') !== SOLL.sha1[d]) f.push(d + ' geändert'); }
  if (!MUT) { const tmp = path.join(os.tmpdir(), 'polizei-daten-frisch.json'); cp.execSync('python3 tools/karte3/polizei_daten.py ' + tmp, { cwd: ROOT, stdio: 'ignore' });
    if (fs.readFileSync(tmp, 'utf8') !== fs.readFileSync(path.join(ROOT, 'art/karte3/polizei-daten.json'), 'utf8')) f.push('polizei-daten.json nicht frisch'); }
  if (PD.telefone.length !== SOLL.telefone || Math.abs(PD.telefone.length - 82592 * SOLL.je_einwohner) > 1) f.push(PD.telefone.length + ' Telefonzellen');
  pruef(PRUEF[9], !f.length, 'Prüfsumme ' + s1 + ' zweimal; Probelauf ' + pl1.summe + ' zweimal (' + pl1.meldungen + ' Meldungen, Stufe ' + pl1.stufe + '); Läufer ohne Melder wie ohne Kern; fuss/leute/npc/npc2 wie 7382d66; ' + PD.telefone.length + ' Zellen' + (f.length ? ': ' + kurz(f) : ''));
}

const gruen = erg.filter(e => e.ok).length;
if (!MUT && !A_.includes('--ohne-gegenproben') && !A_.includes('--kern') && fs.existsSync(path.join(__dirname, 'k3-polizei-mutationen.cjs'))) {
  const MU = require('./k3-polizei-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pol-mut-'));
  log('Gegenproben (Mutationen, test/k3-polizei-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    // ein Kern, der nicht lädt („Kern fehlt“), ist keine erkannte Mutation (F68)
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : out.split('\n').filter(Boolean).slice(-1)[0])]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));   // höchstens 2 gleichzeitig
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/polizei-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
