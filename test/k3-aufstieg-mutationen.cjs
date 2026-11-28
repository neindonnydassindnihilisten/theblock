// THE BLOCK – Gegenproben der Prüfung Aufstieg (F65): echte Fehler im Kern. Jede Zeile: [Name, Datei, Stelle (genau einmal), Ersatz].
// test/k3-aufstieg.cjs baut je Zeile eine verfälschte Kopie und lässt sich darauf laufen; jede muss mindestens eine Prüfung rot machen (der Kern muss dabei laden, F68).
// Paket A4 (Ausbau-Lauf 5 der Spur A, 28.11.2026, Auftrag 2026-11-28-1440-ausbau-a; Bauzettel docs/plan/bauzettel-aufstieg-ab.md). Je Regel und je Zahl aus REGELN mindestens eine.
const K = 'src/k3/aufstieg.js';
module.exports = [
  // ---- Zahlen ----
  ['R2 Überfall 3', K, 'ueberfall: 2,', 'ueberfall: 3,'],
  ['R2 Überfall 1', K, 'ueberfall: 2,', 'ueberfall: 1,'],
  ['R2 Sperre 6 Tage', K, 'laden_s: 7 * TAG,', 'laden_s: 6 * TAG,'],
  ['R2 Sperre 8 Tage', K, 'laden_s: 7 * TAG,', 'laden_s: 8 * TAG,'],
  ['R3 Schutzgeld 3', K, 'schutz: 2,', 'schutz: 3,'],
  ['R4 Raub 2', K, 'raub: 1, raub_tag_max: 3,', 'raub: 2, raub_tag_max: 3,'],
  ['R4 Deckel 4', K, 'raub_tag_max: 3,', 'raub_tag_max: 4,'],
  ['R4 Deckel 2', K, 'raub_tag_max: 3,', 'raub_tag_max: 2,'],
  ['R5 Kurier 2', K, 'kurier: 1,', 'kurier: 2,'],
  ['R5 Taxi 2', K, 'taxi_fahrt: 1,', 'taxi_fahrt: 2,'],
  ['R5 Ticken 2', K, 'ticken: 1,', 'ticken: 2,'],
  ['R5 Auftrag 2', K, 'auftrag: 3 }', 'auftrag: 2 }'],
  ['R6 Heist 8', K, 'heist: 10,', 'heist: 8,'],
  ['R6 Juwelier ab 11', K, 'juwelier: { ab: 12,', 'juwelier: { ab: 11,'],
  ['R6 Transporter ab 36', K, 'transporter: { ab: 35,', 'transporter: { ab: 36,'],
  ['R6 Bank ohne Transporter', K, "bank: { ab: 70, nach: 'transporter' }", 'bank: { ab: 70, nach: null }'],
  ['R6 Transporter ohne Juwelier', K, "transporter: { ab: 35, nach: 'juwelier' }", 'transporter: { ab: 35, nach: null }'],
  // ---- Regeln ----
  ['R2 Überfall ohne Beute zählt', K, 'const db = z.beute_pf - this.ub0; this.ue0 = z.ueberfaelle; this.ub0 = z.beute_pf; if (!(db > 0)) return;', 'const db = z.beute_pf - this.ub0; this.ue0 = z.ueberfaelle; this.ub0 = z.beute_pf;'],
  ['R2 Sperre je Laden fehlt', K, 'if (t0 !== undefined && t - t0 < this.R.laden_s) return;', ''],
  ['R2 Sperre nach Spieltag statt Zeit', K, 'const id = s.id, t = s.ueberfall_mm * 60, t0 = this.laden.get(id);', 'const id = s.id, t = Math.floor(s.ueberfall_mm / 1440) * 86400, t0 = this.laden.get(id);'],
  ['R2 ältester statt jüngster Überfall', K, '(!s || x.ueberfall_mm > s.ueberfall_mm)', '(!s || x.ueberfall_mm < s.ueberfall_mm)'],
  ['R2 Zähler nur einmal gelesen', K, 'if (z.ueberfaelle === this.ue0) return;\n      const db', 'if (z.ueberfaelle === this.ue0) return;\n      this.ue0 = -1e9; const db'],
  ['R3 Fordern zählt', K, 'if (x.schutz && x.schutz.kassiert_pf > 0 && !this.schutz.has(x.id))', 'if (x.schutz && !this.schutz.has(x.id))'],
  ['R3 jedes Kassieren zählt', K, 'if (x.schutz && x.schutz.kassiert_pf > 0 && !this.schutz.has(x.id)) { this.schutz.add(x.id);', 'if (x.schutz && x.schutz.kassiert_pf > (x._k || 0)) { x._k = x.schutz.kassiert_pf;'],
  ['R4 Raub ohne Beute zählt', K, 'if (b > this.beute0) { this.beute0 = b;', 'if (b >= this.beute0) { this.beute0 = b;'],
  ['R4 Deckel nie zurückgesetzt', K, 'if (tag !== this.raub_tag) { this.raub_tag = tag; this.raub_heute = 0; }', 'if (tag !== this.raub_tag) { this.raub_tag = tag; }'],
  ['R4 Deckel fehlt', K, 'if (this.raub_heute < this.R.raub_tag_max) { this.raub_heute++;', 'if (true) { this.raub_heute++;'],
  ['R4 Zähler am Start als Raub', K, 'if (this.beute0 === null) this.beute0 = b;', 'if (this.beute0 === null) this.beute0 = 0;'],
  ['R5 unbekannte Quelle gibt 1', K, "if (!n) { this.z.abgelehnt++; return { ok: false, grund: 'unbekannt' }; }", "if (!n) { this._plus(1, quelle); return { ok: true, n: 1 }; }"],
  ['R5 Heist über gib', K, 'quellen: { taxi_fahrt: 1,', 'quellen: { heist: 10, taxi_fahrt: 1,'],
  ['R6 vorher nicht geprüft', K, "if (D.nach && !this.geschafft_.get(D.nach)) return { ok: false, grund: 'vorher', vorher: D.nach };", ''],
  ['R6 Ruf nicht geprüft', K, "if (this.ruf < D.ab) return { ok: false, grund: 'ruf', fehlt: D.ab - this.ruf };", ''],
  ['R6 Grenze mit größer statt größer gleich', K, 'if (this.ruf < D.ab)', 'if (this.ruf <= D.ab)'],
  ['R6 geschafft ohne darf', K, 'const r = this.darf(ding); if (!r.ok) { this.z.abgelehnt++; return r; }', 'const r = this.darf(ding);'],
  ['R6 geschafft ohne Ruf', K, "this.z.geschafft++; this._plus(this.R.heist, 'heist', { ding });", 'this.z.geschafft++;'],
  ['R6 unbekanntes Ding erlaubt', K, "const D = this.R.dinge[ding]; if (!D) return { ok: false, grund: 'unbekannt' };", "const D = this.R.dinge[ding]; if (!D) return { ok: true };"],
  // ---- Prüfsumme und Unberührt ----
  ['R1 Prüfsumme ohne Ruf', K, 'z.push(this.ruf, this.raub_tag,', 'z.push(this.raub_tag,'],
  ['R1 Prüfsumme ohne Sperren', K, 'for (const [id, t] of this.laden) z.push(nr(id), t);\n', ''],
  ['R1 Ruf beginnt bei 1', K, 'this.ruf = 0; this.welt = null;', 'this.ruf = 1; this.welt = null;'],
  ['R7 Kern verändert eine Kasse', K, "if (this.b) { this._ueberfaelle(); this._schutzgeld(); }", "if (this.b) { this._ueberfaelle(); this._schutzgeld(); const L = this.b.S.values().next().value; if (L && tag % 3 === 0 && !this._x) { this._x = 1; L.L.fix_pf += 1; } }"],
];
