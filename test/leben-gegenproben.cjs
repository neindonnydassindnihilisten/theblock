// THE BLOCK – Gegenproben zum Rechenkern „Leute“ (Stufe 2): je Prüfung eine absichtlich falsche Fassung des Kerns; test/leben.cjs muss am richtigen Teil rot werden.
// Aufruf: node test/leben-gegenproben.cjs          (ändert nichts am Kern; die falschen Fassungen liegen in einem Arbeitsordner)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), KERN = path.join(ROOT, 'tools/leben/leben.js'), TEST = path.join(ROOT, 'test/leben.cjs');
const quelle = fs.readFileSync(KERN, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'leben-gp-'));
const enge = path.join(tmp, 'bev-eng.json');                                       // Daten mit einem einzigen Gastplatz je Kneipe (für LE8)
{ const B = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/leben/bevoelkerung.json'))); for (const o of B.orte) if (['kneipe', 'hafenkneipe', 'cafe', 'kiosk', 'imbiss'].includes(o.art)) o.pl = 1; fs.writeFileSync(enge, JSON.stringify(B)); }
const PROBEN = [
  ['plan_zufall', 'LE1', [["F.wuerfel('plan', p.id, tag, k, 'p') < e.p", 'Math.random() < e.p']]],
  ['plan_luecke', 'LE1', [['if (t < 1440) aus.push({ a: t, b: 1440, was, ort: so }); return aus;', 'return aus;']]],
  ['fahrt_verloren', 'LE2', [["p.von = von; p.ort = -1; p.modus = 'fahrt'; p.ziel = ziel;", 'p.von = von; p.ort = -1; p.ziel = ziel;']]],
  ['luftlinie', 'LE3', [['n++; p.weg = wegFuer(p, p.von, p.ziel);', 'n++; p.weg = [O[p.von].k, O[p.ziel].k];']]],
  ['fern_im_echten_schritt', 'LE4', [['(fern ? F.TEMPO : 1)', '1']]],
  ['nah_rast', 'LE4', [['(fern ? F.TEMPO : 1)', 'F.TEMPO']]],
  ['sprung_tot', 'LE5', [['springe: (von, bis) => setze(bis)', 'springe: () => {}']]],
  ['speicher_ohne_wegstelle', 'LE6', [['p.r, p.ws, p.ersatzHeim ? 1 : 0', 'p.r, 0, p.ersatzHeim ? 1 : 0']]],
  ['speicher_ohne_wecker', 'LE6', [['const a = [p.ort, p.tun, p.w, p.ersatz', 'const a = [p.ort, p.tun, -1, p.ersatz']]],
  ['plan_jede_runde', 'LE7', [['const jetzt = Math.floor(W.uhr.t / 60), neueMinute = letzte < jetzt;', 'const jetzt = Math.floor(W.uhr.t / 60), neueMinute = letzte < jetzt; for (const p of P) { planVon(p, 0); planVon(p, 1); }']]],
  ['platz_egal', 'LE8', [['bel[k] - belPers[k] > O[k].pl) { const c', 'false) { const c'], ['bel[k] - belPers[k] >= O[k].pl) { k = p.heim;', 'false) { k = p.heim;']], { LEBEN_BEV: enge }],
  ['dienst_um_eins', 'LE9', [['a -= vorlauf(p, p.ref.ar);', 'b += 60 - a; a = 60;']]],
  ['kommt_nie_an', 'LE10', [['p.wi = w.length - 1; p.ws = 0; return true;', 'p.wi = 0; p.ws = 0; return false;']]],
  ['nl_ohne_gutschrift', 'LE11', [['function nlWeg(n, grund) { nl[n.heim]++; W.stufen.weg(n.id);', 'function nlWeg(n, grund) { W.stufen.weg(n.id);']]],
  ['nl_vor_der_nase', 'LE11', [['(d < BL.abstand_min_m || d > BL.abstand_max_m ||', '(d > BL.abstand_max_m ||']]],
  ['nl_ohne_uhr', 'LE11', [['je = tab[h0] + (tab[(h0 + 1) % 24] - tab[h0]) * f;', 'je = 10;']]],
  ['nl_bleibt_stehen', 'LE11', [["if (st === 'fern' || !st) { if (W.runde - n.r >= 30) { n.fort = 'fern'; fort++; } continue; }", "if (st === 'fern' || !st) continue;"]]],
  ['nl_speicher_ohne_wegstelle', 'LE11', [['n.r, n.ws, n.weg.slice(n.wi)]', 'n.r, 0, n.weg.slice(n.wi)]']]],
  ['nl_luftlinie', 'LE11', [['const weg = wegZwischen(von, ziel), lg = wegLaenge(weg);', 'const weg = [O[von].k, O[ziel].k], lg = 100;']]],
  ['nl_im_bild', 'LE11', [['|| (d < BL.im_bild_ab_m && sichtbar(O[von].x, O[von].y)))) continue;', ')) continue;']]],
  ['nl_sprung_im_bild', 'LE11', [['if (ex * ex + ez * ez < 144 || (!schnitt && sichtbar(n.x, n.z))) {', 'if (ex * ex + ez * ez < 144) {']]],
  ['nl_strasse_bleibt_leer', 'LE11', [['else if (W.runde % 6 === 0) nlTakt(true);', '']]],
  ['nl_schnitt_bleibt_leer', 'LE11', [['if (!nlNeu(s.x, s.z, erst, W.runde <= nlSchnittBis)) break; }', 'if (!nlNeu(s.x, s.z, erst, false)) break; }']]],
  ['nl_speicher_ohne_schnitt', 'LE11', [['nlSchnittBis = d.nl.sb; nlLetzt.clear(); for (const a of d.nl.sp) nlLetzt.set(a[0], [a[1], a[2]]);', 'nlLetzt.clear();']]],
  ['sprung_zum_stehplatz', 'LE3', [['function wegFuer(p, a, b) { const w = wegZwischen(a, b), sa = stehplatz(p, a), sb = stehplatz(p, b); if (sa !== w[0]) w.unshift(sa); if (sb !== w[w.length - 1]) w.push(sb); return w; }', 'function wegFuer(p, a, b) { return wegZwischen(a, b); }']]],
  ['nl_weit_bleibt', 'LE11', [["{ n.fort = 'weit'; fort++; continue; }", '{ }']]],
  ['nl_ohne_deckel', 'LE11', [['return Math.min(BL.hoechstens, Math.round(s * je / 1000));', 'return Math.round(s * je / 1000) * 4;'], ['i < neu && NL.length < BL.hoechstens * S.length; i++', 'i < neu; i++']]],
];
function lauf(kern, nur, env) { const r = spawnSync(process.execPath, [TEST, '--json', '--nur', nur], { env: { ...process.env, LEBEN_KERN: kern, ...(env || {}) }, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 26 });
  try { return JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { return [{ nr: nur, ok: false, info: 'Absturz oder Zeit um: ' + (r.stderr || '').slice(0, 120) }]; } }
let gut = 0, n = 0;
// Vorprobe: der richtige Kern besteht LE8 auch mit den engen Daten (die Umleitung wirkt), sonst wäre die Gegenprobe „platz_egal“ nichts wert
{ const e = lauf(KERN, 'LE8', { LEBEN_BEV: enge }); n++; const ok = e.length === 1 && e[0].ok; gut += ok; console.log((ok ? 'grün (gut) ' : 'FALSCH     ') + 'vorprobe_enge_plaetze: richtiger Kern, ein Gastplatz je Kneipe – ' + (e[0] && e[0].info)); }
const NUR = process.argv[2] ? process.argv[2].split(',') : null;
for (const [name, nr, ers, env] of PROBEN) {
  if (NUR && !NUR.includes(name) && !NUR.includes(nr)) continue;
  let s = quelle.replace("require('../fundament/fundament.js')", 'require(' + JSON.stringify(path.join(ROOT, 'tools/fundament/fundament.js')) + ')'), fehlt = null;
  for (const [alt, neu] of ers) { if (s.split(alt).length !== 2) { fehlt = alt; break; } s = s.replace(alt, neu); }
  n++; if (fehlt) { console.log('FALSCH     ' + name + ': Stelle nicht genau einmal im Kern: ' + fehlt); continue; }
  const pf = path.join(tmp, name + '.js'); fs.writeFileSync(pf, s); const e = lauf(pf, nr, env), rot = e.filter(x => !x.ok).map(x => x.nr), ok = rot.includes(nr);
  gut += ok; console.log((ok ? 'rot (gut)  ' : 'FALSCH     ') + name + ' → ' + nr + ': ' + (rot.length ? 'rot ' + rot.join(', ') : 'alles grün') + ' – ' + ((e.find(x => x.nr === nr) || {}).info || '').slice(0, 150));
}
console.log('Gegenproben Leute-Kern: ' + gut + ' von ' + n + ' richtig'); process.exit(gut === n ? 0 : 1);
