// THE BLOCK – Prüfung Szenen am Straßenrand: Prügelei und Handtaschenraub unter Leuten (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-szenen-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben und gemessen (Ausgangswert art/karte3/szenen-ausgangswert.txt, „Kern fehlt“). Gegenproben sind Mutationen des Kerns (test/k3-szenen-mutationen.cjs);
// im Prüfmodus genügt die erste rote Prüfung (LC7). Sollwerte in SOLL (F66); jeder Fall in einer eigenen Funktion (LC5); Zustand des Kerns und Ereignisse eine Runde später lesen (LC6);
// Grenzen genau und beidseitig (F70, LC2); „Fall leer“ ist rot (F69, F80); Fälle mit stehendem Spieler (C5, Befund 1).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss, Kampfreaktion, Crews und Szenen über ihre verknuepfe().
// Aufruf: node test/k3-szenen.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei>
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = '/home/claude/theblock';
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/szenen.js');
const K3 = lade('fundament'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), KRM = lade('kampfreaktion'), CRM = lade('crews');
const log = MUT ? () => {} : console.log;
const PRUEF = ['Z1 Takt und Auswahl', 'Z2 Prügelei', 'Z3 Handtaschenraub', 'Z4 Der Spieler stört, Blase', 'Z5 Gleichlauf, Zustand, Langlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
// opfer_m: Fassung 4 (Projektinhaber 29.11., 21:3x: „Krimineller sucht Opfer“); raub: Fassung 5 (Lauf 9, 30.11.: der Täter läuft sichtbar hin, Frage 12 nach Vorschlag)
const SOLL = {
  takt: 120, anteil_raub: 0.5, ort_m: 100, paar_m: 3, opfer_m: 10, gehtempo: 1.3, pruegelei: { dauer: 30, streit: 5 }, raub: { greif: 2, anlauf: 15, renn: 3.5, neu: 1, hinter: 4 }, ereignis: { reichweite: 0, dauer: 60, von: 'szene' },
  meile: { x: 500, y: 1615 }, runden_je_s: 30, alt: '2486a60', arten_n: 2000, arten_tol: 0.035,
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/polizei.js', 'src/k3/polizei2.js', 'src/k3/leben.js',
    'src/k3/nahkampf.js', 'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html']
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const CD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/crews-daten.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(){}

function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Szenen am Straßenrand (test/k3-szenen.cjs) ===');
let ZM; try { ZM = require(KERN); if (!ZM.Szenen || !ZM.verknuepfe) throw new Error('keine Szenen im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/szenen-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}

// ---------- Welt ----------
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    if (!DSTR) throw new Error('D nicht gefunden');
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR), ort = o.ort || SOLL.meile;
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 31, start: (o.stunde ?? 12) * 3600, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: ort.x, y: ort.y, blick: 0, tempo: 0 }, leute: o.leute ?? 0, dichte: o.dichte ?? 0 });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.benutzt = new Set();
  if (!o.leute) T.N2.mit_benannten = false;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  T.R = KRM.verknuepfe({ W: T.W, P: T.P, L: T.L, N: T.N, K: T.K, F: T.F, im_auto: () => !!T.auto });
  T.C = CRM.verknuepfe({ W: T.W, F: T.F, N: T.N, K: T.K, L: T.L, P: T.P, daten: JSON.parse(JSON.stringify(CD0)), wuerfel: K3.wuerfel, im_auto: () => !!T.auto, regeln: { anteil: 0 } });
  if (!o.ohneZ) T.Z = (o.ZM || ZM).verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, K: T.K, C: T.C, regeln: o.regeln });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const AUS = { takt_s: 1e9 };   // ohne Takt: Szenen nur von Hand (starte)
// zwei Läufer auf einem geraden Gehwegstück, d Meter auseinander (gleiche Seite), das Stück nahe am Ort; Spieler steht auf dem Stück, außer weg (dann d0 Meter vom ersten)
function paar(T, d, o = {}) {
  const F = T.F, x = o.x ?? SOLL.meile.x, y = o.y ?? SOLL.meile.y; let g = null, bd = 1e9;
  for (const q of F.gehwege) { if (q.l < d + 4 || T.benutzt.has(q.i) || (F.K[q.i] && F.K[q.i][2] !== 'gehweg')) continue; const dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; g = q; } }
  if (!g) throw new Error('Fall leer: kein Gehweg für ' + d + ' m'); T.benutzt.add(g.i);
  const mk = (s, p) => { const m = F.neu(g.i, s, true); m.v = o.v ?? 1.3; m.seite = 0.5; m.npc = Object.assign({ gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }, p || {}); return m; };
  const a = mk(2, o.pa), b = mk(2 + d, o.pb), qa = F.lage(a), s = sp(T);
  for (let k = 0; k < 8; k++) { const qb = F.lage(b), dd = Math.hypot(qb.x - qa.x, qb.y - qa.y); if (Math.abs(dd - d) < 1e-12) break; b.s += d - dd; }   // genau d Meter (das Stück ist nicht ganz gerade)
  if (o.spieler_m !== undefined) { let ok = false; for (let k = 0; k < 64 && !ok; k++) { const w = k * Math.PI / 32, px = qa.x + o.spieler_m * Math.cos(w), py = qa.y + o.spieler_m * Math.sin(w), qb = F.lage(b); if (Math.hypot(px - qb.x, py - qb.y) <= o.spieler_m - 0.5) { s.x = px; s.y = py; ok = true; } } }
  else { s.x = qa.x + 2; s.y = qa.y + 2; }
  return { a, b, g };
}
const dist = (T, a, b) => { const p = T.F.lage(a), q = T.F.lage(b); return Math.hypot(p.x - q.x, p.y - q.y); };
const faust = (T, m) => { T.K.waehle('faust'); const q = T.F.lage(m), s = sp(T); for (let k = 0; k < 32; k++) { const w = k * Math.PI / 16, x = q.x + Math.cos(w), y = q.y + Math.sin(w); if (T.N.frei(x, y, q.x, q.y) && T.N.frei(q.x, q.y, x, y)) { s.x = x; s.y = y; s.blick = w + Math.PI; break; } } return T.K.schlag(); };

// ---------- Z1 Takt und Auswahl ----------
for (const art of ['raub', 'pruegelei']) { const T = welt({ regeln: AUS }); const P = paar(T, art === 'raub' ? 9 : 2, { v: 0, pa: { gruppe: 'Kriminelle', angst: 90, jaehzorn: 10 } }); schritte(T, 1);
  T.Z.starte(art, P.a, P.b); schritte(T, 2); const q = T.F.lage(P.a);
  T.W.ereignisse.melde('koerperverletzung', { x: q.x + 2, y: q.y + 1, reichweite: 0, dauer: 60, von: 'test', daten: {} }); schritte(T, 3);
  const r = T.N.r.get(P.a.nr); console.log('Probe1', art, 'Szene läuft:', !!T.Z.szene, 'Täter/a Reaktion:', r && r.art, r && r.schwere, 'Zähler', JSON.stringify(T.Z.z)); }
// Probe 2: Anzahl NPC-Reaktionen (z.reaktionen, z.je.einmischen) durch einen Anlauf, der entwischt
{ const T = welt({ regeln: AUS }); const P = paar(T, 10, { v: 1.1, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); P.b.v = 5; const n0 = T.N.z.reaktionen; T.Z.starte('raub', P.a, P.b); schritte(T, rd(16));
  console.log('Probe2 NPC-Reaktionen durch einen Anlauf:', T.N.z.reaktionen - n0, 'einmischen', T.N.z.je.einmischen, JSON.stringify(T.Z.z), 'Täter v', P.a.v); }
// Probe 3: Lage über den Anlauf – Kantentyp von Täter und Opfer bei jedem Schritt; Langlauf nachts mit Leuten, Übergang beim Zugriff?
{ const T = welt({ saat: 9, leute: 3, dichte: 1.5, stunde: 23 }); let ueb_t = 0, ueb_o = 0, zugr = 0, zugr_ueb = 0, ra = 0, laeuft = 0, maxd = 0, weg = 0; const Z = T.Z, alt = Z.anlauf.bind(Z);
  Z.anlauf = function () { const S = this.szene, t = this.finde(S.t), o = this.finde(S.o); if (t && o) { laeuft++; if (T.F.K[t.e][2] === 'uebergang') ueb_t++; if (T.F.K[o.e][2] === 'uebergang') ueb_o++; } const r0 = this.z.raube; const x = alt(); if (this.z.raube > r0 && t && o) { zugr++; if (T.F.K[t.e][2] === 'uebergang' || T.F.K[o.e][2] === 'uebergang') zugr_ueb++; } return x; };
  for (let s = 0; s < 1800; s++) schritte(T, 30); console.log('Probe3 30 min nachts:', JSON.stringify(Z.z), 'Anlauf-Runden', laeuft, 'Täter auf Übergang', ueb_t, 'Opfer auf Übergang', ueb_o, 'Zugriffe', zugr, 'davon auf Übergang', zugr_ueb); }
