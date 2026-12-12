// THE BLOCK – Gegenproben zur Prüfung des Fundaments (Auftrag 2026-12-10-1832-fundament). Jede Gegenprobe baut eine absichtlich falsche Fassung
// des Kerns (Textersatz in einer Kopie, der echte Kern bleibt unberührt) und verlangt, dass die genannte Prüfung in test/fundament.cjs rot wird.
// Aufruf: node test/fundament-gegenproben.cjs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), KERN = fs.readFileSync(path.join(ROOT, 'tools/fundament/fundament.js'), 'utf8');
const G = [
  ['uhr_im_bild', 'FU1', 'this.rest += Math.max(0, echt);', 'this.rest += Math.max(0, echt); this.uhr.t += Math.max(0, echt) * TEMPO;'],
  ['zufall_math', 'FU2', 'zahl() { let t = (this.s', 'zahl() { return Math.random(); let t = (this.s'],
  ['pause_wirkt_nicht', 'FU3', 'if (this.pausiert) { this.rest = 0; return 0; }', ''],
  ['grenze_uhrminute', 'FU4', 'm = Math.floor(t / 60), n = this.jeMin', 'm = Math.floor(this.W.uhr.t / 60), n = this.jeMin'],
  ['sprung_doppelt', 'FU4', 'for (const s of this.systeme) if (s.def.springe) s.def.springe(von, bis, this);', 'for (const s of this.systeme) if (s.def.springe) { s.def.springe(von, bis, this); s.def.springe(von, bis, this); }'],
  ['sofort_verteilen', 'FU5', 'this.neu.push(ev); return ev.nr;', 'this.neu.push(ev); this.verteile(); return ev.nr;'],
  ['zeugen_ohne_sicht', 'FU5', 'if (d2 <= s2 && sicht(e.x, e.z, f.x, f.z))', 'if (d2 <= s2)'],
  ['chronik_nie_falten', 'FU5', 'falte() { const grenze', 'falte() { return; const grenze'],
  ['schreiben_vor_pruefen', 'FU6', "if (!ok) return { ok: false, grund: 'kaputt:' + k }; }", "if (!ok) return { ok: false, grund: 'kaputt:' + k }; z.schreibe(kopie(d.teile[k])); }"],
  ['zufall_nicht_gespeichert', 'FU6', 'schreibe: d => { for (const [k, z] of this.zufaelle)', 'schreibe: d => { return; for (const [k, z] of this.zufaelle)'],
  ['siegel_ignoriert', 'FU6', "if (d.siegel !== hash(JSON.stringify(d.teile))) return", 'if (false) return'],
  ['kein_rand', 'FU7', "(f.st === 'nah' && d2 <= q(K.nahRaus))", '(false)'],
  // Kontingent hat zwei Riegel (Auswahl und Sperre beim Aufstieg); die Gegenprobe nimmt beide weg
  ['kein_kontingent', 'FU7', ['const sollNah = new Set(willNah.slice(0, K.kontingentNah)', "if (this.n[s] >= (s === 'nah' ? K.kontingentNah : K.kontingentMittel)) continue;"], ['const sollNah = new Set(willNah', '']],
  ['wechsel_unbegrenzt', 'FU7', 'for (const [f, s] of ab) { if (w >= K.wechselJeRunde) break;', 'for (const [f, s] of ab) {'],
  // nach dem zweiten Prüfer (10.12., 19:1x): Befunde 1, 2, 4, 5, 7, 8, 11, 12, 13
  ['fremd_weg', 'FU6', "for (const k of Object.keys(d.teile)) if (!bekannt.has(k)) return { ok: false, grund: 'fremd:' + k };", ''],
  ['heben_weg', 'FU7', "if (ziel === 'fern' && this.gehoben.has(f)) { gehoben.push(f); continue; }", ''],
  ['alle_ignoriert', 'FU1', 'const n = d.alle || 1; if (n > 1 && (this.runde + s.versatz) % n) continue;', 'const n = 1;'],
  ['max5_weg', 'FU1', 'if (n > MAX_SCHRITTE_JE_BILD) { n = MAX_SCHRITTE_JE_BILD; this.rest = 0; } else ', ''],
  ['rest_nicht_null', 'FU6', 'this.rest = 0; return { ok: true };', 'return { ok: true };'],
  ['arten_filter_weg', 'FU5', 'if (!h.arten || h.arten.has(e.art))', 'if (true)'],
  ['falte_nur_ueber_springe', 'FU5', 'if (this.runde % SCHRITTE_JE_SEK === 0) this.chronik.falte();', ''],
  ['preis_im_kern', 'FU9', "const FASSUNG = 1;", 'const FASSUNG = 1; const WARE_X = { "preis": 5 };'],
  ['saat_nicht_gespeichert', 'FU6', 'this.runde = d.runde; this.saat = d.saat;', 'this.runde = d.runde;'],
  ['kein_zurueckrollen', 'FU6', "try { z.schreibe(kopie(vorher[k])); }", 'try { }'],
  ['fern_einzeln', 'FU5', "if (f.st === 'fern') { if (d2 <= h2) e.zeugenFern++; return; }", ''],
  ['chronik_unsortiert', 'FU5', "while (i > 0 && (this.taten[i - 1].t > k.t || (this.taten[i - 1].t === k.t && this.taten[i - 1].nr > k.nr))) i--;", ''],
  ['kein_deckel_je_runde', 'FU4', 'this.neu.length > VERTEILEN_JE_RUNDE ?', 'false ?'],
  ['sprung_im_sprung', 'FU4', '|| this.springt) return false;', ') return false;'],
  ['im_bild_egal', 'FU7', "if ((f.st === 'nah' || s === 'nah') && !f.neu && this.imBild(f.x, f.z)) return;", ''],
  ['neue_figur_wie_alle', 'FU7', "if ((f.st === 'nah' || s === 'nah') && !f.neu && this.imBild(f.x, f.z)) return;", "if ((f.st === 'nah' || s === 'nah') && this.imBild(f.x, f.z)) return;"],
  ['abstand_veraltet', 'FU7', "abstand(id) { const f = this.f.get(id); return f && f.d !== undefined ? f.d : Infinity; }", "abstand(id) { return this.f.has(id) ? 0 : Infinity; }"],
  ['neu_bleibt_ewig', 'FU7', "f.st = s; f.neu = false; w++;", "f.st = s; w++;"],
  ['neu_nicht_im_spielstand', 'FU7', "f.neu ? [f.id, f.x, f.z, f.st, 1] : [f.id, f.x, f.z, f.st]", "[f.id, f.x, f.z, f.st]"],
  ['stufen_pruefe_lasch', 'FU6', 'return n.nah <= this.grenzen.kontingentNah && n.mittel <= this.grenzen.kontingentMittel;', 'return true;'],
];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fundament-gp-'));
let gut = 0; const zeilen = [];
for (const [name, soll, alt, neu] of G) {
  const alte = [].concat(alt), neue = [].concat(neu); let text = KERN;
  if (alte.some(a => !KERN.includes(a))) { zeilen.push(`FEHLT ${name}: Stelle im Kern nicht gefunden – Gegenprobe veraltet`); continue; }
  alte.forEach((a, i) => { text = text.replace(a, neue[i]); });
  const datei = path.join(tmp, name + '.js'); fs.writeFileSync(datei, text);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'test/fundament.cjs'), '--json'], { env: { ...process.env, FUNDAMENT_KERN: datei }, encoding: 'utf8', timeout: 600000 });
  let erg = []; try { erg = JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { zeilen.push(`FEHLER ${name}: keine Ausgabe (${(r.stderr || '').slice(0, 200)})`); continue; }
  const rot = erg.filter(e => !e.ok).map(e => e.nr), ok = rot.includes(soll);
  if (ok) gut++; zeilen.push(`${ok ? 'rot wie verlangt' : 'NICHT ROT       '} ${name.padEnd(26)} soll ${soll} rot · rot: ${rot.join(', ')}`);
}
console.log(zeilen.join('\n')); console.log(`Gegenproben: ${gut} von ${G.length} rot`);
process.exit(gut === G.length ? 0 : 1);
