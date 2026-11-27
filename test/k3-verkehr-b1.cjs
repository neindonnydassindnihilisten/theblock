// THE BLOCK – Prüfung „Befunde Verkehr“ (Spur B, Paket B1; Ausbau-Lauf B 1, 27.11.2026, Auftrag 2026-11-27-1655-ausbau-b; Bauzettel docs/plan/bauzettel-verkehr-ab.md).
// Vor der Änderung an src/k3/verkehr.js geschrieben (Regel 14, F27, F60, F73); Ausgangswert am unveränderten Kern: art/karte3/ausbau-b/b1a-ausgangswert.txt.
// B1a: Die Blase und der „letzte Ausweg“ (verkehr.md Regeln 11 und 18) fragen die Sicht am ganzen Wagen – Nase, Mitte, Heck –, nicht nur an der Nase.
// Gemessen wird an der Welt selbst: Lage der Wagen aus dem Spurnetz mit eigener Rechnung (nicht mit koerper() des Kerns), eigene Sicht wie k3sicht des Motors,
// Sollwerte nur aus der Tabelle SOLL (F66, F72). Daten = das Objekt D der Probe-Spieldatei (F58), jede Welt mit eigener Kopie des Netzes (F71).
// Gegenproben: test/k3-verkehr-b1-mutationen.cjs – je Zeile eine verfälschte Kopie von verkehr.js, im selben Modus (F73), zählt nur, wenn der Kern lädt (F68).
// Aufruf: node test/k3-verkehr-b1.cjs [--ohne-gegenproben] [--kurz]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT, KURZ = A_.includes('--kurz');
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const PRUEF = ['V1 Erzeugen an der Sichtkante', 'V2 Entfernen an der Sichtkante (Blase)', 'V3 Letzter Ausweg an der Sichtkante (Regel 18)', 'V4 Langlauf: ganzer Wagen nie im Blick erschienen oder verschwunden', 'V5 Gleichlauf'];
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Befunde Verkehr B1 (test/k3-verkehr-b1.cjs) ===');
let K3, V3;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }

// ---------- Sollwerte (eigene Tabelle des Tests, F66): Quelle je Zeile ----------
const SOLL = {
  // Sicht des Motors in Schulter- und Ego-Sicht (tools/welt_motor.html, k3sicht): rundum 60 m, Kegel ±1,05 rad bis 240 m
  sicht_nah: 60, sicht_fern: 240, kegel: 1.05,
  // Wagenlängen je Klasse (verkehr.js LAENGE, Stand 27.11.; hier als eigene Zahl – ändert der Kern eine Länge, wird V4 rot und die Tabelle bewusst nachgeführt)
  laenge: { arm: 4.1, normal: 4.4, gehoben: 4.7, chef: 4.9, arbeiter: 5.2, gross: 7.5, taxi: 4.6, zweirad: 2.1 }, lmax: 7.5,
  // V1: Kante 20 m hinter dem Spuranfang; nächste Nase mindestens lmax hinter der Kante (Wahl W3: Sicht für die größte Wagenlänge) und höchstens lmax + 3 m (nicht zu streng);
  // Fall nicht leer ab 200 Wagen auf der Spur
  e_kante: 20, e_abstand: 150, e_spiel: 3, e_wagen: 300, e_wagen_min: 200, e_runden_max: 900000, e_spur_min: 150, e_spur_max: 330,
  // V2: „stehend und unsichtbar … nach 5 Sekunden“ (re3-studie.md 5.2, R4), nur über 120 m (verkehr.js, Blase); die Blase rechnet alle 0,5 s
  w_abstand: 150, w_weg_s: [5.0, 6.5], w_bleibt_s: 12,
  // V3: „Wer länger als 45 s steht und nicht gesehen wird, verschwindet“ (verkehr.md Regel 18)
  h_abstand: 100, h_weg_s: [45.0, 46.5], h_bleibt_s: 60,
  // Kreisfälle: Mitte 1,5 cm (240 m) bzw. 5 cm (60 m) innerhalb, Nase und Heck dann 1,4 cm bzw. 6,7 cm außerhalb (7,5-m-Wagen quer zum Blick)
  kreis_fern_innen: 0.015, kreis_nah_innen: 0.05,
  // V4: wie test/k3-blase.cjs (6 Stellen × 3 Uhrzeiten × 2 Saaten × 10 min, dazu 2 Fahrten). Füllung: die Berichtigung darf die Stadt nicht leerer machen –
  // Ist im Mittel höchstens 2,0 Autos unter dem Soll. Festgelegt am Ausgangswert vor der Änderung (27.11., 17:0x, mit der Sicht des Motors: schlechtester Lauf 1,6 darunter;
  // mit der engeren Sicht von test/k3-blase.cjs 1,3; verkehr.md nennt für Karte 2 „innerhalb von 1 Auto am Soll“)
  l_min: KURZ ? 3 : 10, l_saaten: KURZ ? 1 : 2, l_stunden: [8, 14, 22], l_unter_soll: 2.0, l_erzeugt_min: KURZ ? 300 : 3000, l_entfernt_min: KURZ ? 100 : 1000
};

// ---------- Daten: das Objekt D der Probe-Spieldatei (F58) ----------
const PROBE = ['dist/der-block-karte3-probe-b.html', 'dist/der-block-karte3-probe-gamedesign.html'].map(p => path.join(ROOT, p)).find(p => fs.existsSync(p));
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const K3V = JSON.parse(DSTR).k3v, NSTR = JSON.stringify(K3V.netz), N0 = K3V.netz;
const LG = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/lage.json'), 'utf8'));
// nur für die Namen der Straßen der Fahrt (die Spieldatei trägt keine Straßennamen; die Nummern der Richtungen sind dieselben)
const NAMEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8')).richtungen.map(r => r.strasse);

// ---------- eigene Geometrie und eigene Sicht ----------
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < SOLL.sicht_nah) return true; if (d > SOLL.sicht_fern) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < SOLL.kegel; }
function linie_von(N, segId) {
  if (segId[0] === 'B') return N.boegen[+segId.slice(1)].p;
  const [r, i] = segId.slice(1).split('_').map(Number); return N.richtungen[r].spuren.find(s => s.i === i).p;
}
// Punkt auf der Linie d Meter ab ihrem Anfang; vor dem Anfang gerade nach hinten
function punkt(P, d) {
  if (d < 0) { const a = P[0], b = P[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: a[0] + (b[0] - a[0]) / l * d, y: a[1] + (b[1] - a[1]) / l * d }; }
  let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s + l >= d || i === P.length - 1) { const t = l > 1e-9 ? Math.min(1, (d - s) / l) : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }; } s += l; }
  return { x: P[0][0], y: P[0][1] };
}
// Nase, Mitte, Heck eines Wagens: die Nase liegt bei a.d auf der Linie, der Wagen dahinter (Länge aus der Tabelle des Tests); beim Spurwechsel gleitet er seitlich (a.quer)
function teile(N, a) {
  const P = linie_von(N, a.seg), l = SOLL.laenge[a.klasse], n = punkt(P, a.d), h = punkt(P, a.d - l);
  if (a.quer) { const k = a.quer.t / 1.5; n.x += a.quer.dx * k; n.y += a.quer.dy * k; h.x += a.quer.dx * k; h.y += a.quer.dy * k; }
  return [n, { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2 }, h];
}
const NAMEN_T = ['Nase', 'Mitte', 'Heck'];
const im_blick = (N, a, sp) => teile(N, a).map(p => sicht(p, sp));

// gerade Spuren für die gebauten Szenen: Haupt- oder Sammelstraße, eine Spur je Richtung (keine Nachbarspur im Streifen), kein Gleis, kein Kreisel, schnurgerade
const GERADE = [];
for (const r of N0.richtungen) {
  if (r.kreisel || r.einspurig || r.tram || !['haupt', 'sammel'].includes(r.kl) || r.spuren.length !== 1) continue;
  const s = r.spuren[0], p = s.p, a = p[0], b = p[p.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let ab = 0;
  for (const q of p) { const t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (L * L); ab = Math.max(ab, Math.hypot(q[0] - a[0] - t * (b[0] - a[0]), q[1] - a[1] - t * (b[1] - a[1]))); }
  if (ab < 0.01 && L >= SOLL.e_spur_min && L <= SOLL.e_spur_max) GERADE.push({ id: 'S' + r.id + '_' + s.i, r: r.id, L, a, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] });
}
GERADE.sort((x, y) => x.r - y.r);
const auf = (S, d) => ({ x: S.a[0] + S.u[0] * d, y: S.a[1] + S.u[1] * d });
const rechts = S => [S.u[1], -S.u[0]];

function welt(saat, stunde, o = {}) {
  const N = JSON.parse(NSTR), w = new K3.Welt({ saat }); w.uhr.stelle(stunde);
  const si = o.sicht || sicht;
  const V = new V3.Verkehr(N, { sichtbar: p => si(p, w.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new V3.Blase(V, { beleg: K3V.beleg, viertel: K3V.viertel, sichtbar: si, faktor: o.faktor ?? 1 });
  w.melde_an('blase', 'stadt', B); w.melde_an('verkehr', 'verkehr', V);
  return { w, V, B, N };
}

// ================= V1 Erzeugen an der Sichtkante =================
// Der Spieler sieht die ganze Stadt außer einem Stück einer geraden Spur jenseits einer Kante: dort (und nur dort) darf die Blase Autos erzeugen.
// Kante (a) am Rand des Blickkegels, (b) am 240-m-Kreis. Kein neuer Wagen darf mit Nase, Mitte oder Heck im Blick liegen; die nächste Nase liegt höchstens lmax + 3 m hinter der Kante.
function v1(art, S, saat) {
  const c = art === 'kegel' ? SOLL.e_kante : S.L / 2 + 11, K = auf(S, c), r = rechts(S);
  const sp = art === 'kegel' ? { x: K.x - r[0] * SOLL.e_abstand, y: K.y - r[1] * SOLL.e_abstand, blick: Math.atan2(r[1], r[0]) - SOLL.kegel, tempo: 0 }
    : { x: K.x - S.u[0] * SOLL.sicht_fern, y: K.y - S.u[1] * SOLL.sicht_fern, blick: Math.atan2(S.u[1], S.u[0]), tempo: 0 };
  const streifen = p => { const t = (p.x - S.a[0]) * S.u[0] + (p.y - S.a[1]) * S.u[1], q = Math.abs((p.x - S.a[0]) * r[0] + (p.y - S.a[1]) * r[1]); return t > -12 && t < S.L + 12 && q < 1.2; };
  const T = welt(saat, 12, { faktor: 3, sicht: (p, s) => !streifen(p) || sicht(p, s) }); Object.assign(T.w.spieler, sp);
  const wagen = []; let andere = 0, runden = 0;
  while (wagen.length < SOLL.e_wagen && runden < SOLL.e_runden_max) {
    T.w.schritt(); runden++;
    if (!T.V.autos.length) continue;
    for (const a of [...T.V.autos]) { if (a.seg === S.id) { const b = im_blick(T.N, a, sp); wagen.push({ d: a.d - c, l: SOLL.laenge[a.klasse], kl: a.klasse, b, lk: a.l }); } else andere++; T.V.entferne(a); }
  }
  const im = wagen.filter(x => x.b.some(Boolean)), min = wagen.length ? Math.min(...wagen.map(x => x.d)) : NaN, lang = wagen.filter(x => x.kl === 'gross').length;
  const f = [];
  if (wagen.length < SOLL.e_wagen_min) f.push('Fall leer: nur ' + wagen.length + ' Wagen auf ' + S.id + ' in ' + runden + ' Runden');
  if (wagen.some(x => x.lk !== x.l)) f.push('Wagenlänge des Kerns ≠ Tabelle des Tests');
  if (im.length) f.push(im.length + ' von ' + wagen.length + ' Wagen im Blick erschienen, z. B. ' + im.slice(0, 3).map(x => x.kl + ' Nase ' + x.d.toFixed(1) + ' m hinter der Kante (' + x.b.map((v, i) => v ? NAMEN_T[i] : '').filter(Boolean).join('+') + ' im Blick)').join('; '));
  if (!(min >= SOLL.lmax)) f.push('nächste Nase ' + (isNaN(min) ? '–' : min.toFixed(1)) + ' m hinter der Kante – Soll mindestens ' + SOLL.lmax + ' (Sicht für die größte Wagenlänge, Wahl W3)');
  if (!(min <= SOLL.lmax + SOLL.e_spiel)) f.push('zu streng: nächste Nase ' + (isNaN(min) ? '–' : min.toFixed(1)) + ' m hinter der Kante (Soll höchstens ' + (SOLL.lmax + SOLL.e_spiel) + ')');
  return { f, text: art + ' ' + S.id + ': ' + wagen.length + ' Wagen (' + lang + ' lange), im Blick ' + im.length + ', nächste Nase ' + (isNaN(min) ? '–' : min.toFixed(1)) + ' m hinter der Kante' };
}
{
  const f = [], t = [];
  // (b) braucht Platz hinter der Kante (sie liegt 11 m hinter der Spurmitte): die längste gerade Spur
  const Sa = GERADE[0], Sb = GERADE.filter(s => s !== Sa).sort((x, y) => y.L - x.L || x.r - y.r)[0];
  if (!Sa || !Sb) f.push('Fall leer: keine gerade Spur gefunden');
  else for (const [art, S, saat] of [['kegel', Sa, 31], ['kreis', Sb, 32]]) { const r = v1(art, S, saat); t.push(r.text); f.push(...r.f.map(x => art + ': ' + x)); }
  pruef(PRUEF[0], !f.length, f.length ? f.concat(t) : t);
}

// ================= V2 / V3 stehender Wagen an der Sichtkante =================
// Ein 7,5-m-Wagen steht (Hindernis 4 m vor der Nase) auf einer geraden Spur. fall: welcher Teil im Blick liegt. Abstand 150 m (Blase, über 120 m) bzw. 100 m (nur Regel 18).
function stehend(S, fall, abstand, dauer_s, saat) {
  const s0 = S.L / 2, r = rechts(S), w0 = Math.atan2(r[1], r[0]); let sp, soll_b;
  if (fall === 'heck') { const K = auf(S, s0 - 5); sp = { x: K.x - r[0] * abstand, y: K.y - r[1] * abstand, blick: w0 - SOLL.kegel }; soll_b = [false, false, true]; }
  else if (fall === 'nase') { const K = auf(S, s0 - 2.5); sp = { x: K.x - r[0] * abstand, y: K.y - r[1] * abstand, blick: w0 + SOLL.kegel }; soll_b = [true, false, false]; }
  else if (fall === 'aussen') { const K = auf(S, s0 - 8.5); sp = { x: K.x - r[0] * abstand, y: K.y - r[1] * abstand, blick: w0 - SOLL.kegel }; soll_b = [false, false, false]; }
  else if (fall === 'mitte_fern') { const K = auf(S, s0 - 3.75), R = SOLL.sicht_fern - SOLL.kreis_fern_innen; sp = { x: K.x - r[0] * R, y: K.y - r[1] * R, blick: w0 }; soll_b = [false, true, false]; }
  else if (fall === 'mitte_nah') { const K = auf(S, s0 - 3.75), R = SOLL.sicht_nah - SOLL.kreis_nah_innen; sp = { x: K.x - r[0] * R, y: K.y - r[1] * R, blick: w0 + Math.PI }; soll_b = [false, true, false]; }
  sp.tempo = 0;
  const T = welt(saat, 12, { faktor: 0 }); Object.assign(T.w.spieler, sp);
  const a = T.V.neu(S.id, s0, { v: 0, klasse: 'gross' }), H = auf(S, s0 + 4); T.V.hindernisse = [{ x: H.x, y: H.y, r: 1 }];
  const f = [], b0 = im_blick(T.N, a, sp);
  if (b0.join() !== soll_b.join()) f.push('Fall falsch gebaut: im Blick ' + b0.join() + ' statt ' + soll_b.join());
  let weg = null, vmax = 0, dmax = 0; const n = Math.round(dauer_s * 30);
  for (let i = 1; i <= n && weg === null; i++) { T.w.schritt(); if (!T.V.autos.includes(a)) weg = i / 30; else { vmax = Math.max(vmax, a.v); dmax = Math.max(dmax, Math.abs(a.d - s0)); } }
  if (vmax > 0.3 || dmax > 0.5) f.push('Fall falsch gebaut: Wagen steht nicht (v ' + vmax.toFixed(2) + ', Weg ' + dmax.toFixed(2) + ' m)');
  if (T.V.autos.length > (weg === null ? 1 : 0)) f.push('Fall falsch gebaut: fremde Autos in der Szene');
  return { weg, f, d: Math.hypot(auf(S, s0).x - sp.x, auf(S, s0).y - sp.y) };
}
function reihe(name, faelle, abstand, bleibt_s, weg_s) {
  const f = [], t = [], S = GERADE[2] || GERADE[0];
  if (!S) f.push('Fall leer: keine gerade Spur gefunden');
  else for (const [fall, bleibt, saat] of faelle) {
    const r = stehend(S, fall, abstand, bleibt ? bleibt_s : weg_s[1] + 5, saat); f.push(...r.f.map(x => fall + ': ' + x));
    if (bleibt) { if (r.weg !== null) f.push(fall + ' im Blick: nach ' + r.weg.toFixed(1) + ' s entfernt (Soll: bleibt, geprüft ' + bleibt_s + ' s)'); t.push(fall + ' bleibt ' + (r.weg === null ? bleibt_s + ' s' : 'nur ' + r.weg.toFixed(1) + ' s')); }
    else { if (r.weg === null || r.weg < weg_s[0] || r.weg > weg_s[1]) f.push(fall + ': ' + (r.weg === null ? 'nicht entfernt' : 'entfernt nach ' + r.weg.toFixed(1) + ' s') + ' (Soll ' + weg_s[0] + '–' + weg_s[1] + ' s)'); t.push(fall + ' weg nach ' + (r.weg === null ? '–' : r.weg.toFixed(1) + ' s')); }
  }
  pruef(name, !f.length, f.length ? f.concat([t.join(', ')]) : [S.id + ', Wagen 7,5 m, Spieler ' + abstand + ' m: ' + t.join(', ')]);
}
reihe(PRUEF[1], [['heck', true, 41], ['nase', true, 42], ['mitte_fern', true, 43], ['aussen', false, 44]], SOLL.w_abstand, SOLL.w_bleibt_s, SOLL.w_weg_s);
reihe(PRUEF[2], [['heck', true, 51], ['nase', true, 52], ['mitte_nah', true, 53], ['aussen', false, 54]], SOLL.h_abstand, SOLL.h_bleibt_s, SOLL.h_weg_s);

// ================= V4 Langlauf wie test/k3-blase.cjs, aber am ganzen Wagen und mit der Sicht des Motors =================
const ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
const STELLEN = [['Bahnhof', ORT('Bahnhof')], ['Markt (Altstadt)', ORT('Markt')], ['Platte Ost, Endstelle', ORT('Endstelle')], ['Meile', ORT('Meile')], ['Nordvorstadt', [1062, 642]], ['Gewerbe', [1880, 1160]]];
const LANG = { laeufe: 0, neu: [], weg: [], erzeugt: 0, entfernt: 0, rand: 0, geparkt: 0, unter: [], laenge: 0, stoss: 0, zaehler: 0 };
function langlauf(name, x, y, stunde, saat, fahrt) {
  const T = welt(saat, stunde), sp = T.w.spieler; Object.assign(sp, { x, y, blick: 0, tempo: 0 });
  let ich = null; if (fahrt) { ich = T.V.neu(fahrt.seg, 5, { v: 10, klasse: 'normal' }); T.V.fahrt(ich, fahrt.ziel); ich.wunsch = 1.0; }
  const bekannt = new Set(ich ? [ich.nr] : []);
  for (let m = 0; m < SOLL.l_min * 60 * 30; m++) {
    if (!fahrt) sp.blick = (m / 30) * 2 * Math.PI / 60;
    else if (T.V.autos.includes(ich)) { const P = linie_von(T.N, ich.seg), q = punkt(P, ich.d), q0 = punkt(P, ich.d - 0.5); sp.x = q.x; sp.y = q.y; sp.blick = Math.atan2(q.y - q0.y, q.x - q0.x); }
    const vor = new Map(T.V.autos.map(a => [a, im_blick(T.N, a, sp)]));
    T.w.schritt();
    const da = new Set(T.V.autos);
    for (const [a, b] of vor) if (!da.has(a) && a !== ich) {
      if (T.V.geparkt.has(a.nr)) LANG.geparkt++; else if (a.amRand) LANG.rand++;
      else { LANG.entfernt++; if (b.some(Boolean)) LANG.weg.push(name + ' ' + stunde + ' Uhr Saat ' + saat + ': ' + a.klasse + ' in ' + Math.round(Math.hypot(teile(T.N, a)[1].x - sp.x, teile(T.N, a)[1].y - sp.y)) + ' m (' + b.map((v, i) => v ? NAMEN_T[i] : '').filter(Boolean).join('+') + ')'); }
    }
    for (const a of T.V.autos) if (!bekannt.has(a.nr)) {
      bekannt.add(a.nr); LANG.erzeugt++; if (a.l !== SOLL.laenge[a.klasse]) LANG.laenge++;
      const b = im_blick(T.N, a, sp); if (b.some(Boolean)) LANG.neu.push(name + ' ' + stunde + ' Uhr Saat ' + saat + ': ' + a.klasse + ' in ' + Math.round(Math.hypot(teile(T.N, a)[1].x - sp.x, teile(T.N, a)[1].y - sp.y)) + ' m (' + b.map((v, i) => v ? NAMEN_T[i] : '').filter(Boolean).join('+') + ')');
    }
  }
  LANG.laeufe++; LANG.stoss += T.V.z.zusammenstoss; LANG.zaehler += T.B.z.im_bild_erzeugt + T.B.z.im_bild_entfernt;
  if (!fahrt) LANG.unter.push([name + ' ' + stunde + ' Uhr Saat ' + saat, T.B.z.soll / Math.max(1, T.B.z.n) - T.B.z.ist / Math.max(1, T.B.z.n)]);
}
{
  for (const [n, [x, y]] of STELLEN) for (const h of SOLL.l_stunden) for (let s = 1; s <= SOLL.l_saaten; s++) langlauf(n, x, y, h, s);
  const start = N0.richtungen.find(r => NAMEN[r.id] === 'Nordwest-Chaussee'), ziel = N0.richtungen.filter(r => NAMEN[r.id] === 'Kaistraße').pop();
  for (let s = 1; s <= SOLL.l_saaten; s++) langlauf('Fahrt', start.spuren[0].p[0][0], start.spuren[0].p[0][1], 14, s, { seg: 'S' + start.id + '_0', ziel: ziel.id });
  const f = [], schl = LANG.unter.reduce((m, x) => x[1] > m[1] ? x : m, ['–', -Infinity]);
  if (LANG.erzeugt < SOLL.l_erzeugt_min) f.push('Fall leer: nur ' + LANG.erzeugt + ' Wagen erzeugt (Soll mindestens ' + SOLL.l_erzeugt_min + ')');
  if (LANG.entfernt < SOLL.l_entfernt_min) f.push('Fall leer: nur ' + LANG.entfernt + ' Wagen entfernt (Soll mindestens ' + SOLL.l_entfernt_min + ')');
  if (LANG.neu.length) f.push(LANG.neu.length + ' von ' + LANG.erzeugt + ' Wagen im Blick erschienen: ' + LANG.neu.slice(0, 4).join('; '));
  if (LANG.weg.length) f.push(LANG.weg.length + ' von ' + LANG.entfernt + ' Wagen im Blick verschwunden: ' + LANG.weg.slice(0, 4).join('; '));
  if (schl[1] > SOLL.l_unter_soll) f.push('Füllung: ' + schl[0] + ' im Mittel ' + schl[1].toFixed(1) + ' Autos unter dem Soll (Grenze ' + SOLL.l_unter_soll + ')');
  if (LANG.laenge) f.push(LANG.laenge + ' Wagen mit einer Länge, die nicht in der Tabelle des Tests steht');
  if (LANG.zaehler) f.push('Zähler der Blase (im Bild erzeugt/entfernt) ' + LANG.zaehler + ' statt 0');
  const t = LANG.laeufe + ' Läufe zu ' + SOLL.l_min + ' min: ' + LANG.erzeugt + ' Wagen erzeugt, ' + LANG.entfernt + ' entfernt (dazu ' + LANG.geparkt + ' eingeparkt, ' + LANG.rand + ' am Stadtrand hinaus); im Blick erschienen ' + LANG.neu.length + ', verschwunden ' + LANG.weg.length +
    '; größter Rückstand ' + schl[1].toFixed(1) + ' Autos unter dem Soll (' + schl[0] + '); Zusammenstöße ' + LANG.stoss;
  pruef(PRUEF[3], !f.length, f.length ? f.concat([t]) : [t]);
}

// ================= V5 Gleichlauf =================
{
  const lauf = () => { const T = welt(77, 14), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0, tempo: 0 }); const s = []; for (let i = 0; i < 6; i++) { for (let k = 0; k < 600; k++) { T.w.spieler.blick += 0.0035; T.w.schritt(); } s.push(T.w.pruefsumme()); } return { s: s.join(','), n: T.V.z.erzeugt }; };
  const a = lauf(), b = lauf(), f = [];
  if (a.s !== b.s) f.push('nicht wiederholbar: ' + a.s + ' ≠ ' + b.s); if (!a.n) f.push('Fall leer: keine Autos');
  pruef(PRUEF[4], !f.length, f.length ? f : ['Prüfsummen zweimal gleich (' + a.s.split(',').pop() + ', ' + a.n + ' Autos erzeugt)']);
}

// ---------- Ergebnis ----------
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
let gruen = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) gruen++; console.log('  ' + (ok ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' | ')); }
let gp = '';
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-verkehr-b1-mutationen.cjs'))) {
  const NUR = process.env.GEGENPROBEN_NUR ? new RegExp(process.env.GEGENPROBEN_NUR) : null, MU = require(path.join(ROOT, 'test/k3-verkehr-b1-mutationen.cjs')).filter(m => !NUR || NUR.test(m[0])), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b1-'));
  const kopie = (m) => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]), s = fs.readFileSync(p, 'utf8'); if (!s.includes(m[2])) return null; fs.writeFileSync(p, s.replace(m[2], m[3])); } return d; };
  const modus = ['--mutation'].concat(KURZ ? ['--kurz'] : []);
  const aus = d => { try { return cp.execFileSync('node', [__filename, '--kerne', d].concat(modus), { encoding: 'utf8', timeout: 3600000 }); } catch (e) { return (e.stdout || '') + ''; } };
  const o0 = aus(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
  console.log('Gegenproben (' + MU.length + '), unveränderter Kern im selben Modus: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER: der Vergleichslauf ist nicht grün'));
  // höchstens zwei Gegenproben zugleich (Anhang E 1; die Maschine hat zwei Kerne)
  const ausA = d => new Promise(res => cp.execFile('node', [__filename, '--kerne', d].concat(modus), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  let rot = 0; const gruenG = [], zeilen = new Array(MU.length);
  const eine = async (i) => { const m = MU[i], d = kopie(m);
    if (!d) { zeilen[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden (zählt nicht)'; gruenG.push(m[0]); return; }
    const o = await ausA(d), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : '';
    if (/LÄDT NICHT/.test(o) || !mm) { zeilen[i] = '  ✗ ' + m[0] + ' – verfälschter Kern lädt nicht oder bricht ab (zählt nicht)'; gruenG.push(m[0]); }
    else if (r) { rot++; zeilen[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { zeilen[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gruenG.push(m[0]); } };
  let naechste = 0; const arbeiter = async () => { while (naechste < MU.length) await eine(naechste++); };
  Promise.all([arbeiter(), arbeiter()]).then(() => {
    console.log(zeilen.join('\n'));
    const gp = ', Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gruenG.length ? ' (NICHT rot: ' + gruenG.join('; ') + ')' : '');
    if (rot !== MU.length || rot0 !== '') gruen = Math.min(gruen, PRUEF.length - 1);
    console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + gp);
    process.exit(gruen === PRUEF.length ? 0 : 1);
  });
} else {
  console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + gp);
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
