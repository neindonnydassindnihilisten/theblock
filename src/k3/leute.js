// THE BLOCK – Benannte Personen Karte 3, ferne Stufe (Auftrag 2026-11-18-0048, Nachtarbeit; Bauzettel docs/plan/bauzettel-simulation-k3.md).
// „Was die Figur tut, wird nicht ausgeführt, nur ausgewählt“ (KCD 2, verbindungen.md Abschnitt 1): Lage und Tätigkeit jeder Person folgen aus ihrem Tagesplan
// (tools/karte3/bevoelkerung3.py) und der Spieluhr. Unterwegs liegt sie auf der Geraden zwischen zwei Orten (ferne Stufe: Lage auf etwa 10 m genau genügt nicht
// für die nahe Stufe – die kommt mit dem Gehwegnetz). Kein Code aus alt/ oder Karte 2.
(function (wurzel) {
  'use strict';
  const TAG = { 0: 'werktag', 1: 'werktag', 2: 'werktag', 3: 'werktag', 4: 'werktag', 5: 'samstag', 6: 'sonntag' };
  class Leute {
    constructor(B) {
      this.B = B; this.orte = B.orte; this.p = B.personen; this.zaehler = new Map(); this.lage = new Array(this.p.length); this.stand = -1;
    }
    // Lage einer Person zur Spielzeit t (Sekunden seit Tag 0): { ort, taetigkeit, x, y, mittel, unterwegs }
    wo(i, t) {
      const p = this.p[i], tag = Math.floor(t / 86400), min = (t - tag * 86400) / 60, plan = p.plan[TAG[((tag % 7) + 7) % 7]];
      let lo = 0, hi = plan.length - 1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (plan[m][0] <= min) lo = m; else hi = m - 1; }
      const [a, b, was, ort, mittel] = plan[lo];
      if (was === 'unterwegs') {
        const von = lo > 0 ? plan[lo - 1][3] : p.wohnung, A = this.orte[von], Z = this.orte[ort];
        if (A && Z && A.x !== null && Z.x !== null) { const u = (min - a) / Math.max(1e-6, b - a); return { ort: null, nach: ort, taetigkeit: 'unterwegs', x: A.x + (Z.x - A.x) * u, y: A.y + (Z.y - A.y) * u, mittel, unterwegs: true }; }
        return { ort: null, nach: ort, taetigkeit: 'unterwegs', x: null, y: null, mittel, unterwegs: true };      // nach oder von auswärts: nicht auf der Karte
      }
      const O = this.orte[ort]; return { ort, taetigkeit: was, x: O ? O.x : null, y: O ? O.y : null, mittel, unterwegs: false };
    }
    // ein Rechenschritt der Welt: einmal je Spielminute alle Personen neu einordnen (fern: billig, reihum genügt)
    schritt(dt, welt) {
      const m = Math.floor(welt.uhr.t / 60); if (m === this.stand) return; this.stand = m;
      this.zaehler.clear();
      for (let i = 0; i < this.p.length; i++) { const l = this.wo(i, welt.uhr.t); this.lage[i] = l; if (l.ort) this.zaehler.set(l.ort, (this.zaehler.get(l.ort) || 0) + 1); }
    }
    in_naehe(x, y, r) { const out = []; for (let i = 0; i < this.lage.length; i++) { const l = this.lage[i]; if (l && l.x !== null && Math.hypot(l.x - x, l.y - y) <= r) out.push(i); } return out; }
    pruefe() { let nirgends = 0; for (const l of this.lage) if (!l || (l.ort === null && !l.unterwegs)) nirgends++; return { nirgends }; }
    zustand() { const r = []; for (const l of this.lage) if (l) r.push(l.x || 0, l.y || 0); return r; }
  }
  const L3 = { Leute };
  if (typeof module !== 'undefined' && module.exports) module.exports = L3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Leute3: L3 });
})(typeof window !== 'undefined' ? window : globalThis);
