// THE BLOCK – Karten-Kern: was Stadtplan und Minikarte zeigen (Strang M, Paket U3a; Auftrag 2026-12-09-1318-u3a; Bauzettel docs/plan/bauzettel-karte-mh.md).
// Entscheidungen 09.12., 00:36/00:37 (geplant-nicht-im-plan.md Abschnitt 9): Stadtplan wie früher (Hinweis unter dem Zeiger, Position blinkt, Filter, Läden als
// Emailleschilder), Straßen und Viertel fest beschriftet (Namen aus den Daten = Platzhalter); Ping nur auf Karte und Radar, nicht in der Welt.
// Ohne Seite, ohne Rechneruhr, ohne Zufall: die Zeit (Sekunden) gibt die Schicht. Zustand (Filter, Ping) als JSON (mehrspieler.md Regeln 1, 8). Läuft in Node und im Browser.
// Zeichnen tut die Karte vom 03.12. (tools/karte3/spiel_ui.js, Block MH-M U3). Alle Zahlen: W-U3a-1 … 7, entschieden nach Vorschlag, kippbar.
(function (wurzel) {
  'use strict';
  const REGELN = {
    ping_s: 60,          // W-U3a-2: Ping „kurz sichtbar“
    ping_loesch_px: 14,  // W-U3a-3: Rechtsklick so nah am Ping löscht ihn
    blink_s: 0.5,        // W-U3a-4: eigene Position 0,5 s an, 0,5 s aus
    strasse_ab: 0.45,    // W-U3a-5: Straßennamen ab so vielen Bildpunkten je Meter (der Stadtplan öffnet mit 0,6)
    erkl_max: 6,         // W-U3a-6: höchstens so viele Handlungen im Hinweis
    mini_r_px: 112,      // Minikarte: Halbmesser des inneren Kreises in Bildpunkten (wie die Zielfahne der Karte vom 03.12.)
    mini_mpm: 0.85       // Minikarte: Bildpunkte je Meter (wie spiel_ui.js MPM)
  };
  // W-U3a-1: acht Gruppen für die Filter; Farben sind Platzhalter (Aussehen: Frage)
  const GRUPPEN = [
    { id: 'essen', text: 'Essen und Trinken', farbe: '#b5542f' },
    { id: 'einkauf', text: 'Einkaufen', farbe: '#c99a2e' },
    { id: 'dienste', text: 'Dienste', farbe: '#4f6a86' },
    { id: 'auto', text: 'Auto', farbe: '#6b5843' },
    { id: 'waffen', text: 'Waffen', farbe: '#7a2f2a' },
    { id: 'gesundheit', text: 'Gesundheit', farbe: '#3f7d4e' },
    { id: 'unterwegs', text: 'Unterwegs', farbe: '#2f6f7f' },
    { id: 'sonst', text: 'Sonstiges', farbe: '#5d5750' }
  ];
  const ART_GRUPPE = {};
  for (const [g, L] of Object.entries({
    essen: 'kneipe hafenkneipe imbiss currywurst cafe baeckerei fleischer fischhalle gaststaette_schale club hotel',
    einkauf: 'kiosk spaeti supermarkt eckladen discounter kaufhalle drogerie getraenke getraenkemarkt blumen schuhe klamotten buchladen elektro uhren optiker mixtape troedel videothek sexshop baumarkt pfandhaus',
    dienste: 'bank post friseur reisebuero waschsalon sonnenstudio schuhreparatur fahrschule tattoo amt fitness boxkeller jugendtreff spielhalle wettbuero',
    auto: 'werkstatt autohaendler tankstelle reifen schrottplatz schlosserei',
    gesundheit: 'apotheke krankenhaus',
    unterwegs: 'telefon haltestelle bahnhalt',
    sonst: 'treff innen lager spedition bootswerft'
  })) for (const a of L.split(' ')) ART_GRUPPE[a] = g;
  // Anzeigename der Art (die Art-Kennungen der Daten sind deutsche Wörter; keine neuen Namen)
  const ART_TEXT = { haltestelle: 'Bushaltestelle', bahnhalt: 'Straßenbahn', treff: 'Treffpunkt', innen: 'Haus mit Innenraum', gaststaette_schale: 'Gaststätte',
    spaeti: 'Späti', baeckerei: 'Bäckerei', getraenke: 'Getränke', getraenkemarkt: 'Getränkemarkt', reisebuero: 'Reisebüro', troedel: 'Trödel', autohaendler: 'Autohändler',
    wettbuero: 'Wettbüro', telefon: 'Telefonzelle', waffen: 'Waffen' };
  const umlaut = s => s.replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü');
  function art_text(o) { const a = o.art || ''; const t = ART_TEXT[a] || umlaut(a.replace(/_/g, ' ')); return (t.charAt(0).toUpperCase() + t.slice(1)) + (o.waffen ? ' (Waffen)' : ''); }
  function gruppe(o) { if (o.waffen) return 'waffen'; return ART_GRUPPE[o.art] || 'sonst'; }
  // Kürzel (W-U3a-7, zweiter Prüfer U3a, Befund 2): Zeichen der alten Karte, wo es eines gab; sonst erster Buchstabe der Art und der erste weitere Buchstabe,
  // der das Kürzel eindeutig macht (feste Reihenfolge der Arten oben – jede Art hat ihr eigenes Kürzel; unbekannte Arten bekommen „?“)
  const KUERZEL = { krankenhaus: '+', innen: '⌂', waffen: '§', telefon: 'T', haltestelle: 'H', bahnhalt: 'S' };
  (function () { const frei = new Set(Object.values(KUERZEL));
    for (const a of Object.keys(ART_GRUPPE)) { if (KUERZEL[a]) continue; const t = umlaut(a).replace(/_/g, ''), A0 = t.charAt(0).toUpperCase();
      for (let i = 1; i < t.length; i++) { const k = A0 + t.charAt(i).toLowerCase(); if (!frei.has(k)) { KUERZEL[a] = k; frei.add(k); break; } } } })();
  function schild(o) {
    const g = gruppe(o), G = GRUPPEN.find(q => q.id === g), a = o.waffen ? 'waffen' : (o.art || '?');
    return { kuerzel: KUERZEL[a] || '?', farbe: G.farbe, gruppe: g };
  }
  // Erklärung im Hinweis (zweiter Prüfer U3a, Befunde 4–5): die Aktionsschicht selbst fragen, was sie an diesem Punkt anbietet – A.ziele(x) mit der Figur
  // am Ort (Radius, Filter, Öffnungszeit und Ort des Kerns gelten wie im Spiel). Danach steht die Figur wieder, wo sie war. Ohne Lage-, Personen- und Überall-Handlungen.
  const ORTLOS = new Set(['ueberall', 'person', 'taxi', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam']);
  function erklaerung(o, A) {
    const S = [];
    if (!A || !A.handlungen || !A.T || !A.T.W || !A.T.W.spieler) return S;
    const sp = A.T.W.spieler, x0 = sp.x, y0 = sp.y;
    try { sp.x = o.x; sp.y = o.y;
      for (const x of A.handlungen) { if (!x.tue || ORTLOS.has(x.wo)) continue; let Z = []; try { Z = A.ziele(x); } catch (e) { Z = []; } if (Z.length && !S.includes(x.text)) S.push(x.text); }
    } finally { sp.x = x0; sp.y = y0; }
    return S;
  }

  class Karte {
    constructor(o) {
      o = o || {}; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.f = {}; for (const g of GRUPPEN) this.f[g.id] = true;
      this.p = null;   // Ping { x, y, t0, spieler, farbe }
      this.farbe = o.farbe || '#2f7fd0';
      if (o.zustand) this.aus(o.zustand);
    }
    filter() { return Object.assign({}, this.f); }
    setze_filter(g, an) { if (g in this.f) this.f[g] = !!an; }
    sichtbar(o) { return !!this.f[gruppe(o)]; }
    symbole(orte) { const r = []; for (const o of orte) { const g = gruppe(o); if (this.f[g]) r.push({ o, gruppe: g, schild: schild(o) }); } return r; }
    hinweis(o, sp, A) {
      const e = erklaerung(o, A);
      return { name: o.name, art: art_text(o), abstand_m: Math.hypot(o.x - sp.x, o.y - sp.y), erklaerung: e.slice(0, this.R.erkl_max), mehr: Math.max(0, e.length - this.R.erkl_max) };
    }
    blink(t) { return Math.floor(t / this.R.blink_s + 1e-9) % 2 === 0; }
    // namen: D.namen [text, x, y, größe, 0 Viertel | 1 Straße]; s = Bildpunkte je Meter
    beschriftung(namen, s) { const r = []; for (const n of namen || []) { const art = n[4] ? 'strasse' : 'viertel'; if (art === 'strasse' && s < this.R.strasse_ab) continue; r.push({ text: n[0], x: n[1], y: n[2], art }); } return r; }
    // Ping: Rechtsklick auf dem Stadtplan an (x, y) in Metern; s = Bildpunkte je Meter (für den Löschabstand)
    klick_rechts(x, y, t, s) {
      const p = this.ping(t);
      if (p && Math.hypot(p.x - x, p.y - y) * s <= this.R.ping_loesch_px) { this.p = null; return null; }
      this.p = { x, y, t0: t, spieler: 'ich', farbe: this.farbe }; return this.ping(t);
    }
    loesche() { this.p = null; }
    ping(t) { const p = this.p; if (!p) return null; const rest = p.t0 + this.R.ping_s - t; if (rest < 0) { this.p = null; return null; } return { x: p.x, y: p.y, rest_s: rest, spieler: p.spieler, farbe: p.farbe }; }
    // Lage eines Punkts auf der Minikarte (Mitte = Figur, gedreht mit der Kamera wie spiel_ui.js zeichneMini): innen oder Pfeil am Rand
    mini(sp, gier, q) {
      const dx = (q.x - sp.x) * this.R.mini_mpm, dy = (q.y - sp.y) * this.R.mini_mpm, c = Math.cos(-gier), s = Math.sin(-gier);
      const sx = dx * c - dy * s, sy = dx * s + dy * c, d = Math.hypot(sx, sy);
      if (d < this.R.mini_r_px) return { innen: true, sx, sy, winkel: Math.atan2(sy, sx) };
      const w = Math.atan2(sy, sx); return { innen: false, sx: Math.cos(w) * this.R.mini_r_px, sy: Math.sin(w) * this.R.mini_r_px, winkel: w };
    }
    zustand() { return { filter: this.filter(), ping: this.p ? Object.assign({}, this.p) : null }; }
    aus(z) { if (z && z.filter) for (const g in z.filter) if (g in this.f) this.f[g] = !!z.filter[g]; this.p = z && z.ping ? Object.assign({}, z.ping) : null; }
  }

  const Karte3 = { REGELN, GRUPPEN, gruppe, schild, art_text, erklaerung, Karte };
  if (typeof module !== 'undefined' && module.exports) module.exports = Karte3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Karte3 = Karte3; }
})(typeof window !== 'undefined' ? window : globalThis);
