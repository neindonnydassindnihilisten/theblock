// THE BLOCK – Prüfung „bei der Arbeit“ in der Gesamtwelt (Paket A2, Ausbau-Lauf 3 der Spur A, 28.11.2026; Bauzettel docs/plan/bauzettel-arbeit-ab.md Abschnitt 8).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers wird mit allen Kernen geprüft, die ihn lesen – hier der neue Zustand „bei der Arbeit“ mit der echten Polizei I/II
// (Fahndung, Festnahme, Gewahrsam, Freilassung), mit dem eigenen Auto (im Wagen) und mit Leuten, Verkehr, Wirtschaft, Betrieben in einer Welt (src/k3/gesamt.js baue, markierte Stelle AUSBAU-A).
// Daten: das Objekt D der Probe-Spieldatei Gamedesign (F58), je Welt eine eigene Kopie (F71). Sollwerte in der Tabelle SOLL (F66).
// Aufruf: node test/k3-arbeit-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GA1 Schicht in der Gesamtwelt', 'GA2 Fahndung der echten Polizei', 'GA3 Festnahme, Gewahrsam, Freilassung', 'GA4 im eigenen Auto', 'GA5 Gleichlauf'];
const SOLL = { viertel_pf: 240, kundschaft_min: 30, gesucht_ab: 1, spielsek: 30 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit') };
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const D0 = JSON.parse(DSTR), neueD = () => JSON.parse(DSTR), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Arbeit in der Gesamtwelt (test/k3-arbeit-gesamt.cjs) ===');
// Kiosk mit Tür und freiem Platz (wie die Prüfung Arbeit: erster nach Kennung, Tür nicht in der Ladenmitte)
const BEN = {}; for (const x of D0.k3w.benannte) if (x.arbeit) BEN[x.arbeit] = (BEN[x.arbeit] || 0) + 1;
const KIOSK = D0.k3w.laeden.filter(l => l.art === 'kiosk' && l.tuer && l.ap - (BEN[l.id] || 0) >= 1 && Math.hypot(l.tuer[0] - l.x, l.tuer[1] - l.y) > 1).sort((a, b) => a.id < b.id ? -1 : 1)[0];
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
// Welt: Dienstag (Tag 1), 10 Uhr; der Spieler steht an der Tür des Kiosks
function welt(saat = 7) {
  const T = GS.baue(M, neueD(), { saat, start: TAG + 10 * 3600 }), ev = [];
  T.W.spieler = { x: KIOSK.tuer[0], y: KIOSK.tuer[1], blick: 0, tempo: 0 };
  T.W.ereignisse.hoere(e => ev.push({ art: e.art, x: e.x, y: e.y, von: e.von, d: e.daten || {}, t: T.W.uhr.t }));
  T.__ev = ev; return T;
}
const an_tuer = T => { T.W.spieler.x = KIOSK.tuer[0]; T.W.spieler.y = KIOSK.tuer[1]; };
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const nul = o => Object.values(o).every(v => v === 0);
const geldOk = T => nul(T.G.pruefe()) && nul(T.Ar.pruefe());
let summe1 = null;

// ---------- GA1 Schicht in der Gesamtwelt ----------
{
  const f = []; let beleg = '';
  if (!KIOSK) f.push('Fall leer: kein Kiosk mit Tür und freiem Platz');
  else {
    const T = welt(); if (!T.Ar) f.push('Arbeit ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.AR)');
    else {
      spielmin(T, 2); an_tuer(T); const z0 = T.N ? T.N.zeugen.length : 0, b0 = bar(T), an = T.Ar.annehmen(KIOSK.id), bg = T.Ar.beginnen();
      if (!an.ok || !bg.ok) f.push('Fall leer: ' + JSON.stringify([an, bg]));
      else {
        spielmin(T, 120); const r = T.Ar.beenden(); spielmin(T, 1); const b1 = bar(T), je = a => T.__ev.filter(e => e.art === a), k = je('job_kundschaft'), s = je('job_schicht'), P = D0.k3n.laeden[KIOSK.id];
        if (!r.ok || r.min !== 120 || b1.s - b0.s !== 8 * SOLL.viertel_pf || b1.w !== b0.w) f.push('2 Stunden: ' + JSON.stringify(r) + ', bar sauber +' + (b1.s - b0.s) + ', schwarz +' + (b1.w - b0.w));
        if (s.length !== 2 || k.length !== 120 / SOLL.kundschaft_min) f.push('Ereignisse: ' + s.length + '× Schicht, ' + k.length + '× Kundschaft statt 2 und ' + 120 / SOLL.kundschaft_min + ' (alle ' + SOLL.kundschaft_min + ' Minuten: nach 30, 60, 90 und 120 Minuten – der Schritt bei 120 Minuten läuft vor dem Beenden)');
        for (const e of s.concat(k)) if (Math.hypot(e.x - P[0], e.y - P[1]) > 0.01 || e.von !== 'arbeit') f.push(e.art + ' liegt bei ' + JSON.stringify([e.x, e.y]) + ' statt am Sichtpunkt ' + JSON.stringify(P.slice(0, 2)));
        if (T.N && T.N.zeugen.length !== z0) f.push('Job-Ereignisse machen Zeugen: ' + (T.N.zeugen.length - z0));
        if (T.__ev.some(e => e.art === 'zeuge_will_melden' || e.art === 'panik')) f.push('Meldung oder Panik während einer gewöhnlichen Schicht');
        if (T.W.ereignisse.verworfen) f.push(T.W.ereignisse.verworfen + ' Ereignisse verworfen'); if (!geldOk(T)) f.push('Geld-Prüfung ' + JSON.stringify([T.G.pruefe(), T.Ar.pruefe()]));
        summe1 = T.W.pruefsumme(); beleg = KIOSK.id + ': 120 min, Lohn ' + (b1.s - b0.s) / 100 + ' DM sauber, ' + s.length + '× Schicht, ' + k.length + '× Kundschaft am Sichtpunkt, ' + (T.N ? T.N.z.wahrgenommen : '–') + ' Wahrnehmungen der Leute insgesamt, 0 Zeugen';
      }
    }
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, 6).join(' · ') : beleg);
}

// ---------- GA2 Fahndung, GA3 Festnahme (echte Polizei I und II) ----------
{
  const f2 = [], f3 = []; let b2 = '', b3 = '';
  const T = welt(); spielmin(T, 2); an_tuer(T);
  const an = T.Ar && T.Ar.annehmen(KIOSK.id), bg = T.Ar && T.Ar.beginnen();
  if (!T.Ar || !an.ok || !bg.ok || !T.P || !T.Q) { f2.push('Fall leer: ' + JSON.stringify([an, bg, !!T.P, !!T.Q])); f3.push('Fall leer'); }
  else {
    spielmin(T, 60); an_tuer(T);
    // eine Tat des Spielers, von einem Zeugen mit Beschreibung gemeldet (wie der Probe-Knopf „Fahndung hier“)
    const s = T.W.spieler, Tt = T.P.tat({ nr: 'ga2', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); spielmin(T, 1);
    const stufe = T.P.fahndung.stufe;
    if (!(stufe >= SOLL.gesucht_ab)) f2.push('Fall leer: Fahndung Stufe ' + stufe);
    if (!T.Ar.schicht) f2.push('die Fahndung beendet die laufende Schicht (die Arbeit versteckt nicht, sie läuft weiter)');
    // GA3: Festnahme mitten in der Schicht – sie endet, bezahlt bis dahin (60 Minuten + die Minute der Meldung); im Gewahrsam beginnt keine
    const b0 = bar(T), fn = T.Q.festnahme(); spielmin(T, 1); const b1 = bar(T), e = T.__ev.filter(x => x.art === 'arbeit_schicht_ende').slice(-1)[0];
    if (!T.Q.gewahrsam) f3.push('Fall leer: Festnahme ' + JSON.stringify(fn));
    else {
      if (T.Ar.schicht || !e || e.d.grund !== 'festnahme') f3.push('Festnahme beendet die Schicht nicht: ' + JSON.stringify(e && e.d));
      if (b1.s - b0.s !== 4 * SOLL.viertel_pf) f3.push('Festnahme nach 61 Minuten: Lohn ' + (b1.s - b0.s) + ' statt ' + 4 * SOLL.viertel_pf + ' Pf');
      if (T.__ev.some(x => x.art === 'job_unbesetzt')) f3.push('Festnahme meldet „Laden unbesetzt“');
      const r = T.Ar.beginnen(), q = T.Ar.auskunft(KIOSK.id); if (r.ok || r.grund !== 'gewahrsam') f3.push('im Gewahrsam eine Schicht beginnen: ' + JSON.stringify(r)); if (!T.Ar.stelle) f3.push('Stelle nach der Festnahme weg');
      // Freilassung (am nächsten Morgen): wieder an der Tür, nicht mehr gesucht – die Schicht beginnt
      const frei_t = T.Q.gewahrsam.frei_t; T.W.uhr.t = frei_t + 60; spielmin(T, 1); an_tuer(T); spielmin(T, 1);
      const st2 = T.P.fahndung.stufe, r2 = T.Ar.beginnen();
      if (T.Q.gewahrsam) f3.push('Fall leer: nach ' + ((frei_t - TAG) / 3600).toFixed(1) + ' h noch im Gewahrsam');
      else if (st2 >= SOLL.gesucht_ab ? r2.ok || r2.grund !== 'gesucht' : !r2.ok) f3.push('nach der Freilassung (Stufe ' + st2 + '): ' + JSON.stringify(r2));
      b3 = 'Festnahme in der Schicht: Lohn ' + (b1.s - b0.s) / 100 + ' DM bis dahin, im Gewahrsam keine Schicht, frei um ' + ((frei_t % TAG) / 3600).toFixed(0) + ' Uhr, danach (Stufe ' + st2 + ') ' + (r2.ok ? 'Schicht beginnt' : r2.grund);
    }
    if (!geldOk(T)) f3.push('Geld-Prüfung ' + JSON.stringify([T.G.pruefe(), T.Ar.pruefe()]));
    b2 = 'Tat mit Zeugenmeldung → Stufe ' + stufe + ', laufende Schicht läuft weiter';
  }
  // GA2 zweiter Teil: gesucht → keine neue Schicht, keine neue Stelle (eigene Welt, ohne Festnahme)
  { const T2 = welt(); spielmin(T2, 2); an_tuer(T2); const s = T2.W.spieler, Tt = T2.P.tat({ nr: 'ga2b', art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T2.P.meldung(Tt, 'zeuge', true, -1); spielmin(T2, 1); an_tuer(T2);
    const st = T2.P.fahndung.stufe, q = T2.Ar.auskunft(KIOSK.id); if (!(st >= SOLL.gesucht_ab)) f2.push('Fall leer: Fahndung Stufe ' + st); else if (q.ok || q.grund !== 'gesucht') f2.push('gesucht (Stufe ' + st + ') eine Stelle bekommen: ' + JSON.stringify(q));
    b2 += '; gesucht: Auskunft „' + q.grund + '“'; }
  pruef(PRUEF[1], !f2.length, f2.length ? 'FEHLER ' + f2.join(' · ') : b2);
  pruef(PRUEF[2], !f3.length, f3.length ? 'FEHLER ' + f3.join(' · ') : b3);
}

// ---------- GA4 im eigenen Auto ----------
{
  const f = [], T = welt(); spielmin(T, 2); an_tuer(T);
  T.auto = { id: 'A1', farbe: 0, v: 0 }; const q = T.Ar.auskunft(KIOSK.id); if (q.ok || q.grund !== 'unterwegs') f.push('im Auto vor der Tür eine Stelle bekommen: ' + JSON.stringify(q));
  T.auto = null; const an = T.Ar.annehmen(KIOSK.id), bg = T.Ar.beginnen(); if (!an.ok || !bg.ok) f.push('Fall leer: ' + JSON.stringify([an, bg]));
  spielmin(T, 60); an_tuer(T); const b0 = bar(T); T.auto = { id: 'A1', farbe: 0, v: 0 }; spielmin(T, 1); const b1 = bar(T), e = T.__ev.filter(x => x.art === 'arbeit_schicht_ende').slice(-1)[0];
  if (T.Ar.schicht || !e || e.d.grund !== 'verlassen' || b1.s - b0.s !== 4 * SOLL.viertel_pf) f.push('ins Auto gestiegen: Schicht ' + !!T.Ar.schicht + ', ' + JSON.stringify(e && e.d) + ', Lohn ' + (b1.s - b0.s));
  const r = T.Ar.beginnen(); if (r.ok || r.grund !== 'im_wagen') f.push('im Auto eine Schicht beginnen: ' + JSON.stringify(r)); if (!geldOk(T)) f.push('Geld-Prüfung');
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'im Auto vor der Tür: keine Stelle, keine Schicht; einsteigen beendet die Schicht (bezahlt bis dahin, „Laden unbesetzt“)');
}

// ---------- GA5 Gleichlauf: derselbe Ablauf wie GA1 gibt dieselbe Prüfsumme ----------
{
  const f = []; let s2 = null;
  if (summe1 === null) f.push('Fall leer: GA1 lief nicht');
  else { const T = welt(); spielmin(T, 2); an_tuer(T); T.Ar.annehmen(KIOSK.id); T.Ar.beginnen(); spielmin(T, 120); T.Ar.beenden(); spielmin(T, 1); s2 = T.W.pruefsumme(); if (s2 !== summe1) f.push('Prüfsumme ' + s2 + ' ≠ ' + summe1); }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'zweimal ' + summe1);
}

const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen der Arbeit in gesamt.js (markierte Stelle AUSBAU-A) – jede Verfälschung muss eine Prüfung rot machen (der Kern muss dabei laden, F68)
const MU = [
  ['GA2 Fahndung nicht verbunden', 'sicht: D.k3n ? D.k3n.laeden : null, fahndung: stufe, gewahrsam: () => !!(T.Q && T.Q.gewahrsam),', 'sicht: D.k3n ? D.k3n.laeden : null, fahndung: () => 0, gewahrsam: () => !!(T.Q && T.Q.gewahrsam),'],
  ['GA3 Gewahrsam nicht verbunden', 'fahndung: stufe, gewahrsam: () => !!(T.Q && T.Q.gewahrsam),\n        unterwegs:', 'fahndung: stufe, gewahrsam: () => false,\n        unterwegs:'],
  ['GA4 eigenes Auto zählt nicht als „im Wagen“', 'unterwegs: () => !!(T.auto || (T.MB && T.MB.fahrt)', 'unterwegs: () => !!((T.MB && T.MB.fahrt)'],
  ['GA1 Sichtpunkte nicht übergeben', 'daten: D.k3w, sicht: D.k3n ? D.k3n.laeden : null, fahndung: stufe,', 'daten: D.k3w, fahndung: stufe,'],
  ['GA1 Arbeit meldet sich nicht an', "W.melde_an('arbeit', 'folgen', T.Ar); T.Ar.verbinde(W);", 'T.Ar.verbinde(W);']
];
if (!MUT && !A_.includes('--ohne-gegenproben')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arbeit-gesamt-mut-')), src = fs.readFileSync(path.join(DIR, 'gesamt.js'), 'utf8'); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js):');
  MU.forEach(([name, alt, neu], i) => {
    const n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    const fdat = path.join(tmp, i + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, '--gesamt', fdat, '--mutation'], { encoding: 'utf8' }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/arbeit-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(gruen === PRUEF.length ? 0 : 1); }
