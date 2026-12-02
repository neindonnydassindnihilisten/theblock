// THE BLOCK – Wagentypen im Verkehr Karte 3 (Spur B, Paket B2; Ausbau-Lauf B 5, 28.11.2026, Auftrag 2026-11-28-1619-ausbau-b; Bauzettel docs/plan/bauzettel-wagentypen-ab.md).
// Nach der Klasse (Blase, San Andreas popcycle – unverändert) das Modell aus dem Katalog daten/fahrzeuge.json: nach Häufigkeit, nur in seinen Zonen, zu seiner Tageszeit
// (verkehr.md „Fahrzeugkatalog und Klassen“). Länge und Höchsttempo aus dem Katalog, Fahrstil (Wunschtempo) aus dem Reisetempo der Klasse. Keine Spielregel des Verkehrs selbst:
// die Blase fragt hier und setzt die Werte in den Wagen. Läuft in Node und im Browser; kein eigener Spielschritt, der Zufall kommt vom Aufrufer (Strang „typ“ der Blase).
// Namen der Modelle sind Platzhalter des Katalogs. Kein Code aus alt/ oder src/v2/ (Karte 2 nur als Erfahrung gelesen).
(function (wurzel) {
  'use strict';
  const REGELN = {
    // Klassen, die die Blase fährt (verkehr.js Blase.klasse und der feste Anteil „besonders“); Einsatz und Crew erscheinen nie von selbst (GTA 3, verkehr.md)
    klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter', 'gross', 'taxi', 'zweirad', 'besonders'],
    // nicht im Verkehr der Blase: der Linienbus fährt nach Fahrplan (oepnv.js), der Gabelstapler „nur auf dem Hafengelände“
    aus: ['linienbus', 'gabelstapler'],
    // Fahrstil: Wunschtempo × (1 + daempfung × (Reisetempo der Klasse ÷ Reisetempo „normal“ − 1)) – halb gedämpft, damit arme Wagen nicht mit 37 km/h durch 50er-Straßen schleichen
    daempfung: 0.5
  };
  // Tageszeit wie Karte 2: nacht 20–6 Uhr, früh 6–8 Uhr, sonst tag; Modelle mit „tag“ fahren auch früh
  const zeitart = h => (h >= 20 || h < 6 ? 'nacht' : h < 8 ? 'frueh' : 'tag');
  function innen(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  const mitte = r => (r[0] + r[1]) / 2;

  class Wagentypen {
    // daten: { fahrzeuge: [Katalog], reise_kmh: {Klasse: [von, bis]}, besonders_anteil, zonen: {Zone: [Viertelnamen]} } (D.k3typ der Probe); o.viertel: [{ n, p }] (D.k3v.viertel)
    constructor(daten, o = {}) {
      this.R = Object.assign({}, REGELN, o.regeln || {});
      const R = daten.reise_kmh || {}, rn = R.normal ? mitte(R.normal) : 1;
      this.besonders = daten.besonders_anteil || 0;
      this.zonenVon = daten.zonen || {}; this.viertel = o.viertel || [];
      this.liste = [];
      this.M = new Map();
      for (const f of daten.fahrzeuge || []) {
        if (!(f.haeufigkeit > 0) || f.fraktion || !this.R.klassen.includes(f.klasse) || this.R.aus.includes(f.id)) continue;
        const stil = 1 + this.R.daempfung * ((R[f.klasse] ? mitte(R[f.klasse]) : rn) / rn - 1);
        const m = { id: f.id, klasse: f.klasse, laenge: f.laenge_m, vmax: f.vmax_kmh / 3.6, stil, gewicht: f.haeufigkeit, zonen: f.zonen || [], zeit: f.zeit || '' };
        this.liste.push(m); this.M.set(m.id, m);
      }
      this.laengste = Math.max(0, ...this.liste.map(m => m.laenge));
      this._z = new Map();
    }
    modell(id) { return this.M.get(id) || null; }
    // Zonen an einem Ort: die Zonen, deren Viertel den Punkt enthält – genau am Punkt (vorher je 20-m-Zelle gemerkt: an Viertelgrenzen 5,2 % der Spurpunkte falsch, Befund 8)
    zonen(x, y) {
      const v = this.viertel.find(q => innen(q.p, x, y)); if (!v) return [];
      let z = this._z.get(v.n); if (!z) { z = Object.keys(this.zonenVon).filter(n => this.zonenVon[n].includes(v.n)); this._z.set(v.n, z); } return z;
    }
    passt(m, zonen, zeit, max_l) { return m.laenge <= max_l && (!m.zonen.length || m.zonen.some(z => zonen.includes(z))) && (!m.zeit || m.zeit === zeit || (m.zeit === 'tag' && zeit === 'frueh')); }
    // Modell für einen neuen Wagen der Klasse am Ort (x, y) zur Uhrzeit; g.max_l: höchstens so lang. Gibt es in der Klasse keines, eines der Klasse „normal“ (wie Karte 2).
    waehle(klasse, x, y, uhr, z, g = {}) {
      const zonen = this.zonen(x, y), zeit = zeitart(uhr.stunde), ml = g.max_l ?? Infinity;
      let K = this.liste.filter(m => m.klasse === klasse && this.passt(m, zonen, zeit, ml));
      if (!K.length) K = this.liste.filter(m => m.klasse === 'normal' && this.passt(m, zonen, zeit, ml));
      if (!K.length) return null;
      let s = 0; for (const m of K) s += m.gewicht; let r = z.zahl() * s;
      for (const m of K) { r -= m.gewicht; if (r < 0) return m; } return K[K.length - 1];
    }
    // Werte für Verkehr.neu(): Klasse des Modells, Länge, Modell, Höchsttempo (m/s), Fahrstil
    optionen(m) { return { klasse: m.klasse, laenge: m.laenge, modell: m.id, vmax: m.vmax, stil: m.stil }; }
  }
  Wagentypen.REGELN = REGELN; Wagentypen.zeitart = zeitart;

  const WT = { Wagentypen, REGELN, zeitart };
  if (typeof module !== 'undefined' && module.exports) module.exports = WT; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Wagentypen });
})(typeof window !== 'undefined' ? window : globalThis);
