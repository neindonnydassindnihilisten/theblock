// THE BLOCK – Prüfung Ermittlung: die Stufe vor Fahndung Stufe 1 (Ausbau-Lauf C 10, 30.11.2026; Bauzettel docs/plan/bauzettel-ermittlung-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben und gemessen (Ausgangswert art/karte3/ermittlung-ausgangswert.txt, „Kern fehlt“). Gegenproben sind Mutationen des Kerns (test/k3-ermittlung-mutationen.cjs);
// im Prüfmodus genügt die erste rote Prüfung (LC7). Sollwerte in SOLL (F66); jeder Fall in einer eigenen Funktion (LC5); Ereignisse eine Runde später lesen (LC6);
// Grenzen genau und beidseitig (F70, LC2, LC15: Bezugsgröße ist der Punkt vor der Ladentür bzw. der Ort der Beamten); „Fall leer“ ist rot (F69, F80).
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu Leben, Nahkampf, Schuss, Inventar und Ermittlung über ihre verknuepfe().
// Aufruf: node test/k3-ermittlung.cjs [--ohne-gegenproben]      intern: --mutation --kern <datei>
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => (A_.includes(n) ? A_[A_.indexOf(n) + 1] : null);
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/ermittlung.js');
const K3 = lade('fundament'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), IM = lade('inventar'), WFM = lade('wurf');
const log = MUT ? () => {} : console.log;
// Fassung 2 (Lauf 10, nach dem zweiten Prüfer, Bauzettel Abschnitt 6): stehen statt Tür, Ladenarten, Stufe 1 bei Verdacht in der Kontrolle, nur Schusswaffen als Fund, drinnen und Fahrgast
// Fassung 3 (Lauf 10, nach dem zweiten Prüfer über Fassung 2, Bauzettel Abschnitt 6a): Fälle zu seinen Varianten v1–v12 und Befunden 8, 12, 13, 16
// dazu (Fassung 3, C9): Molli und Granate in der Hand verdächtig, in der Tasche Festnahme; die Pfandflasche weder noch
const PRUEF = ['E1 Verhalten', 'E2 Hinweis und Akte', 'E3 Streife', 'E4 Kontrolle', 'E5 Gleichlauf, Zustand, Langlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 4 (eigene Tabelle des Tests, F66) ----------
const SOLL = {
  laden_m: 8, laden_s: 3, steht_fuss_v: 0.5, zu_s: 60, hin_s: 180, suche_s: 5, gleich_s: 60, gleich_m: 8, melde_s: 60, akte_s: 3 * 3600, neu_m: 30, schauen_s: 60, kontrolle_m: 8, kontrolle_s: 10, weg_m: 15, steht_v: 1, fuss_v: 3, fuss_max: 30, verlieren_s: 10, flasche: 'flasche',
  art: 'verdaechtiges_verhalten', entzogen: 'kontrolle_entzogen', npc_sehen: 20, runden_je_s: 30, tag: 86400, meile: { x: 500, y: 1615 }, alt: 'ea71e96',
  unberuehrt: ['src/k3/fundament.js', 'src/k3/geld.js', 'src/k3/fuss.js', 'src/k3/leute.js', 'src/k3/npc.js', 'src/k3/npc2.js', 'src/k3/polizei.js', 'src/k3/polizei2.js', 'src/k3/leben.js',
    'src/k3/nahkampf.js', 'src/k3/schuss.js', 'src/k3/inventar.js', 'src/k3/wirtschaft.js', 'src/k3/gesamt.js', 'src/k3/fahren.js', 'src/k3/verkehr.js', 'tools/welt_motor.html', 'dist/der-block-karte3.html']
};
const RD = SOLL.runden_je_s, rd = s => Math.round(s * RD);
const LD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben-daten.json'), 'utf8'));
const WD0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/waffen-daten.json'), 'utf8'));
const ID0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/inventar-daten.json'), 'utf8'));
const WF0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wurf-daten.json'), 'utf8'));
const erg = [], MESS = [];
function pruef(name, f, beleg) { const ok = !f.length; erg.push({ name, ok }); if (MUT && !ok) { console.log('ROT: ' + name.split(' ')[0]); console.log('ERGEBNIS: ' + erg.filter(e => e.ok).length + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg + (ok ? '' : ' · FEHLER: ' + f.slice(0, 6).join(' | ') + (f.length > 6 ? ' … (' + f.length + ')' : ''))); }
function versuch(i, fn) { try { fn(); } catch (e) { pruef(PRUEF[i], ['ABBRUCH ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 300)], 'abgebrochen'); } }
log('=== Prüfung Ermittlung (test/k3-ermittlung.cjs) ===');
let EM; try { EM = require(KERN); if (!EM.Ermittlung || !EM.verknuepfe) throw new Error('keine Ermittlung im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/ermittlung-ausgangswert.txt'), z.join('\n') + '\n');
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
  T.D = D; T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.auto = null;
  if (!o.leute) T.N2.mit_benannten = false;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  T.I = IM.verknuepfe({ W: T.W, G: T.G, Wi: T.Wi, N: T.N, Q: T.Q, L: T.L, P: T.P, S: T.S, daten: JSON.parse(JSON.stringify(ID0)), im_auto: () => !!T.auto });
  T.Wf = WFM.verknuepfe({ W: T.W, K: T.K, S: T.S, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, I: T.I, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WF0)), im_auto: () => !!T.auto });
  if (!o.ohneE) T.E = (o.EM || EM).verknuepfe({ W: T.W, P: T.P, Q: T.Q, I: T.I, K: T.K, S: T.S, Wf: T.Wf, L: T.L, Wi: T.Wi, N: T.N, im_auto: () => !!T.auto, regeln: o.regeln });
  return T;
}
const schritte = (T, n) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const sp = T => T.W.spieler;
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art);
const typ = d => { const w = ((d % 7) + 7) % 7; return w < 5 ? 'werktag' : w === 5 ? 'samstag' : 'sonntag'; };
// Läden mit Punkt vor der Tür (npc-daten.json, Feld 3) und Öffnungszeit am Werktag; der nächste zur Meile (Gleichstand: kleinere Kennung)
function laden(T, art) { let b = null, bd = Infinity; for (const L of T.Wi.laeden.values()) { const p = T.P.laeden[L.id]; if (!p || !p[2] || !L.auf || !L.auf.werktag || (art && L.art !== art)) continue;
  const d = Math.hypot(p[0] - SOLL.meile.x, p[1] - SOLL.meile.y); if (d < bd || (d === bd && L.id < b.id)) { bd = d; b = L; } } if (!b) throw new Error('Fall leer: kein Laden ' + art); const p = T.P.laeden[b.id]; return { L: b, x: p[0], y: p[1] }; }
// mitten in der Öffnungszeit des nächsten Werktags bzw. eine Stunde vor der Öffnung
function uhr(T, H, offen = true) { let d = Math.floor(T.W.uhr.t / SOLL.tag) + 1; while (typ(d) !== 'werktag') d++; const a = H.L.auf.werktag; T.W.uhr.t = d * SOLL.tag + (offen ? Math.floor((a[0] + a[1]) / 2) : a[0] - 60) * 60; }
// Spieler d Meter vor dem Punkt, freie Sicht in beide Richtungen
function vor(T, P, d) { const s = sp(T); for (let k = 0; k < 64; k++) { const w = k * Math.PI / 32, x = P.x + d * Math.cos(w), y = P.y + d * Math.sin(w); if (T.N.frei(x, y, P.x, P.y) && T.N.frei(P.x, P.y, x, y)) { s.x = x; s.y = y; return true; } } return false; }
// alle Streifen weit weg; eine (die erste) an den nächsten Punkt der Fahrbahn bei (x, y) – sie sieht, was dort passiert
function streifen(T, x, y) { for (const u of T.P.einheiten) { const z = T.P.punkt_bei(x + 1500, y - 1200); T.P.stelle(u, z.r, z.d); } if (x === null) return null; const u = T.P.einheiten[0], z = T.P.punkt_bei(x, y); T.P.stelle(u, z.r, z.d); return u; }
const lage = (T, u) => T.P.lage(u);
// Nachlauf F3 (Gegenproben „Pfandflasche …“ blieben grün): die Kennung der Pfandflasche im Kern Wurf ist „flasche“ – ein Geben, das nicht geht, ist ein leerer Fall, kein grüner
const muss = (r, was) => { if (!r || !r.ok) throw new Error('Fall leer: ' + was + ' ' + JSON.stringify(r)); return r; };
const vermummt = T => { T.I.getragen.push({ d: 'sturmhaube' }); const r = T.I.setze_auf(); if (!r.ok) throw new Error('Fall leer: Sturmhaube ' + JSON.stringify(r)); };
// vermummt vor einem offenen Laden, eine Streife sieht es: Hinweis mit Beschreibung (gemeinsamer Anfang vieler Fälle)
// Fassung 2: vermummt 1 m vor der Tür stehen, bis das Verhalten gemeldet ist (3 s); die sehende Streife wird bis dahin am Ort gehalten (sonst fährt sie weiter) – zurück in der Runde der Meldung (die Polizei hört es in der nächsten)
function bis_gemeldet(T, u) { const z = u ? T.P.punkt_bei(sp(T).x, sp(T).y) : null, n0 = T.E.z.verhalten; for (let k = 0; k < rd(SOLL.laden_s) + 5 && T.E.z.verhalten === n0; k++) { if (u) T.P.stelle(u, z.r, z.d); schritte(T, 1); }
  if (T.E.z.verhalten === n0) throw new Error('Fall leer: Verhalten nicht gemeldet'); }
function verdacht(o = {}) { const T = welt(o); schritte(T, 1); const H = laden(T, o.art || 'kiosk'); uhr(T, H); if (!vor(T, H, 1)) throw new Error('Fall leer: vor dem Laden');
  const s = sp(T), u = streifen(T, o.streife === false ? null : s.x, s.y); vermummt(T); bis_gemeldet(T, u); return { T, H, u }; }
// eine Meldung einspielen, wie Polizei I sie ablegt (Zeuge oder Streife), für eine Tat der Art art am Ort (x, y) zur Spielzeit t
// (keine Einheit sieht die eingespielte Tat selbst: sie sind dabei kurz „aus“)
function meldung(T, art, x, y, t, wer = 4711, quelle = 'zeuge') { const z = T.P.einheiten.map(u => u.zustand); for (const u of T.P.einheiten) u.zustand = 'aus'; const X = T.P.tat({ nr: 'test' + wer + '_' + T.P.meldungen.length, art, x, y, daten: {} }); T.P.einheiten.forEach((u, i) => { u.zustand = z[i]; });
  X.t = t; T.P.meldung(X, quelle, true, wer); return X; }

// ---------- E1 Verhalten ----------
versuch(0, () => { (() => {
  const f = [];
  // vermummt vor einem offenen Laden: 8,0 m und 3 s → gemeldet; 8,1 m nicht; 2,9 s nicht; bis 3 m sofort (3,0 ja; 3,1 erst nach 3 s); geschlossen nicht; ohne Sturmhaube nicht; im Auto nicht
  for (const [name, d, s_, soll, an] of [['8,0 m, 3 s', SOLL.laden_m, SOLL.laden_s, true], ['8,1 m, 3 s', SOLL.laden_m + 0.1, SOLL.laden_s, false], ['8,0 m, 2,9 s', SOLL.laden_m, SOLL.laden_s - 0.1, false],
    ['geht 0,5 m/s', 2, SOLL.laden_s, true, T => 'v0.5'], ['geht 0,6 m/s', 2, SOLL.laden_s, false, T => 'v0.6'], ['geht 1,3 m/s vorbei', 2, 5, false, T => 'v1.3'], ['Tempo unbekannt (gilt als stehen)', 2, SOLL.laden_s, true, T => 'vundef'], ['geschlossen', 1, 5, false, T => 'zu'], ['ohne Sturmhaube', 1, 5, false, T => 'ohne'], ['im Auto', 1, 5, false, T => 'auto']]) (() => {
    const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); const extra = an ? an(T) : null; uhr(T, H, extra !== 'zu'); streifen(T, null); if (!vor(T, H, d)) { f.push(name + ': Fall leer'); return; }
    const e0 = T.ev.length; if (extra !== 'ohne') vermummt(T); if (extra === 'auto') T.auto = { id: 'A1', farbe: 0, v: 0 }; if (extra && extra[0] === 'v') { if (extra === 'vundef') delete sp(T).tempo; else sp(T).tempo = +extra.slice(1); } schritte(T, 1); schritte(T, Math.round(s_ * RD)); schritte(T, 1);
    const n = evs(T, SOLL.art, e0).length; if ((n > 0) !== soll) f.push(name + ': ' + n + ' Meldungen'); if (n > 1) f.push(name + ': ' + n + ' Meldungen statt einer');
    if (n) { const e = evs(T, SOLL.art, e0)[0]; if (e.von !== 'spieler' || Math.abs(e.x - sp(T).x) > 1e-6 || !e.daten || e.daten.was !== 'laden' || e.daten.laden !== H.L.id) f.push(name + ': Ereignis ' + JSON.stringify([e.von, e.daten])); } })();
  // Ladenarten (Fassung 2): vor einer Bank und der Post ja; vor einem Lager (Betrieb ohne Kundschaft) nein
  for (const [art, soll] of [['bank', true], ['post', true], ['lager', false]]) (() => { const T = welt(); schritte(T, 1); const H = laden(T, art); uhr(T, H); streifen(T, null); if (!vor(T, H, 1)) { f.push(art + ': Fall leer'); return; }
    const nah = T.E.laden_nah ? null : null; void nah; const e0 = T.ev.length; vermummt(T); schritte(T, rd(SOLL.laden_s) + 3); const E = evs(T, SOLL.art, e0);
    // ein anderer offener Laden bis 8 m würde den Fall verfälschen
    let anderer = false; for (const L of T.Wi.laeden.values()) { const p = T.P.laeden[L.id]; if (!p || !p[2] || L.id === H.L.id || L.art === 'lager' || L.art === 'spedition' || L.art === 'bootswerft') continue; if (Math.hypot(p[0] - sp(T).x, p[1] - sp(T).y) <= SOLL.laden_m + 0.5) anderer = true; }
    if (anderer) { f.push(art + ': Fall leer (anderer Laden bis 8 m)'); return; } if ((E.length > 0) !== soll) f.push(art + ': ' + E.length + ' Meldungen'); })();
  // Nachlauf (Gegenproben „durch die Wand“, „nicht der nächste“, „Laden gewechselt“, „warten zählt nicht neu“ blieben grün):
  // – eine Wand zwischen dir und der Tür (bis 8 m): nicht verdächtig
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); streifen(T, null); const s = sp(T); let ok = false;
    for (let d = 2; d <= 7 && !ok; d += 0.5) for (let w = 0; w < 64 && !ok; w++) { const a = w * Math.PI / 32, x = H.x + d * Math.cos(a), y = H.y + d * Math.sin(a); if (T.N.frei(x, y, H.x, H.y) || T.N.frei(H.x, H.y, x, y)) continue;
      let frei = false; for (const L of T.E.laeden) { const dd = Math.hypot(L.x - x, L.y - y); if (dd <= SOLL.laden_m + 0.5 && (T.N.frei(x, y, L.x, L.y) || T.N.frei(L.x, L.y, x, y))) frei = true; } if (!frei) { s.x = x; s.y = y; ok = true; } }
    if (!ok) { f.push('Wand: Fall leer'); return; } const e0 = T.ev.length; vermummt(T); schritte(T, rd(SOLL.laden_s) + 3); if (evs(T, SOLL.art, e0).length) f.push('durch die Wand verdächtig'); })();
  // – zwei offene Läden bis 8 m: gemeldet wird der nächste; wechselt der nächste, beginnen die 3 s neu; Sturmhaube kurz ab: die 3 s beginnen neu
  (() => { const T = welt(); schritte(T, 1); T.W.uhr.t = (Math.floor(T.W.uhr.t / SOLL.tag) + 1) * SOLL.tag + 12 * 3600; let A = null, B = null;   // Montag 12 Uhr (Tag 1 ist ein Werktag)
    const offen = L => T.E.offen(L.L), sicht = (x, y, L) => T.N.frei(x, y, L.x, L.y) && T.N.frei(L.x, L.y, x, y);
    for (let i = 0; i < T.E.laeden.length && !A; i++) for (let j = i + 1; j < T.E.laeden.length && !A; j++) { const a = T.E.laeden[i], b = T.E.laeden[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 2 || d > 7 || !offen(a) || !offen(b)) continue;
      const pa = { x: a.x + (b.x - a.x) * 0.25, y: a.y + (b.y - a.y) * 0.25 }, pb = { x: a.x + (b.x - a.x) * 0.75, y: a.y + (b.y - a.y) * 0.75 };
      if (!sicht(pa.x, pa.y, a) || !sicht(pa.x, pa.y, b) || !sicht(pb.x, pb.y, a) || !sicht(pb.x, pb.y, b)) continue;
      if (T.E.laeden.some(c => c !== a && c !== b && (Math.hypot(c.x - pa.x, c.y - pa.y) <= SOLL.laden_m + 0.5 || Math.hypot(c.x - pb.x, c.y - pb.y) <= SOLL.laden_m + 0.5))) continue; A = [a, pa]; B = [b, pb]; }
    if (!A) { f.push('zwei Läden: Fall leer'); return; } streifen(T, null); const s = sp(T);
    // gemeldet wird der nächste (hier der mit der größeren Kennung)
    s.x = B[1].x; s.y = B[1].y; const e0 = T.ev.length; vermummt(T); schritte(T, rd(SOLL.laden_s) + 3); const E = evs(T, SOLL.art, e0); if (E.length !== 1 || E[0].daten.laden !== B[0].id) f.push('zwei Läden: gemeldet ' + JSON.stringify(E.map(e => e.daten)) + ' statt ' + B[0].id);
    // nächster Laden wechselt nach 2 s: 1,5 s danach noch keine Meldung, 3 s danach eine
    T.I.setze_ab(); schritte(T, rd(SOLL.melde_s)); s.x = A[1].x; s.y = A[1].y; T.I.setze_auf(); schritte(T, rd(2)); s.x = B[1].x; s.y = B[1].y; const e1 = T.ev.length; schritte(T, rd(1.5)); const n1 = evs(T, SOLL.art, e1).length; schritte(T, rd(1.6)); const n2 = evs(T, SOLL.art, e1).length;
    if (n1 !== 0 || n2 !== 1) f.push('Laden gewechselt: ' + n1 + '/' + n2 + ' Meldungen statt 0/1');
    // Sturmhaube kurz ab: die 3 s beginnen neu
    T.I.setze_ab(); schritte(T, rd(SOLL.melde_s)); T.I.setze_auf(); schritte(T, rd(2)); T.I.setze_ab(); schritte(T, rd(0.5)); T.I.setze_auf(); const e2 = T.ev.length; schritte(T, rd(1.5)); const m1 = evs(T, SOLL.art, e2).length; schritte(T, rd(1.6)); const m2 = evs(T, SOLL.art, e2).length;
    if (m1 !== 0 || m2 !== 1) f.push('Sturmhaube kurz ab: ' + m1 + '/' + m2 + ' Meldungen statt 0/1'); })();
  // Takt: sofort, dann alle 60 s (59,9 s noch nicht); hört das Verhalten auf, beim nächsten Mal wieder sofort
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); streifen(T, null); vor(T, H, 1); const e0 = T.ev.length; vermummt(T); schritte(T, rd(SOLL.laden_s) + 2);
    const n1 = evs(T, SOLL.art, e0).length; schritte(T, rd(SOLL.melde_s) - 4); const n2 = evs(T, SOLL.art, e0).length; schritte(T, 5); const n3 = evs(T, SOLL.art, e0).length;
    if (n1 !== 1 || n2 !== 1 || n3 !== 2) f.push('Takt: ' + [n1, n2, n3].join('/') + ' statt 1/1/2'); T.I.setze_ab(); schritte(T, 5); T.I.setze_auf(); const e1 = T.ev.length; schritte(T, rd(SOLL.laden_s) + 2); if (evs(T, SOLL.art, e1).length !== 1) f.push('nach Absetzen nicht wieder nach 3 s'); })();
  // Waffe sichtbar in der Hand: Pistole ja, Messer ja, Faust nein; im Auto nein; auf der Straße ohne Laden
  for (const [name, an, soll] of [['Pistole', T => { T.S.gib('pistole'); T.S.waehle('pistole'); }, true], ['Messer', T => { T.Q.inventar.waffen.push('messer'); T.K.waehle('messer'); }, true], ['Faust', T => { T.K.waehle('faust'); }, false], ['Granate', T => { T.Wf.gib('granate'); T.Wf.waehle('granate'); }, true], ['Molli', T => { T.Wf.gib('molli'); T.Wf.waehle('molli'); }, true], ['Pfandflasche', T => { muss(T.Wf.gib(SOLL.flasche), 'Pfandflasche geben'); muss(T.Wf.waehle(SOLL.flasche), 'Pfandflasche wählen'); }, false],
    ['Pistole im Auto', T => { T.S.gib('pistole'); T.S.waehle('pistole'); T.auto = { id: 'A1', farbe: 0, v: 0 }; }, false], ['Pistole weggesteckt', T => { T.S.gib('pistole'); T.S.waehle('pistole'); T.K.waehle('faust'); }, false]]) (() => {
    const T = welt(); schritte(T, 1); streifen(T, null); an(T); const e0 = T.ev.length; schritte(T, 3); const E = evs(T, SOLL.art, e0);
    if ((E.length > 0) !== soll) f.push('Waffe ' + name + ': ' + E.length + ' Meldungen (Hand ' + T.S.hand() + '/' + T.K.hand() + '/' + T.Wf.hand() + ')'); if (E.length && E[0].daten.was !== 'waffe') f.push('Waffe ' + name + ': was ' + E[0].daten.was); })();
  // Sturmhaube allein auf der Straße (kein Laden bis 8 m): kein verdächtiges Verhalten; Schnittstelle Werkzeug: sofort
  (() => { const T = welt(); schritte(T, 1); streifen(T, null); const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 30); vermummt(T); const e0 = T.ev.length; schritte(T, rd(10)); if (evs(T, SOLL.art, e0).length) f.push('Sturmhaube allein: verdächtig');
    T.I.setze_ab(); const r = T.E.verhalten('werkzeug'); schritte(T, 2); const E = evs(T, SOLL.art, e0); if (!r || !r.ok || E.length !== 1 || E[0].daten.was !== 'werkzeug') f.push('Werkzeug: ' + JSON.stringify(r) + ' ' + E.length); })();
  // gesperrt (Krankenhaus) und in Gewahrsam: nichts
  for (const [name, an] of [['drinnen', T => { T.Q.drin = { art: 'unterschlupf', id: 'S1', x: sp(T).x, y: sp(T).y, verbrannt: false }; }], ['Krankenhaus', T => { T.L.schaden(999, 'schlag', {}); T.S.gib('pistole'); T.S.waehle('pistole'); }], ['Gewahrsam', T => { T.Q.gewahrsam = { seit: 0, frei_t: Infinity, ort: { x: 0, y: 0 }, stufe: 1 }; }]]) (() => {
    const T = welt(); schritte(T, 1); streifen(T, null); T.S.gib('pistole'); T.S.waehle('pistole'); an(T); const g = T.L.gesperrt() || (T.Q.gewahrsam ? 'gw' : null) || (T.Q.drin ? 'drin' : null); if (!g) { f.push(name + ': Fall leer'); return; } const e0 = T.ev.length; schritte(T, 3);
    if (evs(T, SOLL.art, e0).length) f.push(name + ': verdächtig'); })();
  pruef(PRUEF[0], f, 'vermummt vor offenem Laden 8,0 m/3 s ja, 8,1 m nein, 2,9 s nein; geschlossen, ohne Sturmhaube, im Auto nein; Takt 60 s; Pistole und Messer in der Hand ja, Faust nein; Sturmhaube allein nein; Werkzeug sofort; gesperrt, drinnen nein; Fassung 2: stehen bis 0,5 m/s, vorbeigehen nein, Bank und Post ja, Lager nein');
})(); });

// ---------- E2 Hinweis und Akte ----------
versuch(1, () => { (() => {
  const f = [];
  // eine Streife sieht es: Hinweis mit Ort, Zeit und Beschreibung (Kleidung, vermummt), 0 Punkte, keine Stufe; Ereignis ermittlung_start einmal
  (() => { const { T, H } = verdacht(); schritte(T, 2); const A = T.E.akte; if (!A) { f.push('Akte fehlt nach gesehenem Verhalten (' + T.P.meldungen.length + ' Meldungen)'); return; }
    if (T.P.fahndung.punkte !== 0 || T.P.fahndung.stufe !== 0) f.push('Punkte ' + T.P.fahndung.punkte + ', Stufe ' + T.P.fahndung.stufe);
    if (!A.beschreibung || A.beschreibung.kleidung !== T.Q.kleidung || A.beschreibung.vermummt !== true) f.push('Beschreibung ' + JSON.stringify(A.beschreibung));
    if (!A.ort || Math.hypot(A.ort.x - sp(T).x, A.ort.y - sp(T).y) > 1) f.push('Ort ' + JSON.stringify(A.ort)); if (A.hinweise.length !== 1) f.push(A.hinweise.length + ' Hinweise');
    if (evs(T, 'ermittlung_start').length !== 1) f.push(evs(T, 'ermittlung_start').length + '-mal ermittlung_start'); if (Math.abs(A.ende - (A.letzte + SOLL.akte_s)) > 1e-6) f.push('Ende ' + (A.ende - A.letzte) + ' s nach dem Hinweis'); })();
  // ein Zeuge meldet zu Fuß (Telefonzelle): Hinweis erst mit seiner Meldung, Beschreibung aus dem Augenblick des Verhaltens; keine Streife in Sicht
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); if (!vor(T, H, 1)) { f.push('Zeuge: Fall leer'); return; } streifen(T, null); const s = sp(T), F = T.F; let g = null, bd = Infinity;
    for (const q of F.gehwege) { if (q.l < 12 || (F.K[q.i] && F.K[q.i][2] !== 'gehweg')) continue; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; g = q; } }
    if (!g) { f.push('Zeuge: Fall leer (Gehweg)'); return; } const Z = []; for (const st of [2, 5, 8, 11]) for (const vor_ of [true, false]) { const m = F.neu(g.i, st, vor_); m.v = 0; m.npc = { gruppe: 'Normale', frau: false, alter: 'mittel', angst: 0, jaehzorn: 0, gesetz: 100 }; Z.push(m); }
    vermummt(T); bis_gemeldet(T, null); const k0 = T.Q.kleidung; T.Q.kleidung = 'k5'; T.I.setze_ab(); s.x += 60;   // nach dem Verhalten umgezogen und weg: die Beschreibung bleibt die vom Verhalten
    let k = 0; while (!T.E.akte && k < rd(240)) { schritte(T, 1); k++; } const A = T.E.akte;
    if (!A) { f.push('Zeuge: keine Akte in 240 s (' + T.N.z.melden + ' wollen melden, ' + T.P.z.melder + ' Melder, ' + T.P.meldungen.length + ' Meldungen)'); return; }
    // der Zeuge meldet die Szene – oft als „vermummt“ (Inventar), dann zählt die gleichzeitige Meldung des Verhaltens
    const M = T.P.meldungen.filter(m => m.art === SOLL.art || m.art === 'vermummt'); if (!M.length || M[0].quelle !== 'zeuge') f.push('Zeuge: Quelle ' + JSON.stringify(M.map(m => m.quelle)));
    if (M.length && M[0].beschreibung && (!A.beschreibung || A.beschreibung.kleidung !== k0 || !A.beschreibung.vermummt)) f.push('Zeuge: Beschreibung ' + JSON.stringify(A.beschreibung) + ' statt ' + k0 + ' vermummt');
    MESS.push('Zeuge: Hinweis nach ' + (k / RD).toFixed(0) + ' echten s'); })();
  // Sturmhaube allein vor einer Streife (kein Laden bis 8 m): die Streife sieht „vermummt“ (Inventar), das ist kein Hinweis – keine Akte („sollte kein Problem bekommen“)
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); if (!vor(T, H, 30)) { f.push('Sturmhaube allein: Fall leer'); return; } const s = sp(T); streifen(T, s.x, s.y); vermummt(T); schritte(T, rd(5));
    if (!T.P.meldungen.some(m => m.art === 'vermummt')) f.push('Sturmhaube allein: Fall leer (keine Meldung „vermummt“)'); if (T.E.akte || T.E.z.hinweise) f.push('Sturmhaube allein macht eine Akte'); })();
  // Nachlauf (Gegenproben „Beschreibung ohne Sicht“, „Beschreibung nie neu“ blieben grün): eine Meldung ohne Beschreibung gibt keine; eine neue Beschreibung ersetzt die alte
  (() => { const { T } = verdacht({ streife: false }); schritte(T, 1); const s = sp(T); const X = meldung(T, SOLL.art, s.x, s.y, T.W.uhr.t, 4907, 'zeuge'); void X; T.P.meldungen[T.P.meldungen.length - 1].beschreibung = false; schritte(T, 2);
    if (!T.E.akte) { f.push('ohne Beschreibung: Fall leer'); return; } if (T.E.akte.beschreibung) f.push('Meldung ohne Beschreibung gibt eine: ' + JSON.stringify(T.E.akte.beschreibung)); })();
  (() => { const { T } = verdacht(); schritte(T, 2); const A = T.E.akte; if (!A || !A.beschreibung) { f.push('neue Beschreibung: Fall leer'); return; } T.I.setze_ab(); T.Q.kleidung = 'k6'; meldung(T, SOLL.art, A.ort.x, A.ort.y, T.W.uhr.t, 4908, 'zeuge'); schritte(T, 2);
    if (!T.E.akte || T.E.akte.beschreibung.kleidung !== 'k6' || T.E.akte.beschreibung.vermummt) f.push('neue Beschreibung ersetzt die alte nicht: ' + JSON.stringify(T.E.akte && T.E.akte.beschreibung)); })();
  // Fassung 2 (Varianten v1–v3, v6 des zweiten Prüfers): ein Zeuge meldet „vermummt“ – zählt nur bis 8 m und 60 echte s (ein Meldetakt) von der Szene; zwei Melder derselben Szene: zwei Hinweise; die Liste der Meldungen wird gekürzt
  for (const [name, dx, dt, soll, art_] of [['7,9 m', SOLL.gleich_m - 0.1, 0, true], ['8,1 m', SOLL.gleich_m + 0.1, 0, false], ['59 s vorher', 0, -(SOLL.gleich_s - 1), true], ['61 s vorher', 0, -(SOLL.gleich_s + 1), false], ['59 s danach', 0, SOLL.gleich_s - 1, true], ['61 s danach', 0, SOLL.gleich_s + 1, false], ['Art verdaechtig', 0, 0, true, 'verdaechtig'], ['Art bedrohung', 0, 0, false, 'bedrohung']]) (() => {
    const { T } = verdacht({ streife: false }); schritte(T, 1); const V = T.E.spur[T.E.spur.length - 1]; if (!V || T.E.akte) { f.push('Zuordnung ' + name + ': Fall leer'); return; }
    meldung(T, art_ || 'vermummt', V.x + dx, V.y, V.t + dt * T.W.uhr.tempo); schritte(T, 2); if (!!T.E.akte !== soll) f.push('Zuordnung ' + name + ': Akte ' + !!T.E.akte); })();
  (() => { const { T } = verdacht({ streife: false }); schritte(T, 1); const V = T.E.spur[T.E.spur.length - 1]; if (!V) { f.push('zwei Melder: Fall leer'); return; }
    meldung(T, 'vermummt', V.x, V.y, V.t, 4801); meldung(T, 'vermummt', V.x, V.y, V.t, 4802); meldung(T, 'vermummt', V.x, V.y, V.t, 4801); schritte(T, 2);
    const n = T.E.akte ? T.E.akte.hinweise.filter(h => h.art === 'verhalten').length : 0; if (n !== 2) f.push('zwei Melder derselben Szene (einer doppelt): ' + n + ' Hinweise statt 2'); })();
  // v3: zwei Szenen (60 s auseinander) – ein Zeuge meldet die erste: Hinweis
  (() => { const { T } = verdacht({ streife: false }); schritte(T, rd(SOLL.melde_s) + 2); if (T.E.spur.length < 2) { f.push('zwei Szenen: Fall leer (' + T.E.spur.length + ')'); return; } const V = T.E.spur[T.E.spur.length - 2];
    meldung(T, 'vermummt', V.x, V.y, V.t - (SOLL.gleich_s - 5) * T.W.uhr.tempo); schritte(T, 2); if (!T.E.akte) f.push('zwei Szenen: Zeuge der ersten Szene zählt nicht'); })();
  (() => { const T = welt(); schritte(T, 1); for (let i = 0; i < 499; i++) T.P.meldungen.push({ t: 0, quelle: 'test', tat: 'alt' + i, art: 'bedrohung', nr: null, einheit: null, beschreibung: false }); schritte(T, 1);
    const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 1); const s = sp(T), u = streifen(T, s.x, s.y); vermummt(T); bis_gemeldet(T, u); schritte(T, 2); if (!T.E.akte) f.push('volle Liste der Meldungen (499, Polizei I kürzt ab 501): kein Hinweis (' + T.P.meldungen.length + ')'); })();   // die Sturmhaube (Inventar) bringt die 500., das Verhalten die 501. Meldung
  // Nachlauf (Gegenprobe „Hinweis in der Fahndung“ blieb grün): läuft schon eine Fahndung, macht ein Hinweis keine Akte (kein ermittlung_start)
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 1); const s = sp(T); streifen(T, s.x, s.y); T.W.ereignisse.melde('bedrohung', { x: s.x, y: s.y, reichweite: 0, dauer: 60, von: 'spieler', daten: {} }); schritte(T, 3);
    if (!T.P.fahndung.stufe) { f.push('Hinweis in der Fahndung: Fall leer'); return; } const e0 = T.ev.length; meldung(T, SOLL.art, s.x, s.y, T.W.uhr.t, 4905, 'zeuge'); schritte(T, 3); if (evs(T, 'ermittlung_start', e0).length || T.E.z.ermittlungen) f.push('Hinweis in der Fahndung macht eine Akte'); })();
  // ohne Zeugen und ohne Streife in Sicht: keine Akte (3 Spielstunden)
  (() => { const { T } = verdacht({ streife: false }); schritte(T, rd(SOLL.akte_s / 30)); if (T.E.akte || T.P.meldungen.length) f.push('Akte ohne Quelle: ' + T.P.meldungen.length + ' Meldungen'); })();
  // Verfall genau 3 Spielstunden nach dem letzten Hinweis (eine Runde vorher noch da); ein neuer Hinweis verlängert
  (() => { const { T } = verdacht(); schritte(T, 2); const A = T.E.akte; if (!A) { f.push('Verfall: Fall leer'); return; } T.I.setze_ab(); sp(T).x += 400;   // weg vom Ort: keine Kontrolle, kein neuer Hinweis
    T.W.uhr.t = A.ende - 1.5 * T.W.uhr.tempo / RD; schritte(T, 1); const noch = !!T.E.akte; schritte(T, 2); const E = evs(T, 'ermittlung_ende');
    if (!noch || T.E.akte || E.length !== 1 || E[0].daten.grund !== 'verfall') f.push('Verfall: eine Runde vorher ' + noch + ', danach ' + !!T.E.akte + ' ' + JSON.stringify(E.map(e => e.daten))); })();
  (() => { const { T } = verdacht(); T.I.setze_ab(); T.Q.kleidung = 'k6'; schritte(T, 2); const A = T.E.akte; if (!A) { f.push('Verlängern: Fall leer'); return; } const e1 = A.ende; T.W.uhr.t += 3600;
    meldung(T, SOLL.art, A.ort.x, A.ort.y, T.W.uhr.t, 4712, 'streife'); schritte(T, 2);
    const B = T.E.akte, hv = B ? B.hinweise.filter(h => h.art === 'verhalten').length : 0; if (!B || hv !== 2 || !(B.ende > e1 + 3000)) f.push('Verlängern: ' + JSON.stringify(B && [B.hinweise.length, B.ende - e1])); })();
  // eine Meldung anderer Art (Körperverletzung vor der Streife) macht keinen Hinweis
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 1); const s = sp(T); streifen(T, s.x, s.y); T.W.ereignisse.melde('bedrohung', { x: s.x, y: s.y, reichweite: 0, dauer: 60, von: 'spieler', daten: {} }); schritte(T, 4);
    if (!T.P.meldungen.length) f.push('andere Art: Fall leer'); if (T.E.akte) f.push('andere Art macht eine Akte'); })();
  pruef(PRUEF[1], f, 'gesehenes Verhalten → Akte mit Ort, Beschreibung (Kleidung, vermummt), 0 Punkte; ohne Quelle keine; Verfall genau 3 Spielstunden nach dem letzten Hinweis, neuer Hinweis verlängert; andere Art kein Hinweis');
})(); });

// ---------- E3 Streife ----------
versuch(2, () => { (() => {
  const f = [];
  // die nächste freie Streife fährt hin (Zustand ermittelt), schaut 60 s, fährt wieder Streife; höchstens eine
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 1); const s = sp(T), o = { x: s.x, y: s.y }; streifen(T, null);
    // zwei Streifen in 300 und 600 m; der Spieler sieht keine; die Tat sieht eine dritte direkt am Ort, die danach wegfährt
    const U = T.P.einheiten, z1 = T.P.punkt_bei(o.x + 300, o.y), z2 = T.P.punkt_bei(o.x + 600, o.y), z0 = T.P.punkt_bei(o.x, o.y); T.P.stelle(U[1], z1.r, z1.d); T.P.stelle(U[0], z2.r, z2.d); T.P.stelle(U[2], z0.r, z0.d);   // die nächste ist nicht die erste der Liste (Nachlauf)
    vermummt(T); bis_gemeldet(T, U[2]); T.I.setze_ab(); T.Q.kleidung = 'k7'; s.x += 300;   // gemeldet; danach passt er nicht mehr auf die Beschreibung und ist weg vom Ort
    schritte(T, 3); if (!T.E.akte) { f.push('Streife: Fall leer (keine Akte)'); return; }
    const im = T.P.einheiten.filter(u => u.zustand === 'ermittelt'); if (im.length !== 1) f.push(im.length + ' Streifen ermitteln statt 1'); const u = im[0]; if (!u) return;
    if (u !== U[2]) f.push('nicht die nächste Streife: ' + u.id);
    let k = 0; while (T.E.streife && T.E.streife.phase === 'hin' && k < rd(120)) { schritte(T, 1); k++; } const q = lage(T, u); if (!T.E.streife || T.E.streife.phase !== 'schaut' || Math.hypot(q.x - o.x, q.y - o.y) > 15) f.push('Ankunft: ' + JSON.stringify(T.E.streife) + ' ' + (q && Math.hypot(q.x - o.x, q.y - o.y)));
    schritte(T, rd(SOLL.schauen_s) - 2); const noch = u.zustand === 'ermittelt'; schritte(T, 3); if (!noch || u.zustand !== 'streife' || T.E.streife) f.push('nach 60 s schauen: ' + noch + ' ' + u.zustand); })();
  // neuer Ort ab 30,1 m schickt die Streife neu hin, bis 30 m nicht
  for (const [d, neu] of [[SOLL.neu_m, false], [SOLL.neu_m + 0.1, true]]) (() => { const { T } = verdacht(); schritte(T, 2); const A = T.E.akte, St = T.E.streife; if (!A || !St) { f.push('neuer Ort ' + d + ': Fall leer'); return; } const o0 = { x: A.ort.x, y: A.ort.y };
    T.E.hinweis({ x: o0.x + d, y: o0.y, t: T.W.uhr.t, beschreibung: A.beschreibung }); const A2 = T.E.akte; const moved = Math.hypot(A2.ort.x - o0.x, A2.ort.y - o0.y) > 1e-6;
    if (moved !== neu) f.push('neuer Ort ' + d + ' m: Ort ' + (moved ? 'neu' : 'alt')); if (T.P.einheiten.filter(u => u.zustand === 'ermittelt').length !== 1) f.push('neuer Ort: mehr als eine Streife'); })();
  // Fassung 2 (v14): ist der Ort abgesucht (Streife wieder frei), schickt ein neuer Hinweis am selben Ort wieder eine; ohne neuen Hinweis keine
  (() => { const { T } = verdacht(); T.I.setze_ab(); T.Q.kleidung = 'k6'; sp(T).x += 300; let k = 0; schritte(T, 2); while (T.E.streife && k < rd(200)) { schritte(T, 1); k++; } const A = T.E.akte; if (!A || T.E.streife) { f.push('abgesucht: Fall leer'); return; }
    schritte(T, rd(10)); if (T.P.einheiten.some(u => u.zustand === 'ermittelt')) f.push('abgesucht: ohne neuen Hinweis wieder eine Streife');
    meldung(T, SOLL.art, A.ort.x, A.ort.y, T.W.uhr.t, 4901, 'zeuge'); schritte(T, 2); if (T.P.einheiten.filter(u => u.zustand === 'ermittelt').length !== 1) f.push('abgesucht: neuer Hinweis am selben Ort schickt keine Streife'); })();
  // v5: alle Streifen belegt – nach 5 s ist eine frei: sie fährt hin; v11: eine freigegebene Streife hat keinen Weg und kein Ziel mehr
  (() => { const { T } = verdacht(); for (const u of T.P.einheiten) u.zustand = 'halt'; T.I.setze_ab(); T.Q.kleidung = 'k6'; schritte(T, rd(3)); if (!T.E.akte || T.E.streife) { f.push('alle belegt: Fall leer'); return; }
    T.P.einheiten[1].zustand = 'streife'; schritte(T, rd(SOLL.suche_s) + 3); const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'); if (!u) { f.push('alle belegt: nach 5 s keine Streife'); return; }
    let k = 0; while (T.E.streife && k < rd(300)) { schritte(T, 1); k++; } if (T.E.streife || u.zustand !== 'streife' || u.weg.length || (u.zr !== null && u.zr !== undefined)) f.push('frei: ' + JSON.stringify([u.zustand, u.weg.length, u.zr])); })();
  // Nachlauf F3 (Gegenprobe „v11 frei_geben löscht den Weg nicht“ blieb grün – oben ist der Weg beim Schauen schon leer): die Akte endet, während die Streife noch hinfährt – sie ist sofort frei, ohne Weg und Ziel
  (() => { const T = welt(); schritte(T, 1); streifen(T, null); meldung(T, SOLL.art, SOLL.meile.x, SOLL.meile.y, T.W.uhr.t, 4903, 'zeuge'); schritte(T, 3); const u = T.E.einheit();
    if (!T.E.akte || !u || !T.E.streife || T.E.streife.phase !== 'hin' || !u.weg.length) { f.push('frei im Hinfahren: Fall leer ' + JSON.stringify(T.E.streife && [T.E.streife.phase, u && u.weg.length])); return; }
    T.E.ende_akte('test'); if (u.zustand !== 'streife' || u.weg.length || (u.zr !== null && u.zr !== undefined) || u.ziel) f.push('frei im Hinfahren: ' + JSON.stringify([u.zustand, u.weg.length, u.zr, u.ziel])); })();
  // v7: neuer Ort (40 m), während sie schaut: sie fährt neu hin; v6: abgesucht, neuer Ort, keine frei, dann eine frei: sie fährt hin
  (() => { const { T } = verdacht(); T.I.setze_ab(); T.Q.kleidung = 'k6'; sp(T).x += 300; let k = 0; while (!(T.E.streife && T.E.streife.phase === 'schaut') && k < rd(200)) { schritte(T, 1); k++; } const A = T.E.akte; if (!A || !T.E.streife) { f.push('neuer Ort beim Schauen: Fall leer'); return; }
    meldung(T, SOLL.art, A.ort.x + 40, A.ort.y, T.W.uhr.t, 4903, 'zeuge'); schritte(T, 2); if (!T.E.streife || T.E.streife.phase !== 'hin') f.push('neuer Ort beim Schauen: Phase ' + (T.E.streife && T.E.streife.phase)); })();
  (() => { const { T } = verdacht(); T.I.setze_ab(); T.Q.kleidung = 'k6'; sp(T).x += 300; let k = 0; schritte(T, 2); while (T.E.streife && k < rd(300)) { schritte(T, 1); k++; } const A = T.E.akte; if (!A || T.E.streife) { f.push('abgesucht, neuer Ort: Fall leer'); return; }
    const z = T.P.einheiten.map(u => u.zustand); for (const u of T.P.einheiten) u.zustand = 'halt'; meldung(T, SOLL.art, A.ort.x + 40, A.ort.y, T.W.uhr.t, 4904, 'zeuge'); schritte(T, 2); T.P.einheiten.forEach((u, i) => { u.zustand = z[i]; });
    schritte(T, rd(8)); if (!T.P.einheiten.some(u => u.zustand === 'ermittelt')) f.push('abgesucht, neuer Ort, danach eine frei: keine Streife'); })();
  // Fassung 3 (Befund 16): kommt sie nicht an (fährt nie), schaut sie nach 180 s Hinfahren, wo sie ist (179,9 s noch hin)
  (() => { const { T } = verdacht(); T.I.setze_ab(); T.Q.kleidung = 'k6'; sp(T).x += 300; T.P.fahre = () => false; schritte(T, 1); let k = 0; while (!(T.E.streife && T.E.streife.phase === 'hin') && k < 5) { schritte(T, 1); k++; } if (!T.E.streife || T.E.streife.phase !== 'hin') { f.push('kommt nicht an: Fall leer'); return; }
    const t0 = T.E.echt; let n = 0; while (T.E.streife && T.E.streife.phase === 'hin' && n < rd(200)) { schritte(T, 1); n++; } const d = T.E.echt - t0;
    // Nachlauf: ein neuer Ort während des Hinfahrens gibt neue 180 s (100 s nach dem Start: noch 185 s danach unterwegs)
    (() => { const { T } = verdacht(); T.I.setze_ab(); T.Q.kleidung = 'k6'; sp(T).x += 300; T.P.fahre = () => false; schritte(T, 3); if (!T.E.streife || T.E.streife.phase !== 'hin') { f.push('neue Frist: Fall leer'); return; } schritte(T, rd(100)); const A = T.E.akte;
      meldung(T, SOLL.art, A.ort.x + 40, A.ort.y, T.W.uhr.t, 4906, 'zeuge'); schritte(T, rd(SOLL.hin_s - 100 + 5)); if (!T.E.streife || T.E.streife.phase !== 'hin') f.push('neuer Ort beim Hinfahren: keine neue Frist (' + (T.E.streife && T.E.streife.phase) + ')'); })();
    if (!T.E.streife || T.E.streife.phase !== 'schaut' || d > SOLL.hin_s + 1.5 / RD || d < SOLL.hin_s - 1 - 1.5 / RD) f.push('kommt nicht an: ' + JSON.stringify([T.E.streife && T.E.streife.phase, d])); })();
  // eine Fahndung gibt die Streife frei (Zustand streife), die Akte endet mit Grund fahndung
  (() => { const { T } = verdacht(); schritte(T, 2); if (!T.E.streife) { f.push('Fahndung: Fall leer'); return; } const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'); const s = sp(T);
    T.W.ereignisse.melde('ueberfall_laden', { x: s.x, y: s.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: {} }); schritte(T, 4); if (!T.P.fahndung.stufe) { f.push('Fahndung: Fall leer (keine Stufe)'); return; }
    if (T.E.akte || T.E.streife || (u && u.zustand === 'ermittelt')) f.push('Fahndung: Akte ' + !!T.E.akte + ', Streife ' + (u && u.zustand)); const E = evs(T, 'ermittlung_ende'); if (!E.length || E[E.length - 1].daten.grund !== 'fahndung') f.push('Fahndung: Grund ' + JSON.stringify(E.map(e => e.daten))); })();
  pruef(PRUEF[2], f, 'die nächste Streife fährt hin und schaut 60 s, danach Streife; nur eine; neuer Ort ab 30,1 m; abgesucht: nur mit neuem Hinweis wieder; Fahndung gibt sie frei');
})(); });

// ---------- E4 Kontrolle ----------
versuch(3, () => { (() => {
  const f = [];
  // erkannt → Kontrolle bis 8 m (Beamte laufen), 10 s; danach je nach Fund: nichts, Festnahme (Pistole, große Beute), Hinweis (Werkzeug)
  const ablauf = (name, an, soll, o = {}) => (() => { const { T } = verdacht(o); if (!o.vermummt) T.I.setze_ab(); if (an) an(T); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push(name + ': keine Kontrolle in 60 s (' + JSON.stringify(T.E.streife) + ')'); return null; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), d = T.E.abstand(u, sp(T).x, sp(T).y); if (!(d <= SOLL.kontrolle_m + 1e-9)) f.push(name + ': Kontrolle bei ' + d + ' m');
    const e0 = T.ev.length, z0 = T.Q.z.festnahmen; schritte(T, rd(SOLL.kontrolle_s) - 2); const noch = !!T.E.kontrolle; schritte(T, 4); const E = evs(T, 'kontrolle_ende', e0);
    if (!noch || T.E.kontrolle || E.length !== 1 || E[0].daten.ergebnis !== soll) f.push(name + ': nach 10 s ' + noch + ' ' + JSON.stringify(E.map(e => e.daten)) + ' statt ' + soll);
    if ((T.Q.z.festnahmen - z0 === 1) !== (soll === 'festnahme')) f.push(name + ': Festnahmen ' + (T.Q.z.festnahmen - z0)); MESS.push(name + ': Kontrolle nach ' + (k / RD).toFixed(1) + ' s'); return T; })();
  { const T = ablauf('ohne Fund', T => { T.I.getragen.length = 0; }, 'nichts');
    // Fassung 2 (v10, v9): danach ohne neuen Hinweis keine Streife mehr; ein neuer Hinweis bringt eine zweite Kontrolle
    if (T) { schritte(T, rd(30)); if (T.P.einheiten.some(u => u.zustand === 'ermittelt')) f.push('nach der Kontrolle ohne Hinweis wieder eine Streife');
      const A = T.E.akte; if (!A) f.push('nach der Kontrolle: Akte weg'); else { meldung(T, SOLL.art, A.ort.x, A.ort.y, T.W.uhr.t, 4902, 'zeuge'); let k = 0; while (T.E.z.kontrollen < 2 && k < rd(60)) { schritte(T, 1); k++; } if (T.E.z.kontrollen !== 2) f.push('neuer Hinweis nach der Kontrolle: ' + T.E.z.kontrollen + ' Kontrollen'); } } }
  ablauf('Pistole', T => { T.S.gib('pistole'); }, 'festnahme');
  ablauf('Ware', T => { T.Q.inventar.ware = 2; }, 'festnahme');
  ablauf('große Beute', T => { T.I.tasche = true; T.I.packe_beute('platzhalter', 1, 500000); }, 'festnahme');
  ablauf('kleine Beute', T => { T.I.packe_beute('platzhalter', 0.1, 499999); T.I.getragen = T.I.getragen.filter(x => x.d !== 'sturmhaube'); }, 'nichts');
  ablauf('Granate in der Tasche', T => { T.I.getragen = T.I.getragen.filter(x => x.d !== 'sturmhaube'); T.Wf.gib('granate'); }, 'festnahme');
  ablauf('Pfandflasche in der Tasche', T => { T.I.getragen = T.I.getragen.filter(x => x.d !== 'sturmhaube'); muss(T.Wf.gib(SOLL.flasche), 'Pfandflasche geben'); }, 'nichts');
  ablauf('Messer in der Tasche', T => { T.I.getragen = T.I.getragen.filter(x => x.d !== 'sturmhaube'); T.Q.inventar.waffen.push('messer'); }, 'hinweis');
  for (const d of ['sturmhaube', 'brecheisen', 'bolzenschneider', 'bohrmaschine']) ablauf('nur ' + d, T => { T.I.getragen = T.I.getragen.filter(x => x.d !== 'sturmhaube'); T.I.getragen.push({ d }); }, 'hinweis');
  { const T = ablauf('Werkzeug', T => { T.I.getragen.push({ d: 'brecheisen' }); }, 'hinweis'); if (T && T.E.akte && !T.E.akte.hinweise.some(h => h.art === 'fund')) f.push('Werkzeug: kein Hinweis „fund“ in der Akte'); if (T && T.E.akte && !T.E.akte.kontrolliert) f.push('Werkzeug: nicht als kontrolliert vermerkt');
    if (T && T.E.akte) { const F_ = T.E.akte.hinweise.find(h => h.art === 'fund'); if (F_ && !(T.E.akte.letzte < F_.t)) f.push('Werkzeug: der Fund verlängert die Akte'); } }
  // Fassung 2: verdächtiges Verhalten vor den Augen der Streife in der Kontrolle (Pistole in der Hand, vermummt vor dem Laden stehen) → Stufe 1, Ergebnis verdacht
  for (const [name, an] of [['Pistole in der Hand', T => { T.I.setze_ab(); T.S.gib('pistole'); }], ['vermummt bleibt', T => {}]]) (() => { const { T } = verdacht(); an(T); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; }
    if (!T.E.kontrolle) { f.push('Verdacht ' + name + ': Fall leer'); return; } const e0 = T.ev.length; if (name === 'Pistole in der Hand') T.S.waehle('pistole'); schritte(T, rd(SOLL.laden_s) + 3); const E = evs(T, 'kontrolle_ende', e0);
    if (!evs(T, 'fahndung_stufe', e0).length || E.length !== 1 || E[0].daten.ergebnis !== 'verdacht') f.push('Verdacht ' + name + ': Stufe ' + T.P.fahndung.stufe + ' ' + JSON.stringify(E.map(e => e.daten))); })();
  // Fassung 3 (Befund 13): vermummt in die Kontrolle – setzt er die Sturmhaube in 2 s ab, nichts (Hinweis); (Befund 8) ohne Sicht der Streife kein Verdacht
  (() => { const { T } = verdacht(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('Sturmhaube ab in der Kontrolle: Fall leer'); return; } const e0 = T.ev.length; schritte(T, rd(2)); T.I.setze_ab(); schritte(T, rd(SOLL.kontrolle_s));
    if (T.E.z.verdacht || evs(T, 'fahndung_stufe', e0).length) f.push('Sturmhaube in 2 s ab: trotzdem Verdacht/Stufe 1 (' + T.E.z.verdacht + ')'); })();   // Ereignisse statt Stufe: Polizei II nimmt ihn in 3 s fest, dann ist die Stufe wieder 0
  (() => { const { T } = verdacht(); T.I.setze_ab(); T.S.gib('pistole'); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('Verdacht ohne Sicht: Fall leer'); return; }
    const sieht = T.Q.sieht.bind(T.Q); T.Q.sieht = () => null; T.S.waehle('pistole'); schritte(T, 3); T.Q.sieht = sieht; if (T.P.fahndung.stufe) f.push('Verdacht ohne Sicht der Streife: Stufe ' + T.P.fahndung.stufe); })();
  // v4: in der Kontrolle in einen stehenden Bus steigen (Fahrgast): entzogen, Stufe 1
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('Bus: Fall leer'); return; } T.fahrgast.fahrt = { linie: 'test' }; schritte(T, 3); T.fahrgast.fahrt = null;
    if (T.P.fahndung.stufe !== 1) f.push('in der Kontrolle in den Bus: Stufe ' + T.P.fahndung.stufe); })();
  // v10: gesehen mit Waffe, ohne Sturmhaube; danach umgezogen und vermummt – nicht erkannt; v12: Tod in der Kontrolle – Ende „abgebrochen“
  (() => { const T = welt(); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 30); const s = sp(T), u = streifen(T, s.x, s.y); T.S.gib('pistole'); T.S.waehle('pistole'); schritte(T, 1); T.K.waehle('faust'); T.Q.kleidung = 'k9'; vermummt(T);
    schritte(T, rd(20)); if (!T.E.akte) { f.push('Waffe, dann vermummt: Fall leer'); return; } if (T.E.akte.beschreibung && T.E.akte.beschreibung.vermummt) f.push('Waffe ohne Sturmhaube: Beschreibung vermummt'); if (T.E.z.kontrollen) f.push('Waffe ohne Sturmhaube gesehen, dann umgezogen und vermummt: erkannt'); void u; })();
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('Tod in der Kontrolle: Fall leer'); return; } const e0 = T.ev.length; T.L.schaden(999, 'schlag', {}); schritte(T, 3);
    const E = evs(T, 'kontrolle_ende', e0); if (E.length !== 1 || E[0].daten.ergebnis !== 'abgebrochen') f.push('Tod in der Kontrolle: ' + JSON.stringify(E.map(e => e.daten))); })();
  // Fassung 2 (v4): drinnen vor der Kontrolle – keine Kontrolle; in der Kontrolle hineingehen – entzogen (Stufe 1)
  (() => { const { T } = verdacht(); T.Q.drin = { art: 'unterschlupf', id: 'S1', x: sp(T).x, y: sp(T).y, verbrannt: false }; schritte(T, rd(30)); if (T.E.z.kontrollen || T.E.z.erkannt) f.push('drinnen: erkannt ' + T.E.z.erkannt + ', Kontrollen ' + T.E.z.kontrollen); })();
  // Nachlauf (Gegenprobe „drinnen vor der Kontrolle weiter“ blieb grün): erkannt, dann 20 m weg und hinein (Unterschlupf) – sie verliert ihn sofort, keine Kontrolle
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!(T.E.streife && T.E.streife.phase === 'zu') && k < rd(20)) { schritte(T, 1); k++; } if (!T.E.streife || T.E.streife.phase !== 'zu' || T.E.kontrolle) { f.push('erkannt, dann hinein: Fall leer'); return; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T); let ok = false; for (let w = 0; w < 64 && !ok; w++) { const a = w * Math.PI / 32, x = q.x + 20 * Math.cos(a), y = q.y + 20 * Math.sin(a); if (T.N.frei(q.x, q.y, x, y) && T.N.frei(x, y, q.x, q.y)) { s.x = x; s.y = y; ok = true; } }
    if (!ok) { f.push('erkannt, dann hinein: Fall leer (Ort)'); return; } T.Q.drin = { art: 'unterschlupf', id: 'S1', x: s.x, y: s.y, verbrannt: false }; schritte(T, 2); const ph = T.E.streife && T.E.streife.phase; schritte(T, rd(15));
    if (T.E.z.kontrollen || ph !== 'schaut') f.push('erkannt, dann hinein: Phase ' + ph + ', Kontrollen ' + T.E.z.kontrollen); })();
  // Nachlauf (Gegenprobe „Kontrolle im fahrenden Auto“ blieb grün): vermummt im fahrenden Auto (5 m/s) – erkannt vielleicht, aber keine Kontrolle und keine Stufe
  (() => { const { T } = verdacht(); T.auto = { id: 'A1', farbe: 0, v: 5 }; schritte(T, rd(10)); T.auto = null; if (T.E.z.kontrollen || T.P.fahndung.stufe) f.push('fahrendes Auto: ' + T.E.z.kontrollen + ' Kontrollen, Stufe ' + T.P.fahndung.stufe); })();
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('hineingehen: Fall leer'); return; }
    T.Q.drin = { art: 'unterschlupf', id: 'S1', x: sp(T).x, y: sp(T).y, verbrannt: false }; schritte(T, 3); if (T.P.fahndung.stufe !== 1) f.push('in der Kontrolle hineingehen: Stufe ' + T.P.fahndung.stufe); })();
  // Fassung 2 (Befund 3.2): kommt die Streife nicht heran (kein Weg, zu weit zum Laufen), schaut sie nach 60 s im Anfahren (59,9 noch) und gibt auf
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!(T.E.streife && T.E.streife.phase === 'zu') && k < rd(20)) { schritte(T, 1); k++; } if (!T.E.streife || T.E.streife.phase !== 'zu') { f.push('nicht heran: Fall leer'); return; } const t_zu = T.E.echt;
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T); let ok = false; for (let w = 0; w < 64 && !ok; w++) { const a = w * Math.PI / 32, x = q.x + 39 * Math.cos(a), y = q.y + 39 * Math.sin(a); if (T.N.frei(q.x, q.y, x, y) && T.N.frei(x, y, q.x, q.y)) { s.x = x; s.y = y; ok = true; } }
    if (!ok) { f.push('nicht heran: Fall leer (Ort)'); return; } T.P.plane = () => null; const t0 = t_zu + SOLL.zu_s; let n = 0; /* Soll aus der eigenen Tabelle (F66): erkannt + 60 s */ while (T.E.streife && T.E.streife.phase === 'zu' && n < rd(70)) { schritte(T, 1); n++; }
    if (!T.E.streife || T.E.streife.phase !== 'schaut' || Math.abs(T.E.echt - t0) > 1.5 / RD || T.E.z.kontrollen) f.push('nicht heran: ' + JSON.stringify(T.E.streife && [T.E.streife.phase, T.E.echt - t0]) + ' Kontrollen ' + T.E.z.kontrollen); })();
  // Nachlauf (Gegenprobe „Kontrolle 7 m“ blieb grün): erkannt bei 20 m – die Beamten laufen heran, die Kontrolle beginnt genau bei 8 m (zwischen 7,85 und 8,0 m)
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!(T.E.streife && T.E.streife.phase === 'zu') && k < rd(20)) { schritte(T, 1); k++; } if (!T.E.streife || T.E.streife.phase !== 'zu' || T.E.kontrolle) { f.push('8 m genau: Fall leer'); return; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T); let ok = false; for (let w = 0; w < 64 && !ok; w++) { const a = w * Math.PI / 32, x = q.x + 20 * Math.cos(a), y = q.y + 20 * Math.sin(a); if (T.N.frei(q.x, q.y, x, y) && T.N.frei(x, y, q.x, q.y)) { s.x = x; s.y = y; ok = true; } }
    if (!ok) { f.push('8 m genau: Fall leer (Ort)'); return; } let d = null, n = 0; while (!T.E.kontrolle && n < rd(20)) { schritte(T, 1); n++; } if (T.E.kontrolle) d = T.E.abstand(u, s.x, s.y);
    if (d === null || d > SOLL.kontrolle_m + 1e-9 || d < SOLL.kontrolle_m - SOLL.fuss_v / RD - 0.05) f.push('Kontrolle beginnt bei ' + d + ' m statt bei 8 m'); })();
  // Nachlauf F3 (Gegenprobe „nie verloren“ blieb grün): erkannt, dann 39 m vom Wagen (zu weit zum Laufen), kein Weg und keine Sicht – nach 10 s ohne Sicht schaut sie sich um (nicht erst nach 60 s)
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!(T.E.streife && T.E.streife.phase === 'zu') && k < rd(20)) { schritte(T, 1); k++; } if (!T.E.streife || T.E.streife.phase !== 'zu' || T.E.kontrolle) { f.push('verloren: Fall leer'); return; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T); s.x = q.x + 39; s.y = q.y; T.P.plane = () => null; T.Q.sieht = () => null; const t0 = T.E.streife.sah; let n = 0;
    while (T.E.streife && T.E.streife.phase === 'zu' && n < rd(70)) { schritte(T, 1); n++; } const dt = T.E.echt - t0;
    if (!T.E.streife || T.E.streife.phase !== 'schaut' || dt < SOLL.verlieren_s - 1e-6 || dt > SOLL.verlieren_s + 1.5 / RD || T.E.z.kontrollen) f.push('ohne Sicht verloren nach ' + dt.toFixed(2) + ' s statt ' + SOLL.verlieren_s + ' s (' + JSON.stringify(T.E.streife && T.E.streife.phase) + ')'); })();
  // Nachlauf F3 (Gegenprobe „Beamte laufen ohne Grenze“ blieb grün): erkannt, dann 20 m vom Wagen im langsam fahrenden Auto (2 m/s: keine Kontrolle) – die Beamten laufen höchstens 30 m;
  // hält er an, beginnt die Kontrolle; danach 30 + 15,1 m vom Wagen ist entzogen
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!(T.E.streife && T.E.streife.phase === 'zu') && k < rd(20)) { schritte(T, 1); k++; } if (!T.E.streife || T.E.streife.phase !== 'zu' || T.E.kontrolle) { f.push('Grenze der Beamten: Fall leer'); return; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T); let ok = false; for (let w = 0; w < 64 && !ok; w++) { const a = w * Math.PI / 32, x = q.x + 20 * Math.cos(a), y = q.y + 20 * Math.sin(a); if (T.N.frei(q.x, q.y, x, y) && T.N.frei(x, y, q.x, q.y)) { s.x = x; s.y = y; ok = true; } }
    if (!ok) { f.push('Grenze der Beamten: Fall leer (Ort)'); return; } T.auto = { id: 'A1', farbe: 0, v: 2 }; schritte(T, rd(15)); if (T.E.kontrolle || !T.E.streife || T.E.streife.phase !== 'zu') { f.push('Grenze der Beamten: im fahrenden Auto ' + JSON.stringify(T.E.streife && T.E.streife.phase) + ', Kontrolle ' + !!T.E.kontrolle); return; }
    T.auto.v = 0; schritte(T, 2); if (!T.E.kontrolle) { f.push('Grenze der Beamten: angehalten, keine Kontrolle'); return; } T.auto = null; const e0 = T.ev.length; s.x = q.x + SOLL.fuss_max + SOLL.weg_m + 0.1; s.y = q.y; schritte(T, 3);
    const E = evs(T, 'kontrolle_ende', e0); if (E.length !== 1 || E[0].daten.ergebnis !== 'entzogen') f.push('Grenze der Beamten: 45,1 m vom Wagen ' + JSON.stringify(E.map(e => e.daten)) + ' statt entzogen'); })();
  // Nachlauf F3 (Gegenprobe „Beamte laufen in der Kontrolle“ blieb grün): in der Kontrolle bleiben die Beamten stehen – nach 5 s ist 15,1 m von ihnen noch entzogen
  (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('Beamte stehen: Fall leer'); return; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T), fu = T.E.streife.fuss || 0; schritte(T, rd(5)); if (!T.E.kontrolle) { f.push('Beamte stehen: Kontrolle nach 5 s zu Ende'); return; }
    const e0 = T.ev.length; s.x = q.x + fu + SOLL.weg_m + 0.1; s.y = q.y; schritte(T, 3); const E = evs(T, 'kontrolle_ende', e0);
    if (E.length !== 1 || E[0].daten.ergebnis !== 'entzogen') f.push('Beamte stehen: nach 5 s 15,1 m weg ' + JSON.stringify(E.map(e => e.daten)) + ' statt entzogen'); })();
  // erkannt über Kleidung, über vermummt (Kleidung gewechselt), nicht: Kleidung gewechselt und Sturmhaube ab
  for (const [name, an, soll] of [['Kleidung gleich, Sturmhaube ab', T => T.I.setze_ab(), true], ['Kleidung neu, Sturmhaube auf', T => { T.Q.kleidung = 'k9'; }, true], ['Kleidung neu, Sturmhaube ab', T => { T.Q.kleidung = 'k9'; T.I.setze_ab(); }, false]]) (() => {
    const { T } = verdacht(); an(T); let k = 0; while (!T.E.kontrolle && k < rd(40)) { schritte(T, 1); k++; } if (!!T.E.kontrolle !== soll) f.push('erkannt ' + name + ': Kontrolle ' + !!T.E.kontrolle); })();
  // weglaufen aus der Kontrolle: 15,1 m → Tat kontrolle_entzogen, Stufe 1; 14,9 m → nichts
  for (const [d, soll] of [[SOLL.weg_m - 0.1, false], [SOLL.weg_m + 0.1, true]]) (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('weglaufen ' + d + ': Fall leer'); return; }
    const u = T.P.einheiten.find(x => x.zustand === 'ermittelt'), q = lage(T, u), s = sp(T), fu = T.E.streife.fuss || 0; let ok = false;
    for (let w = 0; w < 64 && !ok; w++) { const a = w * Math.PI / 32, x = q.x + (d + fu) * Math.cos(a), y = q.y + (d + fu) * Math.sin(a); if (Math.abs(T.E.abstand(u, x, y) - d) < 1e-6) { s.x = x; s.y = y; ok = true; } } if (!ok) { f.push('weglaufen: Fall leer (Abstand)'); return; }
    schritte(T, 3); const st = T.P.fahndung.stufe; if ((st === 1) !== soll) f.push('weglaufen ' + d + ' m: Stufe ' + st); if (soll && !T.P.taten.size) f.push('weglaufen: keine Tat');
    if (soll && ![...T.P.taten.values()].some(x => x.art === SOLL.entzogen)) f.push('weglaufen: Tat nicht ' + SOLL.entzogen);
    if (soll && T.P.fahndung.punkte !== 2) f.push('weglaufen: ' + T.P.fahndung.punkte + ' Punkte statt 2 (Schwere 1, von der Streife gesehen: doppelt)');
    if (soll && (!T.P.fahndung.beschreibung || T.P.fahndung.beschreibung.kleidung !== T.Q.kleidung)) f.push('weglaufen: Beschreibung ' + JSON.stringify(T.P.fahndung.beschreibung)); })();
  // vorher gehen: die Streife ist noch unterwegs, der Spieler zieht sich um und nimmt die Sturmhaube ab – nichts (keine Kontrolle, keine Punkte)
  (() => { const { T } = verdacht(); T.Q.kleidung = 'k8'; T.I.setze_ab(); schritte(T, rd(SOLL.schauen_s) + rd(20)); if (T.E.z.kontrollen || T.P.fahndung.punkte) f.push('vorher gegangen: ' + T.E.z.kontrollen + ' Kontrollen, ' + T.P.fahndung.punkte + ' Punkte'); })();
  // aus der Kontrolle wegfahren: Auto 1,1 m/s → Stufe 1; 0,9 m/s → nichts (wie steht_v in Polizei II)
  for (const [v, soll] of [[SOLL.steht_v - 0.1, false], [SOLL.steht_v + 0.1, true]]) (() => { const { T } = verdacht(); T.I.setze_ab(); let k = 0; while (!T.E.kontrolle && k < rd(60)) { schritte(T, 1); k++; } if (!T.E.kontrolle) { f.push('wegfahren ' + v + ': Fall leer'); return; }
    T.auto = { id: 'A1', farbe: 0, v }; schritte(T, 3); if ((T.P.fahndung.stufe === 1) !== soll) f.push('wegfahren ' + v + ' m/s: Stufe ' + T.P.fahndung.stufe); })();
  pruef(PRUEF[3], f, 'erkannt (Kleidung, vermummt) → Kontrolle bis 8 m, 10 s; ohne Fund nichts, Pistole, Ware, große Beute: Festnahme, kleine Beute nichts, Werkzeug: Hinweis; umgezogen und ohne Sturmhaube nicht erkannt; 15,1 m weg: Stufe 1, 14,9 m nicht; wegfahren 1,1 m/s Stufe 1, 0,9 nicht; vorher gehen: nichts; Fassung 2: Messer und je Werkzeug Hinweis, Verdacht in der Kontrolle Stufe 1, drinnen keine Kontrolle, hineingehen entzogen, nach der Kontrolle nur mit neuem Hinweis wieder');
})(); });

// ---------- E5 Gleichlauf, Zustand, Langlauf ----------
versuch(4, () => { (() => {
  const f = [];
  (() => { const X = welt({ saat: 5, leute: 1.2, dichte: 0.5 }), Y = welt({ saat: 5, leute: 1.2, dichte: 0.5, ohneE: true }); schritte(X, 1800); schritte(Y, 1800); let n = 0;
    for (const e of X.W.systeme) { if (e.name === 'ermittlung' || !e.s.zustand) continue; const y = Y.W.systeme.find(q => q.name === e.name); n++; if (!y || JSON.stringify(e.s.zustand()) !== JSON.stringify(y.s.zustand())) f.push('System ' + e.name + ' läuft mit Ermittlung anders'); }
    if (n < 8) f.push('Fall leer: ' + n + ' Systeme'); })();
  (() => { const lauf = () => { const { T } = verdacht(); schritte(T, rd(20)); return T.W.pruefsumme() + ':' + JSON.stringify(T.E.zustand()); }; if (lauf() !== lauf()) f.push('Prüfsumme zweimal verschieden'); })();
  (() => { const { T } = verdacht(); schritte(T, 3); const E = T.E; if (!E.akte || !E.streife) { f.push('Zustand: Fall leer'); return; } const z0 = JSON.stringify(E.zustand());
    for (const [name, an] of [['Ende der Akte', () => { E.akte.ende += 1; return () => E.akte.ende -= 1; }], ['letzter Hinweis', () => { E.akte.letzte += 1; return () => E.akte.letzte -= 1; }], ['Ort', () => { E.akte.ort.x += 1; return () => E.akte.ort.x -= 1; }],
      ['Hinweise', () => { E.akte.hinweise.push({}); return () => E.akte.hinweise.pop(); }], ['kontrolliert', () => { E.akte.kontrolliert = !E.akte.kontrolliert; return () => E.akte.kontrolliert = !E.akte.kontrolliert; }], ['besucht', () => { E.akte.besucht = !E.akte.besucht; return () => E.akte.besucht = !E.akte.besucht; }],
      ['Phase', () => { const v = E.streife.phase; E.streife.phase = 'x'; return () => E.streife.phase = v; }], ['Streife bis', () => { const v = E.streife.bis; E.streife.bis = (v || 0) + 1; return () => E.streife.bis = v; }], ['Beamte zu Fuß', () => { const v = E.streife.fuss; E.streife.fuss = (v || 0) + 1; return () => E.streife.fuss = v; }],
      ['Zähler', () => { E.z.hinweise++; return () => E.z.hinweise--; }], ['echte Zeit', () => { E.echt += 1; return () => E.echt -= 1; }], ['Takt', () => { E.takt_bis += 1; return () => E.takt_bis -= 1; }], ['Anfahren bis', () => { const v = E.streife.zu_bis; E.streife.zu_bis = (v || 0) + 1; return () => E.streife.zu_bis = v; }], ['Laden', () => { const v = E.vor_laden; E.vor_laden = 'Lx'; return () => E.vor_laden = v; }], ['Hinfahren bis', () => { const v = E.streife.hin_bis; E.streife.hin_bis = (v || 0) + 1; return () => E.streife.hin_bis = v; }], ['Melder einer Szene', () => { E.spur[0].von.add('x'); return () => E.spur[0].von.delete('x'); }], ['Ort einer Szene', () => { E.spur[0].x += 1; return () => E.spur[0].x -= 1; }]]) {
      // Nachlauf: jeder Eingriff stellt genau den alten Wert wieder her (vorher wurde aus null 0 – danach unterschied sich jeder Zustand von z0, und kein Feld fiel mehr auf)
      const zur = an(); if (JSON.stringify(E.zustand()) === z0) f.push('Zustand ohne ' + name); zur(); if (JSON.stringify(E.zustand()) !== z0) f.push('Zustand nach „' + name + '“ nicht wie vorher (Prüfung)'); }
    const fremd = T.P.einheiten.find(u => u.zustand === 'streife'); if (fremd) { fremd.zustand = 'ermittelt'; if (!E.pruefe().streife_ohne_ermittlung) f.push('Selbstprüfung sieht fremde Streife im Zustand ermittelt nicht'); fremd.zustand = 'streife'; } else f.push('Selbstprüfung: Fall leer (keine freie Streife)');
    E.akte.ende = T.W.uhr.t - 120; if (!E.pruefe().akte_abgelaufen) f.push('Selbstprüfung sieht abgelaufene Akte nicht');
    const K0 = E.kontrolle; E.kontrolle = { seit: E.echt - 20, bis: E.echt - 2 }; if (!E.pruefe().kontrolle_zu_lang) f.push('Selbstprüfung sieht zu lange Kontrolle nicht'); E.kontrolle = K0; })();
  // Tod und Festnahme beenden die Akte
  for (const [name, an] of [['Tod', T => T.L.schaden(999, 'schlag', {})], ['Festnahme', T => T.Q.festnahme()]]) (() => { const { T } = verdacht(); schritte(T, 2); if (!T.E.akte) { f.push(name + ': Fall leer'); return; } an(T); schritte(T, 3);
    if (T.E.akte || T.P.einheiten.some(u => u.zustand === 'ermittelt')) f.push(name + ': Akte bleibt ' + !!T.E.akte); })();
  // Nachlauf F3 (Gegenprobe „Krankenhaus und Gewahrsam beenden nicht“ blieb grün): tot oder festgenommen, bevor die Meldung bei der Ermittlung ist – die Akte, die danach aufgeht, schließt sofort
  for (const [name, an] of [['Krankenhaus', T => T.L.schaden(999, 'schlag', {})], ['Gewahrsam', T => T.Q.festnahme()]]) (() => { const { T } = verdacht(); const n0 = T.E.z.ermittlungen; an(T); schritte(T, 6);
    if (T.E.z.ermittlungen === n0) { f.push(name + ' vor der Meldung: Fall leer (keine Akte aufgegangen)'); return; } if (T.E.akte) f.push(name + ' vor der Meldung: Akte bleibt offen'); })();
  // Langlauf: 10 echte Minuten, Spieler vermummt an der Meile mit Leuten (Zeugen melden zu Fuß), Selbstprüfungen, jede Streife kommt wieder frei
  (() => { const T = welt({ saat: 9, leute: 3, dichte: 1.5, stunde: 14 }); schritte(T, 1); const H = laden(T, 'kiosk'); uhr(T, H); vor(T, H, 2); vermummt(T); let fehler = 0, mx = 0;
    for (let s = 0; s < 600; s++) { schritte(T, 30); mx = Math.max(mx, T.P.einheiten.filter(u => u.zustand === 'ermittelt').length); if (s % 20 === 0) for (const [k, v] of [...Object.entries(T.E.pruefe()), ...Object.entries(T.Q.pruefe())]) if (v) { fehler++; if (f.length < 6) f.push('Sekunde ' + s + ': ' + k + ' = ' + v); } }
    const z = T.E.z; MESS.push('Langlauf 10 echte Minuten vermummt am Kiosk: ' + z.verhalten + ' Meldungen des Verhaltens, ' + z.hinweise + ' Hinweise, ' + z.ermittlungen + ' Ermittlungen, ' + z.kontrollen + ' Kontrollen, ' + z.festnahmen + ' Festnahmen; Stufe ' + T.P.fahndung.stufe);
    if (!z.verhalten) f.push('Langlauf: Fall leer'); if (mx > 1) f.push(mx + ' Streifen zugleich'); if (fehler) f.push(fehler + ' Fehler der Selbstprüfungen'); })();
  (() => { let n = 0; for (const d of SOLL.unberuehrt) { n++; let alt = null; try { alt = cp.execSync('git show ' + SOLL.alt + ':' + d, { cwd: ROOT, maxBuffer: 1 << 28 }); } catch (e) { f.push(d + ': nicht im Stand ' + SOLL.alt); continue; } const ohneB = x => x.toString().replace(/\n[^\n]*AUSBAU-C Anfang[\s\S]*?AUSBAU-C Ende[^\n]*/g, '');
    if (['src/k3/npc.js', 'src/k3/polizei.js', 'src/k3/polizei2.js'].includes(d) ? ohneB(fs.readFileSync(path.join(ROOT, d))) !== ohneB(alt) : !fs.readFileSync(path.join(ROOT, d)).equals(alt)) f.push(d + ': geändert'); } MESS.push(n + ' Dateien unverändert'); })();
  require('./k3-stand-gesamt.cjs').filtere(f, ROOT);   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): Kerne byte-gleich mit dem Gesamtstand (test/k3-stand-gesamt.json) gelten als unberührt
  pruef(PRUEF[4], f, 'alle Systeme ohne Ermittlung gleich, solange nichts gemeldet wird; Prüfsumme zweimal gleich; jedes Feld im Zustand; Selbstprüfung; Tod und Festnahme beenden; Langlauf 10 echte Minuten; Kerne unverändert außerhalb der Blöcke');
})(); });

// ---------- Ergebnis und Gegenproben ----------
const gruen = erg.filter(e => e.ok).length;
if (MESS.length) log('Gemessen: ' + MESS.join(' · '));
if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen');
if (!MUT && !arg('--kern') && gruen < PRUEF.length && !fs.existsSync(KERN)) fs.writeFileSync(path.join(ROOT, 'art/karte3/ermittlung-ausgangswert.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\nERGEBNIS: ' + gruen + ' von ' + PRUEF.length + '\n');
process.exit(gruen === PRUEF.length ? 0 : 1);
