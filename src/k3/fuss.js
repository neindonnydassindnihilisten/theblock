// THE BLOCK – Fußgänger Karte 3, Rohbau (Auftrag 2026-11-18-0048, Nachtarbeit; entschieden nach Vorschlag, einzeln kippbar).
// Läufer auf dem Gehwegnetz (art/karte3/gehwege.json) um den Spieler, wie die Blase der Autos (San Andreas popcycle, Spalte „leute“).
//  – Erzeugen nur ungesehen im Ring 35–110 m auf Gehwegen (erste Füllung nach Start/Sprung überall ab 15 m); Entfernen ungesehen ab 130 m. „Ungesehen“: weiter als 30 m und außerhalb des Blickkegels. Durch eine Tür ins Haus gehen darf man auch im Bild (echtes Verhalten).
//  – Gehen 1,1–1,6 m/s (Messwerte für Erwachsene rund 1,3 m/s, aus dem Gedächtnis), rechts halten (0,3–0,8 m neben der Linie).
//  – Übergang mit Ampel: losgehen nur bei Fußgänger-Grün (Phase, in der der gequerte Arm Rot hat; gehwege3.py Zeile 86), ohne Gelb.
//  – Übergang ohne Ampel: losgehen nur, wenn jedes nahende Auto mit höchstens 2,5 m/s² vor der Linie halten kann (Verkehr.querFrei).
//  – Wer auf der Fahrbahn quert, ist für die Autos ein Hindernis (Verkehr.fussHindernisse) – Abbieger warten.
// Kein Zeichnen hier; der Motor zeichnet aus lage(). Läuft im Fundament in der Stufe 'leute' (vor 'verkehr').
(function (wurzel) {
  'use strict';
  class Fuss {
    constructor(G, V, o = {}) {
      this.G = G; this.V = V; this.o = o; this.P = G.punkte; this.K = G.kanten; this.faktor = o.faktor ?? 1.0;
      // Vorbild GTA 3: Fußgänger entstehen 40–50 m entfernt (re3-studie.md 7.1); rundum sichtbar nur 30 m, darüber zählt der Blickkegel (o.kegel)
      this.R_ERZ = [35, 110]; this.R_WEG = 130; this.RUND = o.rund ?? 30; this.leute = []; this.nr = 0; this.runde = 0;
      this.nb = this.P.map(() => []); this.K.forEach((e, i) => { this.nb[e[0]].push(i); this.nb[e[1]].push(i); });
      this.gehwege = []; this.K.forEach((e, i) => { if (e[2] === 'gehweg' && e[3] > 8) { const a = this.P[e[0]], b = this.P[e[1]]; this.gehwege.push({ i, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, l: e[3] }); } });
      this.z = { erzeugt: 0, entfernt: 0, ins_haus: 0, im_bild_erzeugt: 0, quer_ampel_rot: 0, quer_ohne_luecke: 0, angefahren: 0, soll: 0, ist: 0, n: 0 };
    }
    // Sicht für Fußgänger: rundum bis RUND, sonst der Blickkegel des Spielers (o.kegel); ohne kegel die allgemeine Sicht o.sichtbar
    sieht(p, sp) { const d = Math.hypot(p.x - sp.x, p.y - sp.y); if (d < this.RUND) return true; if (this.o.kegel) return this.o.kegel(p, sp); return this.o.sichtbar ? this.o.sichtbar(p, sp) : d < 90; }
    // Ende einer Kante, zu dem der Läufer geht
    ziel(m) { const e = this.K[m.e]; return m.vor ? e[1] : e[0]; }
    lage(m) {
      const e = this.K[m.e], a = this.P[m.vor ? e[0] : e[1]], b = this.P[m.vor ? e[1] : e[0]], l = Math.max(0.01, e[3]), t = Math.min(1, m.s / l);
      const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, sei = e[2] === 'gehweg' || e[2] === 'weg' ? m.seite : 0.3;
      return { x: a[0] + (b[0] - a[0]) * t - dy * sei, y: a[1] + (b[1] - a[1]) * t + dx * sei, a: Math.atan2(dy, dx) };
    }
    // Fußgänger-Grün an einem Ampel-Übergang: Zeitfenster der Phase ohne Gelb
    fussGruen(meta, rest = 0) {                                           // rest: so viele Sekunden Grün müssen noch bleiben (Losgehen: 3 s)
      const P = this.V.phasen[meta.knoten]; if (!P) return true; const ph = P.phasen[meta.phase]; if (!ph) return false;
      const t = ((this.V.zeit + P.versatz) % P.umlauf + P.umlauf) % P.umlauf; return t >= ph.von && t < ph.bis - (P.gelb || 3) - rest;
    }
    darfQueren(e) {
      if (this.o.gegenprobe) return true;                                  // Gegenprobe des Tests: blind queren
      const a = this.P[e[0]], b = this.P[e[1]];
      if (e[4] && e[4].art === 'ampel') return this.fussGruen(e[4], 3) && this.V.querFrei(a[0], a[1], b[0], b[1], 0.5);
      return this.V.querFrei(a[0], a[1], b[0], b[1], 2.5);
    }
    // nächste Kante am Knoten: nicht zurück (außer Sackgasse), Türen selten, Übergänge etwas seltener als Gehwege
    weiter(m, knoten) {
      const z = this.o.zufall, alle = this.nb[knoten].filter(i => i !== m.e);
      if (!alle.length) return { e: m.e, vor: !m.vor };
      const gew = alle.map(i => { const art = this.K[i][2]; return [i, art === 'tuer' ? 0.08 : art === 'uebergang' ? 0.6 : 1]; });
      const i = z.gewichtet(gew); return { e: i, vor: this.K[i][0] === knoten };
    }
    neu(kante, s, vor) {
      const z = this.o.zufall, m = { nr: ++this.nr, e: kante, vor, s, v: z.zwischen(1.1, 1.6), seite: z.zwischen(0.3, 0.8), warten: 0, quert: false, farbe: z.ganz(8) };
      this.leute.push(m); return m;
    }
    entferne(m, grund) { const i = this.leute.indexOf(m); if (i >= 0) { this.leute.splice(i, 1); if (this.o.abgang) this.o.abgang(m, grund, this.lage(m)); } }   // abgang: Rückmeldung für Tests (Grund 'haus' oder 'blase')
    schritt(dt, welt) {
      this.runde++; const sp = welt.spieler, sicht = p => this.sieht(p, sp);
      const hind = [];
      for (const m of [...this.leute]) {
        const e = this.K[m.e];
        if (e[2] === 'uebergang' && m.s === 0 && !m.quert) {                 // am Bordstein warten
          if (this.darfQueren(e)) { m.quert = true; if (e[4] && e[4].art === 'ampel' && !this.fussGruen(e[4])) this.z.quer_ampel_rot++; }   // gezählt im Moment des Losgehens
          else { m.warten += dt; if (m.warten > 40) { m.vor = !m.vor; m.s = e[3]; m.warten = 0; } else continue; }   // zu lange keine Lücke: umdrehen (zurück zum Bordstein, wo er stand)
        }
        m.s += m.v * dt;
        if (e[2] === 'uebergang') {                                              // Hindernis für Autos: der Rest des Übergangs vor dem Läufer, ab 1 m hinter ihm
          const m0 = { e: m.e, vor: m.vor, s: Math.max(0, m.s - 1), seite: 0 }, m1 = { e: m.e, vor: m.vor, s: e[3], seite: 0 }, q = this.lage(m0), q1 = this.lage(m1);
          hind.push({ x: q.x, y: q.y, bx: q1.x, by: q1.y, r: 0.4, fuss: m.nr }); }
        if (m.s >= e[3]) {
          const k = this.ziel(m);
          if (e[2] === 'tuer' && k === e[0]) { this.entferne(m, 'haus'); this.z.ins_haus++; continue; }   // Tür ist das erste Ende der Kante
          const w = this.weiter(m, k); m.s = 0; m.e = w.e; m.vor = w.vor; m.quert = false; m.warten = 0;
        }
      }
      this.V.fussHindernisse = this.o.gegenprobe ? [] : hind;
      // angefahren? (Auto-Körper berührt einen Läufer auf der Fahrbahn – soll 0)
      if (this.runde % 3 === 0) for (const h0 of hind) { const m_ = this.leute.find(q => q.nr === h0.fuss); if (!m_) continue; const h = this.lage(m_); for (const c of this.V.autos) { const k = this.V.koerper(c); if (Math.abs(k.x - h.x) > 6 || Math.abs(k.y - h.y) > 6) continue;
        const ca = Math.cos(k.a), sa = Math.sin(k.a), lx = (h.x - k.x) * ca + (h.y - k.y) * sa, ly = -(h.x - k.x) * sa + (h.y - k.y) * ca;
        if (Math.abs(lx) < c.l / 2 + 0.25 && Math.abs(ly) < 0.9 + 0.25) { this.z.angefahren++; } } }
      if (this.runde % 15) return;                                          // Blase alle halbe Sekunde
      for (const m of [...this.leute]) { const q = this.lage(m); if (!sicht(q) && Math.hypot(q.x - sp.x, q.y - sp.y) > this.R_WEG) { this.entferne(m, 'blase'); this.z.entfernt++; } }
      const soll = this.sollZahl(welt.uhr, sp.x, sp.y); this.z.soll += soll; this.z.ist += this.leute.length; this.z.n++;
      const erste = this.z.n === 1;                                         // erste Füllung nach Start oder Sprung: überall ab 15 m (der Bildwechsel verdeckt es, wie das Laden in GTA); danach nur ungesehen im Ring
      let versuche = erste ? soll : Math.min(4, soll - this.leute.length);
      const r0 = erste ? 15 : this.R_ERZ[0];
      // erst die Gehwegstücke im Ring, dann daraus ziehen (vorher blind aus der ganzen Stadt: mit 20 Versuchen traf man den Ring selten – wenige Läufer, alle weit weg)
      const ring = versuche > 0 ? this.gehwege.filter(g => { const d = Math.hypot(g.x - sp.x, g.y - sp.y); return d >= r0 - 10 && d <= this.R_ERZ[1] + 10; }) : [];
      while (versuche-- > 0 && ring.length) for (let k = 0; k < 20; k++) {
        const g = ring[this.o.zufall.ganz(ring.length)];
        const m = this.neu(g.i, this.o.zufall.zwischen(0, g.l), this.o.zufall.zahl() < 0.5), q = this.lage(m);
        // Gegenprobe des Tests: auch im Bild erzeugen
        if ((!erste && !this.o.gegenprobe && sicht(q)) || Math.hypot(q.x - sp.x, q.y - sp.y) < r0) { const i = this.leute.indexOf(m); this.leute.splice(i, 1); continue; }   // Versuch verworfen, war nie da
        this.z.erzeugt++; break;
      }
    }
    // Zahl der Läufer um den Spieler: Spalte „leute“ (San Andreas) × Gehweg-Meter im Umkreis von 140 m ÷ 1 500 (eigene Eichung) × Faktor
    sollZahl(uhr, x, y) {
      const B = this.o.blase, g = B && B.beleg && B.beleg.gegenden[B.gegend(x, y)];
      const t = g ? (uhr.werktag ? g.werktag : g.wochenende)[uhr.fenster] : [10];
      let meter = 0; for (const q of this.gehwege) if (Math.abs(q.x - x) < 140 && Math.abs(q.y - y) < 140) meter += q.l;
      return Math.round(t[0] * Math.max(0.3, Math.min(2, meter / 1500)) * this.faktor);
    }
    pruefe() { return { quer_ampel_rot: this.z.quer_ampel_rot, angefahren: this.z.angefahren }; }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { Fuss }; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Fuss });
})(typeof window !== 'undefined' ? window : globalThis);
