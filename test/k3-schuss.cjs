// THE BLOCK – Prüfung Schusswaffen und Waffenhandel (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1056-ausbau-c; Bauzettel docs/plan/bauzettel-schusswaffen-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/schuss-ausgangswert.txt). Gegenproben sind Mutationen der Kerne Schuss und Nahkampf (F65)
// in test/k3-schuss-mutationen.cjs; eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68); im Prüfmodus genügt die erste rote Prüfung.
// Sollwerte in SOLL (F66): Schaden, Takt, Reichweiten, Magazine, Preise rechnet der Test selbst, nie aus Feldern des Kerns. Jeder Fall prüft zuerst, dass er etwas enthält (F69, F80);
// Vorher-Werte als Zahl kopiert (F69); jede Welt eigene Daten (F71); Grenzen genau und beidseitig (F70, LC2); jeder Fall in einer eigenen Funktion (LC5).
// Welt wie die Probe-Spieldatei (F58): derselbe Zusammenbau (gesamt.js baue) mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf und Schuss über ihre verknuepfe().
// Aufruf: node test/k3-schuss.cjs [--ohne-gegenproben]      intern: --kern <datei> [--nahkampf <datei>] --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const K3 = lade('fundament'), GM = lade('geld'), LM = lade('leben');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/schuss.js'), NKERN = arg('--nahkampf') || path.join(ROOT, 'src/k3/nahkampf.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['S1 Waffen, Hand, Besitz', 'S2 Munition und Nachladen', 'S3 Takt', 'S4 Ziel und Sperren', 'S5 Treffer und Schaden', 'S6 Tot', 'S7 Ereignisse', 'S8 Händler', 'S9 Nahkampf und eine Hand', 'S10 Zustände, Gleichlauf, Langlauf', 'S11 Befunde des zweiten Prüfers (Lauf 4)'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  waffen: {
    pistole: { schaden: 25, takt: 0.3, reich: 30, mag: 12, lade: 1.5, pack: 50, preis: 400, pack_dm: 45 },
    revolver: { schaden: 45, takt: 0.6, reich: 30, mag: 6, lade: 2.0, pack: 50, preis: 300, pack_dm: 30 },
    mp: { schaden: 15, takt: 0.1, reich: 25, mag: 30, lade: 2.0, pack: 100, preis: 800, pack_dm: 90 },
    flinte: { schaden: 100, takt: 0.9, reich: 15, mag: 6, lade: 3.0, pack: 25, preis: 600, pack_dm: 35, nah: 5 },
    abgesaegt: { schaden: 100, takt: 0.6, reich: 8, mag: 2, lade: 2.0, pack: 25, preis: 350, pack_dm: 35, nah: 3 },
    kalasch: { schaden: 30, takt: 0.1, reich: 75, mag: 30, lade: 2.5, pack: 100, preis: 1000, pack_dm: 65 },
    sniper: { schaden: 125, takt: 1.4, reich: 100, mag: 5, lade: 3.0, pack: 20, preis: 2500, pack_dm: 50 }
  },
  nahkampf_preise: { baseball: 35, messer: 25, schlagring: 20, machete: 40 },
  schrot_rest: 0.3, kegel_grad: 10, treffer_fern: 0.5, haendler_m: 3, haendler: ['L007', 'L008', 'L145'], abholen_s: 60,
  ereignis: { schuss: { reichweite: 150, dauer: 60 }, sonst: { reichweite: 30, dauer: 60 }, kauf: { reichweite: 0 } },
  arten: ['schuss', 'schuss_treffer', 'person_tot', 'waffe_gekauft'], leben: 100, runden_je_s: 30, tag: 86400,
  // seit C4 (Auftrag 2026-11-29-1203-ausbau-c): npc.js, polizei.js, npc2.js nur mit Block AUSBAU-C (neue Tat-Arten der Kampfreaktion)
  nur_block: ['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/npc2.js', 'src/k3/polizei2.js'],   // polizei2.js: Block AUSBAU-C des Pakets C8 (Lauf 6, 29.11.)
  unberuehrt: { f9005ac: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html'],
    '13134d9': ['src/k3/leben.js'] }
};
const WN = Object.keys(SOLL.waffen), RD = SOLL.runden_je_s, rd = s => Math.round(s * RD), takt_r = w => Math.ceil(SOLL.waffen[w].takt * RD - 1e-6);
const schaden_soll = (w, d) => { const W = SOLL.waffen[w]; if (!W.nah || d <= W.nah) return W.schaden; return Math.round(W.schaden * (1 - (1 - SOLL.schrot_rest) * (d - W.nah) / (W.reich - W.nah))); };
const p_soll = (w, d) => { const R = SOLL.waffen[w].reich; return d <= R / 3 ? 1 : 1 - (1 - SOLL.treffer_fern) * (d - R / 3) / (R * 2 / 3); };
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const GO = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));
const erg = [], MESS = [];
// Gegenprobe (--mutation): die erste rote Prüfung genügt; der unveränderte Kern läuft immer ganz
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Schusswaffen (test/k3-schuss.cjs) ===');
let SK, NK; try { NK = require(NKERN); SK = require(KERN); if (!SK.Schuss || !SK.verknuepfe) throw new Error('kein Schuss im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/schuss-ausgangswert.txt'), z.join('\n') + '\n');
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
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.benutzt = new Set();
  if (!o.leute) T.N2.mit_benannten = false;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto: () => !!T.auto });
  if (!o.ohneSchuss) T.S = (o.SK || SK).verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: o.ohneInventar ? null : T.Q, Wi: o.ohneWi ? null : T.Wi, daten: JSON.parse(JSON.stringify(o.wd || WD0)), im_auto: () => !!T.auto });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const bar = T => { const B = T.G.stand('sp:bar'); return { s: B.s, w: B.w }; };
const hat = (T, id) => { const S = T.G.stand(id); return S ? S.s + S.w : 0; };
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const evz = (T, ab = 0) => T.ev.slice(ab).filter(e => SOLL.arten.includes(e.art) || e.art.startsWith('nahkampf') || e.art.startsWith('geldboerse')).length;
const gleich = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
// ein gestellter Läufer auf einem langen Gehwegstück mit festem Profil (Vorgabe: würde sich wehren)
function stell(T, o = {}) {
  const F = T.F, x = o.x ?? 1100.5, y = o.y ?? 1728.7; let g = null;
  if (o.kante !== undefined) g = F.gehwege.find(q => q.i === o.kante);
  else { let bd = 1e9; for (const q of F.gehwege) { if (q.l < (o.lang ?? 20) || T.benutzt.has(q.i)) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; g = q; } } T.benutzt.add(g.i); }
  const m = F.neu(g.i, o.s ?? g.l / 2, true); m.v = 1.3; m.seite = 0.5; m.kante_test = g.i;
  m.npc = { gruppe: 'Normale', frau: false, alter: o.alter || 'mittel', angst: o.angst ?? 0, jaehzorn: o.jaehzorn ?? 100, gesetz: 50 };
  if (!o.fern) { const q = F.lage(m), s = sp(T); s.x = q.x + 4; s.y = q.y; }
  return m;
}
// der Spieler steht d Meter vom Läufer (freie Sichtlinie) und zielt grad daneben; sucht 32 Richtungen; gibt null, wenn keine frei ist
function ran(T, m, d, grad = 0) {
  const q = T.F.lage(m); let phi = null;
  for (let k = 0; k < 32 && phi === null; k++) { const w = k * Math.PI / 16; if (T.N.frei(q.x + d * Math.cos(w), q.y + d * Math.sin(w), q.x, q.y)) phi = w; }
  if (phi === null) return null;
  const s = sp(T); s.x = q.x + d * Math.cos(phi); s.y = q.y + d * Math.sin(phi); s.blick = phi + Math.PI + grad * Math.PI / 180; return phi;
}
// Läufer mit freier Sicht auf d Meter: versucht nacheinander Gehwegstücke
function frei_auf(T, d, o = {}) { for (let k = 0; k < 40; k++) { const m = stell(T, Object.assign({ lang: 20 }, o)); if (ran(T, m, d, o.grad || 0) !== null) return m; T.F.entferne(m, 'test'); } throw new Error('Fall leer: keine freie Sicht auf ' + d + ' m'); }
const gib = (T, w, n = 1) => { const r = T.S.gib(w, n); if (!r || !r.ok) throw new Error('gib ' + w + ': ' + JSON.stringify(r)); T.S.waehle(w); };
const mun = (T, w) => { const M = T.S.munition(w); return [M.mag, M.vorrat]; };
const st = (T, m) => T.K.stand(m);
const leer = T => { for (const m of [...T.F.leute]) T.F.entferne(m, 'test'); schritte(T, 1); };
// am Händler h (Kennung): d Meter vor der Tür, mit Geld
const am = (T, id, d = 1, wand = false) => { const H = WD0.haendler.find(h => h.id === id), s = sp(T); let w = null;   // aus einer Richtung ohne Wand (wand: mit Wand)
  for (let k = 0; k < 32 && w === null; k++) { const a = k * Math.PI / 16; if (T.N.frei(H.x + d * Math.cos(a), H.y + d * Math.sin(a), H.x, H.y) !== wand) w = a; }
  if (w === null) throw new Error('Fall leer: keine Richtung ' + (wand ? 'mit' : 'ohne') + ' Wand an ' + id); s.x = H.x + d * Math.cos(w); s.y = H.y + d * Math.sin(w); return H; };
const zeit = (T, tag, stunde, minute = 0, sek = 0) => { T.W.uhr.t = tag * SOLL.tag + stunde * 3600 + minute * 60 + sek; };

// ---------- S1 Waffen, Hand, Besitz ----------
versuch(0, () => { (() => {
  const f = [], T = welt(), S = T.S, K = T.K, inv = () => T.Q.inventar.waffen;
  const namen = Object.keys(S.R.waffen).sort().join(','); if (namen !== WN.slice().sort().join(',')) f.push('Waffenliste ' + namen);
  for (const w of WN) { const R = S.R.waffen[w], s = SOLL.waffen[w]; for (const [a, b] of [['schaden', 'schaden'], ['takt_s', 'takt'], ['reich_m', 'reich'], ['magazin', 'mag'], ['nachladen_s', 'lade'], ['packung', 'pack'], ['preis_dm', 'preis'], ['packung_dm', 'pack_dm']]) if (R[a] !== s[b]) f.push(w + '.' + a + ' = ' + R[a] + ' statt ' + s[b]); }
  if (S.hand() !== null) f.push('Start mit Schusswaffe in der Hand: ' + S.hand());
  const s0 = T.W.pruefsumme();
  for (const [aufruf, grund] of [[() => S.waehle('laser'), 'unbekannt'], [() => S.waehle('pistole'), 'nicht_im_besitz'], [() => S.gib('laser'), 'unbekannt'], [() => S.waehle(), 'unbekannt'], [() => S.lade(), 'keine_schusswaffe'], [() => S.schiesse(), 'keine_schusswaffe']]) {
    const r = aufruf(); if (!r || r.ok !== false || r.grund !== grund) f.push('falscher Aufruf: ' + JSON.stringify(r) + ' statt ' + grund); }
  if (T.W.pruefsumme() !== s0 || inv().length || S.hand() !== null) f.push('abgelehnte Aufrufe ändern etwas');
  // gib (Entwickler): Waffe ins Inventar, Packung geladen; wählen; eine Hand
  for (const w of WN) { gib(T, w); if (!inv().includes(w) || S.hand() !== w) f.push('gib/waehle ' + w + ': Hand ' + S.hand()); }
  if (inv().length !== WN.length) f.push('Inventar ' + inv().length + ' statt ' + WN.length);
  // Nahkampf wählt: Schusswaffe weg; Schuss wählt Faust: Hand leer
  K.nimm('baseball'); K.waehle('baseball'); if (S.hand() !== null || K.hand() !== 'baseball') f.push('Nahkampf gewählt, Schusswaffe noch in der Hand: ' + S.hand());
  S.waehle('pistole'); if (S.hand() !== 'pistole') f.push('Pistole nicht wieder in der Hand'); const r = S.waehle('faust'); if (!r || !r.ok || S.hand() !== null || K.hand() !== 'faust') f.push('waehle faust: ' + JSON.stringify(r) + ' Hand ' + S.hand() + '/' + K.hand());
  S.waehle('machete'); if (K.hand() !== 'faust') f.push('Machete ohne Besitz in der Hand'); K.nimm('machete'); const r2 = S.waehle('machete'); if (!r2 || !r2.ok || K.hand() !== 'machete' || S.hand() !== null) f.push('waehle machete über Schuss: ' + JSON.stringify(r2));
  // Festnahme: Hand leer, Munition weg – auch wenn die Waffe neu kommt
  S.waehle('kalasch'); T.Q.festnahme(); if (S.hand() !== null) f.push('nach der Festnahme Hand ' + S.hand()); schritte(T, 1);
  for (const w of WN) { const M = S.munition(w); if (M.mag || M.vorrat) f.push('nach der Festnahme Munition ' + w + ' ' + JSON.stringify(M)); }
  T.Q.gewahrsam = null; T.Q.drin = null; S.gib('kalasch'); if (S.hand() !== null) f.push('Kalaschnikow neu und ohne Wahl in der Hand');
  if (JSON.stringify(mun(T, 'kalasch')) !== JSON.stringify([SOLL.waffen.kalasch.mag, SOLL.waffen.kalasch.pack - SOLL.waffen.kalasch.mag])) f.push('nach Festnahme neue Packung: ' + mun(T, 'kalasch'));
  // Tod: Hand leer, Munition weg
  S.waehle('kalasch'); T.L.schaden(100, 'schuss'); if (S.hand() !== null) f.push('nach dem Tod Hand ' + S.hand()); schritte(T, 1); if (S.munition('kalasch').mag || S.munition('kalasch').vorrat) f.push('nach dem Tod Munition');
  // ohne Inventar: nichts zu wählen, gib abgelehnt
  const T3 = welt({ ohneInventar: true }), r3 = T3.S.gib('pistole'); if (!r3 || r3.ok !== false || r3.grund !== 'kein_inventar' || T3.S.hand() !== null) f.push('ohne Inventar: ' + JSON.stringify(r3));
  pruef(PRUEF[0], f, 'sieben Waffen mit acht Zahlen je Waffe; 6 falsche Aufrufe ändern nichts; gib und wählen je Waffe; eine Hand mit dem Nahkampf (beide Richtungen); nach Festnahme und Tod Hand leer und Munition weg, neue Waffe nicht von selbst in der Hand; ohne Inventar nichts');
})(); });

// ---------- S2 Munition und Nachladen ----------
versuch(1, () => { (() => {
  const f = [];
  for (const w of WN) { const T = welt(), W = SOLL.waffen[w]; gib(T, w); const m0 = Math.min(W.mag, W.pack); if (JSON.stringify(mun(T, w)) !== JSON.stringify([m0, W.pack - m0])) f.push(w + ': nach einer Packung ' + mun(T, w) + ' statt ' + [m0, W.pack - m0]);
    sp(T).x += 300;   // ins Leere schießen: kein Läufer in der Nähe
    let n = 0; for (let k = 0; k < m0; k++) { const r = T.S.schiesse(); if (r && r.ok) n++; schritte(T, takt_r(w)); }
    if (n !== m0) f.push(w + ': ' + n + ' von ' + m0 + ' Schüssen'); if (mun(T, w)[0] !== 0) f.push(w + ': Magazin nach ' + m0 + ' Schüssen ' + mun(T, w)[0]);
    // leer: lädt von selbst nach, genau in der Nachladezeit ab dem letzten Schuss (die Takt-Runden sind schon gelaufen)
    const N = rd(W.lade) - takt_r(w); if (N > 1) { schritte(T, N - 1); const r = T.S.schiesse(); if (!r || r.ok !== false || r.grund !== 'laedt' || mun(T, w)[0] !== 0) f.push(w + ': eine Runde vor dem Ende des Nachladens ' + JSON.stringify(r) + ' ' + mun(T, w)); schritte(T, 1); }
    else schritte(T, Math.max(0, N));
    const m1 = Math.min(W.mag, W.pack - m0); if (JSON.stringify(mun(T, w)) !== JSON.stringify([m1, W.pack - m0 - m1])) f.push(w + ': nach dem Nachladen ' + mun(T, w) + ' statt ' + [m1, W.pack - m0 - m1]);
  }
  // von Hand nachladen: nach 3 Schüssen; voll: abgelehnt; während des Nachladens kein Schuss; leer und kein Vorrat: keine Munition
  (() => { const T = welt(), W = SOLL.waffen.pistole; gib(T, 'pistole'); sp(T).x += 300; const r0 = T.S.lade(); if (!r0 || r0.ok !== false || r0.grund !== 'voll') f.push('voll nachladen: ' + JSON.stringify(r0));
    for (let k = 0; k < 3; k++) { T.S.schiesse(); schritte(T, takt_r('pistole')); } const s0 = T.W.pruefsumme(); const r = T.S.lade(); if (!r || !r.ok) f.push('lade: ' + JSON.stringify(r));
    schritte(T, rd(W.lade) - 1); if (mun(T, 'pistole')[0] !== W.mag - 3) f.push('Nachladen zu früh fertig'); const r1 = T.S.schiesse(); if (!r1 || r1.grund !== 'laedt') f.push('Schuss beim Nachladen: ' + JSON.stringify(r1));
    schritte(T, 1); if (JSON.stringify(mun(T, 'pistole')) !== JSON.stringify([W.mag, W.pack - W.mag - 3])) f.push('nach Nachladen von Hand ' + mun(T, 'pistole'));
    if (T.W.pruefsumme() === s0) f.push('Fall leer: nichts geändert'); })();
  (() => { const T = welt(), W = SOLL.waffen.abgesaegt; gib(T, 'abgesaegt'); sp(T).x += 300; let k = 0; for (; k < 40; k++) { const r = T.S.schiesse(); if (!r.ok && r.grund === 'keine_munition') break; schritte(T, Math.max(takt_r('abgesaegt'), rd(W.lade)) + 1); }
    if (k !== W.pack) f.push('Abgesägte: ' + k + ' Schüsse aus einer Packung statt ' + W.pack); const s0 = T.W.pruefsumme(), e0 = T.ev.length, r = T.S.schiesse(), r2 = T.S.lade(); schritte(T, 0);
    if (r.ok !== false || r.grund !== 'keine_munition' || r2.grund !== 'keine_munition' || T.W.pruefsumme() !== s0 || T.ev.length !== e0) f.push('ohne Munition: ' + JSON.stringify([r, r2])); })();
  // Waffe gewechselt während des Nachladens: Nachladen bricht ab (Magazin bleibt)
  (() => { const T = welt(); gib(T, 'pistole'); gib(T, 'revolver'); T.S.waehle('pistole'); sp(T).x += 300; T.S.schiesse(); schritte(T, takt_r('pistole')); T.S.lade(); T.S.waehle('revolver'); schritte(T, rd(SOLL.waffen.pistole.lade) + 2);
    if (mun(T, 'pistole')[0] !== SOLL.waffen.pistole.mag - 1) f.push('Nachladen trotz Wechsel: ' + mun(T, 'pistole')); T.S.waehle('pistole'); const r = T.S.schiesse(); if (!r.ok) f.push('nach Wechsel zurück kein Schuss: ' + JSON.stringify(r)); })();
  pruef(PRUEF[1], f, 'je Waffe: Packung geladen, Magazin leer schießen, Nachladen auf die Runde genau (eine Runde vorher „lädt“); von Hand nachladen, voll abgelehnt; ohne Munition abgelehnt ohne Spur; Wechsel bricht Nachladen ab');
})(); });

// ---------- S3 Takt ----------
versuch(2, () => { (() => {
  const f = [];
  for (const w of WN) { const T = welt(); gib(T, w); sp(T).x += 300; const r0 = T.S.schiesse(); if (!r0 || !r0.ok) { f.push(w + ': erster Schuss ' + JSON.stringify(r0)); continue; }
    if (takt_r(w) > 1) { schritte(T, takt_r(w) - 1); const r = T.S.schiesse(); if (!r || r.ok !== false || r.grund !== 'takt') f.push(w + ': eine Runde vor dem Takt ' + JSON.stringify(r)); schritte(T, 1); } else schritte(T, 1);
    const r2 = T.S.schiesse(); if (!r2 || !r2.ok) f.push(w + ': nach genau ' + takt_r(w) + ' Runden ' + JSON.stringify(r2)); }
  pruef(PRUEF[2], f, 'je Waffe auf die Runde genau (' + WN.map(takt_r).join(', ') + ' Runden), auch ins Leere');
})(); });

// ---------- S4 Ziel und Sperren ----------
versuch(3, () => { (() => {
  const f = [];
  // Reichweite genau, 5 cm darüber nichts (Ziel unabhängig davon, ob der Schuss trifft)
  for (const w of WN) { const T = welt(), R = SOLL.waffen[w].reich; gib(T, w); const m = frei_auf(T, R); let r = T.S.schiesse(); if (!r || !r.ok || r.ziel !== m.nr) f.push(w + ': auf genau ' + R + ' m kein Ziel ' + JSON.stringify(r));
    schritte(T, Math.max(takt_r(w), rd(SOLL.waffen[w].lade)) + 1); if (ran(T, m, R + 0.05) === null) { f.push('Fall leer: ' + w + ' auf ' + (R + 0.05) + ' m'); continue; }
    if (st(T, m) && st(T, m).lage !== 'steht' && st(T, m).lage !== 'boden') continue;
    r = T.S.schiesse(); if (!r || !r.ok || r.ziel) f.push(w + ': auf ' + (R + 0.05) + ' m Ziel ' + JSON.stringify(r)); }
  // Kegel 10° beidseitig genau, 10,5° nicht
  for (const [g, soll] of [[SOLL.kegel_grad, true], [-SOLL.kegel_grad, true], [SOLL.kegel_grad + 0.5, false], [-SOLL.kegel_grad - 0.5, false]]) { const T = welt(); gib(T, 'pistole'); const m = frei_auf(T, 5, { grad: g }); const r = T.S.schiesse(); if (!!(r && r.ziel === m.nr) !== soll) f.push('Kegel ' + g + '°: ' + JSON.stringify(r)); }
  // Wand: Läufer hinter einer Wand in 5 m
  (() => { const T = welt(); gib(T, 'pistole'); let fall = null;
    for (const g of T.F.gehwege) { if (fall || g.l < 20 || Math.hypot(g.x - 1100, g.y - 1700) > 500) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 16 && !fall; k++) { const w = k * Math.PI / 8; if (!T.N.frei(p.x + 5 * Math.cos(w), p.y + 5 * Math.sin(w), p.x, p.y)) fall = { g, w, p }; } }
    if (!fall) { f.push('Fall leer: keine Wand'); return; } const m = stell(T, { kante: fall.g.i }), s = sp(T); s.x = fall.p.x + 5 * Math.cos(fall.w); s.y = fall.p.y + 5 * Math.sin(fall.w); s.blick = fall.w + Math.PI;
    const r = T.S.schiesse(); if (!r || !r.ok || r.ziel) f.push('Ziel durch die Wand: ' + JSON.stringify(r)); })();
  // der Nähere von zweien (beide Reihenfolgen); Liegende zählen nicht, dann der Fernere
  (() => { const T = welt(); gib(T, 'pistole'); const k = T.F.gehwege.find(q => q.l >= 40 && Math.hypot(q.x - 1100, q.y - 1728) < 400).i, a = stell(T, { kante: k, s: 10 }), b = stell(T, { kante: k, s: 16 });
    const qa = T.F.lage(a), qb = T.F.lage(b), s = sp(T), ux = (qb.x - qa.x) / 6, uy = (qb.y - qa.y) / 6; s.x = qa.x - 4 * ux; s.y = qa.y - 4 * uy; s.blick = Math.atan2(uy, ux);
    if (!T.N.frei(s.x, s.y, qb.x, qb.y)) { f.push('Fall leer: keine freie Linie'); return; }
    let r = T.S.schiesse(); if (!r || r.ziel !== a.nr) f.push('nicht der Nähere: ' + JSON.stringify(r)); schritte(T, takt_r('pistole'));
    s.x = qb.x + 4 * ux; s.y = qb.y + 4 * uy; s.blick = Math.atan2(-uy, -ux); r = T.S.schiesse(); if (!r || r.ziel !== b.nr) f.push('andere Reihenfolge nicht der Nähere: ' + JSON.stringify(r)); schritte(T, takt_r('pistole'));
    // a liegt umgehauen: er ist Ziel (Liegende lassen sich erschießen); a ist tot: dann ist b das Ziel
    T.K.verletze(a, 99, { art: 'schlag' }); T.K.verletze(a, 1, { art: 'schlag' }); if (!st(T, a) || st(T, a).lage !== 'umgehauen') { f.push('Fall leer: a liegt nicht ' + JSON.stringify(st(T, a))); return; }
    s.x = qa.x - 4 * ux; s.y = qa.y - 4 * uy; s.blick = Math.atan2(uy, ux); r = T.S.schiesse(); if (!r || r.ziel !== a.nr) f.push('Umgehauener kein Ziel: ' + JSON.stringify(r)); schritte(T, takt_r('pistole'));
    T.K.verletze(a, 50); if (!st(T, a) || st(T, a).lage !== 'tot') { f.push('Fall leer: a nicht tot ' + JSON.stringify(st(T, a))); return; }
    r = T.S.schiesse(); if (!r || r.ziel !== b.nr) f.push('Toter als Ziel: ' + JSON.stringify(r)); })();
  // Sperren: Krankenhaus, Gewahrsam, drinnen, Fahrgast, Auto, liegt – abgelehnt, nichts geändert (auch nicht Kaufen und Nachladen)
  for (const [name, an, grund] of [['krankenhaus', T => T.L.schaden(100, 'entwickler'), 'krankenhaus'], ['gewahrsam', T => { T.Q.gewahrsam = { bis: 1e12 }; }, 'gewahrsam'], ['drin', T => { T.Q.drin = { art: 'test' }; }, 'drin'],
    ['fahrgast', T => { T.fahrgast.fahrt = { test: 1 }; }, 'fahrgast'], ['im_auto', T => { T.auto = { id: 'A1' }; }, 'im_auto'], ['liegt', T => { T.L.sturz(12); }, 'liegt']]) {
    const T = welt(); gib(T, 'pistole'); T.G.schoepfe('sp:bar', 500000, 's', 'entwickler'); const m = frei_auf(T, 5); T.S.schiesse(); schritte(T, takt_r('pistole')); an(T);
    if (name === 'krankenhaus') { gib(T, 'pistole'); } const s0 = T.W.pruefsumme(), e0 = T.ev.length, m0 = mun(T, 'pistole').join(), b0 = JSON.stringify(bar(T));
    const r = T.S.schiesse(), l = T.S.lade(); am(T, 'L007', 1); zeit(T, 0, 12); const s1 = T.W.pruefsumme(), k = T.S.kaufe('revolver');
    if (!r || r.ok !== false || r.grund !== grund) f.push(name + ': Schuss ' + JSON.stringify(r)); if (!l || l.ok !== false) f.push(name + ': Nachladen ' + JSON.stringify(l)); if (!k || k.ok !== false || k.grund !== grund) f.push(name + ': Kauf ' + JSON.stringify(k));
    if (mun(T, 'pistole').join() !== m0 || T.ev.length !== e0 || JSON.stringify(bar(T)) !== b0 || T.W.pruefsumme() !== s1) f.push(name + ': abgelehnt ändert etwas'); }
  pruef(PRUEF[3], f, 'Reichweite je Waffe genau und 5 cm darüber; Kegel 10° beidseitig, 10,5° nicht; Wand; der Nähere (beide Reihenfolgen); Umgehauene ja, Tote nicht; 6 Sperren für Schuss, Nachladen und Kauf ohne Spur');
})(); });

// ---------- S5 Treffer und Schaden ----------
versuch(4, () => { (() => {
  const f = [];
  // Schaden je Waffe nah (Treffer sicher): Leben im Nahkampf; Schrot an den Grenzen genau
  const faelle = WN.map(w => [w, 2]).concat([['flinte', 5], ['flinte', 5.5], ['flinte', 10], ['flinte', 12.5], ['flinte', 14.9], ['abgesaegt', 3], ['abgesaegt', 4], ['abgesaegt', 2.6]]);
  for (const [w, d] of faelle) { if (d > SOLL.waffen[w].reich / 3 + 1e-9) continue; const T = welt(); gib(T, w); const m = frei_auf(T, d, { angst: 100, jaehzorn: 0 }), r = T.S.schiesse(), n = Math.min(SOLL.leben, schaden_soll(w, d));
    if (!r || !r.treffer || st(T, m).leben !== SOLL.leben - n) f.push(w + ' auf ' + d + ' m: Leben ' + (st(T, m) && st(T, m).leben) + ' statt ' + (SOLL.leben - n) + ' ' + JSON.stringify(r)); }
  // Schrot jenseits eines Drittels der Reichweite: Schaden aus dem Ereignis (unabhängig vom Treffer-Würfel – so lange schießen, bis einer trifft)
  for (const [w, d] of [['flinte', 10], ['flinte', 12.5], ['flinte', 15], ['abgesaegt', 4], ['abgesaegt', 8]]) { const T = welt(); gib(T, w, 3); let n = null;
    for (let k = 0; k < 20 && n === null; k++) { const m = frei_auf(T, d, { angst: 100, jaehzorn: 0 }), e0 = T.ev.length; T.S.schiesse(); schritte(T, 1); const E = evs(T, 'schuss_treffer', e0); if (E.length) n = E[0].daten.schaden; T.F.entferne(m, 'test'); schritte(T, Math.max(takt_r(w), rd(SOLL.waffen[w].lade)) + 1); }
    if (n !== schaden_soll(w, d)) f.push(w + ' auf ' + d + ' m: Schaden ' + n + ' statt ' + schaden_soll(w, d)); }
  // Trefferanteil: nah (bis ein Drittel) immer; an der Reichweite die Hälfte; bei zwei Dritteln drei Viertel (über viele Schüsse)
  for (const [w, d, n] of [['pistole', 10, 60], ['pistole', 30, 240], ['pistole', 20, 240], ['kalasch', 75, 240]]) { const T = welt(); gib(T, w, 6); let hit = 0, N = 0, m = null;
    for (let k = 0; k < n; k++) { if (!m || !T.F.leute.includes(m) || (st(T, m) && st(T, m).lage !== 'steht')) { if (m && T.F.leute.includes(m)) T.F.entferne(m, 'test'); T.benutzt.clear(); m = frei_auf(T, d, { angst: 100, jaehzorn: 0 }); }
      ran(T, m, d); const r = T.S.schiesse(); if (r && r.ok && r.ziel === m.nr) { N++; if (r.treffer) hit++; } schritte(T, Math.max(takt_r(w), 1)); if (T.S.munition(w).mag === 0) { schritte(T, rd(SOLL.waffen[w].lade) + 1); } if (T.S.munition(w).mag + T.S.munition(w).vorrat === 0) T.S.gib(w, 3); }
    const p = hit / Math.max(1, N), soll = p_soll(w, d), tol = soll === 1 ? 0 : 0.1; if (N < n * 0.8 || Math.abs(p - soll) > tol) f.push(w + ' auf ' + d + ' m: ' + hit + ' von ' + N + ' getroffen (Soll ' + soll + ')');
    MESS.push(w + ' auf ' + d + ' m: ' + Math.round(100 * p) + ' % getroffen (Soll ' + Math.round(100 * soll) + ' %)'); }
  // angeschossen: flieht – auch wer sich im Nahkampf wehrte
  (() => { const T = welt(); gib(T, 'pistole'); const m = frei_auf(T, 2), r = T.S.schiesse(); if (!r || !r.treffer || st(T, m).haltung !== 'flieht' || !T.N.r.has(m.nr)) f.push('angeschossen flieht nicht: ' + JSON.stringify(st(T, m))); })();
  (() => { const T = welt(), K = T.K, m = stell(T); K.waehle('faust'); schritte(T, 30); ran(T, m, 1.0); K.schlag(); if (!st(T, m) || !st(T, m).kaempft) { f.push('Fall leer: kein Gegner'); return; }
    gib(T, 'pistole'); ran(T, m, 2); const r = T.S.schiesse(); if (!r || !r.treffer || st(T, m).haltung !== 'flieht' || st(T, m).kaempft) f.push('Gegner angeschossen, flieht nicht: ' + JSON.stringify(st(T, m))); })();
  pruef(PRUEF[4], f, 'Schaden je Waffe nah; Schrot an den Grenzen (5 / 5,5 / 10 / 12,5 / 15 m, 3 / 4 / 8 m); Trefferanteil nah 1, an der Reichweite 0,5, bei zwei Dritteln 0,75; angeschossen flieht, auch ein Gegner');
})(); });

// ---------- S6 Tot ----------
versuch(5, () => { (() => {
  const f = [];
  (() => { const T = welt(), N2 = T.N2; gib(T, 'sniper'); const m = frei_auf(T, 5), e0 = T.ev.length, q0 = T.F.lage(m), r = T.S.schiesse();
    if (!r || !r.treffer || !st(T, m) || st(T, m).lage !== 'tot' || st(T, m).leben !== 0) { f.push('Scharfschütze: nicht tot ' + JSON.stringify([r, st(T, m)])); return; }
    schritte(T, 1); const E = evs(T, 'person_tot', e0); if (E.length !== 1 || E[0].daten.opfer !== m.nr || E[0].daten.waffe !== 'sniper') f.push('Ereignis person_tot: ' + JSON.stringify(E.map(e => e.daten)));
    schritte(T, rd(SOLL.abholen_s) - 2); const q1 = T.F.lage(m); if (!T.F.leute.includes(m) || st(T, m).lage !== 'tot' || Math.hypot(q1.x - q0.x, q1.y - q0.y) > 1e-6 || m.v !== 0) f.push('Toter vor 60 s weg oder bewegt');
    // auf einen Toten wird nicht gezielt
    schritte(T, 0); ran(T, m, 5); const rz = T.S.schiesse(); if (rz && rz.ziel === m.nr) f.push('auf einen Toten gezielt');
    schritte(T, 1); if (T.F.leute.includes(m) || st(T, m)) f.push('Toter nach genau 60 s nicht abgeholt');
    const rec = N2.rec(m.benannt), t = T.W.uhr.t; if (!rec) f.push('Fall leer: kein Benannter'); else if (N2.wo(rec, t + 3600) !== null || N2.wo(rec, t + 100 * SOLL.tag) !== null) f.push('toter Benannter ist unterwegs'); })();
  // Börse wie beim Umhauen: Alte mit der Pistole erschießen (2 Treffer), über viele: rund die Hälfte; aus dem Haushalt; nie Geld für den Treffer
  (() => { const T = welt(); gib(T, 'pistole', 6); let tote = 0, b = 0, aus_haus = true; const b0 = bar(T);
    for (let k = 0; k < 60; k++) { const m = frei_auf(T, 3, { alter: 'alt', angst: 100, jaehzorn: 0 }); let r = null; for (let j = 0; j < 6 && !(r && r.tot); j++) { ran(T, m, 3); r = T.S.schiesse(); schritte(T, Math.max(takt_r('pistole'), T.S.munition('pistole').mag ? 0 : rd(SOLL.waffen.pistole.lade) + 1)); if (T.S.munition('pistole').mag + T.S.munition('pistole').vorrat === 0) T.S.gib('pistole', 3); }
      if (st(T, m) && st(T, m).lage === 'tot') { tote++; if (st(T, m).boerse_pf > 0) { b++; } } T.F.entferne(m, 'test'); schritte(T, 1); T.benutzt.clear(); }
    if (tote < 50) f.push('Fall leer: nur ' + tote + ' Tote'); if (Math.abs(b / Math.max(1, tote) - 0.5) > 0.2) f.push('Börsen bei ' + b + ' von ' + tote + ' Toten'); if (bar(T).s !== b0.s || bar(T).w !== b0.w) f.push('Geld fürs Töten');
    MESS.push('Börsen: ' + b + ' von ' + tote + ' Toten'); })();
  pruef(PRUEF[5], f, 'Scharfschütze tötet; Ereignis person_tot; liegt genau 60 s am Ort, dann abgeholt; auf Tote kein Ziel; toter Benannter nie mehr unterwegs; Börse bei rund der Hälfte, nie Geld fürs Töten');
})(); });

// ---------- S7 Ereignisse ----------
versuch(6, () => { (() => {
  const f = [];
  (() => { const T = welt(); gib(T, 'revolver'); const m = frei_auf(T, 2, { angst: 100, jaehzorn: 0 }), s = sp(T), x = s.x, y = s.y, e0 = T.ev.length, r = T.S.schiesse(); schritte(T, 2);
    const E = evs(T, 'schuss', e0), H = evs(T, 'schuss_treffer', e0);
    if (E.length !== 1 || !gleich(E[0].x, x) || !gleich(E[0].y, y) || E[0].reichweite !== SOLL.ereignis.schuss.reichweite || E[0].dauer !== SOLL.ereignis.schuss.dauer || E[0].von !== 'spieler' || E[0].daten.waffe !== 'revolver' || E[0].daten.ziel !== m.nr || E[0].daten.getroffen !== true) f.push('Ereignis schuss: ' + JSON.stringify(E));
    if (H.length !== 1 || H[0].daten.opfer !== m.nr || H[0].daten.waffe !== 'revolver' || H[0].daten.schaden !== SOLL.waffen.revolver.schaden || H[0].daten.leben !== SOLL.leben - SOLL.waffen.revolver.schaden || H[0].reichweite !== SOLL.ereignis.sonst.reichweite) f.push('Ereignis schuss_treffer: ' + JSON.stringify(H));
    if (evs(T, 'nahkampf_treffer', e0).length) f.push('Schuss meldet einen Nahkampf-Treffer'); if (!r.treffer) f.push('Fall leer: kein Treffer'); })();
  (() => { const T = welt(); gib(T, 'pistole'); sp(T).x += 300; const e0 = T.ev.length; T.S.schiesse(); schritte(T, 2); const E = evs(T, 'schuss', e0); if (E.length !== 1 || E[0].daten.ziel !== 0 || E[0].daten.getroffen !== false) f.push('Schuss ins Leere: ' + JSON.stringify(E.map(e => e.daten))); if (evz(T, e0) !== 1) f.push('Schuss ins Leere meldet mehr'); })();
  (() => { const T = welt(), e0 = T.ev.length; T.S.schiesse(); T.S.lade(); T.S.waehle('pistole'); T.S.kaufe('pistole'); schritte(T, 2); if (evz(T, e0)) f.push('abgelehnte Aufrufe melden etwas'); })();
  (() => { const T = welt(); T.G.schoepfe('sp:bar', 100000, 's', 'entwickler'); am(T, 'L007'); const e0 = T.ev.length, r = T.S.kaufe('pistole'); schritte(T, 2); const E = evs(T, 'waffe_gekauft', e0);
    if (!r || !r.ok || E.length !== 1 || E[0].daten.haendler !== 'L007' || E[0].daten.waffe !== 'pistole' || E[0].daten.betrag !== SOLL.waffen.pistole.preis * 100 || E[0].reichweite !== SOLL.ereignis.kauf.reichweite) f.push('Ereignis waffe_gekauft: ' + JSON.stringify([r, E])); })();
  pruef(PRUEF[6], f, 'schuss (Ort des Spielers, 150 m, Waffe, Ziel, getroffen), schuss_treffer (Opfer, Waffe, Schaden, Leben), kein Nahkampf-Ereignis, ins Leere nur ein Ereignis, abgelehnt nichts, waffe_gekauft (Händler, Waffe, Betrag, Reichweite 0)');
})(); });

// ---------- S8 Händler ----------
versuch(7, () => { (() => {
  const f = [];
  // drei Händler aus den Daten; 3 m genau, 3,05 m nicht; Preis genau, schwarz zuerst, nur bar; Waffe mit Packung
  for (const id of SOLL.haendler) { const T = welt(); T.G.schoepfe('sp:bar', 30000, 'w', 'entwickler'); T.G.schoepfe('sp:bar', 100000, 's', 'entwickler'); zeit(T, 0, 12);
    const H = am(T, id, SOLL.haendler_m + 0.05); const s0 = T.W.pruefsumme(), r0 = T.S.kaufe('pistole'); if (!r0 || r0.ok !== false || r0.grund !== 'kein_haendler' || T.W.pruefsumme() !== s0) f.push(id + ' auf 3,05 m: ' + JSON.stringify(r0));
    am(T, id, SOLL.haendler_m); const b0 = bar(T), r = T.S.kaufe('pistole'), b1 = bar(T);
    if (!r || !r.ok || !T.Q.inventar.waffen.includes('pistole') || b0.w - b1.w !== 30000 || b0.s - b1.s !== SOLL.waffen.pistole.preis * 100 - 30000) f.push(id + ' auf 3 m: ' + JSON.stringify([r, b0, b1]));
    if (JSON.stringify(mun(T, 'pistole')) !== JSON.stringify([SOLL.waffen.pistole.mag, SOLL.waffen.pistole.pack - SOLL.waffen.pistole.mag])) f.push(id + ': gekauft mit ' + mun(T, 'pistole'));
    const r2 = T.S.kaufe('pistole'); if (!r2 || r2.ok !== false || r2.grund !== 'hat_schon') f.push(id + ': zweimal ' + JSON.stringify(r2));
    const b2 = hat(T, 'sp:bar'), r3 = T.S.kaufe_munition('pistole'); if (!r3 || !r3.ok || b2 - hat(T, 'sp:bar') !== SOLL.waffen.pistole.pack_dm * 100 || mun(T, 'pistole')[1] !== 2 * SOLL.waffen.pistole.pack - SOLL.waffen.pistole.mag) f.push(id + ': Munition ' + JSON.stringify([r3, mun(T, 'pistole')]));
    const r4 = T.S.kaufe_munition('revolver'); if (!r4 || r4.ok !== false || r4.grund !== 'nicht_im_besitz') f.push(id + ': Munition ohne Waffe ' + JSON.stringify(r4));
    for (const [w, dm] of Object.entries(SOLL.nahkampf_preise)) { const b = hat(T, 'sp:bar'), q = T.S.kaufe(w); if (!q || !q.ok || b - hat(T, 'sp:bar') !== dm * 100 || !T.Q.inventar.waffen.includes(w)) f.push(id + ': ' + w + ' ' + JSON.stringify(q)); }
    if (!H) f.push('Händler fehlt ' + id); }
  // jede Waffe ihr Preis; zu wenig Geld: nichts geändert; Konto zählt nicht
  (() => { const T = welt(); zeit(T, 0, 12); am(T, 'L008'); T.G.schoepfe('sp:bar', 1000000, 's', 'entwickler');
    for (const w of WN) { const b = hat(T, 'sp:bar'), r = T.S.kaufe(w); if (!r || !r.ok || b - hat(T, 'sp:bar') !== SOLL.waffen[w].preis * 100) f.push(w + ': Preis ' + (b - hat(T, 'sp:bar')) / 100 + ' statt ' + SOLL.waffen[w].preis); } })();
  (() => { const T = welt(); zeit(T, 0, 12); am(T, 'L008'); const b = hat(T, 'sp:bar'), P = SOLL.waffen.pistole.preis * 100; if (b >= P) { f.push('Fall leer: Startgeld ' + b); return; } T.G.schoepfe('sp:bar', P - b - 1, 's', 'entwickler');
    const kto = [...T.G.toepfe()].find(x => x.art === 'konto'); if (kto) T.G.schoepfe(kto.id, 1000000, 's', 'entwickler');
    const s0 = T.W.pruefsumme(), e0 = T.ev.length, r = T.S.kaufe('pistole'); if (!r || r.ok !== false || r.grund !== 'kein_geld' || T.W.pruefsumme() !== s0 || T.ev.length !== e0 || T.Q.inventar.waffen.length) f.push('ein Pfennig zu wenig: ' + JSON.stringify(r));
    T.G.schoepfe('sp:bar', 1, 's', 'entwickler'); const r2 = T.S.kaufe('pistole'); if (!r2 || !r2.ok || hat(T, 'sp:bar') !== 0) f.push('genau genug: ' + JSON.stringify(r2)); })();
  // Öffnungszeiten: Pfandhaus werktags bis 18:29 ja, 18:30 nein, sonntags nein; Hafenkneipe 0:59 ja (vom Vortag), 1:00 nein, 9:59 nein, 10:00 ja
  for (const [id, tag, h, mi, soll] of [['L145', 0, 18, 29, true], ['L145', 0, 18, 30, false], ['L145', 6, 12, 0, false], ['L145', 5, 13, 59, true], ['L145', 5, 14, 0, false], ['L007', 1, 0, 59, true], ['L007', 1, 1, 0, false], ['L007', 1, 9, 59, false], ['L007', 1, 10, 0, true], ['L008', 0, 0, 30, true]]) {
    const T = welt(); T.G.schoepfe('sp:bar', 100000, 's', 'entwickler'); zeit(T, tag, h, mi, 30); am(T, id); const r = T.S.kaufe('messer'); if (!!(r && r.ok) !== soll) f.push(id + ' Tag ' + tag + ' ' + h + ':' + String(mi).padStart(2, '0') + ': ' + JSON.stringify(r) + ' statt ' + (soll ? 'offen' : 'zu'));
    if (!soll && r && r.grund !== 'zu') f.push(id + ': Grund ' + r.grund + ' statt zu'); }
  // Öffnungszeiten wie die Wirtschaft: ohne Wirtschaft dieselbe Regel (100 Zeitpunkte, beide Läden)
  (() => { const T = welt({ ohneWi: true }), Wi = welt().Wi; T.G.schoepfe('sp:bar', 10000000, 's', 'entwickler'); let n = 0, anders = 0;
    for (let k = 0; k < 100; k++) { const tag = k % 9, mi = (k * 397) % 1440, id = k % 2 ? 'L007' : 'L145', H = WD0.haendler.find(h => h.id === id); zeit(T, tag, 0, mi); am(T, id); const a = T.S.offen(H), b = Wi.offen({ auf: H.auf }, tag, mi); n++; if (a !== b) anders++; }
    if (anders) f.push('Öffnungszeiten ohne Wirtschaft: ' + anders + ' von ' + n + ' anders'); })();
  // die Händler-Daten sind aus wirtschaft.json und npc-daten.json erzeugt: Zeiten und Tür gleich (eine Wahrheit; neu erzeugen mit tools/karte3/waffen_daten.py)
  (() => { const WJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8')), ND = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/npc-daten.json'), 'utf8'));
    for (const H of WD0.haendler) { const L = WJ.laeden.find(l => l.id === H.id), p = ND.laeden[H.id]; if (!L || JSON.stringify(L.auf) !== JSON.stringify(H.auf) || !p || !gleich(p[0], H.x) || !gleich(p[1], H.y)) f.push('Händler-Daten ' + H.id + ' veraltet'); }
    if (WD0.haendler.map(h => h.id).join() !== SOLL.haendler.join()) f.push('Händler ' + WD0.haendler.map(h => h.id)); })();
  pruef(PRUEF[7], f, 'Daten gleich wirtschaft.json; drei Händler: 3 m genau, 3,05 m nicht; Preis, schwarz zuerst; Waffe mit Packung; zweimal abgelehnt; Munition nur mit Waffe; vier Nahkampfwaffen; sieben Preise; ein Pfennig zu wenig ohne Spur (Konto zählt nicht); 10 Öffnungszeiten; Regel gleich der Wirtschaft');
})(); });

// ---------- S9 Nahkampf und eine Hand ----------
versuch(8, () => { (() => {
  const f = [];
  (() => { const T = welt(), K = T.K; gib(T, 'pistole'); const m = stell(T); schritte(T, 30); const q = T.F.lage(m), s = sp(T); s.x = q.x + 1; s.y = q.y; s.blick = Math.PI;
    const s0 = T.W.pruefsumme(), r = K.schlag(); if (!r || r.ok !== false || r.grund !== 'schusswaffe' || T.W.pruefsumme() !== s0 || st(T, m)) f.push('Schlag mit der Pistole: ' + JSON.stringify(r));
    const h = K.hebe_auf(); if (h && h.grund === 'schusswaffe') f.push('Aufheben mit der Pistole gesperrt');
    T.S.waehle('faust'); const r2 = K.schlag(); if (!r2 || !r2.ok || !r2.treffer) f.push('Faust nach dem Weglegen: ' + JSON.stringify(r2)); })();
  // ohne Schuss läuft alles andere gleich (auch der Nahkampf)
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneSchuss: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'schuss' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Schuss anders'); }
    if (n < 7 || X.F.leute.length < 5) f.push('Fall leer: ' + n + ' Systeme, ' + X.F.leute.length + ' Läufer'); })();
  // verletze: Liegende, fremde, falsche Beträge abgelehnt ohne Spur
  (() => { const T = welt(), K = T.K, m = stell(T); const s0 = T.W.pruefsumme(); for (const [a, g] of [[() => K.verletze(null, 10), 'kein_opfer'], [() => K.verletze({ nr: -1 }, 10), 'kein_opfer'], [() => K.verletze(m, 0), 'betrag'], [() => K.verletze(m, 2.5), 'betrag']]) { const r = a(); if (!r || r.ok !== false || r.grund !== g) f.push('verletze: ' + JSON.stringify(r) + ' statt ' + g); }
    if (T.W.pruefsumme() !== s0) f.push('abgelehntes verletze ändert etwas'); })();
  pruef(PRUEF[8], f, 'Schlag mit Schusswaffe abgelehnt ohne Spur, Aufheben geht; Faust nach dem Weglegen; alle anderen Systeme mit und ohne Schuss gleich; verletze lehnt falsche Aufrufe ab');
})(); });

// der nächste stehende Läufer bis r Meter mit freier Linie; der Spieler schaut ihn an
function anvisieren(T, r) { const s = sp(T); let b = null, bd = r; for (const m of T.F.leute) { const X = st(T, m); if (X && X.lage !== 'steht' && X.lage !== 'boden') continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd && T.N.frei(s.x, s.y, q.x, q.y)) { bd = d; b = m; } }
  if (!b) { let c = null, cd = 120; for (const m of T.F.leute) { const X = st(T, m); if (X && X.lage !== 'steht' && X.lage !== 'boden') continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < cd) { cd = d; c = m; } }
    if (c && ran(T, c, Math.min(8, r)) !== null) return c; return null; }   // keiner in Sicht: der Spieler geht an den Nächsten heran (8 m, freie Linie)
  const q = T.F.lage(b); s.blick = Math.atan2(q.y - s.y, q.x - s.x); return b; }
// ---------- S10 Zustände, Gleichlauf, Langlauf ----------
versuch(9, () => { (() => {
  const f = [];
  // Prüfsumme zweimal gleich
  const ablauf = () => { const T = welt({ saat: 77, leute: 1.2, dichte: 0.5 }); schritte(T, 300); gib(T, 'kalasch', 3); let n = 0;
    for (let s = 0; s < 60; s++) { if (anvisieren(T, 40)) { const r = T.S.schiesse(); if (r.ok && r.treffer) n++; } schritte(T, 15); }
    return { summe: T.W.pruefsumme(), n, z: JSON.stringify(T.S.z) }; };
  const A = ablauf(), B = ablauf(); if (A.summe !== B.summe || A.z !== B.z) f.push('Prüfsumme nicht gleich: ' + A.summe + ' / ' + B.summe); if (A.n < 10) f.push('Fall leer: nur ' + A.n + ' Treffer im Ablauf');
  // jedes Feld zählt im Zustand: einzeln verändert und zurückgesetzt
  (() => { const T = welt(), S = T.S; gib(T, 'pistole'); gib(T, 'revolver'); sp(T).x += 300; S.schiesse(); schritte(T, takt_r('revolver')); S.lade();
    const z0 = JSON.stringify(S.zustand()), p0 = T.W.pruefsumme(), M = S.mun.get('pistole');
    const felder = [['Waffe', () => { const v = S.waffe; S.waffe = 'pistole'; return () => S.waffe = v; }], ['echte Zeit', () => { S.echt += 0.1; return () => S.echt -= 0.1; }], ['Takt', () => { S.frei_ab += 0.1; return () => S.frei_ab -= 0.1; }],
      ['Nachladen bis', () => { S.lade_bis += 0.1; return () => S.lade_bis -= 0.1; }], ['nachgeladene Waffe', () => { const v = S.lade_w; S.lade_w = 'pistole'; return () => S.lade_w = v; }],
      ['Magazin', () => { M.mag++; return () => M.mag--; }], ['Vorrat', () => { M.vorrat++; return () => M.vorrat--; }], ['Munition einer Waffe', () => { S.mun.set('mp', { mag: 1, vorrat: 0 }); return () => S.mun.delete('mp'); }]];
    for (const [name, an] of felder) { const z = an(), z1 = JSON.stringify(S.zustand()), p1 = T.W.pruefsumme(); z(); if (z1 === z0 || p1 === p0) f.push('Zustand ohne ' + name); }
    if (JSON.stringify(S.zustand()) !== z0) f.push('Zustand nach dem Zurücksetzen anders'); })();
  // Langlauf in der großen Welt: der Spieler schießt 4 echte Minuten am Markt (alle Waffen reihum)
  (() => { const T = welt({ saat: 9, leute: 1.5, dichte: 0.5 }), K = T.K, S = T.S, lag = new Map(); let fehler = 0, schuss = 0; schritte(T, 300); for (const w of WN) S.gib(w, 4);
    for (let s = 0; s < 240; s++) { const w = WN[Math.floor(s / 20) % WN.length]; S.waehle(w);
      if (s % 2 === 0 && anvisieren(T, SOLL.waffen[w].reich)) { const r = S.schiesse(); if (r.ok) schuss++; }
      for (let k = 0; k < 30; k++) { T.W.schritt(); for (const m of T.F.leute) { const X = st(T, m); if (X && X.lage === 'tot') { const q = T.F.lage(m), a = lag.get(m.nr); if (a && (m.v !== 0 || Math.hypot(q.x - a.x, q.y - a.y) > 1e-6)) fehler++; lag.set(m.nr, { x: q.x, y: q.y }); } } }
      if (s % 10 === 0) for (const [k, v] of [...Object.entries(S.pruefe()), ...Object.entries(K.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 8) f.push('Langlauf Sekunde ' + s + ': ' + k + ' = ' + v); }
      if (S.munition(w).mag + S.munition(w).vorrat === 0) S.gib(w, 2); }
    if (schuss < 60 || K.z.tot < 3) f.push('Fall leer: ' + schuss + ' Schüsse, ' + K.z.tot + ' Tote'); if (fehler) f.push('Langlauf: ' + fehler + ' Fehler');
    MESS.push('Langlauf 4 echte Minuten: ' + schuss + ' Schüsse, ' + S.z.treffer + ' Treffer, ' + K.z.tot + ' Tote, ' + K.z.abgeholt + ' abgeholt'); })();
  // Messgrößen: Schüsse bis tot je Waffe (nah)
  (() => { const z = []; for (const w of WN) { const T = welt(); gib(T, w, 2); const m = frei_auf(T, 2, { angst: 100, jaehzorn: 0 }); let n = 0; while (n < 20) { ran(T, m, 2); const r = T.S.schiesse(); if (r.ok) n++; if (st(T, m) && st(T, m).lage === 'tot') break; schritte(T, Math.max(takt_r(w), T.S.munition(w).mag ? 0 : rd(SOLL.waffen[w].lade) + 1)); }
      const soll = Math.ceil(SOLL.leben / schaden_soll(w, 2)); if (n !== soll) f.push(w + ': ' + n + ' statt ' + soll + ' Schüsse bis tot'); z.push(w + ' ' + n); } MESS.push('Schüsse bis tot (2 m): ' + z.join(', ')); })();
  // bestehende Kerne, Motor und Hauptspieldatei unverändert
  (() => { let n = 0; for (const [c, L] of Object.entries(SOLL.unberuehrt)) { let da = true; try { cp.execSync('git cat-file -t ' + c, { cwd: ROOT, stdio: 'pipe' }); } catch (e) { da = false; }
      if (!da) { f.push('Vergleichs-Commit ' + c + ' fehlt im Klon'); continue; }
      for (const d of L) { const alt = cp.execSync('git show ' + c + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }), neu = fs.readFileSync(path.join(ROOT, d)); n++; if (crypto.createHash('sha1').update(alt).digest('hex') !== crypto.createHash('sha1').update(neu).digest('hex')) f.push(d + ' geändert seit ' + c); } }
    for (const d of SOLL.nur_block) { n++; const alt = cp.execSync('git show f9005ac:' + d, { cwd: ROOT, maxBuffer: 1 << 28 }).toString(), neu = fs.readFileSync(path.join(ROOT, d), 'utf8').replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, ''); if (neu !== alt) f.push(d + ': mehr geändert als der Block AUSBAU-C'); }
    MESS.push(n + ' Dateien unverändert (davon ' + SOLL.nur_block.length + ' bis auf den Block AUSBAU-C)'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  // Probelauf: derselbe kurze Ablauf in Node und im Browser; zweimal gleich
  (() => { const p1 = SK.probelauf(K3, GM, NK, JSON.parse(JSON.stringify(GO))), p2 = SK.probelauf(K3, GM, NK, JSON.parse(JSON.stringify(GO))); if (JSON.stringify(p1) !== JSON.stringify(p2)) f.push('Probelauf nicht gleich');
    if (!(p1.schuesse >= 10) || !(p1.tot >= 1) || !(p1.gekauft >= 1)) f.push('Fall leer: Probelauf ' + JSON.stringify(p1));
    if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/schuss-probelauf.json'), JSON.stringify(p1) + '\n'); MESS.push('Probelauf ' + p1.summe); })();
  pruef(PRUEF[9], f, 'Prüfsumme zweimal gleich; 8 Felder im Zustand; Langlauf 4 echte Minuten (Tote bleiben am Ort, Selbstprüfungen, Geld); Schüsse bis tot je Waffe; Kerne unverändert; Probelauf');
})(); });

// ---------- S11 Befunde des zweiten Prüfers (Lauf 4; Bauzettel Abschnitt 6) – je Befund und je grün gebliebener Fehlervariante ein Fall ----------
versuch(10, () => { (() => {
  const f = [], P = SOLL.waffen.pistole, leer_weit = T => { sp(T).x += 300; };
  // Befund 2: Umgehauene und schwer Verletzte lassen sich erschießen (tot, keine zweite Börse); Tote nicht; Umgestoßene werden getroffen (v14)
  (() => { const T = welt(); gib(T, 'pistole'); const m = frei_auf(T, 3, { alter: 'alt', angst: 100, jaehzorn: 0 }); T.K.verletze(m, 40, { art: 'schlag' }); if (!st(T, m) || st(T, m).lage !== 'umgehauen') { f.push('Fall leer: nicht umgehauen'); return; }
    schritte(T, 1); const b0 = T.K.z.boersen, e0 = T.ev.length; ran(T, m, 3); const r = T.S.schiesse(); schritte(T, 1);
    if (!r || !r.treffer || !r.tot || st(T, m).lage !== 'tot' || T.K.z.boersen !== b0) f.push('Umgehauener erschossen: ' + JSON.stringify([r, st(T, m), T.K.z.boersen - b0]));
    const E = evs(T, 'person_tot', e0); if (E.length !== 1 || evs(T, 'nahkampf_umgehauen', e0).length) f.push('Ereignisse beim Erschießen eines Liegenden: ' + JSON.stringify(T.ev.slice(e0).map(e => e.art))); })();
  (() => { const T = welt(); gib(T, 'pistole'); const m = frei_auf(T, 3, { angst: 100, jaehzorn: 0 }); T.K.verletze(m, 100, { art: 'stich' }); if (!st(T, m) || st(T, m).lage !== 'schwer') { f.push('Fall leer: nicht schwer verletzt'); return; } ran(T, m, 3); const r = T.S.schiesse(); if (!r || !r.tot || st(T, m).lage !== 'tot') f.push('schwer Verletzter erschossen: ' + JSON.stringify(r)); })();
  (() => { const T = welt(), K = T.K; const m = frei_auf(T, 1, { angst: 100, jaehzorn: 0 }); K.nimm('baseball'); K.waehle('baseball'); ran(T, m, 1); K.schlag(); if (!st(T, m) || st(T, m).lage !== 'boden') { f.push('Fall leer: nicht umgestoßen'); return; }
    gib(T, 'pistole'); ran(T, m, 2); const r = T.S.schiesse(); if (!r || !r.treffer || st(T, m).leben !== SOLL.leben - 21 - P.schaden) f.push('Umgestoßener angeschossen: ' + JSON.stringify([r, st(T, m)])); })();
  // v6, v26, v27: Schaden auf das Leben gedeckelt, im Ereignis genauso; Rückgabe „tot“
  (() => { const T = welt(); gib(T, 'sniper'); const m = frei_auf(T, 5), e0 = T.ev.length, r = T.S.schiesse(); schritte(T, 1); const H = evs(T, 'schuss_treffer', e0);
    if (!r || r.tot !== true || r.schaden !== SOLL.leben || r.leben !== 0 || H.length !== 1 || H[0].daten.schaden !== SOLL.leben || H[0].daten.leben !== 0) f.push('Scharfschütze: ' + JSON.stringify([r, H.map(e => e.daten)])); })();
  // Befund 5: wer am ersten Schuss stirbt, erzählt es keinem; wer überlebt, schon
  (() => { const T = welt(); gib(T, 'sniper'); gib(T, 'pistole'); let tot = null, lebt = null;
    for (let k = 0; k < 60 && !(tot !== null && lebt); k++) { const m = frei_auf(T, 3, { angst: 100, jaehzorn: 0 }), w0 = T.N2.weitersagen.length; T.S.waehle(tot !== null ? 'pistole' : 'sniper'); schritte(T, 45); ran(T, m, 3); T.S.schiesse(); const rec = m.benannt && T.N2.rec(m.benannt), fr = rec ? T.N2.freunde(rec.id).length : 0;
      if (fr) { if (tot === null && st(T, m).lage === 'tot') tot = T.N2.weitersagen.length - w0; else if (tot !== null && st(T, m).lage !== 'tot') lebt = [T.N2.weitersagen.length - w0, fr]; } T.F.entferne(m, 'test'); schritte(T, 1); T.benutzt.clear(); }
    if (tot === null || !lebt) f.push('Fall leer: Opfer mit Freunden'); else { if (tot !== 0) f.push('Toter erzählt es ' + tot + ' Freunden'); if (lebt[0] !== lebt[1]) f.push('Angeschossener erzählt es ' + lebt[0] + ' statt ' + lebt[1] + ' Freunden'); } })();
  // Befund 3, 4, 8, 9 und v1–v3, v17, v29: Nachladen – nach Wechsel zurück lädt es von selbst; Munitionskauf füllt nicht sofort; lade() beim Nachladen; kein Nachladen ohne Vorrat; dieselbe Waffe wählen bricht nicht ab; ein fehlender Schuss genügt
  (() => { const T = welt(); gib(T, 'pistole'); gib(T, 'revolver'); T.S.waehle('pistole'); leer_weit(T); for (let k = 0; k < P.mag; k++) { T.S.schiesse(); schritte(T, takt_r('pistole')); }
    T.S.waehle('revolver'); schritte(T, 2); T.S.waehle('pistole'); schritte(T, 1); const r = T.S.schiesse(); if (!r || r.grund !== 'laedt') f.push('nach Wechsel zurück: ' + JSON.stringify(r)); schritte(T, rd(P.lade)); if (mun(T, 'pistole')[0] !== P.mag) f.push('nach Wechsel zurück nicht nachgeladen: ' + mun(T, 'pistole')); })();
  (() => { const T = welt(); T.G.schoepfe('sp:bar', 1000000, 's', 'entwickler'); zeit(T, 0, 12); am(T, 'L007'); T.S.kaufe('abgesaegt'); T.S.waehle('abgesaegt'); const s = sp(T), x = s.x, y = s.y, W = SOLL.waffen.abgesaegt;
    s.x += 300; for (let k = 0; k < 200 && T.S.munition('abgesaegt').mag + T.S.munition('abgesaegt').vorrat > 0; k++) { const r = T.S.schiesse(); if (!r.ok) schritte(T, rd(W.lade) + 1); else schritte(T, takt_r('abgesaegt')); } schritte(T, rd(W.lade) + 2); if (mun(T, 'abgesaegt').join() !== '0,0') { f.push('Fall leer: Abgesägte nicht leer ' + mun(T, 'abgesaegt')); return; }
    if (T.S.lade_w) f.push('Nachladen ohne Vorrat'); const r0 = T.S.schiesse(); if (r0.grund !== 'keine_munition') f.push('leer ohne Vorrat: ' + JSON.stringify(r0));
    s.x = x; s.y = y; const k = T.S.kaufe_munition('abgesaegt'); if (!k || !k.ok || mun(T, 'abgesaegt')[0] !== 0) f.push('Munitionskauf füllt sofort: ' + mun(T, 'abgesaegt'));
    schritte(T, 1); T.S.waehle('abgesaegt'); const l = T.S.lade(); if (!l || l.grund !== 'laedt') f.push('lade() beim Nachladen: ' + JSON.stringify(l)); schritte(T, rd(W.lade) - 1); if (mun(T, 'abgesaegt')[0] !== 0) f.push('Nachladen nach dem Kauf zu früh');   // begonnen am Ende der Runde nach dem Kauf
    schritte(T, 1); if (mun(T, 'abgesaegt')[0] !== W.mag) f.push('Nachladen nach dem Kauf: ' + mun(T, 'abgesaegt')); })();
  (() => { const T = welt(); gib(T, 'pistole'); leer_weit(T); T.S.schiesse(); schritte(T, takt_r('pistole')); const l = T.S.lade(); if (!l || !l.ok) f.push('ein Schuss fehlt, lade(): ' + JSON.stringify(l)); })();
  // v30: Wechsel setzt den Takt nicht zurück
  (() => { const T = welt(); gib(T, 'sniper'); gib(T, 'pistole'); T.S.waehle('sniper'); leer_weit(T); T.S.schiesse(); T.S.waehle('pistole'); T.S.waehle('sniper'); const r = T.S.schiesse(); if (!r || r.grund !== 'takt') f.push('Wechsel umgeht den Takt: ' + JSON.stringify(r)); })();
  // Befund 10, v15, v16, v22: eine Hand in beiden Richtungen; abgelehnte Nahkampf-Wahl lässt die Schusswaffe in der Hand; Kauf nimmt nichts in die Hand
  (() => { const T = welt(), K = T.K; K.nimm('baseball'); K.waehle('baseball'); gib(T, 'pistole'); if (K.hand() !== 'faust' || T.S.hand() !== 'pistole') f.push('Schusswaffe gewählt, Nahkampf-Hand ' + K.hand());
    const r = T.S.waehle('machete'); if (!r || r.ok !== false || T.S.hand() !== 'pistole') f.push('abgelehnte Nahkampf-Wahl über Schuss: ' + JSON.stringify(r) + ' Hand ' + T.S.hand());
    const r2 = K.waehle('machete'); if (!r2 || r2.ok !== false || T.S.hand() !== 'pistole') f.push('abgelehnte Nahkampf-Wahl im Nahkampf: Hand ' + T.S.hand());
    T.S.waehle('faust'); T.G.schoepfe('sp:bar', 1000000, 's', 'entwickler'); zeit(T, 0, 12); am(T, 'L008'); const k = T.S.kaufe('revolver'); if (!k || !k.ok || T.S.hand() !== null || K.hand() !== 'faust') f.push('Kauf nimmt in die Hand: ' + T.S.hand()); })();
  // Befund 7: kein Kauf durch die Wand; v18, v19: abgelehnter Kauf kostet nichts; v20, v21: Munitionskauf mit Sperren und Abstand; v7: Nahkampfwaffe nur einmal; v9: Ereignis beim Munitionskauf
  (() => { const T = welt(); T.G.schoepfe('sp:bar', 1000000, 's', 'entwickler'); zeit(T, 0, 12); let wand = null; for (const id of SOLL.haendler) { try { am(T, id, 2, true); wand = id; break; } catch (e) { } }
    if (!wand) f.push('Fall leer: kein Händler mit Wand in 2 m'); else { const s0 = T.W.pruefsumme(), r = T.S.kaufe('pistole'); if (!r || r.ok !== false || r.grund !== 'kein_haendler' || T.W.pruefsumme() !== s0) f.push('Kauf durch die Wand bei ' + wand + ': ' + JSON.stringify(r)); }
    am(T, 'L007'); T.S.kaufe('pistole'); T.S.kaufe('messer'); for (const [a, g] of [[() => T.S.kaufe('pistole'), 'hat_schon'], [() => T.S.kaufe('messer'), 'hat_schon'], [() => T.S.kaufe_munition('revolver'), 'nicht_im_besitz']]) { const b = hat(T, 'sp:bar'), s1 = T.W.pruefsumme(), e0 = T.ev.length, r = a(); schritte(T, 0);
      if (!r || r.ok !== false || r.grund !== g || hat(T, 'sp:bar') !== b || T.W.pruefsumme() !== s1 || T.ev.length !== e0) f.push('abgelehnt ' + g + ': ' + JSON.stringify(r) + ' kostet ' + (b - hat(T, 'sp:bar'))); }
    if (T.Q.inventar.waffen.filter(w => w === 'messer').length !== 1) f.push('Messer doppelt im Inventar');
    schritte(T, 1); const e1 = T.ev.length, m = T.S.kaufe_munition('pistole'); schritte(T, 1); const E = evs(T, 'waffe_gekauft', e1); if (!m || !m.ok || E.length !== 1 || E[0].daten.waffe !== 'pistole' || E[0].daten.grund !== 'munition' || E[0].daten.betrag !== P.pack_dm * 100) f.push('Ereignis Munitionskauf: ' + JSON.stringify(E.map(e => e.daten)));
    am(T, 'L007', SOLL.haendler_m + 0.05); const b2 = hat(T, 'sp:bar'), r2 = T.S.kaufe_munition('pistole'); if (!r2 || r2.grund !== 'kein_haendler' || hat(T, 'sp:bar') !== b2) f.push('Munition aus 3,05 m: ' + JSON.stringify(r2));
    am(T, 'L007'); T.auto = { id: 'A1' }; const r3 = T.S.kaufe_munition('pistole'); T.auto = null; if (!r3 || r3.grund !== 'im_auto') f.push('Munition aus dem Auto: ' + JSON.stringify(r3));
    T.Q.gewahrsam = { bis: 1e12 }; const r4 = T.S.kaufe_munition('pistole'); T.Q.gewahrsam = null; if (!r4 || r4.grund !== 'gewahrsam') f.push('Munition in Gewahrsam: ' + JSON.stringify(r4)); })();
  // v28: über Mitternacht zählt das Fenster des Vortags (eigene Regel ohne Wirtschaft, Laden mit Ruhetag)
  (() => { const T = welt({ ohneWi: true }), H = { id: 'X', auf: { werktag: [600, 1500], samstag: null, sonntag: null } }; zeit(T, 5, 0, 30); const a = T.S.offen(H); zeit(T, 6, 0, 30); const b = T.S.offen(H); zeit(T, 0, 0, 30); const c = T.S.offen(H);
    if (a !== true || b !== false || c !== false) f.push('Fenster des Vortags: Sa 0:30 ' + a + ', So 0:30 ' + b + ', Mo 0:30 ' + c); })();
  // v5: Trefferchance genau nach der Regel; v23: der Kegel gilt auch ganz nah
  (() => { const T = welt(); for (const w of WN) for (const k of [0, 0.2, 0.34, 0.5, 0.8, 1]) { const d = k * SOLL.waffen[w].reich; if (!gleich(T.S.trefferchance(w, d), p_soll(w, d), 1e-9)) f.push('Trefferchance ' + w + ' ' + d.toFixed(1) + ' m: ' + T.S.trefferchance(w, d)); }
    gib(T, 'pistole'); const m = frei_auf(T, 1); sp(T).blick += Math.PI; const r = T.S.schiesse(); if (!r || r.ziel) f.push('Ziel hinter dem Rücken in 1 m: ' + JSON.stringify(r)); })();
  // v10–v12, v11: Zähler, Zustand, Selbstprüfung
  (() => { const T = welt(); gib(T, 'pistole'); leer_weit(T); T.S.schiesse(); schritte(T, takt_r('pistole')); const m = frei_auf(T, P.reich, { angst: 100, jaehzorn: 0 }); let fehl = 0, n = 0;
    for (let k = 0; k < 40 && !fehl; k++) { ran(T, m, P.reich); const r = T.S.schiesse(); if (r.ok && r.ziel && !r.treffer) fehl++; n++; schritte(T, Math.max(takt_r('pistole'), T.S.munition('pistole').mag ? 0 : rd(P.lade) + 1)); if (st(T, m) && st(T, m).lage === 'tot') break; }
    if (!fehl) { f.push('Fall leer: kein Fehlschuss'); return; } if (T.S.z.leer !== 1 || T.S.z.fehl !== fehl) f.push('Zähler leer ' + T.S.z.leer + ' / daneben ' + T.S.z.fehl + ' statt 1 / ' + fehl);
    const z0 = JSON.stringify(T.S.zustand()); T.S.z.fehl++; const z1 = JSON.stringify(T.S.zustand()); T.S.z.fehl--; if (z0 === z1) f.push('Zustand ohne Fehlschüsse');
    T.S.mun.set('mp', { mag: 1, vorrat: 0 }); if (T.S.pruefe().munition_ohne_waffe !== 1) f.push('Selbstprüfung sieht Munition ohne Waffe nicht'); T.S.mun.delete('mp'); })();
  // v13: ein Toter, der vor dem Abholen aus der Blase fällt, bleibt weg
  (() => { const T = welt(); gib(T, 'sniper'); const m = frei_auf(T, 5); T.S.schiesse(); if (!st(T, m) || st(T, m).lage !== 'tot') { f.push('Fall leer: nicht tot'); return; } const rec = T.N2.rec(m.benannt); T.F.entferne(m, 'test'); schritte(T, 1);
    if (T.N2.wo(rec, T.W.uhr.t + 100 * SOLL.tag) !== null) f.push('aus der Blase gefallener Toter ist unterwegs'); })();
  // Gegenproben Lauf 4 (20 nicht erkannt): Munition nur mit der Waffe im Inventar, auch in derselben Runde; Nahkampfwaffe gewählt: Hand ohne Schusswaffe; gib legt nicht doppelt hin
  (() => { const T = welt(); gib(T, 'pistole'); const I = T.Q.inventar; I.waffen.splice(I.waffen.indexOf('pistole'), 1); const M = T.S.munition('pistole'); if (M.mag || M.vorrat) f.push('Munition ohne Waffe im Inventar: ' + JSON.stringify(M));
    T.S.gib('pistole'); T.S.gib('pistole'); if (I.waffen.filter(w => w === 'pistole').length !== 1) f.push('gib legt die Pistole doppelt ins Inventar'); T.S.waehle('pistole');
    T.K.nimm('messer'); const r = T.S.waehle('messer'); if (!r || !r.ok || T.S.hand() !== null || T.K.hand() !== 'messer') f.push('Messer gewählt: Hand ' + T.S.hand() + ' / ' + T.K.hand()); })();
  // Waffe weg (Festnahme) während des Nachladens: kein Absturz, Nachladen aus; ohne Vorrat lädt ein leeres Magazin nicht (dann „keine Munition“, nicht „lädt“)
  (() => { const T = welt(); gib(T, 'pistole'); leer_weit(T); for (let k = 0; k < P.mag; k++) { T.S.schiesse(); schritte(T, takt_r('pistole')); } if (!T.S.lade_w) { f.push('Fall leer: lädt nicht nach'); return; }
    const I = T.Q.inventar; I.waffen.splice(I.waffen.indexOf('pistole'), 1); try { schritte(T, rd(P.lade) + 3); } catch (e) { f.push('Nachladen ohne Waffe: ' + e.message); return; } if (T.S.lade_w) f.push('Nachladen läuft ohne Waffe weiter'); })();
  (() => { const T = welt(); gib(T, 'pistole'); leer_weit(T); T.S.mun.get('pistole').vorrat = 0; for (let k = 0; k < P.mag; k++) { T.S.schiesse(); schritte(T, takt_r('pistole')); }
    if (T.S.lade_w) f.push('leer ohne Vorrat: lädt'); const r = T.S.schiesse(); if (!r || r.grund !== 'keine_munition') f.push('leer ohne Vorrat: ' + JSON.stringify(r)); })();
  // angeschossen: der Läufer flieht von Anfang an (Zähler „flieht“, nicht „wehrt“); NPC II merkt sich „angeschossen“
  (() => { const T = welt(); gib(T, 'pistole'); const m = frei_auf(T, 3, { angst: 0, jaehzorn: 100 }), w0 = T.K.z.wehrt || 0, fl0 = T.K.z.flieht || 0; const r = T.S.schiesse(); if (!r.treffer || r.tot) { f.push('Fall leer: ' + JSON.stringify(r)); return; }
    if ((T.K.z.wehrt || 0) !== w0 || (T.K.z.flieht || 0) !== fl0 + 1) f.push('angeschossen: wehrt ' + ((T.K.z.wehrt || 0) - w0) + ', flieht ' + ((T.K.z.flieht || 0) - fl0));
    const S = st(T, m), rec = S && S.id && T.N2.rec(S.id); if (!rec) f.push('angeschossen: Fall leer, keine Person in NPC II'); else if (!rec.letzter || rec.letzter.art !== 'angeschossen') f.push('NPC II merkt sich ' + JSON.stringify(rec.letzter)); })();
  // Tote: verletze lehnt ab, die Faust trifft sie nicht
  (() => { const T = welt(); gib(T, 'sniper'); const m = frei_auf(T, 3); T.S.schiesse(); schritte(T, 2); if (!st(T, m) || st(T, m).lage !== 'tot') { f.push('Fall leer: nicht tot'); return; } const e0 = T.ev.length;
    const v = T.K.verletze(m, 10, { art: 'schuss' }); if (!v || v.ok !== false || v.grund !== 'liegt') f.push('verletze am Toten: ' + JSON.stringify(v));
    T.S.waehle('faust'); schritte(T, rd(0.5)); ran(T, m, 1.0); const k = T.K.schlag(); if (k && k.opfer === m.nr) f.push('Faust trifft den Toten'); schritte(T, 1); if (T.ev.slice(e0).some(e => e.daten && e.daten.opfer === m.nr)) f.push('Ereignis am Toten: ' + T.ev.slice(e0).map(e => e.art)); })();
  // jedes Schuss-Ereignis sagt, ob es traf (Pistole auf 30 m: Treffer und Fehlschüsse)
  (() => { const T = welt(); gib(T, 'pistole', 3); const m = frei_auf(T, P.reich, { angst: 100, jaehzorn: 0 }); let n = 0, falsch = 0, tr = 0;
    for (let k = 0; k < 30; k++) { ran(T, m, P.reich); const e0 = T.ev.length, r = T.S.schiesse(); schritte(T, 1); const E = evs(T, 'schuss', e0); if (r.ok && r.ziel) { n++; if (r.treffer) tr++; if (E.length !== 1 || E[0].daten.getroffen !== r.treffer) falsch++; }
      schritte(T, Math.max(takt_r('pistole'), T.S.lade_w ? rd(P.lade) + 1 : 0)); if (st(T, m) && st(T, m).lage !== 'steht') break; }
    if (!n || !tr || tr === n) f.push('Fall leer: ' + tr + ' von ' + n + ' getroffen'); if (falsch) f.push(falsch + ' Schuss-Ereignisse mit falschem „getroffen“'); })();
  // Händler: Munition nur, wenn offen; ohne Wirtschaft schließt das Fenster genau zur letzten Minute; mit der Wirtschaft zählt deren Laden (zu nach einer Pleite)
  (() => { const T = welt(); T.G.schoepfe('sp:bar', 100000, 's', 'entwickler'); zeit(T, 0, 12); am(T, 'L007'); if (!T.S.kaufe('pistole').ok) { f.push('Fall leer: Kauf'); return; } zeit(T, 0, 5); const r = T.S.kaufe_munition('pistole'); if (!r || r.grund !== 'zu') f.push('Munition um 5 Uhr: ' + JSON.stringify(r)); })();
  (() => { const T = welt({ ohneWi: true }), H = WD0.haendler.find(h => h.id === 'L145'), e = H.auf.werktag[1]; zeit(T, 0, Math.floor(e / 60), e % 60); const a = T.S.offen(H); zeit(T, 0, Math.floor((e - 1) / 60), (e - 1) % 60); const b = T.S.offen(H);
    if (a !== false || b !== true) f.push('Schluss ohne Wirtschaft: letzte Minute ' + b + ', Schlussminute ' + a); })();
  (() => { const T = welt(); T.G.schoepfe('sp:bar', 100000, 's', 'entwickler'); zeit(T, 0, 12); am(T, 'L145'); const L = T.Wi.laeden && T.Wi.laeden.get('L145'); if (!L) { f.push('Fall leer: L145 nicht in der Wirtschaft'); return; }
    const auf = L.auf; L.auf = null; const r = T.S.kaufe('pistole'); L.auf = auf; if (!r || r.grund !== 'zu') f.push('Laden der Wirtschaft zu, Händler verkauft: ' + JSON.stringify(r)); })();
  // nur Schwarzgeld reicht; die Faust ist keine Ware; bei gleichem Abstand die kleinere Kennung
  (() => { const T = welt(); T.G.schoepfe('sp:bar', SOLL.waffen.pistole.preis * 100, 'w', 'entwickler'); const B = T.G.stand('sp:bar'); if (B.s) T.G.vernichte('sp:bar', B.s, 'auswaerts'); zeit(T, 0, 12); am(T, 'L007');
    const r = T.S.kaufe('pistole'); if (!r || !r.ok) f.push('nur Schwarzgeld: ' + JSON.stringify(r)); const r2 = T.S.kaufe('faust'); if (!r2 || r2.grund !== 'unbekannt') f.push('Faust kaufen: ' + JSON.stringify(r2)); })();
  (() => { const T0 = welt(), s0 = sp(T0), H0 = WD0.haendler.find(h => h.id === 'L008'); let w = null; for (let k = 0; k < 32 && w === null; k++) { const a = k * Math.PI / 16; if (T0.N.frei(H0.x, H0.y, H0.x + 4 * Math.cos(a), H0.y + 4 * Math.sin(a)) && T0.N.frei(H0.x + 4 * Math.cos(a), H0.y + 4 * Math.sin(a), H0.x, H0.y)) w = a; } void s0;
    if (w === null) { f.push('gleicher Abstand: Fall leer'); return; } const P2 = { x: H0.x + 2 * Math.cos(w), y: H0.y + 2 * Math.sin(w) }, wd = JSON.parse(JSON.stringify(WD0)); wd.haendler = [Object.assign({}, H0), Object.assign({}, H0, { id: 'L001', x: H0.x + 4 * Math.cos(w), y: H0.y + 4 * Math.sin(w) })];
    const T = welt({ wd }); const s = sp(T); s.x = P2.x; s.y = P2.y; const H = T.S.haendler(); if (!H || H.id !== 'L001') f.push('gleicher Abstand: ' + (H && H.id) + ' statt L001'); })();
  // Liegende erschießen: genau ein Treffer-Ereignis, keine zweite Börse (wer seine Börse beim Umhauen behielt, verliert sie beim Erschießen nicht)
  (() => { const T = welt({ leute: 0 }); T.N2.mit_benannten = true; gib(T, 'pistole', 4); let n = 0, ohne = 0, ev = 0, zweite = 0;
    for (let k = 0; k < 40 && ohne < 12; k++) { const m = frei_auf(T, 3, { angst: 100, jaehzorn: 0 }); T.K.verletze(m, 99, { art: 'schlag' }); T.K.verletze(m, 1, { art: 'schlag' }); const S = st(T, m); if (!S || S.lage !== 'umgehauen' || !S.id) { T.F.entferne(m, 'test'); continue; }
      n++; const b0 = T.K.z.boersen, hatte = !!S.boerse_pf; if (!hatte) ohne++; schritte(T, 1); for (let j = 0; j < rd(4) && T.S.lade_w; j++) T.W.schritt(); const e0 = T.ev.length; T.S.waehle('pistole'); ran(T, m, 3); const r = T.S.schiesse(); schritte(T, 2);
      if (!r.treffer || !st(T, m) || st(T, m).lage !== 'tot') { f.push('Liegender nicht erschossen: ' + JSON.stringify(r)); break; } if (evs(T, 'schuss_treffer', e0).filter(e => e.daten.opfer === m.nr).length !== 1) ev++; if (T.K.z.boersen !== b0) zweite++;
      T.F.entferne(m, 'test'); schritte(T, takt_r('pistole')); }
    if (ohne < 8) f.push('Fall leer: ' + ohne + ' Liegende ohne gefallene Börse (von ' + n + ')'); if (ev) f.push(ev + '× nicht genau ein Treffer-Ereignis beim Erschießen eines Liegenden'); if (zweite) f.push(zweite + '× Börse fällt beim Erschießen eines Liegenden'); })();
  // Probelauf in der Welt: dieselben Schüsse auf 20 m mit dem Kern des Stands (src/k3/schuss.js) – im Prüfmodus gegen den veränderten Kern
  (() => { const lauf = mod => { const T = welt({ SK: mod, leute: 1, dichte: 0.5 }); gib(T, 'pistole', 4); const m = frei_auf(T, 20, { angst: 100, jaehzorn: 0 }); const z = [];
      for (let k = 0; k < 30; k++) { ran(T, m, 20); const r = T.S.schiesse(); z.push(r.ok ? (r.treffer ? 1 : 0) : 'x'); const S = T.K.k.get(m.nr); if (S) S.leben = S.max; schritte(T, Math.max(takt_r('pistole'), T.S.lade_w ? rd(P.lade) + 1 : 0)); if (st(T, m) && st(T, m).lage !== 'steht') break; }
      return z.join('') + ':' + T.W.pruefsumme(); };
    const a = lauf(SK), b = lauf(require(path.join(ROOT, 'src/k3/schuss.js'))); if (!/1/.test(a) || !/0/.test(a.split(':')[0])) f.push('Probelauf: Fall leer ' + a); if (a !== b) f.push('Probelauf weicht vom Kern des Stands ab'); })();
  pruef(PRUEF[10], f, 'Liegende erschießbar, Tote nicht, Umgestoßene getroffen; Schaden gedeckelt; Tote erzählen nichts; Nachladen nach Wechsel, nach Munitionskauf, ohne Vorrat, beim Nachladen; Takt beim Wechsel; eine Hand beidseitig; kein Kauf durch die Wand; abgelehnte Käufe kosten nichts; Munitionskauf mit Abstand, Sperren, Ereignis; Fenster des Vortags; Trefferchance genau; Kegel nah; Zähler, Zustand, Selbstprüfung; Toter aus der Blase');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-schuss-mutationen.cjs'))) {
  const MU = require('./k3-schuss-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'schuss-mut-'));
  log('Gegenproben (Mutationen, test/k3-schuss-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    const args = [__filename, '--mutation', '--kern', datei.endsWith('schuss.js') ? fdat : KERN, '--nahkampf', datei.endsWith('nahkampf.js') ? fdat : NKERN];
    const p = cp.spawn(process.execPath, args); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/schuss-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
