// THE BLOCK – Messung Spur B (Lauf 6, 28.11.2026): Wie lange braucht ein gerufenes Taxi in der Gesamtwelt (gesamt.js, Daten der Gamedesign-Probe) an der Zelle des Sprungpunkts
// „Test: Taxi – Telefonzelle (Taxi rufen)“? Wie Szene SZ4 in test/k3-gesamt.cjs (5 s laufen, anrufen, warten bis das gerufene Taxi steht), aber über 10 Saaten × 2 Startzeiten,
// damit G7 (Soll 90 s) nicht an zwei Saaten Glück misst. Nur Messung, keine Prüfung (keine Sollwerte verschoben – F56).
// Aufruf: node test/k3-taxi-anfahrt-saaten.cjs [<wurzel eines anderen Stands, z. B. einer Arbeitskopie>]
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..'), DIR = path.join(ROOT, 'src/k3'), lade = n => require(path.join(DIR, n + '.js'));
const M = { K3: lade('fundament'), G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'),
  P3: lade('polizei'), P2: lade('polizei2'), OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') }, GS = lade('gesamt');
const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i0 = s.indexOf('const D={') + 8; let DSTR = null;
{ let t = 0, inS = false, esc = false; for (let j = i0; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
  if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i0, j + 1); break; } } } }
// Sicht wie test/k3-gesamt.cjs (60 m rund, bis 240 m im Kegel ±1,05)
const sicht = (p, q) => { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 240) return false; let w = Math.atan2(dy, dx) - q.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 1.05; };
const erg = [];
for (const saat of [51, 52, 53, 54, 55, 56, 57, 58, 59, 60]) for (const start of [4 * 86400 + 11 * 3600, 15 * 3600]) {
  const D = JSON.parse(DSTR), T = GS.baue(M, D, { saat, start, sichtbar: sicht }), V = T.V;
  const o = D.orte.find(q => q.n === 'Test: Taxi – Telefonzelle (Taxi rufen)'); Object.assign(T.W.spieler, { x: o.x, y: o.z, blick: o.blick || 0 });
  let m = null, rot = 0, block = 0; T.W.ereignisse.hoere(e => { if (e.art === 'taxi_kommt') m = e.daten.m; });
  for (let k = 0; k < 150; k++) T.W.schritt();
  const an = T.TX.anrufen(); let w = null;
  if (an.ok) for (let k = 1; k <= 150 * 30; k++) { T.W.schritt(); const x = T.TX.taxis.find(q => q.quelle === 'anruf'); if (x && x.zustand === 'steht') { w = k / 30; break; }
    if (x && x.a && x.a.v < 0.5 && x.a.seg[0] === 'S' && x.a.weg.length) { const sg = V.seg.get(x.a.seg); if (sg.L.l - x.a.d < 2) { if (!V.darf(x.a, sg)) { if (V.grund === 'G3') rot++; else block++; } } } }
  erg.push({ saat, start, anruf: an.ok ? 'ok' : an.grund, weg_m: m, s: w, rot_s: +(rot / 30).toFixed(1), gesperrt_s: +(block / 30).toFixed(1) });
}
const ueber = erg.filter(e => e.s === null || e.s > 90);
console.log('Stand: ' + path.relative(process.cwd(), ROOT || '.') + ' (verkehr.js ' + require('crypto').createHash('sha1').update(fs.readFileSync(path.join(DIR, 'verkehr.js'))).digest('hex').slice(0, 12) + ')');
for (const e of erg) console.log('saat ' + e.saat + ' start ' + e.start + ': Anruf ' + e.anruf + ', Weg ' + e.weg_m + ' m, steht nach ' + (e.s === null ? '–' : e.s.toFixed(1)) + ' s (davon an der Linie bei Rot ' + e.rot_s + ' s, gesperrt bei Grün ' + e.gesperrt_s + ' s)');
const ss = erg.filter(e => e.s !== null).map(e => e.s).sort((a, b) => a - b);
console.log('über 90 s: ' + ueber.length + ' von ' + erg.length + '; Median ' + ss[Math.floor(ss.length / 2)].toFixed(1) + ' s, größter ' + ss[ss.length - 1].toFixed(1) + ' s');
