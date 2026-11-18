// THE BLOCK – Verkehr Karte 3 (Auftrag 2026-11-18-0048, Nachtarbeit; Bauzettel docs/plan/bauzettel-verkehr-k3.md).
// Neu geschrieben auf dem Fundament (src/k3/fundament.js) und dem Spurnetz Karte 3 (tools/karte3/spurnetz3.py). Prinzipien aus verkehr.md (Regeln 1–27),
// kein Code aus Karte 2 (src/v2/verkehr2.js ist Erfahrung) und keiner aus alt/.
// Ferne Stufe: Autos liegen auf Linien (Spur oder Bogen) und rechnen Gas und Bremse nach dem Intelligent Driver Model (Treiber, Hennecke, Helbing 2000).
(function (wurzel) {
  'use strict';
  const K3 = wurzel.K3 || (typeof require !== 'undefined' ? require('./fundament.js') : null);
  const IDM = { a: 1.4, b: 2.2, s0: 2.2, T: 1.3 };       // m/s², m/s², m, s – Stadtverkehr (eigene Wahl im Rahmen der Literaturwerte)
  const TAKT = 3;                                        // der Verkehr rechnet jede dritte Runde (0,1 s), wie die ferne Stufe in Karte 2
  const SICHT_VOR = 70;                                  // m Vorausschau für Vordermann und Haltelinie
  const LAENGE = { arm: 4.1, normal: 4.4, gehoben: 4.7, chef: 4.9, arbeiter: 5.2, gross: 7.5, taxi: 4.6, zweirad: 2.1 };

  // ---------- Geometrie einer Linie ----------
  function linie(p) {
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return { p, s, l: s[s.length - 1] };
  }
  function lage(L, d) {
    d = Math.max(0, Math.min(L.l, d)); let lo = 0, hi = L.s.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L.s[m] <= d) lo = m; else hi = m; }
    const a = L.p[lo], b = L.p[hi], t = (L.s[hi] - L.s[lo]) > 1e-9 ? (d - L.s[lo]) / (L.s[hi] - L.s[lo]) : 0;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, w: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  class Verkehr {
    constructor(netz, o = {}) {
      this.N = netz; this.o = o; this.autos = []; this.nr = 0; this.zeit = 0; this.runde = 0;
      this.z = { zusammenstoss: 0, rot_gefahren: 0, ohne_freigabe: 0, entfernt_haengt: 0, angekommen: 0, erzeugt: 0, im_bild_erzeugt: 0, im_bild_entfernt: 0, auffahren: 0, ohne_weg: 0, max_warten: 0 };
      // Segmente: Spuren 'S<r>_<i>' und Bögen 'B<id>'
      this.seg = new Map();
      for (const r of netz.richtungen) for (const s of r.spuren) this.seg.set('S' + r.id + '_' + s.i, { id: 'S' + r.id + '_' + s.i, art: 'spur', r: r.id, i: s.i, L: linie(s.p), v0: r.tempo, raus: [], autos: [] });
      for (const b of netz.boegen) this.seg.set('B' + b.id, { id: 'B' + b.id, art: 'bogen', b, L: linie(b.p), v0: b.tempo, autos: [], nach: 'S' + b.nach[0] + '_' + b.nach[1] });
      for (const b of netz.boegen) { const s = this.seg.get('S' + b.von[0] + '_' + b.von[1]); if (s) s.raus.push(b.id); const t = this.seg.get('S' + b.nach[0] + '_' + b.nach[1]); if (t) (t.rein = t.rein || []).push(b.id); }
      this.knoten = netz.knoten; this.phasen = netz.phasen || {};
      // Richtungsgraph für die Wegsuche: Richtung → [Bogen → Richtung]
      this.rgraph = new Map();
      for (const b of netz.boegen) { const l = this.rgraph.get(b.von[0]) || []; if (!l.some(e => e[1] === b.nach[0])) l.push([b.id, b.nach[0]]); this.rgraph.set(b.von[0], l); }
      this.rlen = netz.richtungen.map(r => r.spuren[0].l);
      // Parkplätze je Richtung (Bordstein), als Plätze belegbar
      this.park = new Map(); for (const p of netz.parken) { const l = this.park.get(p.richtung) || []; l.push(p); this.park.set(p.richtung, l); }
      this.belegt = new Map();                       // Parkplatz-ID → Auto-Nr. oder 'fest' (geparkt, nicht im Verkehr)
      this.rand = netz.knoten.filter(k => k.art === 'rand').map(k => k.id);
    }

    // ---------- Ampel ----------
    gruen(bogenId) {
      const b = this.N.boegen[bogenId], P = this.phasen[b.knoten]; if (!P) return true;
      const t = ((this.zeit + P.versatz) % P.umlauf + P.umlauf) % P.umlauf;
      for (const ph of P.phasen) if (ph.gruen.includes(bogenId)) return t >= ph.von && t < ph.bis;
      return false;
    }

    // ---------- Wegsuche über Richtungen (Dijkstra nach Länge; Ampeln kosten 8 s, Linksabbieger 4 s) ----------
    weg(vonR, nachR) {
      if (vonR === nachR) return [];
      const dist = new Map([[vonR, 0]]), vor = new Map(), offen = [[0, vonR]];
      while (offen.length) {
        let bi = 0; for (let i = 1; i < offen.length; i++) if (offen[i][0] < offen[bi][0]) bi = i;
        const [d, r] = offen.splice(bi, 1)[0]; if (d > dist.get(r)) continue; if (r === nachR) break;
        for (const [bid, r2] of this.rgraph.get(r) || []) {
          const b = this.N.boegen[bid]; const k = this.knoten[b.knoten];
          const nd = d + this.rlen[r2] / Math.max(3, this.N.richtungen[r2].tempo) + (k.regel === 'ampel' ? 8 : 0) + (b.art === 'links' ? 4 : 0) + (b.art === 'wende' ? 20 : 0);
          if (nd < (dist.has(r2) ? dist.get(r2) : Infinity)) { dist.set(r2, nd); vor.set(r2, [r, bid]); offen.push([nd, r2]); }
        }
      }
      if (!vor.has(nachR)) return null;
      const w = []; let r = nachR; while (r !== vonR) { const [r0, bid] = vor.get(r); w.push(bid); r = r0; } return w.reverse();
    }

    // ---------- Autos ----------
    neu(segId, d, o = {}) {
      const seg = this.seg.get(segId); if (!seg) return null;
      const klasse = o.klasse || 'normal', a = { nr: ++this.nr, seg: segId, d, v: o.v ?? 0, l: o.laenge || LAENGE[klasse] || 4.4, klasse, weg: o.weg || [], ziel: o.ziel ?? null,
        parkziel: o.parkziel || null, warten: 0, steht: 0, frei: null, fahrer: o.fahrer || null, typ: o.typ || null, farbe: o.farbe ?? 0, zuletzt: 0, wunsch: o.wunsch ?? (0.85 + 0.25 * (this.zufall ? this.zufall.zahl() : 0.5)) };
      seg.autos.push(a); this.sortiere(seg); this.autos.push(a); this.z.erzeugt++; return a;
    }
    sortiere(seg) { seg.autos.sort((x, y) => y.d - x.d); }
    entferne(a, grund) {
      const seg = this.seg.get(a.seg); if (seg) seg.autos = seg.autos.filter(x => x !== a);
      this.autos = this.autos.filter(x => x !== a); if (a.parkziel && this.belegt.get(a.parkziel) === a.nr) this.belegt.delete(a.parkziel);
      if (grund && this.z[grund] !== undefined) this.z[grund]++;
    }
    lage(a) { const s = this.seg.get(a.seg); const q = lage(s.L, a.d); return { x: q.x, y: q.y, a: q.w }; }

    // Fahrt planen: von einer Richtung zu einer Zielrichtung; Parkplatz am Ziel vorher belegen (Grundsatz 3)
    fahrt(a, zielR) {
      const r = this.seg.get(a.seg).art === 'spur' ? this.seg.get(a.seg).r : this.N.boegen[this.seg.get(a.seg).b.id].nach[0];
      const w = this.weg(r, zielR); if (!w) { this.z.ohne_weg++; return false; }
      a.weg = w; a.ziel = zielR; a.parkziel = null;
      for (const p of this.park.get(zielR) || []) if (!this.belegt.has(p.id)) { this.belegt.set(p.id, a.nr); a.parkziel = p.id; a.parks = p.s; break; }
      return true;
    }

    // ---------- Vordermann und Haltelinie auf dem eigenen Weg ----------
    voraus(a) {
      let seg = this.seg.get(a.seg), dist = -a.d, i = seg.autos.indexOf(a), w = 0, abstand = Infinity, vVor = 0, halt = Infinity;
      if (i > 0) { const v = seg.autos[i - 1]; return { gap: v.d - a.d - v.l, vv: v.v, halt: this.haltlinie(a, seg), wer: v.nr }; }
      halt = this.haltlinie(a, seg);
      dist += seg.L.l; let next = this.naechstes(a, seg, w);
      while (next && dist < SICHT_VOR) {
        const s2 = this.seg.get(next); if (!s2) break;
        if (s2.autos.length) { const v = s2.autos[s2.autos.length - 1]; return { gap: dist + v.d - v.l, vv: v.v, halt, wer: v.nr }; }
        dist += s2.L.l; w++; next = this.naechstes(a, s2, w);
      }
      return { gap: abstand, vv: vVor, halt };
    }
    naechstes(a, seg, w) {
      if (seg.art === 'bogen') return seg.nach;
      const bid = a.weg[0]; const b = bid !== undefined ? this.N.boegen[bid] : null;
      return b && b.von[0] === seg.r && b.von[1] === seg.i ? 'B' + bid : null;      // nur, wenn der Bogen aus dieser Spur geht (sonst erst Spurwechsel)
    }

    // Haltelinie: Ende der Spur, wenn der nächste Bogen (noch) keine Freigabe hat; Parkplatz-Ziel
    haltlinie(a, seg) {
      if (seg.art !== 'spur') return Infinity;
      if (a.parkziel && seg.r === a.ziel && a.parks !== undefined) return Math.max(0, a.parks - a.d);
      if (a.frei !== null) return Infinity;
      return seg.L.l - a.d - 0.5;
    }

    // ---------- Freigabe am Knoten (Regeln 5–8, 23–25) ----------
    darf(a, seg) {
      const bid = a.weg[0]; if (bid === undefined) return false;
      const b = this.N.boegen[bid]; if (b.von[0] !== seg.r || b.von[1] !== seg.i) return false;
      if (this.phasen[b.knoten] && !this.gruen(bid)) return false;
      const ziel = this.seg.get('S' + b.nach[0] + '_' + b.nach[1]);         // Kreuzung freihalten: hinter dem Bogen Platz für das ganze Auto
      const hinten = ziel.autos.length ? ziel.autos[ziel.autos.length - 1].d - ziel.autos[ziel.autos.length - 1].l : ziel.L.l;
      const echt = ['kreuzung', 'einmuendung'].includes(this.knoten[b.knoten].art);       // Kreuzung freihalten nur an echten Kreuzungen (im Kreisel und am Knick nicht: dort staut es sich sonst im Kreis)
      if (echt && hinten < a.l + 1.5 && !(ziel.autos.length && ziel.autos[ziel.autos.length - 1].v > 2)) return false;
      if (this.seg.get('B' + bid).autos.some(x => x.d < a.l + 1.0)) return false;
      const geduld = a.warten > 25 ? 0.6 : 1.0;                              // Ungeduld (Regel 8)
      // Zeit bis wir den Konfliktpunkt geräumt haben, aus dem Stand oder rollend (Regel 23)
      const zeitBis = (strecke, v) => { const vm = b.tempo; let t = 0, s = 0, vv = v; while (s < strecke && t < 30) { vv = Math.min(vm, vv + IDM.a * 0.25); s += vv * 0.25; t += 0.25; } return t; };
      for (const [j, sHier, sDort] of b.feinde) {
        const andere = this.seg.get('B' + j);
        for (const x of andere.autos) if (x.d < sDort + x.l + 1.0) return false;         // wer im feindlichen Bogen vor oder auf dem Punkt ist, sperrt immer (Regel 6)
        const fb0 = this.N.boegen[j], fs0 = this.seg.get('S' + fb0.von[0] + '_' + fb0.von[1]);
        for (const x of fs0.autos) if (x.frei === j && (fs0.L.l - x.d) / Math.max(x.v, 1.0) < 8) return false;   // schon freigegeben (Regel 25): auch wer Vorfahrt hat, wartet
        if (!b.weicht.includes(j)) continue;
        const ich = zeitBis(Math.max(0, seg.L.l - a.d) + sHier + a.l, a.v) + 1.5 * geduld;
        const fb = this.N.boegen[j], fs = this.seg.get('S' + fb.von[0] + '_' + fb.von[1]);
        for (const x of fs.autos) {                                         // wer mit Vorfahrt auf den Punkt zufährt
          if (x.weg[0] !== j) continue;
          const bis = fs.L.l - x.d + sDort; if (bis > 80) continue;
          if (this.phasen[fb.knoten] && !this.gruen(j) && x.frei === null) continue;
          const tx = bis / Math.max(x.v, 1.0); if (tx < ich) return false;
        }
        if (andere.autos.some(x => x.d <= sDort)) return false;
      }
      return true;
    }

    // ---------- ein Rechenschritt ----------
    schritt(dt, welt) {
      this.runde++; if (this.runde % TAKT) return; dt *= TAKT; this.zeit += dt;
      const fertig = [];
      // 1. Freigaben vergeben: je Konfliktpunkt nur eine pro Schritt (Regel 25), wer am längsten wartet zuerst (Regel 24)
      const kandidaten = [];
      for (const seg of this.seg.values()) if (seg.art === 'spur' && seg.autos.length) { const a = seg.autos[0]; if (a.frei === null && a.weg.length && seg.L.l - a.d < 25) kandidaten.push([a, seg]); }
      kandidaten.sort((p, q) => q[0].warten - p[0].warten || p[0].nr - q[0].nr);
      const vergeben = new Set();
      for (const [a, seg] of kandidaten) {
        const bid = a.weg[0]; const b = this.N.boegen[bid]; if (b.von[0] !== seg.r || b.von[1] !== seg.i) continue;
        if (b.feinde.some(f => vergeben.has(f[0]))) continue;
        if (this.darf(a, seg)) { a.frei = bid; vergeben.add(bid); }
      }
      // Stau-Löser (Regel 8): steht an einem Knoten alles länger als 40 s, darf der am längsten Wartende
      // 2. Bewegen
      for (const a of this.autos) {
        const seg = this.seg.get(a.seg); const f = this.voraus(a);
        const v0 = Math.min(seg.v0 * a.wunsch, seg.art === 'bogen' ? seg.v0 : 99);
        const haltGap = f.halt + IDM.s0 - 0.3;                                 // an der Linie (bzw. am Parkplatz) zum Stehen kommen, nicht s0 davor
        let gap = Math.min(f.gap, haltGap), vv = haltGap < f.gap ? 0 : f.vv;
        const sStern = IDM.s0 + Math.max(0, a.v * IDM.T + a.v * (a.v - vv) / (2 * Math.sqrt(IDM.a * IDM.b)));
        let acc = IDM.a * (1 - Math.pow(a.v / Math.max(v0, 0.1), 4) - Math.pow(sStern / Math.max(gap, 0.1), 2));
        acc = Math.max(-9, acc);
        a.v = Math.max(0, a.v + acc * dt); let ds = a.v * dt;
        if (f.gap < 0.3 && f.gap !== Infinity) { this.z.auffahren++; if (this.o.melde) this.o.melde('auffahren', a, f); }
        if (ds > Math.max(0, f.halt)) { ds = Math.max(0, f.halt); a.v = Math.min(a.v, ds / dt); }
        a.d += ds;
        if (a.v < 0.3) { a.steht += dt; a.warten += dt; } else { a.steht = 0; a.warten = Math.max(0, a.warten - dt * 2); }
        this.z.max_warten = Math.max(this.z.max_warten, a.warten);
        // Ende des Segments
        let s = seg;
        while (a.d >= s.L.l - 1e-6) {
          if (s.art === 'spur') {
            if (a.parkziel && s.r === a.ziel) break;
            if (a.frei === null) { if (a.d > s.L.l + 0.5) this.z.ohne_freigabe++; a.d = Math.min(a.d, s.L.l); break; }
            const ueber = a.d - s.L.l; s.autos = s.autos.filter(x => x !== a); const nb = this.seg.get('B' + a.frei);
            if (this.phasen[nb.b.knoten] && !this.gruen(a.frei) && a.v > 1 && a.d - s.L.l > 0) { /* gelb: wer schon an der Linie ist, fährt */ }
            a.seg = nb.id; a.d = ueber; nb.autos.push(a); this.sortiere(nb); a.weg.shift(); a.frei = null; s = nb;
          } else {
            const ueber = a.d - s.L.l; s.autos = s.autos.filter(x => x !== a); const ns = this.seg.get(s.nach);
            a.seg = ns.id; a.d = ueber; ns.autos.push(a); this.sortiere(ns); s = ns;
            if (!a.weg.length && (a.ziel === null || ns.r === a.ziel) && !a.parkziel) {
              if (this.knoten[this.N.richtungen[ns.r].nach].art === 'rand') { a.amRand = true; }
              else if (this.o.neuesZiel) this.o.neuesZiel(a, this);          // kein Parkplatz frei: weiterfahren (nichts verschwindet im Bild)
              else fertig.push(a);
            }
          }
        }
        // Spurwechsel auf der Strecke: braucht der nächste Bogen eine andere Spur derselben Richtung
        if (s.art === 'spur' && a.weg.length && a.frei === null) {
          const b = this.N.boegen[a.weg[0]];
          if (b.von[0] === s.r && b.von[1] !== s.i && s.L.l - a.d > 6 && a.d > Math.min(8, s.L.l * 0.3)) {
            const t = this.seg.get('S' + s.r + '_' + b.von[1]);
            const zulauf = (t.rein || []).some(j => this.seg.get('B' + j).autos.length) && a.d < 25;      // aus einem Bogen kommt gleich einer in die Zielspur
            const dm = a.d * t.L.l / s.L.l;                                   // Spuren sind in Kurven verschieden lang: Lage anteilig übertragen
            const vor = t.autos.filter(x => x.d >= dm).pop(), hin = t.autos.find(x => x.d < dm);     // Liste absteigend nach d: nächster davor und dahinter
            if (!zulauf && (!vor || vor.d - vor.l - dm > 4 + Math.max(0, a.v - vor.v) * 1.0) && (!hin || dm - a.l - hin.d > 4 + hin.v * 0.8)) { s.autos = s.autos.filter(x => x !== a); a.seg = t.id; a.d = Math.min(dm, t.L.l - 0.5); t.autos.push(a); this.sortiere(t); }
          }
          // keine passende Spur mehr erreichbar (zu nah an der Linie): einen anderen Bogen aus dieser Spur nehmen und neu planen
          if (b.von[0] === s.r && b.von[1] !== s.i && s.L.l - a.d <= 6 && a.v < 1 && s.raus.length) { const alt = s.raus[0]; const rest = this.weg(this.N.boegen[alt].nach[0], a.ziel ?? this.N.boegen[alt].nach[0]); a.weg = [alt].concat(rest || []); if (!rest) a.ziel = null; this.z.umgeplant = (this.z.umgeplant || 0) + 1; }
        }
        if (a.parkziel && s.art === 'spur' && s.r === a.ziel && a.d >= (a.parks || 0) - 0.5 && a.v < 1.0) fertig.push(a);
        if (a.amRand && s.art === 'spur' && a.d > s.L.l - 2) fertig.push(a);
      }
      // 3. angekommen: einparken (Platz bleibt belegt, Auto wird geparkt), am Rand hinaus
      for (const a of new Set(fertig)) { if (a.parkziel) this.belegt.set(a.parkziel, 'fest'); a.parkziel = null; this.z.angekommen++; this.entferne(a); if (this.o.angekommen) this.o.angekommen(a); }
      // 4. Zusammenstöße zählen: im selben Segment überlappend; in Bögen mit gemeinsamem Konfliktpunkt gleichzeitig näher als 1,5 m
      for (const seg of this.seg.values()) {
        for (let i = 1; i < seg.autos.length; i++) if (seg.autos[i - 1].d - seg.autos[i - 1].l - seg.autos[i].d < -0.2) { this.z.zusammenstoss++; this.stoss(seg.autos[i - 1], seg.autos[i], seg.art); }
        if (seg.art === 'bogen') for (const a of seg.autos) for (const [j, sH, sD] of seg.b.feinde) {
          if (j < seg.b.id) continue;
          for (const x of this.seg.get('B' + j).autos) if (Math.abs(a.d - a.l / 2 - sH) < a.l / 2 + 0.6 && Math.abs(x.d - x.l / 2 - sD) < x.l / 2 + 0.6) { this.z.zusammenstoss++; this.stoss(a, x, 'kreuzt'); }
        }
      }
      // 5. Letzter Ausweg (Regel 18) – gezählt (Regel 27)
      for (const a of [...this.autos]) if (a.warten > 120 && !(this.o.sichtbar && this.o.sichtbar(this.lage(a)))) { if (this.o.melde) this.o.melde('haengt', a, null); this.entferne(a, 'entfernt_haengt'); }
    }
    stoss(a, b, wie) { (this.stoesse = this.stoesse || []).push({ zeit: +this.zeit.toFixed(1), wie, a: [a.nr, a.seg, +a.d.toFixed(1), +a.v.toFixed(1)], b: [b.nr, b.seg, +b.d.toFixed(1), +b.v.toFixed(1)] }); if (this.stoesse.length > 200) this.stoesse.shift(); }
    pruefe() { return { zusammenstoss: this.z.zusammenstoss, ohne_freigabe: this.z.ohne_freigabe, entfernt_haengt: this.z.entfernt_haengt, im_bild_erzeugt: this.z.im_bild_erzeugt, im_bild_entfernt: this.z.im_bild_entfernt }; }
    zustand() { const r = []; for (const a of this.autos) r.push(a.nr, a.d, a.v); return r; }
  }

  const V3 = { Verkehr, linie, lage, IDM, TAKT, LAENGE };
  if (typeof module !== 'undefined' && module.exports) module.exports = V3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Verkehr3: V3 });
})(typeof window !== 'undefined' ? window : globalThis);
