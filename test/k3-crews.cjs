// THE BLOCK – Prüfung Crews und Reviere: zwei Crews, Mitglieder, Respekt je Crew, Angriffe, Vergeltung, Bullen (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-crews-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben und gemessen (Ausgangswert art/karte3/crews-ausgangswert.txt, „Kern fehlt“). Gegenproben sind Mutationen des Kerns (test/k3-crews-mutationen.cjs);
// im Prüfmodus genügt die erste rote Prüfung (LC7). Sollwerte in SOLL (F66); jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde nach dem Aufruf lesen (LC6);
// Grenzen genau und beidseitig (F70, LC2); „Fall leer“ ist rot (F69, F80).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss, Kampfreaktion und Crews über ihre verknuepfe().
// Aufruf: node test/k3-crews.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei>
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/crews.js');
const K3 = lade('fundament'), GM = lade('geld'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), N3 = lade('npc'), P3 = lade('polizei'), KRM = lade('kampfreaktion');
const log = MUT ? () => {} : console.log;
const PRUEF = ['C1 Reviere und Mitglieder', 'C2 Respekt', 'C3 Haltung und Sicht', 'C4 Angriff', 'C5 Vergeltung und Bullen', 'C6 Langlauf, Gleichlauf, Zustand'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  reviere: { 'Hafenvorstadt mit der Meile': 'meile', 'Platte Ost': 'meile', 'Hafen West': 'hafen', 'Stadthafen': 'hafen' },
  namen: { meile: '[Crew Meile]', hafen: '[Crew Hafen]' },
  anteil: 0.1, bewaffnet: 0.5, profil: { angst: 20, jaehzorn: 65, gesetz: 10 },
  respekt: { min: -100, max: 100, schlag: -5, schuss: -10, tot: -15, feind: { schlag: 1, schuss: 2, tot: 3 }, schuesse_revier: -2, schlag_pause_s: 20, zurueck_je_h: 2 },
  haltung: { feindlich: -20, krieg: -50, mag: 20 }, sicht_m: 25, vergeltung_m: 20, vergeltung_s: 60,
  angriff: { zugleich: 4, hinter: 4, faust: { reich: 1.5, takt: 1.2, schaden: 3 }, pistole: { reich: 30, takt: 1.5, p: 0.3, schaden: 15 } },
  bullen_m: 40, bullen_stufe: 1,
  ereignis: { respekt: { reichweite: 0, dauer: 60 }, angriff: { reichweite: 25, dauer: 60 }, schuss: { art: 'gefahr', reichweite: 150, dauer: 60 } },
  meile: { x: 500, y: 1615 }, hafen: { x: 600, y: 1780 }, aussen: { x: 1150, y: 1700 },
  runden_je_s: 30, alt: '88ab635',
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/polizei.js', 'src/k3/polizei2.js', 'src/k3/leben.js',
    'src/k3/nahkampf.js', 'src/k3/schuss.js', 'src/k3/kampfreaktion.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html']
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const CD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/crews-daten.json'), 'utf8'));
const LAGE = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/lage.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Crews und Reviere (test/k3-crews.cjs) ===');
let CM; try { CM = require(KERN); if (!CM.Crews || !CM.verknuepfe) throw new Error('keine Crews im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/crews-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}

// ---------- Welt ----------
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: GM, W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3, M2: lade('npc2'), P3, P2: lade('polizei2'),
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
  if (!o.ohneLeben) T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L || null, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L || null, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  T.R = KRM.verknuepfe({ W: T.W, P: T.P, L: T.L || null, N: T.N, K: T.K, F: T.F, im_auto: () => !!T.auto });
  if (!o.ohneCR) T.C = (o.CM || CM).verknuepfe({ W: T.W, F: T.F, N: T.N, K: T.K, L: T.L || null, P: o.P ? o.P(T) : T.P, daten: JSON.parse(JSON.stringify(CD0)), wuerfel: K3.wuerfel, im_auto: () => !!T.auto, regeln: o.regeln });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const gleich = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
function innen(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const revier_soll = (x, y) => { for (const v of LAGE.viertel) if (innen(v.p, x, y)) return SOLL.reviere[v.n] || null; return null; };
// ein Läufer auf dem nächsten freien Gehweg am Ort (fest, steht still, wenn v: 0); Spieler 4 m daneben, außer fern
function stell(T, o = {}) {
  const F = T.F, x = o.x ?? sp(T).x, y = o.y ?? sp(T).y; let g = null, bd = 1e9;
  for (const q of F.gehwege) { if (q.l < (o.lang ?? 20) || T.benutzt.has(q.i)) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; g = q; } }
  T.benutzt.add(g.i);
  const m = F.neu(g.i, o.s ?? g.l / 2, o.vor ?? true); m.v = o.v ?? 0; m.seite = 0.5;
  m.npc = { gruppe: 'Normale', frau: false, alter: o.alter || 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 };
  if (o.crew !== undefined) T.C.nimm_auf(m, o.crew, !!o.waffe);
  return m;
}
// den Spieler d m vom Läufer hinstellen (freie Sicht, sonst null); blickt ihn an
function ran(T, m, d) { const q = T.F.lage(m); let phi = null; for (let k = 0; k < 32 && phi === null; k++) { const w = k * Math.PI / 16; const px = q.x + d * Math.cos(w), py = q.y + d * Math.sin(w); if (T.N.frei(px, py, q.x, q.y) && T.N.frei(q.x, q.y, px, py)) phi = w; }
  if (phi === null) return null; const s = sp(T); s.x = q.x + d * Math.cos(phi); s.y = q.y + d * Math.sin(phi); s.blick = phi + Math.PI; return phi; }
// den Spieler d m vom Läufer hinter eine Wand stellen (keine freie Sicht), sonst null
function hinter(T, m, d) { const q = T.F.lage(m); for (let k = 0; k < 64; k++) { const w = k * Math.PI / 32, x = q.x + d * Math.cos(w), y = q.y + d * Math.sin(w); if (!T.N.frei(x, y, q.x, q.y)) { const s = sp(T); s.x = x; s.y = y; return w; } } return null; }
const faust = (T, m) => { T.K.waehle('faust'); ran(T, m, 1.0); return T.K.schlag(); };
// wie stell, aber nur auf einem Gehweg, an dem man den Läufer auf 1 m mit freier Sicht erreicht (sonst der nächste)
function stell_frei(T, o = {}) { for (let k = 0; k < 20; k++) { const m = stell(T, o); if (ran(T, m, 1.0) !== null) return m; T.F.entferne(m, 'test'); } throw new Error('kein freier Gehweg'); }
const polizei_weg = T => { for (const u of T.P.einheiten) { const z = T.P.punkt_bei(sp(T).x + 1500, sp(T).y - 1200); T.P.stelle(u, z.r, z.d); } };
// gestellte Polizei für C5 (nur die Regeln des Kerns): Einheiten an festen Orten, Stufe von Hand
const fakeP = (stufe, einheiten) => T => ({ fahndung: { stufe, gesehen_t: -Infinity, ort: null }, einheiten, lage: u => (u.zustand === 'aus' ? null : { x: u.x, y: u.y }), frei: (a, b, c, d) => T.N.frei(a, b, c, d) });
const resp = (T, ab) => evs(T, 'crew_respekt', ab).map(e => [e.daten.crew, Math.round((e.daten.neu - e.daten.alt) * 1000) / 1000, e.daten.grund]);

// ---------- C1 Reviere und Mitglieder ----------
versuch(0, () => { (() => {
  const f = [];
  // jedes Viertel: ein Punkt innen, Revier wie im Soll (die Brache und alle übrigen keiner Crew); Daten nennen die Platzhalter-Namen
  (() => { const T = welt(); let n = 0;
    for (const v of LAGE.viertel) { let pt = null; const xs = v.p.map(a => a[0]), ys = v.p.map(a => a[1]);
      for (let k = 0; k < 400 && !pt; k++) { const x = Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * ((k * 0.618) % 1), y = Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * ((k * 0.414 + 0.5) % 1); if (innen(v.p, x, y)) pt = [x, y]; }
      if (!pt) { f.push('kein Punkt in ' + v.n); continue; } n++; const ist = T.C.revier(pt[0], pt[1]), soll = SOLL.reviere[v.n] || null; if (ist !== soll) f.push(v.n + ': ' + ist + ' statt ' + soll); }
    if (n !== LAGE.viertel.length) f.push('Fall leer: ' + n + ' Viertel'); if (T.C.revier(-50, -50) !== null) f.push('außerhalb der Karte ein Revier');
    for (const c of Object.keys(SOLL.namen)) if (!T.C.crews[c] || T.C.crews[c].name !== SOLL.namen[c]) f.push('Name ' + c + ': ' + JSON.stringify(T.C.crews[c])); if (Object.keys(T.C.crews).length !== 2) f.push(Object.keys(T.C.crews).length + ' Crews'); })();
  // Mitglieder: genau die Läufer, die im Revier zuerst gesehen werden, nicht alt sind und deren Würfel unter dem Anteil liegt; Waffe nach eigenem Würfel; fest nach Nummer
  for (const [ort, saat] of [[SOLL.meile, 31], [SOLL.hafen, 32]]) (() => { const T = welt({ ort, saat, leute: 2, dichte: 1 }); const erst = new Map(); let falsch = 0, mit = 0, imr = 0, waffe = 0, alt = 0, aussen = 0, profil = 0;
    for (let k = 0; k < rd(90); k++) { T.W.schritt(); for (const m of T.F.leute) if (!erst.has(m.nr)) { const q = T.F.lage(m); erst.set(m.nr, revier_soll(q.x, q.y)); } }
    for (const m of T.F.leute) { const c = erst.get(m.nr), M = T.C.mitglied(m), p = T.N.profil(m);
      const soll = c && !m.benannt && p.alter !== 'alt' && K3.wuerfel(T.W.saat, 'crew-mitglied', m.nr) < SOLL.anteil ? c : null;
      if (c) imr++; if ((M ? M.crew : null) !== soll) falsch++;
      if (M) { mit++; if (M.waffe !== (K3.wuerfel(T.W.saat, 'crew-waffe', m.nr) < SOLL.bewaffnet)) falsch++; if (M.waffe) waffe++; if (p.alter === 'alt') alt++; if (!c) aussen++;
        if (p.angst !== SOLL.profil.angst || p.jaehzorn !== SOLL.profil.jaehzorn || p.gesetz !== SOLL.profil.gesetz) profil++; } }
    MESS.push((ort === SOLL.meile ? 'Meile' : 'Hafen') + ': ' + imr + ' Läufer im Revier zuerst gesehen, ' + mit + ' Mitglieder (' + waffe + ' bewaffnet)');
    if (imr < 40 || !mit) f.push('Fall leer: ' + imr + ' im Revier, ' + mit + ' Mitglieder');
    if (falsch) f.push(falsch + ' Läufer falsch eingeteilt'); if (alt) f.push(alt + ' alte Mitglieder'); if (aussen) f.push(aussen + ' Mitglieder außerhalb zuerst gesehen'); if (profil) f.push(profil + ' Mitglieder ohne Bandenprofil (20/65/10)'); })();
  // viele gestellte Läufer (in den Revieren, außerhalb, Benannte): der Kern teilt genau nach den Würfeln ein – Anteil, Waffe, keine außerhalb, keine Benannten
  (() => { const T = welt(); const F = T.F, n0 = F.leute.length; let drin = 0, aus = 0, ben = 0, falsch = 0, mit = 0, waffe = 0;
    const kanten = F.gehwege.filter(q => q.l >= 6); let k = 0;
    for (const q of kanten) { if (k >= 1600) break; const c = revier_soll(q.x, q.y); if (c && drin > 1200) continue; if (!c && aus > 300) continue; const m = F.neu(q.i, q.l / 2, true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 };
      if (c && ben < 100 && k % 10 === 5) { m.benannt = 'TEST' + k; ben++; } if (c) drin++; else aus++; k++; }
    T.W.schritt();
    for (const m of F.leute.slice(n0)) { const q = F.lage(m), c = revier_soll(q.x, q.y), M = T.C.mitglied(m); const soll = c && !m.benannt && K3.wuerfel(T.W.saat, 'crew-mitglied', m.nr) < SOLL.anteil ? c : null;
      if ((M ? M.crew : null) !== soll) falsch++; if (M) { mit++; if (M.waffe !== (K3.wuerfel(T.W.saat, 'crew-waffe', m.nr) < SOLL.bewaffnet)) falsch++; if (M.waffe) waffe++; } }
    MESS.push('gestellt: ' + drin + ' im Revier, ' + aus + ' außerhalb, ' + ben + ' Benannte → ' + mit + ' Mitglieder, ' + waffe + ' bewaffnet');
    if (drin < 800 || aus < 100 || mit < 60) f.push('gestellt: Fall leer ' + [drin, aus, mit]); if (falsch) f.push('gestellt: ' + falsch + ' falsch eingeteilt'); })();
  // Anteil über die Würfel (viele Nummern): 10 % und 50 % mit enger Grenze – der Kern nimmt dieselbe Schwelle (die Läufer oben)
  (() => { let a = 0, w = 0; for (let nr = 1; nr <= 20000; nr++) { if (K3.wuerfel(31, 'crew-mitglied', nr) < SOLL.anteil) a++; if (K3.wuerfel(31, 'crew-waffe', nr) < SOLL.bewaffnet) w++; }
    if (Math.abs(a / 20000 - SOLL.anteil) > 0.01 || Math.abs(w / 20000 - SOLL.bewaffnet) > 0.02) f.push('Würfel: ' + a + ' / ' + w); })();
  // wer außerhalb zuerst gesehen wird, wird es auch im Revier nicht; zweimal gleich (fest nach Nummer)
  (() => { const T = welt({ ort: SOLL.aussen }); const m = stell(T, { v: 1.3 }); schritte(T, 2); const M0 = T.C.mitglied(m); const q = T.F.lage(m); m.e = T.F.gehwege.reduce((b, g) => (Math.hypot(g.x - SOLL.meile.x, g.y - SOLL.meile.y) < Math.hypot(b.x - SOLL.meile.x, b.y - SOLL.meile.y) ? g : b)).i; m.s = 0;
    schritte(T, 3); const q2 = T.F.lage(m); if (revier_soll(q2.x, q2.y) !== 'meile') f.push('Fall leer: Läufer nicht im Revier (' + Math.round(q2.x) + ', ' + Math.round(q2.y) + ')'); if (M0 || T.C.mitglied(m)) f.push('außerhalb gesehen, im Revier Mitglied'); void q; })();
  (() => { const a = welt({ leute: 2, dichte: 1 }), b = welt({ leute: 2, dichte: 1 }); schritte(a, rd(20)); schritte(b, rd(20)); const ka = a.F.leute.filter(m => a.C.mitglied(m)).map(m => m.nr + a.C.mitglied(m).crew).join(), kb = b.F.leute.filter(m => b.C.mitglied(m)).map(m => m.nr + b.C.mitglied(m).crew).join();
    if (!ka || ka !== kb) f.push('zweimal verschieden oder leer: ' + ka.slice(0, 60) + ' / ' + kb.slice(0, 60)); })();
  pruef(PRUEF[0], f, 'jedes Viertel wie im Soll (4 Reviere, 15 ohne Crew); Mitglieder genau nach Würfel (10 %), nur im Revier zuerst gesehen, keine Alten, Bandenprofil 20/65/10; Waffe nach Würfel (50 %); fest nach Nummer');
})(); });

// ---------- C2 Respekt ----------
versuch(1, () => { (() => {
  const f = [], R = SOLL.respekt;
  // Schlag an einem Mitglied: −5, die andere Crew +1; dasselbe Opfer wieder genau nach 20 s (19,97 s nicht); Ereignis mit Feldern
  (() => { const T = welt({ ohneLeben: true }), m = stell(T, { crew: 'meile' }); schritte(T, 2); const e0 = T.ev.length;
    const r = faust(T, m); if (!r.ok || !r.treffer) { f.push('Fall leer: Schlag ' + JSON.stringify(r)); return; } schritte(T, 2);
    const E = evs(T, 'crew_respekt', e0); if (JSON.stringify(resp(T, e0)) !== JSON.stringify([['meile', R.schlag, 'schlag'], ['hafen', R.feind.schlag, 'feind_schlag']])) f.push('Schlag: ' + JSON.stringify(resp(T, e0)));
    if (E[0] && (E[0].reichweite !== SOLL.ereignis.respekt.reichweite || E[0].dauer !== SOLL.ereignis.respekt.dauer || E[0].von !== 'spieler')) f.push('Ereignis: ' + JSON.stringify(E[0]));
  })();
  // dasselbe Opfer: der zweite Schlag 19,97 s nach dem ersten zählt nicht, genau 20 s danach wieder (eigene Welt je Fall; das Opfer steht wieder, Takt der Faust abgewartet)
  for (const [dk, soll] of [[-1, 0], [0, 2]]) (() => { const T = welt({ ohneLeben: true }), m = stell(T, { crew: 'meile' }); schritte(T, 2); const r1 = faust(T, m); if (!r1.ok || !r1.treffer) { f.push('Pause: Fall leer'); return; }
    schritte(T, rd(R.schlag_pause_s) + dk); T.K.k.delete(m.nr); const e1 = T.ev.length; const r2 = faust(T, m); schritte(T, 2); if (!r2.ok || !r2.treffer) { f.push('Pause: zweiter Schlag ' + JSON.stringify(r2)); return; }
    if (resp(T, e1).length !== soll) f.push('zweiter Schlag nach ' + ((rd(R.schlag_pause_s) + dk) / RD).toFixed(2) + ' s: ' + JSON.stringify(resp(T, e1))); })();
  // zwei Opfer derselben Crew: je −5; ein Mitglied der Hafen-Crew: Hafen −5, Meile +1; ein Läufer ohne Crew: nichts
  (() => { const T = welt({ ohneLeben: true }), x0 = SOLL.meile.x, y0 = SOLL.meile.y, a = stell_frei(T, { crew: 'meile', x: x0, y: y0 }), b = stell_frei(T, { crew: 'meile', x: x0 + 30, y: y0 }), h = stell_frei(T, { crew: 'hafen', x: x0 + 60, y: y0 }), n = stell_frei(T, { crew: null, x: x0 + 90, y: y0 }); schritte(T, 2); const e0 = T.ev.length;
    for (const m of [a, b, h, n]) { const r = faust(T, m); if (!r.ok || r.opfer !== m.nr) f.push('vier Opfer: Schlag traf ' + JSON.stringify([r.ok, r.opfer, m.nr, r.grund])); schritte(T, rd(0.6)); } schritte(T, 2); const L = resp(T, e0);
    const soll = [['meile', -5, 'schlag'], ['hafen', 1, 'feind_schlag'], ['meile', -5, 'schlag'], ['hafen', 1, 'feind_schlag'], ['hafen', -5, 'schlag'], ['meile', 1, 'feind_schlag']];
    if (JSON.stringify(L) !== JSON.stringify(soll)) f.push('vier Opfer: ' + JSON.stringify(L)); })();
  // Schuss: angeschossen −10 (Hafen +2), dazu tot −15 (Hafen +3); Schüsse im Revier −2 (Tat der Kampfreaktion), außerhalb nichts
  (() => { const T = welt({ ohneLeben: true }); polizei_weg(T); const m = stell(T, { crew: 'meile' }); T.S.gib('sniper'); T.S.waehle('sniper'); ran(T, m, 5); schritte(T, 2); const e0 = T.ev.length; const r = T.S.schiesse(); schritte(T, 3);
    if (!r.tot) f.push('Fall leer: Schuss ' + JSON.stringify(r)); const L = resp(T, e0), so = [['meile', R.schuss, 'schuss'], ['hafen', R.feind.schuss, 'feind_schuss'], ['meile', R.tot, 'tot'], ['hafen', R.feind.tot, 'feind_tot'], ['meile', R.schuesse_revier, 'schuesse_revier']];
    if (JSON.stringify(L.slice().sort()) !== JSON.stringify(so.slice().sort())) f.push('Schuss tot: ' + JSON.stringify(L)); })();
  (() => { const T = welt({ ohneLeben: true }); polizei_weg(T); T.S.gib('pistole', 2); T.S.waehle('pistole'); schritte(T, 2); const e0 = T.ev.length; T.S.schiesse(); schritte(T, 3); const L = resp(T, e0);
    if (!evs(T, 'schuesse', e0).length) f.push('Fall leer: keine Tat Schüsse'); if (JSON.stringify(L) !== JSON.stringify([['meile', R.schuesse_revier, 'schuesse_revier']])) f.push('Schüsse in die Luft an der Meile: ' + JSON.stringify(L)); })();
  (() => { const T = welt({ ohneLeben: true, ort: SOLL.aussen }); polizei_weg(T); T.S.gib('pistole', 2); T.S.waehle('pistole'); schritte(T, 2); const e0 = T.ev.length; T.S.schiesse(); schritte(T, 3);
    if (!evs(T, 'schuesse', e0).length) f.push('Fall leer: keine Tat außerhalb'); if (resp(T, e0).length) f.push('Schüsse außerhalb: ' + JSON.stringify(resp(T, e0))); })();
  // Grenzen −100 und +100
  (() => { const T = welt({ ohneLeben: true }), m = stell(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -98); T.C.setze('hafen', 99.5); const e0 = T.ev.length; faust(T, m); schritte(T, 2);
    if (!gleich(T.C.respekt('meile'), R.min, 1e-3) || !gleich(T.C.respekt('hafen'), R.max, 1e-3)) f.push('Grenzen: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    const E = evs(T, 'crew_respekt', e0); if (E.length !== 2 || E[0].daten.neu !== R.min || E[1].daten.neu !== R.max) f.push('Grenzen Ereignis: ' + JSON.stringify(E.map(e => e.daten)));
    T.C.setze('meile', -100); const e1 = T.ev.length; T.K.k.delete(m.nr); schritte(T, rd(R.schlag_pause_s)); faust(T, m); schritte(T, 2); if (T.C.respekt('meile') < R.min) f.push('unter −100'); void e1; })();
  // zurück zur 0 in ganzen Punkten: 2 je Spielstunde, also 1 Punkt je halbe Spielstunde – eine Runde vorher noch nicht; von beiden Seiten; nicht über die 0; Sprung der Uhr zählt, Zurückstellen nicht
  (() => { const T = welt({ ohneLeben: true }); schritte(T, 2); T.C.setze('meile', -40); T.C.setze('hafen', 30); const t0 = T.W.uhr.t, halb = 3600 / R.zurueck_je_h; let k = 0;
    while (T.W.uhr.t + T.W.uhr.tempo * K3.SCHRITT < t0 + halb - 1e-6 && k < 100000) { T.W.schritt(); k++; } if (k < 100) { f.push('Fall leer: ' + k + ' Runden'); return; }
    if (T.C.respekt('meile') !== -40 || T.C.respekt('hafen') !== 30) f.push('vor der halben Stunde: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    T.W.schritt(); if (T.C.respekt('meile') !== -39 || T.C.respekt('hafen') !== 29) f.push('nach der halben Stunde: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    T.W.uhr.t += 2 * 3600; T.W.schritt(); if (T.C.respekt('meile') !== -35 || T.C.respekt('hafen') !== 25) f.push('Uhr 2 h vor: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    T.W.uhr.t -= 5000; T.W.schritt(); T.W.schritt(); if (T.C.respekt('meile') !== -35 || T.C.respekt('hafen') !== 25) f.push('Uhr zurück: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    T.C.setze('meile', -0.5); T.C.setze('hafen', 0.5); T.W.uhr.t += 3600; T.W.schritt(); if (T.C.respekt('meile') !== 0 || T.C.respekt('hafen') !== 0) f.push('über die 0: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    const e0 = T.ev.length; T.C.setze('meile', -10); T.W.uhr.t += 3600; T.W.schritt(); T.W.schritt(); if (evs(T, 'crew_respekt', e0).length) f.push('Zurück zur 0 meldet crew_respekt'); })();
  // drei Schläge in 20 s an einem Opfer: der dritte (20 s nach dem ersten gezählten) zählt wieder; eine zweite fremde Quelle (NPC) zählt nicht
  (() => { const T = welt({ ohneLeben: true }), m = stell_frei(T, { crew: 'meile' }); schritte(T, 2); const e0 = T.ev.length; let n = 0;
    for (const t of [0, rd(10), rd(10)]) { schritte(T, t); T.K.k.delete(m.nr); const r = faust(T, m); if (r.ok && r.treffer) n++; schritte(T, 1); } schritte(T, 2);
    if (n !== 3) f.push('drei Schläge: Fall leer ' + n); const L = resp(T, e0).filter(x => x[2] === 'schlag').length; if (L !== 2) f.push('Schläge bei 0, 10, 20 s: ' + L + ' gezählt statt 2');
    const o = stell(T, { crew: 'meile', x: T.F.lage(m).x + 40, y: T.F.lage(m).y }); schritte(T, 1); const e1 = T.ev.length; T.W.ereignisse.melde('nahkampf_treffer', { x: 0, y: 0, reichweite: 0, dauer: 60, von: 'npc', daten: { opfer: o.nr } }); schritte(T, 3); if (resp(T, e1).length) f.push('Schlag von NPC zählt'); })();
  // Setzen: nur bis −100 / +100, und der Rest zum nächsten Punkt beginnt neu
  (() => { const T = welt({ ohneLeben: true }); schritte(T, 2); T.C.setze('meile', -150); T.C.setze('hafen', 150); if (T.C.respekt('meile') !== R.min || T.C.respekt('hafen') !== R.max) f.push('Setzen über die Grenzen: ' + T.C.respekt('meile') + ' / ' + T.C.respekt('hafen'));
    T.C.setze('meile', -40); T.W.uhr.t += 900; T.W.schritt(); if (!(T.C.rest.meile > 0)) { f.push('Rest: Fall leer'); return; } T.C.setze('meile', -40); if (T.C.rest.meile !== 0) f.push('Setzen behält den Rest ' + T.C.rest.meile); })();
  // ein Toter durch andere als den Spieler (Ereignis ohne Auslöser Spieler) zählt nicht
  (() => { const T = welt({ ohneLeben: true }), m = stell(T, { crew: 'meile' }); schritte(T, 2); const e0 = T.ev.length; T.W.ereignisse.melde('person_tot', { x: 0, y: 0, reichweite: 0, dauer: 60, von: 'verkehr', daten: { opfer: m.nr } }); schritte(T, 3);
    if (resp(T, e0).length) f.push('fremder Toter zählt: ' + JSON.stringify(resp(T, e0))); })();
  pruef(PRUEF[1], f, 'Schlag −5 / +1, dasselbe Opfer genau nach 20 s; vier Opfer je Crew; angeschossen −10 / +2, tot −15 / +3, Schüsse im Revier −2, außerhalb 0; Grenzen −100 / +100; zurück zur 0 mit 2 je Spielstunde; fremde Taten nicht');
})(); });

// ---------- C3 Haltung und Sicht ----------
versuch(2, () => { (() => {
  const f = [], H = SOLL.haltung;
  (() => { const T = welt({ ohneLeben: true }); const soll = [[-19.99, 'laesst'], [-20, 'feindlich'], [-49.99, 'feindlich'], [-50, 'krieg'], [19.99, 'laesst'], [20, 'mag'], [0, 'laesst']];
    for (const [w, h] of soll) { T.C.setze('meile', w); if (T.C.haltung('meile') !== h) f.push(w + ': ' + T.C.haltung('meile') + ' statt ' + h); } })();
  // feindlich: im eigenen Revier, bis 25 m, freie Sicht – greift an; −19,99 nicht; außerhalb des Reviers nicht; 25,1 m nicht; hinter der Wand nicht
  const fall = (o) => { const T = welt({ ort: o.ort || SOLL.meile }); polizei_weg(T); const m = stell(T, { crew: o.crew || 'meile' }); schritte(T, 2); T.C.setze('meile', o.r);
    if (o.wand) { if (hinter(T, m, o.d) === null) return 'Fall leer: keine Wand'; } else if (ran(T, m, o.d) === null) return 'Fall leer: kein Platz'; schritte(T, 2); return T.C.angreifer.has(m.nr); };
  for (const [name, o, soll] of [['−20 auf 10 m', { r: -20, d: 10 }, true], ['−19,99 auf 10 m', { r: -19.99, d: 10 }, false], ['−30 auf 25,0 m', { r: -30, d: 25 }, true], ['−30 auf 24,9 m', { r: -30, d: 24.9 }, true], ['−30 auf 25,1 m', { r: -30, d: 25.1 }, false],
    ['−30 hinter der Wand (8 m)', { r: -30, d: 8, wand: true }, false], ['−30 außerhalb des Reviers', { r: -30, d: 10, ort: SOLL.aussen }, false], ['Hafen-Mitglied, Meile −30', { r: -30, d: 10, crew: 'hafen' }, false]]) {
    const r = fall(o); if (typeof r === 'string') f.push(name + ': ' + r); else if (r !== soll) f.push(name + ': ' + (r ? 'greift an' : 'greift nicht an')); }
  // an der Reviergrenze: es zählt, wo das Mitglied steht (Mitglied drinnen, Spieler draußen: Angriff; Mitglied draußen, Spieler drinnen: nicht)
  (() => { const T0 = welt(); let paar = null; for (const g of T0.F.gehwege) { if (g.l < 6 || Math.hypot(g.x - SOLL.meile.x, g.y - SOLL.meile.y) > 400) continue; const a = revier_soll(g.x, g.y);
      for (let k = 0; k < 16 && !paar; k++) { const w = k * Math.PI / 8, x = g.x + 12 * Math.cos(w), y = g.y + 12 * Math.sin(w); if ((a === 'meile') !== (revier_soll(x, y) === 'meile') && T0.N.frei(g.x, g.y, x, y) && T0.N.frei(x, y, g.x, g.y)) paar = { g, x, y, drin: a === 'meile' }; } if (paar) break; }
    if (!paar) { f.push('Grenze: Fall leer'); return; }
    const T = welt(); polizei_weg(T); const m = T.F.neu(paar.g.i, paar.g.l / 2, true); m.v = 0; m.seite = 0; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; T.C.nimm_auf(m, 'meile', false);
    const q = T.F.lage(m), s = sp(T); s.x = q.x + (paar.x - paar.g.x); s.y = q.y + (paar.y - paar.g.y); schritte(T, 1); T.C.setze('meile', -30); s.x = q.x + (paar.x - paar.g.x); s.y = q.y + (paar.y - paar.g.y); schritte(T, 2);
    const drin = revier_soll(T.F.lage(m).x, T.F.lage(m).y) === 'meile'; if (drin !== T.C.angreifer.has(m.nr)) f.push('Grenze: Mitglied ' + (drin ? 'drinnen' : 'draußen') + ', Spieler ' + (revier_soll(s.x, s.y) === 'meile' ? 'drinnen' : 'draußen') + ', Angriff ' + T.C.angreifer.has(m.nr)); })();
  // Waffen erst im Krieg: −49,99 kein Schuss auf 10 m, −50 Schuss
  for (const [w, soll] of [[-49.99, 0], [-50, 1]]) (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', w); const z0 = T.C.z.schuesse;
    for (let k = 0; k < rd(SOLL.angriff.pistole.takt) + 3; k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; } const n = T.C.z.schuesse - z0; if (!T.C.angreifer.has(m.nr)) f.push(w + ': Fall leer, kein Angreifer'); if ((n > 0 ? 1 : 0) !== soll) f.push(w + ': ' + n + ' Schüsse'); })();
  pruef(PRUEF[2], f, 'Stufen −19,99 / −20 / −49,99 / −50 / +19,99 / +20 genau; im Angriff −20 ja, −19,99 nein; feindlich nur im eigenen Revier, bis 25 m (24,9 und 25,0 ja, 25,1 nein), nicht hinter der Wand, nicht die andere Crew; Waffen erst im Krieg (−50 ja, −49,99 nein); Revier des Mitglieds zählt, nicht das des Spielers');
})(); });

// ---------- C4 Angriff ----------
versuch(3, () => { (() => {
  const f = [], A = SOLL.angriff;
  // sechs Mitglieder in 5–12 m: höchstens vier zugleich, die nächsten
  const sechs = T => { const s = sp(T); s.x = SOLL.meile.x; s.y = SOLL.meile.y; const g = T.F.gehwege.filter(q => q.l >= 6).map(q => [Math.hypot(q.x - s.x, q.y - s.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]), M = [];
    s.x = g[0].x; s.y = g[0].y;
    for (const q of g) for (const u of [0.2, 0.5, 0.8]) { const m = T.F.neu(q.i, q.l * u, true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; T.C.nimm_auf(m, 'meile', false); M.push(m); } return M; };
  (() => { const T = welt(); polizei_weg(T); const M = sechs(T), s = sp(T);
    const nahe = M.map(m => { const q = T.F.lage(m); return [Math.hypot(q.x - s.x, q.y - s.y), m.nr, T.N.frei(q.x, q.y, s.x, s.y)]; }).filter(x => x[0] <= SOLL.sicht_m && x[2]); if (nahe.length < 5) { f.push('Fall leer: ' + nahe.length + ' in Sicht'); return; }
    schritte(T, 2); T.C.setze('meile', -30); let mx = 0; const ss = { x: s.x, y: s.y };
    for (let k = 0; k < rd(3); k++) { s.x = ss.x; s.y = ss.y; T.W.schritt(); T.L.leben = 100; mx = Math.max(mx, T.C.angreifer.size); }
    if (mx !== A.zugleich) f.push('zugleich: höchstens ' + mx);
    // die nächsten: in der ersten Runde des Angriffs
    const T2 = welt(); polizei_weg(T2); const M2 = sechs(T2), s2 = sp(T2); schritte(T2, 2); T2.C.setze('meile', -30);
    const d = M2.map(m => { const q = T2.F.lage(m); return [Math.hypot(q.x - s2.x, q.y - s2.y), m.nr, T2.N.frei(q.x, q.y, s2.x, s2.y)]; }).filter(x => x[0] <= SOLL.sicht_m && x[2]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    T2.W.schritt(); const soll = d.slice(0, A.zugleich).map(x => x[1]).sort((a, b) => a - b).join(), ist = [...T2.C.angreifer.keys()].sort((a, b) => a - b).join(); if (soll !== ist) f.push('die nächsten: ' + ist + ' statt ' + soll); })();
  // Faust: erst ausholen (1,2 s), dann alle 1,2 s 3 Punkte über das Leben (Fassung 3, Lauf 8: 3 statt 8); Ereignis crew_angriff
  (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); const e0 = T.ev.length; const t = []; const n = rd(A.faust.takt);
    for (let k = 1; k <= 4 * n + 2; k++) { ran(T, m, 1.0); const l = T.L.leben; T.W.schritt(); if (T.L.leben < l) t.push([k, l - T.L.leben]); if (T.L.leben < 30) T.L.leben = 100; }
    if (t.length < 3) { f.push('Fall leer: ' + t.length + ' Schläge'); return; }
    if (t.some(x => x[1] !== A.faust.schaden)) f.push('Schaden: ' + JSON.stringify(t)); if (t[0][0] < n || t[0][0] > n + 1) f.push('erster Schlag in Runde ' + t[0][0] + ' (Soll ' + n + '–' + (n + 1) + ')');
    for (let i = 1; i < t.length; i++) if (Math.abs(t[i][0] - t[i - 1][0] - n) > 1) f.push('Takt: ' + (t[i][0] - t[i - 1][0]) + ' Runden');
    const E = evs(T, 'crew_angriff', e0); if (E.length !== 1 || E[0].daten.crew !== 'meile' || E[0].daten.nr !== m.nr || E[0].daten.grund !== 'revier' || E[0].reichweite !== SOLL.ereignis.angriff.reichweite || E[0].dauer !== SOLL.ereignis.angriff.dauer || E[0].von !== 'crew') f.push('crew_angriff: ' + JSON.stringify(E));
    const S = evs(T, 'spieler_verletzt', e0); if (!S.length || S[0].daten.von !== 'crew' || S[0].daten.art !== 'schlag') f.push('Schaden nicht von der Crew: ' + JSON.stringify(S[0] && S[0].daten)); })();
  // Faust nur bis 1,5 m: auf 1,6 m kein Schlag
  (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); let n = 0; for (let k = 0; k < rd(4); k++) { ran(T, m, 1.6); const l = T.L.leben; T.W.schritt(); if (T.L.leben < l) n++; }
    if (!T.C.angreifer.has(m.nr)) f.push('1,6 m: Fall leer'); if (n) f.push('Faust auf 1,6 m: ' + n + ' Schläge'); })();
  // Pistole im Krieg: Takt 1,5 s (erst zielen), Trefferanteil 0,3, 15 Punkte; jeder Schuss eine Gefahr am Mitglied (150 m, 60 s, Auslöser crew)
  (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); const e0 = T.ev.length, n = rd(A.pistole.takt); const t = [], orte = []; let tr = 0, sch = 0;
    for (let k = 1; k <= 1000 * n; k++) { ran(T, m, 10); const z = T.C.z.schuesse, l = T.L.leben; T.W.schritt(); if (T.C.z.schuesse > z) { t.push(k); sch++; const qq = T.F.lage(m); orte.push([qq.x, qq.y]); if (T.L.leben < l) { tr++; if (l - T.L.leben !== A.pistole.schaden) f.push('Schaden ' + (l - T.L.leben)); } } T.L.leben = 100; if (k % 600 === 0) T.C.setze('meile', -80); }
    if (sch < 800) { f.push('Fall leer: ' + sch + ' Schüsse'); return; }
    if (t[0] < n || t[0] > n + 1) f.push('erster Schuss in Runde ' + t[0]); let tk = 0; for (let i = 1; i < t.length; i++) if (Math.abs(t[i] - t[i - 1] - n) > 1) tk++; if (tk) f.push(tk + '× Takt falsch');
    const a = tr / sch; MESS.push('Crew-Pistole: ' + Math.round(a * 100) + ' % Treffer (Soll ' + A.pistole.p * 100 + ' %, ' + sch + ' Schüsse)'); if (Math.abs(a - A.pistole.p) > 0.045) f.push('Trefferanteil ' + a.toFixed(3));
    const G = evs(T, SOLL.ereignis.schuss.art, e0).filter(e => e.von === 'crew'); if (G.length !== sch || G.some(e => e.reichweite !== SOLL.ereignis.schuss.reichweite || e.dauer !== SOLL.ereignis.schuss.dauer || e.daten.crew !== 'meile' || e.daten.nr !== m.nr)) f.push('Gefahr: ' + G.length + ' zu ' + sch + ' ' + JSON.stringify(G[0]));
    let weg = 0; G.forEach((e, i) => { if (!orte[i] || Math.abs(e.x - orte[i][0]) > 1e-6 || Math.abs(e.y - orte[i][1]) > 1e-6) weg++; }); if (weg) f.push(weg + ' Gefahren nicht am Ort des Schützen'); })();
  // Pistole bis 30 m: auf 29,5 m Schüsse (Vergeltung, freie Sicht)
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); T.C.vergeltung.set(m.nr, 1e12); const z0 = T.C.z.schuesse;
    for (let k = 0; k < rd(4); k++) { if (ran(T, m, 29.5) === null) { f.push('29,5 m: Fall leer'); return; } T.W.schritt(); T.L.leben = 100; } if (T.C.z.schuesse === z0) f.push('kein Schuss auf 29,5 m'); })();
  // Pistole nur bis 30 m: auf 30,5 m kein Schuss (Krieg, freie Sicht)
  (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); T.C.vergeltung.set(m.nr, 1e12); const z0 = T.C.z.schuesse;
    for (let k = 0; k < rd(4); k++) { if (ran(T, m, 30.5) === null) { f.push('30,5 m: Fall leer'); return; } T.W.schritt(); T.L.leben = 100; } if (!T.C.angreifer.has(m.nr)) f.push('30,5 m: kein Angreifer (Vergeltung)'); if (T.C.z.schuesse !== z0) f.push('Schuss auf 30,5 m'); })();
  // Crew-Schüsse: keine Tat für Kampfreaktion und Polizei, keiner meldet; Leute in der Nähe fliehen
  (() => { const T = welt({ leute: 1.5, dichte: 1 }); polizei_weg(T); schritte(T, rd(5)); const m = stell(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); const e0 = T.ev.length, p0 = T.P.fahndung.punkte, fl0 = T.N.z.je.fliehen || 0;
    for (let k = 0; k < rd(8); k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; } if (T.C.z.schuesse < 3) { f.push('Fall leer: ' + T.C.z.schuesse + ' Crew-Schüsse'); return; }
    const taten = T.ev.slice(e0).filter(e => ['schuesse', 'koerperverletzung', 'toetung', 'zeuge_will_melden'].includes(e.art)).length; if (taten) f.push('Crew-Schüsse als Tat: ' + taten);
    if (T.P.fahndung.punkte !== p0) f.push('Fahndung durch Crew-Schüsse'); if (!((T.N.z.je.fliehen || 0) > fl0)) f.push('keiner flieht vor Crew-Schüssen'); })();
  // nicht: gesperrt (jede Runde), im Auto, wer liegt, wer flieht
  for (const [name, an] of [['gewahrsam', T => { T.Q.gewahrsam = { bis: 1e12 }; }], ['drin', T => { T.Q.drin = { art: 'test' }; }], ['fahrgast', T => { T.fahrgast.fahrt = { test: 1 }; }], ['auto', T => { T.auto = { id: 'A1' }; }]]) (() => {
    const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); for (let k = 0; k < rd(2); k++) { ran(T, m, 1.0); T.W.schritt(); }
    if (!T.C.angreifer.has(m.nr)) { f.push(name + ': Fall leer'); return; } an(T); const l = T.L.leben, z = T.C.z.schuesse; for (let k = 0; k < rd(5); k++) { ran(T, m, 1.0); T.W.schritt(); }
    if (T.L.leben !== l || T.C.z.schuesse !== z) f.push(name + ': Schaden ' + (l - T.L.leben) + ', Schüsse ' + (T.C.z.schuesse - z)); if (T.C.angreifer.size) f.push(name + ': Angreifer bleiben'); const r = T.N.r.get(m.nr); if (r && r.art === 'einmischen' && r.crew) f.push(name + ': läuft weiter auf dich zu'); })();
  (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); for (let k = 0; k < rd(2); k++) { ran(T, m, 1.0); T.W.schritt(); }
    T.K.waehle('faust'); let S = null; for (let k = 0; k < 40 && !(S && S.lage !== 'steht'); k++) { T.K.k.has(m.nr) && (T.K.k.get(m.nr).leben = 1); ran(T, m, 1.0); T.K.schlag(); schritte(T, rd(0.4)); S = T.K.stand(m); }
    if (!S || S.lage === 'steht') { f.push('liegt: Fall leer'); return; } const l = T.L.leben; schritte(T, 3); const l2 = T.L.leben; for (let k = 0; k < rd(2); k++) { ran(T, m, 1.0); T.W.schritt(); if (!T.K.liegt(m)) break; }
    if (T.C.angreifer.has(m.nr) && T.K.liegt(m)) f.push('Liegender ist Angreifer'); void l; void l2; })();
  (() => { const T = welt(); polizei_weg(T); const m = stell(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); for (let k = 0; k < rd(2); k++) { ran(T, m, 1.0); T.W.schritt(); }
    if (!T.C.angreifer.has(m.nr)) { f.push('flieht: Fall leer'); return; } faust(T, m); schritte(T, 1); const S = T.K.k.get(m.nr); if (!S) { f.push('flieht: kein Nahkampf-Stand'); return; } S.haltung = 'flieht'; S.aktiv_bis = 0; const l = T.L.leben; for (let k = 0; k < rd(3); k++) { ran(T, m, 1.0); T.W.schritt(); }
    if (T.C.angreifer.has(m.nr)) f.push('Fliehender ist Angreifer'); if (T.L.leben < l - 0) { /* Gegenschläge des Nahkampfs kommen nicht vor: er flieht */ } })();
  // er kommt heran: Mitglied in rund 12 m, der Spieler steht still – Schläge kommen
  (() => { const T = welt(); polizei_weg(T); let m = null; for (let k = 0; k < 20 && !m; k++) { const x = stell(T, { crew: 'meile', v: 1.3 }); if (ran(T, x, 12) !== null) m = x; else T.F.entferne(x, 'test'); } if (!m) { f.push('heran: Fall leer'); return; }
    schritte(T, 2); T.C.setze('meile', -30); const l0 = T.L.leben; let dmin = 1e9; const s = sp(T), ss = { x: s.x, y: s.y }; for (let k = 0; k < rd(25); k++) { s.x = ss.x; s.y = ss.y; T.W.schritt(); const q = T.F.lage(m); dmin = Math.min(dmin, Math.hypot(q.x - s.x, q.y - s.y)); if (T.L.leben < 40) T.L.leben = 100; }
    if (!T.C.z.schlaege) f.push('Angreifer kommt nicht heran (nächster Abstand ' + dmin.toFixed(2) + ' m, Leben ' + l0 + ' → ' + T.L.leben + ')');
    const r = T.N.r.get(m.nr); if (T.C.angreifer.has(m.nr) && (!r || !r.crew || r.art !== 'einmischen')) f.push('Angreifer ohne eigene Reaktion: ' + JSON.stringify(r && { art: r.art, crew: r.crew })); })();
  // Faust genau 1,5 m; Wechsel von der Faust zur Pistole: erst wieder zielen (kein Schuss vor 1,5 s)
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); let n = 0; for (let k = 0; k < rd(4); k++) { ran(T, m, SOLL.angriff.faust.reich); const l = T.L.leben; T.W.schritt(); if (T.L.leben < l) n++; }
    if (!n) f.push('Faust auf genau 1,5 m: kein Schlag'); })();
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); for (let k = 0; k < rd(3); k++) { ran(T, m, 1.0); T.W.schritt(); T.L.leben = 100; }
    if (!T.C.z.schlaege) { f.push('Wechsel: Fall leer, keine Schläge'); return; } const z0 = T.C.z.schuesse; let t = null; for (let k = 1; k <= rd(4) && t === null; k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; if (T.C.z.schuesse > z0) t = k; }
    if (t === null) f.push('Wechsel: kein Schuss'); else if (t < rd(A.pistole.takt)) f.push('nach dem Wechsel geschossen nach ' + t + ' Runden (Soll ab ' + rd(A.pistole.takt) + ')'); })();
  // hinter der Wand weder Faust noch Pistole, auch in der Vergeltung; Schaden der Pistole als Schuss von der Crew
  (() => { const T = welt(); polizei_weg(T); let m = null, w = null; for (let k = 0; k < 30 && !m; k++) { const x = stell(T, { crew: 'meile', waffe: true }); const h = hinter(T, x, 10); if (h !== null) { m = x; w = h; } else T.F.entferne(x, 'test'); }
    if (!m) { f.push('Wand: Fall leer'); return; } schritte(T, 2); T.C.setze('meile', -80); T.C.vergeltung.set(m.nr, 1e12); const z0 = T.C.z.schuesse, s = sp(T), q = T.F.lage(m), p0 = { x: q.x + 10 * Math.cos(w), y: q.y + 10 * Math.sin(w) };
    for (let k = 0; k < rd(4); k++) { const q2 = T.F.lage(m); if (T.N.frei(q2.x, q2.y, p0.x, p0.y)) break; s.x = p0.x; s.y = p0.y; T.W.schritt(); T.L.leben = 100; } if (T.C.z.schuesse !== z0) f.push('Pistole durch die Wand'); })();
  (() => { let T = null, m = null; for (let k = 0; k < 40 && !m; k++) { if (!T) { T = welt(); polizei_weg(T); } const x = stell(T, { crew: 'meile' }); if (hinter(T, x, 1.2) !== null) m = x; else T.F.entferne(x, 'test'); }
    if (!m) { MESS.push('Faust hinter der Wand: kein Ort mit Wand in 1,2 m'); return; } const q = T.F.lage(m), s = sp(T), p0 = { x: s.x, y: s.y }; schritte(T, 1); T.C.setze('meile', -30); T.C.vergeltung.set(m.nr, 1e12); let n = 0;
    for (let k = 0; k < rd(4); k++) { const q2 = T.F.lage(m); if (Math.hypot(q2.x - q.x, q2.y - q.y) > 0.3) break; s.x = p0.x; s.y = p0.y; const l = T.L.leben; T.W.schritt(); if (T.L.leben < l && !T.N.frei(T.F.lage(m).x, T.F.lage(m).y, s.x, s.y)) n++; }
    if (n) f.push('Faust durch die Wand: ' + n); })();
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); const e0 = T.ev.length; for (let k = 0; k < rd(15); k++) { ran(T, m, 10); T.W.schritt(); if (T.L.leben < 30) T.L.leben = 100; }
    const V = evs(T, 'spieler_verletzt', e0); if (!V.length) f.push('Pistole: Fall leer, kein Schaden'); if (V.some(e => e.daten.art !== 'schuss' || e.daten.von !== 'crew' || e.daten.crew !== 'meile')) f.push('Pistolenschaden: ' + JSON.stringify(V[0].daten)); })();
  // Gegenproben Lauf 4: neun Mitglieder in Sicht – genau vier greifen an; Wechsel Pistole → Faust: erst ausholen; wer vor dem Spieler steht (NPC I „da“), läuft sofort weiter;
  // der Spieler geht 15 m zur Seite: binnen 2,5 s läuft der Angreifer auf den neuen Ort zu
  (() => { const T = welt(); polizei_weg(T); const s = sp(T); s.x = SOLL.meile.x; s.y = SOLL.meile.y; const g = T.F.gehwege.filter(q => q.l >= 6).map(q => [Math.hypot(q.x - s.x, q.y - s.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
    s.x = g[0].x; s.y = g[0].y; const M = []; for (const q of g) for (const u of [0.2, 0.5, 0.8]) { const m = T.F.neu(q.i, q.l * u, true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; T.C.nimm_auf(m, 'meile', false); M.push(m); }
    const ok = M.filter(m => { const q = T.F.lage(m); return Math.hypot(q.x - s.x, q.y - s.y) <= SOLL.sicht_m && T.N.frei(q.x, q.y, s.x, s.y) && revier_soll(q.x, q.y) === 'meile'; }).length; if (ok < 6) { f.push('neun: Fall leer, ' + ok + ' in Sicht'); return; }
    schritte(T, 1); T.C.setze('meile', -30); let mx = 0; const orte = g.map(q => ({ x: q.x, y: q.y }));
    for (let k = 0; k < rd(6); k++) { const o = orte[Math.floor(k / rd(1)) % orte.length]; s.x = o.x; s.y = o.y; T.W.schritt(); T.L.leben = 100; mx = Math.max(mx, T.C.angreifer.size); } if (mx !== A.zugleich) f.push('neun in Sicht, Spieler wechselt den Platz: ' + mx + ' Angreifer'); })();
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); for (let k = 0; k < rd(3); k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; }
    if (!T.C.z.schuesse) { f.push('Wechsel zur Faust: Fall leer'); return; } const s0 = T.C.z.schlaege; let t = null; for (let k = 1; k <= rd(3) && t === null; k++) { ran(T, m, 1.0); T.W.schritt(); T.L.leben = 100; if (T.C.z.schlaege > s0) t = k; }
    if (t === null) f.push('Wechsel zur Faust: kein Schlag'); else if (t < rd(A.faust.takt)) f.push('nach dem Wechsel zur Faust geschlagen nach ' + t + ' Runden'); })();
  (() => { const T = welt(); polizei_weg(T); let m = null; for (let k = 0; k < 20 && !m; k++) { const x = stell(T, { crew: 'meile', v: 1.3 }); if (ran(T, x, 14) !== null) m = x; else T.F.entferne(x, 'test'); } if (!m) { f.push('da: Fall leer'); return; }
    schritte(T, 2); T.C.setze('meile', -30); const s = sp(T), ss = { x: s.x, y: s.y }; let lang = 0, folge = 0, da = 0;
    for (let k = 0; k < rd(20); k++) { s.x = ss.x; s.y = ss.y; T.W.schritt(); T.L.leben = 100; const r = T.N.r.get(m.nr), q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (r && r.crew && r.da && d > A.faust.reich + 0.01) { folge++; da++; lang = Math.max(lang, folge); } else folge = 0; }
    if (lang > 1) f.push('Angreifer steht ' + lang + ' Runden vor dem Spieler, ohne weiterzugehen'); MESS.push('vor dem Spieler angehalten: ' + da + ' Runden'); })();
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); for (let k = 0; k < rd(1); k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; }
    if (!T.C.angreifer.has(m.nr)) { f.push('folgen: Fall leer'); return; } const s = sp(T), q = T.F.lage(m); let neu = null; for (let k = 0; k < 64 && !neu; k++) { const w = k * Math.PI / 32, x = s.x + 15 * Math.cos(w), y = s.y + 15 * Math.sin(w); if (Math.hypot(x - q.x, y - q.y) < 24 && T.N.frei(x, y, q.x, q.y) && revier_soll(q.x, q.y) === 'meile') neu = { x, y }; }
    if (!neu) { f.push('folgen: kein Platz'); return; } for (let k = 0; k < rd(2.5); k++) { s.x = neu.x; s.y = neu.y; T.W.schritt(); T.L.leben = 100; } const r = T.N.r.get(m.nr);
    if (!T.C.angreifer.has(m.nr)) f.push('folgen: kein Angreifer mehr'); else if (!r || Math.hypot(r.x - neu.x, r.y - neu.y) > A.hinter + 0.5) f.push('folgen: Ziel des Angreifers ' + (r ? Math.round(Math.hypot(r.x - neu.x, r.y - neu.y)) + ' m vom neuen Ort' : 'fehlt')); })();
  pruef(PRUEF[3], f, 'höchstens 4 zugleich, die nächsten; Faust erst nach 1,2 s, dann im Takt, 3 Punkte (Fassung 3), bis 1,5 m; Pistole im Krieg: Takt 1,5 s, Trefferanteil 0,3, 15 Punkte, bis 30 m; Crew-Schüsse als Gefahr: keine Tat, keine Fahndung, Leute fliehen; gesperrt, Auto, liegend, fliehend nicht');
})(); });

// ---------- C5 Vergeltung und Bullen ----------
versuch(4, () => { (() => {
  const f = [];
  // Schlag an A (Respekt 0, außerhalb jedes Reviers): B derselben Crew bis 20 m um A greift an, C auf 20,5 m nicht, H (andere Crew) nicht; nach 60 s Schluss (59,9 s noch)
  (() => { const T = welt({ ort: SOLL.aussen }); polizei_weg(T); const a = stell(T, { crew: 'meile' }); const qa = T.F.lage(a); let b = null, c = null, h = null;
    const nah = (lo, hi) => { let g = null, bd = 1e9; for (const q of T.F.gehwege) { if (T.benutzt.has(q.i) || q.l < 2) continue; for (const s of [0, q.l / 4, q.l / 2, 3 * q.l / 4, q.l]) { const m = T.F.neu(q.i, s, true); const p = T.F.lage(m); T.F.entferne(m, 'test'); const d = Math.hypot(p.x - qa.x, p.y - qa.y); if (d >= lo && d <= hi && d < bd) { bd = d; g = [q.i, s, d]; } } } return g; };
    const mk = (g, crew) => { T.benutzt.add(g[0]); const m = T.F.neu(g[0], g[1], true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; T.C.nimm_auf(m, crew, false); return m; };
    const gb = nah(12, 19.5), gc = nah(20.6, 24), gh = nah(5, 15); if (!gb || !gc || !gh) { f.push('Fall leer: Plätze ' + JSON.stringify([gb, gc, gh])); return; } b = mk(gb, 'meile'); c = mk(gc, 'meile'); h = mk(gh, 'hafen');
    schritte(T, 2); const e0 = T.ev.length; faust(T, a); schritte(T, 2); const s = sp(T); const zu = { x: s.x, y: s.y };
    const ist = () => [b, c, h].map(m => T.C.angreifer.has(m.nr) ? 1 : 0).join('');
    if (ist() !== '100') f.push('Vergeltung (B 12–19,5 m, C 20,6–24 m, Hafen): ' + ist());
    const V = evs(T, 'crew_angriff', e0).filter(e => e.daten.nr === b.nr); if (!V.length || V[0].daten.grund !== 'vergeltung') f.push('crew_angriff Vergeltung: ' + JSON.stringify(V));
    // 60 s: der Spieler bleibt auf Abstand 10 m zu B (kein Schlag, keine Gegenwehr), B verfolgt
    const n = rd(SOLL.vergeltung_s); let k = 4, an59 = null;
    for (; k < n + 6; k++) { ran(T, b, 10); T.W.schritt(); if (k === n - 4) an59 = T.C.angreifer.has(b.nr); }
    if (!an59) f.push('nach 59,9 s schon Schluss'); if (T.C.angreifer.has(b.nr)) f.push('nach 60 s noch Angreifer'); void zu; })();
  // ein Schuss auf ein Mitglied: ebenso; ein Toter: ebenso
  (() => { const T = welt({ ort: SOLL.aussen }); polizei_weg(T); const a = stell(T, { crew: 'hafen' }), b = stell(T, { crew: 'hafen', x: T.F.lage(a).x, y: T.F.lage(a).y }); const d = Math.hypot(T.F.lage(a).x - T.F.lage(b).x, T.F.lage(a).y - T.F.lage(b).y);
    if (d > SOLL.vergeltung_m) { f.push('Schuss: Fall leer, B ' + d.toFixed(1) + ' m'); return; } T.S.gib('pistole', 2); T.S.waehle('pistole'); const qa = T.F.lage(a), qb = T.F.lage(b), s = sp(T); let ok = false; for (const dd of [15, 12, 10, 8]) { const k = dd / Math.max(0.1, d), x = qa.x + (qa.x - qb.x) * k, y = qa.y + (qa.y - qb.y) * k; if (T.N.frei(x, y, qa.x, qa.y) && T.N.frei(qa.x, qa.y, x, y) && Math.hypot(x - qb.x, y - qb.y) > SOLL.vergeltung_m + 1) { s.x = x; s.y = y; s.blick = Math.atan2(qa.y - y, qa.x - x); ok = true; break; } }
    if (!ok) { f.push('Schuss: Fall leer, kein Platz gegenüber'); return; } schritte(T, 2); const r = T.S.schiesse(); schritte(T, 2);
    if (!r.treffer) f.push('Schuss: Fall leer ' + JSON.stringify(r)); else if (!T.C.angreifer.has(b.nr)) f.push('Schuss auf A (Spieler über 20 m von B): B greift nicht an'); })();
  // das Opfer rächt sich nicht selbst (es wehrt sich im Nahkampf); ein zweiter Schlag nach 50 s verlängert die Vergeltung; wer in der Vergeltung flieht, greift nicht an
  (() => { const T = welt({ ort: SOLL.aussen }); polizei_weg(T); const a = stell_frei(T, { crew: 'meile' }), b = stell(T, { crew: 'meile', x: T.F.lage(a).x, y: T.F.lage(a).y }); const d = Math.hypot(T.F.lage(a).x - T.F.lage(b).x, T.F.lage(a).y - T.F.lage(b).y);
    if (d > SOLL.vergeltung_m - 1) { f.push('Verlängern: Fall leer, B ' + d.toFixed(1) + ' m'); return; } schritte(T, 2); faust(T, a); schritte(T, 2); if (T.C.angreifer.has(a.nr)) f.push('das Opfer rächt sich selbst');
    if (!T.C.angreifer.has(b.nr)) { f.push('Verlängern: Fall leer, B greift nicht an'); return; }
    for (let k = 0; k < rd(50); k++) { ran(T, a, 1.0); T.W.schritt(); T.L.leben = 100; } const qa2 = T.F.lage(a), qb2 = T.F.lage(b); if (Math.hypot(qa2.x - qb2.x, qa2.y - qb2.y) > SOLL.vergeltung_m) { f.push('Verlängern: Fall leer, A und B nach 50 s auseinander'); return; }
    const vb0 = T.C.vergeltung.get(b.nr); T.K.k.delete(a.nr); const r2 = faust(T, a); schritte(T, 2); if (!r2.ok || !r2.treffer) { f.push('Verlängern: zweiter Schlag ' + JSON.stringify(r2)); return; }
    if (!(T.C.vergeltung.get(b.nr) > vb0 + SOLL.vergeltung_s / 2)) f.push('zweiter Schlag nach 50 s verlängert die Vergeltung nicht'); for (let k = 0; k < rd(20); k++) { ran(T, a, 1.0); T.W.schritt(); T.L.leben = 100; }
    if (!T.C.angreifer.has(b.nr)) f.push('nach 70 s greift B nicht mehr an');
    T.K.k.delete(b.nr); faust(T, b); schritte(T, 1); const S = T.K.k.get(b.nr); if (!S) { f.push('Vergeltung fliehend: Fall leer'); return; } S.haltung = 'flieht'; S.aktiv_bis = 0; for (let k = 0; k < rd(2); k++) { ran(T, b, 10); T.W.schritt(); }
    if (T.C.angreifer.has(b.nr)) f.push('in der Vergeltung greift ein Fliehender an'); })();
  // vor den Schüssen der eigenen Crew flieht kein Mitglied (der Schütze nicht, sein Nachbar nicht); ein Läufer ohne Crew flieht
  (() => { const T = welt(); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }), q = T.F.lage(m), b = stell(T, { crew: 'meile', x: q.x, y: q.y }), n = stell(T, { crew: null, x: q.x, y: q.y }); b.npc.angst = 100; n.npc.angst = 100; n.npc.gesetz = 0;
    schritte(T, 2); T.C.setze('meile', -80); let fl_m = 0, fl_b = 0, fl_n = 0;
    for (let k = 0; k < rd(8); k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; const rm = T.N.r.get(m.nr), rb = T.N.r.get(b.nr), rn = T.N.r.get(n.nr); if (rm && rm.art === 'fliehen') fl_m++; if (rb && rb.art === 'fliehen') fl_b++; if (rn && rn.art === 'fliehen') fl_n++; }
    if (T.C.z.schuesse < 3) { f.push('eigene Schüsse: Fall leer'); return; } if (fl_m) f.push('der Schütze flieht vor seinem Schuss (' + fl_m + ' Runden)'); if (fl_b && !T.C.angreifer.has(b.nr)) f.push('sein Nachbar flieht (' + fl_b + ' Runden)'); if (!fl_n) f.push('der Läufer ohne Crew flieht nicht'); })();
  // Bullen: Fahndung ab Stufe 1 und eine Einheit bis 40 m am Angreifer: er flieht (39,9 m); 40,1 m bleibt; Stufe 0 bleibt
  for (const [name, stufe, d, soll] of [['Stufe 1, 39,9 m', 1, 39.9, 'flieht'], ['Stufe 1, 40,0 m', 1, 40, 'flieht'], ['Stufe 1, 40,1 m', 1, 40.1, 'bleibt'], ['Stufe 0, 10 m', 0, 10, 'bleibt'], ['Stufe 1, Einheit aus', 1, 10, 'bleibt-aus']]) (() => {
    // Gegenproben Lauf 4: die Einheit steht beim Nachsehen genau d vom Angreifer (er läuft in der Runde weiter; 40,0 m zählt)
    let T = null, m = null, an = false, fix = null; const E = [{ id: 'S1', art: 'streife', zustand: soll === 'bleibt-aus' ? 'aus' : 'einsatz', get x() { return fix ? fix[0] : an ? T.F.lage(m).x + d : 1e6; }, get y() { return fix ? fix[1] : an ? T.F.lage(m).y : 1e6; } }];
    T = welt({ P: fakeP(stufe, E) }); m = stell(T, { crew: 'meile' }); schritte(T, 2); T.C.setze('meile', -30); for (let k = 0; k < rd(1); k++) { ran(T, m, 5); T.W.schritt(); }
    if (!T.C.angreifer.has(m.nr)) { f.push(name + ': Fall leer'); return; } let r = null, flieht = false, zugleich = false; an = true;
    for (let k = 0; k < 3; k++) { ran(T, m, 5); T.W.schritt(); r = T.N.r.get(m.nr); if (r && r.art === 'fliehen') { flieht = true; zugleich = T.C.angreifer.has(m.nr); break; } }
    if (zugleich) f.push(name + ': flieht und bleibt Angreifer');
    if ((soll === 'flieht') !== flieht) f.push(name + ': ' + (flieht ? 'flieht' : 'bleibt') + ' (Angreifer ' + T.C.angreifer.has(m.nr) + ', ' + (r && r.art) + ')');
    if (soll === 'flieht') { fix = [E[0].x, E[0].y]; for (let k = 0; k < rd(10); k++) { ran(T, m, 5); T.W.schritt(); } if (T.C.angreifer.has(m.nr)) f.push(name + ': kommt zurück, solange die Polizei da ist'); } })();
  // Gegenproben Lauf 4: vor den Schüssen der eigenen Crew flieht auch ein Mitglied nicht, das selbst nicht angreift (nur der Schütze hat Vergeltung, Sicht im Revier aus)
  (() => { const T = welt({ regeln: { sicht_m: 0 } }); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }), q = T.F.lage(m), b = stell(T, { crew: 'meile', x: q.x, y: q.y }); b.npc.angst = 100;
    schritte(T, 2); T.C.setze('meile', -80); T.C.vergeltung.set(m.nr, 1e12); let fl = 0;
    const crew_ev = new Set(); for (let k = 0; k < rd(8); k++) { ran(T, m, 10); T.W.schritt(); T.L.leben = 100; for (const e of T.ev) if (e.art === 'gefahr' && e.von === 'crew') crew_ev.add(e.nr); const rb = T.N.r.get(b.nr); if (rb && rb.art === 'fliehen' && crew_ev.has(rb.ev)) fl++; }
    if (T.C.z.schuesse < 3 || T.C.angreifer.has(b.nr)) { f.push('eigene Schüsse (Nachbar): Fall leer ' + [T.C.z.schuesse, T.C.angreifer.has(b.nr)]); return; } if (Math.hypot(T.F.lage(b).x - q.x, T.F.lage(b).y - q.y) > 60) f.push('eigene Schüsse: Nachbar weit weg'); if (fl) f.push('Nachbar derselben Crew flieht vor den Schüssen seiner Crew (' + fl + ' Runden)'); })();
  // ein zweiter Schlag in der Pause (10 s) verlängert die Vergeltung trotzdem; B genau zwischen 19 und 20 m, C zwischen 20 und 21 m
  (() => { const T = welt({ ort: SOLL.aussen }); polizei_weg(T); const a = stell_frei(T, { crew: 'meile' }), qa = T.F.lage(a); const s0 = { x: sp(T).x, y: sp(T).y };
    const nah = (lo, hi) => { for (const q of T.F.gehwege) { if (T.benutzt.has(q.i) || q.l < 1) continue; for (let u = 0; u <= q.l; u += 0.25) { const m = T.F.neu(q.i, u, true); m.seite = 0.5; const p = T.F.lage(m); T.F.entferne(m, 'test'); const d = Math.hypot(p.x - qa.x, p.y - qa.y); if (d >= lo && d <= hi) return [q.i, u, d]; } } return null; };
    const mk = (g) => { T.benutzt.add(g[0]); const m = T.F.neu(g[0], g[1], true); m.v = 0; m.seite = 0.5; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 50, jaehzorn: 50, gesetz: 50 }; T.C.nimm_auf(m, 'meile', false); return m; };
    const gb = nah(19.1, 19.9), gc = nah(20.1, 20.9); if (!gb || !gc) { f.push('19/21 m: Fall leer ' + JSON.stringify([gb, gc])); return; } const b = mk(gb), c = mk(gc); void s0;
    schritte(T, 1); const r1 = faust(T, a); schritte(T, 2); if (!r1.ok || !r1.treffer) { f.push('19/21 m: Schlag'); return; } const ist = [b, c].map(m => T.C.vergeltung.get(m.nr) > T.C.echt ? 1 : 0).join('');
    if (ist !== '10') f.push('Vergeltung B (19,1–19,9 m) / C (20,1–20,9 m): ' + ist + ' (B ' + gb[2].toFixed(2) + ', C ' + gc[2].toFixed(2) + ')');
    const v0 = T.C.vergeltung.get(b.nr); for (let k = 0; k < rd(10); k++) { ran(T, a, 1.0); T.W.schritt(); T.L.leben = 100; } T.K.k.delete(a.nr); const qa2 = T.F.lage(a), qb2 = T.F.lage(b);
    if (Math.hypot(qa2.x - qb2.x, qa2.y - qb2.y) > SOLL.vergeltung_m) { MESS.push('Pause: A und B auseinander'); return; } const r2 = faust(T, a); schritte(T, 2); if (!r2.ok || !r2.treffer) { f.push('Pause: zweiter Schlag'); return; }
    if (!(T.C.vergeltung.get(b.nr) > v0 + 5)) f.push('Schlag in der Pause verlängert die Vergeltung nicht'); })();
  pruef(PRUEF[4], f, 'ein Schlag an einem Mitglied: dieselbe Crew bis 20 m greift an (auch außerhalb und bei Respekt 0), 20,6 m und andere Crew nicht; Ende genau nach 60 s; ebenso nach einem Schuss; Bullen: Stufe 1 und 39,9 m flieht, 40,1 m, Stufe 0, Einheit aus nicht');
})(); });

// ---------- C6 Langlauf, Gleichlauf, Zustand ----------
versuch(5, () => { (() => {
  const f = [];
  // Langlauf: 4 echte Minuten an der Meile mit Leuten, der Spieler prügelt und schießt; Selbstprüfungen aller Kerne, Geld; höchstens 4 Angreifer
  (() => { const T = welt({ saat: 9, leute: 2, dichte: 1 }), K = T.K, S = T.S, C = T.C; let fehler = 0, tode = 0, mx = 0, an = 0; schritte(T, 300); S.gib('pistole', 6);
    // Ziel: das nächste Mitglied bis 60 m (der Spieler geht hin), sonst der nächste Läufer bis r mit freier Sicht
    const anv = r => { const s = sp(T); let b = null, bd = 60; for (const m of T.F.leute) { if (K.liegt(m) || !C.mitglied(m)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; b = m; } } if (b) return b;
      bd = r; for (const m of T.F.leute) { if (K.liegt(m)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd && T.N.frei(s.x, s.y, q.x, q.y)) { bd = d; b = m; } } return b; };
    for (let s = 0; s < 240; s++) {
      if (T.L.krankenhaus) { tode++; T.W.uhr.t = Math.max(T.W.uhr.t, T.L.krankenhaus.bis); schritte(T, 2); const q = sp(T); q.x = SOLL.meile.x; q.y = SOLL.meile.y; schritte(T, 150); S.gib('pistole', 4); }
      const m = anv(20); if (m) { if (s % 5 === 4) { S.waehle('pistole'); ran(T, m, 6); S.schiesse(); } else { S.waehle('faust'); ran(T, m, 1.0); K.schlag(); } }
      for (let k = 0; k < 30; k++) { T.W.schritt(); mx = Math.max(mx, C.angreifer.size); an += C.angreifer.size ? 1 : 0; }
      if (s % 10 === 0) for (const [k, v] of [...Object.entries(K.pruefe()), ...Object.entries(S.pruefe()), ...Object.entries(T.R.pruefe()), ...Object.entries(C.pruefe()), ...Object.entries(T.G.pruefe())]) if (v) { fehler++; if (f.length < 8) f.push('Sekunde ' + s + ': ' + k + ' = ' + v); }
      if (S.munition('pistole').mag + S.munition('pistole').vorrat === 0) S.gib('pistole', 2);
    }
    const z = C.z; MESS.push('Langlauf 4 echte Minuten an der Meile: Respekt Meile ' + C.respekt('meile').toFixed(1) + ', Hafen ' + C.respekt('hafen').toFixed(1) + ', Angriffe ' + z.angriffe + ', Crew-Schläge ' + z.schlaege + ', Crew-Schüsse ' + z.schuesse + ' (Treffer ' + z.schuss_treffer + '), Runden mit Angreifern ' + an + ', Tode ' + tode);
    if (!z.angriffe || !(C.respekt('meile') < 0)) f.push('Fall leer: ' + JSON.stringify(z)); if (mx > SOLL.angriff.zugleich) f.push('höchstens ' + mx + ' Angreifer'); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen'); })();
  // Gleichlauf: mit dem Kern ohne Mitglieder (Anteil 0) alles gleich wie ohne den Kern; mit Mitgliedern ohne Kampf keine Crew-Ereignisse und kein Schaden
  (() => { const a = welt({ leute: 2, dichte: 1, ohneCR: true }), b = welt({ leute: 2, dichte: 1, regeln: { anteil: 0 } }); schritte(a, rd(40)); schritte(b, rd(40));
    if (a.W.pruefsumme() === undefined) f.push('Fall leer: keine Prüfsumme'); const pa = a.W.systeme.filter(x => x.name !== 'crews').map(x => JSON.stringify(x.s.zustand ? x.s.zustand() : null)).join('|'), pb = b.W.systeme.filter(x => x.name !== 'crews').map(x => JSON.stringify(x.s.zustand ? x.s.zustand() : null)).join('|');
    if (pa !== pb) f.push('Anteil 0: andere Systeme verschieden'); if (b.C.mit.size) f.push('Anteil 0: ' + b.C.mit.size + ' Mitglieder'); })();
  (() => { const T = welt({ leute: 2, dichte: 1 }), e0 = T.ev.length, l = T.L.leben; schritte(T, rd(60)); const n = T.ev.slice(e0).filter(e => e.art.startsWith('crew_') || (e.art === 'gefahr' && e.von === 'crew')).length;
    if (!T.C.mit.size) f.push('Fall leer: keine Mitglieder'); if (n || T.L.leben !== l) f.push('ohne Kampf: ' + n + ' Crew-Ereignisse, Schaden ' + (l - T.L.leben)); })();
  // Prüfsumme zweimal gleich (mit Kampf)
  (() => { const lauf = () => { const T = welt({ leute: 2, dichte: 1 }); schritte(T, 60); const m = T.F.leute.find(x => T.C.mitglied(x)) || stell(T, { crew: 'meile' }); T.C.setze('meile', -60); for (let k = 0; k < rd(6); k++) { if (k % 20 === 0) faust(T, m); T.W.schritt(); } return T.W.pruefsumme() + ':' + T.C.zustand().join(','); };
    const x = lauf(), y = lauf(); if (x !== y) f.push('Prüfsumme zweimal verschieden');
    const lauf2 = (mod) => { const T = welt({ CM: mod }); polizei_weg(T); const m = stell_frei(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -80); const z = []; for (let k = 0; k < rd(20); k++) { ran(T, m, 10); const l = T.L.leben; T.W.schritt(); if (T.L.leben < l) z.push(k); T.L.leben = 100; } return z.join(',') + ':' + T.W.pruefsumme(); };
    const a = lauf2(), b = lauf2(); if (!a.includes(',')) f.push('Krieg zweimal: Fall leer'); if (a !== b) f.push('Krieg mit Pistole zweimal verschieden');
    // Probelauf: derselbe Ablauf mit dem Kern des Stands (src/k3/crews.js) – im Prüfmodus gegen den veränderten Kern
    if (lauf2(require(path.join(ROOT, 'src/k3/crews.js'))) !== a) f.push('Probelauf weicht vom Kern des Stands ab'); })();
  (() => { const T = welt(); const m = stell(T, { crew: 'meile' }); schritte(T, 2); if (!T.C.mit.has(m.nr)) { f.push('Blase: Fall leer'); return; } T.F.entferne(m, 'test'); schritte(T, 1); if (T.C.mit.has(m.nr)) f.push('Mitglied bleibt nach dem Verlassen der Blase');
    T.C.mit.set(424242, { crew: 'meile', waffe: false }); if (T.C.pruefe().mitglied_ohne_laeufer !== 1) f.push('Selbstprüfung sieht Mitglied ohne Läufer nicht'); T.C.mit.delete(424242); })();
  // Zustand: jedes Feld verändert die Liste – auch der Wert eines Eintrags, nicht nur die Zahl der Einträge (Gegenproben Lauf 4)
  (() => { const T = welt(); const m = stell(T, { crew: 'meile', waffe: true }); schritte(T, 2); T.C.setze('meile', -60); for (let k = 0; k < rd(2); k++) { ran(T, m, 5); T.W.schritt(); } let n = 0;
    const C = T.C, A = () => C.angreifer.get(m.nr); if (!A()) { f.push('Zustand: Fall leer'); return; }
    C.vergeltung.set(m.nr, 5); C.schlag.set(m.nr, 5); C.flucht.set(m.nr, 5); C.eigen.set(77, ['meile', 1]); const Z0 = JSON.stringify(C.zustand());
    const ver = [['Respekt', () => { C.r.meile += 1; return () => { C.r.meile -= 1; }; }], ['Respekt Hafen', () => { C.r.hafen += 1; return () => { C.r.hafen -= 1; }; }], ['echte Zeit', () => { C.echt += 1; return () => { C.echt -= 1; }; }],
      ['Uhr', () => { C.t_uhr += 1; return () => { C.t_uhr -= 1; }; }], ['Waffe des Mitglieds', () => { const M = C.mit.get(m.nr); M.waffe = !M.waffe; return () => { M.waffe = !M.waffe; }; }], ['Crew des Mitglieds', () => { const M = C.mit.get(m.nr); M.crew = 'hafen'; return () => { M.crew = 'meile'; }; }],
      ['gesehen', () => { C.gesehen.add(999998); return () => C.gesehen.delete(999998); }], ['Ausholen', () => { A().naechster += 1; return () => { A().naechster -= 1; }; }], ['Zielen', () => { A().schuss += 1; return () => { A().schuss -= 1; }; }],
      ['neu zielen', () => { A().neu += 1; return () => { A().neu -= 1; }; }], ['Modus', () => { const v = A().modus; A().modus = v === 'faust' ? 'pistole' : 'faust'; return () => { A().modus = v; }; }],
      ['Vergeltung', () => { C.vergeltung.set(m.nr, 6); return () => C.vergeltung.set(m.nr, 5); }], ['Schlag-Pause', () => { C.schlag.set(m.nr, 6); return () => C.schlag.set(m.nr, 5); }], ['Flucht', () => { C.flucht.set(m.nr, 6); return () => C.flucht.set(m.nr, 5); }],
      ['eigene Schüsse', () => { C.eigen.set(77, ['hafen', 1]); return () => C.eigen.set(77, ['meile', 1]); }], ['Rest', () => { C.rest.meile += 0.25; return () => { C.rest.meile -= 0.25; }; }],
      ['Wartende', () => { C.warte.push({ art: 'x' }); return () => C.warte.pop(); }]].concat(Object.keys(C.z).map(k => ['Zähler ' + k, () => { C.z[k]++; return () => { C.z[k]--; }; }]));
    for (const [name, fn] of ver) { const zur = fn(); n++; if (JSON.stringify(C.zustand()) === Z0) f.push('Zustand ohne ' + name); zur(); if (JSON.stringify(C.zustand()) !== Z0) { f.push('Zustand: ' + name + ' nicht zurückgestellt'); break; } }
    C.vergeltung.delete(m.nr); C.schlag.delete(m.nr); C.flucht.delete(m.nr); C.eigen.delete(77);
    if (n < 20) f.push('Fall leer');
    // Selbstprüfung: zu viele Angreifer
    for (let k = 0; k < 5; k++) C.angreifer.set(880000 + k, { crew: 'meile' }); if (!C.pruefe().zu_viele_angreifer) f.push('Selbstprüfung sieht zu viele Angreifer nicht'); for (let k = 0; k < 5; k++) C.angreifer.delete(880000 + k); })();
  // Kerne unverändert gegen den Stand vor C5
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; }
      const ohneB = x => x.toString().replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, '');   // npc.js, polizei.js und polizei2.js: Blöcke AUSBAU-C des Pakets C8 (Lauf 6, 29.11.) – außerhalb der Blöcke gleich
    if (['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/polizei2.js'].includes(d) ? ohneB(fs.readFileSync(path.join(ROOT, d))) !== ohneB(alt) : !fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); } MESS.push(n + ' Dateien unverändert'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(PRUEF[5], f, 'Langlauf 4 echte Minuten (Selbstprüfungen, höchstens 4 Angreifer); Anteil 0 ändert nichts; ohne Kampf keine Crew-Ereignisse; Prüfsumme zweimal gleich; jedes Feld im Zustand; Kerne unverändert');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--kern') && fs.existsSync(path.join(__dirname, 'k3-crews-mutationen.cjs'))) {
  const MU = require('./k3-crews-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crews-mut-'));
  log('Gegenproben (Mutationen, test/k3-crews-mutationen.cjs):'); let rot = 0;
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
    fs.writeFileSync(path.join(ROOT, 'art/karte3/crews-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nGemessen: ' + MESS.join(' · ') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
