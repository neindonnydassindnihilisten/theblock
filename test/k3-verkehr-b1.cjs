// THE BLOCK – Prüfung „Befunde Verkehr“ (Spur B, Paket B1; Fassung 2, Ausbau-Lauf B 2, 27.11.2026, Auftrag 2026-11-27-2049-ausbau-b; Bauzettel docs/plan/bauzettel-verkehr-ab.md).
// Fassung 1 (Lauf 1, V1–V5) vor der Änderung an src/k3/verkehr.js geschrieben; Fassung 2 nach dem zweiten Prüfer von B1a (20 Befunde) und vor B1b neu gefasst –
// wieder vor dem Kern (Regel 14, F27, F60, F73). Ausgangswerte: art/karte3/ausbau-b/b1a-ausgangswert.txt (Fassung 1), b1-f2-ausgangswert.txt (Fassung 2).
// B1a: Blase und „letzter Ausweg“ (verkehr.md Regeln 11 und 18) fragen die Sicht am ganzen Wagen – dem Umriss seines Kastens –, auch beim Ausparken, in der Draufsicht und für lange Wagen.
// B1b: Das Heck liegt auf dem gefahrenen Weg (nicht gerade nach hinten über die Kreuzung), und kein Linksabbieger fährt in das Heck eines langen Wagens, der den Bogen schon verlassen hat.
// Fassung 3 (Lauf 3, 28.11.2026, Auftrag 2026-11-28-0158-ausbau-b): V12 (B1c) und V13 (B1d) vor dem Kern geschrieben, Ausgangswert art/karte3/ausbau-b/b1cd-ausgangswert.txt.
// B1c: Ein langer Wagen wartet nicht auf jeden Wagen im Nachbarbogen (Freigabe G13 pauschal ab 3,6 m), sondern nur, wo sich die Kästen auf ihren Wegen wirklich berühren können –
// und dann fährt, wer länger wartet (verkehr.md Regel 24), statt hinter einem ganzen Strom zu verhungern. B1d: Kein Lkw streift beim Abbiegen einen geparkten Wagen (verkehr.md Regel 10:
// geparkt wird „nicht in der Spur“) – der Kern nimmt an den Stellen, die ein 7,5-m-Kasten überstreicht, keinen geparkten Wagen an.
// Gemessen wird an der Welt selbst: Lage der Wagen aus dem Spurnetz mit eigener Rechnung (eigene Spur der durchfahrenen Linien, eigener Kasten, eigene Sicht wie k3sicht des Motors
// in Schulter- und Ego-Sicht, dazu der Kreis der Draufsicht), Sollwerte nur aus der Tabelle SOLL (F66, F72). Daten = das Objekt D der Probe-Spieldatei (F58); jede Welt hat eine eigene
// Kopie des Netzes (F71) – Ausnahme V8/V9: viele kurze Szenen in einer Welt, vor jeder Szene werden alle Wagen entfernt (die Szenen ändern sonst nichts an der Welt).
// Gegenproben: test/k3-verkehr-b1-mutationen.cjs – je Zeile eine verfälschte Kopie von verkehr.js, im selben Modus (F73), zählt nur, wenn der Kern lädt (F68).
// Seit Fassung 3 nennt jede Gegenprobe die Prüfungen, die sie fangen sollen; nur diese laufen für sie (sonst liefe jede der rund 75 Mutationen alle 13 Prüfungen, gut 5 Minuten je Stück).
// Fassung 4 (Lauf 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b): nach dem zweiten Prüfer B1b–B1d (19 Befunde) vor dem Kern neu gefasst – V10 im Kurzmodus, V13 mit enger Grenze
// „zu streng“, eigener Liste der stehenden Wagen, Taxi und Lieferwagen, Zähler am stehenden Taxi; V14 Prüfnetze (test/k3-pruefnetz.cjs); V15 Regel 18 nicht an Rot.
// Ausgangswert: art/karte3/ausbau-b/b1e-ausgangswert.txt.
// Fassung 8 (Lauf 15, 30.11.2026, Auftrag 2026-11-30-0557-ausbau-b): V7 baut zwei seltene Lagen (Heck vor der ersten Linie, Spurwechsel mit dem Heck davor; C10, C12), V14 misst die
// Prüfnetze auch mit abgeschaltetem B1f (G13 allein; D03, P01) – Befunde b15-verkehr-b1-v7.txt, b15-verkehr-b1-v14.txt. Gegenprobenlisten nachgeführt (b15-gegenproben-stellen.txt).
// Aufruf: node test/k3-verkehr-b1.cjs [--ohne-gegenproben] [--kurz] [--nur V1,V8]      intern: --kerne <ordner> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), KURZ = A_.includes('--kurz');
const NUR = A_.includes('--nur') ? A_[A_.indexOf('--nur') + 1].split(',') : null, OHNE = A_.includes('--ohne-gegenproben') || MUT || !!NUR;
const DIR = A_.includes('--kerne') ? A_[A_.indexOf('--kerne') + 1] : path.join(ROOT, 'src/k3');
const ALLE = ['V1 Erzeugen an der Sichtkante', 'V2 Entfernen an der Sichtkante (Blase)', 'V3 Letzter Ausweg an der Sichtkante (Regel 18)', 'V4 Langlauf: ganzer Wagen nie im Blick erschienen oder verschwunden',
  'V5 Gleichlauf', 'V6 Draufsicht: Kreis statt Kegel', 'V7 Umriss des Wagens (Kern gegen eigene Rechnung)', 'V8 Linksabbieger und Heck langer Wagen', 'V9 Heck folgt dem gefahrenen Weg', 'V10 Hintermann und Heck langer Wagen', 'V11 Zähler des Kerns und geparkte Wagen',
  'V12 Lange Wagen neben dem Nachbarbogen (Vortritt, genaue Freigabe)', 'V13 Lkw und geparkte Wagen (Parkverbot an Knicken)',
  'V14 Prüfnetze: Nachbarbögen, Kette kurzer Linien, später Konfliktpunkt', 'V15 Letzter Ausweg nicht an der roten Ampel'];
const PRUEF = ALLE.filter(p => !NUR || NUR.includes(p.split(' ')[0])), will = k => PRUEF.some(p => p.startsWith(k + ' ')), P_ = k => ALLE.find(p => p.startsWith(k + ' '));
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Befunde Verkehr B1 (test/k3-verkehr-b1.cjs)' + (NUR ? ' – Teil-Lauf ' + NUR.join(',') : '') + ' ===');
let K3, V3;
try { K3 = require(path.join(DIR, 'fundament.js')); V3 = require(path.join(DIR, 'verkehr.js')); }
catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }

// ---------- Sollwerte (eigene Tabelle des Tests, F66): Quelle je Zeile ----------
const SOLL = {
  // Sicht des Motors in Schulter- und Ego-Sicht (tools/welt_motor.html, k3sicht): rundum 60 m, Kegel ±1,05 rad bis 240 m; Draufsicht: Kreis max(70, Kamerahöhe × 1,1)
  sicht_nah: 60, sicht_fern: 240, kegel: 1.05, drauf: h => Math.max(70, h * 1.1),
  // Wagenlängen je Klasse und Breite nach Länge (verkehr.js LAENGE und breite(), Stand 27.11.; hier als eigene Zahlen – ändert der Kern eine, wird V4 oder V7 rot und die Tabelle
  // bewusst nachgeführt); geparkter Wagen 4,3 × 1,75 m (verkehr.js zaehleStoesse; der Motor zeichnet 4,3 × 1,7); lange Kern-Wagen: Bus 12 m (oepnv.js), Bahn 18,1 m (strassenbahn.js)
  laenge: { arm: 4.1, normal: 4.4, gehoben: 4.7, chef: 4.9, arbeiter: 5.2, gross: 7.5, taxi: 4.6, zweirad: 2.1 }, breite: l => l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75, park: [4.3, 1.75],
  // eigener Umriss: Punkte alle 0,5 m rund um den Kasten. „Im Blick“ zählt ab 2 cm Tiefe: der Kern fragt den Umriss in Schritten von höchstens 1 m ab, an den Kreisen (60 m, 240 m)
  // kann dazwischen ein Bogen von höchstens 2 mm hineinragen (gerechnet: 60 − √(60² − 0,5²)); gerade Kanten trifft er an den Ecken genau
  raster: 0.5, spiel: 0.02, kern_raster: 1.0, kern_genau: 0.05,
  // V1: Kante 20 m hinter dem Spuranfang; kein Teil des Wagens im Blick; „nicht zu streng“: das nächste Heck liegt höchstens 3 m hinter der Stelle, ab der es außer Sicht wäre;
  // Fall nicht leer ab 200 Wagen auf der Spur
  e_kante: 20, e_abstand: 150, e_spiel: 3, e_wagen: 300, e_wagen_min: 200, e_runden_max: 900000, e_spur_min: 150, e_spur_max: 330,
  // V2: „stehend und unsichtbar … nach 5 Sekunden“ (re3-studie.md 5.2, R4), bei uns erst über 120 m von der Nase (verkehr.js, Blase; GTA 3 nimmt 25 m); die Blase rechnet alle 0,5 s
  w_abstand: 150, w_weg_s: [5.0, 6.5], w_bleibt_s: 12, w_grenze: 120, w_knapp: 0.5,
  // V3: „Wer länger als 45 s steht und nicht gesehen wird, verschwindet“ (verkehr.md Regel 18)
  h_abstand: 100, h_weg_s: [45.0, 46.5], h_bleibt_s: 60,
  // gebaute Fälle: so tief liegt der Teil im Blick bzw. so weit der ganze Wagen draußen (m); Kreisfälle: Längsseite so tief im Kreis, dass die Ecken draußen bleiben
  tief: 0.3, kreis_innen: { 7.5: [0.025, 0.05], 18.1: [0.08, 0.05] },
  // V4: wie test/k3-blase.cjs (6 Stellen × 3 Uhrzeiten × 2 Saaten × 10 min, dazu 2 Fahrten), mit geparkten Wagen wie im Spiel (jeder zweite Bordsteinplatz). Füllung: die Berichtigung
  // darf die Stadt nicht leerer machen – Ist (selbst gezählt: Nasen bis 260 m) im Mittel höchstens 2,0 Autos unter dem Soll der Blase. Festgelegt am Ausgangswert vor B1a (27.11., 17:0x:
  // schlechtester Lauf 1,6 darunter; Wahl W5; verkehr.md nennt für Karte 2 „innerhalb von 1 Auto am Soll“ mit engerer Sicht)
  l_min: KURZ ? 3 : 10, l_saaten: KURZ ? 1 : 2, l_stunden: [8, 14, 22], l_unter_soll: 2.0, l_erzeugt_min: KURZ ? 300 : 3000, l_entfernt_min: KURZ ? 100 : 1000, l_aus_min: KURZ ? 30 : 300, r_weg: 260,
  // V6: Draufsicht mit Kamerahöhe 300 m (Kreis 330 m, größer als der ganze Ring der Blase: dort entsteht nichts) und 164 m (Kreis 180,4 m, mitten im Ring 110–230 m)
  d_hoch: 300, d_mittel: 164, d_weg_s: 0.6, d_bleibt_s: 6, d_nach_s: 1.0, d_erzeugt_min: 10,
  // V7: Stichprobe aus einem dichten Lauf; je Art mindestens so viele Wagen
  u_min: { gerade: 200, quer: 5, bogen: 20, heck_davor: 50 }, u_bei: 300,
  // V8: jedes wievielte Paar (Linksbogen, feindlicher Bogen) der ganzen Stadt; Wagenlängen: Lkw der Blase 7,5 m, Bus 12 m, Bahn 18,1 m; Anfahrten des Linksabbiegers
  // [Meter vor der Linie, Anteil des Spurtempos]; der Vordermann des Langen hält 12 s; Szene 45 s; danach müssen beide durch sein
  k_jedes: KURZ ? 160 : 40, k_laengen: [7.5, 12, 18.1], k_anfahrt: [[0.5, 0], [10, 0.5], [20, 0.7], [35, 0.9], [50, 0.9], [70, 0.9]], k_halt_s: 12, k_weg_s: 8, k_szene_s: 45, k_szenen_min: KURZ ? 300 : 1500, k_treffer_min: KURZ ? 30 : 200,
  // V9: jeder wievielte Bogen; Heck des Kerns höchstens 5 cm neben dem eigenen
  g_jedes: KURZ ? 120 : 40, g_schritte_min: KURZ ? 500 : 3000,
  // V10: jeder wievielte Bogen; der Lange hält so, dass sein Heck 1,5 m vor dem Ende seiner alten Spur liegt (geht nur an Bögen, die kürzer sind als er); der Hintermann startet 20 m hinter dem Heck
  n_jedes: KURZ ? 20 : 5, n_laengen: [12, 18.1], n_heck: 1.5, n_abstand: 20, n_szenen_min: KURZ ? 40 : 200,
  // V12 (B1c): Paare von Bögen am selben Knoten mit anderer Zufahrt-Spur und anderer Ausfahrt-Spur, die keine Feinde sind (Feinde regelt die Freigabe G6–G9). „nah“ = Linien näher als
  // 3,6 m (verkehr.js vor B1c, Freigabe G13: „Bogen daneben unter 3,6 m“ – dort sperrte jeder Wagen im Nachbarbogen einen langen Wagen und umgekehrt).
  // Lange Wagen dort, wo sie im Spiel fahren (Wahl W6, Fassung 2): Lkw 7,5 m auf allen Straßen (strenger als das Spiel: Lkw der Blase fahren auf Haupt- und Sammelstraßen,
  // in Wohnstraßen nur als Ziel – Befund 4), Bus 12 m auf den Bögen der Buslinien, Bahn 18,1 m auf den Bögen der Bahnlinien.
  // Ob sich zwei Wagen auf ihren Wegen berühren können, rechnet der Test selbst (Kästen alle 0,5 m längs beider Wege, der kurze Wagen auch wartend an seiner Linie):
  // „wartend“ = der Lange überstreicht einen Wagen, der an der Linie des Nachbarbogens wartet (darf es im Spiel nicht geben), „eng“ = Berührung nur im Bogen,
  // „frei“ = auch mit 0,25 m Zugabe rundum an beiden Kästen keine, dazwischen „knapp“ (nur Zusammenstöße gewertet).
  // Strom: Schlange kurzer Wagen im Nachbarbogen, 7 m von Nase zu Nase, mindestens 6; der Lange kommt an seine Linie, sobald der erste im Bogen ist.
  // frei: der Strom hält den Langen höchstens 1,0 s länger auf als die leere Kreuzung. eng: höchstens 2 Wagen des Stroms fahren noch vor dem Langen in den Bogen
  // (der eine mit Freigabe und einer dahinter; verkehr.md Regel 24 „fährt, wer am längsten wartet“, Regel 25). Alle sind nach 120 s durch (gemessen: acht Wagen brauchen allein
  // durch einen engen Bogen bis 60 s; die längsten Spuren der Stadt sind 990 m, der Lkw braucht dafür gut 120 s).
  // „eng“ gibt es auf den Buslinien nur an wenigen Paaren – dazu deshalb der 12-m-Bus an jedem „eng“-Paar der ganzen Stadt (Umleitung; damit die Regel nicht nur an vier Stellen geprüft ist).
  c_nah: 3.6, c_jedes: KURZ ? 40 : 10, c_jedes_fern: KURZ ? 400 : 100, c_jedes_bus: KURZ ? 12 : 3, c_jedes_bahn: KURZ ? 4 : 1, c_rand: 0.25, c_raster: 0.5, c_warte: -0.5, c_abstand: 7, c_strom_max: 8, c_strom_min: 6,
  c_frei_s: 1.0, c_vor_max: 2, c_szene_s: 120, c_szenen_min: KURZ ? 100 : 400, c_frei_nah_min: KURZ ? 10 : 40, c_eng_min: KURZ ? 8 : 30,
  // V13 (B1d): Lkw 7,5 m (verkehr.js LAENGE.gross, lieferwagen.js lkw). Eigene Rechnung der überstrichenen Plätze: ein 7,5-m-Kasten in Schritten von 0,25 m längs jeder Spur und
  // jedes Bogens der Stadt. „Nicht zu streng“: jeder Platz, den der Kern sperrt, wird von einem rundum 0,05 m größeren Kasten überstrichen (die Plätze liegen 2,17–2,22 m neben der
  // Spurmitte, der Lkw fährt 9–15 cm an ihnen vorbei – mehr Zugabe würde ganze Straßen sperren; Fassung 4: vorher 0,1 m, eine Zugabe von 9 cm im Kern blieb grün – Befund 14 des
  // zweiten Prüfers B1b–B1d. Der Kern nimmt 4 cm für die Näherung der Kurven durch Linien). Szenen: der Lkw fährt die ganze Zufahrt-Spur und den Bogen – an jedem
  // wievielten Bogen und dazu an einem Bogen hinter jedem überstrichenen Platz.
  // Fassung 5 (B2 Wagentypen): das längste Modell der Blase im Katalog (daten/fahrzeuge.json: Sattelzug 12,0 m) fährt nur auf Haupt-, Sammel- und Schnellstraßen
  p_lang: 12.0, p_lang_kl: ['haupt', 'sammel', 'schnell'],
  p_laenge: 7.5, p_jedes: KURZ ? 24 : 6, p_schritt: 0.25, p_rand: 0.05, p_szene_s: 180, p_lauf_s: KURZ ? 40 : 120, p_orte: KURZ ? 2 : 4, p_szenen_min: KURZ ? 100 : 400, p_fahrt_jedes: KURZ ? 4 : 1, p_fahrten_min: KURZ ? 10 : 40, p_anteil_max: 0.03
};

// ---------- Daten: das Objekt D der Probe-Spieldatei (F58) ----------
const PROBE = ['dist/der-block-karte3-probe-b.html', 'dist/der-block-karte3-probe-gamedesign.html'].map(p => path.join(ROOT, p)).find(p => fs.existsSync(p));
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D_ = JSON.parse(DSTR), K3V = D_.k3v, NSTR = JSON.stringify(K3V.netz), N0 = K3V.netz;
// Bögen, über die im Spiel Busse (12 m) und Bahnen (18,1 m) fahren: die Wege der Linien aus denselben Daten D (k3oe, k3sb)
const BOEGEN_VON = k => { const S_ = new Set(); for (const L of (D_[k] && D_[k].linien) || []) for (const w of L.wege || []) for (const b of w) S_.add(b); return S_; }, BUS_B = BOEGEN_VON('k3oe'), TRAM_B = BOEGEN_VON('k3sb');
const LG = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/lage.json'), 'utf8'));
// nur für die Namen der Straßen der Fahrt (die Spieldatei trägt keine Straßennamen; die Nummern der Richtungen sind dieselben)
const NAMEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/spurnetz.json'), 'utf8')).richtungen.map(r => r.strasse);

// ---------- eigene Geometrie und eigene Sicht ----------
// m: so tief muss der Punkt im Blick liegen, damit er zählt (der Kern ruft ohne m)
function sicht(p, s, m = 0) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < SOLL.sicht_nah - m) return true; if (d > SOLL.sicht_fern - m) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < SOLL.kegel - m / d; }
const kreis = R => (p, s, m = 0) => Math.hypot(p.x - s.x, p.y - s.y) < R - m;
const LIN = new Map(), LLEN = new Map();
function linie_von(segId) {
  let P = LIN.get(segId); if (P) return P;
  if (segId[0] === 'B') P = N0.boegen[+segId.slice(1)].p; else { const [r, i] = segId.slice(1).split('_').map(Number); P = N0.richtungen[r].spuren.find(s => s.i === i).p; }
  LIN.set(segId, P); let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); LLEN.set(segId, l); return P;
}
const laenge_von = segId => { linie_von(segId); return LLEN.get(segId); };
// Punkt auf der Linie d Meter ab ihrem Anfang; vor dem Anfang gerade nach hinten
function punkt(P, d) {
  if (d < 0) { const a = P[0], b = P[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: a[0] + (b[0] - a[0]) / l * d, y: a[1] + (b[1] - a[1]) / l * d }; }
  let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s + l >= d || i === P.length - 1) { const t = l > 1e-9 ? Math.min(1, (d - s) / l) : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }; } s += l; }
  return { x: P[0][0], y: P[0][1] };
}
// Punkt d Meter ab dem Anfang der jüngsten Linie einer Spur (segs: jüngste zuerst); d < 0 läuft in die Linien davor zurück, vor der ältesten gerade nach hinten
function punkt_rueck(segs, d) { let i = 0; while (d < 0 && i + 1 < segs.length) { i++; d += laenge_von(segs[i]); } return punkt(linie_von(segs[i]), d); }
// eigene Spur je Wagen: welche Linien er nacheinander befahren hat (beobachtet, nicht aus dem Kern gelesen); ein Wechsel Spur → Spur ist ein Spurwechsel derselben Richtung
class Spur {
  constructor() { this.m = new Map(); }
  sieh(V) { for (const a of V.autos) { const t = this.m.get(a); if (!t) this.m.set(a, [a.seg]); else if (t[0] !== a.seg) { if (t[0][0] === 'S' && a.seg[0] === 'S') t[0] = a.seg; else { t.unshift(a.seg); if (t.length > 6) t.pop(); } } } }
  von(a) { return this.m.get(a) || [a.seg]; }
}
// Länge eines Wagens aus der Tabelle des Tests; Wagen, die der Test mit eigener Länge setzt, stehen in LEN
const LEN = new WeakMap(), len_t = a => LEN.get(a) ?? SOLL.laenge[a.klasse];
// eigener Kasten: Nase bei d auf der Linie, Heck l Meter dahinter auf dem gefahrenen Weg; beim Spurwechsel (a.quer) seitlich versetzt – das Heck nur, solange es auf der eigenen Spur
// liegt (auf einer Linie davor liegt es, wo der Wagen gefahren ist); Kasten der vollen Länge um die Mitte der Sehne
function kasten_t(z, l, segs) {
  const n = punkt(linie_von(z.seg), z.d), h = punkt_rueck(segs || [z.seg], z.d - l);
  if (z.quer) { const k = z.quer.t / 1.5; n.x += z.quer.dx * k; n.y += z.quer.dy * k; if (z.d >= l) { h.x += z.quer.dx * k; h.y += z.quer.dy * k; } }
  return { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2, hb: SOLL.breite(l) / 2, n, h };
}
const kasten_p = p => ({ x: p.x, y: p.y, w: p.a, hl: SOLL.park[0] / 2, hb: SOLL.park[1] / 2 });
function umriss_t(k, raster = SOLL.raster) {
  const P = [], c = Math.cos(k.w), s = Math.sin(k.w), nl = Math.max(1, Math.ceil(2 * k.hl / raster)), nb = Math.max(1, Math.ceil(2 * k.hb / raster));
  for (let i = 0; i <= nl; i++) { const t = -k.hl + 2 * k.hl * i / nl; for (const q of [-k.hb, k.hb]) P.push({ x: k.x + c * t - s * q, y: k.y + s * t + c * q }); }
  for (let i = 1; i < nb; i++) { const q = -k.hb + 2 * k.hb * i / nb; for (const t of [-k.hl, k.hl]) P.push({ x: k.x + c * t - s * q, y: k.y + s * t + c * q }); }
  return P;
}
const ecken_t = k => umriss_t(k, 1e9);
// liegt der Kasten im Blick? (irgendein Punkt des Umrisses, mindestens SOLL.spiel tief)
const im_blick = (k, sp, si = sicht, m = SOLL.spiel) => umriss_t(k).some(p => si(p, sp, m));
// Punkt im Kasten (mit Spiel g)?
function innen_k(k, p, g) { const dx = p.x - k.x, dy = p.y - k.y, c = Math.cos(k.w), s = Math.sin(k.w); return Math.abs(dx * c + dy * s) <= k.hl + g && Math.abs(-dx * s + dy * c) <= k.hb + g; }
// überlappen zwei Kästen? (Trennachsen; 15 cm Spiel wie im Kern: Kurven auf Linien sind Näherungen)
function trifft(p, q) { const A = k => [[Math.cos(k.w), Math.sin(k.w)], [-Math.sin(k.w), Math.cos(k.w)]], pa = A(p), qa = A(q);
  for (const ax of [pa[0], pa[1], qa[0], qa[1]]) { const d = Math.abs((q.x - p.x) * ax[0] + (q.y - p.y) * ax[1]);
    const rp = p.hl * Math.abs(pa[0][0] * ax[0] + pa[0][1] * ax[1]) + p.hb * Math.abs(pa[1][0] * ax[0] + pa[1][1] * ax[1]), rq = q.hl * Math.abs(qa[0][0] * ax[0] + qa[0][1] * ax[1]) + q.hb * Math.abs(qa[1][0] * ax[0] + qa[1][1] * ax[1]);
    if (d > rp + rq - 0.15) return false; } return true; }
// Umriss des Kerns (Punkteliste) gegen den eigenen Kasten: größter Abstand eines Kern-Punkts nach außen, größter Abstand einer eigenen Ecke zum nächsten Kern-Punkt,
// größte Lücke zwischen Nachbarn auf einer Längsseite
function vergleiche(kernP, k) {
  if (!Array.isArray(kernP) || !kernP.length) return { aus: Infinity, ecke: Infinity, luecke: Infinity };
  const c = Math.cos(k.w), s = Math.sin(k.w); let aus = 0, ecke = 0, luecke = 0; const seiten = [[], []];
  for (const p of kernP) { const dx = p.x - k.x, dy = p.y - k.y, t = dx * c + dy * s, q = -dx * s + dy * c; aus = Math.max(aus, Math.abs(t) - k.hl, Math.abs(q) - k.hb); if (Math.abs(Math.abs(q) - k.hb) < 0.2) seiten[q > 0 ? 1 : 0].push(t); }
  for (const e of ecken_t(k)) ecke = Math.max(ecke, Math.min(...kernP.map(p => Math.hypot(p.x - e.x, p.y - e.y))));
  for (const L of seiten) { L.sort((a, b) => a - b); if (L.length < 2) { luecke = Infinity; continue; } luecke = Math.max(luecke, L[0] + k.hl, k.hl - L[L.length - 1]); for (let i = 1; i < L.length; i++) luecke = Math.max(luecke, L[i] - L[i - 1]); }
  return { aus, ecke, luecke };
}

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

// eine Welt wie im Spiel (gesamt.js, Motor): Blase, Verkehr, jeder zweite Bordsteinplatz belegt (fest je Platz und Tag)
function welt(saat, stunde, o = {}) {
  const N = JSON.parse(NSTR), w = new K3.Welt({ saat }); w.uhr.stelle(stunde);
  const si = o.sicht || sicht;
  const V = new V3.Verkehr(N, { sichtbar: p => si(p, w.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new V3.Blase(V, { beleg: K3V.beleg, viertel: K3V.viertel, sichtbar: (p, s) => si(p, s), faktor: o.faktor ?? 1 });
  w.melde_an('blase', 'stadt', B); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, w.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
  return { w, V, B, N, spur: new Spur(), si };
}
const PARK_R = new Map(); for (const p of N0.parken) (PARK_R.get(p.richtung) || PARK_R.set(p.richtung, []).get(p.richtung)).push(p);
const setze = (T, seg, d, o) => { const a = T.V.neu(seg, d, o); if (a && o.laenge) LEN.set(a, o.laenge); return a; };

// ================= V1 Erzeugen an der Sichtkante =================
// Der Spieler sieht die ganze Stadt außer einem Stück einer geraden Spur jenseits einer Kante: dort und nur dort darf die Blase Autos erzeugen.
// Kante (a) am Rand des Blickkegels quer zur Spur, (b) am 240-m-Kreis, (c) am Rand des Kegels schräg (45°) zur Spur – dort entscheidet die Ecke des Wagens.
// Kein neuer Wagen darf mit einem Teil im Blick liegen; „nicht zu streng“: das nächste Heck liegt höchstens 3 m hinter der Stelle, ab der der Wagen außer Sicht ist.
function v1(art, S, saat) {
  const r = rechts(S), c = art === 'kreis' ? S.L / 2 + 11 : SOLL.e_kante, K = auf(S, c), e = art === 'schraeg' ? [(r[0] + S.u[0]) / Math.SQRT2, (r[1] + S.u[1]) / Math.SQRT2] : r;
  const sp = art === 'kreis' ? { x: K.x - S.u[0] * SOLL.sicht_fern, y: K.y - S.u[1] * SOLL.sicht_fern, blick: Math.atan2(S.u[1], S.u[0]), tempo: 0 }
    : { x: K.x - e[0] * SOLL.e_abstand, y: K.y - e[1] * SOLL.e_abstand, blick: Math.atan2(e[1], e[0]) - SOLL.kegel, tempo: 0 };
  // Streifen 1,6 m beidseits der Spurmitte (ein Lkw ist 2,4 m breit; die Gegenspur liegt 3 m daneben)
  const streifen = p => { const t = (p.x - S.a[0]) * S.u[0] + (p.y - S.a[1]) * S.u[1], q = Math.abs((p.x - S.a[0]) * r[0] + (p.y - S.a[1]) * r[1]); return t > -12 && t < S.L + 12 && q < 1.6; };
  const si = (p, s, m) => !streifen(p) || sicht(p, s, m), T = welt(saat, 12, { faktor: 3, sicht: si }); Object.assign(T.w.spieler, sp);
  const wagen = []; let andere = 0, runden = 0, aus = 0; const fest0 = (PARK_R.get(S.r) || []).filter(q => T.V.belegt.get(q.id) === 'fest');
  while (wagen.length < SOLL.e_wagen && runden < SOLL.e_runden_max) {
    T.w.schritt(); runden++;
    if (!T.V.autos.length) continue;
    // die geparkten Wagen am Bordstein dieser Spur stehen außerhalb des Streifens, also im Blick: hier darf keiner ausparken (sonst verschwände ein geparkter Wagen vor den Augen)
    for (const q of fest0) if (T.V.belegt.get(q.id) !== 'fest') { aus++; T.V.belegt.set(q.id, 'fest'); }
    for (const a of [...T.V.autos]) { if (a.seg === S.id) { const l = SOLL.laenge[a.klasse], k = kasten_t(a, l), noetig = art === 'schraeg' ? k.hb : 0; wagen.push({ t: a.d - l - c - noetig, kl: a.klasse, b: im_blick(k, sp, si), lk: a.l, l }); } else andere++; T.V.entferne(a); }
  }
  const im = wagen.filter(x => x.b), min = wagen.length ? Math.min(...wagen.map(x => x.t)) : NaN, lang = wagen.filter(x => x.kl === 'gross').length, f = [];
  if (wagen.length < SOLL.e_wagen_min) f.push('Fall leer: nur ' + wagen.length + ' Wagen auf ' + S.id + ' in ' + runden + ' Runden');
  if (!lang) f.push('Fall leer: kein langer Wagen (7,5 m) unter ' + wagen.length);
  if (andere) f.push(andere + ' Wagen außerhalb des Streifens erzeugt (dort ist alles im Blick)');
  if (fest0.length < 5 || fest0.some(q => !im_blick(kasten_p(q), sp, si))) f.push('Fall falsch gebaut: ' + fest0.length + ' geparkte Wagen an der Spur, davon nicht im Blick ' + fest0.filter(q => !im_blick(kasten_p(q), sp, si)).length);
  if (aus) f.push(aus + ' geparkte Wagen im Blick vom Bordstein verschwunden (ausgeparkt)');
  if (wagen.some(x => x.lk !== x.l)) f.push('Wagenlänge des Kerns ≠ Tabelle des Tests');
  if (im.length) f.push(im.length + ' von ' + wagen.length + ' Wagen im Blick erschienen, z. B. ' + im.slice(0, 3).map(x => x.kl + ', Heck ' + x.t.toFixed(2) + ' m hinter der Grenze').join('; '));
  if (!(min <= SOLL.e_spiel)) f.push('zu streng: nächstes Heck ' + (isNaN(min) ? '–' : min.toFixed(1)) + ' m hinter der Grenze (Soll höchstens ' + SOLL.e_spiel + ')');
  return { f, text: art + ' ' + S.id + ': ' + wagen.length + ' Wagen (' + lang + ' lange), im Blick ' + im.length + ', ausgeparkt im Blick ' + aus + ' (von ' + fest0.length + ' geparkten), nächstes Heck ' + (isNaN(min) ? '–' : min.toFixed(2)) + ' m hinter der Grenze' };
}
if (will('V1')) {
  const f = [], t = [];
  // (b) braucht Platz hinter der Kante (sie liegt 11 m hinter der Spurmitte): die längste gerade Spur
  const Sa = GERADE[0], Sb = GERADE.filter(s => s !== Sa).sort((x, y) => y.L - x.L || x.r - y.r)[0], Sc = GERADE.filter(s => s !== Sa && s !== Sb)[0];
  if (!Sa || !Sb || !Sc) f.push('Fall leer: keine drei geraden Spuren gefunden');
  else for (const [art, S, saat] of [['kegel', Sa, 31], ['kreis', Sb, 32], ['schraeg', Sc, 33]]) { const r = v1(art, S, saat); t.push(r.text); f.push(...r.f.map(x => art + ': ' + x)); }
  pruef(P_('V1'), !f.length, f.length ? f.concat(t) : t);
}

// ================= V2 / V3 stehender Wagen an der Sichtkante =================
// Ein Wagen der Länge l steht (Hindernis 4 m vor der Nase) auf einer geraden Spur. teil: welcher Teil im Blick liegt.
//   heck, nase: Kegelrand quer zur Spur, der Teil liegt SOLL.tief im Blick · aussen: der ganze Wagen SOLL.tief hinter dem Kegelrand · ecke: Kegelrand schräg (45°), nur eine Ecke im Blick,
//   die Mittellinie nicht · seite_fern, seite_nah: 240-m- bzw. 60-m-Kreis berührt die Längsseite, die Ecken liegen draußen · anfang_heck: Wagen 2 m hinter dem Spuranfang, das Heck davor
//   grenze_vorn: außer Sicht, Spieler voraus, Nase knapp unter 120 m (Heck weiter) · grenze_hinten: Spieler dahinter, Nase knapp über 120 m (Heck näher)
function stehend(S, teil, l, abstand, dauer_s, saat, o = {}) {
  const s0 = teil === 'anfang_heck' ? 2 : S.L / 2, r = rechts(S), w0 = Math.atan2(r[1], r[0]), hb = SOLL.breite(l) / 2, wu = Math.atan2(S.u[1], S.u[0]); let sp, soll_b;
  const quer = (c, vz) => { const K = auf(S, c); return { x: K.x - r[0] * abstand, y: K.y - r[1] * abstand, blick: w0 + vz * SOLL.kegel }; };
  if (teil === 'heck' || teil === 'anfang_heck') { sp = quer(s0 - l + SOLL.tief, -1); soll_b = true; }
  else if (teil === 'nase') { sp = quer(s0 - SOLL.tief, 1); soll_b = true; }
  else if (teil === 'aussen') { sp = quer(s0 - l - SOLL.tief, -1); soll_b = false; }
  else if (teil === 'ecke') { const e = [(r[0] + S.u[0]) / Math.SQRT2, (r[1] + S.u[1]) / Math.SQRT2], Q = auf(S, s0 - l - SOLL.tief); sp = { x: Q.x - e[0] * abstand, y: Q.y - e[1] * abstand, blick: Math.atan2(e[1], e[0]) - SOLL.kegel }; soll_b = true; }
  else if (teil === 'seite_fern' || teil === 'seite_nah') { const nah = teil === 'seite_nah', K = auf(S, s0 - l / 2), R = (nah ? SOLL.sicht_nah : SOLL.sicht_fern) - SOLL.kreis_innen[l][nah ? 1 : 0] + hb; sp = { x: K.x - r[0] * R, y: K.y - r[1] * R, blick: nah ? w0 + Math.PI : w0 }; soll_b = true; }
  else if (teil === 'grenze_vorn') { const K = auf(S, s0 + abstand); sp = { x: K.x, y: K.y, blick: wu }; soll_b = false; }
  else if (teil === 'grenze_hinten') { const K = auf(S, s0 - abstand); sp = { x: K.x, y: K.y, blick: wu + Math.PI }; soll_b = false; }
  sp.tempo = 0;
  const T = welt(saat, 12, { faktor: 0, sicht: o.sicht }); Object.assign(T.w.spieler, sp);
  const kl = l === 2.1 ? 'zweirad' : l === 4.4 ? 'normal' : 'gross', a = setze(T, S.id, s0, { v: 0, klasse: kl, laenge: SOLL.laenge[kl] === l ? undefined : l }), H = auf(S, s0 + 4); T.V.hindernisse = [{ x: H.x, y: H.y, r: 1 }];
  const f = [], k = kasten_t(a, l), b0 = im_blick(k, sp, T.si), mitte = [k.n, { x: k.x, y: k.y }, k.h].some(p => T.si(p, sp, 0));
  if (a.l !== l) f.push('Fall falsch gebaut: Wagenlänge ' + a.l + ' statt ' + l);
  if (b0 !== soll_b) f.push('Fall falsch gebaut: im Blick ' + b0 + ' statt ' + soll_b);
  if ((teil === 'ecke' || teil.startsWith('seite')) && (mitte || ecken_t(k).some(p => T.si(p, sp, 0)) !== (teil === 'ecke'))) f.push('Fall falsch gebaut: Mittellinie im Blick ' + mitte + ', Ecken ' + ecken_t(k).some(p => T.si(p, sp, 0)));
  let weg = null, vmax = 0, dmax = 0; const n = Math.round(dauer_s * 30);
  for (let i = 1; i <= n && weg === null; i++) { T.w.schritt(); if (!T.V.autos.includes(a)) weg = i / 30; else { vmax = Math.max(vmax, a.v); dmax = Math.max(dmax, Math.abs(a.d - s0)); } }
  if (vmax > 0.3 || dmax > 0.5) f.push('Fall falsch gebaut: Wagen steht nicht (v ' + vmax.toFixed(2) + ', Weg ' + dmax.toFixed(2) + ' m)');
  if (T.V.autos.length > (weg === null ? 1 : 0)) f.push('Fall falsch gebaut: fremde Autos in der Szene');
  return { weg, f };
}
function reihe(name, faelle, bleibt_s, weg_s) {
  const f = [], t = [], S = GERADE[2] || GERADE[0];
  if (!S) f.push('Fall leer: keine gerade Spur gefunden');
  else for (const [teil, l, abstand, bleibt, saat] of faelle) {
    const nm = teil + ' ' + l + ' m' + (teil.startsWith('grenze') ? ' in ' + abstand + ' m' : ''), r = stehend(S, teil, l, abstand, bleibt ? bleibt_s : weg_s[1] + 5, saat); f.push(...r.f.map(x => nm + ': ' + x));
    if (bleibt) { if (r.weg !== null) f.push(nm + ': nach ' + r.weg.toFixed(1) + ' s entfernt (Soll: bleibt, geprüft ' + bleibt_s + ' s)'); t.push(nm + ' bleibt ' + (r.weg === null ? bleibt_s + ' s' : 'nur ' + r.weg.toFixed(1) + ' s')); }
    else { if (r.weg === null || r.weg < weg_s[0] || r.weg > weg_s[1]) f.push(nm + ': ' + (r.weg === null ? 'nicht entfernt' : 'entfernt nach ' + r.weg.toFixed(1) + ' s') + ' (Soll ' + weg_s[0] + '–' + weg_s[1] + ' s)'); t.push(nm + ' weg nach ' + (r.weg === null ? '–' : r.weg.toFixed(1) + ' s')); }
  }
  pruef(name, !f.length, f.length ? f.concat([t.join(', ')]) : [S.id + ': ' + t.join(', ')]);
}
if (will('V2')) { const A = SOLL.w_abstand, G = SOLL.w_grenze, K = SOLL.w_knapp;
  reihe(P_('V2'), [['heck', 7.5, A, true, 41], ['nase', 7.5, A, true, 42], ['seite_fern', 7.5, A, true, 43], ['seite_fern', 18.1, A, true, 44], ['ecke', 4.4, A, true, 45], ['heck', 2.1, A, true, 46], ['anfang_heck', 4.4, A, true, 47],
    ['grenze_vorn', 4.4, G - K, true, 48], ['aussen', 7.5, A, false, 49], ['aussen', 12, A, false, 50], ['aussen', 2.1, A, false, 51], ['grenze_hinten', 4.4, G + K, false, 52]], SOLL.w_bleibt_s, SOLL.w_weg_s); }
if (will('V3')) { const A = SOLL.h_abstand;
  reihe(P_('V3'), [['heck', 7.5, A, true, 61], ['nase', 7.5, A, true, 62], ['seite_nah', 7.5, A, true, 63], ['seite_nah', 18.1, A, true, 64], ['ecke', 4.4, A, true, 65], ['heck', 2.1, A, true, 66],
    ['aussen', 7.5, A, false, 67], ['aussen', 4.4, A, false, 68]], SOLL.h_bleibt_s, SOLL.h_weg_s); }

// ================= V4 Langlauf wie test/k3-blase.cjs, aber am ganzen Wagen, mit der Sicht des Motors und mit geparkten Wagen =================
const ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
const STELLEN = [['Bahnhof', ORT('Bahnhof')], ['Markt (Altstadt)', ORT('Markt')], ['Platte Ost, Endstelle', ORT('Endstelle')], ['Meile', ORT('Meile')], ['Nordvorstadt', [1062, 642]], ['Gewerbe', [1880, 1160]]];
const LANG = { laeufe: 0, neu: [], weg: [], aus: [], erzeugt: 0, entfernt: 0, ausgeparkt: 0, rand: 0, geparkt: 0, unter: [], laenge: 0, stoss: 0, zaehler: 0, lang: 0 };
function langlauf(name, x, y, stunde, saat, fahrt) {
  const T = welt(saat, stunde), sp = T.w.spieler; Object.assign(sp, { x, y, blick: 0, tempo: 0 });
  let ich = null; if (fahrt) { ich = T.V.neu(fahrt.seg, 5, { v: 10, klasse: 'normal' }); T.V.fahrt(ich, fahrt.ziel); ich.wunsch = 1.0; }
  const bekannt = new Set(ich ? [ich.nr] : []), wo = name + ' ' + stunde + ' Uhr Saat ' + saat; let ist = 0, runden = 0;
  for (let m = 0; m < SOLL.l_min * 60 * 30; m++) {
    if (!fahrt) sp.blick = (m / 30) * 2 * Math.PI / 60;
    else if (T.V.autos.includes(ich)) { const P = linie_von(ich.seg), q = punkt(P, ich.d), q0 = punkt(P, ich.d - 0.5); sp.x = q.x; sp.y = q.y; sp.blick = Math.atan2(q.y - q0.y, q.x - q0.x); }
    T.spur.sieh(T.V);
    const vor = T.V.autos.map(a => [a, { seg: a.seg, d: a.d, quer: a.quer ? { dx: a.quer.dx, dy: a.quer.dy, t: a.quer.t } : null }]);
    T.w.schritt();
    const da = new Set(T.V.autos);
    for (const [a, z] of vor) if (!da.has(a) && a !== ich) {
      if (T.V.geparkt.has(a.nr)) LANG.geparkt++; else if (a.amRand) LANG.rand++;
      else { LANG.entfernt++; const k = kasten_t(z, len_t(a), T.spur.von(a)); if (im_blick(k, sp)) LANG.weg.push(wo + ': ' + a.klasse + ' in ' + Math.round(Math.hypot(k.x - sp.x, k.y - sp.y)) + ' m'); }
    }
    for (const a of T.V.autos) { if (a !== ich && Math.hypot(punkt(linie_von(a.seg), a.d).x - sp.x, punkt(linie_von(a.seg), a.d).y - sp.y) < SOLL.r_weg) ist++;
      if (bekannt.has(a.nr)) continue;
      bekannt.add(a.nr); LANG.erzeugt++; if (a.l !== SOLL.laenge[a.klasse]) LANG.laenge++; if (a.l > 6) LANG.lang++;
      const k = kasten_t(a, len_t(a)); if (im_blick(k, sp)) LANG.neu.push(wo + ': ' + a.klasse + ' in ' + Math.round(Math.hypot(k.x - sp.x, k.y - sp.y)) + ' m');
      // ausgeparkt? Der Wagen steht noch (v unter 1,5 m/s) an einem Bordsteinplatz seiner Richtung, der jetzt frei ist: dort stand bis eben ein geparkter Wagen
      const r = +a.seg.slice(1).split('_')[0], p = a.seg[0] === 'S' && a.v < 1.5 ? (PARK_R.get(r) || []).find(q => Math.abs(q.s - a.d) < 0.5 && !T.V.belegt.has(q.id)) : null;
      if (p) { LANG.ausgeparkt++; if (im_blick(kasten_p(p), sp)) LANG.aus.push(wo + ': Platz ' + p.id + ' in ' + Math.round(Math.hypot(p.x - sp.x, p.y - sp.y)) + ' m'); }
    }
    runden++;
  }
  LANG.laeufe++; LANG.stoss += T.V.z.zusammenstoss; LANG.zaehler += T.B.z.im_bild_erzeugt + T.B.z.im_bild_entfernt + T.V.z.im_bild_entfernt;
  if (!fahrt) LANG.unter.push([wo, T.B.z.soll / Math.max(1, T.B.z.n) - ist / runden]);
}
if (will('V4')) {
  for (const [n, [x, y]] of STELLEN) for (const h of SOLL.l_stunden) for (let s = 1; s <= SOLL.l_saaten; s++) langlauf(n, x, y, h, s);
  const start = N0.richtungen.find(r => NAMEN[r.id] === 'Nordwest-Chaussee'), ziel = N0.richtungen.filter(r => NAMEN[r.id] === 'Kaistraße').pop();
  for (let s = 1; s <= SOLL.l_saaten; s++) langlauf('Fahrt', start.spuren[0].p[0][0], start.spuren[0].p[0][1], 14, s, { seg: 'S' + start.id + '_0', ziel: ziel.id });
  const f = [], schl = LANG.unter.reduce((m, x) => x[1] > m[1] ? x : m, ['–', -Infinity]);
  if (LANG.erzeugt < SOLL.l_erzeugt_min) f.push('Fall leer: nur ' + LANG.erzeugt + ' Wagen erzeugt (Soll mindestens ' + SOLL.l_erzeugt_min + ')');
  if (LANG.entfernt < SOLL.l_entfernt_min) f.push('Fall leer: nur ' + LANG.entfernt + ' Wagen entfernt (Soll mindestens ' + SOLL.l_entfernt_min + ')');
  if (LANG.ausgeparkt < SOLL.l_aus_min) f.push('Fall leer: nur ' + LANG.ausgeparkt + ' Wagen ausgeparkt (Soll mindestens ' + SOLL.l_aus_min + ')');
  if (!LANG.lang) f.push('Fall leer: kein langer Wagen erzeugt');
  if (LANG.neu.length) f.push(LANG.neu.length + ' von ' + LANG.erzeugt + ' Wagen im Blick erschienen: ' + LANG.neu.slice(0, 4).join('; '));
  if (LANG.weg.length) f.push(LANG.weg.length + ' von ' + LANG.entfernt + ' Wagen im Blick verschwunden: ' + LANG.weg.slice(0, 4).join('; '));
  if (LANG.aus.length) f.push(LANG.aus.length + ' von ' + LANG.ausgeparkt + ' geparkten Wagen im Blick vom Bordstein verschwunden: ' + LANG.aus.slice(0, 4).join('; '));
  if (schl[1] > SOLL.l_unter_soll) f.push('Füllung: ' + schl[0] + ' im Mittel ' + schl[1].toFixed(1) + ' Autos unter dem Soll (Grenze ' + SOLL.l_unter_soll + ')');
  if (LANG.laenge) f.push(LANG.laenge + ' Wagen mit einer Länge, die nicht in der Tabelle des Tests steht');
  if (LANG.zaehler) f.push('Zähler des Kerns (im Bild erzeugt/entfernt) ' + LANG.zaehler + ' statt 0');
  const t = LANG.laeufe + ' Läufe zu ' + SOLL.l_min + ' min: ' + LANG.erzeugt + ' Wagen erzeugt (' + LANG.ausgeparkt + ' ausgeparkt, ' + LANG.lang + ' lange), ' + LANG.entfernt + ' entfernt (dazu ' + LANG.geparkt + ' eingeparkt, ' + LANG.rand +
    ' am Stadtrand hinaus); im Blick erschienen ' + LANG.neu.length + ', verschwunden ' + LANG.weg.length + ', vom Bordstein verschwunden ' + LANG.aus.length + '; größter Rückstand ' + schl[1].toFixed(1) + ' Autos unter dem Soll (' + schl[0] + '); Zusammenstöße ' + LANG.stoss;
  pruef(P_('V4'), !f.length, f.length ? f.concat([t]) : [t]);
}

// ================= V5 Gleichlauf =================
if (will('V5')) {
  const lauf = () => { const T = welt(77, 14), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0, tempo: 0 }); const s = []; for (let i = 0; i < 6; i++) { for (let k = 0; k < 600; k++) { T.w.spieler.blick += 0.0035; T.w.schritt(); } s.push(T.w.pruefsumme()); } return { s: s.join(','), n: T.V.z.erzeugt }; };
  const a = lauf(), b = lauf(), f = [];
  if (a.s !== b.s) f.push('nicht wiederholbar: ' + a.s + ' ≠ ' + b.s); if (!a.n) f.push('Fall leer: keine Autos');
  pruef(P_('V5'), !f.length, f.length ? f : ['Prüfsummen zweimal gleich (' + a.s.split(',').pop() + ', ' + a.n + ' Autos erzeugt)']);
}

// ================= V6 Draufsicht: die Sicht ist ein Kreis (k3sicht mit Kamera von oben) =================
// (a) Kreis 330 m: stehender Wagen jenseits von 260 m, Heck noch im Kreis → bleibt; ganz draußen → sofort weg; fahrender Wagen: weg erst, wenn der ganze Wagen draußen ist, und
// dann binnen 1 s; in einer Minute entsteht kein Wagen (der ganze Ring liegt im Blick). (b) Kreis 180,4 m: Wagen entstehen, aber keiner mit einem Teil im Kreis.
if (will('V6')) {
  const f = [], t = [], S = GERADE[2] || GERADE[0], R = SOLL.drauf(SOLL.d_hoch), si = kreis(R), l = 4.4;
  const szene = (nase_m, v) => { const T = welt(71, 12, { faktor: 0, sicht: si }), s0 = S.L / 2, K = auf(S, s0 - nase_m); Object.assign(T.w.spieler, { x: K.x, y: K.y, blick: 0, tempo: 0 });
    const a = setze(T, S.id, s0, { v, klasse: 'normal', wunsch: v ? 1 : undefined }); if (!v) { const H = auf(S, s0 + 4); T.V.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; } return { T, a }; };
  // stehend, Heck im Kreis
  { const { T, a } = szene(R + 1.5, 0); const b0 = im_blick(kasten_t(a, l), T.w.spieler, si); let weg = null; for (let i = 1; i <= SOLL.d_bleibt_s * 30 && weg === null; i++) { T.w.schritt(); if (!T.V.autos.includes(a)) weg = i / 30; }
    if (!b0) f.push('Fall falsch gebaut: Heck nicht im Kreis'); if (weg !== null) f.push('stehend, Heck im Kreis: nach ' + weg.toFixed(1) + ' s entfernt (Soll: bleibt)'); t.push('Heck im Kreis bleibt ' + (weg === null ? SOLL.d_bleibt_s + ' s' : 'nur ' + weg.toFixed(1) + ' s')); }
  // stehend, ganz draußen
  { const { T, a } = szene(R + l + 1.5, 0); const b0 = im_blick(kasten_t(a, l), T.w.spieler, si); let weg = null; for (let i = 1; i <= 90 && weg === null; i++) { T.w.schritt(); if (!T.V.autos.includes(a)) weg = i / 30; }
    if (b0) f.push('Fall falsch gebaut: Wagen im Kreis'); if (weg === null || weg > SOLL.d_weg_s) f.push('stehend, ganz draußen: ' + (weg === null ? 'nicht entfernt' : 'erst nach ' + weg.toFixed(1) + ' s entfernt') + ' (Soll höchstens ' + SOLL.d_weg_s + ' s)'); t.push('ganz draußen weg nach ' + (weg === null ? '–' : weg.toFixed(1) + ' s')); }
  // fahrend nach außen: Start mit der Nase 8 m im Kreis
  { const { T, a } = szene(R - 8, 6); let weg = null, draussen = null, imBlickWeg = false, vmin = Infinity;
    for (let i = 1; i <= 600 && weg === null; i++) { const z = { seg: a.seg, d: a.d, quer: null }; T.w.schritt(); const b = im_blick(kasten_t(z, l), T.w.spieler, si);
      if (!T.V.autos.includes(a)) { weg = i / 30; imBlickWeg = b; } else { vmin = Math.min(vmin, a.v); if (!im_blick(kasten_t(a, l), T.w.spieler, si) && draussen === null) draussen = i / 30; } }
    if (!(vmin > 1)) f.push('Fall falsch gebaut: Wagen fährt nicht (v ' + vmin.toFixed(1) + ')');
    if (weg === null) f.push('fahrend: nicht entfernt'); else { if (imBlickWeg) f.push('fahrend: mit einem Teil im Kreis entfernt (nach ' + weg.toFixed(1) + ' s)'); if (draussen === null || weg - draussen > SOLL.d_nach_s) f.push('fahrend: erst ' + (draussen === null ? '–' : (weg - draussen).toFixed(1)) + ' s nach dem Verlassen des Kreises entfernt (Soll höchstens ' + SOLL.d_nach_s + ' s)'); }
    t.push('fahrend weg nach ' + (weg === null ? '–' : weg.toFixed(1) + ' s') + (draussen !== null && weg !== null ? ' (' + Math.max(0, weg - draussen).toFixed(1) + ' s nach dem Verlassen)' : '')); }
  // Erzeugen: Kreis 330 m → nichts; Kreis 180,4 m → Wagen, keiner im Kreis
  for (const [h, minuten] of [[SOLL.d_hoch, 1], [SOLL.d_mittel, 3]]) { const Rr = SOLL.drauf(h), sk = kreis(Rr), T = welt(72, 14, { sicht: sk }), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0, tempo: 0 });
    const bekannt = new Set(); let neu = 0, im = 0;
    for (let i = 0; i < minuten * 1800; i++) { T.w.schritt(); for (const a of T.V.autos) if (!bekannt.has(a.nr)) { bekannt.add(a.nr); neu++; if (im_blick(kasten_t(a, len_t(a)), T.w.spieler, sk)) im++; } }
    if (Rr > 230 + 20 ? neu > 0 : neu < SOLL.d_erzeugt_min) f.push('Kreis ' + Rr.toFixed(1) + ' m: ' + neu + ' Wagen erzeugt (Soll ' + (Rr > 250 ? '0' : 'mindestens ' + SOLL.d_erzeugt_min) + ')');
    if (im) f.push('Kreis ' + Rr.toFixed(1) + ' m: ' + im + ' von ' + neu + ' Wagen im Kreis erschienen'); t.push('Kreis ' + Rr.toFixed(1) + ' m: ' + neu + ' erzeugt, ' + im + ' im Kreis'); }
  pruef(P_('V6'), !f.length, f.length ? f.concat([t.join(', ')]) : [S.id + ', Kreis ' + R + ' m: ' + t.join(', ')]);
}

// ================= V7 Umriss des Wagens: was der Kern als „ganzen Wagen“ abfragt, gegen den eigenen Kasten =================
// Jeder Punkt des Kerns liegt im eigenen Kasten (5 cm), jede eigene Ecke hat einen Kern-Punkt (5 cm), auf den Längsseiten liegen die Punkte höchstens 1 m auseinander.
// Stichprobe: ein dichter Lauf am Bahnhof (Wagen auf gerader Strecke, beim Spurwechsel, im Bogen – jeweils mit dem Heck auf derselben Linie) und der Wagen, der erst entstehen soll (umrissBei).
if (will('V7')) {
  const f = [], n = { gerade: 0, quer: 0, bogen: 0, heck_davor: 0 }, schl = { aus: 0, ecke: 0, luecke: 0 }, bsp = [];
  // Fassung 8b (Lauf 15, nach dem zweiten Prüfer): gebaute Lagen – sv Abweichung, ng Anzahl je Lage, nah: davon mit der Nase höchstens 2 m vor der Wagenlänge (d ≥ l − 2)
  const sv = { aus: 0, ecke: 0, luecke: 0 }, ng = { her: 0, her_nah: 0, quer: 0, quer_nah: 0 };
  // seitlicher Versatz eines halben Spurwechsels (3 m, t = 0,75 von 1,5 s) quer zur Spur am Ort der Nase
  const quer_bei = (seg, d) => { const P = linie_von(seg), n0 = punkt(P, d), n1 = punkt(P, d + 0.5), ln = Math.hypot(n1.x - n0.x, n1.y - n0.y) || 1; return { dx: -(n1.y - n0.y) / ln * 3, dy: (n1.x - n0.x) / ln * 3, t: 0.75 }; };
  const gebaut = (v, was) => { for (const k in sv) sv[k] = Math.max(sv[k], v[k]); if ((v.aus > SOLL.kern_genau || v.ecke > SOLL.kern_genau) && bsp.length < 8) bsp.push(was + ': außen ' + v.aus.toFixed(2) + ', Ecke ' + v.ecke.toFixed(2) + ' m'); };
  const T = welt(81, 14, { faktor: 3 }), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0, tempo: 0 });
  if (typeof T.V.teile !== 'function') f.push('der Kern hat teile(a) nicht');
  else for (let i = 0; i < 9000 && (i < 2700 || n.quer < SOLL.u_min.quer * 4); i++) { T.w.spieler.blick += 0.0035; T.spur.sieh(T.V); T.w.schritt(); T.spur.sieh(T.V); if (i % 5) continue;
    for (const a of T.V.autos) { const l = len_t(a), art = a.d < l ? 'heck_davor' : a.quer ? 'quer' : a.seg[0] === 'B' ? 'bogen' : 'gerade'; n[art]++;
      const v = vergleiche(T.V.teile(a), kasten_t(a, l, T.spur.von(a))); for (const k in schl) schl[k] = Math.max(schl[k], v[k]);
      // (b) Fassung 8b: ein Wagen, der aus einem Bogen in die Spur gekommen ist (Heck noch auf dem Bogen, eigene Spur kennt die Linie davor), beginnt hier gedacht einen Spurwechsel:
      // die Nase gleitet, das Heck bleibt auf dem gefahrenen Weg (hinten() im Kern). Kurz gesetzt, ohne Schritt, zurückgesetzt.
      if (a.seg[0] === 'S' && a.d < l && !a.quer && !a.vorbei && !a.platz && !a.links && T.spur.von(a).length >= 2 && (ng.quer < 200 || (a.d >= l - 2 && ng.quer_nah < 60))) {
        const qz = quer_bei(a.seg, a.d); a.quer = qz; const vq = vergleiche(T.V.teile(a), kasten_t({ seg: a.seg, d: a.d, quer: qz }, l, T.spur.von(a))); a.quer = null;
        ng.quer++; if (a.d >= l - 2) ng.quer_nah++; gebaut(vq, 'Spurwechsel mit dem Heck auf ' + T.spur.von(a)[1] + ' (' + a.seg + ' d ' + a.d.toFixed(1) + ' l ' + l + ')'); }
      if ((v.aus > SOLL.kern_genau || v.ecke > SOLL.kern_genau || v.luecke > SOLL.kern_raster + SOLL.kern_genau) && bsp.length < 4) bsp.push(art + ' ' + a.klasse + ' (' + a.seg + ' ' + a.d.toFixed(1) + '): außen ' + v.aus.toFixed(2) + ', Ecke ' + v.ecke.toFixed(2) + ', Lücke ' + v.luecke.toFixed(2) + ' m'); } }
  for (const k in n) if (n[k] < SOLL.u_min[k]) f.push('Fall leer: nur ' + n[k] + ' Wagen der Art „' + k + '“ (Soll mindestens ' + SOLL.u_min[k] + ')');
  // der Wagen, der erst entstehen soll: Nase bei d auf einer Spur, auch dicht hinter dem Spuranfang (Heck davor, gerade nach hinten)
  let nb = 0; const sb = { aus: 0, ecke: 0, luecke: 0 }, Z = new K3.Zufall(82), spuren = [...T.V.seg.values()].filter(s => s.art === 'spur' && s.L.l > 12);
  if (typeof T.V.umrissBei !== 'function') f.push('der Kern hat umrissBei(seg, d, l) nicht');
  else for (let i = 0; i < SOLL.u_bei; i++) { const s = spuren[Z.ganz(spuren.length)], l = [2.1, 4.4, 7.5, 12, 18.1][i % 5], d = i % 3 === 0 ? Z.zwischen(0, l) : Z.zwischen(0, s.L.l); nb++;
    const v = vergleiche(T.V.umrissBei(s.id, d, l), kasten_t({ seg: s.id, d, quer: null }, l)); for (const k in sb) sb[k] = Math.max(sb[k], v[k]);
    if ((v.aus > SOLL.kern_genau || v.ecke > SOLL.kern_genau || v.luecke > SOLL.kern_raster + SOLL.kern_genau) && bsp.length < 6) bsp.push('umrissBei ' + s.id + ' d ' + d.toFixed(1) + ' l ' + l + ': außen ' + v.aus.toFixed(2) + ', Ecke ' + v.ecke.toFixed(2) + ', Lücke ' + v.luecke.toFixed(2) + ' m'); }
  // Fassung 8 (Lauf 15, 30.11.2026; 8b nach dem zweiten Prüfer, b15-zweiter-pruefer.md): zwei Lagen, die im Verkehr selten sind, die der Kern aber rechnet (gezählt in Lauf 15:
  // im Langlauf V4 Heck vor der ersten Linie 0-mal, Spurwechsel mit dem Heck auf der Linie davor 2 von 65 450 Spurwechsel-Schritten; V8 setzt Wagen mit dem Heck vor der ersten Linie
  // 7 647-mal). Die Gegenproben C10 und C12 blieben deshalb grün (b15-verkehr-b1-v7.txt).
  //  (a) Heck vor der ersten Linie: neuer Wagen (kein a.her) dicht hinter dem Anfang einer Spur, Nase bei 0,15 l, 0,5 l, l − 1,5 und l − 0,5 m – das Heck liegt gerade nach hinten
  //  (b) Spurwechsel mit dem Heck auf der Linie davor: oben in der Schleife an Wagen des Verkehrs nach einem Bogen
  if (typeof T.V.teile === 'function') { const ss = [...T.V.seg.values()].filter(s_ => s_.art === 'spur' && s_.L.l > 30);
    for (const s_ of ss) { if (ng.her >= 4 * SOLL.u_min.heck_davor) break;
      for (const l of [4.4, 12]) for (const d of [0.15 * l, 0.5 * l, l - 1.5, l - 0.5]) { const X = setze(T, s_.id, d, { v: 0, klasse: l > 6 ? 'gross' : 'normal', laenge: l, weg: [] }); if (!X) continue;
        if (!(X.her && X.her.length)) { ng.her++; if (d >= l - 2) ng.her_nah++; gebaut(vergleiche(T.V.teile(X), kasten_t({ seg: X.seg, d: X.d, quer: null }, l, [X.seg])), 'Heck vor der ersten Linie ' + X.seg + ' d ' + X.d.toFixed(1) + ' l ' + l); }
        T.V.entferne(X); } } }
  for (const [k, m] of [['her', 4 * SOLL.u_min.heck_davor], ['her_nah', SOLL.u_min.heck_davor], ['quer', SOLL.u_min.heck_davor], ['quer_nah', SOLL.u_min.quer]])
    if (ng[k] < m) f.push('Fall leer: nur ' + ng[k] + ' gebaute Wagen „' + { her: 'Heck vor der ersten Linie', her_nah: 'Heck vor der ersten Linie, d ≥ l − 2', quer: 'Spurwechsel mit dem Heck auf der Linie davor', quer_nah: 'Spurwechsel mit dem Heck davor, d ≥ l − 2' }[k] + '“ (Soll mindestens ' + m + ')');
  for (const [nm, s] of [['Wagen im Verkehr', schl], ['Wagen vor dem Entstehen', sb], ['Gebaute Wagen (Heck vor der ersten Linie, Spurwechsel mit dem Heck davor)', sv]]) { if (s.aus > SOLL.kern_genau) f.push(nm + ': Punkt des Kerns ' + s.aus.toFixed(2) + ' m außerhalb des eigenen Kastens'); if (s.ecke > SOLL.kern_genau) f.push(nm + ': eigene Ecke ' + (s.ecke === Infinity ? 'ohne' : s.ecke.toFixed(2) + ' m vom nächsten') + ' Punkt des Kerns'); if (s.luecke > SOLL.kern_raster + SOLL.kern_genau) f.push(nm + ': Lücke auf der Längsseite ' + (s.luecke === Infinity ? '∞' : s.luecke.toFixed(2)) + ' m (Soll höchstens ' + SOLL.kern_raster + ')'); }
  const t = n.gerade + ' gerade, ' + n.quer + ' beim Spurwechsel, ' + n.bogen + ' im Bogen, ' + n.heck_davor + ' mit dem Heck auf der Linie davor: außen ' + schl.aus.toFixed(3) + ', Ecke ' + schl.ecke.toFixed(3) + ', Lücke ' + schl.luecke.toFixed(2) + ' m | vor dem Entstehen ' + nb + ': außen ' + sb.aus.toFixed(3) + ', Ecke ' + sb.ecke.toFixed(3) + ', Lücke ' + sb.luecke.toFixed(2) + ' m | gebaut ' + ng.her + ' Heck vor der ersten Linie (' + ng.her_nah + ' mit d ≥ l − 2), ' + ng.quer + ' Spurwechsel mit dem Heck auf der Linie davor (' + ng.quer_nah + ' mit d ≥ l − 2): außen ' + sv.aus.toFixed(3) + ', Ecke ' + sv.ecke.toFixed(3) + ' m';
  pruef(P_('V7'), !f.length, f.length ? f.concat(bsp, [t]) : [t]);
}

// ================= V8 / V9 lange Wagen an der Kreuzung (B1b) =================
// Eine Welt für alle Szenen; alle Ampeln grün (die Freigabe am Knoten wird geprüft, nicht die Phasen). Vor jeder Szene werden alle Wagen entfernt.
function kreuzwelt(saat) { const T = welt(saat, 12, { faktor: 0, sicht: () => true }); T.V.licht = () => 'gruen'; Object.assign(T.w.spieler, { x: -5000, y: -5000, blick: 0, tempo: 0 }); return T; }
function leere(T) { for (const a of [...T.V.autos]) T.V.entferne(a); T.spur = new Spur(); T.V.stoesse = []; T.V.z.zusammenstoss = 0; T.V.z.streift_geparkt = 0; }
const spurId = v => 'S' + v[0] + '_' + v[1];
const heckDbg = (xi, X, L, Lx) => xi === 0 ? -1 : xi === 1 ? X.d - L : Lx[1] + X.d - L;

// V8: An jedem 40. Paar (Linksbogen b, feindlicher Bogen j) der ganzen Stadt fährt ein langer Wagen X durch j, ein Pkw A will durch b. Drei Abläufe: X fährt normal, X fährt langsam,
// X muss hinter der Kreuzung halten – ein Hindernis (wie das Auto des Spielers oder ein Läufer) steht 12 s lang so in seiner Ausfahrt, dass sein Heck auf dem Konfliktpunkt
// liegen bleibt; es erscheint, sobald X im Bogen ist. Vierter Ablauf „weg“: der haltende X wird nach 8 s aus dem Verkehr genommen. Sechs Anfahrten von A.
// Nie darf A in den Kasten von X fahren – gemessen mit eigenen Kästen auf dem gefahrenen Weg, sobald A seine Haltelinie überfahren hat; der Kern zählt jeden Zusammenstoß,
// den es gab, und keinen, den es nicht gab; ist X in die Kreuzung gefahren, sind nach 45 s beide durch (A wartet nicht für immer auf ein Heck).
// Fall trifft zu: A war näher als 25 m an seiner Linie oder im Bogen, während das Heck von X noch vor oder auf dem Konfliktpunkt lag.
// Nicht hier gewertet, nur gezählt (eigene Befunde, damit sie keine Gegenprobe verdecken – F76): „schwenkt“ = der starre Kasten des Langen schneidet die Kurve und berührt A, der noch
// vor seiner Haltelinie steht (Schleppkurve, Paket B1d); „Gasse“ = X kommt nie aus seiner Spur, weil A in dieselbe einspurige Gasse will (gegenseitige Sperre, Paket B3).
if (will('V8')) {
  const f = [], T = kreuzwelt(91), V = T.V, paare = [];
  for (const b of N0.boegen) if (b.art === 'links') for (const [j, sH, sD] of b.feinde) { const fb = N0.boegen[j]; if (fb.von[0] === b.von[0] || (fb.nach[0] === b.nach[0] && fb.nach[1] === b.nach[1])) continue; paare.push([b.id, j, sH, sD]); }
  const z = {}, bsp = { stoss: [], kern: [], haengt: [] }; let szenen = 0;
  for (let i = 0; i < paare.length; i += SOLL.k_jedes) { const [bid, j, sH, sD] = paare[i], b = N0.boegen[bid], fb = N0.boegen[j];
    const xs = [spurId(fb.von), 'B' + j, spurId(fb.nach)], as = [spurId(b.von), 'B' + bid, spurId(b.nach)], Lx = xs.map(laenge_von), La = as.map(laenge_von);
    if (Lx[0] < 30 || Lx[2] < 12) continue;
    for (const L of SOLL.k_laengen) for (const ablauf of ['normal', 'langsam', 'halt', 'weg']) for (const [dA, vA] of SOLL.k_anfahrt) {
      if (La[0] < dA + 6) continue;
      leere(T);
      const X = setze(T, xs[0], Lx[0] - 25, { v: 4, klasse: 'gross', laenge: L, weg: [j], wunsch: ablauf === 'langsam' ? 0.35 : 0.8 });
      // Halt: die Nase von X soll so in der Ausfahrt stehen, dass das Heck 1 m vor dem Konfliktpunkt liegt; liegt die Nase dann noch im Bogen, gibt es den Ablauf hier nicht
      const nase = L + sD - 1 - Lx[1], haelt = ablauf === 'halt' || ablauf === 'weg'; if (haelt && (nase < 1 || nase > Lx[2] - 6)) continue;
      V.hindernisse = [];
      const A = setze(T, as[0], La[0] - dA, { v: dA > 1 ? V.seg.get(as[0]).v0 * vA : 0, klasse: 'normal', weg: [bid] });
      if (!X || !A) continue;
      const k = L + ' m ' + ablauf, e = z[k] = z[k] || { n: 0, stoss: 0, schwenkt: 0, kern: 0, falsch: 0, haengt: 0, gasse: 0, trifft: 0 }; e.n++; szenen++;
      let stoss = false, schwenkt = false, haltSeit = null, trifftZu = false, xDurch = false, aDurch = false, xDrin = false;
      for (let s = 0; s < SOLL.k_szene_s * 30; s++) {
        if (haelt && haltSeit === null && X.seg === xs[1]) { const H = punkt(linie_von(xs[2]), nase + 3.2); V.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; haltSeit = s; }
        if (haltSeit !== null && s - haltSeit >= SOLL.k_halt_s * 30) V.hindernisse = [];
        // weg: der haltende Lange wird nach 8 s aus dem Verkehr genommen (wie von der Blase oder einem anderen Kern) – danach darf sein Heck niemanden mehr sperren
        if (ablauf === 'weg' && haltSeit !== null && s - haltSeit === SOLL.k_weg_s * 30 && V.autos.includes(X)) { V.entferne(X); V.hindernisse = []; }
        T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V);
        const xi = xs.indexOf(X.seg), ai = as.indexOf(A.seg), xda = V.autos.includes(X), ada = V.autos.includes(A);
        if (!xda || xi < 0 || (xi === 2 && X.d > L + 6)) xDurch = true; if (!ada || ai < 0 || (ai === 2 && A.d > 4.4 + 6)) aDurch = true;
        if (xDurch && aDurch) break;
        if (!xda || !ada) continue;
        const kx = kasten_t(X, L, T.spur.von(X)), ka = kasten_t(A, 4.4, T.spur.von(A));
        if (xi >= 1) xDrin = true;
        if (trifft(kx, ka)) { if (!stoss && !schwenkt) { if (ai >= 1 && xi >= 1) stoss = true; else schwenkt = true; if (process.env.B1_DBG) console.log('DBG', k, bid, j, dA, 'ai', ai, 'xi', xi, 'A.d', A.d.toFixed(1), 'X.d', X.d.toFixed(1), 'A.v', A.v.toFixed(1), 'X.v', X.v.toFixed(1), 'heck', heckDbg(xi, X, L, Lx).toFixed(1), 'sD', sD.toFixed(1), 'sH', sH.toFixed(1)); } }
        // Heck von X noch vor oder auf dem Konfliktpunkt (Ort des Hecks längs des Bogens j: negativ = noch in der Spur davor)
        const heck = xi === 0 ? -1 : xi === 1 ? X.d - L : xi === 2 ? Lx[1] + X.d - L : Infinity;
        if (xi >= 1 && heck < sD && ((ai === 0 && La[0] - A.d < 25) || ai === 1)) trifftZu = true;
      }
      if (trifftZu) e.trifft++;
      if (stoss) { e.stoss++; if (bsp.stoss.length < 5) bsp.stoss.push(k + ', Bogen ' + bid + ' gegen ' + j + ' (' + fb.art + ', Knoten ' + b.knoten + ' ' + N0.knoten[b.knoten].regel + '), Anfahrt ' + dA + ' m'); }
      if (schwenkt && !stoss) e.schwenkt++;
      if (V.z.zusammenstoss && !stoss && !schwenkt) { e.falsch++; if (bsp.kern.length < 4) bsp.kern.push(k + ', Bogen ' + bid + ' gegen ' + j + ', Anfahrt ' + dA + ' m: Kern zählt ' + V.z.zusammenstoss + ', eigene Kästen berühren sich nie'); }
      if ((stoss || schwenkt) && !V.z.zusammenstoss) e.kern++;
      if (!xDrin && !xDurch) e.gasse++;
      else if (!xDurch || !aDurch) { e.haengt++; if (bsp.haengt.length < 4) bsp.haengt.push(k + ', Bogen ' + bid + ' gegen ' + j + ', Anfahrt ' + dA + ' m: ' + (!aDurch ? 'A' : '') + (!xDurch ? 'X' : '') + ' nach ' + SOLL.k_szene_s + ' s nicht durch'); }
    } }
  const sum = k => Object.values(z).reduce((s, e) => s + e[k], 0);
  if (szenen < SOLL.k_szenen_min) f.push('Fall leer: nur ' + szenen + ' Szenen (Soll mindestens ' + SOLL.k_szenen_min + ')');
  if (sum('trifft') < SOLL.k_treffer_min) f.push('Fall leer: nur in ' + sum('trifft') + ' Szenen lag das Heck vor dem Konfliktpunkt, als der Linksabbieger kam (Soll mindestens ' + SOLL.k_treffer_min + ')');
  for (const L of SOLL.k_laengen) for (const ab of ['normal', 'langsam', 'halt', 'weg']) if (!z[L + ' m ' + ab] || !z[L + ' m ' + ab].trifft) f.push('Fall leer: ' + L + ' m ' + ab);
  if (sum('stoss')) f.push(sum('stoss') + ' von ' + szenen + ' Szenen mit Zusammenstoß (eigene Kästen): ' + Object.entries(z).filter(x => x[1].stoss).map(x => x[0] + ' ' + x[1].stoss + '/' + x[1].n).join(', ') + ' – z. B. ' + bsp.stoss.join('; '));
  if (sum('kern')) f.push(sum('kern') + ' Zusammenstöße, die der Kern nicht zählt');
  if (sum('falsch')) f.push(sum('falsch') + ' Szenen, in denen der Kern einen Zusammenstoß zählt, den es nicht gab (Heck falsch gelegt): ' + bsp.kern.join('; '));
  if (sum('haengt')) f.push(sum('haengt') + ' Szenen, in denen ein Wagen nach ' + SOLL.k_szene_s + ' s nicht durch ist: ' + bsp.haengt.join('; '));
  const t = szenen + ' Szenen an ' + Math.ceil(paare.length / SOLL.k_jedes) + ' von ' + paare.length + ' Paaren, in ' + sum('trifft') + ' kam der Linksabbieger, als das Heck noch vor dem Konfliktpunkt lag: Zusammenstöße ' + sum('stoss') + ', vom Kern falsch gezählt ' + sum('falsch') + ', nicht gezählt ' + sum('kern') + ', hängt ' + sum('haengt') +
    ' | nicht gewertet: schwenkt über den Wartenden ' + sum('schwenkt') + ' (B1d), gegenseitige Sperre an der Gasse ' + sum('gasse') + ' (B3)';
  pruef(P_('V8'), !f.length, f.length ? f.concat([t]) : [t]);
}

// V9: Ein langer Wagen fährt allein durch jeden 40. Bogen der Stadt. In jedem Rechenschritt liegt der Umriss des Kerns im eigenen Kasten, dessen Heck auf dem gefahrenen Weg liegt
// (Spur davor → Bogen → Spur danach), nicht gerade nach hinten über die Kreuzung. Gezählt nach Lage: Nase im Bogen und Heck davor; Nase hinter dem Bogen und Heck noch im Bogen oder davor.
if (will('V9')) {
  const f = [], T = kreuzwelt(95), V = T.V, n = { im_bogen: 0, nach_bogen: 0 }, schl = { im_bogen: 0, nach_bogen: 0 }, bsp = []; let boegen = 0, hn = 0, hweit = 0, hschl = 0;
  if (typeof V.teile !== 'function') f.push('der Kern hat teile(a) nicht'); else if (typeof V.heckIm !== 'function') f.push('der Kern hat heckIm(a, bogen) nicht');
  // jeder 40. Bogen, dazu alle Bögen in eine Stummelspur (kürzer als 14 m): dort ist die Nase eines langen Wagens schon zwei Linien weiter, während das Heck noch im Bogen liegt
  else for (const j of [...new Set(N0.boegen.filter((b, i) => i % SOLL.g_jedes === 0 || (!KURZ || i % 3 === 0) && laenge_von(spurId(b.nach)) < 14).map(b => b.id))]) { const fb = N0.boegen[j], xs = [spurId(fb.von), 'B' + j, spurId(fb.nach)], Lx = xs.map(laenge_von); if (Lx[0] < 30) continue; boegen++;
    for (const L of SOLL.k_laengen) { leere(T); const X = setze(T, xs[0], Lx[0] - 6, { v: 3, klasse: 'gross', laenge: L, weg: [j], wunsch: 0.8 }); if (!X) continue;
      for (let s = 0; s < 40 * 30; s++) { T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V); if (!V.autos.includes(X)) break; const tr = T.spur.von(X), bi = tr.indexOf(xs[1]);
        // Ort des Hecks längs des Bogens j, solange es ihn nicht verlassen hat – auch wenn die Nase schon zwei Linien weiter ist (Stummelspur hinter der Kreuzung)
        if (bi >= 1 && s % 3 === 0) { let m = X.d - L + Lx[1]; for (let q = 1; q < bi; q++) m += laenge_von(tr[q]); if (m < Lx[1]) { hn++; if (bi >= 2) hweit++; hschl = Math.max(hschl, Math.abs(V.heckIm(X, V.seg.get(xs[1])) - m)); } else if (bi >= 2) break; }
        if (tr.length > 5 || (bi < 0 && X.seg !== xs[0]) || (bi === 1 && X.d > L + 1)) break; if (bi >= 2) continue; if (s % 3 || X.d >= L || X.seg === xs[0]) continue;
        const art = X.seg === xs[1] ? 'im_bogen' : 'nach_bogen', v = vergleiche(V.teile(X), kasten_t(X, L, tr)), ab = Math.max(v.aus, v.ecke); n[art]++;
        if (ab > schl[art]) { schl[art] = ab; if (ab > SOLL.kern_genau) bsp.unshift(L + ' m, Bogen ' + j + ' (' + fb.art + '), ' + (art === 'im_bogen' ? 'Nase im Bogen' : 'Nase ' + X.d.toFixed(1) + ' m hinter dem Bogen') + ': ' + ab.toFixed(2) + ' m daneben'); } } } }
  for (const k in n) { if (n[k] < SOLL.g_schritte_min) f.push('Fall leer: nur ' + n[k] + ' Schritte „' + k + '“ (Soll mindestens ' + SOLL.g_schritte_min + ')'); if (schl[k] > SOLL.kern_genau) f.push((k === 'im_bogen' ? 'Nase im Bogen' : 'Nase hinter dem Bogen') + ': Kasten des Kerns bis ' + (schl[k] === Infinity ? '∞' : schl[k].toFixed(2)) + ' m neben dem gefahrenen Weg (Soll höchstens ' + SOLL.kern_genau + ')'); }
  if (hn < SOLL.g_schritte_min / 2 || !hweit) f.push('Fall leer: Heck im Bogen nach dem Verlassen nur ' + hn + ' Schritte, davon ' + hweit + ' mit der Nase zwei Linien weiter');
  if (hschl > SOLL.kern_genau) f.push('Ort des Hecks längs des Bogens: Kern ' + hschl.toFixed(2) + ' m neben der eigenen Rechnung');
  const t = 'Ort des Hecks im verlassenen Bogen ' + hn + ' Schritte (' + hweit + ' mit der Nase zwei Linien weiter), Abweichung ' + hschl.toFixed(3) + ' m | ' + boegen + ' Bögen × ' + SOLL.k_laengen.length + ' Längen: ' + n.im_bogen + ' Schritte mit der Nase im Bogen (größte Abweichung ' + schl.im_bogen.toFixed(3) + ' m), ' + n.nach_bogen + ' dahinter (' + schl.nach_bogen.toFixed(3) + ' m)';
  pruef(P_('V9'), !f.length, f.length ? f.concat(bsp.slice(0, 4), [t]) : [t]);
}

// V10: Der Lange X fährt durch einen Bogen und muss dahinter halten (Hindernis in der Ausfahrt, 12 s); sein Heck liegt noch 1,5 m in der Spur, aus der er kam. Der Hintermann F (Pkw)
// kommt in derselben Spur und will (gleich) durch denselben Bogen oder (anders) durch einen anderen Bogen aus dieser Spur. Nie darf F in den Kasten von X fahren; fährt X weiter,
// kommt auch F durch. Nicht geprüft, weil auf Karte 3 nicht möglich: Spurwechsel neben das Heck – Bögen aus mehrspurigen Richtungen sind mindestens 10,9 m lang (gezählt 27.11.,
// zwei kürzere hängen an 2-m-Stummeln), das Heck einer 18,1-m-Bahn liegt dahinter höchstens 6,2 m in der Spur, und auf den letzten 6 m wechselt der Kern die Spur nicht.
if (will('V10')) {
  const f = [], T = kreuzwelt(97), V = T.V, z = {}, bsp = { stoss: [], haengt: [] }; let szenen = 0;
  const eine = (j, L, art) => { const fb = N0.boegen[j], xs = [spurId(fb.von), 'B' + j, spurId(fb.nach)], Lx = xs.map(laenge_von);
    const raus = N0.boegen.filter(b => b.von[0] === fb.von[0] && b.von[1] === fb.von[1] && b.id !== j);
    const nase = L - Lx[1] - SOLL.n_heck, startX = Lx[0] - 8, startF = startX - L - SOLL.n_abstand;
    if (Lx[0] < 30 || nase < 1 || nase > Lx[2] - 6 || startF < 3 || (art === 'anders' && !raus.length)) return;
    leere(T); V.hindernisse = [];
    const X = setze(T, xs[0], startX, { v: 3, klasse: 'gross', laenge: L, weg: [j], wunsch: 0.8 }), fseg = xs[0]; if (!X) return;
    const F = setze(T, fseg, Math.min(startF, laenge_von(fseg) - 12), { v: V.seg.get(fseg).v0 * 0.7, klasse: 'normal', weg: [art === 'anders' ? raus[0].id : j] }); if (!F) return;
    const k = L + ' m ' + art, e = z[k] = z[k] || { n: 0, stoss: 0, kern: 0, falsch: 0, haengt: 0, trifft: 0 }; e.n++; szenen++;
    let stoss = false, haltSeit = null, xDurch = false, fDurch = false, heckInSpur = false;
    for (let s = 0; s < SOLL.k_szene_s * 30; s++) {
      if (haltSeit === null && X.seg === xs[1]) { const H = punkt(linie_von(xs[2]), nase + 3.2); V.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; haltSeit = s; }
      if (haltSeit !== null && s - haltSeit >= SOLL.k_halt_s * 30) V.hindernisse = [];
      T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V);
      const xda = V.autos.includes(X), xi = xs.indexOf(X.seg);
      if (!xda || xi < 0 || (xi === 2 && X.d > L + 6)) xDurch = true;
      const fda = V.autos.includes(F), ftr = T.spur.von(F); if (!fda || ftr.length >= 3 || (ftr.length === 2 && ftr[0][0] === 'S')) fDurch = true;
      if (xDurch && fDurch) break; if (!xda || !fda) continue;
      // Fall trifft zu: X steht (v unter 0,3) mit der Nase in der Ausfahrt und dem Heck in der alten Spur, während F noch in dieser Richtung fährt
      if (xi === 2 && X.v < 0.3 && X.d < L - Lx[1] && F.seg[0] === 'S' && ftr.length === 1) heckInSpur = true;
      if (trifft(kasten_t(X, L, T.spur.von(X)), kasten_t(F, 4.4, ftr))) stoss = true;
    }
    if (heckInSpur) e.trifft++;
    if (stoss) { e.stoss++; if (bsp.stoss.length < 5) bsp.stoss.push(k + ', Bogen ' + j + ' (' + fb.art + ', Knoten ' + fb.knoten + ')'); }
    if (V.z.zusammenstoss && !stoss) e.falsch++; if (stoss && !V.z.zusammenstoss) e.kern++;
    if (!xDurch || !fDurch) { e.haengt++; if (bsp.haengt.length < 4) bsp.haengt.push(k + ', Bogen ' + j + ': ' + (!fDurch ? 'F' : '') + (!xDurch ? 'X' : '') + ' nach ' + SOLL.k_szene_s + ' s nicht durch'); }
  };
  // Fassung 4 (Befund 12 des zweiten Prüfers B1b–B1d: im Kurzmodus war V10 am unveränderten Kern rot – „Fall leer: 12 m“): der Bus ist nur an wenigen Bögen länger als der Bogen,
  // darum für ihn jeder Bogen (die übrigen fallen in eine() ohne Rechnung heraus), für die Bahn jeder n_jedes-te
  for (let j = 0; j < N0.boegen.length; j++) for (const L of SOLL.n_laengen) if (L < 18 || j % SOLL.n_jedes === 0) for (const art of ['gleich', 'anders']) eine(j, L, art);
  const sum = k => Object.values(z).reduce((s, e) => s + e[k], 0);
  if (szenen < SOLL.n_szenen_min) f.push('Fall leer: nur ' + szenen + ' Szenen (Soll mindestens ' + SOLL.n_szenen_min + ')');
  // jede Art mit der Bahn (18,1 m); der Bus (12 m) ist nur an wenigen Bögen länger als der Bogen – für ihn genügt eine Art
  for (const art of ['gleich', 'anders']) if (!z['18.1 m ' + art] || !z['18.1 m ' + art].trifft) f.push('Fall leer: 18.1 m ' + art + ' (' + (z['18.1 m ' + art] ? z['18.1 m ' + art].n : 0) + ' Szenen, in keiner stand das Heck in der Spur, als der Hintermann kam)');
  if (!Object.entries(z).some(x => x[0].startsWith('12 m') && x[1].trifft)) f.push('Fall leer: 12 m (in keiner Szene stand das Heck in der Spur, als der Hintermann kam)');
  if (sum('stoss')) f.push(sum('stoss') + ' von ' + szenen + ' Szenen mit Zusammenstoß (eigene Kästen): ' + Object.entries(z).filter(x => x[1].stoss).map(x => x[0] + ' ' + x[1].stoss + '/' + x[1].n).join(', ') + ' – z. B. ' + bsp.stoss.join('; '));
  if (sum('kern')) f.push(sum('kern') + ' Zusammenstöße, die der Kern nicht zählt'); if (sum('falsch')) f.push(sum('falsch') + ' Szenen, in denen der Kern einen Zusammenstoß zählt, den es nicht gab');
  if (sum('haengt')) f.push(sum('haengt') + ' Szenen, in denen ein Wagen nach ' + SOLL.k_szene_s + ' s nicht durch ist: ' + bsp.haengt.join('; '));
  const t = szenen + ' Szenen (' + Object.entries(z).map(x => x[0] + ' ' + x[1].n + ', trifft zu ' + x[1].trifft).join('; ') + '): Zusammenstöße ' + sum('stoss') + ', vom Kern falsch gezählt ' + sum('falsch') + ', nicht gezählt ' + sum('kern') + ', hängt ' + sum('haengt');
  pruef(P_('V10'), !f.length, f.length ? f.concat([t]) : [t]);
}

// ================= V11 Zähler des Kerns und geparkte Wagen =================
// (a) Die Zähler „im Bild erzeugt“ und „im Bild entfernt“ leben: Wird der Kern getäuscht (die Sicht sagt erst nach dem Erzeugen „im Blick“), zählt er jeden Wagen; am Trichter
// entferne() zählt er genau die Wagen, die als „außer Sicht“ entfernt werden und doch im Blick liegen. (b) Kann keine Fahrt geplant werden, parkt keiner aus: kein geparkter Wagen verschwindet.
if (will('V11')) {
  const f = [], t = [];
  { let nach = false; const T = welt(101, 14, { sicht: () => nach }), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0, tempo: 0 });
    const neu0 = T.V.neu.bind(T.V); let erzeugt = 0; T.V.neu = (...a) => { const r = neu0(...a); if (r) { erzeugt++; nach = true; } return r; };
    for (let i = 0; i < 900; i++) { nach = false; T.w.schritt(); }
    const zb = T.B.z.im_bild_erzeugt, zv = T.V.z.im_bild_erzeugt;
    if (erzeugt < 10) f.push('Fall leer: nur ' + erzeugt + ' Wagen erzeugt'); if (zb !== erzeugt || zv !== erzeugt) f.push('getäuscht erzeugt ' + erzeugt + ' Wagen im Blick, Zähler der Blase ' + zb + ', des Verkehrs ' + zv);
    t.push('getäuscht: ' + erzeugt + ' im Blick erzeugt, gezählt ' + zb + '/' + zv); }
  { const T = welt(102, 12, { faktor: 0, sicht: () => false }), S = GERADE[2] || GERADE[0], si_ja = () => true, si_nein = () => false, z = () => T.V.z.im_bild_entfernt, bei = []; let i = 0;
    for (const [grund, si, soll] of [['blase', si_ja, 1], ['blase', si_nein, 0], ['entfernt_haengt', si_ja, 1], [undefined, si_ja, 0], ['angekommen', si_ja, 0]]) { const a = setze(T, S.id, 20 + 10 * i++, { v: 0, klasse: 'normal' }), v = z(); T.V.entferne(a, grund, si); bei.push(z() - v); if (z() - v !== soll) f.push('Trichter: entferne(a, ' + grund + ') mit Wagen ' + (si === si_ja ? 'im Blick' : 'außer Sicht') + ' zählt ' + (z() - v) + ' statt ' + soll); }
    t.push('Trichter zählt ' + bei.join(',') + ' (Soll 1,0,1,0,0)'); }
  { const T = welt(103, 14, { faktor: 3 }), [x, y] = STELLEN[0][1]; Object.assign(T.w.spieler, { x, y, blick: 0, tempo: 0 }); T.V.fahrt = () => false;
    const fest = () => { let n = 0; for (const v of T.V.belegt.values()) if (v === 'fest') n++; return n; }, f0 = fest(); const neu0 = T.V.neu.bind(T.V); let versuche = 0; T.V.neu = (seg, d, o) => { if (o && o.v === 0) versuche++; return neu0(seg, d, o); };
    for (let i = 0; i < 1800; i++) T.w.schritt();
    if (versuche < 20) f.push('Fall leer: nur ' + versuche + ' Versuche auszuparken'); if (fest() !== f0 || T.V.autos.length) f.push('ohne Fahrt: ' + (f0 - fest()) + ' geparkte Wagen verschwunden, ' + T.V.autos.length + ' Autos im Verkehr (Soll 0, 0)');
    t.push('ohne Fahrt: ' + versuche + ' Versuche auszuparken, ' + (f0 - fest()) + ' geparkte Wagen verschwunden'); }
  pruef(P_('V11'), !f.length, f.length ? f.concat([t.join(', ')]) : [t.join(', ')]);
}

// ================= V12 / V13 lange Wagen neben dem Nachbarbogen (B1c), Lkw an der Ecke (B1d) =================
// Der Kasten eines Wagens auf seinem Weg über einen Bogen: Nase s Meter ab dem Anfang des Bogens (negativ: noch in der Spur davor; über die Bogenlänge: in der Ausfahrt),
// Heck l Meter dahinter auf demselben Weg; rand macht den Kasten rundum größer. Am Anfang der Zufahrt und am Ende der Ausfahrt bleibt der Punkt stehen (kurze Spuren).
const BAHN = new Map();
function bahn_t(bid) { let B = BAHN.get(bid); if (B) return B; const b = N0.boegen[bid], segs = [spurId(b.von), 'B' + bid, spurId(b.nach)], L = segs.map(laenge_von);
  const pos = s => s < 0 ? punkt(linie_von(segs[0]), Math.max(0, L[0] + s)) : s <= L[1] ? punkt(linie_von(segs[1]), s) : punkt(linie_von(segs[2]), Math.min(L[2], s - L[1]));
  B = { b, segs, L, pos }; BAHN.set(bid, B); return B; }
function kasten_bahn(B, s, l, rand = 0) { const n = B.pos(s), h = B.pos(s - l); return { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2 + rand, hb: SOLL.breite(l) / 2 + rand }; }

// V12: Strom kurzer Wagen durch den Nachbarbogen j; ein langer Wagen X kommt an die Linie von b, sobald der erste im Bogen ist. Vergleich: dieselbe Kreuzung leer.
// Dazu „zwei Lange“: an beiden Linien steht ein langer Wagen. Nie berühren sich zwei Kästen (eigene Rechnung auf dem gefahrenen Weg).
if (will('V12')) {
  const f = [], T = kreuzwelt(112), V = T.V;
  const dPS = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const dLL = (P, Q) => { let m = Infinity; for (const p of P) for (let i = 1; i < Q.length; i++) m = Math.min(m, dPS(p, Q[i - 1], Q[i])); for (const q of Q) for (let i = 1; i < P.length; i++) m = Math.min(m, dPS(q, P[i - 1], P[i])); return m; };
  const jeK = new Map(); for (const b of N0.boegen) (jeK.get(b.knoten) || jeK.set(b.knoten, []).get(b.knoten)).push(b);
  const paare = [];
  for (const L of jeK.values()) for (const a of L) for (const b of L) {
    if (a.id === b.id || (a.von[0] === b.von[0] && a.von[1] === b.von[1]) || (a.nach[0] === b.nach[0] && a.nach[1] === b.nach[1])) continue;
    if (a.feinde.some(x => x[0] === b.id) || b.feinde.some(x => x[0] === a.id)) continue;
    paare.push([a.id, b.id, dLL(a.p, b.p) < SOLL.c_nah]); }
  // wo berühren sich ein Wagen der Länge L auf b und einer der Länge l auf j? kleinste Lage der Nase des kurzen Wagens (negativ: wartet vor seiner Linie) – oder null
  const beruehrt = (bid, L, j, l, rand) => { const A = bahn_t(bid), B = bahn_t(j); let lo = null;
    for (let sa = 0; sa <= A.L[1] + L; sa += SOLL.c_raster) { const ka = kasten_bahn(A, sa, L, rand); for (let sb = SOLL.c_warte; sb <= B.L[1] + l; sb += SOLL.c_raster) if (trifft(ka, kasten_bahn(B, sb, l, rand))) { lo = lo === null ? sb : Math.min(lo, sb); break; } } return lo; };
  const ART = new Map(), art_von = (bid, L, j) => { const k = bid + '|' + L + '|' + j; let a = ART.get(k); if (a) return a; const lo = beruehrt(bid, L, j, 4.4, 0);
    a = lo !== null ? (lo <= 0 ? 'wartend' : 'eng') : beruehrt(bid, L, j, 4.4, SOLL.c_rand) === null ? 'frei' : 'knapp'; ART.set(k, a); return a; };
  const z = {}, bsp = { stoss: [], frei: [], eng: [], haengt: [], wartend: [] }; let szenen = 0;
  const E = k => z[k] = z[k] || { n: 0, frei: 0, frei_nah: 0, frei_rot: 0, eng: 0, eng_rot: 0, knapp: 0, wartend: 0, stoss: 0, kern: 0, falsch: 0, haengt: 0, zwei: 0, verz: 0, vor: 0 };
  // eine Szene: X an der Linie von bid; strom = Schlange in j; zweiter = langer Wagen an der Linie von j. Ergebnis: Zeit bis X im Bogen, Wagen des Stroms davor, Zusammenstoß, alle durch
  const szene = (bid, j, L, strom, zweiter) => { const A = bahn_t(bid), B = bahn_t(j); leere(T); V.hindernisse = [];
    const wagen = [];
    if (strom) for (let k = 0; k < strom; k++) { const a = setze(T, B.segs[0], B.L[0] - 0.5 - k * SOLL.c_abstand, { v: 0, klasse: 'normal', weg: [j] }); if (!a) return null; wagen.push({ a, l: 4.4, drin: null }); }
    if (zweiter) { const a = setze(T, B.segs[0], B.L[0] - 0.5, { v: 0, klasse: 'gross', laenge: zweiter, weg: [j] }); if (!a) return null; wagen.push({ a, l: zweiter, drin: null }); }
    // Vorlauf: bis der erste Wagen des Stroms im Bogen ist (höchstens 4 s); dann kommt X an seine Linie
    if (strom) { let ok = false; for (let s = 0; s < 120 && !ok; s++) { T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V); ok = wagen[0].a.seg === B.segs[1]; } if (!ok) return null; wagen[0].drin = -1; }
    const X = setze(T, A.segs[0], A.L[0] - 0.5, { v: 0, klasse: 'gross', laenge: L, weg: [bid] }); if (!X) return null;
    let tX = null, vor = 0, stoss = false, durch = false;
    for (let s = 0; s < SOLL.c_szene_s * 30; s++) {
      T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V);
      const xda = V.autos.includes(X), xi = A.segs.indexOf(X.seg);
      if (tX === null && xda && xi !== 0) tX = (s + 1) / 30;
      const xDurch = !xda || xi < 0 || (xi === 2 && X.d > L + 6); let alle = xDurch;
      for (const w of wagen) { const da = V.autos.includes(w.a), wi = B.segs.indexOf(w.a.seg);
        if (w.drin === null && (!da || wi !== 0)) { w.drin = s; if (tX === null) vor++; }
        const wDurch = !da || wi < 0 || (wi === 2 && w.a.d > w.l + 6); if (!wDurch) alle = false;
        if (xda && da && !xDurch && !wDurch && trifft(kasten_t(X, L, T.spur.von(X)), kasten_t(w.a, w.l, T.spur.von(w.a)))) stoss = true; }
      // wer mit dem Heck 6 m hinter der Kreuzung ist, fährt aus der Szene (wie von der Blase entfernt): die Ausfahrt soll sich nicht an der nächsten Kreuzung stauen
      for (const w of wagen) if (V.autos.includes(w.a) && w.a.seg === B.segs[2] && w.a.d > w.l + 6) V.entferne(w.a);
      if (xda && xi === 2 && X.d > L + 6) V.entferne(X);
      if (process.env.B1_DBG && s % 150 === 149 && tX === null) { V.darf(X, V.seg.get(A.segs[0])); console.log('DBG12', bid, j, L, 't', ((s + 1) / 30).toFixed(0), 'X wartet', X.warten.toFixed(0), 'frei', X.frei, 'grund', V.grund, 'Strom vor der Linie', wagen.filter(w => w.drin === null).length); }
      if (alle) { durch = true; break; }
    }
    if (process.env.B1_DBG && !durch) console.log('DBG12 hängt', bid, j, L, 'X', V.autos.includes(X) ? X.seg + ' ' + X.d.toFixed(1) + ' v' + X.v.toFixed(1) + ' w' + X.warten.toFixed(0) : 'weg', wagen.map(w => V.autos.includes(w.a) ? w.a.seg + ' ' + w.a.d.toFixed(1) + ' w' + w.a.warten.toFixed(0) : '-').join(' | '));
    if (process.env.B1_DBG && V.z.zusammenstoss && !stoss) console.log('DBG12 kern', bid, j, L, JSON.stringify(V.stoesse.slice(0, 2)), 'X', X.nr, 'Strom', wagen.map(w => w.a.nr).join(','));
    return { tX, vor, stoss, durch, kern: V.z.zusammenstoss, rest: wagen.filter(w => w.drin === null).length };
  };
  const eine = (bid, j, nah, L, nurStrom) => { const A = bahn_t(bid), B = bahn_t(j), e = E(L + ' m');
    if (A.L[0] < L + 3 || A.L[2] < L + 8) return;
    const n = Math.min(SOLL.c_strom_max, Math.floor((B.L[0] - 3) / SOLL.c_abstand)), art = art_von(bid, L, j);
    const wo = L + ' m, Bogen ' + bid + ' (' + A.b.art + ') neben ' + j + ' (' + B.b.art + '), Knoten ' + A.b.knoten + ' ' + N0.knoten[A.b.knoten].regel;
    if (art === 'wartend') { e.wartend++; if (bsp.wartend.length < 4) bsp.wartend.push(wo); return; }
    const leer = szene(bid, j, L, 0, 0); if (!leer || leer.tX === null) return;
    if (n >= SOLL.c_strom_min && B.L[2] >= 12) { const r = szene(bid, j, L, n, 0);
      if (r) { e.n++; szenen++;
        if (r.stoss) { e.stoss++; if (bsp.stoss.length < 5) bsp.stoss.push(wo + ' [' + art + ', Strom]'); }
        if (r.stoss && !r.kern) e.kern++; if (!r.stoss && r.kern) e.falsch++;
        if (!r.durch) { e.haengt++; if (bsp.haengt.length < 4) bsp.haengt.push(wo + ' [' + art + ', Strom]: nach ' + SOLL.c_szene_s + ' s nicht alle durch'); }
        if (art === 'frei') { e.frei++; if (nah) e.frei_nah++; const verz = (r.tX === null ? SOLL.c_szene_s : r.tX) - leer.tX; e.verz = Math.max(e.verz, verz);
          if (verz > SOLL.c_frei_s) { e.frei_rot++; if (bsp.frei.length < 4) bsp.frei.push(wo + ': ' + (r.tX === null ? 'nie' : r.tX.toFixed(1) + ' s') + ' statt ' + leer.tX.toFixed(1) + ' s'); } }
        else if (art === 'eng') { e.eng++; e.vor = Math.max(e.vor, r.vor);
          if (r.vor > SOLL.c_vor_max) { e.eng_rot++; if (bsp.eng.length < 4) bsp.eng.push(wo + ': ' + r.vor + ' Wagen des Stroms vor dem Langen'); } }
        else e.knapp++; } }
    // zwei Lange: an beiden Linien ein langer Wagen (nur, wo auch der zweite dort fahren darf: der Lkw überall)
    if (!nurStrom && B.L[0] >= SOLL.p_laenge + 3 && B.L[2] >= SOLL.p_laenge + 8 && art_von(j, SOLL.p_laenge, bid) !== 'wartend') { const r = szene(bid, j, L, 0, SOLL.p_laenge);
      if (r) { e.zwei++; szenen++; const w2 = wo + ' [mit Lkw an der Nachbarlinie]';
        if (r.stoss) { e.stoss++; if (bsp.stoss.length < 5) bsp.stoss.push(w2); } if (r.stoss && !r.kern) e.kern++; if (!r.stoss && r.kern) e.falsch++;
        if (!r.durch) { e.haengt++; if (bsp.haengt.length < 4) bsp.haengt.push(w2 + ': nach ' + SOLL.c_szene_s + ' s nicht beide durch'); } } }
  };
  // Lkw überall (nahe Paare dichter), Bus auf Buslinien, Bahn auf Bahnlinien; dazu der Bus an jedem „eng“-Paar der Stadt
  let iN = 0, iF = 0, iB = 0, iT = 0; const engBus = [];
  for (const [bid, j, nah] of paare) {
    if (nah ? iN++ % SOLL.c_jedes === 0 : iF++ % SOLL.c_jedes_fern === 0) eine(bid, j, nah, 7.5);
    if (BUS_B.has(bid) && iB++ % SOLL.c_jedes_bus === 0) eine(bid, j, nah, 12);
    if (TRAM_B.has(bid) && iT++ % SOLL.c_jedes_bahn === 0) eine(bid, j, nah, 18.1);
    if (!KURZ || nah) if (art_von(bid, 12, j) === 'eng') engBus.push([bid, j, nah]);
  }
  for (const [bid, j, nah] of engBus) { const e0 = E('12 m'), v0 = e0.eng; eine(bid, j, nah, 12, true); }
  // im Spiel darf es kein Paar geben, an dem ein langer Wagen einen an der Nachbarlinie Wartenden überstreicht (alle Paare, nicht nur die Stichprobe)
  let wartend = 0; const wBsp = [];
  for (const [bid, j] of paare) for (const [L, wo] of [[7.5, true], [12, BUS_B.has(bid)], [18.1, TRAM_B.has(bid)]]) if (wo && art_von(bid, L, j) === 'wartend') { wartend++; if (wBsp.length < 4) wBsp.push(L + ' m, Bogen ' + bid + ' neben ' + j); }
  const sum = k => Object.values(z).reduce((s, e) => s + e[k], 0);
  if (!BUS_B.size || !TRAM_B.size) f.push('Fall leer: keine Bögen der Buslinien (' + BUS_B.size + ') oder der Bahnlinien (' + TRAM_B.size + ') in den Daten');
  if (szenen < SOLL.c_szenen_min) f.push('Fall leer: nur ' + szenen + ' Szenen (Soll mindestens ' + SOLL.c_szenen_min + ')');
  if (sum('frei_nah') < SOLL.c_frei_nah_min) f.push('Fall leer: nur ' + sum('frei_nah') + ' Szenen „frei“ an nahen Paaren (Soll mindestens ' + SOLL.c_frei_nah_min + ')');
  if (sum('eng') < SOLL.c_eng_min) f.push('Fall leer: nur ' + sum('eng') + ' Szenen „eng“ (Soll mindestens ' + SOLL.c_eng_min + ')');
  for (const L of [7.5, 12, 18.1]) { const e = z[L + ' m']; if (!e || !e.frei) f.push('Fall leer: ' + L + ' m (keine Szene „frei“)'); }
  if (wartend) f.push(wartend + ' Paare, an denen ein langer Wagen im Spiel einen Wartenden an der Nachbarlinie überstreicht – z. B. ' + wBsp.join('; '));
  if (sum('frei_rot')) f.push(sum('frei_rot') + ' von ' + sum('frei') + ' Szenen „frei“: der Lange wartet auf einen Strom, den er nie berühren kann (über ' + SOLL.c_frei_s + ' s länger als an der leeren Kreuzung) – z. B. ' + bsp.frei.join('; '));
  if (sum('eng_rot')) f.push(sum('eng_rot') + ' von ' + sum('eng') + ' Szenen „eng“: mehr als ' + SOLL.c_vor_max + ' Wagen des Stroms fahren vor dem wartenden Langen – z. B. ' + bsp.eng.join('; '));
  if (sum('stoss')) f.push(sum('stoss') + ' Szenen mit Zusammenstoß (eigene Kästen) – z. B. ' + bsp.stoss.join('; '));
  if (sum('kern')) f.push(sum('kern') + ' Zusammenstöße, die der Kern nicht zählt'); if (sum('falsch')) f.push(sum('falsch') + ' Szenen, in denen der Kern einen Zusammenstoß zählt, den es nicht gab');
  if (sum('haengt')) f.push(sum('haengt') + ' Szenen, in denen nach ' + SOLL.c_szene_s + ' s nicht alle durch sind: ' + bsp.haengt.join('; '));
  const t = szenen + ' Szenen an ' + paare.length + ' Paaren (' + paare.filter(p => p[2]).length + ' nah; ' + Object.entries(z).map(x => x[0] + ': frei ' + x[1].frei + ' (nah ' + x[1].frei_nah + '), eng ' + x[1].eng + ', knapp ' + x[1].knapp + ', mit Lkw daneben ' + x[1].zwei).join('; ') +
    '): frei aufgehalten ' + sum('frei_rot') + ' (größte Verzögerung ' + Math.max(0, ...Object.values(z).map(e => e.verz)).toFixed(1) + ' s), eng verhungert ' + sum('eng_rot') + ' (höchstens ' + Math.max(0, ...Object.values(z).map(e => e.vor)) +
    ' Wagen des Stroms davor), Zusammenstöße ' + sum('stoss') + ', vom Kern falsch gezählt ' + sum('falsch') + ', nicht gezählt ' + sum('kern') + ', hängt ' + sum('haengt') + '; überstreicht Wartende im Spiel: ' + wartend + ' Paare (in der Stichprobe übersprungen ' + sum('wartend') + ')';
  pruef(P_('V12'), !f.length, f.length ? f.concat([t]) : [t]);
}

// V13: (a) Alle Bordsteinplätze der Stadt werden belegt, wie es ein Aufrufer könnte (Motor, gesamt.js: V.belegt.set(id, 'fest')); was der Kern nicht annimmt, ist sein Parkverbot.
// Die eigene Rechnung führt einen 7,5-m-Kasten über jede Spur und jeden Bogen der Stadt: jeder überstrichene Platz muss gesperrt sein, und gesperrt ist nur, was ein rundum 0,1 m
// größerer Kasten überstreicht; höchstens 3 % aller Plätze. (b) Ein Lkw fährt durch die volle Stadt – an jedem 6. Bogen und hinter jedem überstrichenen Platz die ganze Spur und
// den Bogen: sein Kasten (eigene Rechnung, gefahrener Weg) berührt nie einen geparkten Wagen; der Kern zählt, was es gab. (c) Einparken: kein Parkziel auf einem überstrichenen
// Platz; sind nur solche frei, gibt es kein Parkziel.
if (will('V13')) {
  const f = [], T = kreuzwelt(113), V = T.V, PID = new Map(N0.parken.map(p => [p.id, p]));
  const PGIT = new Map(); for (const p of N0.parken) { const k = Math.floor(p.x / 16) + ',' + Math.floor(p.y / 16); (PGIT.get(k) || PGIT.set(k, []).get(k)).push(p); }
  const park_nah = (x, y) => { const r = [], gx = Math.floor(x / 16), gy = Math.floor(y / 16); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const p of PGIT.get((gx + dx) + ',' + (gy + dy)) || []) r.push(p); return r; };
  // Fassung 5 (B2, Lauf 5): dazu das längste Modell der Blase (SOLL.p_lang) auf den großen Straßen – Spuren dort und Bögen zwischen ihnen
  const streift_t = (rand, l = SOLL.p_laenge, ok = () => true) => { const R = new Map(), w_ = Math.max(8, l);
    const sieh = (k, wo) => { for (const p of park_nah(k.x, k.y)) { if (R.has(p.id) || Math.abs(p.x - k.x) > w_ || Math.abs(p.y - k.y) > w_) continue; if (trifft(k, kasten_p(p))) R.set(p.id, wo); } };
    for (const r of N0.richtungen) if (ok(r.kl)) for (const sp of r.spuren) { const id = 'S' + r.id + '_' + sp.i, P = linie_von(id), L = laenge_von(id);
      for (let d = l; d <= L; d += SOLL.p_schritt) { const n = punkt(P, d), h = punkt(P, d - l); sieh({ x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2 + rand, hb: SOLL.breite(l) / 2 + rand }, id); } }
    for (const b of N0.boegen) { if (!ok(N0.richtungen[b.von[0]].kl) || !ok(N0.richtungen[b.nach[0]].kl)) continue; const B = bahn_t(b.id); for (let s = 0; s <= B.L[1] + l; s += SOLL.p_schritt) sieh(kasten_bahn(B, s, l, rand), 'B' + b.id); }
    return R; };
  const gross_t = k => SOLL.p_lang_kl.includes(k), beide = rand => { const R = streift_t(rand); for (const [id, wo] of streift_t(rand, SOLL.p_lang, gross_t)) if (!R.has(id)) R.set(id, wo); return R; };
  const R0 = beide(0), R1 = beide(SOLL.p_rand);
  for (const p of N0.parken) V.belegt.set(p.id, 'fest');
  const gesperrt = new Set(N0.parken.filter(p => V.belegt.get(p.id) !== 'fest').map(p => p.id));
  // Fassung 4 (Befund 15): die Szenen zählen Streifer gegen die eigene Liste der Plätze, auf denen ein Wagen steht – nicht gegen die Belegung des Kerns während der Szene
  const steht_t = new Set(N0.parken.filter(p => !gesperrt.has(p.id)).map(p => p.id));
  const fehlt = [...R0.keys()].filter(id => !gesperrt.has(id)), zuviel = [...gesperrt].filter(id => !R1.has(id));
  // Abstand eines Platzes vom nächsten Ende seiner Richtung (Meter längs der Spur)
  const rlen = r => laenge_von('S' + r + '_' + N0.richtungen[r].spuren[0].i), ecke = id => { const p = PID.get(id); return Math.min(p.s, rlen(p.richtung) - p.s); };
  if (!R0.size) f.push('Fall leer: die eigene Rechnung findet keinen überstrichenen Platz');
  if (!gesperrt.size) f.push('Fall leer: der Kern sperrt keinen Platz (nimmt überall einen geparkten Wagen an)');
  if (fehlt.length) f.push(fehlt.length + ' von ' + R0.size + ' überstrichenen Plätzen sind nicht gesperrt – z. B. ' + fehlt.slice(0, 4).map(id => id + ' (auf ' + R0.get(id) + ', ' + ecke(id).toFixed(1) + ' m vor der Ecke)').join(', '));
  if (zuviel.length) f.push(zuviel.length + ' von ' + gesperrt.size + ' gesperrten Plätzen überstreicht auch ein ' + SOLL.p_rand + ' m größerer Kasten nicht (zu streng) – z. B. ' + zuviel.slice(0, 4).map(id => id + ' (' + ecke(id).toFixed(1) + ' m vor der Ecke)').join(', '));
  if (gesperrt.size > SOLL.p_anteil_max * N0.parken.length) f.push(gesperrt.size + ' von ' + N0.parken.length + ' Plätzen gesperrt (Soll höchstens ' + (100 * SOLL.p_anteil_max) + ' %)');
  // (b) Szenen: Bögen der Stichprobe und je überstrichenem Platz ein Bogen am Ende seiner Spur
  const bogenL = []; for (let j = 0; j < N0.boegen.length; j += SOLL.p_jedes) bogenL.push([j, null]);
  for (const [id, wo] of R0) { const b = wo[0] === 'B' ? N0.boegen[+wo.slice(1)] : N0.boegen.find(x => spurId(x.von) === wo); if (b) bogenL.push([b.id, id]); }
  let szenen = 0, mit = 0, kernFehlt = 0, kernFalsch = 0, haengt = 0, gezielt = 0; const beruehrt = new Set(), bsp = [];
  for (const [j, ziel] of bogenL) { const B = bahn_t(j); if (B.L[0] < 16 || B.L[2] < 20) continue;
    leere(T); V.hindernisse = [];
    const X = setze(T, B.segs[0], SOLL.p_laenge + 0.5, { v: 4, klasse: 'gross', laenge: SOLL.p_laenge, weg: [j], wunsch: 0.8 }); if (!X) continue; szenen++; if (ziel) gezielt++;
    let streift = false, durch = false;
    for (let s = 0; s < SOLL.p_szene_s * 30 && !durch; s++) { T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V);
      const xi = B.segs.indexOf(X.seg); if (!V.autos.includes(X)) { durch = true; break; } if (xi < 0 || (xi === 2 && X.d > SOLL.p_laenge + 6)) durch = true;
      const k = kasten_t(X, SOLL.p_laenge, T.spur.von(X));
      for (const p of park_nah(k.x, k.y)) if (steht_t.has(p.id) && trifft(k, kasten_p(p))) { streift = true; beruehrt.add(p.id); } }
    if (streift) { mit++; if (bsp.length < 5) bsp.push('Bogen ' + j + ' (' + B.b.art + ', Knoten ' + B.b.knoten + ')'); }
    if (streift && !V.z.streift_geparkt) kernFehlt++; if (!streift && V.z.streift_geparkt) kernFalsch++; if (!durch) haengt++;
    if (process.env.B1_DBG && !durch) { V.darf(X, V.seg.get(X.seg)); console.log('DBG13 hängt Bogen', j, B.segs.join('>'), 'L', B.L.map(x => x.toFixed(0)).join('/'), 'X', X.seg, X.d.toFixed(1), 'v', X.v.toFixed(1), 'wartet', X.warten.toFixed(0), 'grund', V.grund, 'weg', X.weg.join(',')); }
  }
  if (szenen < SOLL.p_szenen_min) f.push('Fall leer: nur ' + szenen + ' Szenen (Soll mindestens ' + SOLL.p_szenen_min + ')');
  if (R0.size && gezielt < R0.size * 0.8) f.push('Fall leer: nur ' + gezielt + ' Szenen an den ' + R0.size + ' überstrichenen Plätzen');
  if (mit) f.push('in ' + mit + ' von ' + szenen + ' Szenen streift der Lkw einen geparkten Wagen (' + beruehrt.size + ' verschiedene Plätze, bis ' + Math.max(...[...beruehrt].map(ecke)).toFixed(1) + ' m vor der Ecke) – z. B. ' + bsp.join('; '));
  if (kernFehlt) f.push(kernFehlt + ' Szenen mit Streifer, die der Kern nicht zählt'); if (kernFalsch) f.push(kernFalsch + ' Szenen, in denen der Kern einen Streifer zählt, den es nicht gab');
  if (haengt) f.push(haengt + ' Szenen, in denen der Lkw nach ' + SOLL.p_szene_s + ' s nicht durch ist');
  // (c) Einparken
  const T2 = kreuzwelt(114), V2 = T2.V, jeR = new Map(); for (const id of R0.keys()) { const r = PID.get(id).richtung; (jeR.get(r) || jeR.set(r, []).get(r)).push(id); }
  let fahrten = 0, auf = 0, trotz = 0, ohne = 0; const RL = [...jeR.keys()].sort((a, b) => a - b);
  for (let i = 0; i < RL.length; i += SOLL.p_fahrt_jedes) { const r = RL[i], rein = N0.boegen.find(b => b.nach[0] === r && b.von[0] !== r && laenge_von(spurId(b.von)) > 12); if (!rein) continue;
    for (const art of ['alle frei', 'nur überstrichene frei']) {
      leere(T2); V2.belegt.clear(); const alle = PARK_R.get(r) || [], erlaubt = alle.filter(p => !R1.has(p.id));
      if (art !== 'alle frei') for (const p of alle) if (!R0.has(p.id)) V2.belegt.set(p.id, 'fest');
      const a = setze(T2, spurId(rein.von), 6, { v: 0, klasse: 'normal' }); if (!a || !V2.fahrt(a, r)) continue; fahrten++;
      if (art === 'alle frei') { if (a.parkziel && R0.has(a.parkziel)) auf++; if (!a.parkziel && erlaubt.length) ohne++; } else if (a.parkziel) trotz++;
    } }
  if (fahrten < SOLL.p_fahrten_min) f.push('Fall leer: nur ' + fahrten + ' geplante Fahrten (Soll mindestens ' + SOLL.p_fahrten_min + ')');
  if (auf) f.push(auf + ' Fahrten mit Parkziel auf einem überstrichenen Platz, obwohl andere frei sind'); if (trotz) f.push(trotz + ' Fahrten mit Parkziel auf einem überstrichenen Platz, weil nur solche frei sind (Soll: kein Parkziel)');
  if (ohne) f.push(ohne + ' Fahrten ohne Parkziel, obwohl erlaubte Plätze frei sind');
  // (d) Das Verbot folgt dem Netz, nicht einer Liste: in einer Kopie des Netzes liegt ein erlaubter Platz mitten auf seiner Spur → gesperrt; ein gesperrter liegt 3 m weiter außen → erlaubt
  let folgt = 'nicht gelaufen';
  { const N2 = JSON.parse(NSTR), auf_spur = (p, d) => punkt(linie_von('S' + p.richtung + '_' + N0.richtungen[p.richtung].spuren[0].i), d);
    const p1 = N2.parken.find(p => !R1.has(p.id) && rlen(p.richtung) > 60 && p.s > 25 && p.s < rlen(p.richtung) - 25), p2 = N2.parken.find(p => R0.has(p.id));
    if (!p1 || !p2) f.push('Fall leer: kein Platz für die Probe am geänderten Netz');
    else { const q1 = auf_spur(p1, p1.s); p1.x = q1.x; p1.y = q1.y;
      let q2 = null, m = Infinity; for (let d = Math.max(0, p2.s - 8); d <= p2.s + 8; d += 0.5) { const q = auf_spur(p2, d), e = Math.hypot(q.x - p2.x, q.y - p2.y); if (e < m) { m = e; q2 = q; } }
      p2.x += (p2.x - q2.x) / m * 3; p2.y += (p2.y - q2.y) / m * 3;
      const VN = new V3.Verkehr(N2, {}); VN.belegt.set(p1.id, 'fest'); VN.belegt.set(p2.id, 'fest');
      const a1 = VN.belegt.get(p1.id) === 'fest', a2 = VN.belegt.get(p2.id) === 'fest'; folgt = (a1 ? 'Platz auf der Spur angenommen' : 'Platz auf der Spur gesperrt') + ', ' + (a2 ? 'Platz 3 m weiter außen angenommen' : 'Platz 3 m weiter außen gesperrt');
      if (a1) f.push('geändertes Netz: ein Platz mitten auf der Spur (' + p1.id + ') nimmt einen geparkten Wagen an'); if (!a2) f.push('geändertes Netz: ein Platz 3 m weiter außen (' + p2.id + ') bleibt gesperrt'); } }
  // (e) Fassung 4 (Befund 8): Kerne mit eigenen Plätzen – Taxi (Stände, Ziele, Halt am Rand) und Lieferwagen (Plätze vor dem Laden) – wählen keinen überstrichenen Platz.
  // Erst die Listen, aus denen sie wählen (alle Läden der Wirtschaft, alle Plätze des Taxis); dann ein Lauf der Gesamtwelt wie in der Probe an mehreren Orten: kein Platz, den ein Kern
  // markiert, und kein Parkziel eines Kern-Wagens liegt auf einem überstrichenen Platz. (f) Steht doch ein Taxi auf so einem Platz (ein Aufrufer markiert ihn), zählt der Kern den Streifer.
  let kerne = 'nicht gelaufen', zaehlt = 'nicht gelaufen';
  try {
    const lade = n => require(path.join(DIR, n + '.js'));
    const M = { K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3, FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
      P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') }, GS = lade('gesamt');
    const T0 = GS.baue(M, JSON.parse(DSTR), { saat: 116, start: 10 * 3600, sichtbar: () => false });
    const listeT = new Set((T0.TX.plaetze || []).map(p => p.id).concat(...(T0.TX.staende || []).map(s => s.plaetze))), listeL = new Set();
    for (const L of T0.Wi.laeden.values()) for (const k of T0.Lw.kandidaten(L)) for (const p of k) listeL.add(p.id);
    const inT = [...listeT].filter(id => R0.has(id)), inL = [...listeL].filter(id => R0.has(id));
    if (!listeT.size || !listeL.size) f.push('Fall leer: Taxi ' + listeT.size + ', Lieferwagen ' + listeL.size + ' Plätze zur Wahl');
    if (inT.length) f.push('Taxi wählt aus ' + inT.length + ' überstrichenen Plätzen (z. B. ' + inT.slice(0, 3).join(', ') + ')'); if (inL.length) f.push('Lieferwagen wählt aus ' + inL.length + ' überstrichenen Plätzen (z. B. ' + inL.slice(0, 3).join(', ') + ')');
    // Lauf: an den Orten mit den meisten überstrichenen Plätzen der Listen von Taxi oder Lieferwagen (aus der Liste ohne Verbot gerechnet: alle Plätze mit Abstand zur Ecke)
    const orte = []; { const G_ = new Map(); for (const id of R0.keys()) { const p = PID.get(id), k = Math.floor(p.x / 200) + ',' + Math.floor(p.y / 200); G_.set(k, (G_.get(k) || []).concat([p])); }
      for (const L of [...G_.values()].sort((a, b) => b.length - a.length).slice(0, SOLL.p_orte)) orte.push([L[0].x, L[0].y]); }
    let marken = 0, ziele = 0; const auf = new Set();
    // Marken der Kerne, an denen ein Wagen steht oder stehen wird: 'taxi', 'taxistand', 'liefer' (nicht 'oepnv' – das Halteverbot des Busses, dort steht keiner); alle halbe Sekunde
    // in der ganzen Belegung nachgesehen
    const sieh = VK => { for (const [id, v] of VK.belegt) if (typeof v === 'string' && v !== 'fest' && v !== 'oepnv') { marken++; if (R0.has(id)) auf.add(id + ' (' + v + ')'); } for (const a of VK.autos) if (a.typ && a.parkziel) { ziele++; if (R0.has(a.parkziel)) auf.add(a.parkziel + ' (Ziel ' + a.typ + ')'); } };
    for (const [x, y] of orte) { const T = GS.baue(M, JSON.parse(DSTR), { saat: 117, start: 10 * 3600, spieler: { x, y, blick: 0 } }); sieh(T.V);
      for (let s = 0; s < SOLL.p_lauf_s * 30; s++) { T.W.schritt(); if (s % 15 === 0) sieh(T.V); } }
    if (!marken || !ziele) f.push('Fall leer: im Lauf ' + marken + ' Marken der Kerne, ' + ziele + ' Parkziele von Kern-Wagen');
    if (auf.size) f.push('im Lauf ' + auf.size + ' überstrichene Plätze von Kernen belegt: ' + [...auf].slice(0, 4).join(', '));
    kerne = 'Taxi ' + listeT.size + ' Plätze zur Wahl (überstrichen ' + inT.length + '), Lieferwagen ' + listeL.size + ' (' + inL.length + '); Lauf an ' + orte.length + ' Orten zu ' + SOLL.p_lauf_s + ' s: ' + marken + ' Marken, ' + ziele + ' Parkziele, auf überstrichenen Plätzen ' + auf.size;
    // (f)
    let n = 0, kz = 0;
    for (const [id, wo] of [...R0].slice(0, 8)) { const b = wo[0] === 'B' ? N0.boegen[+wo.slice(1)] : N0.boegen.find(x => spurId(x.von) === wo); if (!b) continue; const B = bahn_t(b.id); if (B.L[0] < 16 || B.L[2] < 20) continue;
      leere(T); V.hindernisse = []; const alt = V.belegt.get(id); V.belegt.delete(id); Map.prototype.set.call(V.belegt, id, 'taxi');
      const X = setze(T, B.segs[0], SOLL.p_laenge + 0.5, { v: 4, klasse: 'gross', laenge: SOLL.p_laenge, weg: [b.id], wunsch: 0.8 }); let streift = false;
      for (let s = 0; s < SOLL.p_szene_s * 30 && V.autos.includes(X); s++) { T.spur.sieh(V); T.w.schritt(); T.spur.sieh(V); if (!V.autos.includes(X)) break; if (trifft(kasten_t(X, SOLL.p_laenge, T.spur.von(X)), kasten_p(PID.get(id)))) streift = true;
        const xi = B.segs.indexOf(X.seg); if (xi < 0 || (xi === 2 && X.d > SOLL.p_laenge + 6)) break; }
      if (streift) { n++; if (V.z.streift_geparkt) kz++; } V.belegt.delete(id); if (alt !== undefined) Map.prototype.set.call(V.belegt, id, alt); }
    if (!n) f.push('Fall leer: (f) in keiner Szene streifte der Lkw das Taxi'); if (kz < n) f.push((n - kz) + ' von ' + n + ' Streifern an einem stehenden Taxi zählt der Kern nicht');
    zaehlt = n + ' Szenen mit Taxi auf überstrichenem Platz, vom Kern gezählt ' + kz;
  } catch (e) { f.push('(e)/(f) Fehler: ' + e.message); }
  const inBogen = [...R0.values()].filter(w => w[0] === 'B').length;
  const t = 'eigene Rechnung: ' + R0.size + ' von ' + N0.parken.length + ' Plätzen überstrichen (' + (100 * R0.size / N0.parken.length).toFixed(1) + ' %; ' + inBogen + ' davon erst im Bogen, ' + (R0.size - inBogen) + ' an Knicken der Spur; mit ' + SOLL.p_rand + ' m Zugabe ' + R1.size +
    '), gesperrt ' + gesperrt.size + ' (fehlt ' + fehlt.length + ', zu streng ' + zuviel.length + '); ' + szenen + ' Szenen mit Lkw (' + gezielt + ' gezielt): Streifer in ' + mit + ', vom Kern nicht gezählt ' + kernFehlt + ', falsch gezählt ' + kernFalsch +
    ', hängt ' + haengt + '; Einparken ' + fahrten + ' Fahrten: Ziel überstrichen ' + auf + ', trotz Verbot ' + trotz + ', ohne Ziel ' + ohne + '; geändertes Netz: ' + folgt + '; Kerne: ' + kerne + '; Taxi am Platz: ' + zaehlt;
  pruef(P_('V13'), !f.length, f.length ? f.concat([t]) : [t]);
}

// ================= V14 Prüfnetze: Stellen, die die Karte nicht oder kaum hat (Fassung 4, Lauf 5, 28.11.2026; Befunde 11, 13, 16 des zweiten Prüfers B1b–B1d) =================
// Auf Karte 3 berührt ein Lkw an keinem Paar von Nachbarbögen den anderen Wagen, kein Bogen der Bahnlinien hängt an Stummelspuren unter 18,1 m, und kein Konfliktpunkt liegt
// so spät im Bogen, dass ein 7,5-m-Heck ihn nach dem Verlassen noch deckt – dort blieben Fehlervarianten des zweiten Prüfers grün (P01, P03, P05–P09, P11, P16). Darum gebaute Netze
// im Format des Spurnetzes (test/k3-pruefnetz.cjs), Lage und Kästen in eigener Rechnung wie oben. Jede Szene prüft zuerst, dass sie den Fall enthält.
const PN = require(path.join(ROOT, 'test/k3-pruefnetz.cjs'));
Object.assign(SOLL, {
  // N1 Doppel-Linksabbieger: zwei Spuren biegen nebeneinander ab, Linien 2,6 m auseinander (eng; Radius innen 5 m, außen 7,6 m; die innere Haltelinie 8 m zurückgesetzt, wie bei
  // versetzten Haltelinien üblich). Ein langer Wagen außen schneidet mit seiner Sehne in den inneren Bogen – gerechnet (eigene Kästen): Lkw mit der Nase bis 14,5 m, Bus bis
  // 20,0 m des äußeren Wegs (Bogen 11,9 m), also auch noch mit der Nase hinter dem Bogen; den Wartenden an der inneren Linie berührt keiner. Bahn nicht (keine Doppelabbieger
  // auf Bahnlinien). Strom: 6 Pkw innen, 7 m von Nase zu Nase.
  // „vor“: höchstens 2 Wagen des Stroms fahren vor dem Langen (wie V12, Regel 24/25). Halt: ein Hindernis hält einen Wagen 10 s lang an der gewählten Stelle. Szene höchstens 120 s.
  q_ri: 5, q_ro: 7.6, q_lead: 8, q_laengen: [7.5, 12], q_g12: 12, q_strom: 6, q_abstand: 7, q_halt_s: 10, q_szene_s: 120, q_vor_max: 2,
  // Hindernis: der Wagen hält mit der Nase 4,45 m vor dessen Mitte (gemessen 28.11. auf gerader Spur: 0,55 / 3,55 / 5,53 / 10,57 m bei 5 / 8 / 10 / 15 m), ±1 m
  q_hvor: 4.45,
  // Störer: ein stehender Pkw 1,4 m außerhalb der äußeren Linie bei 6,9 m und 8,5 m des äußeren Bogens (in keinem Bogen, nicht in der Ausfahrt) – er sperrt nur über den Freiraum G12.
  // Vortritt nur bei G13 (Befund 11): solange den Langen nur der Störer aufhält, fährt der Strom wie ohne den Langen (höchstens 1 Wagen weniger in den 10 s).
  // Der Störer steht 20 s (an diesem Knoten fährt der Strom wegen G4 „Kreuzung freihalten“ nur einen Wagen je rund 6 s in den Bogen – gemessen 28.11.)
  // Fassung 6 (Befund 20): 40 s, damit der Strom ohne den Langen rund 5 Wagen bringt (vorher 20 s, 2 Wagen – knapp über der Zugabe von 1)
  q_stoer_aus: 1.4, q_stoer_s: [6.9, 8.5], q_strom_tol: 1, q_stoer_dauer: 40,
  // N2 Kette: Dreiviertelkreis mit 30 m Radius aus Richtungen zu 2,5 m und Bögen zu 0,5 m, davor und danach 60 m gerade; das Heck des Kerns liegt höchstens 5 cm neben dem eigenen
  k2_r: 30, k2_spur: 2.5, k2_bogen: 0.5, k2_laengen: [12, 18.1], k2_schritte_min: 300,
  // N3 später Konfliktpunkt: gerader Bogen 8 m, ein Querbogen kreuzt ihn bei 7 m; der Lange hält (Hindernis in der Ausfahrt) mit dem Heck bei 5 m und bei 1,5 m im Bogen
  k3_bogen: 8, k3_punkt: 7, k3_quer: 16, k3_heck: [5, 1.5], k3_laengen: [7.5, 12], k3_szene_s: 60
});
// eigene Geometrie zu einem Netz (wie linie_von, punkt_rueck, kasten_t, bahn_t oben, aber nicht an N0 gebunden)
function geo(N) {
  const L = new Map(), lin = id => { let P = L.get(id); if (P) return P; let p; if (id[0] === 'B') p = N.boegen[+id.slice(1)].p; else { const [r, i] = id.slice(1).split('_').map(Number); p = N.richtungen[r].spuren.find(s => s.i === i).p; } P = { p, l: PN.laenge(p) }; L.set(id, P); return P; };
  const len = id => lin(id).l, pk = (id, d) => punkt(lin(id).p, d);
  const rueck = (segs, d) => { let i = 0; while (d < 0 && i + 1 < segs.length) { i++; d += len(segs[i]); } return pk(segs[i], d); };
  const kasten = (z, l, segs) => { const n = pk(z.seg, z.d), h = rueck(segs || [z.seg], z.d - l); return { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2, hb: SOLL.breite(l) / 2, n, h }; };
  const bahn = bid => { const b = N.boegen[bid], segs = [spurId(b.von), 'B' + bid, spurId(b.nach)], Ls = segs.map(len);
    return { b, segs, L: Ls, pos: s => s < 0 ? pk(segs[0], Math.max(0, Ls[0] + s)) : s <= Ls[1] ? pk(segs[1], s) : pk(segs[2], Math.min(Ls[2], s - Ls[1])) }; };
  const kb = (B, s, l, rand = 0) => { const n = B.pos(s), h = B.pos(s - l); return { x: (n.x + h.x) / 2, y: (n.y + h.y) / 2, w: Math.atan2(n.y - h.y, n.x - h.x), hl: l / 2 + rand, hb: SOLL.breite(l) / 2 + rand }; };
  return { lin, len, pk, rueck, kasten, bahn, kb };
}
// eigene Spur je Wagen wie Spur oben, mit längerem Gedächtnis (Kette)
class SpurL { constructor(max) { this.m = new Map(); this.max = max; }
  sieh(V) { for (const a of V.autos) { const t = this.m.get(a); if (!t) this.m.set(a, [a.seg]); else if (t[0] !== a.seg) { if (t[0][0] === 'S' && a.seg[0] === 'S') t[0] = a.seg; else { t.unshift(a.seg); if (t.length > this.max) t.pop(); } } } }
  von(a) { return this.m.get(a) || [a.seg]; } }
function netzwelt(N, saat, o = {}) { const w = new K3.Welt({ saat }); w.uhr.stelle(12); Object.assign(w.spieler, { x: -5000, y: -5000, blick: 0, tempo: 0 });
  const V = new V3.Verkehr(N, { sichtbar: o.sicht || (() => true), neuesZiel: a => { a.weg = []; a.ziel = null; } }); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  return { w, V, N, G: geo(N), spur: new SpurL(o.gedaechtnis || 8) }; }
const lauf1 = T => { T.spur.sieh(T.V); T.w.schritt(); T.spur.sieh(T.V); };
const leereN = T => { for (const a of [...T.V.autos]) T.V.entferne(a); T.V.hindernisse = []; T.V.z.zusammenstoss = 0; T.V.stoesse = []; };
const setzeN = (T, seg, d, o) => { const a = T.V.neu(seg, d, o); if (a && o.laenge) LEN.set(a, o.laenge); return a; };

function netz1() { const { kreis, gerade, verbinde } = PN, ri = SOLL.q_ri, ro = SOLL.q_ro, ld = SOLL.q_lead, rs = ro + SOLL.q_stoer_aus;
  // Störer-Stummel: tangential an den Kreis rs, der stehende Pkw mit der Mitte genau dort
  const stummel = s => { const w0 = -Math.PI / 2 + s / ro, c = [rs * Math.cos(w0), rs * Math.sin(w0)], t = [-Math.sin(w0), Math.cos(w0)]; return gerade([c[0] - t[0] * 4, c[1] - t[1] * 4], [c[0] + t[0] * 8, c[1] + t[1] * 8]); };
  // Fassung 6: Knoten ohne „Kreuzung freihalten“ (G4), damit der Strom dicht fährt und der Vortritt zählt (an einer Kreuzung ließ G4 den Strom nur einen Wagen je 6 s fahren – Gegenprobe P16 blieb grün)
  return PN.netz({ knoten: [{ art: 'durch', regel: 'vorfahrt' }, { art: 'rand' }],
    richtungen: [{ nach: 0, spuren: [gerade([-80, -ro], [0, -ro]), gerade([-80, -ri], [-ld, -ri])] }, { nach: 1, spuren: [gerade([ro, 0], [ro, 80]), gerade([ri, 0], [ri, 80])] }].concat(SOLL.q_stoer_s.map(s => ({ nach: 1, spuren: [stummel(s)] }))),
    boegen: [{ knoten: 0, von: [0, 0], nach: [1, 0], art: 'links', p: kreis(0, 0, ro, -Math.PI / 2, 0) }, { knoten: 0, von: [0, 1], nach: [1, 1], art: 'links', p: verbinde(gerade([-ld, -ri], [0, -ri]), kreis(0, 0, ri, -Math.PI / 2, 0)) }] }); }
function netz2() { const { kreis, gerade } = PN, R = SOLL.k2_r, ws = SOLL.k2_spur / R, wb = SOLL.k2_bogen / R, n = Math.floor(1.5 * Math.PI / (ws + wb));
  const P = w => [R * Math.cos(w), R * Math.sin(w)], knoten = [], richtungen = [], boegen = [];
  richtungen.push({ nach: 0, spuren: [gerade([R, -60], [R, -SOLL.k2_bogen])] }); knoten.push({ art: 'durch' });
  boegen.push({ knoten: 0, von: [0, 0], nach: [1, 0], p: gerade([R, -SOLL.k2_bogen], P(0)) });
  for (let k = 0; k < n; k++) { const w0 = k * (ws + wb); richtungen.push({ nach: k + 1, spuren: [kreis(0, 0, R, w0, w0 + ws)] }); knoten.push({ art: 'durch' }); boegen.push({ knoten: k + 1, von: [k + 1, 0], nach: [k + 2, 0], p: kreis(0, 0, R, w0 + ws, w0 + ws + wb) }); }
  const we = n * (ws + wb), e = P(we), t = [-Math.sin(we), Math.cos(we)]; richtungen.push({ nach: n + 1, spuren: [gerade(e, [e[0] + t[0] * 60, e[1] + t[1] * 60])] }); knoten.push({ art: 'rand' });
  return PN.netz({ knoten, richtungen, boegen }); }
// Fassung 6: der Querbogen beginnt 16 m vor dem Konfliktpunkt (vorher 4 m) – sonst sah der Freiraum G12 des Querenden das Heck schon und die Gegenproben P08/P09 (Nachlauf) blieben grün
function netz3() { const { gerade } = PN, Lb = SOLL.k3_bogen, x = SOLL.k3_punkt, q = SOLL.k3_quer;
  return PN.netz({ knoten: [{ art: 'kreuzung', regel: 'vorfahrt' }, { art: 'rand' }],
    richtungen: [{ nach: 0, spuren: [gerade([-60, 0], [0, 0])] }, { nach: 1, spuren: [gerade([Lb, 0], [Lb + 62, 0])] }, { nach: 0, spuren: [gerade([x, -60 - q], [x, -q])] }, { nach: 1, spuren: [gerade([x, 4], [x, 64])] }],
    boegen: [{ knoten: 0, von: [0, 0], nach: [1, 0], p: gerade([0, 0], [Lb, 0]), feinde: [[1, x, q]] }, { knoten: 0, von: [2, 0], nach: [3, 0], p: gerade([x, -q], [x, 4]), feinde: [[0, q, x]], weicht: [0] }] }); }

if (will('V14')) {
  const f = [], t = [];
  // Fassung 8 (Lauf 15, 30.11.2026, Auftrag 2026-11-30-0557-ausbau-b): die Prüfnetze laufen zweimal – wie im Spiel und mit abgeschalteter Nachbarspur-Regel B1f (NB.lang_m = Infinity,
  // Abschalter des Kerns). Befund Lauf 15: seit B1f (die Regel gilt „auch schon im Bogen davor“) fängt sie im Doppel-Linksabbieger N1 auch, was G13 dort regelt; die Gegenproben
  // D03 und P01 (G13 zu früh frei, Nachlauf sperrt nicht) blieben grün, mit abgeschaltetem B1f rot (b15-verkehr-b1-v14.txt). Eine Prüfung je Regel (LB35, LB38): G13 wird hier
  // zusätzlich allein gemessen; der Lauf wie im Spiel bleibt unverändert.
  for (const ohneNB of [false, true]) { const nb0 = V3.NB ? V3.NB.lang_m : undefined, f0 = f.length, t0 = t.length;
  if (ohneNB) { if (!V3.NB) { f.push('Kern ohne NB – zweiter Lauf nicht möglich'); break; } V3.NB.lang_m = Infinity; }
  try {
  // ---- N1: Doppel-Linksabbieger ----
  { const N = netz1(), G = geo(N), O = G.bahn(0), I = G.bahn(1);
    // wo berühren sich (eigene Kästen, ohne Zugabe)? Lange Nase sa auf O, kurze Nase sb auf I (sb < 0: wartet vor ihrer Linie)
    const tr = (sa, L, sb) => trifft(G.kb(O, sa, L), G.kb(I, sb, 4.4));
    const D = {}; for (const L of SOLL.q_laengen) { let bis = -1, warte = false, an = Infinity; for (let sa = 0; sa <= O.L[1] + L; sa += 0.25) for (let sb = -0.5; sb <= I.L[1] + 4.4; sb += 0.25) if (tr(sa, L, sb)) { if (sb <= 0) warte = true; bis = Math.max(bis, sa); an = Math.min(an, sa); }
      D[L] = { bis, warte, an }; }
    t.push('N1: ' + SOLL.q_laengen.map(L => L + ' m berührt ' + (D[L].bis < 0 ? 'nie' : 'mit der Nase bei ' + D[L].an.toFixed(1) + '–' + D[L].bis.toFixed(1) + ' m' + (D[L].warte ? ', auch den Wartenden' : ''))).join('; ') + ' (Bogen außen ' + O.L[1].toFixed(1) + ' m)');
    for (const L of SOLL.q_laengen) { if (D[L].bis < 0) f.push('Fall leer: N1 ' + L + ' m berührt den inneren Bogen nie'); else if (D[L].warte) f.push('Fall falsch gebaut: N1 ' + L + ' m überstreicht den Wartenden'); else if (D[L].bis <= O.L[1]) f.push('Fall leer: N1 ' + L + ' m berührt nur, solange die Nase im Bogen ist (Nachlauf ungeprüft)'); }
    const T = netzwelt(N, 141), V = T.V;
    for (const L of SOLL.q_laengen) for (const mitA1 of [true, false]) {
      // eine Welt je Länge für a1 → a2 → a3 (so fragt a2 den Speicher von konflikt13 in der Gegenrichtung ab – Fehlervariante P03); Fassung 6: dazu eine zweite Welt nur mit a2 → a3 –
      // dort rechnet zuerst der Kurze (a2), und der Lange (a3) liest den Speicher von dessen Seite (sonst blieb P03 grün)
      const W = netzwelt(N, 141 + L * 10 + (mitA1 ? 0 : 500)), VW = W.V, E = { stoss: 0, haengt: 0, vor: 0, faelle: 0 };
      const strom = (n, vorne) => { const r = []; for (let k = 0; k < n; k++) { const a = setzeN(W, I.segs[0], I.L[0] - 0.5 - k * SOLL.q_abstand - (vorne || 0), { v: 0, klasse: 'normal', weg: [1] }); if (a) r.push(a); } return r; };
      // gemeinsamer Lauf: Zusammenstöße (eigene Kästen, alle Paare), wer 6 m hinter der Ausfahrt ist, fährt aus der Szene; Ergebnis: alle durch?
      const lauf = (wagen, s_max, jeSchritt) => { for (let s = 0; s < s_max * 30; s++) { if (jeSchritt) jeSchritt(s); lauf1(W);
          const da = wagen.filter(w => VW.autos.includes(w.a)); for (let i = 0; i < da.length; i++) for (let j = i + 1; j < da.length; j++) if (trifft(W.G.kasten(da[i].a, da[i].l, W.spur.von(da[i].a)), W.G.kasten(da[j].a, da[j].l, W.spur.von(da[j].a)))) { E.stoss++; return false; }
          for (const w of da) { const tr_ = W.spur.von(w.a); if (w.a.seg[0] === 'S' && tr_.length >= 3 && w.a.d > w.l + 6) VW.entferne(w.a); }
          if (!wagen.some(w => VW.autos.includes(w.a))) return true; } return false; };
      // a1: Strom innen, der Lange kommt an die äußere Linie, sobald der erste im Bogen ist
      if (mitA1) { leereN(W); const S = strom(SOLL.q_strom); let ok = S.length === SOLL.q_strom; for (let s = 0; s < 150 && ok && S[0].seg !== I.segs[1]; s++) lauf1(W); ok = ok && S[0].seg === I.segs[1];
        if (!ok) f.push('Fall leer: N1 a1 ' + L + ' m (Strom kam nicht in den Bogen)'); else { E.faelle++;
          const X = setzeN(W, O.segs[0], O.L[0] - 0.5, { v: 0, klasse: 'gross', laenge: L, weg: [0] }); let vor = 0, xDrin = false; const drin = new Set([S[0]]);
          const durch = lauf(S.map(a => ({ a, l: 4.4 })).concat([{ a: X, l: L }]), SOLL.q_szene_s, () => { if (!xDrin && X.seg !== O.segs[0]) xDrin = true; for (const a of S) if (!drin.has(a) && a.seg !== I.segs[0]) { drin.add(a); if (!xDrin) vor++; } });
          if (!durch) E.haengt++; E.vor = Math.max(E.vor, vor); if (vor > SOLL.q_vor_max) f.push('N1 a1 ' + L + ' m: ' + vor + ' Wagen des Stroms fahren vor dem wartenden Langen (Soll höchstens ' + SOLL.q_vor_max + ')'); } }
      // a2: der Lange zuerst; er hält mit der Nase hinter dem Bogen, das Heck noch im Bogen und im Weg des Stroms, der an der inneren Linie wartet. Zwei Haltestellen:
      // „nah“ – der Kurze würde ihn schon in seinen ersten 12 m berühren (Freiraum G12 sieht das auch); „fern“ – erst weiter als 12,5 m hinter seiner Linie (nur G13 mit Nachlauf sieht das)
      for (const wo of ['nah', 'fern']) { leereN(W);
        const fenster = []; for (let n = O.L[1] + 0.5; n < O.L[1] + L; n += 0.25) { let mn = Infinity; for (let sb = 0; sb <= I.L[1] + 4.4; sb += 0.25) if (tr(n, L, sb)) { mn = sb; break; } if (mn < Infinity && (wo === 'nah' ? mn < 11 : mn > SOLL.q_g12 + 0.5)) fenster.push(n); }
        const nase = fenster.length ? fenster[Math.floor(fenster.length / 2)] : null, nAus = nase - O.L[1];
        // „nah“ gibt es nur für den Bus (der Lkw berührt den Kurzen erst hinter dessen ersten 12 m – gerechnet)
        if (nase === null) { if (wo === 'fern' || L > 10) f.push('Fall leer: N1 a2 ' + L + ' m ' + wo + ' (keine Haltestelle mit Heck im Bogen und Berührung)'); continue; }
        const X = setzeN(W, O.segs[0], O.L[0] - 0.5, { v: 0, klasse: 'gross', laenge: L, weg: [0] }), S = strom(4); let halt = null, gehalten = false;
        const durch = lauf([{ a: X, l: L }].concat(S.map(a => ({ a, l: 4.4 }))), SOLL.q_szene_s, s => {
          if (halt === null && X.seg === O.segs[1]) { const H = W.G.pk(O.segs[2], nAus + SOLL.q_hvor); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; halt = s; }
          if (halt !== null && s - halt === SOLL.q_halt_s * 30) { VW.hindernisse = []; }
          if (halt !== null && !gehalten && X.seg === O.segs[2] && X.v < 0.3) { const n = O.L[1] + X.d; if (fenster.some(q => Math.abs(q - n) < 0.15)) gehalten = true; } });
        if (!gehalten) f.push('Fall leer: N1 a2 ' + L + ' m ' + wo + ' (der Lange hielt nicht im Fenster ' + fenster[0].toFixed(1) + '–' + fenster[fenster.length - 1].toFixed(1) + ' m)'); else E.faelle++; if (!durch) E.haengt++; }
      // a3: ein Kurzer zuerst; er hält im inneren Bogen (Hindernis in der inneren Ausfahrt), der Lange kommt an die äußere Linie
      // Fassung 6: zwei Haltestellen wie a2 – „nah“ (1 m in der Ausfahrt) und „fern“: der Lange würde den Kurzen erst mit der Nase weiter als 12,5 m berühren (nur G13 sieht das; nur der Lkw hat so eine Stelle)
      for (const wo3 of ['nah', 'fern']) { let nAus = 1.0;
        if (wo3 === 'fern') { const fe = []; for (let ns = I.L[1] + 0.5; ns < I.L[1] + 4.4; ns += 0.25) { let mn = Infinity; for (let sa = 0; sa <= O.L[1] + L; sa += 0.25) if (tr(sa, L, ns)) { mn = sa; break; } if (mn < Infinity && mn > SOLL.q_g12 + 0.5) fe.push(ns); }
          if (!fe.length) { if (L < 10) f.push('Fall leer: N1 a3 ' + L + ' m fern'); continue; } nAus = fe[Math.floor(fe.length / 2)] - I.L[1]; }
      { leereN(W); const S = strom(1), A = S[0]; let halt = null, gehalten = false, X = null;
        const wagen = [{ a: A, l: 4.4 }];
        const durch = lauf(wagen, SOLL.q_szene_s, s => {
          if (halt === null && A.seg === I.segs[1]) { const H = W.G.pk(I.segs[2], nAus + SOLL.q_hvor); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; halt = s; }
          if (halt !== null && !X && A.v < 0.3 && A.seg === I.segs[2] && Math.abs(A.d - nAus) < (wo3 === 'fern' ? 0.15 : 1.0)) { gehalten = s; X = setzeN(W, O.segs[0], O.L[0] - 0.5, { v: 0, klasse: 'gross', laenge: L, weg: [0] }); wagen.push({ a: X, l: L }); }
          // Fassung 6: das Hindernis bleibt, bis der Lange 10 s an seiner Linie war (vorher 10 s ab dem Einfahren des Kurzen – der Lange kam zu spät, P03 blieb grün)
          if (gehalten !== false && s - gehalten === SOLL.q_halt_s * 30) VW.hindernisse = []; });
        if (!gehalten) f.push('Fall leer: N1 a3 ' + L + ' m ' + wo3 + ' (der Kurze hielt nicht an ' + nAus.toFixed(2) + ' m)'); else E.faelle++; if (!durch) E.haengt++; } }
      if (E.stoss) f.push('N1 ' + L + ' m: ' + E.stoss + ' Szenen mit Zusammenstoß (eigene Kästen)'); if (E.haengt) f.push('N1 ' + L + ' m: ' + E.haengt + ' Szenen nicht alle durch in ' + SOLL.q_szene_s + ' s');
      t.push('N1 ' + L + ' m' + (mitA1 ? '' : ' (a2 → a3)') + ': ' + E.faelle + ' Szenen, Zusammenstöße ' + E.stoss + ', hängt ' + E.haengt + ', höchstens ' + E.vor + ' Wagen des Stroms vor dem Langen');
    }
    // Fassung 6 (Gegenprobe P06): die Grenzen, die der Kern für G13 rechnet (konflikt13), gegen die eigene Rechnung – nicht kleiner als die letzte Berührung ohne Zugabe,
    // nicht größer als die letzte Berührung mit 0,25 m Zugabe plus 0,5 m (auf 0,5 m genau)
    { const VK = netzwelt(N, 149).V, bis = (L, rand) => { let a = -1, b = -1; for (let sa = 0; sa <= O.L[1] + L; sa += 0.25) for (let sb = -0.5; sb <= I.L[1] + 4.4; sb += 0.25) if (trifft(G.kb(O, sa, L, rand), G.kb(I, sb, 4.4, rand))) { a = Math.max(a, sa); b = Math.max(b, sb); } return [a, b]; };
      for (const L of SOLL.q_laengen) { const K = VK.konflikt13(0, L, 1, 4.4), u = bis(L, 0), o = bis(L, 0.25);
        if (!K) { f.push('N1 ' + L + ' m: Kern rechnet keinen Konflikt'); continue; }
        for (const i of [0, 1]) if (K[i] < u[i] - 0.01 || K[i] > o[i] + 0.5) f.push('N1 ' + L + ' m: Grenze ' + (i ? 'innen' : 'außen') + ' des Kerns ' + K[i] + ' m, eigene Rechnung ' + u[i].toFixed(2) + '–' + (o[i] + 0.5).toFixed(2) + ' m');
        t.push('N1 Grenzen ' + L + ' m: Kern ' + K.join('/') + ', eigen ' + u.map(x => x.toFixed(2)).join('/') + ' bis ' + o.map(x => (x + 0.5).toFixed(2)).join('/')); } }
    // a4: Vortritt nur bei G13 – der Lkw wartet auf den Störer (G12) bei 6,9 m; der Strom fährt in diesen 20 s wie ohne ihn. a5: ein Pkw wartet auf den Störer bei 8,5 m (G12 bis 12 m)
    for (const [art, si, L] of [['a4', 0, 7.5], ['a4', 0, 12], ['a5', 1, 4.4]]) {
      const W = netzwelt(N, 151 + si + L, {}), VW = W.V, Sseg = 'S' + (2 + si) + '_0';
      const stoer = () => { const a = setzeN(W, Sseg, 6.2, { v: 0, klasse: 'normal', weg: [] }); const H = W.G.pk(Sseg, 10.4); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; return a; };
      const szene = mitX => { leereN(W); const St = stoer(), S = art === 'a4' ? Array.from({ length: SOLL.q_strom }, (_, k) => setzeN(W, I.segs[0], I.L[0] - 0.5 - k * SOLL.q_abstand, { v: 0, klasse: 'normal', weg: [1] })) : [];
        for (let s = 0; s < 150 && S.length && S[0].seg !== I.segs[1]; s++) lauf1(W);
        const X = mitX ? setzeN(W, O.segs[0], O.L[0] - 0.5, { v: 0, klasse: L > 6 ? 'gross' : 'normal', laenge: L, weg: [0] }) : null;
        let rein = 0, stoss = false, wartetG12 = 0, xDurch = !X; const t0 = 0;
        for (let s = 0; s < 60 * 30; s++) {
          if (s === SOLL.q_stoer_dauer * 30) { VW.entferne(St); VW.hindernisse = []; }
          const vor = S.map(a => a.seg); lauf1(W); if (s < SOLL.q_stoer_dauer * 30) S.forEach((a, i) => { if (vor[i] === I.segs[0] && a.seg === I.segs[1]) rein++; });
          if (X && s < SOLL.q_stoer_dauer * 30) { if (X.seg === O.segs[0] && X.frei === null) { VW.darf(X, VW.seg.get(X.seg)); if (VW.grund === 'G12') wartetG12++; } }
          const alle = (X ? [{ a: X, l: L }] : []).concat(S.map(a => ({ a, l: 4.4 })), VW.autos.includes(St) ? [{ a: St, l: 4.4 }] : []).filter(w => VW.autos.includes(w.a));
          for (let i = 0; i < alle.length && !stoss; i++) for (let j = i + 1; j < alle.length; j++) if (trifft(W.G.kasten(alle[i].a, alle[i].l, W.spur.von(alle[i].a)), W.G.kasten(alle[j].a, alle[j].l, W.spur.von(alle[j].a)))) { stoss = true; break; }
          for (const w of alle) if (w.a !== St && w.a.seg[0] === 'S' && W.spur.von(w.a).length >= 3 && w.a.d > w.l + 6) VW.entferne(w.a);
          
          if (X && !VW.autos.includes(X)) xDurch = true; if (xDurch && !S.some(a => VW.autos.includes(a))) break; }
        return { rein, stoss, wartetG12, durch: xDurch && !S.some(a => VW.autos.includes(a)) }; };
      const r0 = szene(false), r1 = szene(true), wo = art + ' ' + L + ' m';
      if (!r1.wartetG12) f.push('Fall leer: N1 ' + wo + ' (der Störer hielt den Wagen nie über G12 auf)');
      if (r1.stoss) f.push('N1 ' + wo + ': Zusammenstoß (eigene Kästen) – der Wagen fuhr in den Störer oder den Strom'); if (!r1.durch) f.push('N1 ' + wo + ': nach 60 s nicht alle durch');
      if (art === 'a4') { if (r0.rein < 2) f.push('Fall leer: N1 ' + wo + ' (ohne den Langen nur ' + r0.rein + ' Wagen des Stroms in ' + SOLL.q_stoer_dauer + ' s)');
        if (r1.rein < r0.rein - SOLL.q_strom_tol) f.push('N1 ' + wo + ': der Strom steht, während der Lange nur auf den Störer wartet (G12 gibt Vortritt): ' + r1.rein + ' statt ' + r0.rein + ' Wagen in ' + SOLL.q_stoer_dauer + ' s'); }
      t.push('N1 ' + wo + ': Strom in ' + SOLL.q_stoer_dauer + ' s ' + r1.rein + ' (ohne den Langen ' + r0.rein + '), wartet auf G12 ' + (r1.wartetG12 / 30).toFixed(1) + ' s, Zusammenstoß ' + (r1.stoss ? 'ja' : 'nein'));
    }
  }
  // ---- N2: Kette kurzer Linien – das Heck liegt auf dem gefahrenen Weg, wie viele Linien es auch sind ----
  { const N = netz2(), W = netzwelt(N, 142, { gedaechtnis: 200 }), VW = W.V, weg = N.boegen.map(b => b.id); let n = 0, schl = 0, bsp = '';
    for (const L of SOLL.k2_laengen) { leereN(W); const X = setzeN(W, 'S0_0', 59, { v: 4, klasse: 'gross', laenge: L, weg: weg.slice(), wunsch: 0.8 }); if (!X) { f.push('Fall leer: N2 ' + L + ' m nicht gesetzt'); continue; }
      for (let s = 0; s < 120 * 30 && VW.autos.includes(X); s++) { lauf1(W); if (s % 3 || X.seg === 'S0_0' || X.seg === 'S' + (N.richtungen.length - 1) + '_0') continue;
        const v = vergleiche(VW.teile(X), W.G.kasten(X, L, W.spur.von(X))), ab = Math.max(v.aus, v.ecke); n++; if (ab > schl) { schl = ab; bsp = L + ' m auf ' + X.seg; } } }
    if (n < SOLL.k2_schritte_min) f.push('Fall leer: N2 nur ' + n + ' Schritte auf der Kette'); if (schl > SOLL.kern_genau) f.push('N2 Kette: Kasten des Kerns bis ' + schl.toFixed(2) + ' m neben dem gefahrenen Weg (' + bsp + ')');
    t.push('N2 Kette (' + (N.richtungen.length - 2) + ' Linien zu ' + SOLL.k2_spur + ' m): ' + n + ' Schritte, größte Abweichung ' + schl.toFixed(3) + ' m'); }
  // ---- N3: später Konfliktpunkt – das Heck deckt ihn noch, wenn die Nase den Bogen verlassen hat ----
  { const N = netz3(), W = netzwelt(N, 143), VW = W.V; let fa = 0;
    for (const L of SOLL.k3_laengen) for (const h of SOLL.k3_heck) { leereN(W); const nAus = h + L - SOLL.k3_bogen; if (nAus < 0.5) continue;
      const X = setzeN(W, 'S0_0', 50, { v: 4, klasse: 'gross', laenge: L, weg: [0], wunsch: 0.8 }); let A = null, halt = null, gehalten = false, stoss = false, durch = false;
      for (let s = 0; s < SOLL.k3_szene_s * 30; s++) {
        if (halt === null && X.seg === 'B0') { const H = W.G.pk('S1_0', nAus + SOLL.q_hvor); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; halt = s; A = setzeN(W, 'S2_0', 59.5, { v: 0, klasse: 'normal', weg: [1] }); }
        if (halt !== null && s - halt === SOLL.q_halt_s * 30) VW.hindernisse = [];
        lauf1(W); if (X.seg === 'S1_0' && X.v < 0.3 && Math.abs(X.d - nAus) < 1.0) gehalten = true;
        if (A && VW.autos.includes(A) && VW.autos.includes(X) && trifft(W.G.kasten(X, L, W.spur.von(X)), W.G.kasten(A, 4.4, W.spur.von(A)))) stoss = true;
        for (const z of [X, A]) if (z && VW.autos.includes(z) && z.seg[0] === 'S' && W.spur.von(z).length >= 3 && z.d > LEN.get(z) + 6) VW.entferne(z);
        if (A && !VW.autos.includes(X) && !VW.autos.includes(A)) { durch = true; break; } }
      const wo = 'N3 ' + L + ' m, Heck bei ' + h + ' m';
      if (!gehalten) f.push('Fall leer: ' + wo + ' (der Lange hielt nicht an der Stelle)'); else fa++;
      if (stoss) f.push(wo + ': der Querverkehr fuhr in das Heck (eigene Kästen)'); if (!durch) f.push(wo + ': nach ' + SOLL.k3_szene_s + ' s nicht beide durch'); }
    t.push('N3 später Konfliktpunkt: ' + fa + ' Szenen'); }
  } finally { if (ohneNB) { V3.NB.lang_m = nb0; for (let i = f0; i < f.length; i++) f[i] = 'ohne B1f: ' + f[i]; t.splice(t0, 0, '— ohne B1f (NB.lang_m = Infinity, G13 allein) —'); } }
  }
  pruef(P_('V14'), !f.length, f.length ? f.concat([t.join(' | ')]) : [t.join(' | ')]);
}

// ================= V15 Letzter Ausweg nicht an der roten Ampel (Fassung 4; Befund 10 des zweiten Prüfers B1b–B1d) =================
// verkehr.md Regel 18 nimmt Festgefahrene heraus; Warten an Rot ist kein Festfahren (re3-studie.md 5.2, R4: „nie an der roten Ampel“ – dort für die Blase). Eine Schlange von 4 Wagen
// steht ungesehen 70 s an Rot (Umlauf 80 s, grün 10 s): keiner wird herausgenommen, alle kommen in den nächsten Grünphasen durch. Gegenstück: ein festgefahrener Wagen (Hindernis,
// alle Ampeln grün) steht 14,5 m vor der Linie und ist nach 45,0–46,5 s weg.
// Gemessen ab dem ersten Schritt, in dem der Wagen steht (v unter 0,3 m/s); der Verkehr rechnet in Takten von 0,1 s – darum 44,8 s statt 45,0 s als Untergrenze
Object.assign(SOLL, { r_umlauf: 80, r_gruen: 10, r_schlange: 4, r_szene_s: 260, r_weg_s: [44.8, 46.5],
  // Fassung 6 (Befund 19 des zweiten Prüfers B1e/B2): festgefahren auch an einer Ampel-Zufahrt bei Grün (Grün 75 von 80 s) und 60 m vor Rot (dort steht er nicht in der Schlange) → weg;
  // steht 30 s, rollt kurz, steht wieder → die Zeit baut sich beim Rollen doppelt so schnell ab, wie sie wächst (verkehr.js warten, Stand vor B1; haengt gleich) – eigene Uhr der Prüfung
  r_gruen_lang: 75, r_vor_rot: 60, r_erst_s: 30, r_tol_s: 0.5 });
if (will('V15')) {
  const f = [], { gerade } = PN;
  const N = PN.netz({ knoten: [{ art: 'kreuzung', regel: 'ampel' }, { art: 'rand' }], richtungen: [{ nach: 0, spuren: [gerade([-200, 0], [0, 0])] }, { nach: 1, spuren: [gerade([6, 0], [106, 0])] }],
    boegen: [{ knoten: 0, von: [0, 0], nach: [1, 0], p: gerade([0, 0], [6, 0]) }], phasen: { 0: { umlauf: SOLL.r_umlauf, versatz: 0, phasen: [{ gruen: [0], von: 0, bis: SOLL.r_gruen }], gelb: 3 } } });
  let rot_weg = 0, durch = false, stand = 0, weg_s = null;
  { const W = netzwelt(N, 151, { sicht: () => false }), VW = W.V; while (VW.zeit < SOLL.r_gruen + 0.5) W.w.schritt();
    const S = []; for (let k = 0; k < SOLL.r_schlange; k++) S.push(setzeN(W, 'S0_0', 199.5 - k * 7, { v: 0, klasse: 'normal', weg: [0] }));
    for (let s = 0; s < SOLL.r_szene_s * 30; s++) { const da = S.filter(a => VW.autos.includes(a)).length, h0 = VW.z.entfernt_haengt; W.w.schritt();
      if (VW.z.entfernt_haengt > h0) rot_weg += VW.z.entfernt_haengt - h0; if (VW.licht(0) === 'rot' && S[0].seg === 'S0_0' && S[0].v < 0.3) stand = Math.max(stand, VW.zeit);
      for (const a of S) if (VW.autos.includes(a) && a.seg === 'S1_0' && a.d > 10) VW.entferne(a); if (!S.some(a => VW.autos.includes(a))) { durch = true; break; } } }
  if (stand < SOLL.r_umlauf - 1) f.push('Fall leer: die Schlange stand nicht bis zum Ende der Rotphase (' + stand.toFixed(0) + ' s)');
  if (rot_weg) f.push(rot_weg + ' Wagen an der roten Ampel als festgefahren herausgenommen (Regel 18 zählt das Warten an Rot)'); if (!durch && !rot_weg) f.push('nach ' + SOLL.r_szene_s + ' s nicht alle durch');
  { const N2 = JSON.parse(JSON.stringify(N)); N2.phasen = {}; const W = netzwelt(N2, 152, { sicht: () => false }), VW = W.V, A = setzeN(W, 'S0_0', 175, { v: 0, klasse: 'normal', weg: [0] }), H = W.G.pk('S0_0', 190); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }];
    let seit = null; for (let s = 0; s < 80 * 30; s++) { W.w.schritt(); if (seit === null && A.d > 180 && A.v < 0.3) seit = s; if (!VW.autos.includes(A)) { if (seit !== null) weg_s = (s - seit) / 30; break; } } }
  // (b) festgefahren 10 m vor einer Ampel bei Grün, (c) festgefahren 60 m vor Rot
  const fest = (gruen, vor) => { const N3 = JSON.parse(JSON.stringify(N)); N3.phasen = { 0: { umlauf: SOLL.r_umlauf, versatz: 0, phasen: [{ gruen: [0], von: 0, bis: gruen }], gelb: 3 } };
    const W = netzwelt(N3, 153, { sicht: () => false }), VW = W.V; if (gruen < 20) while (VW.zeit < gruen + 0.5) W.w.schritt();
    const A = setzeN(W, 'S0_0', 200 - vor - 15, { v: 0, klasse: 'normal', weg: [0] }), H = W.G.pk('S0_0', 200 - vor); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }];
    let seit = null, licht = ''; for (let s = 0; s < 80 * 30; s++) { W.w.schritt(); if (seit === null && A.d > 200 - vor - 8 && A.v < 0.3) { seit = s; licht = VW.licht(0); } if (!VW.autos.includes(A)) return seit === null ? null : [(s - seit) / 30, licht]; } return null; };
  const fb = fest(SOLL.r_gruen_lang, 10), fc = fest(SOLL.r_gruen, SOLL.r_vor_rot);
  for (const [n, r] of [['festgefahren 10 m vor der Ampel bei Grün', fb], ['festgefahren 60 m vor Rot', fc]]) if (!r || r[0] < SOLL.r_weg_s[0] || r[0] > SOLL.r_weg_s[1]) f.push(n + ': ' + (r ? 'nach ' + r[0].toFixed(1) + ' s (Licht ' + r[1] + ')' : 'nie herausgenommen') + ' statt nach ' + SOLL.r_weg_s.join('–') + ' s');
  // (d) steht 30 s, rollt, steht wieder
  let fd = null; { const N2 = JSON.parse(JSON.stringify(N)); N2.phasen = {}; const W = netzwelt(N2, 154, { sicht: () => false }), VW = W.V, A = setzeN(W, 'S0_0', 100, { v: 0, klasse: 'normal', weg: [0] });
    const setzeH = d => { const H = W.G.pk('S0_0', d); VW.hindernisse = [{ x: H.x, y: H.y, r: 1 }]; }; setzeH(110);
    // eigene Uhr der Regel: wächst je Sekunde, in der der Wagen steht (unter 0,3 m/s), baut sich beim Fahren doppelt so schnell ab; weg, sobald sie 45 s übersteigt
    let t1 = null, rollA = null, rollE = null, weg = null, h = 0, soll = null;
    for (let s = 0; s < 120 * 30; s++) { W.w.schritt(); const t = (s + 1) / 30; if (!VW.autos.includes(A)) { weg = t; break; }
      h = A.v < 0.3 ? h + 1 / 30 : Math.max(0, h - 2 / 30); if (soll === null && h > 45) soll = t;
      if (t1 === null && A.v < 0.3 && A.d > 103) t1 = t; if (t1 !== null && rollA === null && t >= t1 + SOLL.r_erst_s) { setzeH(118); rollA = t; }
      if (rollA !== null && rollE === null && t > rollA + 0.5 && A.v < 0.3) rollE = t; }
    // die eigene Uhr läuft in Schritten von 1/30 s, der Verkehr in Takten von 0,1 s: fehlt ihr beim Herausnehmen weniger als die Zugabe, wird der Rest dazugerechnet
    if (soll === null && weg !== null && h > 45 - SOLL.r_tol_s) soll = weg + (45 - h);
    if (rollE !== null && weg !== null && soll !== null) { fd = [weg, soll]; if (Math.abs(weg - soll) > SOLL.r_tol_s) f.push('steht, rollt, steht: weg nach ' + weg.toFixed(1) + ' s statt ' + soll.toFixed(1) + ' s (Abbau der Wartezeit beim Rollen)'); }
    else f.push("Fall leer: steht, rollt, steht (h " + h.toFixed(1) + ", " + [t1, rollA, rollE, weg].map(x => x === null ? '–' : x.toFixed(1)).join('/') + ')'); }
  if (weg_s === null || weg_s < SOLL.r_weg_s[0] || weg_s > SOLL.r_weg_s[1]) f.push('festgefahren (kein Rot): ' + (weg_s === null ? 'nie herausgenommen (60 s)' : 'nach ' + weg_s.toFixed(1) + ' s herausgenommen') + ' statt nach ' + SOLL.r_weg_s.join('–') + ' s');
  const t = 'Schlange von ' + SOLL.r_schlange + ' Wagen bis ' + stand.toFixed(0) + ' s an Rot: herausgenommen ' + rot_weg + ', alle durch ' + (durch ? 'ja' : 'nein') + '; festgefahren ohne Rot weg nach ' + (weg_s === null ? '–' : weg_s.toFixed(1) + ' s') + ', bei Grün ' + (fb ? fb[0].toFixed(1) : '–') + ' s, 60 m vor Rot ' + (fc ? fc[0].toFixed(1) + ' s (' + fc[1] + ')' : '–') + ', steht–rollt–steht ' + (fd ? fd[0].toFixed(1) + ' s (Soll ' + fd[1].toFixed(1) + ')' : '–');
  pruef(P_('V15'), !f.length, f.length ? f.concat([t]) : [t]);
}

// ---------- Ergebnis ----------
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
let gruen = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) gruen++; console.log('  ' + (ok ? '✔' : '✗') + ' ' + p + ' – ' + (beleg[p] || ['nicht gelaufen']).join(' | ')); }
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-verkehr-b1-mutationen.cjs'))) {
  const NURG = process.env.GEGENPROBEN_NUR ? new RegExp(process.env.GEGENPROBEN_NUR) : null, MU = require(path.join(ROOT, 'test/k3-verkehr-b1-mutationen.cjs')).filter(m => !NURG || NURG.test(m[0])), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b1-'));
  const kopie = (m) => { const d = fs.mkdtempSync(path.join(tmp, 'k-')); for (const x of fs.readdirSync(path.join(ROOT, 'src/k3'))) if (x.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/k3', x), path.join(d, x));
    // m[2], m[3]: eine Stelle und ihr Ersatz – oder zwei gleich lange Listen (mehrere Stellen); jede Stelle muss genau einmal vorkommen
    if (m) { const p = path.join(d, m[1]); let s = fs.readFileSync(p, 'utf8'); const von = [].concat(m[2]), nach = [].concat(m[3]);
      for (let i = 0; i < von.length; i++) { if (s.split(von[i]).length !== 2) return null; s = s.replace(von[i], () => nach[i]); } fs.writeFileSync(p, s); } return d; };
  const modus = ['--mutation'].concat(KURZ ? ['--kurz'] : []);
  const aus = d => { try { return cp.execFileSync('node', [__filename, '--kerne', d].concat(modus), { encoding: 'utf8', timeout: 3600000 }); } catch (e) { return (e.stdout || '') + ''; } };
  const o0 = aus(kopie(null)), m0 = /ROT: (.*)/.exec(o0), rot0 = m0 ? m0[1].trim() : 'LÄDT NICHT';
  console.log('Gegenproben (' + MU.length + '), unveränderter Kern im selben Modus: ROT: „' + rot0 + '“' + (rot0 === '' ? ' (leer – richtig)' : ' – FEHLER: der Vergleichslauf ist nicht grün'));
  // höchstens zwei Gegenproben zugleich (Anhang E 1; die Maschine hat zwei Kerne)
  // m[4]: die Prüfungen, die diese Mutation fangen sollen – nur sie laufen (jede Prüfung baut ihre eigenen Welten und hängt von keiner anderen ab; der Vergleichslauf oben läuft ganz).
  // Bleiben sie grün, zählt die Mutation als nicht gefangen – auch wenn eine andere Prüfung sie fände.
  const ausA = (d, nur) => new Promise(res => cp.execFile('node', [__filename, '--kerne', d].concat(modus, nur ? ['--nur', nur] : []), { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 24 }, (e, out) => res((out || '') + '')));
  let rot = 0; const gruenG = [], zeilen = new Array(MU.length);
  const eine = async (i) => { const m = MU[i], d = kopie(m);
    if (!d) { zeilen[i] = '  ✗ ' + m[0] + ' – Stelle nicht gefunden (zählt nicht)'; gruenG.push(m[0]); return; }
    const o = await ausA(d, m[4]), mm = /ROT: (.*)/.exec(o), r = mm ? mm[1].trim() : '';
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
  console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + (NUR ? ' (Teil-Lauf, ohne Gegenproben)' : ''));
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
