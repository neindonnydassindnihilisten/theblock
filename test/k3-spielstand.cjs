// THE BLOCK – Prüfung Speichern und Laden, Teil A11a: Spieler und Besitz (Ausbau-Lauf 14 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-spielstand-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/spielstand-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-spielstand-mutationen.cjs.
// Sollwerte in der Tabelle SOLL (F66). Läuft auf der Gesamtwelt (src/k3/gesamt.js baue) mit den Daten der Probe-Spieldatei (F58), je Welt eine eigene Kopie (F71). Stürzt unter keinem verfälschten Kern ab (LA8).
// Fassung 2 (nach dem zweiten Prüfer, Lauf 14): Laden nur vor dem ersten Schritt der frischen Welt; Siegel; Tagesstände, Kleidung, Schutzgeld; Grenzen genau; Fälle „Prüfer …“.
// Schnittstelle (K3.Spielstand3): new Spielstand({ T, saat, regeln }) – T ist die Gesamtwelt (W, G, Im, Be, La, Au, Wa, Fd, Kk, Ar, Su, Ra, Q, P, Tf, Fm, MB, MT, TX, auto):
//   kann(o) → { ok } | { ok: false, grund }, speichere(o) → { ok, stand } | { ok: false, grund }, lies() → Spielstand (reines JSON), lade(stand) → { ok } | { ok: false, grund }.
//   o: { entwickler: true } – ohne eigene Wohnung (Probe, Prüfung). Gründe: gewahrsam, unterwegs, gesucht, keine_wohnung, laeuft_schicht, laeuft_tagelohn, laeuft_musik, laeuft_auftrag, laeuft_stand;
//   beim Laden: fassung, andere_welt, nicht_frisch, fehlt:<teil>, kaputt:<teil>. Modul: FASSUNG, TEILE, REGELN.
// Aufruf: node test/k3-spielstand.cjs [--ohne-gegenproben]      intern: --kern <datei>, --gesamt <datei>, --mutation
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), A_ = process.argv, MUT = A_.includes('--mutation'), arg = n => A_.includes(n) ? A_[A_.indexOf(n) + 1] : null;
const log = MUT ? () => {} : console.log;
const PRUEF = ['SP1 Hin und zurück', 'SP2 Speichern nur, wo es geht', 'SP3 Uhr', 'SP4 Laden prüft', 'SP5 Weiter nach dem Laden', 'SP6 JSON und Geld'];
const H = 3600, TAG = 86400;
const SOLL = { fassung: 5,   // Lauf 19: Fassung 4 – Tagesstand des Kuriers (A7a, zweiter Prüfer Befund 8); MH-M Ü1: Fassung 5 – Block zusatz (angemeldete Kerne), Fassung 4 lädt weiter (test/k3-speicherweg.cjs SW5)
    // Lauf 18: Fassung 3 – Schwarz-Anteil des Kaufs je Wohnung und Mietshaus (Befund 12 A12b)
    // Lauf 17: Fassung 2 seit der neuen Verteilung der Immobilien (A5c, zweiter Prüfer Befund 17)
  uhr_s: 6 * H, nah_m: 5,
  teile: ['uhr', 'geld', 'immobilien', 'betriebe', 'labor', 'aufstieg', 'ware', 'fund', 'kleinkram', 'arbeit', 'sucht', 'rausch', 'telefon', 'kurier', 'flohmarkt', 'polizei'],
  // Fassung 2: Grenzen der Kerne, die beim Laden geprüft werden (aus deren REGELN-Tabellen: ware.js 30, fund.js 8, sucht.js 40, kleinkram.js 20, labor.js 12)
  grenzen: { ware: 30, fund: 8, kippen: 40, beutel: 20, lager: 12 } };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS, SPK;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt'), TF: lade('telefon'), SU: lade('sucht'), RA: lade('rausch'), KU: lade('kurier') };   // Lauf 19: Kurier (Teil „kurier“, Fassung 4)
  GS = require(arg('--gesamt') || path.join(DIR, 'gesamt.js'));
} catch (e) { console.log('ROT: LÄDT NICHT ' + e.message); console.log('ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern lädt nicht'); process.exit(1); }
const KERN = arg('--kern') || path.join(DIR, 'spielstand.js');
try { SPK = require(KERN); if (!SPK.Spielstand || !SPK.TEILE) throw new Error('kein Spielstand im Modul'); M.SP = SPK; } catch (e) {
  const z = ['Ausgangswert: ' + path.relative(ROOT, KERN) + ' fehlt (' + e.message.split('\n')[0] + ')', ...PRUEF.map(p => '  ✗ ' + p + ' – fehlt'), 'ERGEBNIS: 0 von ' + PRUEF.length + ' Prüfungen – Kern fehlt'];
  for (const l of z) console.log(l);
  if (!MUT && !arg('--kern') && !arg('--gesamt')) fs.writeFileSync(path.join(ROOT, 'art/karte3/spielstand-ausgangswert.txt'), z.join('\n') + '\n');
  process.exit(1);
}
const PROBE = path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html');
const DSTR = (() => { const s = fs.readFileSync(PROBE, 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) return s.slice(i, j + 1); } } throw new Error('D nicht gefunden'); })();
const liesf = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IMD = liesf('art/karte3/immobilien-daten.json'), FDS = liesf('art/karte3/fund-daten.json'), FMS = liesf('art/karte3/flohmarkt-daten.json'), TFS = liesf('art/karte3/telefon-daten.json');
// Lauf 19: Haustüren für den Kurier (k3ku) wie welt3.py – aus den Häusern der Daten und den Gehwegen
const KUS = JSON.stringify({ tueren: M.KU.tueren_aus(JSON.parse(DSTR).k3w.haeuser, JSON.parse(liesf('art/karte3/gehwege.json'))) });
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS), k3tf: JSON.parse(TFS), k3ku: JSON.parse(KUS) }), D0 = neueD();
const ZEIG = process.env.ALLE ? 99 : 8;
const erg = [];
function pruef(name, ok, beleg) { erg.push({ name, ok: !!ok }); log((ok ? '  ✔ ' : '  ✗ ') + name + ' – ' + beleg); }
log('=== Prüfung Speichern und Laden A11a (test/k3-spielstand.cjs) ===');
const SAAT = 7, START = TAG + 11 * H;
function welt(o = {}) { const T = GS.baue(M, neueD(), { saat: o.saat ?? SAAT, start: o.start ?? START }); T.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; return T; }
const ok = r => !!(r && r.ok);
const kopie = o => JSON.parse(JSON.stringify(o));
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const an = (T, x, y) => { T.W.spieler.x = x; T.W.spieler.y = y; };
const schritt = (T, n = 1) => { for (let i = 0; i < n; i++) T.W.schritt(); };
const spielerToepfe = T => { const m = {}; for (const t of T.G.toepfe()) if (t.besitzer === 'spieler') m[t.id] = [t.s, t.w]; return m; };
// Laden, das unter einem verfälschten Kern abstürzt, zählt als Fehler (LA8), nicht als Abbruch der Prüfung
const ladeSicher = (B, S) => { try { return B.Sp.lade(S); } catch (e) { return { ok: false, grund: 'ABSTURZ ' + e.message.split('\n')[0] }; } };
const pruefe0 = (T, f, wo) => { for (const [n, K] of [['geld', T.G], ['immobilien', T.Im], ['labor', T.La], ['ware', T.Wa], ['fund', T.Fd], ['sucht', T.Su], ['rausch', T.Ra]]) { if (!K || !K.pruefe) continue; const p = K.pruefe(); if (Object.values(p).some(v => v)) f.push(wo + ': ' + n + '.pruefe ' + JSON.stringify(p)); } };
// eine Wohnung, die das Labor erlaubt (Schicht arm/einfach), und ein Mietshaus – aus den Daten (LA9 c)
const WO = D0.k3im.wohnungen.filter(x => ['arm', 'einfach'].includes(x.s)).sort((a, b) => (a.id < b.id ? -1 : 1))[0];
const HA = D0.k3im.haeuser.slice().sort((a, b) => (a.id < b.id ? -1 : 1))[0];
const WO2 = D0.k3im.wohnungen.filter(x => x.id !== WO.id).sort((a, b) => (a.id < b.id ? -1 : 1))[0];
// Welt A mit Besitz in jedem Teil (Einrichten über die Schnittstellen der Kerne; Geld vom Entwickler)
function mitBesitz(o = {}) {
  const T = welt(o), f = []; schritt(T, 2);
  T.G.schoepfe('sp:bar', 1000000000, 's', 'entwickler'); T.G.schoepfe('sp:konto', 5000000, 's', 'entwickler');
  // kaufen, verkaufen, wieder kaufen: der Verkaufs-Zähler der Wohnung ist dann 1 (das Labor hängt an ihm, LA17 c)
  // Lauf 18 (Befund 12 A12b): der zweite Kauf zu drei Vierteln mit Schwarzgeld – der Schwarz-Anteil hängt am Besitz und muss mitgespeichert werden (über der Hälfte: zweiter Prüfer s04)
  an(T, WO.x, WO.y); if (!ok(T.Im.kaufen(WO.id)) || !ok(T.Im.verkaufen(WO.id)) || !T.G.schoepfe('sp:bar', Math.round(T.Im.preis(WO.id) * 0.75), 'w', 'entwickler') || !ok(T.Im.kaufen(WO.id))) f.push('Wohnung');
  if (!(T.Im.wohnungen.get(WO.id).schwarz_pf > 0)) f.push('Fall leer: Wohnung ohne Schwarz-Anteil');
  // eine zweite Wohnung kaufen und wieder verkaufen: ihr leeres Fach bleibt in der Welt stehen (zweiter Prüfer, Befund 1)
  an(T, WO2.x, WO2.y); if (!ok(T.Im.kaufen(WO2.id)) || !ok(T.Im.verkaufen(WO2.id))) f.push('zweite Wohnung');
  // das Haus ganz mit Schwarzgeld (zweiter Prüfer s01: Grenze „Schwarz-Anteil = Preis“ muss laden)
  an(T, HA.x, HA.y); if (!T.G.schoepfe('sp:bar', T.Im.preis_haus(HA.id), 'w', 'entwickler') || !ok(T.Im.kaufe_haus(HA.id))) f.push('Mietshaus');
  if (!(T.Im.haeuser.get(HA.id).schwarz_pf > 0)) f.push('Fall leer: Mietshaus ohne Schwarz-Anteil');
  let BE = null; for (const l of D0.k3w.laeden.filter(l => l.tuer).sort((a, b) => (a.id < b.id ? -1 : 1))) { if (!T.Be.kaufbar(l.id)) continue; an(T, l.tuer[0], l.tuer[1]); if (ok(T.Be.kaufen(l.id))) { BE = l.id; break; } } if (!BE) f.push('Betrieb');
  an(T, WO.x, WO.y); if (!ok(T.La.einrichte(WO.id, 'w9'))) f.push('Labor');
  // Lauf 17: das Schwarzgeld erst nach den Käufen – seit A12b (Kauf auch mit Schwarzgeld) nähme jeder Kauf es zuerst, und der Stand trüge keins (SP4 „kein Schwarzgeld“)
  T.G.schoepfe('sp:bar', 1234500, 'w', 'entwickler'); an(T, WO.x, WO.y); if (!ok(T.Im.einlegen(WO.id, 777700, 'schwarz_zuerst'))) f.push('Fach');
  T.Au.gib('auftrag'); T.Au.gib('kurier');
  // Schutzgeld an einem offenen fremden Laden (Betriebe), am Tag des Spielstands
  let SG = null; for (const l of D0.k3w.laeden.filter(l => l.tuer && l.id !== BE).sort((a, b) => (a.id < b.id ? -1 : 1))) { an(T, l.tuer[0], l.tuer[1]); if (ok(T.Be.schutzgeld_fordern(l.id))) { SG = l.id; break; } } if (!SG) f.push('Schutzgeld');
  T.Wa.einlege('w2', 5); T.Wa.einlege('w7', 4);
  T.Fd.tasche.push(M.FD.kram(SAAT, 1, { id: 'sp', s: 'einfach' }, 0, T.Fd.R)); T.Fd.tasche.push(M.FD.tontraeger(SAAT, 1, { id: 'sp2' }, T.Fd.R)); T.Fd.sammlung.add(T.Fd.tasche[1].nr);
  T.Kk.beutel = 7; T.Kk.gitarre = true;
  let AR = null; for (const l of D0.k3w.laeden.filter(l => l.art === 'kiosk' && l.tuer).sort((a, b) => (a.id < b.id ? -1 : 1))) { an(T, l.tuer[0], l.tuer[1]); if (ok(T.Ar.annehmen(l.id))) { AR = l.id; break; } } if (!AR) f.push('Anstellung');
  // ein Fehltag (gültig: unter der Grenze der Arbeit), damit der Fehltag-Zähler etwas trägt (zweiter Prüfer V12)
  if (T.Ar.stelle) T.Ar.stelle.fehl = 1;
  T.Su.rauche(); T.Ra.nimm('w7');
  // Tagesstände und Sperren (Einrichten mit gültigen Werten): Arbeit, Kleinkram, Geld, Telefon, Flohmarkt, Kleidung
  { const t = T.W.uhr.t, d = Math.floor(t / TAG); const fremd = D0.k3w.laeden.find(l => l.art === 'kneipe').id; T.Ar.sperre.set(fremd, t + 5 * TAG); T.Ar.min_tag.set(d, 480); T.Ar.monat = Math.floor(d / T.Wi.T.monat_tage); T.Ar.monat_pf = 165000;
    T.Kk.tagelohn_tag = d; T.Kk.platz_tag = d; T.Kk.plaetze = [{ x: 10, y: 20, n: 3 }]; T.G.abgehoben = { tag: d, pf: 100000 }; T.G.eingezahlt.set(T.G.eigene_bank, { tag: d, pf: 1999900 }); T.G.rueck.set('sp:konto', 1200);
    T.Tf.pause_f = 4711; T.Ku.tag = d; T.Ku.n_tag = 2; T.Ku.nr = 5; T.Fm.gebuehr_tag = d; T.Q.n_kl = 2; T.Q.kleidung = 'k2'; T.Q.eigene = 'k2'; }
  // 3 Spielstunden: das Labor hat Ware auf Lager
  T.W.laufe(3 * H); if (!(T.La.lager(WO.id) > 0)) f.push('Labor ohne Lager');
  // Einrichten (gültige Zustände, damit jedes Feld etwas trägt): ein Nichtraucher, der vor kurzem eine Kippe rauchte (letzte ≠ zählt, eine gelegentliche),
  // und [Ware 7] mit zwei gezählten Stücken davor – das dritte macht abhängig
  { const t = T.W.uhr.t; T.Su.zaehlt = t - 25 * TAG; T.Su.letzte = t - 2 * H; T.Su.gelegen = [t - 2 * H];
    T.Ra.zeiten.w7 = [t - 44 * H, t - 22 * H]; T.Ra.letzte.w7 = t - 22 * H; T.Wa.einlege('w7', 1); T.Ra.nimm('w7'); if (!T.Ra.abh.w7) f.push('Rausch nicht abhängig'); if (T.Su.lage().stufe !== 'nichtraucher') f.push('Sucht nicht Nichtraucher'); }
  for (let i = 0; i < 60; i++) T.W.schritt();
  an(T, WO.x, WO.y); T.Q && (T.Q.drin = null);
  return { T, f, BE, AR, SG };
}

let A0 = null;   // Welt A mit Besitz, gespeichert (für SP1, SP3, SP5, SP6)
// ---------- SP1 Hin und zurück ----------
{
  const f = []; let beleg = '';
  try {
  const { T, f: fe, BE, AR, SG } = mitBesitz(); if (fe.length) f.push('Fall leer: ' + fe.join(', '));
  if (!T.Sp) f.push('Spielstand ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.SP)');
  else {
    const t0 = T.W.uhr.t, r = T.Sp.speichere(); if (!ok(r)) f.push('Speichern: ' + JSON.stringify(r));
    else { const S = r.stand; A0 = { T, S, BE, AR, t0 };
      for (const k of SOLL.teile) if (!S.teile || !(k in S.teile) || S.teile[k] === null) f.push('Teil fehlt im Spielstand: ' + k);
      if (S.fassung !== SOLL.fassung || S.saat !== SAAT) f.push('Kopf: ' + JSON.stringify({ fassung: S.fassung, saat: S.saat }));
      const B = welt({ start: S.t }); const L = ladeSicher(B, kopie(S)); if (!ok(L)) f.push('Laden: ' + JSON.stringify(L));
      else { const S2 = B.Sp.lies();
        for (const k of SOLL.teile) if (!gleich(S2.teile[k], S.teile[k])) f.push('Teil ' + k + ' anders: ' + JSON.stringify(S2.teile[k]).slice(0, 160) + ' statt ' + JSON.stringify(S.teile[k]).slice(0, 160));
        if (S2.t !== S.t || !gleich(S2.ort, S.ort)) f.push('Zeit/Ort: ' + JSON.stringify([S2.t, S.t, S2.ort, S.ort]));
        // direkt an den Kernen (nicht nur über lies): Besitz, Ruf, Taschen, Sucht
        const XA = T.Im.wohnungen.get(WO.id), XB = B.Im.wohnungen.get(WO.id); if (!XB || !XB.eigen || XB.gezahlt_pf !== XA.gezahlt_pf) f.push('Wohnung in B: ' + JSON.stringify(XB));
        // Lauf 18 (zweiter Prüfer s03–s05): der Schwarz-Anteil direkt an den Kernen, nicht nur über lies (sonst vergleicht SP1 nur Stand mit Stand)
        { const HAa = T.Im.haeuser.get(HA.id), HAb = B.Im.haeuser.get(HA.id); if (!XB || XB.schwarz_pf !== XA.schwarz_pf || !(XA.schwarz_pf > 0) || !HAb || HAb.schwarz_pf !== HAa.schwarz_pf || HAa.schwarz_pf !== HAa.gezahlt_pf) f.push('Schwarz-Anteil in B: Wohnung ' + (XB && XB.schwarz_pf) + ' statt ' + XA.schwarz_pf + ', Haus ' + (HAb && HAb.schwarz_pf) + ' statt ' + HAa.schwarz_pf + ' (ganz schwarz: ' + HAa.gezahlt_pf + ')'); }
        if (!B.Im.haus_eigen(HA.id) || B.Wi.vermieter({ id: B.Im.haeuser.get(HA.id).haus }) !== B.Im.mietfach(HA.id)) f.push('Mietshaus in B nicht vermietet');
        if (!B.Be.S.get(BE).eigen || !B.Be.eigene.some(s => s.id === BE) || !B.G.betriebe.has(BE)) f.push('Betrieb in B nicht eigen');
        if (!B.La.labor(WO.id) || B.La.labor(WO.id).sorte !== 'w9' || !(T.La.lager(WO.id) > 0) || B.La.lager(WO.id) !== T.La.lager(WO.id)) f.push('Labor in B: Lager ' + B.La.lager(WO.id) + ' statt ' + T.La.lager(WO.id));
        if (B.Au.ruf !== T.Au.ruf || !(T.Au.ruf > 0)) f.push('Ruf ' + B.Au.ruf + ' statt ' + T.Au.ruf);
        { const w = [['Ware', B.Wa.tasche, T.Wa.tasche], ['Fund', B.Fd.tasche, T.Fd.tasche], ['Sammlung', [...B.Fd.sammlung].sort(), [...T.Fd.sammlung].sort()], ['Kleinkram', [B.Kk.beutel, B.Kk.gitarre], [T.Kk.beutel, T.Kk.gitarre]]];
          // in A hebt der Spieler am Kiosk beim Warten selbst Flaschen auf – Soll ist der Stand von A, mit Beutel und Gitarre
          if (!(T.Kk.beutel >= 7) || !T.Kk.gitarre) f.push('Fall: Beutel ' + T.Kk.beutel + ', Gitarre ' + T.Kk.gitarre);
          for (const [n, x, y] of w) if (!gleich(x, y)) f.push('Tasche ' + n + ' in B: ' + JSON.stringify(x).slice(0, 120) + ' statt ' + JSON.stringify(y).slice(0, 120)); }
        if (!B.Ar.stelle || B.Ar.stelle.id !== AR || B.Ar.stelle.fehl !== T.Ar.stelle.fehl || B.Ar.stelle.seit_tag !== T.Ar.stelle.seit_tag || B.Ar.stelle.seit !== T.Ar.stelle.seit) f.push('Anstellung in B: ' + JSON.stringify(B.Ar.stelle));
        // Tagesstände und Sperren (zweiter Prüfer, Befunde 4–8), direkt an den Kernen
        { const w = [['Arbeit Sperre', [...B.Ar.sperre], [...T.Ar.sperre]], ['Arbeit Minuten', [...B.Ar.min_tag], [...T.Ar.min_tag]], ['Arbeit Monat', [B.Ar.monat, B.Ar.monat_pf], [T.Ar.monat, T.Ar.monat_pf]],
            ['Tagelohn', [B.Kk.tagelohn_tag, B.Kk.platz_tag, B.Kk.plaetze], [T.Kk.tagelohn_tag, T.Kk.platz_tag, T.Kk.plaetze]], ['Automat', B.G.abgehoben, T.G.abgehoben], ['Schalter', [...B.G.eingezahlt], [...T.G.eingezahlt]],
            ['Kontoführung', B.G.rueckstand('sp:konto'), T.G.rueckstand('sp:konto')], ['Telefon', B.Tf.pause_f, T.Tf.pause_f], ['Kurier', [B.Ku.tag, B.Ku.n_tag, B.Ku.nr], [T.Ku.tag, T.Ku.n_tag, T.Ku.nr]], ['Flohmarkt', B.Fm.gebuehr_tag, T.Fm.gebuehr_tag], ['Kleidung', [B.Q.kleidung, B.Q.eigene, B.Q.n_kl], [T.Q.kleidung, T.Q.eigene, T.Q.n_kl]],
            ['Schutzgeld', B.Be.S.get(SG).schutz, T.Be.S.get(SG).schutz]];
          for (const [n, x, y] of w) if (!gleich(x, y)) f.push(n + ' in B: ' + JSON.stringify(x).slice(0, 120) + ' statt ' + JSON.stringify(y).slice(0, 120));
          const fall = { schutz: !!T.Be.S.get(SG).schutz, n_kl: T.Q.n_kl, sperre: T.Ar.sperre.size, pause_f: T.Tf.pause_f }; if (!fall.schutz || fall.n_kl < 1 || !fall.sperre || fall.pause_f !== 4711) f.push('Fall: Tagesstände in A nicht eingerichtet ' + JSON.stringify(fall)); }
        if (!gleich(B.Su.lage(), T.Su.lage()) || B.Su.kippen !== T.Su.kippen || B.Su.letzte !== T.Su.letzte || B.Su.zaehlt !== T.Su.zaehlt || B.Su.raucht() !== T.Su.raucht() || !gleich(B.Ra.lage('w7'), T.Ra.lage('w7'))) f.push('Sucht/Rausch in B');
        // jeder Topf mit Geld gleich; B hat keinen Topf, den A nicht hat (leere Fächer verkaufter Wohnungen legt B nicht neu an)
        const ta = spielerToepfe(T), tb = spielerToepfe(B); for (const id in tb) if (!(id in ta)) f.push('Topf in B, nicht in A: ' + id);
        for (const id in ta) if ((ta[id][0] + ta[id][1] || (tb[id] && tb[id][0] + tb[id][1])) && !gleich(ta[id], tb[id])) f.push('Topf ' + id + ': ' + JSON.stringify(tb[id]) + ' statt ' + JSON.stringify(ta[id]));
        if (!('sp:wohnung:' + WO2.id in ta) || ('sp:wohnung:' + WO2.id in tb)) f.push('Fall: leeres Fach der verkauften Wohnung ' + WO2.id);
        pruefe0(B, f, 'B'); pruefe0(T, f, 'A');
        beleg = SOLL.teile.length + ' Teile gleich nach dem Laden (Wohnung ' + WO.id + ' mit Fach, Mietshaus ' + HA.id + ', Betrieb ' + BE + ', Labor, Ruf ' + T.Au.ruf + ', Ware, Fund, Kleinkram, Anstellung ' + AR + ', Sucht, Rausch); ' + Object.keys(ta).length + ' Töpfe des Spielers je sauber und schwarz gleich; alle pruefe() 0'; } } }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg);
}
// ---------- SP2 Speichern nur, wo es geht ----------
{
  const f = [];
  try {
  const { T, fe } = (() => { const x = mitBesitz({ start: START + 2 * TAG }); return { T: x.T, fe: x.f }; })(); if (fe.length) f.push('Fall leer: ' + fe.join(', '));
  if (!T.Sp) f.push('Fall leer: kein Spielstand');
  else {
    const t0 = T.W.uhr.t, nein = (name, grund, o) => { const r = T.Sp.speichere(o); if (r.ok || r.grund !== grund) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + grund); if (T.W.uhr.t !== t0) { f.push(name + ': Uhr verstellt'); T.W.uhr.t = t0; } };
    const mit = (setze, zurueck, name, grund) => { setze(); nein(name, grund); nein(name + ' (Entwickler)', grund, { entwickler: true }); zurueck(); };
    const gq = T.Q.gewahrsam; mit(() => { T.Q.gewahrsam = { platzhalter: 1 }; }, () => { T.Q.gewahrsam = gq; }, 'Gewahrsam', 'gewahrsam');
    mit(() => { T.auto = { id: 'A1', farbe: 0, v: 0 }; }, () => { T.auto = null; }, 'im Auto', 'unterwegs');
    for (const k of ['MB', 'MT', 'TX']) { const alt = T[k].fahrt; mit(() => { T[k].fahrt = { platzhalter: 1 }; }, () => { T[k].fahrt = alt; }, 'Fahrgast ' + k, 'unterwegs'); }
    { const F = T.P.fahndung, st = F ? F.stufe : undefined; if (!F) f.push('Fall leer: keine Fahndung'); else mit(() => { F.stufe = 1; }, () => { F.stufe = st; }, 'gesucht', 'gesucht'); }
    for (const [k, wert, grund] of [['Ar', 'schicht', 'laeuft_schicht'], ['Kk', 'tagelohn', 'laeuft_tagelohn'], ['Kk', 'musik', 'laeuft_musik'], ['Tf', 'auftrag', 'laeuft_auftrag'], ['Fm', 'eigen', 'laeuft_stand'], ['Be', 'lauf', 'laeuft_ueberfall']]) {
      const alt = T[k][wert]; mit(() => { T[k][wert] = { platzhalter: 1 }; }, () => { T[k][wert] = alt; }, wert, grund); }
    // Abstand zur eigenen Wohnung: 5,1 m nein, 5,0 m ja; fremde Wohnung nein; drinnen in der eigenen ja
    const X = T.Im.wohnungen.get(WO.id); an(T, X.x + SOLL.nah_m + 0.1, X.y); nein('5,1 m vor der Wohnung', 'keine_wohnung');
    const fremd = [...T.Im.wohnungen.values()].find(w => !w.eigen && Math.hypot(w.x - X.x, w.y - X.y) > 50); an(T, fremd.x, fremd.y); nein('an einer fremden Wohnung', 'keine_wohnung');
    an(T, fremd.x, fremd.y); const dq = T.Q.drin; T.Q.drin = { art: 'unterschlupf', id: WO.id }; let r = T.Sp.kann(); if (!ok(r)) f.push('drinnen in der eigenen Wohnung (fern der Tür): ' + JSON.stringify(r)); T.Q.drin = { art: 'unterschlupf', id: fremd.id }; r = T.Sp.kann(); if (ok(r)) f.push('drin in einer fremden Kennung: ja'); T.Q.drin = dq;
    an(T, fremd.x, fremd.y); r = T.Sp.kann({ entwickler: true }); if (!ok(r)) f.push('Entwickler ohne Wohnung: ' + JSON.stringify(r));
    an(T, X.x + SOLL.nah_m, X.y); r = T.Sp.kann(); if (!ok(r)) f.push('genau 5,0 m: ' + JSON.stringify(r));
    // ohne Immobilien (Welt ohne Kern): nur der Entwickler-Weg
    { const U = GS.baue(Object.assign({}, M, { IM: undefined }), neueD(), { saat: SAAT, start: START }); U.W.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; schritt(U, 2); if (U.Sp) { const a = U.Sp.kann(), b = U.Sp.kann({ entwickler: true }); if (a.ok || a.grund !== 'keine_wohnung' || !ok(b)) f.push('ohne Immobilien: ' + JSON.stringify([a, b])); } }
  }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'Gewahrsam, Auto, Fahrgast (Bus, Bahn, Taxi), gesucht, Schicht, Tagelohn, Musik, Telefon-Auftrag, eigener Stand: nein (auch Entwickler), Uhr bleibt; 5,1 m und fremde Wohnung nein, 5,0 m und drinnen ja; Entwickler ohne Wohnung ja');
}
// ---------- SP3 Uhr ----------
{
  const f = [];
  try {
  if (!A0) f.push('Fall leer (SP1)'); else {
    // 6 Spielstunden und ein Schritt (die Kerne rechnen die 6 Stunden nach, bevor gelesen wird): mehr als 6 h, weniger als 6 h und eine Spielminute
    const { T, S, t0 } = A0; if (!(S.t > t0 + SOLL.uhr_s && S.t < t0 + SOLL.uhr_s + 60) || T.W.uhr.t !== S.t) f.push('Uhr nach dem Speichern ' + (T.W.uhr.t - t0) + ' s, Spielstand ' + (S.t - t0) + ' s statt ' + SOLL.uhr_s + ' (+ ein Schritt)');
    const B = welt({ start: START }); const L = ladeSicher(B, kopie(S)); if (!ok(L)) f.push('Laden in eine Welt zur Startzeit: ' + JSON.stringify(L)); else {
      if (B.W.uhr.t !== S.t) f.push('Uhr nach dem Laden ' + B.W.uhr.t + ' statt ' + S.t);
      if (!gleich(B.Su.lage(), T.Su.lage())) f.push('Sucht nach dem Laden: ' + JSON.stringify(B.Su.lage()) + ' statt ' + JSON.stringify(T.Su.lage()));
      if (!gleich(B.Ra.lage('w7'), T.Ra.lage('w7')) || !gleich(B.Ra.wirkung(), T.Ra.wirkung())) f.push('Rausch nach dem Laden'); }
    // Lesen ändert nichts; Speichern ändert außer der Uhr nichts (Prüfsumme der Teile)
    const a = JSON.stringify(T.Sp.lies()), b = JSON.stringify(T.Sp.lies()); if (a !== b) f.push('lies() verändert');
  }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'Speichern rückt die Uhr genau 6 Spielstunden vor, der Spielstand trägt die neue Zeit; Laden stellt die Uhr; Sucht und Rausch danach gleich');
}
// ---------- SP4 Laden prüft ----------
{
  const f = [];
  try {
  if (!A0) f.push('Fall leer (SP1)'); else {
    const S = A0.S;
    const nein = (name, stand, grund, o = {}) => { const B = o.welt || welt({ start: S.t }); const p0 = B.W.pruefsumme(), t0 = B.W.uhr.t, g0 = JSON.stringify(spielerToepfe(B)); const r = ladeSicher(B, stand);
      if (r.ok || (grund instanceof RegExp ? !grund.test(r.grund) : r.grund !== grund)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + grund);
      if (B.W.pruefsumme() !== p0 || B.W.uhr.t !== t0 || JSON.stringify(spielerToepfe(B)) !== g0) f.push(name + ': die Welt wurde trotz Ablehnung verändert'); };
    const mach = fn => { const s = kopie(S); try { fn(s); } catch (e) { f.push('Fall leer (Einrichten): ' + e.message); } return s; };
    nein('andere Fassung', mach(s => { s.fassung = SOLL.fassung + 1; }), 'fassung');
    nein('Fassung 1 (vor A5c)', mach(s => { s.fassung = 1; }), 'fassung');
    nein('Fassung 2 (vor Befund 12)', mach(s => { s.fassung = 2; }), 'fassung');
    nein('Fassung 3 (vor dem Kurier)', mach(s => { s.fassung = 3; }), 'fassung');
    nein('Kurier: 4 Runden am Tag', mach(s => { s.teile.kurier.n_tag = 4; }), 'kaputt:kurier');
    nein('Kurier: Bruch-Tag', mach(s => { s.teile.kurier.tag = 1.5; }), 'kaputt:kurier');
    nein('andere Saat', mach(s => { s.saat = 8; }), 'andere_welt');
    { const B = welt({ start: S.t }); B.G.schoepfe('sp:bar', 50000000, 's', 'entwickler'); an(B, WO.x, WO.y); B.Im.kaufen(WO.id); nein('Welt mit eigener Wohnung', kopie(S), 'nicht_frisch', { welt: B }); }
    { const B = welt({ start: S.t }); B.G.schoepfe('sp:bar', 5000000000, 's', 'entwickler'); an(B, HA.x, HA.y); if (ok(B.Im.kaufe_haus(HA.id))) nein('Welt mit eigenem Haus', kopie(S), 'nicht_frisch', { welt: B }); else f.push('Fall leer: Haus in B'); }
    { const B = welt({ start: S.t }); B.G.schoepfe('sp:bar', 500000000, 's', 'entwickler'); const l = D0.k3w.laeden.find(l => l.id === A0.BE); an(B, l.tuer[0], l.tuer[1]); B.W.runde = 0; if (ok(B.Be.kaufen(A0.BE)) || ok(B.Be.kaufen(A0.BE))) nein('Welt mit eigenem Betrieb', kopie(S), 'nicht_frisch', { welt: B }); else f.push('Fall leer: Betrieb in B'); }
    { const B = welt({ start: S.t }); schritt(B, 1); nein('Welt nach dem ersten Schritt', kopie(S), 'nicht_frisch', { welt: B }); }
    for (const k of SOLL.teile) nein('Teil ' + k + ' fehlt', mach(s => { delete s.teile[k]; }), 'fehlt:' + k);
    // Lauf 19: mit schwarz_pf (seit Fassung 3 Pflicht) – ohne das Feld lehnte schon die Prüfung des Schwarz-Anteils ab, die Kennung blieb ungeprüft (Gegenprobe „SP4 Wohnung unbekannt“ grün im vollen Lauf Lauf 19)
    nein('unbekannte Wohnung', mach(s => { s.teile.immobilien.wohnungen.push({ id: 'W999999', gezahlt_pf: 100, schwarz_pf: 0, verkauft_n: 0 }); }), 'kaputt:immobilien');
    nein('unbekanntes Mietshaus', mach(s => { s.teile.immobilien.haeuser.push({ id: 'M999999', gezahlt_pf: 100, schwarz_pf: 0 }); }), 'kaputt:immobilien');
    nein('Tasche über der Grenze', mach(s => { s.teile.ware.tasche.w1 = 999; }), 'kaputt:ware');
    nein('Bruch-Pfennig', mach(s => { s.teile.geld.toepfe[0].s += 0.5; }), 'kaputt:geld');
    nein('negatives Geld', mach(s => { s.teile.geld.toepfe[0].s = -1; }), 'kaputt:geld');
    nein('Schwarzgeld auf dem Konto', mach(s => { const k = s.teile.geld.toepfe.find(t => t.id === 'sp:konto'); k.w = 100; }), 'kaputt:geld');
    nein('Fund-Tasche über der Grenze', mach(s => { for (let i = 0; i < 20; i++) s.teile.fund.tasche.push(s.teile.fund.tasche[0]); }), 'kaputt:fund');
    nein('Labor ohne eigene Wohnung', mach(s => { s.teile.immobilien.wohnungen = s.teile.immobilien.wohnungen.filter(w => w.id !== WO.id); s.teile.geld.toepfe = s.teile.geld.toepfe.filter(t => t.id !== 'sp:wohnung:' + WO.id); }), 'kaputt:labor');
    nein('unbekannter Betrieb', mach(s => { s.teile.betriebe.eigen.push('L999999'); }), 'kaputt:betriebe');
    nein('kein Spielstand', null, /^(fassung|kaputt)/);
    // Siegel: ein von Hand geänderter, sonst gültiger Stand (Schwarzgeld als sauber) wird abgelehnt
    if (!S.teile.geld.toepfe.some(t => t.w > 0)) f.push('Fall leer: kein Schwarzgeld im Spielstand');
    nein('Schwarzgeld als sauber umgeschrieben', mach(s => { const b = s.teile.geld.toepfe.find(t => t.w > 0); b.s += b.w; b.w = 0; }), 'kaputt:siegel');
    const neu = fn => { const x = mach(fn); x.siegel = SPK.siegel(x); return x; };
    // kaputte Werte (Prüfer V1–V18 und Befunde 10–12), je mit neuem Siegel – abgelehnt wird also der Wert, nicht das Siegel
    nein('Prüfer V1 Labor seit in der Zukunft', neu(s => { s.teile.labor.labore[0].seit = s.t + 60; }), 'kaputt:labor');
    nein('Prüfer V2 letzte Kippe in der Zukunft', neu(s => { s.teile.sucht.letzte = s.t + 60; }), 'kaputt:sucht');
    nein('Prüfer V3 Fach ohne Wohnung', neu(s => { s.teile.geld.toepfe.push({ id: 'sp:wohnung:' + WO2.id, art: 'versteck', s: 100, w: 0 }); }), 'kaputt:immobilien');
    nein('Prüfer V4 Mietfach ohne Haus', neu(s => { s.teile.geld.toepfe.push({ id: 'sp:miete:H999', art: 'versteck', s: 100, w: 0 }); }), /^kaputt:(immobilien|geld)$/);
    nein('Prüfer V5 doppelter Topf', neu(s => { s.teile.geld.toepfe.push(Object.assign({}, s.teile.geld.toepfe[0])); }), 'kaputt:geld');
    nein('Prüfer V6 ohne Bargeld', neu(s => { s.teile.geld.toepfe = s.teile.geld.toepfe.filter(t => t.id !== 'sp:bar'); }), 'kaputt:geld');
    nein('Prüfer V7 doppelter Betrieb', neu(s => { s.teile.betriebe.eigen.push(s.teile.betriebe.eigen[0]); }), 'kaputt:betriebe');
    nein('Prüfer V8 Labor-Lager 13', neu(s => { s.teile.labor.labore[0].lager = SOLL.grenzen.lager + 1; }), 'kaputt:labor');
    nein('Prüfer V9 Labor mit anderem Verkaufs-Zähler', neu(s => { s.teile.labor.labore[0].verk += 1; }), 'kaputt:labor');
    nein('Prüfer V13 Ware 31', neu(s => { s.teile.ware.tasche.w1 = SOLL.grenzen.ware + 1 - Object.values(s.teile.ware.tasche).reduce((a, b) => a + b, 0) + (s.teile.ware.tasche.w1 || 0); }), 'kaputt:ware');
    nein('Prüfer V14 Uhr anders als der Kopf', neu(s => { s.teile.uhr.t = s.t + 1; }), 'kaputt:uhr');
    nein('Prüfer V15 ohne Ort', neu(s => { delete s.ort; }), 'kaputt:kopf');
    nein('Prüfer V16 41 Kippen', neu(s => { s.teile.sucht.kippen = SOLL.grenzen.kippen + 1; }), 'kaputt:sucht');
    nein('Prüfer V17 Beutel 21', neu(s => { s.teile.kleinkram.beutel = SOLL.grenzen.beutel + 1; }), 'kaputt:kleinkram');
    nein('Prüfer V18 Anstellung bei unbekanntem Laden', neu(s => { s.teile.arbeit.stelle.id = 'L999999'; }), 'kaputt:arbeit');
    // Lauf 18 (Befund 12 A12b): Schwarz-Anteil des Kaufs – über dem Preis, negativ, gebrochen, fehlend: nein (sonst wäre der Spielstand ein Waschweg)
    nein('B12 Schwarz-Anteil über dem Preis (Wohnung)', neu(s => { const x = s.teile.immobilien.wohnungen[0]; x.schwarz_pf = x.gezahlt_pf + 1; }), 'kaputt:immobilien');
    nein('B12 Schwarz-Anteil negativ (Haus)', neu(s => { s.teile.immobilien.haeuser[0].schwarz_pf = -1; }), 'kaputt:immobilien');
    nein('B12 Schwarz-Anteil gebrochen', neu(s => { s.teile.immobilien.wohnungen[0].schwarz_pf += 0.5; }), 'kaputt:immobilien');
    nein('B12 Schwarz-Anteil fehlt (Haus)', neu(s => { delete s.teile.immobilien.haeuser[0].schwarz_pf; }), 'kaputt:immobilien');
    nein('Prüfer Anstellung seit in der Zukunft', neu(s => { s.teile.arbeit.stelle.seit = s.t + 60; s.teile.arbeit.stelle.seit_tag = Math.floor((s.t + 60) / TAG); }), 'kaputt:arbeit');
    nein('Prüfer erfundener Topf', neu(s => { s.teile.geld.toepfe.push({ id: 'sp:erfunden', art: 'versteck', s: 100000000, w: 0 }); }), 'kaputt:geld');
    { const L2 = D0.k3w.laeden.filter(l => l.id !== A0.BE && A0.T.Be.S.has(l.id)).sort((a, b) => (a.id < b.id ? -1 : 1))[0]; nein('Prüfer Fach eines fremden Betriebs mit falscher Art', neu(s => { s.teile.geld.toepfe.push({ id: 'fach:' + L2.id, art: 'versteck', s: 100, w: 0 }); }), 'kaputt:geld'); }
    nein('Prüfer fremder Topf', neu(s => { s.teile.geld.toepfe.push({ id: 'hh:lohn', art: 'hh', s: 100, w: 0 }); }), 'kaputt:geld');
    nein('Prüfer Konto als Bargeld', neu(s => { const k = s.teile.geld.toepfe.find(t => t.id === 'sp:konto'); k.art = 'bar'; k.w = 5000; }), 'kaputt:geld');
    nein('Prüfer Teil null, Kern da', neu(s => { s.teile.sucht = null; }), 'kaputt:sucht');
    nein('Prüfer Sammlung 0', neu(s => { s.teile.fund.sammlung.push(0); }), 'kaputt:fund');
    nein('Prüfer geschafft ohne Vorgänger', neu(s => { const D = Object.entries(A0.T.Au.R.dinge).find(([k, v]) => v.nach); s.teile.aufstieg.geschafft = [[D[0], 1]]; }), 'kaputt:aufstieg');
    nein('Prüfer Befund 2 laden mit falschem Eintrag', neu(s => { s.teile.aufstieg.laden = [5]; }), 'kaputt:aufstieg');
    nein('Prüfer Rausch letzte nicht Zahl', neu(s => { s.teile.rausch.letzte.w7 = 'morgen'; }), 'kaputt:rausch');
    nein('Prüfer gelegen kaputt', neu(s => { s.teile.sucht.gelegen = ['x', null]; }), 'kaputt:sucht');
    // Lauf 17 (zweiter Prüfer A12b, Befund 9): erfundene Arten schalten die Vielfalt frei; ein Fenster für eine Art ohne Abnahme
    nein('Prüfer Befund 9 erfundene Art', neu(s => { s.teile.aufstieg.arten = ['erfunden1', 'erfunden2', 'erfunden3', 'erfunden4']; }), 'kaputt:aufstieg');
    nein('Prüfer Befund 9 Fenster für Ticken', neu(s => { s.teile.aufstieg.gleich = [['ticken', [s.t - 60]]]; }), 'kaputt:aufstieg');
    // genau auf den Grenzen: gültig (neues Siegel) – lädt
    const geht = (name, stand) => { const B = welt({ start: S.t }), r = ladeSicher(B, stand); if (!ok(r)) f.push(name + ': ' + JSON.stringify(r)); };
    geht('Befund 9 alle echten Arten', neu(s => { s.teile.aufstieg.arten = ['heist', 'raub', 'schutzgeld', 'ueberfall'].concat(Object.keys(A0.T.Au.R.quellen)).sort(); s.teile.aufstieg.gleich = [['raub', [s.t - 60]], ['ueberfall', [s.t - 120, s.t - 60]]]; }));
    geht('Ware genau 30', neu(s => { const T_ = s.teile.ware.tasche; for (const k in T_) T_[k] = 0; T_.w1 = SOLL.grenzen.ware; }));
    geht('Fund genau 8', neu(s => { while (s.teile.fund.tasche.length < SOLL.grenzen.fund) s.teile.fund.tasche.push(Object.assign({}, s.teile.fund.tasche[0])); }));
    nein('Fund 9', neu(s => { while (s.teile.fund.tasche.length < SOLL.grenzen.fund + 1) s.teile.fund.tasche.push(Object.assign({}, s.teile.fund.tasche[0])); }), 'kaputt:fund');
    geht('Kippen genau 40', neu(s => { s.teile.sucht.kippen = SOLL.grenzen.kippen; }));
    geht('Beutel genau 20', neu(s => { s.teile.kleinkram.beutel = SOLL.grenzen.beutel; }));
    geht('Lager genau 12', neu(s => { s.teile.labor.labore[0].lager = SOLL.grenzen.lager; }));
  }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'andere Fassung, andere Saat, Welt mit Besitz, je fehlender Teil, kaputte Werte (Wohnung, Tasche, Pfennig, negativ, Konto schwarz, Fund, Labor, Betrieb), kein Spielstand: nein, Welt unverändert');
}
// ---------- SP5 Weiter nach dem Laden ----------
{
  const f = [];
  try {
  if (!A0) f.push('Fall leer (SP1)'); else {
    const { S } = A0, B = welt({ start: S.t }); const L5 = ladeSicher(B, kopie(S)); if (!ok(L5)) f.push('Laden: ' + JSON.stringify(L5));
    // die Anstellung gleich nach dem Laden (später entlässt die Arbeit nach Fehltagen, das ist ihre Regel): Pleiten-Ausgangswert aus der neuen Welt, und sie überlebt den nächsten Schritt
    schritt(B, 1); if (!B.Ar.stelle || B.Ar.stelle.pleiten !== B.Be.S.get(B.Ar.stelle.id).pleiten) f.push('Anstellung: Pleiten-Ausgangswert nicht aus der neuen Welt: ' + JSON.stringify(B.Ar.stelle));
    // Lauf 15: dasselbe für einen Stand ohne Stadt-Teil (Stand aus Lauf 14) – dort bleiben die Pleiten der frischen Welt, die Stelle muss sie als Ausgangswert nehmen (mit Stadt-Teil setzt A11b sie ohnehin neu)
    { const J = kopie(S); delete J.stadt; J.siegel = SPK.siegel(J); const B2 = welt({ start: S.t }), r2 = ladeSicher(B2, J); if (!ok(r2)) f.push('Laden ohne Stadt: ' + JSON.stringify(r2));
      else { schritt(B2, 1); if (!B2.Ar.stelle || B2.Ar.stelle.pleiten !== B2.Be.S.get(B2.Ar.stelle.id).pleiten) f.push('Anstellung (Stand ohne Stadt): Pleiten-Ausgangswert nicht aus der neuen Welt: ' + JSON.stringify(B2.Ar.stelle)); } }
    const lg0 = B.La.lager(WO.id); B.W.laufe(3 * H); if (!(B.La.lager(WO.id) > lg0)) f.push('Labor stellt nach dem Laden nicht her (' + lg0 + ' → ' + B.La.lager(WO.id) + ')');
    if (!B.Q || !B.Q.o.unterschlupfe || !B.Q.o.unterschlupfe().some(u => u.id === WO.id)) f.push('Polizei II kennt die Wohnung nicht als Unterschlupf');
    // Miete im nächsten Spielmonat (bis zum 2. Tag, 0 Uhr – LA14) ins Mietfach
    if (!B.G.stand(B.Im.mietfach(HA.id))) f.push('kein Mietfach nach dem Laden'); else { const mt = B.Wi.T.monat_tage, tag = Math.floor(B.W.uhr.t / TAG), F0 = B.G.stand(B.Im.mietfach(HA.id)), v0 = F0.s + F0.w; B.W.uhr.t = ((Math.floor(tag / mt) + 1) * mt + 1) * TAG; schritt(B, 3); const F1 = B.G.stand(B.Im.mietfach(HA.id)); if (!(F1.s + F1.w > v0)) f.push('keine Miete im Mietfach nach dem Laden'); }
    pruefe0(B, f, 'B weiter');
  }
    // Laden in eine Welt, die viel früher beginnt (Tag 1) als der Spielstand (Tag 41), und eine, die 20 Tage später beginnt (zweiter Prüfer, Befund 3):
    // vor dem ersten Schritt stellt das Laden die Uhr – danach rechnet die Welt keine Zeit nach; die Töpfe des Spielers ändern sich in 30 Schritten nicht, die Wirtschaft läuft
    { const x = mitBesitz({ start: START + 40 * TAG }); if (x.f.length) f.push('Fall leer (Tag 41): ' + x.f.join(', ')); const r41 = x.T.Sp ? x.T.Sp.speichere() : { ok: false }; const S41 = r41.ok ? r41.stand : null;
      for (const [name, start] of [['Welt ab Tag 1', START], ['Welt 20 Tage später', (S41 ? S41.t : 0) + 20 * TAG]]) { if (!S41) { f.push('Fall leer: Speichern an Tag 41'); break; }
        const B = welt({ start }), r = ladeSicher(B, kopie(S41)); if (!ok(r)) { f.push(name + ': ' + JSON.stringify(r)); continue; }
        const t0 = spielerToepfe(B), p0 = B.G.stand(B.Wi.pool.id), v0 = p0.s + p0.w; const ms = Date.now(); schritt(B, 30); const ms1 = Date.now() - ms, t1 = spielerToepfe(B), p1 = B.G.stand(B.Wi.pool.id);
        for (const id in t0) if (!gleich(t0[id], t1[id])) f.push(name + ': Topf ' + id + ' ' + JSON.stringify(t0[id]) + ' → ' + JSON.stringify(t1[id]));
        if (ms1 > 3000) f.push(name + ': 30 Schritte ' + ms1 + ' ms (rechnet nach?)');
        schritt(B, 600); const p2 = B.G.stand(B.Wi.pool.id); if (p2.s + p2.w === v0 && p1.s + p1.w === v0) f.push(name + ': die Wirtschaft läuft nicht (Topf der Bewohner unverändert)'); pruefe0(B, f, name); } }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'nach dem Laden: Labor stellt her, Polizei II kennt den Unterschlupf, Miete kommt ins Mietfach, Anstellung mit Ausgangswert der neuen Welt');
}
// ---------- SP6 JSON und Geld ----------
{
  const f = [];
  try {
  if (!A0) f.push('Fall leer (SP1)'); else {
    const { S } = A0, J = JSON.parse(JSON.stringify(S)); if (!gleich(J, S)) f.push('Spielstand ist kein reines JSON');
    const B1 = welt({ start: S.t }), B2 = welt({ start: S.t }); ladeSicher(B1, kopie(J)); ladeSicher(B2, kopie(J)); schritt(B1, 30); schritt(B2, 30); if (B1.W.pruefsumme() !== B2.W.pruefsumme()) f.push('zwei Ladungen, verschiedene Prüfsummen');
    const bar = S.teile.geld.toepfe.find(t => t.id === 'sp:bar'), b1 = B1.G.stand('sp:bar'); if (!bar || b1.s !== bar.s || b1.w !== bar.w) f.push('Bargeld nach dem Laden ' + JSON.stringify([b1.s, b1.w]) + ' statt ' + JSON.stringify(bar));
    const p = B1.G.pruefe(); if (Object.values(p).some(v => v)) f.push('geld.pruefe ' + JSON.stringify(p));
    // was der Spielstand an Geld enthält, steht genau so in der Welt – auch ohne Startgeld davor (Welt mit leerem Bargeld)
    const B3 = welt({ start: S.t }); const st = B3.G.stand('sp:bar'); if (st.s) B3.G.vernichte('sp:bar', st.s, 'entwickler', { wie: 'nur_sauber' }); ladeSicher(B3, kopie(J)); const b3 = B3.G.stand('sp:bar'); if (b3.s !== bar.s || b3.w !== bar.w) f.push('ohne Startgeld: Bargeld ' + JSON.stringify([b3.s, b3.w]));
    // weniger Bargeld als das Startgeld der frischen Welt (gültiger Spielstand): das Startgeld geht weg, es bleibt genau der gespeicherte Stand
    { const J2 = kopie(J), b = J2.teile.geld.toepfe.find(t => t.id === 'sp:bar'); b.s = 100; b.w = 0; J2.siegel = SPK.siegel(J2); const B4 = welt({ start: S.t }); const st4 = B4.G.stand('sp:bar'); if (!(st4.s > 100)) f.push('Fall: Startgeld ' + st4.s);
      const r4 = ladeSicher(B4, J2), b4 = B4.G.stand('sp:bar'); if (!ok(r4) || b4.s !== 100 || b4.w !== 0) f.push('1 DM gespeichert: Bargeld ' + JSON.stringify([b4.s, b4.w]) + ' ' + JSON.stringify(r4)); if (Object.values(B4.G.pruefe()).some(v => v)) f.push('geld.pruefe nach 1 DM'); }
  }
  } catch (e) { f.push('ABSTURZ der Prüfung: ' + String(e && e.message || e).split('\n')[0]); }
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'JSON hin und zurück gleich; zwei Ladungen gleiche Prüfsumme; Bargeld genau wie gespeichert (Startgeld weg), auch ohne Startgeld; geld.pruefe 0');
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-spielstand-mutationen.cjs'))) {
  // Lauf 18: NUR=<Ausdruck> lässt nur die Gegenproben laufen, deren Name passt (Nachlauf neuer Fälle; der volle Lauf bleibt der Beleg), Ergebnis in spielstand-gegenproben-nur.txt
  const MU = require('./k3-spielstand-mutationen.cjs').filter(x => !process.env.NUR || new RegExp(process.env.NUR).test(x[0])), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spielstand-mut-' + process.pid + '-'));
  { const loch = MU.findIndex(x => !Array.isArray(x) || x.length !== 4 || x.some(y => typeof y !== 'string')); if (loch >= 0) { console.log('Gegenproben-Liste beschädigt: Eintrag ' + loch + ' (LA2)'); process.exit(1); } }
  if (gruen !== PRUEF.length) { console.log('Gegenproben nicht gelaufen: die Prüfung ist ohne Mutation nicht grün (F72)'); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen'); process.exit(1); }
  log('Gegenproben (Mutationen, test/k3-spielstand-mutationen.cjs):'); let rot = 0; const R = [];
  const lauf = ([name, datei, alt, neu], i) => new Promise(res => {
    const src = fs.readFileSync(path.join(ROOT, datei), 'utf8'), n = src.split(alt).length - 1;
    if (n !== 1) return res([name, false, 'Stelle ' + n + '-mal gefunden']);
    const fdat = path.join(tmp, i + '_' + name.replace(/[^a-z0-9]/gi, '_').slice(0, 60) + '.js'); fs.writeFileSync(fdat, src.replace(alt, neu));
    const p = cp.spawn(process.execPath, [__filename, datei.endsWith('gesamt.js') ? '--gesamt' : '--kern', fdat, '--mutation']); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => { const m = out.match(/ERGEBNIS: (\d+) von (\d+)/), rt = (out.match(/ROT: (.*)/) || [])[1] || '', erkannt = code !== 0 && !/Kern fehlt|LÄDT NICHT/.test(out) && !!m && +m[1] < +m[2] && !!rt.trim();
      res([name, erkannt, m ? m[1] + ' von ' + m[2] + ' (rot: ' + rt + ')' : 'ABBRUCH: ' + out.split('\n').filter(Boolean).slice(-1)[0]]); });
  });
  (async () => {
    // zwei Kinder zugleich: die Gesamtwelt braucht je rund 1,5 GB (LA9 d; vorher free -m)
    for (let i = 0; i < MU.length; i += 2) R.push(...await Promise.all(MU.slice(i, i + 2).map((x, k) => lauf(x, i + k))));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, process.env.NUR ? 'art/karte3/spielstand-gegenproben-nur.txt' : 'art/karte3/spielstand-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
