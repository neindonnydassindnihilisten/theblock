// THE BLOCK – Prüfung Wurfwaffen (Ausbau-Lauf C 9, 30.11.2026, Auftrag 2026-11-30-0124-ausbau-c; Bauzettel docs/plan/bauzettel-wurfwaffen-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/wurf-ausgangswert.txt). Gegenproben sind Mutationen des Kerns Wurf (F65) in test/k3-wurf-mutationen.cjs;
// eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68); im Prüfmodus genügt die erste rote Prüfung (LC7).
// Sollwerte in SOLL (F66): Reichweiten, Takt, Wirkung, Preise, Gewichte rechnet der Test selbst, nie aus Feldern des Kerns. Jeder Fall prüft zuerst, dass er etwas enthält (F69, F80);
// Grenzen genau und beidseitig (F70, LC2); jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6).
// Welt wie die Probe-Spieldatei (F58): derselbe Zusammenbau (gesamt.js baue) mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss, Inventar, Wurf über ihre verknuepfe().
// Aufruf: node test/k3-wurf.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const K3 = lade('fundament'), GM = lade('geld'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), IN = lade('inventar'), KR = lade('kampfreaktion');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/wurf.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['W1 Waffen, Besitz, Stückzahl', 'W2 Eine Hand', 'W3 Werfen, Ziel, Sperren, Takt', 'W4 Flug und Pfandflasche', 'W5 Molli', 'W6 Granate', 'W7 Ereignisse', 'W8 Kauf', 'W9 Gewicht', 'W10 Zustände, Gleichlauf, Langlauf', 'W11 Befunde des zweiten Prüfers (Lauf 9)'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  waffen: {
    flasche: { reich: 15, takt: 0.8, kg: 0.9, preis: 1.5, max: 6, art: 'schlag', treffer: 20 },
    molli: { reich: 15, takt: 1.0, kg: 0.9, preis: 5, max: 8, art: 'schuss', treffer: 25, feuer_m: 2.5, feuer_s: 8, brand: 10, brand_s: 1, koerper_s: 3 },
    granate: { reich: 25, takt: 1.0, kg: 0.6, preis: 150, max: 8, art: 'schuss', zuender: 3, voll: 3, aus: 8, schaden: 100 }
  },
  treffer_m: 1, flug_v: 15, streu: 0.05, ohne_ziel: 10, kegel: 10, laden_m: 3,
  laeden: { flasche: ['spaeti', 'getraenke'], unter_der_hand: ['L007', 'L008', 'L145'] },
  ereignis: { schuss: 150, explosion: 150, feuer: 150, wurf: 30, dauer: 60, kauf: 0 },
  runden_je_s: 30, tag: 86400,
  // Lauf 9 ändert keinen bestehenden Kern: alle Kerne wie im Stand vom Beginn des Laufs (f6ac255), Motor und Hauptspieldatei wie f9005ac
  unberuehrt: { f6ac255: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/npc2.js', 'src/k3/polizei2.js', 'src/k3/leben.js', 'src/k3/nahkampf.js',
    'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/crews.js', 'src/k3/inventar.js', 'src/k3/heist.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js'],
    '791edda': ['src/k3/szenen.js'],
    '94c0d04': ['src/k3/npc.js', 'src/k3/polizei.js'],   // Lauf 10: Blöcke AUSBAU-C des Pakets C10 (Ermittlung) – gegen diesen Stand gleich   // Lauf 10: Szenen Fassung 6 (vorher 32e3ade, Fassung 5) – gegen diesen Stand gleich
    f9005ac: ['src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html'] }
};
const WN = Object.keys(SOLL.waffen), RD = SOLL.runden_je_s, rd = s => Math.round(s * RD), takt_r = w => Math.ceil(SOLL.waffen[w].takt * RD - 1e-6);
const flug_r = d => Math.max(1, Math.ceil(d / SOLL.flug_v * RD - 1e-6));
const granat_soll = d => { const G = SOLL.waffen.granate; if (d <= G.voll + 1e-9) return G.schaden; if (d >= G.aus - 1e-9) return 0; return Math.round(G.schaden * (G.aus - d) / (G.aus - G.voll)); };
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const ID0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/inventar-daten.json'), 'utf8'));
const WF0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wurf-daten.json'), 'utf8'));
const WI0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8'));
const ND0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/npc-daten.json'), 'utf8'));
const GO = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Wurfwaffen (test/k3-wurf.cjs) ===');
let WK; try { WK = require(KERN); if (!WK.Wurf || !WK.verknuepfe) throw new Error('kein Wurf im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/wurf-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}

// ---------- Welt: derselbe Zusammenbau wie die Probe (gesamt.js baue), Daten = Objekt D der Gamedesign-Probe (F58) ----------
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: GM, W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    if (!DSTR) throw new Error('D nicht gefunden');
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR);
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 31, start: (o.tag ?? 0) * SOLL.tag + (o.stunde ?? 12) * 3600 + (o.minute ?? 0) * 60, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: o.x ?? 1100.5, y: o.y ?? 1728.7, blick: 0, tempo: 0 }, leute: o.leute ?? 0, dichte: o.dichte ?? 0 });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.benutzt = new Set(); T.halt = [];
  if (!o.leute) T.N2.mit_benannten = false;
  const im_auto = () => !!T.auto;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto });
  if (o.reaktion) T.R = KR.verknuepfe({ W: T.W, P: T.P, L: T.L, N: T.N, K: T.K, F: T.F, im_auto });
  T.I = IN.verknuepfe({ W: T.W, G: T.G, Wi: T.Wi, N: T.N, Q: T.Q, L: T.L, P: T.P, S: T.S, im_auto, daten: JSON.parse(JSON.stringify(ID0)) });
  if (!o.ohneWurf) T.X = (o.WK || WK).verknuepfe({ W: T.W, K: T.K, S: T.S, F: T.F, N: T.N, G: T.G, L: T.L, Q: o.ohneInventar ? null : T.Q, I: T.I, Wi: o.ohneWi ? null : T.Wi,
    daten: JSON.parse(JSON.stringify(o.wd || WF0)), im_auto, regeln: o.genau ? { streu: 0, kegel_grad: 0 } : undefined });
  return T;
}
// festgehaltene Läufer: nach jeder Runde zurück an ihren Platz (sie fliehen sonst aus Feuer und Explosion – der Fall soll den Schaden genau messen)
const schritte = (T, n) => { for (let i = 0; i < n; i++) { T.W.schritt(); for (const [m, p] of T.halt) { if (!T.F.leute.includes(m)) continue; T.N.r.delete(m.nr); m.v = 0; m.e = p.e; m.s = p.s; m.seite = p.seite; m.vor = p.vor; } } };
const versetze = (T, m, ds) => { m.s += ds; const h = T.halt.find(x => x[0] === m); if (h) h[1].s = m.s; };
const halte = (T, m) => T.halt.push([m, { e: m.e, s: m.s, seite: m.seite, vor: m.vor }]);
const sp = T => T.W.spieler;
const bar = T => { const B = T.G.stand('sp:bar'); return { s: B.s, w: B.w }; };
const hat = (T, id) => { const S = T.G.stand(id); return S ? S.s + S.w : 0; };
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const gleich = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const inv = T => T.Q.inventar.waffen;
const st = (T, m) => T.K.stand(m);
const leben = (T, m) => { const S = st(T, m); return S ? S.leben : 100; };
// ein gestellter Läufer auf einem langen Gehwegstück mit festem Profil
function stell(T, o = {}) {
  const F = T.F, x = o.x ?? 1100.5, y = o.y ?? 1728.7; let g = null;
  if (o.kante !== undefined) g = F.gehwege.find(q => q.i === o.kante);
  else { let bd = 1e9; for (const q of F.gehwege) { if (q.l < (o.lang ?? 20) || T.benutzt.has(q.i)) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; g = q; } } T.benutzt.add(g.i); }
  const m = F.neu(g.i, o.s ?? g.l / 2, true); m.v = o.v ?? 1.3; m.seite = 0.5;
  m.npc = { gruppe: 'Normale', frau: false, alter: o.alter || 'mittel', angst: o.angst ?? 100, jaehzorn: o.jaehzorn ?? 0, gesetz: 50 };
  if (o.halt) { m.v = 0; halte(T, m); }
  return m;
}
// der Spieler steht d Meter vom Läufer (freie Sichtlinie) und schaut grad daneben
function ran(T, m, d, grad = 0) {
  const q = T.F.lage(m); let phi = null;
  for (let k = 0; k < 32 && phi === null; k++) { const w = k * Math.PI / 16; if (T.N.frei(q.x + d * Math.cos(w), q.y + d * Math.sin(w), q.x, q.y) && T.N.frei(q.x, q.y, q.x + d * Math.cos(w), q.y + d * Math.sin(w))) phi = w; }
  if (phi === null) return null;
  const s = sp(T); s.x = q.x + d * Math.cos(phi); s.y = q.y + d * Math.sin(phi); s.blick = phi + Math.PI + grad * Math.PI / 180; return phi;
}
function frei_auf(T, d, o = {}) { for (let k = 0; k < 40; k++) { const m = stell(T, Object.assign({ lang: 20 }, o)); if (ran(T, m, d, o.grad || 0) !== null) return m; T.F.entferne(m, 'test'); } throw new Error('Fall leer: keine freie Sicht auf ' + d + ' m'); }
// ein Punkt d Meter von q mit freier Linie (in beide Richtungen); ab: erste Richtung (Vielfaches von 1/16 Kreis)
function punkt(T, q, d, ab = 0) { for (let k = 0; k < 32; k++) { const w = (k + ab) * Math.PI / 16, P = { x: q.x + d * Math.cos(w), y: q.y + d * Math.sin(w), w }; if (T.N.frei(P.x, P.y, q.x, q.y) && T.N.frei(q.x, q.y, P.x, P.y)) return P; } return null; }
// genau auf P werfen (Welt mit genau: kein Kegel, keine Streuung): der Spieler steht ohne_ziel Meter vor P, freie Linie, nicht in der Richtung von meide
function lande(T, w, P, meide = []) {
  for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16; if (meide.some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.3)) continue;
    const s = { x: P.x - SOLL.ohne_ziel * Math.cos(a), y: P.y - SOLL.ohne_ziel * Math.sin(a) }; if (!T.N.frei(s.x, s.y, P.x, P.y)) continue;
    const S = sp(T); S.x = s.x; S.y = s.y; S.blick = a; T.X.waehle(w); const r = T.X.werfe(); if (!r || !r.ok) throw new Error('Wurf ' + w + ': ' + JSON.stringify(r));
    if (!gleich(r.x, P.x, 1e-6) || !gleich(r.y, P.y, 1e-6)) throw new Error('Fall leer: Wurf landet nicht auf P ' + JSON.stringify(r)); return r; }
  throw new Error('Fall leer: kein Wurfpunkt vor P');
}
// ein freier Punkt auf dem Gehweg (Mitte eines langen Stücks, das noch kein Läufer benutzt)
function platz(T) { for (const g of T.F.gehwege) { if (g.l < 20 || T.benutzt.has(g.i) || Math.hypot(g.x - 1100, g.y - 1728) > 400) continue; T.benutzt.add(g.i); const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 }); return { x: p.x, y: p.y }; } throw new Error('Fall leer: kein Platz'); }
// der Spieler steht auf dem Gehweg und hat d Meter freie Linie in Blickrichtung
function frei_blick(T, d) { for (const g of T.F.gehwege) { if (g.l < 20 || T.benutzt.has(g.i) || Math.hypot(g.x - 1100, g.y - 1728) > 400) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, E = { x: p.x + d * Math.cos(a), y: p.y + d * Math.sin(a) }; if (T.N.frei(p.x, p.y, E.x, E.y) && T.N.frei(E.x, E.y, p.x, p.y)) { T.benutzt.add(g.i); const s = sp(T); s.x = p.x; s.y = p.y; s.blick = a; return a; } } }
  throw new Error('Fall leer: keine freie Linie ' + d + ' m'); }
const gib = (T, w, n = 1) => { const r = T.X.gib(w, n); if (!r || !r.ok) throw new Error('gib ' + w + ': ' + JSON.stringify(r)); };
const zeit = (T, tag, stunde, minute = 0, sek = 0) => { T.W.uhr.t = tag * SOLL.tag + stunde * 3600 + minute * 60 + sek; };
const am = (T, id, d = 1, wand = false) => { const H = WF0.laeden.find(h => h.id === id), s = sp(T); let w = null;
  for (let k = 0; k < 32 && w === null; k++) { const a = k * Math.PI / 16; if ((T.N.frei(H.x + d * Math.cos(a), H.y + d * Math.sin(a), H.x, H.y) && T.N.frei(H.x, H.y, H.x + d * Math.cos(a), H.y + d * Math.sin(a))) !== wand) w = a; }
  if (w === null) throw new Error('Fall leer: keine Richtung ' + (wand ? 'mit' : 'ohne') + ' Wand an ' + id); s.x = H.x + d * Math.cos(w); s.y = H.y + d * Math.sin(w); return H; };
// Langlauf: der nächste stehende Läufer in freier Sicht zwischen 9 m und der Reichweite; sonst geht der Spieler an den Nächsten heran (10 m, freie Linie)
function ziel_wurf(T, w) { const s = sp(T), R = SOLL.waffen[w].reich; let b = null, bd = R; const steht = m => { const X = st(T, m); return !X || X.lage === 'steht' || X.lage === 'boden'; };
  for (const m of T.F.leute) { if (!steht(m)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d >= 9 && d < bd && T.N.frei(s.x, s.y, q.x, q.y)) { bd = d; b = m; } }
  if (!b) { let c = null, cd = 120; for (const m of T.F.leute) { if (!steht(m)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < cd) { cd = d; c = m; } } return c && ran(T, c, 10) !== null ? c : null; }
  const q = T.F.lage(b); s.blick = Math.atan2(q.y - s.y, q.x - s.x); return b; }
const geld = (T, s, w = 0) => { T.G.schoepfe('sp:bar', s, 's', 'entwickler'); if (w) T.G.schoepfe('sp:bar', w, 'w', 'entwickler'); };

// ---------- W1 Waffen, Besitz, Stückzahl ----------
versuch(0, () => { (() => {
  const f = [], T = welt(), X = T.X;
  const namen = Object.keys(X.R.waffen).sort().join(','); if (namen !== WN.slice().sort().join(',')) f.push('Waffenliste ' + namen);
  const feld = { reich: 'reich_m', takt: 'takt_s', kg: 'kg', preis: 'preis_dm', max: 'max', art: 'art', treffer: 'treffer', feuer_m: 'feuer_m', feuer_s: 'feuer_s', brand: 'brand', brand_s: 'brand_s', koerper_s: 'koerper_s', zuender: 'zuender_s', voll: 'voll_m', aus: 'aus_m', schaden: 'schaden' };
  for (const w of WN) for (const [k, v] of Object.entries(SOLL.waffen[w])) if (X.R.waffen[w][feld[k]] !== v) f.push(w + '.' + feld[k] + ' = ' + X.R.waffen[w][feld[k]] + ' statt ' + v);
  for (const [k, v] of [['treffer_m', SOLL.treffer_m], ['flug_v', SOLL.flug_v], ['streu', SOLL.streu], ['ohne_ziel_m', SOLL.ohne_ziel], ['kegel_grad', SOLL.kegel], ['laden_m', SOLL.laden_m]]) if (X.R[k] !== v) f.push(k + ' = ' + X.R[k] + ' statt ' + v);
  if (X.hand() !== null) f.push('Start mit Wurfwaffe in der Hand');
  const s0 = T.W.pruefsumme(), e0 = T.ev.length;
  for (const [aufruf, grund] of [[() => X.waehle('laser'), 'unbekannt'], [() => X.waehle('granate'), 'nicht_im_besitz'], [() => X.gib('laser'), 'unbekannt'], [() => X.gib('granate', 0), 'betrag'], [() => X.gib('granate', 1.5), 'betrag'],
    [() => X.werfe(), 'keine_wurfwaffe'], [() => X.kaufe('laser'), 'unbekannt']]) { const r = aufruf(); if (!r || r.ok !== false || r.grund !== grund) f.push('falscher Aufruf: ' + JSON.stringify(r) + ' statt ' + grund); }
  if (T.W.pruefsumme() !== s0 || inv(T).length || X.hand() !== null || T.ev.length !== e0) f.push('abgelehnte Aufrufe ändern etwas');
  // gib: Art ins Inventar, Stückzahl; höchstens max (gib bleibt beim Höchstwert stehen)
  for (const w of WN) { gib(T, w, 2); if (!inv(T).includes(w) || X.stueck(w) !== 2) f.push('gib ' + w + ': ' + X.stueck(w)); }
  gib(T, 'flasche', 20); if (X.stueck('flasche') !== SOLL.waffen.flasche.max) f.push('gib über max: ' + X.stueck('flasche'));
  if (inv(T).filter(w => w === 'flasche').length !== 1) f.push('Art doppelt im Inventar');
  // werfen bis zum letzten Stück: danach ist die Art aus dem Inventar und aus der Hand
  sp(T).x += 300; X.waehle('molli'); for (let k = 0; k < 2; k++) { const r = X.werfe(); if (!r || !r.ok) f.push('Wurf ' + k + ': ' + JSON.stringify(r)); schritte(T, takt_r('molli')); }
  if (X.stueck('molli') !== 0 || inv(T).includes('molli') || X.hand() !== null) f.push('letzter Molli: Stück ' + X.stueck('molli') + ', Inventar ' + inv(T).includes('molli') + ', Hand ' + X.hand());
  const r1 = X.waehle('molli'); if (!r1 || r1.grund !== 'nicht_im_besitz') f.push('ohne Stück wählbar: ' + JSON.stringify(r1));
  // Festnahme: Stückzahl weg (auch nach neuem Inventar), Hand leer
  X.waehle('granate'); T.Q.festnahme(); schritte(T, 1); if (X.hand() !== null || WN.some(w => X.stueck(w) !== 0)) f.push('nach der Festnahme: Hand ' + X.hand() + ', Stück ' + WN.map(w => X.stueck(w)));
  T.Q.inventar.waffen.push('granate'); schritte(T, 1); if (X.stueck('granate') !== 0 || X.waehle('granate').ok) f.push('Art ohne Stück im Inventar ist wählbar');
  T.Q.inventar.waffen.length = 0; T.Q.gewahrsam = null; T.Q.drin = null;
  // Tod: weg
  gib(T, 'granate', 3); X.waehle('granate'); T.L.schaden(100, 'entwickler'); schritte(T, 1); if (X.hand() !== null || X.stueck('granate') !== 0) f.push('nach dem Tod: ' + X.stueck('granate'));
  // ohne Inventar: gib abgelehnt
  const T3 = welt({ ohneInventar: true }), r3 = T3.X.gib('granate'); if (!r3 || r3.ok !== false || r3.grund !== 'kein_inventar') f.push('ohne Inventar: ' + JSON.stringify(r3));
  pruef(PRUEF[0], f, 'drei Wurfwaffen mit allen Zahlen; 7 falsche Aufrufe ändern nichts; Stückzahl bis max; letztes Stück → aus Inventar und Hand; Festnahme und Tod: weg; Art ohne Stück nicht wählbar; ohne Inventar nichts');
})(); });

// ---------- W2 Eine Hand ----------
versuch(1, () => { (() => {
  const f = [], T = welt(), X = T.X, S = T.S, K = T.K;
  gib(T, 'flasche', 3); S.gib('pistole'); S.waehle('pistole');
  let r = X.waehle('flasche'); if (!r || !r.ok || X.hand() !== 'flasche' || S.hand() !== null || K.hand() !== 'faust') f.push('Wurf gewählt: ' + JSON.stringify(r) + ' Schuss ' + S.hand() + ' Nahkampf ' + K.hand());
  const m = frei_auf(T, 1); const s0 = T.W.pruefsumme(); r = K.schlag(); if (!r || r.ok !== false || st(T, m)) f.push('Schlag mit der Flasche in der Hand: ' + JSON.stringify(r)); if (T.W.pruefsumme() !== s0) f.push('abgelehnter Schlag ändert etwas');
  r = S.schiesse(); if (!r || r.ok !== false || r.grund !== 'keine_schusswaffe') f.push('Schuss mit Flasche in der Hand: ' + JSON.stringify(r));
  S.waehle('pistole'); if (X.hand() !== null || S.hand() !== 'pistole') f.push('Pistole gewählt, Flasche noch in der Hand: ' + X.hand());
  X.waehle('flasche'); K.nimm('baseball'); K.waehle('baseball'); if (X.hand() !== null || K.hand() !== 'baseball') f.push('Schläger gewählt, Flasche noch in der Hand: ' + X.hand());
  X.waehle('flasche'); r = X.waehle('baseball'); if (!r || !r.ok || K.hand() !== 'baseball' || X.hand() !== null) f.push('waehle baseball über Wurf: ' + JSON.stringify(r) + ' ' + K.hand());
  X.waehle('flasche'); r = X.waehle('pistole'); if (!r || !r.ok || S.hand() !== 'pistole' || X.hand() !== null) f.push('waehle pistole über Wurf: ' + JSON.stringify(r));
  X.waehle('flasche'); r = X.waehle('faust'); if (!r || !r.ok || X.hand() !== null || K.hand() !== 'faust') f.push('waehle faust über Wurf: ' + JSON.stringify(r));
  // Wurfwaffe zu Wurfwaffe
  gib(T, 'granate'); X.waehle('flasche'); X.waehle('granate'); if (X.hand() !== 'granate') f.push('Granate nach Flasche: ' + X.hand());
  // Schuss wählt, Hand bleibt leer, auch eine Runde später
  S.waehle('pistole'); schritte(T, 2); if (X.hand() !== null) f.push('Wurf nach Schusswahl wieder in der Hand');
  pruef(PRUEF[1], f, 'Wurf ↔ Schuss ↔ Nahkampf in beiden Richtungen, auch über waehle des Wurfs; Schlag und Schuss mit Wurfwaffe abgelehnt ohne Spur; Wurf zu Wurf');
})(); });

// ---------- W3 Werfen, Ziel, Sperren, Takt ----------
versuch(2, () => { (() => {
  const f = [];
  // Reichweite genau, 5 cm darüber kein Ziel (Wurf auf seinen Ort; Streuung bis 5 % – hier ist nur die Wahl des Ziels geprüft)
  for (const w of WN) { const T = welt(), R = SOLL.waffen[w].reich; gib(T, w, 3); T.X.waehle(w); const m = frei_auf(T, R); let r = T.X.werfe(); if (!r || !r.ok || r.ziel !== m.nr) f.push(w + ': auf genau ' + R + ' m kein Ziel ' + JSON.stringify(r));
    schritte(T, takt_r(w)); if (ran(T, m, R + 0.05) === null) { f.push('Fall leer: ' + w + ' auf ' + (R + 0.05)); continue; } if (st(T, m) && st(T, m).lage === 'tot') continue;
    r = T.X.werfe(); if (!r || !r.ok || r.ziel) f.push(w + ': auf ' + (R + 0.05) + ' m Ziel ' + JSON.stringify(r)); }
  // Kegel 10° beidseitig genau, 10,5° nicht
  for (const [g, soll] of [[SOLL.kegel, true], [-SOLL.kegel, true], [SOLL.kegel + 0.5, false], [-SOLL.kegel - 0.5, false]]) { const T = welt(); gib(T, 'flasche'); T.X.waehle('flasche'); const m = frei_auf(T, 5, { grad: g }); const r = T.X.werfe(); if (!!(r && r.ziel === m.nr) !== soll) f.push('Kegel ' + g + '°: ' + JSON.stringify(r)); }
  // ohne Ziel: genau 10 m in Blickrichtung (Welt genau); vor einer Wand: bis vor die Wand
  (() => { const T = welt({ genau: true }); gib(T, 'granate', 2); T.X.waehle('granate'); const a = frei_blick(T, SOLL.ohne_ziel + 1), s = sp(T); const r = T.X.werfe();
    if (!r || !r.ok || r.ziel !== null || !gleich(r.x, s.x + SOLL.ohne_ziel * Math.cos(a)) || !gleich(r.y, s.y + SOLL.ohne_ziel * Math.sin(a)) || !gleich(r.d, SOLL.ohne_ziel)) f.push('ohne Ziel: ' + JSON.stringify(r)); })();
  (() => { const T = welt({ genau: true }); gib(T, 'granate', 2); T.X.waehle('granate'); let fall = null;
    for (const g of T.F.gehwege) { if (fall || Math.hypot(g.x - 1100, g.y - 1700) > 400) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 16 && !fall; k++) { const a = k * Math.PI / 8, E = { x: p.x + 9 * Math.cos(a), y: p.y + 9 * Math.sin(a) }; if (!T.N.frei(p.x, p.y, E.x, E.y) && T.N.frei(p.x, p.y, p.x + 2 * Math.cos(a), p.y + 2 * Math.sin(a))) fall = { p, a }; } }
    if (!fall) { f.push('Fall leer: keine Wand vor 10 m'); return; } const s = sp(T); s.x = fall.p.x; s.y = fall.p.y; s.blick = fall.a; const r = T.X.werfe();
    if (!r || !r.ok || !(r.d < SOLL.ohne_ziel - 0.4) || !T.N.frei(s.x, s.y, r.x, r.y) || T.N.frei(s.x, s.y, r.x + 0.6 * Math.cos(fall.a), r.y + 0.6 * Math.sin(fall.a))) f.push('vor der Wand: ' + JSON.stringify(r)); })();
  // Ziel hinter einer Wand: kein Ziel
  (() => { const T = welt(); gib(T, 'flasche'); T.X.waehle('flasche'); let fall = null;
    for (const g of T.F.gehwege) { if (fall || g.l < 20 || Math.hypot(g.x - 1100, g.y - 1700) > 500) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 16 && !fall; k++) { const w = k * Math.PI / 8; if (!T.N.frei(p.x + 5 * Math.cos(w), p.y + 5 * Math.sin(w), p.x, p.y)) fall = { g, w, p }; } }
    if (!fall) { f.push('Fall leer: keine Wand'); return; } const m = stell(T, { kante: fall.g.i }), s = sp(T); s.x = fall.p.x + 5 * Math.cos(fall.w); s.y = fall.p.y + 5 * Math.sin(fall.w); s.blick = fall.w + Math.PI;
    const r = T.X.werfe(); if (!r || !r.ok || r.ziel === m.nr) f.push('Ziel durch die Wand: ' + JSON.stringify(r)); })();
  // Takt je Waffe auf die Runde
  for (const w of WN) { const T = welt(); gib(T, w, 3); T.X.waehle(w); sp(T).x += 300; const r0 = T.X.werfe(); if (!r0 || !r0.ok) { f.push(w + ': erster Wurf ' + JSON.stringify(r0)); continue; }
    schritte(T, takt_r(w) - 1); const r = T.X.werfe(); if (!r || r.ok !== false || r.grund !== 'takt' || T.X.stueck(w) !== 2) f.push(w + ': eine Runde vor dem Takt ' + JSON.stringify(r)); schritte(T, 1);
    const r2 = T.X.werfe(); if (!r2 || !r2.ok || T.X.stueck(w) !== 1) f.push(w + ': nach genau ' + takt_r(w) + ' Runden ' + JSON.stringify(r2)); }
  // Sperren: Krankenhaus, Gewahrsam, drinnen, Fahrgast, Auto, liegt – Wurf und Kauf abgelehnt, nichts geändert
  for (const [name, an, grund] of [['krankenhaus', T => T.L.schaden(100, 'entwickler'), 'krankenhaus'], ['gewahrsam', T => { T.Q.gewahrsam = { bis: 1e12 }; }, 'gewahrsam'], ['drin', T => { T.Q.drin = { art: 'test' }; }, 'drin'],
    ['fahrgast', T => { T.fahrgast.fahrt = { test: 1 }; }, 'fahrgast'], ['im_auto', T => { T.auto = { id: 'A1' }; }, 'im_auto'], ['liegt', T => { T.L.sturz(12); }, 'liegt']]) {
    const T = welt(); geld(T, 500000); an(T); gib(T, 'granate', 2); T.X.waehle('granate'); am(T, 'L127', 1); zeit(T, 0, 12);
    const s0 = T.W.pruefsumme(), e0 = T.ev.length, b0 = JSON.stringify(bar(T)), r = T.X.werfe(), k = T.X.kaufe('flasche');
    if (!r || r.ok !== false || r.grund !== grund) f.push(name + ': Wurf ' + JSON.stringify(r)); if (!k || k.ok !== false || k.grund !== grund) f.push(name + ': Kauf ' + JSON.stringify(k));
    if (T.X.stueck('granate') !== 2 || T.ev.length !== e0 || JSON.stringify(bar(T)) !== b0 || T.W.pruefsumme() !== s0) f.push(name + ': abgelehnt ändert etwas'); }
  pruef(PRUEF[2], f, 'Reichweite je Wurfwaffe genau und 5 cm darüber; Kegel 10° beidseitig, 10,5° nicht; ohne Ziel genau 10 m; vor der Wand; kein Ziel durch die Wand; Takt auf die Runde; 6 Sperren für Wurf und Kauf ohne Spur');
})(); });

// ---------- W4 Flug und Pfandflasche ----------
versuch(3, () => { (() => {
  const f = [], F = SOLL.waffen.flasche;
  // Treffer genau beim Aufschlag nach Weite ÷ 15 s, 15 Punkte als Schlag, nicht vorher
  (() => { const T = welt({ genau: true }); gib(T, 'flasche', 2); T.X.waehle('flasche'); const m = stell(T, { halt: true }), q = T.F.lage(m); const P = { x: q.x, y: q.y };
    const r = lande(T, 'flasche', P); const n = flug_r(r.d); schritte(T, n - 1); if (leben(T, m) !== 100) f.push('Treffer vor dem Aufschlag (Runde ' + (n - 1) + ')'); schritte(T, 1);
    if (leben(T, m) !== 100 - F.treffer) f.push('beim Aufschlag Leben ' + leben(T, m) + ' statt ' + (100 - F.treffer) + ' (Runde ' + n + ', Weite ' + r.d + ')'); schritte(T, 1);
    const e = evs(T, 'nahkampf_treffer'); if (e.length !== 1 || e[0].daten.waffe !== 'flasche' || e[0].daten.schaden !== F.treffer) f.push('Ereignis Treffer: ' + JSON.stringify(e.map(x => x.daten)));
    if (evs(T, 'schuss_treffer').length) f.push('Flasche trifft als Schuss'); })();
  // Trefferradius 1 m genau, 1,05 m nicht (Welt genau: Wurf ohne Ziel auf einen Punkt neben dem Läufer)
  for (const [d, soll] of [[SOLL.treffer_m, true], [SOLL.treffer_m + 0.05, false]]) { const T = welt({ genau: true }); gib(T, 'flasche'); const m = stell(T, { halt: true }), q = T.F.lage(m), P = punkt(T, q, d);
    if (!P) { f.push('Fall leer: kein Punkt ' + d + ' m'); continue; } const r = lande(T, 'flasche', P, [P.w, P.w + Math.PI]); schritte(T, flug_r(r.d) + 1); if ((leben(T, m) < 100) !== soll) f.push('Flasche ' + d + ' m neben dem Läufer: Leben ' + leben(T, m)); }
  // ausgewichen: der Läufer ist beim Aufschlag 1,05 m weiter (kein Treffer), 0,95 m weiter (Treffer)
  for (const [d, soll] of [[1.05, false], [0.95, true]]) { const T = welt(); gib(T, 'flasche'); T.X.waehle('flasche'); const m = frei_auf(T, 6, { lang: 30, v: 0 }); T.X.R = Object.assign({}, T.X.R, { streu: 0 });
    const r = T.X.werfe(); if (!r || r.ziel !== m.nr) { f.push('Fall leer: kein Ziel ' + JSON.stringify(r)); continue; } const q0 = T.F.lage(m); m.s += d; const q1 = T.F.lage(m); halte(T, m);
    if (!gleich(Math.hypot(q1.x - q0.x, q1.y - q0.y), d, 0.01)) { f.push('Fall leer: Läufer nicht ' + d + ' m versetzt'); continue; } schritte(T, flug_r(r.d) + 1); if ((leben(T, m) < 100) !== soll) f.push('ausgewichen um ' + d + ' m: Leben ' + leben(T, m)); }
  // am Liegenden nichts; der stehende Zweite in Reichweite wird getroffen
  (() => { const T = welt({ genau: true }); gib(T, 'flasche', 2); const a = stell(T, { halt: true }); T.K.verletze(a, 100, { art: 'schlag' }); if (!st(T, a) || st(T, a).lage !== 'umgehauen') { f.push('Fall leer: nicht umgehauen'); return; }
    const qa = T.F.lage(a), r = lande(T, 'flasche', { x: qa.x, y: qa.y }), z0 = T.K.z.treffer; schritte(T, flug_r(r.d) + 1); if (T.K.z.treffer !== z0 || st(T, a).lage !== 'umgehauen') f.push('Flasche trifft den Liegenden'); })();
  // umgestoßen am Boden (Lage „boden“): die Flasche trifft nur Stehende (Fassung 2)
  (() => { const T = welt({ genau: true }); gib(T, 'flasche'); const a = stell(T, { halt: true }); T.K.verletze(a, 1, { art: 'schlag' }); const S = T.K.k.get(a.nr); S.lage = 'boden'; S.bis = T.K.echt + 30; const qa = T.F.lage(a), z0 = T.K.z.treffer;
    const r = lande(T, 'flasche', { x: qa.x, y: qa.y }); schritte(T, flug_r(r.d) + 1); if (T.K.z.treffer !== z0) f.push('Flasche trifft den Umgestoßenen'); })();
  // zwei in Reichweite: der Nähere wird getroffen, nicht beide; liegt der Nähere, der stehende Zweite (0,8 m)
  for (const liegt of [false, true]) { const T = welt({ genau: true }); gib(T, 'flasche'); const b = stell(T, { halt: true }), a = stell(T, { halt: true, kante: b.e, s: b.s - 0.8 }), qa = T.F.lage(a), qb = T.F.lage(b);
    if (!gleich(Math.hypot(qb.x - qa.x, qb.y - qa.y), 0.8, 0.01)) { f.push('Fall leer: b nicht 0,8 m'); continue; } if (liegt) T.K.verletze(a, 100, { art: 'schlag' });
    const kw = Math.atan2(qb.y - qa.y, qb.x - qa.x), r = lande(T, 'flasche', { x: qa.x, y: qa.y }, [kw, kw + Math.PI]); schritte(T, flug_r(r.d) + 1);
    const la = leben(T, a), lb = leben(T, b); if (liegt ? lb !== 100 - F.treffer : (la !== 100 - F.treffer || lb !== 100)) f.push('zwei in Reichweite (a liegt: ' + liegt + '): a ' + la + ', b ' + lb); }
  // wer sich nach der Flasche wehrt, schlägt nur aus der Nähe zurück: aus 10 m verliert der Spieler nichts
  (() => { const T = welt({ genau: true }); gib(T, 'flasche'); const m = stell(T, { halt: true, angst: 0, jaehzorn: 100 }), q = T.F.lage(m), r = lande(T, 'flasche', { x: q.x, y: q.y }); schritte(T, flug_r(r.d) + rd(5));
    if (!st(T, m) || st(T, m).haltung !== 'wehrt') { f.push('Fall leer: wehrt sich nicht ' + JSON.stringify(st(T, m))); return; } if (T.L.leben !== 100) f.push('Gegenschlag aus 10 m: Leben ' + T.L.leben); })();
  // Streuung: bis 5 % der Weite, und sie streut wirklich (Welt mit Kegel, ohne Ziel)
  (() => { const T = welt(); gib(T, 'flasche', 6); T.X.waehle('flasche'); frei_blick(T, SOLL.ohne_ziel + 1); const s = sp(T); let max = 0, sum = 0, n = 0;
    for (let k = 0; k < 60; k++) { if (!T.X.stueck('flasche')) gib(T, 'flasche', 6); T.X.waehle('flasche'); const r = T.X.werfe(); if (!r || !r.ok) { f.push('Streuung Wurf ' + JSON.stringify(r)); break; }
      const P = { x: s.x + SOLL.ohne_ziel * Math.cos(s.blick), y: s.y + SOLL.ohne_ziel * Math.sin(s.blick) }, o = Math.hypot(r.x - P.x, r.y - P.y); max = Math.max(max, o); sum += o; n++; schritte(T, takt_r('flasche')); }
    if (max > SOLL.streu * SOLL.ohne_ziel + 1e-6) f.push('Streuung ' + max.toFixed(3) + ' m über ' + SOLL.streu * SOLL.ohne_ziel + ' m'); if (!(sum / n > 0.1) || !(max > 0.35)) f.push('Streuung zu klein: Mittel ' + (sum / n).toFixed(3) + ', größte ' + max.toFixed(3));
    MESS.push('Streuung auf 10 m: Mittel ' + (sum / n).toFixed(2) + ' m, größte ' + max.toFixed(2) + ' m'); })();
  // keine Wirkung auf den Spieler
  (() => { const T = welt({ genau: true }); gib(T, 'flasche'); const P = platz(T); const r = lande(T, 'flasche', P); const s = sp(T); s.x = P.x; s.y = P.y; schritte(T, flug_r(r.d) + 1); if (T.L.leben !== 100) f.push('Flasche trifft den Spieler: ' + T.L.leben); })();
  pruef(PRUEF[3], f, 'Treffer genau in der Runde des Aufschlags (Weite ÷ 15 s), 15 Punkte als Schlag; Radius 1 m genau, 1,05 m nicht; ausgewichen 1,05 m nein, 0,95 m ja; nicht am Liegenden; Streuung bis 5 %; Spieler unberührt');
})(); });

// ---------- W5 Molli ----------
versuch(4, () => { (() => {
  const f = [], M = SOLL.waffen.molli, ticks_ges = (M.feuer_s + M.koerper_s) / M.brand_s;
  // direkt 25 beim Aufschlag; im Feuer jede Sekunde 10, wer Feuer fängt, brennt 3 s weiter (Fassung 2): festgehalten in 1,5 m (kein direkter Treffer) 11 Takte – nach 10 tot
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const b = stell(T, { halt: true }), qb = T.F.lage(b), a = stell(T, { halt: true, kante: b.e, s: b.s - 1.5 }), qa = T.F.lage(a), P = { x: qa.x, y: qa.y };
    if (!gleich(Math.hypot(qb.x - P.x, qb.y - P.y), 1.5, 0.01)) { f.push('Fall leer: b nicht 1,5 m'); return; }
    const kw = Math.atan2(qb.y - qa.y, qb.x - qa.x), r = lande(T, 'molli', P, [kw, kw + Math.PI]), n = flug_r(r.d); schritte(T, n - 1); if (leben(T, a) !== 100) f.push('direkt vor dem Aufschlag');
    schritte(T, 1); if (leben(T, a) !== 100 - M.treffer || leben(T, b) !== 100) f.push('Aufschlag: a ' + leben(T, a) + ', b ' + leben(T, b));
    const z = []; for (let k = 1; k <= ticks_ges + 2; k++) { schritte(T, rd(M.brand_s) - 1); const v = leben(T, b); schritte(T, 1); z.push([v, leben(T, b)]); }
    for (let k = 1; k <= ticks_ges + 2; k++) { const soll0 = Math.max(0, 100 - M.brand * Math.min(k - 1, ticks_ges)), soll1 = Math.max(0, 100 - M.brand * Math.min(k, ticks_ges)); if (z[k - 1][0] !== soll0 || z[k - 1][1] !== soll1) f.push('Sekunde ' + k + ': ' + z[k - 1] + ' statt ' + [soll0, soll1]); }
    if (!st(T, b) || st(T, b).lage !== 'tot') f.push('b nach ' + ticks_ges + ' Takten nicht tot'); if (!st(T, a) || st(T, a).lage !== 'tot') f.push('a in der Mitte lebt: ' + leben(T, a));
    if (T.X.feuer.length || T.X.brennt.size) f.push('Feuer nach dem Ende noch in der Liste: ' + T.X.feuer.length + '/' + T.X.brennt.size); })();
  // direkt getroffen und sofort weg aus dem Feuer: 25, dann brennt er 3 s weiter (3 × 10), danach nichts
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const a = stell(T, { lang: 40, halt: true, angst: 0, jaehzorn: 100 }), qa = T.F.lage(a), r = lande(T, 'molli', { x: qa.x, y: qa.y }); schritte(T, flug_r(r.d)); versetze(T, a, 12);
    const q1 = T.F.lage(a); if (!(Math.hypot(q1.x - qa.x, q1.y - qa.y) > M.feuer_m + 5)) { f.push('Fall leer: nicht weit genug weg'); return; } schritte(T, rd(M.koerper_s) - 1); const v = leben(T, a); schritte(T, 1); const v1 = leben(T, a); schritte(T, rd(4));
    const soll = 100 - M.treffer - M.brand * M.koerper_s / M.brand_s; if (v !== soll + M.brand || v1 !== soll || leben(T, a) !== soll) f.push('direkt, dann weg: ' + [v, v1, leben(T, a)] + ' statt ' + [soll + M.brand, soll, soll]);
    const e = T.ev.filter(x => x.art === 'schuss_treffer' && x.daten.waffe === 'molli' && x.daten.schaden === M.treffer); if (!e.length || st(T, a).haltung !== 'flieht' || T.ev.some(x => x.art === 'nahkampf_treffer' && x.daten.waffe === 'molli')) f.push('direkter Treffer nicht als Schuss: ' + e.length + ' ' + JSON.stringify(st(T, a))); })();
  // Radius 2,5 m genau, 2,55 m nicht – am Spieler: eine Sekunde im Feuer, dann weg: 10, dann 3 s weiter brennen (30) = 60
  for (const [d, soll] of [[M.feuer_m, 100 - M.brand * (1 + M.koerper_s / M.brand_s)], [M.feuer_m + 0.05, 100]]) { const T = welt({ genau: true }); gib(T, 'molli'); const P = platz(T), r = lande(T, 'molli', P);
    const Q = punkt(T, P, d); if (!Q) { f.push('Fall leer: Punkt'); continue; } const s = sp(T), s0 = { x: s.x, y: s.y }; s.x = Q.x; s.y = Q.y; schritte(T, flug_r(r.d) + rd(M.brand_s)); s.x = s0.x; s.y = s0.y; schritte(T, rd(M.feuer_s) + 5);
    if (T.L.leben !== soll) f.push('Spieler ' + d + ' m vom Feuer, eine Sekunde: Leben ' + T.L.leben + ' statt ' + soll); if (T.X.sp_brennt) f.push('Spieler brennt nach dem Ende weiter'); }
  // das Feuer am Boden ist genau nach 8 s aus (eine Runde vorher noch da); 3,5 s im Feuer, dann weg: das Weiterbrennen zählt ab dem letzten Feuer-Takt (1 + 2 + 3 = 6 Takte, Leben 40)
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const P = platz(T), r = lande(T, 'molli', P); schritte(T, flug_r(r.d) + rd(M.feuer_s) - 1); const vor = T.X.feuer.length; schritte(T, 1); if (vor !== 1 || T.X.feuer.length !== 0) f.push('Feuer-Ende: ' + vor + ' → ' + T.X.feuer.length); })();
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const P = platz(T), r = lande(T, 'molli', P), Q = punkt(T, P, 1.5), s = sp(T), s0 = { x: s.x, y: s.y }; if (!Q) { f.push('Fall leer'); return; } s.x = Q.x; s.y = Q.y;
    schritte(T, flug_r(r.d) + rd(3.5)); s.x = s0.x; s.y = s0.y; schritte(T, rd(8)); const soll = 100 - M.brand * (3 + M.koerper_s / M.brand_s); if (T.L.leben !== soll) f.push('3,5 s im Feuer: Leben ' + T.L.leben + ' statt ' + soll); })();
  // der Spieler am Aufschlag: kein direkter Treffer (nur Feuer), im Auto brennt er nicht weiter
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const P = platz(T), r = lande(T, 'molli', P), s = sp(T); s.x = P.x; s.y = P.y; schritte(T, flug_r(r.d)); if (T.L.leben !== 100) f.push('Spieler am Aufschlag direkt getroffen: ' + T.L.leben);
    schritte(T, rd(M.brand_s)); const v = T.L.leben; T.auto = { id: 'A1' }; schritte(T, rd(5)); if (v !== 100 - M.brand || T.L.leben !== v || T.X.sp_brennt) f.push('im Auto brennt er weiter: ' + v + ' → ' + T.L.leben); })();
  // Radius 2,5 m genau, 2,55 m nicht – an einem festgehaltenen Läufer (2,5 m: tot nach 10 Takten; 2,55 m: nichts)
  for (const [d, tot] of [[M.feuer_m, true], [M.feuer_m + 0.05, false]]) { const T = welt({ genau: true }); gib(T, 'molli'); const m = stell(T, { halt: true }), q = T.F.lage(m), P = punkt(T, q, d);
    if (!P) { f.push('Fall leer: Punkt ' + d); continue; } const r = lande(T, 'molli', P, [P.w, P.w + Math.PI]); schritte(T, flug_r(r.d) + rd(M.feuer_s + M.koerper_s) + 5); if (!!(st(T, m) && st(T, m).lage === 'tot') !== tot || (!tot && leben(T, m) !== 100)) f.push('Läufer ' + d + ' m vom Feuer: ' + JSON.stringify(st(T, m))); }
  // nur der Nächste bis 1 m wird direkt getroffen; 1,0 m ja, 1,05 m nicht (einzeln)
  for (const [d, soll] of [[SOLL.treffer_m, 100 - M.treffer], [SOLL.treffer_m + 0.05, 100]]) { const T = welt({ genau: true }); gib(T, 'molli'); const m = stell(T, { halt: true }), q = T.F.lage(m), P = punkt(T, q, d);
    if (!P) { f.push('Fall leer'); continue; } const r = lande(T, 'molli', P, [P.w, P.w + Math.PI]); schritte(T, flug_r(r.d)); if (leben(T, m) !== soll) f.push('direkt ' + d + ' m: ' + leben(T, m) + ' statt ' + soll); }
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const b = stell(T, { halt: true }), a = stell(T, { halt: true, kante: b.e, s: b.s + 0.8 }), qa = T.F.lage(a), qb = T.F.lage(b), kw = Math.atan2(qb.y - qa.y, qb.x - qa.x);
    const r = lande(T, 'molli', { x: qa.x, y: qa.y }, [kw, kw + Math.PI]); schritte(T, flug_r(r.d)); if (leben(T, a) !== 100 - M.treffer || leben(T, b) !== 100) f.push('zwei bis 1 m: a ' + leben(T, a) + ', b ' + leben(T, b)); })();
  // Liegende sterben im Feuer; durch eine Wand kein Brand
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); const a = stell(T, { halt: true }); T.K.verletze(a, 100, { art: 'schlag' }); const qa = T.F.lage(a), P = punkt(T, qa, 2); if (!P) { f.push('Fall leer'); return; }
    const r = lande(T, 'molli', P, [P.w, P.w + Math.PI]); schritte(T, flug_r(r.d) + rd(M.brand_s) + 1); if (!st(T, a) || st(T, a).lage !== 'tot') f.push('Liegender im Feuer nicht tot: ' + JSON.stringify(st(T, a))); })();
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); let fall = null;
    for (const g of T.F.gehwege) { if (fall || g.l < 10 || Math.hypot(g.x - 1100, g.y - 1700) > 600) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 16 && !fall; k++) { const w = k * Math.PI / 8, P = { x: p.x + 2 * Math.cos(w), y: p.y + 2 * Math.sin(w) }; if (!T.N.frei(P.x, P.y, p.x, p.y)) { for (let j = 0; j < 32; j++) { const a = j * Math.PI / 16, s = { x: P.x - 10 * Math.cos(a), y: P.y - 10 * Math.sin(a) }; if (T.N.frei(s.x, s.y, P.x, P.y)) { fall = { g, P }; break; } } } } }
    if (!fall) { f.push('Fall leer: kein Feuer hinter einer Wand'); return; } const m = stell(T, { kante: fall.g.i, halt: true }); const r = lande(T, 'molli', fall.P); schritte(T, flug_r(r.d) + rd(M.feuer_s) + 2); if (leben(T, m) !== 100) f.push('Brand durch die Wand: ' + leben(T, m)); })();
  pruef(PRUEF[4], f, 'direkt 25 bis 1 m (nur der Nächste, 1,05 m nicht); im Feuer je Sekunde 10, Feuer fangen und 3 s weiterbrennen (11 Takte, nach 10 tot); direkt getroffen und weg: 25 + 30; Spieler eine Sekunde im Feuer: 60, 2,55 m nichts; am Aufschlag kein direkter Treffer, im Auto aus; Läufer 2,5 m tot, 2,55 m nichts; Liegende sterben; kein Brand durch die Wand');
})(); });

// ---------- W6 Granate ----------
versuch(5, () => { (() => {
  const f = [], G = SOLL.waffen.granate;
  // Schaden nach Abstand (festgehaltener Läufer): genau an den Grenzen und dazwischen; Zünder 3 s ab dem Wurf
  for (const d of [2, G.voll, G.voll + 0.05, 5.5, 7.95, G.aus]) { const T = welt({ genau: true }); gib(T, 'granate'); const m = stell(T, { halt: true }), q = T.F.lage(m), P = punkt(T, q, d); if (!P) { f.push('Fall leer: ' + d); continue; }
    lande(T, 'granate', P, [P.w, P.w + Math.PI]); schritte(T, rd(G.zuender) - 1); if (leben(T, m) !== 100) f.push(d + ' m: Schaden vor dem Zünden'); schritte(T, 1);
    const soll = granat_soll(d), ist = 100 - leben(T, m); if (ist !== soll) f.push(d + ' m: Schaden ' + ist + ' statt ' + soll); if (soll >= 100 && (!st(T, m) || st(T, m).lage !== 'tot')) f.push(d + ' m: nicht tot');
    schritte(T, 60); if (100 - leben(T, m) !== soll) f.push(d + ' m: zweiter Schaden'); if (T.X.flug.length) f.push(d + ' m: Granate noch in der Liste'); }
  // Spieler 4 m: 80 Punkte; hinter einer Wand nichts
  (() => { const T = welt({ genau: true }); gib(T, 'granate'); const P = platz(T); lande(T, 'granate', P); const Q = punkt(T, P, 4); const s = sp(T); s.x = Q.x; s.y = Q.y; schritte(T, rd(G.zuender) + 1);
    if (T.L.leben !== 100 - granat_soll(4)) f.push('Spieler 4 m: Leben ' + T.L.leben + ' statt ' + (100 - granat_soll(4))); })();
  (() => { const T = welt({ genau: true }); gib(T, 'granate'); let fall = null;
    for (const g of T.F.gehwege) { if (fall || g.l < 10 || Math.hypot(g.x - 1100, g.y - 1700) > 600) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 16 && !fall; k++) { const w = k * Math.PI / 8, P = { x: p.x + 4 * Math.cos(w), y: p.y + 4 * Math.sin(w) }; if (!T.N.frei(P.x, P.y, p.x, p.y)) { for (let j = 0; j < 32; j++) { const a = j * Math.PI / 16, s = { x: P.x - 10 * Math.cos(a), y: P.y - 10 * Math.sin(a) }; if (T.N.frei(s.x, s.y, P.x, P.y)) { fall = { g, P }; break; } } } } }
    if (!fall) { f.push('Fall leer: keine Granate hinter einer Wand'); return; } const m = stell(T, { kante: fall.g.i, halt: true }); lande(T, 'granate', fall.P); const q = T.F.lage(m), s = sp(T); s.x = q.x; s.y = q.y; schritte(T, rd(G.zuender) + 2);
    if (leben(T, m) !== 100) f.push('Explosion durch die Wand: ' + leben(T, m)); if (T.L.leben !== 100) f.push('Explosion trifft den Spieler durch die Wand: ' + T.L.leben); })();
  (() => { const T = welt({ genau: true }); gib(T, 'granate'); const P = platz(T); lande(T, 'granate', P); const Q = punkt(T, P, 4); const s = sp(T); s.x = Q.x; s.y = Q.y; T.auto = { id: 'A1' }; schritte(T, rd(G.zuender) + 1); if (T.L.leben !== 100) f.push('Spieler im Auto: Leben ' + T.L.leben); })();
  // Liegende sterben; mehrere Opfer zugleich; Zünder läuft auch nach Festnahme
  (() => { const T = welt({ genau: true }); gib(T, 'granate'); const a = stell(T, { halt: true }); T.K.verletze(a, 100, { art: 'schlag' }); const b = stell(T, { halt: true, kante: a.e, s: a.s + 2 }); const qa = T.F.lage(a), P = punkt(T, qa, 1);
    const kw = Math.atan2(T.F.lage(b).y - qa.y, T.F.lage(b).x - qa.x); lande(T, 'granate', P, [P.w, P.w + Math.PI, kw, kw + Math.PI]); T.Q.festnahme(); schritte(T, rd(G.zuender) + 1); if (!st(T, a) || st(T, a).lage !== 'tot') f.push('Liegender nicht tot'); if (leben(T, b) >= 100) f.push('zweites Opfer unverletzt'); if (T.X.z.explosionen !== 1) f.push('Explosionen ' + T.X.z.explosionen); })();
  pruef(PRUEF[5], f, 'Zünder genau 3 s; Schaden 2 / 3 / 3,05 / 5,5 / 7,95 / 8 m nach der Tabelle, genau einmal; Spieler 4 m: 80; nicht durch die Wand; Liegende sterben; mehrere Opfer; Zünder läuft nach der Festnahme');
})(); });

// ---------- W7 Ereignisse ----------
versuch(6, () => { (() => {
  const f = [];
  (() => { const T = welt({ genau: true, reaktion: true }); gib(T, 'granate'); gib(T, 'molli'); const P = platz(T); schritte(T, 1); const e0 = T.ev.length; const r = lande(T, 'granate', P), s = sp(T);
    schritte(T, 1); const w = evs(T, 'wurf', e0); if (w.length !== 1 || w[0].von !== 'spieler' || !gleich(w[0].x, s.x) || w[0].daten.waffe !== 'granate' || !gleich(w[0].daten.x, P.x) || !gleich(w[0].daten.y, P.y) || w[0].daten.ziel !== 0 || w[0].reichweite !== SOLL.ereignis.wurf || w[0].dauer !== SOLL.ereignis.dauer) f.push('wurf: ' + JSON.stringify(w));
    schritte(T, rd(3)); const e1 = T.ev.length; schritte(T, 1);
    const sx = evs(T, 'schuss', e0), ex = evs(T, 'explosion', e0); if (sx.length !== 1 || !gleich(sx[0].x, P.x) || !gleich(sx[0].y, P.y) || sx[0].daten.waffe !== 'granate' || sx[0].daten.ziel !== 0 || sx[0].daten.getroffen !== false || sx[0].reichweite !== SOLL.ereignis.schuss || sx[0].dauer !== SOLL.ereignis.dauer) f.push('schuss bei der Explosion: ' + JSON.stringify(sx));
    if (ex.length !== 1 || !gleich(ex[0].x, P.x) || ex[0].reichweite !== SOLL.ereignis.explosion || ex[0].daten.waffe !== 'granate' || ex[0].daten.getroffen !== 0) f.push('explosion: ' + JSON.stringify(ex));
    schritte(T, 2); if (evs(T, 'schuesse', e1).length !== 1) f.push('keine Tat „Schüsse“ nach der Explosion: ' + evs(T, 'schuesse', e1).length);
    const e2 = T.ev.length; schritte(T, 40); lande(T, 'molli', P); schritte(T, flug_r(10) + 2); const fe = evs(T, 'feuer', e2), s2 = evs(T, 'schuss', e2);
    if (fe.length !== 1 || !gleich(fe[0].x, P.x) || fe[0].reichweite !== SOLL.ereignis.feuer || s2.length !== 1 || s2[0].daten.waffe !== 'molli') f.push('feuer/schuss Molli: ' + JSON.stringify([fe, s2])); })();
  // Flasche ohne Treffer: nur wurf; abgelehnt: nichts
  (() => { const T = welt(); gib(T, 'flasche', 2); T.X.waehle('flasche'); sp(T).x += 300; schritte(T, 1); const e0 = T.ev.length; T.X.werfe(); schritte(T, 40); const a = T.ev.slice(e0).map(e => e.art).filter(a => !['spieler_verletzt'].includes(a));
    if (a.filter(x => x === 'wurf').length !== 1 || a.some(x => ['schuss', 'explosion', 'feuer', 'nahkampf_treffer'].includes(x))) f.push('Flasche ins Leere: ' + a.join(','));
    const e1 = T.ev.length; T.X.waehle('faust'); const ra = T.X.werfe(), rb = T.X.kaufe('flasche'); if (ra.ok !== false || ra.grund !== 'keine_wurfwaffe' || rb.ok !== false) f.push('abgelehnt: ' + JSON.stringify([ra, rb])); schritte(T, 2); if (T.ev.slice(e1).some(e => ['wurf', 'waffe_gekauft'].includes(e.art))) f.push('abgelehnt meldet'); })();
  pruef(PRUEF[6], f, 'wurf am Spieler mit Ziel und Punkt; schuss und explosion am Aufschlag (150 m, 60 s); Tat „Schüsse“ in der Kampfreaktion; feuer beim Molli; Flasche ins Leere nur wurf; abgelehnt meldet nichts');
})(); });

// ---------- W8 Kauf ----------
versuch(7, () => { (() => {
  const f = [];
  // Läden: Späti und Getränke mit Tür aus den Daten (Flasche), Waffenhändler (Molli, Granate) – eigene Liste des Tests aus wirtschaft.json und npc-daten.json
  const soll = WI0.laeden.filter(l => SOLL.laeden.flasche.includes(l['art']) && ND0.laeden[l.id] && ND0.laeden[l.id][2]).map(l => l.id).concat(SOLL.laeden.unter_der_hand).sort();
  const ist = WF0.laeden.map(l => l.id).sort(); if (ist.join() !== soll.join()) f.push('Läden ' + ist + ' statt ' + soll);
  for (const l of WF0.laeden) { const h = SOLL.laeden.unter_der_hand.includes(l.id); if (JSON.stringify(l.sortiment) !== JSON.stringify(h ? ['molli', 'granate'] : ['flasche']) || l.unter_der_hand !== h) f.push(l.id + ': ' + l.sortiment);
    const w = WI0.laeden.find(x => x.id === l.id); if (JSON.stringify(w.auf) !== JSON.stringify(l.auf)) f.push(l.id + ': Öffnungszeiten anders als wirtschaft.json'); }
  // Flasche am Späti: 1,50 DM in die Kasse; 3 m genau, 3,05 nicht; Wand
  (() => { const T = welt(); geld(T, 10000); zeit(T, 0, 12); am(T, 'L127', SOLL.laden_m); const b0 = bar(T), k0 = hat(T, 'kasse:L127'); schritte(T, 1); const e0 = T.ev.length; const r = T.X.kaufe('flasche');
    if (!r || !r.ok || T.X.stueck('flasche') !== 1 || hat(T, 'kasse:L127') - k0 !== 150 || b0.s + b0.w - bar(T).s - bar(T).w !== 150) f.push('Flasche 3 m: ' + JSON.stringify(r) + ' Kasse ' + hat(T, 'kasse:L127'));
    schritte(T, 1); const e = evs(T, 'waffe_gekauft', e0); if (e.length !== 1 || e[0].daten.waffe !== 'flasche' || e[0].daten.betrag !== 150 || e[0].daten.laden !== 'L127' || e[0].daten.grund !== 'wurf' || e[0].reichweite !== 0) f.push('Ereignis Kauf: ' + JSON.stringify(e));
    am(T, 'L127', SOLL.laden_m + 0.05); const s0 = T.W.pruefsumme(), r2 = T.X.kaufe('flasche'); if (!r2 || r2.grund !== 'kein_laden' || T.W.pruefsumme() !== s0) f.push('3,05 m: ' + JSON.stringify(r2));
    let wand = true; try { am(T, 'L127', 2, true); } catch (e) { wand = false; } if (wand) { const r3 = T.X.kaufe('flasche'); if (!r3 || r3.grund !== 'kein_laden') f.push('durch die Wand: ' + JSON.stringify(r3)); }
    am(T, 'L127', 1); const r4 = T.X.kaufe('granate'); if (!r4 || r4.grund !== 'kein_laden') f.push('Granate am Späti: ' + JSON.stringify(r4)); })();
  // Öffnungszeiten: Späti 10:00 ja, 9:59:59 nein, 23:59 ja, 0:00 nein; Getränke sonntags zu
  for (const [id, tag, h, mi, s, ok] of [['L127', 0, 10, 0, 0, true], ['L127', 0, 9, 59, 59, false], ['L127', 0, 23, 59, 0, true], ['L127', 1, 0, 0, 0, false], ['L228', 6, 12, 0, 0, false], ['L228', 5, 13, 59, 0, true], ['L228', 5, 14, 0, 0, false], ['L007', 1, 0, 59, 0, true], ['L007', 1, 1, 0, 0, false]]) {
    const T = welt(); geld(T, 100000); am(T, id, 1); zeit(T, tag, h, mi, s); const w = id === 'L007' ? 'granate' : 'flasche', r = T.X.kaufe(w); if (!!(r && r.ok) !== ok || (!ok && r.grund !== 'zu')) f.push(id + ' Tag ' + tag + ' ' + h + ':' + mi + ':' + s + ' – ' + JSON.stringify(r)); }
  // ohne Wirtschaft: dieselbe Regel mit den Zeiten der Daten
  for (const [id, tag, h, mi, s, ok] of [['L127', 0, 10, 0, 0, true], ['L127', 0, 9, 59, 59, false], ['L228', 6, 12, 0, 0, false], ['L228', 5, 13, 59, 0, true], ['L228', 5, 14, 0, 0, false], ['L007', 1, 0, 59, 0, true], ['L007', 1, 1, 0, 0, false]]) {
    const T = welt({ ohneWi: true }); geld(T, 100000); am(T, id, 1); zeit(T, tag, h, mi, s); const w = id === 'L007' ? 'granate' : 'flasche', r = T.X.kaufe(w); if (!!(r && r.ok) !== ok || (!ok && r.grund !== 'zu')) f.push('ohne Wirtschaft ' + id + ' Tag ' + tag + ' ' + h + ':' + mi + ' – ' + JSON.stringify(r)); }
  // Granate unter der Hand: 150 DM bar, schwarz zuerst, nach auswärts (keine Kasse)
  (() => { const T = welt(); T.G.vernichte('sp:bar', T.G.stand('sp:bar').s, 'entwickler'); geld(T, 20000, 5000); zeit(T, 0, 12); am(T, 'L007', 1); const k0 = hat(T, 'kasse:L007'), r = T.X.kaufe('granate'), b = bar(T);
    if (!r || !r.ok || b.w !== 0 || b.s !== 10000 || hat(T, 'kasse:L007') !== k0) f.push('Granate: ' + JSON.stringify(r) + ' bar ' + JSON.stringify(b));
    const r2 = T.X.kaufe('molli'); if (!r2 || !r2.ok || bar(T).s !== 9500) f.push('Molli 5 DM: ' + JSON.stringify(r2) + ' ' + JSON.stringify(bar(T))); })();
  // höchstens max; kein Geld; abgelehnt ändert nichts
  (() => { const T = welt(); geld(T, 100000); zeit(T, 0, 12); am(T, 'L127', 1); for (let k = 0; k < SOLL.waffen.flasche.max; k++) T.X.kaufe('flasche'); if (T.X.stueck('flasche') !== SOLL.waffen.flasche.max) f.push('nicht 6 Flaschen: ' + T.X.stueck('flasche'));
    const s0 = T.W.pruefsumme(), b0 = JSON.stringify(bar(T)), r = T.X.kaufe('flasche'); if (!r || r.grund !== 'voll' || T.W.pruefsumme() !== s0 || JSON.stringify(bar(T)) !== b0) f.push('7. Flasche: ' + JSON.stringify(r)); })();
  (() => { const T = welt(); T.G.vernichte('sp:bar', T.G.stand('sp:bar').s, 'entwickler'); geld(T, 14999); zeit(T, 0, 12); am(T, 'L008', 1); const s0 = T.W.pruefsumme(), e0 = T.ev.length, r = T.X.kaufe('granate');
    if (!r || r.grund !== 'kein_geld' || T.W.pruefsumme() !== s0 || T.ev.length !== e0 || inv(T).length) f.push('149,99 DM: ' + JSON.stringify(r)); geld(T, 1); const r2 = T.X.kaufe('granate'); if (!r2 || !r2.ok) f.push('150,00 DM: ' + JSON.stringify(r2)); })();
  pruef(PRUEF[7], f, 'zwölf Läden aus den Daten; Flasche 1,50 DM in die Kasse, 3 m genau, 3,05 nicht, Wand; 9 Öffnungsgrenzen; Granate schwarz zuerst nach auswärts, Molli 5 DM; höchstens 6 Flaschen; 149,99 DM nein, 150 DM ja');
})(); });

// ---------- W9 Gewicht ----------
versuch(8, () => { (() => {
  const f = [];
  (() => { const T = welt(), I = T.I; const g0 = I.gewicht(); gib(T, 'granate', 3); gib(T, 'molli', 2); const soll = 3 * SOLL.waffen.granate.kg + 2 * SOLL.waffen.molli.kg;
    if (!gleich(I.gewicht() - g0, soll)) f.push('Gewicht +' + (I.gewicht() - g0) + ' statt ' + soll);
    T.X.waehle('molli'); sp(T).x += 300; T.X.werfe(); if (!gleich(I.gewicht() - g0, soll - SOLL.waffen.molli.kg)) f.push('nach dem Wurf ' + (I.gewicht() - g0));
    T.Q.festnahme(); schritte(T, 1); if (!gleich(I.gewicht(), 0)) f.push('nach der Festnahme ' + I.gewicht()); })();
  // Kauf nur bis zur Grenze des Inventars (genau gleich geht, darüber nicht): Grenze 1,8 kg = zwei Mollis
  (() => { const T = welt(); geld(T, 100000); zeit(T, 0, 12); am(T, 'L007', 1); T.I.R = Object.assign({}, T.I.R, { max_kg: 1.8 }); const a = T.X.kaufe('molli'), b = T.X.kaufe('molli'), s0 = T.W.pruefsumme(), c = T.X.kaufe('granate');
    if (!a.ok || !b.ok || !c || c.grund !== 'zu_schwer' || T.W.pruefsumme() !== s0 || T.X.stueck('granate') !== 0) f.push('Grenze 1,8 kg: ' + JSON.stringify([a, b, c])); })();
  // Tempo: 30 kg Grenze, ab 10 kg langsamer – 8 Granaten und 8 Mollis (12 kg) machen langsamer
  (() => { const T = welt(); gib(T, 'granate', 8); gib(T, 'molli', 8); const k = T.I.gewicht(); const soll = 1 - 0.4 * (k - 10) / 20; if (!(k > 10) || !gleich(T.I.tempo_faktor(), soll)) f.push('Tempo bei ' + k + ' kg: ' + T.I.tempo_faktor() + ' statt ' + soll); })();
  pruef(PRUEF[8], f, 'Gewicht je Stück, nach dem Wurf weniger, nach der Festnahme 0; Kauf bis genau zur Grenze; Tempo nach dem Inventar');
})(); });

// ---------- W10 Zustände, Gleichlauf, Langlauf ----------
versuch(9, () => { (() => {
  const f = [];
  const ablauf = () => { const T = welt({ saat: 77, leute: 1.2, dichte: 0.5 }); schritte(T, 300); for (const w of WN) gib(T, w, 6);
    for (let s = 0; s < 40; s++) { const w = WN[s % 3]; if (!T.X.stueck(w)) gib(T, w, 6); T.X.waehle(w); if (s % 2) sp(T).blick = s * 0.7; else ziel_wurf(T, w); T.X.werfe(); schritte(T, 30); if (T.Q.gewahrsam || T.Q.drin) { T.Q.gewahrsam = null; T.Q.drin = null; } if (T.L.gesperrt()) { T.L.krankenhaus = null; T.L.leben = 100; } }
    return { summe: T.W.pruefsumme(), z: JSON.stringify(T.X.z) }; };
  const A = ablauf(), B = ablauf(); if (A.summe !== B.summe || A.z !== B.z) f.push('Prüfsumme nicht gleich: ' + A.summe + ' / ' + B.summe); if (!(JSON.parse(A.z).wuerfe >= 15)) f.push('Fall leer: ' + A.z);   // Fassung 2: nur Fall-leer-Grenze (zweiter Prüfer, Befund 10: 30 von 40 war vom Zufall abhängig)
  // jedes Feld im Zustand
  (() => { const T = welt({ genau: true }), X = T.X; gib(T, 'granate', 3); gib(T, 'molli', 2); X.waehle('granate'); lande(T, 'granate', platz(T)); schritte(T, 1); X.waehle('molli'); schritte(T, 30); lande(T, 'molli', platz(T)); schritte(T, 25);
    if (!X.flug.length || !X.feuer.length) { f.push('Fall leer: Flug ' + X.flug.length + ', Feuer ' + X.feuer.length); return; }
    const z0 = JSON.stringify(X.zustand()), p0 = T.W.pruefsumme(), Fl = X.flug[0], Fe = X.feuer[0];
    const felder = [['Hand', () => { const v = X.w; X.w = 'granate'; return () => X.w = v; }], ['echte Zeit', () => { X.echt += 0.1; return () => X.echt -= 0.1; }], ['Takt', () => { X.frei_ab += 0.1; return () => X.frei_ab -= 0.1; }],
      ['Stückzahl', () => { X.n.set('granate', X.n.get('granate') + 1); return () => X.n.set('granate', X.n.get('granate') - 1); }], ['Flug x', () => { Fl.x += 0.1; return () => Fl.x -= 0.1; }], ['Flug y', () => { Fl.y += 0.1; return () => Fl.y -= 0.1; }],
      ['Aufschlag', () => { Fl.bis += 0.1; return () => Fl.bis -= 0.1; }], ['Zünder', () => { Fl.zuendet += 0.1; return () => Fl.zuendet -= 0.1; }], ['Feuer x', () => { Fe.x += 0.1; return () => Fe.x -= 0.1; }], ['Feuer Ende', () => { Fe.bis += 0.1; return () => Fe.bis -= 0.1; }],
      ['Feuer Takt', () => { Fe.naechster += 0.1; return () => Fe.naechster -= 0.1; }], ['Brennende', () => { X.brennt.set(999, { bis: 5, naechster: 4 }); return () => X.brennt.delete(999); }], ['Spieler brennt', () => { const v = X.sp_brennt; X.sp_brennt = { bis: 5, naechster: 4 }; return () => X.sp_brennt = v; }], ['Zähler', () => { X.z.wuerfe++; return () => X.z.wuerfe--; }]];
    for (const [name, an] of felder) { const z = an(), z1 = JSON.stringify(X.zustand()), p1 = T.W.pruefsumme(); z(); if (z1 === z0 || p1 === p0) f.push('Zustand ohne ' + name); }
    if (JSON.stringify(X.zustand()) !== z0) f.push('Zustand nach dem Zurücksetzen anders'); })();
  // Gleichlauf: ohne Wurf sind alle übrigen Systeme gleich, solange nicht geworfen wird
  (() => { const lauf = o => { const T = welt(Object.assign({ saat: 5, leute: 1.2, dichte: 0.5 }, o)); schritte(T, 600); return JSON.stringify([T.K.zustand(), T.S.zustand(), T.I.zustand(), T.L.zustand(), T.N.zustand(), T.F.leute.length]); };
    if (lauf({}) !== lauf({ ohneWurf: true })) f.push('andere Systeme ändern sich durch den Wurf-Kern'); })();
  // Langlauf am Markt: 3 echte Minuten, alle drei Wurfwaffen reihum; Selbstprüfungen, Listen leer danach
  (() => { const T = welt({ saat: 9, leute: 1.5, dichte: 0.5 }), X = T.X; let fehler = 0; schritte(T, 300); const b0 = T.G.pruefe();
    for (let s = 0; s < 180; s++) { const w = WN[Math.floor(s / 10) % 3]; if (!X.stueck(w)) gib(T, w, 4); X.waehle(w);
      if (s % 3 === 0 && ziel_wurf(T, w)) X.werfe();
      schritte(T, 30); if (T.Q.gewahrsam || T.Q.drin) { T.Q.gewahrsam = null; T.Q.drin = null; } if (T.L.gesperrt()) { T.L.krankenhaus = null; T.L.leben = 100; }
      if (s % 10 === 0) for (const [k, v] of [...Object.entries(X.pruefe()), ...Object.entries(T.K.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 8) f.push('Langlauf Sekunde ' + s + ': ' + k + ' = ' + v); } }
    schritte(T, rd(15)); if (X.flug.length || X.feuer.length) f.push('nach dem Langlauf: Flug ' + X.flug.length + ', Feuer ' + X.feuer.length); if (fehler) f.push('Langlauf: ' + fehler + ' Fehler');
    if (X.z.wuerfe < 30 || X.z.explosionen < 3 || X.z.feuer < 3) f.push('Fall leer: ' + JSON.stringify(X.z));
    const og = T.ev.filter(e => (e.art === 'schuss_treffer' || e.art === 'nahkampf_treffer') && e.daten.waffe === 'granate').length; MESS.push('Opfer je Granate am Markt: ' + (og / Math.max(1, X.z.explosionen)).toFixed(1) + ', Kosten je Opfer ' + (SOLL.waffen.granate.preis * X.z.explosionen / Math.max(1, og)).toFixed(0) + ' DM');
    MESS.push('Langlauf 3 echte Minuten: ' + X.z.wuerfe + ' Würfe, ' + X.z.explosionen + ' Explosionen, ' + X.z.feuer + ' Feuer, ' + T.K.z.tot + ' Tote, ' + T.K.z.treffer + ' Treffer'); })();
  // Messgrößen: Würfe bis tot (Flasche, festgehalten), Opfer einer Granate am Markt
  (() => { const T = welt({ genau: true }); gib(T, 'flasche', 6); const m = stell(T, { halt: true }); let n = 0; while (n < 12 && !(st(T, m) && st(T, m).lage !== 'steht' && st(T, m).lage !== 'boden')) { if (!T.X.stueck('flasche')) gib(T, 'flasche', 6); const q = T.F.lage(m); const r = lande(T, 'flasche', { x: q.x, y: q.y }); n++; schritte(T, Math.max(flug_r(r.d) + 1, takt_r('flasche'))); }
    if (n !== Math.ceil(100 / SOLL.waffen.flasche.treffer)) f.push('Flaschen bis umgehauen: ' + n + ' statt ' + Math.ceil(100 / SOLL.waffen.flasche.treffer)); MESS.push('Flaschen bis umgehauen: ' + n); })();
  // bestehende Kerne, Motor und Hauptspieldatei unverändert
  (() => { let n = 0; for (const [c, L] of Object.entries(SOLL.unberuehrt)) { let da = true; try { cp.execSync('git cat-file -t ' + c, { cwd: ROOT, stdio: 'pipe' }); } catch (e) { da = false; }
      if (!da) { f.push('Vergleichs-Commit ' + c + ' fehlt im Klon'); continue; }
      for (const d of L) { const alt = cp.execSync('git show ' + c + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }), neu = fs.readFileSync(path.join(ROOT, d)); n++; if (crypto.createHash('sha1').update(alt).digest('hex') !== crypto.createHash('sha1').update(neu).digest('hex')) f.push(d + ' geändert seit ' + c); } }
    MESS.push(n + ' Dateien unverändert'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  // Probelauf: derselbe kurze Ablauf in Node und im Browser; zweimal gleich
  (() => { const p1 = WK.probelauf(K3, GM, NK, SK, JSON.parse(JSON.stringify(GO))), p2 = WK.probelauf(K3, GM, NK, SK, JSON.parse(JSON.stringify(GO))); if (JSON.stringify(p1) !== JSON.stringify(p2)) f.push('Probelauf nicht gleich');
    if (!(p1.wuerfe >= 3) || !(p1.explosionen >= 1) || !(p1.feuer >= 1) || !(p1.treffer >= 1)) f.push('Fall leer: Probelauf ' + JSON.stringify(p1));
    if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/wurf-probelauf.json'), JSON.stringify(p1) + '\n'); MESS.push('Probelauf ' + p1.summe); })();
  pruef(PRUEF[9], f, 'Prüfsumme zweimal gleich; 12 Felder im Zustand; übrige Systeme ohne Wurf gleich; Langlauf 3 echte Minuten (Selbstprüfungen, Listen leer); Flaschen bis umgehauen; Kerne unverändert; Probelauf');
})(); });

// ---------- W11 Befunde des zweiten Prüfers (Lauf 9; Bauzettel Abschnitt 6) – je grün gebliebener Variante und je grüner Gegenprobe ein Fall ----------
versuch(10, () => { (() => {
  const f = [];
  // v16: das Ereignis wurf nennt das Ziel; v14/v15: Molli und Granate gehen auf den Ort beim Wurf – wer danach weggeht, entgeht dem direkten Treffer bzw. dem vollen Schaden
  (() => { const T = welt({ genau: true }); gib(T, 'molli'); gib(T, 'granate'); const m = stell(T, { lang: 40, halt: true }), q = T.F.lage(m); schritte(T, 1); const e0 = T.ev.length; const r = lande(T, 'molli', { x: q.x, y: q.y }); versetze(T, m, 3);
    schritte(T, flug_r(r.d)); if (leben(T, m) !== 100) f.push('Molli folgt dem Ziel: ' + leben(T, m)); const w = evs(T, 'wurf', e0); if (!w.length || w[0].daten.ziel !== m.nr || r.ziel !== m.nr) f.push('wurf ohne Ziel: ' + JSON.stringify(w.map(x => x.daten)));
    T.halt.length = 0; })();
  (() => { const T = welt({ genau: true }); gib(T, 'granate'); const m = stell(T, { lang: 40, halt: true }), q = T.F.lage(m), r = lande(T, 'granate', { x: q.x, y: q.y }); versetze(T, m, 5.5); const q1 = T.F.lage(m);
    const d = Math.hypot(q1.x - q.x, q1.y - q.y); if (!gleich(d, 5.5, 0.01) || !T.N.frei(q.x, q.y, q1.x, q1.y)) { f.push('Fall leer: nicht 5,5 m frei versetzt'); return; } schritte(T, rd(SOLL.waffen.granate.zuender) + 1);
    if (100 - leben(T, m) !== granat_soll(d)) f.push('Granate folgt dem Ziel: Schaden ' + (100 - leben(T, m)) + ' statt ' + granat_soll(d)); })();
  // v12: Takt gilt auch nach dem Wechsel der Wurfwaffe
  (() => { const T = welt(); gib(T, 'flasche', 2); gib(T, 'granate', 2); T.X.waehle('flasche'); sp(T).x += 300; T.X.werfe(); T.X.waehle('granate'); const r = T.X.werfe(); if (!r || r.grund !== 'takt' || T.X.stueck('granate') !== 2) f.push('Takt nach Wechsel: ' + JSON.stringify(r)); })();
  // v18: Kegel auch ganz nah – ein Läufer 1,5 m hinter dem Spieler ist kein Ziel
  (() => { const T = welt(); gib(T, 'flasche'); T.X.waehle('flasche'); const m = frei_auf(T, 1.5, { grad: 180 }); const r = T.X.werfe(); if (!r || !r.ok || r.ziel === m.nr) f.push('Ziel hinter dem Spieler: ' + JSON.stringify(r)); })();
  // Gegenproben „Ziel der Fernere“, „Tote als Ziel“: zwei im Kegel – der Nähere; ist er tot, der Fernere
  (() => { const T = welt(); gib(T, 'flasche', 3); T.X.waehle('flasche'); const a = stell(T, { lang: 40, halt: true }), b = stell(T, { halt: true, kante: a.e, s: a.s + 3 }), qa = T.F.lage(a), qb = T.F.lage(b), s = sp(T);
    const ux = (qb.x - qa.x) / 3, uy = (qb.y - qa.y) / 3; s.x = qa.x - 5 * ux; s.y = qa.y - 5 * uy; s.blick = Math.atan2(uy, ux); if (!T.N.frei(s.x, s.y, qb.x, qb.y)) { f.push('Fall leer: keine freie Linie'); return; }
    let r = T.X.werfe(); if (!r || r.ziel !== a.nr) f.push('nicht der Nähere: ' + JSON.stringify(r)); schritte(T, takt_r('flasche')); T.K.verletze(a, 100, { art: 'schuss' }); if (!st(T, a) || st(T, a).lage !== 'tot') { f.push('Fall leer: a nicht tot'); return; }
    r = T.X.werfe(); if (!r || r.ziel !== b.nr) f.push('Toter als Ziel: ' + JSON.stringify(r)); })();
  // v1, v2: Streuung in alle Richtungen und nach der Weite (Ziel in 15 m: bis 0,75 m)
  (() => { const T = welt({ saat: 3 }); const m = frei_auf(T, 15, { halt: true }), s = sp(T), q = T.F.lage(m), s0 = { x: s.x, y: s.y, b: s.blick }; let max = 0; const qu = new Set();
    for (let k = 0; k < 40; k++) { if (!T.X.stueck('flasche')) gib(T, 'flasche', 6); T.X.waehle('flasche'); s.x = s0.x; s.y = s0.y; s.blick = s0.b; const S = T.K.k.get(m.nr); if (S) { S.leben = S.max; S.lage = 'steht'; }
      const r = T.X.werfe(); if (!r || !r.ok || r.ziel !== m.nr) { f.push('Streuung 15 m: ' + JSON.stringify(r)); break; } const dx = r.x - q.x, dy = r.y - q.y; max = Math.max(max, Math.hypot(dx, dy)); qu.add((dx >= 0 ? 1 : 0) + (dy >= 0 ? 2 : 0)); schritte(T, takt_r('flasche')); }
    if (max > SOLL.streu * 15 + 1e-6 || max < 0.55) f.push('Streuung auf 15 m: größte ' + max.toFixed(3) + ' m (soll bis ' + SOLL.streu * 15 + ' m, über 0,55)'); if (qu.size < 4) f.push('Streuung nur in ' + qu.size + ' Vierteln'); })();
  // v3, v7, v17: Höchstwert auch bei Granaten; Kauf beim Händler meldet; Schwarzgeld allein reicht
  (() => { const T = welt(); T.G.vernichte('sp:bar', T.G.stand('sp:bar').s, 'entwickler'); geld(T, 0, 200000); zeit(T, 0, 12); am(T, 'L008', 1); schritte(T, 1); const e0 = T.ev.length;
    for (let k = 0; k < SOLL.waffen.granate.max; k++) { const r = T.X.kaufe('granate'); if (!r || !r.ok) { f.push('Granate ' + (k + 1) + ' mit Schwarzgeld: ' + JSON.stringify(r)); break; } }
    const r9 = T.X.kaufe('granate'); if (!r9 || r9.grund !== 'voll' || T.X.stueck('granate') !== SOLL.waffen.granate.max) f.push('9. Granate: ' + JSON.stringify(r9));
    schritte(T, 1); const e = evs(T, 'waffe_gekauft', e0); if (e.length !== SOLL.waffen.granate.max || e.some(x => x.daten.laden !== 'L008' || x.daten.betrag !== 15000 || x.reichweite !== 0)) f.push('Ereignisse beim Händler: ' + e.length); })();
  // v10: Gewichtsgrenze je Art (1 Granate 0,6 kg, Grenze 1,4 kg: ein Molli 0,9 kg passt nicht mehr)
  (() => { const T = welt(); geld(T, 100000); zeit(T, 0, 12); am(T, 'L007', 1); T.I.R = Object.assign({}, T.I.R, { max_kg: 1.4 }); const a = T.X.kaufe('granate'), b = T.X.kaufe('molli'), c = T.X.kaufe('granate');
    if (!a.ok || !b || b.grund !== 'zu_schwer' || !c.ok) f.push('Grenze je Art: ' + JSON.stringify([a, b, c])); })();
  // v8, v9: Daten von feuer und schuss beim Molli mit und ohne Treffer
  (() => { const T = welt({ genau: true }); gib(T, 'molli', 2); const m = stell(T, { halt: true }), q = T.F.lage(m); schritte(T, 1); const e0 = T.ev.length, r = lande(T, 'molli', { x: q.x, y: q.y }); schritte(T, flug_r(r.d) + 1);
    const fe = evs(T, 'feuer', e0), sx = evs(T, 'schuss', e0); if (fe.length !== 1 || fe[0].daten.getroffen !== 1 || sx.length !== 1 || sx[0].daten.getroffen !== true) f.push('Molli mit Treffer: ' + JSON.stringify([fe.map(x => x.daten), sx.map(x => x.daten)]));
    const P = platz(T); schritte(T, 40); const e1 = T.ev.length; const r2 = lande(T, 'molli', P); schritte(T, flug_r(r2.d) + 1); const fe2 = evs(T, 'feuer', e1), sx2 = evs(T, 'schuss', e1);
    if (fe2.length !== 1 || fe2[0].daten.getroffen !== 0 || sx2.length !== 1 || sx2[0].daten.getroffen !== false) f.push('Molli ohne Treffer: ' + JSON.stringify([fe2.map(x => x.daten), sx2.map(x => x.daten)])); })();
  // Gegenproben „Stück ohne Inventar“, „Gewicht nach Festnahme“: schon in der Runde der Festnahme (vor dem nächsten Schritt) weg
  (() => { const T = welt(); gib(T, 'granate', 3); T.X.waehle('granate'); const g0 = T.I.gewicht(); T.Q.festnahme(); if (T.X.stueck('granate') !== 0 || T.X.hand() !== null || !gleich(T.I.gewicht(), 0) || !(g0 > 1)) f.push('direkt nach der Festnahme: Stück ' + T.X.stueck('granate') + ', Hand ' + T.X.hand() + ', Gewicht ' + T.I.gewicht()); })();
  // Gegenprobe „Wandschritt“: bis höchstens 0,5 m vor die Wand, an mehreren Wänden (Wand genau gesucht)
  (() => { const T = welt({ genau: true }); let n = 0;
    for (const g of T.F.gehwege) { if (n >= 8 || g.l < 10 || Math.hypot(g.x - 1100, g.y - 1700) > 900) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 16 && n < 8; k++) { const a = k * Math.PI / 8 + 0.07 * n, E = { x: p.x + 9 * Math.cos(a), y: p.y + 9 * Math.sin(a) }; if (T.N.frei(p.x, p.y, E.x, E.y) || !T.N.frei(p.x, p.y, p.x + 2 * Math.cos(a), p.y + 2 * Math.sin(a))) continue;
        let lo = 2, hi = 9; for (let j = 0; j < 30; j++) { const mi = (lo + hi) / 2; if (T.N.frei(p.x, p.y, p.x + mi * Math.cos(a), p.y + mi * Math.sin(a))) lo = mi; else hi = mi; }
        gib(T, 'granate'); T.X.waehle('granate'); const s = sp(T); s.x = p.x; s.y = p.y; s.blick = a; T.X.frei_ab = 0; const r = T.X.werfe(); n++;
        if (!r || !r.ok || !(lo - r.d <= 0.5 + 1e-6) || !(r.d <= lo + 1e-6)) f.push('vor der Wand in ' + lo.toFixed(2) + ' m: Wurf ' + (r && r.d)); break; } }
    if (n < 4) f.push('Fall leer: nur ' + n + ' Wände'); T.X.flug.length = 0; })();
  pruef(PRUEF[10], f, 'Ziel im Ereignis; Molli und Granate auf den Ort beim Wurf; Takt nach Wechsel; Kegel ganz nah; der Nähere, nicht der Tote; Streuung in alle Richtungen und nach der Weite; Höchstwert Granate, Ereignis beim Händler, Schwarzgeld; Grenze je Art; Daten von feuer und schuss; Festnahme in derselben Runde; bis 0,5 m vor die Wand');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-wurf-mutationen.cjs'))) {
  const MU = require('./k3-wurf-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wurf-mut-')), nur = arg('--nur');
  const liste = nur ? MU.filter(m => m[0].startsWith(nur)) : MU;
  log('Gegenproben (Mutationen, test/k3-wurf-mutationen.cjs): ' + liste.length); let rot = 0;
  const stand = path.join(ROOT, 'art/karte3/wurf-gegenproben-stand.txt');
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    const p = cp.spawn(process.execPath, [__filename, '--mutation', '--kern', fdat]); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < liste.length; i += 2) { R.push(...await Promise.all(liste.slice(i, i + 2).map(lauf))); fs.writeFileSync(stand, 'STAND ' + R.length + ' von ' + liste.length + ' · ' + new Date().toISOString() + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n'); }
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + liste.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/wurf-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === liste.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
