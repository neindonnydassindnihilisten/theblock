// THE BLOCK – Prüfung Kleinkram in der Gesamtwelt (Paket A3, Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1335-ausbau-a; Bauzettel docs/plan/bauzettel-kleinkram-ab.md).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers wird mit allen Kernen geprüft, die ihn lesen – hier „spielt Musik“ und „Tagelöhner am Tor“ mit der echten Polizei I/II
// (Fahndung, Festnahme, Gewahrsam), mit dem eigenen Auto (im Wagen), mit der Arbeit (Schicht der Anstellung) und mit den echten Läufern (Zuhörer) in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Vor der Verknüpfung in gesamt.js geschrieben (Ausgangswert art/karte3/kleinkram-gesamt-ausgangswert.txt). Daten: das Objekt D der Probe-Spieldatei Gamedesign (F58), je Welt eine eigene Kopie (F71).
// Sollwerte in der Tabelle SOLL (F66). Aufruf: node test/k3-kleinkram-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GK1 Kleinkram in der Gesamtwelt', 'GK2 Fahndung der echten Polizei', 'GK3 Festnahme und Gewahrsam', 'GK4 im eigenen Auto', 'GK5 Schicht der Anstellung', 'GK6 Gleichlauf'];
const SOLL = { stellen: 154, tagelohn_pf: 3200, tagelohn_min: 240, gesucht_ab: 1, spielsek: 30, lied_s: 180, lieder: 10 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), neueD = () => JSON.parse(DSTR), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Kleinkram in der Gesamtwelt (test/k3-kleinkram-gesamt.cjs) ===');
const nach = (a, b) => (a.id < b.id ? -1 : 1);
// erstes Lager mit Tür (öffnet werktags 7 Uhr) und der Markt (Sprungpunkt der Leute-Probe: dort sind viele Läufer)
const LAGER = D0.k3w.laeden.filter(l => l.art === 'lager' && l.tuer && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1).sort(nach)[0];
const MARKT = D0.orte.find(o => o.n === 'Test: Leute – Markt (Streit, Gefahr)');
const BEN = {}; for (const x of D0.k3w.benannte) if (x.arbeit) BEN[x.arbeit] = (BEN[x.arbeit] || 0) + 1;
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
// Welt: Dienstag (Tag 1), zur gegebenen Uhrzeit; der Spieler steht am Tor des Lagers
function welt(std = 7, saat = 7) {
  const T = GS.baue(M, neueD(), { saat, start: TAG + std * 3600 }), ev = [];
  T.W.spieler = { x: LAGER.tuer[0], y: LAGER.tuer[1], blick: 0, tempo: 0 };
  T.W.ereignisse.hoere(e => ev.push({ art: e.art, x: e.x, y: e.y, von: e.von, d: e.daten || {}, t: T.W.uhr.t }));
  T.__ev = ev; return T;
}
const an_tor = T => { T.W.spieler.x = LAGER.tuer[0]; T.W.spieler.y = LAGER.tuer[1]; };
const am_markt = T => { T.W.spieler.x = MARKT.x; T.W.spieler.y = MARKT.z; };
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const nul = o => Object.values(o).every(v => v === 0);
const geldOk = T => nul(T.G.pruefe()) && nul(T.Kk.pruefe());
const tagelohn = T => T.__ev.filter(e => e.art === 'job_tagelohn');
let summe1 = null;

// ---------- GK1 Kleinkram in der Gesamtwelt: Stellen aus den Daten der Seite, Tagelohn 4 Stunden, Musik am Markt vor echten Läufern ----------
{
  const f = []; let beleg = '';
  if (!LAGER || !MARKT) f.push('Fall leer: kein Lager mit Tür oder kein Sprungpunkt am Markt');
  else {
    const T = welt(); if (!T.Kk) f.push('Kleinkram ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.KK)');
    else {
      if (T.Kk.stellen.length !== SOLL.stellen) f.push('Stellen in der Gesamtwelt: ' + T.Kk.stellen.length + ' statt ' + SOLL.stellen + ' (Haltestellen-Schilder aus D.k3oe und D.k3sb, Läden aus D.k3w)');
      spielmin(T, 2); an_tor(T); const b0 = bar(T), r = T.Kk.anheuern(LAGER.id);
      if (!r.ok) f.push('Fall leer: anheuern ' + JSON.stringify(r));
      else {
        // Zeitsprung von 4 Stunden am Tor (der Kern zahlt, wenn der Spieler danach noch da ist), dann eine Minute
        T.W.uhr.t += SOLL.tagelohn_min * 60; spielmin(T, 1); const b1 = bar(T), e = tagelohn(T), P = D0.k3n.laeden[LAGER.id];
        if (T.Kk.tagelohn || b1.w - b0.w !== SOLL.tagelohn_pf || b1.s !== b0.s) f.push('4 Stunden am Tor: läuft ' + !!T.Kk.tagelohn + ', schwarz +' + (b1.w - b0.w) + ', sauber +' + (b1.s - b0.s));
        if (e.length !== 2 || e.some(x => Math.hypot(x.x - P[0], x.y - P[1]) > 0.01 || x.von !== 'kleinkram')) f.push('job_tagelohn: ' + JSON.stringify(e.map(x => [x.x, x.y, x.von])) + ' statt 2× am Sichtpunkt ' + JSON.stringify(P.slice(0, 2)));
      }
      // Musik am Markt um 11 Uhr: 10 Lieder; die Zuhörer kommen aus den echten Läufern der Welt (T.F); keine Zeugen, keine Meldung, keine Panik
      T.Kk.gitarre = true; T.W.uhr.t = Math.max(T.W.uhr.t, TAG + 11 * 3600); am_markt(T); spielmin(T, 1); am_markt(T);
      const z0 = T.N ? T.N.zeugen.length : 0, b2 = bar(T), s = T.Kk.spiele(); if (!s.ok) f.push('Fall leer: spielen am Markt ' + JSON.stringify(s));
      spielmin(T, SOLL.lieder * SOLL.lied_s / 60 + 1); T.Kk.hoere_auf(); spielmin(T, 1);
      const l = T.__ev.filter(x => x.art === 'kleinkram_lied'), zuh = l.reduce((a, x) => a + x.d.zuhoerer, 0), b3 = bar(T);
      if (l.length !== SOLL.lieder) f.push(l.length + ' Lieder statt ' + SOLL.lieder);
      if (!(zuh > 0)) f.push('am Markt kein einziger Zuhörer in ' + l.length + ' Liedern (Läufer der Welt: ' + (T.F ? T.F.leute.length : '–') + ')');
      if (b3.s - b2.s !== l.reduce((a, x) => a + x.d.pf, 0) || b3.w !== b2.w) f.push('Münzen: bar sauber +' + (b3.s - b2.s) + ', schwarz +' + (b3.w - b2.w) + ' statt ' + l.reduce((a, x) => a + x.d.pf, 0));
      if (T.N && T.N.zeugen.length !== z0) f.push('Musik macht Zeugen: ' + (T.N.zeugen.length - z0));
      if (T.__ev.some(x => x.art === 'zeuge_will_melden' || x.art === 'panik')) f.push('Meldung oder Panik');
      // die Leute nehmen die Musik wahr und reagieren nur wie auf einen Job (schauen, stehen bleiben, nichts) – wie oft sie stehen bleiben, misst K8 der Prüfung Kleinkram mit vielen Läufern;
      // in der Gesamtwelt sind am Markt nur wenige (gemessen 28.11.: 0–1 Läufer in 12 m bei 36 in der Blase), „mindestens einer bleibt stehen“ wäre hier Zufall (Lauf 5)
      if (T.N) { const je = T.N.z.je || {}; if (!(T.N.z.wahrgenommen > 0)) f.push('die Leute nehmen die Musik nicht wahr (' + JSON.stringify(T.N.z) + ')'); if ((je.fliehen || 0) + (je.melden || 0) + (je.einmischen || 0)) f.push('Reaktionen außer schauen und stehen bleiben: ' + JSON.stringify(je)); }
      if (!geldOk(T)) f.push('Geld-Prüfung ' + JSON.stringify([T.G.pruefe(), T.Kk.pruefe()]));
      summe1 = T.W.pruefsumme(); beleg = T.Kk.stellen.length + ' Stellen; Tagelohn ' + LAGER.id + ' 32 DM schwarz, 2× job_tagelohn am Sichtpunkt; Markt: ' + l.length + ' Lieder, ' + zuh + ' Zuhörer, ' + ((b3.s - b2.s) / 100).toFixed(2) + ' DM, ' + (T.N ? T.N.z.wahrgenommen + ' Wahrnehmungen (' + JSON.stringify(T.N.z.je) + ')' : '') + ', 0 Zeugen';
    }
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, 6).join(' · ') : beleg);
}

// ---------- GK2 Fahndung, GK3 Festnahme (echte Polizei I und II) ----------
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gk' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };
{
  const f2 = [], f3 = []; let b2 = '', b3 = '';
  if (!LAGER) { f2.push('Fall leer'); f3.push('Fall leer'); }
  else {
    // GK2 a: gesucht → kein Tagelohn; b: ein laufender Tagelohn läuft während der Fahndung weiter (er versteckt nicht und endet nicht)
    { const T = welt(); if (!T.Kk || !T.P) f2.push('Fall leer: ' + JSON.stringify([!!T.Kk, !!T.P])); else { spielmin(T, 2); an_tor(T); fahndung_hier(T); spielmin(T, 1); an_tor(T);
      const st = T.P.fahndung.stufe, q = T.Kk.tagelohn_auskunft(LAGER.id); if (!(st >= SOLL.gesucht_ab)) f2.push('Fall leer: Fahndung Stufe ' + st); else if (q.ok || q.grund !== 'gesucht') f2.push('gesucht (Stufe ' + st + ') angeheuert: ' + JSON.stringify(q));
      b2 = 'gesucht (Stufe ' + st + '): „' + q.grund + '“'; } }
    { const T = welt(); if (T.Kk && T.P) { spielmin(T, 2); an_tor(T); const r = T.Kk.anheuern(LAGER.id); spielmin(T, 30); an_tor(T); fahndung_hier(T); spielmin(T, 2);
      if (!r.ok) f2.push('Fall leer: anheuern ' + JSON.stringify(r)); else if (!(T.P.fahndung.stufe >= SOLL.gesucht_ab)) f2.push('Fall leer: keine Fahndung'); else if (!T.Kk.tagelohn) f2.push('die Fahndung beendet den laufenden Tagelohn');
      b2 += '; laufender Tagelohn läuft in der Fahndung weiter';
      // GK3: Festnahme mitten im Tagelohn – er ist verloren (kein Geld, auch nicht nach 4 Stunden); im Gewahrsam weder Musik noch Tagelohn
      if (T.Q) { const b0 = bar(T), fn = T.Q.festnahme(); spielmin(T, 1);
        if (!T.Q.gewahrsam) f3.push('Fall leer: Festnahme ' + JSON.stringify(fn));
        else { if (T.Kk.tagelohn) f3.push('Festnahme beendet den Tagelohn nicht');
          T.W.uhr.t += 4 * 3600; spielmin(T, 1); const b1 = bar(T); if (b1.w !== b0.w || b1.s !== b0.s) f3.push('Tagelohn nach der Festnahme bezahlt: +' + (b1.w - b0.w));
          T.Kk.gitarre = true; const s = T.Kk.spiele(); if (s.ok || s.grund !== 'gewahrsam') f3.push('im Gewahrsam spielen: ' + JSON.stringify(s));
          const z = T.Kk.zuletzt.tagelohn; if (!z || z.grund !== 'festnahme') f3.push('letzter Tagelohn: ' + JSON.stringify(z) + ' statt Grund „festnahme“');
          b3 = 'Festnahme im Tagelohn: verloren, im Gewahrsam keine Musik'; }
        if (!geldOk(T)) f3.push('Geld-Prüfung'); } else f3.push('Fall leer: keine Polizei II'); } else f3.push('Fall leer: kein Kleinkram oder keine Polizei'); }
    // GK3 b: Festnahme während der Musik – sie endet
    { const T = welt(11); if (T.Kk && T.Q) { T.Kk.gitarre = true; am_markt(T); spielmin(T, 1); am_markt(T); const s = T.Kk.spiele(); spielmin(T, 2); fahndung_hier(T); spielmin(T, 1); T.Q.festnahme(); spielmin(T, 1);
      if (!s.ok) f3.push('Fall leer: spielen ' + JSON.stringify(s)); else if (!T.Q.gewahrsam) f3.push('Fall leer: keine Festnahme am Markt'); else if (T.Kk.musik) f3.push('Festnahme beendet die Musik nicht'); else b3 += '; Festnahme beim Spielen: Musik endet'; } else f3.push('Fall leer: kein Kleinkram am Markt'); }
  }
  pruef(PRUEF[1], !f2.length, f2.length ? 'FEHLER ' + f2.join(' · ') : b2);
  pruef(PRUEF[2], !f3.length, f3.length ? 'FEHLER ' + f3.join(' · ') : b3);
}

// ---------- GK4 im eigenen Auto: kein Pfand, keine Musik, kein Tagelohn; einsteigen beendet beides ----------
{
  const f = [];
  if (!LAGER) f.push('Fall leer');
  else { const T = welt(); if (!T.Kk) f.push('Fall leer'); else { spielmin(T, 2); an_tor(T);
    T.auto = { id: 'A1', farbe: 0, v: 0 }; const q = T.Kk.tagelohn_auskunft(LAGER.id); if (q.ok || q.grund !== 'unterwegs') f.push('im Auto angeheuert: ' + JSON.stringify(q));
    T.Kk.gitarre = true; const s = T.Kk.spiele(); if (s.ok || s.grund !== 'unterwegs') f.push('im Auto gespielt: ' + JSON.stringify(s));
    T.auto = null; const r = T.Kk.anheuern(LAGER.id); spielmin(T, 30); an_tor(T); T.auto = { id: 'A1', farbe: 0, v: 0 }; spielmin(T, 1);
    if (!r.ok) f.push('Fall leer: anheuern ' + JSON.stringify(r)); else if (T.Kk.tagelohn) f.push('einsteigen beendet den Tagelohn nicht');
    T.auto = null; an_tor(T); const s2 = T.Kk.spiele(); spielmin(T, 1); T.auto = { id: 'A1', farbe: 0, v: 0 }; spielmin(T, 1); if (!s2.ok) f.push('Fall leer: spielen ' + JSON.stringify(s2)); else if (T.Kk.musik) f.push('einsteigen beendet die Musik nicht');
    // Flaschen: an einer Stelle mit Flaschen im Auto halten – nichts kommt in den Beutel
    const q2 = T.Kk.stellen.filter(x => x.n > 0).sort(nach)[0]; if (!q2) f.push('Fall leer: keine Stelle mit Flaschen'); else { const b0 = T.Kk.beutel; T.W.spieler.x = q2.x; T.W.spieler.y = q2.y; spielmin(T, 1); if (T.Kk.beutel !== b0) f.push('im Auto Flaschen aufgehoben'); }
    if (!geldOk(T)) f.push('Geld-Prüfung'); } }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Auto: kein Tagelohn, keine Musik, keine Flaschen; einsteigen beendet Tagelohn (verloren) und Musik');
}

// ---------- GK5 Schicht der Anstellung (Arbeit, A2) und Kleinkram in einer Welt ----------
{
  const f = [];
  if (!LAGER) f.push('Fall leer');
  else { const T = welt(); if (!T.Kk || !T.Ar) f.push('Fall leer: ' + JSON.stringify([!!T.Kk, !!T.Ar])); else { spielmin(T, 2); an_tor(T);
    const a = T.Ar.annehmen(LAGER.id), b = T.Ar.beginnen(); if (!a.ok || !b.ok) f.push('Fall leer: Schicht ' + JSON.stringify([a, b]));
    else { const q = T.Kk.tagelohn_auskunft(LAGER.id); if (q.ok || q.grund !== 'bei_der_arbeit') f.push('in der Schicht angeheuert: ' + JSON.stringify(q)); T.Kk.gitarre = true; const s = T.Kk.spiele(); if (s.ok || s.grund !== 'bei_der_arbeit') f.push('in der Schicht gespielt: ' + JSON.stringify(s));
      T.Ar.beenden(); const b0 = bar(T), r = T.Kk.anheuern(LAGER.id); spielmin(T, 20); an_tor(T); const c = T.Ar.beginnen(); spielmin(T, 1);
      if (!r.ok || !c.ok) f.push('Fall leer: ' + JSON.stringify([r, c])); else if (T.Kk.tagelohn) f.push('Schicht beginnt: Tagelohn läuft weiter');
      T.Ar.beenden(); T.W.uhr.t += 4 * 3600; spielmin(T, 1); if (bar(T).w !== b0.w) f.push('Tagelohn trotz Schicht bezahlt'); } if (!geldOk(T)) f.push('Geld-Prüfung'); } }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'in der Schicht kein Tagelohn, keine Musik; Schichtbeginn beendet den Tagelohn ohne Geld');
}

// ---------- GK6 Gleichlauf: derselbe Ablauf wie GK1 gibt dieselbe Prüfsumme ----------
{
  const f = [];
  if (summe1 === null) f.push('Fall leer: GK1 lief nicht');
  else { const T = welt(); spielmin(T, 2); an_tor(T); T.Kk.anheuern(LAGER.id); T.W.uhr.t += SOLL.tagelohn_min * 60; spielmin(T, 1);
    T.Kk.gitarre = true; T.W.uhr.t = Math.max(T.W.uhr.t, TAG + 11 * 3600); am_markt(T); spielmin(T, 1); am_markt(T); T.Kk.spiele(); spielmin(T, SOLL.lieder * SOLL.lied_s / 60 + 1); T.Kk.hoere_auf(); spielmin(T, 1);
    const s2 = T.W.pruefsumme(); if (s2 !== summe1) f.push('Prüfsumme ' + s2 + ' ≠ ' + summe1); }
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + summe1);
}

const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen des Kleinkrams in gesamt.js (markierte Stelle AUSBAU-A, Paket A3) – jede Verfälschung muss eine Prüfung rot machen (der Kern muss dabei laden, F68)
const MU = [
  ['GK2 Fahndung nicht verbunden', "stellen: M.KK.stellen({ oepnv: D.k3oe, tram: D.k3sb, laeden: D.k3w.laeden, sicht: D.k3n ? D.k3n.laeden : null }), leute, fahndung: stufe,", "stellen: M.KK.stellen({ oepnv: D.k3oe, tram: D.k3sb, laeden: D.k3w.laeden, sicht: D.k3n ? D.k3n.laeden : null }), leute, fahndung: () => 0,"],
  ['GK3 Gewahrsam nicht verbunden', 'leute, fahndung: stufe, gewahrsam: () => !!(T.Q && T.Q.gewahrsam),', 'leute, fahndung: stufe, gewahrsam: () => false,'],
  ['GK4 eigenes Auto zählt nicht', "saat: o.saat ?? 1, unterwegs: () => !!(T.auto ||", "saat: o.saat ?? 1, unterwegs: () => !!(false ||"],
  ['GK1 Läufer nicht verbunden', 'const F = T.F, leute = (x, y, r) => { if (!F) return 0;', 'const F = T.F, leute = (x, y, r) => { if (F) return 0;'],
  ['GK1 Bahn-Halte fehlen', 'stellen: M.KK.stellen({ oepnv: D.k3oe, tram: D.k3sb,', 'stellen: M.KK.stellen({ oepnv: D.k3oe, tram: null,'],
  ['GK1 Sichtpunkte nicht übergeben', 'T.Kk = new M.KK.Kleinkram({ wirtschaft: T.Wi, geld: G, betriebe: T.Be || null, arbeit: T.Ar || null, daten: D.k3w, sicht: D.k3n ? D.k3n.laeden : null,', 'T.Kk = new M.KK.Kleinkram({ wirtschaft: T.Wi, geld: G, betriebe: T.Be || null, arbeit: T.Ar || null, daten: D.k3w,'],
  ['GK5 Arbeit nicht übergeben', 'betriebe: T.Be || null, arbeit: T.Ar || null, daten: D.k3w,', 'betriebe: T.Be || null, daten: D.k3w,'],
  ['GK1 Kleinkram meldet sich nicht an', "W.melde_an('kleinkram', 'folgen', T.Kk); T.Kk.verbinde(W);", 'T.Kk.verbinde(W);']
];
if (!MUT && !A_.includes('--ohne-gegenproben')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kleinkram-gesamt-mut-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/kleinkram-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (!MUT && !arg('--gesamt') && A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kleinkram-gesamt-ausgangswert.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
