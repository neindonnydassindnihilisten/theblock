// THE BLOCK – Gegenproben zum Karten-Kern (Strang M, U3a; Auftrag 2026-12-09-1318-u3a). Jede verfälschte Fassung von src/k3/karte.js muss die genannte Prüfung
// von test/k3-karte.cjs rot machen; der Vergleichslauf (unverändert) muss ganz grün sein (LM25). Jede Stelle muss genau einmal vorkommen (LM7).
// Aufruf: node --max-old-space-size=6000 test/k3-karte-mutationen.cjs  → art/karte3/karte-gegenproben.txt
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), KERN = path.join(ROOT, 'src/k3/karte.js'), SRC = fs.readFileSync(KERN, 'utf8');
const M = [
  ['ping_lang', 'KA6', 'ping_s: 60,', 'ping_s: 600,'],
  ['blink_lang', 'KA4', 'blink_s: 0.5,', 'blink_s: 1,'],
  ['strassen_spaet', 'KA5', 'strasse_ab: 0.45,', 'strasse_ab: 0.9,'],
  ['erkl_ohne_ziele', 'KA3', 'if (Z.length && !S.includes(x.text))', 'if (!S.includes(x.text))'],
  ['erkl_mit_ueberall', 'KA3', "new Set(['ueberall', 'person',", "new Set(['person',"],
  ['erkl_figur_bleibt', 'KA3', '} finally { sp.x = x0; sp.y = y0; }', '} finally { }'],
  ['kuerzel_doppelt', 'KA1', 'if (!frei.has(k)) {', 'if (true) {'],
  ['erkl_max_20', 'KA3', 'erkl_max: 6,', 'erkl_max: 20,'],
  ['abstand_falsch', 'KA3', 'abstand_m: Math.hypot(o.x - sp.x, o.y - sp.y)', 'abstand_m: Math.abs(o.x - sp.x)'],
  ['kneipe_einkauf', 'KA1', "essen: 'kneipe ", "einkauf_x: 'kneipe "],
  ['waffen_vergessen', 'KA1', "if (o.waffen) return 'waffen';", ''],
  ['filter_wirkt_nicht', 'KA2', 'if (this.f[g]) r.push(', 'r.push('],
  ['filter_nicht_geladen', 'KA2', 'if (z && z.filter) for (const g in z.filter) if (g in this.f) this.f[g] = !!z.filter[g];', ''],
  ['ping_bleibt', 'KA6', 'if (p && Math.hypot(p.x - x, p.y - y) * s <= this.R.ping_loesch_px)', 'if (p)'],
  ['ping_nicht_gespeichert', 'KA6', 'ping: this.p ? Object.assign({}, this.p) : null', 'ping: null'],
  ['mini_ohne_drehung', 'KA7', 'c = Math.cos(-gier), s = Math.sin(-gier)', 'c = 1, s = 0'],
  ['uhr_des_rechners', 'KA8', "const REGELN = {", "const _t0 = Date.now(); const REGELN = {"]
];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'karte-mut-')), out = [], lauf = f => spawnSync(process.execPath, ['--max-old-space-size=6000', path.join(ROOT, 'test/k3-karte.cjs')], { env: Object.assign({}, process.env, { KARTE_KERN: f, BELEG: '' }), encoding: 'utf8' });
const rotVon = r => ((r.stdout.match(/^ROT: (.*)$/m) || [])[1] || '').split(',').filter(Boolean);
const v = lauf(KERN), vr = rotVon(v); out.push('Vergleichslauf (unverändert): ' + (vr.length ? 'ROT ' + vr.join(',') : 'grün'));
let gut = 0;
for (const [n, erw, alt, neu] of M) {
  const k = SRC.split(alt).length - 1; if (k !== 1) { out.push(n + ': Stelle ' + k + '× gefunden – UNGÜLTIG'); continue; }
  const f = path.join(tmp, n + '.js'); fs.writeFileSync(f, SRC.replace(alt, neu));
  const r = rotVon(lauf(f)), w = r.includes(erw); if (w) gut++;
  out.push(n + ': erwartet ' + erw + ' rot – ' + (w ? 'rot, wie erwartet' : 'GRÜN, Prüfung zu schwach') + ' (rot: ' + (r.join(',') || '–') + ')');
}
out.push('GEGENPROBEN: ' + gut + ' von ' + M.length + ' wie erwartet' + (vr.length ? ' – VERGLEICHSLAUF ROT, ungültig' : ', Vergleichslauf grün'));
console.log(out.join('\n'));
fs.writeFileSync(path.join(ROOT, 'art/karte3/karte-gegenproben.txt'), out.join('\n') + '\n');
process.exitCode = gut === M.length && !vr.length ? 0 : 1;
