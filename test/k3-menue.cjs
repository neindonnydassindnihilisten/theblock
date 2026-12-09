// THE BLOCK – Prüfung des Menü-Kerns src/k3/menue.js (Strang M, Paket U1; Auftrag 2026-12-09-0818-u1; Bauzettel docs/plan/bauzettel-menue-mh.md Abschnitt 4).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/menue-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-menue.cjs [--ohne-welt]   (MENUE_KERN=<datei> prüft eine verfälschte Fassung, test/k3-menue-mutationen.cjs)
// MN1 Hauptmenü · MN2 Pause · MN3 Befehle · MN4 Einstellungen · MN5 Seitenbuch (mit echter Welt aus D der Hauptfassung) · MN6 Tasten · MN7 ohne Seite, Zufall, Buchung
// Das Soll steht hier im Test (aus Plan und Entscheidungen), nicht aus dem Kern abgeschrieben (LM10).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.MENUE_KERN || path.join(ROOT, 'src/k3/menue.js');
const OHNE_WELT = process.argv.includes('--ohne-welt');
const PRUEF = ['MN1', 'MN2', 'MN3', 'MN4', 'MN5', 'MN6', 'MN7'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + e.message.slice(0, 200)); } };

// ---------- Soll (Plan U: mechaniken-plan.md Abschnitt 4; Entscheidung 09.12., 00:19 und 00:36) ----------
const SOLL_HAUPT = ['neu', 'weiter', 'laden', 'einst', 'beenden'];                       // Neues Spiel, Weiterspielen, Laden, Einstellungen, Beenden
const SOLL_PAUSE = ['weiter', 'speichern', 'laden', 'fortschritt', 'einst', 'haupt', 'beenden'];   // U3c: „Fortschritt“ nach „Laden“ (W-U3c-1)
const SOLL_REITER = ['grafik', 'ton', 'tasten', 'sicht'];
const VOLL_MAX = 4;                                                                     // Bauzettel Annahme 3 (0,58 MB je Stand, ~5 MB Speicher)
const ids = L => L.map(e => e.id);
const an = (L, id) => { const e = L.find(x => x.id === id); return e ? !!e.an : null; };
const standMini = (t, saat = 1) => ({ fassung: 4, saat, t, ort: { x: 1, y: 2 }, teile: { uhr: { t } } });

let M = null;
try { M = require(KERN); if (!M || !M.Menue) throw new Error('kein Menue im Modul'); } catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + e.message.slice(0, 120)); }

if (M) {
  const neuesMenue = (o = {}) => {
    let buch = o.buch || M.neues_buch();
    return { m: new M.Menue({ zustand: o.zustand || 'haupt', einst: o.einst || M.vorgabe(), frisch: () => (o.frisch !== undefined ? o.frisch : true), kann_speichern: () => o.kann || { ok: false, grund: 'keine_wohnung' }, buch: () => buch }), set buch(b) { buch = b; } };
  };
  const mitSeite = () => { let b = M.neues_buch(); b = M.seite_neu(b, standMini(100), { echt: '2026-12-09 08:00', bar_pf: 100 }).buch; return b; };

  // ---------- MN1 Hauptmenü ----------
  versuch('MN1', () => {
    const { m } = neuesMenue(); const L = m.eintraege();
    ok('MN1', m.zustand === 'haupt', 'Start nicht im Hauptmenü: ' + m.zustand);
    ok('MN1', JSON.stringify(ids(L)) === JSON.stringify(SOLL_HAUPT), 'Einträge ' + ids(L).join(','));
    ok('MN1', an(L, 'neu') === true && an(L, 'einst') === true && an(L, 'beenden') === true, 'Neu/Einst/Beenden nicht an');
    ok('MN1', an(L, 'weiter') === false && an(L, 'laden') === false, 'Weiter/Laden ohne Seite an');
    ok('MN1', L.every(e => typeof e.t === 'string' && e.t.length > 0), 'Eintrag ohne Text');
    const m2 = neuesMenue({ buch: mitSeite() }).m, L2 = m2.eintraege();
    ok('MN1', an(L2, 'weiter') === true && an(L2, 'laden') === true, 'Weiter/Laden mit Seite nicht an');
    // nur Reste (kein voller Stand) ⇒ Weiterspielen grau, Laden an (zeigt die Reste)
    let b = M.neues_buch(); b = M.seite_neu(b, standMini(1), {}, 0).buch;
    const L3 = neuesMenue({ buch: b }).m.eintraege();
    ok('MN1', an(L3, 'weiter') === false, 'Weiter an, obwohl keine volle Seite');
    log('MN1 Hauptmenü: ' + ids(L).join(', '));
  });

  // ---------- MN2 Pause ----------
  versuch('MN2', () => {
    const { m } = neuesMenue({ zustand: 'spiel', frisch: false, buch: mitSeite() });
    ok('MN2', m.zustand === 'spiel', 'Zustand spiel nicht gesetzt');
    const b = m.zurueck(); ok('MN2', b && b.art === 'pause' && m.zustand === 'pause', 'Esc im Spiel öffnet die Pause nicht: ' + JSON.stringify(b));
    const L = m.eintraege();
    ok('MN2', JSON.stringify(ids(L)) === JSON.stringify(SOLL_PAUSE), 'Pause-Einträge ' + ids(L).join(','));
    const s = L.find(e => e.id === 'speichern');
    ok('MN2', s && s.an === false && s.grund === 'keine_wohnung', 'Speichern nicht grau mit Grund: ' + JSON.stringify(s));
    const m2 = neuesMenue({ zustand: 'spiel', frisch: false, kann: { ok: true } }).m; m2.zurueck();
    ok('MN2', an(m2.eintraege(), 'speichern') === true, 'Speichern trotz ok grau');
    // Esc in der Pause = weiter
    const w = m.zurueck(); ok('MN2', w && w.art === 'weiter' && m.zustand === 'spiel', 'Esc in der Pause nicht weiter: ' + JSON.stringify(w));
    // Unterseiten: eine Stufe zurück
    m.zurueck(); m.waehle('einst'); ok('MN2', m.zustand === 'einst', 'Einstellungen nicht geöffnet');
    ok('MN2', JSON.stringify(m.reiter_liste()) === JSON.stringify(SOLL_REITER), 'Reiter ' + JSON.stringify(m.reiter_liste && m.reiter_liste()));
    m.zurueck(); ok('MN2', m.zustand === 'pause', 'Esc aus Einstellungen nicht zur Pause: ' + m.zustand);
    m.waehle('laden'); ok('MN2', m.zustand === 'laden', 'Laden-Seite nicht geöffnet'); m.zurueck(); ok('MN2', m.zustand === 'pause', 'Esc aus Laden nicht zur Pause');
    // Hauptmenü und Beenden aus laufender Welt nur über Rückfrage
    const h = m.waehle('haupt'); ok('MN2', h === null && m.zustand === 'frage', 'Hauptmenü ohne Rückfrage: ' + JSON.stringify(h) + ' ' + m.zustand);
    ok('MN2', JSON.stringify(ids(m.eintraege())) === '["ja","nein"]', 'Rückfrage-Einträge ' + ids(m.eintraege()));
    m.waehle('nein'); ok('MN2', m.zustand === 'pause', 'Nein führt nicht zurück');
    m.waehle('haupt'); const j = m.waehle('ja'); ok('MN2', j && j.art === 'hauptmenue' && m.zustand === 'haupt', 'Ja führt nicht ins Hauptmenü: ' + JSON.stringify(j));
    // im Hauptmenü nach laufender Welt: Neues Spiel lädt die Seite neu (Welt nicht frisch)
    const n = m.waehle('neu'); ok('MN2', n && n.art === 'neu_laden' && n.ziel === 'neu', 'Neues Spiel aus laufender Welt: ' + JSON.stringify(n));
    // Beenden aus der Pause: Rückfrage, dann beendet; aus beendet zurück ins Hauptmenü
    const m3 = neuesMenue({ zustand: 'spiel', frisch: false }).m; m3.zurueck();
    ok('MN2', m3.waehle('beenden') === null && m3.zustand === 'frage', 'Beenden ohne Rückfrage');
    const be = m3.waehle('ja'); ok('MN2', be && be.art === 'beenden' && m3.zustand === 'beendet', 'Beenden nach Ja: ' + JSON.stringify(be));
    ok('MN2', JSON.stringify(ids(m3.eintraege())) === '["haupt"]', 'beendet: Einträge ' + ids(m3.eintraege()));
    // Pause hält die Welt: Einstellung, Vorgabe ja (mehrspieler.md Regel 7)
    ok('MN2', M.vorgabe().pause_haelt_welt === true, 'pause_haelt_welt nicht Vorgabe');
    log('MN2 Pause: ' + SOLL_PAUSE.join(', ') + '; Rückfrage bei Hauptmenü und Beenden');
  });

  // ---------- MN3 Befehle ----------
  versuch('MN3', () => {
    const m = neuesMenue({ buch: mitSeite() }).m;
    const s = m.waehle('neu'); ok('MN3', s && s.art === 'start' && m.zustand === 'spiel', 'Neues Spiel (frisch): ' + JSON.stringify(s));
    const m2 = neuesMenue({ buch: mitSeite() }).m; const w = m2.waehle('weiter');
    ok('MN3', w && w.art === 'laden' && w.nr === 1, 'Weiterspielen (frisch) lädt nicht Seite 1: ' + JSON.stringify(w));
    const m3 = neuesMenue({ buch: mitSeite(), frisch: false }).m; const w3 = m3.waehle('weiter');
    ok('MN3', w3 && w3.art === 'neu_laden' && w3.ziel === 'laden' && w3.nr === 1, 'Weiterspielen (nicht frisch): ' + JSON.stringify(w3));
    const m4 = neuesMenue({ buch: mitSeite() }).m; m4.waehle('laden'); const L = m4.eintraege();
    ok('MN3', L.some(e => e.id === 'seite:1' && e.an), 'Laden-Liste ohne Seite 1: ' + ids(L));
    const l = m4.waehle('seite:1'); ok('MN3', l && l.art === 'laden' && l.nr === 1, 'Seite 1 laden: ' + JSON.stringify(l));
    // grauer Eintrag ⇒ kein Befehl
    const m5 = neuesMenue().m; ok('MN3', m5.waehle('weiter') === null && m5.zustand === 'haupt', 'grauer Eintrag gibt Befehl');
    const m6 = neuesMenue({ zustand: 'spiel', frisch: false }).m; m6.zurueck(); ok('MN3', m6.waehle('speichern') === null, 'graues Speichern gibt Befehl');
    const m7 = neuesMenue({ zustand: 'spiel', frisch: false, kann: { ok: true } }).m; m7.zurueck(); const sp = m7.waehle('speichern');
    ok('MN3', sp && sp.art === 'speichern', 'Speichern: ' + JSON.stringify(sp));
    // nach dem Speichern: Seite zeigen, dann zurück zur Pause
    m7.zeige_seite(1); ok('MN3', m7.zustand === 'seite', 'Seite nicht gezeigt'); m7.zurueck(); ok('MN3', m7.zustand === 'pause', 'nach der Seite nicht zur Pause');
    // Speichern aus dem Spiel heraus (Handlung E): Seite, dann Zurück ⇒ wieder im Spiel (Befund 7)
    const ms = neuesMenue({ zustand: 'spiel', frisch: false }).m; ms.zeige_seite(2); ok('MN3', ms.zustand === 'seite', 'Seite aus dem Spiel nicht gezeigt');
    const zs = ms.zurueck(); ok('MN3', zs && zs.art === 'weiter' && ms.zustand === 'spiel', 'Seite aus dem Spiel führt nicht zurück ins Spiel: ' + JSON.stringify(zs));
    // Laden aus der Pause in laufender Welt: Rückfrage, Nein zurück zur Liste, Ja lädt neu (Befund 4)
    const ml = neuesMenue({ zustand: 'spiel', frisch: false, buch: mitSeite() }).m; ml.zurueck(); ml.waehle('laden');
    ok('MN3', ml.waehle('seite:1') === null && ml.zustand === 'frage', 'Laden aus laufender Welt ohne Rückfrage: ' + ml.zustand);
    ml.waehle('nein'); ok('MN3', ml.zustand === 'laden', 'Nein führt nicht zur Liste: ' + ml.zustand);
    ml.waehle('seite:1'); const lj = ml.waehle('ja'); ok('MN3', lj && lj.art === 'neu_laden' && lj.nr === 1, 'Ja lädt nicht neu: ' + JSON.stringify(lj));
    const m8 = neuesMenue({ zustand: 'spiel', frisch: false }).m; m8.zurueck(); const we = m8.waehle('weiter'); ok('MN3', we && we.art === 'weiter' && m8.zustand === 'spiel', 'Pause → Weiter');
    const m9 = neuesMenue().m; const bb = m9.waehle('beenden'); ok('MN3', bb && bb.art === 'beenden' && m9.zustand === 'beendet', 'Beenden aus dem Hauptmenü (frisch, ohne Rückfrage): ' + JSON.stringify(bb));
    const h = m9.waehle('haupt'); ok('MN3', h && h.art === 'hauptmenue' && m9.zustand === 'haupt', 'aus beendet zurück: ' + JSON.stringify(h));
    ok('MN3', m9.waehle('gibtsnicht') === null, 'unbekannter Eintrag gibt Befehl');
    log('MN3 Befehle: start, laden, neu_laden, speichern, weiter, beenden, hauptmenue');
  });

  // ---------- MN4 Einstellungen ----------
  versuch('MN4', () => {
    const v = M.vorgabe(); ok('MN4', M.gueltig(v), 'Vorgabe ungültig');
    ok('MN4', v.grafik.aufl === 1 && v.ton.gesamt >= 0 && v.ton.gesamt <= 1 && v.ton.stumm === false && [0, 1, 2].includes(v.sicht.start), 'Vorgabe-Werte ' + JSON.stringify(v));
    const fall = (pfad, wert, soll) => { const r = M.setze(v, pfad, wert); ok('MN4', !!r.ok === soll, pfad + '=' + JSON.stringify(wert) + ' → ' + JSON.stringify(r.ok) + ' (Soll ' + soll + ')');
      if (r.ok) { const [a, b] = pfad.split('.'); ok('MN4', r.einst[a][b] === wert, pfad + ' nicht gesetzt'); ok('MN4', r.einst !== v, 'setze ändert das Original statt einer Kopie'); }
      else ok('MN4', JSON.stringify(M.vorgabe()) === JSON.stringify(v), 'Ablehnung hat etwas geändert'); };
    for (const a of [1, 0.75, 0.5]) fall('grafik.aufl', a, true);
    for (const a of [0.3, 2, '1', null]) fall('grafik.aufl', a, false);
    for (const t of [0, 0.5, 1]) fall('ton.gesamt', t, true);
    for (const t of [-0.1, 1.1, 0.55, 'x']) fall('ton.gesamt', t, false);
    fall('ton.stumm', true, true); fall('ton.stumm', 1, false);
    for (const s of [0, 1, 2]) fall('sicht.start', s, true);
    for (const s of [3, -1, 1.5]) fall('sicht.start', s, false);          // 3 = Flug (Werkzeug), keine Startsicht
    fall('gibts.nicht', 1, false);
    // Lautstärke-Schritte im Menü (+/− je 10 %)
    const m = neuesMenue().m; m.waehle('einst'); m.reiter = 'ton'; const vor = m.einst.ton.gesamt; const r = m.waehle('ton:-');
    ok('MN4', r && r.art === 'einst' && Math.abs(r.einst.ton.gesamt - Math.max(0, vor - 0.1)) < 1e-9, 'ton:- ' + JSON.stringify(r && r.einst && r.einst.ton));
    m.reiter = 'grafik'; const g = m.waehle('aufl:0.5'); ok('MN4', g && g.einst.grafik.aufl === 0.5 && m.einst.grafik.aufl === 0.5, 'aufl:0.5 im Menü');
    m.reiter = 'sicht'; const si = m.waehle('sicht:2'); ok('MN4', si && si.einst.sicht.start === 2, 'sicht:2 im Menü');
    // JSON hin und zurück; kaputt ⇒ Vorgaben
    const e1 = M.setze(v, 'ton.gesamt', 0.3).einst, t = JSON.stringify(e1);
    ok('MN4', JSON.stringify(M.lies_einst(t)) === t, 'JSON hin und zurück');
    for (const k of ['', 'kaputt{', '{"grafik":{"aufl":7}}', 'null', '[]']) ok('MN4', JSON.stringify(M.lies_einst(k)) === JSON.stringify(M.vorgabe()), 'kaputt „' + k + '“ ⇒ nicht Vorgaben');
    log('MN4 Einstellungen: Auflösung 100/75/50 %, Lautstärke 0–100 % in 10er-Schritten, stumm, Startsicht 0–2');
  });

  // ---------- MN5 Seitenbuch ----------
  versuch('MN5', () => {
    let b = M.neues_buch(); const abg = [];
    for (let i = 1; i <= 7; i++) { const r = M.seite_neu(b, standMini(i * 100), { echt: '2026-12-09 0' + i + ':00', bar_pf: i }); b = r.buch; ok('MN5', r.nr === i, 'Nummer ' + r.nr + ' statt ' + i); abg.push(...r.abgefallen); }
    ok('MN5', b.seiten.length === 7, 'Reste: ' + b.seiten.length + ' statt 7');
    const voll = b.seiten.filter(s => M.voll(b, s.nr)).map(s => s.nr);
    ok('MN5', JSON.stringify(voll) === JSON.stringify([4, 5, 6, 7]), 'volle Seiten ' + JSON.stringify(voll) + ' (Soll die jüngsten ' + VOLL_MAX + ')');
    ok('MN5', JSON.stringify(abg) === JSON.stringify([1, 2, 3]), 'abgefallen ' + JSON.stringify(abg));
    ok('MN5', M.juengste_volle(b) === 7, 'jüngste volle ' + M.juengste_volle(b));
    ok('MN5', M.voll(b, 1) === null && M.voll(b, 7) && M.voll(b, 7).t === 700, 'voll(1)/voll(7)');
    ok('MN5', b.seiten.every(s => s.echt && Number.isInteger(s.t) && s.ort), 'Rest ohne Angaben');
    // Platzgrenze von außen (Speicher voll): Grenze 1 ⇒ nur die jüngste voll
    const r1 = M.seite_neu(b, standMini(800), {}, 1); ok('MN5', r1.buch.seiten.filter(s => M.voll(r1.buch, s.nr)).length === 1, 'Grenze 1 nicht eingehalten');
    // JSON (Speicher des Browsers) hin und zurück; kaputt ⇒ leeres Buch
    const t = JSON.stringify(b); ok('MN5', JSON.stringify(M.lies_buch(t)) === t, 'Buch JSON hin und zurück');
    for (const k of ['', '{x', '{"seiten":3}', 'null']) ok('MN5', M.lies_buch(k).seiten.length === 0, 'kaputtes Buch „' + k + '“');
    // Original bleibt (Wertkopie, F81)
    const b0 = M.neues_buch(); M.seite_neu(b0, standMini(1), {}); ok('MN5', b0.seiten.length === 0, 'seite_neu ändert das alte Buch');
    const st1 = standMini(5), r5 = M.seite_neu(M.neues_buch(), st1, {}); st1.t = 999; st1.ort.x = 99; ok('MN5', M.voll(r5.buch, r5.nr).t === 5 && M.voll(r5.buch, r5.nr).ort.x === 1, 'Seite hängt am Stand des Aufrufers (keine Wertkopie, F81)');
    log('MN5 Seitenbuch: 7 Speicherungen → 7 Reste, voll ' + voll.join(','));
  });
  // MN5 mit echter Welt: Stand aus der Seite (über Text wie im Speicher des Browsers) in eine frische Welt gleicher Saat
  if (!OHNE_WELT) versuch('MN5', () => {
    const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
    const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
    const nw = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
    const A = nw(html, 14, 1).T, B = nw(html, 14, 1).T;
    const r = A.Sp.speichere({ entwickler: true }); ok('MN5', r.ok, 'speichern in Node: ' + r.grund);
    let buch = M.seite_neu(M.neues_buch(), r.stand, { echt: 'x' }).buch;
    buch = M.lies_buch(JSON.stringify(buch));
    const st = M.voll(buch, M.juengste_volle(buch)); const l = B.Sp.lade(st);
    ok('MN5', l.ok, 'laden: ' + l.grund);
    const a = JSON.stringify(A.Sp.lies()), c = JSON.stringify(B.Sp.lies());
    ok('MN5', a === c, 'lies() nach dem Laden ungleich (' + a.length + ' / ' + c.length + ' Zeichen)');
    const s0 = buch.seiten[0]; ok('MN5', s0.t === r.stand.t && s0.ort.x === r.stand.ort.x, 'Rest trägt Zeit/Ort des Stands nicht');
    log('MN5 echte Welt: Stand ' + JSON.stringify(st).length + ' Zeichen, über die Seite geladen, lies() gleich');
  });

  // ---------- MN6 Tasten ----------
  // freie Taste seit U2 KeyJ (KeyI ist jetzt „Ins Portemonnaie sehen“, Bauzettel U2 Abschnitt 1.5) – gleich streng; dazu: I und X tragen ihre Bedeutung
  versuch('MN6', () => {
    const v = M.vorgabe(), G = M.GRUND.map(g => g.code);
    for (const c of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyE', 'KeyF', 'KeyL', 'KeyM', 'Space', 'KeyZ', 'KeyI']) ok('MN6', G.includes(c), 'Grundbelegung ohne ' + c);
    ok('MN6', M.uebersetze(v, 'KeyW') === 'KeyW' && M.uebersetze(v, 'KeyJ') === 'KeyJ', 'Vorgabe übersetzt nicht 1:1');
    const r = M.belege(v, 'KeyW', 'KeyJ'); ok('MN6', r.ok, 'W→J abgelehnt: ' + r.grund);
    ok('MN6', M.uebersetze(r.einst, 'KeyJ') === 'KeyW', 'J bedeutet nicht W');
    ok('MN6', M.uebersetze(r.einst, 'KeyW') === null, 'W nach Umbelegung nicht frei');
    ok('MN6', M.uebersetze(v, 'KeyJ') === 'KeyJ', 'Original geändert');
    // Doppelbelegung ⇒ Tausch: S auf J legen, wo J schon W ist ⇒ W bekommt S
    const t = M.belege(r.einst, 'KeyS', 'KeyJ'); ok('MN6', t.ok && t.getauscht === 'KeyW', 'kein Tausch: ' + JSON.stringify(t.getauscht));
    ok('MN6', M.uebersetze(t.einst, 'KeyJ') === 'KeyS' && M.uebersetze(t.einst, 'KeyS') === 'KeyW', 'Tausch falsch');
    // Taste einer anderen Bedeutung der Grundbelegung (D ist rechts): W auf D ⇒ Tausch, D-Bedeutung auf W
    const d = M.belege(v, 'KeyW', 'KeyD'); ok('MN6', d.ok && M.uebersetze(d.einst, 'KeyD') === 'KeyW' && M.uebersetze(d.einst, 'KeyW') === 'KeyD', 'W↔D: ' + JSON.stringify(d));
    for (const g of ['Escape', 'Digit1', 'Digit2', 'Digit3', 'Digit4']) { const x = M.belege(v, 'KeyW', g); ok('MN6', !x.ok, g + ' nicht gesperrt'); }
    ok('MN6', !M.belege(v, 'KeyY', 'KeyJ').ok, 'unbekannte Bedeutung angenommen');
    for (const g of ['KeyX', 'KeyH', 'KeyU', 'KeyO', 'Digit5', 'Enter', 'KeyP']) { const x = M.belege(v, 'KeyW', g); ok('MN6', !x.ok && x.grund === 'belegt', g + ' (von anderer Schicht belegt) angenommen: ' + JSON.stringify(x.grund)); }
    // auf sich selbst zurück ⇒ Eintrag weg
    const z = M.belege(r.einst, 'KeyW', 'KeyW'); ok('MN6', z.ok && M.uebersetze(z.einst, 'KeyW') === 'KeyW' && M.uebersetze(z.einst, 'KeyJ') === 'KeyJ', 'zurück auf W');
    const zz = M.tasten_zurueck(t.einst); ok('MN6', G.every(c => M.uebersetze(zz, c) === c), 'Zurücksetzen');
    ok('MN6', M.gueltig(t.einst) && JSON.stringify(M.lies_einst(JSON.stringify(t.einst))) === JSON.stringify(t.einst), 'umbelegte Einstellung nicht gültig/JSON');
    // im Menü: Taste wählen, dann neue Taste drücken
    const m = neuesMenue().m; m.waehle('einst'); m.reiter = 'tasten';
    ok('MN6', m.eintraege().some(e => e.id === 'taste:KeyW'), 'Tasten-Reiter ohne W');
    ok('MN6', m.waehle('taste:KeyW') === null && m.zustand === 'warte_taste', 'Warten auf Taste fehlt');
    const b = m.taste('KeyJ'); ok('MN6', b && b.art === 'einst' && M.uebersetze(b.einst, 'KeyJ') === 'KeyW' && m.zustand === 'einst', 'Menü-Umbelegung: ' + JSON.stringify(b));
    m.waehle('taste:KeyS'); const f = m.taste('Escape'); ok('MN6', f === null && m.zustand === 'einst', 'Esc beim Warten bricht nicht ab');
    log('MN6 Tasten: Umbelegung, Tausch, gesperrt Esc/1–4, Zurücksetzen');
  });
}

// ---------- MN7 statisch: keine Seite, kein Zufall, keine Buchung ----------
versuch('MN7', () => {
  if (!fs.existsSync(KERN)) { ok('MN7', false, 'Kern fehlt'); return; }
  const s = fs.readFileSync(KERN, 'utf8').replace(/\/\/[^\n]*/g, '');
  for (const [re, w] of [[/document\./, 'document'], [/window\.(?!K3)/, 'window'], [/localStorage/, 'localStorage'], [/Math\.random/, 'Math.random'], [/schoepfe|vernichte|buche\(/, 'Buchung'], [/Date\.now|new Date/, 'Uhr des Rechners']])
    ok('MN7', !re.test(s), 'Kern benutzt ' + w);
});

const z = [];
for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 700) : '')); }
const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün');
for (const l of z) log(l);
const rot = PRUEF.filter(n => !(E[n] && !E[n].length));
log('ROT: ' + rot.join(' '));
process.exitCode = gruen === PRUEF.length ? 0 : 1;
log('EXIT ' + process.exitCode + ' · Kern ' + path.relative(ROOT, KERN));
if (!process.env.MENUE_KERN) fs.writeFileSync(path.join(ROOT, 'art/karte3/menue-lauf.txt'), beleg.join('\n') + '\n');
