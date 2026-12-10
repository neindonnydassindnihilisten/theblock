// THE BLOCK – Autos klauen für Karte 3 (Spur B, Paket B6; Ausbau-Lauf B 8, 29.11.2026, Auftrag 2026-11-29-0349-ausbau-b; Bauzettel docs/plan/bauzettel-autoklau-ab.md;
// Prüfung test/k3-autoklau.cjs). Läuft ohne Bild in Node und im Browser, Stufe 'folgen' (dazu ein Helfer vor_system() für Stufe 'stadt': die Hindernisse im Verkehr), eigener Zufallsstrang 'autoklau'.
// Zu Fuß an einem geparkten Auto (Bordsteinplatz, belegt 'fest') aufbrechen und kurzschließen, oder an einem stehenden Wagen des Zufallsverkehrs den Fahrer herausziehen.
// Die Tat ist ein Ereignis (Klasse 'verbrechen'): Zeugen nehmen es wahr (NPC I), eine Einheit, die es sieht, meldet sofort (Polizei I). Die Alarmanlage ist keine eigene Tat: Leute hören sie
// (Klasse 'laerm': schauen, nachsehen, keine Meldung), eine Einheit bis 20 m bemerkt sie (GTA 3) – dann gilt der Aufbruch als von der Polizei gesehen.
// Der herausgezogene Fahrer ruft nach seiner Gesetzestreue die Polizei oder flieht (dann zeigt er später an); Besitzer geparkter Autos zeigen an. Ab der Anzeige ist der Wagen gesucht
// (Sachfahndung): erkennt eine Einheit den Spieler darin, beginnt eine Fahndung mit dem Auto in der Beschreibung.
// Stehengelassene Wagen: auf einer Spur und gerade genug ein stehender Wagen im Verkehr (die anderen fahren vorbei, B3a), sonst Hindernis; Bordsteinplätze darunter sind gesperrt.
// Unverändert: fuss.js, npc.js (die neuen Arten trägt eintragen() vor dem Bau in die Tabelle ARTEN ein), polizei.js, polizei2.js, fahren.js, Motor; verkehr.js: hindernisAuf (markiert).
// Abhängigkeiten als Übergabe (F68): Verkehr V, Läufer F, NPC I N, Polizei I P (ohne: keine Sachfahndung), Sicht, Auto des Spielers (spieler_auto, einsteigen, lage, geist), frei().
// Alle Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (Wahlen W39–W45 in docs/plan/wahlen-b.md). Fassung 2 nach dem zweiten Prüfer (art/karte3/ausbau-b/b6-zweiter-pruefer.md). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    griff_m: 1.5, bleib_m: 2.5,                  // Reichweite zum Umriss des Wagens; während des Vorgangs bis 2,5 m, sonst abgebrochen (W39)
    aufbruch_s: 3, raus_s: 1.5,                  // echte Sekunden: aufbrechen und kurzschließen; Fahrer herausziehen (W39, W40)
    v_max: 1.0, laenge_max: 6.0, klassen: ['arm', 'normal', 'gehoben', 'chef', 'arbeiter'],   // klaubar im Verkehr (W40)
    park_L: 4.3, park_B: 1.7,                    // geparkter Wagen, wie ihn der Motor zeichnet
    frei_m: 3, sperre_m: 3,                      // Bordsteinplätze, deren Mitte so nah an einem stehengelassenen Wagen liegt, sind gesperrt; frei, wenn er so weit weg ist (W43)
    fahrer_m: 8,                                 // Fahrer erscheint am nächsten Gehweg bis so weit (Annahme A3: 96,6 % der Spurpunkte)
    alarm: 0.15, alarm_s: 30, alarm_takt_s: 5, alarm_polizei_m: 20,   // Anteil mit Alarm (je Platz und Tag), Dauer, alle 5 s neu zu hören, Polizei bemerkt ihn bis 20 m (W39, W44)
    anzeige_min: [30, 240],                      // Besitzer zeigt nach so vielen Spielminuten an (W41)
    sicht_takt: 15, luecke_s: 60,                // Sachfahndung (Weite und Nacht aus Polizei I); je Wagen höchstens einmal je 60 echte s (W42)
    weg_m: 250, max_wagen: 4,                    // stehengelassene Wagen (W43)
    geist_m: 1.0, geist_w: 0.35, geist_ruhig_m: 0.3, geist_s: 1,   // auf eine Spur: bis 1 m neben ihrer Mitte, Richtung bis 0,35 rad; im Blick nur, wenn er höchstens 0,3 m springt; nach 1 s Stehen (W45)
    hind_r: 0.7, hind_abstand: 1.5, halt_vor_m: 0.6, halt_r: 0.3,   // Hindernisse im Verkehr: Kreise auf der Achse; beim Herausziehen ein Punkt vor der Nase
    farben: 10, sp_runden: 30
  };
  // neue Ereignisarten (wie NPC I: Hörweite, Sichtweite, Schwere, Klasse) – eintragen() in die Tabelle ARTEN von npc.js, bevor NPC I und Polizei I verbunden werden
  const ARTEN = {
    auto_aufbruch: { hoeren: 8, sehen: 25, schwere: 1, klasse: 'verbrechen' },
    auto_raub: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' },
    auto_alarm: { hoeren: 40, sehen: 25, schwere: 1, klasse: 'laerm' }      // keine Tat: Leute schauen, gaffen, gehen nachsehen; keine Zeugen, keine Meldung
  };
  // Punkte je Tat bei Polizei I (wie raub_passant 2, sonst 1)
  const SCHWERE = { auto_aufbruch: 1, auto_raub: 2, auto_gesucht: 1 };
  const MARKE = 'klau', GEIST = 'stehengelassen';
  function eintragen(tab) { for (const k of Object.keys(ARTEN)) if (!tab[k]) tab[k] = Object.assign({}, ARTEN[k]); return tab; }
  const breite = l => (l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75);   // wie der Motor und verkehr.js breite()
  function abstandR(px, py, x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w), lx = (px - x) * c + (py - y) * s, ly = -(px - x) * s + (py - y) * c; return Math.hypot(Math.max(0, Math.abs(lx) - L / 2), Math.max(0, Math.abs(ly) - B / 2)); }
  const winkel = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const ZG = 20;

  class Autoklau {
    constructor(o) {
      if (!o || !o.verkehr || !o.fuss) throw new Error('Autoklau braucht den Verkehr (o.verkehr) und die Läufer (o.fuss)');
      this.o = o; this.V = o.verkehr; this.F = o.fuss; this.N = o.npc || null; this.P = o.polizei || null; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.wuerfel = o.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel); if (!this.wuerfel) throw new Error('Autoklau braucht wuerfel aus fundament.js (o.wuerfel)');
      this.lage_auf = (o.v3 && o.v3.lage) || (wurzel.K3 && wurzel.K3.Verkehr3 && wurzel.K3.Verkehr3.lage) || (typeof require !== 'undefined' ? require('./verkehr.js').lage : null);
      this.sichtbar = o.sichtbar || (() => false); this.spieler_auto = o.spieler_auto || (() => null); this.einsteigen = o.einsteigen || (() => {});
      this.lage = o.lage || (w => w); this.frei = o.frei || (() => null); this.geist_an = o.geist || (() => {}); this.farben = o.farben ?? this.R.farben;
      this.welt = null; this.runde = 0; this.n = 0; this.gnr = 0; this.vorgang = null; this.wagen = []; this.sperre = new Map(); this.alarme = [];
      this.z = { versuche: 0, abgelehnt: 0, aufbrueche: 0, raube: 0, abgebrochen: 0, geklaut: 0, alarme: 0, alarm_polizei: 0, anzeigen: 0, erkannt: 0, fortgenommen: 0, fahrer_fern: 0, fahrer_melden: 0, fahrer_fliehen: 0, geister: 0, eigen: 0 };
      // Polizei I: Punkte je Tat an dieser Instanz (die Tabelle von polizei.js bleibt, wie sie ist)
      if (this.P) this.P.R = Object.assign({}, this.P.R, { schwere: Object.assign({}, this.P.R.schwere, SCHWERE) });
      // Bordsteinplätze im Gitter
      this.pg = new Map(); this.pl = new Map(); for (const p of this.V.N.parken || []) { this.pl.set(p.id, p); const k = Math.floor(p.x / ZG) * 100003 + Math.floor(p.y / ZG); (this.pg.get(k) || this.pg.set(k, []).get(k)).push(p); }
      // Gehweg-Kanten im Gitter (für den Fahrer)
      this.gg = new Map(); const P = this.F.P, K = this.F.K;
      for (let i = 0; i < K.length; i++) { const e = K[i]; if (e[2] !== 'gehweg') continue; const a = P[e[0]], b = P[e[1]];
        for (let gx = Math.floor(Math.min(a[0], b[0]) / ZG); gx <= Math.floor(Math.max(a[0], b[0]) / ZG); gx++) for (let gy = Math.floor(Math.min(a[1], b[1]) / ZG); gy <= Math.floor(Math.max(a[1], b[1]) / ZG); gy++) { const k = gx * 100003 + gy; (this.gg.get(k) || this.gg.set(k, []).get(k)).push(i); } }
      this.sg = null;    // Spurpunkte im Gitter (für stehengelassene Wagen), beim ersten Gebrauch
    }
    verbinde(welt) { this.welt = welt; welt.ereignisse.hoere(e => this.ereignis(e), ['polizei_meldung']); }
    // der Helfer für Stufe 'stadt' (Hindernisse vor dem Verkehr): anmelden mit W.melde_an('autoklau_vor', 'stadt', AK.vor_system())
    vor_system() { return { schritt: () => this.vor() }; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    melde(art, x, y, reichweite, dauer_s, daten) { return this.welt.ereignisse.melde(art, { x, y, reichweite, dauer: dauer_s * this.welt.uhr.tempo, von: 'autoklau', daten }); }
    alarm(p, tag) { return this.wuerfel('alarm', p.id, tag) < this.R.alarm; }
    // B7 (Lauf 9): ein kaputter Wagen (Zustand 0, schaden.js) springt nicht an – kein Raubziel
    klaubar(a) { return !a.typ && !a.einsatz && !a.kaputt && this.R.klassen.includes(a.klasse) && a.l <= this.R.laenge_max; }
    nein(grund) { this.z.abgelehnt++; return { ok: false, grund }; }
    nahePlaetze(x, y) { const r = [], g0 = Math.floor(x / ZG), h0 = Math.floor(y / ZG); for (let gx = g0 - 1; gx <= g0 + 1; gx++) for (let gy = h0 - 1; gy <= h0 + 1; gy++) for (const p of this.pg.get(gx * 100003 + gy) || []) r.push(p); return r; }
    anzeige(t) { return t + 60 * (this.R.anzeige_min[0] + this.zufall.zahl() * (this.R.anzeige_min[1] - this.R.anzeige_min[0])); }

    // ---------- Taste: klauen (oder in den eigenen stehengelassenen Wagen steigen) ----------
    // MH-M M1b Anfang (Strang M, Auftrag 2026-12-10-0319-m1b): der Wagen, den versuche() nähme – ohne etwas zu ändern (für machbar.js: „Auto klauen“ nur, wenn einer geht)
    kandidat() {
      const R = this.R, V = this.V, sp = this.welt.spieler;
      // gewählt wird der nächste Wagen, der geht; geht keiner, nennt die Antwort den Grund des nächsten, der nicht geht (zweiter Prüfer, Befund 6)
      let best = null, sonst = null;

      const nimm = (c, d) => { if (d <= R.griff_m && (!best || d < best.d)) { c.d = d; best = c; } };
      for (const a of V.autos) { const k = V.koerper(a); if (Math.abs(k.x - sp.x) > 12 || Math.abs(k.y - sp.y) > 12) continue;
        const d = abstandR(sp.x, sp.y, k.x, k.y, k.a, a.l, breite(a.l)); if (d > R.griff_m) continue;
        if (a.typ === GEIST) { const w = this.wagen.find(x => x.geist === a); if (w) nimm({ art: 'eigen', w }, d); continue; }
        if (!this.klaubar(a)) { if (!sonst || d < sonst.d) sonst = { d, grund: 'nicht_klaubar' }; continue; }
        if (Math.abs(a.v) > R.v_max) { if (!sonst || d < sonst.d) sonst = { d, grund: 'zu_schnell' }; continue; }
        nimm({ art: 'verkehr', a, k }, d); }
      for (const w of this.wagen) if (!w.geist) nimm({ art: 'eigen', w }, abstandR(sp.x, sp.y, w.x, w.y, w.a, w.l, w.b));
      for (const p of this.nahePlaetze(sp.x, sp.y)) { if (V.belegt.get(p.id) !== 'fest') continue; nimm({ art: 'park', p }, abstandR(sp.x, sp.y, p.x, p.y, p.a, R.park_L, R.park_B)); }
      return { best, sonst };
    }
    // MH-M M1b Ende
    versuche() {
      const R = this.R, V = this.V, sp = this.welt.spieler; this.z.versuche++;
      if (this.spieler_auto()) return this.nein('im_auto');
      const g = this.frei(); if (g) return this.nein(g);
      if (this.vorgang) return this.nein('laeuft');
      const { best, sonst } = this.kandidat();   // MH-M M1b: Suche als reine Funktion (machbar.js fragt sie, ohne zu klauen)
      if (!best) return this.nein(sonst ? sonst.grund : 'nichts');
      const r = this.runde;
      if (best.art === 'eigen') { const w = best.w; if (w.geist) this.geist_weg(w, 'eigen'); this.z.eigen++; this.einsteigen(w); return { ok: true, art: 'eigen', dauer_s: 0 }; }
      if (best.art === 'verkehr') {
        const a = best.a, k = best.k, nr = this.melde('auto_raub', k.x, k.y, ARTEN.auto_raub.hoeren, 60, { wagen: a.nr });
        this.vorgang = { art: 'verkehr', a, t0: r, bis: r + Math.round(R.raus_s * R.sp_runden), taten: [nr] }; this.z.raube++;
        return { ok: true, art: 'verkehr', dauer_s: R.raus_s };
      }
      const p = best.p, taten = [this.melde('auto_aufbruch', p.x, p.y, ARTEN.auto_aufbruch.hoeren, 10, { platz: p.id })];
      const al = this.alarm(p, this.welt.uhr.tag); if (al) { this.alarme.push({ x: p.x, y: p.y, tat: taten[0], bis: r + R.alarm_s * R.sp_runden, naechst: r }); this.z.alarme++; }
      this.vorgang = { art: 'park', p, t0: r, bis: r + Math.round(R.aufbruch_s * R.sp_runden), taten, alarm: al }; this.z.aufbrueche++;
      return { ok: true, art: 'park', dauer_s: R.aufbruch_s, alarm: al };
    }
    // der Fahrer als Läufer am nächsten Gehweg (bis fahrer_m); sonst nur fern
    fahrer(x, y) {
      const P = this.F.P, K = this.F.K; let bi = -1, bu = 0, bd = Infinity; const g0 = Math.floor(x / ZG), h0 = Math.floor(y / ZG);
      for (let gx = g0 - 1; gx <= g0 + 1; gx++) for (let gy = h0 - 1; gy <= h0 + 1; gy++) for (const i of this.gg.get(gx * 100003 + gy) || []) {
        const e = K[i], a = P[e[0]], b = P[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; let u = L2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u));
        const d = Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy); if (d < bd || (d === bd && i < bi)) { bd = d; bi = i; bu = u * e[3]; } }
      if (bi < 0 || bd > this.R.fahrer_m) return null;
      return this.F.neu(bi, bu, true);
    }
    abbrechen() { this.vorgang = null; this.z.abgebrochen++; }
    sperre_platz(id, w) { if (!this.V.belegt.has(id)) { this.V.belegt.set(id, MARKE); this.sperre.set(id, w); } else if (this.V.belegt.get(id) === MARKE) this.sperre.set(id, w); }
    fertig(G) {
      const V = this.V, R = this.R, t = this.jetzt(); let w, fahrer = null, wie = null;
      if (G.art === 'park') { const p = G.p; V.belegt.set(p.id, MARKE);
        w = { id: 'G' + (++this.n), x: p.x, y: p.y, a: p.a, v: 0, l: R.park_L, b: R.park_B, farbe: (p.richtung * 7 + Math.round(p.s)) % this.farben, herkunft: 'park',
          t, taten: G.taten, merkmal: null, gesucht: false, anzeige_t: this.anzeige(t), erkannt: -Infinity, nr: null, geist: null, ruhe: 0 };
        this.sperre.set(p.id, w); }
      else { const a = G.a, k = V.koerper(a); V.entferne(a, 'geklaut');
        w = { id: 'G' + (++this.n), x: k.x, y: k.y, a: k.a, v: 0, l: a.l, b: breite(a.l), farbe: a.nr % this.farben, herkunft: 'verkehr', modell: a.modell || null,
          t, taten: G.taten, merkmal: null, gesucht: false, anzeige_t: null, erkannt: -Infinity, nr: a.nr, geist: null, ruhe: 0 };
        // B7 (Lauf 9): der Wagen behält seinen Schaden (schaden.js schreibt ihn an den Wagen des Verkehrs)
        if (a.zustand !== undefined) w.zustand = a.zustand;
        // der Fahrer: steht am Gehweg und ruft nach seiner Gesetzestreue die Polizei (Beschreibung: er sah dich) oder flieht – dann zeigt er später an (W40 Fassung 2)
        const m = this.fahrer(k.x, k.y);
        if (m) { fahrer = m.nr; const pr = this.N ? this.N.profil(m) : { gesetz: 70 }, schweigt = this.N && this.N.o && this.N.o.schweigt && this.N.o.schweigt(m);
          if (!schweigt && this.zufall.zahl() < pr.gesetz / 100) { wie = 'melden'; this.z.fahrer_melden++; if (this.N) this.N.starte(m, 'melden', 2, [k.x, k.y], 0); const q = this.F.lage(m);
            this.melde('zeuge_will_melden', q.x, q.y, 0, 60, { ereignis: G.taten[0], art: 'auto_raub', nr: m.nr, beschreibung: true }); }
          else { wie = 'fliehen'; this.z.fahrer_fliehen++; if (this.N) this.N.starte(m, 'fliehen', 2, [k.x, k.y], 0); w.anzeige_t = this.anzeige(t); } }
        else { wie = 'fern'; this.z.fahrer_fern++; w.anzeige_t = this.anzeige(t); } }
      this.wagen.push(w); this.vorgang = null; this.z.geklaut++; this.einsteigen(w);
      this.melde('auto_geklaut', w.x, w.y, 0, 10, { wagen: w.id, herkunft: w.herkunft, fahrer, wie });
      return w;
    }
    // ---------- Ereignisse: Meldung einer eigenen Tat → der Wagen ist gesucht ----------
    ereignis(e) { const d = e.daten || {}; if (e.art !== 'polizei_meldung') return; for (const w of this.wagen) if (w.taten.includes(d.tat)) w.gesucht = true; }

    // ---------- Stufe 'stadt': Hindernisse im Verkehr ----------
    vor() {
      const V = this.V, R = this.R, mein = [], drin = this.spieler_auto();
      for (const w of this.wagen) { if (w === drin || w.geist) continue; const c = Math.cos(w.a), s = Math.sin(w.a), L = w.l - 2 * R.hind_r, n = Math.max(1, Math.ceil(L / R.hind_abstand) + 1);
        for (let i = 0; i < n; i++) { const tt = n === 1 ? 0 : -L / 2 + L * i / (n - 1); mein.push({ x: w.x + c * tt, y: w.y + s * tt, r: R.hind_r, ak: 1 }); } }
      const G = this.vorgang; if (G && G.art === 'verkehr' && V.autos.includes(G.a)) { const k = V.koerper(G.a), c = Math.cos(k.a), s = Math.sin(k.a), vor = G.a.l / 2 + R.halt_vor_m; mein.push({ x: k.x + c * vor, y: k.y + s * vor, r: R.halt_r, ak: 1 }); }
      const alt = V.hindernisse; if (!mein.length && !(alt && alt.some(h => h.ak))) return;
      V.hindernisse = (alt || []).filter(h => !h.ak).concat(mein);
    }

    // ---------- stehengelassen auf einer Spur: ein stehender Wagen im Verkehr (B3a: die anderen fahren vorbei; zweiter Prüfer, Befund 4) ----------
    spurGitter() { if (this.sg) return this.sg; const g = new Map(), V = this.V;
      for (const s of V.seg.values()) { if (s.art !== 'spur') continue; for (let d = 0; d <= s.L.l; d += 1) { const q = this.lage_auf(s.L, d), q2 = this.lage_auf(s.L, Math.min(s.L.l, d + 0.5)), q1 = this.lage_auf(s.L, Math.max(0, d - 0.5));
        const k = Math.floor(q.x / ZG) * 100003 + Math.floor(q.y / ZG); (g.get(k) || g.set(k, []).get(k)).push({ s, d, x: q.x, y: q.y, h: Math.atan2(q2.y - q1.y, q2.x - q1.x) }); } }
      return (this.sg = g); }
    geist_setzen(w) {
      const R = this.R, V = this.V, g = this.spurGitter(), g0 = Math.floor(w.x / ZG), h0 = Math.floor(w.y / ZG); let b = null, bd = Infinity;
      for (let gx = g0 - 1; gx <= g0 + 1; gx++) for (let gy = h0 - 1; gy <= h0 + 1; gy++) for (const q of g.get(gx * 100003 + gy) || []) { const d = Math.hypot(q.x - w.x, q.y - w.y); if (d < bd && winkel(q.h, w.a) <= R.geist_w) { bd = d; b = q; } }
      if (!b || bd > R.geist_m) return false;
      if (bd > R.geist_ruhig_m && this.imBlick(w)) return false;                     // im Blick springt er nicht (nur bis 0,3 m)
      const s = b.s, dn = b.d + w.l / 2; if (dn > s.L.l || dn - w.l < 0) return false;   // ganz auf dieser Spur (nicht über den Knoten)
      for (const x of s.autos) if (x.d > dn - w.l - 1 && x.d - x.l < dn + 1) return false;   // dort steht schon einer
      const a = V.neu(s.id, dn, { v: 0, klasse: 'normal', laenge: w.l, typ: GEIST, wunsch: 0, fahrstil: 'normal' }); if (!a) return false;
      a.weg = []; a.nr = 10000000 + (++this.gnr) * 10 + (w.farbe % 10); a.gd = dn; a.eigen = w.id;   // Farbe im Motor nach Nummer (AFARBE[nr % 10]) = Farbe des Wagens
      const k = V.koerper(a); w.x = k.x; w.y = k.y; w.a = k.a; w.geist = a; this.z.geister++; this.geist_an(w, true); return true;
    }
    geist_weg(w, grund) { const a = w.geist; w.geist = null; if (a && this.V.autos.includes(a)) this.V.entferne(a, grund || 'eigen'); this.geist_an(w, false); }

    // ---------- Stufe 'folgen' ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++; const R = this.R, V = this.V, sp = welt.spieler, t = welt.uhr.t, drin = this.spieler_auto();
      // Vorgang: abbrechen, wenn der Spieler weggeht, einsteigt, der Platz nicht mehr belegt oder der Wagen fort ist; fertig nach der Dauer
      const G = this.vorgang;
      if (G) {
        let d = Infinity; if (G.art === 'park') d = abstandR(sp.x, sp.y, G.p.x, G.p.y, G.p.a, R.park_L, R.park_B);
        else if (V.autos.includes(G.a)) { const k = V.koerper(G.a); d = abstandR(sp.x, sp.y, k.x, k.y, k.a, G.a.l, breite(G.a.l)); }
        if (d > R.bleib_m || drin || (G.art === 'park' && V.belegt.get(G.p.id) !== 'fest')) this.abbrechen();
        else if (this.runde - G.t0 >= G.bis - G.t0) this.fertig(G);
      }
      // Alarm: alle 5 s neu zu hören; eine Einheit bis 20 m bemerkt ihn (ohne Sicht) – der Aufbruch gilt dann als von der Polizei gesehen (keine zweite Tat; Befunde 1–3)
      for (const A of [...this.alarme]) {
        if (this.runde >= A.bis) { this.alarme.splice(this.alarme.indexOf(A), 1); continue; }
        if (this.runde >= A.naechst) { A.naechst = this.runde + R.alarm_takt_s * R.sp_runden; this.melde('auto_alarm', A.x, A.y, ARTEN.auto_alarm.hoeren, R.alarm_takt_s, { tat: A.tat }); }
        if (this.P && this.runde % R.sicht_takt === 0) { const T = this.P.taten.get(A.tat); if (T && !T.gemeldet) for (const u of this.P.einheiten) { const q = this.P.lage(u); if (!q || u.zustand === 'anfahrt' || u.zustand === 'aus') continue;
          if (Math.hypot(q.x - A.x, q.y - A.y) <= R.alarm_polizei_m) { this.z.alarm_polizei++; this.P.meldung(T, 'polizei', true, u.id); break; } } }
      }
      const jetzt_drin = this.spieler_auto();
      for (const w of this.wagen) {
        if (w === jetzt_drin) { const q = this.lage(w); if (q !== w) { w.x = q.x; w.y = q.y; w.a = q.a; w.v = q.v; } w.ruhe = 0;
          if (w.merkmal === null) { w.merkmal = this.P ? this.P.merkmale().auto : w.id;
            // wer ihn einsteigen sieht (Zeuge oder Melder der Tat, bis zur Weite der Beschreibung, ohne Wand), kennt das Auto: die noch nicht gemeldete Tat bekommt es (Befund 12)
            if (this.P) for (const k of w.taten) { const T = this.P.taten.get(k); if (T && !T.gemeldet && this.sieht_einsteigen(k)) T.merkmale = Object.assign({}, T.merkmale, { auto: w.merkmal }); } } }
        else if (w.geist) { const a = w.geist; if (!V.autos.includes(a)) { w.geist = null; this.geist_an(w, false); } else { a.v = 0; a.d = a.gd; a.steht = 0; a.warten = 0; a.haengt = 0; } }
        else { w.ruhe++; if (w.ruhe >= R.geist_s * R.sp_runden) this.geist_setzen(w); }
        if (w.anzeige_t !== null && t >= w.anzeige_t) { w.anzeige_t = null; w.gesucht = true; this.z.anzeigen++; this.melde('auto_angezeigt', w.x, w.y, 0, 10, { wagen: w.id }); }
      }
      // Bordsteinplätze unter stehengelassenen Wagen gesperrt (Befund 8); frei, wenn der Wagen weg ist
      for (const [id, w] of [...this.sperre]) { const p = this.pl.get(id); if (!this.wagen.includes(w) || w.geist || Math.hypot(w.x - p.x, w.y - p.y) > R.frei_m) { if (V.belegt.get(id) === MARKE) V.belegt.delete(id); this.sperre.delete(id); } }
      for (const w of this.wagen) if (w !== jetzt_drin && !w.geist) for (const p of this.nahePlaetze(w.x, w.y)) if (Math.hypot(w.x - p.x, w.y - p.y) < R.sperre_m) this.sperre_platz(p.id, w);
      if (this.P && this.runde % R.sicht_takt === 0) this.sachfahndung(jetzt_drin);
      this.aufraeumen(jetzt_drin);
    }
    sieht_einsteigen(k) {
      const N = this.N, F = this.F, sp = this.welt.spieler; if (!N) return false; const weit = N.R.beschreibung_m, nr = new Set();
      for (const z of N.zeugen) if (z.ereignis === k) nr.add(z.nr);
      for (const M of this.P.melder.values()) if (M.taten.includes(k)) nr.add(M.nr);
      for (const m of F.leute) { if (!nr.has(m.nr)) continue; const q = F.lage(m); if (Math.hypot(q.x - sp.x, q.y - sp.y) <= weit && N.frei(q.x, q.y, sp.x, sp.y)) return true; }
      return false;
    }
    // ---------- Sachfahndung: eine Einheit erkennt den Spieler in einem gesuchten Wagen (Weite und Nacht wie Polizei I) ----------
    sachfahndung(w) {
      const P = this.P, R = this.R; if (!w || !this.wagen.includes(w) || !w.gesucht || w.merkmal === null || this.frei()) return;
      const mk = P.merkmale(); if (mk.auto !== w.merkmal) return;
      const Fa = P.fahndung; if (Fa.stufe && Fa.beschreibung && Fa.beschreibung.auto === w.merkmal) return;
      if (this.runde - w.erkannt < R.luecke_s * R.sp_runden) return;
      const sp = this.welt.spieler, s = this.welt.uhr.stunde, weite = P.R.erkennen_m * ((s >= P.R.nacht_von || s < P.R.nacht_bis) ? P.R.nacht : 1);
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
    nimm(w) { const i = this.wagen.indexOf(w); if (i < 0) return; this.wagen.splice(i, 1); if (w.geist) { const a = w.geist; w.geist = null; if (this.V.autos.includes(a)) this.V.entferne(a, 'eigen'); }
      for (const [id, x] of [...this.sperre]) if (x === w) { if (this.V.belegt.get(id) === MARKE) this.V.belegt.delete(id); this.sperre.delete(id); } this.z.fortgenommen++; }
    aufraeumen(drin) {
      const sp = this.welt.spieler, R = this.R;
      // AUSBAU-B Anfang (B8 Autohändler, Lauf 9, Auftrag 2026-11-29-0647-ausbau-b): eigene Wagen (w.besitz) nimmt B6 nie fort und zählt sie bei max_wagen nicht (W52)
      for (const w of [...this.wagen]) if (w !== drin && !w.besitz && Math.hypot(w.x - sp.x, w.y - sp.y) > R.weg_m && !this.imBlick(w)) this.nimm(w);
      while (this.wagen.filter(x => !x.besitz).length > R.max_wagen) { const w = this.wagen.find(x => x !== drin && !x.besitz && !this.imBlick(x)); if (!w) break; this.nimm(w); }
      // AUSBAU-B Ende
    }
    // AUSBAU-B Anfang (B8): einen eigenen Wagen aufnehmen – er steht wie ein stehengelassener (F steigt ein, auf der Spur ein stehender Wagen im Verkehr), ist aber nie gesucht und nie angezeigt
    aufnehmen(w) {
      if (this.wagen.includes(w)) return w;
      Object.assign(w, { v: 0, herkunft: 'gekauft', t: this.jetzt(), taten: [], merkmal: null, gesucht: false, anzeige_t: null, erkannt: -Infinity, nr: null, geist: null, ruhe: 0 });
      this.wagen.push(w); return w;
    }
    // AUSBAU-B Ende
    // Gleichlauf (fundament.js pruefsumme): ohne Wagen, Vorgang und Alarm nichts (dann ist die Welt mit und ohne Kern gleich), sonst Lage, Anzeige, gesucht, Vorgang (Befund 10)
    zustand() {
      if (!this.wagen.length && !this.vorgang && !this.alarme.length) return [];
      const z = [this.wagen.length, this.vorgang ? this.vorgang.bis : -1, this.alarme.length, this.sperre.size];
      for (const w of this.wagen) z.push(w.x, w.y, w.anzeige_t === null ? -1 : w.anzeige_t, w.gesucht ? 1 : 0, w.geist ? 1 : 0, w.erkannt === -Infinity ? -1 : w.erkannt);
      return z;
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

  const AK = { Autoklau, REGELN, ARTEN, SCHWERE, MARKE, GEIST, eintragen, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = AK; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Autoklau3: AK });
})(typeof window !== 'undefined' ? window : globalThis);
