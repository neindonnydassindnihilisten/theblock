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
  ['fern_im_echten_schritt', 'LE4', [[': F.TEMPO))) da.push(p);', ': 1))) da.push(p);']]],
  ['nah_rast', 'LE4', [["(nah ? (rk && rk.art === 'fliehen' ? RK.fliehen_tempo : 1) : F.TEMPO)", 'F.TEMPO']]],
  ['fern_rast_in_der_naehe', 'LE4', [["const nah = nahe(p); if (!dran && !nah) continue;", "const nah = st !== 'fern'; if (!dran && !nah) continue;"]]],
  ['fern_ruckt_in_der_naehe', 'LE4', [["if (!dran && !(st === 'fern' && (W.runde + nr) % 6 === 0)) continue;", "if (!dran) continue;"]]],
  ['plan_haengt_am_tor', 'LE1', [["return p.torAnfang < 0 ? 2 : Math.ceil(reise(p.heim, p.torAnfang, 'fuss') / 60) + 2;", "return p.tor < 0 ? 2 : Math.ceil(reise(p.heim, p.tor, 'fuss') / 60) + 2;"]]],
  ['korb_vor_dienst', 'LE1', [["Z.forEach((e, k) => { if (e.was === 'dienst') eine(e, k); }); Z.forEach((e, k) => { if (e.was !== 'dienst') eine(e, k); });", "Z.forEach(eine);"]]],
  ['speicher_pruefung_lasch', 'LE6', [["if (!d.p.every((a, i) => personOk(a, i, d, inG, inS, i < BASIS ? P[i] : person(datenFuer('n' + d.zb[i - BASIS][0], d.zb[i - BASIS][1]), i)))) return false;", "if (!d.p.every((a) => Array.isArray(a) && (a.length === 7 || a.length === 18))) return false;"]]],
  ['fahrt_merkt_alte_lage', 'LE6', [["p.dann = -1; p.weg = null; p.r = 0; p.an = W.uhr.t + sek;", "p.dann = -1; p.weg = null; p.an = W.uhr.t + sek;"], ["p.seit = 0; p.ws = 0; p.wi = 0; p.r = 0;\n      if (k === AUS) { p.x = 0; p.z = 0; W.stufen.weg(p.id); return; }", "p.seit = 0; p.ws = 0; p.wi = 0;\n      if (k === AUS) { W.stufen.weg(p.id); return; }"]]],
  ['uhr_und_wecker_ungeheilt', 'LE6', [["if (jetzt < letzte || jetzt - letzte > 1440) {", "if (false) {"]]],
  ['umkehren_in_der_naehe', 'LE10', [["if (zielJetzt !== soll && !nahe(p) && !p.reak) lenkUm(p, soll);", "if (zielJetzt !== soll && !p.reak) lenkUm(p, soll);"]]],
  ['ohne_mindestaufenthalt', 'LE10', [["p.bleib = nah ? W.uhr.t + T.mindest_aufenthalt_min * 60 : 0;", "p.bleib = 0;"]]],
  ['fehler_haelt_alle_auf', 'LE10', [["if (p.w === letzte) sicher(weck, p); } }", "if (p.w === letzte) weck(p); } }"]]],
  ['ersatz_bleibt_im_vollen_haus', 'LE8', [["if ((p.ersatzBlock === cb ? p.ersatz : c.b.ort) === k) {", "if (c.b.ort === k) {"]]],
  ['sprung_tot', 'LE5', [['springe: (von, bis) => setze(bis, von)', 'springe: () => {}']]],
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
  ['nl_speicher_ohne_wegstelle', 'LE11', [['n.r, n.ws, n.weg.slice(), n.von, n.wi]', 'n.r, 0, n.weg.slice(), n.von, n.wi]']]],
  ['nl_luftlinie', 'LE11', [['const weg = wegZwischen(von, ziel), lg = wegLaenge(weg);', 'const weg = [O[von].k, O[ziel].k], lg = 100;']]],
  ['nl_im_bild', 'LE11', [['|| (dn < BL.im_bild_ab_m && sichtbar(O[von].x, O[von].y)))) continue;', ')) continue;']]],
  ['nl_sprung_im_bild', 'LE11', [['if (naechster(n.x, n.z) < 12 || (!schnitt && sichtbar(n.x, n.z))) {', 'if (naechster(n.x, n.z) < 12) {']]],
  ['nl_strasse_bleibt_leer', 'LE11', [['else if (W.runde % 6 === 0) nlTakt(true);', '']]],
  ['nl_schnitt_bleibt_leer', 'LE11', [['if (!nlNeu(s.x, s.z, true, schnitt)) break; gesetzt++; }', 'if (!nlNeu(s.x, s.z, true, false)) break; gesetzt++; }']]],
  ['nl_speicher_ohne_schnitt', 'LE11', [['nlSchnittBis = d.nl.sb; nlLetzt.clear(); for (const a of d.nl.sp) nlLetzt.set(a[0], [a[1], a[2]]);', 'nlLetzt.clear();']]],
  ['sprung_zum_stehplatz', 'LE3', [['function wegFuer(p, a, b) { const w = wegZwischen(a, b), sa = stehplatz(p, a), sb = stehplatz(p, b); if (sa !== w[0]) w.unshift(sa); if (sb !== w[w.length - 1]) w.push(sb); return w; }', 'function wegFuer(p, a, b) { return wegZwischen(a, b); }']]],
  ['nl_weit_bleibt', 'LE11', [["{ n.fort = 'weit'; fort++; continue; }", '{ }']]],
  ['nl_ohne_deckel', 'LE11', [['return Math.min(BL.hoechstens, Math.round(s * je / 1000));', 'return Math.round(s * je / 1000) * 4;'], ['i < soll && NL.length < deckel; i++', 'i < soll; i++'], ['i < n && NL.length < deckel; i++', 'i < n; i++']]],
  // Runde 4 (12.12.): Zeugen, Chronik, Gerüchte, Reaktionen, Benennen
  ['zeuge_immer_gesehen', 'LE12', [["reagiere(p, e, !!z.gesehen); }", "reagiere(p, e, true); }"]]],
  ['alle_in_hoerweite_reagieren', 'LE12', [["for (const z of zeugen) { const nr = nrVonId.get(z.id); if (nr === undefined) continue; const p = P[nr];", "for (const p of P) { if (d2(p.x, p.z, e.x, e.z) > e.hoer * e.hoer) continue; const z = { gesehen: false };"]]],
  ['reagiert_doppelt', 'LE12', [["if (p.reak || !frei || !tab) {", "if (!frei || !tab) {"]]],
  ['benannt_neue_kennung', 'LE13', [["const p = person(datenFuer(n.id, n.heim), P.length); P.push(p);", "const p = person(datenFuer(n.id, n.heim), P.length); p.id = 'Z' + n.nr; P.push(p);"]]],
  ['geruecht_ohne_zeugen', 'LE14', [["if (!zeugen.length && !e.zeugenFern) return;", ""]]],
  ['geruecht_sinkt_nicht', 'LE14', [["const gerAnteil = (h, t) => Math.max(0, Math.min(1, 1 - (t - (h + 1) * 3600) / WOCHE)),", "const gerAnteil = (h, t) => 1,"]]],
  ['geruecht_zuhause_statt_ankunft', 'LE14', [["function trage(p, k, t, von) { const g = W.gebietVon(O[k].x, O[k].y), rest = [],", "function trage(p, k, t, von) { const g = W.gebietVon(O[p.heim].x, O[p.heim].y), rest = [],"]]],
  ['geruecht_ohne_weitertragen', 'LE14', [["if (rk) angekommen(p, k, rk); if (k !== AUS && p.zg.length) trage(p, k, W.uhr.t);", "if (rk) angekommen(p, k, rk);"]]],
  ['geruecht_an_jedem_ort', 'LE14', [["if (--c[1] > 0) rest.push(c); } p.zg = rest; }", "rest.push(c); } p.zg = rest; }"]]],
  ['geruecht_sprung_vergisst', 'LE14', [["stell(p, c.tag * 1440 + c.b.b); if (k !== AUS && p.zg.length) trage(p, k, t, von); }", "stell(p, c.tag * 1440 + c.b.b); }"]]],
  ['temperament_egal', 'LE15', [["[p.d.t] || {})[e.staerke >= RK.hart_ab_staerke", "['mutig'] || {})[e.staerke >= RK.hart_ab_staerke"]]],
  ['hart_wie_klein', 'LE15', [["[e.staerke >= RK.hart_ab_staerke ? 'hart' : 'klein'];", "['klein'];"]]],
  ['gehoert_wie_gesehen', 'LE15', [["RK.reaktion[gesehen ? 'gesehen' : 'gehoert']", "RK.reaktion['gesehen']"]]],
  ['gaffer_geht_weiter', 'LE15', [["const rk = p.reak; if (rk && rk.art === 'gaffen') { if (W.uhr.t < rk.bis) continue; p.reak = null; }", "const rk = p.reak;"]]],
  ['gaffer_steht_ewig', 'LE15', [["if (W.uhr.t < rk.bis) continue; p.reak = null; }", "continue; }"]]],
  ['flucht_im_schritt', 'LE15', [["(rk && rk.art === 'fliehen' ? RK.fliehen_tempo : 1)", "1"]]],
  ['flucht_ohne_umdrehen', 'LE15', [["if (vor > RK.fliehen_schwelle_m && anflug(p.x, p.z, w.slice(0, i + 1).reverse(), e.x, e.z, RK.fliehen_blick_m) < vor) kehrUm(p); } }", "} }"]]],
  ['flucht_immer_umdrehen', 'LE15', [["if (vor > RK.fliehen_schwelle_m && anflug(p.x, p.z, w.slice(0, i + 1).reverse(), e.x, e.z, RK.fliehen_blick_m) < vor) kehrUm(p); } }", "kehrUm(p); } }"]]],
  ['flucht_ohne_bleiben', 'LE15', [["else if (rk.art === 'fliehen') p.bleib = Math.max(p.bleib, t + RK.fliehen_bleib_min * 60); }", "}"]]],
  ['flucht_steher_bleibt', 'LE15', [["if (p.modus !== 'fuss') gehLos(p, fluchtOrt(p, e), -1);", "if (p.modus !== 'fuss') { }"]]],
  ['flucht_immer_nach_hause', 'LE15', [["if (p.modus !== 'fuss') gehLos(p, fluchtOrt(p, e), -1);", "if (p.modus !== 'fuss') gehLos(p, p.heim, -1);"]]],
  ['melden_irgendwo', 'LE15', [["if (a < best) { best = a; ziel = k; } } if (ziel < 0) art = 'weiter'; }", "if (ziel < 0) { best = a; ziel = k; } } if (ziel < 0) art = 'weiter'; }"]]],
  ['melden_ohne_ankunft', 'LE15', [["sag('gemeldet', p, { tat: rk.tat, ort: k }); } }", "} }"]]],
  ['flucht_neben_dem_netz', 'LE15', [["p.weg = [b].concat(zur); p.wi = 0; p.ws = Math.max(0, l - p.ws);", "p.weg = [b].concat(zur.slice(1)); p.wi = 0; p.ws = Math.max(0, l - p.ws);"]]],
  ['zeugen_bleiben_namenlos', 'LE16', [["if (n && !nrVonId.has(id)) { benenne(n); neu++; } }", "}"]]],
  ['opfer_bleibt_namenlos', 'LE16', [["fremd = [e.opfer].concat(zeugen.map(z => z.id))", "fremd = zeugen.map(z => z.id)"]]],
  ['benannt_und_gutschrift', 'LE16', [["geher.push(p.nr); sag('benannt', p, {});", "geher.push(p.nr); nl[n.heim]++; sag('benannt', p, {});"]]],
  ['benannt_falsche_schicht', 'LE16', [["s = schichtHaus.get(h.id) || (B.gebiete[h.v] || {}).schicht || 'einfach'; d = {", "s = 'wohlhabend'; d = {"]]],
  ['benannt_bleibt_stehen', 'LE16', [["geher.push(p.nr); sag('benannt', p, {});", "sag('benannt', p, {});"]]],
  ['benannt_zufall', 'LE16', [["w = (k) => F.wuerfel('benannt', id, k)", "w = (k) => Math.random()"]]],
  ['benannt_springt', 'LE16', [["p.wi = n.wi; p.ws = n.ws; p.x = n.x; p.z = n.z;", "p.wi = n.wi; p.ws = n.ws;"]]],
  ['speicher_ohne_reaktion', 'LE16', [["for (const a of d.rk) P[a[0]].reak = { art: a[1], bis: Math.min(a[2], (d.letzte + 1) * 60 + REAK_MAX), tat: a[3], ort: a[4], x: a[5], z: a[6] }; ", ""]]],
  ['speicher_ohne_geruecht', 'LE16', [["GER.clear(); for (const a of d.ger) GER.set(a[0], new Map(a[1]));", "GER.clear();"]]],
  ['speicher_benannte_lasch', 'LE16', [["for (const [k, n] of je) if (n > nlBasis[k]) return false;", ""]]],
  ['speicher_reaktion_lasch', 'LE16', [["ARTEN.includes(a[1]) && a[1] !== 'weiter' && ", ""]]],
  // Runde 4, Nachträge nach der zweiten Prüfung (12.12.): zu jedem Teil von LE16b mindestens eine falsche Fassung; das fünfte Feld nennt den Teil, der rot werden muss
  ['zweite_tat_wuerfelt_nicht', 'LE12', [["if (p.reak || !frei || !tab) {", "if (p.reak || !frei || !tab || e.nr > 1) {"]]],
  ['melden_mit_mindestaufenthalt', 'LE15', [["p.bleib = t + RK.melden_min * 60; sag('gemeldet'", "p.bleib = Math.max(p.bleib, t + RK.melden_min * 60); sag('gemeldet'"]]],
  ['tat_runde_langsam', 'LE16', [["if (!e.tat) return;", "if (!e.tat) return; { const t0 = Date.now(); while (Date.now() - t0 < 15) ; }"]]],
  ['dichte_ohne_benannte', 'LE16b', [["for (let i = BASIS; i < P.length; i++) { const p = P[i]; if (p.modus !== 'fuss') continue; const dx = p.x - s.x, dz = p.z - s.z; if (dx * dx + dz * dz <= r2) da++; }", ""]], undefined, 'Dichte'],
  ['alle_benannten_gleich', 'LE16b', [["w = (k) => F.wuerfel('benannt', id, k), s = schichtHaus", "w = (k) => 0.5, s = schichtHaus"]], undefined, 'Leute'],
  ['nur_erste_tat_getragen', 'LE16b', [["p.zg.length < ZG_MAX) p.zg.push(", "p.zg.length < 1) p.zg.push("]], undefined, 'zwei Taten'],
  ['ferne_zeugen_ohne_geruecht', 'LE16b', [["if (!zeugen.length && !e.zeugenFern) return;", "if (!zeugen.length) return;"]], undefined, 'weit weg'],
  ['sprung_nach_frist_vergisst', 'LE16b', [["ab = von === undefined ? t : von;", "ab = t;"]], undefined, 'langer Zeitsprung'],
  ['geruechte_bleiben_im_stand', 'LE16b', [["for (const h of [...GER.keys()]) if (gerAnteil(h, t) <= 0) GER.delete(h);", ""]], undefined, 'nach einer Woche'],
  ['fristen_bleiben_im_stand', 'LE16b', [["if (p.zg.length && p.zg.some(c => t > c[2])) p.zg = p.zg.filter(c => t <= c[2]);", ""]], undefined, 'nach einer Woche'],
  ['speicher_nur_restweg', 'LE16b', [["p.weg ? p.weg.slice() : null, p.weg ? p.wi : 0)", "p.weg ? p.weg.slice(p.wi) : null, 0)"], ["n.weg.slice(), n.von, n.wi]) },", "n.weg.slice(n.wi), n.von, 0]) },"]], undefined, 'Speichern vor der Tat'],
  ['naehe_aus_den_stufen', 'LE16b', [["nahe = (p) => naechster(p.x, p.z) <= NAH_M;", "nahe = (p) => W.stufen.abstand(p.id) <= NAH_M;"]], undefined, 'Speichern vor der Tat'],
  ['gewicht_null_vermerkt', 'LE16b', [["if (wz > 0 && orte >= 1 && frist >= W.uhr.t && p.zg.length < ZG_MAX)", "if (p.zg.length < ZG_MAX)"]], undefined, 'eigene Stände'],
  ['geruecht_mit_falscher_stunde', 'LE16b', [["h = Math.floor(Math.min(t, jetzt) / 3600);", "h = Math.floor(t / 3600);"]], undefined, 'eigene Stände'],
  ['speicher_reaktion_ohne_grenze', 'LE16b', [["zahl(a[2]) && a[2] <= jetzt + F.SPRUNG_MAX && ganz(a[3]", "zahl(a[2]) && ganz(a[3]"]], undefined, 'veränderte Stände'],
  ['speicher_meldeort_egal', 'LE16b', [["(a[1] === 'melden' ? meldeOrte.includes(a[4]) : a[4] === -1)", "true"]], undefined, 'veränderte Stände'],
  ['speicher_geruecht_lasch', 'LE16b', [["c[0] > 0 && c[0] <= 1e6 && ganz(c[1], 1, 100) && zahl(c[2]) && c[2] <= jetzt + F.SPRUNG_MAX", "c[0] > 0 && ganz(c[1], 1, 100) && zahl(c[2])"]], undefined, 'veränderte Stände'],
  ['speicher_geruecht_zukunft', 'LE16b', [["ganz(a[0], 0, Math.floor(jetzt / 3600)) && Array.isArray(a[1])", "ganz(a[0], 0, 1e9) && Array.isArray(a[1])"]], undefined, 'veränderte Stände'],
  ['speicher_wegstelle_ungeprueft', 'LE16b', [["if (!ganz(a[18], 0, w === null ? 0 : w.length - 1)) return false;", ""]], undefined, 'veränderte Stände'],
  ['reaktion_nicht_gekuerzt', 'LE16b', [["bis: Math.min(a[2], (d.letzte + 1) * 60 + REAK_MAX), tat: a[3]", "bis: a[2], tat: a[3]"]], undefined, 'veränderte Stände'],
  ['gaffer_nicht_geweckt', 'LE16b', [["const wm = Math.ceil(p.reak.bis / 60); if (wm < p.w) stell(p, wm);", ""]], undefined, 'Reaktionen enden'],
  ['reaktion_ohne_hoechstdauer', 'LE16b', [["p.reak = { art, bis: t + REAK_MAX,", "p.reak = { art, bis: t + 100 * REAK_MAX,"]], undefined, 'Reaktionen enden'],
  ['sprung_laesst_reaktionen', 'LE16b', [["p.tor = p.torAnfang; p.reak = null; }", "p.tor = p.torAnfang; }"]], undefined, 'Zeitsprung beendet Reaktionen'],
  ['gehoben_im_echten_schritt', 'LE16b', [["const nah = nahe(p); if (!dran && !nah) continue;", "const nah = nahe(p) || st !== 'fern'; if (!dran && !nah) continue;"]], undefined, 'weit weg in Spielzeit'],
];
function lauf(kern, nur, env) { const r = spawnSync(process.execPath, [TEST, '--json', '--nur', nur], { env: { ...process.env, LEBEN_KERN: kern, ...(env || {}) }, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 26 });
  try { return JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { return [{ nr: nur, ok: false, info: 'Absturz oder Zeit um: ' + (r.stderr || '').slice(0, 120) }]; } }
let gut = 0, n = 0;
// Vorprobe: der richtige Kern besteht LE8 auch mit den engen Daten (die Umleitung wirkt), sonst wäre die Gegenprobe „platz_egal“ nichts wert
{ const e = lauf(KERN, 'LE8', { LEBEN_BEV: enge }); n++; const ok = e.length === 1 && e[0].ok; gut += ok; console.log((ok ? 'grün (gut) ' : 'FALSCH     ') + 'vorprobe_enge_plaetze: richtiger Kern, ein Gastplatz je Kneipe – ' + (e[0] && e[0].info)); }
const NUR = process.argv[2] ? process.argv[2].split(',') : null;
// Vorprobe je Teil (12.12., nach einem Loch: LE4 und LE6 waren allein gerufen immer rot – die Gegenproben dazu sagten nichts): der richtige Kern besteht jeden Teil auch allein
const allein = new Map(); function bestehtAllein(nr, env) { const k = nr + (env ? JSON.stringify(env) : ''); if (!allein.has(k)) { const e = lauf(KERN, nr, env), ok = e.length === 1 && e[0].ok; allein.set(k, ok); n++; gut += ok; console.log((ok ? 'grün (gut) ' : 'FALSCH     ') + 'vorprobe_allein ' + nr + ': richtiger Kern, nur dieser Teil – ' + ((e[0] && e[0].info) || '').slice(0, 110)); } return allein.get(k); }
for (const [name, nr, ers, env, unter] of PROBEN) {
  if (NUR && !NUR.includes(name) && !NUR.includes(nr)) continue;
  let s = quelle.replace("require('../fundament/fundament.js')", 'require(' + JSON.stringify(path.join(ROOT, 'tools/fundament/fundament.js')) + ')'), fehlt = null;
  for (const [alt, neu] of ers) { if (s.split(alt).length !== 2) { fehlt = alt; break; } s = s.replace(alt, neu); }
  n++; if (fehlt) { console.log('FALSCH     ' + name + ': Stelle nicht genau einmal im Kern: ' + fehlt); continue; }
  if (!bestehtAllein(nr, env)) { console.log('FALSCH     ' + name + ' → ' + nr + ': der richtige Kern besteht ' + nr + ' allein nicht, die Gegenprobe sagt nichts'); continue; }
  const pf = path.join(tmp, name + '.js'); fs.writeFileSync(pf, s); const e = lauf(pf, nr, env), rot = e.filter(x => !x.ok).map(x => x.nr), kopf = ((e.find(x => x.nr === nr) || {}).info || '').split(' · ')[0], ok = rot.includes(nr) && (!unter || (kopf.startsWith('ROT: ') && kopf.slice(5).split(', ').includes(unter)));   // mit Unterteil: genau dieser Teil muss unter den roten sein
  gut += ok; console.log((ok ? 'rot (gut)  ' : 'FALSCH     ') + name + ' → ' + nr + (unter ? ' (' + unter + ')' : '') + ': ' + (rot.length ? 'rot ' + rot.join(', ') : 'alles grün') + ' – ' + ((e.find(x => x.nr === nr) || {}).info || '').slice(0, 150));
}
console.log('Gegenproben Leute-Kern: ' + gut + ' von ' + n + ' richtig'); process.exit(gut === n ? 0 : 1);
