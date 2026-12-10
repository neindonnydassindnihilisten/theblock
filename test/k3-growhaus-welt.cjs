// THE BLOCK – Welttest Growhaus in der Spieldatei (Strang M, Paket K2b; Auftrag 2026-12-09-2217-k2b; Bauzettel docs/plan/bauzettel-growhaus-mh.md Abschnitt 7).
// Vor dem Einbau geschrieben (Regel 14; Ausgangswert auf der Hauptfassung vor K2b, sha1 883985d24dec). Aufruf aus einem Arbeitsordner:
//   node --max-old-space-size=6000 /home/claude/theblock/test/k3-growhaus-welt.cjs <datei> [--gegenprobe=<art>]
//  GW0 lädt ohne Seitenfehler; Growhaus-Kern in der Welt der Seite als letztes System (nach der Basis, wie gesamt_c.js in Node)
//  GW1 Säen und gießen: Sprungpunkt am Lagerplatz (Platz = Ba.stelle('lager')), Auswahl „säen“ = Sorten mit Samen (Gh.samen), säen und gießen über die Aktionsschicht wirken im Kern
//  GW2 Tafel am Lagerplatz: eine Zeile je Topf dieses Platzes (Gh.toepfe), Sorte und Anteil wie der Kern; auf der Empore keine Tafel
//  GW3 Einkauf: Baumarkt (Sprungpunkt) Topf kaufen = Kasse des Baumarkts + Topfpreis, Topf mehr; Wasser im nächsten offenen Getränkeladen: Auswahl 1 / 6 / bis voll (Grenze des Kerns), kaufen bis voll
//  GW4 Zeit: Schlafen am Bett (8 Spielstunden) – die gegossene Pflanze wächst im Schritt der Seite um 8 feuchte Stunden (Anteil 8/48 für [Sorte 1])
//  GW5 Ernte und Schoki: Sprungpunkt mit reifer Pflanze und Presse; ernten legt den Ertrag der Sorte in die Tasche (ware.js), pressen 2 → 3
//  GW6 Speichern am Bett → Seite trägt das Growhaus; Laden (Neuladen) → Töpfe, Samen, Wasser, Presse, Zähler wieder da
//  GW7 Sprungpunkte „Test: Growhaus – …“ in „Neu zum Testen“
// Soll aus Kernen und Daten (Gh, Ba, Wa, G, Wi, D.k3w.laeden, D.orte), nie aus der Schicht (LM14). --gegenprobe=<art> öffnet mit ?growhausGegenprobe=<art>.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ARGV = process.argv.slice(2), datei = ARGV.find(a => !a.startsWith('--'));
const GEGEN = (ARGV.find(a => a.startsWith('--gegenprobe=')) || '').split('=')[1] || '';
const ERWARTET = { letztes: 'GW0', varianten: 'GW1', tafel: 'GW2', wasser: 'GW3', schritt: 'GW4', seite: 'GW6', laden: 'GW6' };
if (!datei) { console.log('Aufruf: node k3-growhaus-welt.cjs <datei> [--gegenprobe=<art>]'); process.exit(2); }
const PRUEF = ['GW0', 'GW1', 'GW2', 'GW3', 'GW4', 'GW5', 'GW6', 'GW7'];
const SPRUNG = { saeen: 'Test: Growhaus – Säen und gießen', ernte: 'Test: Growhaus – Ernte, Schoki und Musik', kauf: 'Test: Growhaus – Einkauf im Baumarkt' };
const BETT = 'Test: Kesselhaus – Bett (Schlafen, Speichern)';
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const J = x => JSON.stringify(x);
function ende() {
  const z = [];
  for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 900) : '')); }
  const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
  z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün' + (GEGEN ? ' (Gegenprobe ' + GEGEN + ')' : ''));
  for (const l of z) log(l);
  if (GEGEN) { const rot = !(E[ERWARTET[GEGEN]] && !E[ERWARTET[GEGEN]].length); log('GEGENPROBE ' + GEGEN + ': ' + ERWARTET[GEGEN] + (rot ? ' rot – wie erwartet' : ' grün – Prüfung zu schwach')); process.exitCode = rot ? 0 : 1; }
  else process.exitCode = gruen === PRUEF.length ? 0 : 1;
  log('EXIT ' + process.exitCode);
  if (!GEGEN) fs.writeFileSync(process.env.BELEG ? path.resolve(process.env.BELEG) : 'growhaus-welt.txt', beleg.join('\n') + '\n');
}
const warte = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const sha = require('crypto').createHash('sha1').update(fs.readFileSync(datei)).digest('hex').slice(0, 12);
  log('=== Welttest Growhaus (test/k3-growhaus-welt.cjs) · ' + path.basename(datei) + ' · sha1 ' + sha + ' · ' + new Date().toISOString() + (GEGEN ? ' · Gegenprobe ' + GEGEN : '') + ' ===');
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const url = 'file://' + path.resolve(datei) + '?uhr=9&menue=1' + (GEGEN ? '&growhausGegenprobe=' + GEGEN : '');
  const bereit = async () => { await page.waitForFunction(() => window.__fertig === true || window.__fehler, null, { timeout: 600000 }); await warte(1500); };
  const ev = (f, a) => page.evaluate(f, a);
  const sprung = n => ev(n => { const i = D.orte.findIndex(o => o.n === n); if (i < 0) return false; window.sprung(i); return true; }, n);
  const angebote = () => ev(() => window.__aktionen().alle().map(x => x.h));
  const tue = (h, arg) => ev(([h, arg]) => { const a = window.__aktionen(), x = a.alle().find(q => q.h === h); return a.tue(h, arg === undefined ? null : { arg }, x ? x.ziel : null); }, [h, arg]);
  const varianten = h => ev(h => (window.__aktionen().varianten(h) || []).map(v => v.arg), h);
  const schritte = async (n = 4) => { const u0 = await ev(() => window.__aktionen().T.W.runde); for (let i = 0; i < 60; i++) { await warte(500); const u = await ev(() => window.__aktionen().T.W.runde); if (u - u0 >= n) return; } };
  // Lage aus den Kernen (Soll), nicht aus der Schicht
  const gh = () => ev(() => { const T = window.__aktionen().T, G = T.Gh; if (!G) return null; const B = T.Ba && T.Ba.stelle('lager');
    return { platz: B ? B.id : null, toepfe: G.toepfe(), samen: Object.assign({}, G.samen), wasser: G.wasser, presse: G.presse, platte: G.platte, an: G.an, z: Object.assign({}, G.z),
      tasche: Object.assign({}, T.Wa.tasche), uhr: T.W.uhr.t, S: G.S, R: { wasser_max: G.R.wasser_max, topf_pf: G.R.topf_pf, ware: G.R.ware, schoki: G.R.schoki, aus: G.R.schoki_aus, ein: G.R.schoki_ein } }; });
  const tafel = () => ev(() => { const e = document.getElementById('growhausTafel'); if (!e || getComputedStyle(e).display === 'none') return null;
    return [...e.querySelectorAll('[data-topf]')].map(z => ({ id: z.dataset.topf, text: z.innerText })); });
  try {
    await page.goto('file://' + path.resolve(datei) + '?menue=0'); await ev(() => { localStorage.removeItem('theblock-menue-seiten'); localStorage.removeItem('theblock-menue-einst'); });
    await page.goto(url); await bereit();
    await page.keyboard.press('Enter'); await warte(900);   // Hauptmenü → Spiel (ohne ?anfang: kein Ladeblatt, W-K1b-1)
    // ---------- GW0 ----------
    const l0 = await ev(() => { const a = window.__aktionen && window.__aktionen(), T = a && a.T; return { gh: !!(T && T.Gh), ba: !!(T && T.Ba), systeme: T ? T.W.systeme.map(e => e.name) : [] }; });
    log('GW0 Growhaus ' + l0.gh + ' · Basis ' + l0.ba + ' · Systeme (letzte 3) ' + J(l0.systeme.slice(-3)) + ' · Fehler ' + fehler.length);
    ok('GW0', l0.gh, 'kein T.Gh in der Welt der Aktionsschicht'); ok('GW0', l0.systeme[l0.systeme.length - 1] === 'growhaus' && l0.systeme[l0.systeme.length - 2] === 'basis', 'Growhaus nicht letztes System nach der Basis: ' + J(l0.systeme.slice(-3)));
    ok('GW0', !fehler.length, 'Seitenfehler: ' + fehler.slice(0, 3).join(' | '));
    if (!l0.gh) throw new Error('ohne Growhaus-Kern nichts weiter zu messen');
    // ---------- GW1 Säen und gießen ----------
    const s1 = await sprung(SPRUNG.saeen); await schritte(4);
    const g1 = await gh(); const v1 = await varianten('gh_saeen'); const a1 = await angebote();
    const sollV = Object.keys(g1.samen).filter(s => g1.samen[s] > 0).sort();
    log('GW1 Sprung ' + s1 + ' · Platz ' + g1.platz + ' · Samen ' + J(g1.samen) + ' · Wasser ' + g1.wasser + ' · Auswahl ' + J(v1) + ' · Angebote ' + J(a1.filter(h => h.startsWith('gh_'))));
    ok('GW1', s1 && g1.platz, 'Sprungpunkt fehlt oder nicht am Lagerplatz: ' + s1 + ' ' + g1.platz);
    ok('GW1', sollV.length >= 1 && g1.wasser >= 1, 'Sprungpunkt bringt keine Samen oder kein Wasser mit: ' + J(g1.samen) + ' ' + g1.wasser);
    ok('GW1', J([...v1].sort()) === J(sollV), 'Auswahl „säen“ ≠ Sorten mit Samen: ' + J(v1) + ' statt ' + J(sollV));
    ok('GW1', a1.includes('gh_saeen') && a1.includes('gh_giessen'), 'säen/gießen nicht angeboten: ' + J(a1.filter(h => h.startsWith('gh_'))));
    const leer0 = g1.toepfe.filter(P => P.platz === g1.platz && !P.sorte).length;
    const r1 = await tue('gh_saeen', 's1'); const r1b = await tue('gh_giessen'); await schritte(2);
    const g1b = await gh(); const hier1 = g1b.toepfe.filter(P => P.platz === g1.platz);
    log('GW1 säen ' + J(r1) + ' · gießen ' + J(r1b) + ' · Töpfe hier ' + J(hier1.map(P => [P.id, P.sorte, P.feucht])) + ' · Wasser ' + g1b.wasser);
    ok('GW1', leer0 >= 1, 'Vorbedingung: kein leerer Topf am Platz – säen hätte nichts gemessen');
    ok('GW1', r1 && r1.ok && r1.roh && hier1.some(P => P.id === r1.roh.topf && P.sorte === 's1'), 'Säen wirkt nicht im Kern: ' + J(r1));
    const bepfl = hier1.filter(P => P.sorte && !P.reif).length;
    ok('GW1', r1b && r1b.ok && hier1.filter(P => P.sorte && !P.reif).every(P => P.feucht) && g1b.wasser === g1.wasser - bepfl, 'Gießen wirkt nicht (feucht, eine Flasche je Topf): ' + J(r1b) + ' Wasser ' + g1.wasser + ' → ' + g1b.wasser);
    // ---------- GW2 Tafel ----------
    await warte(800); const t2 = await tafel(); const g2 = await gh(); const soll2 = g2.toepfe.filter(P => P.platz === g2.platz);
    log('GW2 Tafel ' + J(t2) + ' · Soll ' + J(soll2.map(P => [P.id, P.sorte, Math.round(P.anteil * 100)])));
    ok('GW2', t2 && J(t2.map(z => z.id)) === J(soll2.map(P => P.id)), 'Tafel zeigt nicht die Töpfe dieses Platzes: ' + J(t2 && t2.map(z => z.id)));
    if (t2) for (const P of soll2) { const z = t2.find(q => q.id === P.id); const name = P.sorte ? g2.S[P.sorte].name : null;
      ok('GW2', z && (name ? z.text.includes(name) && z.text.includes(Math.floor(P.anteil * 100) + ' %') : /leer/.test(z.text)), 'Zeile ' + P.id + ' ≠ Kern: ' + J(z) + ' Soll ' + J([name, Math.floor(P.anteil * 100)])); }
    await sprung(BETT); await schritte(3); await warte(800); const t2o = await tafel(); const p2o = (await gh()).platz;
    log('GW2 am Bett (Empore): Platz ' + p2o + ' · Tafel ' + J(t2o));
    ok('GW2', p2o === null && t2o === null, 'Tafel auf der Empore sichtbar: ' + J(t2o));
    // ---------- GW3 Einkauf ----------
    const s3 = await sprung(SPRUNG.kauf); await schritte(4);
    const k3 = await ev(() => { const T = window.__aktionen().T, L = D.k3w.laeden.find(l => l.art === 'baumarkt'), G = T.G, t = T.W.uhr.t, tag = Math.floor(t / 86400);
      const Lw = T.Wi.laeden.get(L.id); const k = G.stand('kasse:' + L.id), b = G.stand('sp:bar');
      return { id: L.id, offen: T.Wi.offen(Lw, tag, (t - tag * 86400) / 60), kasse: k ? k.s + k.w : 0, bar: b.s + b.w, n: T.Gh.toepfe().length, d: Math.hypot((L.tuer ? L.tuer[0] : L.x) - T.W.spieler.x, (L.tuer ? L.tuer[1] : L.y) - T.W.spieler.y) }; });
    const a3 = await angebote(); const r3 = await tue('gh_topf_kaufen');
    const k3b = await ev(id => { const T = window.__aktionen().T, k = T.G.stand('kasse:' + id), b = T.G.stand('sp:bar'); return { kasse: k ? k.s + k.w : 0, bar: b.s + b.w, n: T.Gh.toepfe().length }; }, k3.id);
    const g3 = await gh();
    log('GW3 Sprung ' + s3 + ' · Baumarkt ' + J(k3) + ' · Angebote ' + J(a3.filter(h => h.startsWith('gh_'))) + ' · Topf ' + J(r3) + ' · danach ' + J(k3b));
    ok('GW3', s3 && k3.d <= 8 && k3.offen, 'Vorbedingung: Sprung nicht am offenen Baumarkt: ' + J(k3));
    ok('GW3', k3.bar >= g3.R.topf_pf, 'Vorbedingung: Sprungpunkt bringt kein Geld mit: ' + k3.bar);
    ok('GW3', a3.includes('gh_topf_kaufen') && a3.includes('gh_presse_kaufen'), 'Topf/Presse im Baumarkt nicht angeboten: ' + J(a3.filter(h => h.startsWith('gh_'))));
    ok('GW3', r3 && r3.ok && k3b.kasse - k3.kasse === g3.R.topf_pf && k3.bar - k3b.bar === g3.R.topf_pf && k3b.n === k3.n + 1, 'Topfkauf: Kasse/Bargeld/Töpfe falsch: ' + J([k3, k3b]));
    // Wasser im nächsten offenen Laden mit Wasser (Arten aus dem Kern)
    const w3 = await ev(() => { const T = window.__aktionen().T, Gh = T.Gh, t = T.W.uhr.t, tag = Math.floor(t / 86400), s = T.W.spieler; let b = null, bd = Infinity;
      for (const L of D.k3w.laeden) { if (!Gh.R.wasser_arten.includes(L.art)) continue; const Lw = T.Wi.laeden.get(L.id); if (!Lw || !T.Wi.offen(Lw, tag, (t - tag * 86400) / 60)) continue;
        const d = Math.hypot(L.x - s.x, L.y - s.y); if (d < bd) { bd = d; b = L; } }
      if (!b) return null; const p = b.tuer || [b.x, b.y], sp = window.__sp; sp.x = p[0]; sp.z = p[1]; T.W.spieler.x = p[0]; T.W.spieler.y = p[1]; return { id: b.id, art: b.art, wasser: Gh.wasser }; });
    await schritte(4);
    const v3 = await varianten('gh_wasser_kaufen'); const frei3 = w3 ? g3.R.wasser_max - (await gh()).wasser : 0;
    /* Soll aus dem Kern, nicht die Formel der Schicht (zweiter Prüfer K2b, Befund 9): jede Menge 1 … frei (Grenze wasser_max), darunter 1 und „bis voll“, keine doppelt */
    const v3ok = v3.length >= 2 && v3.every(n => Number.isInteger(n) && n >= 1 && n <= frei3) && v3.includes(1) && v3.includes(frei3) && new Set(v3).size === v3.length;
    const r3w = frei3 > 0 ? await tue('gh_wasser_kaufen', frei3) : null; const g3w = await gh();
    log('GW3 Wasser ' + J(w3) + ' · frei ' + frei3 + ' · Auswahl ' + J(v3) + ' (frei ' + frei3 + ') · kaufen ' + J(r3w) + ' · Wasser jetzt ' + g3w.wasser);
    ok('GW3', w3 && frei3 >= 2, 'Vorbedingung: kein offener Wasserladen oder Flaschen schon voll: ' + J(w3) + ' frei ' + frei3);
    ok('GW3', v3ok, 'Auswahl Wasser nicht 1 … bis voll innerhalb der Grenze des Kerns: ' + J(v3));
    ok('GW3', r3w && r3w.ok && g3w.wasser === g3.R.wasser_max, 'Wasser bis voll kaufen wirkt nicht: ' + J(r3w) + ' ' + g3w.wasser);
    const v3v = await varianten('gh_wasser_kaufen'); log('GW3 Auswahl bei vollen Flaschen ' + J(v3v));
    ok('GW3', v3v.length === 0, 'volle Flaschen: Auswahl angeboten, die der Kern ablehnt: ' + J(v3v));
    // ---------- GW4 Zeit (Schlafen am Bett) ----------
    const P4 = r1 && r1.roh && r1.roh.topf; /* die Aktionsschicht liefert die Antwort des Kerns in roh */ const a4 = (await gh()).toepfe.find(P => P.id === P4);
    await sprung(BETT); await schritte(3);
    const r4 = await tue('kh_schlafen'); await schritte(3); const g4 = await gh(); const b4 = g4.toepfe.find(P => P.id === P4);
    const soll4 = a4 ? a4.anteil + (8 * 3600) / (g4.S.s1.h * 3600) : null;
    log('GW4 Schlafen ' + J(r4) + ' · Topf ' + P4 + ' Anteil ' + (a4 && a4.anteil.toFixed(4)) + ' → ' + (b4 && b4.anteil.toFixed(4)) + ' (Soll ≈ ' + (soll4 && soll4.toFixed(4)) + ')');
    ok('GW4', r4 && r4.ok, 'Schlafen abgelehnt: ' + J(r4));
    ok('GW4', a4 && b4 && b4.sorte === 's1' && Math.abs(b4.anteil - soll4) <= 0.01, 'Wachstum über 8 h ≠ 8 feuchte Stunden: ' + J([a4, b4]));
    // ---------- GW5 Ernte, Schoki ----------
    const s5 = await sprung(SPRUNG.ernte); await schritte(4); const g5 = await gh();
    const reif = g5.toepfe.filter(P => P.platz === g5.platz && P.reif); const ertrag = reif.reduce((s, P) => s + g5.S[P.sorte].n, 0);
    await warte(800); const t5 = await tafel(); const andere = g5.toepfe.filter(P => P.platz !== g5.platz).length;
    log('GW2 Tafel am zweiten Platz ' + J(t5 && t5.map(z => z.id)) + ' · Töpfe an anderen Plätzen ' + andere);
    ok('GW2', andere >= 1, 'Vorbedingung: keine Töpfe an anderen Plätzen – Tafel je Platz nicht messbar');
    ok('GW2', t5 && J(t5.map(z => z.id)) === J(g5.toepfe.filter(P => P.platz === g5.platz).map(P => P.id)), 'Tafel am zweiten Platz zeigt nicht nur dessen Töpfe: ' + J(t5));
    const a5 = await angebote(); const r5 = await tue('gh_ernten'); const g5b = await gh();
    log('GW5 Sprung ' + s5 + ' · Platz ' + g5.platz + ' · reif ' + J(reif.map(P => [P.id, P.sorte])) + ' · Presse ' + g5.presse + ' · Angebote ' + J(a5.filter(h => h.startsWith('gh_'))) + ' · ernten ' + J(r5) + ' · Tasche ' + J(g5.tasche) + ' → ' + J(g5b.tasche));
    ok('GW5', s5 && g5.platz && reif.length >= 1 && g5.presse, 'Sprungpunkt: keine reife Pflanze am Platz oder keine Presse: ' + J({ p: g5.platz, n: reif.length, presse: g5.presse }));
    ok('GW5', a5.includes('gh_ernten') && a5.includes('gh_pressen'), 'ernten/pressen nicht angeboten');
    ok('GW5', r5 && r5.ok && r5.roh && (g5b.tasche[g5.R.ware] || 0) - (g5.tasche[g5.R.ware] || 0) === r5.roh.n && r5.roh.n === ertrag, 'Ernte ≠ Ertrag der Sorte in der Tasche: ' + J(r5) + ' Soll ' + ertrag);
    const r5p = await tue('gh_pressen'); const g5c = await gh();
    log('GW5 pressen ' + J(r5p) + ' · Tasche ' + J(g5c.tasche));
    ok('GW5', r5p && r5p.ok && g5b.tasche[g5.R.ware] - g5c.tasche[g5.R.ware] === g5.R.aus && (g5c.tasche[g5.R.schoki] || 0) - (g5b.tasche[g5.R.schoki] || 0) === g5.R.ein, 'Pressen 2 → 3 wirkt nicht: ' + J(r5p));
    // ---------- GW6 Speichern und Laden ----------
    await sprung(BETT); await schritte(3);
    const vor = await ev(() => window.__aktionen().T.Gh.zustand_lies());
    const r6 = await tue('kh_speichern');
    const seite = await ev(() => { const m = window.__menue(), b = m.buch(); const s = b.seiten[b.seiten.length - 1]; return s ? { nr: s.nr, gh: (b.staende[s.nr] && b.staende[s.nr].zusatz && b.staende[s.nr].zusatz.growhaus) || null } : null; });   // MH-M Ü1: der Zustand steht im Spielstand der Seite (Block zusatz), nicht mehr in der Seite
    const kern = x => x && { toepfe: x.toepfe.map(P => [P.id, P.sorte, P.rest]), samen: x.samen, wasser: x.wasser, presse: x.presse, platte: x.platte, an: x.an, z: x.z };
    log('GW6 Speichern ' + J(r6 && { ok: r6.ok, grund: r6.grund }) + ' · Seite ' + J(seite && { nr: seite.nr, gh: kern(seite.gh) }));
    ok('GW6', r6 && r6.ok, 'Speichern am Bett abgelehnt: ' + J(r6));
    ok('GW6', vor.toepfe.some(P => P.sorte) && vor.presse && vor.z.geerntet > 0, 'Vorbedingung: nichts gepflanzt/keine Presse/nichts geerntet – GW6 hätte nichts gemessen: ' + J(kern(vor)));
    ok('GW6', seite && seite.gh && J(kern(seite.gh)) === J(kern(vor)), 'Seite trägt das Growhaus nicht: ' + J(seite && kern(seite.gh)));
    if (seite && seite.gh) {
      await ev(nr => { window.__menue().fuehre({ art: 'neu_laden', nr }); }, seite.nr);
      await warte(2000); await bereit(); await schritte(4);
      const nach = await ev(() => { const a = window.__aktionen && window.__aktionen(); return a && a.T.Gh ? a.T.Gh.zustand_lies() : null; });
      const uhr6 = await ev(() => window.__aktionen().T.W.uhr.t); const st6 = await ev(nr => { const b = window.__menue().buch(), s = b.staende[nr]; return s ? s.t : null; }, seite.nr);
      log('GW6 Uhr nach dem Laden ' + uhr6 + ' · Stand ' + st6);
      ok('GW6', st6 !== null && uhr6 >= st6 && uhr6 - st6 <= 600, 'Uhr nach dem Laden nicht vom Stand: ' + uhr6 + ' / ' + st6);
      ok('GW6', nach && seite.gh.toepfe.every(P => { const q = nach.toepfe.find(x => x.id === P.id); return q && q.feucht_bis === P.feucht_bis; }), 'feucht_bis nach dem Laden anders als in der Seite');
      log('GW6 nach dem Laden ' + J(kern(nach)));
      ok('GW6', nach && J(kern(nach)) === J(kern(seite.gh)), 'Growhaus nach dem Laden anders: ' + J(kern(nach)));
      const w0 = seite.gh.toepfe.filter(P => P.sorte), w1 = nach ? nach.toepfe.filter(P => P.sorte) : [];
      ok('GW6', w0.every(P => { const q = w1.find(x => x.id === P.id); return q && q.wachs >= P.wachs && q.wachs - P.wachs <= 3600; }), 'Wachstum nach dem Laden nicht vom Stand der Seite: ' + J(w1.map(P => [P.id, P.wachs])));
      // eine Seite ohne Growhaus (Stand vor K2b): nach dem Laden frisch – 2 leere Anfangstöpfe, keine Samen, kein Wasser (zweiter Prüfer K2b, Befund 8)
      await ev(nr => { const k = 'theblock-menue-seiten', b = JSON.parse(localStorage.getItem(k)); const s = b.seiten.find(q => q.nr === nr); delete s.gh; const st = b.staende[nr]; if (st) { delete st.zusatz; st.fassung = 4; st.siegel = window.K3.Spielstand3.siegel(st); } localStorage.setItem(k, JSON.stringify(b)); }, seite.nr);   // MH-M Ü1: Stand vor Ü1 (Fassung 4, ohne zusatz)
      await ev(nr => { window.__menue().fuehre({ art: 'neu_laden', nr }); }, seite.nr);
      await warte(2000); await bereit(); await schritte(4);
      const frisch = await ev(() => { const a = window.__aktionen && window.__aktionen(); return a && a.T.Gh ? a.T.Gh.zustand_lies() : null; });
      log('GW6 Seite ohne Growhaus → ' + J(kern(frisch)));
      ok('GW6', frisch && frisch.toepfe.length === 2 && frisch.toepfe.every(P => !P.sorte) && Object.values(frisch.samen).every(n => n === 0) && frisch.wasser === 0 && !frisch.presse, 'Seite ohne Growhaus lädt nicht frisch: ' + J(kern(frisch)));
    }
    // ---------- GW7 Sprungpunkte ----------
    const orte = await ev(N => N.map(n => { const o = D.orte.find(q => q.n === n); return o ? o.k : null; }), Object.values(SPRUNG));
    log('GW7 ' + J(orte));
    ok('GW7', orte.every(k => k === 'Neu zum Testen'), 'Sprungpunkte nicht in „Neu zum Testen“: ' + J(orte));
    await sprung(SPRUNG.saeen); await schritte(3); await warte(800);
    await page.screenshot({ path: 'growhaus-welt.jpg', type: 'jpeg', quality: 70 }).catch(() => {});
    ok('GW0', !fehler.length, 'Seitenfehler im Lauf: ' + fehler.slice(0, 3).join(' | '));
  } catch (e) { log('ABBRUCH ' + String(e && e.stack || e).slice(0, 600)); }
  await br.close(); ende();
})();
