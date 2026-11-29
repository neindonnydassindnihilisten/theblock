// THE BLOCK – Szenen am Straßenrand für Karte 3: Prügelei und Handtaschenraub unter Leuten (Ausbau-Lauf C 4, 29.11.2026; Bauzettel docs/plan/bauzettel-szenen-ab.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach den Crews, eigener Zufallsstrang 'szenen'. Szenen „passieren, ob man hinschaut oder nicht“ (erfahrungen.md 12):
// unter den Läufern in der Blase um den Spieler. Sie melden nur Arten, die NPC I schon kennt (streit, panik) – keine Zeugen, keine Polizei, kein Geld, kein Schaden unter Leuten.
// Abhängigkeiten kommen als Übergabe (F68): Fußgänger F, NPC I N, Nahkampf K (wer liegt), Crews C (wer angreift).
// Vorbilder: GTA 3 („Kriminelle … rauben jemanden aus“, re3-studie.md 7.2), San Andreas („panische Person gesehen“, re3-studie.md 12). Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar.
(function (wurzel) {
  'use strict';
  const REGELN = {
    takt_s: 120, anteil_raub: 0.5, ort_m: 80, paar_m: 8,
    pruegelei: { dauer_s: 30, streit_s: 5 }, flucht_schwere: 2, gestoert_schwere: 3,
    ereignis: [0, 60]
  };
  const QUELLEN = ['nahkampf_treffer', 'schuss_treffer'];

  class Szenen {
    constructor(o = {}) {
      this.o = o; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.F = o.fuss; this.N = o.npc; this.K = o.nahkampf || null; this.C = o.crews || null;
      this.welt = null; this.echt = 0; this.naechste = this.R.takt_s; this.warte = [];
      this.szene = null;   // { art: 'pruegelei', a, b (Nummern), seit, bis, streit (nächster Streit), v0: [a, b] } – echte Zeit
      this.z = { pruegeleien: 0, raube: 0, gestoert: 0, abgebrochen: 0, ohne_paar: 0 };
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.warte.push(e), QUELLEN); }
    melde(art, x, y, daten) { return this.welt.ereignisse.melde(art, { x, y, reichweite: this.R.ereignis[0], dauer: this.R.ereignis[1], von: 'szene', daten }); }
    // ---------- wer mitmachen kann ----------
    frei(m) {
      if (this.N.profil(m).alter === 'alt') return false;
      if (this.K && this.K.liegt(m)) return false;
      if (this.N.r.has(m.nr)) return false;
      if (this.C && this.C.angreifer && this.C.angreifer.has(m.nr)) return false;
      const K = this.F.K && this.F.K[m.e]; if (K && K[2] === 'uebergang') return false;
      return true;
    }
    // alle Paare bis paar_m mit freier Sicht, beide bis ort_m vom Spieler; eines davon nach dem eigenen Zufall
    waehle_paar() {
      const s = this.welt.spieler, L = [];
      for (const m of this.F.leute) { const q = this.F.lage(m); if (Math.hypot(q.x - s.x, q.y - s.y) <= this.R.ort_m + 1e-9 && this.frei(m)) L.push([m, q]); }
      L.sort((a, b) => a[0].nr - b[0].nr);
      const P = [];
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const [a, qa] = L[i], [b, qb] = L[j];
        if (Math.hypot(qa.x - qb.x, qa.y - qb.y) <= this.R.paar_m + 1e-9 && this.N.frei(qa.x, qa.y, qb.x, qb.y) && this.N.frei(qb.x, qb.y, qa.x, qa.y)) P.push([a.nr, b.nr]);
      }
      if (!P.length) return null;
      return P[Math.min(P.length - 1, Math.floor(this.zufall.zahl() * P.length))];
    }
    finde(nr) { return this.F.leute.find(m => m.nr === nr) || null; }
    // ---------- eine Szene beginnen (Takt oder von Hand: art null = würfeln; a, b Läufer oder null = wählen) ----------
    starte(art, a, b) {
      if (this.szene) return { ok: false, grund: 'laeuft' };
      if (!a || !b) { const w = this.waehle_paar(); if (!w) { this.z.ohne_paar++; return { ok: false, grund: 'kein_paar' }; } a = this.finde(w[0]); b = this.finde(w[1]); }
      if (!art) art = this.zufall.zahl() < this.R.anteil_raub ? 'raub' : 'pruegelei';
      const qa = this.F.lage(a), qb = this.F.lage(b), x = (qa.x + qb.x) / 2, y = (qa.y + qb.y) / 2;
      this.melde('szene_start', x, y, { art, a: a.nr, b: b.nr });
      if (art === 'raub') {
        // Täter: wer zur Gruppe „Kriminelle“ gehört, sonst der Jähzornigere, bei Gleichstand die kleinere Nummer
        const pa = this.N.profil(a), pb = this.N.profil(b), ka = pa.gruppe === 'Kriminelle', kb = pb.gruppe === 'Kriminelle';
        const t = ka !== kb ? (ka ? a : b) : pa.jaehzorn !== pb.jaehzorn ? (pa.jaehzorn > pb.jaehzorn ? a : b) : (a.nr < b.nr ? a : b), o = t === a ? b : a;
        const qt = t === a ? qa : qb, qo = t === a ? qb : qa;
        this.melde('panik', qo.x, qo.y, { nr: o.nr, taeter: t.nr, szene: 'raub' });
        this.N.starte(o, 'fliehen', this.R.flucht_schwere, [qt.x, qt.y], -1);
        this.N.starte(t, 'fliehen', this.R.flucht_schwere, [qo.x, qo.y], -1);
        this.melde('szene_ende', x, y, { art, a: a.nr, b: b.nr, grund: 'fertig' });
        this.z.raube++; this.naechste = this.echt + this.R.takt_s;
        return { ok: true, art, taeter: t.nr, opfer: o.nr };
      }
      const P = this.R.pruegelei;
      this.szene = { art, a: a.nr, b: b.nr, seit: this.echt, bis: this.echt + P.dauer_s, streit: this.echt, v0: [a.v > 0 ? a.v : 1.3, b.v > 0 ? b.v : 1.3], x, y };
      this.z.pruegeleien++; this.naechste = this.echt + this.R.takt_s;
      this.halte();
      return { ok: true, art, a: a.nr, b: b.nr };
    }
    // die beiden bleiben stehen; eine Reaktion von NPC I (auch auf die eigene Prügelei) endet sofort; alle streit_s Streit am Ort
    halte() {
      const S = this.szene; if (!S) return;
      for (const nr of [S.a, S.b]) { const m = this.finde(nr); if (!m) continue; const r = this.N.r.get(nr); if (r) this.N.ende(m, r); m.v = 0; }
      if (this.echt >= S.streit - 1e-9) { this.melde('streit', S.x, S.y, { szene: S.art, a: S.a, b: S.b }); S.streit += this.R.pruegelei.streit_s; }
    }
    // Ende: fertig (einer flieht, der andere geht weiter), gestört (beide fliehen vor dem Spieler), Blase (der andere geht weiter), test (beide gehen weiter)
    beende(grund) {
      const S = this.szene; if (!S) return; this.szene = null;
      const a = this.finde(S.a), b = this.finde(S.b), s = this.welt.spieler;
      if (a) a.v = S.v0[0]; if (b) b.v = S.v0[1];
      if (grund === 'fertig') { const verl = this.zufall.zahl() < 0.5 ? a : b, sieger = verl === a ? b : a; if (verl) { const q = sieger ? this.F.lage(sieger) : { x: S.x, y: S.y }; this.N.starte(verl, 'fliehen', this.R.flucht_schwere, [q.x, q.y], -1); } }
      else if (grund === 'gestoert') { for (const m of [a, b]) if (m) this.N.starte(m, 'fliehen', this.R.gestoert_schwere, [s.x, s.y], -1); this.z.gestoert++; }   // vor dem Spieler: Schwere 3, ein Schuss daneben unterbricht die Flucht nicht
      else if (grund === 'blase') this.z.abgebrochen++;
      this.melde('szene_ende', S.x, S.y, { art: S.art, a: S.a, b: S.b, grund });
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.echt += dt;
      const w = this.warte; this.warte = [];
      for (const e of w) { const S = this.szene, d = e.daten || {}; if (S && e.von === 'spieler' && (d.opfer === S.a || d.opfer === S.b)) this.beende('gestoert'); }
      const S = this.szene;
      if (S) { if (!this.finde(S.a) || !this.finde(S.b)) this.beende('blase'); else if (this.echt >= S.bis - 1e-9) this.beende('fertig'); else this.halte(); }
      if (!this.szene && this.echt >= this.naechste - 1e-9) { const r = this.starte(null, null, null); if (!r.ok) this.naechste = this.echt + this.R.takt_s; }
    }
    pruefe() { const S = this.szene; return { szene_ohne_laeufer: S && (!this.finde(S.a) || !this.finde(S.b)) ? 1 : 0 }; }
    zustand() {
      const r3 = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : -1, S = this.szene, z = this.z;
      const a = [r3(this.echt), r3(this.naechste), this.warte.length];
      if (S) a.push(S.art === 'raub' ? 2 : 1, S.a, S.b, r3(S.seit), r3(S.bis), r3(S.streit), r3(S.v0[0]), r3(S.v0[1])); else a.push(0);
      for (const k of Object.keys(z)) a.push(z[k]);
      return a;
    }
  }

  // Verknüpfung – dieselbe für die Probe-Spieldatei und die Prüfung (F58). Meldet den Kern als „szenen“ in Stufe leute an (nach den Crews).
  function verknuepfe(q) {
    const Z = new Szenen({ fuss: q.F, npc: q.N, nahkampf: q.K || null, crews: q.C || null, regeln: q.regeln });
    q.W.melde_an('szenen', 'leute', Z); Z.verbinde(q.W);
    return Z;
  }

  const SZ3 = { Szenen, REGELN, QUELLEN, verknuepfe };
  if (typeof module !== 'undefined' && module.exports) module.exports = SZ3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Szenen3: SZ3 });
})(typeof window !== 'undefined' ? window : globalThis);
