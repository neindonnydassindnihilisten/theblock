// THE BLOCK – Messung im Langlauf: Kampf, Crews, Szenen und Inventar zusammen (Ausbau-Lauf C 6, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c;
// Wunsch des Projektinhabers 29.11., 16:3x: „Bleibt Zeit: Kampf, Crews und Szenen im Langlauf messen und abstimmen“). Ändert nichts; schreibt art/karte3/c-langlauf.txt.
// Welt wie die Probe-Spieldatei (F58): gesamt.js baue mit dem Objekt D der Gamedesign-Probe, dazu alle Kerne der Spur C über ihre verknuepfe().
// Fünf Fälle an der Meile (Revier der [Crew Meile]), je mit festem Zufall: A ruhig, B Crew feindlich, C Crew im Krieg, D der Spieler schlägt Leute, E vermummt mit Werkzeug.
// Abgestimmt wird nur über gemessene Größen gegen Zielbereiche aus den Bauzetteln (Spalte „Ziel“); ohne Ziel steht „Frage“.
// Aufruf: node tools/karte3/mess_c_langlauf.cjs [echte_minuten_A]
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..');
const lade = n => require(path.join(ROOT, 'src/k3', n + '.js'));
const K3 = lade('fundament'), LM = lade('leben'), NK = lade('nahkampf'), SK = lade('schuss'), KRM = lade('kampfreaktion'), CRM = lade('crews'), SZ = lade('szenen'), IV = lade('inventar');
const J = n => JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3', n), 'utf8'));
const LD0 = J('leben-daten.json'), WD0 = J('waffen-daten.json'), CD0 = J('crews-daten.json'), ID0 = J('inventar-daten.json');
const MEILE = { x: 500, y: 1615 }, PFAND = { x: 402.8, y: 1572.1 },   // vor dem Pfandhaus L145, Sprungpunkt „Test: Crews – Meile“
      RD = 30, MIN_A = +(process.argv[2] || 20);
let GW = null;
function welt(o = {}) {
  if (!GW) {
    const M = { K3, G3: lade('geld'), W3: lade('wirtschaft'), LW: lade('lieferwagen'), B3: lade('betriebe'), V3: lade('verkehr'), FU: lade('fuss'), L3: lade('leute'), N3: lade('npc'), M2: lade('npc2'), P3: lade('polizei'), P2: lade('polizei2'),
      OE: lade('oepnv'), MF: lade('mitfahren'), TX: lade('taxi'), SB: lade('strassenbahn') };
    const s = fs.readFileSync(path.join(ROOT, 'dist/der-block-karte3-probe-gamedesign.html'), 'utf8'), i = s.indexOf('const D={') + 8; let t = 0, inS = false, esc = false, DSTR = null;
    for (let j = i; j < s.length; j++) { const c = s[j]; if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') t++; else if (c === '}') { if (--t === 0) { DSTR = s.slice(i, j + 1); break; } } }
    GW = { M, DSTR, GS: lade('gesamt') };
  }
  const D = JSON.parse(GW.DSTR);
  const T = GW.GS.baue(GW.M, D, { saat: o.saat ?? 7, start: (o.stunde ?? 12) * 3600, nur: ['verkehr', 'fuss', 'geld', 'wirtschaft', 'npc', 'npc2', 'polizei', 'polizei2'], messen: false,
    spieler: { x: (o.ort || MEILE).x, y: (o.ort || MEILE).y, blick: 0, tempo: 0 }, leute: o.leute ?? 2, dichte: o.dichte ?? 1 });
  T.ev = []; T.W.ereignisse.hoere(e => T.ev.push(e)); T.fahrgast = { fahrt: null }; T.auto = null;
  T.L = LM.verknuepfe({ W: T.W, G: T.G, P: T.P, Q: T.Q, MB: T.fahrgast, daten: JSON.parse(JSON.stringify(LD0)), im_auto: () => !!T.auto });
  T.K = NK.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, G: T.G, L: T.L, Q: T.Q, im_auto: () => !!T.auto });
  T.S = SK.verknuepfe({ W: T.W, K: T.K, F: T.F, N: T.N, G: T.G, L: T.L, Q: T.Q, Wi: T.Wi, daten: JSON.parse(JSON.stringify(WD0)), im_auto: () => !!T.auto });
  T.R = KRM.verknuepfe({ W: T.W, P: T.P, L: T.L, N: T.N, K: T.K, F: T.F, im_auto: () => !!T.auto });
  T.C = CRM.verknuepfe({ W: T.W, F: T.F, N: T.N, K: T.K, L: T.L, P: T.P, daten: JSON.parse(JSON.stringify(CD0)), wuerfel: K3.wuerfel, im_auto: () => !!T.auto });
  T.Z = SZ.verknuepfe({ W: T.W, F: T.F, N: T.N, N2: T.N2, K: T.K, C: T.C });
  T.I = IV.verknuepfe({ W: T.W, G: T.G, Wi: T.Wi, N: T.N, Q: T.Q, L: T.L, P: T.P, S: T.S, daten: JSON.parse(JSON.stringify(ID0)), im_auto: () => !!T.auto });
  return T;
}
const evs = (T, art, ab = 0) => T.ev.slice(ab).filter(e => e.art === art).length;
const selbst = T => { let n = 0; for (const s of [T.Z, T.K, T.N, T.G, T.C, T.I]) for (const v of Object.values(s.pruefe())) if (v) n++; return n; };
const Z = [];   // Zeilen: [Fall, Größe, Wert, Ziel, Urteil]
const zeile = (fall, groesse, wert, ziel, ok) => Z.push([fall, groesse, wert, ziel, ok === null ? 'Frage' : ok ? 'im Ziel' : 'AUSSERHALB']);
function lauf(T, sek, je_s = null) { let fehler = 0, leben_min = T.L.leben, tot = null, krank = 0; for (let s = 0; s < sek; s++) { if (je_s) je_s(s); for (let k = 0; k < RD; k++) T.W.schritt(); if (s % 30 === 0) fehler += selbst(T); leben_min = Math.min(leben_min, T.L.leben); if (T.L.krankenhaus) { krank++; if (tot === null) tot = s; } } return { fehler, leben_min, tot, krank }; }
const t0 = Date.now();
// A ruhig: der Spieler steht an der Meile; Szenen passieren von selbst, Crews lassen ihn (Respekt 0)
(() => { const T = welt({ saat: 7 }); const r = lauf(T, MIN_A * 60), z = T.Z.z, h = MIN_A * 60 / 120;
  zeile('A ruhig ' + MIN_A + ' echte min', 'Szenen je Spielstunde', ((z.pruegeleien + z.anlaeufe) / h).toFixed(2), '0,7–1,0 (eine je Takt, ohne Paar fällt aus)', (z.pruegeleien + z.anlaeufe) / h >= 0.7 && (z.pruegeleien + z.anlaeufe) / h <= 1.0001);
  zeile('A', 'Anteil ohne Paar', (z.ohne_paar / h).toFixed(2), 'unter 0,3', z.ohne_paar / h < 0.3);
  // Lauf 7: mittags gibt es an der Meile keine Kriminellen in der Belegung (Stichprobe 785 Läufer: 0) – Raub nur mit Kriminellem (Bauzettel Szenen); Ziel daher im Fall A2 (nachts)
  zeile('A', 'Anteil Raub', (z.raube / Math.max(1, z.pruegeleien + z.raube)).toFixed(2), 'Frage (mittags kaum Kriminelle in der Belegung; Ziel im Fall A2)', null);
  zeile('A', 'Crew-Angriffe auf den Spieler', T.C.z.angriffe || 0, '0 (Respekt 0)', !(T.C.z.angriffe));
  zeile('A', 'Fahndungsstufe am Ende', T.P.fahndung.stufe, '0', T.P.fahndung.stufe === 0);
  zeile('A', 'Fehler der Selbstprüfungen', r.fehler, '0', r.fehler === 0); })();
// A2 nachts (Lauf 7): wie A um 23 Uhr – Nachtschwärmer, Prostituierte, Kriminelle (Stichprobe 800 Läufer: 129 Kriminelle)
// Lauf 8: fünf Saaten statt einer (eine Saat sind nur 10 Takte – 0,30 „ohne Paar“ waren 3 von 10); Mittel über alle
(() => { const SA = [7, 11, 13, 17, 19], z = { pruegeleien: 0, raube: 0, anlaeufe: 0, entwischt: 0, ohne_paar: 0 }, r = { fehler: 0 }; for (const saat of SA) { const T = welt({ saat, stunde: 23 }); const r1 = lauf(T, MIN_A * 60); r.fehler += r1.fehler; for (const k of Object.keys(z)) z[k] += T.Z.z[k]; }
  const h = SA.length * MIN_A * 60 / 120, sz = z.pruegeleien + z.anlaeufe;   // Lauf 9 (Szenen Fassung 5): ein Raub zählt als Szene, sobald der Täter losläuft
  zeile('A2 nachts 23 Uhr ' + MIN_A + ' echte min, Saaten ' + SA.join('/'), 'Szenen je Spielstunde', (sz / h).toFixed(2), '0,7–1,0', sz / h >= 0.7 && sz / h <= 1.0001);
  zeile('A2', 'Anteil ohne Paar', (z.ohne_paar / h).toFixed(2), 'unter 0,3', z.ohne_paar / h < 0.3);
  zeile('A2', 'Anteil Raub', (z.anlaeufe / Math.max(1, sz)).toFixed(2), '0,3–0,7', z.anlaeufe / Math.max(1, sz) >= 0.3 && z.anlaeufe / Math.max(1, sz) <= 0.7);
  zeile('A2', 'Raube vollendet je Anlauf', (z.raube / Math.max(1, z.anlaeufe)).toFixed(2), 'Frage (Fassung 5: Täter läuft hin, Opfer kann entwischen)', null);
  zeile('A2', 'Fehler der Selbstprüfungen', r.fehler, '0', r.fehler === 0); })();
// B und C: Crew feindlich (−30) bzw. im Krieg (−60); der Spieler steht 3 echte Minuten im Revier
for (const [fall, resp] of [['B Crew feindlich (−30)', -30], ['C Crew im Krieg (−60)', -60]]) (() => { const T = welt({ saat: 11, leute: 3, dichte: 1.5, ort: PFAND }); for (let k = 0; k < RD * 2; k++) T.W.schritt(); T.C.setze('meile', resp); let nah = 0;
  const L0 = T.L.leben; const r = lauf(T, 300, () => { T.C.setze('meile', resp); const sp = T.W.spieler; let n = 0; for (const m of T.F.leute) { if (!T.C.mitglied(m)) continue; const q = T.F.lage(m); if (Math.hypot(q.x - sp.x, q.y - sp.y) <= 25 && T.N.frei(q.x, q.y, sp.x, sp.y) && T.C.revier(q.x, q.y) === 'meile') n++; } nah = Math.max(nah, n); }); const z = T.C.z;
  zeile(fall, 'Mitglieder bis 25 m mit Sicht im eigenen Revier (höchstens)', nah, 'über 0 (Fall nicht leer)', nah > 0);
  zeile(fall, 'Leben weg in 5 echten Minuten', L0 - r.leben_min, 'Frage (wie stark sollen Crews sein?)', null);
  // Ziel seit Lauf 8 (Projektinhaber 29.11., 21:3x: „Etwas schwächer“): feindlich 45–60 echte s, Krieg rund 30 s (hier 25–35), wenn der Spieler sich nicht wehrt
  zeile(fall, 'tot nach … echten Sekunden', r.tot === null ? 'nicht tot' : r.tot, resp <= -50 ? '25–35 (rund 30)' : '45–60', r.tot !== null && (resp <= -50 ? r.tot >= 25 && r.tot <= 35 : r.tot >= 45 && r.tot <= 60));
  zeile(fall, 'Schläge / Schüsse / Treffer der Crew', (z.schlaege || 0) + ' / ' + (z.schuesse || 0) + ' / ' + (z.schuss_treffer || 0), resp <= -50 ? 'Schüsse > 0' : 'Schüsse 0', resp <= -50 ? (z.schuesse || 0) > 0 : !(z.schuesse));
  zeile(fall, 'Fehler der Selbstprüfungen', r.fehler, '0', r.fehler === 0); })();
// D der Spieler schlägt alle 30 echte s den nächsten Läufer mit der Faust (10 echte Minuten)
(() => { const T = welt({ saat: 13 }); let schlaege = 0, stufe_max = 0, erste = null; const e0 = T.ev.length;
  const r = lauf(T, 600, s => { if (s % 30) return; const sp = T.W.spieler; let b = null, bd = 1e9; for (const m of T.F.leute) { if (T.K.liegt(m)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (d < bd) { bd = d; b = m; } }
    if (!b || bd > 40) return; const q = T.F.lage(b); sp.x = q.x + 0.8; sp.y = q.y; sp.blick = Math.PI; T.K.waehle('faust'); if (T.K.schlag().ok) schlaege++; stufe_max = Math.max(stufe_max, T.P.fahndung.stufe); if (erste === null && T.P.fahndung.stufe) erste = s; });
  zeile('D Schläger 10 echte min', 'Schläge getroffen (bis zur Festnahme)', schlaege, 'über 3 (Fall nicht leer)', schlaege > 3);
  zeile('D', 'Fahndung ab … echten s / höchste Stufe', (erste === null ? 'nie' : erste) + ' / ' + stufe_max, 'Stufe ≥ 1 innerhalb 5 min (Taten mit Zeugen)', erste !== null && erste <= 300);
  zeile('D', 'Festnahmen / Krankenhaus', T.Q.z.festnahmen + ' / ' + (r.krank ? 'ja' : 'nein'), 'Frage', null);
  zeile('D', 'Körperverletzungen gemeldet (Kampfreaktion)', T.R.z.koerperverletzung || 0, '≈ Schläge', Math.abs((T.R.z.koerperverletzung || 0) - schlaege) <= Math.max(2, schlaege * 0.2));
  zeile('D', 'Fehler der Selbstprüfungen', r.fehler, '0', r.fehler === 0); void e0; })();
// E vermummt mit Brecheisen ohne Tasche, 10 echte Minuten an der Meile
(() => { const T = welt({ saat: 17 }); T.G.schoepfe('sp:bar', 20000, 's', 'entwickler'); T.I.getragen.push({ d: 'sturmhaube' }, { d: 'brecheisen' }); T.I.auf = true; const e0 = T.ev.length, p0 = T.P.fahndung.punkte;
  const r = lauf(T, 600); const n = evs(T, 'vermummt', e0), mel = T.P.meldungen.filter(m => m.art === 'vermummt').length, zg = T.N.zeugen.filter(q => q.art === 'vermummt'), wm = zg.filter(q => q.will_melden).length;
  zeile('E', 'Zeugen / wollen melden', zg.length + ' / ' + wm, 'Frage', null);
  zeile('E vermummt 10 echte min', 'Ereignisse vermummt', n, '10–11 (alle 60 s)', n >= 10 && n <= 11);
  zeile('E', 'Meldungen bei Polizei I / Punkte dazu / Stufe', mel + ' / ' + (T.P.fahndung.punkte - p0) + ' / ' + T.P.fahndung.stufe, 'Punkte 0, Stufe 0 (Projektinhaber 29.11., 21:4x: Sturmhaube allein ohne verdächtiges Verhalten – kein Problem)', (T.P.fahndung.punkte - p0) === 0 && T.P.fahndung.stufe === 0);
  zeile('E', 'Fehler der Selbstprüfungen', r.fehler, '0', r.fehler === 0); })();
const kopf = 'Messung Langlauf Spur C (tools/karte3/mess_c_langlauf.cjs, ' + new Date().toISOString().slice(0, 16) + ' UTC, ' + Math.round((Date.now() - t0) / 1000) + ' s Rechenzeit)';
const txt = [kopf, 'Fall | Größe | Wert | Ziel | Urteil', ...Z.map(z => z.join(' | '))].join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'art/karte3/c-langlauf.txt'), txt); console.log(txt);
