// THE BLOCK – P Kampf-Prototyp, Kern (Auftrag 2026-12-09-0354-p, Bauzettel docs/plan/bauzettel-kampfprobe-mh.md). Vor dem Kern geschrieben.
// Aufruf: node test/k3-kampfprobe.cjs [--gegenprobe]
//  KP1 Kette: 5 leichte Schläge treffen mit steigendem Schaden (Faust 8 aus nahkampf.js, Glied-Faktor, ab Glied 4 Kopf), danach beginnt sie neu; nach einer Pause auch
//  KP2 Konter im Fenster: Gegner getroffen, Spieler ohne Schaden; zu früh: der Spieler steckt ein; Konter entwaffnet den Blocker
//  KP3 Ausweichen während des Ausholens: der Schlag verfehlt
//  KP4 Griff: Kniestoß trifft den Körper, Wurf in einen zweiten Gegner (beide am Boden), Umgebungs-Angriff an einer Marke
//  KP5 Blocker hält leichte Schläge, nicht den schweren
//  KP6 Schuss zielend in den Kopf auf 10 m: ×4 (tot); Streuung wächst je Schuss und sinkt wieder; eine Wand hält den Schuss (Einschlag, kein Treffer dahinter)
//  KP7 Deckung hinter einer Kiste (0,9 m): der Schütze trifft in 30 s nie; beim Herausschauen trifft er; blind feuern streut 3 × so stark wie aus der Hüfte
//  KP8 Hitstop friert den Kern ein; ein Kopftreffer macht benommen
//  KP9 Ereignisse an die Welt: nahkampf_treffer (Opfer, Waffe), schuss
//  KP11 nur einer greift zugleich an (zwei Nahkämpfer, 20 s)
//  Nach dem zweiten Prüfer (09.12.): KP1 Klick während eines Schlags geht nicht verloren; KP2 zu früh und gleich nochmal = trotzdem einstecken; KP4 kein Griff mit Pistole; KP6 Schuss auf Bewusstlose = Einschlag
//  KP10 gleiche Saat und Eingaben → gleiche Prüfsumme; andere Saat → andere
// --gegenprobe: drei absichtlich falsche Kerne (Konter ohne Fenster, Zonen gleich, Strahl ohne Wand) – KP2, KP1+KP6, KP6+KP7 müssen rot werden
const P = require('../src/k3/kampfprobe.js'), NK = require('../src/k3/nahkampf.js'), SW = require('../src/k3/schuss.js');
const GEGEN = process.argv.includes('--gegenprobe');

function welt(o = {}) {
  // flache Welt; optional eine Wand (Linie x = wand_x, ganz hoch) und eine Kiste (Rechteck, Höhe 0,9)
  const kiste = o.kiste || null, wand_x = o.wand_x ?? null;
  const strahl = (a, b) => {
    const L = Math.hypot(b.x - a.x, b.y - a.y, b.h - a.h); let best = Infinity;
    for (let s = 0; s <= L; s += 0.05) { const f = s / L, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, h = a.h + (b.h - a.h) * f;
      if (wand_x !== null && ((a.x - wand_x) * (x - wand_x) <= 0)) { best = s; break; }
      if (kiste && x > kiste[0] && x < kiste[2] && y > kiste[1] && y < kiste[3] && h < 0.9) { best = s; break; } }
    return best;
  };
  const S = { schaden: [], melde: [] };
  const K = new P.Kampfprobe(Object.assign({ saat: o.saat || 7, ki: o.ki ?? false, frei: () => true, strahl: o.ohneWand ? () => Infinity : strahl,
    schaden: (b, art, d) => S.schaden.push([b, art, d]), melde: (art, x, y, d) => S.melde.push([art, d]), umgebung: o.umgebung || [] }, o.extra || {}));
  K.spieler(0, 0, 0);       // Blick 0 = +y
  return { K, S };
}
const lauf = (K, s) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) K.schritt(1 / 60); };
const E = {}, ok = (n, b, t) => { E[n] = E[n] || []; if (!b) E[n].push(t); };

function pruefe(variante) {
  for (const k in E) delete E[k];
  const opt = { ohneWand: variante === 'wand' }, mach = (o = {}) => { const w = welt(Object.assign({}, opt, o)); if (variante === 'fenster') w.K.R.konter_fenster_s = 0; if (variante === 'zonen') { w.K.R.zone.kopf.nah = 1; w.K.R.zone.kopf.schuss = 1; } return w; };
  const F8 = NK.REGELN.waffen.faust.schaden;
  // KP1
  { const { K } = mach(); const g = K.setze('schlaeger', 0, 1.0); const sch = [];
    for (let i = 0; i < 6; i++) { const l0 = g.leben; K.leicht(); lauf(K, 0.36); sch.push(+(l0 - g.leben).toFixed(3)); }
    console.log('KP1 Schaden je Glied', sch.join(' '));
    ok('KP1', sch.slice(0, 5).every((d, i) => d > 0 && (i === 0 || d > sch[i - 1])), 'Kette steigt nicht: ' + sch.join(' '));
    ok('KP1', Math.abs(sch[0] - F8) < 1e-6 && Math.abs(sch[5] - F8) < 1e-6, 'Glied 1 und 6 sollen Faust ' + F8 + ' sein: ' + sch[0] + ', ' + sch[5]);
    ok('KP1', Math.abs(sch[3] / sch[2] - (1 + 3 * P.REGELN.kette_plus) * P.REGELN.zone.kopf.nah / (1 + 2 * P.REGELN.kette_plus)) < 1e-6, 'Glied 4 trifft nicht den Kopf (Faktor ' + (sch[3] / sch[2]).toFixed(3) + ')');
    const { K: K2 } = mach(); const g2 = K2.setze('schlaeger', 0, 1.0); K2.leicht(); lauf(K2, 0.36); K2.leicht(); lauf(K2, 1.2); const l0 = g2.leben; K2.leicht(); lauf(K2, 0.36);
    ok('KP1', Math.abs(l0 - g2.leben - F8) < 1e-6, 'nach 1,2 s Pause beginnt die Kette nicht neu: ' + (l0 - g2.leben));
    const { K: K3 } = mach(); K3.setze('schlaeger', 0, 1.0); K3.leicht(); lauf(K3, 2 / 60); K3.leicht(); lauf(K3, 1.0);
    ok('KP1', K3.z.schlaege === 2, 'zweiter Klick während des Schlags geht verloren: ' + K3.z.schlaege + ' Schläge (zweiter Prüfer, Befund 2)'); }
  // KP2
  { const { K, S } = mach(); const g = K.setze('schlaeger', 0, 1.0); K.angriff(g); lauf(K, K.R.ausholen_s - 0.2); const l0 = g.leben; K.kontern(); lauf(K, 0.8);
    ok('KP2', S.schaden.length === 0 && g.leben < l0, 'Konter im Fenster: Spieler ' + S.schaden.length + ' Treffer, Gegner ' + (l0 - g.leben));
    const w2 = mach(); const g2 = w2.K.setze('schlaeger', 0, 1.0); w2.K.angriff(g2); lauf(w2.K, 0.05); w2.K.kontern(); lauf(w2.K, 1.0);
    ok('KP2', w2.S.schaden.length === 1 && w2.S.schaden[0][0] === NK.REGELN.gegner_schaden, 'zu früh gekontert: Spieler soll ' + NK.REGELN.gegner_schaden + ' einstecken: ' + JSON.stringify(w2.S.schaden));
    const w3 = mach(); const b = w3.K.setze('blocker', 0, 1.0); w3.K.angriff(b); lauf(w3.K, w3.K.R.ausholen_s - 0.2); w3.K.kontern(); lauf(w3.K, 0.8);
    ok('KP2', b.waffe === null && w3.S.schaden.length === 0, 'Konter entwaffnet den Blocker nicht: Waffe ' + b.waffe);
    const w4 = mach(); const g4 = w4.K.setze('schlaeger', 0, 1.0); w4.K.angriff(g4); lauf(w4.K, 0.05); w4.K.kontern(); lauf(w4.K, 0.25); w4.K.kontern(); lauf(w4.K, 1.0);
    ok('KP2', w4.K.z.konter === 0 && w4.S.schaden.length === 1, 'zu früh, dann nochmal: Konter ' + w4.K.z.konter + ', Schaden ' + w4.S.schaden.length + ' (soll 0 und 1; zweiter Prüfer, Befund 1)'); }
  // KP3
  { const { K, S } = mach(); const g = K.setze('schlaeger', 0, 1.0); K.angriff(g); lauf(K, K.R.ausholen_s - 0.15); K.ausweichen(1, 0); lauf(K, 1.0);
    ok('KP3', S.schaden.length === 0, 'Ausweichen: Schlag trifft trotzdem'); ok('KP3', K.sp.zug_summe > 1.5, 'Ausweichen bewegt den Spieler nicht: ' + K.sp.zug_summe); }
  // KP4
  { const { K } = mach(); const g = K.setze('schlaeger', 0, 1.0), h = K.setze('schlaeger', 0, 3.0); K.greifen(); lauf(K, 0.3);
    ok('KP4', g.lage === 'gegriffen', 'Griff: Lage ' + g.lage); const l0 = g.leben; K.leicht(); lauf(K, 0.5);
    ok('KP4', Math.abs(l0 - g.leben - K.R.knie) < 1e-6, 'Kniestoß: ' + (l0 - g.leben)); K.greifen(); lauf(K, 1.0);
    ok('KP4', g.lage === 'boden' && h.lage === 'boden', 'Wurf in den zweiten: ' + g.lage + ', ' + h.lage);
    const w2 = mach({ umgebung: [{ x: 0.8, y: 1.2, art: 'kiste' }] }); const u = w2.K.setze('schlaeger', 0, 1.0); w2.K.greifen(); lauf(w2.K, 0.3); const l1 = u.leben; w2.K.greifen(); lauf(w2.K, 1.0);
    ok('KP4', l1 - u.leben >= w2.K.R.umgebung && u.lage !== 'steht' && w2.K.z.umgebung === 1, 'Umgebung: ' + (l1 - u.leben) + ', ' + u.lage);
    const w3 = mach(); const v = w3.K.setze('schlaeger', 0, 1.0); w3.K.waffe('pistole'); w3.K.greifen(); lauf(w3.K, 0.3); ok('KP4', v.lage === 'steht' && w3.K.z.griffe === 0, 'Griff mit Pistole in der Hand: ' + v.lage); }
  // KP5
  { const { K } = mach(); const b = K.setze('blocker', 0, 1.0); const l0 = b.leben; K.leicht(); lauf(K, 0.4); K.leicht(); lauf(K, 0.4);
    ok('KP5', b.leben === l0 && K.z.geblockt === 2, 'Blocker hält leichte nicht: ' + (l0 - b.leben) + ', geblockt ' + K.z.geblockt);
    lauf(K, 1); K.schwer(); lauf(K, 1.0); ok('KP5', b.leben < l0 && b.lage === 'boden', 'schwerer Schlag bricht den Block nicht: ' + (l0 - b.leben) + ', ' + b.lage); }
  // KP6
  { const { K } = mach(); const g = K.setze('schlaeger', 0, 10); K.waffe('pistole'); K.zielen(true); lauf(K, 1.0);
    const auge = { x: 0, y: 0, h: 1.6 }, kopf = { x: 0, y: 10, h: 1.62 }; K.schiessen(auge, kopf); lauf(K, 0.1);
    ok('KP6', g.lage === 'tot' && K.z.kopf === 1, 'Kopfschuss auf 10 m: Lage ' + g.lage + ', Kopf ' + K.z.kopf + ', Leben ' + g.leben);
    const s0 = K.streuung(); for (let i = 0; i < 3; i++) { K.schiessen(auge, { x: 3, y: 10, h: 1 }); lauf(K, SW.REGELN.waffen.pistole.takt_s + 0.02); } const s1 = K.streuung(); lauf(K, 2.0); const s2 = K.streuung();
    console.log('KP6 Streuung', s0.toFixed(2), s1.toFixed(2), s2.toFixed(2));
    ok('KP6', s1 > s0 + 2 && s2 < s0 + 0.2, 'Streuung (Rückstoß) ' + s0.toFixed(2) + ' → ' + s1.toFixed(2) + ' → ' + s2.toFixed(2));
    const w2 = mach({ wand_x: 0.5 }); const g2 = w2.K.setze('schlaeger', 2, 2); w2.K.waffe('pistole'); w2.K.zielen(true); lauf(w2.K, 1.0); const l0 = g2.leben; w2.K.fx.length = 0;
    w2.K.schiessen({ x: 0, y: 0, h: 1.5 }, { x: 2, y: 2, h: 1.2 }); lauf(w2.K, 0.1);
    const ein = w2.K.fx.find(f => f.art === 'einschlag');
    ok('KP6', g2.leben === l0 && ein && Math.abs(ein.x - 0.5) < 0.1, 'Wand hält den Schuss nicht: Leben ' + l0 + ' → ' + g2.leben + ', Einschlag ' + JSON.stringify(ein));
    const w3 = mach(); const k = w3.K.setze('schlaeger', 0, 5); k.lage = 'ko'; k.leben = 0; w3.K.waffe('pistole'); w3.K.zielen(true); lauf(w3.K, 1); w3.K.schiessen({ x: 0, y: 0, h: 1.5 }, { x: 0, y: 5, h: 0.2 }); lauf(w3.K, 0.1);
    ok('KP6', w3.K.z.schuss_treffer === 0 && w3.K.z.einschlaege === 1, 'Schuss auf Bewusstlosen: Treffer ' + w3.K.z.schuss_treffer + ', Einschläge ' + w3.K.z.einschlaege); }
  // KP7
  { const kiste = [-0.6, 0.6, 0.6, 1.0];
    const { K, S } = mach({ kiste, ki: true }); K.setze('schuetze', 0, 12); K.spieler(0, 0.3, 0); K.deckung([{ x: 0, y: 0.6, nx: 0, ny: -1, hoch: 0.9 }]); lauf(K, 30);
    ok('KP7', K.sp.deckung && S.schaden.length === 0 && K.z.gegner_schuesse > 5, 'Deckung: ' + S.schaden.length + ' Treffer bei ' + K.z.gegner_schuesse + ' Schüssen, Deckung ' + !!K.sp.deckung);
    K.waffe('pistole'); K.zielen(true); lauf(K, 30); ok('KP7', S.schaden.length > 0, 'Herausschauen: nie getroffen (' + K.z.gegner_schuesse + ' Schüsse)');
    const w2 = mach(); w2.K.waffe('pistole'); lauf(w2.K, 1); const huefte = w2.K.streuung(); w2.K.deckung([{ x: 0, y: 0.6, nx: 0, ny: -1, hoch: 0.9 }]); const blind = w2.K.streuung();
    ok('KP7', Math.abs(blind / huefte - 3) < 1e-6, 'blind ' + blind + ' / Hüfte ' + huefte); }
  // KP8
  { const { K } = mach(); const g = K.setze('schlaeger', 0, 1.0); K.angriff(g); lauf(K, 0.1); const t0 = g.akt && g.akt.t; K.halt = 0.06; lauf(K, 0.05);
    ok('KP8', g.akt && g.akt.t === t0, 'Hitstop friert nicht: ' + t0 + ' → ' + (g.akt && g.akt.t));
    const w2 = mach(); const g2 = w2.K.setze('schlaeger', 0, 1.0); w2.K.schwer(); lauf(w2.K, 0.3); const fx = w2.K.fx.find(f => f.art === 'treffer');
    ok('KP8', fx && fx.halt >= 0.09 && fx.zone === 'kopf', 'schwerer Treffer: ' + JSON.stringify(fx));
    const w3 = mach(); const g3 = w3.K.setze('schlaeger', 0, 1.0); for (let i = 0; i < 4; i++) { w3.K.leicht(); lauf(w3.K, 0.36); }
    ok('KP8', g3.benommen_bis > w3.K.t, 'Kopftreffer macht nicht benommen'); }
  // KP9
  { const { K, S } = mach(); K.setze('schlaeger', 0, 1.0); K.leicht(); lauf(K, 0.4); K.waffe('pistole'); K.schiessen({ x: 0, y: 0, h: 1.5 }, { x: 0, y: 10, h: 1.5 }); lauf(K, 0.1);
    const n = S.melde.find(m => m[0] === 'nahkampf_treffer'), s = S.melde.find(m => m[0] === 'schuss');
    ok('KP9', n && n[1].opfer === 'kp-1' && n[1].waffe === 'faust' && s && s[1].waffe === 'pistole', 'Ereignisse: ' + JSON.stringify(S.melde)); }
  // KP10
  { const spiel = saat => { const { K } = welt({ saat, ki: true }); K.start({ x: 0, y: 0, blick: 0 }); for (let i = 0; i < 600; i++) { if (i % 40 === 0) K.leicht(); if (i % 170 === 0) K.kontern(); K.schritt(1 / 60); } return K.pruefsumme(); };
    const a = spiel(3), b = spiel(3), c = spiel(4); ok('KP10', a === b && a !== c, 'Prüfsummen ' + a + ' ' + b + ' ' + c); }
  // KP11 nur einer greift zugleich an (WP5): zwei Nahkämpfer, KI an, 20 s; nie zwei gleichzeitig im Ausholen
  { const { K } = mach({ ki: true }); K.setze('schlaeger', 1.5, 1.5); K.setze('schlaeger', -1.5, 1.5); let max = 0, aus = 0; for (let i = 0; i < 1200; i++) { K.schritt(1 / 60); const n = K.gegner.filter(g => g.akt && g.akt.art === 'ausholen').length; max = Math.max(max, n); if (n) aus++; }
    ok('KP11', max === 1 && aus > 30, 'gleichzeitig ausholend höchstens ' + max + ', Bilder mit Ausholen ' + aus); }
  const rot = [];
  for (const n of ['KP1', 'KP2', 'KP3', 'KP4', 'KP5', 'KP6', 'KP7', 'KP8', 'KP9', 'KP10', 'KP11']) { if (E[n] && E[n].length) { rot.push(n); if (!variante) console.log(n, 'ROT  ' + E[n].join(' · ')); } else if (!variante) console.log(n, 'ok'); }
  return rot;
}

if (GEGEN) {
  const soll = { fenster: ['KP2'], zonen: ['KP1', 'KP6'], wand: ['KP6', 'KP7'] }; let gut = 0;
  for (const v in soll) { const r = pruefe(v), an = soll[v].every(n => r.includes(n)); if (an) gut++; console.log('Gegenprobe ' + v + ': rot ' + r.join(', ') + (an ? ' – schlägt an' : ' – SCHLÄGT NICHT AN')); }
  console.log('GEGENPROBE: ' + gut + ' von 3 schlagen an'); process.exit(gut === 3 ? 0 : 1);
} else { const r = pruefe(null); console.log(r.length ? 'ROT: ' + r.join(', ') : 'alle grün'); process.exit(r.length ? 1 : 0); }
