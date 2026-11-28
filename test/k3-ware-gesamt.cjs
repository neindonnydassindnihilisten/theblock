// THE BLOCK – Prüfung Ware und Ticken in der Gesamtwelt (Paket A6a, Ausbau-Lauf 6 der Spur A, 28.11.2026, Auftrag 2026-11-28-1753-ausbau-a; Bauzettel docs/plan/bauzettel-ware-ab.md).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „trägt Ware“ und „tickt“ mit den echten Läufern (Kunden), Leute I (Zeugen),
// Leute II (Haushalt des Kunden), Polizei I (Verbrechen), Polizei II (Festnahme, Gewahrsam), dem eigenen Auto und dem Aufstieg in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Ausgangswert am Zusammenbau ohne Ware (gesamt.js vor Paket A6a): art/karte3/ware-gesamt-ausgangswert.txt. Daten: das Objekt D der Probe-Spieldatei Gamedesign (F58), je Welt eine eigene Kopie (F71).
// Sollwerte in der Tabelle SOLL (F66). Aufruf: node test/k3-ware-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GW1 Ware in der Gesamtwelt', 'GW2 Leute und Polizei sehen das Ticken', 'GW3 Festnahme und Gewahrsam', 'GW4 im eigenen Auto', 'GW5 Ruf', 'GW6 Gleichlauf'];
const SOLL = { hehler: 5, kunde_m: 3, spielsek: 30, ruf_tag: 3 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), WA: lade('ware') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), neueD = () => JSON.parse(DSTR), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Ware und Ticken in der Gesamtwelt (test/k3-ware-gesamt.cjs) ===');
const nach = (a, b) => (a.id < b.id ? -1 : 1);
const H1 = D0.k3w.laeden.filter(l => ['pfandhaus', 'spielhalle', 'wettbuero', 'hafenkneipe'].includes(l.art) && l.tuer).sort(nach)[0];
const MARKT = D0.orte.find(o => o.n === 'Test: Leute – Markt (Streit, Gefahr)');
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
// Welt: Dienstag (Tag 1), 12 Uhr; der Spieler steht am Hehler
function welt(std = 12, saat = 7) {
  const T = GS.baue(M, neueD(), { saat, start: TAG + std * 3600 }), ev = [];
  T.W.spieler = { x: H1.tuer[0], y: H1.tuer[1], blick: 0, tempo: 0 };
  T.W.ereignisse.hoere(e => ev.push({ nr: e.nr, art: e.art, x: e.x, y: e.y, von: e.von, d: e.daten || {}, t: T.W.uhr.t }));
  T.__ev = ev; if (T.G) T.G.schoepfe('sp:bar', 500000, 's', 'entwickler'); return T;
}
const am_hehler = T => { T.W.spieler.x = H1.tuer[0]; T.W.spieler.y = H1.tuer[1]; };
const am_markt = T => { T.W.spieler.x = MARKT.x; T.W.spieler.y = MARKT.z; };
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const nul = o => Object.values(o).every(v => v === 0);
// ticken an den echten Läufern: zum nächsten Läufer gehen (0,5 m daneben), im selben Schritt fragen; höchstens n Läufer, bis k Verkäufe
function ticke_rund(T, sorte, n, k = 99, o_vorher = null) {
  const R = []; let verk = 0;
  for (let i = 0; i < n && verk < k; i++) {
    // wer in dieser Welt schon gefragt wurde, wird übersprungen (über alle Runden der Welt)
    const sp = T.W.spieler, gefragt = T.__gefragt || (T.__gefragt = new Set());
    let best = null, bd = Infinity; for (const m of T.F.leute) { if (gefragt.has(m.nr)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d < bd) { bd = d; best = { m, q }; } }
    if (!best) break; sp.x = best.q.x + 0.5; sp.y = best.q.y;
    const K = T.Wa.kunde ? T.Wa.kunde({ nr: best.m.nr, x: best.q.x, y: best.q.y, m: best.m }) : null, k0 = K && T.G.stand(K.topf) ? T.G.stand(K.topf).s + T.G.stand(K.topf).w : null;
    const q0 = T.N2 ? T.N2.lage0(best.m) : null, h = q0 ? T.N2.wohnung_fuer(q0.x, q0.y, best.m.nr) : null, vorher = o_vorher ? o_vorher(T, best) : null;
    if (o_vorher && vorher === null) { spielmin(T, 0.2); continue; }   // ohne Stelle für die Streife: diesen Läufer nicht fragen
    const r = T.Wa.ticke(best.m.nr, sorte); gefragt.add(best.m.nr); R.push({ nr: best.m.nr, r, K, k0, h, benannt: !!best.m.benannt, vorher, k1: K && T.G.stand(K.topf) ? T.G.stand(K.topf).s + T.G.stand(K.topf).w : null });
    if (r.ok) verk++; spielmin(T, 0.5);
  }
  return R;
}
let summe1 = null;

// ---------- GW1 Ware in der Gesamtwelt: Hehler aus den Daten der Seite, Ticken an echten Läufern am Markt, Geld aus dem Haushalt des Kunden ----------
{
  const f = []; let beleg = '';
  if (!H1 || !MARKT) f.push('Fall leer: kein Hehler mit Tür oder kein Sprungpunkt am Markt');
  else {
    const T = welt(); if (!T.Wa) f.push('Ware ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.WA)');
    else {
      if (T.Wa.hehler().length !== SOLL.hehler) f.push(T.Wa.hehler().length + ' Hehler statt ' + SOLL.hehler);
      spielmin(T, 1); am_hehler(T); const k = T.Wa.kaufe(H1.id, 'w2', 30); if (!k.ok) f.push('Fall leer: Kauf ' + JSON.stringify(k));
      am_markt(T); spielmin(T, 2); am_markt(T); const b0 = bar(T), R = ticke_rund(T, 'w2', 40), ok = R.filter(x => x.r.ok), b1 = bar(T);
      if (ok.length < 3) f.push('am Markt nur ' + ok.length + ' Verkäufe an ' + R.length + ' Läufer (' + JSON.stringify(R.slice(0, 6).map(x => x.r.grund || 'ok')) + ')');
      for (const x of ok) { if (!x.K || !/^(hh|p):/.test(x.K.topf)) f.push('Kunde ' + x.nr + ' ohne Haushalt ' + JSON.stringify(x.K)); else if (x.k0 - x.k1 !== x.r.pf) f.push('Kunde ' + x.nr + ' zahlt ' + (x.k0 - x.k1) + ' statt ' + x.r.pf); }
      // Haushalt und Schicht wie Leute II beim Raub: Wohnung am Ort ohne Versatz (lage0), Schicht des Hauses (zweiter Prüfer, Befunde 21, 26)
      let vgl = 0; for (const x of ok) { if (x.benannt || !x.h) continue; vgl++; if (x.K.topf !== 'hh:' + x.h[0] || x.r.schicht !== x.h[4]) f.push('Kunde ' + x.nr + ': ' + x.K.topf + ' / ' + x.r.schicht + ' statt hh:' + x.h[0] + ' / ' + x.h[4]); }
      if (!vgl) f.push('Fall leer: kein namenloser Kunde zum Vergleich');
      const summe = ok.reduce((a, x) => a + x.r.pf, 0); if (b1.w - b0.w !== summe || b1.s !== b0.s) f.push('Spieler: schwarz +' + (b1.w - b0.w) + ', sauber +' + (b1.s - b0.s) + ' statt schwarz +' + summe);
      const gruende = {}; for (const x of R) { const g = x.r.ok ? 'ok' : x.r.grund; gruende[g] = (gruende[g] || 0) + 1; }
      if (gruende.zu_weit) f.push(gruende.zu_weit + '× zu weit, obwohl 0,5 m daneben');
      if (!nul(T.G.pruefe()) || !nul(T.Wa.pruefe())) f.push('Prüfungen ' + JSON.stringify([T.G.pruefe(), T.Wa.pruefe()]));
      summe1 = T.W.pruefsumme();
      beleg = T.Wa.hehler().length + ' Hehler; ' + H1.id + ': 30 × [Ware 2]; Markt: ' + R.length + ' Läufer gefragt ' + JSON.stringify(gruende) + ', ' + (summe / 100).toFixed(2) + ' DM schwarz aus den Haushalten';
    }
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, 6).join(' · ') : beleg);
}

// ---------- GW2 Leute und Polizei: jeder Verkauf ist für Leute I und Polizei I ein Verbrechen „ticken“; der Kunde ist kein Zeuge ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Wa || !T.N || !T.P) f.push('Fall leer: ' + JSON.stringify([!!T.Wa, !!T.N, !!T.P]));
  else {
    spielmin(T, 1); am_hehler(T); T.Wa.kaufe(H1.id, 'w2', 30); am_markt(T); spielmin(T, 2); am_markt(T);
    const w0 = T.N.z.wahrgenommen, R = ticke_rund(T, 'w2', 40), ok = R.filter(x => x.r.ok); spielmin(T, 1);
    const ev = T.__ev.filter(e => e.art === 'ticken'), taten = [...T.P.taten.values()].filter(t => t.art === 'ticken');
    if (ev.length !== ok.length) f.push(ev.length + ' Ereignisse „ticken“ bei ' + ok.length + ' Verkäufen');
    if (taten.length !== ok.length) f.push('Polizei kennt ' + taten.length + ' Taten „ticken“ statt ' + ok.length);
    if (taten.some(t => t.schwere !== 1)) f.push('Schwere ' + JSON.stringify(taten.map(t => t.schwere)));
    // ein Kunde darf Zeuge eines anderen Verkaufs sein, nie seines eigenen (Ereignis → Kunde über daten.opfer)
    const kunde_von = new Map(ev.map(e => [e.nr, e.d.opfer])), kz = T.N.zeugen.filter(z => z.art === 'ticken' && kunde_von.get(z.ereignis) === z.nr);
    if (kz.length) f.push(kz.length + ' Kunden sind Zeugen ihres eigenen Kaufs');
    if (!T.N.zeugen.some(z => z.art === 'ticken' && kunde_von.has(z.ereignis))) f.push('Fall leer: kein Zeuge eines Verkaufs');
    const zg = T.N.zeugen.filter(z => z.art === 'ticken').length;
    if (!(T.N.z.wahrgenommen > w0)) f.push('niemand nimmt das Ticken wahr (' + ok.length + ' Verkäufe am Markt)');
    // eine Streife hält 12 m neben dem Spieler (nächster Punkt des Spurnetzes): ein Verkauf vor ihren Augen ist sofort gemeldet, Fahndung (zweiter Prüfer, Befunde 18, 19)
    const u = T.P.einheiten.find(e => e.art === 'streife'); let st = -1, gesehen = 0;
    if (!u) f.push('Fall leer: keine Streife');
    else { const sp = T.W.spieler; let best = null; for (const q of T.P.sp) { const d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d >= 8 && d <= 14 && (!best || d < best.d)) best = { q, d }; }
      if (!best) f.push('Fall leer: kein Punkt des Spurnetzes 8–14 m neben dem Markt');
      else { // vor jedem Fragen hält die Streife am nächsten Punkt des Spurnetzes 5–18 m neben dem Spieler mit freier Sicht zu ihm und zum Kunden (er geht zu den Läufern)
        let abst = null; const halte = (Tt, be) => { const p = Tt.W.spieler, k = be.q; let b = null; for (const q of Tt.P.sp) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d >= 5 && d <= 18 && Tt.P.frei(q.x, q.y, p.x, p.y) && Tt.P.frei(q.x, q.y, k.x, k.y) && (!b || d < b.d)) b = { q, d }; } if (b) { Tt.P.stelle(u, b.q.r, b.q.d, { halt: true }); abst = b.d; } return b ? b.d : null; };
        am_hehler(T); const k2 = T.Wa.kaufe(H1.id, 'w2', 30 - T.Wa.in_tasche()); if (!k2.ok && T.Wa.in_tasche() === 0) f.push('Fall leer: Nachkauf ' + JSON.stringify(k2)); spielmin(T, 2); am_hehler(T);
        // diese Runde vor dem Hehler (Straße mit Gehweg; am Markt liegt die Fahrbahn hinter Ständen und Wänden)
        const m0 = T.P.meldungen.length, R2 = ticke_rund(T, 'w2', 40, 1, halte); spielmin(T, 0.2); gesehen = T.P.meldungen.slice(m0).filter(m => m.quelle === 'polizei' && m.art === 'ticken').length; st = T.P.fahndung.stufe;
        const v = R2.find(x => x.r.ok); if (!v || v.vorher === null) f.push('Fall leer: kein Verkauf neben der Streife'); else if (!gesehen || !(st >= 1)) f.push('Verkauf ' + v.vorher.toFixed(1) + ' m vor der Streife: gemeldet ' + gesehen + ', Stufe ' + st); } }
    beleg = ok.length + ' Verkäufe: ' + ev.length + ' Ereignisse, ' + taten.length + ' Taten bei der Polizei (Schwere 1), ' + (T.N.z.wahrgenommen - w0) + ' Wahrnehmungen, ' + zg + ' Zeugen (kein Kunde); vor einer haltenden Streife: gemeldet, Fahndung Stufe ' + st;
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GW3 Festnahme durch Polizei II: Tasche leer; im Gewahrsam kein Ticken, kein Hehler ----------
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gw' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Wa || !T.Q) f.push('Fall leer: ' + JSON.stringify([!!T.Wa, !!T.Q]));
  else {
    spielmin(T, 1); am_hehler(T); T.Wa.kaufe(H1.id, 'w4', 12); spielmin(T, 1); const n0 = T.Wa.in_tasche();
    fahndung_hier(T); spielmin(T, 1); const fn = T.Q.festnahme(); spielmin(T, 1);
    if (n0 !== 12) f.push('Fall leer: Tasche ' + n0); if (!T.Q.gewahrsam) f.push('Fall leer: Festnahme ' + JSON.stringify(fn));
    else { if (T.Wa.in_tasche() !== 0) f.push('nach der Festnahme noch ' + T.Wa.in_tasche() + ' Stück'); if (T.Wa.z.beschlagnahmt !== 12) f.push('beschlagnahmt ' + T.Wa.z.beschlagnahmt);
      const ez = T.Q.gewahrsam.eingezogen || {}; if (ez.ware !== 12) f.push('Polizei II zieht ' + ez.ware + ' Stück ein statt 12 (eine Wahrheit: Tasche des Kerns Ware)');
      const a = T.Wa.kaufe(H1.id, 'w4', 1), b = T.Wa.ticke(1, 'w4'); if (a.ok || a.grund !== 'gewahrsam' || b.ok || b.grund !== 'gewahrsam') f.push('im Gewahrsam: ' + JSON.stringify([a, b]));
      beleg = 'Festnahme: 12 Stück beschlagnahmt, im Gewahrsam weder Hehler noch Ticken'; }
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GW4 im eigenen Auto ----------
{
  const f = []; const T = welt(); if (!T.Wa) f.push('Fall leer');
  else { spielmin(T, 1); am_hehler(T); T.auto = { id: 'A1', farbe: 0, v: 0 }; const a = T.Wa.kaufe(H1.id, 'w2', 2); T.auto = null; const b = T.Wa.kaufe(H1.id, 'w2', 2); T.auto = { id: 'A1', farbe: 0, v: 0 };
    const c = T.Wa.ticke(1, 'w2'); if (a.ok || a.grund !== 'unterwegs' || !b.ok || c.ok || c.grund !== 'unterwegs') f.push('Auto: ' + JSON.stringify([a, b.ok, c]));
    T.auto = null;
    // als Fahrgast in Bus, Straßenbahn, Taxi (Fahrt gesetzt, ohne Schritt; danach zurück)
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k + ' fehlt'); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Wa.kaufe(H1.id, 'w2', 1); T[k].fahrt = alt; if (r.ok || r.grund !== 'unterwegs') f.push(k + ' Fahrgast: ' + JSON.stringify(r)); } }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Auto und als Fahrgast (Bus, Bahn, Taxi): kein Hehler, kein Ticken; zu Fuß: Kauf');
}

// ---------- GW5 Ruf über den Aufstieg der Gesamtwelt ----------
{
  const f = []; const T = welt(); if (!T.Wa || !T.Au) f.push('Fall leer: ' + JSON.stringify([!!T.Wa, !!T.Au]));
  else { spielmin(T, 1); am_hehler(T); T.Wa.kaufe(H1.id, 'w2', 30); am_markt(T); spielmin(T, 2); am_markt(T); const r0 = T.Au.ruf, R = ticke_rund(T, 'w2', 60, 4), ok = R.filter(x => x.r.ok).length;
    if (ok < 4) f.push('Fall leer: nur ' + ok + ' Verkäufe'); else if (T.Au.ruf - r0 !== SOLL.ruf_tag) f.push(ok + ' Verkäufe: Ruf +' + (T.Au.ruf - r0) + ' statt +' + SOLL.ruf_tag); }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : '4 Verkäufe am Tag: Ruf +3');
}

// ---------- GW6 Gleichlauf ----------
{
  const f = [];
  if (summe1 === null) f.push('Fall leer: GW1 lief nicht');
  else { const T = welt(); spielmin(T, 1); am_hehler(T); T.Wa.kaufe(H1.id, 'w2', 30); am_markt(T); spielmin(T, 2); am_markt(T); ticke_rund(T, 'w2', 40);
    const s2 = T.W.pruefsumme(); if (s2 !== summe1) f.push('Prüfsumme ' + s2 + ' ≠ ' + summe1); }
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + summe1);
}

const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen der Ware in gesamt.js (markierte Stelle AUSBAU-A, Paket A6a)
const MU = [
  ['GW3 Festnahmen nicht verbunden', 'festnahmen: () => (T.Q ? T.Q.z.festnahmen : 0),', 'festnahmen: () => 0,'],
  ['GW3 Gewahrsam nicht verbunden', "festnahmen: () => (T.Q ? T.Q.z.festnahmen : 0), gewahrsam: () => !!(T.Q && T.Q.gewahrsam),", "festnahmen: () => (T.Q ? T.Q.z.festnahmen : 0), gewahrsam: () => false,"],
  ['GW4 Auto zählt nicht', "(T.TX && T.TX.fahrt)) });\n      W.melde_an('ware'", "(T.TX && T.TX.fahrt)) && false });\n      W.melde_an('ware'"],
  ['GW1 Läufer nicht verbunden', 'const laeufer = (x, y, r) => { const L = []; if (!F) return L;', 'const laeufer = (x, y, r) => { const L = []; if (F) return L;'],
  ['GW1 Kunde ohne Haushalt', 'const kunde = M.WA.kunde_aus_npc2(N2, () => W.uhr.t);', 'const kunde = M.WA.kunde_aus_npc2(null, () => W.uhr.t);'],
  ['GW1 Kunde mit eigener Schicht (immer einfach)', 'const kunde = M.WA.kunde_aus_npc2(N2, () => W.uhr.t);', "const kunde0 = M.WA.kunde_aus_npc2(N2, () => W.uhr.t), kunde = q => { const k = kunde0(q); return k && Object.assign(k, { schicht: 'einfach' }); };"],
  ['GW4 nur das Auto zählt', "(T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt) || (T.TX && T.TX.fahrt)) });\n      W.melde_an('ware'", "false) });\n      W.melde_an('ware'"],
  ['GW3 Polizei II zählt ihre eigene Ware', 'if (T.Q) T.Q.o.ware_in_tasche = () => T.Wa.in_tasche();', ''],
  ['GW5 Aufstieg nicht übergeben', 'aufstieg: T.Au || null, daten: D.k3w,', 'aufstieg: null, daten: D.k3w,'],
  ['GW1 Ware meldet sich nicht an', "W.melde_an('ware', 'folgen', T.Wa); T.Wa.verbinde(W);", 'T.Wa.verbinde(W);']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ware-gesamt-mut-' + process.pid + '-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/ware-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/ware-gesamt-ausgangswert.txt'), 'Ausgangswert am Zusammenbau ' + (arg('--gesamt') ? 'gesamt.js vor Paket A6a (git HEAD~)' : 'gesamt.js') + ':\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
