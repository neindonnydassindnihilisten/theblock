// THE BLOCK – Prüfung Taxi (ÖPNV II, Teil 9b; Gamedesign-Lauf 11, 26.11.2026, Auftrag 2026-11-26-1523-gamedesign; Bauzettel docs/plan/bauzettel-taxi-gd.md, Abschnitt 5).
// Ausgangswert ohne Kern: art/karte3/taxi-ausgangswert.txt (Regel 14, F27, F60). Gegenproben sind Mutationen des Kerns (F65): test/k3-taxi-mutationen.cjs,
// je Zeile eine verfälschte Kopie von src/k3/taxi.js (zählt nur, wenn der Kern lädt und eine sonst grüne Prüfung rot wird – F68).
// Daten wie die Probe-Spieldatei (F58): art/karte3/spurnetz.json, oepnv-daten.json, polizei-daten.json, geld-orte.json, daten/belegung-sa.json, art/karte3/lage.json.
// Gemessen wird am Verkehr (Lage der Autos je Runde), an der Uhr, an den Töpfen und an der Lage des Spielers; Sollwerte in SOLL (F66), Wege selbst gerechnet (F72).
// Aufruf: node test/k3-taxi.cjs [--kurz] [--ohne-gegenproben]      intern: --kern <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js'));
const G3 = require(path.join(ROOT, 'src/k3/geld.js'));
const V3 = require(path.join(ROOT, 'src/k3/verkehr.js')); const { Verkehr, Blase } = V3;
const OM = require(path.join(ROOT, 'src/k3/oepnv.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const N = lies('art/karte3/spurnetz.json'), GO = lies('art/karte3/geld-orte.json'), BEL = lies('daten/belegung-sa.json'), LG = lies('art/karte3/lage.json');
const OD0 = lies('art/karte3/oepnv-daten.json'), PD = lies('art/karte3/polizei-daten.json');
const A_ = process.argv, KURZ = A_.includes('--kurz'), MUT = A_.includes('--mutation'), OHNE = A_.includes('--ohne-gegenproben') || MUT;
const KERN = A_.includes('--kern') ? A_[A_.indexOf('--kern') + 1] : path.join(ROOT, 'src/k3/taxi.js');
const PRUEF = ['T1 Winken', 'T2 Anruf', 'T3 Stand', 'T4 Echt mitfahren', 'T5 Preis', 'T6 Vorspulen', 'T7 Aussteigen unterwegs', 'T8 Fahndung und Sperren', 'T9 Geld, Plätze, Warten', 'T10 Gleichlauf, unberührt'];
const log = MUT ? () => {} : console.log;
const erg = new Map(), beleg = {};
function pruef(name, ok, b) { erg.set(name, (erg.get(name) ?? true) && !!ok); if (!ok || !MUT) beleg[name] = (beleg[name] || []).concat(b); }
log('=== Prüfung Taxi (test/k3-taxi.cjs) ===');
if (!fs.existsSync(KERN)) {
  for (const p of PRUEF) console.log('  ✗ ' + p + ' – Kern fehlt (' + path.relative(ROOT, KERN) + ')');
  console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'); process.exit(1);
}
const TM = require(KERN);

// ---------- Sollwerte (Bauzettel Abschnitt 4; eigene Tabelle – F66) ----------
const SOLL = { p_frei: 0.6, frei_band: [0.45, 0.75], winken_m: 120, rand_m: 40, ein_m: 5, anruf_m: 3, erz: [110, 230], warte_echt: 60, warte_ziel_echt: 20, nachruecken_echt: 10,
  grund: 300, km: 193, nacht_km: 210, nacht_ab: 22 * 3600, nacht_bis: 6 * 3600, runden: 10, faktor: 0.7, spielsek: 30, raus_m: 2, sprung_max: 3, mit_tol: 0.5, langsam: 1 };
const tarif = (m, nacht) => Math.round((SOLL.grund + (nacht ? SOLL.nacht_km : SOLL.km) * m / 1000) / SOLL.runden) * SOLL.runden;
function sicht(p, s) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - s.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; }
const innen = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const summe_geld = G => { let s = 0; for (const T of G.toepfe()) s += T.s + T.w; return s; };
const bar = G => { const T = G.stand('sp:bar'); return T.s + T.w; };
const kasse = G => { const T = G.stand('kasse:taxi'); return T ? T.s + T.w : 0; };
function setze_bar(G, s, w) { const B = G.stand('sp:bar'); const ab = B.s + B.w; if (ab) G.vernichte('sp:bar', ab, 'entwickler'); if (s > 0) G.schoepfe('sp:bar', s, 's', 'entwickler'); if (w > 0) G.schoepfe('sp:bar', w, 'w', 'entwickler'); }
const hashZ = arr => { let h = 0x811C9DC5; for (const v of arr) h = Math.imul(h ^ (Math.round(v * 1000) | 0), 0x01000193) >>> 0; return h; };
const V0 = new Verkehr(N, {});                                           // eigene Instanz für Wege und Längen (F72)
const STAENDE = (() => { const r = []; for (const [id, anker] of [['T1', 'Bahnhof'], ['T2', 'Markt']]) for (const L of OD0.linien) { const h = L.halte.find(q => q.anker === anker); if (h) { r.push({ id, x: h.sx, y: h.sy }); break; } } return r; })();

function welt(saat, start, o = {}) {
  const W = new K3.Welt({ saat, uhr: { start } }), G = new G3.Geld({ orte: GO }); W.melde_an('geld', 'folgen', G); G.verbinde(W);
  const V = new Verkehr(N, { sichtbar: p => sicht(p, W.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar: sicht, faktor: 1 });
  if (o.blase) W.melde_an('blase', 'stadt', B);
  W.melde_an('verkehr', 'verkehr', V); V.zufall = W.zufall.strang('wunsch');
  for (const p of N.parken) if (K3.wuerfel(p.id, W.uhr.tag) < 0.5) V.belegt.set(p.id, 'fest');
  const O = new OM.Oepnv({ verkehr: V, geld: G, daten: JSON.parse(JSON.stringify(OD0)), sichtbar: p => sicht(p, W.spieler), v3: V3 }); if (o.oepnv !== false) { W.melde_an('oepnv', 'folgen', O); O.verbinde(W); }
  const S = { W, G, V, B, O, stufe: 0, auto: false, bus: false, ev: [] };
  S.sprung = () => { for (const a of [...V.autos]) V.entferne(a); B.z.n = 0; };
  if (!o.ohne) { S.T = new TM.Taxi({ verkehr: V, geld: G, v3: V3, sichtbar: p => sicht(p, W.spieler), telefone: JSON.parse(JSON.stringify(PD.telefone)), staende: o.staende || TM.Taxi.staende_aus(OD0), viertel: LG.viertel,
    fahndung: () => S.stufe, im_auto: () => S.auto, im_bus: () => S.bus, sprung: S.sprung, regeln: o.regeln }); W.melde_an('taxi', 'folgen', S.T); S.T.verbinde(W); }
  W.ereignisse.hoere(e => S.ev.push(e), ['taxi_kommt', 'taxi_haelt', 'taxi_fahrt_beginn', 'taxi_fahrt_ende', 'fahrpreis_offen']);
  return S;
}
const ende_ev = S => S.ev.filter(e => e.art === 'taxi_fahrt_ende');
const spurAm = p => { let best = null, bd = Infinity; for (const r of N.richtungen) if (r.id === p.richtung) for (const s of r.spuren) { const q = V3.lage(V0.seg.get('S' + r.id + '_' + s.i).L, p.s); const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = { seg: 'S' + r.id + '_' + s.i, q }; } } return best; };
const gehweg = p => { const s = spurAm(p), dx = p.x - s.q.x, dy = p.y - s.q.y, d = Math.hypot(dx, dy) || 1; return { x: p.x + dx / d * SOLL.raus_m, y: p.y + dy / d * SOLL.raus_m, ab_spur: d }; };
const PL = new Map(N.parken.map(p => [p.id, p]));
// eigene Weglänge und Fahrzeit von (Spur, d) über die Bögen von V0.weg zum Halt am Platz p (Mitte des 4,6-m-Wagens über dem Platz)
function eigener_weg(segId, d, p) {
  const s0 = V0.seg.get(segId), kurz = Math.min(...N.richtungen[p.richtung].spuren.map(s => V0.seg.get('S' + p.richtung + '_' + s.i).L.l)), halt = Math.min(p.s + 2.3, kurz - 1);
  let w = s0.r === p.richtung && d < halt - 8 ? [] : V0.weg(s0.r, p.richtung); if (!w) return null;
  let seg = s0, pos = d, m = 0, t = 0;
  for (const bid of w) { m += seg.L.l - pos; t += (seg.L.l - pos) / (SOLL.faktor * seg.v0); const b = N.boegen[bid], bs = V0.seg.get('B' + bid); m += bs.L.l; t += bs.L.l / (SOLL.faktor * bs.v0); seg = V0.seg.get('S' + b.nach[0] + '_' + b.nach[1]); pos = 0; }
  m += Math.max(0, halt - pos); t += Math.max(0, halt - pos) / (SOLL.faktor * seg.v0);
  return { m, t: t * SOLL.spielsek, w };
}
// eine lange, gerade Straße mit Bordsteinplätzen für die Winken-Fälle (aus den Daten gesucht, fest)
const STR = (() => {
  for (const r of N.richtungen) {
    if (!['haupt', 'sammel'].includes(r.kl) || r.einspurig || r.kreisel) continue; const S = V0.seg.get('S' + r.id + '_' + r.spuren[r.spuren.length - 1].i), L = S.L.l; if (L < 260) continue;
    const a = S.L.p[0], b = S.L.p[S.L.p.length - 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) / L < 0.985) continue;
    const pl = N.parken.filter(p => p.richtung === r.id && p.s > 170 && p.s < L - 30); if (pl.length < 3) continue;
    return { r: r.id, seg: S.id, L, p: pl[0] };
  }
  return null;
})();
const lauf_echt = (S, s, fn) => { for (let k = 0; k < Math.round(s * 30); k++) { S.W.schritt(); if (fn && fn(k)) return k + 1; } return null; };
const M_ = {};

// ================= T1 Winken =================
{ const f = [];
  try {
    if (!STR) f.push('Fall leer: keine gerade Straße gefunden');
    else {
      const sz = (o, d_taxi, blick_zu = true) => {
        const S = welt(11, 86400 + 14 * 3600, o), sp = gehweg(STR.p); for (const p of N.parken) if (Math.hypot(p.x - STR.p.x, p.y - STR.p.y) < 60) S.V.belegt.delete(p.id);
        // Taxi auf der Spur so weit vor dem Platz, dass die Luftlinie zum Spieler d_taxi ist
        let d = 0; for (let x = STR.p.s; x > 0; x -= 0.5) { const q = V3.lage(S.V.seg.get(STR.seg).L, x); if (Math.hypot(q.x - sp.x, q.y - sp.y) >= d_taxi) { d = x; break; } }
        const a = S.V.neu(STR.seg, d, { v: 8, klasse: 'taxi', typ: 'taxi' }); a.weg = []; a.ziel = null; S.W.spieler.x = sp.x; S.W.spieler.y = sp.y;
        for (let k = 0; k < 16; k++) S.W.schritt();                              // der Kern würfelt frei/besetzt in seinem Takt
        a.d = d; a.v = 8; S.V.sortiere(S.V.seg.get(a.seg));                       // danach genau auf die Luftlinie zurücksetzen (der Wagen fuhr inzwischen)
        const q = S.V.lage(a); S.W.spieler.blick = blick_zu ? Math.atan2(q.y - sp.y, q.x - sp.x) : Math.atan2(sp.y - q.y, sp.x - q.x);
        M_.luft = (M_.luft || []).concat(+Math.hypot(q.x - sp.x, q.y - sp.y).toFixed(1));
        return { S, a, sp };
      };
      // a) frei, in Sicht, 80 m: kommt gefahren und hält am Platz bis 40 m
      { const { S, a, sp } = sz({ regeln: { p_frei: 1 } }, 80); const r = S.T.winken();
        if (!r.ok) f.push('frei in Sicht 80 m: ' + JSON.stringify(r));
        else { let alt = S.V.lage(a), sprung = 0, an = null;
          lauf_echt(S, 60, k => { if (!S.V.autos.includes(a)) { an = k; return true; } const q = S.V.lage(a); sprung = Math.max(sprung, Math.hypot(q.x - alt.x, q.y - alt.y)); alt = q; });
          const p = PL.get(r.platz), st = S.T.stehende().find(x => Math.hypot(x.x - p.x, x.y - p.y) < 0.1);
          if (an === null) f.push('gewunkenes Taxi kam nicht an'); else { if (sprung > SOLL.sprung_max) f.push('Sprung ' + sprung.toFixed(1) + ' m je Runde'); if (!st) f.push('steht nicht am Platz');
            if (Math.hypot(p.x - sp.x, p.y - sp.y) > SOLL.rand_m) f.push('Platz ' + Math.hypot(p.x - sp.x, p.y - sp.y).toFixed(1) + ' m vom Spieler'); if (S.V.belegt.get(p.id) !== 'taxi') f.push('Platz nicht markiert: ' + S.V.belegt.get(p.id));
            if (Math.hypot(alt.x - p.x, alt.y - p.y) > 6) f.push('letzte Lage ' + Math.hypot(alt.x - p.x, alt.y - p.y).toFixed(1) + ' m vom Platz (teleportiert)');
            M_.winken = { m: Math.round(r.m), s: +(an / 30).toFixed(1) }; } } }
      // b) besetzt; c) 118 / 122 m; d) außer Sicht; e) im Auto
      { const { S } = sz({ regeln: { p_frei: 0 } }, 80); const r = S.T.winken(); if (r.ok) f.push('besetztes Taxi hielt'); }
      { const { S } = sz({ regeln: { p_frei: 1 } }, 118); const r = S.T.winken(); if (!r.ok) f.push('118 m: ' + r.grund); }
      { const { S } = sz({ regeln: { p_frei: 1 } }, 122); const r = S.T.winken(); if (r.ok) f.push('122 m gehalten'); }
      { const { S } = sz({ regeln: { p_frei: 1 } }, 80, false); const r = S.T.winken(); if (r.ok) f.push('außer Sicht (hinter dem Spieler, 80 m) gehalten'); }
      { const { S } = sz({ regeln: { p_frei: 1 } }, 80); S.auto = true; if (S.T.winken().ok) f.push('im Auto gewunken'); }
      // Anteil frei im Verkehr (Blase, 10 echte Minuten an zwei Stellen)
      let n = 0, fr = 0; for (const [x, y, saat] of [[STAENDE[1].x, STAENDE[1].y, 12], [STAENDE[0].x, STAENDE[0].y, 13]]) { const S = welt(saat, 86400 + 15 * 3600, { blase: true }); S.W.spieler.x = x; S.W.spieler.y = y; const ges = new Map();
        lauf_echt(S, KURZ ? 200 : 600, k => { if (k % 30 === 0) for (const a of S.V.autos) if (a.klasse === 'taxi' && a.typ !== 'taxi' && !ges.has(a.nr) && k > 30) ges.set(a.nr, S.T.frei(a)); }); for (const v of ges.values()) { n++; if (v) fr++; } }
      M_.frei = { taxis: n, frei: +(fr / Math.max(1, n)).toFixed(2) };
      if (n < 15) f.push('Fall leer: nur ' + n + ' Taxis im Verkehr'); else if (fr / n < SOLL.frei_band[0] || fr / n > SOLL.frei_band[1]) f.push('frei ' + (fr / n).toFixed(2) + ' außerhalb ' + SOLL.frei_band);
    }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[0], !f.length, f.length ? f : ['frei in Sicht 80 m kommt (' + JSON.stringify(M_.winken) + '), hält am Platz bis 40 m; besetzt nein; 118 m ja / 122 m nein; außer Sicht nein; im Auto nein; Anteil frei ' + JSON.stringify(M_.frei)]);
}

// ================= T2 Anruf aus der Telefonzelle =================
{ const f = [];
  try {
    const nn = (x, y) => Math.min(...N.parken.map(p => Math.hypot(p.x - x, p.y - y)));
    const z = PD.telefone.filter(t => nn(t[1], t[2]) > 10 && nn(t[1], t[2]) <= 35).sort((a, b) => Math.hypot(a[1] - STAENDE[0].x, a[2] - STAENDE[0].y) - Math.hypot(b[1] - STAENDE[0].x, b[2] - STAENDE[0].y))[0];
    { const z0 = PD.telefone.find(t => nn(t[1], t[2]) > 60); if (z0) { const S0 = welt(20, 86400 + 14 * 3600); S0.W.spieler.x = z0[1]; S0.W.spieler.y = z0[2]; if (S0.T.anrufen().ok) f.push('an einer Zelle ohne Bordsteinplatz bis 40 m angerufen'); } }
    const S = welt(21, 86400 + 14 * 3600); S.W.spieler.x = z[1] + 3.1; S.W.spieler.y = z[2]; S.W.spieler.blick = 0;
    if (S.T.anrufen().ok) f.push('3,1 m von der Zelle angerufen');
    S.W.spieler.x = z[1] + 2.9; const r = S.T.anrufen(); if (!r.ok) f.push('2,9 m: ' + r.grund);
    let t = null, erste = null; lauf_echt(S, 70, () => { t = S.T.taxis.find(x => x.quelle === 'anruf'); if (t && !erste) { const q = S.V.lage(t.a); erste = { d: Math.hypot(q.x - S.W.spieler.x, q.y - S.W.spieler.y), seh: sicht(q, S.W.spieler) }; } return !!t; });
    if (!t) f.push('Fall leer: kein Taxi binnen 70 s geschickt');
    else {
      if (erste.d < SOLL.erz[0] - 1 || erste.d > SOLL.erz[1] + 1) f.push('erschien ' + erste.d.toFixed(0) + ' m vom Spieler'); if (erste.seh) f.push('erschien im Blick');
      const a = t.a; let an = lauf_echt(S, 120, () => !S.V.autos.includes(a));
      const p = PL.get(t.platz); if (an === null) f.push('gerufenes Taxi kam nicht an'); else if (!S.T.stehende().some(x => Math.hypot(x.x - p.x, x.y - p.y) < 0.1)) f.push('steht nicht am Platz');
      if (Math.hypot(p.x - z[1], p.y - z[2]) > SOLL.rand_m) f.push('Platz ' + Math.hypot(p.x - z[1], p.y - z[2]).toFixed(0) + ' m von der Zelle');
      M_.anruf = { erschien_m: Math.round(erste.d), ankunft_s: an === null ? null : +(an / 30).toFixed(1) };
    }
    // ohne Anfahrtsweg: nach 60 echten s „kein Taxi“ – Spieler am Rand der Stadt, wo keine Spur in 110–230 m liegt
    { const zr = z; const S2 = welt(22, 86400 + 14 * 3600, { regeln: { erz_m: [5000, 6000] } }); S2.W.spieler.x = zr[1]; S2.W.spieler.y = zr[2];
      const r2 = S2.T.anrufen(); if (r2.ok) { let kein = null; lauf_echt(S2, 75, k => { if (S2.T.taxis.some(x => x.quelle === 'anruf')) return true; if (!S2.T.ruf && kein === null) kein = k; });
        M_.anruf_rand = kein === null ? 'Taxi kam' : +(kein / 30).toFixed(1); if (kein === null) f.push('ohne Anfahrtsweg kam doch ein Taxi'); else if ( (kein / 30 < SOLL.warte_echt - 1 || kein / 30 > SOLL.warte_echt + 1)) f.push('Zentrale gab nach ' + (kein / 30).toFixed(1) + ' s auf'); } else f.push('Fall leer: Anruf ' + r2.grund); }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[1], !f.length, f.length ? f : ['3,1 m nein / 2,9 m ja; ' + JSON.stringify(M_.anruf) + ' außer Sicht, Platz bis 40 m an der Zelle; am Rand: ' + JSON.stringify(M_.anruf_rand)]);
}

// ================= T3 Stand (Tag 0, 8 Uhr – F67) =================
{ const f = [];
  try {
    const S = welt(31, 8 * 3600), T = S.T, st = T.stehende();
    if (st.length !== 2 * STAENDE.length) f.push(st.length + ' Taxis an den Ständen statt ' + 2 * STAENDE.length);
    for (const x of st) { const p = N.parken.find(q => Math.hypot(q.x - x.x, q.y - x.y) < 0.1); if (!p) { f.push('Taxi nicht auf einem Platz'); continue; }
      if (S.O.gesperrt.has(p.id)) f.push('Stand im Parkverbot des Busses (' + p.id + ')'); if (Math.min(...STAENDE.map(h => Math.hypot(h.x - p.x, h.y - p.y))) > 70) f.push('Stand ' + p.id + ' über 70 m vom Halt'); }
    const x0 = st[0], p0 = N.parken.find(q => Math.hypot(q.x - x0.x, q.y - x0.y) < 0.1), sp = S.W.spieler;
    sp.x = x0.x + 5.1; sp.y = x0.y; if (T.einsteigen().ok) f.push('5,1 m eingestiegen');
    sp.x = x0.x + 4.9; const r = T.einsteigen(); if (!r.ok) f.push('4,9 m: ' + r.grund);
    else {
      if (Math.hypot(sp.x - x0.x, sp.y - x0.y) > SOLL.mit_tol) f.push('nach dem Einsteigen nicht im Taxi');
      const r2 = T.fahre('V0'); if (!r2.ok) f.push('fahre: ' + r2.grund);
      else { const v = T.vorspulen(); if (!v.ok) f.push('vorspulen: ' + v.grund);
        // nach dem Vorspulen sind mehr als 5 Spielminuten vergangen: der leere Platz wird beim nächsten Takt besetzt (Spieler weit weg)
        const wann = lauf_echt(S, 3, () => T.stehende().some(x => Math.hypot(x.x - x0.x, x.y - x0.y) < 0.1));
        if (wann === null) f.push('nach dem Vorspulen nicht nachgerückt'); M_.nach_vor = wann === null ? null : +(wann / 30).toFixed(1); }
    }
    // Nachrücken im Blick: nie (Spieler steht daneben, Taxi fuhr ab und er stieg gleich aus)
    { const S2 = welt(32, 8 * 3600), x = S2.T.stehende()[0]; S2.W.spieler.x = x.x; S2.W.spieler.y = x.y;
      S2.T.einsteigen(); const ok = S2.T.fahre('V0').ok; const a = S2.T.fahrt && S2.T.fahrt.taxi.a; const r3 = ok && a ? S2.T.aussteigen() : { ok: false };
      if (!r3.ok) f.push('Fall leer: im Blick nicht ausgestiegen (' + r3.grund + ')');
      else { S2.W.spieler.x = x.x + 8; S2.W.spieler.y = x.y; S2.W.spieler.blick = Math.PI; if (lauf_echt(S2, 25, () => S2.T.stehende().some(q => Math.hypot(q.x - x.x, q.y - x.y) < 0.1)) !== null) f.push('im Blick nachgerückt');
        S2.W.spieler.x = x.x + 400; if (lauf_echt(S2, 15, () => S2.T.stehende().some(q => Math.hypot(q.x - x.x, q.y - x.y) < 0.1)) === null) f.push('nach dem Weggehen nicht nachgerückt'); } }
    // Nachrücken nach 5 Spielminuten (10 echte s), ungesehen: abfahren, gleich aussteigen, weit weggehen
    { const S3 = welt(33, 8 * 3600), x = S3.T.stehende()[0]; S3.W.spieler.x = x.x; S3.W.spieler.y = x.y; S3.T.einsteigen(); S3.T.fahre('V0'); const r3 = S3.T.aussteigen();
      if (!r3.ok) f.push('Fall leer: ' + r3.grund); else { S3.W.spieler.x = x.x + 600; const wann = lauf_echt(S3, 20, () => S3.T.stehende().some(q => Math.hypot(q.x - x.x, q.y - x.y) < 0.1));
        if (wann === null) f.push('nicht nachgerückt'); else if (wann / 30 < SOLL.nachruecken_echt - 0.6 || wann / 30 > SOLL.nachruecken_echt + 0.6) f.push('nachgerückt nach ' + (wann / 30).toFixed(1) + ' s'); M_.nach = wann === null ? null : +(wann / 30).toFixed(1); } }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[2], !f.length, f.length ? f : ['4 Taxis an 2 Ständen (bis 70 m am Halt, nie im Halteverbot); 5,1 m nein / 4,9 m ja; nachgerückt nach ' + M_.nach + ' echten s (nach Vorspulen ' + M_.nach_vor + ' s), im Blick nie']);
}

// ================= T4 Echt mitfahren, T5 Preis =================
{ const f4 = [], f5 = [];
  try {
    const S = welt(41, 86400 + 14 * 3600), T = S.T, x0 = T.stehende()[0], sp = S.W.spieler; sp.x = x0.x; sp.y = x0.y; setze_bar(S.G, 10000, 700);
    // Ziel: das Viertel, dessen Zielplatz 500–1500 m Weg entfernt liegt (eigene Rechnung), nächstes zuerst
    T.einsteigen(); const g0 = summe_geld(S.G), b0 = bar(S.G), k0 = kasse(S.G), w0 = S.G.stand('sp:bar').w;
    let zid = null; for (const z of T.ziele()) if (z.id[0] === 'V') { const r = T.fahre(z.id); if (r.ok) { const p = PL.get(r.platz), a = T.fahrt.taxi.a, e = eigener_weg(a.seg, a.d, p); if (e && e.m > 500 && e.m < 1500) { zid = z.id; M_.ziel = { id: z.id, platz: r.platz, eigen_m: Math.round(e.m) }; break; } T.aussteigen(); S.V.entferne(a); sp.x = x0.x; sp.y = x0.y; T.einsteigen(); } }
    if (!zid) f4.push('Fall leer: kein Ziel 500–1500 m');
    else {
      const a = T.fahrt.taxi.a, zp = PL.get(T.fahrt.zielplatz); let m = 0, alt = S.V.koerper(a), sprung = 0, weg_vom = 0, an = null, runden = 0;
      // vor dem ersten Schritt: das Taxi zählt erst ab jetzt
      an = lauf_echt(S, 400, () => { if (!T.fahrt) return true; runden++; if (S.V.autos.includes(a)) { const q = S.V.koerper(a); const d = Math.hypot(q.x - alt.x, q.y - alt.y); m += d; sprung = Math.max(sprung, d); alt = q; weg_vom = Math.max(weg_vom, Math.hypot(sp.x - q.x, sp.y - q.y)); } });
      if (an === null) f4.push('nicht angekommen (400 s)');
      else {
        // der letzte Schritt bis zum Halt am Platz: der Verkehr nimmt das Taxi in derselben Runde heraus, in der es den Platz erreicht
        if (sprung > SOLL.sprung_max) f4.push('Sprung ' + sprung.toFixed(1) + ' m je Runde'); if (weg_vom > SOLL.mit_tol) f4.push('Spieler bis ' + weg_vom.toFixed(2) + ' m neben der Mitte des Taxis');
        S.W.schritt(); const ge = gehweg(zp), e = ende_ev(S).pop(); if (Math.hypot(sp.x - ge.x, sp.y - ge.y) > 0.3) f4.push('ausgestiegen ' + Math.hypot(sp.x - ge.x, sp.y - ge.y).toFixed(2) + ' m neben der Gehwegseite');
        if (!e || e.daten.grund !== 'ziel') f4.push('Ende ' + JSON.stringify(e && e.daten));
        const V_ = LG.viertel[+zid.slice(1)]; if (N.parken.some(p => innen(V_.p, p.x, p.y)) && !innen(V_.p, zp.x, zp.y)) f4.push('Zielplatz nicht im Viertel ' + V_.n);
        if (Math.hypot(alt.x - zp.x, alt.y - zp.y) > 6) f4.push('letzte Lage ' + Math.hypot(alt.x - zp.x, alt.y - zp.y).toFixed(1) + ' m vom Zielplatz');
        if (!T.stehende().some(x => Math.hypot(x.x - zp.x, x.y - zp.y) < 0.1)) f4.push('Taxi steht nicht am Ziel');
        // T5: Preis nach eigenem Weg, schwarz zuerst, kein Pfennig aus dem Nichts
        const soll = tarif(m, false), ist = b0 - bar(S.G); M_.preis = { m: Math.round(m), soll, ist, s: +(an / 30).toFixed(0) };
        if (Math.abs(ist - soll) > SOLL.runden) f5.push('Preis ' + ist + ' Pf statt ' + soll + ' (Weg ' + m.toFixed(0) + ' m)');
        if (kasse(S.G) - k0 !== ist) f5.push('Kasse +' + (kasse(S.G) - k0) + ' ≠ ' + ist); if (summe_geld(S.G) !== g0) f5.push('Geld aus dem Nichts: ' + (summe_geld(S.G) - g0));
        if (S.G.stand('sp:bar').w !== Math.max(0, w0 - ist)) f5.push('nicht schwarz zuerst (w ' + w0 + ' → ' + S.G.stand('sp:bar').w + ')');
        if (Math.abs(m - M_.ziel.eigen_m) > 25) f4.push('gefahren ' + m.toFixed(0) + ' m, eigener Weg ' + M_.ziel.eigen_m + ' m (Umweg?)');
      }
    }
    // Nacht beidseitig: Vorspulen derselben Strecke um 21:59 und 22:00 (Beginn der Fahrt zählt)
    for (const [uhr, nacht] of [[21 * 3600 + 59 * 60, false], [22 * 3600, true], [5 * 3600 + 59 * 60, true], [6 * 3600, false]]) {
      const S2 = welt(42, 86400 + uhr - 1), T2 = S2.T, x = T2.stehende()[0]; S2.W.spieler.x = x.x; S2.W.spieler.y = x.y; setze_bar(S2.G, 100000, 0); S2.W.schritt();
      T2.einsteigen(); const r = T2.fahre(M_.ziel ? M_.ziel.id : 'V0'); if (!r.ok) { f5.push('Nacht-Fall: ' + r.grund); continue; }
      const a = T2.fahrt.taxi.a, e = eigener_weg(a.seg, a.d, PL.get(r.platz)), b0_ = bar(S2.G), v = T2.vorspulen();
      if (!v.ok || !e) { f5.push('Nacht-Fall vorspulen: ' + (v.grund || 'kein eigener Weg')); continue; }
      const soll = tarif(e.m, nacht); if (Math.abs(b0_ - bar(S2.G) - soll) > SOLL.runden) f5.push((uhr / 3600).toFixed(2) + ' Uhr: ' + (b0_ - bar(S2.G)) + ' Pf statt ' + soll + (nacht ? ' (Nacht)' : ' (Tag)'));
    }
  } catch (e) { f4.push('Fehler: ' + e.message); }
  pruef(PRUEF[3], !f4.length, f4.length ? f4 : ['Spieler in der Mitte des Taxis, kein Sprung über 3 m, Ziel ' + JSON.stringify(M_.ziel) + ' im Viertel, raus auf der Gehwegseite']);
  pruef(PRUEF[4], !f5.length, f5.length ? f5 : ['Preis ' + JSON.stringify(M_.preis) + ' = 3 DM + 1,93 DM/km am eigenen Weg; schwarz zuerst; Kasse = Preis; Geld gleich; 21:59/22:00 und 5:59/6:00 beidseitig']);
}

// ================= T6 Vorspulen =================
{ const f = [];
  try {
    for (const [saat, zid] of [[61, 'V7'], [62, 'V14'], [63, 'T2']]) {
      const S = welt(saat, 86400 + 10 * 3600), T = S.T, x = T.stehende()[0], sp = S.W.spieler; sp.x = x.x; sp.y = x.y; setze_bar(S.G, 100000, 0);
      T.einsteigen(); const r = T.fahre(zid); if (!r.ok) { f.push(zid + ': ' + r.grund); continue; }
      const a = T.fahrt.taxi.a, zp = PL.get(r.platz), e = eigener_weg(a.seg, a.d, zp); if (!e) { f.push(zid + ': kein eigener Weg'); continue; }
      S.stufe = 1; if (T.vorspulen().ok) f.push('mit Fahndung 1 vorgespult'); S.stufe = 0;
      const t0 = S.W.uhr.t, b0 = bar(S.G), v = T.vorspulen(); if (!v.ok) { f.push(zid + ' vorspulen: ' + v.grund); continue; }
      if (Math.abs(S.W.uhr.t - t0 - e.t) > 2) f.push(zid + ': Uhr +' + (S.W.uhr.t - t0) + ' statt ' + e.t.toFixed(0) + ' Spielsekunden');
      if (Math.abs(b0 - bar(S.G) - tarif(e.m, false)) > SOLL.runden) f.push(zid + ': ' + (b0 - bar(S.G)) + ' Pf statt ' + tarif(e.m, false));
      if (S.V.autos.length) f.push(zid + ': Verkehr nicht geräumt (' + S.V.autos.length + ')');
      const ge = gehweg(zp); if (Math.hypot(sp.x - ge.x, sp.y - ge.y) > 0.3) f.push(zid + ': nicht am Ziel ausgestiegen');
      if (T.fahrt) f.push(zid + ': Fahrt läuft weiter');
      (M_.vor = M_.vor || []).push([zid, Math.round(e.m), Math.round(e.t / 60) + ' Spielmin', (b0 - bar(S.G)) / 100]);
    }
    // unterwegs vorspulen: Preis = gefahren + Rest
    { const S = welt(64, 86400 + 10 * 3600), T = S.T, x = T.stehende()[0]; S.W.spieler.x = x.x; S.W.spieler.y = x.y; setze_bar(S.G, 100000, 0);
      T.einsteigen(); const r = T.fahre('V14'); const a = T.fahrt.taxi.a, zp = PL.get(r.platz), e0 = eigener_weg(a.seg, a.d, zp), b0 = bar(S.G);
      lauf_echt(S, 8); const v = T.vorspulen(); if (!v.ok) f.push('unterwegs vorspulen: ' + v.grund); else if (Math.abs(b0 - bar(S.G) - tarif(e0.m, false)) > 2 * SOLL.runden) f.push('unterwegs: ' + (b0 - bar(S.G)) + ' Pf statt rund ' + tarif(e0.m, false)); }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[5], !f.length, f.length ? f : ['Uhr = eigener Weg ÷ (0,7 × Tempo) ±2 Spielsekunden, Preis nach eigenem Weg, Verkehr geräumt, raus am Ziel: ' + JSON.stringify(M_.vor) + '; unterwegs gefahren + Rest; Fahndung 1 nein']);
}

// ================= T7 Aussteigen unterwegs =================
{ const f = [];
  try {
    const S = welt(71, 86400 + 14 * 3600), T = S.T, x = T.stehende()[0], sp = S.W.spieler; sp.x = x.x; sp.y = x.y; setze_bar(S.G, 100000, 0);
    // Ziel mit einer Stelle unterwegs, an der das Taxi langsam wird (Ampel, Vorfahrt) – mehr als 30 m vor dem Zielplatz
    let a = null, zid = null, k2 = null, k = null;
    for (const z of T.ziele()) { if (z.id[0] !== 'V') continue; const S_ = welt(71, 86400 + 14 * 3600); const T_ = S_.T, x_ = T_.stehende()[0]; S_.W.spieler.x = x_.x; S_.W.spieler.y = x_.y; T_.einsteigen(); const r = T_.fahre(z.id); if (!r.ok) continue;
      const a_ = T_.fahrt.taxi.a, zp = PL.get(r.platz); let kk = null; const kk2 = lauf_echt(S_, 150, () => { if (!T_.fahrt) return true; if (kk === null && a_.v > 4) kk = 1; if (kk !== null && a_.v < SOLL.langsam) { const q = S_.V.koerper(a_); return Math.hypot(q.x - zp.x, q.y - zp.y) > 30; } });
      if (kk2 !== null && T_.fahrt) { zid = z.id; break; } }
    if (!zid) f.push('Fall leer: kein Ziel, auf dem das Taxi unterwegs langsam wird');
    else { T.einsteigen(); const r = T.fahre(zid); a = T.fahrt.taxi.a; const zpl = r.platz;
    k = lauf_echt(S, 40, () => a.v > 4); if (k === null) f.push('Fall leer: Taxi wurde nie schneller als 4 m/s');
    else { if (T.aussteigen().ok) f.push('bei ' + a.v.toFixed(1) + ' m/s ausgestiegen'); if (!T.fahrt) f.push('Fahrt nach abgelehntem Aussteigen weg');
      k2 = lauf_echt(S, 150, () => !T.fahrt || (S.V.autos.includes(a) && a.v < SOLL.langsam));
      zid = zpl;
      if (k2 === null || !T.fahrt) f.push('Fall leer: Taxi wurde unterwegs nie langsam (oder kam an)');
      else { const b0 = bar(S.G), m = T.fahrt.m, rr = T.aussteigen(); if (!rr.ok) f.push('bei ' + a.v.toFixed(2) + ' m/s nicht ausgestiegen: ' + rr.grund);
        else { if (Math.abs(b0 - bar(S.G) - tarif(m, false)) > SOLL.runden) f.push('zahlte ' + (b0 - bar(S.G)) + ' statt ' + tarif(m, false));
          const q = S.V.koerper(a); if (Math.hypot(sp.x - q.x, sp.y - q.y) < SOLL.raus_m) f.push('Spieler ' + Math.hypot(sp.x - q.x, sp.y - q.y).toFixed(1) + ' m neben dem Taxi');
          if (S.V.belegt.get(zid) === a.nr || a.parkziel) f.push('Zielplatz bleibt belegt'); if (!T.frei(a)) f.push('Taxi danach nicht frei');
          lauf_echt(S, 30); if (T.stehende().some(x => x.id === T.taxis.find(t => t.a === a)?.id)) f.push('Taxi hielt trotzdem am Ziel'); M_.unterwegs = { m: Math.round(m), pf: b0 - bar(S.G) }; } } } }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[6], !f.length, f.length ? f : ['schnell nein; langsam ja, zahlt den Zähler ' + JSON.stringify(M_.unterwegs) + '; neben dem Taxi; Taxi frei, Zielplatz frei']);
}

// ================= T8 Fahndung und Sperren =================
{ const f = [];
  try {
    const S = welt(81, 86400 + 14 * 3600, { regeln: { p_frei: 1 } }), T = S.T, x = T.stehende()[0], sp = S.W.spieler; sp.x = x.x; sp.y = x.y;
    const z = PD.telefone[0];
    S.stufe = 2; if (T.einsteigen().ok) f.push('Stufe 2 eingestiegen'); if (T.winken().ok) f.push('Stufe 2 gewunken'); sp.x = z[1]; sp.y = z[2]; if (T.anrufen().ok) f.push('Stufe 2 angerufen');
    sp.x = x.x; sp.y = x.y; S.stufe = 0; S.bus = true; if (T.einsteigen().ok) f.push('aus dem Bus eingestiegen'); S.bus = false; S.auto = true; if (T.einsteigen().ok) f.push('aus dem Auto eingestiegen'); S.auto = false;
    S.stufe = 1; const r = T.einsteigen(); if (!r.ok) f.push('Stufe 1 nicht eingestiegen: ' + r.grund);
    else { if (T.einsteigen().ok) f.push('zweimal eingestiegen'); if (T.winken().ok) f.push('im Taxi gewunken'); if (!T.fahre('V3').ok) f.push('Stufe 1 nicht losgefahren'); else if (T.vorspulen().ok) f.push('Stufe 1 vorgespult'); }
    if (T.fahre('V99').ok) f.push('unbekanntes Ziel');
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[7], !f.length, f.length ? f : ['Stufe 2: kein Einsteigen, Winken, Anruf; Stufe 1: einsteigen ja, vorspulen nein; aus Bus/Auto nein; zweimal nein']);
}

// ================= T9 Geld, Plätze, Warten =================
{ const f = [];
  try {
    // zu wenig Bargeld: nichts abgebucht, Forderung offen
    { const S = welt(91, 86400 + 14 * 3600), T = S.T, x = T.stehende()[0]; S.W.spieler.x = x.x; S.W.spieler.y = x.y; setze_bar(S.G, 200, 0);
      T.einsteigen(); T.fahre('V7'); const g0 = summe_geld(S.G), v = T.vorspulen();
      if (!v.ok) f.push('Fall leer: ' + v.grund); else { if (bar(S.G) !== 200 || kasse(S.G) !== 0) f.push('trotz zu wenig Geld abgebucht'); if (T.offen_pf !== v.pf || v.pf <= 200) f.push('offen ' + T.offen_pf + ' statt ' + v.pf);
        S.W.schritt(); if (!S.ev.some(e => e.art === 'fahrpreis_offen')) f.push('kein Ereignis fahrpreis_offen'); if (summe_geld(S.G) !== g0) f.push('Geld verändert'); } }
    // Taxi verschwindet unterwegs (vom Verkehr entfernt): Fahrt endet, Zähler bezahlt
    { const S = welt(92, 86400 + 14 * 3600), T = S.T, x = T.stehende()[0]; S.W.spieler.x = x.x; S.W.spieler.y = x.y; setze_bar(S.G, 100000, 0);
      T.einsteigen(); T.fahre('V7'); lauf_echt(S, 5); const a = T.fahrt.taxi.a, m = T.fahrt.m, b0 = bar(S.G); S.V.entferne(a); S.W.schritt();
      if (T.fahrt) f.push('Fahrt läuft ohne Taxi weiter'); else { S.W.schritt(); const e = ende_ev(S).pop(); if (!e || e.daten.grund !== 'verloren') f.push('Ende ' + JSON.stringify(e && e.daten)); if (Math.abs(b0 - bar(S.G) - tarif(m, false)) > SOLL.runden) f.push('verloren: ' + (b0 - bar(S.G)) + ' statt ' + tarif(m, false)); } }
    // Warten: gewunkenes Taxi 60 echte s, Taxi am Ziel 20 echte s; dann weg; Marken = stehende Taxis
    if (STR) { const S = welt(93, 86400 + 14 * 3600, { regeln: { p_frei: 1 } }), sp = gehweg(STR.p); for (const p of N.parken) if (Math.hypot(p.x - STR.p.x, p.y - STR.p.y) < 60) S.V.belegt.delete(p.id);
      const a = S.V.neu(STR.seg, STR.p.s - 60, { v: 8, klasse: 'taxi', typ: 'taxi' }); a.weg = []; a.ziel = null; S.W.spieler.x = sp.x; S.W.spieler.y = sp.y; S.W.spieler.blick = Math.atan2(S.V.lage(a).y - sp.y, S.V.lage(a).x - sp.x); lauf_echt(S, 0.6);
      const r = S.T.winken(); if (!r.ok) f.push('Warten: Fall leer (' + r.grund + ')');
      else { const an = lauf_echt(S, 40, () => !S.V.autos.includes(a)); const p = PL.get(r.platz), steht = () => S.T.stehende().some(x => Math.hypot(x.x - p.x, x.y - p.y) < 0.1);
        if (an === null) f.push('Warten: kam nicht an'); else { S.W.spieler.x += 600;     // weg: der Platz ist ungesehen
          const weg = lauf_echt(S, 70, () => !steht()); if (weg === null) f.push('gerufenes Taxi wartet über 70 s'); else if (weg / 30 < SOLL.warte_echt - 1.2) f.push('wartete nur ' + (weg / 30).toFixed(1) + ' s');
          if (S.V.belegt.get(p.id) === 'taxi') f.push('Platz nach dem Gehen weiter markiert'); M_.warte = weg === null ? null : +(weg / 30).toFixed(1); } } }
    { const S = welt(94, 86400 + 14 * 3600), T = S.T, x = T.stehende()[0]; S.W.spieler.x = x.x; S.W.spieler.y = x.y; setze_bar(S.G, 100000, 0); T.einsteigen(); const r = T.fahre('V7'); T.vorspulen();
      const p = PL.get(r.platz); S.W.spieler.x += 600; const weg = lauf_echt(S, 40, () => !T.stehende().some(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.1));
      if (weg === null || weg / 30 < SOLL.warte_ziel_echt - 1.2 || weg / 30 > SOLL.warte_ziel_echt + 1) f.push('Taxi am Ziel wartete ' + (weg === null ? 'über 40' : (weg / 30).toFixed(1)) + ' s'); M_.warte_ziel = weg === null ? null : +(weg / 30).toFixed(1);
      let ist = 0; for (const v of S.V.belegt.values()) if (v === 'taxi') ist++; if (ist !== T.stehende().length) f.push('Marken ' + ist + ' ≠ stehende Taxis ' + T.stehende().length);
      const pz = S.W.pruefe(); for (const [k, v] of Object.entries(pz)) if (k.startsWith('taxi.') && v) f.push(k + ' = ' + v); }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[8], !f.length, f.length ? f : ['zu wenig Geld: nichts abgebucht, offen + Ereignis; verloren: Zähler bezahlt; gewunken wartet ' + M_.warte + ' s, am Ziel ' + M_.warte_ziel + ' s; Marken = stehende Taxis']);
}

// ================= T10 Gleichlauf, unberührt =================
{ const f = [];
  try {
    const pr = () => TM.probelauf(K3, V3, TM, G3, JSON.parse(JSON.stringify(N)), OD0, GO, PD.telefone, LG.viertel, 7);
    const a = pr(), b = pr(); if (!a.ein || !a.los || !a.vor) f.push('Probelauf leer ' + JSON.stringify(a)); else if (a.summe !== b.summe) f.push('Prüfsumme ' + a.summe + ' ≠ ' + b.summe);
    M_.probe = a.summe;
    // Verkehr mit Kern (ohne Stände, ohne Handlung) = Verkehr ohne Kern
    const h = ohne => { const S = welt(101, 86400 + 14 * 3600, { blase: true, ohne, staende: [] }); S.W.spieler.x = STAENDE[1].x; S.W.spieler.y = STAENDE[1].y; lauf_echt(S, 90); return hashZ(S.V.zustand()); };
    if (h(true) !== h(false)) f.push('Verkehr mit Taxi-Kern (ohne Handlung) anders');
    const sha = x => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, x))).digest('hex');
    for (const x of ['src/k3/oepnv.js', 'src/k3/mitfahren.js', 'src/k3/verkehr.js', 'src/k3/geld.js', 'src/k3/fahren.js', 'src/k3/fuss.js', 'src/k3/fundament.js', 'tools/welt_motor.html']) {
      let alt = ''; try { alt = cp.execSync('git -C ' + ROOT + ' show 3f05514:' + x + ' | sha1sum', { encoding: 'utf8' }).split(' ')[0]; } catch (e) { alt = '?'; }
      if (alt !== sha(x)) f.push(x + ' geändert');
    }
  } catch (e) { f.push('Fehler: ' + e.message); }
  pruef(PRUEF[9], !f.length, f.length ? f : ['Probelauf zweimal ' + M_.probe + '; Verkehr ohne Handlung gleich; oepnv.js, mitfahren.js, verkehr.js, geld.js, fahren.js, fuss.js, fundament.js, welt_motor.html unverändert (3f05514)']);
}

let n = 0; for (const p of PRUEF) { const ok = erg.get(p) ?? false; if (ok) n++; log((ok ? '  ✔ ' : '  ✗ ') + p + ' – ' + (beleg[p] || []).join(' | ')); }
if (MUT) { console.log('ROT: ' + PRUEF.filter(p => !(erg.get(p) ?? false)).map(p => p.split(' ')[0]).join(',')); process.exit(0); }
console.log('ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen');
if (!OHNE && fs.existsSync(path.join(ROOT, 'test/k3-taxi-mutationen.cjs'))) {
  const MU = require(path.join(ROOT, 'test/k3-taxi-mutationen.cjs')), src = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taxi-'));
  let rot = 0; const fehlt = [], zeilen = [], gruen0 = new Set(PRUEF.filter(p => erg.get(p)).map(p => p.split(' ')[0]));
  const eine = ([name, alt, neu]) => new Promise(res => {
    if (src.split(alt).length !== 2) { res([name, null, 'Stelle nicht genau einmal']); return; }
    const d = fs.mkdtempSync(path.join(tmp, 'm')), k = path.join(d, 'taxi.js'); fs.writeFileSync(k, src.replace(alt, neu));
    cp.execFile('node', [__filename, '--kern', k, '--mutation', '--kurz'], { encoding: 'utf8', timeout: 900000 }, (e, out) => res([name, /ROT: (.*)/.exec(out || ''), e && !out ? 'lädt nicht' : '']));
  });
  (async () => {
    const liste = MU.slice(), erg2 = [];
    const arbeiter = async () => { while (liste.length) erg2.push(await eine(liste.shift())); };
    await Promise.all([arbeiter(), arbeiter()]);
    for (const [name, m, warum] of erg2) {
      const r = m ? m[1].trim().split(',').filter(x => gruen0.has(x)).join(',') : '';
      if (m && r) rot++; else fehlt.push(name + (m ? ' (grün)' : ' (' + (warum || 'lädt nicht') + ' – zählt nicht, F68)'));
      zeilen.push(name + ': ' + (m ? (r || 'grün') : (warum || 'lädt nicht'))); log('  Gegenprobe ' + name + ': ' + (m ? (r || 'GRÜN') : (warum || 'lädt nicht')));
    }
    const txt = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length + ' rot' + (fehlt.length ? ' – nicht erkannt: ' + fehlt.join(', ') : '');
    console.log(txt); fs.writeFileSync(path.join(ROOT, 'art/karte3/taxi-test.txt'), txt + '\n' + zeilen.join('\n') + '\n');
    process.exit(n === PRUEF.length && rot === MU.length ? 0 : 1);
  })();
} else process.exit(n === PRUEF.length ? 0 : 1);
