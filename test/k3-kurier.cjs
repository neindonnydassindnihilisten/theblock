// THE BLOCK – Prüfung Kurier vom Kiosk (Paket A7a, Ausbau-Lauf 18–19 der Spur A, 30.11.2026, Aufträge 2026-11-30-0108-ausbau-a und 2026-11-30-0558-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md).
// Fassung 3 der Prüfung (Lauf 19, nach dem zweiten Prüfer): Kette 35–110 m, Tempo 3,5/6,0 m/s, schnell bis +50 %, 3 Runden je Spieltag für den Spieler, Auskunft zählt nichts; Fälle für seine grünen Varianten.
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
const SOLL = { n: 6,   /* Lohn 5 DM, +1 DM: Auftrag 2026-12-02-2104-kurier (E6, 30.11.) */ schritt_min_m: 35, schritt_max_m: 110, abstand_m: 30, nah_m: 8, tuer_m: 2, auto_m: 8, steht_v: 1, umweg: 1.32, tempo_ms: 3.5, tempo_auto_ms: 6.0, plus_s: 24, je_pf: 500, mehr_pf: 100, schnell: 0.5,
  runden_tag: 3, gesucht_ab: 1, art: 'kiosk', ereignis: 'job_kurier', ereignis_m: 12, ereignis_s: 60, npc: { hoeren: 0, sehen: 12, klasse: 'job' }, abdeckung: 0.8 };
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
function welt(o = {}) {   // o.regeln: überschreibt REGELN des Kerns (nur für Grenzfälle der Daten)
  const wd = kopie(WD), W = new K3.Welt({ saat: o.saat ?? 1, uhr: { start: o.start ?? (TAG + 10 * 3600), tempo: o.tempo ?? 30 } }), g = new G3.Geld({ orte: kopie(GO) }), w = new W3.Wirtschaft({ daten: wd, tabellen: TAB, geld: g });
  W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
  const b = new B3.Betriebe({ wirtschaft: w, geld: g, tabellen: TAB, daten: wd }); W.melde_an('betriebe', 'folgen', b); b.verbinde(W);
  const zs = { stufe: 0, gewahrsam: false, unterwegs: false, drin: false, auto: null, besch: null, festn: 0 }; let k = null;
  if (o.mitKern !== false) { k = new KU.Kurier({ wirtschaft: w, geld: g, betriebe: b, laeden: wd.laeden, haeuser: wd.haeuser, gehwege: GW, saat: o.saat ?? 1, regeln: o.regeln,
    fahndung: () => zs.stufe, gewahrsam: () => zs.gewahrsam, unterwegs: () => zs.unterwegs, drin: () => zs.drin, auto: () => zs.auto, beschaeftigt: () => zs.besch, festnahmen: () => zs.festn });
    W.melde_an('kurier', 'folgen', k); k.verbinde(W); }
  W.spieler = { x: 0, y: 0, blick: 0 };
  const ev = []; W.ereignisse.hoere(e => ev.push(Object.assign({ tt: W.uhr.t }, e)));
  return { W, g, w, b, k, ev, zs, wd };
}
const an = (W, p, dx = 0) => { W.spieler.x = p[0] + dx; W.spieler.y = p[1]; };
const bar = g => { const B = g.stand('sp:bar'); return { s: B.s, w: B.w }; };
const pool = T => { const P = T.g.stand(T.w.pool.id); return P.s + P.w; };
const frist_s = (von, nach, auto = false) => Math.hypot(nach[0] - von[0], nach[1] - von[1]) * SOLL.umweg / (auto ? SOLL.tempo_auto_ms : SOLL.tempo_ms) + SOLL.plus_s;
// Lohn eines Päckchens nach dem Bauzettel: (12 + 2 × geschaffte) DM × (1 + 0,5 × Rest der Frist ÷ Frist), auf 10 Pf
const lohnSoll = (i, rest, ganz) => Math.round((SOLL.je_pf + i * SOLL.mehr_pf) * (1 + SOLL.schnell * Math.min(1, Math.max(0, rest / ganz))) / 10) * 10;
const ok = r => !!(r && r.ok);
const grund = r => (r && !r.ok ? r.grund : r && r.ok ? 'ok' : String(r));
const offenerKiosk = T => KIOSK.find(l => { const L = T.w.laeden.get(l.id), t = T.W.uhr.t, tag = Math.floor(t / TAG); return L && T.w.offen(L, tag, (t - tag * TAG) / 60) && (!T.b.S.get(l.id) || T.b.S.get(l.id).stand === 'offen'); });
// eine Runde annehmen am ersten offenen Kiosk; gibt Kiosk und Runde (Kopie der Ziele)
const starte = T => { const L = offenerKiosk(T); if (!L) return { L: null }; an(T.W, tuer(L)); const r = T.k.annehmen(L.id); return { L, r, R: T.k.runde ? kopie(T.k.runde) : null }; };
const schritte = (T, n = 2) => { for (let i = 0; i < n; i++) T.W.schritt(); };


// ---------- K1 Ziele und Angebot ----------
{
  const f = []; let n6 = 0, anders = 0, maxs = 0, mins = Infinity, mind = Infinity;
  try {
    const T = welt(), T2 = welt(), T3 = welt({ start: 2 * TAG + 10 * 3600 });
    for (const L of KIOSK) {
      an(T.W, tuer(L)); an(T2.W, tuer(L)); an(T3.W, tuer(L));
      const a = T.k.angebot(L.id), a2 = T2.k.angebot(L.id), a3 = T3.k.angebot(L.id);
      if (!ok(a)) { if (grund(a) !== 'zu' && grund(a) !== 'keine_ziele') f.push(L.id + ': ' + JSON.stringify(a)); continue; }
      const Z = a.ziele || []; if (Z.length !== SOLL.n) { f.push(L.id + ': ' + Z.length + ' Ziele'); continue; } n6++;
      if (new Set(Z.map(z => z.haus)).size !== SOLL.n) f.push(L.id + ': Haus doppelt');
      let von = tuer(L);
      for (let i = 0; i < Z.length; i++) { const z = Z[i], h = HT.get(z.haus); if (!h || Math.hypot(h[0] - z.x, h[1] - z.y) > 0.06) { f.push(L.id + ': Ziel ' + z.haus + ' nicht an der Haustür'); continue; }
        // Kette: jedes Ziel 35–110 m vom vorigen Punkt (zuerst die Kiosktür)
        const s = Math.hypot(z.x - von[0], z.y - von[1]); maxs = Math.max(maxs, s); mins = Math.min(mins, s); if (s < SOLL.schritt_min_m || s > SOLL.schritt_max_m) f.push(L.id + ': Schritt ' + (i + 1) + ' ' + s.toFixed(1) + ' m');
        von = [z.x, z.y];
        for (let j = 0; j < i; j++) { const e = Math.hypot(Z[j].x - z.x, Z[j].y - z.y); mind = Math.min(mind, e); if (e < SOLL.abstand_m) f.push(L.id + ': Ziele ' + e.toFixed(1) + ' m auseinander'); } }
      if (!ok(a2) || JSON.stringify(a2.ziele) !== JSON.stringify(Z)) f.push(L.id + ': zwei gleiche Welten, andere Ziele');
      // Lohn je Päckchen im Angebot (ohne Zuschlag): 12, 14, 16 … DM
      if (JSON.stringify(a.lohn_pf) !== JSON.stringify(Array.from({ length: SOLL.n }, (_, i) => SOLL.je_pf + i * SOLL.mehr_pf))) f.push(L.id + ': Lohn ' + JSON.stringify(a.lohn_pf));
      if (ok(a3) && JSON.stringify(a3.ziele) !== JSON.stringify(Z)) anders++;
    }
    if (n6 < KIOSK.length * SOLL.abdeckung) f.push('nur ' + n6 + ' von ' + KIOSK.length + ' Kiosken mit Angebot (offen um 10 Uhr)');
    if (anders < n6 * 0.8) f.push('anderer Tag, gleiche Ziele (' + anders + ' von ' + n6 + ' anders)');
    // die Auskunft zählt und bucht nichts (die Anzeige fragt sie in jedem Bild; zweiter Prüfer Befund 11)
    { const z0 = JSON.stringify(T.k.z), p0 = T.W.pruefsumme(); const L0 = KIOSK[0]; an(T.W, [0, 0]); for (let i = 0; i < 5; i++) T.k.angebot(L0.id); an(T.W, tuer(L0)); T.k.angebot(L0.id);
      if (JSON.stringify(T.k.z) !== z0 || T.W.pruefsumme() !== p0) f.push('Auskunft ändert Zähler oder Prüfsumme'); }
    // zu wenig Ziele in der Kette → keine Runde, nie weniger als 6 Päckchen: mit Schritten bis 45 m reißt die Kette an vielen Kiosken (gemessen Lauf 19: 11 von 33 ganz), jede Liste hat 0 oder 6
    { const K = welt({ regeln: { schritt_max_m: 45 } }); let n0 = 0, n6 = 0; for (const L of KIOSK) { const z = K.k.ziele(L.id, 1, 0); if (z.length === 0) n0++; else if (z.length === SOLL.n) n6++; else f.push('Kette mit 45 m an ' + L.id + ': ' + z.length + ' Ziele'); }
      if (!n0 || !n6) f.push('Fall leer: Kette mit 45 m ' + n0 + ' leer, ' + n6 + ' ganz');
      const L0 = offenerKiosk(K), Lk = KIOSK.find(l => K.k.ziele(l.id, Math.floor(K.W.uhr.t / TAG), 0).length === 0 && K.w.offen(K.w.laeden.get(l.id), Math.floor(K.W.uhr.t / TAG), (K.W.uhr.t % TAG) / 60)) || L0;
      an(K.W, tuer(Lk)); const r = K.k.angebot(Lk.id); if (K.k.ziele(Lk.id, Math.floor(K.W.uhr.t / TAG), 0).length === 0 && grund(r) !== 'keine_ziele') f.push('Kette mit 45 m ohne Ziele: ' + grund(r)); }
    // nur Häuser mit Bewohnern (auf den heutigen Daten hat jedes Haus mit Tür Bewohner – darum ein eigener Fall)
    { const tt = KU.tueren_aus([{ id: 'H1', b: 0 }, { id: 'H2', b: 3 }, { id: 'H3', b: 2 }], { tueren: { H1: 0, H2: 1 }, punkte: [[0, 0], [5, 6]] }); if (JSON.stringify(tt) !== JSON.stringify([['H2', 5, 6]])) f.push('tueren_aus ' + JSON.stringify(tt)); }
    // Ablehnungen: 8,1 m von der Tür (weg von der Mitte des Ladens), unbekannt, kein Kiosk, zu (nachts)
    const L0 = offenerKiosk(T), t0 = tuer(L0), dl = Math.hypot(t0[0] - L0.x, t0[1] - L0.y), u = dl > 0.01 ? [(t0[0] - L0.x) / dl, (t0[1] - L0.y) / dl] : [1, 0], weg = d => { T.W.spieler.x = t0[0] + u[0] * d; T.W.spieler.y = t0[1] + u[1] * d; };
    weg(SOLL.nah_m + 0.1); if (grund(T.k.annehmen(L0.id)) !== 'zu_weit') f.push('8,1 m: ' + grund(T.k.annehmen(L0.id)));
    weg(SOLL.nah_m - 0.1); if (grund(T.k.angebot(L0.id)) !== 'ok') f.push('7,9 m: ' + grund(T.k.angebot(L0.id)));
    { const a0 = T.k.z.abgewiesen, r = T.k.annehmen('L999999'); if (grund(r) !== 'nicht_moeglich') f.push('unbekannt: ' + grund(r)); if (T.k.z.abgewiesen !== a0 + 1) f.push('Ablehnung beim Annehmen nicht gezählt (' + (T.k.z.abgewiesen - a0) + ' statt 1)'); }
    an(T.W, tuer(ANDERS)); if (grund(T.k.annehmen(ANDERS.id)) !== 'kein_kiosk') f.push('anderer Laden: ' + grund(T.k.annehmen(ANDERS.id)));
    { const N = welt({ start: TAG + 3 * 3600 }), Lz = KIOSK.find(l => { const L = N.w.laeden.get(l.id); return !N.w.offen(L, 1, 180); }); if (!Lz) f.push('Fall leer: kein Kiosk um 3 Uhr zu');
      else { an(N.W, tuer(Lz)); if (grund(N.k.annehmen(Lz.id)) !== 'zu') f.push('nachts zu: ' + grund(N.k.annehmen(Lz.id))); } }
    if (!nul(T.g.pruefe()) || T.k.runde) f.push('Angebot bucht oder beginnt etwas');
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[0], !f.length, n6 + ' von ' + KIOSK.length + ' Kiosken mit 6 Zielen als Kette (Schritte ' + (isFinite(mins) ? mins.toFixed(0) : '–') + '–' + maxs.toFixed(0) + ' m, mindestens ' + (isFinite(mind) ? mind.toFixed(0) : '–') + ' m auseinander); fest je Tag, anderer Tag andere Ziele; Auskunft zählt nichts; Lohn 12–22 DM' + fehlerAus(f));
}

// ---------- K2 Sperren ----------
{
  const f = [];
  try {
    const fall = (name, setze, soll) => { const T = welt(), L = offenerKiosk(T); an(T.W, tuer(L)); setze(T.zs, T); const g0 = JSON.stringify(bar(T.g)), r = T.k.annehmen(L.id);
      if (grund(r) !== soll || T.k.runde || JSON.stringify(bar(T.g)) !== g0) f.push(name + ': ' + grund(r) + ' statt ' + soll); };
    fall('gesucht', zs => { zs.stufe = SOLL.gesucht_ab; }, 'gesucht');
    fall('Gewahrsam', zs => { zs.gewahrsam = true; }, 'gewahrsam'); fall('Fahrgast', zs => { zs.unterwegs = true; }, 'unterwegs'); fall('drinnen', zs => { zs.drin = true; }, 'drinnen');
    for (const b of ['schicht', 'tagelohn', 'musik', 'auftrag', 'stand', 'ueberfall']) fall('beschäftigt ' + b, zs => { zs.besch = b; }, b);
    // Gegenstück: frei, Stufe 0 → Runde beginnt
    { const T = welt(), { r } = starte(T); if (!ok(r) || !T.k.runde) f.push('frei: ' + JSON.stringify(r)); else { if (grund(T.k.annehmen(T.k.runde.kiosk)) !== 'laeuft') f.push('zweite Runde zugleich: ' + grund(T.k.annehmen(T.k.runde.kiosk))); } }
    // höchstens 3 Runden je Spieltag für den Spieler (aufgegeben zählt; auch an einem anderen Kiosk nicht mehr), am nächsten Tag wieder
    { const T = welt(), L = offenerKiosk(T); an(T.W, tuer(L)); let n = 0; for (let i = 0; i < SOLL.runden_tag + 1; i++) { const r = T.k.annehmen(L.id); if (ok(r)) { n++; T.k.aufgeben(); schritte(T); } else if (i === SOLL.runden_tag && grund(r) !== 'genug_heute') f.push('4. Runde: ' + grund(r)); }
      if (n !== SOLL.runden_tag) f.push(n + ' Runden am Tag statt ' + SOLL.runden_tag);
      const K2 = KIOSK.find(l => l.id !== L.id && T.w.offen(T.w.laeden.get(l.id), Math.floor(T.W.uhr.t / TAG), (T.W.uhr.t % TAG) / 60)); if (!K2) f.push('Fall leer: zweiter Kiosk'); else { an(T.W, tuer(K2)); const r = T.k.annehmen(K2.id); if (grund(r) !== 'genug_heute') f.push('anderer Kiosk nach 3 Runden am selben Tag: ' + grund(r)); if (T.k.runde) T.k.aufgeben(); }
      if (!nul(T.k.pruefe())) f.push('pruefe nach 3 Runden ' + JSON.stringify(T.k.pruefe()));
      T.W.uhr.t = (Math.floor(T.W.uhr.t / TAG) + 1) * TAG + 10 * 3600; schritte(T); an(T.W, tuer(L)); const r = T.k.annehmen(L.id); if (!ok(r)) f.push('nächster Tag: ' + grund(r)); }
    // Mitternacht: eine Runde um 23:30 zählt für diesen Tag (nach Mitternacht wieder 3); dazu ein Kiosk, der um 23:30 offen ist
    // (heute schließen alle Kioske um 22 Uhr – darum in dieser Welt ein Kiosk rund um die Uhr offen; die Regel soll auch gelten, wenn Spur D die Zeiten ändert)
    { const T = welt({ start: TAG + 23.5 * 3600 }), L = KIOSK[0]; { const W0 = T.w.laeden.get(L.id); W0.auf = { werktag: [0, 1440], samstag: [0, 1440], sonntag: [0, 1440] }; } if (!offenerKiosk(T)) f.push('Fall leer: kein Kiosk um 23:30 offen'); else {
        an(T.W, tuer(L)); const r = T.k.annehmen(L.id); if (!ok(r)) f.push('23:30: ' + grund(r)); else { T.k.aufgeben(); if (T.k.runden_heute(1) !== 1 || T.k.runden_heute(2) !== 0) f.push('23:30 zählt für Tag ' + JSON.stringify([T.k.tag, T.k.n_tag])); } } }
    // eine Tätigkeit zur Zeit auch umgekehrt (E4): beginnt während der Runde eine andere Tätigkeit, endet die Runde – kein Lohn danach
    for (const bz of ['schicht', 'tagelohn', 'musik', 'auftrag', 'stand', 'ueberfall']) { const T = welt(), q = starte(T); if (!ok(q.r)) { f.push('Fall leer: Runde (' + bz + ')'); continue; }
      T.zs.besch = bz; schritte(T); const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T); T.zs.besch = null; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'andere_taetigkeit') f.push(bz + ' während der Runde: Runde ' + (T.k.runde ? 'läuft' : 'zu Ende') + ', +' + (bar(T.g).s - v0) + ', Ende ' + JSON.stringify(T.k.zuletzt && T.k.zuletzt.ende)); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[1], !f.length, 'nicht gesucht, im Gewahrsam, als Fahrgast, drinnen, bei Schicht, Tagelohn, Musik, Telefon-Auftrag, eigenem Stand, Überfall; eine Runde zur Zeit; höchstens 3 je Spieltag (auch über Mitternacht); beginnt eine andere Tätigkeit, endet die Runde' + fehlerAus(f));
}

// AUSBAU-GESAMT (Auftrag 2026-12-03-0045-kurier-k3, Auswahl „Nur Kurier-Buchungen (Vorschlag)“): Wirkung der Kurier-Buchungen auf eine Kasse, sauber und schwarz getrennt –
// nur die Arten des Kuriers (lohn_ausgleich hin und zurück, kurier); Einkäufe der Wirtschaft in derselben Zeit zählen nicht mit
function kurierKasse(T, kasse) { const d = { s: 0, w: 0, n: 0 }, b0 = T.g.buche.bind(T.g);
  T.g.buche = (von, nach, b, art, o) => { const mit = (von === kasse || nach === kasse) && (art === 'lohn_ausgleich' || art === 'kurier'), v = mit ? { s: T.g.stand(kasse).s, w: T.g.stand(kasse).w } : null, r = b0(von, nach, b, art, o);   // Werte kopieren: stand() gibt das lebende Objekt
    if (mit) { const n = { s: T.g.stand(kasse).s, w: T.g.stand(kasse).w }; d.s += n.s - v.s; d.w += n.w - v.w; d.n++; } return r; }; return d; }
// ---------- K3 Übergabe und Lohn ----------
{
  const f = []; let summe = 0, basis = 0;
  try {
    const T = welt(), { L, r, R } = starte(T); if (!ok(r) || !R) throw new Error('Runde beginnt nicht: ' + JSON.stringify(r));
    const kasse = T.w.laeden.get(L.id).kasse, KK = kurierKasse(T, kasse);
    for (let i = 0; i < SOLL.n; i++) {
      const z = R.ziele[i];
      // falsche Tür (das übernächste Ziel) und 2,1 m: nichts
      if (i + 1 < SOLL.n) { an(T.W, [R.ziele[i + 1].x, R.ziele[i + 1].y]); schritte(T); if (T.k.runde.i !== i) f.push('Päckchen ' + (i + 1) + ' an der falschen Tür übergeben'); }
      an(T.W, [z.x, z.y], SOLL.tuer_m + 0.1); schritte(T); if (T.k.runde.i !== i) f.push('Päckchen ' + (i + 1) + ' aus 2,1 m übergeben');
      const X = { seit: T.k.runde.seit, bis_t: T.k.runde.bis_t }, v0 = bar(T.g), p0 = pool(T); an(T.W, [z.x, z.y], SOLL.tuer_m - 0.05); schritte(T, 1); const v1 = bar(T.g), t1 = T.W.uhr.t;
      const soll = lohnSoll(i, X.bis_t - t1, X.bis_t - X.seit);
      if (v1.s - v0.s !== soll || v1.w !== v0.w || p0 - pool(T) !== soll) f.push('Päckchen ' + (i + 1) + ': +' + (v1.s - v0.s) + ' Pf sauber (soll ' + soll + '), schwarz ' + (v1.w - v0.w) + ', Topf −' + (p0 - pool(T)));
      summe += v1.s - v0.s; basis += SOLL.je_pf + i * SOLL.mehr_pf; schritte(T, 1);
    }
    if (T.k.runde) f.push('Runde läuft nach 6 Päckchen weiter'); if (!T.k.zuletzt || T.k.zuletzt.ende !== 'fertig') f.push('Ende: ' + JSON.stringify(T.k.zuletzt));
    // Zähler: fertig ist kein Abbruch
    if (T.k.z.fertig !== 1 || T.k.z.abgebrochen !== 0 || T.k.z.uebergeben !== SOLL.n || T.k.z.lohn_pf !== summe) f.push('Zähler ' + JSON.stringify(T.k.z));
    // Kasse des Kiosks gleich – sauber und schwarz einzeln (kein Tausch Sauber gegen Schwarz über die Kasse)
    if (KK.s !== 0 || KK.w !== 0 || KK.n < 2 * SOLL.n) f.push('Kasse des Kiosks durch den Kurier ' + JSON.stringify(KK));   // je Päckchen mindestens zwei Kurier-Buchungen über die Kasse
    if (!nul(T.g.pruefe()) || !nul(T.k.pruefe())) f.push('Prüfung ' + JSON.stringify([T.g.pruefe(), T.k.pruefe()]));
    // schnell bis +50 %: gleich nach der vorigen Tür fast 1,5-fach, nach der halben Frist 1,25-fach, kurz vor Schluss fast der Grundlohn
    { const T2 = welt(), q = starte(T2); if (!ok(q.r)) throw new Error('Runde (schnell)'); const z = q.R.ziele[0], X = q.R, ganz = X.bis_t - X.seit;
      while (T2.W.uhr.t < X.seit + ganz / 2) T2.W.schritt(); an(T2.W, [z.x, z.y]); const v0 = bar(T2.g).s; T2.W.schritt(); const d = bar(T2.g).s - v0;
      if (Math.abs(d - SOLL.je_pf * 1.25) > 10) f.push('nach der halben Frist +' + d + ' statt ~' + SOLL.je_pf * 1.25); }
    // im Auto: bis 8 m und langsamer als 1 m/s übergeben (auch rückwärts schneller als 1 m/s nicht); schneller oder weiter nicht
    { const T2 = welt(), q = starte(T2); if (!ok(q.r)) throw new Error('Runde (Auto)'); const z = q.R.ziele[0];
      T2.zs.auto = { id: 'A1', v: SOLL.steht_v + 0.5 }; an(T2.W, [z.x, z.y], SOLL.auto_m - 0.5); schritte(T2); if (T2.k.runde.i !== 0) f.push('aus dem fahrenden Auto übergeben');
      T2.zs.auto = { id: 'A1', v: -(SOLL.steht_v + 2) }; schritte(T2); if (T2.k.runde.i !== 0) f.push('aus dem rückwärts fahrenden Auto übergeben');
      T2.zs.auto = { id: 'A1', v: 0.4 }; an(T2.W, [z.x, z.y], SOLL.auto_m + 0.1); schritte(T2); if (T2.k.runde.i !== 0) f.push('im Auto aus 8,1 m übergeben');
      an(T2.W, [z.x, z.y], SOLL.auto_m - 0.1); const v0 = bar(T2.g); schritte(T2); if (T2.k.runde.i !== 1 || bar(T2.g).s - v0.s < SOLL.je_pf) f.push('im stehenden Auto 7,9 m: i ' + T2.k.runde.i + ', +' + (bar(T2.g).s - v0.s));
      // Frist des nächsten Päckchens mit dem Tempo im Auto (6,0 m/s), danach zu Fuß 3,5 m/s
      { const R2 = T2.k.runde, z2 = q.R.ziele[1], fr = frist_s([z.x, z.y], [z2.x, z2.y], true) * T2.W.uhr.tempo; if (Math.abs(R2.bis_t - (R2.seit + fr)) > T2.W.uhr.tempo * 0.3) f.push('Frist im Auto ' + ((R2.bis_t - R2.seit) / T2.W.uhr.tempo).toFixed(1) + ' s statt ' + (fr / T2.W.uhr.tempo).toFixed(1)); }
      // im Auto zählt nur das Auto: zu Fuß-Grenze 2 m gilt nicht für das Auto, Auto-Grenze 8 m nicht zu Fuß
      T2.zs.auto = null; const z2 = q.R.ziele[1]; an(T2.W, [z2.x, z2.y], 3); schritte(T2); if (T2.k.runde.i !== 1) f.push('zu Fuß aus 3 m übergeben'); }
    // als Fahrgast (Bus, Bahn, Taxi) oder von drinnen an der Tür: keine Übergabe
    { const T4 = welt(), q = starte(T4), z = q.R.ziele[0]; an(T4.W, [z.x, z.y]); T4.zs.unterwegs = true; schritte(T4); if (T4.k.runde.i !== 0) f.push('als Fahrgast übergeben'); T4.zs.unterwegs = false;
      T4.zs.drin = true; schritte(T4); if (T4.k.runde.i !== 0) f.push('von drinnen übergeben'); T4.zs.drin = false; schritte(T4); if (T4.k.runde.i !== 1) f.push('danach zu Fuß nicht übergeben'); }
    // aufgeben: kein Geld mehr, Runde zu Ende
    { const T3 = welt(), q = starte(T3); const v0 = bar(T3.g); const a = T3.k.aufgeben(); const z = q.R.ziele[0]; an(T3.W, [z.x, z.y]); schritte(T3);
      if (!ok(a) || T3.k.runde || bar(T3.g).s !== v0.s || !T3.k.zuletzt || T3.k.zuletzt.ende !== 'aufgegeben') f.push('aufgeben: ' + JSON.stringify([a, T3.k.zuletzt])); if (grund(T3.k.aufgeben()) !== 'keine_runde') f.push('zweimal aufgeben'); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[2], !f.length, '6 Päckchen der Reihe nach an der Haustür (zu Fuß 2 m, im stehenden Auto 8 m): ' + (summe / 100) + ' DM sauber (Grundlohn ' + basis / 100 + ' DM, schnell bis +50 %) aus dem Topf der Bewohner über die Kasse des Kiosks; aufgeben' + fehlerAus(f));
}

// ---------- K4 Frist, Gewahrsam, Festnahme ----------
{
  const f = [];
  try {
    // ein Kiosk, dessen Tür mindestens 2 m von der Mitte liegt (die Frist beginnt an der Tür)
    const KT = KIOSK.filter(l => Math.hypot(tuer(l)[0] - l.x, tuer(l)[1] - l.y) >= 2);
    const starteT = (T, L) => { an(T.W, tuer(L)); const r = T.k.annehmen(L.id); return { L, r, R: T.k.runde ? kopie(T.k.runde) : null }; };
    for (const [name, dt, soll, tempo] of [['0,4 s vor der Frist', -0.4, true, 30], ['0,4 s nach der Frist', +0.4, false, 30], ['0,4 s vor der Frist (Tempo 60)', -0.4, true, 60], ['0,4 s nach der Frist (Tempo 60)', +0.4, false, 60]]) {
      const T = welt({ tempo }), L = KT.find(l => ok((an(T.W, tuer(l)), T.k.angebot(l.id)))); if (!L) { f.push('Fall leer: Kiosk mit Tür abseits der Mitte'); continue; }
      const q = starteT(T, L); if (!ok(q.r)) throw new Error('Runde'); const z = q.R.ziele[0], fr = frist_s(tuer(q.L), [z.x, z.y]) * T.W.uhr.tempo;
      if (Math.abs(q.R.bis_t - (q.R.seit + fr)) > T.W.uhr.tempo * 0.2) f.push(name + ': Frist ' + ((q.R.bis_t - q.R.seit) / T.W.uhr.tempo).toFixed(2) + ' s statt ' + (fr / T.W.uhr.tempo).toFixed(2));
      an(T.W, [z.x + 50, z.y]); const ziel = q.R.bis_t + dt * T.W.uhr.tempo; while (T.W.uhr.t + T.W.uhr.tempo / 30 < ziel) T.W.schritt();
      an(T.W, [z.x, z.y]); const v0 = bar(T.g); T.W.schritt(); const geschafft = bar(T.g).s - v0.s >= SOLL.je_pf;
      if (geschafft !== soll) f.push(name + ': ' + (geschafft ? 'bezahlt' : 'nicht bezahlt') + ', Runde ' + JSON.stringify(T.k.zuletzt));
      if (soll && Math.abs(bar(T.g).s - v0.s - SOLL.je_pf) > 10) f.push(name + ': kurz vor der Frist +' + (bar(T.g).s - v0.s) + ' statt ~' + SOLL.je_pf + ' (kein Zuschlag mehr)');
      if (!soll && (T.k.runde || !T.k.zuletzt || T.k.zuletzt.ende !== 'zu_spaet')) f.push(name + ': Runde nicht mit „zu_spaet“ beendet');
      // nach der verpassten Frist bringt auch das nächste Ziel nichts
      if (!soll) { const z2 = q.R.ziele[1]; an(T.W, [z2.x, z2.y]); const v1 = bar(T.g).s; schritte(T); if (bar(T.g).s !== v1) f.push('nach verpasster Frist bezahlt'); }
    }
    // im Auto angenommen: Frist des ersten Päckchens mit 6,0 m/s
    { const T = welt(), L = offenerKiosk(T); an(T.W, tuer(L)); T.zs.auto = { id: 'A1', v: 0 }; const r = T.k.annehmen(L.id); T.zs.auto = null;
      if (!ok(r)) f.push('im Auto annehmen: ' + grund(r)); else { const X = T.k.runde, z = X.ziele[0], fr = frist_s(tuer(L), [z.x, z.y], true) * T.W.uhr.tempo; if (Math.abs(X.bis_t - (X.seit + fr)) > T.W.uhr.tempo * 0.2) f.push('Frist im Auto angenommen ' + ((X.bis_t - X.seit) / T.W.uhr.tempo).toFixed(1) + ' s statt ' + (fr / T.W.uhr.tempo).toFixed(1)); } }
    // Vorspulen über die Frist, ohne an der Tür zu sein (Zeitsprung: Uhr direkt, LA7) → verpasst
    { const T = welt(), q = starte(T); T.W.uhr.t = q.R.bis_t + 10 * T.W.uhr.tempo; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (bar(T.g).s !== v0 || T.k.runde) f.push('Zeitsprung über die Frist: bezahlt oder Runde läuft'); }
    // nach dem ersten Päckchen beginnt die Frist des zweiten an der ersten Tür
    { const T = welt(), q = starte(T), z = q.R.ziele[0], z2 = q.R.ziele[1]; an(T.W, [z.x, z.y]); schritte(T); const R2 = T.k.runde; if (!R2 || R2.i !== 1) f.push('zweites Päckchen: ' + JSON.stringify(R2));
      else { const fr = frist_s([z.x, z.y], [z2.x, z2.y]) * T.W.uhr.tempo; if (Math.abs(R2.bis_t - (R2.seit + fr)) > T.W.uhr.tempo * 0.2) f.push('Frist des zweiten ' + ((R2.bis_t - R2.seit) / T.W.uhr.tempo).toFixed(1) + ' s statt ' + (fr / T.W.uhr.tempo).toFixed(1)); } }
    // Gewahrsam beendet die Runde; Festnahme (Zähler, auch wenn der Gewahrsam schon vorbei ist – LA7) ebenso
    { const T = welt(), q = starte(T); T.zs.gewahrsam = true; schritte(T); T.zs.gewahrsam = false; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'gewahrsam') f.push('Gewahrsam: ' + JSON.stringify(T.k.zuletzt)); }
    { const T = welt(), q = starte(T); T.zs.festn = 1; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'festnahme') f.push('Festnahme (Zähler): ' + JSON.stringify(T.k.zuletzt)); }
    // gesucht während der Runde: die Runde läuft weiter (nur der Beginn ist gesperrt, wie die Schicht der Arbeit)
    { const T = welt(), q = starte(T); T.zs.stufe = 2; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T); if (bar(T.g).s - v0 < SOLL.je_pf) f.push('gesucht während der Runde: nicht bezahlt'); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[3], !f.length, 'Frist je Päckchen nach dem Weg ab der Kiosktür (3,5 m/s, im Auto 6,0; 0,4 s davor geschafft, 0,4 s danach verpasst, bei Tempo 30 und 60, auch im Zeitsprung), Gewahrsam und Festnahme beenden die Runde' + fehlerAus(f));
}

// ---------- K5 Kiosk pleite, zu, Topf knapp ----------
{
  const f = [];
  try {
    // Pleite des Kiosks während der Runde: Runde zu Ende, nichts mehr bezahlt; danach am pleiten Kiosk keine neue Runde
    { const T = welt(), q = starte(T); const p = T.b.pleite_erzwingen(q.L.id); if (!ok(p)) f.push('Fall leer: Pleite nicht erzwungen ' + JSON.stringify(p)); else { schritte(T); const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T);
      if (T.k.runde || bar(T.g).s !== v0 || !T.k.zuletzt || T.k.zuletzt.ende !== 'kiosk_weg') f.push('Pleite: ' + JSON.stringify(T.k.zuletzt));
      an(T.W, tuer(q.L)); { const r = T.k.annehmen(q.L.id); if (grund(r) !== 'zu' || T.k.runde) f.push('Annehmen am pleiten Kiosk: ' + grund(r)); } } }
    // Ladenschluss während der Runde: die Päckchen sind unterwegs, die Runde läuft weiter
    { const T = welt(), q = starte(T), L = T.w.laeden.get(q.L.id); const tag = Math.floor(T.W.uhr.t / TAG); let n = 0;
      while (T.w.offen(L, tag, (T.W.uhr.t - tag * TAG) / 60) && n++ < 2000) T.W.uhr.t += 600;
      if (n >= 2000) f.push('Fall leer: Kiosk schließt nicht'); else { T.k.runde.bis_t = T.W.uhr.t + 3600; T.k.runde.seit = T.W.uhr.t; const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g).s; schritte(T); if (bar(T.g).s - v0 < SOLL.je_pf) f.push('nach Ladenschluss nicht bezahlt'); } }
    // Topf der Bewohner hat nur 5 DM sauber (und viel Schwarzgeld): 5 DM, Rest gekürzt (gezählt), nie Schwarzgeld; die Kasse bleibt sauber wie schwarz gleich
    { const T = welt(), q = starte(T), pid = T.w.pool.id, P = T.g.stand(pid); T.g.vernichte(pid, P.s - 500, 'entwickler', { wie: 'nur_sauber' }); T.g.schoepfe(pid, 100000, 'w', 'entwickler');
      const kasse = T.w.laeden.get(q.L.id).kasse, KK = kurierKasse(T, kasse);
      const z = q.R.ziele[0]; an(T.W, [z.x, z.y]); const v0 = bar(T.g); const X = kopie(T.k.runde); schritte(T); const v1 = bar(T.g), soll = lohnSoll(0, X.bis_t - T.W.uhr.t, X.bis_t - X.seit);
      if (v1.s - v0.s !== 500 || v1.w !== v0.w || !T.k.z || T.k.z.gekuerzt_pf !== soll - 500) f.push('Topf knapp: +' + (v1.s - v0.s) + ' sauber, +' + (v1.w - v0.w) + ' schwarz, gekürzt ' + (T.k.z && T.k.z.gekuerzt_pf) + ' statt ' + (soll - 500));
      if (KK.s !== 0 || KK.w !== 0 || KK.n < 2) f.push('Kasse (knapp) durch den Kurier ' + JSON.stringify(KK));
      if (!nul(T.g.pruefe())) f.push('geld.pruefe (knapp) ' + JSON.stringify(T.g.pruefe())); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[4], !f.length, 'Pleite beendet die Runde und sperrt den Kiosk, Ladenschluss nicht; knapper Topf kürzt den Lohn (sauber, nie schwarz aufgefüllt, Kasse sauber und schwarz gleich)' + fehlerAus(f));
}

// ---------- K6 Ereignis und Leute ----------
{
  const f = [];
  try {
    const A = N3.ARTEN && N3.ARTEN[SOLL.ereignis]; if (!A || A.klasse !== SOLL.npc.klasse || A.sehen !== SOLL.npc.sehen || A.hoeren !== SOLL.npc.hoeren) f.push('npc.js ARTEN.' + SOLL.ereignis + ': ' + JSON.stringify(A));
    const T = welt(), q = starte(T); schritte(T, 3); const n0 = T.ev.filter(e => e.art === SOLL.ereignis).length; if (n0) f.push('Ereignis ohne Übergabe (' + n0 + ')');
    const z = q.R.ziele[0]; an(T.W, [z.x, z.y], SOLL.tuer_m + 0.5); schritte(T, 3); if (T.ev.some(e => e.art === SOLL.ereignis)) f.push('Ereignis ohne Übergabe (2,5 m)');
    an(T.W, [z.x, z.y]); schritte(T, 3); const E = T.ev.filter(e => e.art === SOLL.ereignis);
    if (E.length !== 1) f.push(E.length + ' Ereignisse nach einer Übergabe'); else { const e = E[0]; if (Math.hypot(e.x - z.x, e.y - z.y) > 0.1 || e.reichweite !== SOLL.ereignis_m || e.dauer !== SOLL.ereignis_s || e.von !== 'kurier' || !e.daten || e.daten.haus !== z.haus || e.daten.i !== 1 || e.daten.nr !== q.R.nr) f.push('Ereignis ' + JSON.stringify(e)); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[5], !f.length, 'job_kurier an der Haustür nach jeder Übergabe (12 m, 60 s, mit Haus und Nummer), nie ohne; Leute I kennt die Art (sehen 12 m)' + fehlerAus(f));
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
    // Runde an einem anderen Kiosk → andere Prüfsumme; nach dem Aufgeben (Tagesstand gleich) gleiche Prüfsumme bis auf den Kiosk der letzten Runde (zuletzt ist Anzeige, nicht Stand)
    { const P = welt(), Q = welt(), L1 = offenerKiosk(P), L2 = KIOSK.find(l => l.id !== L1.id && (an(P.W, tuer(l)), ok(P.k.angebot(l.id))));
      if (!L2) f.push('Fall leer: zweiter offener Kiosk'); else {
        an(P.W, tuer(L1)); an(Q.W, tuer(L2)); const r1 = P.k.annehmen(L1.id), r2 = Q.k.annehmen(L2.id); an(P.W, [0, 0]); an(Q.W, [0, 0]); schritte(P, 2); schritte(Q, 2);
        if (!ok(r1) || !ok(r2)) f.push('Fall leer: Runden ' + grund(r1) + '/' + grund(r2)); else if (P.W.pruefsumme() === Q.W.pruefsumme()) f.push('Runde an anderem Kiosk, gleiche Prüfsumme'); } }
    // dieselbe Runde zu anderer Zeit angenommen (gleiche Uhr danach, gleiche Zähler) → andere Prüfsumme (Frist und Beginn gehören zum Stand)
    { const P = welt(), Q = welt(), L1 = offenerKiosk(P); an(P.W, tuer(L1)); an(Q.W, tuer(L1)); const r1 = P.k.annehmen(L1.id); schritte(P, 30); schritte(Q, 30); const r2 = Q.k.annehmen(L1.id);
      if (!ok(r1) || !ok(r2)) f.push('Fall leer: Runden zu anderer Zeit ' + grund(r1) + '/' + grund(r2)); else if (P.W.uhr.t !== Q.W.uhr.t) f.push('Fall leer: Uhren verschieden'); else if (P.W.pruefsumme() === Q.W.pruefsumme()) f.push('Runde zu anderer Zeit, gleiche Prüfsumme'); }
    // Tagesstand gehört zum Stand: eine Runde angenommen und aufgegeben ≠ keine Runde (gleiche Zähler bis auf runden/aufgegeben – darum am Tagesstand allein: n_tag)
    { const P = welt(), Q = welt(); const q = starte(P); P.k.aufgeben(); schritte(P, 2); schritte(Q, 2); const zp = P.k.zustand(), zq = Q.k.zustand(); if (zp.slice(-3)[1] !== 1 || zq.slice(-3)[1] !== 0) f.push('Tagesstand nicht im Zustand ' + JSON.stringify([zp.slice(-3), zq.slice(-3)])); if (!q.r) f.push('Fall leer'); }
    const za = C.k.zustand(); if (!Array.isArray(za) || za.some(x => typeof x !== 'number' || !isFinite(x))) f.push('zustand() keine Zahlenliste');
    if (!nul(C.k.pruefe())) f.push('pruefe ' + JSON.stringify(C.k.pruefe()));
    // die Selbstprüfung sieht eine kaputte Runde (mehr übergeben als geschafft) und Runden über der Tagesgrenze
    { const K = welt(), q = starte(K); if (!K.k.runde) f.push('Fall leer: Runde (pruefe)'); else { K.k.runde.i = 1; if (K.k.pruefe().runde_kaputt !== 1) f.push('pruefe sieht i ≠ geschafft nicht'); K.k.runde.i = 0; K.k.n_tag = SOLL.runden_tag + 1; if (K.k.pruefe().ueber_tag !== 1) f.push('pruefe sieht 4 Runden am Tag nicht'); } if (!q.r) f.push('Fall leer'); }
  } catch (e) { f.push('ABSTURZ ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[6], !f.length, '3 Spieltage ohne Handlung wie ohne Kern; Prüfsumme fest und sieht Runde, Kiosk, Zeit und Tagesstand; Selbstprüfung sieht kaputte Runden' + fehlerAus(f));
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
