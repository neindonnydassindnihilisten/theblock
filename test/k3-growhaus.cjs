// THE BLOCK – Prüfung des Growhaus-Kerns src/k3/growhaus.js (Strang M, Paket K2a; Auftrag 2026-12-09-2018-k2; Bauzettel docs/plan/bauzettel-growhaus-mh.md Abschnitt 4).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/growhaus-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-growhaus.cjs   (GH_NUR=GH4 nur eine Prüfung; GH_KERN=<datei> prüft eine verfälschte Fassung, test/k3-growhaus-mutationen.cjs; GH_AKT=<datei> eine verfälschte Aktionsschicht)
// (GH10 seit dem zweiten Prüfer K2a: Ränder der Regeln)
// GH1 Ort · GH2 Einkauf · GH3 Säen und gießen · GH4 Wachsen (nur feucht, Musik) · GH5 Welken · GH6 Samen bis Verkauf über die Aktionsschicht · GH7 Zeitsprung · GH8 Schoki · GH9 Zustand
// Das Soll kommt aus den Daten (D.innen, D.k3w), anderen Kernen (G, Wi, Wa, Ba, Fd, Ra) oder steht hier (Bauzettel Abschnitt 5) – nie aus dem geprüften Kern (LM14, LM28).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.GH_KERN || path.join(ROOT, 'src/k3/growhaus.js');
const PRUEF = ['GH1', 'GH2', 'GH3', 'GH4', 'GH5', 'GH6', 'GH7', 'GH8', 'GH9', 'GH10'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const NUR = process.env.GH_NUR ? process.env.GH_NUR.split(',') : null;   // Gegenproben: nur die genannte Prüfung laufen lassen (die übrigen gelten dort als „nicht geprüft“)
const versuch = (n, f) => { if (NUR && !NUR.includes(n)) return; try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 300)); } };
const J = x => JSON.stringify(x);
const H = 3600, TAG = 86400;

// ---------- Soll (Bauzettel Abschnitt 5) ----------
const SOLL = {
  topf_pf: 1500, presse_pf: 4500, wasser_pf: 100, samen_pf: 500, platte_pf: 12000, wasser_max: 12,
  je_platz: 4, plaetze: 6, start_toepfe: 2, feucht_h: 12, welk_h: 24, musik: 1.25,
  sorten: { s1: { h: 48, n: 4 }, s2: { h: 72, n: 6 }, s3: { h: 96, n: 9 } }, ware: 'w2', schoki: 'w3', schoki_aus: 2, schoki_ein: 3, laden_m: 8,
  wasser_arten: ['getraenkemarkt', 'getraenke', 'supermarkt', 'kaufhalle', 'discounter', 'spaeti']
};

let GH = null;
try { delete require.cache[require.resolve(KERN)]; GH = require(KERN); if (!GH || !GH.Growhaus) throw new Error('kein Growhaus-Kern im Modul'); }
catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + String(e.message).slice(0, 120)); GH = null; }
const ersetze = (orig, neu) => { if (!neu) return; const m = require.resolve(orig); delete require.cache[m]; require.cache[m] = { id: m, filename: m, loaded: true, exports: require(neu) }; };
ersetze(path.join(ROOT, 'src/k3/aktionen.js'), process.env.GH_AKT);

const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const AK3 = require(path.join(ROOT, 'src/k3/aktionen.js'));
const BA = require(path.join(ROOT, 'src/k3/basis.js'));
function welt(uhr = 11 * H) {
  const w = nodeWelt(html, uhr, 1), T = w.T;
  // über gesamt_c.js (MH-M K2, Modul GH nach BA) – dieselbe Stelle wie die Seite; prüft zugleich die Reihenfolge
  require(path.join(ROOT, 'src/k3/gesamt_c.js')).haenge_an({ BA, GH }, w.D, T);
  const n = T.W.systeme.map(s => s.name);
  if (!T.Gh || n[n.length - 1] !== 'growhaus' || n[n.length - 2] !== 'basis') throw new Error('gesamt_c.js hängt das Growhaus nicht nach der Basis als letztes System an: ' + n.slice(-3).join(','));
  w.A = new AK3.Aktionen({ T, daten: w.D });
  return w;
}
const RAUM = D => D.innen.raeume.find(r => r.id === 'kesselhaus');
const mitte = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
const flaeche = (D, id) => RAUM(D).stellflaechen.find(s => s.id === id);
const ebene_y = (D, n) => RAUM(D).ebenen.find(e => e.n === n).y;
const an = (T, x, y, h) => { T.W.spieler.x = x; T.W.spieler.y = y; if (h === undefined) delete T.W.spieler.h; else T.W.spieler.h = h; };
const an_platz = (w, id, h) => { const m = mitte(flaeche(w.D, id).p); an(w.T, m[0], m[1], h); };
const bar = T => { const b = T.G.stand('sp:bar'); return b.s + b.w; };
const kasse = (T, id) => { const k = T.G.stand('kasse:' + id); return k ? k.s + k.w : 0; };
const alles_geld = T => { let n = 0; for (const t of T.G.toepfe()) n += t.s + t.w; return n; };
const gib = (T, pf) => T.G.schoepfe('sp:bar', pf, 's', 'entwickler');
const laeden = (w, arten) => w.D.k3w.laeden.filter(l => arten.includes(l.art));
const offen = (T, L) => { const t = T.W.uhr.t, tag = Math.floor(t / TAG); return T.Wi.offen(T.Wi.laeden.get(L.id), tag, (t - tag * TAG) / 60); };
const vor = (T, h) => { T.W.uhr.t += h * H; T.W.schritt(); };
// Uhr in Stundenschritten vor, bis der Laden offen ist (vor dem Pflanzen benutzen)
const bis_offen = (T, L) => { for (let i = 0; i < 24 * 8 && !offen(T, L); i++) vor(T, 1); return offen(T, L); };
const an_laden = (T, L) => an(T, L.tuer ? L.tuer[0] : L.x, L.tuer ? L.tuer[1] : L.y);
const hehler = w => { const A = ['pfandhaus', 'spielhalle', 'wettbuero', 'hafenkneipe']; return laeden(w, A); };
// offenen Laden einer Art suchen (Uhr läuft vor, bis einer offen ist)
function offener(w, liste) { for (let i = 0; i < 24 * 8; i++) { const L = liste.find(l => offen(w.T, l)); if (L) return L; vor(w.T, 1); } return null; }
const tasche = (T, s) => T.Wa.tasche[s] || 0;
// Einkauf für die Pflanz-Prüfungen: Samen und Wasser direkt am Kern (GH2 prüft den Einkauf selbst)
function vorrat(w, samen, wasser) {
  const T = w.T; gib(T, 100000);
  const Hh = offener(w, hehler(w)); an_laden(T, Hh); for (const [s, n] of Object.entries(samen)) { const r = T.Gh.kaufe_samen(Hh.id, s, n); if (!r.ok) throw new Error('Samen: ' + J(r)); }
  if (wasser) { const L = offener(w, laeden(w, SOLL.wasser_arten)); an_laden(T, L); const r = T.Gh.kaufe_wasser(L.id, wasser); if (!r.ok) throw new Error('Wasser: ' + J(r)); }
}
const topf_am = (T, platz) => T.Gh.toepfe().filter(t => t.platz === platz);

if (GH) {
  // ---------- GH1 Ort ----------
  versuch('GH1', () => {
    const w = welt(), T = w.T, R = RAUM(w.D), lager = R.stellflaechen.filter(s => s.zweck === 'lager').map(s => s.id);
    ok('GH1', lager.length === SOLL.plaetze, 'Daten: ' + lager.length + ' Lagerplätze');
    const alle = T.Gh.toepfe(); ok('GH1', alle.length === SOLL.start_toepfe, 'Anfangstöpfe ' + alle.length);
    ok('GH1', alle.every(t => t.platz === lager[0] && !t.sorte), 'Anfangstöpfe nicht leer am ersten Lagerplatz: ' + J(alle));
    ok('GH1', new Set(alle.map(t => t.id)).size === alle.length, 'Kennungen doppelt');
    vorrat(w, { s1: 2 }, 4);
    // nicht im Kesselhaus: Bahnhof
    const S = w.D.orte.find(o => /\(Start\)/.test(o.n)); an(T, S.x, S.z); const a = T.Gh.saee('s1'); ok('GH1', !a.ok && a.grund === 'kein_platz', 'am Bahnhof gesät: ' + J(a));
    // von der Empore (Höhe Ebene 1) über dem Lagerplatz: nein; in der Halle: ja (Ort und Ebene aus basis.js)
    an_platz(w, lager[0], ebene_y(w.D, 1)); const b = T.Gh.saee('s1'); ok('GH1', !b.ok && b.grund === 'kein_platz', 'von der Empore gesät: ' + J(b));
    ok('GH1', !!T.Ba.stelle('lager') === false, 'Basis findet Lager von der Empore');
    an_platz(w, lager[0], ebene_y(w.D, 0)); const c = T.Gh.saee('s1'); ok('GH1', c.ok, 'in der Halle nicht gesät: ' + J(c));
    // an einem Platz ohne Topf: kein Topf
    an_platz(w, lager[3]); const d = T.Gh.saee('s1'); ok('GH1', !d.ok && d.grund === 'kein_topf', 'Platz ohne Topf: ' + J(d));
    log('GH1 Ort: ' + lager.length + ' Lagerplätze, Anfangstöpfe, Bahnhof/Empore/Halle, Platz ohne Topf');
  });

  // ---------- GH2 Einkauf ----------
  versuch('GH2', () => {
    const w = welt(), T = w.T;
    const B = laeden(w, ['baumarkt'])[0]; ok('GH2', !!B, 'kein Baumarkt in den Daten');
    // ohne Geld: nichts geändert
    bis_offen(T, B); an_laden(T, B); T.G.vernichte('sp:bar', bar(T), 'entwickler');
    const n0 = T.Gh.toepfe().length, a = T.Gh.kaufe_topf(B.id); ok('GH2', !a.ok && a.grund === 'kein_geld' && T.Gh.toepfe().length === n0, 'ohne Geld: ' + J(a));
    gib(T, 100000);
    // Topf: Kasse des Baumarkts + Preis, Bargeld − Preis, ein Topf mehr am ersten Platz mit Raum
    const b0 = bar(T), k0 = kasse(T, B.id), g0 = alles_geld(T), r = T.Gh.kaufe_topf(B.id);
    ok('GH2', r.ok && bar(T) === b0 - SOLL.topf_pf && kasse(T, B.id) === k0 + SOLL.topf_pf && alles_geld(T) === g0, 'Topf: ' + J(r) + ' bar ' + (b0 - bar(T)) + ' kasse ' + (kasse(T, B.id) - k0));
    ok('GH2', T.Gh.toepfe().length === n0 + 1, 'kein Topf dazu');
    // bis 24 Töpfe, dann voll (nichts bezahlt)
    let n = T.Gh.toepfe().length; while (n < SOLL.je_platz * SOLL.plaetze) { const q = T.Gh.kaufe_topf(B.id); if (!q.ok) break; n++; }
    const p = {}; for (const t of T.Gh.toepfe()) p[t.platz] = (p[t.platz] || 0) + 1;
    ok('GH2', n === 24 && Object.keys(p).length === SOLL.plaetze && Object.values(p).every(v => v === SOLL.je_platz), 'Töpfe verteilt: ' + J(p));
    const b1 = bar(T), v = T.Gh.kaufe_topf(B.id); ok('GH2', !v.ok && v.grund === 'voll' && bar(T) === b1, 'Topf 25: ' + J(v));
    // Presse: einmal
    const b2 = bar(T), pr = T.Gh.kaufe_presse(B.id); ok('GH2', pr.ok && b2 - bar(T) === SOLL.presse_pf, 'Presse: ' + J(pr));
    const pr2 = T.Gh.kaufe_presse(B.id); ok('GH2', !pr2.ok && pr2.grund === 'hat_schon', 'Presse zweimal: ' + J(pr2));
    // falscher Laden: Topf am Kiosk
    const Ki = laeden(w, ['kiosk'])[0]; an_laden(T, Ki); const f = T.Gh.kaufe_topf(Ki.id); ok('GH2', !f.ok && f.grund === 'falscher_laden', 'Topf am Kiosk: ' + J(f));
    // zu weit: 8,5 m vor dem Baumarkt
    an(T, (B.tuer ? B.tuer[0] : B.x) + SOLL.laden_m + 0.5, B.tuer ? B.tuer[1] : B.y); const zw = T.Gh.kaufe_presse(B.id); ok('GH2', !zw.ok && zw.grund === 'zu_weit', '8,5 m: ' + J(zw));
    an(T, (B.tuer ? B.tuer[0] : B.x) + SOLL.laden_m - 0.5, B.tuer ? B.tuer[1] : B.y); const nz = T.Gh.kaufe_topf(B.id); ok('GH2', nz.grund !== 'zu_weit', '7,5 m zu weit: ' + J(nz));
    // geschlossen: Uhr vor, bis zu
    for (let i = 0; i < 48 && offen(T, B); i++) vor(T, 1); an_laden(T, B); const z = T.Gh.kaufe_presse(B.id); ok('GH2', !offen(T, B) && !z.ok && z.grund === 'zu', 'geschlossen: ' + J(z));
    // Wasser: Kasse des Ladens, höchstens 12 dabei
    const L = offener(w, laeden(w, SOLL.wasser_arten)); an_laden(T, L); const bw = bar(T), kw = kasse(T, L.id), wa = T.Gh.kaufe_wasser(L.id, 5);
    ok('GH2', wa.ok && bw - bar(T) === 5 * SOLL.wasser_pf && kasse(T, L.id) - kw === 5 * SOLL.wasser_pf, 'Wasser 5: ' + J(wa));
    const w8 = T.Gh.kaufe_wasser(L.id, 8); ok('GH2', !w8.ok && w8.grund === 'zu_viel', 'Wasser über 12: ' + J(w8));
    const w7 = T.Gh.kaufe_wasser(L.id, 7); ok('GH2', w7.ok, 'Wasser bis 12: ' + J(w7));
    // Samen beim Hehler: Geld verlässt die Stadt (Summe aller Töpfe sinkt um den Preis)
    const Hh = offener(w, hehler(w)); an_laden(T, Hh); const gs = alles_geld(T), bs = bar(T), sa = T.Gh.kaufe_samen(Hh.id, 's2', 3);
    ok('GH2', sa.ok && bs - bar(T) === 3 * SOLL.samen_pf && gs - alles_geld(T) === 3 * SOLL.samen_pf, 'Samen: ' + J(sa) + ' Summe −' + (gs - alles_geld(T)));
    const su = T.Gh.kaufe_samen(Hh.id, 's9', 1); ok('GH2', !su.ok && su.grund === 'unbekannt', 'Sorte s9: ' + J(su));
    // Plattenspieler im Elektroladen
    const El = offener(w, laeden(w, ['elektro'])); an_laden(T, El); const bp = bar(T), pl = T.Gh.kaufe_plattenspieler(El.id); ok('GH2', pl.ok && bp - bar(T) === SOLL.platte_pf, 'Plattenspieler: ' + J(pl));
    const G = T.G.pruefe ? T.G.pruefe() : {}; ok('GH2', Object.values(G).every(v => !v), 'Geld-Prüfung: ' + J(G));
    log('GH2 Einkauf: Topf (Kasse ' + B.id + '), 24 Töpfe, Presse, Kiosk, 8,5/7,5 m, zu, Wasser 5+7 (' + L.art + '), Samen beim Hehler ' + Hh.art + ' (auswärts), Plattenspieler');
  });

  // ---------- GH3 Säen und gießen ----------
  versuch('GH3', () => {
    const w = welt(), T = w.T; vorrat(w, { s1: 1, s2: 1 }, 1); const P = topf_am(T, 'lager_1')[0].platz;
    // ein dritter Topf am selben Platz: der dritte Saatversuch scheitert dann nur an den Samen (Gegenprobe „Samen nicht verbraucht“)
    const B = laeden(w, ['baumarkt'])[0]; bis_offen(T, B); an_laden(T, B); if (!T.Gh.kaufe_topf(B.id).ok) throw new Error('Topf'); ok('GH3', topf_am(T, P).length === 3, 'dritter Topf nicht am ersten Platz');
    an_platz(w, P);
    const g0 = T.Gh.giesse(); ok('GH3', !g0.ok && g0.grund === 'nichts_gesaet', 'gießen ohne Pflanze: ' + J(g0));
    const s3 = T.Gh.saee('s3'); ok('GH3', !s3.ok && s3.grund === 'keine_samen', 'ohne Samen gesät: ' + J(s3));
    const a = T.Gh.saee('s1'), b = T.Gh.saee('s2'), c = T.Gh.saee('s1');
    ok('GH3', a.ok && b.ok && !c.ok && c.grund === 'keine_samen', 'säen: ' + J([a, b, c]));
    ok('GH3', topf_am(T, P).filter(t => t.sorte).length === 2, 'nicht zwei Töpfe bepflanzt');
    // zwei Pflanzen, eine Flasche: nichts gegossen
    const g1 = T.Gh.giesse(); ok('GH3', !g1.ok && g1.grund === 'kein_wasser', 'mit 1 Flasche 2 Töpfe: ' + J(g1));
    const L = offener(w, laeden(w, SOLL.wasser_arten)); an_laden(T, L); T.Gh.kaufe_wasser(L.id, 1); an_platz(w, P);
    const g2 = T.Gh.giesse(); ok('GH3', g2.ok && g2.n === 2, 'gießen 2 (der leere dritte Topf zählt nicht): ' + J(g2));
    const g3 = T.Gh.giesse(); ok('GH3', !g3.ok && g3.grund === 'kein_wasser', 'Flaschen nicht verbraucht: ' + J(g3));
    log('GH3 Säen und gießen: ohne Samen, 2 Töpfe am Platz, Flaschen je Topf');
  });

  // ---------- GH4 Wachsen ----------
  versuch('GH4', () => {
    // je Welt: säen [Sorte 1] am Platz, gießen nach Plan (Stunden ab Saat), prüfen, ab wann die Ernte geht
    const lauf = (plan, musik, ton, bis_h) => {
      const w = welt(), T = w.T; vorrat(w, { s1: 1 }, 12);
      if (musik) { const El = offener(w, laeden(w, ['elektro'])); an_laden(T, El); if (!T.Gh.kaufe_plattenspieler(El.id).ok) throw new Error('Plattenspieler'); }
      if (ton) T.Fd.sammlung.add(1);
      an_platz(w, 'lager_1'); if (!T.Gh.saee('s1').ok) throw new Error('säen'); if (musik) { const m = T.Gh.musik(); if (!m.ok || !m.an) throw new Error('Musik ' + J(m)); }
      let reif = null; const t0 = T.W.uhr.t;
      for (let h = 0; h <= bis_h * 10; h++) {   // Zehntelstunden
        const hh = h / 10; T.W.uhr.t = t0 + hh * H; T.W.schritt();
        if (plan.includes(hh)) { const g = T.Gh.giesse(); if (!g.ok) throw new Error('gießen bei ' + hh + ': ' + J(g)); }
        if (reif === null && T.Gh.toepfe().some(t => t.reif)) reif = hh;
      }
      const v0 = tasche(T, SOLL.ware), e = T.Gh.ernte();
      return { reif, ernte: e, n: tasche(T, SOLL.ware) - v0 };
    };
    const S1 = SOLL.sorten.s1;
    // immer feucht: reif nach 48 h, Ertrag 4 [Ware 2]
    const a = lauf([0, 12, 24, 36], false, false, 50);
    ok('GH4', a.reif !== null && Math.abs(a.reif - S1.h) <= 0.15, 'immer feucht reif bei ' + a.reif + ' h (Soll ' + S1.h + ')');
    ok('GH4', a.ernte.ok && a.n === S1.n, 'Ertrag ' + a.n + ' (Soll ' + S1.n + '): ' + J(a.ernte));
    // Pause 12–30 h trocken: wächst nur feucht → reif bei 66 h
    const b = lauf([0, 30, 42, 54], false, false, 70);
    ok('GH4', b.reif !== null && Math.abs(b.reif - 66) <= 0.15, 'mit Trockenpause reif bei ' + b.reif + ' h (Soll 66)');
    // Musik mit Tonträger: 48 / 1,25 = 38,4 h
    const c = lauf([0, 12, 24, 36], true, true, 50);
    ok('GH4', c.reif !== null && Math.abs(c.reif - S1.h / SOLL.musik) <= 0.15, 'mit Musik reif bei ' + c.reif + ' h (Soll ' + (S1.h / SOLL.musik) + ')');
    // Musik ohne Tonträger: keine Wirkung
    const d = lauf([0, 12, 24, 36], true, false, 50);
    ok('GH4', d.reif !== null && Math.abs(d.reif - S1.h) <= 0.15, 'Musik ohne Tonträger reif bei ' + d.reif + ' h (Soll ' + S1.h + ')');
    log('GH4 Wachsen: feucht ' + a.reif + ' h, Trockenpause ' + b.reif + ' h, Musik ' + c.reif + ' h, Musik ohne Tonträger ' + d.reif + ' h; Ertrag ' + a.n);
  });

  // ---------- GH5 Welken ----------
  versuch('GH5', () => {
    const w = welt(), T = w.T; vorrat(w, { s2: 1 }, 1); an_platz(w, 'lager_1'); T.Gh.saee('s2'); T.Gh.giesse();
    const t0 = T.W.uhr.t, da = () => T.Gh.toepfe().some(t => t.sorte);
    T.W.uhr.t = t0 + (SOLL.feucht_h + SOLL.welk_h - 0.5) * H; T.W.schritt(); ok('GH5', da(), 'nach 35,5 h schon verwelkt');
    T.W.uhr.t = t0 + (SOLL.feucht_h + SOLL.welk_h + 0.5) * H; T.W.schritt(); ok('GH5', !da(), 'nach 36,5 h nicht verwelkt');
    const e = T.Gh.ernte(); ok('GH5', !e.ok, 'verwelkte Pflanze geerntet: ' + J(e));
    // reife Pflanzen welken nicht
    const w2 = welt(), T2 = w2.T; vorrat(w2, { s1: 1 }, 12); an_platz(w2, 'lager_1'); T2.Gh.saee('s1'); const u0 = T2.W.uhr.t;
    for (const h of [0, 12, 24, 36]) { T2.W.uhr.t = u0 + h * H; T2.W.schritt(); T2.Gh.giesse(); }
    T2.W.uhr.t = u0 + 200 * H; T2.W.schritt();   // ein Sprung über Reife (48 h) und Welkgrenze (72 h)
    const v0 = tasche(T2, SOLL.ware), e2 = T2.Gh.ernte(); ok('GH5', e2.ok && tasche(T2, SOLL.ware) - v0 === SOLL.sorten.s1.n, 'reife Pflanze nach 200 h: ' + J(e2));
    log('GH5 Welken: 35,5 h da, 36,5 h weg; reif bleibt reif');
  });

  // ---------- GH6 Samen bis Verkauf über die Aktionsschicht ----------
  versuch('GH6', () => {
    const w = welt(), T = w.T, A = w.A; gib(T, 50000);
    const Hh = offener(w, hehler(w)); an_laden(T, Hh);
    const r1 = A.tue('gh_samen_kaufen', Hh.id, { sorte: 's1', n: 1 }); ok('GH6', r1.ok, 'Samen über die Aktionsschicht: ' + J(r1));
    const L = offener(w, laeden(w, SOLL.wasser_arten)); an_laden(T, L);
    const r2 = A.tue('gh_wasser_kaufen', L.id, 4); ok('GH6', r2.ok, 'Wasser: ' + J(r2));
    an_platz(w, 'lager_1');
    const ang = A.angebote().map(a => a.h); ok('GH6', ['gh_saeen', 'gh_musik'].every(h => ang.includes(h)), 'am Lagerplatz nicht angeboten: ' + J(ang));
    const r3 = A.tue('gh_saeen', null, 's1'); ok('GH6', r3.ok, 'säen: ' + J(r3));
    const t0 = T.W.uhr.t;
    for (const h of [0, 12, 24, 36]) { T.W.uhr.t = t0 + h * H; T.W.schritt(); const g = A.tue('gh_giessen'); ok('GH6', g.ok, 'gießen ' + h + ': ' + J(g)); }
    T.W.uhr.t = t0 + 47 * H; T.W.schritt(); const zu_frueh = A.tue('gh_ernten'); ok('GH6', !zu_frueh.ok, 'nach 47 h geerntet: ' + J(zu_frueh));
    T.W.uhr.t = t0 + 48.2 * H; T.W.schritt();
    const v0 = tasche(T, SOLL.ware), r4 = A.tue('gh_ernten'); ok('GH6', r4.ok && tasche(T, SOLL.ware) - v0 === SOLL.sorten.s1.n, 'ernten: ' + J(r4) + ' Tasche +' + (tasche(T, SOLL.ware) - v0));
    // rauchen: ein Stück weniger, rausch.js hat es genommen
    const n1 = tasche(T, SOLL.ware), g0 = T.Ra.z.genommen, r5 = A.tue('ware_nehmen', null, SOLL.ware);
    ok('GH6', r5.ok && tasche(T, SOLL.ware) === n1 - 1 && T.Ra.z.genommen === g0 + 1, 'rauchen: ' + J(r5));
    // verkaufen: zur Startstelle, Läufer abwarten, an einen herangehen, ticken
    const S = w.D.orte.find(o => /\(Start\)/.test(o.n)); an(T, S.x, S.z); for (let i = 0; i < 300; i++) T.W.schritt();
    let verkauft = null, versucht = 0; const b0 = bar(T);
    for (const m of T.F.leute.slice()) { if (tasche(T, SOLL.ware) === 0 || verkauft) break; const q = T.F.lage(m); an(T, q.x, q.y); const r = A.tue('ticken', m.nr, SOLL.ware); versucht++; if (r.ok) verkauft = r; }
    ok('GH6', !!verkauft && bar(T) > b0, 'kein Verkauf an ' + versucht + ' Läufer (Läufer ' + T.F.leute.length + ')');
    log('GH6 Samen bis Verkauf: Samen ' + Hh.art + ', Wasser ' + L.art + ', säen, 4× gießen, 47 h nicht reif, 48,2 h ernten +' + SOLL.sorten.s1.n + ', rauchen, Verkauf nach ' + versucht + ' Läufern: ' + (verkauft ? J(verkauft.roh && { n: verkauft.roh.n, pf: verkauft.roh.pf }) : '–'));
  });

  // ---------- GH7 Zeitsprung ----------
  versuch('GH7', () => {
    const mach = () => { const w = welt(), T = w.T; vorrat(w, { s1: 1, s3: 1 }, 12); an_platz(w, 'lager_1'); T.Gh.saee('s1'); T.Gh.saee('s3'); T.Gh.giesse(); return w; };
    const a = mach(), b = mach(), ta = a.T.W.uhr.t, tb = b.T.W.uhr.t;
    ok('GH7', ta === tb, 'Uhren verschieden');
    for (let h = 1; h <= 30; h++) { a.T.W.uhr.t = ta + h * H; a.T.W.schritt(); }
    b.T.W.uhr.t = tb + 30 * H; b.T.W.schritt();
    const za = J(a.T.Gh.zustand_lies().toepfe), zb = J(b.T.Gh.zustand_lies().toepfe);
    ok('GH7', za === zb, 'Schritt für Schritt ≠ Sprung:\n' + za.slice(0, 300) + '\n' + zb.slice(0, 300));
    // Schlafen im Kesselhaus (basis.js, 8 h) wie 8 Stunden Schritte
    const c = mach(), d = mach(); const fb = flaeche(c.D, 'wohnen_bett'), mb = mitte(fb.p);
    an(c.T, mb[0], mb[1]); const sl = c.T.Ba.schlafen(); ok('GH7', sl.ok, 'Schlafen: ' + J(sl));
    const td = d.T.W.uhr.t; for (let h = 1; h <= 8; h++) { d.T.W.uhr.t = td + h * H; d.T.W.schritt(); }
    ok('GH7', J(c.T.Gh.zustand_lies().toepfe) === J(d.T.Gh.zustand_lies().toepfe), 'Schlafen ≠ 8 h Schritte');
    // mit Musik über die Reife und über die Welkgrenze hinaus (Sorte 1 reif, Sorte 3 welkt): Schritte = Sprung
    const mach2 = () => { const w = welt(), T = w.T; vorrat(w, { s1: 1, s3: 1 }, 12); const El = offener(w, laeden(w, ['elektro'])); an_laden(T, El); T.Gh.kaufe_plattenspieler(El.id); T.Fd.sammlung.add(1);
      an_platz(w, 'lager_1'); T.Gh.saee('s1'); T.Gh.saee('s3'); T.Gh.musik(); T.Gh.giesse(); return w; };
    const e = mach2(), f = mach2(), te = e.T.W.uhr.t, tf = f.T.W.uhr.t;
    for (let h = 1; h <= 80; h++) { e.T.W.uhr.t = te + h * H; e.T.W.schritt(); if (h % 12 === 0 && h <= 36) { an_platz(e, 'lager_1'); e.T.Gh.giesse(); } }
    for (const h of [12, 24, 36]) { f.T.W.uhr.t = tf + h * H; f.T.W.schritt(); an_platz(f, 'lager_1'); f.T.Gh.giesse(); } f.T.W.uhr.t = tf + 80 * H; f.T.W.schritt();
    const ze = e.T.Gh.toepfe(), zf = f.T.Gh.toepfe();
    ok('GH7', J(ze) === J(zf), 'mit Musik 80 h: Schritte ≠ Sprung:\n' + J(ze).slice(0, 300) + '\n' + J(zf).slice(0, 300));
    ok('GH7', ze.some(t => t.sorte === 's1' && t.reif) && !ze.some(t => t.sorte === 's3'), 'nach 80 h nicht Sorte 1 reif und Sorte 3 verwelkt: ' + J(ze.filter(t => t.sorte)));
    // Uhr rückwärts (ein Spielstand ohne Growhaus wird geladen): die Pflanze gewinnt nichts dazu
    const g = mach(), tg = g.T.W.uhr.t; g.T.W.uhr.t = tg + 6 * H; g.T.W.schritt(); const a6 = g.T.Gh.toepfe().find(t => t.sorte === 's1').anteil;
    g.T.W.uhr.t = tg + 2 * H; g.T.W.schritt(); g.T.W.uhr.t = tg + 6 * H; g.T.W.schritt(); const b6 = g.T.Gh.toepfe().find(t => t.sorte === 's1').anteil;
    ok('GH7', b6 <= a6 + 1e-12, 'Uhr rückwärts und wieder vor: Anteil ' + a6 + ' → ' + b6);
    log('GH7 Zeitsprung: 30 h in Schritten = Sprung; Schlafen = 8 h Schritte; mit Musik 80 h (Reife, Welken) = Sprung; Uhr rückwärts gewinnt nichts');
  });

  // ---------- GH8 Schoki ----------
  versuch('GH8', () => {
    const w = welt(), T = w.T; gib(T, 50000); an_platz(w, 'lager_1');
    T.Wa.einlege(SOLL.ware, 1);
    const a = T.Gh.presse_schoki(); ok('GH8', !a.ok && a.grund === 'keine_presse', 'ohne Presse: ' + J(a));
    const B = laeden(w, ['baumarkt'])[0]; bis_offen(T, B); an_laden(T, B); T.Gh.kaufe_presse(B.id); an_platz(w, 'lager_1');
    const b = T.Gh.presse_schoki(); ok('GH8', !b.ok && b.grund === 'zu_wenig' && tasche(T, SOLL.ware) === 1, 'mit 1 Stück: ' + J(b));
    T.Wa.einlege(SOLL.ware, 2); const v = tasche(T, SOLL.ware), s = tasche(T, SOLL.schoki);
    const c = T.Gh.presse_schoki(); ok('GH8', c.ok && tasche(T, SOLL.ware) === v - SOLL.schoki_aus && tasche(T, SOLL.schoki) === s + SOLL.schoki_ein, 'pressen: ' + J(c));
    // Tasche voll: nichts geändert
    // Tasche voll: 2 Stück [Ware 2] da, kein Platz frei (2 heraus, 3 hinein ginge über die Grenze) – nichts geändert
    T.Wa.einlege(SOLL.ware, 1); T.Wa.einlege(SOLL.schoki, T.Wa.R.tasche_max - T.Wa.in_tasche()); const v2 = tasche(T, SOLL.ware), s2 = tasche(T, SOLL.schoki);
    ok('GH8', v2 >= 2 && T.Wa.in_tasche() === T.Wa.R.tasche_max, 'Aufbau Tasche voll: ' + v2 + ' / ' + T.Wa.in_tasche());
    const d = T.Gh.presse_schoki(); ok('GH8', !d.ok && d.grund === 'tasche_voll' && tasche(T, SOLL.ware) === v2 && tasche(T, SOLL.schoki) === s2, 'Tasche voll: ' + J(d));
    const S = w.D.orte.find(o => /\(Start\)/.test(o.n)); an(T, S.x, S.z); const e = T.Gh.presse_schoki(); ok('GH8', !e.ok && e.grund === 'kein_platz', 'am Bahnhof gepresst: ' + J(e));
    log('GH8 Schoki: ohne Presse, 1 Stück, 2 → 3, Tasche voll, Bahnhof');
  });

  // ---------- GH9 Zustand ----------
  versuch('GH9', () => {
    const w = welt(), T = w.T; vorrat(w, { s1: 2, s2: 1 }, 6); an_platz(w, 'lager_1'); T.Gh.saee('s1'); T.Gh.giesse(); vor(T, 5);
    const z = T.Gh.zustand_lies(), s = J(z); ok('GH9', J(JSON.parse(s)) === s, 'nicht als JSON lesbar');
    const w2 = welt(), T2 = w2.T; T2.W.uhr.t = T.W.uhr.t; const r = T2.Gh.zustand_schreibe(JSON.parse(s)); ok('GH9', r.ok && J(T2.Gh.zustand_lies()) === s, 'hin und zurück: ' + J(r));
    // nach dem Schreiben wächst es gleich weiter
    vor(T, 20); vor(T2, 20); ok('GH9', J(T.Gh.zustand_lies()) === J(T2.Gh.zustand_lies()), 'nach 20 h verschieden');
    const vorher = J(T2.Gh.zustand_lies());
    for (const kaputt of [null, [], { toepfe: 'x' }, Object.assign(JSON.parse(s), { wasser: -1 }), Object.assign(JSON.parse(s), { wasser: 99 }),
      (() => { const k = JSON.parse(s); k.toepfe[0].sorte = 's9'; return k; })(), (() => { const k = JSON.parse(s); k.toepfe.push(Object.assign({}, k.toepfe[0])); return k; })(),
      (() => { const k = JSON.parse(s); k.samen = { s1: 1.5 }; return k; })(), (() => { const k = JSON.parse(s); k.toepfe[0].platz = 'wohnen_bett'; return k; })(),
      // zweiter Prüfer K2a, Befund 4/11
      (() => { const k = JSON.parse(s); const P = k.toepfe.find(t => t.sorte); P.feucht_bis = 1e15; return k; })(),
      (() => { const k = JSON.parse(s); const P = k.toepfe.find(t => t.sorte); P.rest = 2; return k; })(),
      (() => { const k = JSON.parse(s); const P = k.toepfe.find(t => t.sorte); P.rest = 0; return k; })(),
      (() => { const k = JSON.parse(s); k.toepfe[1].id = 'topf_lager_1_x'; return k; })(),
      (() => { const k = JSON.parse(s); k.toepfe[1].id = 'topf_lager_1_9'; return k; })(),
      (() => { const k = JSON.parse(s); const P = k.toepfe.find(t => !t.sorte); P.wachs = 5; return k; })(),
      Object.assign(JSON.parse(s), { an: true, platte: false }), Object.assign(JSON.parse(s), { z: null })]) {
      const q = T2.Gh.zustand_schreibe(kaputt); ok('GH9', !q.ok && J(T2.Gh.zustand_lies()) === vorher, 'kaputt angenommen: ' + J(kaputt).slice(0, 120));
    }
    // die Wirkung nach dem Übertragen: Wasser reicht zum Gießen, Zähler gleich (Befund 5)
    an_platz(w2, 'lager_1'); const g2 = T2.Gh.giesse(); an_platz(w, 'lager_1'); const g1 = T.Gh.giesse(); ok('GH9', g1.ok && g2.ok && g2.n === g1.n, 'gießen nach dem Übertragen: ' + J([g1, g2]));
    ok('GH9', J(T.Gh.auffaellig()) === J(T2.Gh.auffaellig()) && J(T.Gh.zustand()) === J(T2.Gh.zustand()), 'Prüfsumme/Aufmerksamkeit nach dem Übertragen verschieden');
    log('GH9 Zustand: JSON hin und zurück, gleich weiter, 17 kaputte Stände abgewiesen, gießen und Prüfsumme nach dem Übertragen');
  });

  // ---------- GH10 Ränder der Regeln (zweiter Prüfer K2a, Befunde 1, 2, 10) ----------
  versuch('GH10', () => {
    // Rest bleibt reif im Topf (W-K2-6), Ereignis und Aufmerksamkeit
    { const w = welt(), T = w.T; vorrat(w, { s1: 1 }, 12); an_platz(w, 'lager_1'); T.Gh.saee('s1'); const ev = []; T.W.ereignisse.hoere(e => ev.push(e), ['growhaus_ernte']);
      ok('GH10', T.Gh.auffaellig().pflanzen === 1, 'Aufmerksamkeit: wachsende Pflanze nicht gezählt ' + J(T.Gh.auffaellig()));
      const t0 = T.W.uhr.t; for (const h of [0, 12, 24, 36]) { T.W.uhr.t = t0 + h * H; T.W.schritt(); T.Gh.giesse(); } T.W.uhr.t = t0 + 49 * H; T.W.schritt();
      ok('GH10', T.Gh.auffaellig().pflanzen === 0, 'Aufmerksamkeit: reife Pflanze als wachsend gezählt ' + J(T.Gh.auffaellig()));
      T.Wa.einlege('w1', T.Wa.R.tasche_max - T.Wa.in_tasche() - 1); const e1 = T.Gh.ernte();
      ok('GH10', e1.ok && e1.n === 1 && T.Gh.toepfe().some(t => t.reif), 'Tasche mit 1 Platz: ' + J(e1));
      const voll = T.Gh.ernte(); ok('GH10', !voll.ok && voll.grund === 'tasche_voll' && T.Gh.toepfe().some(t => t.reif), 'Tasche voll: ' + J(voll));
      T.Wa.tasche.w1 = 0; const e2 = T.Gh.ernte(); ok('GH10', e2.ok && e2.n === SOLL.sorten.s1.n - 1 && !T.Gh.toepfe().some(t => t.sorte), 'Rest: ' + J(e2));
      T.W.schritt(); ok('GH10', ev.length === 2 && ev.every(e => e.reichweite === 0), 'Ereignisse growhaus_ernte: ' + ev.length);
      ok('GH10', T.Gh.auffaellig().geerntet === SOLL.sorten.s1.n, 'geerntet ' + J(T.Gh.auffaellig())); }
    // nicht aufaddiert (W-K2-4): gießen bei 0 und 6 h → feucht bis 18 h, verwelkt nach 42 h (aufaddiert: 24 h, 48 h)
    { const w = welt(), T = w.T; vorrat(w, { s2: 1 }, 2); an_platz(w, 'lager_1'); T.Gh.saee('s2'); T.Gh.giesse(); const t0 = T.W.uhr.t; T.W.uhr.t = t0 + 6 * H; T.W.schritt(); T.Gh.giesse();
      T.W.uhr.t = t0 + 42.5 * H; T.W.schritt(); ok('GH10', !T.Gh.toepfe().some(t => t.sorte), 'zweimal gießen hat aufaddiert (nach 42,5 h nicht verwelkt)'); }
    // Gewahrsam, Auto, unterwegs; Musik ohne Plattenspieler
    { const w = welt(), T = w.T; vorrat(w, { s1: 2 }, 0); an_platz(w, 'lager_1');
      const m = T.Gh.musik(); ok('GH10', !m.ok && m.grund === 'kein_plattenspieler', 'Musik ohne Plattenspieler: ' + J(m));
      T.auto = { id: 'x' }; const a = T.Gh.saee('s1'); delete T.auto; ok('GH10', !a.ok && a.grund === 'im_auto', 'im Auto gesät: ' + J(a));
      T.Q.gewahrsam = { bis: 1e12 }; const b = T.Gh.saee('s1'); T.Q.gewahrsam = null; ok('GH10', !b.ok && b.grund === 'gewahrsam', 'in Gewahrsam gesät: ' + J(b));
      const Hh = offener(w, hehler(w)); an_laden(T, Hh); const u0 = T.Wa.unterwegs; T.Wa.unterwegs = () => true; const c = T.Gh.kaufe_samen(Hh.id, 's1', 1); T.Wa.unterwegs = u0;
      ok('GH10', !c.ok && c.grund === 'unterwegs', 'aus dem Bus Samen gekauft: ' + J(c)); }
    // falscher Laden für Wasser, Samen, Plattenspieler; geschlossener Hehler
    { const w = welt(), T = w.T; gib(T, 100000); const B = laeden(w, ['baumarkt'])[0]; an_laden(T, B);
      for (const [n, f] of [['Wasser', () => T.Gh.kaufe_wasser(B.id, 1)], ['Samen', () => T.Gh.kaufe_samen(B.id, 's1', 1)], ['Plattenspieler', () => T.Gh.kaufe_plattenspieler(B.id)]]) { const r = f(); ok('GH10', !r.ok && r.grund === 'falscher_laden', n + ' im Baumarkt: ' + J(r)); }
      const Hh = hehler(w)[0]; let i = 0; while (offen(T, Hh) && i++ < 48) vor(T, 1); an_laden(T, Hh); const z = T.Gh.kaufe_samen(Hh.id, 's1', 1);
      ok('GH10', !offen(T, Hh) && !z.ok && z.grund === 'zu', 'geschlossener Hehler: ' + J(z)); }
    log('GH10 Ränder: Rest bleibt reif, Tasche voll, Ereignis, Aufmerksamkeit, nicht aufaddiert, Auto/Gewahrsam/unterwegs, Musik ohne Plattenspieler, falscher Laden, geschlossener Hehler');
  });
}

// ---------- Ergebnis ----------
let gruen = 0; for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; if (!E[n]) E[n] = f; if (!E[n].length) gruen++; else log(n + ' ROT: ' + E[n].slice(0, 6).join(' | ')); }
log('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (process.env.GH_KERN ? ' (Kern ' + path.basename(KERN) + ')' : ''));
if (process.env.GH_BELEG) fs.writeFileSync(process.env.GH_BELEG, beleg.join('\n') + '\n');
process.exitCode = gruen === PRUEF.length ? 0 : 1;
