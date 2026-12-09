// THE BLOCK – Prüfung des Basis-Kerns src/k3/basis.js (Strang M, Paket K1a Kesselhaus als Basis; Auftrag 2026-12-09-1619-k1; Bauzettel docs/plan/bauzettel-basis-mh.md Abschnitt 4).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/basis-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-basis.cjs   (BASIS_KERN=<datei> prüft eine verfälschte Fassung, test/k3-basis-mutationen.cjs;
// BASIS_AKT=<datei> eine verfälschte Aktionsschicht, BASIS_SP=<datei> einen verfälschten Spielstand-Kern)
// BA1 Ort · BA2 Anfang · BA3 Speichern · BA4 Schlafen · BA5 Kleiderschrank · BA6 Lager · BA7 Einstieg · BA8 Aktionsschicht · BA9 Zustand
// Das Soll kommt aus den Daten (D.innen, D.orte) und anderen Kernen (G, Q, Sw, K, Wa, Sp, Wi) oder steht hier (Bauzettel Abschnitt 5) – nie aus dem geprüften Kern (LM14).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.BASIS_KERN || path.join(ROOT, 'src/k3/basis.js');
const PRUEF = ['BA1', 'BA2', 'BA3', 'BA4', 'BA5', 'BA6', 'BA7', 'BA8', 'BA9'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); } };
const J = x => JSON.stringify(x);

// ---------- Soll (Bauzettel Abschnitt 5) ----------
const SOLL = { schlaf_s: 8 * 3600, speicher_s: 6 * 3600, nah_m: 1.5, ware_max: 200, einkauf_m: 8 };

let B = null;
try { delete require.cache[require.resolve(KERN)]; B = require(KERN); if (!B || !B.Basis) throw new Error('kein Basis-Kern im Modul'); }
catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + String(e.message).slice(0, 120)); B = null; }

// verfälschte Fassungen anderer Dateien (Gegenproben): vor dem Laden der Welt in den Cache legen
const ersetze = (orig, neu) => { if (!neu) return; const m = require.resolve(orig); delete require.cache[m]; require.cache[m] = { id: m, filename: m, loaded: true, exports: require(neu) }; };
ersetze(path.join(ROOT, 'src/k3/aktionen.js'), process.env.BASIS_AKT);
ersetze(path.join(ROOT, 'src/k3/spielstand.js'), process.env.BASIS_SP);

const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const AK3 = require(path.join(ROOT, 'src/k3/aktionen.js'));
// Welt mit Basis (wie gesamt_c.js MH-M K1 sie anhängt) und frischer Aktionsschicht
function welt(uhr = 11 * 3600) {
  const w = nodeWelt(html, uhr, 1), T = w.T;
  // K1b: über gesamt_c.js (MH-M K1b, Modul BA) – dieselbe Stelle wie die Seite (basis_schicht.js); prüft zugleich, dass gesamt_c.js die Basis als letztes System anhängt
  require(path.join(ROOT, 'src/k3/gesamt_c.js')).haenge_an({ BA: B }, w.D, T);
  if (!T.Ba || T.W.systeme[T.W.systeme.length - 1].name !== 'basis') throw new Error('gesamt_c.js hängt die Basis nicht als letztes System an');
  w.A = new AK3.Aktionen({ T, daten: w.D });
  return w;
}
const RAUM = D => D.innen.raeume.find(r => r.id === 'kesselhaus');
const START = D => D.orte.find(o => /\(Start\)/.test(o.n));
const mitte = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
const flaeche = (D, id) => RAUM(D).stellflaechen.find(s => s.id === id);
const ebene_y = (D, n) => RAUM(D).ebenen.find(e => e.n === n).y;
// Figur an einen Ort (Node: ohne Höhe; mit y: Höhe der Ebene)
const an = (T, x, y, h) => { T.W.spieler.x = x; T.W.spieler.y = y; if (h === undefined) delete T.W.spieler.h; else T.W.spieler.h = h; };
const an_flaeche = (w, id, h) => { const f = flaeche(w.D, id), m = mitte(f.p); an(w.T, m[0], m[1], h); return f; };
const bar = T => { const b = T.G.stand('sp:bar'); return b.s + b.w; };
function im_vieleck(P, x, y) { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }

if (B) {
  // ---------- BA1 Ort ----------
  versuch('BA1', () => {
    const w = welt(), T = w.T, R = RAUM(w.D), Tu = R.tueren.find(t => t.id === 'tuer_hof');
    an(T, Tu.aussen.x, Tu.aussen.z); ok('BA1', !T.Ba.drin(), 'vor der Tür (außen) gilt als drinnen');
    an(T, Tu.innen.x, Tu.innen.z); ok('BA1', T.Ba.drin(), 'hinter der Tür (innen) gilt nicht als drinnen');
    const S = START(w.D); an(T, S.x, S.z); ok('BA1', !T.Ba.drin(), 'Bahnhof gilt als drinnen');
    // jede Stellfläche: Mitte drinnen, richtiger Zweck in 1,5 m, nicht in 1,6 m
    for (const f of R.stellflaechen) {
      const m = mitte(f.p); ok('BA1', im_vieleck(R.umriss, m[0], m[1]), 'Daten: ' + f.id + ' außerhalb des Umrisses');
      const zweck = f.zweck === 'lager' ? 'lager' : f.id === 'wohnen_bett' ? 'bett' : f.id === 'wohnen_frei' ? 'schrank' : null; if (!zweck) continue;
      an(T, m[0] + SOLL.nah_m - 0.05, m[1]); const s = T.Ba.stelle(zweck);
      ok('BA1', s && (zweck === 'lager' ? /^lager_/.test(s.id) : s.id === f.id), zweck + ' in 1,45 m von ' + f.id + ' nicht gefunden: ' + J(s));
    }
    const fb = flaeche(w.D, 'wohnen_bett'), mb = mitte(fb.p);
    // 1,6 m vom Bett in einer Richtung, in der kein anderer Platz liegt: der Rand muss gelten
    an(T, mb[0], mb[1] + SOLL.nah_m + 0.1); const s2 = T.Ba.stelle('bett'); ok('BA1', !s2, 'Bett in 1,6 m noch erreichbar: ' + J(s2));
    // Ebene: Bett liegt auf der Empore – von der Halle (Höhe Ebene 0) aus nicht erreichbar, von der Empore aus ja; Lager umgekehrt
    an(T, mb[0], mb[1], ebene_y(w.D, 0)); ok('BA1', !T.Ba.stelle('bett'), 'Bett von der Halle (unten) erreichbar');
    an(T, mb[0], mb[1], ebene_y(w.D, 1)); ok('BA1', !!T.Ba.stelle('bett'), 'Bett auf der Empore nicht erreichbar');
    const ml = mitte(flaeche(w.D, 'lager_1').p);
    an(T, ml[0], ml[1], ebene_y(w.D, 1)); ok('BA1', !T.Ba.stelle('lager'), 'Lager von der Empore (oben) erreichbar');
    an(T, ml[0], ml[1], ebene_y(w.D, 0)); ok('BA1', !!T.Ba.stelle('lager'), 'Lager in der Halle nicht erreichbar');
    log('BA1 Ort: Tür außen/innen, Bahnhof, ' + R.stellflaechen.length + ' Stellflächen, Ebenen Bett/Lager geprüft');
  });

  // ---------- BA2 Anfang ----------
  versuch('BA2', () => {
    const w = welt(), T = w.T, S = START(w.D), R = RAUM(w.D);
    const g0 = T.G.pruefe ? J(T.G.pruefe()) : '';
    const r = T.Ba.neues_spiel(); ok('BA2', r && r.ok, 'neues_spiel abgelehnt: ' + J(r));
    const folge = [T.Ba.anfang]; for (let i = 0; i < 3; i++) { T.Ba.weiter(); folge.push(T.Ba.anfang); }
    ok('BA2', J(folge) === J(['knast', 'anwalt', 'schluessel', 'unterwegs']), 'Folge ' + J(folge));
    ok('BA2', Math.hypot(T.W.spieler.x - S.x, T.W.spieler.y - S.z) < 0.01, 'Figur nicht am Bahnhofsvorplatz: ' + J(T.W.spieler));
    ok('BA2', bar(T) === 0, 'Bargeld nach dem Anfang ' + bar(T) + ' statt 0');
    ok('BA2', J(T.G.pruefe ? T.G.pruefe() : '') === g0, 'Geld-Prüfung geändert: ' + J(T.G.pruefe()));
    const z = T.Ba.ziel(); const Tu = R.tueren.find(t => t.id === 'tuer_hof');
    ok('BA2', z && Math.hypot(z.x - Tu.aussen.x, z.y - Tu.aussen.z) < 2, 'Ziel ≠ Tür des Kesselhauses: ' + J(z));
    // weiter() aus „unterwegs“ springt nicht zum Ende; erst das Betreten
    T.Ba.weiter(); ok('BA2', T.Ba.anfang === 'unterwegs', 'weiter() beendet den Weg ohne Ankunft: ' + T.Ba.anfang);
    let ev = 0; T.W.ereignisse.hoere(e => { if (e.art === 'basis_angekommen') ev++; });
    an(T, Tu.aussen.x, Tu.aussen.z); T.W.laufe_echt(2); ok('BA2', T.Ba.anfang === 'unterwegs', 'vor der Tür schon angekommen');
    an(T, Tu.innen.x, Tu.innen.z); T.W.laufe_echt(2); ok('BA2', T.Ba.anfang === 'angekommen', 'drinnen nicht angekommen: ' + T.Ba.anfang);
    T.W.laufe_echt(2); ok('BA2', ev === 1, 'Ereignis basis_angekommen ' + ev + '×');
    ok('BA2', T.Ba.ziel() === null, 'Ziel bleibt nach der Ankunft: ' + J(T.Ba.ziel()));
    // ohne neues Spiel (Sprungpunkt, geladener Stand) kein Anfang, Geld unberührt
    const w2 = welt(), b2 = bar(w2.T); w2.T.W.laufe_echt(1);
    ok('BA2', w2.T.Ba.anfang === null && bar(w2.T) === b2, 'ohne neues Spiel: Anfang ' + w2.T.Ba.anfang + ', Bargeld ' + bar(w2.T));
    log('BA2 Anfang: ' + J(folge) + ' → angekommen; Bargeld 0; Ereignis ' + ev);
  });

  // ---------- BA3 Speichern ----------
  versuch('BA3', () => {
    const w = welt(), T = w.T;
    an_flaeche(w, 'wohnen_bett', ebene_y(w.D, 1)); const t0 = T.W.uhr.t;
    const r = T.Ba.speichern(); ok('BA3', r && r.ok && r.stand, 'Speichern am Bett abgelehnt: ' + J(r && r.grund));
    ok('BA3', T.W.uhr.t - t0 >= SOLL.speicher_s && T.W.uhr.t - t0 < SOLL.speicher_s + 5, 'Uhr nicht +6 h: ' + (T.W.uhr.t - t0));
    // Spielstand-Kern selbst: drinnen im Kesselhaus erlaubt (auch über das Menü), draußen ohne Wohnung nicht
    // K1b (zweiter Prüfer, Befund 6; W-K1-3): Speichern im Kesselhaus nur am Bett – auch über die Pause (Sp.kann)
    const w2 = welt(); an_flaeche(w2, 'lager_1'); const r2 = w2.T.Sp.kann({}); ok('BA3', !r2.ok && r2.grund === 'keine_wohnung', 'Sp.kann im Kesselhaus (Halle, nicht am Bett): ' + J(r2));
    an_flaeche(w2, 'wohnen_bett'); const r2b = w2.T.Sp.kann({}); ok('BA3', r2b.ok, 'Sp.kann am Bett: ' + J(r2b));
    const S = START(w2.D); an(w2.T, S.x, S.z); const r3 = w2.T.Sp.kann({}); ok('BA3', !r3.ok && r3.grund === 'keine_wohnung', 'Sp.kann am Bahnhof: ' + J(r3));
    // nicht am Bett: Handlung lehnt ab; gesucht: lehnt ab, Uhr bleibt
    const w3 = welt(); an_flaeche(w3, 'lager_1'); const t3 = w3.T.W.uhr.t; const r4 = w3.T.Ba.speichern();
    ok('BA3', !r4.ok && r4.grund === 'kein_bett' && w3.T.W.uhr.t === t3, 'Speichern am Lager: ' + J(r4));
    const w4 = welt(); an_flaeche(w4, 'wohnen_bett'); w4.T.P.fahndung.stufe = 2; const t4 = w4.T.W.uhr.t; const r5 = w4.T.Ba.speichern();
    ok('BA3', !r5.ok && w4.T.W.uhr.t === t4, 'Speichern gesucht: ' + J(r5));
    log('BA3 Speichern am Bett ok (+' + (T.W.uhr.t - t0) + ' s); Halle ' + r2.ok + ', Bahnhof ' + r3.grund + ', Lager ' + r4.grund + ', gesucht ' + r5.grund);
  });

  // ---------- BA4 Schlafen ----------
  versuch('BA4', () => {
    const w = welt(22 * 3600), T = w.T; an_flaeche(w, 'wohnen_bett', ebene_y(w.D, 1));
    const t0 = T.W.uhr.t, m0 = T.Wi.minute; const r = T.Ba.schlafen();
    ok('BA4', r && r.ok, 'Schlafen abgelehnt: ' + J(r));
    ok('BA4', T.W.uhr.t - t0 >= SOLL.schlaf_s && T.W.uhr.t - t0 < SOLL.schlaf_s + 5, 'Uhr nicht +8 h: ' + (T.W.uhr.t - t0));
    ok('BA4', T.Wi.minute >= Math.floor((t0 + SOLL.schlaf_s) / 60) - 1, 'Wirtschaft rechnet die Zeit nicht nach: Minute ' + T.Wi.minute + ' (vorher ' + m0 + ')');
    const w2 = welt(); an_flaeche(w2, 'wohnen_bett'); w2.T.P.fahndung.stufe = 1; const t2 = w2.T.W.uhr.t; const r2 = w2.T.Ba.schlafen();
    ok('BA4', !r2.ok && r2.grund === 'gesucht' && w2.T.W.uhr.t === t2, 'Schlafen gesucht: ' + J(r2));
    const w3 = welt(); an_flaeche(w3, 'lager_1'); const t3 = w3.T.W.uhr.t; const r3 = w3.T.Ba.schlafen();
    ok('BA4', !r3.ok && r3.grund === 'kein_bett' && w3.T.W.uhr.t === t3, 'Schlafen am Lager: ' + J(r3));
    const w4 = welt(); an_flaeche(w4, 'wohnen_bett'); w4.T.Q.gewahrsam = { bis: w4.T.W.uhr.t + 3600 }; const r4 = w4.T.Ba.schlafen();
    ok('BA4', !r4.ok && r4.grund === 'gewahrsam', 'Schlafen im Gewahrsam: ' + J(r4));
    log('BA4 Schlafen +' + (T.W.uhr.t - t0) + ' s, Wirtschaft Minute ' + T.Wi.minute + '; gesucht ' + r2.grund + ', Lager ' + r3.grund + ', Gewahrsam ' + r4.grund);
  });

  // ---------- BA5 Kleiderschrank ----------
  versuch('BA5', () => {
    const w = welt(), T = w.T, k0 = T.Q.kleidung;
    // Kleidung kaufen (wie im Laden: Kern Polizei II), dann zum Schrank
    const k1 = 'k' + (T.Q.n_kl + 1); T.Q.kleidung = k1; T.Q.eigene = k1; T.Q.n_kl++; T.W.laufe_echt(2);
    const liste = T.Ba.kleider(); ok('BA5', liste.includes(k0) && liste.includes(k1), 'Schrank kennt die getragene Kleidung nicht: ' + J(liste) + ' (' + k0 + ', ' + k1 + ')');
    an_flaeche(w, 'wohnen_frei', ebene_y(w.D, 1));
    const r = T.Ba.anziehen(k0); ok('BA5', r && r.ok && T.Q.kleidung === k0, 'anziehen ' + k0 + ': ' + J(r) + ' Q ' + T.Q.kleidung);
    const r2 = T.Ba.anziehen('k99'); ok('BA5', !r2.ok && T.Q.kleidung === k0, 'fremde Kleidung angezogen: ' + J(r2));
    an_flaeche(w, 'lager_1'); const r3 = T.Ba.anziehen(k1); ok('BA5', !r3.ok && r3.grund === 'kein_schrank' && T.Q.kleidung === k0, 'anziehen am Lager: ' + J(r3));
    log('BA5 Schrank ' + J(liste) + ', anziehen ' + k0 + ' ok, fremd ' + r2.grund + ', am Lager ' + r3.grund);
  });

  // ---------- BA6 Lager ----------
  versuch('BA6', () => {
    const w = welt(), T = w.T; T.Sw.gib('pistole', 2); T.Sw.waehle('pistole');
    const mun0 = J(T.Sw.munition('pistole'));
    an_flaeche(w, 'lager_3');
    const r = T.Ba.lege_waffe('pistole'); ok('BA6', r && r.ok, 'Waffe ins Lager: ' + J(r));
    ok('BA6', !T.Q.inventar.waffen.includes('pistole') && T.Ba.lager().waffen.includes('pistole'), 'Waffe nicht umgelagert: Figur ' + J(T.Q.inventar.waffen) + ' Lager ' + J(T.Ba.lager()));
    ok('BA6', T.Sw.hand() === null, 'Waffe nach dem Einlagern noch in der Hand: ' + T.Sw.hand());
    const r2 = T.Ba.lege_waffe('pistole'); ok('BA6', !r2.ok, 'Waffe doppelt eingelagert');
    // K1b (zweiter Prüfer, Befunde 1 und 7): Schritte zwischen Ein- und Auslagern (schuss.js räumt Munition nicht besessener Waffen); zweite Pistole nicht ins Lager
    T.W.schritt(); T.W.schritt();
    T.Sw.gib('pistole', 1); const r2b = T.Ba.lege_waffe('pistole'); ok('BA6', !r2b.ok && r2b.grund === 'schon_im_lager' && T.Q.inventar.waffen.includes('pistole'), 'zweite Pistole ins Lager: ' + J(r2b));
    const mun_neu = T.Sw.munition('pistole'); T.Q.inventar.waffen.splice(T.Q.inventar.waffen.indexOf('pistole'), 1); T.Sw.mun.delete('pistole'); T.W.schritt();
    an_flaeche(w, 'lager_6'); const r3 = T.Ba.hole_waffe('pistole');
    ok('BA6', r3 && r3.ok && T.Q.inventar.waffen.includes('pistole') && !T.Ba.lager().waffen.includes('pistole'), 'Waffe holen (anderer Lagerplatz): ' + J(r3));
    // die Waffe kommt in den Beutel, nicht von selbst in die Hand (Hand des Kerns schuss.js, nicht nur „besitzt“)
    ok('BA6', T.Sw.hand() === null && T.Sw.waffe !== 'pistole', 'geholte Waffe sofort wieder in der Hand: ' + T.Sw.hand() + ' / ' + T.Sw.waffe);
    ok('BA6', J(T.Sw.munition('pistole')) === mun0, 'Munition ' + J(T.Sw.munition('pistole')) + ' statt ' + mun0);
    // Ware: Tasche des Ware-Kerns
    const so = Object.keys(T.Wa.tasche)[0]; T.Wa.tasche[so] = 10;
    const r4 = T.Ba.lege_ware(so, 7); ok('BA6', r4.ok && T.Wa.tasche[so] === 3 && T.Ba.lager().ware[so] === 7, 'Ware einlagern: ' + J(r4) + ' Tasche ' + T.Wa.tasche[so] + ' Lager ' + J(T.Ba.lager().ware));
    const r5 = T.Ba.lege_ware(so, 4); ok('BA6', !r5.ok && T.Wa.tasche[so] === 3, 'mehr Ware eingelagert als in der Tasche: ' + J(r5));
    T.Wa.tasche[so] = T.Wa.R.tasche_max - 2; const r6 = T.Ba.hole_ware(so, 5);
    ok('BA6', !r6.ok && T.Wa.in_tasche() <= T.Wa.R.tasche_max && T.Ba.lager().ware[so] === 7, 'Ware über die Taschengrenze geholt: ' + J(r6) + ' Tasche ' + T.Wa.in_tasche());
    T.Wa.tasche[so] = 0; const r7 = T.Ba.hole_ware(so, 7); ok('BA6', r7.ok && T.Wa.tasche[so] === 7 && !(T.Ba.lager().ware[so] > 0), 'Ware holen: ' + J(r7));
    // außerhalb des Lagers (Bett) nichts
    an_flaeche(w, 'wohnen_bett'); const r8 = T.Ba.lege_waffe('pistole'); ok('BA6', !r8.ok && r8.grund === 'kein_lager', 'Lager am Bett: ' + J(r8));
    ok('BA6', !T.Ba.lege_ware('gibtsnicht', 1).ok, 'unbekannte Sorte eingelagert');
    // Grenze Ware im Lager
    an_flaeche(w, 'lager_1'); T.Wa.tasche[so] = 0; T.Ba.zustand_schreibe(Object.assign(T.Ba.zustand_lies(), { lager: { waffen: [], ware: { [so]: SOLL.ware_max } } }));
    T.Wa.tasche[so] = 1; const r9 = T.Ba.lege_ware(so, 1); ok('BA6', !r9.ok && r9.grund === 'lager_voll', 'Lager über ' + SOLL.ware_max + ': ' + J(r9));
    log('BA6 Lager: Waffe hin/zurück (Munition ' + mun0 + '), Ware ' + so + ' 7 hin/zurück, Grenzen Tasche und Lager');
  });

  // ---------- BA7 Einstieg ----------
  versuch('BA7', () => {
    const w = welt(), T = w.T, R = RAUM(w.D), Tu = R.tueren.find(t => t.id === 'tuer_hof');
    T.Ba.neues_spiel(); for (let i = 0; i < 3; i++) T.Ba.weiter();
    const h0 = T.Ba.hinweis(); ok('BA7', h0 && h0.id === 'kesselhaus', 'erster Hinweis ' + J(h0));
    // Geld vor der Ankunft zählt nicht
    T.G.schoepfe('sp:bar', 500, 's', 'entwickler'); T.W.laufe_echt(2); ok('BA7', T.Ba.hinweis().id === 'kesselhaus', 'Einstieg sprang vor der Ankunft weiter: ' + J(T.Ba.hinweis()));
    an(T, Tu.innen.x, Tu.innen.z); T.W.laufe_echt(2);
    ok('BA7', T.Ba.hinweis().id === 'geld', 'nach der Ankunft nicht „geld“: ' + J(T.Ba.hinweis()));
    T.G.schoepfe('sp:bar', 500, 's', 'entwickler'); T.W.laufe_echt(2); ok('BA7', T.Ba.hinweis().id === 'einkauf', 'nach erstem Geld nicht „einkauf“: ' + J(T.Ba.hinweis()));
    // Bargeld sinkt fern jedes Ladens (Bahnhof): kein Einkauf
    const S = START(w.D); an(T, S.x, S.z); T.G.vernichte('sp:bar', 100, 'entwickler'); T.W.laufe_echt(2);
    ok('BA7', T.Ba.hinweis().id === 'einkauf', 'Geld weg am Bahnhof zählt als Einkauf: ' + J(T.Ba.hinweis()));
    // Kauf am Kiosk über die Aktionsschicht
    const ki = w.D.k3w.laeden.find(l => l.art === 'kiosk'); const t = ki.tuer || [ki.x, ki.y]; an(T, t[0], t[1]);
    const bb = bar(T); T.G.bezahle('kasse:' + ki.id, 150, { grund: 'kauf' }); T.W.laufe_echt(2);
    ok('BA7', bar(T) < bb && T.Ba.hinweis().id === 'auto', 'nach Kauf am Kiosk nicht „auto“: ' + J(T.Ba.hinweis()) + ' bar ' + bb + '→' + bar(T));
    T.auto = { id: 'x', farbe: 0 }; T.W.laufe_echt(2); ok('BA7', T.Ba.hinweis() === null, 'nach dem ersten Auto noch ein Hinweis: ' + J(T.Ba.hinweis()));
    ok('BA7', J(T.Ba.einstieg_erledigt()) === J(['kesselhaus', 'geld', 'einkauf', 'auto']), 'erledigt ' + J(T.Ba.einstieg_erledigt()));
    // ohne neues Spiel kein Einstieg
    const w2 = welt(); w2.T.W.laufe_echt(1); ok('BA7', w2.T.Ba.hinweis() === null, 'Hinweis ohne neues Spiel: ' + J(w2.T.Ba.hinweis()));
    log('BA7 Einstieg kesselhaus → geld → einkauf (Kiosk ' + ki.id + ') → auto → fertig');
  });

  // ---------- BA8 Aktionsschicht ----------
  versuch('BA8', () => {
    const w = welt(), T = w.T, A = w.A;
    const ids = (ang) => ang.map(a => a.h);
    an_flaeche(w, 'wohnen_bett', ebene_y(w.D, 1)); let a = ids(A.angebote());
    ok('BA8', a.includes('kh_schlafen') && a.includes('kh_speichern'), 'am Bett fehlt Schlafen/Speichern: ' + J(a));
    ok('BA8', !a.includes('kh_waffe_ablegen'), 'Lager am Bett angeboten');
    an_flaeche(w, 'wohnen_frei', ebene_y(w.D, 1)); a = ids(A.angebote()); ok('BA8', a.includes('kh_anziehen'), 'am Schrank fehlt Kleidung wechseln: ' + J(a));
    an_flaeche(w, 'lager_2', ebene_y(w.D, 0)); a = ids(A.angebote());
    for (const h of ['kh_waffe_ablegen', 'kh_waffe_holen', 'kh_ware_ablegen', 'kh_ware_holen']) ok('BA8', a.includes(h), 'am Lager fehlt ' + h + ': ' + J(a));
    ok('BA8', !a.includes('kh_schlafen'), 'Schlafen am Lager angeboten');
    const S = START(w.D); an(T, S.x, S.z); a = ids(A.angebote()); ok('BA8', !a.some(x => /^kh_/.test(x)), 'Kesselhaus-Handlung am Bahnhof: ' + J(a));
    // ausführen über die Schicht = Kern
    an_flaeche(w, 'wohnen_bett', ebene_y(w.D, 1)); const t0 = T.W.uhr.t; const r = A.tue('kh_schlafen');
    ok('BA8', r && r.ok && T.W.uhr.t - t0 >= SOLL.schlaf_s, 'A.tue kh_schlafen: ' + J(r) + ' Δt ' + (T.W.uhr.t - t0));
    // jede Kesselhaus-Handlung über die Schicht ausgeführt = Wirkung im Kern (A2 der Aktionsprüfung für die Zeilen K1)
    { const k0 = T.Q.kleidung, k1 = 'k' + (T.Q.n_kl + 1); T.Q.kleidung = k1; T.Q.eigene = k1; T.Q.n_kl++; T.Ba.kleider();
      an_flaeche(w, 'wohnen_frei', ebene_y(w.D, 1)); const ra = A.tue('kh_anziehen', null, k0); ok('BA8', ra.ok && T.Q.kleidung === k0, 'A.tue kh_anziehen: ' + J(ra) + ' ' + T.Q.kleidung); }
    an_flaeche(w, 'wohnen_bett', ebene_y(w.D, 1)); { const t1 = T.W.uhr.t, rs = A.tue('kh_speichern'); ok('BA8', rs.ok && T.W.uhr.t - t1 >= SOLL.speicher_s, 'A.tue kh_speichern: ' + J(rs)); }
    an_flaeche(w, 'lager_4', ebene_y(w.D, 0)); T.Sw.gib('pistole', 1);
    { const r1 = A.tue('kh_waffe_ablegen', null, 'pistole'); ok('BA8', r1.ok && !T.Q.inventar.waffen.includes('pistole'), 'A.tue kh_waffe_ablegen: ' + J(r1));
      const r2 = A.tue('kh_waffe_holen', null, 'pistole'); ok('BA8', r2.ok && T.Q.inventar.waffen.includes('pistole'), 'A.tue kh_waffe_holen: ' + J(r2));
      const so = Object.keys(T.Wa.tasche)[0]; T.Wa.tasche[so] = 3;
      const r3 = A.tue('kh_ware_ablegen', null, { sorte: so, n: 2 }); ok('BA8', r3.ok && T.Wa.tasche[so] === 1, 'A.tue kh_ware_ablegen: ' + J(r3));
      const r4 = A.tue('kh_ware_holen', null, { sorte: so, n: 2 }); ok('BA8', r4.ok && T.Wa.tasche[so] === 3, 'A.tue kh_ware_holen: ' + J(r4)); }
    const L = A.handlungen.find(x => x.id === 'kh_schlafen'); ok('BA8', L && L.kern === 'basis.js' && /K1/.test(L.quelle || '') , 'Zeile kh_schlafen ohne Kern/Quelle: ' + J(L && { kern: L.kern, quelle: L.quelle }));
    log('BA8 Aktionsschicht: Bett, Schrank, Lager, Bahnhof geprüft; A.tue kh_schlafen ok');
  });

  // ---------- BA9 Zustand ----------
  versuch('BA9', () => {
    const w = welt(), T = w.T; T.Ba.neues_spiel(); T.Ba.weiter(); T.Ba.weiter(); T.Ba.weiter();
    T.Sw.gib('pistole', 1); an_flaeche(w, 'lager_1'); T.Ba.lege_waffe('pistole');
    const so = Object.keys(T.Wa.tasche)[0]; T.Wa.tasche[so] = 4; T.Ba.lege_ware(so, 4); T.W.laufe_echt(1);
    const z = T.Ba.zustand_lies(), s = J(z), Z = JSON.parse(s);
    const w2 = welt(); const r = w2.T.Ba.zustand_schreibe(Z); ok('BA9', r && r.ok, 'Zustand schreiben abgelehnt: ' + J(r));
    ok('BA9', J(w2.T.Ba.zustand_lies()) === s, 'Zustand nach Schreiben/Lesen anders: ' + J(w2.T.Ba.zustand_lies()) + ' Soll ' + s);
    ok('BA9', w2.T.Ba.lager().waffen.includes('pistole') && w2.T.Ba.lager().ware[so] === 4 && w2.T.Ba.anfang === 'angekommen' && Z.anfang === 'angekommen', 'Inhalt nach dem Schreiben falsch: ' + J(w2.T.Ba.lager()) + ' ' + w2.T.Ba.anfang);
    // kaputte Stände: nichts geändert
    const vorher = J(w2.T.Ba.zustand_lies());
    for (const k of [null, 5, { anfang: 'mond' }, Object.assign({}, Z, { lager: { waffen: ['laserschwert'], ware: {} } }), Object.assign({}, Z, { lager: { waffen: [], ware: { [so]: -1 } } }), Object.assign({}, Z, { kleider: [3] })]) {
      let rr = null; try { rr = w2.T.Ba.zustand_schreibe(k); } catch (e) { rr = { wirft: String(e).slice(0, 80) }; }
      ok('BA9', rr && rr.ok === false && J(w2.T.Ba.zustand_lies()) === vorher, 'kaputter Stand ' + J(k).slice(0, 80) + ' → ' + J(rr));
    }
    // Prüfsumme: der übertragbare Teil von zustand() (ohne Zähler der Handlungen) gleich
    ok('BA9', J(T.Ba.zustand().slice(0, 6)) === J(w2.T.Ba.zustand().slice(0, 6)), 'zustand() verschieden: ' + J(T.Ba.zustand()) + ' / ' + J(w2.T.Ba.zustand()));
    ok('BA9', J(T.Ba.pruefe()) === J(w2.T.Ba.pruefe()) && Object.values(T.Ba.pruefe()).every(v => v === 0), 'pruefe(): ' + J(T.Ba.pruefe()));
    log('BA9 Zustand ' + s.length + ' Zeichen hin und zurück gleich; 6 kaputte Stände abgelehnt');
  });
}

// ---------- Ergebnis ----------
let n = 0; for (const p of PRUEF) { const f = (E[p] || []); if (B && f.length === 0 && E[p]) n++; console.log((f.length || !E[p] ? '✗ ' : '✓ ') + p + (f.length ? ': ' + f.slice(0, 4).join(' | ') : !E[p] ? ': nicht geprüft' : '')); }
console.log('ROT: ' + PRUEF.filter(p => !(E[p] && E[p].length === 0)).join(' '));
const zeile = 'ERGEBNIS: ' + n + ' von ' + PRUEF.length + ' Prüfungen grün';
console.log(zeile); beleg.push(zeile);
if (process.env.BASIS_BELEG) fs.writeFileSync(process.env.BASIS_BELEG, beleg.join('\n') + '\n' + PRUEF.map(p => p + ': ' + ((E[p] || ['nicht geprüft']).length ? (E[p] || ['nicht geprüft']).slice(0, 3).join(' | ') : 'ok')).join('\n') + '\n');
process.exitCode = n === PRUEF.length ? 0 : 1;
