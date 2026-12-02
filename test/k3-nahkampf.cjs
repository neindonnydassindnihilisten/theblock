// THE BLOCK – Prüfung Nahkampf: Fäuste, Schlag- und Stichwaffen, Umhauen, Geldbörse fällt (Ausbau-Lauf C 3, 28.11.2026, Auftrag 2026-11-28-0212-ausbau-c;
// Bauzettel docs/plan/bauzettel-nahkampf-ab.md, Abschnitt 5). Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/nahkampf-ausgangswert.txt).
// Gegenproben sind Mutationen des Kerns (F65) in test/k3-nahkampf-mutationen.cjs; eine Mutation zählt nur, wenn der verfälschte Kern lädt und eine Prüfung rot wird (F68),
// im selben Modus wie der Vergleichslauf (F73). Sollwerte in SOLL (F66): Schaden, Takt, Reichweiten, Zeiten, Beträge rechnet der Test selbst, nie aus Feldern des Kerns.
// Jeder Fall prüft zuerst, dass er etwas enthält (F69, F80); Vorher-Werte als Zahl kopiert (F69); jede Welt eigene Daten (F71); Grenzen genau und beidseitig (F70, LC2).
// Welt wie die Probe-Spieldatei (F58): derselbe Zusammenbau (gesamt.js baue) mit dem Objekt D der Gamedesign-Probe, dazu Leben und Nahkampf über ihre verknuepfe().
// Aufruf: node test/k3-nahkampf.cjs [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const K3 = lade('fundament'), GM = lade('geld'), LM = lade('leben');
const A_ = process.argv, MUT = A_.includes('--mutation');
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/nahkampf.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['K1 Waffen und Besitz', 'K2 Ziel', 'K3 Takt und Sperren', 'K4 Treffer und Haltung', 'K5 Umstoßen', 'K6 Umgehauen', 'K7 Gegner', 'K8 Geldbörse', 'K9 Aufheben und Zurück', 'K10 Zustände, Gleichlauf, Langlauf', 'K11 Befunde des zweiten Prüfers (Lauf 4)'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  waffen: { faust: { schaden: 8, takt: 0.3, reich: 1.2, art: 'schlag', stoss: false }, schlagring: { schaden: 11, takt: 0.3, reich: 1.2, art: 'schlag', stoss: false },
    baseball: { schaden: 21, takt: 0.6, reich: 1.7, art: 'schlag', stoss: true }, messer: { schaden: 10, takt: 0.3, reich: 1.3, art: 'stich', stoss: false }, machete: { schaden: 26, takt: 0.5, reich: 1.6, art: 'stich', stoss: false } },
  blick_grad: 60, leben: 100, leben_alt: 40,
  gegner: { schaden: 8, takt_s: 1, reich: 1.5, ablassen_s: 20, ablassen_m: 10, flieht_bis: 30 }, abholen_s: 60, versorgt_tage: 3, flucht_schwere: 2,
  boden_s: 2, ko_s: 20, auf_leben: 30, gehtempo: 1.3, boerse_p: 0.5, beute_dm: { arm: [5, 40], einfach: [20, 120], wohlhabend: [50, 300] }, aufheben_m: 2, erinnerung: -60,
  ereignis: { reichweite: 30, dauer: 60, von: 'spieler' }, arten: ['nahkampf_treffer', 'nahkampf_umgehauen', 'geldboerse_faellt', 'geldboerse_genommen'],
  runden_je_s: 30, tag: 86400,
  // seit C4 (Auftrag 2026-11-29-1203-ausbau-c): npc.js, polizei.js, npc2.js nur mit Block AUSBAU-C (neue Tat-Arten der Kampfreaktion)
  nur_block: ['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/npc2.js', 'src/k3/polizei2.js'],   // polizei2.js: Block AUSBAU-C des Pakets C8 (Lauf 6, 29.11.)
  unberuehrt: { f9005ac: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html'],
    '13134d9': ['src/k3/leben.js'] }
};
const WN = Object.keys(SOLL.waffen), RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const erg = [], MESS = [];
// Gegenprobe (--mutation): die erste rote Prüfung genügt (Fassung 2, 29.11.2026 – der volle Lauf dauerte über zwei Stunden); der unveränderte Kern läuft immer ganz
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); } log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
// eine Prüfung, die an einem falschen Kern abbricht, ist rot (und die übrigen laufen weiter)
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ').replace(/\s+/g, ' ').slice(0, 240)], 'abgebrochen'); } }
log('=== Prüfung Nahkampf (test/k3-nahkampf.cjs) ===');
let NK; try { NK = require(KERN); if (!NK.Nahkampf || !NK.verknuepfe) throw new Error('kein Nahkampf im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/nahkampf-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const GO = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/geld-orte.json'), 'utf8'));

// ---------- Welt: derselbe Zusammenbau wie die Probe (gesamt.js baue), Daten = Objekt D der Gamedesign-Probe (F58); jede Welt eigene Daten (F71) ----------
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
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 31, start: (o.tag ?? 0) * SOLL.tag + (o.stunde ?? 10) * 3600, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: o.x ?? 1100.5, y: o.y ?? 1728.7, blick: 0, tempo: 0 }, leute: o.leute ?? 0, dichte: o.dichte ?? 0 });
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.benutzt = new Set();
  if (!o.leute) T.N2.mit_benannten = false;                             // in den gestellten Szenen keine Benannten, die von selbst erscheinen (nur die gestellten Läufer)
  if (!o.ohneLeben) T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  if (!o.ohneKampf) T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: o.ohneNpc2 ? null : T.N2, G: o.ohneGeld ? null : T.G, L: T.L || null, Q: o.ohneInventar ? null : T.Q, im_auto: () => !!T.auto });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
// ein gestellter Läufer auf einem eigenen Gehwegstück nahe (x, y) mit festem Profil; o.kante: ein bestimmtes Stück, o.s: Stelle auf dem Stück
function stell(T, o = {}) {
  const F = T.F, x = o.x ?? 1100.5, y = o.y ?? 1728.7; let g = null;
  if (o.kante !== undefined) g = F.gehwege.find(q => q.i === o.kante);
  else { let bd = 1e9; for (const q of F.gehwege) { if (q.l < 20 || T.benutzt.has(q.i)) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; g = q; } } T.benutzt.add(g.i); }
  const m = F.neu(g.i, o.s ?? g.l / 2, true); m.v = 1.3; m.seite = 0.5; m.kante_test = g.i;
  m.npc = { gruppe: 'Normale', frau: false, alter: o.alter || 'mittel', angst: o.angst ?? 0, jaehzorn: o.jaehzorn ?? 100, gesetz: 50 };   // Vorgabe: wehrt sich (bleibt stehen)
  // der Spieler kommt mit (sonst räumt die Blase den Läufer ab 130 m weg) – 4 m daneben, außer Reichweite jeder Waffe
  if (!o.fern) { const q = F.lage(m), s = sp(T); s.x = q.x + 4; s.y = q.y; }
  return m;
}
// der Spieler tritt d Meter an den Läufer heran (aus einer Richtung ohne Wand) und schaut ihn an; grad: Blick so viele Grad daneben
// ein eigenes Gehwegstück nahe (x, y), ohne dass ein Läufer dort stehen bleibt
const kante_bei = (T, o = {}) => { const m = stell(T, o), k = m.kante_test; T.F.entferne(m, 'test'); return k; };
function ran(T, m, d = 1.0, grad = 0, phi = null) {
  const q = T.F.lage(m);
  if (phi === null) { phi = m.phi_test; if (phi !== undefined && !T.N.frei(q.x + 3 * Math.cos(phi), q.y + 3 * Math.sin(phi), q.x, q.y)) phi = undefined;   // der Läufer ist weitergegangen: neu suchen
    if (phi === undefined) { for (let k = 0; k < 8; k++) { const w = k * Math.PI / 4; if (T.N.frei(q.x + 3 * Math.cos(w), q.y + 3 * Math.sin(w), q.x, q.y)) { phi = w; break; } } if (phi === undefined) throw new Error('kein freier Platz am Läufer'); m.phi_test = phi; } }
  const s = sp(T); s.x = q.x + d * Math.cos(phi); s.y = q.y + d * Math.sin(phi); s.blick = phi + Math.PI + grad * Math.PI / 180; return q;
}
const nimmw = (T, w) => { if (w !== 'faust') T.K.nimm(w); const r = T.K.waehle(w); if (!r || !r.ok) throw new Error('Waffe ' + w + ' lässt sich nicht wählen'); };
// n Treffer im Takt der Waffe (der Spieler bleibt dran); gibt die Antworten zurück
function hau(T, m, w, n = 1, d = 1.0) { nimmw(T, w); const R = []; for (let i = 0; i < n; i++) { ran(T, m, d); R.push(T.K.schlag()); schritte(T, rd(SOLL.waffen[w].takt)); } return R; }
const abstand = (T, m) => { const q = T.F.lage(m), s = sp(T); return Math.hypot(q.x - s.x, q.y - s.y); };
const st = (T, m) => T.K.stand(m);
const bar = T => { const B = T.G.stand('sp:bar'); return { s: B.s, w: B.w }; };
const hat = (T, id) => { const S = T.G.stand(id); return S ? S.s + S.w : 0; };
const topf_von = (T, m) => { const r = T.N2.rec(m.benannt); return r.neu ? 'hh:' + r.haus : 'p:' + r.id; };
const leer = T => { for (const m of [...T.F.leute]) T.F.entferne(m, 'test'); schritte(T, 1); };   // alle Läufer weg (zwischen zwei Szenen)
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const evz = (T, ab = 0) => T.ev.slice(ab).filter(e => SOLL.arten.includes(e.art)).length;
const gleich = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
// umhauen mit dem Baseballschläger: Alte (40) nach 2 Treffern; gibt die letzte Antwort zurück
function um(T, m, w = 'baseball', vorher = null) { let r = null; for (let i = 0; i < 20; i++) { nimmw(T, w); ran(T, m, 1.0); if (vorher) vorher(); r = T.K.schlag(); if (r && r.treffer) r.topf_danach = m.benannt && T.N2 && T.N2.rec(m.benannt) ? hat(T, topf_von(T, m)) : 0; schritte(T, rd(SOLL.waffen[w].takt)); if (!r.ok || !r.treffer) throw new Error('um(): kein Treffer (' + JSON.stringify(r) + ')'); if (r.opfer !== m.nr) throw new Error('um(): falsches Opfer getroffen'); if (r.umgehauen) return r; } throw new Error('um(): nicht umgehauen'); }
// so lange Alte umhauen, bis einer seine Börse fallen lässt (höchstens n Versuche)
function mit_boerse(T, o = {}, n = 24) { for (let i = 0; i < n; i++) { const m = stell(T, Object.assign({ alter: 'alt' }, o)), r = um(T, m, o.waffe || 'baseball'); if (r.boerse_pf > 0) return { m, r }; } throw new Error('Fall leer: in ' + n + ' Versuchen keine Börse'); }

// ---------- K1 Waffen und Besitz ----------
versuch(0, () => {
  const f = [], T = welt(), K = T.K, inv = () => T.Q.inventar.waffen;
  if (K.hand() !== 'faust') f.push('Start nicht mit der Faust: ' + K.hand());
  const namen = Object.keys(K.R.waffen).sort().join(','); if (namen !== WN.slice().sort().join(',')) f.push('Waffenliste ' + namen);
  const s0 = T.W.pruefsumme();
  for (const [aufruf, grund] of [[() => K.nimm('laser'), 'unbekannt'], [() => K.waehle('laser'), 'unbekannt'], [() => K.nimm('faust'), 'hat_schon'], [() => K.waehle('messer'), 'nicht_im_besitz'], [() => K.nimm(), 'unbekannt'], [() => K.waehle('platzhalter'), 'unbekannt']]) {
    const r = aufruf(); if (!r || r.ok !== false || r.grund !== grund) f.push('falscher Aufruf: ' + JSON.stringify(r) + ' statt ' + grund); }
  if (T.W.pruefsumme() !== s0 || inv().length || K.hand() !== 'faust') f.push('abgelehnte Aufrufe ändern etwas');
  for (const w of WN) if (w !== 'faust') {
    const r = K.nimm(w); if (!r || !r.ok || !inv().includes(w)) f.push('nimm ' + w + ': ' + JSON.stringify(r));
    const n = inv().length, r2 = K.nimm(w); if (!r2 || r2.ok !== false || r2.grund !== 'hat_schon' || inv().length !== n) f.push('nimm ' + w + ' zweimal');
    const r3 = K.waehle(w); if (!r3 || !r3.ok || K.hand() !== w) f.push('waehle ' + w + ': ' + JSON.stringify(r3) + ' Hand ' + K.hand());
  }
  if (inv().length !== 4) f.push('Inventar hat ' + inv().length + ' statt 4 Waffen');
  const rf = K.waehle('faust'); if (!rf || !rf.ok || K.hand() !== 'faust') f.push('Faust lässt sich nicht wählen');
  // Inventar mit fremdem Eintrag (Platzhalter von Polizei II) stört nicht
  inv().push('platzhalter'); K.waehle('machete'); if (K.hand() !== 'machete') f.push('Hand nach Platzhalter im Inventar: ' + K.hand());
  // Festnahme (Polizei II) leert das Inventar: Faust – und der Schlag kostet den Schaden der Faust
  T.Q.festnahme(); if (K.hand() !== 'faust') f.push('nach der Festnahme Hand ' + K.hand());
  if (T.Q.gewahrsam) { T.Q.gewahrsam = null; } if (T.Q.drin) T.Q.drin = null;
  const m = stell(T); ran(T, m); schritte(T, 30); ran(T, m); const r = K.schlag(); if (!r || !r.ok || !r.treffer || r.schaden !== SOLL.waffen.faust.schaden || r.waffe !== 'faust') f.push('Schlag nach der Festnahme: ' + JSON.stringify(r));
  // Tod (Leben) leert das Inventar: Faust
  const T2 = welt(); T2.K.nimm('baseball'); T2.K.waehle('baseball'); if (T2.K.hand() !== 'baseball') f.push('Fall leer: Baseballschläger nicht in der Hand');
  T2.L.schaden(100, 'schuss'); if (T2.K.hand() !== 'faust') f.push('nach dem Tod Hand ' + T2.K.hand());
  // ohne Inventar: nur die Faust
  const T3 = welt({ ohneInventar: true }), r5 = T3.K.nimm('messer'); if (!r5 || r5.ok !== false || r5.grund !== 'kein_inventar' || T3.K.hand() !== 'faust') f.push('ohne Inventar: ' + JSON.stringify(r5));
  pruef(PRUEF[0], f, 'fünf Waffen, nimm und waehle, 6 falsche Aufrufe ändern nichts, Faust immer; nach Festnahme und Tod Faust (Schlag kostet 8); ohne Inventar nur die Faust');
});

// ---------- K2 Ziel ----------
versuch(1, () => {
  const f = [], T = welt({ ohneLeben: true }), K = T.K; let n = 0;
  for (const w of WN) {
    const S = SOLL.waffen[w], m = stell(T); nimmw(T, w); schritte(T, 30);
    const e0 = T.ev.length, z0 = K.z.luft;
    ran(T, m, S.reich + 0.05); let r = K.schlag();
    if (!r || !r.ok || r.treffer !== false) f.push(w + ' trifft auf ' + (S.reich + 0.05) + ' m: ' + JSON.stringify(r));
    if (st(T, m) || evz(T, e0) || K.z.luft !== z0 + 1 || m.benannt) f.push(w + ': Luftschlag hinterlässt etwas');
    schritte(T, 30); ran(T, m, S.reich); r = K.schlag();
    if (!r || !r.ok || !r.treffer || r.opfer !== m.nr) f.push(w + ' trifft nicht auf genau ' + S.reich + ' m: ' + JSON.stringify(r)); else n++;
    schritte(T, 30); ran(T, m, S.reich - 0.05); r = K.schlag();
    if (!r || !r.treffer) f.push(w + ' trifft nicht auf ' + (S.reich - 0.05) + ' m');
  }
  if (n !== WN.length) f.push('Fall leer: nur ' + n + ' Waffen an der Grenze getroffen');
  // Blick: 60° beidseitig, genau und knapp daneben
  nimmw(T, 'faust');
  for (const [grad, soll] of [[61, false], [-61, false], [60, true], [-60, true], [59, true], [-59, true], [179, false]]) {
    const m = stell(T); schritte(T, 30); ran(T, m, 1.0, grad); const r = K.schlag();
    if (!r || !r.ok || !!r.treffer !== soll) f.push('Blick ' + grad + '°: ' + (r && r.treffer ? 'Treffer' : 'kein Treffer'));
  }
  // aus acht Richtungen (der Winkel läuft über ±180° hinaus): der Angeschaute wird getroffen, wo keine Wand dazwischen ist
  { let n = 0; for (let k = 0; k < 8; k++) { const m = stell(T), w = k * Math.PI / 4, q = T.F.lage(m); if (!T.N.frei(q.x + 3 * Math.cos(w), q.y + 3 * Math.sin(w), q.x, q.y)) { T.F.entferne(m, 'test'); continue; }
      schritte(T, 30); ran(T, m, 1.0, 0, w); const r = K.schlag(); n++; if (!r || !r.treffer || r.opfer !== m.nr) f.push('aus Richtung ' + k * 45 + '° kein Treffer'); T.F.entferne(m, 'test'); }
    if (n < 4) f.push('Fall leer: nur ' + n + ' freie Richtungen'); }
  // Wand: ein Läufer, neben dem in 1,5 m eine Wand liegt – von dort kein Treffer mit dem Baseballschläger (1,7 m), von der freien Seite schon
  nimmw(T, 'baseball'); let wand = null;
  for (const g of T.F.gehwege) { if (g.l < 20 || Math.hypot(g.x - 1100, g.y - 1700) > 400) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
    for (let k = 0; k < 8 && !wand; k++) { const w = k * Math.PI / 4; if (!T.N.frei(p.x + 1.5 * Math.cos(w), p.y + 1.5 * Math.sin(w), p.x, p.y)) wand = { g, w }; } if (wand) break; }
  if (!wand) f.push('Fall leer: kein Gehweg mit Wand in 1,5 m');
  else { const m = stell(T, { kante: wand.g.i }); schritte(T, 30); ran(T, m, 1.5, 0, wand.w); let r = K.schlag();
    if (!r || !r.ok || r.treffer !== false) f.push('Treffer durch die Wand: ' + JSON.stringify(r));
    schritte(T, 30); ran(T, m, 1.5); r = K.schlag(); if (!r || !r.treffer) f.push('Wand-Fall: von der freien Seite kein Treffer'); }
  // der Nähere von zweien – einmal ist er der zuerst, einmal der zuletzt Angelegte
  nimmw(T, 'faust');
  for (const zuerst of [true, false]) {
    const a = stell(T), b = stell(T, { kante: a.kante_test, s: T.F.K[a.kante_test][3] / 2 + 0.6 }), nah = zuerst ? a : b, fern = zuerst ? b : a;
    schritte(T, 30); const qn = T.F.lage(nah), qf = T.F.lage(fern), s = sp(T), ux = (qn.x - qf.x) / Math.hypot(qn.x - qf.x, qn.y - qf.y), uy = (qn.y - qf.y) / Math.hypot(qn.x - qf.x, qn.y - qf.y);
    s.x = qn.x + ux * 0.5; s.y = qn.y + uy * 0.5; s.blick = Math.atan2(-uy, -ux);
    if (!(abstand(T, nah) < abstand(T, fern) && abstand(T, fern) <= 1.2)) f.push('Fall leer: zwei Läufer nicht beide in Reichweite');
    const r = K.schlag(); if (!r || !r.treffer || r.opfer !== nah.nr) f.push('von zweien nicht der Nähere getroffen (' + (zuerst ? 'zuerst' : 'zuletzt') + ' angelegt)');
  }
  // Umgehauene zählen nicht: der Schlag geht auf den Nächsten dahinter
  { schritte(T, 30); const a = stell(T, { alter: 'alt' }), b = stell(T, { kante: a.kante_test, s: T.F.K[a.kante_test][3] / 2 + 0.6 }); b.v = 0; um(T, a); if (st(T, a).lage !== 'umgehauen') f.push('Fall leer: nicht umgehauen');
    nimmw(T, 'baseball'); schritte(T, 30); const qa = T.F.lage(a), qb = T.F.lage(b), s = sp(T), l = Math.hypot(qa.x - qb.x, qa.y - qb.y), ux = (qa.x - qb.x) / l, uy = (qa.y - qb.y) / l;
    s.x = qa.x + ux * 0.5; s.y = qa.y + uy * 0.5; s.blick = Math.atan2(-uy, -ux);
    const r = K.schlag(); if (!r || !r.treffer || r.opfer !== b.nr) f.push('Schlag über einen Umgehauenen hinweg: ' + JSON.stringify(r));
    if (st(T, a).leben !== 0) f.push('Umgehauener hat Leben ' + st(T, a).leben); }
  // Ereignis eines Treffers: Feld für Feld (LC2)
  { const m = stell(T); nimmw(T, 'messer'); schritte(T, 30); const q = ran(T, m), e0 = T.ev.length, r = K.schlag(); schritte(T, 2); const E = evs(T, 'nahkampf_treffer', e0);
    if (E.length !== 1) f.push('Ereignis nahkampf_treffer ' + E.length + '-mal');
    else { const e = E[0], d = e.daten || {}; if (!gleich(e.x, q.x, 0.01) || !gleich(e.y, q.y, 0.01) || e.reichweite !== SOLL.ereignis.reichweite || e.dauer !== SOLL.ereignis.dauer || e.von !== SOLL.ereignis.von) f.push('Ereignis-Kopf falsch: ' + JSON.stringify([e.x, e.y, e.reichweite, e.dauer, e.von]));
      if (d.opfer !== m.nr || d.waffe !== 'messer' || d.schaden !== SOLL.waffen.messer.schaden || d.leben !== SOLL.leben - SOLL.waffen.messer.schaden) f.push('Ereignis-Daten falsch: ' + JSON.stringify(d)); }
    if (r.schaden !== SOLL.waffen.messer.schaden || r.leben !== SOLL.leben - SOLL.waffen.messer.schaden || r.waffe !== 'messer' || r.umgehauen !== false) f.push('Rückgabe falsch: ' + JSON.stringify(r)); }
  pruef(PRUEF[1], f, 'Reichweite je Waffe genau, 5 cm darunter und darüber (5 Waffen); Blick 60° beidseitig; Wand; der Nähere von zweien (beide Reihenfolgen); über Umgehauene hinweg; Luftschlag ohne Spur; Ereignis Feld für Feld');
});

// ---------- K3 Takt und Sperren ----------
versuch(2, () => {
  const f = [], T = welt({ ohneLeben: true }), K = T.K;
  for (const w of WN) {
    const n = rd(SOLL.waffen[w].takt), m = stell(T); nimmw(T, w); schritte(T, 30); ran(T, m, 1.0);
    let r = K.schlag(); if (!r || !r.treffer) { f.push('Fall leer: ' + w + ' trifft nicht'); continue; }
    const l0 = st(T, m).leben, z0 = K.z.schlaege;
    for (let k = 1; k < n; k++) { schritte(T, 1); ran(T, m, 1.0); r = K.schlag(); if (!r || r.ok !== false || r.grund !== 'takt') { f.push(w + ': Schlag nach ' + k + ' von ' + n + ' Runden nicht abgelehnt'); break; } }
    if (st(T, m).leben !== l0 || K.z.schlaege !== z0) f.push(w + ': abgelehnter Schlag ändert etwas');
    schritte(T, 1); ran(T, m, 1.0); r = K.schlag(); if (!r || !r.ok || !r.treffer) f.push(w + ': Schlag nach genau ' + n + ' Runden abgelehnt (' + JSON.stringify(r) + ')');
  }
  // auch nach einem Luftschlag
  { nimmw(T, 'baseball'); schritte(T, 30); const s = sp(T); s.x = 1300; s.y = 1500; let r = K.schlag(); if (!r || !r.ok || r.treffer !== false) f.push('Fall leer: kein Luftschlag');
    schritte(T, rd(0.6) - 1); r = K.schlag(); if (!r || r.grund !== 'takt') f.push('nach Luftschlag kein Takt'); schritte(T, 1); r = K.schlag(); if (!r || !r.ok) f.push('nach Luftschlag und vollem Takt abgelehnt'); }
  // Sperren: Krankenhaus, Gewahrsam, drinnen, Fahrgast, im Auto, im Liegen – abgelehnt ändert nichts (ganzer Zustand, LC2)
  const TS = welt(), KS = TS.K; let nS = 0;
  const faelle = [
    ['gewahrsam', () => { TS.Q.gewahrsam = { bis: 1e12 }; }, () => { TS.Q.gewahrsam = null; }],
    ['drin', () => { TS.Q.drin = { art: 'test' }; }, () => { TS.Q.drin = null; }],
    ['fahrgast', () => { TS.fahrgast.fahrt = { test: 1 }; }, () => { TS.fahrgast.fahrt = null; }],
    ['im_auto', () => { TS.auto = { id: 'A1', farbe: 1 }; }, () => { TS.auto = null; }],
    ['liegt', () => { TS.L.sturz(12); }, () => { schritte(TS, rd(0.7)); }]];
  for (const [grund, an, aus] of faelle) {
    const m = stell(TS, { angst: 100, jaehzorn: 0 }); nimmw(TS, 'faust'); schritte(TS, 30); ran(TS, m, 1.0); an();
    if (grund === 'liegt' && !TS.L.liegt()) f.push('Fall leer: Spieler liegt nicht');
    const s0 = TS.W.pruefsumme(), e0 = TS.ev.length, r = KS.schlag(), r2 = KS.hebe_auf();
    if (!r || r.ok !== false || r.grund !== grund) f.push(grund + ': Schlag nicht abgelehnt (' + JSON.stringify(r) + ')'); else nS++;
    if (!r2 || r2.ok !== false || r2.grund !== grund) f.push(grund + ': Aufheben nicht abgelehnt (' + JSON.stringify(r2) + ')');
    if (TS.W.pruefsumme() !== s0 || st(TS, m) || evz(TS, e0)) f.push(grund + ': abgelehnter Schlag ändert etwas');
    aus(); ran(TS, m, 1.0); const r3 = KS.schlag(); if (!r3 || !r3.treffer) f.push(grund + ': danach kein Treffer (' + JSON.stringify(r3) + ')');
  }
  { const m = stell(TS, { angst: 100, jaehzorn: 0 }); schritte(TS, 30); TS.L.schaden(100, 'entwickler'); if (!TS.L.krankenhaus) f.push('Fall leer: nicht im Krankenhaus');
    ran(TS, m, 1.0); const s0 = TS.W.pruefsumme(), r = KS.schlag(); if (!r || r.ok !== false || r.grund !== 'krankenhaus') f.push('Krankenhaus: Schlag nicht abgelehnt'); else nS++;
    if (TS.W.pruefsumme() !== s0 || st(TS, m)) f.push('Krankenhaus: abgelehnter Schlag ändert etwas'); }
  if (nS !== 6) f.push('nur ' + nS + ' von 6 Sperren geprüft');
  pruef(PRUEF[2], f, 'Takt je Waffe auf die Runde genau (9, 9, 18, 6, 15 Runden), auch nach Luftschlag; 6 Sperren (Krankenhaus, Gewahrsam, drinnen, Fahrgast, im Auto, im Liegen): Schlag und Aufheben abgelehnt, nichts geändert, danach Treffer');
});

// ---------- K4 Treffer und Haltung ----------
versuch(3, () => {
  const f = [], T = welt({ ohneLeben: true }), K = T.K;
  for (const w of WN) for (const alt of [false, true]) {
    const m = stell(T, { alter: alt ? 'alt' : 'mittel', angst: 100, jaehzorn: 0 }), max = alt ? SOLL.leben_alt : SOLL.leben, r = hau(T, m, w)[0], S = st(T, m);
    if (!r.treffer || r.schaden !== SOLL.waffen[w].schaden || r.leben !== max - SOLL.waffen[w].schaden || !S || S.leben !== r.leben || S.max !== max) f.push(w + (alt ? ' alt' : '') + ': ' + JSON.stringify(r) + ' Stand ' + JSON.stringify(S && [S.leben, S.max]));
  }
  // nie unter 0: Alter (40) und zweimal Machete (26)
  { const m = stell(T, { alter: 'alt' }), R = hau(T, m, 'machete', 2); if (R[1].leben !== 0 || R[1].schaden !== SOLL.leben_alt - SOLL.waffen.machete.schaden || st(T, m).leben !== 0) f.push('unter 0 oder falscher Rest: ' + JSON.stringify(R[1])); }
  // Beförderung und Erinnerung: einmal, −60
  { const m = stell(T), b0 = T.N2.z.befoerdert; if (m.benannt) f.push('Fall leer: schon benannt'); hau(T, m, 'faust');
    const r = m.benannt && T.N2.rec(m.benannt); if (!r) f.push('nach dem Treffer keine Person'); else {
      if (!r.letzter || r.letzter.art !== 'geschlagen') f.push('Vorfall ' + JSON.stringify(r.letzter)); if (!gleich(T.N2.mag(r.id), SOLL.erinnerung, 0.5)) f.push('Erinnerung ' + T.N2.mag(r.id).toFixed(1));
      hau(T, m, 'faust', 2); if (!gleich(T.N2.mag(r.id), SOLL.erinnerung, 0.5)) f.push('Erinnerung nach drei Treffern ' + T.N2.mag(r.id).toFixed(1)); if (T.N2.z.befoerdert !== b0 + 1) f.push('befördert ' + (T.N2.z.befoerdert - b0) + '-mal'); } }
  // Haltung: Jähzorn 100 / Angst 0 wehrt sich immer, umgekehrt nie, Alte nie; 60 / 40 → Anteil 0,6
  const haltung = (o) => { const m = stell(T, Object.assign({ kante: T.kh }, o)); const r = hau(T, m, 'faust')[0], h = st(T, m).haltung; if (r.haltung !== h) f.push('Rückgabe haltung ' + r.haltung + ' statt ' + h); T.F.entferne(m, 'test'); return h; };
  T.kh = kante_bei(T);
  let w1 = 0, w2 = 0, w3 = 0, w4 = 0; const N = 300;
  for (let i = 0; i < 12; i++) { if (haltung({ jaehzorn: 100, angst: 0 }) === 'wehrt') w1++; if (haltung({ jaehzorn: 0, angst: 100 }) === 'wehrt') w2++; if (haltung({ jaehzorn: 100, angst: 0, alter: 'alt' }) === 'wehrt') w3++; }
  if (w1 !== 12) f.push('Jähzorn 100, Angst 0: nur ' + w1 + ' von 12 wehren sich'); if (w2) f.push('Jähzorn 0, Angst 100: ' + w2 + ' wehren sich'); if (w3) f.push('Alte: ' + w3 + ' wehren sich');
  for (let i = 0; i < N; i++) if (haltung({ jaehzorn: 60, angst: 40 }) === 'wehrt') w4++;
  if (Math.abs(w4 / N - 0.6) > 0.08) f.push('Jähzorn 60, Angst 40: Anteil wehrt sich ' + (w4 / N).toFixed(2) + ' statt 0,60');
  MESS.push('Jähzorn 60 / Angst 40: ' + Math.round(w4 / N * 100) + ' % wehren sich (Soll 60 %)');
  // Flucht: weg vom Spieler; wer sich wehrt, bleibt stehen
  { const m = stell(T, { jaehzorn: 0, angst: 100 }); hau(T, m, 'faust'); const d0 = abstand(T, m), r = T.N.r.get(m.nr); if (!r || r.art !== 'fliehen') f.push('keine Reaktion fliehen: ' + JSON.stringify(r && r.art));
    schritte(T, 90); if (!(abstand(T, m) > d0 + 3)) f.push('Flüchtender nach 3 s nur ' + (abstand(T, m) - d0).toFixed(1) + ' m weiter weg');
    const m2 = stell(T, { jaehzorn: 100, angst: 0 }); hau(T, m2, 'faust'); const q0 = T.F.lage(m2); schritte(T, 60); const q1 = T.F.lage(m2);
    if (st(T, m2).haltung !== 'wehrt' || !st(T, m2).kaempft || Math.hypot(q1.x - q0.x, q1.y - q0.y) > 0.01) f.push('wer sich wehrt, bleibt nicht stehen'); }
  // angesprochen (NPC II hält ihn), dann geschlagen: der Halt endet; nach dem Kampf geht er mit seinem Tempo von vorher (1,5)
  { const m = stell(T, { jaehzorn: 100, angst: 0 }); m.v = 1.5; ran(T, m, 1.0); T.N2.ansprechen(m); if (!(T.N2.steht.has(m.nr) || T.N.r.has(m.nr))) f.push('Fall leer: Ansprechen hält nicht');
    if (T.N2.steht.has(m.nr)) { hau(T, m, 'faust'); ran(T, m, 6); schritte(T, rd(SOLL.gegner.ablassen_s) + 150); if (T.N2.steht.has(m.nr)) f.push('Halt von NPC II bleibt nach dem Schlag'); if (!gleich(m.v, 1.5)) f.push('nach Halt und Kampf Tempo ' + m.v + ' statt 1,5'); } else f.push('Fall leer: kein Halt nach dem Ansprechen'); }
  { const m = stell(T, { jaehzorn: 0, angst: 100 }); m.v = 1.5; ran(T, m, 1.0); T.N2.ansprechen(m); if (T.N2.steht.has(m.nr)) { hau(T, m, 'faust'); if (T.N2.steht.has(m.nr)) f.push('Halt von NPC II bleibt bei der Flucht'); } else f.push('Fall leer: kein Halt (Flucht)'); }
  // schon auf der Flucht (Reaktion von NPC I läuft), dann geschlagen: danach wieder das Gehtempo von vorher (1,5), nicht das Fluchttempo
  { const m = stell(T, { jaehzorn: 0, angst: 100 }); m.v = 1.5; ran(T, m, 1.0); T.N.starte(m, 'fliehen', 1, [sp(T).x, sp(T).y], 0); if (!(m.v > 3)) f.push('Fall leer: flieht nicht'); hau(T, m, 'faust');
    let ende = false; for (let k = 0; k < 40 * RD && !ende; k++) { schritte(T, 1); ende = !T.N.r.has(m.nr) || !T.F.leute.includes(m); }
    if (T.F.leute.includes(m) && !gleich(m.v, 1.5)) f.push('nach der Flucht Tempo ' + m.v + ' statt 1,5'); }
  // einer, der ohne Reaktion stand (Tempo 0), geht nach der Flucht mit dem Gehtempo 1,3 weiter – niemand bleibt für immer stehen
  { const m = stell(T, { jaehzorn: 0, angst: 100 }); m.v = 0; hau(T, m, 'faust'); let ende = false; for (let k = 0; k < 40 * RD && !ende; k++) { schritte(T, 1); ende = !T.N.r.has(m.nr); }
    if (!ende) f.push('Fall leer: Flucht endet nicht'); else if (T.F.leute.includes(m) && !gleich(m.v, SOLL.gehtempo)) f.push('nach der Flucht Tempo ' + m.v + ' statt ' + SOLL.gehtempo); else if (!T.F.leute.includes(m)) f.push('Fall leer: Läufer ist ins Haus geflohen'); }
  pruef(PRUEF[3], f, 'Schaden je Waffe an Leben 100 und 40 (10 Fälle), nie unter 0; Beförderung und Erinnerung −60 genau einmal; Haltung nach Profil (12 + 12 + 12 feste, ' + N + ' gemischte), Alte nie; Flucht weg vom Spieler, Gegner bleibt stehen');
});

// ---------- K5 Umstoßen ----------
versuch(4, () => {
  const f = [], T = welt(), K = T.K, L = T.L, n = rd(SOLL.boden_s);
  // wehrt sich, Baseballschläger: 2 s am Boden, kein Gegenschlag; in der Runde des Aufstehens schlägt er (seit 1 s fällig)
  { const m = stell(T); nimmw(T, 'baseball'); schritte(T, 30); const q0 = ran(T, m, 1.0), r = K.schlag();
    if (!r || !r.treffer || r.boden !== true || st(T, m).lage !== 'boden') f.push('Baseballschläger stößt nicht um: ' + JSON.stringify(r));
    let ok = true; for (let k = 1; k < n; k++) { schritte(T, 1); const q = T.F.lage(m); if (st(T, m).lage !== 'boden' || m.v !== 0 || Math.hypot(q.x - q0.x, q.y - q0.y) > 1e-6) { ok = false; f.push('am Boden nach ' + k + ' Runden: ' + st(T, m).lage + ', v ' + m.v); break; } }
    if (ok && L.leben !== SOLL.leben) f.push('Gegenschlag aus dem Liegen: Leben ' + L.leben);
    schritte(T, 1); if (st(T, m).lage !== 'steht') f.push('nach genau ' + n + ' Runden nicht aufgestanden: ' + st(T, m).lage);
    if (L.leben !== SOLL.leben - SOLL.gegner.schaden) f.push('nach dem Aufstehen kein Gegenschlag: Leben ' + L.leben); }
  // Faust, Schlagring, Messer, Machete stoßen nicht um
  for (const w of WN) if (w !== 'baseball') { const m = stell(T, { angst: 100, jaehzorn: 0 }), r = hau(T, m, w)[0]; if (r.boden !== false || st(T, m).lage !== 'steht') f.push(w + ' stößt um'); }
  // flieht: 2 s am Boden, dann Flucht; ein zweiter Treffer am Boden zählt und verlängert
  { const m = stell(T, { angst: 100, jaehzorn: 0 }); nimmw(T, 'baseball'); schritte(T, 30); ran(T, m, 1.0); K.schlag(); schritte(T, rd(1)); ran(T, m, 1.0); const r = K.schlag();
    if (!r || !r.treffer || r.leben !== SOLL.leben - 2 * SOLL.waffen.baseball.schaden) f.push('zweiter Treffer am Boden: ' + JSON.stringify(r));
    schritte(T, n - 1); if (st(T, m).lage !== 'boden') f.push('zweiter Treffer verlängert das Liegen nicht'); schritte(T, 1); if (st(T, m).lage !== 'steht') f.push('nach dem zweiten Treffer nicht nach 2 s auf');
    const d0 = abstand(T, m); schritte(T, 90); if (!(abstand(T, m) > d0 + 3)) f.push('nach dem Aufstehen keine Flucht (' + (abstand(T, m) - d0).toFixed(1) + ' m)'); }
  pruef(PRUEF[4], f, 'nur der Baseballschläger stößt um; genau ' + n + ' Runden Tempo 0 am Ort, kein Gegenschlag aus dem Liegen, danach sofort; zweiter Treffer am Boden zählt und verlängert; danach Flucht');
});

// ---------- K6 Umgehauen ----------
versuch(5, () => {
  const f = [], T = welt({ ohneLeben: true }), K = T.K, n = rd(SOLL.ko_s);
  // Faust: genau am 13. Treffer (12 × 8 = 96)
  { const m = stell(T), R = hau(T, m, 'faust', 13); if (R[11].umgehauen !== false || R[11].leben !== 4) f.push('12. Faustschlag: ' + JSON.stringify(R[11])); if (R[12].umgehauen !== true || R[12].schwer !== false || R[12].leben !== 0) f.push('13. Faustschlag: ' + JSON.stringify(R[12])); }
  // Schlagwaffe: 20 s liegen, dann Leben 30 und Flucht
  { const m = stell(T, { alter: 'alt' }), e0 = T.ev.length, r = um(T, m), q0 = T.F.lage(m), E = evs(T, 'nahkampf_umgehauen', e0);
    if (r.schwer !== false || st(T, m).lage !== 'umgehauen') f.push('Baseballschläger: ' + JSON.stringify(r) + ' ' + st(T, m).lage);
    if (E.length !== 1 || E[0].daten.opfer !== m.nr || E[0].daten.schwer !== false || E[0].daten.waffe !== 'baseball' || E[0].reichweite !== SOLL.ereignis.reichweite || E[0].dauer !== SOLL.ereignis.dauer || E[0].von !== 'spieler' || !gleich(E[0].x, q0.x, 0.01)) f.push('Ereignis umgehauen falsch: ' + JSON.stringify(E.map(e => [e.daten, e.reichweite, e.dauer, e.von])));
    // um() hat nach dem Treffer schon den Takt gewartet
    const schon = rd(SOLL.waffen.baseball.takt); let ok = true;
    const z0 = K.z.luft, e1 = T.ev.length; ran(T, m, 1.0); const rl = K.schlag(); if (!rl || !rl.ok || rl.treffer !== false || K.z.luft !== z0 + 1 || evz(T, e1)) f.push('Schlag auf einen Umgehauenen: ' + JSON.stringify(rl));
    for (let k = schon + 1; k < n; k++) { schritte(T, 1); if (k % 20 && k < n - 2) continue; const q = T.F.lage(m); if (st(T, m).lage !== 'umgehauen' || m.v !== 0 || Math.hypot(q.x - q0.x, q.y - q0.y) > 1e-6) { ok = false; f.push('umgehauen nach ' + k + ' Runden: ' + st(T, m).lage + ', v ' + m.v); break; } }
    schritte(T, 1); const S = st(T, m); if (!ok || S.lage !== 'steht' || S.leben !== SOLL.auf_leben || S.haltung !== 'flieht') f.push('nach genau ' + n + ' Runden: ' + JSON.stringify(S && [S.lage, S.leben, S.haltung]));
    const d0 = abstand(T, m); schritte(T, 150); if (!(abstand(T, m) > d0 + 3) || !(m.v > 0)) f.push('geht nach dem Aufstehen nicht wieder (v ' + m.v + ', ' + (abstand(T, m) - d0).toFixed(1) + ' m)'); }
  // Stichwaffe: schwer verletzt, bleibt liegen, bis er aus der Blase fällt
  for (const w of ['machete', 'messer']) { const m = stell(T, { alter: 'alt' }), e0 = T.ev.length, r = um(T, m, w), q0 = T.F.lage(m), E = evs(T, 'nahkampf_umgehauen', e0);
    if (r.schwer !== true || st(T, m).lage !== 'schwer' || E.length !== 1 || E[0].daten.schwer !== true || E[0].daten.waffe !== w) f.push(w + ': nicht schwer verletzt: ' + JSON.stringify(r));
    { const z0 = K.z.luft; ran(T, m, 1.0); const rl = K.schlag(); if (!rl || !rl.ok || rl.treffer !== false || K.z.luft !== z0 + 1) f.push(w + ': Schlag auf einen schwer Verletzten trifft'); }
    schritte(T, n + 100); const q = T.F.lage(m); if (st(T, m).lage !== 'schwer' || m.v !== 0 || Math.hypot(q.x - q0.x, q.y - q0.y) > 1e-6 || st(T, m).leben !== 0) f.push(w + ': schwer Verletzter steht auf oder bewegt sich');
    T.F.entferne(m, 'blase'); schritte(T, 1); if (K.stand(m) !== null) f.push(w + ': Eintrag bleibt, obwohl der Läufer weg ist');
    const P = K.pruefe(); if (Object.values(P).some(v => v)) f.push(w + ': pruefe ' + JSON.stringify(P)); }
  pruef(PRUEF[5], f, 'Faust: umgehauen genau am 13. Treffer; Schlagwaffe: genau ' + n + ' Runden am Ort, dann Leben 30 und Flucht, geht wieder; Stichwaffe: schwer verletzt, bleibt liegen bis aus der Blase; Schlag auf Umgehauene ist ein Luftschlag; Ereignis Feld für Feld');
});

// ---------- K7 Gegner ----------
versuch(6, () => {
  const f = [], G = SOLL.gegner, n = rd(G.takt_s);
  const TK = welt();
  const kampf = (o = {}) => { const T = o.eigen ? welt() : TK; if (!o.eigen) { T.Q.gewahrsam = null; T.Q.drin = null; T.fahrgast.fahrt = null; T.auto = null; leer(T); schritte(T, 60); if (T.L.leben < SOLL.leben) T.L.heile(SOLL.leben, 'test', {}); if (T.L.leben !== SOLL.leben || T.L.krankenhaus) throw new Error('Fall leer: Spieler nicht gesund'); }
    const m = stell(T, o.profil || {}); nimmw(T, 'faust'); schritte(T, 30); ran(T, m, o.d ?? 1.0); const r = T.K.schlag(); if (!r || !r.treffer || st(T, m).haltung !== 'wehrt') throw new Error('Fall leer: kein Gegner'); return { T, m }; };
  // Takt 1 s mit Ober- und Untergrenze, 8 Punkte über Leben, Ereignis mit Art und Gegner
  { const { T, m } = kampf(), L = T.L, e0 = T.ev.length; schritte(T, n - 1); if (L.leben !== SOLL.leben) f.push('Gegenschlag vor 1 s: Leben ' + L.leben);
    schritte(T, 1); if (L.leben !== SOLL.leben - G.schaden) f.push('kein Gegenschlag nach genau 1 s: Leben ' + L.leben);
    schritte(T, n - 1); if (L.leben !== SOLL.leben - G.schaden) f.push('zweiter Gegenschlag zu früh'); schritte(T, 1); if (L.leben !== SOLL.leben - 2 * G.schaden) f.push('zweiter Gegenschlag fehlt: Leben ' + L.leben);
    schritte(T, 2); const E = evs(T, 'spieler_verletzt', e0).filter(e => e.daten.art === 'schlag'); if (E.length !== 2 || E[0].daten.art !== 'schlag' || E[0].daten.von !== m.nr || E[0].daten.schaden !== G.schaden) f.push('Ereignis spieler_verletzt: ' + JSON.stringify(E.map(e => e.daten)));
    if (T.K.z.gegner_schlaege !== 2) f.push('Zähler Gegenschläge ' + T.K.z.gegner_schlaege); }
  // am Boden beginnt eine Reaktion von NPC I (er hört eine Gefahr): nach Kampf und Reaktion geht er wieder – niemand bleibt für immer stehen
  { const { T, m } = kampf({ profil: { jaehzorn: 100, angst: 0 } }); T.F.entferne(m, 'test'); schritte(T, 30); const x = stell(T, { jaehzorn: 100, angst: 0 }); x.v = 1.5; nimmw(T, 'baseball'); ran(T, x, 1.0); const r = T.K.schlag();
    if (!r || !r.boden) f.push('Fall leer: nicht am Boden'); const q = T.F.lage(x); T.W.ereignisse.melde('gefahr', { x: q.x + 8, y: q.y, reichweite: 60, dauer: 60, von: 'test' }); schritte(T, 3);
    if (!T.N.r.has(x.nr)) f.push('Fall leer: keine Reaktion am Boden'); else { ran(T, x, 6); let ende = false; for (let k = 0; k < 90 * RD && !ende; k++) { schritte(T, 1); ende = !T.F.leute.includes(x) || (!T.N.r.has(x.nr) && !st(T, x).kaempft && st(T, x).lage === 'steht'); }
      if (!ende) f.push('Fall leer: Reaktion endet nicht'); else if (T.F.leute.includes(x)) { schritte(T, 30); if (!T.N.r.has(x.nr) && !gleich(x.v, 1.5)) f.push('nach Boden, Reaktion und Kampf Tempo ' + x.v + ' statt 1,5'); } } }
  // Reichweite 1,5 m: genau ja, 5 cm weiter nein (der Spieler tritt nach dem Treffer zurück)
  for (const [d, soll] of [[G.reich, true], [G.reich + 0.05, false], [G.reich - 0.05, true]]) { const { T, m } = kampf(); ran(T, m, d); schritte(T, 3 * n); const traf = T.L.leben < SOLL.leben; if (traf !== soll) f.push('Gegner auf ' + d.toFixed(2) + ' m: ' + (traf ? 'trifft' : 'trifft nicht')); }
  // Wand: der Spieler steht nach dem Treffer hinter einer Wand in 1,4 m
  { const T = welt(); let wand = null;
    for (const g of T.F.gehwege) { if (g.l < 20 || Math.hypot(g.x - 1100, g.y - 1700) > 400) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 });
      for (let k = 0; k < 8 && !wand; k++) { const w = k * Math.PI / 4; if (!T.N.frei(p.x + 1.4 * Math.cos(w), p.y + 1.4 * Math.sin(w), p.x, p.y)) wand = { g, w }; } if (wand) break; }
    if (!wand) f.push('Fall leer: kein Gehweg mit Wand in 1,4 m');
    else { const m = stell(T, { kante: wand.g.i }); nimmw(T, 'faust'); schritte(T, 30); ran(T, m, 1.0); const r = T.K.schlag(); if (!r || !r.treffer) f.push('Fall leer: Wand-Gegner nicht getroffen');
      ran(T, m, 1.4, 0, wand.w); schritte(T, 3 * n); if (T.L.leben !== SOLL.leben) f.push('Gegner schlägt durch die Wand'); ran(T, m, 1.4); schritte(T, 2); if (T.L.leben !== SOLL.leben - G.schaden) f.push('Wand-Fall: von der freien Seite kein Gegenschlag'); } }
  // lässt ab nach 20 s ohne Treffer (der Spieler steht 5 m weg): eine Runde vorher noch nicht; geht danach wieder
  { const { T, m } = kampf(), N = rd(G.ablassen_s); ran(T, m, 5); schritte(T, N - 1); if (!st(T, m).kaempft || m.v !== 0) f.push('lässt vor 20 s ab'); schritte(T, 1); if (st(T, m).kaempft) f.push('lässt nach 20 s nicht ab');
    const q0 = T.F.lage(m); schritte(T, 90); const q1 = T.F.lage(m); if (!(m.v > 0) || Math.hypot(q1.x - q0.x, q1.y - q0.y) < 2) f.push('geht nach dem Kampf nicht weiter (v ' + m.v + ')');
    // ein neuer Treffer: er wehrt sich wieder
    ran(T, m, 1.0); const r = T.K.schlag(); if (!r || !r.treffer || !st(T, m).kaempft) f.push('nach neuem Treffer kein Gegner mehr'); }
  // ein Treffer in der 20. Sekunde hält ihn im Kampf (Frist ab dem letzten Treffer)
  { const { T, m } = kampf(), N = rd(G.ablassen_s); ran(T, m, 5); schritte(T, N - 30); ran(T, m, 1.0); T.K.schlag(); ran(T, m, 5); schritte(T, N - 1); if (!st(T, m).kaempft) f.push('Frist zählt nicht ab dem letzten Treffer'); schritte(T, 1); if (st(T, m).kaempft) f.push('Frist nach dem letzten Treffer zu lang'); }
  // flieht ab Leben 30: 100 − 26 − 26 − 8 − 10 = 30 → flieht; 100 − 21 − 26 − 11 − 11 = 31 → wehrt sich noch
  { const T = welt({ ohneLeben: true }), a = stell(T); for (const w of ['machete', 'machete', 'faust']) hau(T, a, w); if (st(T, a).leben !== 40 || st(T, a).haltung !== 'wehrt') f.push('Fall leer: Leben ' + st(T, a).leben);
    const r = hau(T, a, 'messer')[0]; if (st(T, a).leben !== G.flieht_bis || st(T, a).haltung !== 'flieht' || r.haltung !== 'flieht' || st(T, a).kaempft) f.push('bei Leben 30 keine Flucht: ' + st(T, a).haltung);
    const ra = T.N.r.get(a.nr); if (!ra || ra.art !== 'fliehen') f.push('bei Leben 30 keine Reaktion fliehen');
    const b = stell(T); for (const w of ['baseball', 'machete', 'schlagring', 'schlagring']) hau(T, b, w); schritte(T, 60); if (st(T, b).leben !== G.flieht_bis + 1 || st(T, b).haltung !== 'wehrt') f.push('bei Leben 31 schon Flucht: ' + st(T, b).leben + ' ' + st(T, b).haltung); }
  // gesperrter Spieler: kein Schlag, in jeder Runde (LC3) – auch wenn die Sperre in der Runde beginnt, in der der Schlag fällig ist; der Gegner lässt ab
  for (const [name, an] of [['gewahrsam', T => { T.Q.gewahrsam = { bis: 1e12 }; }], ['drin', T => { T.Q.drin = { art: 'test' }; }], ['fahrgast', T => { T.fahrgast.fahrt = { test: 1 }; }]]) {
    const { T, m } = kampf(); schritte(T, n - 1); an(T); schritte(T, 1); if (T.L.leben !== SOLL.leben) f.push(name + ': Gegenschlag in der Runde der Sperre');
    if (st(T, m).kaempft) f.push(name + ': Gegner lässt nicht ab'); schritte(T, 3 * n); if (T.L.leben !== SOLL.leben) f.push(name + ': Gegenschlag auf gesperrten Spieler'); }
  // im Auto: kein Gegenschlag
  { const { T } = kampf(); T.auto = { id: 'A1', farbe: 1 }; schritte(T, 3 * n); if (T.L.leben !== SOLL.leben) f.push('Gegenschlag auf den Spieler im Auto'); T.auto = null; schritte(T, 2); if (T.L.leben !== SOLL.leben - G.schaden) f.push('nach dem Aussteigen kein Gegenschlag'); }
  // Tod des Spielers durch den Gegner: Art schlag, Krankenhaus, der Gegner lässt ab und geht weiter
  { const { T, m } = kampf({ eigen: true }); T.L.schaden(95, 'entwickler'); const e0 = T.ev.length; schritte(T, n + 2); const E = evs(T, 'spieler_tot', e0);
    if (!T.L.krankenhaus || E.length !== 1 || E[0].daten.art !== 'schlag') f.push('Tod durch Gegner: ' + JSON.stringify(E.map(e => e.daten.art)) + ' Krankenhaus ' + !!T.L.krankenhaus);
    if (st(T, m).kaempft) f.push('Gegner kämpft weiter, obwohl der Spieler im Krankenhaus liegt'); schritte(T, 60); if (!(m.v > 0)) f.push('Gegner bleibt nach dem Tod des Spielers stehen'); }
  // ohne Kern Leben: kein Gegenschlag gezählt
  { const T = welt({ ohneLeben: true }), m = stell(T); hau(T, m, 'faust'); schritte(T, 3 * n); if (T.K.z.gegner_schlaege) f.push('Gegenschläge ohne Kern Leben gezählt'); }
  pruef(PRUEF[6], f, 'Gegenschlag 8 Punkte nach genau 1 s und jede weitere Sekunde (Ober- und Untergrenze); 1,5 m genau und beidseitig; Wand; lässt ab nach genau 20 s ab dem letzten Treffer und geht weiter; flieht bei Leben 30, bei 31 nicht; Gewahrsam, drinnen, Fahrgast, Auto; Tod des Spielers');
});

// ---------- K8 Geldbörse ----------
versuch(7, () => {
  const f = [], T = welt({ ohneLeben: true }), K = T.K, tagende = t => (Math.floor(t / SOLL.tag) + 1) * SOLL.tag;
  // viele Umgehauene an drei Orten: Anteil 0,5; Betrag in den Grenzen der Schicht; Haushalt −, Börse +, Bargeld gleich; Ereignis
  const H = T.D.k3n2.haeuser, je = {}; let ko = 0, mit = 0;
  // Ort je Schicht: das Haus mit den meisten Häusern derselben Schicht in 150 m (dort wohnen die gestellten Läufer am ehesten in dieser Schicht)
  const ort = s => { const L = H.filter(q => q[4] === s); let b = null, bn = -1; for (const h of L.slice(0, 120)) { let n = 0; for (const q of L) if (Math.hypot(q[1] - h[1], q[2] - h[2]) < 150) n++; if (n > bn) { bn = n; b = h; } } return { x: b[1], y: b[2] }; };
  for (const [schicht, N] of [['einfach', 60], ['arm', 60], ['wohlhabend', 160]]) { const O = ort(schicht), k0 = kante_bei(T, O);
    for (let i = 0; i < N; i++) {
      const m = stell(T, { kante: k0, alter: 'alt' }); hau(T, m, 'baseball'); const rec = T.N2.rec(m.benannt), topf = topf_von(T, m), b0 = bar(T), e0 = T.ev.length, t0 = T.W.uhr.t; let nach0 = 0;
      const r = um(T, m, 'baseball', () => { nach0 = hat(T, topf); }), q = T.F.lage(m); ko++; schritte(T, 2);
      const B = K.boersen().filter(b => b.nr === m.nr), E = evs(T, 'geldboerse_faellt', e0);
      if (r.boerse_pf > 0) { mit++; const g = SOLL.beute_dm[rec.schicht]; (je[rec.schicht] = je[rec.schicht] || []).push(r.boerse_pf);
        if (!g || r.boerse_pf < g[0] * 100 || r.boerse_pf > g[1] * 100 || r.boerse_pf % 100) f.push('Betrag ' + r.boerse_pf + ' Pf außerhalb ' + rec.schicht);
        if (r.topf_danach !== nach0 - r.boerse_pf) f.push('Haushalt ' + topf + ' nicht um den Betrag kleiner');
        if (B.length !== 1 || hat(T, B[0].topf) !== r.boerse_pf || !gleich(B[0].x, q.x, 0.01) || !gleich(B[0].y, q.y, 0.01)) f.push('Börse liegt nicht mit dem Betrag am Opfer: ' + JSON.stringify(B));
        if (E.length !== 1 || E[0].daten.opfer !== m.nr || E[0].daten.betrag !== r.boerse_pf || E[0].reichweite !== SOLL.ereignis.reichweite || E[0].von !== 'spieler') f.push('Ereignis geldboerse_faellt falsch');
        if (rec.leer_bis !== tagende(t0)) f.push('leer_bis ' + rec.leer_bis + ' statt ' + tagende(t0));
      } else { if (r.boerse_pf !== 0 || B.length || E.length || r.topf_danach !== nach0) f.push('ohne Börse ändert sich etwas'); }
      const b1 = bar(T); if (b1.s !== b0.s || b1.w !== b0.w) f.push('Bargeld ändert sich ohne Aufheben');
      const v1 = hat(T, topf); T.F.entferne(m, 'test'); schritte(T, 1); if (hat(T, topf) !== v1 + r.boerse_pf) f.push('nach dem Verschwinden fehlt dem Haushalt Geld');
    } }
  if (Math.abs(mit / ko - SOLL.boerse_p) > 0.11) f.push('Anteil Börsen ' + (mit / ko).toFixed(2) + ' statt 0,50 (' + ko + ' Umgehauene)');
  for (const s of Object.keys(SOLL.beute_dm)) { const L = je[s] || [], g = SOLL.beute_dm[s]; if (L.length < 8) { f.push('Fall leer: Schicht ' + s + ' nur ' + L.length + ' Börsen'); continue; }
    const lo = Math.min(...L) / 100, hi = Math.max(...L) / 100; if (hi - lo < 0.6 * (g[1] - g[0])) f.push('Schicht ' + s + ': Beträge nur ' + lo + '–' + hi + ' DM'); }
  MESS.push('Börsen: ' + mit + ' von ' + ko + ' Umgehauenen; mittlerer Betrag ' + Object.keys(SOLL.beute_dm).map(s => s + ' ' + ((je[s] || []).reduce((a, b) => a + b, 0) / Math.max(1, (je[s] || []).length) / 100).toFixed(0) + ' DM (' + (je[s] || []).length + ')').join(', '));
  if (Object.values(T.G.pruefe()).some(v => v)) f.push('Geld-Bilanz: ' + JSON.stringify(T.G.pruefe()));
  // höchstens der Topf: der Haushalt hat nur 3,00 DM
  { leer(T); let ok = false; for (let i = 0; i < 24 && !ok; i++) { const m = stell(T, { alter: 'alt' }); hau(T, m, 'baseball'); const topf = topf_von(T, m), v = hat(T, topf); if (v <= 300) continue;
      const r = um(T, m, 'baseball', () => { const v2 = hat(T, topf); if (v2 > 300 && !T.G.buche(topf, 'hh:lohn', v2 - 300, 'test')) throw new Error('Topf lässt sich nicht leeren'); }); if (r.boerse_pf > 0) { ok = true; if (r.boerse_pf !== 300 || r.topf_danach !== 0) f.push('mehr als der Topf: ' + r.boerse_pf + ', Rest ' + r.topf_danach); } }
    if (!ok) f.push('Fall leer: keine Börse bei kleinem Topf'); }
  // leer bis Tagesende: wer heute seine Börse fallen ließ, lässt sie nach dem Aufstehen nicht noch einmal fallen; am nächsten Tag wieder
  { leer(T); let noch = 0, zweimal = 0; const auf = rd(SOLL.ko_s) - rd(SOLL.waffen.baseball.takt);
    for (let i = 0; i < 6; i++) { const m = mit_boerse(T).m; for (let k = 0; k < 2; k++) { schritte(T, auf); if (!T.F.leute.includes(m) || st(T, m).lage !== 'steht') { f.push('nicht aufgestanden'); break; } const r = um(T, m); zweimal++; if (r.boerse_pf > 0) noch++; } leer(T); }
    if (zweimal < 10) f.push('Fall leer: nur ' + zweimal + '-mal am selben Tag wieder umgehauen'); if (noch) f.push(noch + ' zweite Börsen am selben Tag');
    // am nächsten Spieltag wieder: gleich nach dem Umhauen einen Tag weiter, beim Aufstehen wieder umhauen
    let neu = 0, da = 0;
    for (let i = 0; i < 10; i++) { const m = mit_boerse(T).m; T.W.uhr.t += SOLL.tag; schritte(T, auf); if (!T.F.leute.includes(m) || st(T, m).lage !== 'steht') continue; da++; if (um(T, m).boerse_pf > 0) neu++; leer(T); }
    if (da < 8) f.push('Fall leer: am nächsten Tag nur ' + da + ' Läufer'); else if (!neu) f.push('am nächsten Tag keine Börse mehr (' + da + ' Umgehauene)'); }
  // nach einem Raub (NPC II) am selben Tag keine Börse
  { leer(T); let n = 0, boe = 0; for (let i = 0; i < 40 && n < 8; i++) { const m = stell(T, { alter: 'alt', angst: 100, jaehzorn: 0 }); ran(T, m, 1.0); const a = T.N2.berauben(m); if (a.ausgang !== 'nachgeben' || !(a.beute_pf > 0)) continue; n++; if (um(T, m).boerse_pf > 0) boe++; }
    if (n < 8) f.push('Fall leer: nur ' + n + ' Beraubte'); if (boe) f.push(boe + ' Börsen von heute schon Beraubten'); }
  // ohne NPC II und ohne Geld: keine Börse, kein Absturz
  for (const o of [{ ohneNpc2: true }, { ohneGeld: true }]) { const T2 = welt(Object.assign({ ohneLeben: true }, o)); let b = 0; for (let i = 0; i < 12; i++) { const m = stell(T2, { alter: 'alt' }); if (um(T2, m).boerse_pf > 0) b++; } if (b || T2.K.boersen().length) f.push('Börse ' + JSON.stringify(o)); }
  pruef(PRUEF[7], f, ko + ' Umgehauene an drei Orten: Anteil Börsen 0,5; Betrag in den Grenzen von arm, einfach, wohlhabend; Haushalt −, Börse +; höchstens der Topf; leer bis Tagesende (auch nach Raub), am nächsten Tag wieder; ohne NPC II oder Geld keine');
});

// ---------- K9 Aufheben und Zurück ----------
versuch(8, () => {
  const f = [], T = welt(), K = T.K;
  // an die Börse heran aus einer Richtung ohne Wand (seit Fassung 2 hebt man nicht durch Wände auf)
  const zur = (b, d) => { const s = sp(T); let w = null; for (let k = 0; k < 8 && w === null; k++) { const a = k * Math.PI / 4; if (T.N.frei(b.x + 3 * Math.cos(a), b.y + 3 * Math.sin(a), b.x, b.y)) w = a; }
    if (w === null) throw new Error('kein freier Platz an der Börse'); s.x = b.x + d * Math.cos(w); s.y = b.y + d * Math.sin(w); };
  // 2 m: 5 cm weiter nichts, genau 2 m ja; wird Schwarzgeld
  { const { m, r } = mit_boerse(T), b = K.boersen().find(q => q.nr === m.nr), topf = topf_von(T, m), b0 = bar(T), e0 = T.ev.length, s0 = T.W.pruefsumme();
    zur(b, SOLL.aufheben_m + 0.05); let a = K.hebe_auf(); if (!a || a.ok !== false || a.grund !== 'keine_boerse') f.push('Aufheben auf 2,05 m: ' + JSON.stringify(a));
    if (T.W.pruefsumme() !== s0 || evz(T, e0)) f.push('abgelehntes Aufheben ändert etwas');
    zur(b, SOLL.aufheben_m); a = K.hebe_auf(); const b1 = bar(T); schritte(T, 2); const E = evs(T, 'geldboerse_genommen', e0);
    if (!a || !a.ok || a.betrag_pf !== r.boerse_pf) f.push('Aufheben auf genau 2 m: ' + JSON.stringify(a));
    if (b1.w !== b0.w + r.boerse_pf || b1.s !== b0.s) f.push('aufgehobenes Geld nicht schwarz: ' + JSON.stringify([b0, b1]));
    if (hat(T, b.topf) !== 0 || K.boersen().some(q => q.nr === m.nr)) f.push('Börse nach dem Aufheben nicht leer und weg');
    if (E.length !== 1 || E[0].daten.betrag !== r.boerse_pf || E[0].von !== 'spieler' || E[0].reichweite !== SOLL.ereignis.reichweite) f.push('Ereignis geldboerse_genommen falsch');
    const a2 = K.hebe_auf(); if (!a2 || a2.ok !== false || a2.grund !== 'keine_boerse') f.push('zweites Aufheben: ' + JSON.stringify(a2));
    // nach dem Aufstehen kommt nichts zurück (das Geld ist weg)
    schritte(T, rd(SOLL.ko_s) - rd(SOLL.waffen.baseball.takt) - 3); const h1 = hat(T, topf); schritte(T, 1); if (st(T, m).lage !== 'steht') f.push('Fall leer: nicht aufgestanden'); if (hat(T, topf) !== h1 || bar(T).w !== b0.w + r.boerse_pf || K.z.zurueck) f.push('nach dem Aufstehen bewegt sich aufgehobenes Geld'); }
  // nicht aufgehoben: beim Aufstehen zurück in den Haushalt (eine Runde vorher liegt sie noch)
  { const { m, r } = mit_boerse(T); { const topf = topf_von(T, m), b0 = bar(T), N = rd(SOLL.ko_s) - rd(SOLL.waffen.baseball.takt), z0 = K.z.zurueck;
      schritte(T, N - 1); const v1 = hat(T, topf); if (!K.boersen().some(q => q.nr === m.nr) || hat(T, K.boersen().find(q => q.nr === m.nr).topf) !== r.boerse_pf || K.z.zurueck !== z0) f.push('Börse vor dem Aufstehen schon weg');
      schritte(T, 1); if (K.boersen().some(q => q.nr === m.nr) || hat(T, topf) !== v1 + r.boerse_pf || K.z.zurueck !== z0 + 1) f.push('Börse nach dem Aufstehen nicht zurück im Haushalt');
      if (bar(T).w !== b0.w || bar(T).s !== b0.s) f.push('Bargeld ändert sich beim Zurücknehmen'); } }
  // schwer verletzt mit Börse, verschwindet aus der Blase: zurück in den Haushalt
  { const { m, r } = mit_boerse(T, { waffe: 'messer' }); { const topf = topf_von(T, m); schritte(T, rd(SOLL.ko_s) + 60); if (!K.boersen().some(q => q.nr === m.nr)) f.push('Börse eines schwer Verletzten verschwindet von selbst');
      const v1 = hat(T, topf); T.F.entferne(m, 'blase'); schritte(T, 1); if (K.boersen().some(q => q.nr === m.nr) || hat(T, topf) !== v1 + r.boerse_pf) f.push('Börse nach dem Verschwinden nicht zurück im Haushalt'); } }
  // zwei Börsen: die nähere
  { leer(T); const A = mit_boerse(T, { waffe: 'messer' }), B = mit_boerse(T, { waffe: 'messer', kante: A.m.kante_test, s: T.F.K[A.m.kante_test][3] / 2 + 1.5 }), ba = K.boersen().find(q => q.nr === A.m.nr), bb = K.boersen().find(q => q.nr === B.m.nr);
    const s = sp(T), l = Math.hypot(bb.x - ba.x, bb.y - ba.y); s.x = bb.x + (bb.x - ba.x) / l * 0.3; s.y = bb.y + (bb.y - ba.y) / l * 0.3;
    if (!(Math.hypot(s.x - ba.x, s.y - ba.y) <= SOLL.aufheben_m)) f.push('Fall leer: nicht beide Börsen in 2 m');
    const a = K.hebe_auf(); if (!a || !a.ok || a.betrag_pf !== B.r.boerse_pf || !K.boersen().some(q => q.nr === A.m.nr) || K.boersen().some(q => q.nr === B.m.nr)) f.push('von zwei Börsen nicht die nähere'); }
  { leer(T); const A = mit_boerse(T, { waffe: 'messer' }), B = mit_boerse(T, { waffe: 'messer', kante: A.m.kante_test, s: T.F.K[A.m.kante_test][3] / 2 + 1.5 }), ba = K.boersen().find(q => q.nr === A.m.nr), bb = K.boersen().find(q => q.nr === B.m.nr);
    const s = sp(T), l = Math.hypot(bb.x - ba.x, bb.y - ba.y); s.x = ba.x - (bb.x - ba.x) / l * 0.3; s.y = ba.y - (bb.y - ba.y) / l * 0.3;
    if (!(Math.hypot(s.x - bb.x, s.y - bb.y) <= SOLL.aufheben_m)) f.push('Fall leer: nicht beide Börsen in 2 m (zweites Paar)');
    const a = K.hebe_auf(); if (!a || !a.ok || a.betrag_pf !== A.r.boerse_pf || K.boersen().some(q => q.nr === A.m.nr) || !K.boersen().some(q => q.nr === B.m.nr)) f.push('von zwei Börsen nicht die nähere (die zuerst gefallene)'); }
  if (Object.values(T.G.pruefe()).some(v => v)) f.push('Geld-Bilanz: ' + JSON.stringify(T.G.pruefe()));
  if (Object.values(K.pruefe()).some(v => v)) f.push('pruefe: ' + JSON.stringify(K.pruefe()));
  pruef(PRUEF[8], f, 'Aufheben bis genau 2 m (2,05 m nicht), wird Schwarzgeld, Ereignis; nicht aufgehoben: beim Aufstehen (auf die Runde) und beim Verschwinden zurück in den Haushalt; von zwei Börsen die nähere; Bilanz 0');
});

// der Spieler bleibt an einem Läufer, bis der liegt oder weg ist; dann der nächste, der noch nie getroffen wurde (bis 40 m), sonst der nächste überhaupt
function naechstes(T) {
  const K = T.K, liegt = m => { const S = K.stand(m); return !!S && (S.lage === 'umgehauen' || S.lage === 'schwer'); };
  if (T.ziel_test && T.F.leute.includes(T.ziel_test) && !liegt(T.ziel_test) && abstand(T, T.ziel_test) < 60) return T.ziel_test;
  let b = null, bd = 40, c = null, cd = 40; for (const m of T.F.leute) { if (liegt(m)) continue; const d = abstand(T, m); if (!K.stand(m) && d < bd) { bd = d; b = m; } if (d < cd) { cd = d; c = m; } }
  T.ziel_test = b || c; return T.ziel_test;
}
// ---------- K10 Zustände, Gleichlauf, Langlauf ----------
versuch(9, () => {
  const f = [];
  // Prüfsumme zweimal gleich: derselbe Ablauf in zwei Welten
  const ablauf = () => { const T = welt({ saat: 77, leute: 1.2, dichte: 0.5 }); schritte(T, 300); let n = 0;
    for (let s = 0; s < 60; s++) { const b = naechstes(T); if (b) { nimmw(T, WN[s % WN.length]); try { ran(T, b, 1.0); const r = T.K.schlag(); if (r.ok && r.treffer) n++; } catch (e) { T.ziel_test = null; } } T.K.hebe_auf(); schritte(T, 30); }
    return { summe: T.W.pruefsumme(), n, z: JSON.stringify(T.K.z) }; };
  const A = ablauf(), B = ablauf(); if (A.summe !== B.summe || A.z !== B.z) f.push('Prüfsumme nicht gleich: ' + A.summe + ' / ' + B.summe); if (A.n < 20) f.push('Fall leer: nur ' + A.n + ' Treffer im Ablauf');
  { const T = welt({ ohneLeben: true }), m = stell(T, { alter: 'alt' }); schritte(T, 30); const P = [T.W.pruefsumme()], dazu = was => { const p = T.W.pruefsumme(); if (P.includes(p)) f.push('Zustand unterscheidet nicht: ' + was); P.push(p); };
    T.K.nimm('baseball'); T.K.waehle('baseball'); dazu('Waffe gewählt'); sp(T).x += 50; T.K.schlag(); dazu('Luftschlag'); T.K.frei_ab = 0; ran(T, m, 1.0); T.K.schlag(); dazu('Treffer'); T.K.frei_ab = 0; ran(T, m, 1.0); T.K.schlag(); dazu('umgehauen'); }
  // ohne Schlag ändert der Kern nichts: alle anderen Systeme laufen mit und ohne Nahkampf gleich
  { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneKampf: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'nahkampf' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Nahkampf anders'); }
    if (n < 6 || X.F.leute.length < 5) f.push('Fall leer: ' + n + ' Systeme, ' + X.F.leute.length + ' Läufer'); }
  // Langlauf in der großen Welt: der Spieler zieht 6 echte Minuten schlagend über den Markt
  { const T = welt({ saat: 9, leute: 1.5, dichte: 0.5 }), K = T.K, steht = new Map(), lag = new Map(); let fehler = 0, tode = 0, wehrt = 0, flieht = 0; const N = 6 * 60;
    T.G.schoepfe('sp:bar', 5000, 's', 'entwickler'); schritte(T, 300);
    for (let s = 0; s < N; s++) {
      if (T.L.krankenhaus) { tode++; T.W.uhr.t = Math.max(T.W.uhr.t, T.L.krankenhaus.bis); schritte(T, 2); const q = sp(T); q.x = 1100.5; q.y = 1728.7; schritte(T, 150); }
      const b = naechstes(T);
      if (b && s % 3 !== 2) { const w = WN[Math.floor(s / 7) % WN.length]; nimmw(T, w); try { ran(T, b, 1.0); const neu = !K.stand(b), r = K.schlag(); if (r.ok && r.treffer && neu) { if (r.haltung === 'wehrt') wehrt++; else flieht++; } } catch (e) { T.ziel_test = null; } }
      if (s % 4 === 0) { const L = K.boersen(); if (L.length) { const q = sp(T); q.x = L[0].x + 1; q.y = L[0].y; K.hebe_auf(); } }
      for (let k = 0; k < 30; k++) { T.W.schritt();
        for (const m of T.F.leute) { const S = K.stand(m); if (S && S.lage !== 'steht') { const q = T.F.lage(m), a = lag.get(m.nr); if (a && (m.v !== 0 || Math.hypot(q.x - a.x, q.y - a.y) > 1e-6)) fehler++; lag.set(m.nr, { x: q.x, y: q.y }); } else lag.delete(m.nr); } }
      // niemand steht für immer: Tempo 0 ohne Grund länger als 5 s
      for (const m of T.F.leute) { const S = K.stand(m), e = T.F.K[m.e], grund = (S && (S.lage !== 'steht' || S.kaempft)) || T.N.r.has(m.nr) || T.N2.plausch.has(m.nr) || T.N2.steht.has(m.nr) || (e[2] === 'uebergang' && m.s === 0);
        if (m.v === 0 && !grund) { const c = (steht.get(m.nr) || 0) + 1; steht.set(m.nr, c); if (c === 6) { fehler++; f.push('Läufer ' + m.nr + ' steht ohne Grund (Stand ' + JSON.stringify(S && [S.lage, S.haltung]) + ')'); } } else steht.delete(m.nr); }
      if (s % 10 === 0) { const P = K.pruefe(), GP = T.G.pruefe(), LP = T.L.pruefe(); for (const [k, v] of [...Object.entries(P), ...Object.entries(GP), ...Object.entries(LP)]) if (v) { fehler++; if (f.length < 8) f.push('Langlauf Sekunde ' + s + ': ' + k + ' = ' + v); } }
    }
    const z = K.z; if (z.treffer < 60 || z.umgehauen + z.schwer < 8 || z.boersen < 2 || z.aufgehoben < 1) f.push('Fall leer: Langlauf ' + JSON.stringify(z));
    if (fehler) f.push('Langlauf: ' + fehler + ' Fehler');
    // nach dem Langlauf: alle Börsen gehören zu einem Läufer, den es gibt
    for (const b of K.boersen()) if (!T.F.leute.some(m => m.nr === b.nr)) f.push('Börse ohne Opfer');
    MESS.push('Langlauf ' + N / 60 + ' echte Minuten am Markt: ' + z.treffer + ' Treffer, ' + z.luft + ' Luftschläge, umgehauen ' + z.umgehauen + ', schwer verletzt ' + z.schwer + ', Börsen ' + z.boersen + ' (aufgehoben ' + z.aufgehoben + ', zurück ' + z.zurueck + '), wehrt sich ' + wehrt + ' / flieht ' + flieht + ', Gegenschläge ' + z.gegner_schlaege + ', Tode des Spielers ' + tode + ', Geld aus dem Nichts 0'); }
  // Messgrößen: Treffer und Sekunden bis „umgehauen“ je Waffe; Faustkampf gegen einen, der sich wehrt
  { const T = welt({ ohneLeben: true }), z = []; for (const w of WN) { const m = stell(T, { angst: 100, jaehzorn: 0 }); let n = 0; for (;;) { n++; if (hau(T, m, w)[0].umgehauen) break; if (n > 40) throw new Error('nie umgehauen'); }
      const soll = Math.ceil(SOLL.leben / SOLL.waffen[w].schaden); if (n !== soll) f.push(w + ': ' + n + ' statt ' + soll + ' Treffer bis umgehauen'); z.push(w + ' ' + n + ' Treffer / ' + ((n - 1) * SOLL.waffen[w].takt).toFixed(1).replace('.', ',') + ' s (Alte ' + Math.ceil(SOLL.leben_alt / SOLL.waffen[w].schaden) + ')'); }
    MESS.push('bis umgehauen: ' + z.join(', '));
    const T2 = welt(), m = stell(T2); let n = 0; for (;;) { n++; if (hau(T2, m, 'faust')[0].umgehauen || T2.L.krankenhaus) break; if (n > 40) break; }
    const soll = SOLL.gegner.schaden * Math.floor((Math.ceil((SOLL.leben - SOLL.gegner.flieht_bis) / SOLL.waffen.faust.schaden) - 1) * SOLL.waffen.faust.takt / SOLL.gegner.takt_s);
    if (SOLL.leben - T2.L.leben !== soll) f.push('Faustkampf kostet den Spieler ' + (SOLL.leben - T2.L.leben) + ' statt ' + soll + ' Punkte');
    MESS.push('Faustkampf gegen einen, der sich wehrt: kostet den Spieler ' + (SOLL.leben - T2.L.leben) + ' Punkte (der Gegner flieht ab Leben 30)'); }
  // bestehende Kerne, Motor und Hauptspieldatei unverändert (F78: fehlt der Vergleichs-Commit, ist das ein Fehler der Prüfung, nicht des Kerns)
  { let n = 0; for (const [c, L] of Object.entries(SOLL.unberuehrt)) { let da = true; try { cp.execSync('git cat-file -t ' + c, { cwd: ROOT, stdio: 'pipe' }); } catch (e) { da = false; }
      if (!da) { f.push('Vergleichs-Commit ' + c + ' fehlt im Klon (git fetch --deepen=60 origin claude/ausbau-kampf)'); continue; }
      for (const d of L) { const alt = cp.execSync('git show ' + c + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }), neu = fs.readFileSync(path.join(ROOT, d)); n++;
        if (crypto.createHash('sha1').update(alt).digest('hex') !== crypto.createHash('sha1').update(neu).digest('hex')) f.push(d + ' geändert seit ' + c); } }
    for (const d of SOLL.nur_block) { n++; const alt = cp.execSync('git show f9005ac:' + d, { cwd: ROOT, maxBuffer: 1 << 28 }).toString(), neu = fs.readFileSync(path.join(ROOT, d), 'utf8').replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, ''); if (neu !== alt) f.push(d + ': mehr geändert als der Block AUSBAU-C'); }
    MESS.push(n + ' Dateien unverändert (Kerne, Motor, Hauptspieldatei; davon ' + SOLL.nur_block.length + ' bis auf den Block AUSBAU-C)'); }
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  // Probelauf: derselbe kurze Ablauf in Node und im Browser (Gleichlauf); zweimal gleich
  { const p1 = NK.probelauf(K3, GM, JSON.parse(JSON.stringify(GO))), p2 = NK.probelauf(K3, GM, JSON.parse(JSON.stringify(GO))); if (JSON.stringify(p1) !== JSON.stringify(p2)) f.push('Probelauf nicht gleich');
    if (!(p1.treffer >= 5) || !(p1.umgehauen >= 1) || !(p1.bar_w > 0)) f.push('Fall leer: Probelauf ' + JSON.stringify(p1));
    // im Prüfmodus: der Probelauf muss dem des unveränderten Kerns gleichen (die Datei schreibt der volle Lauf vor den Gegenproben; sie ist auch der Sollwert des Ladetests)
    if (MUT) { const PLD = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/nahkampf-probelauf.json'), 'utf8')); if (JSON.stringify(p1) !== JSON.stringify(PLD)) f.push('Probelauf weicht vom unveränderten Kern ab'); }
    if (!MUT && !A_.includes('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/nahkampf-probelauf.json'), JSON.stringify(p1) + '\n'); MESS.push('Probelauf ' + p1.summe); }
  pruef(PRUEF[9], f, 'Prüfsumme ' + A.summe + ' zweimal (' + A.n + ' Treffer); alle anderen Systeme mit und ohne Nahkampf gleich; Langlauf 6 echte Minuten: kein Liegender bewegt sich, niemand steht ohne Grund, Geld-Bilanz 0, keine Börse ohne Opfer; Treffer bis umgehauen je Waffe; Kerne unverändert; Probelauf');
});

const K_boersen = (T, m) => T.K.boersen().filter(b => b.nr === m.nr);
// ---------- K11 Befunde des zweiten Prüfers (Lauf 4, 29.11.2026; Bauzettel Abschnitt 6) – je Befund und je grün gebliebener Fehlervariante ein Fall ----------
// Jeder Fall in einer eigenen Funktion: V8 hält Welten aus Geschwister-Blöcken derselben Funktion bis zu deren Ende fest (je Welt rund 90 MB; Lehre LC5)
versuch(10, () => {
  const f = [], n = rd(SOLL.gegner.takt_s), G = SOLL.gegner, TAG = SOLL.tag;
  const gegner = (T, w = 'faust', d = 1.0, profil = {}) => { const m = stell(T, profil); nimmw(T, w); schritte(T, 30); ran(T, m, d); const r = T.K.schlag(); if (!r || !r.treffer || st(T, m).haltung !== 'wehrt') throw new Error('Fall leer: kein Gegner (' + w + ', ' + d + ' m)'); return m; };
  const ort = (T, m) => { const q = T.F.lage(m); return [q.x, q.y]; }, weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const uebergang = T => { let b = null, bd = 1e9; T.F.K.forEach((e, i) => { if (e[2] !== 'uebergang' || e[3] < 6) return; const P = T.F.P[e[0]], d = Math.hypot(P[0] - 1100, P[1] - 1728); if (d < bd) { bd = d; b = i; } }); if (b === null) throw new Error('Fall leer: kein Übergang'); return b; };
  // (a) Befund 1: der Gegner rückt bis zur Entfernung des letzten Treffers nach (Machete aus 1,58 m), nicht weiter; ein späterer Treffer aus 1 m setzt 1,5 m zurück
  (() => { const T = welt(), m = gegner(T, 'machete', 1.58); ran(T, m, 1.58); schritte(T, n + 1); if (T.L.leben !== SOLL.leben - G.schaden) f.push('Gegner schlägt aus 1,58 m nicht zurück (Treffer aus 1,58 m): Leben ' + T.L.leben); })();
  (() => { const T = welt(), m = gegner(T, 'machete', 1.58); ran(T, m, 1.63); schritte(T, 3 * n); if (T.L.leben !== SOLL.leben) f.push('Gegner schlägt aus 1,63 m nach Treffer aus 1,58 m'); })();
  (() => { const T = welt(), m = gegner(T, 'machete', 1.58); ran(T, m, 5); schritte(T, rd(SOLL.waffen.machete.takt)); nimmw(T, 'faust'); ran(T, m, 1.0); const r = T.K.schlag(); if (!r || !r.treffer) f.push('Fall leer: zweiter Treffer aus 1 m');
    ran(T, m, G.reich + 0.05); schritte(T, 3 * n); if (T.L.leben !== SOLL.leben) f.push('nach Treffer aus 1 m reicht der Gegner noch 1,55 m'); ran(T, m, G.reich); schritte(T, 2); if (T.L.leben !== SOLL.leben - G.schaden) f.push('nach Treffer aus 1 m kein Gegenschlag auf 1,5 m: Leben ' + T.L.leben); })();
  // (b) Befund 2: lässt ab, wenn der Spieler weiter als 10 m weg ist (genau 10 m: kämpft noch), und geht dann weiter
  (() => { const T = welt(), m = gegner(T); ran(T, m, G.ablassen_m); schritte(T, 1); if (!st(T, m).kaempft) f.push('lässt auf genau 10 m schon ab'); ran(T, m, G.ablassen_m + 0.05); schritte(T, 1); if (st(T, m).kaempft) f.push('lässt auf 10,05 m nicht ab');
    const q0 = ort(T, m); schritte(T, 90); if (!(m.v > 0) || weg(ort(T, m), q0) < 2) f.push('geht nach dem Ablassen nicht weiter (v ' + m.v + ')'); })();
  // (c) Befund 4: auf der Fahrbahn wehrt sich niemand – er flieht (Schwere der Flucht 2 wie raub_passant)
  (() => { const T = welt(), i = uebergang(T), m = T.F.neu(i, T.F.K[i][3] / 2, true); m.v = 1.3; m.seite = 0; m.quert = true; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 0, jaehzorn: 100, gesetz: 50 };
    nimmw(T, 'faust'); ran(T, m, 1.0); const r = T.K.schlag(); if (!r || !r.treffer) f.push('Fall leer: auf der Fahrbahn nicht getroffen');
    else { const ra = T.N.r.get(m.nr); if (st(T, m).haltung !== 'flieht' || st(T, m).kaempft || r.haltung !== 'flieht') f.push('wehrt sich auf der Fahrbahn: ' + st(T, m).haltung); if (!ra || ra.art !== 'fliehen' || ra.schwere !== SOLL.flucht_schwere) f.push('Flucht von der Fahrbahn: ' + JSON.stringify(ra && { art: ra.art, schwere: ra.schwere })); } })();
  (() => { const T = welt(), m = stell(T, { jaehzorn: 0, angst: 100 }); hau(T, m, 'faust'); const ra = T.N.r.get(m.nr); if (!ra || ra.schwere !== SOLL.flucht_schwere) f.push('Schwere der Flucht ' + (ra && ra.schwere) + ' statt 2'); })();
  // (d) Befunde 4 und 8: schwer Verletzte werden nach genau 60 s abgeholt (Börse zurück); als Benannte sind sie 3 Spieltage nicht unterwegs (NPC II wo), danach wieder; auch wer aus der Blase fällt
  (() => { const T = welt({ ohneLeben: true }), N2 = T.N2, wo0 = (r, t) => Object.getPrototypeOf(N2).wo.call(N2, r, t);
    let m = null, r = null; for (let k = 0; k < 24 && !(r && r.boerse_pf > 0); k++) { m = stell(T, { alter: 'alt' }); r = um(T, m, 'messer'); }
    if (!r || !r.schwer || !(r.boerse_pf > 0)) f.push('Fall leer: kein schwer Verletzter mit Börse');
    else { const topf = topf_von(T, m), h0 = hat(T, topf), q0 = ort(T, m), N = rd(SOLL.abholen_s) - rd(SOLL.waffen.messer.takt);
      schritte(T, N - 1); if (!T.F.leute.includes(m) || !st(T, m) || st(T, m).lage !== 'schwer' || weg(ort(T, m), q0) > 1e-6) f.push('schwer Verletzter vor 60 s abgeholt oder bewegt');
      m.warten = 39.9; schritte(T, 1); if (T.F.leute.includes(m) || st(T, m)) f.push('nach genau 60 s nicht abgeholt'); if (hat(T, topf) !== h0 + r.boerse_pf || K_boersen(T, m).length) f.push('Börse beim Abholen nicht zurück');
      const rec = N2.rec(m.benannt), t = T.W.uhr.t; if (!rec || !wo0(rec, t + 3600)) f.push('Fall leer: Benannter ohne Plan');
      else { if (N2.wo(rec, t + 3600) !== null || N2.wo(rec, t + SOLL.versorgt_tage * TAG - 60) !== null) f.push('abgeholter Benannter ist unterwegs'); if (!N2.wo(rec, t + SOLL.versorgt_tage * TAG + 60)) f.push('nach 3 Spieltagen nicht wieder unterwegs'); } }
    // aus der Blase gefallen
    let m2 = null, r2 = null; for (let k = 0; k < 6 && !(r2 && r2.schwer); k++) { m2 = stell(T, { alter: 'alt' }); r2 = um(T, m2, 'messer'); }
    if (!r2 || !r2.schwer) f.push('Fall leer: zweiter schwer Verletzter'); else { const rec = N2.rec(m2.benannt); T.F.entferne(m2, 'test'); schritte(T, 1); if (N2.wo(rec, T.W.uhr.t + 3600) !== null) f.push('aus der Blase gefallener schwer Verletzter ist unterwegs'); } })();
  // (e) Befund 3: wer am Boden liegt (umgehauen oder umgestoßen), lässt sich nicht ansprechen, bedrohen, berauben, bestechen – und nichts ändert sich; steht er, wieder ja
  (() => { const T = welt({ ohneLeben: true }); T.G.schoepfe('sp:bar', 50000, 's', 'entwickler');
    const m = stell(T, { alter: 'alt' }), r = um(T, m, 'baseball'); if (!r.umgehauen) f.push('Fall leer: nicht umgehauen');
    for (const [name, fn] of [['ansprechen', x => T.N2.ansprechen(x)], ['bedrohen', x => T.N2.bedrohen(x)], ['berauben', x => T.N2.berauben(x)], ['bestechen', x => T.N2.bestechen(x, 50)]]) {
      ran(T, m, 1.0); const s0 = T.W.pruefsumme(), e0 = T.ev.length, b0 = bar(T), a = fn(m); if (!a || a.ausgang !== 'liegt') f.push(name + ' an Umgehauenem: ' + JSON.stringify(a));
      if (T.W.pruefsumme() !== s0 || T.ev.length !== e0 || bar(T).s !== b0.s || bar(T).w !== b0.w) f.push(name + ' an Umgehauenem ändert etwas'); }
    const m2 = stell(T); nimmw(T, 'baseball'); schritte(T, 30); ran(T, m2, 1.0); const r2 = T.K.schlag(); if (!r2 || !r2.boden) f.push('Fall leer: nicht umgestoßen'); else { const a = T.N2.ansprechen(m2); if (!a || a.ausgang !== 'liegt') f.push('ansprechen am Boden: ' + JSON.stringify(a)); }
    schritte(T, rd(SOLL.boden_s) + 2); ran(T, m2, 1.0); const a2 = T.N2.ansprechen(m2); if (!a2 || a2.ausgang === 'liegt') f.push('nach dem Aufstehen: ' + JSON.stringify(a2)); })();
  // (f) Befund 5: ein Plausch endet mit dem ersten Treffer, auch für den, der sich wehrt; der Partner geht weiter
  (() => { const T = welt({ ohneLeben: true }), a = stell(T), b = stell(T), N2 = T.N2; N2.halte(a, b.nr, 30, N2.plausch); N2.halte(b, a.nr, 30, N2.plausch); schritte(T, 2);
    if (!N2.plausch.has(a.nr) || !N2.plausch.has(b.nr)) f.push('Fall leer: kein Plausch'); else { nimmw(T, 'faust'); ran(T, a, 1.0); const r = T.K.schlag(); if (!r || !r.treffer || r.haltung !== 'wehrt') f.push('Fall leer: Plaudernder wehrt sich nicht');
      if (N2.plausch.has(a.nr)) f.push('Plausch des Gegners läuft weiter'); schritte(T, 3); if (N2.plausch.has(b.nr) || !(b.v > 0)) f.push('Partner plaudert weiter (v ' + b.v + ')'); if (a.v !== 0) f.push('Gegner geht'); } })();
  // (g) Befund 6: keine Börse durch die Wand – von der freien Seite ja
  (() => { const T = welt({ ohneLeben: true }); let fall = null;
    for (const g of T.F.gehwege) { if (fall || g.l < 20 || Math.hypot(g.x - 1100, g.y - 1700) > 500) continue; const p = T.F.lage({ e: g.i, vor: true, s: g.l / 2, seite: 0.5 }); let ww = null, wf = null;
      for (let k = 0; k < 16; k++) { const w = k * Math.PI / 8, x = p.x + 1.5 * Math.cos(w), y = p.y + 1.5 * Math.sin(w); if (!T.N.frei(x, y, p.x, p.y)) { if (ww === null) ww = w; } else if (wf === null && T.N.frei(p.x + 3 * Math.cos(w), p.y + 3 * Math.sin(w), p.x, p.y)) wf = w; }
      if (ww === null || wf === null) continue;
      for (let k = 0; k < 16 && !fall; k++) { const m = stell(T, { kante: g.i }); m.phi_test = wf; const r = um(T, m, 'baseball'); if (r.boerse_pf > 0) fall = { m, ww, wf }; else { T.F.entferne(m, 'test'); schritte(T, 1); } } }
    if (!fall) f.push('Fall leer: keine Börse an einer Wand');
    else { const b = T.K.boersen().find(q => q.nr === fall.m.nr), s = sp(T); s.x = b.x + 1.5 * Math.cos(fall.ww); s.y = b.y + 1.5 * Math.sin(fall.ww);
      if (T.N.frei(s.x, s.y, b.x, b.y)) f.push('Fall leer: keine Wand zwischen Spieler und Börse'); const a = T.K.hebe_auf(); if (!a || a.ok !== false || a.grund !== 'keine_boerse') f.push('Börse durch die Wand aufgehoben: ' + JSON.stringify(a));
      s.x = b.x + 1.5 * Math.cos(fall.wf); s.y = b.y + 1.5 * Math.sin(fall.wf); const a2 = T.K.hebe_auf(); if (!a2 || !a2.ok) f.push('von der freien Seite nicht aufgehoben: ' + JSON.stringify(a2)); } })();
  // (h) Befund 9: wer liegt oder kämpft, bleibt am Ort, auch wenn andere Systeme Seite, Stelle, Kante oder Warten ändern; die Selbstprüfung des Kerns sieht es
  for (const [name, w, prof] of [['umgehauen', 'baseball', { alter: 'alt' }], ['umgestoßen', 'baseball', {}], ['schwer verletzt', 'messer', { alter: 'alt' }], ['kämpft', 'faust', {}]]) {
    const T = welt({ ohneLeben: true }), m = stell(T, prof); let r = null;
    if (name === 'umgestoßen' || name === 'kämpft') { nimmw(T, w); schritte(T, 30); ran(T, m, 1.0); r = T.K.schlag(); } else r = um(T, m, w);
    const lage0 = st(T, m) && st(T, m).lage; if (!r || !r.treffer || (name === 'kämpft' ? !st(T, m).kaempft : lage0 === 'steht')) { f.push('Fall leer: ' + name); continue; }
    const q0 = ort(T, m), e0 = m.e, vor0 = m.vor; m.seite += 0.6; m.s += 1.0; m.warten = 39.9;
    if (name !== 'kämpft' && T.K.pruefe().liegt_bewegt !== 1) f.push(name + ': Selbstprüfung sieht den Versetzten nicht (' + T.K.pruefe().liegt_bewegt + ')');
    m.v = 1.5; if (name !== 'kämpft' && T.K.pruefe().liegt_bewegt !== 1) f.push(name + ': Selbstprüfung sieht den Gehenden nicht');
    schritte(T, 1); if (weg(ort(T, m), q0) > 1e-6 || m.e !== e0 || m.vor !== vor0 || m.v !== 0 || m.warten !== 0) f.push(name + ': bewegt sich (' + weg(ort(T, m), q0).toFixed(3) + ' m, warten ' + m.warten + ')');
    if (T.K.pruefe().liegt_bewegt !== 0) f.push(name + ': Selbstprüfung meldet nach der Runde noch Bewegte'); }
  // (i) Befund 10: jedes Feld, das das Weitere bestimmt, zählt im Zustand (Prüfsumme) – Feld für Feld verändert und zurückgesetzt
  (() => { const T = welt({ ohneLeben: true }), K = T.K, a = gegner(T); schritte(T, 30); const { m } = mit_boerse(T); let sv = null; for (let k = 0; k < 6 && !sv; k++) { const x = stell(T, { alter: 'alt' }), r = um(T, x, 'messer'); if (r.schwer) { T.F.entferne(x, 'test'); schritte(T, 1); sv = x; } }
    if (!sv || !K.versorgt.size || !K.b.length || !K.k.get(a.nr)) f.push('Fall leer: Zustand ohne Gegner, Börse oder Versorgten');
    else { const S = K.k.get(a.nr), B = K.b[0], vk = [...K.versorgt.keys()][0], z0 = JSON.stringify(K.zustand()), p0 = T.W.pruefsumme();
      const felder = [['Waffe', () => { const v = K.waffe; K.waffe = v === 'messer' ? 'machete' : 'messer'; return () => K.waffe = v; }], ['echte Zeit', () => { K.echt += 0.1; return () => K.echt -= 0.1; }], ['Takt frei ab', () => { K.frei_ab += 0.1; return () => K.frei_ab -= 0.1; }],
        ['Börsen-Nummer', () => { K.nb++; return () => K.nb--; }]];
      for (const x of ['leben', 'max', 'bis', 'aktiv_bis', 'naechster', 'v0', 'reich']) felder.push(['Eintrag ' + x, () => { const v = S[x]; S[x] = v + 1; return () => S[x] = v; }]);
      felder.push(['Eintrag Lage', () => { const v = S.lage; S.lage = 'boden'; return () => S.lage = v; }], ['Eintrag Haltung', () => { const v = S.haltung; S.haltung = 'flieht'; return () => S.haltung = v; }], ['Eintrag Person', () => { const v = S.id; S.id = 'N9999'; return () => S.id = v; }],
        ['Eintrag Lage festgehalten', () => { const v = S.pose; S.pose = v ? null : { e: 0 }; return () => S.pose = v; }], ['Eintrag Nummer', () => { const v = S.nr; S.nr = v + 100000; return () => S.nr = v; }]);
      for (const x of ['x', 'y', 'nr', 'pf']) felder.push(['Börse ' + x, () => { const v = B[x]; B[x] = v + 1; return () => B[x] = v; }]);
      felder.push(['Börse Topf', () => { const v = B.topf; B.topf = 'boerse:nk999'; return () => B.topf = v; }], ['Börse Herkunft', () => { const v = B.von; B.von = 'hh:H999999'; return () => B.von = v; }],
        ['Versorgt bis', () => { const v = K.versorgt.get(vk); K.versorgt.set(vk, v + 1); return () => K.versorgt.set(vk, v); }], ['Versorgter', () => { K.versorgt.set('N8888', 1e9); return () => K.versorgt.delete('N8888'); }]);
      for (const [name, an] of felder) { const zurueck = an(); const z1 = JSON.stringify(K.zustand()), p1 = T.W.pruefsumme(); zurueck(); if (z1 === z0 || p1 === p0) f.push('Zustand ohne ' + name); }
      if (JSON.stringify(K.zustand()) !== z0) f.push('Zustand nach dem Zurücksetzen anders'); } })();
  // (j) Befund 11: nach der Festnahme ist die Hand die Faust – auch wenn die Waffe neu ins Inventar kommt; ein Schlag direkt nach der Festnahme meldet die Faust
  (() => { const T = welt(), K = T.K; nimmw(T, 'machete'); const m = stell(T); T.Q.festnahme(); T.Q.gewahrsam = null; T.Q.drin = null; ran(T, m, 1.0); const e0 = T.ev.length, r = K.schlag();
    const E = evs(T, 'nahkampf_treffer', e0); if (!r || !r.treffer || r.waffe !== 'faust' || r.schaden !== SOLL.waffen.faust.schaden) f.push('Schlag direkt nach der Festnahme: ' + JSON.stringify(r)); schritte(T, 2);
    const E2 = evs(T, 'nahkampf_treffer', e0); if (E2.length !== 1 || E2[0].daten.waffe !== 'faust') f.push('Ereignis nach der Festnahme: ' + JSON.stringify(E2.map(e => e.daten.waffe)));
    K.nimm('machete'); if (K.hand() !== 'faust') f.push('Machete neu im Inventar und ohne Wahl in der Hand'); K.waehle('machete'); if (K.hand() !== 'machete') f.push('Machete lässt sich nach der Festnahme nicht wählen'); })();
  // (k) Befund 12: jede Börse hat einen eigenen Topf (nie wieder vergeben)
  (() => { const T = welt({ ohneLeben: true }), namen = [];
    for (let k = 0; k < 3; k++) { const { m } = mit_boerse(T), b = T.K.boersen().find(q => q.nr === m.nr); namen.push(b.topf); const s = sp(T); s.x = b.x; s.y = b.y; const a = T.K.hebe_auf(); if (!a || !a.ok) f.push('Fall leer: Börse nicht aufgehoben'); }
    if (new Set(namen).size !== 3 || namen.some(x => !/^boerse:nk\d+$/.test(x))) f.push('Topf-Namen der Börsen: ' + namen.join(', ')); })();
  // (l) grün gebliebene Fehlervarianten des zweiten Prüfers
  // v6: „leer bis Tagesende“ in Spielzeit, auch an Spieltag 2
  (() => { const T = welt({ ohneLeben: true, tag: 2 }), { m } = mit_boerse(T), rec = T.N2.rec(m.benannt), t = T.W.uhr.t; if (rec.leer_bis !== (Math.floor(t / TAG) + 1) * TAG) f.push('leer bis ' + rec.leer_bis + ' statt Ende von Spieltag ' + Math.floor(t / TAG)); })();
  // v7: Haushalt nur mit Schwarzgeld – die Börse fällt trotzdem, höchstens das Schwarzgeld
  (() => { const T = welt({ ohneLeben: true }); T.G.topf('test:ablage', 'test', 'test'); let b = 0, ok = true;
    for (let k = 0; k < 24 && !b; k++) { const m = stell(T, { alter: 'alt' }); let leer_ = false;
      const r = um(T, m, 'baseball', () => { if (!leer_ && m.benannt) { const tp = topf_von(T, m), S = T.G.stand(tp), alles = S.s + S.w; if (alles > 0) T.G.buche(tp, 'test:ablage', alles, 'test'); T.G.schoepfe(tp, 2000, 'w', 'entwickler'); leer_ = true; } });
      if (r.boerse_pf > 0) { b = r.boerse_pf; if (b > 2000) ok = false; } }
    if (!b) f.push('Haushalt nur mit Schwarzgeld: in 24 Versuchen keine Börse'); else if (!ok) f.push('Börse größer als das Schwarzgeld'); })();
  // v27: Haushalt ohne Geld – keine Börse und kein leerer Topf
  (() => { const T = welt({ ohneLeben: true }); T.G.topf('test:ablage', 'test', 'test');
    for (let k = 0; k < 12; k++) { const m = stell(T, { alter: 'alt' }); let leer_ = false; const r = um(T, m, 'baseball', () => { if (!leer_ && m.benannt) { const tp = topf_von(T, m), S = T.G.stand(tp), alles = S.s + S.w; if (alles > 0) T.G.buche(tp, 'test:ablage', alles, 'test'); leer_ = true; } }); if (r.boerse_pf) f.push('Börse aus leerem Haushalt'); }
    if (T.G.stand('boerse:nk1')) f.push('leerer Börsen-Topf angelegt'); })();
  // v8: gesperrt und im Takt – der Grund ist die Sperre
  (() => { const T = welt(), m = stell(T); nimmw(T, 'faust'); schritte(T, 30); ran(T, m, 1.0); T.K.schlag(); T.auto = { id: 'A1' }; const r = T.K.schlag(); if (!r || r.ok !== false || r.grund !== 'im_auto') f.push('gesperrt im Takt: ' + JSON.stringify(r)); T.auto = null; })();
  // v9, v22, v21: Haltung einmal je Opfer gezählt; Grund der Beförderung „geschlagen“; Freunde erfahren es
  (() => { const T = welt({ ohneLeben: true }), K = T.K; let mf = null;
    for (let k = 0; k < 20 && !mf; k++) { const m = stell(T), w0 = T.N2.weitersagen.length, z0 = K.z.wehrt + K.z.flieht; hau(T, m, 'faust', 3); const rec = T.N2.rec(m.benannt);
      if (!rec || rec.grund !== 'geschlagen') f.push('Grund der Beförderung ' + (rec && rec.grund)); if (K.z.wehrt + K.z.flieht !== z0 + 1) f.push('Haltung ' + (K.z.wehrt + K.z.flieht - z0) + '-mal gezählt');
      const fr = T.N2.freunde(rec.id).length; if (fr) { mf = m; if (T.N2.weitersagen.length !== w0 + fr) f.push('Freunde erfahren es nicht: ' + (T.N2.weitersagen.length - w0) + ' statt ' + fr); } T.F.entferne(m, 'test'); schritte(T, 1); }
    if (!mf) f.push('Fall leer: kein Opfer mit Freunden'); })();
  // v12: Benannte aus den Daten zahlen aus ihrem eigenen Topf p:<id>, nicht aus einem Haushalt
  (() => { const T = welt({ ohneLeben: true }), N2 = T.N2; let fall = null;
    for (const p of T.D.k3n2.personen) { if (fall) break; if (!(hat(T, 'p:' + p.id) > 30000) || N2.sicht.has(p.id)) continue; const g = T.F.gehwege.find(q => q.l >= 20 && !T.benutzt.has(q.i) && Math.hypot(q.x - 1100, q.y - 1728) < 300); T.benutzt.add(g.i);
      const m = N2.erscheine(p.id, g.i, g.l / 2, true); m.v = 1.3; m.npc = Object.assign({}, m.npc, { jaehzorn: 100, angst: 0 }); const s = sp(T), q = T.F.lage(m); s.x = q.x + 4; s.y = q.y;
      const vor = hat(T, 'p:' + p.id), rec = N2.rec(p.id), hh = rec.haus ? hat(T, 'hh:' + rec.haus) : 0, r = um(T, m, 'baseball'); if (r.boerse_pf > 0) fall = { p, vor, r, hh, rec }; }
    if (!fall) f.push('Fall leer: keine Börse eines Benannten aus den Daten');
    else { if (hat(T, 'p:' + fall.p.id) !== fall.vor - fall.r.boerse_pf) f.push('Börse nicht aus p:' + fall.p.id); if (fall.rec.haus && hat(T, 'hh:' + fall.rec.haus) !== fall.hh) f.push('Börse eines Benannten aus dem Haushalt'); } })();
  // v16, v18, v26: Felder der Ereignisse – genommen mit Opfer und am Ort der Börse; Treffer mit dem wirklich abgezogenen Schaden
  (() => { const T = welt({ ohneLeben: true }), e0 = T.ev.length, { m, r } = mit_boerse(T), b = T.K.boersen().find(q => q.nr === m.nr), s = sp(T); s.x = b.x + 1; s.y = b.y; let a = T.K.hebe_auf();
    if (!a || !a.ok) { s.x = b.x; s.y = b.y; a = T.K.hebe_auf(); } schritte(T, 2); const E = evs(T, 'geldboerse_genommen', e0);
    if (E.length !== 1 || E[0].daten.opfer !== m.nr || !gleich(E[0].x, b.x) || !gleich(E[0].y, b.y) || E[0].daten.betrag !== r.boerse_pf) f.push('Ereignis genommen: ' + JSON.stringify(E.map(e => [e.x, e.y, e.daten])));
    const H = evs(T, 'nahkampf_treffer', e0).filter(e => e.daten.opfer === m.nr); if (H.length !== 2 || H[0].daten.schaden !== SOLL.waffen.baseball.schaden || H[1].daten.schaden !== SOLL.leben_alt - SOLL.waffen.baseball.schaden || H[1].daten.leben !== 0) f.push('Ereignis Treffer, Schaden: ' + JSON.stringify(H.map(e => e.daten))); })();
  // v20: ohne Inventar lässt sich keine Waffe wählen
  (() => { const T = welt({ ohneInventar: true }), r = T.K.waehle('messer'); if (!r || r.ok !== false || r.grund !== 'nicht_im_besitz' || T.K.hand() !== 'faust') f.push('ohne Inventar Messer gewählt: ' + JSON.stringify(r)); })();
  // v25: Jähzorn 30 / Angst 30 – die Hälfte wehrt sich (Angst zählt mit)
  (() => { const T = welt({ ohneLeben: true }); let w = 0, N = 0; for (let k = 0; k < 150; k++) { const m = stell(T, { jaehzorn: 30, angst: 30 }); const r = hau(T, m, 'faust')[0]; if (r && r.treffer) { N++; if (r.haltung === 'wehrt') w++; } T.F.entferne(m, 'test'); T.benutzt.clear(); schritte(T, 1); }
    if (N < 140 || Math.abs(w / N - 0.5) > 0.12) f.push('Jähzorn 30 / Angst 30: ' + w + ' von ' + N + ' wehren sich'); MESS.push('Jähzorn 30 / Angst 30: ' + Math.round(100 * w / N) + ' % wehren sich (Soll 50 %)'); })();
  // v3, v23: ein Halt von NPC II (angesprochen) während des Kampfs – nach dem Ablassen steht er, solange der Halt läuft, und geht danach mit seinem Gehtempo weiter
  (() => { const T = welt({ ohneLeben: true }), m = gegner(T), N = rd(G.ablassen_s); ran(T, m, 2.5); schritte(T, N - 61); const a = T.N2.ansprechen(m); schritte(T, 60);
    if (!a || !T.N2.steht.has(m.nr) || !st(T, m).kaempft) f.push('Fall leer: kein Halt während des Kampfs (' + JSON.stringify(a) + ')');
    else { schritte(T, 1); if (st(T, m).kaempft) f.push('Fall leer: kämpft noch'); const q0 = ort(T, m); schritte(T, 1); if (T.N2.steht.has(m.nr) && weg(ort(T, m), q0) > 1e-6) f.push('geht nach dem Kampf, obwohl der Halt läuft');
      schritte(T, rd(4)); const q1 = ort(T, m); schritte(T, 60); if (T.N2.steht.has(m.nr) || !(m.v > 0) || weg(ort(T, m), q1) < 1) f.push('nach Kampf und Halt bleibt er stehen (v ' + m.v + ')'); } })();
  // Luftschlag: kein Ereignis (auch nicht eine Runde später)
  (() => { const T = welt(); nimmw(T, 'faust'); sp(T).blick = 0; const e0 = T.ev.length, r = T.K.schlag(); schritte(T, 2); if (!r || !r.ok || r.treffer) f.push('Fall leer: kein Luftschlag ' + JSON.stringify(r)); if (evz(T, e0)) f.push('Luftschlag meldet ein Ereignis'); })();
  // zwei Gegner in derselben Runde, der erste schlägt den Spieler tot: der zweite Schlag wird abgelehnt und zählt nicht
  (() => { const T = welt(), k = kante_bei(T), a = stell(T, { kante: k, s: 10 }), b = stell(T, { kante: k, s: 11 }); nimmw(T, 'faust'); schritte(T, 30);
    ran(T, a, 1.0); T.K.schlag(); schritte(T, rd(SOLL.waffen.faust.takt)); ran(T, b, 1.0); T.K.schlag(); const A = T.K.k.get(a.nr), B = T.K.k.get(b.nr);
    if (!A || !B || A.haltung !== 'wehrt' || B.haltung !== 'wehrt') f.push('Fall leer: zwei Gegner'); else { B.naechster = A.naechster; const qa = T.F.lage(a), qb = T.F.lage(b), s = sp(T); s.x = (qa.x + qb.x) / 2; s.y = (qa.y + qb.y) / 2;
      if (!T.N.frei(qa.x, qa.y, s.x, s.y) || !T.N.frei(qb.x, qb.y, s.x, s.y)) f.push('Fall leer: Wand zwischen den Gegnern'); T.L.schaden(T.L.leben - G.schaden, 'entwickler'); const z0 = T.K.z.gegner_schlaege; schritte(T, 2 * n);
      if (!T.L.krankenhaus || T.K.z.gegner_schlaege !== z0 + 1) f.push('zwei Gegner, Tod: ' + (T.K.z.gegner_schlaege - z0) + ' Gegenschläge gezählt, Krankenhaus ' + !!T.L.krankenhaus); } })();
  // ein Halt (angesprochen) während des Kampfs endet, wenn der Gegner bei Leben 30 flieht
  (() => { const T = welt({ ohneLeben: true }), m = gegner(T, 'machete', 1.0); ran(T, m, 2.5); const a = T.N2.ansprechen(m); if (!a || !T.N2.steht.has(m.nr)) f.push('Fall leer: kein Halt (' + JSON.stringify(a) + ')');
    else { for (const w of ['machete', 'faust', 'messer']) { schritte(T, 30); nimmw(T, w); ran(T, m, 1.0); T.K.schlag(); } if (st(T, m).haltung !== 'flieht') f.push('Fall leer: keine Flucht bei Leben ' + st(T, m).leben);
      if (T.N2.steht.has(m.nr) || T.N2.plausch.has(m.nr)) f.push('Halt von NPC II bleibt bei der Flucht'); } })();
  pruef(PRUEF[10], f, 'Gegner rückt bis zur Entfernung des Treffers nach (1,58/1,63 m, danach 1,5 m); lässt ab über 10 m; auf der Fahrbahn Flucht (Schwere 2); schwer Verletzte nach genau 60 s abgeholt, 3 Spieltage nicht unterwegs; Liegende reden nicht (4 Aufrufe, nichts geändert); Plausch endet; keine Börse durch die Wand; Liegende und Kämpfende bleiben am Ort (4 Lagen); 25 Felder im Zustand; Hand nach Festnahme; eigene Töpfe; leer bis an Tag 2; Schwarzgeld-Haushalt; leerer Haushalt; Sperre vor Takt; Haltung einmal, Grund, Freunde; Benannte aus den Daten; Felder der Ereignisse; ohne Inventar; Angst zählt; Halt nach dem Kampf');
});

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !A_.includes('--kern') && fs.existsSync(path.join(__dirname, 'k3-nahkampf-mutationen.cjs'))) {
  const MU = require('./k3-nahkampf-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nahkampf-mut-'));
  log('Gegenproben (Mutationen, test/k3-nahkampf-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    // ein Kern, der nicht lädt („Kern fehlt“), ist keine erkannte Mutation (F68)
    const p = cp.spawn(process.execPath, [__filename, '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/nahkampf-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
