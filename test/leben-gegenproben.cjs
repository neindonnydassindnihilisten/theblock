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
  ['fern_im_echten_schritt', 'LE4', [['(nah ? 1 : F.TEMPO)', '1']]],
  ['nah_rast', 'LE4', [['(nah ? 1 : F.TEMPO)', 'F.TEMPO']]],
  ['fern_rast_in_der_naehe', 'LE4', [["const nah = st !== 'fern' || W.stufen.abstand(p.id) <= NAH_M;", "const nah = st !== 'fern';"]]],
  ['fern_ruckt_in_der_naehe', 'LE4', [["|| (st === 'fern' && nah && (W.runde + nr) % 6 === 0))) continue;", ")) continue;"]]],
  ['plan_haengt_am_tor', 'LE1', [["return p.torAnfang < 0 ? 2 : Math.ceil(reise(p.heim, p.torAnfang, 'fuss') / 60) + 2;", "return p.tor < 0 ? 2 : Math.ceil(reise(p.heim, p.tor, 'fuss') / 60) + 2;"]]],
  ['korb_vor_dienst', 'LE1', [["Z.forEach((e, k) => { if (e.was === 'dienst') eine(e, k); }); Z.forEach((e, k) => { if (e.was !== 'dienst') eine(e, k); });", "Z.forEach(eine);"]]],
  ['speicher_pruefung_lasch', 'LE6', [["return d.p.every((a, i) => personOk(a, i, d, inG, inS))", "return d.p.every((a) => Array.isArray(a) && (a.length === 7 || a.length === 18))"]]],
  ['fahrt_merkt_alte_lage', 'LE6', [["p.dann = -1; p.weg = null; p.r = 0; p.an = W.uhr.t + sek;", "p.dann = -1; p.weg = null; p.an = W.uhr.t + sek;"], ["p.seit = 0; p.ws = 0; p.wi = 0; p.r = 0;\n      if (k === AUS) { p.x = 0; p.z = 0; W.stufen.weg(p.id); return; }", "p.seit = 0; p.ws = 0; p.wi = 0;\n      if (k === AUS) { W.stufen.weg(p.id); return; }"]]],
  ['uhr_und_wecker_ungeheilt', 'LE6', [["if (jetzt < letzte || jetzt - letzte > 1440) {", "if (false) {"]]],
  ['umkehren_in_der_naehe', 'LE10', [["if (zielJetzt !== soll && !nahe(p.id)) lenkUm(p, soll);", "if (zielJetzt !== soll) lenkUm(p, soll);"]]],
  ['ohne_mindestaufenthalt', 'LE10', [["p.bleib = nah ? W.uhr.t + T.mindest_aufenthalt_min * 60 : 0;", "p.bleib = 0;"]]],
  ['fehler_haelt_alle_auf', 'LE10', [["if (p.w === letzte) sicher(weck, p); } }", "if (p.w === letzte) weck(p); } }"]]],
  ['ersatz_bleibt_im_vollen_haus', 'LE8', [["if ((p.ersatzBlock === cb ? p.ersatz : c.b.ort) === k) {", "if (c.b.ort === k) {"]]],
  ['sprung_tot', 'LE5', [['springe: (von, bis) => setze(bis)', 'springe: () => {}']]],
  ['speicher_ohne_wegstelle', 'LE6', [['p.x, p.z, p.r, p.ws, p.weg ?', 'p.x, p.z, p.r, 0, p.weg ?']]],
  ['speicher_ohne_wecker', 'LE6', [['const a = [p.ort, p.tun, p.w, p.ersatz', 'const a = [p.ort, p.tun, -1, p.ersatz']]],
  ['plan_jede_runde', 'LE7', [['const jetzt = Math.floor(W.uhr.t / 60), neueMinute = letzte < jetzt;', 'const jetzt = Math.floor(W.uhr.t / 60), neueMinute = letzte < jetzt; for (const p of P) { planVon(p, 0); planVon(p, 1); }']]],
  ['platz_egal', 'LE8', [['bel[k] - belPers[k] > O[k].pl) { const c', 'false) { const c'], ['bel[k] - belPers[k] >= O[k].pl) { k = p.heim;', 'false) { k = p.heim;']], { LEBEN_BEV: enge }],
  ['dienst_um_eins', 'LE9', [['a -= vorlauf(p, p.ref.ar);', 'b += 60 - a; a = 60;']]],
  ['kommt_nie_an', 'LE10', [['p.wi = w.length - 1; p.ws = 0; return true;', 'p.wi = 0; p.ws = 0; return false;']]],
  ['nl_ohne_gutschrift', 'LE11', [['function nlWeg(n, grund) { nl[n.heim]++; W.stufen.weg(n.id);', 'function nlWeg(n, grund) { W.stufen.weg(n.id);']]],
  ['nl_vor_der_nase', 'LE11', [['(dn < BL.abstand_min_m || d > BL.abstand_max_m ||', '(d > BL.abstand_max_m ||']]],
  ['nl_ohne_uhr', 'LE11', [['je = tab[h0] + (tab[(h0 + 1) % 24] - tab[h0]) * f;', 'je = 10;']]],
  ['nl_steht_ausser_nah', 'LE11', [["if (st !== 'nah' && (W.runde + n.nr) % 6 !== 0) continue;", "if (st !== 'nah') continue;"]]],
  ['nl_falscher_wochentag', 'LE11', [["tab = BL.je_1000[tagart(W.uhr.wochentag)]", "tab = BL.je_1000[tagart(W.uhr.wochentag0)]"]]],
  ['nl_volle_stunde', 'LE11', [["const h = (W.uhr.t % 86400) / 3600, h0", "const h = W.uhr.stunde, h0"]]],
  ['nl_alles_im_bild_leer', 'LE11', [["if (!nurErst && !gesetzt) for", "if (!nurErst && !erst) for"]]],
  ['nl_suchen_umsonst', 'LE11', [["const schnitt = W.runde <= nlSchnittBis; if (nurErst && !schnitt) return;", "const schnitt = W.runde <= nlSchnittBis;"], ["if (!nurErst && !gesetzt) for", "if (!nurErst && !erst) for"]]],
  ['nl_zweiter_spieler_egal', 'LE11', [["dn = naechster(O[von].x, O[von].y);", "dn = d;"]]],
  ['nl_speicher_ohne_wegstelle', 'LE11', [['n.r, n.ws, n.weg.slice(n.wi)]', 'n.r, 0, n.weg.slice(n.wi)]']]],
  ['nl_luftlinie', 'LE11', [['const weg = wegZwischen(von, ziel), lg = wegLaenge(weg);', 'const weg = [O[von].k, O[ziel].k], lg = 100;']]],
  ['nl_im_bild', 'LE11', [['|| (dn < BL.im_bild_ab_m && sichtbar(O[von].x, O[von].y)))) continue;', ')) continue;']]],
  ['nl_sprung_im_bild', 'LE11', [['if (naechster(n.x, n.z) < 12 || (!schnitt && sichtbar(n.x, n.z))) {', 'if (naechster(n.x, n.z) < 12) {']]],
  ['nl_strasse_bleibt_leer', 'LE11', [['else if (W.runde % 6 === 0) nlTakt(true);', '']]],
  ['nl_schnitt_bleibt_leer', 'LE11', [['if (!nlNeu(s.x, s.z, true, schnitt)) break; gesetzt++; }', 'if (!nlNeu(s.x, s.z, true, false)) break; gesetzt++; }']]],
  ['nl_speicher_ohne_schnitt', 'LE11', [['nlSchnittBis = d.nl.sb; nlLetzt.clear(); for (const a of d.nl.sp) nlLetzt.set(a[0], [a[1], a[2]]);', 'nlLetzt.clear();']]],
  ['sprung_zum_stehplatz', 'LE3', [['function wegFuer(p, a, b) { const w = wegZwischen(a, b), sa = stehplatz(p, a), sb = stehplatz(p, b); if (sa !== w[0]) w.unshift(sa); if (sb !== w[w.length - 1]) w.push(sb); return w; }', 'function wegFuer(p, a, b) { return wegZwischen(a, b); }']]],
  ['nl_weit_bleibt', 'LE11', [["{ n.fort = 'weit'; fort++; continue; }", '{ }']]],
  ['nl_ohne_deckel', 'LE11', [['return Math.min(BL.hoechstens, Math.round(s * je / 1000));', 'return Math.round(s * je / 1000) * 4;'], ['i < soll && NL.length < deckel; i++', 'i < soll; i++'], ['i < n && NL.length < deckel; i++', 'i < n; i++']]],
];
function lauf(kern, nur, env) { const r = spawnSync(process.execPath, [TEST, '--json', '--nur', nur], { env: { ...process.env, LEBEN_KERN: kern, ...(env || {}) }, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 26 });
  try { return JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { return [{ nr: nur, ok: false, info: 'Absturz oder Zeit um: ' + (r.stderr || '').slice(0, 120) }]; } }
let gut = 0, n = 0;
// Vorprobe: der richtige Kern besteht LE8 auch mit den engen Daten (die Umleitung wirkt), sonst wäre die Gegenprobe „platz_egal“ nichts wert
{ const e = lauf(KERN, 'LE8', { LEBEN_BEV: enge }); n++; const ok = e.length === 1 && e[0].ok; gut += ok; console.log((ok ? 'grün (gut) ' : 'FALSCH     ') + 'vorprobe_enge_plaetze: richtiger Kern, ein Gastplatz je Kneipe – ' + (e[0] && e[0].info)); }
const NUR = process.argv[2] ? process.argv[2].split(',') : null;
// Vorprobe je Teil (12.12., nach einem Loch: LE4 und LE6 waren allein gerufen immer rot – die Gegenproben dazu sagten nichts): der richtige Kern besteht jeden Teil auch allein
const allein = new Map(); function bestehtAllein(nr, env) { const k = nr + (env ? JSON.stringify(env) : ''); if (!allein.has(k)) { const e = lauf(KERN, nr, env), ok = e.length === 1 && e[0].ok; allein.set(k, ok); n++; gut += ok; console.log((ok ? 'grün (gut) ' : 'FALSCH     ') + 'vorprobe_allein ' + nr + ': richtiger Kern, nur dieser Teil – ' + ((e[0] && e[0].info) || '').slice(0, 110)); } return allein.get(k); }
for (const [name, nr, ers, env] of PROBEN) {
  if (NUR && !NUR.includes(name) && !NUR.includes(nr)) continue;
  let s = quelle.replace("require('../fundament/fundament.js')", 'require(' + JSON.stringify(path.join(ROOT, 'tools/fundament/fundament.js')) + ')'), fehlt = null;
  for (const [alt, neu] of ers) { if (s.split(alt).length !== 2) { fehlt = alt; break; } s = s.replace(alt, neu); }
  n++; if (fehlt) { console.log('FALSCH     ' + name + ': Stelle nicht genau einmal im Kern: ' + fehlt); continue; }
  if (!bestehtAllein(nr, env)) { console.log('FALSCH     ' + name + ' → ' + nr + ': der richtige Kern besteht ' + nr + ' allein nicht, die Gegenprobe sagt nichts'); continue; }
  const pf = path.join(tmp, name + '.js'); fs.writeFileSync(pf, s); const e = lauf(pf, nr, env), rot = e.filter(x => !x.ok).map(x => x.nr), ok = rot.includes(nr);
  gut += ok; console.log((ok ? 'rot (gut)  ' : 'FALSCH     ') + name + ' → ' + nr + ': ' + (rot.length ? 'rot ' + rot.join(', ') : 'alles grün') + ' – ' + ((e.find(x => x.nr === nr) || {}).info || '').slice(0, 150));
}
console.log('Gegenproben Leute-Kern: ' + gut + ' von ' + n + ' richtig'); process.exit(gut === n ? 0 : 1);
