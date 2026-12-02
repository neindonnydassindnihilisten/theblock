// THE BLOCK – Prüfung „Wagentypen im Verkehr“ (Spur B, Paket B2; Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-wagentypen-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73); Ausgangswert: art/karte3/ausbau-b/b2-ausgangswert.txt.
// Jeder neue Wagen der Blase bekommt nach der Klasse ein Modell aus dem Katalog (daten/fahrzeuge.json): nach Häufigkeit, nur in seinen Zonen, zu seiner Tageszeit; Länge und Höchsttempo
// aus dem Katalog, Fahrstil aus dem Reisetempo der Klasse; lange Modelle nur auf großen Straßen; der feste Anteil „besonders“; das Parkverbot deckt das längste Modell.
// Sollwerte nur aus der eigenen Tabelle SOLL und dem Katalog selbst (F66); Daten des Kerns = Objekt D der Probe-Spieldatei (F58), jede Welt eigene Kopie (F71).
// Aufruf: node test/k3-wagentypen.cjs [--ohne-gegenproben] [--kurz] [--nur W1,W2]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), KURZ = A_.includes('--kurz');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['W1 Auswahl des Modells (Klasse, Zone, Tageszeit, Häufigkeit, Ausschluss, Länge)', 'W2 Langlauf: Modelle in der Stadt', 'W3 Lange Modelle, Ausparken, Platz beim Erzeugen',
  'W4 Tempo: Höchsttempo und Fahrstil', 'W5 Parkverbot deckt das längste Modell', 'W6 Gleichlauf und Daten der Probe'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log, erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Wagentypen im Verkehr B2 (test/k3-wagentypen.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
let K3, V3, WT;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); WT = require(path.join(DIR, 'wagentypen.js')); }
catch (e) { if (MUT) { console.log('ROT: LÄDT NICHT ' + e.message); process.exit(1); }
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – Kern fehlt oder lädt nicht (' + e.message.split('\n')[0] + ')'); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1); }

// ---------- Sollwerte (eigene Tabelle, F66) ----------
const KAT = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten/fahrzeuge.json'), 'utf8'));
const SOLL = {
  // Wer im Verkehr der Blase fahren darf (GTA 3: Polizei, Rettung, Banden, Missionen erscheinen nie von selbst; verkehr.md „Fahrzeugkatalog“): Häufigkeit über 0, ohne Fraktion,
  // nicht Einsatz oder Crew; nicht der Linienbus (fährt nach Fahrplan, Kern oepnv.js) und nicht der Gabelstapler („nur auf dem Hafengelände“, kein Verkehr)
  klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter', 'gross', 'taxi', 'zweirad', 'besonders'], aus_ids: ['linienbus', 'gabelstapler'],
  // Zonen der Modelle → Viertel der Karte (Wahl W15 in wahlen-b.md)
  zonen: { industrie: ['Stadthafen', 'Hafen West', 'Werk', 'Gewerbe am Güterbahnhof', 'Bahngelände'], hafen: ['Stadthafen', 'Hafen West'], werk: ['Werk'], bahnhof: ['Bahnhofsviertel'],
    meile: ['Hafenvorstadt mit der Meile'], platte: ['Platte West', 'Platte Ost'] },
  // Tageszeit (wie Karte 2, src/v2/verkehr2.js gelesen): nacht 20–6 Uhr, früh 6–8 Uhr, sonst tag; „tag“-Modelle fahren auch früh
  zeit: h => h >= 20 || h < 6 ? 'nacht' : h < 8 ? 'frueh' : 'tag',
  // lange Modelle: über 6 m nur auf Haupt-, Sammel- und Schnellstraßen (wie die Laster der Blase bisher); ausparkende Wagen höchstens 5,0 m (der Platz ist 4,3 m lang, Motor und Kern)
  lang_m: 6, park_max_m: 5.0, gross_kl: ['haupt', 'sammel', 'schnell'],
  // fester Anteil „besonders“ (Katalog besonders_anteil, GTA 3: 4 %); gemessen im Langlauf: 2–6 %
  besonders: KAT.besonders_anteil, besonders_band: [0.02, 0.06],
  // W1: Würfe je Fall; Anteil je Modell höchstens 3 Standardabweichungen + 1 Prozentpunkt neben dem Gewicht; jedes Modell mit 10 erwarteten Würfen kommt mindestens einmal
  // 4,5 Standardabweichungen: es sind rund 10 000 Vergleiche (Fälle × Modelle); bei 3 wären allein durch den Zufall rund 27 Ausreißer zu erwarten (gemessen am ersten Kern: 2 bei 3σ + 1 %)
  // Fassung 2 (Befunde 15, 16 des zweiten Prüfers B1e/B2): jede volle Stunde (die Grenzen der Tageszeit liegen bei 6, 8 und 20 Uhr), Längengrenzen nur zu zwei Uhrzeiten;
  // dazu Punkte auf den Spuren der ganzen Stadt (auch an Viertelgrenzen): Zone des Kerns = eigene Zone, und jedes Modell ist dort erlaubt
  w_wuerfe: KURZ ? 300 : 800, w_sigma: 4.5, w_zugabe: 0.01, w_min_erwartet: 10, stunden: Array.from({ length: 24 }, (_, h) => h), stunden_l: [3, 13], w_punkte: KURZ ? 300 : 1500,
  // W2: Langlauf an 6 Stellen × 3 Uhrzeiten × 5 min; mindestens 30 verschiedene Modelle (Karte 2: 48–54 in 84 Läufen zu 10 min – hier weniger Laufzeit)
  l_min: KURZ ? 2 : 5, l_stunden: [8, 14, 22], l_modelle_min: KURZ ? 20 : 30, l_erzeugt_min: KURZ ? 300 : 1000,
  // W4: Fahrstil = Wunschtempo × (1 + 0,5 × (Reisetempo der Klasse ÷ Reisetempo „normal“ − 1)); Reisetempo = Mitte von reise_kmh; Wunschtempo im Mittel 0,975 (0,85–1,10)
  stil: k => { const m = r => (r[0] + r[1]) / 2, R = KAT.reise_kmh; return 1 + 0.5 * (m(R[k] || R.normal) / m(R.normal) - 1); }, wunsch_mitte: 0.975, stil_tol: 0.035, w4_je: KURZ ? 30 : 80, vmax_tol: 0.01,
  // W5: längstes Modell der Blase; Parkverbot dafür auf großen Straßen (eigene Rechnung wie V13: Kasten in Schritten von 0,25 m; „zu streng“ gegen 5 cm Zugabe), höchstens 2 % der Plätze
  p_lkw: 7.5, p_schritt: 0.25, p_rand: 0.05, p_anteil_max: 0.02,
  sicht_nah: 60, sicht_fern: 240, kegel: 1.05, breite: l => l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75, park: [4.3, 1.75]
};
const ELIG = KAT.fahrzeuge.filter(f => f.haeufigkeit > 0 && !f.fraktion && SOLL.klassen.includes(f.klasse) && !SOLL.aus_ids.includes(f.id)), EL = new Map(ELIG.map(f => [f.id, f]));
const LMAX = Math.max(...ELIG.map(f => f.laenge_m));

// ---------- Daten: Objekt D der Probe-Spieldatei (F58) ----------
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-b.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), N0 = D0.k3v.netz, VIERTEL = D0.k3v.viertel;
// Typ-Daten des Kerns: aus der Probe (D.k3typ); fehlen sie (vor dem Bau), nimmt der Test den Katalog in der Form, die welt3.py schreiben soll – W6 prüft, dass die Probe sie trägt
const TYP = () => JSON.parse(JSON.stringify(D0.k3typ || { fahrzeuge: KAT.fahrzeuge, reise_kmh: KAT.reise_kmh, besonders_anteil: KAT.besonders_anteil, zonen: SOLL.zonen }));
const LG = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/lage.json'), 'utf8'));

// ---------- eigene Geometrie ----------
function innen(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const viertel_bei = (x, y) => { const v = VIERTEL.find(q => innen(q.p, x, y)); return v ? v.n : null; };
const zonen_bei = (x, y) => { const n = viertel_bei(x, y); return Object.keys(SOLL.zonen).filter(z => SOLL.zonen[z].includes(n)); };
const darf = (f, x, y, h) => (!f.zonen.length || f.zonen.some(z => zonen_bei(x, y).includes(z))) && (!f.zeit || f.zeit === SOLL.zeit(h) || (f.zeit === 'tag' && SOLL.zeit(h) === 'frueh'));
const LIN = new Map(); function linie(id) { let P = LIN.get(id); if (P) return P; if (id[0] === 'B') P = N0.boegen[+id.slice(1)].p; else { const [r, i] = id.slice(1).split('_').map(Number); P = N0.richtungen[r].spuren.find(s => s.i === i).p; } LIN.set(id, P); return P; }
function punkt(P, d) { if (d < 0) { const a = P[0], b = P[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: a[0] + (b[0] - a[0]) / l * d, y: a[1] + (b[1] - a[1]) / l * d }; }
  let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s + l >= d || i === P.length - 1) { const t = l > 1e-9 ? Math.min(1, (d - s) / l) : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }; } s += l; } return { x: P[0][0], y: P[0][1] }; }
const llen = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
function sicht(p, s, m = 0) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < SOLL.sicht_nah - m) return true; if (d > SOLL.sicht_fern - m) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < SOLL.kegel - m / d; }
// eigener Kasten eines neuen Wagens: Nase bei d, Heck l dahinter auf der Linie (vor ihrem Anfang gerade nach hinten); Umriss alle 0,5 m
const kasten = (seg, d, l) => { const P = linie(seg), n = punkt(P, d), h = punkt(P, d - l); return { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2, hb: SOLL.breite(l) / 2 }; };
function umriss(k) { const P = [], c = Math.cos(k.w), s = Math.sin(k.w), n = Math.max(1, Math.ceil(2 * k.hl / 0.5)); for (let i = 0; i <= n; i++) { const t = -k.hl + 2 * k.hl * i / n; for (const q of [-k.hb, k.hb]) P.push({ x: k.x + c * t - s * q, y: k.y + s * t + c * q }); } return P; }
function trifft(p, q) { const A = k => [[Math.cos(k.w), Math.sin(k.w)], [-Math.sin(k.w), Math.cos(k.w)]], pa = A(p), qa = A(q);
  for (const ax of [pa[0], pa[1], qa[0], qa[1]]) { const d = Math.abs((q.x - p.x) * ax[0] + (q.y - p.y) * ax[1]);
    const rp = p.hl * Math.abs(pa[0][0] * ax[0] + pa[0][1] * ax[1]) + p.hb * Math.abs(pa[1][0] * ax[0] + pa[1][1] * ax[1]), rq = q.hl * Math.abs(qa[0][0] * ax[0] + qa[0][1] * ax[1]) + q.hb * Math.abs(qa[1][0] * ax[0] + qa[1][1] * ax[1]);
    if (d > rp + rq - 0.15) return false; } return true; }
const kl_r = r => N0.richtungen[r].kl;
// Welt wie im Spiel (gesamt.js): Blase mit Typen, Verkehr, jeder zweite Platz belegt
function welt(saat, stunde, o = {}) {
  const N = o.netz || JSON.parse(JSON.stringify(N0)), w = new K3.Welt({ saat }); w.uhr.stelle(stunde); const si = o.sicht || sicht;
  const V = new V3.Verkehr(N, { sichtbar: p => si(p, w.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const typen = o.ohne ? null : new WT.Wagentypen(TYP(), { viertel: D0.k3v.viertel });
  const B = new V3.Blase(V, { beleg: D0.k3v.beleg, viertel: D0.k3v.viertel, sichtbar: (p, s) => si(p, s), faktor: o.faktor ?? 1, typen });
  w.melde_an('blase', 'stadt', B); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, w.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
  return { w, V, B, typen };
}
const ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
const STELLEN = [['Bahnhof', ORT('Bahnhof')], ['Markt (Altstadt)', ORT('Markt')], ['Platte Ost, Endstelle', ORT('Endstelle')], ['Meile', ORT('Meile')], ['Nordvorstadt', [1062, 642]], ['Gewerbe', [1880, 1160]]];

// ================= W1 Auswahl =================
if (will('W1')) {
  const f = [], t = [], T = new WT.Wagentypen(TYP(), { viertel: D0.k3v.viertel }), Z = new K3.Zufall(4711);
  // je Viertel ein Punkt im Inneren (Mitte der Ecken, sonst die erste Ecke etwas nach innen)
  const orte = VIERTEL.map(v => { let x = 0, y = 0; for (const q of v.p) { x += q[0]; y += q[1]; } x /= v.p.length; y /= v.p.length; if (!innen(v.p, x, y)) { x = (v.p[0][0] * 3 + x) / 4; y = (v.p[0][1] * 3 + y) / 4; } return [v.n, x, y]; }).filter(o => innen(VIERTEL.find(v => v.n === o[0]).p, o[1], o[2]));
  if (orte.length < 12) f.push('Fall leer: nur ' + orte.length + ' Viertel mit Punkt im Inneren');
  let faelle = 0, wuerfe = 0, falsch = 0, ab = 0, fehlt = 0, ersatz = 0; const bsp = [], gesehen = new Set();
  for (const [vn, x, y] of orte) for (const h of SOLL.stunden) for (const kl of SOLL.klassen) for (const ml of SOLL.stunden_l.includes(h) ? [Infinity, SOLL.lang_m, SOLL.park_max_m] : [Infinity]) {
    const uhr = { stunde: h, werktag: true, fenster: Math.floor(h / 2) };
    let erlaubt = ELIG.filter(m => m.klasse === kl && darf(m, x, y, h) && m.laenge_m <= ml), weg = 'klasse';
    if (!erlaubt.length) { erlaubt = ELIG.filter(m => m.klasse === 'normal' && darf(m, x, y, h) && m.laenge_m <= ml); weg = 'normal'; ersatz++; }
    const sum = erlaubt.reduce((s, m) => s + m.haeufigkeit, 0), n = ml === Infinity ? SOLL.w_wuerfe : Math.round(SOLL.w_wuerfe / 4), zahl = new Map();
    for (let i = 0; i < n; i++) { const m = T.waehle(kl, x, y, uhr, Z, { max_l: ml }); wuerfe++;
      if (!m || !EL.has(m.id) || !erlaubt.some(e => e.id === m.id)) { falsch++; if (bsp.length < 5) bsp.push(vn + ' ' + h + ' Uhr ' + kl + (ml < Infinity ? ' bis ' + ml + ' m' : '') + ': ' + (m ? m.id : 'nichts')); continue; }
      gesehen.add(m.id); zahl.set(m.id, (zahl.get(m.id) || 0) + 1);
      if (Math.abs(m.laenge - EL.get(m.id).laenge_m) > 1e-9 || Math.abs(m.vmax - EL.get(m.id).vmax_kmh / 3.6) > 1e-6) { falsch++; if (bsp.length < 5) bsp.push(m.id + ': Länge oder Höchsttempo nicht aus dem Katalog'); } }
    for (const m of erlaubt) { const p = m.haeufigkeit / sum, ist = (zahl.get(m.id) || 0) / n, sig = Math.sqrt(p * (1 - p) / n);
      if (Math.abs(ist - p) > SOLL.w_sigma * sig + SOLL.w_zugabe) { ab++; if (bsp.length < 5) bsp.push(vn + ' ' + h + ' Uhr ' + kl + ': ' + m.id + ' ' + (100 * ist).toFixed(1) + ' % statt ' + (100 * p).toFixed(1) + ' %'); }
      if (p * n >= SOLL.w_min_erwartet && !zahl.get(m.id)) fehlt++; }
    faelle++; }
  // Punkte auf Spuren der ganzen Stadt (fester Zufall): Zone des Kerns gegen die eigene; je Punkt Würfe der Klassen mit Zonen-Modellen
  let pz = 0, zfalsch = 0, mfalsch = 0; const zbsp = []; { const SP = N0.richtungen.flatMap(r => r.spuren.map(s => s.p)), ZP = new K3.Zufall(77);
    for (let i = 0; i < SOLL.w_punkte; i++) { const P = SP[ZP.ganz(SP.length)], q = punkt(P, ZP.zahl() * llen(P)), eig = zonen_bei(q.x, q.y), kern = T.zonen(q.x, q.y); pz++;
      if (JSON.stringify([...eig].sort()) !== JSON.stringify([...kern].sort())) { zfalsch++; if (zbsp.length < 3) zbsp.push('(' + q.x.toFixed(0) + ', ' + q.y.toFixed(0) + '): Kern ' + kern.join('/') + ' statt ' + eig.join('/')); }
      for (const kl of ['gross', 'chef', 'besonders']) for (const h of [2, 13]) { const m = T.waehle(kl, q.x, q.y, { stunde: h, werktag: true, fenster: h >> 1 }, Z, {}); if (m && (!EL.get(m.id) || !darf(EL.get(m.id), q.x, q.y, h))) { mfalsch++;   /* AUSBAU-B Lauf 15: ein Modell, das die eigene Liste nicht kennt (ausgeschlossen, z. B. Linienbus), ist nicht erlaubt – vorher brach der Test ab (Gegenprobe T08 „lädt nicht“) */ if (zbsp.length < 5) zbsp.push(m.id + ' bei (' + q.x.toFixed(0) + ', ' + q.y.toFixed(0) + ') ' + h + ' Uhr'); } } } }
  if (zfalsch || mfalsch) f.push('an ' + zfalsch + ' von ' + pz + ' Punkten der Spuren rechnet der Kern eine andere Zone, ' + mfalsch + ' Modelle dort nicht erlaubt – z. B. ' + zbsp.join('; '));
  t.push('Punkte auf Spuren: ' + pz + ', Zone falsch ' + zfalsch + ', Modell falsch ' + mfalsch);
  const nie = ELIG.filter(m => !gesehen.has(m.id)).map(m => m.id);
  if (faelle < 100) f.push('Fall leer: nur ' + faelle + ' Fälle');
  if (falsch) f.push(falsch + ' von ' + wuerfe + ' Würfen mit einem Modell, das dort, dann, in der Klasse oder Länge nicht erlaubt ist (oder falschen Werten) – z. B. ' + bsp.join('; '));
  if (ab) f.push(ab + ' Modelle mit einem Anteil weit neben ihrer Häufigkeit – z. B. ' + bsp.join('; ')); if (fehlt) f.push(fehlt + ' Modelle nie gewürfelt, obwohl mindestens ' + SOLL.w_min_erwartet + ' Würfe zu erwarten waren');
  if (nie.length) f.push('nie gewürfelt: ' + nie.join(', '));
  for (const id of SOLL.aus_ids.concat(KAT.fahrzeuge.filter(m => m.fraktion || ['einsatz', 'crew'].includes(m.klasse) || !m.haeufigkeit).map(m => m.id))) if (gesehen.has(id)) f.push('ausgeschlossenes Modell gewürfelt: ' + id);
  t.push(faelle + ' Fälle (' + orte.length + ' Viertel × ' + SOLL.stunden.length + ' Uhrzeiten × ' + SOLL.klassen.length + ' Klassen, Längengrenzen um ' + SOLL.stunden_l.join(' und ') + ' Uhr), ' + wuerfe + ' Würfe: nicht erlaubt ' + falsch + ', Anteil daneben ' + ab + ', nie gewürfelt ' + fehlt + ', Ersatz „normal“ in ' + ersatz + ' Fällen; ' + gesehen.size + ' von ' + ELIG.length + ' Modellen gesehen');
  pruef(P_('W1'), !f.length, f.length ? f.concat(t) : t);
}

// ================= W2 / W3 Langlauf =================
const LANG = { klein: [], heck: [], parkziel: [], erzeugt: 0, modelle: new Map(), klassen: {}, falsch: [], laenge: [], ort: [], zeit: [], lang_wohn: [], ziel_wohn: [], park_lang: [], ausgeparkt: 0, im_blick: [], stoss: 0, zaehler: 0, besonders: 0, ohne: 0, lang: 0, laeufe: 0, platz: [] };
function langlauf(x, y, h, saat) {
  const T = welt(saat, h), sp = T.w.spieler; Object.assign(sp, { x, y, blick: 0, tempo: 0 }); const bekannt = new Set();
  const PR = new Map(); for (const p of T.V.N.parken) (PR.get(p.richtung) || PR.set(p.richtung, []).get(p.richtung)).push(p);
  for (let m = 0; m < SOLL.l_min * 60 * 30; m++) {
    sp.blick = (m / 30) * 2 * Math.PI / 60; const vorher = new Set(T.V.N.parken.filter(p => T.V.belegt.get(p.id) === 'fest').map(p => p.id));
    T.w.schritt();
    // Fassung 2 (Befund 7): lange Wagen auch während der Fahrt nur auf großen Straßen (Spur oder Bogen in eine große Straße)
    if (m % 15 === 0) for (const a of T.V.autos) if (!a.typ && a.l > SOLL.lang_m) { const sg = T.V.seg.get(a.seg), r = sg.art === 'spur' ? sg.r : sg.b.nach[0]; if (!SOLL.gross_kl.includes(kl_r(r)) && LANG.klein.length < 50) LANG.klein.push(a.modell + ' auf ' + a.seg + ' (' + kl_r(r) + ')'); }
    for (const a of T.V.autos) { if (bekannt.has(a.nr)) continue; bekannt.add(a.nr); if (a.typ) continue; LANG.erzeugt++;
      const id = a.modell, M = EL.get(id), wo = id + ' (' + a.klasse + ') ' + (viertel_bei(...Object.values(punkt(linie(a.seg), a.d))) || '–') + ' ' + h + ' Uhr';
      if (!id) { LANG.ohne++; continue; }
      LANG.modelle.set(id, (LANG.modelle.get(id) || 0) + 1); LANG.klassen[a.klasse] = (LANG.klassen[a.klasse] || 0) + 1; if (a.klasse === 'besonders') LANG.besonders++;
      if (!M || M.klasse !== a.klasse) { LANG.falsch.push(wo); continue; }
      if (Math.abs(a.l - M.laenge_m) > 1e-9) LANG.laenge.push(wo + ': ' + a.l + ' m statt ' + M.laenge_m);
      const q = punkt(linie(a.seg), a.d), r = +a.seg.slice(1).split('_')[0];
      if (!darf(M, q.x, q.y, T.w.uhr.stunde)) LANG.ort.push(wo);
      // Fassung 2 (Befunde 9, 10): das Heck liegt beim Entstehen auf der Spur (nicht davor im Knoten); wer länger als ein Platz ist, hat kein Parkziel
      if (a.seg[0] === 'S' && a.d < a.l - 1e-6) LANG.heck.push(wo + ': Nase bei ' + a.d.toFixed(1) + ' m, Länge ' + a.l);
      if (a.l > SOLL.park_max_m && a.parkziel) LANG.parkziel.push(wo);
      if (a.l > SOLL.lang_m) { LANG.lang++; if (!SOLL.gross_kl.includes(kl_r(r))) LANG.lang_wohn.push(wo + ' auf ' + kl_r(r)); if (a.ziel !== null && !SOLL.gross_kl.includes(kl_r(a.ziel))) LANG.ziel_wohn.push(wo + ', Ziel ' + kl_r(a.ziel)); }
      // ausgeparkt: an einem Platz seiner Richtung, der eben noch belegt war
      const p = a.seg[0] === 'S' && a.v < 1.5 ? (PR.get(r) || []).find(z => Math.abs(z.s - a.d) < 0.5 && vorher.has(z.id) && !T.V.belegt.has(z.id)) : null;
      if (p) { LANG.ausgeparkt++; if (a.l > SOLL.park_max_m) LANG.park_lang.push(wo + ': ' + a.l + ' m'); }
      // ganz außer Sicht entstanden? (eigener Kasten mit der Länge des Modells aus dem Katalog)
      if (umriss(kasten(a.seg, a.d, M.laenge_m)).some(z => sicht(z, sp, 0.02))) LANG.im_blick.push(wo);
      // Platz beim Erzeugen: kein anderer Wagen auf derselben Linie im eigenen Kasten
      for (const b of T.V.seg.get(a.seg).autos) if (b !== a && b.d <= a.d && b.d > a.d - a.l - 0.5) { LANG.platz.push(wo + ' über Wagen ' + b.nr); break; }
    }
  }
  LANG.laeufe++; LANG.stoss += T.V.z.zusammenstoss + (T.V.z.streift_geparkt || 0); LANG.zaehler += T.B.z.im_bild_erzeugt + T.B.z.im_bild_entfernt + T.V.z.im_bild_entfernt;
}
if (will('W2') || will('W3')) {
  for (const [, [x, y]] of STELLEN) for (const h of SOLL.l_stunden) langlauf(x, y, h, 1);
  if (KURZ) langlauf(1880, 1160, 7, 2);
  else { langlauf(1880, 1160, 7, 2); langlauf(ORT('Meile')[0], ORT('Meile')[1], 23, 2); }
}
if (will('W2')) {
  const f = [], n = LANG.erzeugt, kl = Object.entries(LANG.klassen).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (100 * v / n).toFixed(0) + ' %').join(', ');
  if (n < SOLL.l_erzeugt_min) f.push('Fall leer: nur ' + n + ' Wagen erzeugt');
  if (LANG.ohne) f.push(LANG.ohne + ' Wagen der Blase ohne Modell');
  if (LANG.modelle.size < SOLL.l_modelle_min) f.push('nur ' + LANG.modelle.size + ' verschiedene Modelle unterwegs (Soll mindestens ' + SOLL.l_modelle_min + ')');
  if (LANG.falsch.length) f.push(LANG.falsch.length + ' Wagen mit einem Modell, das nicht zur Blase oder nicht zur Klasse gehört – z. B. ' + LANG.falsch.slice(0, 3).join('; '));
  if (LANG.laenge.length) f.push(LANG.laenge.length + ' Wagen mit falscher Länge – z. B. ' + LANG.laenge.slice(0, 3).join('; '));
  if (LANG.ort.length) f.push(LANG.ort.length + ' Wagen außerhalb ihrer Zone oder Tageszeit entstanden – z. B. ' + LANG.ort.slice(0, 3).join('; '));
  const b = LANG.besonders / Math.max(1, n); if (b < SOLL.besonders_band[0] || b > SOLL.besonders_band[1]) f.push('Anteil „besonders“ ' + (100 * b).toFixed(1) + ' % (Soll ' + SOLL.besonders_band.map(x => 100 * x).join('–') + ' %)');
  if (LANG.im_blick.length) f.push(LANG.im_blick.length + ' Wagen mit einem Teil im Blick entstanden (Länge des Modells) – z. B. ' + LANG.im_blick.slice(0, 3).join('; '));
  if (LANG.stoss) f.push(LANG.stoss + ' Zusammenstöße oder Streifer'); if (LANG.zaehler) f.push('Zähler im Bild erzeugt/entfernt ' + LANG.zaehler);
  pruef(P_('W2'), !f.length, f.concat([LANG.laeufe + ' Läufe zu ' + SOLL.l_min + ' min: ' + n + ' Wagen, ' + LANG.modelle.size + ' Modelle; Klassen ' + kl + '; besonders ' + (100 * b).toFixed(1) + ' %; außerhalb Zone/Zeit ' + LANG.ort.length + ', im Blick ' + LANG.im_blick.length + ', Zusammenstöße ' + LANG.stoss]));
}
if (will('W3')) {
  const f = [];
  if (!LANG.lang) f.push('Fall leer: kein langes Modell erzeugt'); if (LANG.ausgeparkt < 20) f.push('Fall leer: nur ' + LANG.ausgeparkt + ' ausgeparkt');
  if (LANG.lang_wohn.length) f.push(LANG.lang_wohn.length + ' lange Wagen auf kleinen Straßen entstanden – z. B. ' + LANG.lang_wohn.slice(0, 3).join('; '));
  if (LANG.ziel_wohn.length) f.push(LANG.ziel_wohn.length + ' lange Wagen mit Ziel in einer kleinen Straße – z. B. ' + LANG.ziel_wohn.slice(0, 3).join('; '));
  if (LANG.park_lang.length) f.push(LANG.park_lang.length + ' ausparkende Wagen länger als ' + SOLL.park_max_m + ' m – z. B. ' + LANG.park_lang.slice(0, 3).join('; '));
  if (LANG.platz.length) f.push(LANG.platz.length + ' Wagen mit dem Heck über einem anderen entstanden – z. B. ' + LANG.platz.slice(0, 3).join('; '));
  if (LANG.klein.length) f.push(LANG.klein.length + ' Mal ein langer Wagen auf einer kleinen Straße unterwegs – z. B. ' + LANG.klein.slice(0, 3).join('; '));
  if (LANG.heck.length) f.push(LANG.heck.length + ' Wagen mit dem Heck vor dem Anfang ihrer Spur entstanden – z. B. ' + LANG.heck.slice(0, 3).join('; '));
  if (LANG.parkziel.length) f.push(LANG.parkziel.length + ' Wagen über ' + SOLL.park_max_m + ' m mit Parkziel – z. B. ' + LANG.parkziel.slice(0, 3).join('; '));
  // ohne Ziel an jeder großen Spur, die eine Ausfahrt in eine kleine und eine in eine große Straße hat: der 12-m-Wagen nimmt die große (Befund 7: vorher 22 von 60 in kleine)
  { const T2 = welt(13, 12, { faktor: 0, sicht: () => true }), V2 = T2.V; let n = 0, klein = 0; const kb = [];
    for (const sg of V2.seg.values()) { if (sg.art !== 'spur' || !SOLL.gross_kl.includes(kl_r(sg.r)) || sg.L.l < 45) continue; const ks = sg.raus.map(j => SOLL.gross_kl.includes(kl_r(V2.N.boegen[j].nach[0])));
      if (!ks.includes(true) || !ks.includes(false)) continue; if (KURZ && n >= 20) break;
      for (const a of [...V2.autos]) V2.entferne(a); const a = V2.neu(sg.id, sg.L.l - 35, Object.assign({ v: 5 }, T2.typen.optionen(T2.typen.modell('sattelzug')))); if (!a) continue; a.weg = []; a.ziel = null; n++;
      for (let i = 0; i < 40 * 30 && V2.autos.includes(a) && a.seg === sg.id; i++) T2.w.schritt(); for (let i = 0; i < 20 * 30 && V2.autos.includes(a) && a.seg[0] === 'B'; i++) T2.w.schritt();
      if (V2.autos.includes(a) && a.seg[0] === 'S') { const r = V2.seg.get(a.seg).r; if (!SOLL.gross_kl.includes(kl_r(r))) { klein++; if (kb.length < 3) kb.push(sg.id + '→' + a.seg + ' (' + kl_r(r) + ')'); } } }
    if (n < (KURZ ? 10 : 30)) f.push('Fall leer: nur ' + n + ' Spuren mit großer und kleiner Ausfahrt'); if (klein) f.push(klein + ' von ' + n + ' langen Wagen ohne Ziel bogen in eine kleine Straße ein – z. B. ' + kb.join('; '));
    LANG.ohne_ziel = n + ' ohne Ziel, in kleine ' + klein; }
  // platzFrei mit Länge: auf einer geraden Spur steht ein Wagen; ein 12-m-Wagen darf nicht so entstehen, dass sein Heck ihn berührt, ein kurzer davor schon
  const T = welt(9, 12, { faktor: 0, sicht: () => true }), S = T.V.N.richtungen.find(r => ['haupt', 'sammel'].includes(r.kl) && !r.einspurig && r.spuren[0].l > 120), sid = S ? 'S' + S.id + '_' + S.spuren[0].i : null;
  if (!sid) f.push('Fall leer: keine lange Hauptstraße'); else { const b = T.V.neu(sid, 40, { v: 0, klasse: 'normal' });
    const lang = T.V.platzFrei(sid, 40 + 12 + 4, 0, 12), kurz = T.V.platzFrei(sid, 40 + 12 + 4, 0, 4.5); T.V.entferne(b);
    if (lang) f.push('platzFrei: ein 12-m-Wagen darf 16 m vor einem stehenden entstehen (Heck 4 m vor dessen Nase)'); if (!kurz) f.push('platzFrei: ein 4,5-m-Wagen darf 16 m vor einem stehenden nicht entstehen (zu streng)');
    // AUSBAU-B Anfang (Lauf 15, 30.11.2026; Gegenprobe T20 blieb seit B2 grün: die Szene oben fängt schon die 9-m-Freiheit an Mitte und Heck (B2) – der Abstand vor dem Heck nach dem Tempo
    // des Hinteren (8 m + 2,5 s × Tempounterschied, verkehr.js platzFrei) war nicht eigens geprüft). Hinter der Stelle fährt ein Wagen mit 10 m/s: Abstand nach dem Heck 8 + 25 = 33 m.
    // Heck 28 m vor seiner Nase: ein 12-m-Wagen darf so nicht entstehen; ein 4,5-m-Wagen mit der Nase an derselben Stelle (Heck 35,5 m davor) schon.
    const c = T.V.neu(sid, 40, { v: 10, klasse: 'normal' }), lang2 = T.V.platzFrei(sid, 40 + 28 + 12, 0, 12), kurz2 = T.V.platzFrei(sid, 40 + 28 + 12, 0, 4.5); T.V.entferne(c);
    if (lang2) f.push('platzFrei: ein 12-m-Wagen darf mit dem Heck 28 m vor einem Wagen mit 10 m/s entstehen (Soll 33 m)'); if (!kurz2) f.push('platzFrei: ein 4,5-m-Wagen darf mit dem Heck 35,5 m vor einem Wagen mit 10 m/s nicht entstehen (zu streng)');
    // AUSBAU-B Ende
  }
  pruef(P_('W3'), !f.length, f.length ? f : [LANG.lang + ' lange Wagen (alle auf großen Straßen, Ziele groß, auch unterwegs), ' + LANG.ausgeparkt + ' ausgeparkt (alle bis ' + SOLL.park_max_m + ' m), Platz beim Erzeugen frei, Heck auf der Spur; ' + LANG.ohne_ziel]);
}

// ================= W4 Tempo =================
// Prüfnetz: 40 gerade Straßen zu 2 km (Tempo 50 km/h, ohne Knoten dazwischen). Je Klasse 40 Wagen zugleich, einer je Straße, Modelle der Klasse reihum (nur solche, deren Höchsttempo
// über dem 1,3-fachen Straßentempo liegt – sonst begrenzt das Höchsttempo); gemessen bei 1 500 m. Dazu jedes Modell einmal: nie schneller als sein Höchsttempo; das langsamste erreicht es.
if (will('W4')) {
  const f = [], t = [], PN = require(path.join(ROOT, 'test/k3-pruefnetz.cjs')), R = 40, v0 = 13.89;
  const N = PN.netz({ knoten: [{ art: 'rand' }], richtungen: Array.from({ length: R }, (_, i) => ({ nach: 0, kl: 'haupt', tempo: v0, spuren: [PN.gerade([0, i * 20], [2000, i * 20])] })), boegen: [] });
  const T = welt(11, 12, { faktor: 0, netz: N, sicht: () => true }), V = T.V, ueber = [], je = {};
  const fahre = liste => { const A = liste.map((m, i) => { const a = V.neu('S' + i + '_0', 5, Object.assign({ v: 0 }, T.typen.optionen(T.typen.modell(m.id)))); a.weg = []; a.ziel = null; return [a, m, 0, null]; });
    for (let s = 0; s < 200 * 30 && A.some(x => x[3] === null); s++) { T.w.schritt(); for (const x of A) { if (!V.autos.includes(x[0])) { if (x[3] === null) x[3] = NaN; continue; } x[2] = Math.max(x[2], x[0].v); if (x[3] === null && x[0].d >= 1500) x[3] = x[0].v; } }
    for (const [a, m, vm] of A) { if (vm > m.vmax_kmh / 3.6 + SOLL.vmax_tol) ueber.push(m.id + ' ' + (vm * 3.6).toFixed(1) + ' km/h (Höchsttempo ' + m.vmax_kmh + ')'); if (V.autos.includes(a)) V.entferne(a); } return A; };
  for (const k of SOLL.klassen) { const M = ELIG.filter(m => m.klasse === k && m.vmax_kmh / 3.6 >= 1.3 * v0); if (!M.length) { f.push('Fall leer: Klasse ' + k + ' ohne schnelles Modell'); continue; }
    const A = fahre(Array.from({ length: R }, (_, i) => M[i % M.length])).concat(fahre(Array.from({ length: R }, (_, i) => M[(i + 1) % M.length]))), q = A.map(x => x[3] / v0).filter(Number.isFinite);
    if (q.length < R / 2) { f.push('Fall leer: Klasse ' + k + ' nur ' + q.length + ' Wagen bei 1 500 m'); continue; }
    const ist = q.reduce((s, x) => s + x, 0) / q.length, soll = SOLL.wunsch_mitte * SOLL.stil(k); je[k] = ist;
    // Fassung 2 (Befund 14): jeder einzelne Wagen liegt im Band 0,85–1,10 × Fahrstil (Wunschtempo gleich verteilt); eine andere Dämpfung schiebt Wagen heraus
    const aus_ = q.filter(x => x < 0.85 * SOLL.stil(k) - 0.005 || x > 1.10 * SOLL.stil(k) + 0.005); if (aus_.length) f.push('Klasse ' + k + ': ' + aus_.length + ' von ' + q.length + ' Wagen außerhalb 0,85–1,10 × ' + SOLL.stil(k).toFixed(3) + ' (z. B. ' + aus_[0].toFixed(3) + ')');
    if (Math.abs(ist - soll) > SOLL.stil_tol) f.push('Klasse ' + k + ': im Mittel ' + ist.toFixed(3) + ' × Straßentempo statt ' + soll.toFixed(3)); t.push(k + ' ' + ist.toFixed(3) + ' (Soll ' + soll.toFixed(3) + ')'); }
  // jedes Modell einmal (40 je Lauf)
  for (let i = 0; i < ELIG.length; i += R) { const A = fahre(ELIG.slice(i, i + R));
    for (const [, m, , v] of A) if (m.vmax_kmh / 3.6 < v0 * 0.85 && Number.isFinite(v) && Math.abs(v - m.vmax_kmh / 3.6) > 0.3) f.push(m.id + ': bei 1 500 m ' + (v * 3.6).toFixed(1) + ' km/h statt seines Höchsttempos ' + m.vmax_kmh + ' km/h'); }
  if (ueber.length) f.push(ueber.length + ' Wagen schneller als ihr Höchsttempo – z. B. ' + ueber.slice(0, 3).join('; '));
  if (je.chef !== undefined && je.arm !== undefined && !(je.chef > je.normal && je.normal > je.arm)) f.push('Reihenfolge Chef > normal > arm stimmt nicht');
  pruef(P_('W4'), !f.length, f.length ? f.concat([t.join(', ')]) : [t.join(', ') + '; langsame Modelle fahren ihr Höchsttempo, keiner schneller']);
}

// ================= W5 Parkverbot für das längste Modell =================
if (will('W5')) {
  const f = [], V = new V3.Verkehr(JSON.parse(JSON.stringify(N0)), {}), PG = new Map();
  for (const p of N0.parken) { const k = Math.floor(p.x / 16) + ',' + Math.floor(p.y / 16); (PG.get(k) || PG.set(k, []).get(k)).push(p); }
  const nah = (x, y) => { const r = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const p of PG.get((Math.floor(x / 16) + dx) + ',' + (Math.floor(y / 16) + dy)) || []) r.push(p); return r; };
  const kp = p => ({ x: p.x, y: p.y, w: p.a, hl: SOLL.park[0] / 2, hb: SOLL.park[1] / 2 });
  // Kasten der Länge l in Schritten über jede Spur und jeden Bogen, deren Straßen ok sind; Weg über einen Bogen: Zufahrt → Bogen → Ausfahrt
  const streift = (l, ok, rand) => { const R = new Set(); const sieh = (n, h) => { const k = { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2 + rand, hb: SOLL.breite(l) / 2 + rand };
      for (const p of nah(k.x, k.y)) if (!R.has(p.id) && Math.abs(p.x - k.x) < l && Math.abs(p.y - k.y) < l && trifft(k, kp(p))) R.add(p.id); };
    for (const r of N0.richtungen) { if (!ok(r.kl)) continue; for (const s of r.spuren) { const P = s.p, L = llen(P); for (let d = l; d <= L; d += SOLL.p_schritt) sieh(punkt(P, d), punkt(P, d - l)); } }
    for (const b of N0.boegen) { if (!ok(kl_r(b.von[0])) || !ok(kl_r(b.nach[0]))) continue; const Z = linie('S' + b.von[0] + '_' + b.von[1]), A = linie('S' + b.nach[0] + '_' + b.nach[1]), LZ = llen(Z), LB = llen(b.p), LA = llen(A);
      const pos = s => s < 0 ? punkt(Z, Math.max(0, LZ + s)) : s <= LB ? punkt(b.p, s) : punkt(A, Math.min(LA, s - LB)); for (let s = 0; s <= LB + l; s += SOLL.p_schritt) sieh(pos(s), pos(s - l)); }
    return R; };
  const alle = () => true, gross = k => SOLL.gross_kl.includes(k);
  const R0 = new Set([...streift(SOLL.p_lkw, alle, 0), ...streift(LMAX, gross, 0)]), R1 = new Set([...streift(SOLL.p_lkw, alle, SOLL.p_rand), ...streift(LMAX, gross, SOLL.p_rand)]);
  const K = V.parkverbot(), fehlt = [...R0].filter(id => !K.has(id)), zuviel = [...K].filter(id => !R1.has(id));
  if (fehlt.length) f.push(fehlt.length + ' von ' + R0.size + ' Plätzen, die ein ' + SOLL.p_lkw + '-m-Lkw oder das längste Modell (' + LMAX + ' m) auf großen Straßen überstreicht, sind nicht gesperrt – z. B. ' + fehlt.slice(0, 4).join(', '));
  if (zuviel.length) f.push(zuviel.length + ' gesperrte Plätze überstreicht auch mit ' + SOLL.p_rand + ' m Zugabe keiner (zu streng) – z. B. ' + zuviel.slice(0, 4).join(', '));
  if (K.size > SOLL.p_anteil_max * N0.parken.length) f.push(K.size + ' Plätze gesperrt (Soll höchstens ' + (100 * SOLL.p_anteil_max) + ' %)');
  // kein Modell der Blase ist länger, als das Verbot rechnet: der Kern nennt seine Länge, die Prüfung vergleicht mit dem Katalog
  if (V3.LAENGSTE === undefined || V3.LAENGSTE < LMAX) f.push('Kern rechnet das Parkverbot für ' + V3.LAENGSTE + ' m, das längste Modell der Blase ist ' + LMAX + ' m');
  pruef(P_('W5'), !f.length, f.concat(['eigene Rechnung: ' + R0.size + ' Plätze überstrichen (' + SOLL.p_lkw + ' m überall, ' + LMAX + ' m auf großen Straßen; mit Zugabe ' + R1.size + '), Kern sperrt ' + K.size + ' (fehlt ' + fehlt.length + ', zu streng ' + zuviel.length + ')']));
}

// ================= W6 Gleichlauf und Daten der Probe =================
if (will('W6')) {
  const f = [], lauf = () => { const T = welt(31, 14), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0 }); for (let i = 0; i < 1800; i++) T.w.schritt(); return T.V.autos.map(a => a.nr + ':' + a.modell + ':' + a.d.toFixed(3)).join(','); };
  const a = lauf(), b = lauf(); if (a !== b) f.push('zwei Läufe verschieden'); if (!a.length) f.push('Fall leer: keine Autos');
  if (!D0.k3typ) f.push('Probe-Spieldatei ohne D.k3typ (Daten der Wagentypen)');
  else { for (const m of ELIG) { const q = D0.k3typ.fahrzeuge.find(x => x.id === m.id); if (!q || q.laenge_m !== m.laenge_m || q.haeufigkeit !== m.haeufigkeit || q.vmax_kmh !== m.vmax_kmh || JSON.stringify(q.zonen) !== JSON.stringify(m.zonen) || q.zeit !== m.zeit || q.klasse !== m.klasse) { f.push('D.k3typ weicht vom Katalog ab: ' + m.id); break; } }
    if (JSON.stringify(D0.k3typ.zonen) !== JSON.stringify(SOLL.zonen)) f.push('D.k3typ.zonen weicht von der Wahl W15 ab'); }
  // ohne Typen fährt die Blase wie vorher: kein Wagen hat ein Modell, alle Längen aus der Klasse
  { const T = welt(31, 14, { ohne: true }), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0 }); for (let i = 0; i < 600; i++) T.w.schritt(); if (T.V.autos.some(a => a.modell)) f.push('ohne Typen tragen Wagen ein Modell'); }
  pruef(P_('W6'), !f.length, f.length ? f : ['zwei Läufe gleich (' + a.split(',').length + ' Autos), Probe trägt die Daten der Wagentypen']);
}

// ---------- Ergebnis ----------
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
let gruen = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) gruen++; console.log('  ' + (ok ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' | ')); }
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-wagentypen-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-wagentypen-mutationen.cjs')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b2-'));
  const kopie = m => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]); for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const modus = ['--mutation'].concat(KURZ ? ['--kurz'] : []);
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d].concat(modus, nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  (async () => {
    const o0 = await ausA(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
    console.log('Gegenproben (' + MU.length + '), unveränderter Kern im selben Modus: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER'));
    let rot = 0; const gr = [], z = new Array(MU.length); let i0 = 0;
    const arbeiter = async () => { while (i0 < MU.length) { const i = i0++, m = MU[i], d = kopie(m); if (!d) { z[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden'; gr.push(m[0]); continue; }
      const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : ''; if (!mm || /LÄDT NICHT/.test(o)) { z[i] = '  ✗ ' + m[0] + ' – lädt nicht'; gr.push(m[0]); } else if (r) { rot++; z[i] = '  ✔ ' + m[0] + ' – rot: ' + r; } else { z[i] = '  ✗ ' + m[0] + ' – bleibt grün'; gr.push(m[0]); } } };
    await Promise.all([arbeiter(), arbeiter()]); console.log(z.join('\n'));
    if (rot !== MU.length || rot0 !== '') gruen = Math.min(gruen, PRUEF.length - 1);
    console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (gr.length ? ' (NICHT rot: ' + gr.join('; ') + ')' : '')); process.exit(gruen === PRUEF.length ? 0 : 1);
  })();
} else { console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + (NUR ? ' (Teil-Lauf, ohne Gegenproben)' : '')); process.exit(gruen === PRUEF.length ? 0 : 1); }
