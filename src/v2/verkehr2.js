/* THE BLOCK – Verkehr 2, Rechenkern der fernen Stufe („Schiene“). Gesamtplan Phase 4.
   Läuft ohne Bild und ohne Spiel: im Browser als window.Verkehr2, in Node per require (Messung in Sekunden statt Minuten).
   Liest nur das Spurnetz der Karte (tools/spurnetz.py → spurnetz.json). Der Kern errät nichts: Spuren, Bögen, Vorfahrt, Phasen stehen in der Karte.
   Regeln: docs/plan/verkehr.md Fassung 3. Vorbilder (nur Prinzipien): GTA 2/3 (Abbiegung vor der Kreuzung planen, Spurwahl, Stau-Löser),
   Intelligent Driver Model (Abstand nach Formel), SUMO (Feinde je Bogen, Kreuzung freihalten, Ungeduld), CARLA (zwei Stufen).
   Einheiten: Felder (1 Feld = 3 m) und Sekunden. Noch nicht drin: nahe Stufe mit Fahrphysik, Fußgänger, Aufträge, Parken. */
(function (root) {
  'use strict';
  const hyp = Math.hypot, min = Math.min, max = Math.max, sqrt = Math.sqrt;
  /* fester Zufall: gleiche Saat, gleicher Lauf (Messungen sind wiederholbar) */
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Zeit, um die Strecke D zu fahren: von Tempo v mit Beschleunigung a bis höchstens vm */
  function zeit(D, v, a, vm) { if (D <= 0) return 0; v = min(v, vm); const tA = (vm - v) / a, dA = v * tA + 0.5 * a * tA * tA; return dA >= D ? (-v + sqrt(v * v + 2 * a * D)) / a : tA + (D - dA) / vm; }
  function kum(p) { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return c; }
  function bei(p, c, s) {
    if (s <= 0) return [p[0][0], p[0][1], p[1][0] - p[0][0], p[1][1] - p[0][1]];
    let i = 1; while (i < c.length - 1 && c[i] < s) i++;
    const L = c[i] - c[i - 1] || 1, t = min(1, (s - c[i - 1]) / L), dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1];
    return [p[i - 1][0] + dx * t, p[i - 1][1] + dy * t, dx / L, dy / L];
  }

  /* Fahrwerte (Felder, Sekunden). a = Anfahren 1,5 m/s², b = bequemes Bremsen 2 m/s², T = Zeitlücke, s0 = Abstand im Stand */
  const P = { a: 0.5, b: 0.67, bmax: 2.4, T: 1.2, s0: 0.67, len: 1.5, luecke: 3.6, geduld1: 20, geduld2: 40, loeser: 14, steh: 0.05,
    fahrtMin: 150, fahrtMax: 650,      /* Länge einer Fahrt in Feldern (450 m bis 2 km): danach parkt das Auto ein, anderswo parkt eins aus */
    randAnteil: 0.2 };                 /* Anteil der neuen Autos, die am Kartenrand hereinkommen */

  function Sim(netz, opt) {
    opt = opt || {}; this.P = Object.assign({}, P, opt.P || {}); this.rnd = rng(opt.saat || 1); this.t = 0;
    const N = this.N = netz; this.KN = {}; for (const k of N.knoten) this.KN[k.id] = k;
    this.R = N.richtungen.map(r => Object.assign({}, r, { c: kum(r.p), autos: r.spuren.map(() => []) }));
    this.B = N.boegen.map(b => Object.assign({}, b, { c: kum(b.p), autos: [], gruen: null, weichtSet: new Set(b.weicht) }));
    for (const r of this.R) { r.L = r.c[r.c.length - 1]; r.k = r.L / r.len; }          /* Punktliste ist ausgedünnt: Länge anpassen */
    this.aus = this.R.map(r => r.spuren.map(() => [])); this.ein = this.R.map(r => r.spuren.map(() => []));
    for (const b of this.B) { this.aus[b.von[0]][b.von[1]].push(b.id); this.ein[b.zu[0]][b.zu[1]].push(b.id); }
    /* Ampeln: je Bogen die Phasen, in denen er Grün hat */
    /* opt.ampel = {gruen, links, fuss, raeumen}: Faktoren auf die Dauern aus der Karte – nur für Versuche; im Spiel gelten die Werte der Karte */
    const AF = opt.ampel || {};
    for (const k of N.knoten) if (k.phasen) { let t0 = 0; k.ph = k.phasen.map(p => { const FE = opt.ampelFest || {}, d = FE[p.art] !== undefined ? FE[p.art] : p.d * (AF[p.art] === undefined ? 1 : AF[p.art]);   /* ampelFest = feste Sekunden je Phasenart (Versuche) */ const o = { von: t0, bis: t0 + d, art: p.art, frei: new Set(p.frei) }; t0 += d; return o; }).filter(o => o.bis > o.von); k.umlauf = t0; for (const p of k.ph) for (const i of p.frei) (this.B[i].gruen || (this.B[i].gruen = [])).push(p); }
    this.istAus = new Set(N.ausfahrten); this.einf = N.einfahrten.slice();
    this.autos = []; this.nid = 0; this.S = this.leer(); this.warteschlange = 0;
  }
  Sim.prototype.leer = function () { return { schritte: 0, tempoSumme: 0, autoSchritte: 0, steht: 0, w45: 0, w120: 0, maxWarte: 0, zusammen: 0, auffahr: 0, notbremse: 0, loeser: 0, raus: 0, rein: 0, geparkt: 0, ausgeparkt: 0, neuplan: 0, spurwechsel: 0, durch: {}, warteKn: {} }; };

  /* ---------- Ampel */
  Sim.prototype.phase = function (k) { const t = (this.t + (k.versatz || 0)) % k.umlauf; for (const p of k.ph) if (t < p.bis) return p; return k.ph[k.ph.length - 1]; };
  Sim.prototype.hatGruen = function (b) { const k = this.KN[b.kn]; if (!k.ph) return true; return this.phase(k).frei.has(b.id); };

  /* ---------- Erzeugen */
  Sim.prototype.neuesAuto = function (ri, si, s, v, reise) {
    const c = { reise: reise || 0,  id: this.nid++, ri, si, bi: -1, s, v: v || 0, len: this.P.len, temper: 0.85 + this.rnd() * 0.3, plan: -1, ziel: -1, warte: 0, zahl45: false, zahl120: false, wechselT: 0, frei: false, neu: 0, fahrt: this.P.fahrtMin + this.rnd() * (this.P.fahrtMax - this.P.fahrtMin) };
    this.autos.push(c); this.planen(c); return c;
  };
  Sim.prototype.fuellen = function (jeKm) {            /* Studie R16: Stadt beim Start sofort füllen */
    const FM = this.N.massstab_m, lanes = []; let km = 0;
    for (const r of this.R) r.spuren.forEach((sp, si) => { if (!sp.tasche && r.len > 6) { lanes.push([r.id, si, r.len]); km += r.len * FM / 1000; } });
    const ziel = Math.round(km * jeKm); let versuche = 0; const belegt = {};
    while (this.autos.length < ziel && versuche++ < ziel * 30) {
      let x = this.rnd() * km * 1000 / FM, L = null; for (const l of lanes) { if (x < l[2]) { L = l; break; } x -= l[2]; } if (!L) continue;
      const s = 2 + this.rnd() * (L[2] - 4), key = L[0] + '_' + L[1], B = belegt[key] || (belegt[key] = []);
      if (B.some(q => Math.abs(q - s) < 3)) continue; B.push(s); this.neuesAuto(L[0], L[1], s, this.R[L[0]].tempo * 0.5);
    }
    return this.autos.length;
  };

  /* ---------- Planen: Abbiegung vor der nächsten Kreuzung festlegen (GTA 2: PlanTurnAtNextJunction) */
  Sim.prototype.planen = function (c, nurSpur) {
    const r = this.R[c.ri]; if (this.istAus.has(r.id)) { c.plan = -1; c.ziel = -1; return; }
    let kand = [];
    if (nurSpur) kand = this.aus[c.ri][c.si].slice();
    else for (let si = 0; si < r.spuren.length; si++) for (const bi of this.aus[c.ri][si]) kand.push(bi);
    if (!kand.length) { c.plan = -1; c.ziel = -1; return; }
    /* Gewicht: geradeaus öfter, größere Straße öfter, Wenden nur als letzter Ausweg */
    let sum = 0; const w = kand.map(bi => { const b = this.B[bi], z = this.R[b.zu[0]]; const g = (b.dreh === 'g' ? 3 : b.dreh === 'u' ? 0.05 : 1) * (1 + z.rang * 0.3); sum += g; return g; });
    let x = this.rnd() * sum, k = 0; while (k < kand.length - 1 && x > w[k]) { x -= w[k]; k++; }
    const b = this.B[kand[k]]; c.ziel = b.zu[0]; c.dreh = b.dreh; this.spurplan(c);
  };
  Sim.prototype.spurplan = function (c) {               /* welcher Bogen aus meiner Spur führt zum Ziel? */
    c.plan = -1; for (const bi of this.aus[c.ri][c.si]) if (this.B[bi].zu[0] === c.ziel) { c.plan = bi; break; }
  };
  Sim.prototype.wunschSpuren = function (c) { const r = this.R[c.ri], out = []; for (let si = 0; si < r.spuren.length; si++) if (this.aus[c.ri][si].some(bi => this.B[bi].zu[0] === c.ziel)) out.push(si); return out; };

  /* ---------- Abstand nach Formel (IDM) */
  Sim.prototype.idm = function (v, v0, gap, dv, a) {
    const p = this.P; a = a || p.a; const sStern = p.s0 + max(0, v * p.T + v * dv / (2 * sqrt(a * p.b)));
    return max(-p.bmax, a * (1 - Math.pow(v / max(v0, 0.1), 4) - (gap < 900 ? Math.pow(sStern / max(gap, 0.05), 2) : 0)));
  };

  /* ---------- Darf ich in die Kreuzung? (Vorfahrt steht in der Karte; Lücke prüfen; Kreuzung freihalten; Ungeduld) */
  Sim.prototype.platzDahinter = function (b, c) {
    const z = this.R[b.zu[0]], L = z.autos[b.zu[1]]; let hinten = L.length ? L[0].s - L[0].len / 2 : 1e9;
    for (const bi of this.ein[b.zu[0]][b.zu[1]]) hinten -= this.B[bi].autos.length * (c.len + this.P.s0);       /* wer schon unterwegs dorthin ist, braucht auch Platz */
    return hinten > c.len + this.P.s0 + 0.3 || (L.length && L[0].v > 1.2 && hinten > c.len * 0.6);
  };
  Sim.prototype.darf = function (c, b) {
    const p = this.P; c.grund = '';
    if (!this.hatGruen(b)) { c.grund = 'rot'; return false; }
    if (!this.platzDahinter(b, c)) { c.grund = 'kein platz'; return false; }
    const r = this.R[c.ri], rest = r.len - c.s;
    const ungeduld = c.warte > p.geduld2 ? 2 : c.warte > p.geduld1 ? 1 : 0;
    for (const kz of b.kreuzt) {
      const o = this.B[kz[0]], sMe = kz[1], sO = kz[2];
      if (o.res === this.nschritt) { c.grund = 'einer in der kreuzung'; return false; }                                       /* in diesem Schritt hat schon ein anderer die Einfahrt bekommen */
      for (const q of o.autos) if (q.s < sO + q.len * 0.5 + 0.6) { c.grund = 'einer in der kreuzung'; return false; }       /* niemand, der schon drin ist, steht mir im Weg */
      if (!b.weichtSet.has(o.id)) continue;
      if (!this.hatGruen(o)) continue;
      /* Autos mit Vorfahrt, die ihren Bogen erreichen, bevor ich den Schnittpunkt geräumt habe */
      const tRaum = zeit(rest + sMe + c.len, c.v, p.a, b.vmax) + 0.3, zo = this.R[o.von[0]], Lq = zo.autos[o.von[1]];
      for (let i = Lq.length - 1; i >= 0; i--) {
        const q = Lq[i], d = zo.len - q.s + sO; if (d > 45) break;
        if (q.plan !== o.id && q.plan !== -1) continue;
        if (q.v < 0.15 && q.warte > 1.5 && zo.len - q.s > 1.0) continue;                 /* steht weiter hinten in einer Schlange */
        /* steht selbst an der Linie und kommt nicht weg: Wer länger wartet, fährt zuerst (bei Gleichstand die kleinere Nummer) */
        if (q.v < 0.15 && !q.frei && (q.grund === 'kein platz' || c.warte > q.warte + 0.3 || (Math.abs(c.warte - q.warte) <= 0.3 && c.id < q.id))) continue;
        const tAn = zeit(d, q.v, p.a, zo.tempo), marge = ungeduld === 2 ? -0.5 : ungeduld === 1 ? 0.3 : 1.0;
        if (tAn < tRaum + marge) { c.grund = 'vorfahrt'; return false; }
      }
    }
    return true;
  };

  /* ---------- ein Schritt */
  Sim.prototype.schritt = function (dt) {
    const p = this.P, R = this.R, B = this.B; this.t += dt; this.nschritt = (this.nschritt || 0) + 1;
    for (const r of R) for (const L of r.autos) L.length = 0; for (const b of B) b.autos.length = 0;
    for (const c of this.autos) (c.bi >= 0 ? B[c.bi].autos : R[c.ri].autos[c.si]).push(c);
    const nachS = (a, b) => a.s - b.s; for (const r of R) for (const L of r.autos) if (L.length > 1) L.sort(nachS); for (const b of B) if (b.autos.length > 1) b.autos.sort(nachS);
    const S = this.S;
    /* 0. Prüfen (Stand nach dem letzten Schritt, Listen sind frisch sortiert): Zusammenstöße (zwei Autos gleichzeitig am selben Schnittpunkt) und Auffahren */
    for (const b of B) { if (!b.autos.length) continue;
      for (const kz of b.kreuzt) { if (kz[0] < b.id) continue; const o = B[kz[0]]; if (!o.autos.length) continue;
        for (const x of b.autos) if (Math.abs(x.s - kz[1]) < 0.55) for (const y of o.autos) if (Math.abs(y.s - kz[2]) < 0.55) { const key = x.id + '_' + y.id; if (!(this.zs || (this.zs = new Set())).has(key)) { this.zs.add(key); S.zusammen++; (this.zsOrt || (this.zsOrt = [])).push([b.kn, b.id, o.id]); } } }
      for (let i = 0; i < b.autos.length - 1; i++) if (b.autos[i + 1].s - b.autos[i].s < 0.9) S.auffahr++; }
    for (const r of R) for (const L of r.autos) for (let i = 0; i < L.length - 1; i++) if (L[i + 1].s - L[i].s < 0.9) S.auffahr++;
    /* 1. Spurwahl und Erlaubnis */
    for (const c of this.autos) {
      if (c.bi >= 0) continue; const r = R[c.ri], rest = r.len - c.s; c.wechselT -= dt;
      if (c.ziel >= 0) {
        if (c.plan < 0) {
          const ws = this.wunschSpuren(c);
          if (ws.length && c.wechselT <= 0) {
            const zs = ws.reduce((a, x) => Math.abs(x - c.si) < Math.abs(a - c.si) ? x : a, ws[0]), nsi = c.si + Math.sign(zs - c.si), sp = r.spuren[nsi];
            if (sp && c.s >= sp.s0 + 0.5) { const L = r.autos[nsi]; let frei = true; for (const q of L) if (Math.abs(q.s - c.s) < c.len + 0.8 + max(0, (q.s < c.s ? q.v - c.v : c.v - q.v)) * 1.2) { frei = false; break; }
              if (frei) { const A = r.autos[c.si]; A.splice(A.indexOf(c), 1); c.si = nsi; L.push(c); L.sort(nachS); c.wechselT = 1.5; S.spurwechsel++; this.spurplan(c); } }
          }
          /* Studie R8: klappt die Spur nicht, wird umgeplant auf das, was aus der eigenen Spur geht */
          if (c.plan < 0 && (rest < 3.5 || !ws.length)) { this.planen(c, true); S.neuplan++; }
        }
      }
      if (c.ziel >= 0 && c.plan >= 0 && c.wechselT <= 0 && r.spuren.length > 1 && rest > 4) {
        /* die kürzere Schlange nehmen, wenn die Nachbarspur auch zum Ziel führt (Studie R8: Spurwechsel nur mit Lücke) */
        c.wechselT = 0.8; const ws = this.wunschSpuren(c);
        for (const nsi of [c.si - 1, c.si + 1]) { const sp = r.spuren[nsi]; if (!sp || ws.indexOf(nsi) < 0 || c.s < sp.s0 + 0.5) continue;
          const A = r.autos[c.si], L = r.autos[nsi]; let vorMir = 0, vorDort = 0, frei = true; for (const q of A) if (q.s > c.s) vorMir++; for (const q of L) { if (q.s > c.s) vorDort++; if (Math.abs(q.s - c.s) < c.len + 0.8 + max(0, (q.s < c.s ? q.v - c.v : c.v - q.v)) * 1.2) frei = false; }
          if (frei && vorDort + 2 <= vorMir) { A.splice(A.indexOf(c), 1); c.si = nsi; L.push(c); L.sort(nachS); c.wechselT = 3; S.spurwechsel++; this.spurplan(c); break; } }
      }
      c.frei = false;
      if (c.plan >= 0) { const brems = c.v * c.v / (2 * p.b) + 2.5; if (rest < brems) { c.frei = this.darf(c, B[c.plan]); if (c.frei && rest < 2) B[c.plan].res = this.nschritt; } }
      /* Stau-Löser (Studie R7, Verkehr Regel 8): stehen alle, fährt einer – aber nie bei Rot und nie ohne Platz dahinter */
      if (!c.frei && c.plan >= 0 && rest < 1.2 && c.warte > p.loeser + (c.id % 7) && (c.grund === 'vorfahrt' || c.grund === 'einer in der kreuzung')) {
        const b = B[c.plan]; let leer = true; for (const kz of b.kreuzt) { const o = B[kz[0]]; for (const q of o.autos) if (q.v > 0.3 || q.s < kz[2] + 1.5) { leer = false; break; }
          if (leer && b.weichtSet.has(o.id) && this.hatGruen(o)) { const zo = R[o.von[0]], Lq = zo.autos[o.von[1]]; for (let i = Lq.length - 1; i >= 0; i--) { const q = Lq[i]; if (zo.len - q.s > 14) break; if (q.v > 0.3) { leer = false; break; } } }   /* nur wenn wirklich alle stehen */
          if (!leer) break; }
        if (leer && this.platzDahinter(b, c)) { c.frei = true; b.res = this.nschritt; if (!c.geloest) { c.geloest = true; S.loeser++; } }
      }
    }
    /* 2. Beschleunigung */
    for (const c of this.autos) {
      let v0, gap = 1e9, dv = 0;
      if (c.bi < 0) {
        const r = R[c.ri], L = r.autos[c.si], i = L.indexOf(c), rest = r.len - c.s; v0 = c.reise ? min(r.tempo, c.reise) * (0.9 + c.temper * 0.1) : r.tempo * c.temper;
        if (i < L.length - 1) { const q = L[i + 1]; gap = q.s - c.s - (q.len + c.len) / 2; dv = c.v - q.v; }
        else if (this.istAus.has(r.id)) { /* freie Ausfahrt */ }
        else if (c.plan >= 0 && c.frei) {
          const b = B[c.plan]; v0 = min(v0, sqrt(b.vmax * b.vmax + 2 * p.b * max(0, rest)));
          if (b.autos.length) { const q = b.autos[0]; gap = rest + q.s - (q.len + c.len) / 2; dv = c.v - q.v; }
          else { const Z = R[b.zu[0]].autos[b.zu[1]]; if (Z.length) { const q = Z[0]; gap = rest + b.len + q.s - (q.len + c.len) / 2; dv = c.v - q.v; } }
        } else { gap = rest - 0.25; dv = c.v; }                                   /* Haltelinie */
      } else {
        const b = B[c.bi], i = b.autos.indexOf(c), rest = b.len - c.s; v0 = b.vmax * min(1.05, c.temper + 0.05);
        if (i < b.autos.length - 1) { const q = b.autos[i + 1]; gap = q.s - c.s - (q.len + c.len) / 2; dv = c.v - q.v; }
        else { const Z = R[b.zu[0]].autos[b.zu[1]]; if (Z.length) { const q = Z[0]; gap = rest + q.s - (q.len + c.len) / 2; dv = c.v - q.v; } }
        /* in der Kreuzung: steht einer genau auf meinem Schnittpunkt, halte ich davor (letzte Sicherung, wird gezählt) */
        for (const kz of b.kreuzt) { const dMe = kz[1] - c.s; if (dMe < 0.2 || dMe > 4) continue;
          for (const q of B[kz[0]].autos) if (Math.abs(q.s - kz[2]) < 1.1 && (q.v < c.v || q.id < c.id)) { const g = dMe - c.len / 2 - 0.5; if (g < gap) { gap = g; dv = c.v; c.not = true; } } }
      }
      c.acc = this.idm(c.v, v0, gap, dv, c.a);
    }
    /* 3. Bewegen */
    const weg = [];
    for (const c of this.autos) {
      if (c.not) { c.not = false; if (c.acc < -1.2) S.notbremse++; }
      c.v = max(0, c.v + c.acc * dt); if (c.v < 0.02 && c.acc <= 0) c.v = 0; c.s += c.v * dt;
      if (c.bi < 0) {
        const r = R[c.ri];
        if (c.s >= r.len) {
          if (this.istAus.has(r.id)) { weg.push(c); S.raus++; continue; }
          if (c.plan >= 0 && c.frei) { const b = B[c.plan]; c.s -= r.len; c.bi = b.id; const k = b.kn; S.durch[k] = (S.durch[k] || 0) + 1; }
          else { c.s = r.len - 0.02; c.v = 0; }
        }
      } else {
        const b = B[c.bi];
        if (c.s >= b.len) { c.s -= b.len; c.ri = b.zu[0]; c.si = b.zu[1]; c.bi = -1; c.frei = false; c.geloest = false; this.planen(c); }
      }
      /* Fahrt zu Ende: einparken (nur mitten auf einer Strecke ohne Schnellstraße, nicht in der Schlange vor der Kreuzung) */
      if (!this.blase) c.fahrt -= c.v * dt;
      if (c.fahrt <= 0 && c.bi < 0 && c.v > 0.5) { const r = R[c.ri]; if (r.kl !== 'schnell' && c.s > 4 && r.len - c.s > 8 && !r.spuren[c.si].tasche) { weg.push(c); S.geparkt++; continue; } }
      /* Zählen */
      S.autoSchritte++; S.tempoSumme += c.v;
      if (c.v < p.steh) { c.warte += dt; S.steht++; if (c.bi < 0) { const k = R[c.ri].zu; S.warteKn[k] = (S.warteKn[k] || 0) + dt; }
        if (c.warte > 45 && !c.zahl45) { c.zahl45 = true; S.w45++; } if (c.warte > 120 && !c.zahl120) { c.zahl120 = true; S.w120++; } if (c.warte > S.maxWarte) S.maxWarte = c.warte;
      } else if (c.v > 0.5) { c.warte = 0; c.zahl45 = c.zahl120 = false; }
    }
    /* Ausfahrt am Kartenrand (Verkehr Regel 16): raus, dafür kommt an einer Einfahrt jemand herein */
    if (weg.length) { const set = new Set(weg); this.autos = this.autos.filter(c => !set.has(c)); this.warteschlange += weg.length; }
    if (this.blase) this.warteschlange = 0;                             /* mit Blase regelt die Belegung, wer neu kommt */
    for (let n = 0; n < 6 && this.warteschlange > 0; n++) {
      if (this.rnd() < p.randAnteil) {                                   /* am Kartenrand herein, wenn die Einfahrt frei ist */
        const ri = this.einf[Math.floor(this.rnd() * this.einf.length)], r = R[ri], si = Math.floor(this.rnd() * r.spuren.filter(s => !s.tasche).length), L = r.autos[si];
        if (!L.length || (L[0].s > 12 && L[0].v > 0.5)) { const c = this.neuesAuto(ri, si, 0.5, r.tempo * 0.8); L.unshift(c); this.warteschlange--; S.rein++; }
      } else {                                                           /* irgendwo parkt eins aus: nur in eine Lücke, nicht vor ein fahrendes Auto, nicht in eine stehende Schlange */
        const ri = Math.floor(this.rnd() * R.length), r = R[ri]; if (r.kl === 'schnell' || r.len < 16) continue;
        const si = 0, L = r.autos[si], s = 5 + this.rnd() * (r.len - 14); let ok = true;
        for (const q of L) { const d = q.s - s; if (Math.abs(d) < 4 || (d < 0 && d > -(4 + q.v * 2.5)) || (d > 0 && d < 12 && q.v < 0.3)) { ok = false; break; } }
        if (ok) { const c = this.neuesAuto(ri, si, s, 0); L.push(c); L.sort(nachS); this.warteschlange--; S.ausgeparkt++; }
      }
    }
    S.schritte++;
  };

  /* Lage eines Autos in der Welt (für Bild und nahe Stufe) */
  Sim.prototype.lage = function (c) {
    if (c.bi >= 0) { const b = this.B[c.bi], q = bei(b.p, b.c, c.s); return { x: q[0], y: q[1], a: Math.atan2(q[3], q[2]) }; }
    const r = this.R[c.ri], q = bei(r.p, r.c, c.s * r.k), o = r.spuren[c.si].off; return { x: q[0] - q[3] * o, y: q[1] + q[2] * o, a: Math.atan2(q[3], q[2]) };
  };
  Sim.prototype.bericht = function () {
    const S = this.S, FM = this.N.massstab_m, min_ = S.schritte ? this.t / 60 : 1;
    const top = Object.entries(S.warteKn).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, w]) => ({ knoten: +k, x: Math.round(this.KN[k].x), y: Math.round(this.KN[k].y), regel: this.KN[k].regel, wartesekunden: Math.round(w), durch: S.durch[k] || 0 }));
    return { autos: this.autos.length, minuten: +(this.t / 60).toFixed(1), tempo_kmh: +(S.tempoSumme / max(1, S.autoSchritte) * FM * 3.6).toFixed(1), steht_anteil: +(S.steht / max(1, S.autoSchritte) * 100).toFixed(1),
      wartet_ueber_45s: S.w45, wartet_ueber_120s: S.w120, laengste_wartezeit_s: Math.round(S.maxWarte), zusammenstoesse: S.zusammen, auffahren: S.auffahr, notbremsungen: S.notbremse, stauloeser: S.loeser,
      umgeplant: S.neuplan, spurwechsel: S.spurwechsel, hinaus: S.raus, herein: S.rein, eingeparkt: S.geparkt, ausgeparkt: S.ausgeparkt, wartet_draussen: this.warteschlange, schlimmste_knoten: top };
  };


  /* ================= Belegung um den Spieler („Blase“) =================
     Studie GTA 3 (5.2, R3–R5, R16): Es wird nie die ganze Stadt gerechnet. Um den Spieler sind so viele Autos, wie Zone, Uhrzeit und
     Straßendichte erlauben; sie entstehen knapp außerhalb des Blicks und verschwinden, wenn sie weit weg oder ungesehen liegengeblieben sind –
     nie an der roten Ampel. Tabellen: tools/belegung.py → belegung.json (Eckwerte aus San Andreas). */
  function Blase(sim, beleg, opt) {
    opt = opt || {}; this.sim = sim; sim.blase = this; this.B = beleg; this.FM = sim.N.massstab_m; this.sicht = opt.sicht || 24; this.faktor = opt.faktor || 1;
    this.F = opt.fahrzeuge || null;                                    /* Fahrzeugkatalog (daten/fahrzeuge.json): Klassen, Häufigkeit, Maße */
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.stunde = opt.stunde === undefined ? 12 : opt.stunde; this.wochenende = !!opt.wochenende; this.takt = 0;
    this.Z = { erzeugt: 0, weit: 0, liegengeblieben: 0, rand: 0, inSichtErzeugt: 0, inSichtEntfernt: 0, beiRotEntfernt: 0, zielSumme: 0, istSumme: 0, proben: 0, naheErzeugt: 1e9 };
    /* Stützpunkte aller Richtungen in einem Gitter: für Straßendichte und für die Suche nach Erzeugungsstellen */
    this.G = new Map(); const GS = this.GS = 16;
    for (const r of sim.R) { const n = r.spuren.filter(s => !s.tasche).length; for (let s = 1; s < r.len - 1; s += 2) { const q = bei(r.p, r.c, s * r.k), k = (q[0] / GS | 0) + ',' + (q[1] / GS | 0); let L = this.G.get(k); if (!L) this.G.set(k, L = []); L.push({ x: q[0], y: q[1], ri: r.id, s, w: n * 2 * this.FM }); } }
    const sd = sim.N.knoten.filter(k => k.regel).map(k => this.strassendichte(k.x, k.y)).sort((a, b) => a - b); this.sdRef = sd[sd.length >> 1] || 1;
  }
  Blase.prototype.um = function (x, y, rad, f) { const GS = this.GS, a = Math.floor((x - rad) / GS), b = Math.floor((x + rad) / GS), c = Math.floor((y - rad) / GS), d = Math.floor((y + rad) / GS); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const L = this.G.get(i + ',' + j); if (L) for (const q of L) f(q, hyp(q.x - x, q.y - y)); } };
  /* Studie Abschnitt 4: Straßendichte = Summe (Spuren × Länge) im Umkreis von 80 m ÷ 2.500 */
  Blase.prototype.strassendichte = function (x, y) { const R = this.B.regeln, rad = R.strassendichte_umkreis_m / this.FM; let sum = 0; this.um(x, y, rad, (q, d) => { if (d <= rad) sum += q.w; }); return sum / R.strassendichte_teiler; };
  Blase.prototype.zone = function (x, y) { const ra = this.B.raster, i = min(ra.w - 1, max(0, x / ra.schritt | 0)), j = min(ra.h - 1, max(0, y / ra.schritt | 0)); return this.B.zonen[ra.z[j][i]] || { gang: 'wohnen', schicht: 'einfach' }; };
  /* Studie R5: erlaubte Menge = Dichte der Zone (Uhrzeit, Wochentag) × Straßendichte (hier im Verhältnis zur mittleren Straßendichte der Stadt) */
  /* Studie R5: erlaubte Menge = Autos der Gegend im Zeitfenster (San Andreas, popcycle.dat; Werktag/Wochenende) × Straßendichte im Verhältnis zur Stadt */
  Blase.prototype.fenster = function () { return (this.stunde / this.B.fenster_stunden | 0) % 12; };
  Blase.prototype.tabelle = function (x, y) { const z = this.zone(x, y), g = this.B.gaenge[z.gang] || this.B.gaenge['Wohnen normal']; return { z, t: g[this.wochenende ? 'wochenende' : 'werktag'] }; };
  Blase.prototype.ziel = function () { const { t } = this.tabelle(this.x, this.y); return Math.round(t.autos[this.fenster()] * min(1.5, this.strassendichte(this.x, this.y) / this.sdRef) * this.faktor); };
  /* Fahrzeug wählen wie San Andreas: Leute-Gruppen der Gegend im Zeitfenster → ihre Wagenklassen (cargrp.dat); dazu ein fester Anteil „besonders“ (GTA 3).
     Dann das Modell aus dem Katalog nach Häufigkeit, Zone und Tageszeit. „arbeiter“ in San Andreas umfasst auch Laster und Busse: daher arbeiter + gross. */
  Blase.prototype.fahrzeug = function (x, y) {
    const F = this.F, { z, t } = this.tabelle(x, y), K = Object.assign({}, t.klassen[this.fenster()]), h = this.stunde, rnd = this.sim.rnd;
    const zeit = h >= 20 || h < 6 ? 'nacht' : h < 8 ? 'frueh' : 'tag'; const bes = this.B.besonders_anteil || 0;
    for (const k in K) K[k] *= 1 - bes; K.besonders = (K.besonders || 0) + bes;
    /* Fraktionen zuerst (GTA 3: Anteile je Bande und Polizei je Zone; San Andreas: Spalten Bande und Polizei je Zeitfenster) */
    const FR = this.B.fraktionen, fe = this.fenster(); let frak = '';
    if (FR) { const pc = FR.crew[z.rolle] ? FR.crew[z.rolle] * (t.bande[fe] / 100) : 0, pp = FR.polizei * (t.polizei[fe] / 100), u0 = rnd();
      if (z.crew && u0 < pc) frak = z.crew; else if (u0 < pc + pp) frak = 'Polizei'; }
    let u = rnd(), kl = 'normal'; for (const k in K) { if (u < K[k]) { kl = k; break; } u -= K[k]; }
    const passt = f => f.haeufigkeit > 0 && f.id !== 'linienbus' && (!f.zonen.length || f.zonen.indexOf(z.art) >= 0) && (!f.zeit || f.zeit === zeit || (f.zeit === 'tag' && zeit === 'frueh'));
    let kand = frak ? F.fahrzeuge.filter(f => f.fraktion === frak && passt(f)) : F.fahrzeuge.filter(f => !f.fraktion && (f.klasse === kl || (kl === 'arbeiter' && f.klasse === 'gross')) && passt(f));
    if (!kand.length && frak) { frak = ''; kand = F.fahrzeuge.filter(f => !f.fraktion && f.klasse === kl && passt(f)); }
    if (!kand.length) kand = F.fahrzeuge.filter(f => f.klasse === 'normal' && passt(f));
    let fs = 0; for (const f of kand) fs += f.haeufigkeit; let v = rnd() * fs, f = kand[0]; for (const q of kand) { if (v < q.haeufigkeit) { f = q; break; } v -= q.haeufigkeit; }
    const rv = this.B.reise_kmh[f.klasse] || this.B.reise_kmh.normal;
    return { name: f.klasse, fraktion: frak, typ: f.id, len: f.laenge_m / this.FM, a: f.masse_kg > 3000 ? 0.3 : f.masse_kg > 1800 ? 0.4 : 0.5, reise: min(f.vmax_kmh, rv[0] + rnd() * (rv[1] - rv[0])) / 3.6 / this.FM };
  };
  Blase.prototype.klasse = function (x, y) { return this.fahrzeug(x, y); };
  Blase.prototype.setze = function (x, y, vx, vy) { this.x = x; this.y = y; this.vx = vx || 0; this.vy = vy || 0; };
  Blase.prototype.fuellen = function () { for (let i = 0; i < 50; i++) this.erzeugen(true); };                   /* Studie R16: beim Start 50 Versuche auf einen Schlag, auch im Bild */
  Blase.prototype.erzeugen = function (ueberall) {
    const sim = this.sim, R = this.B.regeln, frei = R.erzeugen_frei_m / this.FM, innen = ueberall ? 4 : this.sicht + 3, aussen = this.sicht + 14, tempo = hyp(this.vx, this.vy), kand = [];
    this.um(this.x, this.y, aussen, (q, d) => { if (d < innen || d > aussen) return;
      /* Studie 5.2: schnell im Auto fast nur weit vorn in schmalem Winkel */
      if (tempo > 2.5 && !ueberall) { const c = ((q.x - this.x) * this.vx + (q.y - this.y) * this.vy) / (d * tempo); if (c < 0.6 && sim.rnd() < 0.85) return; }
      kand.push(q); });
    for (let n = 0; n < 6 && kand.length; n++) {
      const q = kand[sim.rnd() * kand.length | 0], r = sim.R[q.ri]; if (r.len - q.s < 7 || q.s < 2) continue;                       /* nicht in die Schlange vor der Kreuzung („hier nicht erzeugen“, Vice City) */
      const si = sim.rnd() * r.spuren.filter(s => !s.tasche).length | 0, L = r.autos[si]; let ok = true;
      for (const o of L) { const d = o.s - q.s; if (Math.abs(d) < frei + 1.5 || (d < 0 && d > -(4 + o.v * 2.5)) || (d > 0 && d < 10 && o.v < 0.3)) { ok = false; break; } }
      if (!ok) continue; const kl = this.klasse(q.x, q.y), c = sim.neuesAuto(q.ri, si, q.s, ueberall ? 0 : min(r.tempo, kl.reise) * 0.8, kl.reise); c.klasse = kl.name; c.fraktion = kl.fraktion || ''; if (kl.fraktion) (this.Z.fraktion || (this.Z.fraktion = {}))[kl.fraktion] = ((this.Z.fraktion || {})[kl.fraktion] || 0) + 1; if (kl.typ) { c.typ = kl.typ; c.len = kl.len; c.a = kl.a; } (this.Z.typen || (this.Z.typen = {}))[kl.typ || kl.name] = ((this.Z.typen || {})[kl.typ || kl.name] || 0) + 1; if (c.plan < 0 && c.ziel < 0 && !sim.istAus.has(r.id)) { sim.autos.pop(); continue; }   /* Weiterfahrt muss es geben */
      L.push(c); L.sort((a, b) => a.s - b.s); this.Z.erzeugt++; const d = hyp(q.x - this.x, q.y - this.y); if (!ueberall) { if (d < this.sicht) this.Z.inSichtErzeugt++; if (d < this.Z.naheErzeugt) this.Z.naheErzeugt = d; } return true;
    }
    return false;
  };
  Blase.prototype.schritt = function (dt) {
    const sim = this.sim, R = this.B.regeln, Z = this.Z; this.takt -= dt; if (this.takt > 0) return; this.takt = 0.5;
    const weit = this.sicht + R.entfernen_unsichtbar_m / this.FM, ganzWeit = this.sicht + R.entfernen_sichtbar_m / this.FM, steh = this.sicht + 2, weg = new Set(); let drin = 0;
    for (const c of sim.autos) { const q = sim.lage(c), d = hyp(q.x - this.x, q.y - this.y); c.dist = d;
      const rot = c.grund === 'rot' || (c.bi < 0 && c.v < 0.05 && sim.KN[sim.R[c.ri].zu].ph && c.warte < 60);        /* steht an einer Ampel oder in der Schlange davor */
      if (d > ganzWeit) { weg.add(c); Z.weit++; }
      else if (d > weit && !rot) { weg.add(c); Z.weit++; }                                                                   /* außer Sicht und weit: weg – aber nie an der roten Ampel */
      else if (d > steh && c.warte > R.stehend_nach_s && !rot && c.bi < 0) { weg.add(c); Z.liegengeblieben++; }             /* steht ungesehen: weg nach 5 s */
      else drin++; }
    if (weg.size) { for (const c of weg) if (c.dist < this.sicht) Z.inSichtEntfernt++; sim.autos = sim.autos.filter(c => !weg.has(c)); }
    const ziel = this.ziel(); Z.zielSumme += ziel; Z.istSumme += drin; Z.proben++;
    for (let n = 0; n < 2 && drin < ziel; n++) if (this.erzeugen(false)) drin++;
  };

  const api = { Sim, Blase, P, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Verkehr2 = api;
})(typeof window !== 'undefined' ? window : globalThis);
