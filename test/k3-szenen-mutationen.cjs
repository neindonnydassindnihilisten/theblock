// THE BLOCK – Gegenproben der Prüfung Szenen am Straßenrand (F65): echte Fehler im Kern src/k3/szenen.js. Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz].
// Jede Zahl hat Zeilen nach beiden Seiten, wo es zwei Seiten gibt (F70, F71). Als gleichwertig nicht aufgenommen: am Ende begründet (F72a). Vor dem Start per Skript geprüft (LC7).
const K = 'src/k3/szenen.js';
const R1 = 'takt_s: 120, anteil_raub: 0.5, ort_m: 80, paar_m: 8,', R2 = 'pruegelei: { dauer_s: 30, streit_s: 5 }, flucht_schwere: 2, gestoert_schwere: 3,', R3 = 'ereignis: [0, 60]';
const z = (name, alt, von, nach) => [name, K, alt, alt.replace(von, nach)];
module.exports = [
  z('Z1 Takt 121 s', R1, 'takt_s: 120', 'takt_s: 121'), z('Z1 Takt 119 s', R1, 'takt_s: 120', 'takt_s: 119'),
  z('Z1 Raub 0,6', R1, 'anteil_raub: 0.5', 'anteil_raub: 0.65'), z('Z1 Raub 0,4', R1, 'anteil_raub: 0.5', 'anteil_raub: 0.35'),
  z('Z1 Ort 81 m', R1, 'ort_m: 80', 'ort_m: 81'), z('Z1 Ort 79 m', R1, 'ort_m: 80', 'ort_m: 79'),
  z('Z1 Paar 8,1 m', R1, 'paar_m: 8', 'paar_m: 8.1'), z('Z1 Paar 7,9 m', R1, 'paar_m: 8', 'paar_m: 7.9'),
  z('Z2 Prügelei 31 s', R2, 'dauer_s: 30', 'dauer_s: 31'), z('Z2 Prügelei 29 s', R2, 'dauer_s: 30', 'dauer_s: 29'),
  z('Z2 Streit alle 6 s', R2, 'streit_s: 5', 'streit_s: 6'), z('Z2 Streit alle 4 s', R2, 'streit_s: 5', 'streit_s: 4'),
  z('Z4 gestört mit Schwere 2', R2, 'gestoert_schwere: 3', 'gestoert_schwere: 2'),
  z('Z2 Ereignis 5 m', R3, '[0, 60]', '[5, 60]'), z('Z2 Ereignis 59 s', R3, '[0, 60]', '[0, 59]'),
  // ---- Auswahl ----
  ['Z1 Alte machen mit', K, "if (this.N.profil(m).alter === 'alt') return false;", ''],
  ['Z1 Liegende machen mit', K, 'if (this.K && this.K.liegt(m)) return false;', ''],
  ['Z1 Reagierende machen mit', K, 'if (this.N.r.has(m.nr)) return false;', ''],
  ['Z1 Angreifer machen mit', K, 'if (this.C && this.C.angreifer && this.C.angreifer.has(m.nr)) return false;', ''],
  ['Z1 auf dem Übergang', K, "const K = this.F.K && this.F.K[m.e]; if (K && K[2] === 'uebergang') return false;", ''],
  ['Z1 Ort ohne Grenze', K, 'if (Math.hypot(q.x - s.x, q.y - s.y) <= this.R.ort_m + 1e-9 && this.frei(m)) L.push([m, q]);', 'if (this.frei(m)) L.push([m, q]);'],
  ['Z1 Ort unter 80 m', K, 'Math.hypot(q.x - s.x, q.y - s.y) <= this.R.ort_m + 1e-9 &&', 'Math.hypot(q.x - s.x, q.y - s.y) < this.R.ort_m - 1e-9 &&'],
  ['Z1 Paar unter 8 m', K, 'Math.hypot(qa.x - qb.x, qa.y - qb.y) <= this.R.paar_m + 1e-9', 'Math.hypot(qa.x - qb.x, qa.y - qb.y) < this.R.paar_m - 1e-9'],
  ['Z1 Paar durch die Wand', K, ' && this.N.frei(qa.x, qa.y, qb.x, qb.y) && this.N.frei(qb.x, qb.y, qa.x, qa.y)) P.push', ') P.push'],
  ['Z1 immer das erste Paar', K, 'return P[Math.min(P.length - 1, Math.floor(this.zufall.zahl() * P.length))];', 'return P[0];'],
  ['Z1 zwei Szenen zugleich', K, "if (this.szene) return { ok: false, grund: 'laeuft' };", ''],
  ['Z1 ohne Takt', K, 'if (!this.szene && this.echt >= this.naechste - 1e-9) {', 'if (false) {'],
  ['Z1 Takt ab dem Ende statt ab dem Beginn', K, "this.z.pruegeleien++; this.naechste = this.echt + this.R.takt_s;", 'this.z.pruegeleien++; this.naechste = this.echt + this.R.takt_s + this.R.pruegelei.dauer_s;'],
  ['Z1 ohne Paar gleich wieder', K, "if (!r.ok) this.naechste = this.echt + this.R.takt_s; }", '}'],
  ['Z1 nur Prügeleien', K, "if (!art) art = this.zufall.zahl() < this.R.anteil_raub ? 'raub' : 'pruegelei';", "if (!art) art = 'pruegelei';"],
  ['Z1 erster Takt sofort', K, 'this.naechste = this.R.takt_s; this.warte = [];', 'this.naechste = 0; this.warte = [];'],
  // ---- Prügelei ----
  ['Z2 sie laufen weiter', K, 'if (r) this.N.ende(m, r); m.v = 0; }', 'if (r) this.N.ende(m, r); }'],
  ['Z2 reagieren auf die eigene Prügelei', K, 'const r = this.N.r.get(nr); if (r) this.N.ende(m, r); m.v = 0;', 'm.v = 0;'],
  ['Z2 kein Streit', K, "this.melde('streit',", "if (false) this.melde('streit',"],
  ['Z2 Streit nur einmal', K, 'S.streit += this.R.pruegelei.streit_s;', 'S.streit = Infinity;'],
  ['Z2 erster Streit erst nach 5 s', K, 'streit: this.echt, v0:', 'streit: this.echt + this.R.pruegelei.streit_s, v0:'],
  ['Z2 endet nie', K, "else if (this.echt >= S.bis - 1e-9) this.beende('fertig');", ''],
  ['Z2 keiner flieht', K, "if (verl) { const q = sieger ? this.F.lage(sieger) : { x: S.x, y: S.y }; this.N.starte(verl, 'fliehen', this.R.flucht_schwere, [q.x, q.y], -1); }", ''],
  ['Z2 beide fliehen', K, "const verl = this.zufall.zahl() < 0.5 ? a : b, sieger = verl === a ? b : a; if (verl) {", "const verl = this.zufall.zahl() < 0.5 ? a : b, sieger = verl === a ? b : a; if (sieger) this.N.starte(sieger, 'fliehen', 2, [S.x, S.y], -1); if (verl) {"],
  ['Z2 Gehtempo nicht zurück', K, 'if (a) a.v = S.v0[0]; if (b) b.v = S.v0[1];', ''],
  ['Z2 kein Start-Ereignis', K, "this.melde('szene_start', x, y, { art, a: a.nr, b: b.nr });", ''],
  ['Z2 kein Ende-Ereignis', K, "this.melde('szene_ende', S.x, S.y, { art: S.art, a: S.a, b: S.b, grund });", ''],
  ['Z2 Ereignis vom Spieler', K, "dauer: this.R.ereignis[1], von: 'szene', daten });", "dauer: this.R.ereignis[1], von: 'spieler', daten });"],
  ['Z2 Streit als Verbrechen', K, "this.melde('streit', S.x, S.y,", "this.melde('koerperverletzung', S.x, S.y,"],
  // ---- Raub ----
  ['Z3 Kriminelle zählen nicht', K, "ka !== kb ? (ka ? a : b) : pa.jaehzorn", "false ? (ka ? a : b) : pa.jaehzorn"],
  ['Z3 der Sanftere raubt', K, '(pa.jaehzorn > pb.jaehzorn ? a : b)', '(pa.jaehzorn > pb.jaehzorn ? b : a)'],
  ['Z3 bei Gleichstand die größere Nummer', K, ': (a.nr < b.nr ? a : b), o = t === a ? b : a;', ': (a.nr < b.nr ? b : a), o = t === a ? b : a;'],
  ['Z3 Panik ohne Opfer', K, "{ nr: o.nr, taeter: t.nr, szene: 'raub' }", "{ taeter: t.nr, szene: 'raub' }"],
  ['Z3 Panik am Täter', K, "this.melde('panik', qo.x, qo.y,", "this.melde('panik', qt.x, qt.y,"],
  ['Z3 Opfer flieht nicht', K, "this.N.starte(o, 'fliehen', this.R.flucht_schwere, [qt.x, qt.y], -1);", ''],
  ['Z3 Täter flieht nicht', K, "this.N.starte(t, 'fliehen', this.R.flucht_schwere, [qo.x, qo.y], -1);", ''],
  ['Z3 Täter flieht zum Opfer hin', K, "this.N.starte(t, 'fliehen', this.R.flucht_schwere, [qo.x, qo.y], -1);", "this.N.starte(t, 'einmischen', this.R.flucht_schwere, [qo.x, qo.y], -1);"],
  ['Z3 Raub als Verbrechen', K, "this.melde('panik', qo.x, qo.y,", "this.melde('raub_passant', qo.x, qo.y,"],
  ['Z3 Raub bleibt als Szene', K, "this.z.raube++; this.naechste = this.echt + this.R.takt_s;\n        return", "this.z.raube++; this.naechste = this.echt + this.R.takt_s; this.szene = { art, a: a.nr, b: b.nr, seit: this.echt, bis: this.echt + 30, streit: Infinity, v0: [1.3, 1.3], x, y };\n        return"],
  // ---- stören, Blase ----
  ['Z4 der Spieler stört nicht', K, "if (S && e.von === 'spieler' && (d.opfer === S.a || d.opfer === S.b)) this.beende('gestoert');", ''],
  ['Z4 jeder Treffer stört', K, "if (S && e.von === 'spieler' && (d.opfer === S.a || d.opfer === S.b))", "if (S && e.von === 'spieler')"],
  ['Z4 hört keine Schüsse', K, "const QUELLEN = ['nahkampf_treffer', 'schuss_treffer'];", "const QUELLEN = ['nahkampf_treffer'];"],
  ['Z4 gestört: keiner flieht', K, "for (const m of [a, b]) if (m) this.N.starte(m, 'fliehen', this.R.gestoert_schwere, [s.x, s.y], -1); this.z.gestoert++;", 'this.z.gestoert++;'],
  ['Z4 gestört nicht gezählt', K, "[s.x, s.y], -1); this.z.gestoert++; }", "[s.x, s.y], -1); }"],
  ['Z4 Blase nicht gesehen', K, "if (!this.finde(S.a) || !this.finde(S.b)) this.beende('blase'); else if", 'if (false) {} else if'],
  ['Z4 Grund falsch', K, "this.beende('gestoert'); }", "this.beende('fertig'); }"],
  // ---- Zustand, Selbstprüfung ----
  ['Z5 Kern würfelt jede Runde', K, 'this.welt = welt; this.echt += dt;', 'this.welt = welt; this.echt += dt; this.zufall.zahl();'],
  ['Z5 Zustand ohne echte Zeit', K, 'const a = [r3(this.echt), r3(this.naechste), this.warte.length];', 'const a = [r3(this.naechste), this.warte.length];'],
  ['Z5 Zustand ohne nächste Szene', K, 'r3(this.echt), r3(this.naechste), this.warte.length', 'r3(this.echt), this.warte.length'],
  ['Z5 Zustand ohne Wartende', K, 'r3(this.naechste), this.warte.length];', 'r3(this.naechste)];'],
  ['Z5 Zustand ohne Szene', K, "if (S) a.push(S.art === 'raub' ? 2 : 1, S.a, S.b, r3(S.seit), r3(S.bis), r3(S.streit), r3(S.v0[0]), r3(S.v0[1])); else a.push(0);", 'a.push(0);'],
  ['Z5 Zustand ohne Streit-Zeit', K, 'r3(S.bis), r3(S.streit), r3(S.v0[0])', 'r3(S.bis), r3(S.v0[0])'],
  ['Z5 Zustand ohne Gehtempo', K, ', r3(S.v0[0]), r3(S.v0[1])); else', '); else'],
  ['Z5 Zustand ohne Zähler', K, 'for (const k of Object.keys(z)) a.push(z[k]);', ''],
  ['Z5 Selbstprüfung blind', K, 'return { szene_ohne_laeufer: S && (!this.finde(S.a) || !this.finde(S.b)) ? 1 : 0 };', 'return { szene_ohne_laeufer: 0 };']
];
// Gleichwertig oder ohne zweite Seite, deshalb keine Zeile (F72a):
//  – Fluchtschwere 1 oder 3 nach der Prügelei und beim Raub: NPC I flieht bei jeder Schwere gleich; nur eine stärkere Reaktion danach (Schüsse) hängt daran – „gestört mit Schwere 2“ zeigt die Regel.
//  – „Zustand ohne Beginn der Szene“ (S.seit): Beginn und Ende hängen fest zusammen (bis = seit + Dauer); die Zeile „ohne Streit-Zeit“ und „ohne Szene“ decken den Zustand.
