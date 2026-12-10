// THE BLOCK – Prüfung Zeitsprung-Regel im Fundament (Strang M, Paket Ü2; Auftrag 2026-12-10-0919-ue2; Bauzettel docs/plan/bauzettel-zeitsprung-mh.md).
// Vor dem Kern geschrieben (Regel 14, strang-lauf.md 7): Ausgangswert ohne Regel in art/karte3/ue2/zeitsprung-ausgangswert.txt.
// Aufruf: node --max-old-space-size=6000 test/k3-zeitsprung.cjs [--html <spieldatei>]
//   ZS_FUND=<datei> prüft eine verfälschte Fassung von fundament.js (Gegenproben).
// ZS1 Regel da · ZS2 Schlafen 8 h: kein Ereignis verworfen · ZS3 Grenze je Spielminute gehalten · ZS4 Ereignisse des Sprungs kommen an (Zähler, Hörer)
// ZS5 Schlafen und Speichern (+6 h) gehen über die Regel (Ü2a; Taxi, Mitfahren, Bauen-Arbeit, Krankenhaus: Ü2b) · ZS6 Wirtschaft nach dem Sprung gleich wie Minute für Minute (Kassen, Bestände)
// Das Soll kommt aus dem Bauzettel (Abschnitt 5) und aus der Rechnung Minute für Minute (zweite Welt mit gleicher Saat) – nie aus dem geprüften Kern (LM14).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const A_ = process.argv, arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const PRUEF = ['ZS1', 'ZS2', 'ZS3', 'ZS4', 'ZS5', 'ZS6'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); } };
const J = x => JSON.stringify(x);
const SOLL = { schlaf_s: 8 * 3600, speicher_s: 6 * 3600, grenze: 200, vergleich_s: 2 * 3600, summe_rel: 0.001, laden_rel: 0.02, ware_abs: 5, ware_rel: 0.02 };   // Toleranzen: Bauzettel Abschnitt 5

// verfälschtes Fundament (Gegenprobe) vor dem Laden der Welt in den Cache legen
if (process.env.ZS_FUND) { const m = require.resolve(path.join(ROOT, 'src/k3/fundament.js')); delete require.cache[m]; require.cache[m] = { id: m, filename: m, loaded: true, exports: require(path.resolve(process.env.ZS_FUND)) }; }

const html = fs.readFileSync(arg('--html') || path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const RAUM = D => D.innen.raeume.find(r => r.id === 'kesselhaus');
const mitte = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
const ans_bett = w => { const R = RAUM(w.D), f = R.stellflaechen.find(s => s.id === 'wohnen_bett'), m = mitte(f.p); const S = w.T.W.spieler; S.x = m[0]; S.y = m[1]; S.h = R.ebenen.find(e => e.n === 1).y; };
// Ereignisse je Spielminute mitschreiben (am Kanal selbst: melde und verteile), ohne den Kern zu ändern
function belausche(W) {
  const K = W.ereignisse, M = { je_minute: new Map(), gemeldet: 0, angenommen: 0, gehoert: {} };
  const melde0 = K.melde.bind(K);
  // Minute aus der übergebenen Zeit des Geschehens (e.t) bzw. der Uhr beim Melden – nicht aus seit, das der geprüfte Kern setzt (zweiter Prüfer Ü2a, Befund 6)
  K.melde = (art, e) => { M.gemeldet++; const r = melde0(art, e); if (r !== null && r !== undefined) { M.angenommen++; const m = Math.floor((e && typeof e.t === 'number' ? e.t : W.uhr.t) / 60); M.je_minute.set(m, (M.je_minute.get(m) || 0) + 1); } return r; };
  K.hoere(e => { M.gehoert[e.art] = (M.gehoert[e.art] || 0) + 1; });
  return M;
}
const springt = W => typeof W.springe === 'function';

// ---------- ZS1 Regel da ----------
versuch('ZS1', () => {
  const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
  const W = new K3.Welt({ saat: 3 }); ok('ZS1', springt(W), 'Welt hat keine Regel springe(sekunden)');
  if (!springt(W)) return;
  const got = []; W.melde_an('probe', 'folgen', { schritt() {}, springe(von, bis) { got.push([von, bis]); } });
  const t0 = W.uhr.t, r = W.springe(3600);
  ok('ZS1', Math.abs(W.uhr.t - (t0 + 3600 + K3.SCHRITT * W.uhr.tempo)) < 1e-6, 'Uhr nach springe(3600): +' + (W.uhr.t - t0) + ' statt 3600 + eine Runde (wie die Sprungstellen vorher)');
  ok('ZS1', got.length === 1 && got[0][0] === t0 && got[0][1] === t0 + 3600, 'System bekam den Sprung nicht genau einmal mit von/bis: ' + J(got));
  ok('ZS1', !W.springt, 'Welt steht nach dem Sprung noch im Sprung');
  log('ZS1: springe(3600) → Uhr +' + (W.uhr.t - t0) + ' s, System-Aufrufe ' + J(got) + ', Rückgabe ' + J(r));
});

versuch('ZS3', () => {
  const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), W = new K3.Welt({ saat: 5 }); W.uhr.t = 3600; W.schritt();
  const t_alt = W.uhr.t - 600; let an = 0; for (let i = 0; i < 250; i++) if (W.ereignisse.melde('probe', { t: t_alt }) !== null) an++;
  W.laufe(120); for (let i = 0; i < 250; i++) if (W.ereignisse.melde('probe', { t: t_alt }) !== null) an++;
  ok('ZS3', an <= SOLL.grenze, 'Meldungen für eine vergangene Minute über einen Minutenwechsel: ' + an + ' angenommen (Grenze ' + SOLL.grenze + ')');
  log('ZS3: vergangene Minute, 2 × 250 Meldungen über einen Minutenwechsel → ' + an + ' angenommen');
});

// ---------- ZS2–ZS4 Schlafen 8 h in der echten Welt ----------
let wA = null;
versuch('ZS2', () => {
  // 23 Uhr am Tag 0, zehn Tage Vorlauf in Tagessprüngen (Läden bestellen erst, wenn das Lager unter den Meldebestand fällt; gemessen 10.12., 09:3x ohne Regel: ab Tag 6 verworfen 129/0/31/139 je Sprung), dann Schlafen 23 → 7 Uhr über das Lieferfenster 6–10 Uhr (Bauzettel Abschnitt 5; ohne Vorlauf meldete der Schlaf nur 1 Ereignis – zahnlos)
  wA = nodeWelt(html, 23 * 3600, 1); const T = wA.T, W = T.W;
  if (!T.Ba) { ok('ZS2', false, 'keine Basis in der Welt (gesamt_c.js)'); return; }
  const vv0 = W.ereignisse.verworfen; for (let d = 0; d < 10; d++) { if (springt(W)) W.springe(86400); else { W.uhr.t += 86400; W.schritt(); } } W.laufe_echt(2);
  log('Vorlauf 10 Tage: bestellt ' + (T.Wi ? T.Wi.z.bestellt : '?') + ', geliefert ' + (T.Wi ? T.Wi.z.geliefert : '?') + ', gehört ' + J(W.ereignisse.zaehler) + ', verworfen ' + (W.ereignisse.verworfen - vv0) + ', Lieferungen offen ' + (T.Wi ? T.Wi.lieferungen.length : '?'));
  ok('ZS2', W.ereignisse.verworfen - vv0 === 0, 'beim Vorlauf (10 × 1 Tag vorspulen) verworfen: ' + (W.ereignisse.verworfen - vv0));
  ok('ZS2', T.Wi && T.Wi.z.bestellt >= 300, 'Messung zahnlos: nur ' + (T.Wi && T.Wi.z.bestellt) + ' Bestellungen im Vorlauf');
  ans_bett(wA);
  const M = belausche(W), v0 = W.ereignisse.verworfen, sp = springt(W) ? (() => { let n = 0; const s0 = W.springe.bind(W); W.springe = s => { n++; return s0(s); }; return () => n; })() : () => 0;
  const t0 = W.uhr.t, r = T.Ba.schlafen();
  ok('ZS2', r && r.ok, 'Schlafen abgelehnt: ' + J(r));
  W.laufe(120);                                                        // zwei Spielminuten danach: Meldungen des Sprungs sind verteilt
  const verw = W.ereignisse.verworfen - v0;
  ok('ZS2', verw === 0, 'beim Schlafen verworfen: ' + verw + ' Ereignisse (gemeldet ' + M.gemeldet + ', angenommen ' + M.angenommen + ')');
  ok('ZS5', sp() === 1, 'Schlafen ging nicht genau einmal über W.springe: ' + sp());
  let max = 0, mmax = null; for (const [m, n] of M.je_minute) if (n > max) { max = n; mmax = m; }
  ok('ZS3', max <= SOLL.grenze, 'Spielminute ' + mmax + ' trägt ' + max + ' angenommene Ereignisse (Grenze ' + SOLL.grenze + ')');
  ok('ZS4', (M.gehoert.basis_geschlafen || 0) === 1, 'basis_geschlafen nicht genau einmal gehört: ' + (M.gehoert.basis_geschlafen || 0));
  const fehlt = M.angenommen - Object.values(M.gehoert).reduce((a, b) => a + b, 0) - W.ereignisse.neu.length;
  ok('ZS4', fehlt === 0, 'angenommen, aber nie verteilt: ' + fehlt);
  log('ZS2–ZS4: Schlafen ' + J(r && { ok: r.ok, h: (r.bis - r.von) / 3600 }) + ' · gemeldet ' + M.gemeldet + ', angenommen ' + M.angenommen + ', verworfen ' + verw + ', größte Minute ' + max + ' (' + mmax + '), gehört ' + J(M.gehoert));
  // ein langer Sprung (3 Tage am Stück): auch dann höchstens 200 je Spielminute und nichts verworfen
  const v3 = W.ereignisse.verworfen, M3 = belausche(W); if (springt(W)) W.springe(3 * 86400); else { W.uhr.t += 3 * 86400; W.schritt(); } W.laufe(120);
  let max3 = 0; for (const n of M3.je_minute.values()) max3 = Math.max(max3, n);
  ok('ZS3', W.ereignisse.verworfen - v3 === 0 && max3 <= SOLL.grenze, '3 Tage am Stück: verworfen ' + (W.ereignisse.verworfen - v3) + ', größte Minute ' + max3);
  log('ZS3: 3 Tage am Stück – gemeldet ' + M3.gemeldet + ', verworfen ' + (W.ereignisse.verworfen - v3) + ', größte Minute ' + max3);
});

// ---------- ZS5 Speichern (+6 h) und Taxi über die Regel ----------
versuch('ZS5', () => {
  if (!wA) return; const T = wA.T, W = T.W; if (!springt(W)) { ok('ZS5', false, 'keine Regel – Speichern/Taxi können nicht darüber gehen'); return; }
  let n = 0; const s0 = W.springe.bind(W); W.springe = s => { n++; return s0(s); };
  ans_bett(wA); const t0 = W.uhr.t, r = T.Sp.speichere();
  ok('ZS5', r && r.ok && n === 1 && W.uhr.t - t0 >= SOLL.speicher_s, 'Speichern: ' + J(r && { ok: r.ok, grund: r.grund }) + ', über springe ' + n + '×, Uhr +' + (W.uhr.t - t0));
  W.springe = s0; log('ZS5: Speichern über springe ' + n + '×');
});

// ---------- ZS6 Wirtschaft: Sprung gleich Minutenweg ----------
versuch('ZS6', () => {
  const w1 = nodeWelt(html, 10 * 3600, 7), w2 = nodeWelt(html, 10 * 3600, 7);
  const sprung = w => springt(w.T.W) ? w.T.W.springe(SOLL.vergleich_s) : (w.T.W.uhr.t += SOLL.vergleich_s, w.T.W.schritt());
  // je ein Schritt vorweg: wirtschaft.js setzt seine Minute erst im ersten Schritt (minute === null → jetzt - 1); ein Sprung als allererster Schritt übersprang sonst die ganze Zeit (Befund 10.12., 09:4x, L231 ohne Tagesrechnung)
  w1.T.W.schritt(); w2.T.W.schritt();
  sprung(w1); w2.T.W.laufe(SOLL.vergleich_s + 1);   // Sprung endet bei bis + eine Runde
  const kassen = w => { const Wi = w.T.Wi; const r = {}; if (!Wi) return null; for (const L of Wi.laeden.values()) { const k = w.T.G.stand(L.kasse); r[L.id] = [k.s + k.w, (L.ware || []).map(x => x.bestand).join(',')]; } return r; };
  const k1 = kassen(w1), k2 = kassen(w2);
  if (!k1 || !k2) { ok('ZS6', false, 'Wirtschaft in der Welt nicht gefunden'); return; }
  const summe = k => Object.values(k).reduce((a, v) => a + v[0], 0), s1 = summe(k1), s2 = summe(k2), rel = Math.abs(s1 - s2) / Math.max(1, Math.abs(s2));
  log('ZS6: Summe der Kassen Sprung ' + s1 + ' / Minutenweg ' + s2 + ' (Abstand ' + (rel * 100).toFixed(3) + ' %)');
  ok('ZS6', rel <= SOLL.summe_rel, 'Summe der Kassen weicht ' + (rel * 100).toFixed(3) + ' % ab (Toleranz ' + SOLL.summe_rel * 100 + ' %)');
  const weit = (a, b, r, abs = 0) => Math.abs(a - b) > Math.max(abs, r * Math.abs(b));
  let ab = 0, bsp = null; for (const id of Object.keys(k2)) { const [ka, wa] = k1[id], [kb, wb] = k2[id], A = wa.split(',').map(Number), B = wb.split(',').map(Number);
    if (weit(ka, kb, SOLL.laden_rel, 100) || A.some((v, i) => weit(v, B[i], SOLL.ware_rel, SOLL.ware_abs))) { ab++; bsp = bsp || [id, k1[id], k2[id]]; } }
  ok('ZS6', ab === 0, ab + ' von ' + Object.keys(k2).length + ' Läden weichen über die Toleranz ab (Kasse 2 %, Ware 2 % bzw. 5 Stück), z. B. ' + J(bsp));
  ok('ZS6', Math.abs(w1.T.W.uhr.t - w2.T.W.uhr.t) < 1e-6, 'Uhren gehen auseinander: ' + w1.T.W.uhr.t + ' / ' + w2.T.W.uhr.t);
  log('ZS6: ' + Object.keys(k2).length + ' Läden verglichen, abweichend ' + ab);
});

// ---------- Ergebnis ----------
let gruen = 0; log('=== Prüfung Zeitsprung (test/k3-zeitsprung.cjs)' + (process.env.ZS_FUND ? ' · Gegenprobe ' + path.basename(process.env.ZS_FUND) : '') + ' ===');
for (const n of PRUEF) { const f = E[n] || []; if (!f.length) gruen++; log((f.length ? '  ✘ ' : '  ✔ ') + n + (f.length ? ' – ' + f.slice(0, 3).join(' | ') : '')); }
log(gruen + ' von ' + PRUEF.length + ' grün');
const aus = arg('--aus'); if (aus) { fs.mkdirSync(path.dirname(aus), { recursive: true }); fs.writeFileSync(aus, beleg.join('\n') + '\n'); }
process.exit(gruen === PRUEF.length ? 0 : 1);
