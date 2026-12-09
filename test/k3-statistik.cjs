// THE BLOCK – Prüfung des Statistik-Kerns src/k3/statistik.js (Strang M, Paket U3c; Auftrag 2026-12-09-1519-u3c; Bauzettel docs/plan/bauzettel-statistik-mh.md Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/statistik-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-statistik.cjs   (STAT_KERN=<datei> prüft eine verfälschte Fassung, test/k3-statistik-mutationen.cjs)
// ST1 Ruf · ST2 Besitz · ST3 Sammelsachen · ST4 Taten · ST5 Grundstock über Speichern/Laden · ST6 rein · ST7 Menü-Eintrag „Fortschritt“
// Das Soll kommt aus den Kernen (Au.ruf, G.stand, z …) oder steht hier (Bauzettel Abschnitt 4) – nie aus dem geprüften Kern (LM14).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.STAT_KERN || path.join(ROOT, 'src/k3/statistik.js');
const MENUE = process.env.STAT_MENUE || path.join(ROOT, 'src/k3/menue.js');
const PRUEF = ['ST1', 'ST2', 'ST3', 'ST4', 'ST5', 'ST6', 'ST7'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 260)); } };
const J = x => JSON.stringify(x);

// ---------- Soll (Bauzettel Abschnitt 4, W-U3c-2) ----------
const TATEN = {
  ueberfaelle: T => T.Be.z.ueberfaelle, beute_pf: T => T.Be.z.beute_pf, beraubt: T => T.N2.z.beraubt, autos: T => T.AK.z.geklaut,
  niedergeschlagen: T => T.K.z.umgehauen + T.K.z.schwer, getoetet: T => T.K.z.tot, schuesse: T => T.Sw.z.schuesse, treffer: T => T.Sw.z.treffer,
  festnahmen: T => T.Q.z.festnahmen, krankenhaus: T => T.L.z.tode, telefon: T => T.Tf.z.erfolg, kurier: T => T.Ku.z.fertig, rennen: T => T.RN.z.gewonnen,
  schichten: T => T.Ar.z.schichten, lieder: T => T.Kk.z.lieder, ware: T => T.Wa.z.stueck, gewuehlt: T => T.Fd.z.gewuehlt, ruf_verloren: T => T.Au.zf.ruf_verloren,
};
// wo der Zähler steht, um ihn in der Prüfung zu setzen (wie eine Tat ihn setzen würde)
const SETZE = {
  ueberfaelle: (T, n) => { T.Be.z.ueberfaelle = n; }, beute_pf: (T, n) => { T.Be.z.beute_pf = n; }, beraubt: (T, n) => { T.N2.z.beraubt = n; }, autos: (T, n) => { T.AK.z.geklaut = n; },
  niedergeschlagen: (T, n) => { T.K.z.umgehauen = n; T.K.z.schwer = 0; }, getoetet: (T, n) => { T.K.z.tot = n; }, schuesse: (T, n) => { T.Sw.z.schuesse = n; }, treffer: (T, n) => { T.Sw.z.treffer = n; },
  festnahmen: (T, n) => { T.Q.z.festnahmen = n; }, krankenhaus: (T, n) => { T.L.z.tode = n; }, telefon: (T, n) => { T.Tf.z.erfolg = n; }, kurier: (T, n) => { T.Ku.z.fertig = n; },
  rennen: (T, n) => { T.RN.z.gewonnen = n; }, schichten: (T, n) => { T.Ar.z.schichten = n; }, lieder: (T, n) => { T.Kk.z.lieder = n; }, ware: (T, n) => { T.Wa.z.stueck = n; },
  gewuehlt: (T, n) => { T.Fd.z.gewuehlt = n; }, ruf_verloren: (T, n) => { T.Au.zf.ruf_verloren = n; },
};
const IDS = Object.keys(TATEN);

let S = null, M3 = null;
try { delete require.cache[require.resolve(KERN)]; S = require(KERN); if (!S || !S.lies || !S.grundstock || !S.basis_nach_laden || !S.TATEN) throw new Error('kein Statistik-Kern im Modul'); }
catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + String(e.message).slice(0, 120)); S = null; }
try { delete require.cache[require.resolve(MENUE)]; M3 = require(MENUE); } catch (e) { M3 = null; }

const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const welt = () => nodeWelt(html, 11 * 3600, 1);

if (S) {
  // ---------- ST1 Ruf ----------
  versuch('ST1', () => {
    const T = welt().T;
    let b = S.lies(T, {});
    ok('ST1', b.ruf && b.ruf.ruf === T.Au.ruf, 'Ruf ≠ Kern ' + T.Au.ruf + ': ' + J(b.ruf));
    T.Au.gib('auftrag', {}); T.Au.gib('auftrag', {}); T.Au.ruf += 7;
    T.Au.geschafft_.set('juwelier', 1); T.Au.arten.add('ueberfall'); T.Au.arten.add('auftrag');
    b = S.lies(T, {});
    ok('ST1', b.ruf.ruf === T.Au.ruf && T.Au.ruf > 0, 'Ruf nach Änderung ≠ Kern ' + T.Au.ruf + ': ' + b.ruf.ruf);
    ok('ST1', J(b.ruf.naechstes) === J(T.Au.naechstes()), 'nächstes Ding ≠ Au.naechstes(): ' + J(b.ruf.naechstes) + ' Soll ' + J(T.Au.naechstes()));
    ok('ST1', J(b.ruf.geschafft) === J([...T.Au.geschafft_.entries()].map(([d, n]) => ({ ding: d, n }))), 'geschafft ≠ Kern: ' + J(b.ruf.geschafft));
    ok('ST1', b.ruf.arten === T.Au.arten.size, 'Arten ≠ Kern ' + T.Au.arten.size + ': ' + b.ruf.arten);
    log('ST1 Ruf ' + b.ruf.ruf + ', nächstes ' + J(b.ruf.naechstes) + ', Arten ' + b.ruf.arten);
  });
  // ---------- ST2 Besitz ----------
  versuch('ST2', () => {
    const T = welt().T, G = T.G;
    const soll = () => { const L = [...G.toepfe()].filter(t => t.besitzer === 'spieler'), su = a => L.filter(t => t.art === a).reduce((s, t) => s + t.s + t.w, 0), sw = L.reduce((s, t) => s + t.w, 0);
      const rest = L.filter(t => !['bar', 'konto', 'versteck'].includes(t.art)).reduce((s, t) => s + t.s + t.w, 0);
      return { bar_pf: su('bar'), konto_pf: su('konto'), versteck_pf: su('versteck'), fach_pf: rest, schwarz_pf: sw,
        wohnungen: [...T.Im.wohnungen.values()].filter(w => w.eigen).length, haeuser: [...T.Im.haeuser.values()].filter(w => w.eigen).length,
        betriebe: T.Be.eigene.length, labore: T.La.labore.size, autos: T.AH.besitz.length }; };
    const vergleich = (b, tag) => { const s = soll(); for (const k of Object.keys(s)) ok('ST2', b.besitz && b.besitz[k] === s[k], tag + ': ' + k + ' ' + (b.besitz && b.besitz[k]) + ' Soll ' + s[k]); };
    vergleich(S.lies(T, {}), 'frisch');
    // Geld in alle eigenen Töpfe, auch schwarz; dazu in eine Bank-Kasse (gehört nicht dem Spieler)
    const sp = [...G.toepfe()].filter(t => t.besitzer === 'spieler'), fremd = [...G.toepfe()].find(t => t.art === 'bank');
    for (const t of sp) { t.s += 12300; t.w += 4500; } fremd.s += 999900; fremd.w += 777700;
    // fremde Kasse und Börse mit Schwarzgeld; Fächer eines Betriebs (Töpfe wie betriebe.js Z. 214) mit Geld (zweiter Prüfer, Befund 7)
    for (const t of G.toepfe()) if (t.art === 'kasse' || t.art === 'npc') { t.w += 55500; }
    G.topf('fach:pruef', 'fach', 'spieler').w += 30000; G.topf('wfach:pruef', 'waschfach', 'spieler').s += 20000;
    const w = [...T.Im.wohnungen.values()][0]; w.eigen = true; const h = [...T.Im.haeuser.values()][0]; h.eigen = true;
    T.AH.besitz.push({ id: 'pruef', modell: 'x' }); T.La.labore.set(w.id, { wohnung: w.id });
    const b = S.lies(T, {}); vergleich(b, 'mit Besitz');
    ok('ST2', b.besitz.bar_pf + b.besitz.konto_pf + b.besitz.versteck_pf + b.besitz.fach_pf < fremd.s, 'Bankgeld im Besitz gezählt');
    ok('ST2', b.besitz.schwarz_pf <= b.besitz.bar_pf + b.besitz.konto_pf + b.besitz.versteck_pf + b.besitz.fach_pf, 'davon schwarz > gezeigter Besitz: ' + J(b.besitz));
    ok('ST2', b.besitz.fach_pf === 50000, 'Fächer der Betriebe ' + b.besitz.fach_pf + ' Soll 500,00 DM');
    log('ST2 Besitz ' + J(b.besitz));
  });
  // ---------- ST3 Sammelsachen ----------
  versuch('ST3', () => {
    const T = welt().T;
    let b = S.lies(T, {});
    ok('ST3', b.sammlung && b.sammlung.tontraeger === 0 && b.sammlung.von === T.Fd.R.ton_nr, 'frisch: ' + J(b.sammlung) + ' von Soll ' + T.Fd.R.ton_nr);
    for (const n of [3, 7, 7, 12]) T.Fd.sammlung.add(n);
    b = S.lies(T, {});
    ok('ST3', b.sammlung.tontraeger === T.Fd.sammlung.size && b.sammlung.tontraeger === 3, 'Tonträger ≠ Sammlung des Kerns ' + T.Fd.sammlung.size + ': ' + b.sammlung.tontraeger);
    log('ST3 Sammlung ' + J(b.sammlung));
  });
  // ---------- ST4 Taten ----------
  versuch('ST4', () => {
    const N = welt(), T = N.T;
    ok('ST4', J(S.TATEN.map(x => x.id)) === J(IDS), 'Taten-Liste ≠ Bauzettel: ' + J(S.TATEN.map(x => x.id)));
    let b = S.lies(T, {});
    ok('ST4', b.taten && IDS.every(k => b.taten.find(x => x.id === k && x.n === 0)), 'frisch: alle Taten da und 0 (W-U3c-3): ' + J(b.taten).slice(0, 200));
    // echter Schuss der Figur: Zähler des Kerns steigt, die Seite zeigt ihn
    T.Sw.gib('pistole', 2); const r = N.A.tue('waffe_waehlen', null, 'pistole'); const s0 = T.Sw.z.schuesse;
    T.Sw.schiesse();
    b = S.lies(T, {});
    ok('ST4', T.Sw.z.schuesse === s0 + 1, 'Vorbereitung: Schuss zählt nicht im Kern ' + s0 + '→' + T.Sw.z.schuesse + ' (zweiter Prüfer, Befund 11)');
    ok('ST4', b.taten.find(x => x.id === 'schuesse').n === T.Sw.z.schuesse, 'Schüsse ≠ Kern ' + T.Sw.z.schuesse + ' (vorher ' + s0 + ', Wahl ' + J(r).slice(0, 60) + ')');
    // jeder Zähler einzeln, mit Basis: Tat = Basis + Zähler
    let i = 0; for (const k of IDS) { i++; SETZE[k](T, i); }
    const basis = {}; IDS.forEach((k, j) => { basis[k] = 100 * (j + 1); });
    b = S.lies(T, basis);
    for (const k of IDS) { const e = b.taten.find(x => x.id === k); ok('ST4', e && e.n === basis[k] + TATEN[k](T), k + ': ' + (e && e.n) + ' Soll ' + (basis[k] + TATEN[k](T))); }
    ok('ST4', b.tage === Math.floor(T.W.uhr.t / 86400) + 1, 'Tage ≠ Uhr: ' + b.tage);
    log('ST4 Taten ' + b.taten.map(x => x.id + '=' + x.n).join(' ') + ' · Tage ' + b.tage);
  });
  // ---------- ST5 Grundstock über Speichern/Laden ----------
  versuch('ST5', () => {
    const T1 = welt().T; let i = 0; for (const k of IDS) SETZE[k](T1, ++i * 2);
    const g1 = S.grundstock(T1, { autos: 5 });
    ok('ST5', IDS.every(k => g1[k] === TATEN[k](T1) + (k === 'autos' ? 5 : 0)), 'Grundstock ≠ Basis + Zähler: ' + J(g1));
    const roh = JSON.parse(JSON.stringify(g1));                      // wie in der Seite (JSON im Browser-Speicher)
    // frische Welt (Zähler 0): nach dem Laden zeigt die Seite genau den Grundstock
    const T2 = welt().T, b2 = S.basis_nach_laden(T2, roh), L2 = S.lies(T2, b2);
    ok('ST5', IDS.every(k => L2.taten.find(x => x.id === k).n === g1[k]), 'nach Laden ≠ gespeichert: ' + J(L2.taten.map(x => x.n)) + ' Soll ' + J(IDS.map(k => g1[k])));
    // weiter spielen: eine neue Tat zählt einmal dazu, nicht doppelt; erneut speichern → laden ergibt die Summe
    T2.AK.z.geklaut += 1; const L3 = S.lies(T2, b2);
    ok('ST5', L3.taten.find(x => x.id === 'autos').n === g1.autos + 1, 'neue Tat nach Laden: ' + L3.taten.find(x => x.id === 'autos').n + ' Soll ' + (g1.autos + 1));
    const g2 = S.grundstock(T2, b2), T3 = welt().T; SETZE.schuesse(T3, 4);   // Zähler vor dem Laden schon > 0 (Sp.lade rechnet einen Schritt)
    const b3 = S.basis_nach_laden(T3, JSON.parse(JSON.stringify(g2))), L4 = S.lies(T3, b3);
    ok('ST5', IDS.every(k => L4.taten.find(x => x.id === k).n === g2[k]), 'zweites Laden mit Zählern ≠ gespeichert: ' + J(L4.taten.map(x => x.n)) + ' Soll ' + J(IDS.map(k => g2[k])));
    // kaputte oder alte Seiten: keine Ausnahme, falsche Werte zählen 0, unbekannte Taten fallen weg (W-U3c-4)
    for (const kaputt of [null, undefined, 'x', 5, [], { autos: -3, schuesse: 2.5, fremd: 9, treffer: '7', lieder: 4 }]) {
      let b; try { b = S.basis_nach_laden(welt === null ? null : T3, kaputt); } catch (e) { ok('ST5', false, 'Ausnahme bei ' + J(kaputt)); continue; }
      ok('ST5', b && typeof b === 'object' && !('fremd' in b) && Object.values(b).every(v => Number.isInteger(v)), 'Basis aus ' + J(kaputt) + ': ' + J(b));
      const L = S.lies(T3, b); ok('ST5', L.taten.every(x => Number.isInteger(x.n) && x.n >= 0), 'Taten aus ' + J(kaputt) + ' nicht ganz ≥ 0: ' + J(L.taten.map(x => x.n)));
      if (kaputt && kaputt.lieder) ok('ST5', L.taten.find(x => x.id === 'lieder').n === 4 + TATEN.lieder(T3) && L.taten.find(x => x.id === 'autos').n === TATEN.autos(T3), 'gültige Werte neben kaputten: ' + J(b));
    }
    // ST5b echte Runde (zweiter Prüfer, Befund 8): Sp.speichere → seite_neu → JSON → lies_buch → frische Welt → Sp.lade → basis_nach_laden
    if (M3) {
      const A = welt().T; let j = 0; for (const k of IDS) SETZE[k](A, ++j * 3); A.Au.ruf += 9; A.Fd.sammlung.add(4); A.Fd.sammlung.add(11);
      const rs = A.Sp.speichere({ entwickler: true }); ok('ST5', rs && rs.ok, 'Sp.speichere: ' + J(rs && rs.grund));
      if (rs && rs.ok) {
        const g = S.grundstock(A, {}), buch = M3.lies_buch(JSON.stringify(M3.seite_neu(M3.neues_buch(), rs.stand, { stat: g }).buch));
        const B = welt().T, rl = B.Sp.lade(M3.voll(buch, 1)); ok('ST5', rl && rl.ok, 'Sp.lade: ' + J(rl && rl.grund));
        const L = S.lies(B, S.basis_nach_laden(B, buch.seiten[0].stat));
        ok('ST5', IDS.every(k => L.taten.find(x => x.id === k).n === g[k]), 'echte Runde: Taten ≠ gespeichert: ' + J(L.taten.map(x => x.n)) + ' Soll ' + J(IDS.map(k => g[k])));
        ok('ST5', L.ruf.ruf === A.Au.ruf && L.sammlung.tontraeger === 2, 'echte Runde: Ruf ' + L.ruf.ruf + ' Soll ' + A.Au.ruf + ', Tonträger ' + L.sammlung.tontraeger);
        log('ST5b echte Runde: gespeichert ' + J(g).slice(0, 120) + ' → geladen gleich; Ruf ' + L.ruf.ruf);
      }
    } else ok('ST5', false, 'Menü-Kern fehlt für die echte Runde');
    log('ST5 Grundstock ' + J(g1).slice(0, 160) + ' → nach Laden gleich; zweites Laden gleich');
  });
  // ---------- ST6 rein ----------
  versuch('ST6', () => {
    const N = welt(), T = N.T; for (let i = 0; i < 20; i++) T.W.schritt();
    const vor = T.W.pruefsumme(); for (let i = 0; i < 5; i++) { S.lies(T, { autos: 3 }); S.grundstock(T, {}); S.basis_nach_laden(T, { autos: 2 }); }
    ok('ST6', T.W.pruefsumme() === vor, 'lies/grundstock/basis_nach_laden ändern die Welt: ' + vor + ' → ' + T.W.pruefsumme());
    const src2 = fs.readFileSync(KERN, 'utf8');
    for (const v of ['Math.random', 'Date.now', 'new Date', 'performance.now', 'document.', 'window.document']) ok('ST6', !src2.includes(v), 'verboten im Kern: ' + v);
    log('ST6 Prüfsumme gleich ' + vor);
  });
}
// ---------- ST7 Menü-Eintrag „Fortschritt“ (Menü-Kern) ----------
versuch('ST7', () => {
  if (!M3 || !M3.Menue) return ok('ST7', false, 'Menü-Kern fehlt');
  const m = new M3.Menue({ zustand: 'pause' }), L = m.eintraege().map(x => x.id);
  ok('ST7', L.includes('fortschritt') && L.indexOf('fortschritt') === L.indexOf('laden') + 1, 'Pause: „Fortschritt“ nach „Laden“ fehlt: ' + J(L));
  const r = m.waehle('fortschritt'); ok('ST7', m.zustand === 'fortschritt' && r === null, 'Wahl öffnet die Seite nicht: ' + m.zustand + ' ' + J(r));
  ok('ST7', J(m.eintraege().map(x => x.id)) === J(['zurueck']), 'Seite: nur Zurück: ' + J(m.eintraege()));
  m.waehle('zurueck'); ok('ST7', m.zustand === 'pause', 'Zurück → Pause: ' + m.zustand);
  m.waehle('fortschritt'); const z = m.zurueck(); ok('ST7', m.zustand === 'pause' && z === null, 'Esc → Pause (nicht Spiel): ' + m.zustand + ' ' + J(z));
  const h = new M3.Menue({ zustand: 'haupt' }); ok('ST7', !h.eintraege().some(x => x.id === 'fortschritt'), 'Hauptmenü zeigt Fortschritt');
  // Seite trägt den Grundstock; das Buch bleibt gültig
  const b = M3.neues_buch(), st = { t: 100, ort: { x: 1, y: 2 } }, r2 = M3.seite_neu(b, st, { stat: { autos: 3 } });
  ok('ST7', r2.buch.seiten[0].stat && r2.buch.seiten[0].stat.autos === 3, 'Seite ohne Grundstock: ' + J(r2.buch.seiten[0]));
  const zur = M3.lies_buch(JSON.stringify(r2.buch)); ok('ST7', zur.seiten.length === 1 && zur.seiten[0].stat && zur.seiten[0].stat.autos === 3, 'Buch mit Grundstock nicht lesbar: ' + J(zur).slice(0, 160));
  log('ST7 Pause ' + J(L));
});

let gruen = 0;
for (const n of PRUEF) { const f = E[n] || []; if (!f.length) gruen++; log(n + ' ' + (f.length ? 'ROT – ' + f.slice(0, 6).join(' | ') : 'ok')); }
log('ROT: ' + PRUEF.filter(n => (E[n] || []).length).join(' '));
log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün');
if (process.env.STAT_BELEG) fs.writeFileSync(path.resolve(process.env.STAT_BELEG), beleg.join('\n') + '\n');
process.exit(gruen === PRUEF.length ? 0 : 1);
