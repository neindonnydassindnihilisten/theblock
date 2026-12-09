// THE BLOCK – Prüfung des Beutel-Kerns src/k3/beutel.js (Strang M, Paket U3b; Auftrag 2026-12-09-1418-u3b; Bauzettel docs/plan/bauzettel-beutel-mh.md Abschnitt 5).
// Vor dem Kern geschrieben (Regel 14; Ausgangswert ohne Kern: art/karte3/beutel-ausgangswert.txt).
// Aufruf: node --max-old-space-size=6000 test/k3-beutel.cjs   (BEUTEL_KERN=<datei> prüft eine verfälschte Fassung, test/k3-beutel-mutationen.cjs)
// Alle Prüfungen auf der echten Welt aus D der Hauptfassung (nodeWelt aus test/k3-aktionen-welt.cjs); ausgeführt wird über die Aktionsschicht (A.tue).
// BT1 Waffen · BT2 Währung · BT3 Sammlung · BT4 Stand · BT5 Bedienung · BT6 Hörer und Ziel · BT7 rein · BT8 jede Waffe per Klick
// Das Soll kommt aus den Kernen (Sw.hand(), G.stand, I.gewicht() …) oder steht hier (Bauzettel Abschnitt 4) – nie aus dem geprüften Kern (LM10, LM14, LM28).
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const KERN = process.env.BEUTEL_KERN || path.join(ROOT, 'src/k3/beutel.js');
const PRUEF = ['BT1', 'BT2', 'BT3', 'BT4', 'BT5', 'BT6', 'BT7', 'BT8'];
const E = {}, beleg = [];
const ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };
const log = t => { beleg.push(t); console.log(t); };
const versuch = (n, f) => { try { f(); } catch (e) { ok(n, false, 'Ausnahme: ' + String(e && e.stack || e).slice(0, 260)); } };
const J = x => JSON.stringify(x);

// ---------- Soll (Bauzettel Abschnitt 4) ----------
const REITER = ['waffen', 'waehrung', 'sammlung', 'stand'];
const HOER_M = 25;

let B = null;
try { delete require.cache[require.resolve(KERN)]; B = require(KERN); if (!B || !B.lies || !B.Beutel || !B.hoerer || !B.ziel) throw new Error('kein Beutel im Modul'); }
catch (e) { for (const n of PRUEF) ok(n, false, 'Kern fehlt: ' + String(e.message).slice(0, 120)); }

const html = fs.readFileSync(path.join(ROOT, 'dist/der-block-spiel-raster-stadt.html'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'test/k3-aktionen-welt.cjs'), 'utf8');
const nodeWelt = new Function('require', 'path', 'ROOT', src.slice(src.indexOf('function nodeWelt'), src.indexOf('// Angebote, die nur')) + '\nreturn nodeWelt;')(require, path, ROOT);
const welt = () => nodeWelt(html, 11 * 3600, 1);   // 11 Uhr: Läden offen, Telefone klingeln

if (B) {
  // gemeinsame Hilfen: Hand laut Kernen (wie anzeige.js lies – Schuss, sonst Wurf, sonst Nahkampf)
  const handKern = T => T.Sw.hand() || T.Wf.hand() || T.K.hand();
  const W_NAH = T => Object.keys(T.K.R.waffen), W_SCH = T => Object.keys(T.Sw.R.waffen), W_WURF = T => Object.keys(T.Wf.R.waffen);

  // ---------- BT1 Waffen ----------
  versuch('BT1', () => {
    const N = welt(), T = N.T, A = N.A;
    let b = B.lies(T);
    ok('BT1', b.waffen && b.waffen.length === 1 && b.waffen[0].w === 'faust' && b.waffen[0].hand === true && !b.waffen[0].klick, 'frische Welt: nur Faust in der Hand, ohne Klick: ' + J(b.waffen));
    T.Sw.gib('pistole', 2); T.K.nimm('messer'); T.Wf.gib('flasche', 3); T.Wf.gib('molli', 1); T.Wf.gib('molli', 1); T.Wf.werfe && 0;
    // eine Wurfwaffe ohne Stück: im Inventar von Polizei II steht sie, Stück 0 (Wf.besitzt falsch) – darf nicht erscheinen
    T.Wf.gib('granate', 1); T.Wf.n.set('granate', 0);
    b = B.lies(T);
    const soll = ['faust', ...W_NAH(T).filter(w => w !== 'faust' && T.K.besitzt(w)), ...W_SCH(T).filter(w => T.Sw.besitzt(w)), ...W_WURF(T).filter(w => T.Wf.besitzt(w))];
    ok('BT1', J(b.waffen.map(x => x.w)) === J(soll), 'Liste/Reihenfolge ≠ Besitz der Kerne: ' + J(b.waffen.map(x => x.w)) + ' Soll ' + J(soll));
    const P = b.waffen.find(x => x.w === 'pistole'), M = T.Sw.munition('pistole');
    ok('BT1', P && P.art === 'schuss' && P.mag === M.mag && P.vorrat === M.vorrat, 'Pistole Magazin/Vorrat ≠ Kern ' + J(M) + ': ' + J(P));
    const F = b.waffen.find(x => x.w === 'flasche'), Mo = b.waffen.find(x => x.w === 'molli');
    ok('BT1', F && F.art === 'wurf' && F.stueck === 3 && Mo && Mo.stueck === T.Wf.stueck('molli'), 'Wurf-Stückzahl ≠ Kern: ' + J(F) + ' ' + J(Mo));
    ok('BT1', b.waffen.find(x => x.w === 'messer') && b.waffen.find(x => x.w === 'messer').art === 'nah', 'Messer nicht als Nahkampf');
    // Hand: genau eine, = Kerne; Klick auf eine andere = waffe_waehlen mit dieser Waffe; ausgeführt über die Aktionsschicht
    for (const w of ['pistole', 'flasche', 'messer', 'faust']) {
      const e = B.lies(T).waffen.find(x => x.w === w);
      ok('BT1', e && e.klick && e.klick.h === 'waffe_waehlen' && e.klick.arg === w, 'Klick auf ' + w + ': ' + J(e && e.klick));
      const r = A.tue(e.klick.h, null, e.klick.arg);
      ok('BT1', r.ok && handKern(T) === w, w + ' per Klick: ' + J(r).slice(0, 100) + ', Hand im Kern ' + handKern(T));
      const n = B.lies(T).waffen.filter(x => x.hand);
      ok('BT1', n.length === 1 && n[0].w === handKern(T) && !n[0].klick, 'Hand im Beutel ≠ Kern nach ' + w + ': ' + J(n));
    }
    // Hand nach dem letzten Wurf-Stück: Wurf weg aus Liste, Hand laut Kern
    A.tue('waffe_waehlen', null, 'molli'); T.Wf.n.set('molli', 0);
    b = B.lies(T); ok('BT1', !b.waffen.some(x => x.w === 'molli') && b.waffen.filter(x => x.hand).map(x => x.w).join() === handKern(T), 'nach dem letzten Molli: ' + J(b.waffen.map(x => [x.w, x.hand])) + ' Kern ' + handKern(T));
    log('BT1 Waffen: ' + soll.join(', ') + '; Klick → waffe_waehlen über die Aktionsschicht, Hand = Kern (pistole, flasche, messer, faust)');
  });

  // ---------- BT2 Währung ----------
  versuch('BT2', () => {
    const N = welt(), T = N.T;
    T.G.schoepfe('sp:bar', 1234, 'w', 'entwickler'); T.G.schoepfe('sp:konto', 99900, 's', 'entwickler');
    const q = T.G.stand('sp:bar'), b = B.lies(T);
    ok('BT2', b.waehrung && b.waehrung.bar_pf === q.s + q.w && b.waehrung.s === q.s && b.waehrung.w === q.w && q.w === 1234, 'Währung ≠ Topf sp:bar ' + J(q) + ': ' + J(b.waehrung));
    ok('BT2', !J(b.waehrung).includes('99900') && !J(b.waehrung).includes(String(q.s + q.w + 99900)), 'Konto im Portemonnaie: ' + J(b.waehrung));
    log('BT2 Währung: Bargeld ' + (q.s + q.w) + ' Pf, davon schwarz ' + q.w + ' Pf; Konto nicht im Portemonnaie');
  });

  // ---------- BT3 Sammlung ----------
  versuch('BT3', () => {
    const N = welt(), T = N.T, A = N.A;
    let b = B.lies(T); ok('BT3', Array.isArray(b.sammlung) && b.sammlung.filter(x => x.art !== 'tontraeger_sammlung').length === 0, 'frische Welt: Sammlung nicht leer: ' + J(b.sammlung));
    // Dinge über den Weg der Kerne (Ausrüstung direkt ins Inventar wie gekauft – Kauf braucht Laden und Öffnungszeit, geprüft in k3-inventar)
    T.I.getragen.push({ d: 'sturmhaube' }, { d: 'brecheisen' }); T.I.tasche = true; T.I.getragen.push({ d: 'beute', art: 'platzhalter', kg: 3, wert_pf: 120000 });
    const s0 = Object.keys(T.Wa.tasche)[0]; T.Wa.tasche[s0] = 4;
    T.Fd.tasche.push({ art: 'kram', wert_pf: 300 }, { art: 'tontraeger', sorte: 0, wert_pf: 900, nr: 7 }); T.Fd.sammlung.add(7); T.Fd.sammlung.add(12);
    T.Kk.beutel = 5;
    b = B.lies(T);
    const art = a => b.sammlung.filter(x => x.art === a);
    ok('BT3', art('ausruestung').map(x => x.d).sort().join() === 'brecheisen,sturmhaube', 'Ausrüstung ≠ getragen: ' + J(art('ausruestung')));
    ok('BT3', art('tasche').length === 1, 'Tasche fehlt: ' + J(b.sammlung));
    ok('BT3', art('beute').length === 1 && art('beute')[0].wert_pf === 120000 && art('beute')[0].kg === 3, 'Beute: ' + J(art('beute')));
    ok('BT3', art('ware').length === 1 && art('ware')[0].sorte === s0 && art('ware')[0].n === 4, 'Ware ≠ Wa.tasche: ' + J(art('ware')));
    ok('BT3', art('fund').length === 2 && art('fund').map(x => x.wert_pf).sort((p, q) => p - q).join() === '300,900', 'Fundsachen ≠ Fd.tasche: ' + J(art('fund')));
    ok('BT3', art('pfand').length === 1 && art('pfand')[0].n === 5, 'Pfandflaschen ≠ Kk.beutel: ' + J(art('pfand')));
    const ts = art('tontraeger_sammlung')[0]; ok('BT3', ts && ts.n === 2 && ts.von === T.Fd.R.ton_nr, 'Tonträger-Sammlung ≠ Fd.sammlung: ' + J(ts));
    ok('BT3', !b.sammlung.some(x => x.art === 'ausruestung' && x.d === 'brecheisen' && x.klick), 'Brecheisen hat einen Klick');
    // Sturmhaube: Klick setzt auf, dann ab – über die Aktionsschicht
    let h = art('ausruestung').find(x => x.d === 'sturmhaube');
    ok('BT3', h && h.klick && h.klick.h === 'sturmhaube_auf', 'Sturmhaube (ab) Klick ≠ sturmhaube_auf: ' + J(h));
    let r = A.tue(h.klick.h, null, h.klick.arg); ok('BT3', r.ok && T.I.auf === true, 'aufsetzen über die Aktionsschicht: ' + J(r).slice(0, 80));
    h = B.lies(T).sammlung.find(x => x.d === 'sturmhaube');
    ok('BT3', h && h.auf === true && h.klick && h.klick.h === 'sturmhaube_ab', 'Sturmhaube (auf) Klick ≠ sturmhaube_ab: ' + J(h));
    r = A.tue(h.klick.h, null, h.klick.arg); ok('BT3', r.ok && T.I.auf === false, 'absetzen: ' + J(r).slice(0, 80));
    log('BT3 Sammlung: Sturmhaube, Brecheisen, Tasche, Beute 1 200 DM, Ware 4, Fundsachen 2, Pfand 5, Tonträger 2 von ' + T.Fd.R.ton_nr + '; Sturmhaube auf/ab per Klick');
  });

  // ---------- BT4 Stand ----------
  versuch('BT4', () => {
    const N = welt(), T = N.T;
    T.I.getragen.push({ d: 'brecheisen' }, { d: 'bolzenschneider' }, { d: 'sturmhaube' }); T.I.auf = true; T.I.getragen.push({ d: 'beute', art: 'platzhalter', kg: 12, wert_pf: 700000 });
    T.L.leben = 61;
    const s = B.lies(T).stand;
    ok('BT4', s && s.plaetze === T.I.plaetze() && s.belegt === T.I.belegt(), 'Plätze ≠ Kern ' + T.I.belegt() + '/' + T.I.plaetze() + ': ' + J(s));
    ok('BT4', s && Math.abs(s.kg - T.I.gewicht()) < 1e-9 && s.max_kg === T.I.R.max_kg, 'Gewicht ≠ Kern ' + T.I.gewicht() + ': ' + J(s));
    ok('BT4', s && s.tempo_proz === Math.round(T.I.tempo_faktor() * 100) && s.tempo_proz < 100, 'Tempo ≠ Kern ' + T.I.tempo_faktor() + ': ' + J(s));
    ok('BT4', s && s.vermummt === T.I.vermummt() && s.vermummt === true && J(s.sichtbar) === J(T.I.sichtbar()), 'vermummt/sichtbar ≠ Kern ' + J(T.I.sichtbar()) + ': ' + J(s));
    ok('BT4', s && s.tasche === false && s.leben === 61 && s.leben_max === T.L.R.leben_max, 'Tasche/Leben: ' + J(s));
    log('BT4 Stand: ' + T.I.belegt() + '/' + T.I.plaetze() + ' Plätze, ' + T.I.gewicht() + ' kg, Tempo ' + Math.round(T.I.tempo_faktor() * 100) + ' %, sichtbar ' + T.I.sichtbar().join(', '));
  });

  // ---------- BT5 Bedienung (Automat) ----------
  versuch('BT5', () => {
    const N = welt(), T = N.T; T.Sw.gib('pistole', 1); T.K.nimm('messer');
    const bild = B.lies(T), u = new B.Beutel();
    ok('BT5', u.zustand().offen === false, 'beim Start offen');
    let r = u.taste('Tab', bild); ok('BT5', u.zustand().offen === true && u.zustand().reiter === 'waffen' && r && r.aktion === 'auf', 'Tab öffnet nicht mit Reiter Waffen: ' + J(u.zustand()) + ' ' + J(r));
    const folge = []; for (let i = 0; i < 4; i++) { u.taste('ArrowRight', bild); folge.push(u.zustand().reiter); }
    ok('BT5', J(folge) === J(['waehrung', 'sammlung', 'stand', 'waffen']), '→ wandert nicht durch alle vier und zurück: ' + J(folge));
    u.taste('KeyA', bild); ok('BT5', u.zustand().reiter === 'stand', 'A (links) vom ersten Reiter nicht zum letzten: ' + u.zustand().reiter);
    u.taste('KeyD', bild);
    // Auswahl in Waffen: ↓ ↓ ↓ … bleibt am Ende stehen; Enter liefert den Klick des gewählten Eintrags
    const n = bild.waffen.length; for (let i = 0; i < n + 3; i++) u.taste('ArrowDown', bild);
    ok('BT5', u.zustand().wahl === n - 1, 'Auswahl läuft über das Ende: ' + u.zustand().wahl + ' von ' + n);
    r = u.taste('Enter', bild); const letzte = bild.waffen[n - 1];
    ok('BT5', r && r.aktion === 'klick' && J(r.klick) === J(letzte.klick), 'Enter ≠ Klick des gewählten (' + letzte.w + '): ' + J(r));
    for (let i = 0; i < n + 3; i++) u.taste('KeyW', bild); ok('BT5', u.zustand().wahl === 0, 'W läuft unter 0: ' + u.zustand().wahl);
    u.taste('KeyS', bild); ok('BT5', u.zustand().wahl === 1, 'S wählt nicht weiter: ' + u.zustand().wahl); u.taste('ArrowUp', bild); ok('BT5', u.zustand().wahl === 0, '↑ wählt nicht zurück: ' + u.zustand().wahl);
    u.taste('KeyS', bild); for (const c of ['Space', 'KeyE']) { const q = u.taste(c, bild); ok('BT5', q && q.aktion === 'klick' && J(q.klick) === J(bild.waffen[1].klick), c + ' ≠ Klick: ' + J(q)); }
    u.taste('KeyW', bild);
    r = u.taste('Enter', bild); ok('BT5', r && r.aktion !== 'klick', 'Enter auf der Hand (Faust, ohne Klick) löst etwas aus: ' + J(r));
    // Maus: klick(reiter, i) wählt und liefert den Klick
    r = u.klick('waffen', 1, bild); ok('BT5', r && r.aktion === 'klick' && J(r.klick) === J(bild.waffen[1].klick) && u.zustand().wahl === 1, 'Mausklick: ' + J(r));
    r = u.klick('waffen', 99, bild); ok('BT5', !r || r.aktion !== 'klick', 'Mausklick außerhalb der Liste löst aus: ' + J(r));
    u.taste('ArrowRight', bild); r = u.taste('Enter', bild); ok('BT5', !r || r.aktion !== 'klick', 'Enter im Reiter Währung löst aus: ' + J(r));
    // Esc schließt, Tab schließt; beim nächsten Öffnen der zuletzt benutzte Reiter
    r = u.taste('Escape', bild); ok('BT5', u.zustand().offen === false && r && r.aktion === 'zu', 'Esc schließt nicht: ' + J(r));
    u.taste('Tab', bild); ok('BT5', u.zustand().reiter === 'waehrung', 'öffnet nicht mit dem zuletzt benutzten Reiter: ' + u.zustand().reiter);
    r = u.taste('Tab', bild); ok('BT5', u.zustand().offen === false && r && r.aktion === 'zu', 'Tab schließt nicht');
    r = u.taste('Escape', bild); ok('BT5', !r || r.aktion !== 'zu', 'Esc bei geschlossenem Beutel wird verbraucht (Pause muss es bekommen): ' + J(r));
    r = u.taste('KeyW', bild); ok('BT5', !r && u.zustand().offen === false, 'geschlossen: W verbraucht: ' + J(r));
    // Zustand über JSON
    u.taste('Tab', bild); u.taste('ArrowRight', bild); const j = J(u.zustand()), v = new B.Beutel(); v.setze_zustand(JSON.parse(j));
    ok('BT5', J(v.zustand()) === j, 'Zustand über JSON anders: ' + J(v.zustand()) + ' / ' + j);
    ok('BT5', J(B.REITER) === J(REITER), 'Reiter ≠ ' + J(REITER) + ': ' + J(B.REITER));
    log('BT5 Bedienung: Tab auf/zu, Esc zu (nur offen), ←/→ A/D Reiter rund, ↑/↓ W/S Auswahl begrenzt, Enter = Klick, zuletzt benutzter Reiter');
  });

  // ---------- BT6 Hörer und Ziel ----------
  versuch('BT6', () => {
    const N = welt(), T = N.T, A = N.A, Tf = T.Tf, W = T.W;
    W.schritt();
    const L = Tf.klingelnde(); ok('BT6', L.length > 0, 'keine klingelnde Zelle um 11 Uhr');
    // Kurier-Zelle suchen (Art fest aus Saat, Zelle, Fenster)
    const z = L.find(q => Tf.R && require(path.join(ROOT, 'src/k3/telefon.js')).art_von(Tf.saat, q.id, Tf.f, Tf.R) === 'kurier') || L[0];
    // still: weit weg
    W.spieler.x = z.x + 400; W.spieler.y = z.y; let h = B.hoerer(T);
    const naechste = Math.min(...Tf.klingelnde().map(q => Math.hypot(q.x - W.spieler.x, q.y - W.spieler.y)));
    ok('BT6', h && (naechste > HOER_M ? h.zustand === 'still' : h.zustand === 'klingelt'), 'weit weg (' + Math.round(naechste) + ' m): ' + J(h));
    W.spieler.x = z.x + HOER_M - 1; W.spieler.y = z.y; h = B.hoerer(T);
    ok('BT6', h && h.zustand === 'klingelt' && h.zelle === z.id && Math.abs(h.d - (HOER_M - 1)) < 1e-6, 'in Hörweite (' + (HOER_M - 1) + ' m): ' + J(h));
    W.spieler.x = z.x + HOER_M + 1; h = B.hoerer(T); const nn = Math.min(...Tf.klingelnde().map(q => Math.hypot(q.x - W.spieler.x, q.y - W.spieler.y)));
    ok('BT6', h && (nn > HOER_M ? h.zustand === 'still' : h.zelle !== z.id), 'außer Hörweite (' + (HOER_M + 1) + ' m) noch klingelnd: ' + J(h));
    // abnehmen über die Aktionsschicht
    W.spieler.x = z.x; W.spieler.y = z.y; let r = A.tue('telefon_abnehmen', z.id);
    ok('BT6', r.ok && Tf.angebot, 'abnehmen: ' + J(r).slice(0, 100));
    Tf.angebot.kontrolle = true;   // Kontrolle am Ziel (intern) – darf am Telefon nicht zu sehen sein
    h = B.hoerer(T); const An = Tf.angebot;
    ok('BT6', h && h.zustand === 'angebot' && h.art === An.art && h.lohn_pf === An.lohn_pf && h.frist_s === An.frist_s && h.stufe === An.stufe, 'Angebot ≠ Kern ' + J({ art: An.art, lohn: An.lohn_pf, frist: An.frist_s }) + ': ' + J(h));
    ok('BT6', h && h.a && h.b && h.a.x === An.a.x && h.b.y === An.b.y, 'Angebot ohne Abhol-/Zielpunkt des Kerns: ' + J(h));
    ok('BT6', h && !('kontrolle' in h) && !J(h).includes('kontrolle'), 'Angebot verrät die Kontrolle: ' + J(h));
    ok('BT6', B.ziel(T) === null, 'Ziel schon beim Angebot: ' + J(B.ziel(T)));
    // annehmen
    r = A.tue('auftrag_annehmen', z.id); ok('BT6', r.ok && Tf.auftrag, 'annehmen: ' + J(r).slice(0, 100));
    const X = Tf.auftrag; W.uhr.tempo = X.tempo;
    h = B.hoerer(T);
    ok('BT6', h && h.zustand === 'auftrag' && h.phase === 'abholen' && h.ziel && h.ziel.x === X.a.x && h.ziel.y === X.a.y && h.ziel.wo === 'a', 'Auftrag abholen: ' + J(h));
    ok('BT6', h && Math.abs(h.rest_s - (X.bis_t - W.uhr.t) / X.tempo) < 1e-6, 'Restzeit ≠ (bis_t − t) ÷ Tempo = ' + ((X.bis_t - W.uhr.t) / X.tempo) + ': ' + (h && h.rest_s));
    ok('BT6', h && h.kontrolle === false, 'Kontrolle vor dem Abholen verraten: ' + J(h));
    { const sx = W.spieler.x, sy = W.spieler.y; W.spieler.x = X.b.x + 3; W.spieler.y = X.b.y; const hb = B.hoerer(T); ok('BT6', hb && hb.kontrolle === false, 'Kontrolle vor dem Abholen am Ziel verraten: ' + J(hb)); W.spieler.x = sx; W.spieler.y = sy; }
    let zi = B.ziel(T); ok('BT6', zi && zi.x === X.a.x && zi.y === X.a.y && zi.wo === 'a', 'Ziel beim Abholen ≠ a: ' + J(zi));
    // abholen (Kurier zu Fuß; Fahrdienst mit stehendem Auto)
    W.spieler.x = X.a.x; W.spieler.y = X.a.y; W.schritt(); W.schritt();
    h = B.hoerer(T);
    ok('BT6', Tf.auftrag && Tf.auftrag.phase !== 'abholen', 'Kern hat nicht abgeholt (Art ' + X.art + ', Phase ' + (Tf.auftrag && Tf.auftrag.phase) + ')');
    ok('BT6', h && h.zustand === 'auftrag' && h.phase === Tf.auftrag.phase && h.ziel && h.ziel.x === X.b.x && h.ziel.wo === 'b', 'nach dem Abholen Ziel ≠ b: ' + J(h));
    // Kontrolle wie im Kern: sichtbar nur in kontrolle_m (Ereignis auftrag_kontrolle) um das Ziel (zweiter Prüfer, Befund 1)
    const KM = Tf.R.kontrolle_m, dab = Math.hypot(X.a.x - X.b.x, X.a.y - X.b.y);
    ok('BT6', h && h.kontrolle === (dab <= KM), 'Kontrolle am Abholort (' + Math.round(dab) + ' m vom Ziel) ' + J(h && h.kontrolle));
    W.spieler.x = X.b.x + KM - 2; W.spieler.y = X.b.y; h = B.hoerer(T); ok('BT6', h && h.kontrolle === true, 'Kontrolle ' + (KM - 2) + ' m vor dem Ziel nicht gezeigt: ' + J(h));
    W.spieler.x = X.b.x + KM + 2; h = B.hoerer(T); ok('BT6', h && h.kontrolle === false, 'Kontrolle ' + (KM + 2) + ' m vor dem Ziel gezeigt: ' + J(h));

    zi = B.ziel(T); ok('BT6', zi && zi.x === X.b.x && zi.y === X.b.y, 'Ziel nach dem Abholen ≠ b: ' + J(zi));
    // abgeben → Ende, Ergebnis
    W.spieler.x = X.b.x; W.spieler.y = X.b.y; W.schritt(); W.schritt();
    h = B.hoerer(T);
    ok('BT6', !Tf.auftrag && Tf.zuletzt && Tf.zuletzt.ok, 'Kern: Auftrag nicht erledigt ' + J(Tf.zuletzt));
    ok('BT6', h && h.zustand !== 'auftrag' && h.zuletzt && h.zuletzt.nr === Tf.zuletzt.nr && h.zuletzt.ok === true && h.zuletzt.lohn_pf === Tf.zuletzt.lohn_pf, 'Ergebnis ≠ Kern: ' + J(h));
    ok('BT6', B.ziel(T) === null, 'Ziel nach dem Ende noch da: ' + J(B.ziel(T)));
    // Fahrdienst (zweiter Prüfer, Befund 10): Phase fahren mit Ziel b, Ende durch Aussteigen
    const N2 = welt(), T2 = N2.T, Tf2 = T2.Tf, W2 = T2.W; W2.schritt();
    const TFm = require(path.join(ROOT, 'src/k3/telefon.js'));
    let fd = null;
    for (let f = 0; f < 8 && !fd; f++) { if (f) W2.laufe(Tf2.R.fenster_s); W2.schritt(); fd = Tf2.klingelnde().find(q => TFm.art_von(Tf2.saat, q.id, Tf2.f, Tf2.R) === 'fahrdienst' && Tf2.zid.get(q.id).fahrdienst.length) || null; }
    ok('BT6', !!fd, 'keine Fahrdienst-Zelle in 8 Zeitfenstern');
    if (fd) {
      W2.spieler.x = fd.x; W2.spieler.y = fd.y; T2.auto = null; const r1 = N2.A.tue('telefon_abnehmen', fd.id), r2 = N2.A.tue('auftrag_annehmen', fd.id); const Y = Tf2.auftrag;
      ok('BT6', r1.ok && r2.ok && Y && Y.art === 'fahrdienst', 'Fahrdienst annehmen: ' + J([r1.grund, r2.grund, Y && Y.art]));
      if (Y) {
        T2.auto = { id: 'A1', v: 0 }; W2.spieler.x = Y.a.x; W2.spieler.y = Y.a.y; W2.schritt(); W2.schritt();
        const h2 = B.hoerer(T2), z2 = B.ziel(T2);
        ok('BT6', Tf2.auftrag && Tf2.auftrag.phase === 'fahren' && h2.phase === 'fahren' && z2 && z2.x === Y.b.x && z2.wo === 'b', 'Fahrdienst fahren: ' + J(h2) + ' ' + J(z2));
        T2.auto = null; W2.schritt(); W2.schritt(); const h3 = B.hoerer(T2);
        ok('BT6', !Tf2.auftrag && h3.zuletzt && h3.zuletzt.ok === false && h3.zuletzt.grund === 'ausgestiegen' && B.ziel(T2) === null, 'Fahrdienst ausgestiegen: ' + J(h3));
      }
    }
    log('BT6 Hörer: Zelle ' + z.id + ' (' + X.art + '), Hörweite ' + HOER_M + ' m, Angebot ohne Kontrolle, Auftrag abholen → ' + (X.art === 'kurier' ? 'bringen' : 'fahren') + ', Restzeit in echten s, Ziel a → b, Ergebnis ' + Tf.zuletzt.lohn_pf + ' Pf');
  });

  // ---------- BT7 rein ----------
  versuch('BT7', () => {
    const N = welt(), T = N.T, A = N.A, W = T.W; W.schritt();
    T.Sw.gib('pistole', 1); T.I.getragen.push({ d: 'sturmhaube' });
    const z = T.Tf.klingelnde()[0]; W.spieler.x = z.x; W.spieler.y = z.y; A.tue('telefon_abnehmen', z.id);
    const fang = () => J([T.Tf.zustand(), T.I.getragen, T.I.auf, T.Sw.hand(), T.Wf.hand(), T.K.hand(), T.G.stand('sp:bar'), T.Q.inventar, T.W.uhr.t, T.Fd.tasche.length, T.L.leben]);
    const v = fang(); const a1 = J([B.lies(T), B.hoerer(T), B.ziel(T)]); const a2 = J([B.lies(T), B.hoerer(T), B.ziel(T)]);
    ok('BT7', fang() === v, 'lies/hoerer/ziel ändern den Zustand der Kerne');
    ok('BT7', a1 === a2, 'zweimal gelesen, anderes Ergebnis');
    // über die Fenstergrenze (zweiter Prüfer, Befund 2): die Uhr steht schon im nächsten Fenster, der Kern hat noch nicht nachgeführt – Lesen darf es nicht tun
    { const M = welt(), T3 = M.T, W3 = T3.W; W3.schritt(); const f0 = T3.Tf.f, Z = T3.Tf.klingelnde()[0]; W3.spieler.x = Z.x; W3.spieler.y = Z.y; M.A.tue('telefon_abnehmen', Z.id);
      W3.uhr.t = (f0 + 1) * T3.Tf.R.fenster_s + 1; const v3 = J(T3.Tf.zustand()); const h3 = B.hoerer(T3);
      ok('BT7', J(T3.Tf.zustand()) === v3 && T3.Tf.f === f0, 'Lesen über die Fenstergrenze führt das Fenster nach: f ' + f0 + ' → ' + T3.Tf.f);
      void h3; }
    const s = fs.readFileSync(KERN, 'utf8').replace(/\/\/[^\n]*/g, '');
    for (const [re, w] of [[/document\./, 'document'], [/window\.(?!K3)/, 'window'], [/localStorage/, 'localStorage'], [/Math\.random/, 'Math.random'], [/schoepfe|vernichte|buche\(|bezahle/, 'Buchung'], [/Date\.now|new Date|performance\./, 'Uhr des Rechners'],
      [/\.(waehle|gib|nimm|kaufe|setze_auf|setze_ab|abnehmen|annehmen|aufgeben|lege_ab|hole|_fenster|klingelnde)\(/, 'Aufruf mit Wirkung']])
      ok('BT7', !re.test(s), 'Kern benutzt ' + w);
    log('BT7 rein: lies/hoerer/ziel ohne Wirkung auf die Kerne, zweimal gleich, keine Seite/Uhr/Zufall/Buchung');
  });

  // ---------- BT8 jede Waffe per Klick ----------
  versuch('BT8', () => {
    const N = welt(), T = N.T, A = N.A;
    for (const w of W_NAH(T)) if (w !== 'faust') T.K.nimm(w);
    for (const w of W_SCH(T)) T.Sw.gib(w, 1);
    for (const w of W_WURF(T)) T.Wf.gib(w, 2);
    const alle = B.lies(T).waffen.map(x => x.w), soll = W_NAH(T).concat(W_SCH(T), W_WURF(T));
    ok('BT8', J(alle) === J(soll), 'nicht alle Waffen der Kerne im Beutel: ' + J(alle) + ' Soll ' + J(soll));
    let n = 0;
    for (const w of soll) {
      const e = B.lies(T).waffen.find(x => x.w === w); if (!e) continue;
      if (e.hand) { ok('BT8', handKern(T) === w, 'Hand markiert ' + w + ', Kern ' + handKern(T)); continue; }
      const r = A.tue(e.klick.h, null, e.klick.arg); n++;
      ok('BT8', r.ok && handKern(T) === w && B.lies(T).waffen.filter(x => x.hand).map(x => x.w).join() === w, w + ': ' + J(r).slice(0, 80) + ' Kern ' + handKern(T));
    }
    log('BT8 jede Waffe: ' + soll.length + ' im Beutel, ' + n + ' per Klick in die Hand (Kern bestätigt)');
  });
}

const z = [];
for (const n of PRUEF) { const f = E[n] || ['nicht geprüft']; z.push((f.length ? '  ✗ ' : '  ✓ ') + n + (f.length ? ' – ' + f.slice(0, 6).join(' · ').slice(0, 700) : '')); }
const gruen = PRUEF.filter(n => E[n] && !E[n].length).length;
z.push('ERGEBNIS: ' + gruen + ' von ' + PRUEF.length + ' Prüfungen grün');
for (const l of z) log(l);
const rot = PRUEF.filter(n => !(E[n] && !E[n].length));
log('ROT: ' + rot.join(' '));
process.exitCode = gruen === PRUEF.length ? 0 : 1;
log('EXIT ' + process.exitCode + ' · Kern ' + path.relative(ROOT, KERN));
if (!process.env.BEUTEL_KERN) fs.writeFileSync(path.resolve(ROOT, process.env.BEUTEL_BELEG || 'art/karte3/beutel-lauf.txt'), beleg.join('\n') + '\n');
