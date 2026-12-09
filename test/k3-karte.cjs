// THE BLOCK – Prüfung des Karten-Kerns src/k3/karte.js (Strang M, Paket U3a; Auftrag 2026-12-09-1318-u3a; Bauzettel docs/plan/bauzettel-karte-mh.md Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/karte-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-karte.cjs   (KARTE_KERN=<datei> prüft eine verfälschte Fassung, test/k3-karte-mutationen.cjs)
// KA1 Schilder und Gruppen · KA2 Filter · KA3 Erklärung = Aktionsschicht (echte Welt) · KA4 Blinken · KA5 Beschriftung · KA6 Ping · KA7 Minikarte · KA8 rein
// Das Soll steht hier im Test (Bauzettel Abschnitt 4), nicht aus dem Kern abgeschrieben (LM10).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.KARTE_KERN || path.join(ROOT, 'src/k3/karte.js');
const PRUEF = ['KA1', 'KA2', 'KA3', 'KA4', 'KA5', 'KA6', 'KA7', 'KA8'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + e.message.slice(0, 200)); } };

// ---------- Soll (Bauzettel Abschnitt 4, W-U3a-1 … 7) ----------
const GRUPPE_SOLL = {
  essen: ['kneipe', 'hafenkneipe', 'imbiss', 'currywurst', 'cafe', 'baeckerei', 'fleischer', 'fischhalle', 'gaststaette_schale', 'club', 'hotel'],
  einkauf: ['kiosk', 'spaeti', 'supermarkt', 'eckladen', 'discounter', 'kaufhalle', 'drogerie', 'getraenke', 'getraenkemarkt', 'blumen', 'schuhe', 'klamotten', 'buchladen', 'elektro', 'uhren', 'optiker', 'mixtape', 'troedel', 'videothek', 'sexshop', 'baumarkt', 'pfandhaus'],
  dienste: ['bank', 'post', 'friseur', 'reisebuero', 'waschsalon', 'sonnenstudio', 'schuhreparatur', 'fahrschule', 'tattoo', 'amt', 'fitness', 'boxkeller', 'jugendtreff', 'spielhalle', 'wettbuero'],
  auto: ['werkstatt', 'autohaendler', 'tankstelle', 'reifen', 'schrottplatz', 'schlosserei'],
  gesundheit: ['apotheke', 'krankenhaus'],
  unterwegs: ['telefon', 'haltestelle', 'bahnhalt'],
  sonst: ['treff', 'innen', 'lager', 'spedition', 'bootswerft']
};
const GRUPPEN = ['essen', 'einkauf', 'dienste', 'auto', 'waffen', 'gesundheit', 'unterwegs', 'sonst'];
const PING_S = 60, LOESCH_PX = 14, BLINK_S = 0.5, STRASSE_AB = 0.45, NAH_M = 15, ERKL_MAX = 6, MINI_R = 112, MINI_MPM = 0.85;

let K = null;
try { K = require(KERN); if (!K || !K.Karte || !K.gruppe || !K.schild || !K.erklaerung) throw new Error('keine Karte im Modul'); } catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + e.message.slice(0, 120)); }

// echte Welt aus D der Hauptfassung (wie AZ9, U2)
let N = null;
function welt() {
  if (N) return N;
  const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
  const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
  const nw = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
  N = nw(html, 11 * 3600, 1); return N;
}
// Orte wie die Spielschicht (spiel.js Z. 17–33): Läden an der Tür, Krankenhaus, Zellen, Treffs
function orte(D) {
  const W = new Set(((D.k3sw && D.k3sw.haendler) || []).map(h => h.id)), r = [];
  for (const l of D.k3w.laeden) { const t = l.tuer || [l.x, l.y]; r.push({ art: l.art, name: l.name || l.art, x: t[0], y: t[1], L: l.id, waffen: W.has(l.id) }); }
  if (D.k3lb && D.k3lb.krankenhaus) r.push({ art: 'krankenhaus', name: 'Krankenhaus', x: D.k3lb.krankenhaus.x, y: D.k3lb.krankenhaus.y });
  for (const z of D.k3tf.zellen) r.push({ art: 'telefon', name: 'Telefonzelle', x: z.x, y: z.y });
  for (const t of (D.k3rn && D.k3rn.treffs) || []) r.push({ art: 'treff', name: t.name, x: t.x, y: t.y });
  return r;
}
// Soll der Erklärung (Fassung 2 nach dem zweiten Prüfer, Befund 5): was die Aktionsschicht selbst anbietet, wenn die Figur am Ort steht – A.angebote()
// ohne Listengrenze, also jede Handlung mit A.ziele(x) ≠ leer; ohne Lage-, Personen- und Überall-Handlungen (die hängen nicht am Ort)
const NICHT_ORT = new Set(['ueberall', 'person', 'taxi', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam']);
function erklSoll(o, A) {
  const sp = A.T.W.spieler, x0 = sp.x, y0 = sp.y, S = [];
  sp.x = o.x; sp.y = o.y;
  for (const x of A.handlungen) if (x.tue && !NICHT_ORT.has(x.wo) && A.ziele(x).length && !S.includes(x.text)) S.push(x.text);
  sp.x = x0; sp.y = y0; return S;
}

if (K) {
  // ---------- KA1 Schilder und Gruppen ----------
  versuch('KA1', () => {
    const D = welt().D, O = orte(D), arten = new Set(O.map(o => o.art));
    for (const g of Object.keys(GRUPPE_SOLL)) for (const a of GRUPPE_SOLL[g]) { const r = K.gruppe({ art: a }); ok('KA1', r === g, a + ' in Gruppe ' + r + ' statt ' + g); }
    ok('KA1', K.gruppe({ art: 'kneipe', waffen: true }) === 'waffen', 'Waffenhändler (Kneipe mit Waffen) nicht in Gruppe waffen');
    ok('KA1', K.gruppe({ art: 'unbekannt_xy' }) === 'sonst', 'unbekannte Art nicht „sonst“');
    ok('KA1', JSON.stringify(K.GRUPPEN.map(g => g.id)) === JSON.stringify(GRUPPEN), 'Gruppen ≠ Soll: ' + JSON.stringify(K.GRUPPEN.map(g => g.id)));
    const farben = new Set(K.GRUPPEN.map(g => g.farbe)); ok('KA1', farben.size === GRUPPEN.length, 'Gruppenfarben nicht verschieden');
    let ohne = [];
    for (const a of arten) { const s = K.schild({ art: a }); if (!s || !/^[A-ZÄÖÜ§+⌂][a-zäöüß]?$/.test(s.kuerzel || '') || !/^#[0-9a-f]{6}$/i.test(s.farbe || '') || s.gruppe !== K.gruppe({ art: a })) ohne.push(a + ':' + JSON.stringify(s)); }
    ok('KA1', !ohne.length, 'Arten ohne gültiges Schild: ' + ohne.slice(0, 5).join(' '));
    const alleArten = [...Object.values(GRUPPE_SOLL).flat(), 'waffen'], kz = new Map();
    for (const a of alleArten) { const s = K.schild(a === 'waffen' ? { art: 'kneipe', waffen: true } : { art: a }).kuerzel; if (kz.has(s)) ok('KA1', false, 'Kürzel ' + s + ' doppelt: ' + kz.get(s) + ' und ' + a); kz.set(s, a); }
    const sch = K.schild({ art: 'kiosk' }), g = K.GRUPPEN.find(q => q.id === 'einkauf'); ok('KA1', sch.farbe === g.farbe, 'Schildfarbe ≠ Gruppenfarbe');
    const k = new K.Karte({}), sy = k.symbole(O);
    ok('KA1', sy.length === O.length && sy.filter(s => s.o.L).length === D.k3w.laeden.length, 'nicht alle Orte/Läden als Symbol: ' + sy.length + ' von ' + O.length);
    ok('KA1', sy.every(s => s.schild && s.o && s.gruppe), 'Symbol ohne Schild');
    log('KA1 Schilder: ' + arten.size + ' Arten, ' + O.length + ' Orte, davon ' + D.k3w.laeden.length + ' Läden, 8 Gruppen');
  });
  // ---------- KA2 Filter ----------
  versuch('KA2', () => {
    const D = welt().D, O = orte(D), k = new K.Karte({});
    ok('KA2', GRUPPEN.every(g => k.filter()[g] === true), 'Filter nicht alle an beim Start');
    k.setze_filter('einkauf', false);
    const sy = k.symbole(O), n = O.filter(o => K.gruppe(o) === 'einkauf').length;
    ok('KA2', sy.length === O.length - n && !sy.some(s => s.gruppe === 'einkauf'), 'Filter einkauf: ' + sy.length + ' statt ' + (O.length - n));
    ok('KA2', k.sichtbar({ art: 'kiosk' }) === false && k.sichtbar({ art: 'bank' }) === true, 'sichtbar() falsch');
    const j = JSON.parse(JSON.stringify(k.zustand())), k2 = new K.Karte({ zustand: j });
    ok('KA2', k2.filter().einkauf === false && k2.filter().essen === true, 'Filter über JSON verloren');
    k.setze_filter('quatsch', false); ok('KA2', !('quatsch' in k.filter()), 'unbekannte Gruppe angenommen');
    log('KA2 Filter: Einkauf aus → ' + n + ' Symbole weniger, über JSON gleich');
  });
  // ---------- KA3 Erklärung = Aktionsschicht ----------
  versuch('KA3', () => {
    const { D, A } = welt(), O = orte(D), k = new K.Karte({});
    const proben = [];
    for (const art of ['kiosk', 'bank', 'apotheke', 'imbiss', 'werkstatt', 'klamotten', 'kneipe', 'telefon', 'krankenhaus', 'friseur']) { const o = O.find(q => q.art === art); if (o) proben.push(o); }
    const wf = O.find(o => o.waffen); if (wf) proben.push(wf);
    let leer = 0, n = 0; const S0 = { x: A.T.W.spieler.x, y: A.T.W.spieler.y };
    for (const o of proben) {
      const soll = erklSoll(o, A), sp = { x: o.x + 30, y: o.y + 40 }, h = k.hinweis(o, sp, A);
      ok('KA3', A.T.W.spieler.x === S0.x && A.T.W.spieler.y === S0.y, o.art + ': Figur nach dem Hinweis nicht zurück');
      n++; if (!soll.length) leer++;
      ok('KA3', h && h.name === o.name, o.art + ': Name ' + (h && h.name));
      ok('KA3', h && Math.abs(h.abstand_m - 50) < 0.6, o.art + ': Abstand ' + (h && h.abstand_m));
      ok('KA3', h && typeof h.art === 'string' && h.art.length > 1, o.art + ': Art fehlt');
      const ist = (h && h.erklaerung) || [], erw = soll.slice(0, ERKL_MAX);
      ok('KA3', ist.length === erw.length && erw.every(t => ist.includes(t)), o.art + ': Erklärung ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(erw));
      ok('KA3', h && h.mehr === Math.max(0, soll.length - ERKL_MAX), o.art + ': mehr ' + (h && h.mehr) + ' statt ' + Math.max(0, soll.length - ERKL_MAX));
      log('  KA3 ' + o.art + ' ' + (o.L || '') + ': ' + soll.length + ' Handlungen – ' + soll.slice(0, 3).join(' · '));
    }
    ok('KA3', n >= 10 && leer <= 3, 'zu wenige Proben mit Handlungen (' + n + ', leer ' + leer + ') – Prüfung zahnlos (LM22)');
    log('KA3 Erklärung: ' + n + ' Orte, ' + (n - leer) + ' mit Handlungen');
  });
  // ---------- KA4 Blinken ----------
  versuch('KA4', () => {
    const k = new K.Karte({}), z = [];
    for (let t = 0; t < 2; t += 0.25) z.push(k.blink(t) ? 1 : 0);
    ok('KA4', JSON.stringify(z) === '[1,1,0,0,1,1,0,0]', 'Blinkfolge ' + JSON.stringify(z) + ' (Soll 0,5 s an, 0,5 s aus)');
    log('KA4 Blinken: ' + z.join(''));
  });
  // ---------- KA5 Beschriftung ----------
  versuch('KA5', () => {
    const D = welt().D, k = new K.Karte({}), nv = D.namen.filter(n => !n[4]).length, ns = D.namen.filter(n => n[4]).length;
    const b1 = k.beschriftung(D.namen, 0.25), b2 = k.beschriftung(D.namen, 0.6), b3 = k.beschriftung(D.namen, 0.44);
    const z = b => [b.filter(q => q.art === 'viertel').length, b.filter(q => q.art === 'strasse').length];
    ok('KA5', z(b1)[0] === nv && z(b1)[1] === 0, 'weit weg: ' + JSON.stringify(z(b1)));
    ok('KA5', z(b2)[0] === nv && z(b2)[1] === ns, 'Grundansicht 0,6: ' + JSON.stringify(z(b2)) + ' statt ' + nv + '/' + ns);
    ok('KA5', z(b3)[1] === 0, 'unter 0,45 schon Straßen');
    const q = b2.find(x => x.text === D.namen[0][0]); ok('KA5', q && q.x === D.namen[0][1] && q.y === D.namen[0][2], 'Lage des Namens ≠ Daten');
    log('KA5 Beschriftung: ' + nv + ' Viertel immer, ' + ns + ' Straßen ab ' + STRASSE_AB);
  });
  // ---------- KA6 Ping ----------
  versuch('KA6', () => {
    const k = new K.Karte({});
    ok('KA6', k.ping(0) === null, 'Ping beim Start');
    k.klick_rechts(100, 200, 10, 0.6); let p = k.ping(10);
    ok('KA6', p && p.x === 100 && p.y === 200 && Math.abs(p.rest_s - PING_S) < 1e-9, 'Ping setzen: ' + JSON.stringify(p));
    p = k.ping(10 + PING_S - 0.1); ok('KA6', !!p, 'vor ' + PING_S + ' s weg');
    p = k.ping(10 + PING_S + 0.1); ok('KA6', p === null, 'nach ' + PING_S + ' s noch da');
    k.klick_rechts(100, 200, 100, 0.6); k.klick_rechts(300, 50, 101, 0.6); p = k.ping(101);
    ok('KA6', p && p.x === 300 && p.y === 50, 'zweiter Rechtsklick ersetzt nicht: ' + JSON.stringify(p));
    // löschen: Rechtsklick 10 Bildpunkte neben dem Ping bei 0,6 Bildpunkten je Meter (≈ 16,7 m)
    k.klick_rechts(300 + 10 / 0.6, 50, 102, 0.6); ok('KA6', k.ping(102) === null, 'Rechtsklick neben dem Ping löscht nicht');
    k.klick_rechts(300, 50, 103, 0.6); k.klick_rechts(300 + 20 / 0.6, 50, 104, 0.6); p = k.ping(104);
    ok('KA6', p && Math.abs(p.x - (300 + 20 / 0.6)) < 1e-6, '20 Bildpunkte daneben löscht statt neu zu setzen');
    ok('KA6', p && p.spieler === 'ich' && typeof p.farbe === 'string', 'Ping ohne Spieler/Farbe (Mehrspieler)');
    const j = JSON.parse(JSON.stringify(k.zustand())), k2 = new K.Karte({ zustand: j }); const p2 = k2.ping(104);
    ok('KA6', p2 && p2.x === p.x, 'Ping über JSON verloren');
    ok('KA6', !('ziel' in k) && typeof k.ziel === 'undefined', 'Karten-Kern führt ein Ziel (Ping darf kein Ziel setzen)');
    log('KA6 Ping: setzen, ' + PING_S + ' s, ersetzen, löschen ≤ ' + LOESCH_PX + ' px');
  });
  // ---------- KA7 Minikarte ----------
  versuch('KA7', () => {
    const k = new K.Karte({}), s = { x: 1000, y: 1000 };
    let m = k.mini(s, 0, { x: 1050, y: 1000 });
    ok('KA7', m.innen && Math.abs(m.sx - 50 * MINI_MPM) < 1e-6 && Math.abs(m.sy) < 1e-6, 'innen ohne Drehung: ' + JSON.stringify(m));
    m = k.mini(s, Math.PI / 2, { x: 1050, y: 1000 });
    ok('KA7', m.innen && Math.abs(m.sx) < 1e-6 && Math.abs(m.sy + 50 * MINI_MPM) < 1e-6, 'gedreht (Gier 90°): ' + JSON.stringify(m));
    m = k.mini(s, 0, { x: 1000, y: 1000 + 200 });
    ok('KA7', !m.innen && Math.abs(m.winkel - Math.PI / 2) < 1e-6 && Math.abs(Math.hypot(m.sx, m.sy) - MINI_R) < 1e-6, 'außen: Randpfeil ' + JSON.stringify(m));
    m = k.mini(s, 0, { x: 1000 + MINI_R / MINI_MPM - 1, y: 1000 }); ok('KA7', m.innen, 'knapp innen als außen');
    log('KA7 Minikarte: innen/Randpfeil, Drehung mit der Kamera');
  });
  // ---------- KA8 rein ----------
  versuch('KA8', () => {
    const lauf = () => { const k = new K.Karte({}); k.setze_filter('auto', false); k.klick_rechts(5, 6, 1, 0.6); const r = []; for (let t = 0; t < 3; t += 0.3) r.push([k.blink(t), k.ping(t)]); return JSON.stringify([r, k.zustand()]); };
    ok('KA8', lauf() === lauf(), 'zweimal verschieden');
    const s = fs.readFileSync(KERN, 'utf8').replace(/\/\/[^\n]*/g, '');
    for (const [re, w] of [[/document\./, 'document'], [/window\.(?!K3)/, 'window'], [/localStorage/, 'localStorage'], [/Math\.random/, 'Math.random'], [/Date\.now|new Date|performance\./, 'Uhr des Rechners']])
      ok('KA8', !re.test(s), 'Kern benutzt ' + w);
    log('KA8 rein: zweimal gleich, keine Seite, keine Rechneruhr, kein Zufall');
  });
}

const z = [];
for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 700) : '')); }
const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün');
for (const l of z) log(l);
const rot = PRUEF.filter(n => !(E[n] && !E[n].length));
console.log('ROT: ' + rot.join(','));
if (process.env.BELEG) fs.writeFileSync(process.env.BELEG, beleg.join('\n') + '\n');
process.exitCode = rot.length ? 1 : 0;
