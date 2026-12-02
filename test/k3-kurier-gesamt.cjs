// THE BLOCK – Prüfung Kurier vom Kiosk in der Gesamtwelt (Paket A7a, Ausbau-Lauf 19 der Spur A, 30.11.2026, Auftrag 2026-11-30-0558-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md).
// Regel 11 des Kurzstands (F75): jeder Zustand des Spielers mit allen Kernen, die ihn lesen – hier „Runde läuft“ mit dem echten Geld (Topf der Bewohner, Kasse des Kiosks), Polizei I (Fahndung),
// Polizei II (Festnahme, Gewahrsam, drinnen), dem eigenen Auto, den Fahrgast-Kernen, Arbeit, Kleinkram, Telefon und dem Spielstand in einer Welt (src/k3/gesamt.js baue, Stelle AUSBAU-A).
// Geschrieben vor der Berichtigung der Verknüpfung (Lauf 19: Zeilen der Telefon-Stelle wörtlich wiederholt, LA18); Ausgangswert ohne Kurier: art/karte3/kurier-gesamt-ausgangswert.txt.
// Daten: D der Probe-Spieldatei Gamedesign (F58) plus k3im, k3fd, k3fm, k3tf und k3ku (Haustüren aus kurier.js tueren_aus); GK1 vergleicht k3ku mit der Probe der Spur (welt3.py rechnet in Python).
// Sollwerte in SOLL (F66). Aufruf: node test/k3-kurier-gesamt.cjs [--ohne-gegenproben]      intern: --gesamt <datei> | --spielstand <datei> | --kern <datei>, --mutation [--ausgangswert]
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['GK1 Kurier in der Gesamtwelt', 'GK2 Festnahme, Gewahrsam, drinnen, Fahndung', 'GK3 eigenes Auto und Fahrgast', 'GK4 eine Tätigkeit zur Zeit', 'GK5 Spielstand, Gleichlauf, unberührt'];
const SOLL = { spielsek: 30, lohn_pf: [500, 600, 700, 800, 900, 1000] /* Auftrag 2026-12-02-2104-kurier (E6, 30.11.): 5 DM, +1 DM; vorher 12 … 22 DM */, tuer_m: 2, auto_m: 8 };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt'), TF: lade('telefon'), SU: lade('sucht'), RA: lade('rausch') };
  M.SP = require(arg('--spielstand') || path.join(DIR, 'spielstand.js'));
  const kk = arg('--kern') || path.join(DIR, 'kurier.js'); if (fs.existsSync(kk)) M.KU = require(kk);
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const dAus = datei => { const s = fs.readFileSync(datei, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); };
const DSTR = dAus(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'));
const lies = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = lies('art/karte3/immobilien-daten.json'), FDS = lies('art/karte3/fund-daten.json'), FMS = lies('art/karte3/flohmarkt-daten.json'), TFS = lies('art/karte3/telefon-daten.json'), GW = JSON.parse(lies('art/karte3/gehwege.json'));
const D0 = JSON.parse(DSTR);
const KUS = M.KU && M.KU.tueren_aus ? JSON.stringify({ tueren: M.KU.tueren_aus(D0.k3w.haeuser, GW) }) : JSON.stringify({ tueren: [] });
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS), k3tf: JSON.parse(TFS), k3ku: JSON.parse(KUS) }), TAG = 86400;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Kurier vom Kiosk in der Gesamtwelt (test/k3-kurier-gesamt.cjs) ===');
const saat = 7, START = TAG + 10 * 3600;
function welt(o = {}) {
  const T = GS.baue(o.ohneKurier ? Object.assign({}, M, { KU: undefined }) : M, neueD(), { saat, start: o.start ?? START });
  T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 };
  return T;
}
const spielmin = (T, n) => T.W.laufe_echt(n * 60 / SOLL.spielsek);
const an = (T, x, y) => { T.W.spieler.x = x; T.W.spieler.y = y; };
const nul = o => !!o && Object.values(o).every(v => v === 0);
const bar = T => ({ s: T.G.stand('sp:bar').s, w: T.G.stand('sp:bar').w });
const ok = r => !!(r && r.ok);
const grund = r => (r && !r.ok ? r.grund : r && r.ok ? 'ok' : String(r));
// ein offener Kiosk mit Angebot (Tür aus den Daten der Läden)
const kiosk = T => { if (!T.Ku) return null; for (const l of D0.k3w.laeden) { if (l.art !== 'kiosk') continue; const q = l.tuer || [l.x, l.y]; an(T, q[0], q[1]); if (ok(T.Ku.angebot(l.id))) return l; } return null; };
const starte = T => { const L = kiosk(T); if (!L) return null; const r = T.Ku.annehmen(L.id); return ok(r) ? { L, r, Z: r.ziele.map(z => ({ x: z.x, y: z.y, haus: z.haus })) } : null; };
const fahndung_hier = T => { const s = T.W.spieler, Tt = T.P.tat({ nr: 'gk' + T.W.uhr.t, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); T.P.meldung(Tt, 'zeuge', true, -1); };

// ---------- GK1 angemeldet, Haustüren wie die Probe, eine ganze Runde mit echtem Geld ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Ku) f.push('Kurier ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.KU, D.k3ku)');
  else {
    if (!T.W.systeme.some(e => e.name === 'kurier' && e.s === T.Ku)) f.push('nicht in der Welt angemeldet (fehlt in Prüfsumme und Takt)');
    // Haustüren: die Probe der Spur (welt3.py, Python) und kurier.js tueren_aus (JavaScript) nennen dieselben Häuser an derselben Stelle (± 1 cm Rundung)
    const PA = path.join(ROOT, 'dist/der-block-karte3-probe-a.html');
    if (!fs.existsSync(PA)) f.push('Fall leer: Probe der Spur fehlt');
    else { const DA = JSON.parse(dAus(PA)); if (!DA.k3ku) f.push('Probe der Spur ohne k3ku (nicht neu gebaut?)');
      else { const a = new Map(DA.k3ku.tueren.map(t => [t[0], t])), b = M.KU.tueren_aus(DA.k3w.haeuser, GW); let ab = 0;
        if (a.size !== b.length) f.push('Haustüren Probe ' + a.size + ' / tueren_aus ' + b.length);
        for (const t of b) { const u = a.get(t[0]); if (!u || Math.abs(u[1] - t[1]) > 0.011 || Math.abs(u[2] - t[2]) > 0.011) ab++; } if (ab) f.push(ab + ' Haustüren der Probe anders als tueren_aus'); } }
    // die Saat der Welt: dieselben Ziele wie ein Kurier mit Saat 7 auf denselben Daten
    { const L = kiosk(T); if (L) { const R = new M.KU.Kurier({ wirtschaft: T.Wi, geld: T.G, laeden: D0.k3w.laeden, tueren: JSON.parse(KUS).tueren, saat }), tg = Math.floor(T.W.uhr.t / TAG);
      if (JSON.stringify(R.ziele(L.id, tg, 0)) !== JSON.stringify(T.Ku.ziele(L.id, tg, 0))) f.push('Ziele nicht nach der Saat der Welt'); } }
    const q = starte(T); if (!q) f.push('Fall leer: keine Runde an einem offenen Kiosk');
    else {
      const kasse = T.Wi.laeden.get(q.L.id).kasse, k0 = T.G.stand(kasse).s + T.G.stand(kasse).w, b0 = bar(T), pid = T.Wi.pool.id, p0 = T.G.stand(pid).s + T.G.stand(pid).w, L = [];
      for (const z of q.Z) { const v = bar(T).s; an(T, z.x, z.y); spielmin(T, 0.1); L.push(bar(T).s - v); }
      const b1 = bar(T), k1 = T.G.stand(kasse).s + T.G.stand(kasse).w, p1 = T.G.stand(pid).s + T.G.stand(pid).w, summe = L.reduce((a, x) => a + x, 0);
      // je Päckchen der Grundlohn 5, 6 … 10 DM mal 1,4–1,5 (seit 02.12.2026; vorher 12, 14 … 22 DM) (gleich nach der vorigen Tür: schnell bis +50 %)
      if (L.length !== 6 || L.some((v, i) => v < SOLL.lohn_pf[i] * 1.4 || v > SOLL.lohn_pf[i] * 1.5) || b1.w !== b0.w) f.push('Lohn ' + JSON.stringify(L) + ', schwarz +' + (b1.w - b0.w));
      if (k1 !== k0) f.push('Kasse des Kiosks ' + (k1 - k0) + ' Pf anders');
      // der Topf der Bewohner zahlt den Lohn (und lebt weiter: Wirtschaft bucht in derselben Zeit eigene Dinge – darum nur „mindestens der Lohn weniger“ nicht prüfbar; Lohnbuchungen gezählt)
      if (!T.Ku.zuletzt || T.Ku.zuletzt.ende !== 'fertig' || T.Ku.zuletzt.lohn_pf !== summe || T.Ku.z.lohn_pf !== summe) f.push('Ende ' + JSON.stringify(T.Ku.zuletzt));
      // Leute I hört die Übergaben (Ereignis job_kurier über den Kanal der Welt)
      const je = T.N && T.N.z && T.N.z.je ? T.N.z.je.job_kurier || 0 : -1;
      if (T.N && je === -1) f.push('Leute I zählt job_kurier nicht');
      spielmin(T, 1); if (!nul(T.G.pruefe()) || !nul(T.Ku.pruefe())) f.push('Prüfung Geld/Kurier: ' + JSON.stringify([T.G.pruefe(), T.Ku.pruefe()]));
      beleg = 'Runde am Kiosk ' + q.L.id + ': ' + L.map(x => x / 100).join('/') + ' DM sauber, Kasse gleich, Topf der Bewohner ' + ((p1 - p0) / 100).toFixed(2) + ' DM in der Zeit; Haustüren wie die Probe der Spur';
    }
  }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GK2 Festnahme der Polizei II beendet die Runde; Gewahrsam, drinnen, Fahndung der Polizei I sperren den Beginn ----------
{
  const f = []; let beleg = '';
  const T = welt(); if (!T.Ku || !T.Q || !T.P) f.push('Fall leer: ' + JSON.stringify([!!T.Ku, !!T.Q, !!T.P]));
  else {
    const q = starte(T); if (!q) f.push('Fall leer: keine Runde');
    else {
      fahndung_hier(T); spielmin(T, 1); const fn = T.Q.festnahme(); spielmin(T, 1);
      if (!T.Q.gewahrsam) f.push('Fall leer: Festnahme ' + JSON.stringify(fn));
      else {
        if (T.Ku.runde || !T.Ku.zuletzt || !['festnahme', 'gewahrsam'].includes(T.Ku.zuletzt.ende)) f.push('nach der Festnahme: ' + JSON.stringify(T.Ku.zuletzt));
        an(T, (q.L.tuer || [q.L.x])[0], (q.L.tuer || [0, q.L.y])[1]); const a = T.Ku.annehmen(q.L.id); if (grund(a) !== 'gewahrsam') f.push('im Gewahrsam annehmen: ' + grund(a));
        beleg = 'Festnahme der Polizei II beendet die Runde (' + (T.Ku.zuletzt ? T.Ku.zuletzt.ende : '–') + '), im Gewahrsam kein Annehmen';
      }
    }
    // Festnahme, deren Gewahrsam schon vorbei ist (Zeitsprung, LA7): nur der Zähler der Polizei II sagt es
    { const U = welt(), q2 = starte(U); if (!q2) f.push('Fall leer: zweite Runde'); else { U.Q.z.festnahmen = (U.Q.z.festnahmen || 0) + 1; const z = q2.Z[0]; an(U, z.x, z.y); const v = bar(U).s; spielmin(U, 0.1);
      if (U.Ku.runde || bar(U).s !== v || !U.Ku.zuletzt || U.Ku.zuletzt.ende !== 'festnahme') f.push('Festnahme am Zähler: ' + JSON.stringify(U.Ku.zuletzt)); } }
    { const U = welt(), L = kiosk(U); if (!L) f.push('Fall leer: Kiosk'); else {
      U.Q.drin = { art: 'unterschlupf', id: 'gk' }; const a = U.Ku.annehmen(L.id); U.Q.drin = null; if (grund(a) !== 'drinnen') f.push('drinnen annehmen: ' + grund(a));
      const F = U.P.fahndung, s0 = F.stufe; F.stufe = 1; const b = U.Ku.annehmen(L.id); F.stufe = s0; if (grund(b) !== 'gesucht') f.push('Stufe 1 der Polizei I annehmen: ' + grund(b));
      const c = U.Ku.annehmen(L.id); if (!ok(c)) f.push('danach frei: ' + grund(c)); } }
  }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg + '; Festnahme am Zähler, drinnen und Stufe 1 sperren');
}

// ---------- GK3 eigenes Auto (T.auto): nur stehend bis 8 m; als Fahrgast (Bus, Bahn, Taxi) kein Annehmen und keine Übergabe ----------
{
  const f = []; let beleg = '';
  const T = welt(), q = T.Ku ? starte(T) : null; if (!q) f.push('Fall leer');
  else {
    const z = q.Z[0]; T.auto = { id: 'A1', farbe: 0, v: 4 }; an(T, z.x + SOLL.auto_m - 1, z.y); spielmin(T, 0.1); if (T.Ku.runde.i !== 0) f.push('aus dem fahrenden Auto (4 m/s) übergeben');
    T.auto.v = 0; spielmin(T, 0.1); if (!T.Ku.runde || T.Ku.runde.i !== 1) f.push('im stehenden Auto 7 m nicht übergeben');
    T.auto = null; const z2 = q.Z[1]; an(T, z2.x + 3, z2.y); spielmin(T, 0.1); if (!T.Ku.runde || T.Ku.runde.i !== 1) f.push('zu Fuß aus 3 m übergeben');
    // als Fahrgast: nur der Schritt des Kuriers (eine Platzhalter-Fahrt darf nicht durch die Fahrgast-Kerne laufen)
    for (const k of ['MB', 'MT', 'TX']) { if (!T[k]) { f.push('Fall leer: ' + k + ' fehlt'); continue; } const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; an(T, z2.x, z2.y); T.Ku.schritt(0, T.W); const i = T.Ku.runde ? T.Ku.runde.i : -1; T[k].fahrt = alt; if (i !== 1) f.push(k + ' als Fahrgast übergeben'); }
    T.Ku.aufgeben(); const L = kiosk(T); for (const k of ['MB', 'MT', 'TX']) { if (!T[k] || !L) continue; const alt = T[k].fahrt; T[k].fahrt = { platzhalter: 1 }; const r = T.Ku.annehmen(L.id); T[k].fahrt = alt; if (grund(r) !== 'unterwegs') f.push(k + ' als Fahrgast annehmen: ' + grund(r)); if (T.Ku.runde) T.Ku.aufgeben(); }
    beleg = 'T.auto: fahrend nicht, stehend 7 m ja; zu Fuß 3 m nicht; Bus, Bahn, Taxi: weder annehmen noch übergeben';
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : beleg);
}

// ---------- GK4 eine Tätigkeit zur Zeit: Schicht (Arbeit), Tagelohn und Musik (Kleinkram), Telefon-Auftrag sperren den Beginn; beginnt eine davon während der Runde, endet die Runde ----------
{
  const f = []; const geprueft = [];
  for (const [k, feld, soll] of [['Ar', 'schicht', 'schicht'], ['Kk', 'tagelohn', 'tagelohn'], ['Kk', 'musik', 'musik'], ['Tf', 'auftrag', 'auftrag'], ['Fm', 'eigen', 'stand'], ['Be', 'lauf', 'ueberfall']]) {
    const T = welt(); if (!T.Ku || !T[k]) { f.push('Fall leer: ' + k); continue; }
    const L = kiosk(T); if (!L) { f.push('Fall leer: Kiosk'); continue; }
    const alt = T[k][feld]; T[k][feld] = { platzhalter: 1 }; const r = T.Ku.annehmen(L.id); T[k][feld] = alt; if (grund(r) !== soll) f.push(k + '.' + feld + ': ' + grund(r) + ' statt ' + soll);
    // umgekehrt: Runde läuft, die andere Tätigkeit beginnt → Runde endet (kein Lohn danach)
    const q = starte(T); if (!q) { f.push('Fall leer: Runde ' + k); continue; }
    // nur der Schritt des Kuriers (die Platzhalter-Tätigkeit darf nicht durch Arbeit, Kleinkram, Telefon laufen)
    const z = q.Z[0]; an(T, z.x, z.y); const v = bar(T).s; T[k][feld] = { platzhalter: 1 }; T.Ku.schritt(0, T.W); const laeuft = !!T.Ku.runde, ende = T.Ku.zuletzt && T.Ku.zuletzt.ende; T[k][feld] = alt;
    if (laeuft || bar(T).s !== v || ende !== 'andere_taetigkeit') f.push(k + '.' + feld + ' während der Runde: läuft ' + laeuft + ', +' + (bar(T).s - v) + ', Ende ' + ende);
    geprueft.push(soll);
  }
  // Pleite des Kiosks der Betriebe der Welt beendet die Runde (zweiter Prüfer G1: Betriebe verbunden)
  { const T = welt(), q = T.Ku ? starte(T) : null; if (!q || !T.Be) f.push('Fall leer: Pleite'); else { const p = T.Be.pleite_erzwingen(q.L.id); if (!ok(p)) f.push('Fall leer: Pleite nicht erzwungen ' + grund(p));
    else { T.Ku.schritt(0, T.W); if (T.Ku.runde || !T.Ku.zuletzt || T.Ku.zuletzt.ende !== 'kiosk_weg') f.push('Pleite in der Gesamtwelt: ' + JSON.stringify(T.Ku.zuletzt)); else geprueft.push('Pleite (kiosk_weg)'); } } }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : geprueft.join(', ') + ': sperren den Beginn und beenden eine laufende Runde');
}

// ---------- GK5 Spielstand gesperrt während der Runde; Gleichlauf (zwei gleiche Welten); unberührt (ohne Handlung alle Töpfe wie ohne Kern) ----------
{
  const f = []; let s1 = null;
  { const T = welt(); if (!T.Sp || !T.Ku) f.push('Fall leer: Spielstand oder Kurier fehlt'); else { const q = starte(T); if (!q) f.push('Fall leer: Runde'); else {
      const a = T.Sp.kann({ entwickler: true }); if (grund(a) !== 'laeuft_kurier') f.push('Speichern während der Runde: ' + grund(a)); T.Ku.aufgeben(); const b = T.Sp.kann({ entwickler: true }); if (!ok(b)) f.push('nach dem Aufgeben: ' + grund(b)); } } }
  // Tagesstand überlebt Speichern und Laden (zweiter Prüfer Befund 8): 3 Runden, speichern (+6 h, derselbe Spieltag), in einer frischen Welt laden → keine vierte Runde
  { const T = welt(); if (!T.Sp || !T.Ku) f.push('Fall leer: Spielstand'); else { let L = null; for (let i = 0; i < 3; i++) { const q = starte(T); if (q) { L = q.L; T.Ku.aufgeben(); } }
      const r = T.Sp.speichere({ entwickler: true }); if (!ok(r) || !L) f.push('Fall leer: Speichern ' + grund(r)); else if (Math.floor(r.stand.t / TAG) !== Math.floor(START / TAG)) f.push('Fall leer: Speichern über Mitternacht');
      else { const B = welt({ start: r.stand.t }), l = B.Sp.lade(r.stand); if (!ok(l)) f.push('Laden: ' + grund(l)); else { const q = L.tuer || [L.x, L.y]; an(B, q[0], q[1]); const a = B.Ku.annehmen(L.id); if (grund(a) !== 'genug_heute') f.push('nach dem Laden am selben Tag: ' + grund(a) + ' statt genug_heute'); } } } }
  const lauf = o => { const T = welt(o); spielmin(T, 5); if (T.Ku && o.runde) starte(T); spielmin(T, 5); return T; };
  const A = lauf({ runde: true }), B = lauf({ runde: true }); if (!A.Ku) f.push('Fall leer'); else { if (!A.Ku.runde) f.push('Fall leer: keine Runde'); s1 = A.W.pruefsumme(); if (s1 !== B.W.pruefsumme()) f.push('zwei gleiche Welten: ' + s1 + ' / ' + B.W.pruefsumme()); }
  const C = lauf({}), O = lauf({ ohneKurier: true }); let ab = 0; for (const t of O.G.toepfe()) { const u = C.G.stand(t.id); if (!u || u.s !== t.s || u.w !== t.w) ab++; } if (ab) f.push(ab + ' Töpfe anders mit Kurier ohne Handlung');
  if (O.Ku) f.push('Welt ohne Kern hat einen Kurier');
  if (A.Ku && C.W.pruefsumme() === s1) f.push('Prüfsumme sieht die Runde nicht');
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.join(' · ') : 'Speichern gesperrt (laeuft_kurier), nach dem Aufgeben frei; zweimal ' + s1 + '; ohne Handlung alle Töpfe wie ohne Kern');
}
const gruen = erg.filter(e => e.ok).length;
// Gegenproben: die Verknüpfungen des Kuriers in gesamt.js (markierte Stelle AUSBAU-A, Paket A7a) und die Sperre im Spielstand
const GE = 'src/k3/gesamt.js', SPD = 'src/k3/spielstand.js';
const MU = [
  ['GK1 Kurier meldet sich nicht an', 'src/k3/gesamt.js', "W.melde_an('kurier', 'folgen', T.Ku); T.Ku.verbinde(W);", 'T.Ku.verbinde(W);'],
  ['GK1 Lohn aus einer fremden Kasse (keine Wirtschaft)', 'src/k3/gesamt.js', 'T.Ku = new M.KU.Kurier({ wirtschaft: T.Wi, geld: G,', 'T.Ku = new M.KU.Kurier({ wirtschaft: T.Wi, geld: new M.G3.Geld({ orte: D.k3g }),'],
  ['GK2 Festnahme nicht verbunden', 'src/k3/gesamt.js', 'festnahmen: () => (T.Q ? (T.Q.z.festnahmen || 0) : 0),', 'festnahmen: () => 0,'],
  ['GK2 Gewahrsam nicht verbunden', 'src/k3/gesamt.js', 'kugewahrsam = () => !!(T.Q && T.Q.gewahrsam)', 'kugewahrsam = () => false'],
  ['GK2 drinnen nicht verbunden', 'src/k3/gesamt.js', 'kudrin = () => !!(T.Q && T.Q.drin)', 'kudrin = () => false'],
  ['GK2 Fahndung nicht verbunden', 'src/k3/gesamt.js', 'saat: o.saat ?? 1, fahndung: stufe,', 'saat: o.saat ?? 1, fahndung: () => 0,'],
  ['GK3 eigenes Auto nicht verbunden', 'src/k3/gesamt.js', 'auto: () => (T.auto ? { v: Math.abs(T.auto.v || 0), id: T.auto.id } : null),', 'auto: () => null,'],
  ['GK3 Auto ohne Tempo', 'src/k3/gesamt.js', 'auto: () => (T.auto ? { v: Math.abs(T.auto.v || 0), id: T.auto.id } : null),', 'auto: () => (T.auto ? { v: 0, id: T.auto.id } : null),'],
  ['GK3 Bus zählt nicht', 'src/k3/gesamt.js', 'unterwegs: () => !!((T.TX && T.TX.fahrt) || (T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt)),', 'unterwegs: () => !!((T.TX && T.TX.fahrt) || (T.MT && T.MT.fahrt)),'],
  ['GK3 Bahn zählt nicht', 'src/k3/gesamt.js', 'unterwegs: () => !!((T.TX && T.TX.fahrt) || (T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt)),', 'unterwegs: () => !!((T.TX && T.TX.fahrt) || (T.MB && T.MB.fahrt)),'],
  ['GK3 Taxi zählt nicht', 'src/k3/gesamt.js', 'unterwegs: () => !!((T.TX && T.TX.fahrt) || (T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt)),', 'unterwegs: () => !!((T.MT && T.MT.fahrt) || (T.MB && T.MB.fahrt)),'],
  ['GK4 Schicht zählt nicht', 'src/k3/gesamt.js', "(T.Ar && T.Ar.schicht) ? 'schicht'", "false ? 'schicht'"],
  ['GK4 Tagelohn zählt nicht', 'src/k3/gesamt.js', "(T.Kk && T.Kk.tagelohn) ? 'tagelohn'", "false ? 'tagelohn'"],
  ['GK4 Musik zählt nicht', 'src/k3/gesamt.js', "(T.Kk && T.Kk.musik) ? 'musik'", "false ? 'musik'"],
  ['GK4 Telefon-Auftrag zählt nicht', 'src/k3/gesamt.js', "(T.Tf && T.Tf.auftrag) ? 'auftrag'", "false ? 'auftrag'"],
  ['GK4 eigener Stand zählt nicht', 'src/k3/gesamt.js', "(T.Fm && T.Fm.eigen) ? 'stand'", "false ? 'stand'"],
  ['GK4 Überfall zählt nicht', 'src/k3/gesamt.js', "(T.Be && T.Be.lauf) ? 'ueberfall'", "false ? 'ueberfall'"],
  ['GK4 Betriebe nicht verbunden (Pleite)', 'src/k3/gesamt.js', 'T.Ku = new M.KU.Kurier({ wirtschaft: T.Wi, geld: G, betriebe: T.Be || null,', 'T.Ku = new M.KU.Kurier({ wirtschaft: T.Wi, geld: G, betriebe: null,'],
  ['GK5 Tagesstand nicht gespeichert', 'src/k3/spielstand.js', "'telefon', 'kurier', 'flohmarkt'", "'telefon', 'flohmarkt'"],
  ['GK5 Speichern während der Runde', 'src/k3/spielstand.js', "if (T.Ku && T.Ku.runde) return this._nein('laeuft_kurier');", ''],
  ['GK5 andere Saat', 'src/k3/gesamt.js', 'tueren: D.k3ku.tueren, saat: o.saat ?? 1,', 'tueren: D.k3ku.tueren, saat: 99,']
];
if (!MUT && !A_.includes('--ohne-gegenproben') && !arg('--gesamt') && !arg('--spielstand') && !arg('--kern')) {
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2, LA29)'); process.exit(1); } }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kurier-gesamt-mut-' + process.pid + '-')); let rot = 0; const R = [];
  log('Gegenproben (Verknüpfungen in src/k3/gesamt.js, Sperre in src/k3/spielstand.js):');
  MU.forEach(([name, datei, alt, neu], i) => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1; if (n !== 1) { R.push([name, false, 'Stelle ' + n + '-mal gefunden']); return; }
    // die verfälschte Datei liegt neben den echten Kernen nicht – sie lädt ihre Nachbarn über require mit festem Pfad? gesamt.js und spielstand.js bekommen alles über M bzw. T (kein require)
    const fdat = path.join(tmp, i + '_' + path.basename(datei)); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawnSync(process.execPath, [__filename, datei === GE ? '--gesamt' : '--spielstand', fdat, '--mutation'], { encoding: 'utf8', maxBuffer: 1 << 26 }), out = (p.stdout || '') + (p.stderr || ''), m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '';
    const erkannt = p.status !== 0 && !/LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim(); R.push([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]);
  });
  for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen, Gegenproben ' + rot + ' von ' + MU.length; console.log(zeile);
  fs.writeFileSync(path.join(ROOT, 'art/karte3/kurier-gesamt-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
  process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
} else {
  if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' '));
  const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'; console.log(zeile);
  if (A_.includes('--ausgangswert')) fs.writeFileSync(path.join(ROOT, 'art/karte3/kurier-gesamt-ausgangswert.txt'), 'Ausgangswert an der Verknüpfung von Lauf 18 (vor der Berichtigung in Lauf 19):\n' + erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + zeile + '\n');
  process.exit(gruen === PRUEF.length ? 0 : 1);
}
