// THE BLOCK – Autos klauen für Karte 3 (Spur B, Paket B6; Ausbau-Lauf B 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md;
// Prüfung test/k3-autoklau.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen' (dazu ein Helfer vor_system() für Stufe 'stadt': die Hindernisse im Verkehr), eigener Zufallsstrang 'autoklau'.
// Zu Fuß an einem geparkten Auto (Bordsteinplatz, belegt 'fest') aufbrechen und kurzschließen, oder an einem stehenden Wagen des Zufallsverkehrs den Fahrer herausziehen.
// Die Tat ist ein Ereignis (Klasse 'verbrechen'): Zeugen nehmen es wahr (NPC I), eine Einheit, die es sieht, meldet sofort (Polizei I). Der herausgezogene Fahrer geht die Polizei rufen.
// Besitzer zeigen an; ab dann ist der Wagen gesucht (Sachfahndung): erkennt eine Einheit den Spieler darin, beginnt eine Fahndung mit dem Auto in der Beschreibung.
// Unverändert: verkehr.js, fuss.js, npc.js (die neuen Arten trägt eintragen() vor dem Bau in die Tabelle ARTEN ein), polizei.js, polizei2.js, fahren.js, Motor.
// Abhängigkeiten als Übergabe (F68): Verkehr V, Läufer F, NPC I N, Polizei I P (ohne: keine Sachfahndung), Sicht, Auto des Spielers (spieler_auto, einsteigen, lage), frei() (gesperrt?).
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W39–W44 in docs/plan/wahlen-b.md). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    griff_m: 1.5, bleib_m: 2.5,                  // Reichweite zum Umriss des Wagens; während des Vorgangs bis 2,5 m, sonst abgebrochen (W39)
    aufbruch_s: 3, raus_s: 1.5,                  // echte Sekunden: aufbrechen und kurzschließen; Fahrer herausziehen (W39, W40)
    v_max: 1.0, laenge_max: 6.0, klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter'],   // klaubar im Verkehr (W40)
    park_L: 4.3, park_B: 1.7,                    // geparkter Wagen, wie ihn der Motor zeichnet
    frei_m: 3,                                   // der Platz bleibt gesperrt, bis der Wagen so weit weg ist
    fahrer_m: 8,                                 // Fahrer erscheint am nächsten Gehweg bis so weit (Annahme A3: 96,6 % der Spurpunkte)
    alarm: 0.15, alarm_s: 30,                    // Anteil mit Alarmanlage (je Platz und Tag), Dauer des Tons (StVZO § 38b / ECE-R 97)
    anzeige_min: [30, 240],                      // Besitzer eines geparkten Autos zeigt nach so vielen Spielminuten an (W41)
    erkennen_m: 40, nacht: 0.6, sicht_takt: 15, luecke_s: 60,   // Sachfahndung wie Polizei I; je Wagen höchstens einmal je 60 echte s (W42)
    weg_m: 250, max_wagen: 4,                    // stehengelassene Wagen (W43)
    hind_r: 0.7, hind_abstand: 1.5, halt_vor_m: 0.6, halt_r: 0.3,   // Hindernisse im Verkehr: Kreise auf der Achse; beim Herausziehen ein Punkt vor der Nase
    farben: 10, sp_runden: 30
  };
  // neue Ereignisarten (wie NPC I: Hörweite, Sichtweite, Schwere, Klasse) – eintragen() in die Tabelle ARTEN von npc.js, bevor NPC I und Polizei I verbunden werden
  const ARTEN = {
    auto_aufbruch: { hoeren: 8, sehen: 25, schwere: 1, klasse: 'verbrechen' },
    auto_alarm: { hoeren: 40, sehen: 25, schwere: 1, klasse: 'verbrechen' },
    auto_raub: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' }
  };
  // Punkte je Tat bei Polizei I (wie raub_passant 2, sonst 1)
  const SCHWERE = { auto_aufbruch: 1, auto_alarm: 1, auto_raub: 2, auto_gesucht: 1 };
  const MARKE = 'klau';
  function eintragen(tab) { for (const k of Object.keys(ARTEN)) if (!tab[k]) tab[k] = Object.assign({}, ARTEN[k]); return tab; }
  const breite = l => (l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75);   // wie der Motor und verkehr.js breite()
  // Abstand eines Punkts zum Umriss eines gedrehten Rechtecks (0 innen)
  function abstandR(px, py, x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w), lx = (px - x) * c + (py - y) * s, ly = -(px - x) * s + (py - y) * c; return Math.hypot(Math.max(0, Math.abs(lx) - L / 2), Math.max(0, Math.abs(ly) - B / 2)); }
  const ZG = 20;

  class Autoklau {
    constructor(o) {
      if (!o || !o.verkehr || !o.fuss) throw new Error('Autoklau braucht den Verkehr (o.verkehr) und die Läufer (o.fuss)');
      this.o = o; this.V = o.verkehr; this.F = o.fuss; this.N = o.npc || null; this.P = o.polizei || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.wuerfel = o.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel); if (!this.wuerfel) throw new Error('Autoklau braucht wuerfel aus fundament.js (o.wuerfel)');
      this.sichtbar = o.sichtbar || (() => false); this.spieler_auto = o.spieler_auto || (() => null); this.einsteigen = o.einsteigen || (() => {});
      this.lage = o.lage || (w => w); this.frei = o.frei || (() => null); this.farben = o.farben ?? this.R.farben;
      this.welt = null; this.runde = 0; this.n = 0; this.fern_nr = 0; this.vorgang = null; this.wagen = [];
      this.z = { versuche: 0, abgelehnt: 0, aufbrueche: 0, raube: 0, abgebrochen: 0, geklaut: 0, alarme: 0, anzeigen: 0, erkannt: 0, fortgenommen: 0, fahrer_fern: 0 };
      // Polizei I: Punkte je Tat an dieser Instanz (die Tabelle von polizei.js bleibt, wie sie ist)
      if (this.P) this.P.R = Object.assign({}, this.P.R, { schwere: Object.assign({}, this.P.R.schwere, SCHWERE) });
      // Bordsteinplätze im Gitter
      this.pg = new Map(); for (const p of this.V.N.parken || []) { const k = Math.floor(p.x / ZG) * 100003 + Math.floor(p.y / ZG); (this.pg.get(k) || this.pg.set(k, []).get(k)).push(p); }
      // Gehweg-Kanten im Gitter (für den Fahrer)
      this.gg = new Map(); const P = this.F.P, K = this.F.K;
      for (let i = 0; i < K.length; i++) { const e = K[i]; if (e[2] !== 'gehweg') continue; const a = P[e[0]], b = P[e[1]];
        for (let gx = Math.floor(Math.min(a[0], b[0]) / ZG); gx <= Math.floor(Math.max(a[0], b[0]) / ZG); gx++) for (let gy = Math.floor(Math.min(a[1], b[1]) / ZG); gy <= Math.floor(Math.max(a[1], b[1]) / ZG); gy++) { const k = gx * 100003 + gy; (this.gg.get(k) || this.gg.set(k, []).get(k)).push(i); } }
    }
    verbinde(welt) {
      this.welt = welt;
      welt.ereignisse.hoere(e => this.ereignis(e), ['polizei_meldung']);
    }
    // der Helfer für Stufe 'stadt' (Hindernisse vor dem Verkehr): anmelden mit W.melde_an('autoklau_vor', 'stadt', AK.vor_system())
    vor_system() { return { schritt: () => this.vor() }; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    melde(art, x, y, reichweite, dauer_s, daten) { return this.welt.ereignisse.melde(art, { x, y, reichweite, dauer: dauer_s * this.welt.uhr.tempo, von: 'autoklau', daten }); }
    alarm(p, tag) { return this.wuerfel('alarm', p.id, tag) < this.R.alarm; }
    klaubar(a) { return !a.typ && !a.einsatz && this.R.klassen.includes(a.klasse) && a.l <= this.R.laenge_max; }
    nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    nahePlaetze(x, y) { const r = [], g0 = Math.floor(x / ZG), h0 = Math.floor(y / ZG); for (let gx = g0 - 1; gx <= g0 + 1; gx++) for (let gy = h0 - 1; gy <= h0 + 1; gy++) for (const p of this.pg.get(gx * 100003 + gy) || []) r.push(p); return r; }

    // ---------- Taste: klauen ----------
    versuche() {
      const R = this.R, V = this.V, sp = this.welt.spieler; this.z.versuche++;
      if (this.spieler_auto()) return this.nein('im_auto');
      const g = this.frei(); if (g) return this.nein(g);
      if (this.vorgang) return this.nein('laeuft');
      let best = null;
      for (const a of V.autos) { const k = V.koerper(a); if (Math.abs(k.x - sp.x) > 12 || Math.abs(k.y - sp.y) > 12) continue;
        const d = abstandR(sp.x, sp.y, k.x, k.y, k.a, a.l, breite(a.l)); if (d <= R.griff_m && (!best || d < best.d)) best = { art: 'verkehr', a, d, k }; }
      for (const p of this.nahePlaetze(sp.x, sp.y)) { if (V.belegt.get(p.id) !== 'fest') continue;
        const d = abstandR(sp.x, sp.y, p.x, p.y, p.a, R.park_L, R.park_B); if (d <= R.griff_m && (!best || d < best.d)) best = { art: 'park', p, d }; }
      if (!best) return this.nein('nichts');
      const t = this.jetzt(), r = this.runde;
      if (best.art === 'verkehr') {
        const a = best.a; if (!this.klaubar(a)) return this.nein('nicht_klaubar'); if (Math.abs(a.v) > R.v_max) return this.nein('zu_schnell');
        const k = best.k, fahrer = this.fahrer(k.x, k.y);
        const nr = this.melde('auto_raub', k.x, k.y, ARTEN.auto_raub.hoeren, 60, { opfer: fahrer.nr, wagen: a.nr });
        if (fahrer.m && this.N) this.N.starte(fahrer.m, 'melden', 2, [k.x, k.y], 0);
        this.melde('zeuge_will_melden', fahrer.x, fahrer.y, 0, 60, { ereignis: nr, art: 'auto_raub', nr: fahrer.nr, beschreibung: true });
        this.vorgang = { art: 'verkehr', a, t0: r, bis: r + Math.round(R.raus_s * R.sp_runden), taten: [nr] }; this.z.raube++;
        return { ok: true, art: 'verkehr', dauer_s: R.raus_s };
      }
      const p = best.p, taten = [this.melde('auto_aufbruch', p.x, p.y, ARTEN.auto_aufbruch.hoeren, 10, { platz: p.id })];
      if (this.alarm(p, this.welt.uhr.tag)) { taten.push(this.melde('auto_alarm', p.x, p.y, ARTEN.auto_alarm.hoeren, R.alarm_s, { platz: p.id })); this.z.alarme++; }
      this.vorgang = { art: 'park', p, t0: r, bis: r + Math.round(R.aufbruch_s * R.sp_runden), taten }; this.z.aufbrueche++;
      return { ok: true, art: 'park', dauer_s: R.aufbruch_s, alarm: taten.length > 1 };
    }
    // der Fahrer als Läufer am nächsten Gehweg (bis fahrer_m), sonst nur als Anruf aus der Ferne
    fahrer(x, y) {
      const P = this.F.P, K = this.F.K; let bi = -1, bu = 0, bd = Infinity, bx = x, by = y; const g0 = Math.floor(x / ZG), h0 = Math.floor(y / ZG);
      for (let gx = g0 - 1; gx <= g0 + 1; gx++) for (let gy = h0 - 1; gy <= h0 + 1; gy++) for (const i of this.gg.get(gx * 100003 + gy) || []) {
        const e = K[i], a = P[e[0]], b = P[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; let u = L2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u));
        const qx = a[0] + u * dx, qy = a[1] + u * dy, d = Math.hypot(x - qx, y - qy); if (d < bd || (d === bd && i < bi)) { bd = d; bi = i; bu = u * e[3]; bx = qx; by = qy; } }
      if (bi < 0 || bd > this.R.fahrer_m) { this.z.fahrer_fern++; return { m: null, nr: -(1000000 + (++this.fern_nr)), x, y }; }
      const m = this.F.neu(bi, bu, true); const q = this.F.lage(m); return { m, nr: m.nr, x: q.x, y: q.y };
    }
    abbrechen() { this.vorgang = null; this.z.abgebrochen++; }
    fertig(G) {
      const V = this.V, R = this.R, t = this.jetzt(); let w;
      if (G.art === 'park') { const p = G.p; V.belegt.set(p.id, MARKE);
        w = { id: 'G' + (++this.n), x: p.x, y: p.y, a: p.a, v: 0, l: R.park_L, b: R.park_B, farbe: (p.richtung * 7 + Math.round(p.s)) % this.farben, herkunft: 'park', platz: p.id,
          t, taten: G.taten, merkmal: null, gesucht: false, anzeige_t: t + 60 * (R.anzeige_min[0] + this.zufall.zahl() * (R.anzeige_min[1] - R.anzeige_min[0])), erkannt: -Infinity, nr: null }; }
      else { const a = G.a, k = V.koerper(a); V.entferne(a, 'geklaut');
        w = { id: 'G' + (++this.n), x: k.x, y: k.y, a: k.a, v: 0, l: a.l, b: breite(a.l), farbe: a.nr % this.farben, herkunft: 'verkehr', platz: null, modell: a.modell || null,
          t, taten: G.taten, merkmal: null, gesucht: false, anzeige_t: null, erkannt: -Infinity, nr: a.nr }; }
      this.wagen.push(w); this.vorgang = null; this.z.geklaut++; this.einsteigen(w);
      this.melde('auto_geklaut', w.x, w.y, 0, 10, { wagen: w.id, herkunft: w.herkunft });
      return w;
    }
    // ---------- Ereignisse: Meldung einer eigenen Tat → der Wagen ist gesucht ----------
    ereignis(e) { const d = e.daten || {}; if (e.art !== 'polizei_meldung') return; for (const w of this.wagen) if (w.taten.includes(d.tat)) w.gesucht = true; }

    // ---------- Stufe 'stadt': Hindernisse im Verkehr ----------
    vor() {
      const V = this.V, R = this.R, mein = [], drin = this.spieler_auto();
      for (const w of this.wagen) { if (w === drin) continue; const c = Math.cos(w.a), s = Math.sin(w.a), L = w.l - 2 * R.hind_r, n = Math.max(1, Math.ceil(L / R.hind_abstand) + 1);
        for (let i = 0; i < n; i++) { const tt = n === 1 ? 0 : -L / 2 + L * i / (n - 1); mein.push({ x: w.x + c * tt, y: w.y + s * tt, r: R.hind_r, ak: 1 }); } }
      const G = this.vorgang; if (G && G.art === 'verkehr' && V.autos.includes(G.a)) { const k = V.koerper(G.a), c = Math.cos(k.a), s = Math.sin(k.a), vor = G.a.l / 2 + R.halt_vor_m; mein.push({ x: k.x + c * vor, y: k.y + s * vor, r: R.halt_r, ak: 1 }); }
      const alt = V.hindernisse; if (!mein.length && !(alt && alt.some(h => h.ak))) return;
      V.hindernisse = (alt || []).filter(h => !h.ak).concat(mein);
    }

    // ---------- Stufe 'folgen' ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const R = this.R, V = this.V, sp = welt.spieler, t = welt.uhr.t, drin = this.spieler_auto();
      // Vorgang: abbrechen, wenn der Spieler weggeht, einsteigt oder der Wagen fort ist; fertig nach der Dauer
      const G = this.vorgang;
      if (G) {
        let d = Infinity; if (G.art === 'park') d = abstandR(sp.x, sp.y, G.p.x, G.p.y, G.p.a, R.park_L, R.park_B);
        else if (V.autos.includes(G.a)) { const k = V.koerper(G.a); d = abstandR(sp.x, sp.y, k.x, k.y, k.a, G.a.l, breite(G.a.l)); }
        if (d > R.bleib_m || drin || (G.art === 'park' && V.belegt.get(G.p.id) !== 'fest')) this.abbrechen();
        else if (this.runde - G.t0 >= G.bis - G.t0) this.fertig(G);
      }
      const jetzt_drin = this.spieler_auto();
      for (const w of this.wagen) {
        if (w === jetzt_drin) { const q = this.lage(w); if (q !== w) { w.x = q.x; w.y = q.y; w.a = q.a; w.v = q.v; }
          if (w.merkmal === null) { w.merkmal = this.P ? this.P.merkmale().auto : w.id;
            // der Zeuge sah ihn einsteigen: die noch nicht gemeldete Tat kennt das Auto
            if (this.P) for (const k of w.taten) { const T = this.P.taten.get(k); if (T && !T.gemeldet) T.merkmale = Object.assign({}, T.merkmale, { auto: w.merkmal }); } } }
        if (w.platz && Math.hypot(w.x - this.platzLage(w.platz).x, w.y - this.platzLage(w.platz).y) > R.frei_m) { if (V.belegt.get(w.platz) === MARKE) V.belegt.delete(w.platz); w.platz = null; }
        if (w.anzeige_t !== null && t >= w.anzeige_t) { w.anzeige_t = null; w.gesucht = true; this.z.anzeigen++; this.melde('auto_angezeigt', w.x, w.y, 0, 10, { wagen: w.id }); }
      }
      if (this.P && this.runde % R.sicht_takt === 0) this.sachfahndung(jetzt_drin);
      this.aufraeumen(jetzt_drin);
    }
    platzLage(id) { if (!this.pl) { this.pl = new Map(); for (const p of this.V.N.parken || []) this.pl.set(p.id, p); } return this.pl.get(id); }
    // ---------- Sachfahndung: eine Einheit erkennt den Spieler in einem gesuchten Wagen ----------
    sachfahndung(w) {
      const P = this.P, R = this.R; if (!w || !this.wagen.includes(w) || !w.gesucht || w.merkmal === null || this.frei()) return;
      const mk = P.merkmale(); if (mk.auto !== w.merkmal) return;
      const Fa = P.fahndung; if (Fa.stufe && Fa.beschreibung && Fa.beschreibung.auto === w.merkmal) return;
      if (this.runde - w.erkannt < R.luecke_s * R.sp_runden) return;
      const sp = this.welt.spieler, s = this.welt.uhr.stunde, weite = R.erkennen_m * ((s >= P.R.nacht_von || s < P.R.nacht_bis) ? R.nacht : 1);
      for (const u of P.einheiten) { const q = P.lage(u); if (!q || u.zustand === 'anfahrt' || u.zustand === 'aus') continue;
        if (Math.hypot(q.x - sp.x, q.y - sp.y) > weite || !P.frei(q.x, q.y, sp.x, sp.y)) continue;
        w.erkannt = this.runde; this.z.erkannt++;
        const T = P.tat({ nr: 'ak' + this.z.erkannt + '_' + this.runde, art: 'auto_gesucht', x: sp.x, y: sp.y, daten: { wagen: w.id } });
        if (!T.gemeldet) P.meldung(T, 'polizei', true, u.id);
        this.melde('auto_erkannt', sp.x, sp.y, 0, 10, { wagen: w.id, einheit: u.id });
        return;
      }
    }
    // ---------- stehengelassene Wagen: fort ab 250 m außer Sicht, höchstens 4 ----------
    imBlick(w) { const c = Math.cos(w.a), s = Math.sin(w.a), n = Math.max(1, Math.ceil(w.l)); for (let i = 0; i <= n; i++) { const tt = -w.l / 2 + w.l * i / n; for (const q of [-w.b / 2, w.b / 2]) if (this.sichtbar({ x: w.x + c * tt - s * q, y: w.y + s * tt + c * q })) return true; } return false; }
    nimm(w) { const i = this.wagen.indexOf(w); if (i < 0) return; this.wagen.splice(i, 1); if (w.platz && this.V.belegt.get(w.platz) === MARKE) this.V.belegt.delete(w.platz); this.z.fortgenommen++; }
    aufraeumen(drin) {
      const sp = this.welt.spieler, R = this.R;
      for (const w of [...this.wagen]) if (w !== drin && Math.hypot(w.x - sp.x, w.y - sp.y) > R.weg_m && !this.imBlick(w)) this.nimm(w);
      while (this.wagen.length > R.max_wagen) { const w = this.wagen.find(x => x !== drin && !this.imBlick(x)); if (!w) break; this.nimm(w); }
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest vergleicht die Prüfsumme): der Spieler steht neben dem ersten belegten Platz (nach Nummer) und bricht ihn auf
  function probelauf(GS, M, D, saat = 9) {
    const T = GS.baue(M, D, { saat, start: 14 * 3600, messen: false, nur: ['verkehr', 'fuss', 'geld', 'npc', 'npc2', 'polizei', 'polizei2', 'autoklau'] }); T.W.schritt();
    const p = D.k3v.netz.parken.filter(q => T.V.belegt.get(q.id) === 'fest').sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))[0];
    T.W.spieler = { x: p.x + Math.cos(p.a + Math.PI / 2) * 1.6, y: p.y + Math.sin(p.a + Math.PI / 2) * 1.6, blick: 0, tempo: 0 };
    const r = T.AK ? T.AK.versuche() : null; T.W.laufe_echt(5);
    return { summe: T.W.pruefsumme(), ok: !!(r && r.ok), geklaut: T.AK ? T.AK.z.geklaut : 0, platz: p.id };
  }

  const AK = { Autoklau, REGELN, ARTEN, SCHWERE, MARKE, eintragen, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = AK; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Autoklau3: AK });
})(typeof window !== 'undefined' ? window : globalThis);
