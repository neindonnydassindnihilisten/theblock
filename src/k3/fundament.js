// THE BLOCK – Fundament für Karte 3 (Auftrag 2026-11-18-0048, Nachtarbeit; Bauzettel docs/plan/bauzettel-fundament-k3.md).
// Fester Spielschritt, Spieluhr, eigener Zufall, Ereignisse, Plätze, Datenschicht, Prüfsumme. Läuft ohne Bild in Node und im Browser.
// Grundsätze aus docs/plan/verbindungen.md, Abschnitt 2: fester Takt, feste Reihenfolge, Ereignisse wirken erst in der nächsten Runde,
// erst belegen, dann hingehen, eigener Zufall, nichts hängt für immer. Kein Code aus alt/ und aus Karte 2.
(function (wurzel) {
  'use strict';
  const SCHRITT = 1 / 30;                       // Sekunden echte Zeit je Runde (fest; Entscheidung nach Vorschlag 18.11. nachts)
  const MAX_RUNDEN_JE_BILD = 6;                 // gegen die Todesspirale: bei sehr langsamen Bildern läuft die Welt langsamer statt zu stocken
  const SPIELSEK_JE_SEK = 30;                   // 1 Spielminute = 2 Sekunden, ein Tag = 48 Minuten (wie GTA IV/V und RDR 2)
  // Feste Reihenfolge einer Runde (verbindungen.md, Grundsatz 2). Systeme melden sich mit einer dieser Stufen an.
  const REIHENFOLGE = ['uhr', 'ereignisse', 'stufen', 'stadt', 'leute', 'verkehr', 'bewegung', 'folgen'];

  // ---------- Zufall: mulberry32, je System ein eigener Strang (Zeichnen nutzt ihn nie) ----------
  class Zufall {
    constructor(saat) { this.s = (saat >>> 0) || 1; }
    zahl() { let t = (this.s = (this.s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    ganz(n) { return Math.floor(this.zahl() * n); }
    zwischen(a, b) { return a + (b - a) * this.zahl(); }
    wahl(liste) { return liste[this.ganz(liste.length)]; }
    gewichtet(paare) { let s = 0; for (const p of paare) s += p[1]; let r = this.zahl() * s; for (const p of paare) { r -= p[1]; if (r < 0) return p[0]; } return paare[paare.length - 1][0]; }
    strang(name) { let h = this.s ^ 0x9E3779B9; for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193) >>> 0; return new Zufall(h); }
  }
  // fester Zufall je Ding (für die ferne Stufe: „ausgewählt, nicht ausgeführt“, KCD 2): gleiche Eingabe, gleiche Zahl
  function wuerfel(...teile) { let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; } return new Zufall(h).zahl(); }

  // ---------- Spieluhr ----------
  class Uhr {
    constructor(o = {}) { this.t = o.start ?? (8 * 3600); this.tempo = o.tempo ?? SPIELSEK_JE_SEK; this.halt = false; }   // Tag 0 = Montag (zweiter Prüfer 18.11.: vorher Dienstag), 8 Uhr; Datum Platzhalter
    weiter(dt) { if (!this.halt) this.t += dt * this.tempo; }
    get tag() { return Math.floor(this.t / 86400); }
    get sekundeImTag() { return this.t - this.tag * 86400; }
    get stunde() { return Math.floor(this.sekundeImTag / 3600); }
    get minute() { return Math.floor(this.sekundeImTag / 60) % 60; }
    get wochentag() { return ((this.tag % 7) + 7) % 7; }          // 0 Montag … 6 Sonntag
    get werktag() { return this.wochentag < 5; }                    // Samstag zählt hier als Wochenende (Läden 1996 bis 14 Uhr, langer Samstag einmal im Monat)
    get fenster() { return Math.floor(this.stunde / 2); }           // 12 Zeitfenster zu 2 Stunden (Belegung, wie San Andreas popcycle)
    text() { return String(this.stunde).padStart(2, '0') + ':' + String(this.minute).padStart(2, '0'); }
    stelle(stunde, minute = 0) { this.t = this.tag * 86400 + stunde * 3600 + minute * 60; }
  }

  // ---------- Ereignisse: ein Kanal; gemeldet in Runde n, verteilt in Runde n+1 ----------
  // Art, Ort, Stärke, Reichweite (m), Dauer (Spielsekunden), Auslöser. Obergrenze je Spielminute gegen Kettenreaktionen ohne Ende.
  class Ereignisse {
    constructor(o = {}) { this.neu = []; this.aktiv = []; this.hoerer = []; this.nr = 0; this.grenze = o.grenze ?? 200; this.minute = -1; this.inMinute = 0; this.verworfen = 0; this.zaehler = {}; this.jeMin = new Map(); }
    // MH-M Ü2 (Auftrag 2026-12-10-0919-ue2, Bauzettel bauzettel-zeitsprung-mh.md): e.t = Spielsekunde des Geschehens (nach einem Zeitsprung in der Vergangenheit).
    // Die Grenze gilt je Spielminute des Geschehens – ein Sprung über Tage verteilt seine Meldungen auf ihre Minuten, statt alle in die jetzige zu drücken (LM42).
    melde(art, e = {}) {
      const eigen = typeof e.t === 'number' && isFinite(e.t), m = eigen ? Math.floor(e.t / 60) : this.minute, n = m === this.minute ? this.inMinute : (this.jeMin.get(m) || 0);
      if (n >= this.grenze) { this.verworfen++; return null; }
      if (m === this.minute) this.inMinute++; else this.jeMin.set(m, n + 1);
      const ev = { nr: ++this.nr, art, x: e.x ?? 0, y: e.y ?? 0, staerke: e.staerke ?? 1, reichweite: e.reichweite ?? 30, dauer: e.dauer ?? 60, von: e.von ?? null, daten: e.daten ?? null };
      if (eigen) ev.t = e.t;
      this.neu.push(ev); return ev.nr;
    }
    hoere(fn, arten = null) { this.hoerer.push({ fn, arten: arten ? new Set(arten) : null }); }
    verteile(uhr) {
      const m = Math.floor(uhr.t / 60); if (m !== this.minute) { if (this.minute >= 0) this.jeMin.set(this.minute, this.inMinute); this.minute = m; this.inMinute = this.jeMin.get(m) || 0; this.jeMin.delete(m);
        if (this.jeMin.size > 20000) for (const k of this.jeMin.keys()) if (k < m - 10080) this.jeMin.delete(k); }   // Zählung je Minute bleibt eine Spielwoche (zweiter Prüfer Ü2a, Befund 4: vorher geleert → 200 + 200)
      this.aktiv = this.aktiv.filter(e => e.bis > uhr.t);
      const jetzt = this.neu; this.neu = [];
      for (const e of jetzt) {
        // MH-M Ü2: mit eigener Zeit (aus einem Sprung) gilt das Ereignis ab seiner Zeit; schon Abgelaufenes erreicht Hörer und Zähler, bleibt aber nicht aktiv
        const ab = e.t !== undefined && e.t < uhr.t ? e.t : uhr.t; e.seit = ab; e.bis = ab + e.dauer; if (e.bis > uhr.t) this.aktiv.push(e); this.zaehler[e.art] = (this.zaehler[e.art] || 0) + 1;
        for (const h of this.hoerer) if (!h.arten || h.arten.has(e.art)) h.fn(e);
      }
      return jetzt.length;
    }
    nahe(x, y, art = null) { return this.aktiv.filter(e => (!art || e.art === art) && Math.hypot(e.x - x, e.y - y) <= e.reichweite); }
  }

  // ---------- Plätze: erst belegen, dann hingehen (Grundsatz 3) ----------
  // Ein Platz: id, art (parken, haltestelle, tuer, bank, …), x, y, plaetze (wie viele gleichzeitig). Belegung verfällt, wenn der Besitzer nicht ankommt.
  class Plaetze {
    constructor(liste = []) { this.p = new Map(); for (const q of liste) this.neu(q); this.verfallen = 0; }
    neu(q) { this.p.set(q.id, { ...q, plaetze: q.plaetze ?? 1, belegt: new Map() }); }
    frei(id) { const q = this.p.get(id); return q ? q.plaetze - q.belegt.size : 0; }
    belege(id, wer, bisT) {                              // true, wenn belegt; bei Gleichstand (gleiche Runde) gewinnt die kleinere Nummer – deshalb vorher sortiert anfragen
      const q = this.p.get(id); if (!q || q.belegt.has(wer)) return !!q;
      if (q.belegt.size >= q.plaetze) return false; q.belegt.set(wer, { bis: bisT, da: false }); return true;
    }
    angekommen(id, wer) { const q = this.p.get(id); const b = q && q.belegt.get(wer); if (b) { b.da = true; b.bis = Infinity; } return !!b; }
    gib_frei(id, wer) { const q = this.p.get(id); if (q) q.belegt.delete(wer); }
    pflege(t) { for (const q of this.p.values()) for (const [w, b] of q.belegt) if (!b.da && b.bis < t) { q.belegt.delete(w); this.verfallen++; } }
    doppelt() { let n = 0; for (const q of this.p.values()) if (q.belegt.size > q.plaetze) n++; return n; }
    naechste(art, x, y, nurFrei = true, max = 8) {
      const r = []; for (const q of this.p.values()) if (q.art === art && (!nurFrei || q.belegt.size < q.plaetze)) r.push([Math.hypot(q.x - x, q.y - y), q.id]);
      r.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)); return r.slice(0, max);
    }
  }

  // ---------- Datenschicht: alle Tabellen an einer Stelle, mit Prüfung beim Laden (Gesamtplan Phase 3) ----------
  // Schema je Tabelle: { feld: 'zahl' | 'text' | 'liste' | 'ja' | '?zahl' … } – ein Fragezeichen heißt „darf fehlen“.
  class Daten {
    constructor() { this.t = {}; this.fehler = []; }
    lade(name, zeilen, schema, schluessel = 'id') {
      const typ = (v, s) => s === 'zahl' ? typeof v === 'number' && isFinite(v) : s === 'text' ? typeof v === 'string' : s === 'liste' ? Array.isArray(v) : s === 'ja' ? typeof v === 'boolean' || v === 0 || v === 1 : true;
      const map = new Map(); let i = 0;
      for (const z of zeilen) {
        for (const [f, s0] of Object.entries(schema)) {
          const darfFehlen = s0[0] === '?', s = darfFehlen ? s0.slice(1) : s0;
          if (z[f] === undefined || z[f] === null) { if (!darfFehlen) this.fehler.push(`${name}[${i}]: Feld ${f} fehlt`); }
          else if (!typ(z[f], s)) this.fehler.push(`${name}[${i}]: Feld ${f} ist kein ${s}`);
        }
        const k = z[schluessel] ?? i; if (map.has(k)) this.fehler.push(`${name}: ${schluessel} ${k} doppelt`); map.set(k, z); i++;
      }
      this.t[name] = map; return map;
    }
    get(name, id) { return this.t[name] && this.t[name].get(id); }
    alle(name) { return this.t[name] ? [...this.t[name].values()] : []; }
  }

  // ---------- Welt: hält Uhr, Ereignisse, Plätze, Daten und die Systeme in fester Reihenfolge ----------
  class Welt {
    constructor(o = {}) {
      this.saat = o.saat ?? 1; this.zufall = new Zufall(this.saat); this.uhr = new Uhr(o.uhr); this.ereignisse = new Ereignisse(o.ereignisse);
      this.plaetze = new Plaetze(o.plaetze || []); this.daten = o.daten || new Daten(); this.systeme = []; this.runde = 0; this.rest = 0; this.zeit_ms = {};
      this.spieler = { x: 0, y: 0, blick: 0, tempo: 0 }; this.springt = null;          // was die Systeme vom Spieler wissen dürfen (Ort, Blick)
    }
    melde_an(name, stufe, system) {                                // system: { schritt(dt, welt) } – optional pruefe(welt) liefert Zähler „soll 0“
      const r = REIHENFOLGE.indexOf(stufe); if (r < 0) throw new Error('Stufe unbekannt: ' + stufe);
      this.systeme.push({ name, stufe, r, n: this.systeme.length, s: system }); this.systeme.sort((a, b) => a.r - b.r || a.n - b.n);
      system.zufall = this.zufall.strang(name); return system;
    }
    schritt() {
      const dt = SCHRITT; this.uhr.weiter(dt); this.ereignisse.verteile(this.uhr); this.plaetze.pflege(this.uhr.t);
      const messen = typeof performance !== 'undefined';
      for (const e of this.systeme) { const a = messen ? performance.now() : 0; e.s.schritt(dt, this); if (messen) this.zeit_ms[e.name] = (this.zeit_ms[e.name] || 0) * 0.95 + (performance.now() - a) * 0.05; }
      this.runde++;
    }
    // aus der Bildschleife: echte Sekunden seit dem letzten Bild → so viele feste Runden, wie hineinpassen; Rest für das Zeichnen (zwischen zwei Runden)
    vorlauf(echt) {
      this.rest += Math.min(echt, MAX_RUNDEN_JE_BILD * SCHRITT); let n = 0;
      while (this.rest >= SCHRITT && n < MAX_RUNDEN_JE_BILD) { this.schritt(); this.rest -= SCHRITT; n++; }
      return { runden: n, anteil: this.rest / SCHRITT };
    }
    // MH-M Ü2: Zeitsprung von … bis … (Schlafen, Speichern, Arbeit, Uhr-Taste). Jedes System mit springe(von, bis, welt) rechnet den Sprung einmal zusammengefasst;
    // Systeme ohne springe rechnen wie bisher im folgenden Schritt nach. Während des Sprungs (und seines Schritts) steht welt.springt = { von, bis }; Uhr danach bis + eine Runde.
    // MH-M Ü2b: dann(welt) – was die Sprungstelle bei Uhr = bis erledigt (Ankunft, Ausstieg, Stufe fertig), nach den Systemen und vor dem Schritt (wie vorher: Uhr setzen, erledigen, Schritt)
    // o.schritt === false: ohne den Schritt danach (Taxi, Bus und Bahn setzten vorher nur die Uhr; der nächste Schritt kommt mit dem nächsten Bild)
    springe(sekunden, dann, o) {
      const von = this.uhr.t, bis = von + Math.max(0, sekunden); this.springt = { von, bis };
      this.uhr.t = bis;                                            // der Schritt danach rückt wie bisher eine Runde weiter (Sprungstellen vorher: Uhr setzen, dann schritt())
      try { for (const e of this.systeme) if (typeof e.s.springe === 'function') e.s.springe(von, bis, this); if (typeof dann === 'function') dann(this); if (!(o && o.schritt === false)) this.schritt(); }
      finally { this.springt = null; }
      return { von, bis };
    }
    laufe(spielsekunden) { const n = Math.round(spielsekunden / (SCHRITT * this.uhr.tempo)); for (let i = 0; i < n; i++) this.schritt(); return n; }
    laufe_echt(sekunden) { const n = Math.round(sekunden / SCHRITT); for (let i = 0; i < n; i++) this.schritt(); return n; }
    pruefe() { const z = { plaetze_doppelt: this.plaetze.doppelt() }; for (const e of this.systeme) if (e.s.pruefe) for (const [k, v] of Object.entries(e.s.pruefe(this))) z[e.name + '.' + k] = v; return z; }
    pruefsumme() {                                                 // Gleichlauf: Zustand aller Systeme als Zahl (jedes System liefert zustand() als Zahlenliste)
      let h = 0x811C9DC5; const mische = v => { const s = Math.round(v * 1000) | 0; h = Math.imul(h ^ s, 0x01000193) >>> 0; };
      mische(this.runde); mische(this.uhr.t); for (const e of this.systeme) if (e.s.zustand) for (const v of e.s.zustand()) mische(v); return h >>> 0;
    }
  }

  const K3 = { SCHRITT, MAX_RUNDEN_JE_BILD, SPIELSEK_JE_SEK, REIHENFOLGE, Zufall, wuerfel, Uhr, Ereignisse, Plaetze, Daten, Welt };
  if (typeof module !== 'undefined' && module.exports) module.exports = K3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, K3);
})(typeof window !== 'undefined' ? window : globalThis);
