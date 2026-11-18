// THE BLOCK – Fußgänger Karte 3 mit Verkehr um den Spieler, ohne Bild (Auftrag 2026-11-18-0048). Rechnung wie test/k3-blase.cjs.
// Aufruf: node test/k3-fuss.cjs [minuten=5] [saaten=1]
// Soll 0: angefahren, bei Rot losgegangen, im Bild erzeugt, im Bild verschwunden (gemessen bei jeder Entfernung über abgang(); durch eine Tür ins Haus zählt nicht), neben dem Gehweg auf der Fahrbahn,
//         Zusammenstöße der Autos, unmögliche Bremsungen. Gemeldet: Läufer je Stelle, Wartezeit am Übergang, Autos über 45 s entfernt (mit und ohne Läufer).
const fs = require('fs'), path = require('path');
const K3 = require('../src/k3/fundament.js'); const { Verkehr, Blase } = require('../src/k3/verkehr.js'); const { Fuss } = require('../src/k3/fuss.js');
const N = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/spurnetz.json')));
const G = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/gehwege.json')));
const BEL = JSON.parse(fs.readFileSync(path.join(__dirname, '../daten/belegung-sa.json')));
const LG = JSON.parse(fs.readFileSync(path.join(__dirname, '../art/karte3/lage.json')));
const MIN = +(process.argv[2] || 5), SAATEN = +(process.argv[3] || 1), GEGEN = process.argv.includes('--gegenprobe');
// --gegenprobe: Läufer queren blind, sind für Autos unsichtbar und entstehen auch im Bild – dann müssen „angefahren“, „bei Rot“ und „im Bild erzeugt“ anschlagen
const ORT = n => LG.orte.find(o => o.n.startsWith(n)).p;
const STELLEN = [['Bahnhof', ORT('Bahnhof')], ['Markt (Altstadt)', ORT('Markt')], ['Platte Ost, Endstelle', ORT('Endstelle')], ['Meile', ORT('Meile')], ['Nordvorstadt', [1062, 642]], ['Gewerbe', [1880, 1160]]];
function kegel(p, sp) { const dx = p.x - sp.x, dy = p.y - sp.y, d = Math.hypot(dx, dy); if (d > 200) return false; let w = Math.atan2(dy, dx) - sp.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 50 * Math.PI / 180; }
const sichtF = (p, sp) => Math.hypot(p.x - sp.x, p.y - sp.y) < 30 || kegel(p, sp);   // Sicht für Fußgänger (Wahl 18.11. nachts, Vorbild GTA 3: rundum 30 m, sonst Blickkegel) – die Autos messen weiter mit 60 m rundum
function sichtbar(p, sp) { const dx = p.x - sp.x, dy = p.y - sp.y, d = Math.hypot(dx, dy); if (d < 60) return true; if (d > 200) return false; let w = Math.atan2(dy, dx) - sp.blick; w = Math.atan2(Math.sin(w), Math.cos(w)); return Math.abs(w) < 50 * Math.PI / 180; }
// Fahrbahn: Mittellinien aller Spuren als Punkte im 4-m-Gitter, halbe Spurbreite 1,5 m (Spurnetz); ein Läufer neben dem Übergang soll weiter als 1,5 m + 0,3 m entfernt sein
const GIT = new Map(); for (const r of N.richtungen) for (const q of r.spuren) for (let i = 1; i < q.p.length; i++) { const [a, b] = [q.p[i - 1], q.p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= l; s += 1) { const x = a[0] + (b[0] - a[0]) * s / l, y = a[1] + (b[1] - a[1]) * s / l, k = Math.floor(x / 4) + ',' + Math.floor(y / 4); (GIT.get(k) || GIT.set(k, []).get(k)).push([x, y]); } }
function aufFahrbahn(p) { const gx = Math.floor(p.x / 4), gy = Math.floor(p.y / 4); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const q of GIT.get((gx + dx) + ',' + (gy + dy)) || []) if (Math.hypot(q[0] - p.x, q[1] - p.y) < 1.8) return true; return false; }
function lauf(x, y, stunde, saat, mitFuss) {
  const w = new K3.Welt({ saat }); w.uhr.stelle(stunde); w.spieler = { x, y, blick: 0 };
  const r = { imBildNeu: 0, imBildWeg: 0, neben: 0, nebenOrt: null, max: 0, wartenSumme: 0, wartenN: 0, wartenMax: 0, zahl: 0, proben: 0 };
  const V = new Verkehr(N, { sichtbar: p => sichtbar(p, w.spieler), neuesZiel: a => { a.weg = []; a.ziel = null; } });
  const B = new Blase(V, { beleg: BEL, viertel: LG.viertel, sichtbar });
  const F = new Fuss(G, V, { zufall: w.zufall.strang('fuss'), sichtbar, kegel, blase: B, gegenprobe: GEGEN, abgang: (m, grund, q) => { if (grund !== 'haus' && sichtF(q, w.spieler)) r.imBildWeg++; } });
  w.melde_an('blase', 'stadt', B); if (mitFuss) w.melde_an('fuss', 'leute', F); w.melde_an('verkehr', 'verkehr', V); V.zufall = w.zufall.strang('wunsch');
  const bekannt = new Set(); let vorher = new Map();
  for (let m = 0; m < MIN * 60 * 30; m++) {
    w.spieler.blick = (m / 30) * 2 * Math.PI / 60; w.schritt(); if (!mitFuss) continue;
    for (const p of F.leute) if (!bekannt.has(p.nr)) { bekannt.add(p.nr); if (m > 15 && sichtF(F.lage(p), w.spieler)) r.imBildNeu++; }   // die erste Füllung (Runde 15, wie nach einem Sprung) zählt nicht
    if (m % 15 === 0) {
      const jetzt = new Map(F.leute.map(p => [p.nr, p]));
      for (const p of F.leute) { const q = F.lage(p); p.zuletzt = q; const e = G.kanten[p.e];
        if (e[2] !== 'uebergang' && e[2] !== 'tuer' && aufFahrbahn(q)) { r.neben++; r.nebenOrt = r.nebenOrt || [Math.round(q.x), Math.round(q.y), e[2]]; }
        if (e[2] === 'uebergang' && p.s === 0) { r.wartenMax = Math.max(r.wartenMax, p.warten); } }
      r.zahl += F.leute.length; r.proben++; vorher = jetzt;
    }
  }
  return { V, F, r };
}
const t0 = Date.now(); let fehl = 0; const zeilen = [];
const S = { angefahren: 0, ampel_rot: 0, im_bild_erzeugt: 0, im_bild_weg: 0, neben: 0, zusammenstoss: 0, harte_bremsung: 0, ueber45_mit: 0, ueber45_ohne: 0, laeufe: 0 };
for (const [name, [x, y]] of STELLEN) for (const stunde of [8, 17, 23]) for (let saat = 1; saat <= SAATEN; saat++) {
  const { V, F, r } = lauf(x, y, stunde, saat, true); const ohne = lauf(x, y, stunde, saat, false);
  S.laeufe++; S.angefahren += F.z.angefahren; S.ampel_rot += F.z.quer_ampel_rot; S.im_bild_erzeugt += r.imBildNeu; S.im_bild_weg += r.imBildWeg; S.neben += r.neben;
  S.zusammenstoss += V.z.zusammenstoss; S.harte_bremsung += V.z.harte_bremsung; S.ueber45_mit += V.z.entfernt_haengt; S.ueber45_ohne += ohne.V.z.entfernt_haengt;
  zeilen.push(`${(name + ' ' + stunde + ' Uhr').padEnd(28)} Läufer im Mittel ${(r.zahl / Math.max(1, r.proben)).toFixed(0).padStart(3)}  ins Haus ${String(F.z.ins_haus).padStart(3)}  angefahren ${F.z.angefahren}  bei Rot ${F.z.quer_ampel_rot}  im Bild erzeugt ${r.imBildNeu}  im Bild weg ${r.imBildWeg}  auf der Fahrbahn ${r.neben}${r.nebenOrt ? ' ' + JSON.stringify(r.nebenOrt) : ''}  längstes Warten ${r.wartenMax.toFixed(0)} s  Autos: Stöße ${V.z.zusammenstoss}, harte Bremsung ${V.z.harte_bremsung}, über 45 s ${V.z.entfernt_haengt} (ohne Läufer ${ohne.V.z.entfernt_haengt})`);
}
console.log(zeilen.join('\n'));
console.log('Summe', JSON.stringify(S), `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
for (const k of ['angefahren', 'ampel_rot', 'im_bild_erzeugt', 'im_bild_weg', 'neben', 'zusammenstoss', 'harte_bremsung']) if (S[k]) { fehl++; console.log('FEHLER:', k, S[k]); }
if (GEGEN) { const ok = S.angefahren > 0 && S.ampel_rot > 0 && S.im_bild_erzeugt > 0; console.log(ok ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an'); process.exit(ok ? 0 : 1); }
console.log(fehl ? `FUSS: ${fehl} Befunde` : 'FUSS: ok');
process.exit(fehl ? 1 : 0);
