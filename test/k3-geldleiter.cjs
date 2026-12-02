// THE BLOCK – Messung Geld-Leiter A12 (Ausbau-Lauf 15 der Spur A, 29.11.2026, Auftrag 2026-11-29-1248-ausbau-a; Bauzettel docs/plan/bauzettel-geldleiter-ab.md).
// Alle Wege zu Geld und Ruf in der Gesamtwelt (gesamt.js baue, alle Kerne der Spur, Daten der Probe-Spieldatei, je Weg eine eigene Welt gleicher Saat): ein Spieler-Ablauf je Weg,
// der nur über die Schnittstellen der Kerne handelt und „mit Bezugstempo“ geht (Luftlinie × 1,32 bei 4 m/s, wie der Langlauf in test/k3-telefon.cjs). Sollwerte in SOLL (F66) mit Begründung im Bauzettel.
// Gemessen je Weg: D-Mark je echte Spielstunde (sauber, schwarz), Ruf je Stunde, Fahndungen und Festnahmen je Stunde, Startkapital; dazu die Leiter (Zeit bis Laden, Wohnung, Labor, Mietshaus).
// Fassung 2 (Lauf 15, nach dem zweiten Prüfer: 27 Befunde): Gehen in Schritten (der Spieler ist unterwegs, nicht am alten Ort), nach dem Gewahrsam an der Wache; je Weg eine Spielwoche ab Dienstag 7 Uhr;
// Ticken nur, wenn der Läufer wirklich bis 3 m erreicht ist; Leiter als Ablauf je Viertelstunde (eine Tätigkeit zur Zeit, Läden dazukaufen, Waschen nicht doppelt, Monatsdeckel der Arbeit, Labor aus labor.js);
// Prüfungen in Teile zerlegt (Gegenproben sehen neue rote Teile); Geld für den Spieler „von auswärts“ nur beim Telefon-Lohn.
// Aufruf: node test/k3-geldleiter.cjs [--kurz] [--ausgang]   intern: --kern <datei> --ziel <src/k3/x.js> (Gegenprobe: ein verfälschter Kern ersetzt den Kern gleichen Namens), --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const KURZ = A_.includes('--kurz') || MUT, log = MUT ? () => {} : console.log;
const PRUEF = ['GL1 Wege gemessen', 'GL2 sauber langsamer, aber sicherer', 'GL3 Leiter in vernünftiger Spielzeit', 'GL4 kein Weg macht alle anderen überflüssig', 'GL5 Geld aus dem Nichts 0', 'GL6 Kurier 150–250 DM je echte Stunde (E6)'];   // GL6: AUSBAU-GESAMT, Auftrag 2026-12-02-2104-kurier (Entscheidung des Projektinhabers 30.11.: „Etwa auf das Doppelte einer Anstellung (rund 200 DM je Stunde)“)
const H = 3600, TAG = 86400, ECHT_H = 30 * H;   // eine echte Stunde = 30 Spielstunden (fundament.js SPIELSEK_JE_SEK 30)
const SOLL = {
  // Dauer je Weg in echten Stunden (--kurz: Gegenproben)
  // Fassung 2: je Weg eine Spielwoche (7 Spieltage = 5,6 echte Stunden, mit Wochenende), Schutzgeld zwei (zwei Montage); --kurz für Gegenproben
  dauer_h: KURZ ? { arbeit: 1.5, tagelohn: 1.5, pfand: 1.5, musik: 1.5, fund: 1.5, telefon: 1.5, ware: 1.5, ware_labor: 1.5, ueberfall: 1.5, schutzgeld: 6, kurier: 1.5 } : { arbeit: 5.6, tagelohn: 5.6, pfand: 5.6, musik: 5.6, fund: 5.6, telefon: 5.6, ware: 5.6, ware_labor: 5.6, ueberfall: 5.6, schutzgeld: 11.2, kurier: 5.6 },   // Lauf 19: Kurier vom Kiosk (A7a)
  tempo: 4.0, umweg: 1.32,                         // Bezugstempo (test/k3-telefon.cjs Langlauf)
  // S2 (Bauzettel Abschnitt 4, Fassung 2): Wohnung, Labor in der ersten Hälfte der Hauptgeschichte von Vice City (19 h), Mietshaus bis zu ihrem Ende
  leiter_h: { laden: 4, wohnung: 8, labor: 9.5, mietshaus: 19 }, mietshaus_min_h: 2,
  faktor_max: 4,                                   // S3: schnellster Weg höchstens 4 × der zweitschnellste (A)
  amort_h: [2, 13],                                // S3: Amortisation still – Vice City 5–33 Spieltage zu 24 echten Minuten (Fassung 2: 30 h hatte keine Quelle)
  schutz_laeden: 12, ware_sorte: 'w7', ware_n: 30, ware_start_dm: 2000,
  labor_ab: 6,          // Fassung 4: ab so vielen Stück im Lager holt der Spieler beim Labor ab statt beim Hehler zu kaufen (A; Lager höchstens 12, labor.js)
  musik_start_dm: 30   // die Gitarre kostet 80 DM (kleinkram.js gitarre_pf), das Startgeld ist 50 DM (geld.js start): es fehlen 30 DM
};
const lade = n => require(path.join(DIR, n + '.js'));
// Gegenprobe: --kern <datei> ersetzt den Kern, dessen Name in --ziel steht
const ZIEL = arg('--ziel'), KERN = arg('--kern');
const lk = n => (ZIEL && KERN && path.basename(ZIEL, '.js') === n) ? require(KERN) : lade(n);
let M, GS;
try {
  M = { K3: lk('fundament'), G3: lk('geld'), W3: lk('wirtschaft'), LW: lk('lieferwagen'), B3: lk('betriebe'), V3: lk('verkehr'), FU: lk('fuss'), L3: lk('leute'), N3: lk('npc'), M2: lk('npc2'),
    P3: lk('polizei'), P2: lk('polizei2'), OE: lk('oepnv'), MF: lk('mitfahren'), TX: lk('taxi'), SB: lk('strassenbahn'), AR: lk('arbeit'), KK: lk('kleinkram'), AU: lk('aufstieg'), IM: lk('immobilien'),
    WA: lk('ware'), LA: lk('labor'), FD: lk('fund'), FM: lk('flohmarkt'), TF: lk('telefon'), SU: lk('sucht'), RA: lk('rausch'), SP: lk('spielstand'), KU: lk('kurier') };   // Lauf 19: Kurier (A7a)
  GS = require(path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const liesf = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = liesf('art/karte3/immobilien-daten.json'), FDS = liesf('art/karte3/fund-daten.json'), FMS = liesf('art/karte3/flohmarkt-daten.json'), TFS = liesf('art/karte3/telefon-daten.json');
// Lauf 19: Haustüren für den Kurier (k3ku) wie welt3.py
const KUS = JSON.stringify({ tueren: M.KU.tueren_aus(JSON.parse(DSTR).k3w.haeuser, JSON.parse(liesf('art/karte3/gehwege.json'))) });
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS), k3tf: JSON.parse(TFS), k3ku: JSON.parse(KUS) }), D0 = neueD();
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Messung Geld-Leiter A12 (test/k3-geldleiter.cjs' + (KURZ ? ', kurz' : '') + ') ===');
const SAAT = 7, START = TAG + 7 * H;   // Dienstag 7 Uhr (Tag 0 = Montag)
function welt(o = {}) { const T = GS.baue(M, neueD(), { saat: SAAT, start: START, nur: o.nur }); T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; return T; }
const ok = r => !!(r && r.ok);
const an = (T, x, y) => { T.W.spieler.x = x; T.W.spieler.y = y; };
const ab = (T, x, y) => Math.hypot(T.W.spieler.x - x, T.W.spieler.y - y);
// gehen mit Bezugstempo: je echte Sekunde ein Stück der Luftlinie (der Spieler ist unterwegs, nicht am alten Ort – zweiter Prüfer, Befund 11), am Ende steht er am Ziel
const reise = (T, x, y) => { const p = T.W.spieler, x0 = p.x, y0 = p.y, d = Math.hypot(x - x0, y - y0), s = d * SOLL.umweg / SOLL.tempo, n = Math.floor(s);
  for (let i = 1; i <= n; i++) { an(T, x0 + (x - x0) * i / s, y0 + (y - y0) * i / s); T.W.laufe_echt(1); } if (s - n > 0.02) T.W.laufe_echt(s - n); an(T, x, y); T.W.schritt(); };
const warte = (T, s) => T.W.laufe_echt(s);
const tuer = l => l.tuer ? [l.tuer[0], l.tuer[1]] : [l.x, l.y];
const LAEDEN = D0.k3w.laeden.slice().sort((a, b) => (a.id < b.id ? -1 : 1));
const naechste = (T, liste, f = () => true) => liste.filter(f).map(l => [l, Math.hypot(tuer(l)[0] - T.W.spieler.x, tuer(l)[1] - T.W.spieler.y)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
const offen = (T, id) => { const L = T.Wi.laeden.get(id), s = T.Be && T.Be.S.get(id), t = T.W.uhr.t, tag = Math.floor(t / TAG); return !!L && (!s || s.stand === 'offen') && T.Wi.offen(L, tag, (t - tag * TAG) / 60); };
const ORT = name => { const o = D0.orte.find(o => o.n === name); return o ? [o.x, o.z] : null; };
const MARKT = ORT('Test: Leute – Markt (Streit, Gefahr)') || [0, 0];
const spielerGeld = T => { let s = 0, w = 0; for (const t of T.G.toepfe()) if (t.besitzer === 'spieler') { s += t.s; w += t.w; } return [s, w]; };
// im Gewahrsam: der Spieler sitzt auf der Wache und kommt dort heraus (zweiter Prüfer, Befund 11)
const frei = (T, bis) => { let n = 0; const G_ = T.Q && T.Q.gewahrsam; if (G_ && G_.ort) an(T, G_.ort.x, G_.ort.y); while (T.Q && T.Q.gewahrsam && T.W.uhr.t < bis && n++ < 400) warte(T, 30); };
// ---------- ein Weg: eigene Welt, Startkapital vom Entwickler (zählt ab), Ablauf bis zur Dauer ----------
const WEGE = [];
function miss(name, klasse, h, ablauf, o = {}) {
  const T = welt(o), f = []; T.W.schritt(); T.W.schritt();
  const start = o.start_dm || 0; if (start) T.G.schoepfe('sp:bar', start * 100, o.start_art || 's', 'entwickler');
  // Fassung 4 (Lauf 18): vorher – Käufe vor dem Messen (Wohnung und Labor des Wegs „ware_labor“); was sie kosten, zählt als Startkapital, nicht als Rate
  if (o.vorher) { try { o.vorher(T, f); } catch (e) { f.push('ABSTURZ vorher ' + name + ': ' + String(e && e.message || e).split('\n')[0]); } }
  // Geld, das für den Spieler neu entsteht (nicht aus einem Topf der Stadt): gezählt je Quelle (zweiter Prüfer, Befund 22)
  const neu = {}; { const g = T.G, s0 = g.schoepfe.bind(g); g.schoepfe = (nach, b, sorte, q) => { const r = s0(nach, b, sorte, q); if (r && String(nach).startsWith('sp:')) neu[q] = (neu[q] || 0) + b / 100; return r; }; }
  const g0 = spielerGeld(T), r0 = T.Au ? T.Au.ruf : 0, fa0 = T.P ? T.P.z.fahndungen : 0, fe0 = T.Q ? T.Q.z.festnahmen : 0, t0 = T.W.uhr.t, ende = t0 + h * ECHT_H, ms = Date.now();
  let info = {};
  try { info = ablauf(T, ende, f) || {}; } catch (e) { f.push('ABSTURZ ' + name + ': ' + String(e && e.message || e).split('\n')[0]); }
  if (T.W.uhr.t < ende) warte(T, (ende - T.W.uhr.t) / 30);
  const g1 = spielerGeld(T), eh = (T.W.uhr.t - t0) / ECHT_H, p = T.G.pruefe();
  const W = { name, klasse, h: eh, ds: (g1[0] - g0[0]) / 100, dw: (g1[1] - g0[1]) / 100, start_dm: start, ruf: ((T.Au ? T.Au.ruf : 0) - r0) / eh, fahndungen: ((T.P ? T.P.z.fahndungen : 0) - fa0) / eh,
    festnahmen: ((T.Q ? T.Q.z.festnahmen : 0) - fe0) / eh, neu, geld_pruefe: Object.values(p).some(v => v) ? p : null, info, fehler: f, s: (Date.now() - ms) / 1000 };
  W.rate = (W.ds + W.dw) / eh; W.rate_s = W.ds / eh; W.rate_w = W.dw / eh; WEGE.push(W);
  log('  · ' + name.padEnd(22) + ' ' + W.rate.toFixed(0).padStart(7) + ' DM/h (sauber ' + W.rate_s.toFixed(0) + ', schwarz ' + W.rate_w.toFixed(0) + '), Ruf ' + W.ruf.toFixed(1) + '/h, Fahndungen ' + W.fahndungen.toFixed(2) + '/h, Festnahmen ' + W.festnahmen.toFixed(2) + '/h, ' + eh.toFixed(2) + ' h, ' + W.s.toFixed(0) + ' s ' + JSON.stringify(info) + (f.length ? ' FEHLER ' + f.slice(0, 3).join(' · ') : ''));
  return { T, W };
}
// ---------- die Abläufe ----------
const AB = {
  // Anstellung am nächsten Kiosk mit freiem Platz: jede Schicht, die geht; dazwischen am Laden warten
  arbeit(T, ende, f) {
    const L = naechste(T, LAEDEN, l => l.art === 'kiosk' && l.tuer).find(l => { reise(T, ...tuer(l)); return ok(T.Ar.annehmen(l.id)); });
    if (!L) { f.push('Fall leer: keine Stelle'); return; } let n = 0;
    while (T.W.uhr.t < ende) { if (!T.Ar.schicht && ok(T.Ar.beginnen())) n++; warte(T, 30); if (!T.Ar.stelle) { f.push('Stelle weg: ' + JSON.stringify(T.Ar.zuletzt.weg)); break; } }
    if (T.Ar.schicht) T.Ar.beenden(); return { laden: L.id, schichten: n };
  },
  // Tagelohn am nächsten Betrieb mit Tagelohn: jeden Morgen anheuern, 4 Stunden, sonst warten
  tagelohn(T, ende, f) {
    const L = naechste(T, LAEDEN, l => T.Kk.R.tagelohn_arten.includes(l.art) && l.tuer)[0]; if (!L) { f.push('Fall leer: kein Betrieb'); return; } reise(T, ...tuer(L)); let n = 0;
    while (T.W.uhr.t < ende) { if (!T.Kk.tagelohn && ok(T.Kk.anheuern(L.id))) n++; warte(T, 30); }
    return { betrieb: L.id, tage: n };
  },
  // Pfand: die nächste Stelle mit Flaschen, bis der Beutel voll ist, dann der nächste offene Laden mit Pfand
  pfand(T, ende, f) {
    let n = 0; while (T.W.uhr.t < ende) {
      const q = T.Kk.stellen.filter(q => q.n > 0).sort((a, b) => ab(T, a.x, a.y) - ab(T, b.x, b.y))[0];
      if (T.Kk.beutel >= T.Kk.R.beutel_max || (!q && T.Kk.beutel > 0) || (q && ab(T, q.x, q.y) > 400 && T.Kk.beutel > 0)) {
        const L = naechste(T, LAEDEN, l => T.Kk.R.pfand_arten.includes(l.art) && l.tuer && offen(T, l.id))[0]; if (!L) { warte(T, 60); continue; }
        reise(T, ...tuer(L)); if (ok(T.Kk.abgeben(L.id))) n++; continue; }
      if (!q) { warte(T, 120); continue; } reise(T, q.x, q.y); T.W.schritt();
    } return { abgaben: n, flaschen: T.Kk.z.flaschen };
  },
  // Straßenmusik am Markt: Gitarre beim nächsten Trödel (zählt ab), dann spielen, solange es geht
  musik(T, ende, f) {
    // zum nächsten Trödel, warten bis er offen hat (morgens), dann kaufen
    const L = naechste(T, LAEDEN, l => l.art === T.Kk.R.gitarre_art && l.tuer)[0]; if (!L) { f.push('Fall leer: kein Trödel'); return; } reise(T, ...tuer(L));
    for (let i = 0; i < 60 && !T.Kk.gitarre && T.W.uhr.t < ende; i++) { if (!(offen(T, L.id) && ok(T.Kk.kaufe_gitarre(L.id)))) warte(T, 60); }
    if (!T.Kk.gitarre) { f.push('Fall leer: keine Gitarre'); return; } reise(T, ...MARKT); let wechsel = 0;
    // je Platz bringen nur 20 Lieder am Tag Geld (kleinkram.js platz_lieder): danach zur nächsten Stelle mit Leuten (Haltestelle, Kneipe) über 70 m weiter
    while (T.W.uhr.t < ende) { const p = T.W.spieler, P = T.Kk.plaetze.find(q => Math.hypot(q.x - p.x, q.y - p.y) <= T.Kk.R.platz_m);
      if (P && P.n >= T.Kk.R.platz_lieder) { const q = T.Kk.stellen.filter(q => !T.Kk.plaetze.some(r => Math.hypot(r.x - q.x, r.y - q.y) <= T.Kk.R.platz_m + 10)).sort((a, b) => ab(T, a.x, a.y) - ab(T, b.x, b.y))[0]; if (q) { T.Kk.hoere_auf(); reise(T, q.x, q.y); wechsel++; } }
      if (!T.Kk.musik) T.Kk.spiele(); warte(T, 30); } return { lieder: T.Kk.z.lieder, muenzen: T.Kk.z.muenzen, wechsel };
  },
  // Tonnen und Container: das nächste nicht leere Ding durchwühlen, mit voller Tasche zum nächsten offenen Trödel
  fund(T, ende, f) {
    let n = 0; while (T.W.uhr.t < ende) {
      if (T.Fd.tasche.length >= T.Fd.R.tasche_max) { const L = naechste(T, LAEDEN, l => l.art === T.Fd.R.troedel_art && l.tuer && offen(T, l.id))[0]; if (!L) { warte(T, 60); continue; } reise(T, ...tuer(L)); if (ok(T.Fd.verkaufe(L.id))) n++; else warte(T, 60); continue; }
      const d = T.Fd.dinge().filter(x => !T.Fd._leer(x)).sort((a, b) => ab(T, a.x, a.y) - ab(T, b.x, b.y))[0]; if (!d) { warte(T, 120); continue; }
      reise(T, d.x, d.y); T.Fd.wuehle(d.id);
    } return { gewuehlt: T.Fd.z.gewuehlt, verkauft: n };
  },
  // Telefon-Kurier: die nächste klingelnde Zelle, abnehmen; nur Kurier (zu Fuß), sonst die nächste
  telefon(T, ende, f) {
    let n = 0, ja = 0; while (T.W.uhr.t < ende) {
      const z = T.Tf.klingelnde().slice().sort((a, b) => ab(T, a.x, a.y) - ab(T, b.x, b.y))[0]; if (!z) { warte(T, 60); continue; }
      reise(T, z.x, z.y); const r = T.Tf.abnehmen(); if (!ok(r)) { warte(T, 60); continue; } n++;
      if (r.angebot.art !== 'kurier' || !ok(T.Tf.annehmen())) { warte(T, 60); continue; } const A = T.Tf.auftrag;
      reise(T, A.a.x, A.a.y); reise(T, A.b.x, A.b.y); warte(T, 2); if (T.Tf.zuletzt && T.Tf.zuletzt.ok && T.Tf.zuletzt.nr === A.nr) ja++;
      if (T.Q && T.Q.gewahrsam) frei(T, ende);
    } return { abgenommen: n, geschafft: ja };
  },
  // Ware: beim nächsten Hehler 30 Stück kaufen, am Markt an Läufer ticken (bis 3 m), leer → nachkaufen
  ware(T, ende, f) {
    const S = SOLL.ware_sorte, gefragt = new Set(); let n = 0, gefragt_tag = -1;
    while (T.W.uhr.t < ende) {
      if (T.Q && T.Q.gewahrsam) { frei(T, ende); continue; }
      if (!(T.Wa.tasche[S] > 0)) { const h = naechste(T, T.Wa.hehler().map(x => Object.assign({ tuer: [x.x, x.y] }, x)), x => offen(T, x.id))[0]; if (!h) { warte(T, 120); continue; } reise(T, h.x, h.y);
        const k = Math.min(SOLL.ware_n, Math.floor(spielerGeld(T).reduce((a, b) => a + b, 0) / T.Wa.einkaufspreis(S))); if (k < 1 || !ok(T.Wa.kaufe(h.id, S, k))) { warte(T, 120); continue; } reise(T, ...MARKT); }
      // der nächste Läufer, den der Spieler heute noch nicht gefragt hat (eigene Liste je Tag; die Sperre selbst prüft der Kern); hingehen, bis er wirklich bis 3 m nah ist (höchstens drei Anläufe, kein Sprung)
      const tag = Math.floor(T.W.uhr.t / TAG); if (gefragt_tag !== tag) { gefragt_tag = tag; gefragt.clear(); }
      const m = (T.F ? T.F.leute : []).map(m => [m, T.F.lage(m)]).filter(([m]) => !gefragt.has(m.nr)).sort((a, b) => ab(T, a[1].x, a[1].y) - ab(T, b[1].x, b[1].y))[0];
      if (!m || ab(T, m[1].x, m[1].y) > 150) { reise(T, ...MARKT); warte(T, 20); continue; }
      for (let k = 0; k < 3; k++) { const q = T.F.lage(m[0]); if (ab(T, q.x, q.y) <= T.Wa.R.kunde_m) break; reise(T, q.x, q.y); }
      gefragt.add(m[0].nr); if (!T.F.leute.includes(m[0])) continue; if (ok(T.Wa.ticke(m[0].nr, S))) n++;
    } return { verkauft: n, stueck: T.Wa.z.stueck };
  },
  // Fassung 4 (Lauf 18): Ware mit eigenem Labor – die Tasche zuerst aus dem Labor füllen (ab LABOR_AB Stück im Lager), sonst beim Hehler; ticken wie beim Weg „ware“
  ware_labor(T, ende, f) {
    const S = SOLL.ware_sorte, X = T._wl, gefragt = new Set(); let n = 0, gefragt_tag = -1, ab_lab = 0;
    if (!X) { f.push('Fall leer: kein Labor'); return; }
    while (T.W.uhr.t < ende) {
      if (T.Q && T.Q.gewahrsam) { frei(T, ende); continue; }
      if (!(T.Wa.tasche[S] > 0)) {
        if (T.La.lager(X.id) >= SOLL.labor_ab) { reise(T, X.x, X.y); const r = T.La.abhole(X.id); if (ok(r)) { ab_lab += r.n; reise(T, ...MARKT); continue; } }
        const h = naechste(T, T.Wa.hehler().map(x => Object.assign({ tuer: [x.x, x.y] }, x)), x => offen(T, x.id))[0]; if (!h) { warte(T, 120); continue; } reise(T, h.x, h.y);
        const k = Math.min(SOLL.ware_n, Math.floor(spielerGeld(T).reduce((a, b) => a + b, 0) / T.Wa.einkaufspreis(S))); if (k < 1 || !ok(T.Wa.kaufe(h.id, S, k))) { warte(T, 120); continue; } reise(T, ...MARKT); }
      const tag = Math.floor(T.W.uhr.t / TAG); if (gefragt_tag !== tag) { gefragt_tag = tag; gefragt.clear(); }
      const m = (T.F ? T.F.leute : []).map(m => [m, T.F.lage(m)]).filter(([m]) => !gefragt.has(m.nr)).sort((a, b) => ab(T, a[1].x, a[1].y) - ab(T, b[1].x, b[1].y))[0];
      if (!m || ab(T, m[1].x, m[1].y) > 150) { reise(T, ...MARKT); warte(T, 20); continue; }
      for (let k = 0; k < 3; k++) { const q = T.F.lage(m[0]); if (ab(T, q.x, q.y) <= T.Wa.R.kunde_m) break; reise(T, q.x, q.y); }
      gefragt.add(m[0].nr); if (!T.F.leute.includes(m[0])) continue; if (ok(T.Wa.ticke(m[0].nr, S))) n++;
    } return { verkauft: n, stueck: T.Wa.z.stueck, labor_stueck: ab_lab, wohnung: X.id };
  },
  // Ladenüberfall: der nächste offene Laden ohne Vorsicht, 8 echte Sekunden bleiben, 300 m weg, warten bis die Fahndung endet
  ueberfall(T, ende, f) {
    let n = 0, beute = 0; while (T.W.uhr.t < ende) {
      if (T.Q && T.Q.gewahrsam) { frei(T, ende); continue; }
      const tag = Math.floor(T.W.uhr.t / TAG), L = naechste(T, LAEDEN, l => l.tuer && T.Be.S.get(l.id) && T.Be.S.get(l.id).handel && T.Be.S.get(l.id).vorsichtig_bis < tag && offen(T, l.id))[0];
      if (!L) { warte(T, 120); continue; } reise(T, ...tuer(L)); const g = spielerGeld(T)[1]; if (!ok(T.Be.ueberfall(L.id))) { warte(T, 30); continue; }
      warte(T, 8); if (spielerGeld(T)[1] > g) { n++; beute += spielerGeld(T)[1] - g; }
      const p = T.W.spieler, w = Math.atan2(p.y - L.y, p.x - L.x); reise(T, p.x + 300 * Math.cos(w), p.y + 300 * Math.sin(w));
      for (let i = 0; i < 40 && T.P && T.P.fahndung.stufe > 0 && !(T.Q && T.Q.gewahrsam); i++) warte(T, 15);
    } return { ueberfaelle: n, beute_dm: Math.round(beute / 100) };
  },
  // Lauf 19 (A7a): Kurier vom Kiosk – am nächsten Kiosk mit Angebot annehmen, die 6 Päckchen der Reihe nach austragen (Bezugstempo), höchstens 3 Runden am Tag; sonst warten
  kurier(T, ende, f) {
    if (!T.Ku) { f.push('Fall leer: kein Kurier in der Welt'); return; } let runden = 0, pakete = 0, fertig = 0;
    while (T.W.uhr.t < ende) {
      if (T.Q && T.Q.gewahrsam) { frei(T, ende); continue; }
      const tag = Math.floor(T.W.uhr.t / TAG); if (T.Ku.runden_heute(tag) >= T.Ku.R.runden_tag) { warte(T, 300); continue; }
      const L = naechste(T, LAEDEN, l => l.art === T.Ku.R.art && l.tuer && offen(T, l.id))[0]; if (!L) { warte(T, 300); continue; }
      reise(T, ...tuer(L)); const r = T.Ku.annehmen(L.id); if (!ok(r)) { warte(T, 60); continue; } runden++;
      for (let i = 0; i < 12 && T.Ku.runde; i++) { const X = T.Ku.runde, z = X.ziele[X.i]; reise(T, z.x, z.y); }
      pakete += T.Ku.zuletzt ? T.Ku.zuletzt.geschafft : 0; if (T.Ku.zuletzt && T.Ku.zuletzt.ende === 'fertig') fertig++;
    } return { runden, fertig, pakete, lohn_dm: T.Ku.z.lohn_pf / 100 };
  },
  // Schutzgeld: an den nächsten Einzel-Läden fordern, dann jeden Tag reihum abholen
  schutzgeld(T, ende, f) {
    const liste = []; for (const l of naechste(T, LAEDEN, l => l.tuer && T.Be.S.get(l.id) && T.Be.einzel(T.Be.S.get(l.id).L))) { if (liste.length >= SOLL.schutz_laeden) break; reise(T, ...tuer(l)); if (ok(T.Be.schutzgeld_fordern(l.id))) liste.push(l); }
    if (!liste.length) { f.push('Fall leer: kein Schutzgeld'); return; } let b = 0;
    while (T.W.uhr.t < ende) { if (T.Q && T.Q.gewahrsam) { frei(T, ende); continue; }
      for (const l of liste) { const s = T.Be.S.get(l.id); if (!s.schutz || !(s.schutz.offen_pf > 0)) continue; reise(T, ...tuer(l)); const r = T.Be.schutzgeld_abholen(l.id); if (ok(r)) b += r.betrag; }
      warte(T, 1800); }
    return { laeden: liste.length, kassiert_dm: Math.round(b / 100) };
  }
};
// ---------- still: Mietshaus, eigener Laden (mit Waschen) – Welt ohne Leute (die Wirtschaft rechnet ohne Zufall) ----------
const NUR = ['geld', 'wirtschaft', 'betriebe', 'immobilien', 'aufstieg', 'spielstand'];
function still() {
  const r = {};
  { const T = welt({ nur: NUR }); T.W.schritt(); T.W.schritt(); const H_ = [...T.Im.haeuser.values()].map(X => [X, T.Im.preis_haus(X.id)]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1])[0];
    if (H_) { T.G.schoepfe('sp:bar', H_[1], 's', 'entwickler'); an(T, H_[0].x, H_[0].y); const k = T.Im.kaufe_haus(H_[0].id); const t0 = T.W.uhr.t; T.W.laufe(60 * TAG); an(T, H_[0].x, H_[0].y); const m = T.Im.miete_abholen(H_[0].id);
      const eh = (T.W.uhr.t - t0) / ECHT_H, b = ok(m) ? (m.pf || m.betrag || 0) / 100 : 0, bar = T.G.stand('sp:bar'); r.mietshaus = { id: H_[0].id, preis_dm: H_[1] / 100, gekauft: ok(k), miete_dm: b, schwarz_dm: bar.w / 100, rate: b / eh, amort_h: b > 0 ? (H_[1] / 100) / (b / eh) : Infinity, pruefe: T.G.pruefe() }; } }
  { const T = welt({ nur: NUR }); T.W.schritt(); T.W.schritt(); T.W.laufe(7 * TAG);
    const BL = LAEDEN.filter(l => l.tuer && T.Be.kaufbar(l.id) && T.Be.S.get(l.id).stand === 'offen').map(l => [l, T.Be.preis(l.id)]).sort((a, b) => a[1] - b[1]), B = BL[0];
    r.laden_preise_dm = BL.map(x => x[1] / 100);
    // Fassung 3 (Lauf 16): erst kaufen, dann das Schwarzgeld zum Waschen schöpfen – seit dem 29.11. nimmt der Kauf Schwarzgeld zuerst, sonst fehlt es danach beim Einlegen (gemessen: wasch_rate 0)
    if (B) { const [l, P] = B; T.G.schoepfe('sp:bar', P, 's', 'entwickler'); an(T, ...tuer(l)); const k = T.Be.kaufen(l.id); T.G.schoepfe('sp:bar', 50000000, 'w', 'entwickler');
      const w0 = T.G.bilanz.gewaschen, t0 = T.W.uhr.t; if (ok(k)) T.Be.einlegen(l.id, 50000000); T.W.laufe(30 * TAG); an(T, ...tuer(l)); const a = T.Be.abholen(l.id); const eh = (T.W.uhr.t - t0) / ECHT_H;
      const ein = ok(a) ? a.betrag / 100 : 0, gew = (T.G.bilanz.gewaschen - w0) / 100;
      // die Einnahmen enthalten das Gewaschene (nach Steuer) – der Laden selbst bringt den Rest (zweiter Prüfer, Befund 8); Amortisation ohne Waschen
      const st = T.Be.R.steuer_anteil, eigen = ein - gew * (1 - st);
      r.laden = { id: l.id, art: l.art, preis_dm: P / 100, gekauft: ok(k), einnahmen_dm: ein, rate: ein / eh, eigen_rate: eigen / eh, wasch_rate: gew / eh, steuer: st, amort_h: eigen > 0 ? (P / 100) / (eigen / eh) : Infinity, pruefe: T.G.pruefe() }; } }
  r.wohnung_dm = Math.min(...D0.k3im.wohnungen.map(x => x.preis_dm)); r.wohnung_labor_dm = Math.min(...D0.k3im.wohnungen.filter(x => ['arm', 'einfach'].includes(x.s)).map(x => x.preis_dm));
  return r;
}

// ---------- Lauf ----------
const t_ms = Date.now();
const klasse = { kurier: 'sauber', arbeit: 'sauber', tagelohn: 'schwarz', pfand: 'sauber', musik: 'sauber', fund: 'sauber', telefon: 'schwarz', ware: 'schwarz', ware_labor: 'schwarz', ueberfall: 'schwarz', schutzgeld: 'schwarz' };
// Fassung 4 (Lauf 18): Wohnung für das Labor – dieselbe, mit der die Leiter rechnet: die billigste arm/einfach (labor.js schichten), bei gleichem Preis die nächste zum Markt
// (zweiter Prüfer Lauf 18, Befund 5: vorher die nächste zum Markt, 153 000 statt 90 000 DM – Preis und Lage passten nicht zusammen)
const WL = D0.k3im.wohnungen.filter(x => M.LA.REGELN.schichten.includes(x.s)).map(x => [x, x.preis_dm, Math.hypot(x.x - MARKT[0], x.y - MARKT[1])]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0])[0];
const opt_wl = () => WL ? { start_dm: WL.preis_dm + M.LA.REGELN.kosten_pf / 100 + SOLL.ware_start_dm, start_art: 'w', vorher: (T, f) => { const X = T.Im.wohnungen.get(WL.id); if (!X) { f.push('Fall leer: Wohnung ' + WL.id + ' fehlt'); return; } an(T, X.x, X.y);
  const k = T.Im.kaufen(X.id); if (!ok(k)) { f.push('Kauf der Wohnung: ' + JSON.stringify(k)); return; } const e = T.La.einrichte(X.id, SOLL.ware_sorte); if (!ok(e)) { f.push('Labor: ' + JSON.stringify(e)); return; } T._wl = X; } } : {};

// --wege a,b: nur diese Wege (Fehlersuche; die Prüfungen sind dann nicht vollständig)
const NURW = arg('--wege') ? arg('--wege').split(',') : null;
for (const k of Object.keys(AB).filter(k => !NURW || NURW.includes(k))) miss(k, klasse[k], SOLL.dauer_h[k], AB[k], k === 'ware' ? { start_dm: SOLL.ware_start_dm, start_art: 'w' } : k === 'ware_labor' ? opt_wl() : k === 'musik' ? { start_dm: SOLL.musik_start_dm } : {});
const ST = still();
log('  · still: ' + JSON.stringify(ST));
// Klasse nach dem Geld, das wirklich ankam (Messung, nicht Annahme)
for (const W of WEGE) W.klasse_gemessen = W.rate_w > Math.abs(W.rate_s) ? 'schwarz' : 'sauber';
// Prüfungen in Teilen: jedes Teil hat eine Kennung; Gegenproben sehen jedes Teil, das beim unveränderten Kern grün ist und rot wird (zweiter Prüfer, Befund 21)
const ROT_TEILE = []; const teil = (f, id, gut, text) => { if (!gut) { ROT_TEILE.push(id); f.push(text); } };
// ---------- GL1 Wege gemessen ----------
{ const f = []; for (const W of WEGE) { teil(f, 'GL1:' + W.name + ':ablauf', !W.fehler.length, W.name + ': ' + W.fehler.join(', ')); teil(f, 'GL1:' + W.name + ':geld', W.rate > 0, W.name + ': kein Geld (' + W.rate.toFixed(0) + ' DM/h)');
    teil(f, 'GL1:' + W.name + ':klasse', W.klasse_gemessen === W.klasse, W.name + ': Klasse ' + W.klasse_gemessen + ' statt ' + W.klasse); }
  for (const k of ['mietshaus', 'laden']) teil(f, 'GL1:' + k, ST[k] && ST[k].gekauft && ST[k].rate > 0, 'still ' + k + ': ' + JSON.stringify(ST[k]));
  // Fassung 4: das eigene Labor lieferte wirklich (sonst misst „ware_labor“ nur den Hehler)
  { const X = WEGE.find(W => W.name === 'ware_labor'); if (X) teil(f, 'GL1:ware_labor:labor', X.info && X.info.labor_stueck > 0, 'ware_labor: das Labor lieferte nichts (' + JSON.stringify(X.info) + ')'); }
  // die Leiter rechnet mit dem Preis der Wohnung, in der „ware_labor“ gemessen wurde (zweiter Prüfer Lauf 18, Befund 5)
  { const X = WEGE.find(W => W.name === 'ware_labor'); if (X) teil(f, 'GL1:ware_labor:wohnung', WL && WL.preis_dm === ST.wohnung_labor_dm, 'ware_labor misst Wohnung ' + (WL && WL.id) + ' (' + (WL && WL.preis_dm) + ' DM), die Leiter rechnet mit ' + ST.wohnung_labor_dm + ' DM'); }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, 8).join(' · ') : WEGE.length + ' Wege und 2 stille, jeder bringt Geld in seiner Klasse'); }
const saub = WEGE.filter(W => W.klasse === 'sauber'), schw = WEGE.filter(W => W.klasse === 'schwarz'), best = L => L.slice().sort((a, b) => b.rate - a.rate)[0];
// ---------- GL2 sauber langsamer, aber sicherer ----------
// Risiko = Fahndungen + Festnahmen je Stunde; jeder schwarze Weg, der schneller ist als der beste saubere, trägt Risiko (zweiter Prüfer, Befund 16)
{ const f = [], bs = best(saub), bw = best(schw), risiko = W => W.fahndungen + W.festnahmen;
  teil(f, 'GL2:schneller', bs && bw && bs.rate < bw.rate, 'sauber ' + (bs && bs.name) + ' ' + (bs ? bs.rate.toFixed(0) : '–') + ' DM/h nicht unter schwarz ' + (bw && bw.name) + ' ' + (bw ? bw.rate.toFixed(0) : '–'));
  for (const W of saub) teil(f, 'GL2:' + W.name + ':sicher', !risiko(W), W.name + ' (sauber) mit Risiko ' + risiko(W).toFixed(2) + '/h');
  for (const W of schw) if (bs && W.rate > bs.rate) teil(f, 'GL2:' + W.name + ':risiko', risiko(W) > 0, W.name + ' (schwarz, ' + W.rate.toFixed(0) + ' DM/h) schneller als ' + bs.name + ' und ohne Risiko');
  teil(f, 'GL2:festnahme', schw.some(W => W.festnahmen > 0), 'kein schwarzer Weg mit Festnahmen');
  pruef(PRUEF[1], !f.length, (f.length ? 'FEHLER ' + f.join(' · ') + ' – ' : '') + 'bester sauberer Weg ' + (bs ? bs.name + ' ' + bs.rate.toFixed(0) : '–') + ' DM/h, bester schwarzer ' + (bw ? bw.name + ' ' + bw.rate.toFixed(0) : '–') + ' DM/h'); }
// ---------- GL3 Leiter ----------
// Fassung 2: Ablauf je Viertelstunde, eine Tätigkeit zur Zeit (zweiter Prüfer, Befunde 8–10). Ohne Laden arbeitet der Spieler sauber (Dauer-Rate: Arbeit höchstens Monatsdeckel ÷ 24 echte Stunden);
// mit Laden geht er dem besten schwarzen Weg nach, die Läden waschen (je Laden die gemessene Waschrate, nach Steuer) und bringen ihre eigenen Einnahmen. Gekauft wird: der erste Laden, dann die Wohnung (Schicht für das Labor),
// dazwischen weitere Läden, solange ihre Waschgrenze kleiner ist als das Schwarzgeld je Stunde (Preise der kaufbaren Läden aufsteigend; Annahme: jeder weitere Laden bringt und wäscht wie der erste); Labor mit jedem Geld (labor.js), Mietshaus sauber.
function leiter(o = {}) {
  // Fassung 4: o.preis skaliert alle Preise (nur für die gerechnete Variante b), o.eigen die eigenen Einnahmen der Läden (Variante c)
  const kp = o.preis || 1, L = ST.laden || { preis_dm: Infinity, eigen_rate: 0, wasch_rate: 0, steuer: 0.15 }, MH = { preis_dm: (ST.mietshaus || { preis_dm: Infinity }).preis_dm * kp }, P = (ST.laden_preise_dm || [L.preis_dm]).map(x => x * kp), WO = ST.wohnung_labor_dm * kp;
  const dauer = W => W.name === 'arbeit' ? Math.min(W.rate, M.AR.REGELN.monat_max_pf / 100 / 24) : W.rate;
  const sw = schw.filter(W => W.name !== 'ware_labor'), WLm = WEGE.find(W => W.name === 'ware_labor');
  // Fassung 4 (Lauf 18): ohne Labor zählt der beste schwarze Weg ohne „ware_labor“; ab dem Labor (o.labor) der bessere von beiden (Ertrag des eigenen Labors, zweiter Prüfer Lauf 15, Befund 4)
  const rs = Math.max(0, ...saub.map(dauer)), rw0 = best(sw) ? best(sw).rate : 0, rwl = o.labor && WLm ? Math.max(rw0, WLm.rate) : rw0, wr = L.wasch_rate * (o.wasch || 1), kl = M.LA.REGELN.kosten_pf / 100 * kp;
  let rw = rw0;
  let S = 0, W = 0, n = 0, t = 0; const z = { laden: Infinity, wohnung: Infinity, labor: Infinity, mietshaus: Infinity }, dt = 0.25, kauf = b => { if (o.schwarz) { const a = Math.min(S, b); S -= a; W -= b - a; } else S -= b; }, hat = b => (o.schwarz ? S + W : S) >= b;
  while (t < 3000 && z.mietshaus === Infinity) {
    t += dt; if (!n) { if (o.schwarz) W += rw * dt; else S += rs * dt; } else { W += rw * dt; const w = Math.min(W, n * wr * dt); W -= w; S += w * (1 - L.steuer) + n * L.eigen_rate * (o.eigen || 1) * dt; }
    if (!n) { if (hat(P[0])) { kauf(P[0]); n = 1; z.laden = t; } continue; }
    if (z.wohnung === Infinity && hat(WO)) { kauf(WO); z.wohnung = t; }
    if (z.wohnung < Infinity && z.labor === Infinity && S + W >= kl) { const a = Math.min(W, kl); W -= a; S -= kl - a; z.labor = t; rw = rwl; }
    if (z.labor < Infinity && hat(MH.preis_dm)) { kauf(MH.preis_dm); z.mietshaus = t; }
    if (o.zukauf && n < P.length && n * wr < rw && hat(P[n])) { kauf(P[n]); n++; }
  }
  return Object.assign(z, { laeden: n, rs, rw: rw0, rw_labor: rwl });
}
// zwei Wege durch die Leiter: ohne und mit Zukauf weiterer Läden (mehr Waschgrenze); je Stufe zählt der schnellere
// Fassung 3 (Lauf 16): Kauf auch mit Schwarzgeld ist seit 29.11. die Regel (Entscheidung des Projektinhabers a, immobilien.js/betriebe.js) – die Leiter rechnet damit; „nur sauber“ bleibt als Variante zum Vergleich
const L_ohne = leiter({ schwarz: true, labor: true }), L_mit = leiter({ schwarz: true, zukauf: true, labor: true }), L_best = {}; for (const k of ['laden', 'wohnung', 'labor', 'mietshaus']) L_best[k] = Math.min(L_ohne[k], L_mit[k]);
const LEITER = Object.assign(L_best, { laeden: L_mit.laeden, rs: L_ohne.rs, rw: L_ohne.rw, rw_labor: L_ohne.rw_labor, ohne_labor_mietshaus: Math.min(leiter({ schwarz: true }).mietshaus, leiter({ schwarz: true, zukauf: true }).mietshaus), ohne: { wohnung: L_ohne.wohnung, mietshaus: L_ohne.mietshaus }, mit: { wohnung: L_mit.wohnung, mietshaus: L_mit.mietshaus, laeden: L_mit.laeden } }, { nur_sauber_wohnung: (ST.wohnung_labor_dm) / Math.max(1e-9, Math.max(0, ...saub.map(W => W.name === 'arbeit' ? Math.min(W.rate, M.AR.REGELN.monat_max_pf / 100 / 24) : W.rate))) });
{ const f = []; for (const k of Object.keys(SOLL.leiter_h)) teil(f, 'GL3:' + k, LEITER[k] <= SOLL.leiter_h[k], k + ' nach ' + (isFinite(LEITER[k]) ? LEITER[k].toFixed(1) : '∞') + ' h (Soll ≤ ' + SOLL.leiter_h[k] + ')');
  teil(f, 'GL3:mietshaus_min', LEITER.mietshaus >= SOLL.mietshaus_min_h, 'Mietshaus schon nach ' + LEITER.mietshaus.toFixed(1) + ' h');
  pruef(PRUEF[2], !f.length, (f.length ? 'FEHLER ' + f.join(' · ') + ' – ' : '') + 'Laden ' + LEITER.laden.toFixed(1) + ' h, Wohnung ' + LEITER.wohnung.toFixed(1) + ' h, Labor ' + LEITER.labor.toFixed(1) + ' h, Mietshaus ' + LEITER.mietshaus.toFixed(1) + ' h (ohne Labor-Ertrag ' + LEITER.ohne_labor_mietshaus.toFixed(1) + ' h; schwarz ' + LEITER.rw.toFixed(0) + ', mit Labor ' + LEITER.rw_labor.toFixed(0) + ' DM/h), ' + LEITER.laeden + ' Läden (nur sauber bis zur Wohnung ' + LEITER.nur_sauber_wohnung.toFixed(0) + ' h)'); }
// Varianten (nur gerechnet aus den Messwerten, keine Sollwerte): (a) wie vor dem 29.11. nur mit sauberem Geld kaufen, (b) Waschen 2 ×, (c) Miete wöchentlich
const VARIANTEN = (() => { const MH = ST.mietshaus || { preis_dm: Infinity, rate: 0 }, r = {}, k = z => ({ laden: z.laden, wohnung: z.wohnung, labor: z.labor, mietshaus: z.mietshaus, laeden: z.laeden });
  r.a_nur_sauber_kauft = k(leiter({ zukauf: true })); r.b_waschen_2x = k(leiter({ schwarz: true, wasch: 2, zukauf: true }));
  r.c_miete_woechentlich = { mietshaus_amort_h: MH.rate > 0 ? MH.preis_dm / (MH.rate * 30 / 7) : Infinity };
  // Fassung 4 (Lauf 18, für die Entscheidung): (c) Ertrag nach GTA-Art – Monatsergebnis je Spieltag (× 30; das Geld gäbe es in der Stadt nicht, es käme von auswärts)
  const LD = ST.laden || { amort_h: Infinity }, lc = leiter({ schwarz: true, zukauf: true, labor: true, eigen: 30 });
  r.c_gta_ertrag_je_spieltag = { mietshaus_amort_h: MH.rate > 0 ? MH.preis_dm / (MH.rate * 30) : Infinity, laden_amort_h: LD.amort_h / 30, wohnung: lc.wohnung, labor: lc.labor, mietshaus: lc.mietshaus };
  // (b) alle Preise × k: das größte k (Halbierung), bei dem jede Stufe ihr Soll erreicht – „so billig müsste es sein“
  { const passt = k => { const a = leiter({ schwarz: true, labor: true, preis: k }), b = leiter({ schwarz: true, zukauf: true, labor: true, preis: k }); return Object.keys(SOLL.leiter_h).every(q => Math.min(a[q], b[q]) <= SOLL.leiter_h[q]); };
    let lo = 0, hi = 1; if (passt(1)) lo = 1; else for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (passt(m)) lo = m; else hi = m; }
    r.b_preise_noetig = { faktor: lo, laden_dm: (ST.laden_preise_dm || [Infinity])[0] * lo, wohnung_dm: ST.wohnung_labor_dm * lo, labor_dm: M.LA.REGELN.kosten_pf / 100 * lo, mietshaus_dm: (ST.mietshaus || { preis_dm: Infinity }).preis_dm * lo }; }
  for (const v of Object.values(r)) for (const q of Object.keys(v)) v[q] = q === 'faktor' ? Math.round(v[q] * 1e4) / 1e4 : Math.round(v[q] * 10) / 10; return r; })();
log('  · Varianten (nur gerechnet): ' + JSON.stringify(VARIANTEN));
// ---------- GL4 kein Weg macht alle anderen überflüssig ----------
{ const f = [], R = WEGE.slice().sort((a, b) => b.rate - a.rate), dom = (a, b) => a.rate >= b.rate && a.fahndungen <= b.fahndungen && a.start_dm <= b.start_dm;
  for (const a of WEGE) teil(f, 'GL4:' + a.name + ':vorn', !WEGE.every(b => b === a || dom(a, b)), a.name + ' ist in Rate, Risiko und Startkapital mindestens so gut wie jeder andere Weg');
  teil(f, 'GL4:faktor', !(R.length > 1 && R[0].rate > SOLL.faktor_max * R[1].rate), (R[0] ? R[0].name + ' ' + R[0].rate.toFixed(0) : '–') + ' DM/h > ' + SOLL.faktor_max + ' × ' + (R[1] ? R[1].name + ' ' + R[1].rate.toFixed(0) : '–'));
  for (const k of ['mietshaus', 'laden']) { const a = ST[k] && ST[k].amort_h; teil(f, 'GL4:amort_' + k, a >= SOLL.amort_h[0] && a <= SOLL.amort_h[1], k + ' amortisiert sich in ' + (isFinite(a) ? a.toFixed(1) : '∞') + ' h (Soll ' + SOLL.amort_h.join('–') + ')'); }
  pruef(PRUEF[3], !f.length, (f.length ? 'FEHLER ' + f.join(' · ') + ' – ' : '') + 'Rangfolge: ' + R.map(W => W.name + ' ' + W.rate.toFixed(0)).join(', ') + '; Amortisation Mietshaus ' + (ST.mietshaus ? ST.mietshaus.amort_h.toFixed(1) : '–') + ' h, Laden ' + (ST.laden ? ST.laden.amort_h.toFixed(1) : '–') + ' h'); }
// ---------- GL5 Geld aus dem Nichts ----------
// Geld für den Spieler neu: nur Startkapital (entwickler) und der Lohn der Telefon-Aufträge (telefon.js: von auswärts); jeder andere Weg nimmt sein Geld aus einem Topf der Stadt
{ const f = []; for (const W of WEGE) { teil(f, 'GL5:' + W.name + ':pruefe', !W.geld_pruefe, W.name + ': ' + JSON.stringify(W.geld_pruefe));
    const fremd = Object.entries(W.neu).filter(([q]) => q !== 'entwickler' && !(W.name === 'telefon' && q === 'auswaerts')); teil(f, 'GL5:' + W.name + ':neu', !fremd.length, W.name + ': Geld neu für den Spieler ' + JSON.stringify(fremd)); }
  for (const k of ['mietshaus', 'laden']) teil(f, 'GL5:' + k, !(ST[k] && Object.values(ST[k].pruefe).some(v => v)), k + ': ' + JSON.stringify(ST[k] && ST[k].pruefe));
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'geld.pruefe in allen ' + (WEGE.length + 2) + ' Welten 0'); }
// ---------- GL6 Kurier-Lohn (Auftrag 2026-12-02-2104-kurier, vor dem Bau geschrieben; Ausgangswert Lauf 19: 480 DM/h) ----------
{ const f = [], K = WEGE.find(W => W.name === 'kurier'), A = WEGE.find(W => W.name === 'arbeit');
  teil(f, 'GL6:kurier', !!K && K.rate_s >= 150 && K.rate_s <= 250, 'Kurier ' + (K ? K.rate_s.toFixed(0) + ' DM/h sauber' : 'nicht gemessen') + ' statt 150–250 (E6, 30.11.)');
  pruef(PRUEF[5], !f.length, (f.length ? 'FEHLER ' + f.join(' · ') : 'Kurier ' + K.rate_s.toFixed(0) + ' DM/h sauber') + (A ? ' · Anstellung ' + A.rate_s.toFixed(0) + ' DM/h (Faktor ' + (K ? (K.rate_s / A.rate_s).toFixed(1) : '–') + ')' : '')); }

const gruen = erg.filter(e => e.ok).length;
const tab = ['| Weg | Klasse | DM je echte Stunde | sauber | schwarz | Ruf/h | Fahndungen/h | Festnahmen/h | Startkapital |', '|---|---|---|---|---|---|---|---|---|',
  ...WEGE.map(W => '| ' + W.name + ' | ' + W.klasse + ' | ' + W.rate.toFixed(0) + ' | ' + W.rate_s.toFixed(0) + ' | ' + W.rate_w.toFixed(0) + ' | ' + W.ruf.toFixed(1) + ' | ' + W.fahndungen.toFixed(2) + ' | ' + W.festnahmen.toFixed(2) + ' | ' + W.start_dm + ' |'),
  ...['mietshaus', 'laden'].filter(k => ST[k]).map(k => '| ' + k + ' (still) | sauber | ' + ST[k].rate.toFixed(0) + ' | | | | | | ' + ST[k].preis_dm + ' (Amortisation ' + ST[k].amort_h.toFixed(1) + ' h) |'),
  '', 'Varianten (gerechnet): ' + JSON.stringify(VARIANTEN), 'Leiter (echte Stunden): Laden ' + LEITER.laden.toFixed(1) + ', Wohnung ' + LEITER.wohnung.toFixed(1) + ', Labor ' + LEITER.labor.toFixed(1) + ', Mietshaus ' + LEITER.mietshaus.toFixed(1) + '; nur sauber bis zur Wohnung ' + LEITER.nur_sauber_wohnung.toFixed(0) + ' h'];
const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen (' + ((Date.now() - t_ms) / 1000).toFixed(0) + ' s)';
if (MUT) console.log('ROT: ' + ROT_TEILE.join(' '));
console.log(zeile);
if (!MUT && !KERN) { const aus = erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n\n' + tab.join('\n') + '\n\n' + JSON.stringify({ WEGE: WEGE.map(W => Object.assign({}, W, { fehler: W.fehler })), ST, LEITER, VARIANTEN, ROT_TEILE }) + '\n' + zeile + '\n';
  fs.writeFileSync(path.join(ROOT, A_.includes('--ausgang') ? 'art/karte3/geldleiter-ausgangswert.txt' : NURW ? 'art/karte3/geldleiter-wege.txt' : 'art/karte3/geldleiter-test.txt'), aus); log(tab.join('\n')); }
// ---------- Gegenproben (im Modus --kurz; erkannt, wenn eine Prüfung rot wird, die der unveränderte Kern im selben Modus grün hat) ----------
if (!MUT && !KERN && A_.includes('--gegenproben')) {
  const MU = require('./k3-geldleiter-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'geldleiter-mut-' + process.pid + '-'));
  const kind = (a) => new Promise(res => { const p = cp.spawn(process.execPath, [__filename, '--mutation', ...a]); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', () => { const rt = ((out.match(/ROT: (.*)/) || [])[1] || '').trim(); res({ rot: rt ? rt.split(' ') : [], ok: /ERGEBNIS: \d+ von/.test(out), out }); }); });
  (async () => {
    const basis = await kind([]); log('Gegenproben – unveränderter Kern (--kurz) rot: ' + (basis.rot.join(' ') || '–'));
    const R = []; for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map(async ([name, datei, alt, neu], k) => {
      const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1; if (n !== 1) return [name, false, 'Stelle ' + n + '-mal gefunden'];
      const fd = path.join(tmp, (i + k) + '_' + path.basename(datei)); fs.writeFileSync(fd, src.replace(alt, neu)); const r = await kind(['--kern', fd, '--ziel', datei]);
      const neu_rot = r.rot.filter(x => !basis.rot.includes(x)); return [name, r.ok && neu_rot.length > 0, r.ok ? 'rot: ' + (r.rot.join(' ') || '–') : 'ABBRUCH ' + r.out.split('\n').filter(Boolean).slice(-1)[0]]; })));
    let rot = 0; for (const [n_, e, w] of R) { if (e) rot++; log((e ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + n_ + ' – ' + w); }
    const z = 'GEGENPROBEN: ' + rot + ' von ' + MU.length + ' (unveränderter Kern --kurz rot: ' + (basis.rot.join(' ') || '–') + ')'; console.log(z);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/geldleiter-gegenproben.txt'), R.map(([n_, e, w]) => (e ? 'rot ' : 'GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + z + '\n');
    process.exit(gruen === PRUEF.length && rot === MU.length ? 0 : 1);
  })();
} else process.exit(gruen === PRUEF.length ? 0 : 1);
