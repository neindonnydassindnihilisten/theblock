// THE BLOCK – Prüfung Ü2b: die übrigen Sprungstellen über die Zeitsprung-Regel (Strang M; Auftrag 2026-12-10-1042-ue2b; Bauzettel docs/plan/bauzettel-zeitsprung-mh.md Abschnitt Ü2b).
// Vor dem Kern geschrieben (Regel 14, strang-lauf.md 7): Ausgangswert auf dem Stand vor Ü2b in art/karte3/ue2/zeitsprung-b-ausgangswert.txt.
// Aufruf: node --max-old-space-size=6000 test/k3-zeitsprung-b.cjs [--aus <datei>]
//   ZB_ERSATZ=name=datei[,name=datei] lädt statt src/k3/<name>.js eine verfälschte Fassung (Gegenproben).
// ZB0 Regel mit „danach“: springe(s, dann) ruft dann genau einmal bei Uhr = bis, vor dem Schritt der Systeme
// ZB1 Bauen-Arbeit geht genau einmal über W.springe; Uhr +2 h (+ eine Runde); Stufe wird fertig, bau_fertig kommt an
// ZB2 Taxi vorspulen geht genau einmal über W.springe; Fahrt endet, Figur am Ziel, Fahrpreis bezahlt
// ZB3 Bus vorspulen und ZB4 Bahn vorspulen gehen genau einmal über W.springe; Fahrt endet am Ziel
// ZB5 Wirtschaft: ein Sprung als allererster Schritt rechnet die Zeit nach (gleich dem Minutenweg, Toleranz wie ZS6)
// Das Soll kommt aus dem Bauzettel (Sprungstellen-Liste vom 10.12., 09:2x) und der Rechnung Minute für Minute – nie aus dem geprüften Kern (LM14).
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const PRUEF = ['ZB0', 'ZB1', 'ZB2', 'ZB3', 'ZB4', 'ZB5'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 400)); } };
const J = x => JSON.stringify(x);
const H = 3600, SOLL = { arbeit_s: 2 * H, vergleich_s: 2 * H, summe_rel: 0.001, laden_rel: 0.02, ware_abs: 5, ware_rel: 0.02 };

// Gegenproben: verfälschte Kerne vor dem Laden in den Cache legen
for (const p of (process.env.ZB_ERSATZ || '').split(',').filter(Boolean)) {
  const [n, d] = p.split('='), m = require.resolve(path.join(ROOT, 'src/k3', n + '.js'));
  delete require.cache[m]; const ex = require(path.resolve(d)); require.cache[m] = { id: m, filename: m, loaded: true, exports: ex };
}

// Welt und Fälle aus test/k3-aktionen.cjs (dieselbe Gesamtwelt, dieselben Vorbereitungen für Taxi, Bus, Bahn – nicht neu erfunden)
const SRC = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen.cjs'), 'utf8');
const teil1 = SRC.slice(SRC.indexOf('const lade = n =>'), SRC.indexOf('// ---------- Soll-Liste'));
const teil2 = SRC.slice(SRC.indexOf('const ort = (w, art, f)'), SRC.indexOf('// Polizei'));
const AKT = new Function('require', 'path', 'fs', 'os', 'ROOT', 'DIR', 'MUT', 'log',
  'let M, GS, GC, AK3;\n' + teil1.replace('let M, GS, GC, AK3;', '') + '\n' +
  // Kerne der Pakete K1–K3 dazu (gesamt_c.js hängt sie an, wenn sie da sind – wie nodeWelt in test/k3-aktionen-welt.cjs)
  "M.BA = lade('basis'); M.GH = lade('growhaus'); M.BAU = lade('bauen');\n" + teil2 + '\nreturn { welt, FALL, tue, setz, geld };')(require, path, fs, os, ROOT, path.join(ROOT, 'src/k3'), true, () => {});
const springt = W => typeof W.springe === 'function';
// zaehle(W, nach): zählt die Sprünge; nach(bis) läuft, sobald springe zurückkehrt (zweiter Prüfer Ü2b, Befunde 2/3: Ankunft muss da schon geschehen sein)
const zaehle = (W, nach) => { let n = 0; const f = () => n; f.args = []; f.nach = []; if (!springt(W)) return f; const s0 = W.springe; W.springe = function () { n++; f.args.push([...arguments]); const r = s0.apply(this, arguments); if (nach) f.nach.push(nach(r)); return r; }; return f; };

// ---------- ZB0 Regel mit „danach“ ----------
versuch('ZB0', () => {
  const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), W = new K3.Welt({ saat: 3 });
  if (!springt(W)) { ok('ZB0', false, 'keine Regel springe'); return; }
  const spur = []; W.melde_an('probe', 'folgen', { schritt(dt, w) { spur.push(['schritt', w.uhr.t]); }, springe(von, bis) { spur.push(['springe', von, bis]); } });
  const t0 = W.uhr.t; W.springe(H, w => spur.push(['dann', w.uhr.t, !!w.springt]));
  const d = spur.filter(x => x[0] === 'dann');
  ok('ZB0', d.length === 1, 'dann nicht genau einmal: ' + J(spur));
  ok('ZB0', d.length && d[0][1] === t0 + H && d[0][2], 'dann nicht bei Uhr = bis im Sprung: ' + J(d));
  ok('ZB0', J(spur.map(x => x[0])) === J(['springe', 'dann', 'schritt']), 'Reihenfolge nicht springe → dann → schritt: ' + J(spur.map(x => x[0])));
  const n0 = spur.length, t1 = W.uhr.t; W.springe(H, null, { schritt: false });
  ok('ZB0', W.uhr.t === t1 + H && J(spur.slice(n0).map(x => x[0])) === J(['springe']) && !W.springt, 'springe ohne Schritt: Uhr +' + (W.uhr.t - t1) + ', Spur ' + J(spur.slice(n0)));
  // Fehlerwege (Befund 5): wirft ein System oder dann, geht die Ausnahme hinaus, die Welt steht nicht mehr im Sprung, dann läuft höchstens einmal, kein Schritt
  const W2 = new K3.Welt({ saat: 4 }); let dn = 0, sch = 0, aus = null; W2.melde_an('wirft', 'folgen', { schritt() { sch++; }, springe() { throw new Error('probe'); } });
  try { W2.springe(H, () => dn++); } catch (e) { aus = e.message; }
  ok('ZB0', aus === 'probe' && !W2.springt && dn === 0 && sch === 0, 'Ausnahme im System: ' + J({ aus, springt: W2.springt, dann: dn, schritt: sch }));
  const W3 = new K3.Welt({ saat: 4 }); let s3 = 0, a3 = null, d3 = 0; W3.melde_an('p', 'folgen', { schritt() { s3++; } });
  try { W3.springe(H, () => { d3++; throw new Error('dann'); }); } catch (e) { a3 = e.message; }
  ok('ZB0', a3 === 'dann' && !W3.springt && d3 === 1 && s3 === 0, 'Ausnahme in dann: ' + J({ a3, springt: W3.springt, dann: d3, schritt: s3 }));
  log('ZB0: ' + J(spur) + ' · Fehlerwege ' + J({ aus, dn, sch, a3, d3, s3 }));
});

// ---------- ZB1 Bauen-Arbeit ----------
versuch('ZB1', () => {
  const w = AKT.welt({ start: 11 * H }), T = w.T, W = T.W;
  if (!T.Bau) { ok('ZB1', false, 'kein Bau-Kern in der Welt'); return; }
  const b = T.Bau.daten.find(q => q.erlaubt && q.erlaubt.length), teil = b.erlaubt[0];
  T.Bau.material = 999; T.Bau.schmier_bis = Infinity;               // Testaufbau: Material auf dem Hof, Amt aus dem Weg (Felder des Kerns, wie test/k3-bauen.cjs)
  W.spieler.x = b.x; W.spieler.y = b.y; delete W.spieler.h;
  const r0 = T.Bau.beginne(b.id, teil); if (!r0.ok) { ok('ZB1', false, 'beginne: ' + J(r0)); return; }
  const fertig = []; W.ereignisse.hoere(e => fertig.push(e.art), ['bau_fertig']);
  const seen = []; W.melde_an('probe_zb1', 'folgen', { schritt() { seen.push(!T.Bau.S[b.id].baustelle); } });   // letztes System: sieht den Stand im Schritt des Sprungs
  const n = zaehle(W, () => ({ fertig: !T.Bau.S[b.id].baustelle, gesehen: seen[seen.length - 1] })); let k = 0, r, t0 = W.uhr.t, uhr_ok = true;
  while (T.Bau.S[b.id].baustelle && k < 50) { const ta = W.uhr.t; r = T.Bau.arbeite(b.id); k++; if (!r.ok) break; if (W.uhr.t - ta < SOLL.arbeit_s || W.uhr.t - ta > SOLL.arbeit_s + 1) uhr_ok = false; }
  for (let i = 0; i < 61; i++) W.schritt();                           // Ausgang des Kerns: Meldungen nach einem Sprung in der nächsten Spielminute
  ok('ZB1', r && r.ok, 'arbeite: ' + J(r));
  ok('ZB1', n() === k && k > 0, 'Arbeit ging nicht je Mal genau einmal über W.springe: ' + n() + ' Sprünge bei ' + k + ' Arbeiten');
  ok('ZB1', uhr_ok, 'Uhr je Arbeit nicht +2 h (+ eine Runde)');
  const letzt = n.nach[n.nach.length - 1];
  ok('ZB1', letzt && letzt.fertig && letzt.gesehen === true, 'Stufe nicht im Sprung vor dem Schritt fertig (wie vorher): ' + J(letzt));
  ok('ZB1', r && r.fertig === true && r.bis - r.von >= SOLL.arbeit_s && r.bis - r.von <= SOLL.arbeit_s + 1, 'Rückgabe der letzten Arbeit: ' + J(r));
  ok('ZB1', !T.Bau.S[b.id].baustelle && fertig.length === 1, 'Stufe nicht fertig oder bau_fertig nicht genau einmal: ' + J({ baustelle: T.Bau.S[b.id].baustelle, fertig }));
  log('ZB1: ' + b.id + ' ' + teil + ' – ' + k + ' × arbeiten, über springe ' + n() + '×, Uhr +' + (W.uhr.t - t0) + ' s, bau_fertig ' + fertig.length);
});

// ---------- ZB2–ZB4 Taxi, Bus, Bahn vorspulen ----------
for (const [P, id] of [['ZB2', 'taxi_vorspulen'], ['ZB3', 'bus_vorspulen'], ['ZB4', 'tram_vorspulen']]) versuch(P, () => {
  const w = AKT.welt(), F = AKT.FALL[id];
  const v = F.vor(w); if (typeof v === 'string') { ok(P, false, 'Vorbereitung: ' + v); return; }
  const K = { ZB2: w.T.TX, ZB3: w.T.MB, ZB4: w.T.MT }[P], vg0 = K && K.z ? K.z.vorgespult : null, W = w.T.W;
  const n = zaehle(W, rs => ({ vg: K.z.vorgespult, fahrt: !!K.fahrt, bis: rs && rs.bis, uhr: W.uhr.t })), t0 = W.uhr.t;
  const ende = []; W.ereignisse.hoere(e => ende.push(e), ['taxi_fahrt_ende', 'fahrt_ende']);
  const r = AKT.tue(w, id, v);
  for (let i = 0; i < Math.round((F.s || 0) / 0.25) + 1; i++) W.schritt();
  const f = F.folge(w, v);
  ok(P, r && r.ok, id + ': ' + J(r && (r.roh || r)));
  ok(P, f === true, id + ' Folge: ' + f);
  ok(P, n() === 1, id + ' ging nicht genau einmal über W.springe: ' + n() + '×');
  // wie vorher: Taxi, Bus und Bahn setzten nur die Uhr (kein Schritt in der Handlung – test/k3-taxi.cjs T6 „Verkehr geräumt“, k3-mitfahren.cjs M6 Uhr genau)
  ok(P, n.args.length === 1 && n.args[0][2] && n.args[0][2].schritt === false, id + ': Sprung nicht ohne Schritt danach: ' + J(n.args.map(a => a[2])));
  ok(P, K && K.z && K.z.vorgespult === vg0 + 1, id + ': Zähler vorgespult ' + vg0 + ' → ' + (K && K.z && K.z.vorgespult) + ' statt +1 (Ankunft am Ziel über den Sprung)');
  const na = n.nach[0];
  ok(P, na && na.vg === vg0 + 1 && !na.fahrt && na.uhr === na.bis, id + ': Ankunft nicht im Sprung (bei Rückkehr von springe): ' + J(na));
  const rr = r && (r.roh || r); ok(P, rr && na && Math.abs(rr.t - na.bis) < 1e-6, id + ': Rückgabe t ' + (rr && rr.t) + ' statt Ziel ' + (na && na.bis));
  const e1 = ende.filter(e => e.daten && (e.daten.grund === 'vorgespult'));
  ok(P, e1.length === 1 && (P !== 'ZB2' || (e1[0].daten.pf > 0 && e1[0].daten.bezahlt)), id + ': Fahrt-Ende „vorgespult“ nicht genau einmal' + (P === 'ZB2' ? ' mit bezahltem Fahrpreis' : '') + ': ' + J(ende.map(e => e.daten)));
  log(P + ': ' + id + ' ' + J(r && { ok: r.ok, grund: r.grund }) + ', über springe ' + n() + '×, Uhr +' + Math.round(W.uhr.t - t0) + ' s, Folge ' + f);
});

// ---------- ZB5 Wirtschaft: Sprung als allererster Schritt ----------
versuch('ZB5', () => {
  const w1 = AKT.welt({ start: 10 * H, saat: 7 }), w2 = AKT.welt({ start: 10 * H, saat: 7 });
  if (!springt(w1.T.W)) { ok('ZB5', false, 'keine Regel springe'); return; }
  const zaehl_min = w => { const Wi = w.T.Wi, m0 = Wi.minute_rechnen.bind(Wi), c = { n: 0, erste: null }; Wi.minute_rechnen = mm => { c.n++; if (c.erste === null) c.erste = mm; return m0(mm); }; return c; };
  const c1 = zaehl_min(w1), c2 = zaehl_min(w2);
  w1.T.W.springe(SOLL.vergleich_s); w2.T.W.laufe(SOLL.vergleich_s + 1);
  ok('ZB5', c1.n === c2.n && c1.erste === c2.erste, 'gerechnete Minuten der Wirtschaft: Sprung ' + J(c1) + ' / Minutenweg ' + J(c2) + ' (Befund 4: misst den Ausfall direkt)');   // kein Schritt vorweg (anders als ZS6)
  const kassen = w => { const Wi = w.T.Wi, r = {}; for (const L of Wi.laeden.values()) { const k = w.T.G.stand(L.kasse); r[L.id] = [k.s + k.w, (L.ware || []).map(x => x.bestand).join(',')]; } return r; };
  const k1 = kassen(w1), k2 = kassen(w2), summe = k => Object.values(k).reduce((a, v) => a + v[0], 0), s1 = summe(k1), s2 = summe(k2), rel = Math.abs(s1 - s2) / Math.max(1, Math.abs(s2));
  ok('ZB5', rel <= SOLL.summe_rel, 'Summe der Kassen weicht ' + (rel * 100).toFixed(3) + ' % ab');
  const weit = (a, b, r, abs = 0) => Math.abs(a - b) > Math.max(abs, r * Math.abs(b));
  let ab = 0, bsp = null; for (const id of Object.keys(k2)) { const [ka, wa] = k1[id], [kb, wb] = k2[id], A = wa.split(',').map(Number), B = wb.split(',').map(Number);
    if (weit(ka, kb, SOLL.laden_rel, 100) || A.some((x, i) => weit(x, B[i], SOLL.ware_rel, SOLL.ware_abs))) { ab++; bsp = bsp || [id, k1[id], k2[id]]; } }
  ok('ZB5', ab === 0, ab + ' von ' + Object.keys(k2).length + ' Läden weichen ab, z. B. ' + J(bsp));
  ok('ZB5', w1.T.Wi.minute === w2.T.Wi.minute, 'Minute der Wirtschaft: Sprung ' + w1.T.Wi.minute + ' / Minutenweg ' + w2.T.Wi.minute);
  log('ZB5: Summe Sprung ' + s1 + ' / Minutenweg ' + s2 + ' (' + (rel * 100).toFixed(3) + ' %), abweichend ' + ab + ', Minute ' + w1.T.Wi.minute + ' / ' + w2.T.Wi.minute);
});

// ---------- Ergebnis ----------
let gruen = 0; log('=== Prüfung Zeitsprung Ü2b (test/k3-zeitsprung-b.cjs)' + (process.env.ZB_ERSATZ ? ' · Gegenprobe ' + process.env.ZB_ERSATZ : '') + ' ===');
for (const n of PRUEF) { const f = E[n] || []; if (!f.length) gruen++; log((f.length ? '  ✘ ' : '  ✔ ') + n + (f.length ? ' – ' + f.slice(0, 3).join(' | ') : '')); }
log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' grün');
const aus = arg('--aus'); if (aus) { fs.mkdirSync(path.dirname(aus), { recursive: true }); fs.writeFileSync(aus, beleg.join('\n') + '\n'); }
process.exit(gruen === PRUEF.length ? 0 : 1);
