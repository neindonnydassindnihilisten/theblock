// THE BLOCK – Gegenproben der Prüfung Reaktionen auf Kampf (F65): echte Fehler im Kern und in den Blöcken AUSBAU-C von npc.js und polizei.js. Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz].
// Jede Zahl hat Zeilen nach beiden Seiten (F70, F71). Als gleichwertig nicht aufgenommen: am Ende begründet (F72a).
const K = 'src/k3/kampfreaktion.js', N = 'src/k3/npc.js', P = 'src/k3/polizei.js';
const KV = "koerperverletzung: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' }", SC = "schuesse: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'verbrechen' }", TO = "toetung: { hoeren: 0, sehen: 40, schwere: 3, klasse: 'verbrechen' }";
const PS = 'Object.assign(REGELN.schwere, { koerperverletzung: 1, schuesse: 3, toetung: 6 });';
const z = (name, d, alt, von, nach) => [name, d, alt, alt.replace(von, nach)];
module.exports = [
  // ---- Kern: Zahlen ----
  ['R1 Körperverletzung wieder nach 61 s', K, 'kv_pause_s: 60,', 'kv_pause_s: 61,'], ['R1 Körperverletzung wieder nach 59 s', K, 'kv_pause_s: 60,', 'kv_pause_s: 59,'],
  ['R1 Salve 11 s', K, 'salve_pause_s: 10,', 'salve_pause_s: 11,'], ['R1 Salve 9 s', K, 'salve_pause_s: 10,', 'salve_pause_s: 9,'],
  ['R4 schießt schon ab Stufe 1', K, 'ab_stufe: 2,', 'ab_stufe: 1,'], ['R4 schießt erst ab Stufe 3', K, 'ab_stufe: 2,', 'ab_stufe: 3,'],
  ['R4 reicht 31 m', K, 'reich_m: 30,', 'reich_m: 31,'], ['R4 reicht 29 m', K, 'reich_m: 30,', 'reich_m: 29,'],
  ['R4 Streife Takt 1,6 s', K, 'streife: { takt_s: 1.5,', 'streife: { takt_s: 1.6,'], ['R4 Streife Takt 1,4 s', K, 'streife: { takt_s: 1.5,', 'streife: { takt_s: 1.4,'],
  ['R4 Streife trifft 0,5', K, 'p: 0.4, schaden: 15', 'p: 0.5, schaden: 15'], ['R4 Streife trifft 0,3', K, 'p: 0.4, schaden: 15', 'p: 0.3, schaden: 15'],
  ['R4 Streife 16 Punkte', K, 'p: 0.4, schaden: 15', 'p: 0.4, schaden: 16'], ['R4 Streife 14 Punkte', K, 'p: 0.4, schaden: 15', 'p: 0.4, schaden: 14'],
  ['R4 SEK Takt 1,1 s', K, 'sek: { takt_s: 1,', 'sek: { takt_s: 1.1,'], ['R4 SEK Takt 0,9 s', K, 'sek: { takt_s: 1,', 'sek: { takt_s: 0.9,'],
  ['R4 SEK trifft 0,7', K, 'p: 0.6, schaden: 25', 'p: 0.7, schaden: 25'], ['R4 SEK trifft 0,5', K, 'p: 0.6, schaden: 25', 'p: 0.5, schaden: 25'],
  ['R4 SEK 26 Punkte', K, 'p: 0.6, schaden: 25', 'p: 0.6, schaden: 26'], ['R4 SEK 24 Punkte', K, 'p: 0.6, schaden: 25', 'p: 0.6, schaden: 24'],
  ['R4 Ereignis 100 m', K, 'ereignis_m: 150,', 'ereignis_m: 100,'], ['R1 Ereignis 30 s', K, 'ereignis_s: 60', 'ereignis_s: 30'],
  // ---- Kern: Regeln ----
  ['R1 jeder Schlag eine Tat', K, "if (last === undefined || this.echt - last >= this.R.kv_pause_s - 1e-9) this.tat(", "this.tat("],
  ['R1 Pause ab der Meldung statt ab dem letzten Treffer', K, "this.tat('koerperverletzung', e.x, e.y, { opfer: d.opfer, waffe: d.waffe }); this.kv.set(d.opfer, this.echt); }", "{ this.tat('koerperverletzung', e.x, e.y, { opfer: d.opfer, waffe: d.waffe }); this.kv.set(d.opfer, this.echt); } }"],
  ['R1 jeder Schuss eine Tat', K, "if (this.echt - this.salve >= this.R.salve_pause_s - 1e-9) this.tat(", "this.tat("],
  ['R1 Salve ab dem ersten Schuss', K, "this.tat('schuesse', e.x, e.y, { waffe: d.waffe }); this.salve = this.echt; }", "{ this.tat('schuesse', e.x, e.y, { waffe: d.waffe }); this.salve = this.echt; } }"],
  ['R1 keine Tötung', K, "else if (e.art === 'person_tot') this.tat('toetung', e.x, e.y, { opfer: d.opfer, waffe: d.waffe });", ''],
  ['R1 Körperverletzung am Spieler', K, "this.tat('koerperverletzung', e.x, e.y,", "this.tat('koerperverletzung', this.welt.spieler.x, this.welt.spieler.y,"],
  ['R2 Opfer als Zeuge', K, "{ opfer: d.opfer, waffe: d.waffe }); this.kv.set", "{ waffe: d.waffe }); this.kv.set"],
  ['R1 Tat ohne Auslöser', K, "dauer: this.R.ereignis_s, von: 'spieler', daten }); this.z[art]++;", "dauer: this.R.ereignis_s, von: 'kampf', daten }); this.z[art]++;"],
  ['R1 Kern hört keine Schüsse', K, "const QUELLEN = ['nahkampf_treffer', 'schuss', 'person_tot'];", "const QUELLEN = ['nahkampf_treffer', 'person_tot'];"],
  ['R1 Opfer-Zeit vergessen sofort', K, "if (this.echt - t >= this.R.kv_pause_s) this.kv.delete(o);", 'this.kv.delete(o);'],
  ['R4 Streife ohne Einsatz schießt', K, "zustaende: ['einsatz', 'sucht', 'steht', 'zugriff'],", "zustaende: ['einsatz', 'sucht', 'steht', 'zugriff', 'streife'],"],
  ['R4 im Zugriff kein Schuss', K, "zustaende: ['einsatz', 'sucht', 'steht', 'zugriff'],", "zustaende: ['einsatz', 'sucht', 'steht'],"],
  ['R4 durch die Wand', K, ' && this.P.frei(q.x, q.y, s.x, s.y);', ';'],
  ['R4 auf gesperrten Spieler', K, ' || L.gesperrt() || this.im_auto()) { this.ziel.clear(); return; }', ' || this.im_auto()) { this.ziel.clear(); return; }'],
  ['R4 ins Auto', K, ' || L.gesperrt() || this.im_auto()) { this.ziel.clear(); return; }', ' || L.gesperrt()) { this.ziel.clear(); return; }'],
  ['R4 ohne Zielen', K, 'if (!this.ziel.has(u.id)) { this.ziel.set(u.id, this.echt + W.takt_s); continue; }', 'if (!this.ziel.has(u.id)) this.ziel.set(u.id, this.echt);'],
  ['R4 Ziel bleibt nach dem Wegfahren', K, 'for (const id of [...this.ziel.keys()]) if (!da.has(id)) this.ziel.delete(id);', ''],
  ['R4 immer getroffen', K, 'const trifft = this.zufall.zahl() < W.p;', 'const trifft = true;'],
  ['R4 Schaden als Schlag', K, "L.schaden(W.schaden, 'schuss', { von: 'polizei' })", "L.schaden(W.schaden, 'schlag', { von: 'polizei' })"],
  ['R4 kein Ereignis', K, "this.welt.ereignisse.melde('polizei_schuss',", "if (false) this.welt.ereignisse.melde('polizei_schuss',"],
  ['R4 Ereignis am Spieler', K, "melde('polizei_schuss', { x: q.x, y: q.y,", "melde('polizei_schuss', { x: s.x, y: s.y,"],
  ['R4 Ereignis immer getroffen', K, 'daten: { einheit: u.id, getroffen: trifft } });', 'daten: { einheit: u.id, getroffen: true } });'],
  ['R4 SEK wie Streife', K, "werte(u) { return u.art === 'sek' ? this.R.polizei.sek : this.R.polizei.streife; }", 'werte(u) { return this.R.polizei.streife; }'],
  ['R4 Takt nicht neu gesetzt', K, 'this.ziel.set(u.id, this.echt + W.takt_s);\n        if (L.gesperrt())', 'if (L.gesperrt())'],
  ['R4 nach dem Tod weiter', K, 'if (L.gesperrt()) { this.ziel.clear(); return; }                 // tot', 'if (false) { this.ziel.clear(); return; }                 // tot'],
  ['R6 Kern würfelt jede Runde', K, 'this.welt = welt; this.echt += dt;', 'this.welt = welt; this.echt += dt; this.zufall.zahl(); if (this.P && this.P.zufall) this.P.zufall.zahl();'],
  ['R6 Zustand ohne Opfer', K, 'for (const [o, t] of this.kv) a.push(o, r3(t));', ''], ['R6 Zustand ohne Ziele', K, 'for (const [id, t] of this.ziel) a.push(', 'for (const [id, t] of []) a.push('],
  ['R6 Zustand ohne echte Zeit', K, 'a = [r3(this.echt), r3(this.salve),', 'a = [r3(this.salve),'], ['R6 Zustand ohne Salve', K, 'r3(this.salve), this.kv.size', 'this.kv.size'], ['R6 Zustand ohne Wartende', K, 'this.ziel.size, this.warte.length]', 'this.ziel.size]'],
  // ---- Block AUSBAU-C in npc.js: jede Zahl, beidseitig ----
  z('R2 Körperverletzung hören 16 m', N, KV, 'hoeren: 15', 'hoeren: 16'), z('R2 Körperverletzung hören 14 m', N, KV, 'hoeren: 15', 'hoeren: 14'),
  z('R2 Körperverletzung sehen 31 m', N, KV, 'sehen: 30', 'sehen: 31'), z('R2 Körperverletzung sehen 29 m', N, KV, 'sehen: 30', 'sehen: 29'),
  z('R2 Körperverletzung Schwere 1', N, KV, 'schwere: 2', 'schwere: 1'), z('R2 Körperverletzung Schwere 3', N, KV, 'schwere: 2', 'schwere: 3'), z('R2 Körperverletzung als Streit', N, KV, "klasse: 'verbrechen'", "klasse: 'streit'"),
  z('R2 Schüsse hören 151 m', N, SC, 'hoeren: 150', 'hoeren: 151'), z('R2 Schüsse hören 149 m', N, SC, 'hoeren: 150', 'hoeren: 149'), z('R2 Schüsse sehen 61 m', N, SC, 'sehen: 60', 'sehen: 61'), z('R2 Schüsse sehen 59 m', N, SC, 'sehen: 60', 'sehen: 59'),
  z('R2 Schüsse Schwere 2', N, SC, 'schwere: 3', 'schwere: 2'), z('R2 Schüsse als Gefahr', N, SC, "klasse: 'verbrechen'", "klasse: 'gefahr'"),
  z('R2 Tötung hören 5 m', N, TO, 'hoeren: 0', 'hoeren: 5'), z('R2 Tötung sehen 41 m', N, TO, 'sehen: 40', 'sehen: 41'), z('R2 Tötung sehen 39 m', N, TO, 'sehen: 40', 'sehen: 39'), z('R2 Tötung Schwere 2', N, TO, 'schwere: 3', 'schwere: 2'), z('R2 Tötung als Gefahr', N, TO, "klasse: 'verbrechen'", "klasse: 'gefahr'"),
  // ---- Block AUSBAU-C in polizei.js ----
  z('R3 Körperverletzung 2 Punkte', P, PS, 'koerperverletzung: 1', 'koerperverletzung: 2'), z('R3 Schüsse 4 Punkte', P, PS, 'schuesse: 3', 'schuesse: 4'), z('R3 Schüsse 2 Punkte', P, PS, 'schuesse: 3', 'schuesse: 2'),
  z('R3 Tötung 7 Punkte', P, PS, 'toetung: 6', 'toetung: 7'), z('R3 Tötung 5 Punkte', P, PS, 'toetung: 6', 'toetung: 5'), ['R3 Polizei kennt die Punkte nicht', P, PS, '']
];
// Gleichwertig, deshalb keine Zeile (F72a):
//  – „Körperverletzung 0 Punkte“: Polizei I nimmt ohne Eintrag ihren Vorgabewert 1 – genau der Sollwert; die Zeile „Polizei kennt die Punkte nicht“ zeigt die übrigen Arten.
