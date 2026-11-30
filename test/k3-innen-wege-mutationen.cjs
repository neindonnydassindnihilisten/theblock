// THE BLOCK – Gegenproben zu test/k3-innen-wege.cjs (Spur E, Nachtarbeit N5). AUSBAU-E. Jede ändert den Kern an genau einer Stelle (Textersatz muss treffen, F72); die genannte Prüfung muss rot werden.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-weg-'));
const FAELLE = [   // Lauf 3: neu gefasst für das Netz (die Ersätze von N5 treffen den neuen Code nicht mehr)
  ['W2', 'Körper sperren im Netz nicht (Spielraum fest)', k => k.replace('if (d < sp[c * KM + q]) sp[c * KM + q] = d; } } }', '} } }')],
  ['W2', 'harte Körper nur mit Radius 0,38 (W7 vergessen)', k => k.replace('for (const k of r.k) { const rr = k.hart ? RF + R.wand_plus : RF, w = rr + SPM;', 'for (const k of r.k) { const rr = RF, w = rr + SPM;')],
  ['W2', 'Kantenmitte nie geprüft (Lauf 3: Stelle im neuen Netz)', k => k.replace('if (sp[c * KM + q] + sp[c2 * KM + q2] < L + 1e-6) {', 'if (false) {')],
  ['W2', 'Glätten ohne Prüfung', k => k.replace('const yy = strecke(roh[i], roh[j]); if (yy !== null && Math.abs(yy - roh[j][2]) < .02) break;', 'break;')],
  ['W9', 'Stufe beliebig hoch (seitlich auf die Treppe)', k => k.replace('if (y2 > y + .6 || y2 < y - 1.5 || sp[c2 * KM + q2] < 0) return -1;', 'if (sp[c2 * KM + q2] < 0) return -1;')],
  ['W3', 'Fläche: davor statt darin (Befund 4)', k => k.replace('const drin = kand.filter(k => k[0] === 0); (drin.length ? drin : kand).forEach(k => ziel.add(k[1]));', 'kand.forEach(k => ziel.add(k[1]));')],
  ['W3', 'Umweg (Schätzung zehnfach, gierig, ohne Glätten)', k => k.replace('return Math.hypot(Math.max(0, ga - x, x - gb), Math.max(0, gc - z, z - gd)); };', 'return 10 * Math.hypot(Math.max(0, ga - x, x - gb), Math.max(0, gc - z, z - gd)); };').replace('for (; j > i + 1; j--) {', 'for (j = i + 1; j > i + 1; j--) {')],
  ['W3', 'Möbel-Zugang 1,5 m weit', k => k.replace('const rand = fl ? .7 : 1.5, kand = [];', 'const rand = fl ? 1.5 : 1.5, kand = [];')],
  ['W9', 'Ziele ohne Inseln (Lauf 3: Stelle im neuen Netz, Kandidaten aus allen Teilen)', k => k.replace("if (sp[u] < 0 || teil[u] < 0 || !I.has(teil[u]) || Math.abs(hy[u] - ny) >= .6) continue;", "if (sp[u] < 0 || Math.abs(hy[u] - ny) >= .6) continue;")],
  ['W6', 'Weg hängt von der Reihenfolge ab (Netz wird beim zweiten Mal anders)', k => k.replace("this._netze = this._netze || {}; if (this._netze[r.id]) return this._netze[r.id];", "this._netze = this._netze || {}; if (this._netze[r.id]) { this._netze[r.id].sp[0] = -1; this._mal = (this._mal || 0) + 1; if (this._mal % 2) this._netze[r.id].sp.forEach((v, i, A) => { if (v < .02) A[i] = -1; }); return this._netze[r.id]; }")],
  ['W6', 'langsam (Netz bei jeder Anfrage neu)', k => k.replace("this._netze = this._netze || {}; if (this._netze[r.id]) return this._netze[r.id];", "this._netze = {};")],
  ['W7', 'wegZu nimmt die längste', k => k.replace('if (!best || L < best.L - 1e-9) best = { id: s.id, weg: w, L }; }', 'if (!best || L > best.L + 1e-9) best = { id: s.id, weg: w, L }; }')],
  ['W7', 'Belegung nicht beachtet', k => k.replace("if (s.zweck !== zweck || belegt.has(s.id)) continue;", "if (s.zweck !== zweck) continue;")],
  ['W8', 'Start im Körper: null (kein Ausweichen)', k => k.replace('if (!vonDabei) s0 = knoten(von[0], von[1], y0, .6); if (s0 < 0) return null;', 'if (!vonDabei) return null;')],
  ['W8', 'Ziel ohne Höhe: falscher Boden (6 m höher)', k => k.replace("const ny = Number.isFinite(nach[2]) ? nach[2] : (this.boden(nach[0], nach[1], y0) ?? y0);", "const ny = Number.isFinite(nach[2]) ? nach[2] : y0 + 6;")],
  ['W10', 'Lauf 3, zweiter Prüfer Befund 2: Kante nur in der Mitte und nur, wenn beide Enden knapp', k => k.replace('if (sp[c * KM + q] + sp[c2 * KM + q2] < L + 1e-6) {', 'if (Math.max(sp[c * KM + q], sp[c2 * KM + q2]) < L / 2 + 1e-6) {').replace('n = Math.ceil(L / .01);', 'n = 2;')],
  ['W10', 'Lauf 3, Befund 3: Ausgabe auf mm gerundet', k => k.replace('      return out;          // ungerundet', '      return out.map(p => p.map(v => Math.round(v * 1000) / 1000));          // ungerundet')],
  ['W10', 'Lauf 3: ohne Zugabe weg_rand und mit 5-cm-Schritten', k => k.replace('weg_rand: 0.005 ', 'weg_rand: 0.0 ').replace('n = Math.max(1, Math.ceil(L / .01));', 'n = Math.max(1, Math.ceil(L / .05));')],
  ['W9', 'Lauf 3, Befund 5: Teile nur schwach (jeder erreicht jeden)', k => k.replace('!I.has(teil[u])', 'false')],
  ['W9', 'Lauf 3, Befund 8: höchstens 3 Böden je Zelle', k => k.replace('let KM = 1; for (const L of liste.values()) KM = Math.max(KM, L.length);', 'let KM = 3;').replace('for (const [c, L] of liste) { L.sort((a, b) => a - b);', 'for (const [c, L] of liste) { L.splice(3); L.sort((a, b) => a - b);')],
  ['W9', 'Lauf 3, Nachprüfer Befund 1: Erreichbarkeit ohne Schließung über Zwischenteile', k => k.replace('      for (let t = 0; t < nt; t++) for (const v of [...erreicht[t]]) if (v !== t) for (const w of erreicht[v]) erreicht[t].add(w);', '      void 0;')],
  ['W1', 'Suche bricht nach 50 Knoten ab', k => k.replace("while (H.length) { const [, u] = pop(); if (zu.has(u)) continue; zu.add(u);", "while (H.length && zu.size < 50) { const [, u] = pop(); if (zu.has(u)) continue; zu.add(u);")],
];
let ok = 0; const aus = [];
FAELLE.forEach(([soll, name, f], i) => { const k = f(KERN); if (k === KERN) { aus.push('KAPUTT  ' + name + ': Ersatz trifft nicht'); return; }
  const d = path.join(TMP, 'k' + i + '.js'); fs.writeFileSync(d, k); let o = ''; try { o = execFileSync('node', [path.join(__dirname, 'k3-innen-wege.cjs'), '--still', '--kern', d], { encoding: 'utf8' }); } catch (e) { o = String(e.stdout || ''); }
  const rot = o.split('\n').filter(z => z.startsWith('ROT: ')).map(z => z.slice(5, 7)); if (rot.includes(soll)) { ok++; aus.push('ROT  ok ' + soll + ' ' + name + (rot.length > 1 ? ' (auch ' + rot.filter(r => r !== soll).join(', ') + ')' : '')); } else aus.push('GRÜN!   ' + soll + ' ' + name + ' (rot: ' + rot.join(', ') + ')'); });
const txt = aus.join('\n') + '\nERGEBNIS: ' + ok + ' von ' + FAELLE.length + ' Gegenproben rot'; console.log(txt);
fs.writeFileSync(path.join(ROOT, 'art/karte3/innen/wege-gegenproben.txt'), '# Gegenproben test/k3-innen-wege.cjs\n' + txt + '\n'); process.exit(ok === FAELLE.length ? 0 : 1);
