// THE BLOCK – Gegenproben der Prüfung Innenräume als Mutationen des Kerns (Spur E, AUSBAU-E; F65, F68, F71, F72, F73).
// Jede Mutation verfälscht src/k3/innen.js an genau einer Stelle; test/k3-innen.cjs muss dann mindestens eine Prüfung rot melden.
// Zählt nur, wenn die Stelle genau einmal vorkommt (sonst „Stelle fehlt“) und der verfälschte Kern lädt (sonst „lädt nicht“). Vorher: unveränderter Kern im selben Modus ohne ROT.
// Jede Zahl aus REGELN hat eine Mutation (F71). Aufruf: node test/k3-innen-mutationen.cjs
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'src/k3/innen.js'), 'utf8');
// Gleichwertig gestrichen (Lauf 1, 30.11.; gemessen: einzige grüne von 48): „Schnitt auch im Auto“ (Bedingung !s.auto beim Auslösen) – die Blende wird eine Runde
// später durch „im Auto abbrechen“ verworfen, bevor sie einen Wert über 0 hat; kein Fall kann das unterscheiden. Die Mutation „Blende im Auto nicht abgebrochen“ deckt die Regel.
const M = [
  ['wand_plus 0', 'wand_plus: 0.2,', 'wand_plus: 0,'],
  ['kamera_wand 0,22', 'kamera_wand: 0.5,', 'kamera_wand: 0.22,'],
  ['kamera_decke 0', 'kamera_decke: 0.35,', 'kamera_decke: 0,'],
  ['tuer_radius 0,3', 'tuer_radius: 0.9,', 'tuer_radius: 0.3,'],
  ['tuer_scharf 2,0', 'tuer_scharf: 1.3,', 'tuer_scharf: 2.0,'],
  ['blende_ab 0,6', 'blende_ab: 0.3,', 'blende_ab: 0.6,'],
  ['blende_auf 1,0', 'blende_auf: 0.3,', 'blende_auf: 1.0,'],
  ['boden_greift 6,5', 'boden_greift: 1.5,', 'boden_greift: 6.5,'],
  ['ebene_ueber -0,5', 'ebene_ueber: 0.5,', 'ebene_ueber: -0.5,'],
  ['raum_unter -1', 'raum_unter: 1.0,', 'raum_unter: -1.0,'],
  ['raum_ueber -20', 'raum_ueber: 0.5,', 'raum_ueber: -20,'],
  ['schnitt_ueber 4', 'schnitt_ueber: 2.6,', 'schnitt_ueber: 4,'],
  ['Schnitt nur von oben', 'sichten_mit_schnitt: [0, 4]', 'sichten_mit_schnitt: [0]'],
  ['Boden ohne Bezug auch im Schnitt-Raum', "if (ref === undefined) { if (r.art === 'nahtlos') return r.y0; continue; }", 'if (ref === undefined) return r.y0;'],
  ['Kollision ohne Höhenband', 'for (const k of q.k) { if (k.y1 < y + .35 || k.y0 > y + 2) continue;', 'for (const k of q.k) { if (false) continue;'],
  ['Hohe Körper ohne Abstand', "k.hart = k.art === 'wand' || (k.art !== 'gelaender' && k.y1 - k.y0 >= 1.6);", "k.hart = k.art === 'wand';"],
  ['Hohe Körper ab 2,5 m', 'k.y1 - k.y0 >= 1.6);', 'k.y1 - k.y0 >= 2.5);'],
  ['Kamera ohne Höhenband', 'if (k.y0 > py + 3.95 || k.y1 < py + .3) continue; ', ''],
  ['Kamera drinnen ohne Wände', 'if (nahe(x, z, k, rr)) return true; } return false; }', '} return false; }'],
  ['Kamera nur am Ende geprüft', 'for (let i = 1; i <= n; i++) {', 'for (let i = n; i <= n; i++) {'],
  ['Kamera-Deckenregel nur in der Mitte', 'for (let i = -1; i < 8; i++)', 'for (let i = -1; i < 0; i++)'],
  ['Tür in jeder Höhe', 'Math.abs(s.y - t.aussen.y) < 3', 'Math.abs(s.y - t.aussen.y) < 1e9'],
  ['Blende im Auto nicht abgebrochen', 'if (this.blende && s.auto) this.abbrechen();', ''],
  ['Abbrechen wirkungslos', 'abbrechen() { this.blende = null; this.folge = null; }', 'abbrechen() { this.folge = null; }'],      // Lauf 3: abbrechen setzt auch die Kamera-Folge zurück; die Gegenprobe nimmt weiter nur die Blende heraus
  ['Halten nie', "halte: b ? (b.gesetzt ? { x: b.ziel.x, z: b.ziel.z } : b.start) : null };", 'halte: null };'],
  ['Blende ohne Aufblenden', 'if (b.t >= R.blende_ab + R.blende_auf - 1e-9) this.blende = null;', 'if (b.gesetzt) this.blende = null;'],
  ['Blendewert 0', "const wert = !b ? 0 :", 'const wert = 1 ? 0 :'],
  ['Kesselhaus ohne Bezug null', "if (ref === undefined) { if (r.art === 'nahtlos') return r.y0; continue; }", 'if (ref === undefined) continue;'],
  ['Speichern ohne Blick', 'y: l.y, blick: l.blick }', 'y: l.y }'],
  ['Abmelden wirkungslos', 'return () => { this.abo = this.abo.filter(f => f !== fn); };', 'return () => {};'],
  ['Stellflächen als Verweis', '.map(s => JSON.parse(JSON.stringify(s)));', ';'],
  ['Kamera draußen ohne Hülle', 'if (imPoly(x, z, q.umriss)) return true; for (const k of q.w)', 'for (const k of q.w)'],
  ['Prüfsumme fest', 'pruefsumme() { return JSON.stringify([this.zust, this.zaehler,', 'pruefsumme() { return JSON.stringify([0, 0,'],
  ['Raum nur als Kasten', 'if (imPoly(x, z, r.umriss)) return r;', 'return r;'],
  ['Möbel sperren nie', "for (const k of q.k) { if (k.y1 < y + .35 || k.y0 > y + 2) continue;", "for (const k of q.k) { if (k.art === 'moebel' || k.y1 < y + .35 || k.y0 > y + 2) continue;"],
  ['Säulen sperren nie', "for (const k of q.k) { if (k.y1 < y + .35 || k.y0 > y + 2) continue;", "for (const k of q.k) { if (k.art === 'saeule' || k.y1 < y + .35 || k.y0 > y + 2) continue;"],
  ['Kamera ohne Decke', 'if (!this.zust.raum) return eye[1]; let y = eye[1];', 'return eye[1]; let y = eye[1];'],
  ['Decke ohne Empore', 'for (const b of r.boeden) if (b.ebene > 0 && imPoly(x, z, b.p)) nimm(b.y - (r.empore_dicke || 0));', ''],
  ['Ereignisse sofort', 'this.post = [];\n      let aktion = null;', 'let aktion = null;'],
  ['Schnitt hinaus nach innen', 'start(d, wohin, s) { const z = d.t[wohin];', "start(d, wohin, s) { const z = d.t['innen'];"],
  ['Laden ohne Prüfung', 'if (ok) return { x: st.x, z: st.z, y: st.y, blick: st.blick || 0 };', 'return { x: st.x, z: st.z, y: st.y, blick: st.blick || 0 };'],
  ['Schnitt-Raum von draußen sichtbar', 'if (ia !== ib) return false; }', '}'],
  ['Treppe flach', 'const s = Math.max(0, Math.min(t.l, (x - t.a_[0]) * t.d_[0] + (z - t.a_[1]) * t.d_[1])), y = t.y0 + (t.y1 - t.y0) * s / t.l;', 'const y = t.y0;'],
  ['Raum ohne Höhenband', 'if (y !== undefined && (y < r.y0 - R.raum_unter || y > r.oben + R.raum_ueber)) continue;', ''],
  ['Stellflächen ohne Zweck', 'filter(s => !zweck || s.zweck === zweck)', 'filter(s => true)'],
  ['Ebene immer 0', 'this.zust.ebene = r ? this.ebeneIn(r, s.y) : 0;', 'this.zust.ebene = 0;'],
  ['Dach in allen Sichten aus', 'dachAus(sicht) { return !!this.zust.raum && this.REGELN.sichten_mit_schnitt.includes(sicht); }', 'dachAus(sicht) { return !!this.zust.raum; }'],
  ['Wieder scharf nie', 'if ((id === d.r.id ? it : au) > R.tuer_scharf) this.scharf[key] = true;', ''],
];
function lauf(datei) { try { return { aus: cp.execFileSync('node', [path.join(ROOT, 'test/k3-innen.cjs'), '--kern', datei, '--still'], { encoding: 'utf8', timeout: 300000 }), rc: 0 }; } catch (e) { return { aus: (e.stdout || '') + (e.stderr || ''), rc: e.status }; } }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'innen-mut-'));
const ohne = path.join(tmp, 'ohne.js'); fs.writeFileSync(ohne, KERN); const o = lauf(ohne);
if (/ROT:|Kern fehlt/.test(o.aus) || o.rc !== 0) { console.log('Unveränderter Kern im Mutationsmodus nicht grün:\n' + o.aus); process.exit(1); }
console.log('Unveränderter Kern: ROT leer, ' + o.aus.trim().split('\n').pop());
let rot = 0, gruen = [], kaputt = [];
for (const [name, alt, neu] of M) {
  const n = KERN.split(alt).length - 1; if (n !== 1) { kaputt.push(name + ': Stelle ' + n + '× gefunden'); continue; }
  const d = path.join(tmp, 'm.js'); fs.writeFileSync(d, KERN.replace(alt, neu));
  try { delete require.cache[d]; require(d); } catch (e) { kaputt.push(name + ': lädt nicht (' + e.message.split('\n')[0] + ')'); continue; }
  const r = lauf(d), z = (r.aus.match(/^ROT: (I\d)/gm) || []).map(x => x.slice(5));
  if (/Kern fehlt/.test(r.aus)) { kaputt.push(name + ': Kern lädt im Test nicht'); continue; }
  if (z.length) { rot++; console.log('rot   ' + name + ' → ' + z.join(', ')); } else { gruen.push(name); console.log('GRÜN  ' + name); }
}
console.log('GEGENPROBEN: ' + rot + ' von ' + M.length + ' rot' + (gruen.length ? '; grün geblieben: ' + gruen.join(', ') : '') + (kaputt.length ? '; ungültig: ' + kaputt.join(', ') : ''));
process.exit(rot === M.length ? 0 : 1);
