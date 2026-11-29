// THE BLOCK – Prüfung Speichern und Laden, Teil A11a: Spieler und Besitz (Ausbau-Lauf 14 der Spur A, 29.11.2026; Bauzettel docs/plan/bauzettel-spielstand-ab.md, Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14, F27, F60, F73; Ausgangswert art/karte3/spielstand-ausgangswert.txt). Gegenproben sind Mutationen des Kerns (F65) in test/k3-spielstand-mutationen.cjs.
// Sollwerte in der Tabelle SOLL (F66). Läuft auf der Gesamtwelt (src/k3/gesamt.js baue) mit den Daten der Probe-Spieldatei (F58), je Welt eine eigene Kopie (F71). Stürzt unter keinem verfälschten Kern ab (LA8).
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
const SOLL = { fassung: 1, uhr_s: 6 * H, nah_m: 5,
  teile: ['uhr', 'geld', 'immobilien', 'betriebe', 'labor', 'aufstieg', 'ware', 'fund', 'kleinkram', 'arbeit', 'sucht', 'rausch'] };
const lade = n => require(path.join(DIR, n + '.js'));
let M, GS, SPK;
try {
  M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
    P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn'), AR: lade('arbeit'), KK: lade('kleinkram'), AU: lade('aufstieg'), IM: lade('immobilien'),
    WA: lade('ware'), LA: lade('labor'), FD: lade('fund'), FM: lade('flohmarkt'), TF: lade('telefon'), SU: lade('sucht'), RA: lade('rausch') };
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
const neueD = () => Object.assign(JSON.parse(DSTR), { k3im: JSON.parse(IMD), k3fd: JSON.parse(FDS), k3fm: JSON.parse(FMS), k3tf: JSON.parse(TFS) }), D0 = neueD();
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
// Welt A mit Besitz in jedem Teil (Einrichten über die Schnittstellen der Kerne; Geld vom Entwickler)
function mitBesitz(o = {}) {
  const T = welt(o), f = []; schritt(T, 2);
  T.G.schoepfe('sp:bar', 1000000000, 's', 'entwickler'); T.G.schoepfe('sp:bar', 1234500, 'w', 'entwickler'); T.G.schoepfe('sp:konto', 5000000, 's', 'entwickler');
  // kaufen, verkaufen, wieder kaufen: der Verkaufs-Zähler der Wohnung ist dann 1 (das Labor hängt an ihm, LA17 c)
  an(T, WO.x, WO.y); if (!ok(T.Im.kaufen(WO.id)) || !ok(T.Im.verkaufen(WO.id)) || !ok(T.Im.kaufen(WO.id))) f.push('Wohnung'); if (!ok(T.Im.einlegen(WO.id, 777700, 'schwarz_zuerst'))) f.push('Fach');
  an(T, HA.x, HA.y); if (!ok(T.Im.kaufe_haus(HA.id))) f.push('Mietshaus');
  let BE = null; for (const l of D0.k3w.laeden.filter(l => l.tuer).sort((a, b) => (a.id < b.id ? -1 : 1))) { if (!T.Be.kaufbar(l.id)) continue; an(T, l.tuer[0], l.tuer[1]); if (ok(T.Be.kaufen(l.id))) { BE = l.id; break; } } if (!BE) f.push('Betrieb');
  an(T, WO.x, WO.y); if (!ok(T.La.einrichte(WO.id, 'w9'))) f.push('Labor');
  T.Au.gib('auftrag'); T.Au.gib('kurier');
  T.Wa.einlege('w2', 5); T.Wa.einlege('w7', 4);
  T.Fd.tasche.push(M.FD.kram(SAAT, 1, { id: 'sp', s: 'einfach' }, 0, T.Fd.R)); T.Fd.tasche.push(M.FD.tontraeger(SAAT, 1, { id: 'sp2' }, T.Fd.R)); T.Fd.sammlung.add(T.Fd.tasche[1].nr);
  T.Kk.beutel = 7; T.Kk.gitarre = true;
  let AR = null; for (const l of D0.k3w.laeden.filter(l => l.art === 'kiosk' && l.tuer).sort((a, b) => (a.id < b.id ? -1 : 1))) { an(T, l.tuer[0], l.tuer[1]); if (ok(T.Ar.annehmen(l.id))) { AR = l.id; break; } } if (!AR) f.push('Anstellung');
  T.Su.rauche(); T.Ra.nimm('w7');
  // 3 Spielstunden: das Labor hat Ware auf Lager
  T.W.laufe(3 * H); if (!(T.La.lager(WO.id) > 0)) f.push('Labor ohne Lager');
  // Einrichten (gültige Zustände, damit jedes Feld etwas trägt): ein Nichtraucher, der vor kurzem eine Kippe rauchte (letzte ≠ zählt, eine gelegentliche),
  // und [Ware 7] mit zwei gezählten Stücken davor – das dritte macht abhängig
  { const t = T.W.uhr.t; T.Su.zaehlt = t - 25 * TAG; T.Su.letzte = t - 2 * H; T.Su.gelegen = [t - 2 * H];
    T.Ra.zeiten.w7 = [t - 44 * H, t - 22 * H]; T.Ra.letzte.w7 = t - 22 * H; T.Wa.einlege('w7', 1); T.Ra.nimm('w7'); if (!T.Ra.abh.w7) f.push('Rausch nicht abhängig'); if (T.Su.lage().stufe !== 'nichtraucher') f.push('Sucht nicht Nichtraucher'); }
  for (let i = 0; i < 60; i++) T.W.schritt();
  an(T, WO.x, WO.y); T.Q && (T.Q.drin = null);
  return { T, f, BE, AR };
}

let A0 = null;   // Welt A mit Besitz, gespeichert (für SP1, SP3, SP5, SP6)
// ---------- SP1 Hin und zurück ----------
{
  const f = []; let beleg = '';
  const { T, f: fe, BE, AR } = mitBesitz(); if (fe.length) f.push('Fall leer: ' + fe.join(', '));
  if (!T.Sp) f.push('Spielstand ist in der Gesamtwelt nicht angemeldet (gesamt.js, M.SP)');
  else {
    const t0 = T.W.uhr.t, r = T.Sp.speichere(); if (!ok(r)) f.push('Speichern: ' + JSON.stringify(r));
    else { const S = r.stand; A0 = { T, S, BE, AR, t0 };
      for (const k of SOLL.teile) if (!S.teile || !(k in S.teile) || S.teile[k] === null) f.push('Teil fehlt im Spielstand: ' + k);
      if (S.fassung !== SOLL.fassung || S.saat !== SAAT) f.push('Kopf: ' + JSON.stringify({ fassung: S.fassung, saat: S.saat }));
      const B = welt({ start: S.t }); schritt(B, 1); const L = ladeSicher(B, kopie(S)); if (!ok(L)) f.push('Laden: ' + JSON.stringify(L));
      else { const S2 = B.Sp.lies();
        for (const k of SOLL.teile) if (!gleich(S2.teile[k], S.teile[k])) f.push('Teil ' + k + ' anders: ' + JSON.stringify(S2.teile[k]).slice(0, 160) + ' statt ' + JSON.stringify(S.teile[k]).slice(0, 160));
        if (S2.t !== S.t || !gleich(S2.ort, S.ort)) f.push('Zeit/Ort: ' + JSON.stringify([S2.t, S.t, S2.ort, S.ort]));
        // direkt an den Kernen (nicht nur über lies): Besitz, Ruf, Taschen, Sucht
        const XA = T.Im.wohnungen.get(WO.id), XB = B.Im.wohnungen.get(WO.id); if (!XB || !XB.eigen || XB.gezahlt_pf !== XA.gezahlt_pf) f.push('Wohnung in B: ' + JSON.stringify(XB));
        if (!B.Im.haus_eigen(HA.id) || B.Wi.vermieter({ id: B.Im.haeuser.get(HA.id).haus }) !== B.Im.mietfach(HA.id)) f.push('Mietshaus in B nicht vermietet');
        if (!B.Be.S.get(BE).eigen || !B.Be.eigene.some(s => s.id === BE) || !B.G.betriebe.has(BE)) f.push('Betrieb in B nicht eigen');
        if (!B.La.labor(WO.id) || B.La.labor(WO.id).sorte !== 'w9' || !(T.La.lager(WO.id) > 0) || B.La.lager(WO.id) !== T.La.lager(WO.id)) f.push('Labor in B: Lager ' + B.La.lager(WO.id) + ' statt ' + T.La.lager(WO.id));
        if (B.Au.ruf !== T.Au.ruf || !(T.Au.ruf > 0)) f.push('Ruf ' + B.Au.ruf + ' statt ' + T.Au.ruf);
        { const w = [['Ware', B.Wa.tasche, T.Wa.tasche], ['Fund', B.Fd.tasche, T.Fd.tasche], ['Sammlung', [...B.Fd.sammlung].sort(), [...T.Fd.sammlung].sort()], ['Kleinkram', [B.Kk.beutel, B.Kk.gitarre], [T.Kk.beutel, T.Kk.gitarre]]];
          // in A hebt der Spieler am Kiosk beim Warten selbst Flaschen auf – Soll ist der Stand von A, mit Beutel und Gitarre
          if (!(T.Kk.beutel >= 7) || !T.Kk.gitarre) f.push('Fall: Beutel ' + T.Kk.beutel + ', Gitarre ' + T.Kk.gitarre);
          for (const [n, x, y] of w) if (!gleich(x, y)) f.push('Tasche ' + n + ' in B: ' + JSON.stringify(x).slice(0, 120) + ' statt ' + JSON.stringify(y).slice(0, 120)); }
        if (!B.Ar.stelle || B.Ar.stelle.id !== AR) f.push('Anstellung in B: ' + JSON.stringify(B.Ar.stelle));
        if (!gleich(B.Su.lage(), T.Su.lage()) || B.Su.kippen !== T.Su.kippen || B.Su.letzte !== T.Su.letzte || B.Su.zaehlt !== T.Su.zaehlt || B.Su.raucht() !== T.Su.raucht() || !gleich(B.Ra.lage('w7'), T.Ra.lage('w7'))) f.push('Sucht/Rausch in B');
        const ta = spielerToepfe(T), tb = spielerToepfe(B); if (!gleich(Object.keys(ta).sort(), Object.keys(tb).sort())) f.push('Töpfe des Spielers: ' + Object.keys(tb).length + ' statt ' + Object.keys(ta).length);
        for (const id in ta) if (!gleich(ta[id], tb[id])) f.push('Topf ' + id + ': ' + JSON.stringify(tb[id]) + ' statt ' + JSON.stringify(ta[id]));
        pruefe0(B, f, 'B'); pruefe0(T, f, 'A');
        beleg = SOLL.teile.length + ' Teile gleich nach dem Laden (Wohnung ' + WO.id + ' mit Fach, Mietshaus ' + HA.id + ', Betrieb ' + BE + ', Labor, Ruf ' + T.Au.ruf + ', Ware, Fund, Kleinkram, Anstellung ' + AR + ', Sucht, Rausch); ' + Object.keys(ta).length + ' Töpfe des Spielers je sauber und schwarz gleich; alle pruefe() 0'; } } }
  pruef(PRUEF[0], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : beleg);
}
// ---------- SP2 Speichern nur, wo es geht ----------
{
  const f = [];
  const { T, fe } = (() => { const x = mitBesitz({ start: START + 2 * TAG }); return { T: x.T, fe: x.f }; })(); if (fe.length) f.push('Fall leer: ' + fe.join(', '));
  if (!T.Sp) f.push('Fall leer: kein Spielstand');
  else {
    const t0 = T.W.uhr.t, nein = (name, grund, o) => { const r = T.Sp.speichere(o); if (r.ok || r.grund !== grund) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + grund); if (T.W.uhr.t !== t0) { f.push(name + ': Uhr verstellt'); T.W.uhr.t = t0; } };
    const mit = (setze, zurueck, name, grund) => { setze(); nein(name, grund); nein(name + ' (Entwickler)', grund, { entwickler: true }); zurueck(); };
    const gq = T.Q.gewahrsam; mit(() => { T.Q.gewahrsam = { platzhalter: 1 }; }, () => { T.Q.gewahrsam = gq; }, 'Gewahrsam', 'gewahrsam');
    mit(() => { T.auto = { id: 'A1', farbe: 0, v: 0 }; }, () => { T.auto = null; }, 'im Auto', 'unterwegs');
    for (const k of ['MB', 'MT', 'TX']) { const alt = T[k].fahrt; mit(() => { T[k].fahrt = { platzhalter: 1 }; }, () => { T[k].fahrt = alt; }, 'Fahrgast ' + k, 'unterwegs'); }
    { const F = T.P.fahndung, st = F ? F.stufe : undefined; if (!F) f.push('Fall leer: keine Fahndung'); else mit(() => { F.stufe = 1; }, () => { F.stufe = st; }, 'gesucht', 'gesucht'); }
    for (const [k, wert, grund] of [['Ar', 'schicht', 'laeuft_schicht'], ['Kk', 'tagelohn', 'laeuft_tagelohn'], ['Kk', 'musik', 'laeuft_musik'], ['Tf', 'auftrag', 'laeuft_auftrag'], ['Fm', 'eigen', 'laeuft_stand']]) {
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
  pruef(PRUEF[1], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'Gewahrsam, Auto, Fahrgast (Bus, Bahn, Taxi), gesucht, Schicht, Tagelohn, Musik, Telefon-Auftrag, eigener Stand: nein (auch Entwickler), Uhr bleibt; 5,1 m und fremde Wohnung nein, 5,0 m und drinnen ja; Entwickler ohne Wohnung ja');
}
// ---------- SP3 Uhr ----------
{
  const f = [];
  if (!A0) f.push('Fall leer (SP1)'); else {
    const { T, S, t0 } = A0; if (T.W.uhr.t !== t0 + SOLL.uhr_s || S.t !== t0 + SOLL.uhr_s) f.push('Uhr nach dem Speichern ' + (T.W.uhr.t - t0) + ' s, Spielstand ' + (S.t - t0) + ' s statt ' + SOLL.uhr_s);
    const B = welt({ start: START }); schritt(B, 1); const L = ladeSicher(B, kopie(S)); if (!ok(L)) f.push('Laden in eine Welt zur Startzeit: ' + JSON.stringify(L)); else {
      if (B.W.uhr.t !== S.t) f.push('Uhr nach dem Laden ' + B.W.uhr.t + ' statt ' + S.t);
      if (!gleich(B.Su.lage(), T.Su.lage())) f.push('Sucht nach dem Laden: ' + JSON.stringify(B.Su.lage()) + ' statt ' + JSON.stringify(T.Su.lage()));
      if (!gleich(B.Ra.lage('w7'), T.Ra.lage('w7')) || !gleich(B.Ra.wirkung(), T.Ra.wirkung())) f.push('Rausch nach dem Laden'); }
    // Lesen ändert nichts; Speichern ändert außer der Uhr nichts (Prüfsumme der Teile)
    const a = JSON.stringify(T.Sp.lies()), b = JSON.stringify(T.Sp.lies()); if (a !== b) f.push('lies() verändert');
  }
  pruef(PRUEF[2], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'Speichern rückt die Uhr genau 6 Spielstunden vor, der Spielstand trägt die neue Zeit; Laden stellt die Uhr; Sucht und Rausch danach gleich');
}
// ---------- SP4 Laden prüft ----------
{
  const f = [];
  if (!A0) f.push('Fall leer (SP1)'); else {
    const S = A0.S;
    const nein = (name, stand, grund, o = {}) => { const B = o.welt || welt({ start: S.t }); schritt(B, 1); const p0 = B.W.pruefsumme(), t0 = B.W.uhr.t, g0 = JSON.stringify(spielerToepfe(B)); const r = ladeSicher(B, stand);
      if (r.ok || (grund instanceof RegExp ? !grund.test(r.grund) : r.grund !== grund)) f.push(name + ': ' + JSON.stringify(r) + ' statt ' + grund);
      if (B.W.pruefsumme() !== p0 || B.W.uhr.t !== t0 || JSON.stringify(spielerToepfe(B)) !== g0) f.push(name + ': die Welt wurde trotz Ablehnung verändert'); };
    const mach = fn => { const s = kopie(S); fn(s); return s; };
    nein('andere Fassung', mach(s => { s.fassung = 2; }), 'fassung');
    nein('andere Saat', mach(s => { s.saat = 8; }), 'andere_welt');
    { const B = welt({ start: S.t }); schritt(B, 1); B.G.schoepfe('sp:bar', 50000000, 's', 'entwickler'); an(B, WO.x, WO.y); B.Im.kaufen(WO.id); nein('Welt mit eigener Wohnung', kopie(S), 'nicht_frisch', { welt: B }); }
    for (const k of SOLL.teile) nein('Teil ' + k + ' fehlt', mach(s => { delete s.teile[k]; }), 'fehlt:' + k);
    nein('unbekannte Wohnung', mach(s => { s.teile.immobilien.wohnungen.push({ id: 'W999999', gezahlt_pf: 100, verkauft_n: 0 }); }), 'kaputt:immobilien');
    nein('Tasche über der Grenze', mach(s => { s.teile.ware.tasche.w1 = 999; }), 'kaputt:ware');
    nein('Bruch-Pfennig', mach(s => { s.teile.geld.toepfe[0].s += 0.5; }), 'kaputt:geld');
    nein('negatives Geld', mach(s => { s.teile.geld.toepfe[0].s = -1; }), 'kaputt:geld');
    nein('Schwarzgeld auf dem Konto', mach(s => { const k = s.teile.geld.toepfe.find(t => t.id === 'sp:konto'); k.w = 100; }), 'kaputt:geld');
    nein('Fund-Tasche über der Grenze', mach(s => { for (let i = 0; i < 20; i++) s.teile.fund.tasche.push(s.teile.fund.tasche[0]); }), 'kaputt:fund');
    nein('Labor ohne eigene Wohnung', mach(s => { s.teile.immobilien.wohnungen = s.teile.immobilien.wohnungen.filter(w => w.id !== WO.id); s.teile.geld.toepfe = s.teile.geld.toepfe.filter(t => t.id !== 'sp:wohnung:' + WO.id); }), 'kaputt:labor');
    nein('unbekannter Betrieb', mach(s => { s.teile.betriebe.eigen.push('L999999'); }), 'kaputt:betriebe');
    nein('kein Spielstand', null, /^(fassung|kaputt)/);
  }
  pruef(PRUEF[3], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'andere Fassung, andere Saat, Welt mit Besitz, je fehlender Teil, kaputte Werte (Wohnung, Tasche, Pfennig, negativ, Konto schwarz, Fund, Labor, Betrieb), kein Spielstand: nein, Welt unverändert');
}
// ---------- SP5 Weiter nach dem Laden ----------
{
  const f = [];
  if (!A0) f.push('Fall leer (SP1)'); else {
    const { S } = A0, B = welt({ start: S.t }); schritt(B, 1); const L5 = ladeSicher(B, kopie(S)); if (!ok(L5)) f.push('Laden: ' + JSON.stringify(L5));
    // die Anstellung gleich nach dem Laden (später entlässt die Arbeit nach Fehltagen, das ist ihre Regel): Pleiten-Ausgangswert aus der neuen Welt, und sie überlebt den nächsten Schritt
    schritt(B, 1); if (!B.Ar.stelle || B.Ar.stelle.pleiten !== B.Be.S.get(B.Ar.stelle.id).pleiten) f.push('Anstellung: Pleiten-Ausgangswert nicht aus der neuen Welt: ' + JSON.stringify(B.Ar.stelle));
    const lg0 = B.La.lager(WO.id); B.W.laufe(3 * H); if (!(B.La.lager(WO.id) > lg0)) f.push('Labor stellt nach dem Laden nicht her (' + lg0 + ' → ' + B.La.lager(WO.id) + ')');
    if (!B.Q || !B.Q.o.unterschlupfe || !B.Q.o.unterschlupfe().some(u => u.id === WO.id)) f.push('Polizei II kennt die Wohnung nicht als Unterschlupf');
    // Miete im nächsten Spielmonat (bis zum 2. Tag, 0 Uhr – LA14) ins Mietfach
    if (!B.G.stand(B.Im.mietfach(HA.id))) f.push('kein Mietfach nach dem Laden'); else { const mt = B.Wi.T.monat_tage, tag = Math.floor(B.W.uhr.t / TAG), F0 = B.G.stand(B.Im.mietfach(HA.id)), v0 = F0.s + F0.w; B.W.uhr.t = ((Math.floor(tag / mt) + 1) * mt + 1) * TAG; schritt(B, 3); const F1 = B.G.stand(B.Im.mietfach(HA.id)); if (!(F1.s + F1.w > v0)) f.push('keine Miete im Mietfach nach dem Laden'); }
    pruefe0(B, f, 'B weiter');
  }
  pruef(PRUEF[4], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'nach dem Laden: Labor stellt her, Polizei II kennt den Unterschlupf, Miete kommt ins Mietfach, Anstellung mit Ausgangswert der neuen Welt');
}
// ---------- SP6 JSON und Geld ----------
{
  const f = [];
  if (!A0) f.push('Fall leer (SP1)'); else {
    const { S } = A0, J = JSON.parse(JSON.stringify(S)); if (!gleich(J, S)) f.push('Spielstand ist kein reines JSON');
    const B1 = welt({ start: S.t }), B2 = welt({ start: S.t }); schritt(B1, 1); schritt(B2, 1); ladeSicher(B1, kopie(J)); ladeSicher(B2, kopie(J)); schritt(B1, 30); schritt(B2, 30); if (B1.W.pruefsumme() !== B2.W.pruefsumme()) f.push('zwei Ladungen, verschiedene Prüfsummen');
    const bar = S.teile.geld.toepfe.find(t => t.id === 'sp:bar'), b1 = B1.G.stand('sp:bar'); if (!bar || b1.s !== bar.s || b1.w !== bar.w) f.push('Bargeld nach dem Laden ' + JSON.stringify([b1.s, b1.w]) + ' statt ' + JSON.stringify(bar));
    const p = B1.G.pruefe(); if (Object.values(p).some(v => v)) f.push('geld.pruefe ' + JSON.stringify(p));
    // was der Spielstand an Geld enthält, steht genau so in der Welt – auch ohne Startgeld davor (Welt mit leerem Bargeld)
    const B3 = welt({ start: S.t }); schritt(B3, 1); const st = B3.G.stand('sp:bar'); if (st.s) B3.G.vernichte('sp:bar', st.s, 'entwickler', { wie: 'nur_sauber' }); ladeSicher(B3, kopie(J)); const b3 = B3.G.stand('sp:bar'); if (b3.s !== bar.s || b3.w !== bar.w) f.push('ohne Startgeld: Bargeld ' + JSON.stringify([b3.s, b3.w]));
    // weniger Bargeld als das Startgeld der frischen Welt (gültiger Spielstand): das Startgeld geht weg, es bleibt genau der gespeicherte Stand
    { const J2 = kopie(J), b = J2.teile.geld.toepfe.find(t => t.id === 'sp:bar'); b.s = 100; b.w = 0; const B4 = welt({ start: S.t }); schritt(B4, 1); const st4 = B4.G.stand('sp:bar'); if (!(st4.s > 100)) f.push('Fall: Startgeld ' + st4.s);
      const r4 = ladeSicher(B4, J2), b4 = B4.G.stand('sp:bar'); if (!ok(r4) || b4.s !== 100 || b4.w !== 0) f.push('1 DM gespeichert: Bargeld ' + JSON.stringify([b4.s, b4.w]) + ' ' + JSON.stringify(r4)); if (Object.values(B4.G.pruefe()).some(v => v)) f.push('geld.pruefe nach 1 DM'); }
  }
  pruef(PRUEF[5], !f.length, f.length ? 'FEHLER ' + f.slice(0, ZEIG).join(' · ') : 'JSON hin und zurück gleich; zwei Ladungen gleiche Prüfsumme; Bargeld genau wie gespeichert (Startgeld weg), auch ohne Startgeld; geld.pruefe 0');
}

const gruen = erg.filter(e => e.ok).length;
let mz = '';
if (!MUT && !A_.includes('--ohne-gegenproben') && fs.existsSync(path.join(__dirname, 'k3-spielstand-mutationen.cjs'))) {
  const MU = require('./k3-spielstand-mutationen.cjs'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spielstand-mut-' + process.pid + '-'));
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
    // ein Kind zugleich: die Gesamtwelt braucht viel Speicher (LA9 d)
    for (let i = 0; i < MU.length; i++) R.push(await lauf(MU[i], i));
    for (const [name, erkannt, was] of R) { if (erkannt) rot++; log((erkannt ? '  ✔ ' : '  ✗ NICHT ERKANNT ') + name + ' – ' + was); }
    mz = ', Gegenproben ' + rot + ' von ' + MU.length;
    const zeile = 'ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz; console.log(zeile);
    fs.writeFileSync(path.join(ROOT, 'art/karte3/spielstand-test.txt'), erg.map(e => (e.ok ? '✔ ' : '✗ ') + e.name).join('\n') + '\n' + R.map(([n_, e, w]) => (e ? '  rot ' : '  GRÜN ') + n_ + ' – ' + w).join('\n') + '\n' + zeile + '\n');
    process.exit(rot === MU.length && gruen === PRUEF.length ? 0 : 1);
  })();
} else { if (MUT) console.log('ROT: ' + erg.filter(e => !e.ok).map(e => e.name.split(' ')[0]).join(' ')); console.log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen' + mz); process.exit(gruen === PRUEF.length ? 0 : 1); }
