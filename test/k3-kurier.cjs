// THE BLOCK – Prüfung Kurier vom Kiosk (Paket A7a, Ausbau-Lauf 18 der Spur A, 30.11.2026, Auftrag 2026-11-30-0108-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md).
// Vor dem Kern geschrieben (Regel 14, F27, F73; Ausgangswert art/karte3/kurier-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-kurier-mutationen.cjs.
// Sollwerte in SOLL (F66). Daten wie die Probe-Spieldatei (art/karte3/wirtschaft.json, daten/wirtschaft.json, geld-orte, gehwege – F58). Eine Prüfung stürzt unter keinem verfälschten Kern ab (LA8).
// Aufruf: node test/k3-kurier.cjs [--ohne-gegenproben]      intern: --kern <datei> | --npc <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const K3 = require(path.join(ROOT, 'src/k3/fundament.js')), G3 = require(path.join(ROOT, 'src/k3/geld.js')), W3 = require(path.join(ROOT, 'src/k3/wirtschaft.js')), B3 = require(path.join(ROOT, 'src/k3/betriebe.js'));
const A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const N3 = require(arg('--npc') || path.join(ROOT, 'src/k3/npc.js'));
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const WD = lies('art/karte3/wirtschaft.json'), TAB = lies('daten/wirtschaft.json'), GO = lies('art/karte3/geld-orte.json'), GW = lies('art/karte3/gehwege.json');
const KERN = arg('--kern') || path.join(ROOT, 'src/k3/kurier.js');
const log = MUT ? () => {} : console.log;
const PRUEF = ['K1 Ziele und Angebot', 'K2 Sperren', 'K3 Übergabe und Lohn', 'K4 Frist, Gewahrsam, Festnahme', 'K5 Kiosk pleite, zu, Topf knapp', 'K6 Ereignis und Leute', 'K7 Unberührt und Gleichlauf'];
// ---------- Sollwerte aus dem Bauzettel, Abschnitt 1 (eigene Tabelle des Tests, F66) ----------
const TAG = 86400;
const SOLL = { n: 6, ziel_m: 400, abstand_m: 30, nah_m: 8, tuer_m: 2, auto_m: 8, steht_v: 1, umweg: 1.32, tempo_ms: 4.25, plus_s: 24, je_pf: 1200, mehr_pf: 200, runden_tag: 3, gesucht_ab: 1,
  art: 'kiosk', ereignis: 'job_kurier', ereignis_m: 12, ereignis_s: 60, npc: { hoeren: 0, sehen: 12, klasse: 'job' } };
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Kurier vom Kiosk A7a (test/k3-kurier.cjs) ===');
let KU; try { KU = require(KERN); if (!KU.Kurier) throw new Error('kein Kurier im Modul'); } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kurier-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
// ---------- Hilfen ----------
const kopie = o => JSON.parse(JSON.stringify(o));
const fehlerAus = f => (f.length ? ' · FEHLER ' + f.slice(0, ZEIG).join(' · ') : '');
const nul = o => !!o && Object.values(o).every(v => v === 0);
const tuer = l => l.tuer ? [l.tuer[0], l.tuer[1]] : [l.x, l.y];
const KIOSK = WD.laeden.filter(l => l.art === SOLL.art).sort((a, b) => (a.id < b.id ? -1 : 1));
// Haustüren der Wohnhäuser aus den Daten (Haus mit Bewohnern, Gehwegtür) – unabhängig vom Kern
const HT = new Map(); for (const h of WD.haeuser) if (h.b > 0 && GW.tueren[h.id] !== undefined) { const p = GW.punkte[GW.tueren[h.id]]; HT.set(h.id, [p[0], p[1]]); }
const ANDERS = WD.laeden.find(l => l.art !== SOLL.art && l.art !== 'spaeti');
// eine Welt: Geld, Wirtschaft I, Betriebe, Kurier – jede mit eigener Kopie der Daten (F71); Uhr wie im Spiel (Tempo 30), Start Dienstag 10 Uhr
function welt(o = {}) {
  const wd = kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? (TAG + 10 * 3600), tempo: o.tempo ?? 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false, unterwegs: false, drin: false, auto: null, besch: null, festn: 0 }; let k = null;
  if (o.mitKern !== false) { k = new KU.Kurier({ wirtschaft: w, geld: g, betriebe: b, laeden: wd.laeden, haeuser: wd.haeuser, gehwege: GW, saat: o.saat ?? 1,
    fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin, auto: () => zs.auto, beschaeftigt: () => zs.besch, festnahmen: () => zs.festn });
    W.melde_an('kurier', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, b, k, ev, zs, wd };
}
const an = (W, p, dx = 0) => { W.spieler.x = p[0] + dx; W.spieler.y = p[1]; };
const bar = g => { const B = g.stand('sp:bar'); return { s: B.s, w: B.w }; };
const pool = T => { const P = T.g.stand(T.w.pool.id); return P.s + P.w; };
const frist_s = (von, nach) => Math.hypot(nach[0] - von[0], nach[1] - von[1]) * SOLL.umweg / SOLL.tempo_ms + SOLL.plus_s;
const ok = r => !!(r && r.ok);
const grund = r => (r && !r.ok ? r.grund : r && r.ok ? 'ok' : String(r));
const offenerKiosk = T => KIOSK.find(l => { const L = T.w.laeden.get(l.id), t = T.W.uhr.t, tag = Math.floor(t / TAG); return L && T.w.offen(L, tag, (t - tag * TAG) / 60) && (!T.b.S.get(l.id) || T.b.S.get(l.id).stand === 'offen'); });
// eine Runde annehmen am ersten offenen Kiosk; gibt Kiosk und Runde (Kopie der Ziele)
const starte = T => { const L = offenerKiosk(T); if (!L) return { L: null }; an(T.W, tuer(L)); const r = T.k.annehmen(L.id); return { L, r, R: T.k.runde ? kopie(T.k.runde) : null }; };
const schritte = (T, n = 2) => { for (let i = 0; i < n; i++) T.W.schritt(); };

// ---------- K1 Ziele und Angebot ----------
{
  const f = []; let n6 = 0, anders = 0, maxd = 0, mind = Infinity;
  try {
    const T = welt(), T2 = welt(), T3 = welt({ start: 2 * TAG + 10 * 3600 });
    for (const L of KIOSK) {
      an(T.W, tuer(L)); an(T2.W, tuer(L)); an(T3.W, tuer(L));
      const a = T.k.angebot(L.id), a2 = T2.k.angebot(L.id), a3 = T3.k.angebot(L.id);
      if (!ok(a)) { if (grund(a) !== 'zu') f.push(L.id + ': ' + JSON.stringify(a)); continue; }
      const Z = a.ziele || []; if (Z.length !== SOLL.n) { f.push(L.id + ': ' + Z.length + ' Ziele'); continue; } n6++;
      if (new Set(Z.map(z => z.haus)).size !== SOLL.n) f.push(L.id + ': Haus doppelt');
      for (let i = 0; i < Z.length; i++) { const z = Z[i], h = HT.get(z.haus); if (!h || Math.hypot(h[0] - z.x, h[1] - z.y) > 0.06) { f.push(L.id + ': Ziel ' + z.haus + ' nicht an der Haustür'); continue; }
        const d = Math.hypot(z.x - tuer(L)[0], z.y - tuer(L)[1]); maxd = Math.max(maxd, d); if (d > SOLL.ziel_m) f.push(L.id + ': Ziel ' + z.haus + ' ' + d.toFixed(0) + ' m');
        for (let j = 0; j < i; j++) { const e = Math.hypot(Z[j].x - z.x, Z[j].y - z.y); mind = Math.min(mind, e); if (e < SOLL.abstand_m) f.push(L.id + ': Ziele ' + e.toFixed(1) + ' m auseinander'); } }
      if (!ok(a2) || JSON.stringify(a2.ziele) !== JSON.stringify(Z)) f.push(L.id + ': zwei gleiche Welten, andere Ziele');
      // Lohn je Päckchen im Angebot: 12, 14, 16 … DM
      if (JSON.stringify(a.lohn_pf) !== JSON.stringify(Array.from({ length: SOLL.n }, (_, i) => SOLL.je_pf + i * SOLL.mehr_pf))) f.push(L.id + ': Lohn ' + JSON.stringify(a.lohn_pf));
      if (ok(a3) && JSON.stringify(a3.ziele) !== JSON.stringify(Z)) anders++;
    }
    if (n6 < KIOSK.length * 0.8) f.push('nur ' + n6 + ' von ' + KIOSK.length + ' Kiosken mit Angebot (offen um 10 Uhr)');
    if (anders < n6 * 0.8) f.push('anderer Tag, gleiche Ziele (' + anders + ' von ' + n6 + ' anders)');
    // Ablehnungen: unbekannt, kein Kiosk, 8,1 m, zu (nachts)
    // 8,1 m von der Tür, weg von der Mitte des Ladens (so ist auch die Mitte weiter als 8 m)
    const L0 = offenerKiosk(T), t0 = tuer(L0), dl = Math.hypot(t0[0] - L0.x, t0[1] - L0.y), u = dl > 0.01 ? [(t0[0] - L0.x) / dl, (t0[1] - L0.y) / dl] : [1, 0], weg = d => { T.W.spieler.x = t0[0] + u[0] * d; T.W.spieler.y = t0[1] + u[1] * d; };
    weg(SOLL.nah_m + 0.1); if (grund(T.k.annehmen(L0.id)) !== 'zu_weit') f.push('8,1 m: ' + grund(T.k.annehmen(L0.id)));
    weg(SOLL.nah_m - 0.1); if (grund(T.k.angebot(L0.id)) !== 'ok') f.push('7,9 m: ' + grund(T.k.angebot(L0.id)));
    if (grund(T.k.annehmen('L999999')) !== 'nicht_moeglich') f.push('unbekannt: ' + grund(T.k.annehmen('L999999')));
    an(T.W, tuer(ANDERS)); if (grund(T.k.annehmen(ANDERS.id)) !== 'kein_kiosk') f.push('anderer Laden: ' + grund(T.k.annehmen(ANDERS.id)));
    { const N = welt({ start: TAG + 3 * 3600 }), Lz = KIOSK.find(l => { const L = N.w.laeden.get(l.id); return !N.w.offen(L, 1, 180); }); if (!Lz) f.push('Fall leer: kein Kiosk um 3 Uhr zu');
      else { an(N.W, tuer(Lz)); if (grund(N.k.annehmen(Lz.id)) !== 'zu') f.push('nachts zu: ' + grund(N.k.annehmen(Lz.id))); } }
    if (!nul(T.g.pruefe()) || T.k.runde) f.push('Angebot bucht oder beginnt etwas');
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[0], !f.length, n6 + ' Kioske mit 6 Zielen an Haustüren bis ' + maxd.toFixed(0) + ' m, mindestens ' + (isFinite(mind) ? mind.toFixed(0) : '–') + ' m auseinander; fest je Tag, anderer Tag andere Ziele; Lohn 12–22 DM' + fehlerAus(f));
}

// ---------- K2 Sperren ----------
{
  const f = [];
  try {
    const fall = (name, setze, soll) => { const T = welt(), L = offenerKiosk(T); an(T.W, tuer(L)); setze(T.zs, T); const g0 = JSON.stringify(bar(T.g)), r = T.k.annehmen(L.id);
      if (grund(r) !== soll || T.k.runde || JSON.stringify(bar(T.g)) !== g0) f.push(name + ': ' + grund(r) + ' statt ' + soll); };
    fall('gesucht', zs => { zs.stufe = SOLL.gesucht_ab; }, 'gesucht');
    fall('Gewahrsam', zs => { zs.gewahrsam = true; }, 'gewahrsam'); fall('Fahrgast', zs => { zs.unterwegs = true; }, 'unterwegs'); fall('drinnen', zs => { zs.drin = true; }, 'drinnen');
    for (const b of ['schicht', 'tagelohn', 'musik', 'auftrag']) fall('beschäftigt ' + b, zs => { zs.besch = b; }, b);
    // Gegenstück: frei, Stufe 0 → Runde beginnt
    { const T = welt(), { r } = starte(T); if (!ok(r) || !T.k.runde) f.push('frei: ' + JSON.stringify(r)); else { if (grund(T.k.annehmen(T.k.runde.kiosk)) !== 'laeuft') f.push('zweite Runde zugleich: ' + grund(T.k.annehmen(T.k.runde.kiosk))); } }
    // höchstens 3 Runden je Kiosk und Spieltag (aufgegeben zählt), am nächsten Tag wieder
    { const T = welt(), L = offenerKiosk(T); an(T.W, tuer(L)); let n = 0; for (let i = 0; i < SOLL.runden_tag + 1; i++) { const r = T.k.annehmen(L.id); if (ok(r)) { n++; T.k.aufgeben(); schritte(T); } else if (i === SOLL.runden_tag && grund(r) !== 'genug_heute') f.push('4. Runde: ' + grund(r)); }
      if (n !== SOLL.runden_tag) f.push(n + ' Runden am Tag statt ' + SOLL.runden_tag);
      const K2 = KIOSK.find(l => l.id !== L.id && T.w.offen(T.w.laeden.get(l.id), Math.floor(T.W.uhr.t / TAG), (T.W.uhr.t % TAG) / 60)); if (K2) { an(T.W, tuer(K2)); const r = T.k.annehmen(K2.id); if (!ok(r)) f.push('anderer Kiosk am selben Tag: ' + grund(r)); else T.k.aufgeben(); an(T.W, tuer(L)); }
      T.W.uhr.t = (Math.floor(T.W.uhr.t / TAG) + 1) * TAG + 10 * 3600; schritte(T); an(T.W, tuer(L)); const r = T.k.annehmen(L.id); if (!ok(r)) f.push('nächster Tag: ' + grund(r)); }
    // Lauf 19 (E4): beginnt während der Runde eine andere Tätigkeit (Schicht, Tagelohn, Musik, Telefon-Auftrag), endet die Runde – kein Lohn danach (eine Tätigkeit zur Zeit, beide Richtungen)
    for (const bz of ['schicht', 'tagelohn', 'musik', 'auftrag']) { const T = welt(), q = starte(T); if (!ok(q.r)) { f.push('Fall leer: Runde (' + bz + ')'); continue; }
      T.zs.besch = bz; schritte(T); const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T); T.zs.besch = null; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'andere_taetigkeit') f.push(bz + ' während der Runde: Runde ' + (T.k.runde ? 'läuft' : 'zu Ende') + ', +' + (bar(T.g).s - v0) + ', Ende ' + JSON.stringify(T.k.zuletzt && T.k.zuletzt.ende)); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[1], !f.length, 'nicht gesucht, im Gewahrsam, als Fahrgast, drinnen, bei Schicht, Tagelohn, Musik, Telefon-Auftrag; eine Runde zur Zeit; höchstens 3 je Kiosk und Tag; beginnt eine andere Tätigkeit, endet die Runde' + fehlerAus(f));
}

// ---------- K3 Übergabe und Lohn ----------
{
  const f = []; let summe = 0;
  try {
    const T = welt(), { L, r, R } = starte(T); if (!ok(r) || !R) throw new Error('Runde beginnt nicht: ' + JSON.stringify(r));
    const kasse = T.w.laeden.get(L.id).kasse, ks0 = T.g.stand(kasse).s + T.g.stand(kasse).w;
    for (let i = 0; i < SOLL.n; i++) {
      const z = R.ziele[i], soll = SOLL.je_pf + i * SOLL.mehr_pf;
      // falsche Tür (das übernächste Ziel) und 2,1 m: nichts
      if (i + 1 < SOLL.n) { an(T.W, [R.ziele[i + 1].x, R.ziele[i + 1].y]); schritte(T); if (T.k.runde.i !== i) f.push('Päckchen ' + (i + 1) + ' an der falschen Tür übergeben'); }
      an(T.W, [z.x, z.y], SOLL.tuer_m + 0.1); schritte(T); if (T.k.runde.i !== i) f.push('Päckchen ' + (i + 1) + ' aus 2,1 m übergeben');
      const v0 = bar(T.g), p0 = pool(T); an(T.W, [z.x, z.y], SOLL.tuer_m - 0.05); schritte(T, 1); const v1 = bar(T.g);
      if (v1.s - v0.s !== soll || v1.w !== v0.w || p0 - pool(T) !== soll) f.push('Päckchen ' + (i + 1) + ': +' + (v1.s - v0.s) + ' Pf sauber (soll ' + soll + '), schwarz ' + (v1.w - v0.w) + ', Topf −' + (p0 - pool(T)));
      summe += v1.s - v0.s; schritte(T, 1);
    }
    if (T.k.runde) f.push('Runde läuft nach 6 Päckchen weiter'); if (!T.k.zuletzt || T.k.zuletzt.ende !== 'fertig') f.push('Ende: ' + JSON.stringify(T.k.zuletzt));
    const ks1 = T.g.stand(kasse).s + T.g.stand(kasse).w; if (ks1 !== ks0) f.push('Kasse des Kiosks ' + (ks1 - ks0) + ' Pf anders');
    if (summe !== Array.from({ length: SOLL.n }, (_, i) => SOLL.je_pf + i * SOLL.mehr_pf).reduce((a, b) => a + b, 0)) f.push('Summe ' + summe);
    if (!nul(T.g.pruefe()) || !nul(T.k.pruefe())) f.push('Prüfung ' + JSON.stringify([T.g.pruefe(), T.k.pruefe()]));
    // im Auto: bis 8 m und langsamer als 1 m/s übergeben; schneller oder weiter nicht
    { const T2 = welt(), q = starte(T2); if (!ok(q.r)) throw new Error('Runde (Auto)'); const z = q.R.ziele[0];
      T2.zs.auto = { id: 'A1', v: SOLL.steht_v + 0.5 }; an(T2.W, [z.x, z.y], SOLL.auto_m - 0.5); schritte(T2); if (T2.k.runde.i !== 0) f.push('aus dem fahrenden Auto übergeben');
      T2.zs.auto = { id: 'A1', v: 0.4 }; an(T2.W, [z.x, z.y], SOLL.auto_m + 0.1); schritte(T2); if (T2.k.runde.i !== 0) f.push('im Auto aus 8,1 m übergeben');
      an(T2.W, [z.x, z.y], SOLL.auto_m - 0.1); const v0 = bar(T2.g); schritte(T2); if (T2.k.runde.i !== 1 || bar(T2.g).s - v0.s !== SOLL.je_pf) f.push('im stehenden Auto 7,9 m: i ' + T2.k.runde.i + ', +' + (bar(T2.g).s - v0.s));
      // im Auto zählt nur das Auto: zu Fuß-Grenze 2 m gilt nicht für das Auto, Auto-Grenze 8 m nicht zu Fuß
      T2.zs.auto = null; const z2 = q.R.ziele[1]; an(T2.W, [z2.x, z2.y], 3); schritte(T2); if (T2.k.runde.i !== 1) f.push('zu Fuß aus 3 m übergeben'); }
    // als Fahrgast (Bus, Bahn, Taxi) oder von drinnen an der Tür: keine Übergabe
    { const T4 = welt(), q = starte(T4), z = q.R.ziele[0]; an(T4.W, [z.x, z.y]); T4.zs.unterwegs = true; schritte(T4); if (T4.k.runde.i !== 0) f.push('als Fahrgast übergeben'); T4.zs.unterwegs = false;
      T4.zs.drin = true; schritte(T4); if (T4.k.runde.i !== 0) f.push('von drinnen übergeben'); T4.zs.drin = false; schritte(T4); if (T4.k.runde.i !== 1) f.push('danach zu Fuß nicht übergeben'); }
    // aufgeben: kein Geld mehr, Runde zu Ende
    { const T3 = welt(), q = starte(T3); const v0 = bar(T3.g); const a = T3.k.aufgeben(); const z = q.R.ziele[0]; an(T3.W, [z.x, z.y]); schritte(T3);
      if (!ok(a) || T3.k.runde || bar(T3.g).s !== v0.s || !T3.k.zuletzt || T3.k.zuletzt.ende !== 'aufgegeben') f.push('aufgeben: ' + JSON.stringify([a, T3.k.zuletzt])); if (grund(T3.k.aufgeben()) !== 'keine_runde') f.push('zweimal aufgeben'); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[2], !f.length, '6 Päckchen der Reihe nach an der Haustür (zu Fuß 2 m, im stehenden Auto 8 m): ' + (summe / 100) + ' DM sauber aus dem Topf der Bewohner über die Kasse des Kiosks; aufgeben' + fehlerAus(f));
}

// ---------- K4 Frist, Gewahrsam, Festnahme ----------
{
  const f = [];
  try {
    // Frist des ersten Päckchens: Weg vom Kiosk ÷ 4,25 m/s × 1,32 + 24 s (echte Sekunden × Tempo), knapp davor geschafft, knapp danach verpasst
    for (const [name, dt, soll] of [['1 s vor der Frist', -1, true], ['1 s nach der Frist', +1, false]]) {
      const T = welt(), q = starte(T); if (!ok(q.r)) throw new Error('Runde'); const z = q.R.ziele[0], fr = frist_s(tuer(q.L), [z.x, z.y]) * T.W.uhr.tempo;
      if (Math.abs(q.R.bis_t - (q.R.seit + fr)) > T.W.uhr.tempo * 0.5) f.push('Frist ' + ((q.R.bis_t - q.R.seit) / T.W.uhr.tempo).toFixed(1) + ' s statt ' + (fr / T.W.uhr.tempo).toFixed(1));
      an(T.W, [z.x + 50, z.y]); const ziel = q.R.bis_t + dt * T.W.uhr.tempo; while (T.W.uhr.t + T.W.uhr.tempo / 30 < ziel) T.W.schritt();
      an(T.W, [z.x, z.y]); const v0 = bar(T.g); T.W.schritt(); T.W.schritt(); const geschafft = bar(T.g).s - v0.s === SOLL.je_pf;
      if (geschafft !== soll) f.push(name + ': ' + (geschafft ? 'bezahlt' : 'nicht bezahlt') + ', Runde ' + JSON.stringify(T.k.zuletzt));
      if (!soll && (T.k.runde || !T.k.zuletzt || T.k.zuletzt.ende !== 'zu_spaet')) f.push(name + ': Runde nicht mit „zu_spaet“ beendet');
      // nach der verpassten Frist bringt auch das nächste Ziel nichts
      if (!soll) { const z2 = q.R.ziele[1]; an(T.W, [z2.x, z2.y]); const v1 = bar(T.g).s; schritte(T); if (bar(T.g).s !== v1) f.push('nach verpasster Frist bezahlt'); }
    }
    // Vorspulen über die Frist, ohne an der Tür zu sein (Zeitsprung: Uhr direkt, LA7) → verpasst
    { const T = welt(), q = starte(T); T.W.uhr.t = q.R.bis_t + 10 * T.W.uhr.tempo; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (bar(T.g).s !== v0 || T.k.runde) f.push('Zeitsprung über die Frist: bezahlt oder Runde läuft'); }
    // nach dem ersten Päckchen beginnt die Frist des zweiten an der ersten Tür
    { const T = welt(), q = starte(T), z = q.R.ziele[0], z2 = q.R.ziele[1]; an(T.W, [z.x, z.y]); schritte(T); const R2 = T.k.runde; if (!R2 || R2.i !== 1) f.push('zweites Päckchen: ' + JSON.stringify(R2));
      else { const fr = frist_s([z.x, z.y], [z2.x, z2.y]) * T.W.uhr.tempo; if (Math.abs(R2.bis_t - (R2.seit + fr)) > T.W.uhr.tempo * 0.5) f.push('Frist des zweiten ' + ((R2.bis_t - R2.seit) / T.W.uhr.tempo).toFixed(1) + ' s statt ' + (fr / T.W.uhr.tempo).toFixed(1)); } }
    // Gewahrsam beendet die Runde; Festnahme (Zähler, auch wenn der Gewahrsam schon vorbei ist – LA7) ebenso
    { const T = welt(), q = starte(T); T.zs.gewahrsam = true; schritte(T); T.zs.gewahrsam = false; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'gewahrsam') f.push('Gewahrsam: ' + JSON.stringify(T.k.zuletzt)); }
    { const T = welt(), q = starte(T); T.zs.festn = 1; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'festnahme') f.push('Festnahme (Zähler): ' + JSON.stringify(T.k.zuletzt)); }
    // gesucht während der Runde: die Runde läuft weiter (nur der Beginn ist gesperrt)
    { const T = welt(), q = starte(T); T.zs.stufe = 2; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T); if (bar(T.g).s - v0 !== SOLL.je_pf) f.push('gesucht während der Runde: nicht bezahlt'); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[3], !f.length, 'Frist je Päckchen nach dem Weg (1 s davor geschafft, 1 s danach verpasst, auch im Zeitsprung), Gewahrsam und Festnahme beenden die Runde' + fehlerAus(f));
}

// ---------- K5 Kiosk pleite, zu, Topf knapp ----------
{
  const f = [];
  try {
    // Pleite des Kiosks während der Runde: Runde zu Ende, nichts mehr bezahlt
    { const T = welt(), q = starte(T); const p = T.b.pleite_erzwingen(q.L.id); if (!ok(p)) f.push('Fall leer: Pleite nicht erzwungen ' + JSON.stringify(p)); else { schritte(T); const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'kiosk_weg') f.push('Pleite: ' + JSON.stringify(T.k.zuletzt));
      // Lauf 19: am pleiten Kiosk beginnt keine neue Runde (Grund „zu“; die Pleite nimmt dem Laden auch die Öffnungszeiten – betriebe.js L.auf = null)
      an(T.W, tuer(q.L)); { const r = T.k.annehmen(q.L.id); if (grund(r) !== 'zu' || T.k.runde) f.push('Annehmen am pleiten Kiosk: ' + grund(r)); } } }
    // Ladenschluss während der Runde: die Päckchen sind unterwegs, die Runde läuft weiter
    { const T = welt(), q = starte(T), L = T.w.laeden.get(q.L.id); let t = T.W.uhr.t; const tag = Math.floor(t / TAG); let n = 0;
      while (T.w.offen(L, tag, (T.W.uhr.t - tag * TAG) / 60) && n++ < 2000) T.W.uhr.t += 600;
      if (n >= 2000) f.push('Fall leer: Kiosk schließt nicht'); else { T.k.runde.bis_t = T.W.uhr.t + 3600; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T); if (bar(T.g).s - v0 !== SOLL.je_pf) f.push('nach Ladenschluss nicht bezahlt'); } }
    // Topf der Bewohner hat nur 5 DM sauber: 5 DM, Rest gekürzt (gezählt), nie Schwarzgeld
    { const T = welt(), q = starte(T), pid = T.w.pool.id, P = T.g.stand(pid); T.g.vernichte(pid, P.s - 500, 'entwickler', { wie: 'nur_sauber' }); T.g.schoepfe(pid, 100000, 'w', 'entwickler');
      const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g); schritte(T); const v1 = bar(T.g);
      if (v1.s - v0.s !== 500 || v1.w !== v0.w || !T.k.z || T.k.z.gekuerzt_pf !== SOLL.je_pf - 500) f.push('Topf knapp: +' + (v1.s - v0.s) + ' sauber, +' + (v1.w - v0.w) + ' schwarz, gekürzt ' + (T.k.z && T.k.z.gekuerzt_pf));
      if (!nul(T.g.pruefe())) f.push('geld.pruefe (knapp) ' + JSON.stringify(T.g.pruefe())); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[4], !f.length, 'Pleite beendet die Runde, Ladenschluss nicht; knapper Topf kürzt den Lohn (sauber, nie schwarz aufgefüllt)' + fehlerAus(f));
}

// ---------- K6 Ereignis und Leute ----------
{
  const f = [];
  try {
    const A = N3.ARTEN && N3.ARTEN[SOLL.ereignis]; if (!A || A.klasse !== SOLL.npc.klasse || A.sehen !== SOLL.npc.sehen || A.hoeren !== SOLL.npc.hoeren) f.push('npc.js ARTEN.' + SOLL.ereignis + ': ' + JSON.stringify(A));
    const T = welt(), q = starte(T); schritte(T, 3); const n0 = T.ev.filter(e => e.art === SOLL.ereignis).length; if (n0) f.push('Ereignis ohne Übergabe (' + n0 + ')');
    const z = q.R.ziele[0]; an(T.W, [z.x, z.y], SOLL.tuer_m + 0.5); schritte(T, 3); if (T.ev.some(e => e.art === SOLL.ereignis)) f.push('Ereignis ohne Übergabe (2,5 m)');
    an(T.W, [z.x, z.y]); schritte(T, 3); const E = T.ev.filter(e => e.art === SOLL.ereignis);
    if (E.length !== 1) f.push(E.length + ' Ereignisse nach einer Übergabe'); else { const e = E[0]; if (Math.hypot(e.x - z.x, e.y - z.y) > 0.1 || e.reichweite !== SOLL.ereignis_m || e.dauer !== SOLL.ereignis_s || e.von !== 'kurier') f.push('Ereignis ' + JSON.stringify(e)); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[5], !f.length, 'job_kurier an der Haustür nach jeder Übergabe (12 m, 60 s), nie ohne; Leute I kennt die Art (sehen 12 m)' + fehlerAus(f));
}

// ---------- K7 Unberührt und Gleichlauf ----------
{
  const f = []; let ps = '';
  try {
    // 3 Spieltage ohne Handlung: alle Töpfe wie ohne Kern
    const A = welt({ tempo: 1800 }), B = welt({ mitKern: false, tempo: 1800 }); A.W.laufe(3 * TAG); B.W.laufe(3 * TAG);
    const ta = [...A.g.toepfe()].map(t => t.id + ':' + t.s + ':' + t.w).join(','), tb = [...B.g.toepfe()].map(t => t.id + ':' + t.s + ':' + t.w).join(','); if (ta !== tb) f.push('Kern ohne Handlung ändert Töpfe');
    // zwei gleiche Welten mit Runde: gleiche Prüfsumme; Runde ändert die Prüfsumme
    const C = welt(), D = welt(), E = welt(); starte(C); starte(D); schritte(C, 5); schritte(D, 5); schritte(E, 5); ps = C.W.pruefsumme();
    if (ps !== D.W.pruefsumme()) f.push('zwei gleiche Welten, andere Prüfsumme'); if (ps === E.W.pruefsumme()) f.push('Prüfsumme sieht die Runde nicht');
    // Lauf 19: Runde an einem anderen Kiosk → andere Prüfsumme; nach dem Aufgeben an verschiedenen Kiosken (heute je Kiosk verbraucht) → andere Prüfsumme
    { const P = welt(), Q = welt(), L1 = offenerKiosk(P), L2 = KIOSK.find(l => l.id !== L1.id && P.w.offen(P.w.laeden.get(l.id), Math.floor(P.W.uhr.t / TAG), (P.W.uhr.t % TAG) / 60) && P.k.angebot && (an(P.W, tuer(l)), ok(P.k.angebot(l.id))));
      if (!L2) f.push('Fall leer: zweiter offener Kiosk'); else {
        an(P.W, tuer(L1)); an(Q.W, tuer(L2)); const r1 = P.k.annehmen(L1.id), r2 = Q.k.annehmen(L2.id); an(P.W, [0, 0]); an(Q.W, [0, 0]); schritte(P, 2); schritte(Q, 2);
        if (!ok(r1) || !ok(r2)) f.push('Fall leer: Runden ' + grund(r1) + '/' + grund(r2)); else { if (P.W.pruefsumme() === Q.W.pruefsumme()) f.push('Runde an anderem Kiosk, gleiche Prüfsumme');
          P.k.aufgeben(); Q.k.aufgeben(); schritte(P, 2); schritte(Q, 2); if (P.W.pruefsumme() === Q.W.pruefsumme()) f.push('nach dem Aufgeben an anderem Kiosk gleiche Prüfsumme (verbrauchte Runden je Kiosk fehlen)'); } } }
    // Lauf 19: dieselbe Runde zu anderer Zeit angenommen (gleiche Uhr danach, gleiche Zähler) → andere Prüfsumme (Frist und Beginn der Runde gehören zum Stand)
    { const P = welt(), Q = welt(), L1 = offenerKiosk(P); an(P.W, tuer(L1)); an(Q.W, tuer(L1)); const r1 = P.k.annehmen(L1.id); schritte(P, 30); schritte(Q, 30); const r2 = Q.k.annehmen(L1.id);
      if (!ok(r1) || !ok(r2)) f.push('Fall leer: Runden zu anderer Zeit ' + grund(r1) + '/' + grund(r2)); else if (P.W.uhr.t !== Q.W.uhr.t) f.push('Fall leer: Uhren verschieden'); else if (P.W.pruefsumme() === Q.W.pruefsumme()) f.push('Runde zu anderer Zeit, gleiche Prüfsumme'); }
    const za = C.k.zustand(); if (!Array.isArray(za) || za.some(x => typeof x !== 'number' || !isFinite(x))) f.push('zustand() keine Zahlenliste');
    if (!nul(C.k.pruefe())) f.push('pruefe ' + JSON.stringify(C.k.pruefe()));
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[6], !f.length, '3 Spieltage ohne Handlung wie ohne Kern; Prüfsumme fest und sieht die Runde' + fehlerAus(f));
}

const gruen = erg.filter(e => e.ok).length;
if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
// ---------- Gegenproben (je Mutation ein Kindprozess, 2 zugleich) ----------
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-kurier-mutationen.cjs'))) {
  const MU = require('./k3-kurier-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kurier-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2, LA29)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-kurier-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1; if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + path.basename(datei)); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('npc.js') ? '--npc' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/kurier-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
