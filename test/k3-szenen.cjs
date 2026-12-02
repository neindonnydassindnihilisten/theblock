// THE BLOCK – Prüfung Szenen am Straßenrand: Prügelei und Handtaschenraub unter Leuten (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-szenen-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben und gemessen (Ausgangswert art/karte3/szenen-ausgangswert.txt, „Kern fehlt“). Gegenproben sind Mutationen des Kerns (test/k3-szenen-mutationen.cjs);
// im Prüfmodus genügt die erste rote Prüfung (LC7). Sollwerte in SOLL (F66); jeder Fall in einer eigenen Funktion (LC5); Zustand des Kerns und Ereignisse eine Runde später lesen (LC6);
// Grenzen genau und beidseitig (F70, LC2); „Fall leer“ ist rot (F69, F80); Fälle mit stehendem Spieler (C5, Befund 1).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss, Kampfreaktion, Crews und Szenen über ihre verknuepfe().
// Aufruf: node test/k3-szenen.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei>
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/szenen.js');
const K3 = lade('fundament'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), KRM = lade('kampfreaktion'), CRM = lade('crews');
const log = MUT ? () => {} : console.log;
const PRUEF = ['Z1 Takt und Auswahl', 'Z2 Prügelei', 'Z3 Handtaschenraub', 'Z4 Der Spieler stört, Blase', 'Z5 Gleichlauf, Zustand, Langlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
// opfer_m: Fassung 4 (Projektinhaber 29.11., 21:3x: „Krimineller sucht Opfer“); raub: Fassung 5 (Lauf 9, 30.11.: der Täter läuft sichtbar hin, Frage 12 nach Vorschlag);
// raub.schwere, raub.dauer: Fassung 6 (Lauf 10, 30.11., nach dem zweiten Prüfer: Anlauf-Reaktion Schwere 1 = unterbricht_ab − 1; eine Reaktion je Anlauf, Dauer anlauf + neu)
const SOLL = {
  takt: 120, anteil_raub: 0.5, ort_m: 100, paar_m: 3, opfer_m: 10, gehtempo: 1.3, pruegelei: { dauer: 30, streit: 5 }, raub: { greif: 2, anlauf: 15, renn: 3.5, neu: 1, hinter: 4, schwere: 1, dauer: 16 }, ereignis: { reichweite: 0, dauer: 60, von: 'szene' },
  meile: { x: 500, y: 1615 }, runden_je_s: 30, alt: '2486a60', arten_n: 2000, arten_tol: 0.035,
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/polizei.js', 'src/k3/polizei2.js', 'src/k3/leben.js',
    'src/k3/nahkampf.js', 'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html']
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const CD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/crews-daten.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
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
versuch(0, () => { (() => {
  const f = [];
  // erste Szene genau nach 120 echten s (eine Runde vorher keine – auch kein Raub), danach je Takt; nie zwei zugleich
  (() => { const T = welt({ leute: 2, dichte: 1 }), n = rd(SOLL.takt); let vor = -1;
    for (let k = 1; k <= n + 2; k++) { T.W.schritt(); if (k === n - 1) vor = T.Z.z.pruegeleien + T.Z.z.anlaeufe; } const nach = T.Z.z.pruegeleien + T.Z.z.anlaeufe;
    if (vor !== 0) f.push('Szene schon vor 120 s'); if (nach !== 1) f.push('nach 120 s ' + nach + ' Szenen (' + JSON.stringify(T.Z.z) + ')');
    let offen = 0, mx = 0; const e0 = T.ev.length; let i = e0;
    for (let k = 0; k < rd(3 * SOLL.takt); k++) { T.W.schritt(); for (; i < T.ev.length; i++) { const e = T.ev[i]; if (e.art === 'szene_start') offen++; if (e.art === 'szene_ende') offen--; } mx = Math.max(mx, offen); }
    const n2 = T.Z.z.pruegeleien + T.Z.z.anlaeufe; if (n2 < 3 || n2 > 4) f.push('in 4 Takten ' + n2 + ' Szenen (' + JSON.stringify(T.Z.z) + ')'); if (mx > 1) f.push(mx + ' Szenen zugleich'); })();
  // Paar bis 3 m genau, 3,1 m nicht; bis ort_m (Fassung 3: 100 m) vom Spieler, 0,5 m darüber nicht
  for (const [name, d, sm, soll] of [['Paar 3,0 m', SOLL.paar_m, undefined, true], ['Paar 3,1 m', SOLL.paar_m + 0.1, undefined, false], ['Spieler ' + SOLL.ort_m + ' m', 2, SOLL.ort_m, true], ['Spieler ' + SOLL.ort_m + ',5 m', 2, SOLL.ort_m + 0.5, false]]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, d, { spieler_m: sm, v: 0 }); schritte(T, 1); const w = T.Z.waehle_paar(); const ok = !!w && new Set(w).has(P.a.nr) && new Set(w).has(P.b.nr);
    if (Math.abs(dist(T, P.a, P.b) - d) > 1e-6) { f.push(name + ': Fall leer, Paar ' + dist(T, P.a, P.b)); return; }
    if (sm !== undefined) { const s = sp(T), q = T.F.lage(P.a); if (Math.abs(Math.hypot(q.x - s.x, q.y - s.y) - sm) > 1e-6) { f.push(name + ': Fall leer, Abstand ' + Math.hypot(q.x - s.x, q.y - s.y)); return; } }
    if (ok !== soll) f.push(name + ': ' + (ok ? 'gewählt' : 'nicht gewählt') + ' ' + JSON.stringify(w)); })();
  // nicht: Alte (Junge schon), Liegende, wer reagiert, wer gegen den Spieler kämpft, Crew-Angreifer, wer bei Leute II steht, auf dem Übergang
  for (const [name, an, soll] of [['alt', (T, P) => { P.a.npc.alter = 'alt'; }, false], ['jung', (T, P) => { P.a.npc.alter = 'jung'; }, true], ['liegt', (T, P) => { T.K.verletze(P.a, 99, { art: 'schlag' }); T.K.verletze(P.a, 1, { art: 'schlag' }); }, false],
    ['reagiert', (T, P) => { T.N.starte(P.a, 'gaffen', 1, [0, 0], -1); }, false], ['Angreifer', (T, P) => { T.C.angreifer.set(P.a.nr, { crew: 'meile' }); }, false], ['steht bei Leute II', (T, P) => { T.N2.steht.set(P.a.nr, { v0: 1.3 }); }, false],
    ['kämpft', (T, P) => { P.a.npc.jaehzorn = 100; P.a.npc.angst = 0; faust(T, P.a); T.N.r.delete(P.a.nr); }, false]]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }); schritte(T, 1); if (!T.Z.waehle_paar()) { f.push(name + ': Fall leer, Paar ohne Grund nicht gewählt'); return; } an(T, P);
    if (name === 'kämpft' && !(T.K.stand(P.a) || {}).kaempft) { f.push('kämpft: Fall leer'); return; }
    const w = T.Z.waehle_paar(); if (!!(w && w.includes(P.a.nr)) !== soll) f.push(name + ': ' + (soll ? 'nicht gewählt' : 'trotzdem gewählt')); })();
  (() => { const T = welt({ regeln: AUS }), F = T.F; let i = -1; for (let k = 0; k < F.K.length; k++) { const K = F.K[k]; if (K[2] !== 'uebergang' || !(K[3] >= 6)) continue; const m = F.neu(k, 1, true), q = F.lage(m); F.entferne(m, 'test'); if (Math.hypot(q.x - SOLL.meile.x, q.y - SOLL.meile.y) < 400) { i = k; break; } }
    if (i < 0) { f.push('Übergang: Fall leer'); return; } const a = F.neu(i, 1, true), b = F.neu(i, 3, true); for (const m of [a, b]) { m.v = 0; m.seite = 0.3; m.npc = { gruppe: 'Kriminelle', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; } const s = sp(T), q = F.lage(a); s.x = q.x + 3; s.y = q.y;
    if (F.K[a.e][2] !== 'uebergang') { f.push('Übergang: Läufer nicht auf dem Übergang'); return; } for (const art of ['pruegelei', 'raub']) { const w = T.Z.waehle_paar(art); if (w && (w.includes(a.nr) || w.includes(b.nr))) f.push('Paar auf dem Übergang gewählt (' + art + ')'); } })();
  // Fassung 4 (Projektinhaber 29.11., 21:3x: „Krimineller sucht Opfer“): ein Krimineller nimmt sich ein Opfer bis 10 m (10,0 ja, 10,1 nein) – die Prügelei bleibt bei 3 m
  for (const [name, d, soll_r, soll_p] of [['Raub 10,0 m', SOLL.opfer_m, true, false], ['Raub 10,1 m', SOLL.opfer_m + 0.1, false, false], ['Raub 3,0 m', SOLL.paar_m, true, true]]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, d, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); if (Math.abs(dist(T, P.a, P.b) - d) > 1e-6) { f.push(name + ': Fall leer'); return; }
    const has = w => !!w && w.includes(P.a.nr) && w.includes(P.b.nr), wr = T.Z.waehle_paar('raub'), wp = T.Z.waehle_paar('pruegelei');
    if (has(wr) !== soll_r) f.push(name + ': Raub-Paar ' + JSON.stringify(wr)); if (has(wp) !== soll_p) f.push(name + ': Prügelei-Paar ' + JSON.stringify(wp)); })();
  // ohne Paar für die Prügelei, aber mit Krimineller und Opfer bis 10 m: es wird ein Raub (statt „kein Paar“); ohne Kriminellen bleibt es „kein Paar“; gibt es ein Paar, bleibt es die Prügelei
  for (const [name, d, gr, soll] of [['Raub statt Prügelei', 8, 'Kriminelle', 'raub'], ['ohne Kriminellen kein Paar', 8, 'Normale', null], ['Paar da: Prügelei', 2, 'Kriminelle', 'pruegelei']]) (() => {
    const T = welt({ regeln: { takt_s: 1e9, anteil_raub: 0 } }); const P = paar(T, d, { v: 0, pa: { gruppe: gr } }); schritte(T, 1); const z0 = T.Z.z.ohne_paar, r = T.Z.starte(null, null, null);
    if (soll === null) { if (r.ok || r.grund !== 'kein_paar' || T.Z.z.ohne_paar !== z0 + 1) f.push(name + ': ' + JSON.stringify(r)); return; }
    if (!r.ok || r.art !== soll) f.push(name + ': ' + JSON.stringify(r)); else if (soll === 'raub' && (r.taeter !== P.a.nr || r.opfer !== P.b.nr)) f.push(name + ': Täter/Opfer ' + JSON.stringify(r)); })();
  // von Hand mit gegebenem Paar (Knöpfe der Probe, Prüffälle): gewürfelt wird die Art, aber kein „Raub statt Prügelei“ – das gilt nur für die Auswahl im Takt
  (() => { const T = welt({ regeln: { takt_s: 1e9, anteil_raub: 0 } }); const P = paar(T, 8, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); const r = T.Z.starte(null, P.a, P.b);
    if (!r.ok || r.art !== 'pruegelei') f.push('von Hand (Paar 8 m, Krimineller): ' + JSON.stringify(r)); if (T.Z.szene) T.Z.beende('test'); })();
  // Raub nur mit einem Kriminellen im Paar; Arten über viele Szenen je rund zur Hälfte (Paar mit einem Kriminellen)
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }); schritte(T, 1); if (T.Z.waehle_paar('raub')) f.push('Raub-Paar ohne Kriminellen'); const r = T.Z.starte('raub', P.a, P.b); if (!r || r.ok || r.grund !== 'kein_taeter') f.push('Raub ohne Kriminellen: ' + JSON.stringify(r));
    P.b.npc.gruppe = 'Kriminelle'; const w = T.Z.waehle_paar('raub'); if (!w || !w.includes(P.b.nr)) f.push('Raub-Paar mit Kriminellem nicht gewählt'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); let r = 0, n = 0; for (let k = 0; k < SOLL.arten_n; k++) { const x = T.Z.starte(null, P.a, P.b); if (x && x.ok) { n++; if (x.art === 'raub') r++; } T.Z.beende('test'); P.a.v = 0; P.b.v = 0; T.N.r.delete(P.a.nr); T.N.r.delete(P.b.nr); }
    MESS.push('Arten: ' + r + ' Raube von ' + n + ' Szenen'); if (n < SOLL.arten_n || Math.abs(r / n - SOLL.anteil_raub) > SOLL.arten_tol) f.push('Arten: ' + r + ' Raube von ' + n); })();
  // Nachlauf Lauf 6 (29.11., grüne Gegenproben der Fassung 2): Liegende ohne Reaktion; Wand zwischen beiden (Sicht wie NPC I, auch nur in eine Richtung); jedes Paar kommt dran, auch das letzte;
  // keine zweite Szene, solange eine läuft; Takt ab dem Beginn der Prügelei; ohne Paar erst nach dem nächsten Takt wieder
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }); schritte(T, 1); if (!T.Z.waehle_paar()) { f.push('liegt ohne Reaktion: Fall leer'); return; }
    const S = T.K.neu(P.a); S.lage = 'umgehauen'; S.bis = 1e12; if (!T.K.liegt(P.a) || T.N.r.has(P.a.nr)) { f.push('liegt ohne Reaktion: Fall leer'); return; }
    const w = T.Z.waehle_paar(); if (w && w.includes(P.a.nr)) f.push('Liegender ohne Reaktion gewählt'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }); schritte(T, 1); if (!T.Z.waehle_paar()) { f.push('Wand: Fall leer'); return; } const frei = T.N.frei.bind(T.N), qa = T.F.lage(P.a);
    for (const [name, zu] of [['Wand', () => false], ['Wand nur von a aus', (x, y) => !(Math.abs(x - qa.x) < 1e-9 && Math.abs(y - qa.y) < 1e-9)], ['Wand nur von b aus', (x, y) => Math.abs(x - qa.x) < 1e-9 && Math.abs(y - qa.y) < 1e-9]]) {
      T.N.frei = (x, y, x2, y2) => zu(x, y) && frei(x, y, x2, y2); if (T.Z.waehle_paar()) f.push(name + ': Paar trotzdem gewählt'); T.N.frei = frei; }
    if (!T.Z.waehle_paar()) f.push('Wand: ohne Wand kein Paar mehr'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }), c = T.F.neu(P.g.i, 2 + 2.9, true); c.v = 0; c.seite = 0.5; c.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; schritte(T, 1);
    const alle = T.Z.paare('pruegelei'); if (alle.length !== 3) { f.push('letztes Paar: Fall leer, ' + alle.length + ' Paare'); return; } const n = new Map(); for (let k = 0; k < 300; k++) { const w = T.Z.waehle_paar(); n.set(String(w), (n.get(String(w)) || 0) + 1); }
    for (const q of alle) if (!(n.get(String(q)) >= 50)) f.push('Paar ' + q + ' kaum gewählt (' + (n.get(String(q)) || 0) + ' von 300)'); MESS.push('drei Paare in 300 Wahlen: ' + alle.map(q => n.get(String(q)) || 0).join('/')); })();
  (() => { const T = welt({}); const P = paar(T, 2, { v: 0 }), Q = paar(T, 2, { v: 0 }); schritte(T, 1); const r1 = T.Z.starte('pruegelei', P.a, P.b), r2 = T.Z.starte('pruegelei', Q.a, Q.b);
    if (!r1.ok) { f.push('zweite Szene: Fall leer'); return; } if (r2.ok || r2.grund !== 'laeuft' || T.Z.szene.a !== P.a.nr || T.Z.z.pruegeleien !== 1) f.push('zweite Szene neben der ersten: ' + JSON.stringify(r2));
    const e = T.Z.echt; if (Math.abs(T.Z.naechste - (e + SOLL.takt)) > 1e-9) f.push('Takt nach der Prügelei nicht ab dem Beginn: ' + (T.Z.naechste - e)); })();
  (() => { const T = welt({}), n = rd(SOLL.takt); schritte(T, n + rd(10)); if (T.Z.z.ohne_paar !== 1) f.push('ohne Paar: ' + T.Z.z.ohne_paar + ' Versuche in 130 s statt 1');
    if (Math.abs(T.Z.naechste - 2 * SOLL.takt) > 1 / RD + 1e-9) f.push('ohne Paar: nächster Versuch bei ' + T.Z.naechste + ' s statt ' + 2 * SOLL.takt); })();
  pruef(PRUEF[0], f, 'erste Szene genau nach 120 s (vorher keine), dann je Takt, nie zwei zugleich; Paar 3,0 ja / 3,1 nein; Raub: Krimineller und Opfer 10,0 ja / 10,1 nein (Prügelei weiter 3 m), ohne Prügelei-Paar ein Raub statt „kein Paar“; Spieler ' + SOLL.ort_m + ' ja / ' + SOLL.ort_m + ',5 nein; nicht Alte (Junge ja), Liegende, Reagierende, Kämpfende, Angreifer, Stehende von Leute II, nicht auf dem Übergang; Raub nur mit Kriminellem; Arten je rund zur Hälfte');
})(); });

// ---------- Z2 Prügelei ----------
versuch(1, () => { (() => {
  const f = [], Pr = SOLL.pruegelei;
  // a hat mehr Angst als Jähzorn (verliert), b umgekehrt – und andersherum; Zuschauer 6 m daneben
  for (const [name, pa, pb, verl] of [['a verliert', { angst: 80, jaehzorn: 20 }, { angst: 20, jaehzorn: 80 }, 'a'], ['b verliert', { angst: 10, jaehzorn: 60 }, { angst: 70, jaehzorn: 30 }, 'b']]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, 2, { pa, pb }), w = (() => { const m = T.F.neu(P.g.i, 2 + 8, true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 0, jaehzorn: 50, gesetz: 50 }; return m; })();
    schritte(T, 1); const qa = T.F.lage(P.a), qb = T.F.lage(P.b), mx = (qa.x + qb.x) / 2, my = (qa.y + qb.y) / 2, vor0 = [P.a.vor, P.b.vor], e0 = T.ev.length, r = T.Z.starte('pruegelei', P.a, P.b); if (!r || !r.ok) { f.push(name + ': Start ' + JSON.stringify(r)); return; }
    let steht = true, eigene = 0, zu = false; const n = rd(Pr.dauer);
    for (let k = 0; k < n - 1; k++) { T.W.schritt(); if (P.a.v !== 0 || P.b.v !== 0) steht = false; if (T.N.r.has(P.a.nr) || T.N.r.has(P.b.nr)) eigene++; if (T.N.r.has(w.nr)) zu = true; }
    if (!steht) f.push(name + ': die beiden stehen nicht'); if (eigene) f.push(name + ': Beteiligte reagieren auf ihren Streit (' + eigene + ' Runden)'); if (!zu) f.push(name + ': Zuschauer in 6 m reagiert nicht'); if (!T.Z.szene) f.push(name + ': vor 30 s schon zu Ende');
    schritte(T, 2); if (T.Z.szene) f.push(name + ': nach 30 s nicht zu Ende'); schritte(T, 1);
    const S = evs(T, 'streit', e0); if (S.length !== Pr.dauer / Pr.streit || S.some(e => e.von !== SOLL.ereignis.von || e.reichweite !== SOLL.ereignis.reichweite || e.dauer !== SOLL.ereignis.dauer || Math.abs(e.x - mx) > 1e-6 || Math.abs(e.y - my) > 1e-6)) f.push(name + ': Streit-Ereignisse ' + S.length + ' ' + JSON.stringify(S[0]));
    const A0 = evs(T, 'szene_start', e0), E0 = evs(T, 'szene_ende', e0); if (A0.length !== 1 || A0[0].daten.art !== 'pruegelei' || E0.length !== 1 || E0[0].daten.grund !== 'fertig') f.push(name + ': Start/Ende ' + A0.length + '/' + E0.length);
    const L = verl === 'a' ? P.a : P.b, Wn = verl === 'a' ? P.b : P.a, rl = T.N.r.get(L.nr), rw = T.N.r.get(Wn.nr);
    if (!rl || rl.art !== 'fliehen') f.push(name + ': Verlierer flieht nicht (' + (rl && rl.art) + ')'); if (rw && rw.art === 'fliehen') f.push(name + ': Sieger flieht');
    if (rl) { const q = T.F.lage(Wn); if (Math.abs(rl.x - q.x) > 0.5 || Math.abs(rl.y - q.y) > 0.5) f.push(name + ': Verlierer flieht nicht vor dem Sieger'); }
    if (!(Wn.v > 0)) f.push(name + ': Sieger geht nicht weiter'); if (Wn.vor !== vor0[verl === 'a' ? 1 : 0]) f.push(name + ': Sieger geht in eine andere Richtung'); })();
  // Streit genau alle 5 s: der zweite in Runde 150 (eine Runde vorher nicht)
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); const e0 = T.ev.length; schritte(T, 1); const n1 = evs(T, 'streit', e0).length;
    schritte(T, rd(Pr.streit) - 2); const n2 = evs(T, 'streit', e0).length; schritte(T, 1); schritte(T, 1); const n4 = evs(T, 'streit', e0).length;
    if (n1 !== 1 || n2 !== 1 || n4 !== 2) f.push('Streit-Takt: ' + [n1, n2, n4]); })();
  // eine wichtigere Reaktion (Gefahr daneben) oder ein Crew-Angriff beendet die Szene („unterbrochen“); wer stand, geht danach mit 1,3 m/s
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { pa: { angst: 100, jaehzorn: 0 }, pb: { angst: 100, jaehzorn: 0 } }); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); const q = T.F.lage(P.a), e0 = T.ev.length;
    T.W.ereignisse.melde('gefahr', { x: q.x + 3, y: q.y, reichweite: 60, dauer: 60, von: 'test' }); schritte(T, 3); if (T.Z.szene) f.push('Gefahr daneben: Szene läuft weiter'); const E = evs(T, 'szene_ende', e0);
    if (!E.length || E[0].daten.grund !== 'unterbrochen') f.push('Gefahr: Ende ' + JSON.stringify(E.map(e => e.daten))); if (!T.N.r.has(P.a.nr) && !T.N.r.has(P.b.nr)) f.push('Gefahr: keiner reagiert'); })();
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 2, { v: 0 }); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); T.C.nimm_auf(P.b, 'meile', false); T.C.vergeltung.set(P.b.nr, 1e12); schritte(T, 3); if (!T.C.angreifer.has(P.b.nr)) { f.push('Angriff: Fall leer'); return; }
    if (T.Z.szene) f.push('Angriff: Szene läuft weiter'); if (P.a.v !== SOLL.gehtempo) f.push('wer stand, geht mit ' + P.a.v + ' statt ' + SOLL.gehtempo); })();
  // Nachlauf Lauf 6: eine fremde Reaktion ab Schwere 2 unterbricht, Schwere 1 nicht (die Szene läuft, die Reaktion endet); die eigene Reaktion auf den eigenen Streit unterbricht nie
  // (auch nicht, wenn schon Schwere 1 unterbräche); wer während der Szene liegt, beendet sie; nach der Szene das Gehtempo von vorher (0,9 m/s)
  for (const [name, schwere, soll] of [['fremde Reaktion Schwere 2', 2, false], ['fremde Reaktion Schwere 1', 1, true]]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); const q = T.F.lage(P.a);
    T.N.starte(P.a, 'gaffen', schwere, [q.x + 5, q.y], -7); schritte(T, 2); if (!!T.Z.szene !== soll) f.push(name + ': Szene ' + (T.Z.szene ? 'läuft weiter' : 'beendet'));
    if (soll && T.N.r.has(P.a.nr)) f.push(name + ': Reaktion bleibt in der Szene'); if (!soll && T.Z.z.unterbrochen !== 1) f.push(name + ': nicht als unterbrochen gezählt'); })();
  (() => { const T = welt({ regeln: Object.assign({ unterbricht_ab: 1 }, AUS) }); const P = paar(T, 2, { v: 0, pa: { angst: 0, jaehzorn: 100 }, pb: { angst: 100, jaehzorn: 0 } }); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b);
    let eigene = 0, ende = null; const e0 = T.ev.length; for (let k = 0; k < rd(SOLL.pruegelei.dauer) - 1; k++) { T.W.schritt(); if (!T.Z.szene && ende === null) ende = k; }
    const S = evs(T, 'streit', e0).length; if (ende !== null || T.Z.z.unterbrochen) f.push('eigener Streit unterbricht (Runde ' + ende + ', ' + S + ' Streite)'); if (S < 5) f.push('eigener Streit: Fall leer, ' + S + ' Streite'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0 }); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); const S = T.K.neu(P.b); S.lage = 'umgehauen'; S.bis = 1e12; const e0 = T.ev.length; schritte(T, 2);
    if (T.N.r.has(P.b.nr)) { f.push('liegt in der Szene: Fall leer (Reaktion)'); return; } if (T.Z.szene) f.push('wer in der Szene liegt, beendet sie nicht'); const E = evs(T, 'szene_ende', e0); if (!E.length || E[0].daten.grund !== 'unterbrochen') f.push('liegt: Ende ' + JSON.stringify(E.map(e => e.daten))); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0.9 }); schritte(T, 1); if (P.a.v !== 0.9) { f.push('Gehtempo 0,9: Fall leer'); return; } T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); T.Z.beende('test');
    if (P.a.v !== 0.9 || P.b.v !== 0.9) f.push('nach der Szene ' + P.a.v + ' / ' + P.b.v + ' m/s statt 0,9 wie vorher'); })();
  pruef(PRUEF[1], f, 'beide stehen 30 s ohne eigene Reaktion, Streit alle 5 s am Ort (6 Ereignisse), Start und Ende; der Ängstlichere flieht vor dem Sieger, der Sieger geht in seine Richtung weiter; Zuschauer reagieren; Gefahr oder Angriff unterbricht; Gehtempo');
})(); });

// ---------- Z3 Handtaschenraub ----------
versuch(2, () => { (() => {
  const f = [];
  for (const [name, pa, pb, soll] of [['Krimineller a', { gruppe: 'Kriminelle', jaehzorn: 10 }, { jaehzorn: 90 }, 'a'], ['Krimineller b', { jaehzorn: 90 }, { gruppe: 'Kriminelle', jaehzorn: 10 }, 'b'], ['beide, Jähzorn', { gruppe: 'Kriminelle', jaehzorn: 30 }, { gruppe: 'Kriminelle', jaehzorn: 70 }, 'b'], ['beide gleich', { gruppe: 'Kriminelle' }, { gruppe: 'Kriminelle' }, 'klein']]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, 2, { pa, pb }); polizei_weg(T); schritte(T, 1); const e0 = T.ev.length, z0 = T.N.zeugen.length, p0 = T.P.fahndung.punkte, d0 = dist(T, P.a, P.b);
    const t = soll === 'a' ? P.a : soll === 'b' ? P.b : (P.a.nr < P.b.nr ? P.a : P.b), o = t === P.a ? P.b : P.a, qo = T.F.lage(o), qt = T.F.lage(t);
    const r = T.Z.starte('raub', P.a, P.b); if (!r || !r.ok) { f.push(name + ': Start ' + JSON.stringify(r)); return; } if (T.Z.szene) f.push(name + ': Raub bleibt als Szene'); schritte(T, 2);
    if (evs(T, 'szene_ende', e0).length !== 1 || T.Z.z.unterbrochen) f.push(name + ': Ende ' + JSON.stringify(evs(T, 'szene_ende', e0).map(e => e.daten)) + ', unterbrochen ' + T.Z.z.unterbrochen);
    const E = evs(T, 'panik', e0); if (E.length !== 1 || E[0].daten.nr !== o.nr || E[0].daten.taeter !== t.nr || E[0].von !== SOLL.ereignis.von || Math.abs(E[0].x - qo.x) > 1e-6 || Math.abs(E[0].y - qo.y) > 1e-6) f.push(name + ': Panik ' + JSON.stringify(E.map(e => [e.daten, e.x, e.y])) + ' statt Opfer ' + o.nr);
    const rt = T.N.r.get(t.nr), ro = T.N.r.get(o.nr); if (!rt || rt.art !== 'fliehen' || !ro || ro.art !== 'fliehen') f.push(name + ': fliehen ' + (rt && rt.art) + ' / ' + (ro && ro.art));
    else if (Math.abs(rt.x - qo.x) > 0.5 || Math.abs(ro.x - qt.x) > 0.5) f.push(name + ': fliehen nicht voreinander');
    schritte(T, rd(3)); if (!(dist(T, P.a, P.b) > d0 + 3)) f.push(name + ': nicht auseinander (' + d0.toFixed(1) + ' → ' + dist(T, P.a, P.b).toFixed(1) + ' m)');
    if (T.N.zeugen.length !== z0 || evs(T, 'zeuge_will_melden', e0).length || T.P.fahndung.punkte !== p0) f.push(name + ': Zeugen oder Fahndung'); if (T.Z.szene) f.push(name + ': Raub bleibt als Szene stehen');
  })();
  (() => { const T = welt(); const P = paar(T, 2, { pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); const e = T.Z.echt, r = T.Z.starte('raub', P.a, P.b); if (!r.ok) { f.push('Takt: Fall leer'); return; } if (Math.abs(T.Z.naechste - (e + SOLL.takt)) > 1e-9) f.push('Takt nach dem Raub nicht neu: ' + (T.Z.naechste - e)); })();
  // auch die Prügelei bringt keine Zeugen und keine Fahndung; die Taten des Spielers zählen nicht
  (() => { const T = welt({ regeln: AUS, leute: 1, dichte: 0.5 }); polizei_weg(T); schritte(T, rd(3)); const P = paar(T, 2); schritte(T, 1); const e0 = T.ev.length, z0 = T.N.zeugen.length, p0 = T.P.fahndung.punkte, k0 = T.R.z.koerperverletzung;
    T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(SOLL.pruegelei.dauer) + 3); if (T.N.zeugen.length !== z0 || evs(T, 'zeuge_will_melden', e0).length || T.P.fahndung.punkte !== p0 || T.R.z.koerperverletzung !== k0) f.push('Prügelei: Zeugen, Fahndung oder Tat des Spielers'); })();
  // Fassung 5: Anlauf des Täters – Zahlen; bis 2,0 m greift er sofort zu, ab 2,1 m rennt er hin (NPC I einmischen mit Renntempo) und greift beim Erreichen zu
  (() => { const T = welt({ regeln: AUS }), R = T.Z.R.raub; for (const [k, v] of Object.entries({ greif_m: SOLL.raub.greif, anlauf_s: SOLL.raub.anlauf, renn_v: SOLL.raub.renn, neu_s: SOLL.raub.neu, hinter_m: SOLL.raub.hinter, schwere: SOLL.raub.schwere })) if (R[k] !== v) f.push('raub.' + k + ' = ' + R[k] + ' statt ' + v); })();
  for (const [d, sofort] of [[SOLL.raub.greif, true], [SOLL.raub.greif + 0.1, false]]) (() => { const T = welt({ regeln: AUS }); const P = paar(T, d, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); const e0 = T.ev.length; const r = T.Z.starte('raub', P.a, P.b);
    if (!r.ok || r.anlauf !== !sofort || !!T.Z.szene !== !sofort) { f.push('Raub ' + d + ' m: ' + JSON.stringify(r) + ' Szene ' + !!T.Z.szene); return; }
    if (sofort) { schritte(T, 1); if (r.grund !== 'fertig' || T.Z.z.anlaeufe !== 1 || T.Z.z.raube !== 1) f.push('Raub 2,0 m: Grund ' + r.grund + ', ' + JSON.stringify(T.Z.z)); }   // Fassung 6: sofortiger Zugriff ist ein Anlauf und ein Raub
    if (!sofort) { const x = T.N.r.get(P.a.nr); if (!x || x.art !== 'einmischen' || x.v !== SOLL.raub.renn || P.a.v !== SOLL.raub.renn) f.push('Anlauf: Reaktion ' + JSON.stringify(x && [x.art, x.v]) + ', Tempo ' + P.a.v); if (evs(T, 'panik', e0).length) f.push('Panik vor dem Zugriff');
      // Fassung 6: Schwere und Dauer der Anlauf-Reaktion; Ziel genau hinter_m hinter dem Opfer auf der Linie vom Täter
      if (x && (x.schwere !== SOLL.raub.schwere || Math.abs(x.dauer - SOLL.raub.dauer) > 1e-9)) f.push('Anlauf: Schwere ' + x.schwere + ', Dauer ' + x.dauer);
      if (x) { const qt = T.F.lage(P.a), qo = T.F.lage(P.b), dd = Math.hypot(qo.x - qt.x, qo.y - qt.y), zx = qo.x + (qo.x - qt.x) / dd * SOLL.raub.hinter, zy = qo.y + (qo.y - qt.y) / dd * SOLL.raub.hinter;
        if (Math.hypot(x.x - zx, x.y - zy) > 1e-6) f.push('Anlauf: Ziel ' + Math.hypot(x.x - qo.x, x.y - qo.y).toFixed(3) + ' m vom Opfer, ' + Math.hypot(x.x - zx, x.y - zy).toFixed(3) + ' m neben dem Soll'); }
      let k = 0; for (; k < rd(3) && T.Z.szene; k++) schritte(T, 1); schritte(T, 1); if (T.Z.szene || T.Z.z.raube !== 1 || evs(T, 'panik', e0).length !== 1) f.push('Anlauf 2,1 m: nach ' + k + ' Runden Szene ' + !!T.Z.szene + ', Raube ' + T.Z.z.raube); } })();
  // der Täter holt ein gehendes Opfer in 8 m ein (vor dem Ende des Anlaufs), Panik genau einmal, danach fliehen beide; Zähler: ein Anlauf, ein Raub
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 8, { pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); const e0 = T.ev.length, beginn = T.Z.echt, je0 = T.N.z.je.einmischen || 0, r = T.Z.starte('raub', P.a, P.b); if (!r.ok || !r.anlauf) { f.push('8 m: ' + JSON.stringify(r)); return; }
    // Fassung 6: neu ausgerichtet alle neu_s (nächste Ausrichtung höchstens neu_s voraus), eine Reaktion je Anlauf in NPC I, Takt ab dem Beginn
    let k = 0, aus = 0; for (; k < rd(SOLL.raub.anlauf) && T.Z.szene; k++) { schritte(T, 1); const S = T.Z.szene; if (S && !(S.streit > T.Z.echt - 1e-9 && S.streit <= T.Z.echt + SOLL.raub.neu + 1e-9)) aus++; } schritte(T, 1); const E = evs(T, 'szene_ende', e0);
    if (aus) f.push('8 m: ' + aus + ' Runden mit Ausrichtung außerhalb von neu_s'); if ((T.N.z.je.einmischen || 0) - je0 !== 1) f.push('8 m: ' + ((T.N.z.je.einmischen || 0) - je0) + ' Einmischen-Reaktionen in NPC I statt 1');
    if (Math.abs(T.Z.naechste - (beginn + AUS.takt_s)) > 1e-6) f.push('8 m: Takt ab ' + (T.Z.naechste - AUS.takt_s - beginn).toFixed(2) + ' s nach dem Beginn');   // Takt der Welt ohne Takt (AUS)
    if (T.Z.szene || T.Z.z.raube !== 1 || T.Z.z.anlaeufe !== 1 || evs(T, 'panik', e0).length !== 1 || E.length !== 1 || E[0].daten.grund !== 'fertig') f.push('8 m: Szene ' + !!T.Z.szene + ', ' + JSON.stringify(T.Z.z) + ', Ende ' + JSON.stringify(E.map(e => e.daten)));
    const ra = T.N.r.get(P.a.nr), rb = T.N.r.get(P.b.nr); if (!ra || ra.art !== 'fliehen' || !rb || rb.art !== 'fliehen') f.push('8 m: nach dem Zugriff fliehen ' + (ra && ra.art) + '/' + (rb && rb.art)); MESS.push('Anlauf 8 m: Zugriff nach ' + (k / RD).toFixed(1) + ' s'); })();
  // das Opfer ist schneller (5 m/s): nach genau 15 s „entwischt“ – keine Panik, kein Raub, der Täter geht mit seinem alten Tempo weiter
  // nach genau 15 s „entwischt“ – keine Panik, kein Raub, der Täter geht mit seinem alten Tempo weiter (stand er, mit 1,3 m/s). Fassung 6: das Opfer steht 10 m entfernt und der Täter
  // rennt in diesem Fall nur 0,5 m/s (nur renn_v des Kerns geändert, alle anderen Zahlen aus dem Kern) – so erreicht er es nicht und keiner kommt an einen Übergang (an der Meile oft nah)
  for (const [vt, soll_v] of [[1.1, 1.1], [0, SOLL.gehtempo]]) (() => { const T = welt({ regeln: AUS }); T.Z.R.raub = Object.assign({}, T.Z.R.raub, { renn_v: 0.5 }); const P = paar(T, 10, { v: vt, pa: { gruppe: 'Kriminelle' } }); P.b.v = 0; schritte(T, 1);
    const e0 = T.ev.length, r = T.Z.starte('raub', P.a, P.b); if (!r.ok || !r.anlauf) { f.push('entwischt: Fall leer ' + JSON.stringify(r)); return; }
    let ueb = false, noch = false; for (let k = 0; k < rd(SOLL.raub.anlauf); k++) { if (k === rd(SOLL.raub.anlauf) - 1) noch = !!T.Z.szene; schritte(T, 1); for (const m of [P.a, P.b]) if (T.F.K[m.e][2] === 'uebergang') ueb = true; }
    if (ueb) { f.push('entwischt: Fall leer (Übergang)'); return; } schritte(T, 1); const E = evs(T, 'szene_ende', e0), x = T.N.r.get(P.a.nr);
    if (!noch || T.Z.szene || T.Z.z.entwischt !== 1 || T.Z.z.raube || evs(T, 'panik', e0).length || E.length !== 1 || E[0].daten.grund !== 'entwischt' || (x && x.art === 'einmischen') || Math.abs(P.a.v - soll_v) > 1e-9)
      f.push('entwischt (Täter ' + vt + ' m/s): eine Runde vorher ' + noch + ', ' + JSON.stringify(T.Z.z) + ', Ende ' + JSON.stringify(E.map(e => e.daten)) + ', Täter ' + (x && x.art) + ' ' + P.a.v); })();
  // während des Anlaufs: eine andere Reaktion des Täters (Flucht) beendet ihn („unterbrochen“); schlägt der Spieler den Täter, endet er („gestört“)
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('unterbrochen: Fall leer'); return; }
    const q = T.F.lage(P.a); T.N.starte(P.a, 'fliehen', 3, [q.x + 5, q.y], 77); let k = 0; for (; k < 3 && T.Z.szene; k++) schritte(T, 1); const x = T.N.r.get(P.a.nr); if (T.Z.szene || T.Z.z.unterbrochen !== 1 || !x || x.art !== 'fliehen') f.push('unterbrochen: ' + JSON.stringify(T.Z.z) + ' ' + (x && x.art));
    else if (P.a.v !== x.v) f.push('unterbrochen: in der Runde des Endes Tempo ' + P.a.v + ' statt der Flucht ' + x.v); })();
  // Fassung 6: jede fremde Reaktion (auch Gaffen, Schwere 2) beendet den Anlauf; eine Körperverletzung neben dem Täter beendet ihn, wenn NPC I ihn reagieren lässt (Schwere 2 ≥ unterbricht_ab), sonst läuft er weiter
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('gaffen: Fall leer'); return; }
    T.N.starte(P.a, 'gaffen', 2, [0, 0], 78); schritte(T, 2); if (T.Z.szene || T.Z.z.unterbrochen !== 1) f.push('gaffen (Schwere 2) unterbricht nicht: ' + JSON.stringify(T.Z.z)); })();
  (() => { let unter = 0, weiter = 0;
    for (const saat of [31, 32, 33, 34, 35, 36]) { const T = welt({ regeln: AUS, saat }); polizei_weg(T); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle', angst: 100, jaehzorn: 0 } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); const S = T.Z.szene; if (!S) continue;
      const q = T.F.lage(P.a); T.W.ereignisse.melde('koerperverletzung', { x: q.x + 2, y: q.y + 1, reichweite: 0, dauer: 60, von: 'test', daten: {} }); schritte(T, 3); const x = T.N.r.get(P.a.nr);
      if (T.Z.szene) { weiter++; if (x !== S.r) f.push('Körperverletzung (Saat ' + saat + '): Anlauf läuft mit fremder Reaktion ' + (x && x.art)); }
      else { unter++; if (T.Z.z.unterbrochen !== 1 || !x || x === S.r) f.push('Körperverletzung (Saat ' + saat + '): Ende ohne fremde Reaktion ' + JSON.stringify(T.Z.z)); } }
    if (!unter) f.push('Körperverletzung neben dem Täter beendet den Anlauf nie (' + weiter + '-mal weiter)'); MESS.push('Körperverletzung neben dem Täter: ' + unter + '-mal unterbrochen, ' + weiter + '-mal weiter'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('Opfer bei Leute II: Fall leer'); return; }
    if (!T.N2.halte(P.b, 'spieler', 30, T.N2.steht) || !T.N2.steht.has(P.b.nr)) { f.push('Opfer bei Leute II: Fall leer'); return; } schritte(T, 2); if (T.Z.szene || T.Z.z.unterbrochen !== 1) f.push('Opfer bei Leute II: ' + JSON.stringify(T.Z.z)); })();
  // Fassung 6 (Gegenprobe „Greifen durch die Wand“ blieb über Fassung 5 grün): Täter und Opfer 1–1,9 m auseinander, eine Wand dazwischen (gesucht auf zwei Gehwegen nahe der Meile) – kein Zugriff
  (() => { const T = welt({ regeln: AUS }), F = T.F; const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('Wand: Fall leer (kein Anlauf)'); return; }
    const G = new Map(), lage = (k, st) => { const m = F.neu(k, st, true), q = F.lage(m); q.seite = m.seite; F.entferne(m, 'test'); return q; }; let fund = null;
    for (let k = 0; k < F.K.length && !fund; k++) { const K = F.K[k]; if (K[2] !== 'gehweg' || !(K[3] > 1)) continue; const q0 = lage(k, 0); if (Math.hypot(q0.x - SOLL.meile.x, q0.y - SOLL.meile.y) > 150) continue;
      for (let st = 0.5; st < K[3] && !fund; st += 0.5) { const q = lage(k, st), gx = Math.floor(q.x / 2), gy = Math.floor(q.y / 2);
        for (let dx = -1; dx <= 1 && !fund; dx++) for (let dy = -1; dy <= 1 && !fund; dy++) for (const o of G.get((gx + dx) + ',' + (gy + dy)) || []) { const d = Math.hypot(o[2] - q.x, o[3] - q.y);
          if (o[0] !== k && d > 1 && d < 1.9 && !T.N.frei(o[2], o[3], q.x, q.y) && !T.N.frei(q.x, q.y, o[2], o[3])) { fund = [o, [k, st, q.x, q.y, q.seite]]; break; } }
        const key = gx + ',' + gy; if (!G.has(key)) G.set(key, []); G.get(key).push([k, st, q.x, q.y, q.seite]); } }
    if (!fund) { f.push('Wand: Fall leer (kein Paar hinter einer Wand)'); return; }
    P.a.e = fund[0][0]; P.a.s = fund[0][1]; P.a.vor = true; P.a.seite = fund[0][4]; P.b.e = fund[1][0]; P.b.s = fund[1][1]; P.b.vor = true; P.b.seite = fund[1][4]; P.b.v = 0; const qa = F.lage(P.a), qb = F.lage(P.b), s = sp(T); s.x = qa.x + 3; s.y = qa.y + 3;
    if (Math.hypot(qa.x - qb.x, qa.y - qb.y) > SOLL.raub.greif || T.N.frei(qa.x, qa.y, qb.x, qb.y)) { f.push('Wand: Fall leer (' + Math.hypot(qa.x - qb.x, qa.y - qb.y).toFixed(2) + ' m, frei ' + T.N.frei(qa.x, qa.y, qb.x, qb.y) + ')'); return; }
    schritte(T, 2); if (T.Z.z.raube) f.push('Wand: Zugriff durch die Wand (' + Math.hypot(qa.x - qb.x, qa.y - qb.y).toFixed(2) + ' m)'); })();
  // Fassung 6: nie auf der Fahrbahn – kommt das Opfer auf einen Übergang, ist es entwischt; der Täter dort: unterbrochen
  for (const wer of ['Opfer', 'Täter']) (() => { const T = welt({ regeln: AUS }), F = T.F; const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('Übergang ' + wer + ': Fall leer'); return; }
    const m = wer === 'Opfer' ? P.b : P.a, q = F.lage(m); let i = -1, bd = 1e9; for (let k = 0; k < F.K.length; k++) { const K = F.K[k]; if (K[2] !== 'uebergang' || !(K[3] >= 4)) continue; const A = F.P[K[0]], d = Math.hypot(A[0] - q.x, A[1] - q.y); if (d < bd) { bd = d; i = k; } }
    if (i < 0 || bd > 40) { f.push('Übergang ' + wer + ': Fall leer (' + bd + ' m)'); return; } m.e = i; m.s = 1; m.vor = true; if (F.K[m.e][2] !== 'uebergang') { f.push('Übergang ' + wer + ': Fall leer'); return; } const e0 = T.ev.length; schritte(T, 2); const E = evs(T, 'szene_ende', e0), soll = wer === 'Opfer' ? 'entwischt' : 'unterbrochen';
    if (T.Z.szene || E.length !== 1 || E[0].daten.grund !== soll || T.Z.z.raube) f.push('Übergang ' + wer + ': ' + JSON.stringify(E.map(e => e.daten)) + ' statt ' + soll + ', ' + JSON.stringify(T.Z.z)); })();
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle', angst: 100, jaehzorn: 0 } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('gestört: Fall leer'); return; }
    const r = faust(T, P.a); if (!r.ok || r.opfer !== P.a.nr) { f.push('gestört: Schlag ' + JSON.stringify(r)); return; } schritte(T, 3); if (T.Z.szene || T.Z.z.gestoert !== 1 || T.Z.z.raube) f.push('gestört: ' + JSON.stringify(T.Z.z)); })();
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' }, pb: { angst: 100, jaehzorn: 0 } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); if (!T.Z.szene) { f.push('gestört am Opfer: Fall leer'); return; }
    const r = faust(T, P.b); if (!r.ok || r.opfer !== P.b.nr) { f.push('gestört am Opfer: Schlag ' + JSON.stringify(r)); return; } schritte(T, 3); if (T.Z.szene || T.Z.z.gestoert !== 1 || T.Z.z.raube) f.push('gestört am Opfer: ' + JSON.stringify(T.Z.z)); })();
  pruef(PRUEF[2], f, 'nur Kriminelle rauben (a oder b), bei zweien der Jähzornigere, bei Gleichstand die kleinere Nummer; Panik am Opfer mit dem Opfer als Auslöser; beide fliehen voreinander; Takt neu; keine Zeugen, Meldung, Fahndung, Tat des Spielers; Fassung 5: bis 2,0 m sofort, ab 2,1 m Anlauf mit Renntempo, 8 m eingeholt, nach 15 s entwischt, unterbrochen, gestört; Fassung 6: Schwere 1, eine Reaktion, Ziel 4 m hinter dem Opfer, neu alle 1 s, jede fremde Reaktion unterbricht, Opfer bei Leute II, Übergang (Opfer entwischt, Täter unterbrochen), Schlag ans Opfer');
})(); });
function polizei_weg(T) { for (const u of T.P.einheiten) { const z = T.P.punkt_bei(sp(T).x + 1500, sp(T).y - 1200); T.P.stelle(u, z.r, z.d); } }

// ---------- Z4 Der Spieler stört, Blase ----------
versuch(3, () => { (() => {
  const f = [];
  // Faust an a, Faust an b, Schuss an b: Szene endet („gestört“); der andere ist Zeuge deiner Tat (wie jeder Läufer)
  for (const [wie, wen] of [['faust', 'a'], ['faust', 'b'], ['schuss', 'b']]) (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 2, { pa: { angst: 100, jaehzorn: 0, gesetz: 100 }, pb: { angst: 100, jaehzorn: 0, gesetz: 100 } }); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2));
    const ziel = wen === 'a' ? P.a : P.b, ander = ziel === P.a ? P.b : P.a, e0 = T.ev.length, z0 = T.N.zeugen.length;
    if (wie === 'faust') { const r = faust(T, ziel); if (!r.ok || r.opfer !== ziel.nr) { f.push(wie + ' ' + wen + ': Fall leer ' + JSON.stringify(r)); return; } }
    else { T.S.gib('pistole'); T.S.waehle('pistole'); const q = T.F.lage(ziel), qa = T.F.lage(ander), s = sp(T); let ok = false; for (let k = 0; k < 64 * 5 && !ok; k++) { const w = (k % 64) * Math.PI / 32, dd = [8, 5, 11, 4, 14][Math.floor(k / 64)], x = q.x + dd * Math.cos(w), y = q.y + dd * Math.sin(w); const ang = Math.abs(Math.atan2(Math.sin(Math.atan2(qa.y - y, qa.x - x) - (w + Math.PI)), Math.cos(Math.atan2(qa.y - y, qa.x - x) - (w + Math.PI))));
        if (T.N.frei(x, y, q.x, q.y) && T.N.frei(q.x, q.y, x, y) && ang > 0.22) { s.x = x; s.y = y; s.blick = w + Math.PI; ok = true; } }
      const r = T.S.schiesse(); if (!r.treffer || r.ziel !== ziel.nr) { f.push('Schuss: Fall leer ' + JSON.stringify(r)); return; } }
    schritte(T, 3); if (T.Z.szene) f.push(wie + ' ' + wen + ': Szene läuft weiter'); const E = evs(T, 'szene_ende', e0); if (E.length !== 1 || E[0].daten.grund !== 'gestoert') f.push(wie + ' ' + wen + ': Ende ' + JSON.stringify(E.map(e => e.daten)));
    if (!T.N.zeugen.slice(z0).some(z => z.nr === ander.nr)) f.push(wie + ' ' + wen + ': der andere ist kein Zeuge deiner Tat'); if (T.Z.z.gestoert !== 1) f.push(wie + ' ' + wen + ': Zähler gestört ' + T.Z.z.gestoert); })();
  // ein Beteiligter verlässt die Blase (a oder b): Szene endet, der andere geht weiter; ein Treffer am Zuschauer stört nicht
  for (const wen of ['a', 'b']) (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); const weg = wen === 'a' ? P.a : P.b, bleibt = weg === P.a ? P.b : P.a; T.F.entferne(weg, 'test'); schritte(T, 2);
    if (T.Z.szene) f.push('Blase ' + wen + ': Szene läuft weiter'); if (!(bleibt.v > 0)) f.push('Blase ' + wen + ': der andere bleibt stehen'); if (T.Z.z.abgebrochen !== 1) f.push('Blase ' + wen + ': Zähler'); })();
  // Fassung 6: beim Raub verlässt Täter oder Opfer die Blase – Grund „blase“, Zähler abgebrochen; ein Täter, der dafür umgedreht hat, geht in seine alte Richtung mit seinem Tempo weiter (ortsgleich)
  for (const wen of ['Opfer', 'Täter']) (() => { const T = welt({ regeln: AUS }), F = T.F; const P = paar(T, 9, { v: 1.1, pa: { gruppe: 'Kriminelle' } }); const K = F.K[P.a.e]; P.a.vor = !P.a.vor; P.a.s = Math.max(0, K[3] - P.a.s); P.a.seite = -P.a.seite;
    schritte(T, 1); const vor0 = P.a.vor; T.Z.starte('raub', P.a, P.b); if (!T.Z.szene || P.a.vor === vor0) { f.push('Raub-Blase ' + wen + ': Fall leer (umgedreht ' + (P.a.vor !== vor0) + ')'); return; } schritte(T, 3); const e0 = T.ev.length, q0 = F.lage(P.a);
    T.F.entferne(wen === 'Opfer' ? P.b : P.a, 'test'); schritte(T, 2); const E = evs(T, 'szene_ende', e0);
    if (T.Z.szene || E.length !== 1 || E[0].daten.grund !== 'blase' || T.Z.z.abgebrochen !== 1 || T.Z.z.entwischt || T.Z.z.unterbrochen) f.push('Raub-Blase ' + wen + ': ' + JSON.stringify(E.map(e => e.daten)) + ', ' + JSON.stringify(T.Z.z));
    if (wen === 'Opfer') { const q1 = F.lage(P.a); if (P.a.vor !== vor0 || Math.hypot(q1.x - q0.x, q1.y - q0.y) > 1 || Math.abs(P.a.v - 1.1) > 1e-9 || T.N.r.has(P.a.nr)) f.push('Raub-Blase: Täter vor ' + P.a.vor + ' statt ' + vor0 + ', Sprung ' + Math.hypot(q1.x - q0.x, q1.y - q0.y).toFixed(2) + ' m, Tempo ' + P.a.v); } })();
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 2), z = T.F.neu(P.g.i, 2 + 2 + 6, true); z.v = 0; z.seite = 0.5; z.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 100, jaehzorn: 0, gesetz: 50 };
    schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(1)); const e0 = T.ev.length, r = faust(T, z); schritte(T, 3); if (!r.ok || r.opfer !== z.nr) { f.push('Zuschauer: Fall leer'); return; } const E = evs(T, 'szene_ende', e0); if (E.some(e => e.daten.grund === 'gestoert') || T.Z.z.gestoert) f.push('Treffer am Zuschauer gilt als Stören'); })();
  // Nachlauf Lauf 6: stört der Spieler, reagiert der andere mit der Schwere seiner Tat wie ohne Szene (die Art wählt NPC I nach eigenem Zufall) – die Szene gibt ihm keine eigene Flucht
  (() => { const R = []; for (const mit of [true, false]) { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 2, { v: 0, pa: { angst: 100, jaehzorn: 0, gesetz: 100 }, pb: { angst: 100, jaehzorn: 0, gesetz: 100 } }); schritte(T, 1);
      if (mit) T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); T.N.r.delete(P.b.nr); const r = faust(T, P.a); if (!r.ok || r.opfer !== P.a.nr) { f.push('gestört wie ohne Szene: Fall leer'); return; } schritte(T, 3);
      const x = T.N.r.get(P.b.nr); R.push(x ? x.schwere : -1); }
    if (R.length === 2 && (R[0] !== R[1] || R[1] !== 2)) f.push('gestört: der andere reagiert mit Schwere ' + R[0] + ' statt wie ohne Szene ' + R[1] + ' (Körperverletzung: 2)'); MESS.push('gestört, Schwere des anderen: ' + R.join(' = ')); })();
  pruef(PRUEF[3], f, 'Faust an a oder b, Schuss an b: Szene endet („gestört“), der andere ist Zeuge deiner Tat; Beteiligter a oder b aus der Blase: Ende, der andere geht weiter; Treffer an einem Zuschauer stört nicht; Fassung 6: Raub-Blase (Täter, Opfer), Täter in alter Richtung');
})(); });

// ---------- Z5 Gleichlauf, Zustand, Langlauf ----------
versuch(4, () => { (() => {
  const f = [];
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5, regeln: AUS }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneZ: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'szenen' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Szenen (ohne Takt) anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  (() => { const lauf = () => { const T = welt({ leute: 2, dichte: 1 }); schritte(T, rd(SOLL.takt) + rd(20)); return T.W.pruefsumme() + ':' + JSON.stringify(T.Z.zustand()); }; const a = lauf(), b = lauf(); if (a !== b) f.push('Prüfsumme zweimal verschieden'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, 2); const Z = T.Z; if (!Z.szene) { f.push('Zustand: Fall leer'); return; } const z0 = JSON.stringify(Z.zustand()); let n = 0;
    for (const [name, an] of [['echte Zeit', () => { Z.echt += 1; return () => Z.echt -= 1; }], ['nächste Szene', () => { Z.naechste += 1; return () => Z.naechste -= 1; }], ['Ende der Szene', () => { Z.szene.bis += 1; return () => Z.szene.bis -= 1; }],
      ['nächster Streit', () => { Z.szene.streit += 1; return () => Z.szene.streit -= 1; }], ['Beteiligter', () => { const v = Z.szene.a; Z.szene.a = 999; return () => Z.szene.a = v; }], ['Art', () => { const v = Z.szene.art; Z.szene.art = 'raub'; return () => Z.szene.art = v; }],
      ['Gehtempo', () => { Z.szene.v0[0] += 1; return () => Z.szene.v0[0] -= 1; }], ['Ort x', () => { Z.szene.x += 1; return () => Z.szene.x -= 1; }], ['Ort y', () => { Z.szene.y += 1; return () => Z.szene.y -= 1; }], ['eigene Streite', () => { Z.szene.ev.push(1); return () => Z.szene.ev.pop(); }], ['alte Richtung', () => { Z.szene.weg[0].vor = !Z.szene.weg[0].vor; return () => Z.szene.weg[0].vor = !Z.szene.weg[0].vor; }], ['alte Stelle', () => { Z.szene.weg[1].s += 1; return () => Z.szene.weg[1].s -= 1; }], ['Wartende', () => { Z.warte.push({ art: 'x' }); return () => Z.warte.pop(); }], ['Zähler', () => { Z.z.pruegeleien++; return () => Z.z.pruegeleien--; }]]) {
      const zur = an(); n++; if (JSON.stringify(Z.zustand()) === z0) f.push('Zustand ohne ' + name); zur(); }
    Z.szene.a = 999999; if (!Z.pruefe().szene_ohne_laeufer) f.push('Selbstprüfung sieht Szene ohne Läufer nicht'); })();
  // Fassung 6: beim Raub stehen Täter, Opfer und die Anlauf-Reaktion im Zustand; die Selbstprüfung sieht eine Szene über ihr Ende hinaus
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 9, { v: 0, pa: { gruppe: 'Kriminelle' } }); schritte(T, 1); T.Z.starte('raub', P.a, P.b); schritte(T, 2); const Z = T.Z; if (!Z.szene) { f.push('Zustand Raub: Fall leer'); return; } const z0 = JSON.stringify(Z.zustand());
    for (const [name, an] of [['Täter', () => { const v = Z.szene.t; Z.szene.t = 999; return () => Z.szene.t = v; }], ['Opfer', () => { const v = Z.szene.o; Z.szene.o = 999; return () => Z.szene.o = v; }], ['Anlauf-Reaktion', () => { const v = Z.szene.r; Z.szene.r = null; return () => Z.szene.r = v; }]]) {
      const zur = an(); if (JSON.stringify(Z.zustand()) === z0) f.push('Zustand Raub ohne ' + name); zur(); }
    if (Z.pruefe().szene_zu_lang) f.push('Selbstprüfung: Szene zu lang, obwohl sie läuft'); Z.szene.bis = Z.echt - 1.5; if (!Z.pruefe().szene_zu_lang) f.push('Selbstprüfung sieht Szene über ihr Ende nicht'); })();
  // Nachlauf Lauf 6: der eigene Zufall wird nur bei einer Wahl gezogen (Art, Paar, Verlierer bei Gleichstand) – 20 s ohne Szene: kein Zug; eine Prügelei mit verschiedenen Profilen: ein Zug (das Paar wird übergeben, Art fest)
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 2, { v: 0, pa: { angst: 80, jaehzorn: 20 } }); schritte(T, 1); let n = 0; const z = T.Z.zufall, alt = z.zahl.bind(z); z.zahl = () => { n++; return alt(); };
    schritte(T, rd(20)); const n0 = n; T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(SOLL.pruegelei.dauer) + 2); z.zahl = alt;
    if (n0 !== 0) f.push('Zufall ohne Szene ' + n0 + '-mal gezogen'); if (n !== 0) f.push('Zufall bei fester Art, festem Paar und klarem Verlierer ' + n + '-mal gezogen'); if (T.Z.z.pruegeleien !== 1) f.push('Zufall: Fall leer'); })();
  // Langlauf: 12 echte Minuten an der Meile mit Leuten, Selbstprüfungen aller Kerne, höchstens eine Szene zugleich
  (() => { const T = welt({ saat: 9, leute: 3, dichte: 1.5, stunde: 22 }); let fehler = 0; for (let s = 0; s < 720; s++) { schritte(T, 30); if (s % 20 === 0) for (const [k, v] of [...Object.entries(T.Z.pruefe()), ...Object.entries(T.K.pruefe()), ...Object.entries(T.N.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 6) f.push('Sekunde ' + s + ': ' + k + ' = ' + v); } }
    const z = T.Z.z; MESS.push('Langlauf 12 echte Minuten: ' + z.pruegeleien + ' Prügeleien, ' + z.anlaeufe + ' Raub-Anläufe (' + z.raube + ' vollendet, ' + z.entwischt + ' entwischt), ' + z.ohne_paar + ' ohne Paar'); if (z.pruegeleien + z.anlaeufe < 4) f.push('Fall leer: ' + JSON.stringify(z)); if (z.pruegeleien + z.anlaeufe > 720 / SOLL.takt + 1) f.push('zu viele Szenen: ' + JSON.stringify(z)); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen'); })();
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } const ohneB = x => x.toString().replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, '');   // npc.js, polizei.js und polizei2.js: Blöcke AUSBAU-C des Pakets C8 (Lauf 6, 29.11.) – außerhalb der Blöcke gleich
    if (['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/polizei2.js'].includes(d) ? ohneB(fs.readFileSync(path.join(ROOT, d))) !== ohneB(alt) : !fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); } MESS.push(n + ' Dateien unverändert'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(PRUEF[4], f, 'alle Systeme mit Szenen ohne Takt gleich wie ohne; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung; Langlauf 12 echte Minuten; Kerne unverändert');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-szenen-mutationen.cjs'))) {
  const MU = require('./k3-szenen-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'szenen-mut-'));
  log('Gegenproben (Mutationen, test/k3-szenen-mutationen.cjs):'); let rot = 0;
  const lauf = ([name, datei, alt, neu]) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, name.replace(/[^a-z0-9]/gi, '_') + '.js'); fs.writeFileSync(fdat, src.replace(alt, () => neu));
    const p = cp.spawn(process.execPath, [__filename, '--mutation', '--kern', fdat]); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), r = (out.match(/ROT: (.*)/) || [])[1] || ''; res([name, code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2], (/Kern fehlt/.test(out) ? 'KERN LÄDT NICHT – ' : '') + (m ? m[1] + ' von ' + m[2] + ' (rot: ' + r + ')' : 'ohne Ergebnis: ' + out.slice(-200).replace(/\n/g, ' '))]); });
  });
  (async () => {
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(lauf)));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/szenen-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
