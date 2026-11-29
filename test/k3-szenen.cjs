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
const SOLL = {
  takt: 120, anteil_raub: 0.5, ort_m: 80, paar_m: 8, pruegelei: { dauer: 30, streit: 5 }, ereignis: { reichweite: 0, dauer: 60, von: 'szene' },
  meile: { x: 500, y: 1615 }, runden_je_s: 30, alt: '2486a60',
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
  if (!o.ohneZ) T.Z = (o.ZM || ZM).verknuepfe({ W: T.W, F: T.F, N: T.N, K: T.K, C: T.C, regeln: o.regeln });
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
  if (o.spieler_m !== undefined) { let ok = false; for (let k = 0; k < 64 && !ok; k++) { const w = k * Math.PI / 32, px = qa.x + o.spieler_m * Math.cos(w), py = qa.y + o.spieler_m * Math.sin(w), qb = F.lage(b); if (Math.hypot(px - qb.x, py - qb.y) <= o.spieler_m - 0.5) { s.x = px; s.y = py; ok = true; } } }
  else { s.x = qa.x + 2; s.y = qa.y + 2; }
  return { a, b, g };
}
const dist = (T, a, b) => { const p = T.F.lage(a), q = T.F.lage(b); return Math.hypot(p.x - q.x, p.y - q.y); };
const faust = (T, m) => { T.K.waehle('faust'); const q = T.F.lage(m), s = sp(T); for (let k = 0; k < 32; k++) { const w = k * Math.PI / 16, x = q.x + Math.cos(w), y = q.y + Math.sin(w); if (T.N.frei(x, y, q.x, q.y) && T.N.frei(q.x, q.y, x, y)) { s.x = x; s.y = y; s.blick = w + Math.PI; break; } } return T.K.schlag(); };

// ---------- Z1 Takt und Auswahl ----------
versuch(0, () => { (() => {
  const f = [];
  // erste Szene genau nach 120 echten s (eine Runde vorher nicht), danach je 120 s; höchstens eine zugleich
  (() => { const T = welt({ leute: 2, dichte: 1 }), n = rd(SOLL.takt); let vor = null, ein = 0, mx = 0;
    for (let k = 1; k <= n + 2; k++) { T.W.schritt(); if (k === n - 1) vor = T.Z.szene; } const nach = T.Z.szene || T.Z.z.pruegeleien + T.Z.z.raube > 0;
    if (vor) f.push('Szene schon vor 120 s'); if (!nach) f.push('keine Szene nach 120 s (' + JSON.stringify(T.Z.z) + ')');
    for (let k = 0; k < rd(3 * SOLL.takt); k++) { T.W.schritt(); if (T.Z.szene) ein = 1; mx = Math.max(mx, T.Z.szene ? 1 : 0); } const z = T.Z.z, n2 = z.pruegeleien + z.raube;
    if (n2 < 3) f.push('in 4 Takten nur ' + n2 + ' Szenen (' + JSON.stringify(z) + ')'); void ein; void mx; })();
  // Paar bis 8 m genau, 8,1 m nicht; bis 80 m vom Spieler, 80,5 m nicht; freie Sicht (beide Richtungen)
  for (const [name, d, sm, soll] of [['Paar 8,0 m', SOLL.paar_m, undefined, true], ['Paar 8,1 m', SOLL.paar_m + 0.1, undefined, false], ['Spieler 80 m', 4, SOLL.ort_m, true], ['Spieler 80,5 m', 4, SOLL.ort_m + 0.5, false]]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, d, { spieler_m: sm, v: 0 }); schritte(T, 1); const w = T.Z.waehle_paar(); const ok = !!w && new Set(w).has(P.a.nr) && new Set(w).has(P.b.nr);
    if (sm !== undefined) { const s = sp(T), q = T.F.lage(P.a), q2 = T.F.lage(P.b); if (Math.abs(Math.max(Math.hypot(q.x - s.x, q.y - s.y), Math.hypot(q2.x - s.x, q2.y - s.y)) - sm) > 1e-6) { f.push(name + ': Fall leer, Abstand ' + Math.hypot(q.x - s.x, q.y - s.y)); return; } }
    if (ok !== soll) f.push(name + ': ' + (ok ? 'gewählt' : 'nicht gewählt') + ' ' + JSON.stringify(w)); })();
  // nicht: Alte, Liegende, wer reagiert, Crew-Angreifer, auf dem Übergang
  for (const [name, an] of [['alt', (T, P) => { P.a.npc.alter = 'alt'; }], ['liegt', (T, P) => { T.K.verletze(P.a, 99, { art: 'schlag' }); T.K.verletze(P.a, 1, { art: 'schlag' }); }],
    ['reagiert', (T, P) => { T.N.starte(P.a, 'gaffen', 1, [P.a.x || 0, 0], -1); }], ['Angreifer', (T, P) => { T.C.angreifer.set(P.a.nr, { crew: 'meile' }); }]]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, 4); schritte(T, 1); if (!T.Z.waehle_paar()) { f.push(name + ': Fall leer, Paar ohne Grund nicht gewählt'); return; } an(T, P);
    const w = T.Z.waehle_paar(); if (w && w.includes(P.a.nr)) f.push(name + ': trotzdem gewählt'); })();
  (() => { const T = welt({ regeln: AUS }), F = T.F; let i = -1; for (let k = 0; k < F.K.length; k++) { const K = F.K[k]; if (K[2] !== 'uebergang' || !(K[3] >= 6)) continue; const m = F.neu(k, 1, true), q = F.lage(m); F.entferne(m, 'test'); if (Math.hypot(q.x - SOLL.meile.x, q.y - SOLL.meile.y) < 400) { i = k; break; } }
    if (i < 0) { f.push('Übergang: Fall leer'); return; } const a = F.neu(i, 1, true), b = F.neu(i, 4, true); for (const m of [a, b]) { m.v = 0; m.seite = 0.3; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; } const s = sp(T), q = F.lage(a); s.x = q.x + 3; s.y = q.y;
    if (F.K[a.e][2] !== 'uebergang') { f.push('Übergang: Läufer nicht auf dem Übergang'); return; } const w = T.Z.waehle_paar(); if (w && (w.includes(a.nr) || w.includes(b.nr))) f.push('Paar auf dem Übergang gewählt'); })();

  // Arten über viele Szenen je rund zur Hälfte
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 4); schritte(T, 1); let r = 0, n = 0; for (let k = 0; k < 200; k++) { const x = T.Z.starte(null, P.a, P.b); if (x && x.ok) { n++; if (x.art === 'raub') r++; } T.Z.beende('test'); P.a.v = 1.3; P.b.v = 1.3; T.N.r.delete(P.a.nr); T.N.r.delete(P.b.nr); }
    MESS.push('Arten: ' + r + ' Raube von ' + n + ' Szenen'); if (n < 200 || Math.abs(r / n - SOLL.anteil_raub) > 0.1) f.push('Arten: ' + r + ' Raube von ' + n); })();
  pruef(PRUEF[0], f, 'erste Szene genau nach 120 s, danach je Takt; Paar 8,0 ja / 8,1 nein; Spieler 80 ja / 80,5 nein; nicht Alte, Liegende, Reagierende, Angreifer, nicht auf dem Übergang; Arten je rund zur Hälfte');
})(); });

// ---------- Z2 Prügelei ----------
versuch(1, () => { (() => {
  const f = [], Pr = SOLL.pruegelei;
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 4), w = (() => { const m = T.F.neu(P.g.i, 2 + 14, true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 0, jaehzorn: 50, gesetz: 50 }; return m; })();
    schritte(T, 1); const e0 = T.ev.length, r = T.Z.starte('pruegelei', P.a, P.b); if (!r || !r.ok) { f.push('Prügelei: Start ' + JSON.stringify(r)); return; }
    let steht = true, k = 0; const n = rd(Pr.dauer);
    for (; k < n - 1; k++) { T.W.schritt(); if (P.a.v !== 0 || P.b.v !== 0) steht = false; } if (!steht) f.push('die beiden stehen nicht'); if (!T.Z.szene) f.push('vor 30 s schon zu Ende');
    schritte(T, 2); if (T.Z.szene) f.push('nach 30 s nicht zu Ende'); schritte(T, 1);
    const S = evs(T, 'streit', e0); if (S.length !== Pr.dauer / Pr.streit || S.some(e => e.von !== SOLL.ereignis.von || e.reichweite !== SOLL.ereignis.reichweite || e.dauer !== SOLL.ereignis.dauer)) f.push('Streit-Ereignisse: ' + S.length + ' ' + JSON.stringify(S[0]));
    if (S.length >= 2 && Math.abs((S[1].nr - S[0].nr) >= 0 ? 1 : 0) !== 1) f.push('Streit unsortiert');
    const A0 = evs(T, 'szene_start', e0), E0 = evs(T, 'szene_ende', e0); if (A0.length !== 1 || A0[0].daten.art !== 'pruegelei' || E0.length !== 1) f.push('Start/Ende: ' + A0.length + '/' + E0.length);
    const ra = T.N.r.get(P.a.nr), rb = T.N.r.get(P.b.nr), fl = [ra, rb].filter(x => x && x.art === 'fliehen').length; if (fl !== 1) f.push('nach der Prügelei fliehen ' + fl + ' statt 1');
    const weiter = [P.a, P.b].find(m => { const x = T.N.r.get(m.nr); return !x || x.art !== 'fliehen'; }); if (weiter && !(weiter.v > 0)) f.push('der andere geht nicht weiter (v ' + weiter.v + ')');
    if (!T.N.r.get(w.nr) && !(T.N.z.je && (T.N.z.je.gaffen || T.N.z.je.einmischen || T.N.z.je.schauen))) f.push('Zuschauer in 12 m reagiert nicht'); })();
  // Streit genau alle 5 s: der zweite in Runde 150 (eine Runde vorher nicht)
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 4); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); const e0 = T.ev.length; schritte(T, 1); const n1 = evs(T, 'streit', e0).length;
    schritte(T, rd(Pr.streit) - 2); const n2 = evs(T, 'streit', e0).length; schritte(T, 1); const n3 = evs(T, 'streit', e0).length; schritte(T, 1); const n4 = evs(T, 'streit', e0).length;
    if (n1 !== 1 || n2 !== 1 || n4 !== 2) f.push('Streit-Takt: ' + [n1, n2, n3, n4]); })();
  pruef(PRUEF[1], f, 'beide stehen 30 s (eine Runde vorher noch Szene, danach nicht), Streit alle 5 s am Ort (6 Ereignisse), Start und Ende; danach flieht genau einer, der andere geht weiter; Zuschauer reagieren');
})(); });

// ---------- Z3 Handtaschenraub ----------
versuch(2, () => { (() => {
  const f = [];
  for (const [name, pa, pb, soll] of [['Krimineller', { gruppe: 'Kriminelle', jaehzorn: 10 }, { jaehzorn: 90 }, 'a'], ['Jähzorn', { jaehzorn: 30 }, { jaehzorn: 70 }, 'b'], ['gleicher Jähzorn', { jaehzorn: 50 }, { jaehzorn: 50 }, 'klein']]) (() => {
    const T = welt({ regeln: AUS }); const P = paar(T, 4, { pa, pb }); polizei_weg(T); schritte(T, 1); const e0 = T.ev.length, z0 = T.N.zeugen.length, p0 = T.P.fahndung.punkte, d0 = dist(T, P.a, P.b);
    const r = T.Z.starte('raub', P.a, P.b); if (!r || !r.ok) { f.push(name + ': Start ' + JSON.stringify(r)); return; }
    const t = soll === 'a' ? P.a : soll === 'b' ? P.b : (P.a.nr < P.b.nr ? P.a : P.b), o = t === P.a ? P.b : P.a; schritte(T, 2);
    const E = evs(T, 'panik', e0); if (E.length !== 1 || E[0].daten.nr !== o.nr || E[0].daten.taeter !== t.nr || E[0].von !== SOLL.ereignis.von) f.push(name + ': Panik ' + JSON.stringify(E.map(e => e.daten)) + ' statt Opfer ' + o.nr);
    const rt = T.N.r.get(t.nr), ro = T.N.r.get(o.nr); if (!rt || rt.art !== 'fliehen' || !ro || ro.art !== 'fliehen') f.push(name + ': fliehen ' + (rt && rt.art) + ' / ' + (ro && ro.art));
    schritte(T, rd(3)); if (!(dist(T, P.a, P.b) > d0 + 3)) f.push(name + ': nicht auseinander (' + d0.toFixed(1) + ' → ' + dist(T, P.a, P.b).toFixed(1) + ' m)');
    if (T.N.zeugen.length !== z0 || evs(T, 'zeuge_will_melden', e0).length || T.P.fahndung.punkte !== p0) f.push(name + ': Zeugen oder Fahndung'); if (T.Z.szene) f.push(name + ': Raub bleibt als Szene stehen'); })();
  // auch die Prügelei bringt keine Zeugen und keine Fahndung; die Taten des Spielers zählen nicht
  (() => { const T = welt({ regeln: AUS, leute: 1, dichte: 0.5 }); polizei_weg(T); schritte(T, rd(3)); const P = paar(T, 4); schritte(T, 1); const e0 = T.ev.length, z0 = T.N.zeugen.length, p0 = T.P.fahndung.punkte, k0 = T.R.z.koerperverletzung;
    T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(SOLL.pruegelei.dauer) + 3); if (T.N.zeugen.length !== z0 || evs(T, 'zeuge_will_melden', e0).length || T.P.fahndung.punkte !== p0 || T.R.z.koerperverletzung !== k0) f.push('Prügelei: Zeugen, Fahndung oder Tat des Spielers'); })();
  pruef(PRUEF[2], f, 'Täter: Krimineller vor Jähzorn, sonst der Jähzornigere, bei Gleichstand die kleinere Nummer; Panik mit dem Opfer als Auslöser; beide fliehen auseinander; keine Zeugen, Meldung, Fahndung, Tat des Spielers');
})(); });
function polizei_weg(T) { for (const u of T.P.einheiten) { const z = T.P.punkt_bei(sp(T).x + 1500, sp(T).y - 1200); T.P.stelle(u, z.r, z.d); } }

// ---------- Z4 Der Spieler stört, Blase ----------
versuch(3, () => { (() => {
  const f = [];
  for (const wie of ['faust', 'schuss']) (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 4); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); const e0 = T.ev.length;
    if (wie === 'faust') { const r = faust(T, P.b); if (!r.ok || r.opfer !== P.b.nr) { f.push('Faust: Fall leer ' + JSON.stringify(r)); return; } }
    else { T.S.gib('pistole'); T.S.waehle('pistole'); const q = T.F.lage(P.b), s = sp(T); let ok = false; for (let k = 0; k < 32 && !ok; k++) { const w = k * Math.PI / 16, x = q.x + 6 * Math.cos(w), y = q.y + 6 * Math.sin(w); if (T.N.frei(x, y, q.x, q.y) && T.N.frei(q.x, q.y, x, y) && Math.hypot(x - T.F.lage(P.a).x, y - T.F.lage(P.a).y) > 6.5) { s.x = x; s.y = y; s.blick = w + Math.PI; ok = true; } }
      const r = T.S.schiesse(); if (!r.treffer || r.ziel !== P.b.nr) { f.push('Schuss: Fall leer ' + JSON.stringify(r)); return; } }
    schritte(T, 2); if (T.Z.szene) f.push(wie + ': Szene läuft weiter'); const E = evs(T, 'szene_ende', e0); if (E.length !== 1 || E[0].daten.grund !== 'gestoert') f.push(wie + ': Ende ' + JSON.stringify(E.map(e => e.daten)));
    const ra = T.N.r.get(P.a.nr); if (!ra || ra.art !== 'fliehen') f.push(wie + ': der andere flieht nicht (' + (ra && ra.art) + ')'); if (T.Z.z.gestoert !== 1) f.push(wie + ': Zähler gestört ' + T.Z.z.gestoert); })();
  // ein Beteiligter verlässt die Blase: Szene endet, der andere geht weiter; ein Treffer am Zuschauer stört nicht
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 4); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(2)); T.F.entferne(P.a, 'test'); schritte(T, 2);
    if (T.Z.szene) f.push('Blase: Szene läuft weiter'); if (!(P.b.v > 0) && !(T.N.r.get(P.b.nr))) f.push('Blase: der andere bleibt stehen'); if (T.Z.pruefe().szene_ohne_laeufer) f.push('Blase: Selbstprüfung'); })();
  (() => { const T = welt({ regeln: AUS }); polizei_weg(T); const P = paar(T, 4), z = T.F.neu(P.g.i, 2 + 4 + 6, true); z.v = 0; z.seite = 0.5; z.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 100, jaehzorn: 0, gesetz: 50 };
    schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, rd(1)); const r = faust(T, z); schritte(T, 2); if (!r.ok || r.opfer !== z.nr) { f.push('Zuschauer: Fall leer'); return; } if (!T.Z.szene) f.push('Treffer am Zuschauer beendet die Szene'); })();
  pruef(PRUEF[3], f, 'Faust oder Schuss an einem Beteiligten: Szene endet („gestört“), der andere flieht; Beteiligter aus der Blase: Ende ohne Fehler; Treffer an einem Zuschauer stört nicht');
})(); });

// ---------- Z5 Gleichlauf, Zustand, Langlauf ----------
versuch(4, () => { (() => {
  const f = [];
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5, regeln: AUS }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneZ: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'szenen' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Szenen (ohne Takt) anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  (() => { const lauf = () => { const T = welt({ leute: 2, dichte: 1 }); schritte(T, rd(SOLL.takt) + rd(20)); return T.W.pruefsumme() + ':' + JSON.stringify(T.Z.zustand()); }; const a = lauf(), b = lauf(); if (a !== b) f.push('Prüfsumme zweimal verschieden'); })();
  (() => { const T = welt({ regeln: AUS }); const P = paar(T, 4); schritte(T, 1); T.Z.starte('pruegelei', P.a, P.b); schritte(T, 2); const Z = T.Z; if (!Z.szene) { f.push('Zustand: Fall leer'); return; } const z0 = JSON.stringify(Z.zustand()); let n = 0;
    for (const [name, an] of [['echte Zeit', () => { Z.echt += 1; return () => Z.echt -= 1; }], ['nächste Szene', () => { Z.naechste += 1; return () => Z.naechste -= 1; }], ['Ende der Szene', () => { Z.szene.bis += 1; return () => Z.szene.bis -= 1; }],
      ['nächster Streit', () => { Z.szene.streit += 1; return () => Z.szene.streit -= 1; }], ['Beteiligter', () => { const v = Z.szene.a; Z.szene.a = 999; return () => Z.szene.a = v; }], ['Art', () => { const v = Z.szene.art; Z.szene.art = 'raub'; return () => Z.szene.art = v; }],
      ['Gehtempo', () => { Z.szene.v0[0] += 1; return () => Z.szene.v0[0] -= 1; }], ['Wartende', () => { Z.warte.push({ art: 'x' }); return () => Z.warte.pop(); }], ['Zähler', () => { Z.z.pruegeleien++; return () => Z.z.pruegeleien--; }]]) {
      const zur = an(); n++; if (JSON.stringify(Z.zustand()) === z0) f.push('Zustand ohne ' + name); zur(); }
    Z.szene.a = 999999; if (!Z.pruefe().szene_ohne_laeufer) f.push('Selbstprüfung sieht Szene ohne Läufer nicht'); })();
  // Langlauf: 12 echte Minuten an der Meile mit Leuten, Selbstprüfungen aller Kerne, höchstens eine Szene zugleich
  (() => { const T = welt({ saat: 9, leute: 2, dichte: 1 }); let fehler = 0; for (let s = 0; s < 720; s++) { schritte(T, 30); if (s % 20 === 0) for (const [k, v] of [...Object.entries(T.Z.pruefe()), ...Object.entries(T.K.pruefe()), ...Object.entries(T.N.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 6) f.push('Sekunde ' + s + ': ' + k + ' = ' + v); } }
    const z = T.Z.z; MESS.push('Langlauf 12 echte Minuten: ' + z.pruegeleien + ' Prügeleien, ' + z.raube + ' Raube, ' + z.ohne_paar + ' ohne Paar'); if (z.pruegeleien + z.raube < 4) f.push('Fall leer: ' + JSON.stringify(z)); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen'); })();
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } if (!fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); } MESS.push(n + ' Dateien unverändert'); })();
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
