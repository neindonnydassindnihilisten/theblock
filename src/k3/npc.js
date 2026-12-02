// THE BLOCK – NPC I für Karte 3: Ereignisse wahrnehmen (sehen, hören), Reaktionen je Typ, Zeugen (Gamedesign-Lauf 5, 25.11.2026, Auftrag 2026-11-25-2121-gamedesign;
// Bauzettel docs/plan/bauzettel-npc-gd.md). Läuft ohne Bild in Node und im Browser, Stufe 'leute' direkt nach den Läufern (src/k3/fuss.js), eigener Zufallsstrang 'npc'.
// Arbeitet auf den Läufern von fuss.js, ohne die Datei zu ändern: setzt nur Tempo (v) und Richtung (vor, s – ortsgleich) und hängt sich an der Instanz in weiter() und lage() ein.
// Vorbilder: GTA 3 (Angst, Jähzorn, Gesetzestreue je Figur; „Waffe in Sicht: ängstlich und gesetzestreu → fliehen oder melden; jähzornig → angreifen“; Ausweichen vor Autos),
// San Andreas (Ereignisse mit Rang, Entscheidungstabellen, „panische Person gesehen“, Rückkehr zum Alltag von selbst) – re3-studie.md 7.2, 11, 12. Kein Code aus alt/.
// Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4).
(function (wurzel) {
  'use strict';
  // Ereignisse, die Leute wahrnehmen: Hörweite und Sichtweite (m), Schwere 1–3 (Rang), Klasse (verbrechen → Zeugen)
  const ARTEN = {
    // AUSBAU-C Anfang (Paket C4, 29.11.2026, Auftrag 2026-11-29-1203-ausbau-c; Bauzettel docs/plan/bauzettel-kampfreaktion-ab.md): Taten aus dem Kampf (src/k3/kampfreaktion.js) – das Opfer ist kein Zeuge (daten.opfer)
    koerperverletzung: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' },
    schuesse: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'verbrechen' },
    toetung: { hoeren: 0, sehen: 40, schwere: 3, klasse: 'verbrechen' },
    // die Polizei schießt: eine Gefahr wie ein Schuss (zu einer Gefahr geht keiner hin, Zeugen gibt es nicht)
    polizei_schuss: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'gefahr' },
    // AUSBAU-C Ende
    // AUSBAU-C Anfang (Paket C8, 29.11.2026, Auftrag 2026-11-29-1655-ausbau-c; Bauzettel docs/plan/bauzettel-inventar-ab.md): mit großem Werkzeug ohne Tasche (verdaechtig) oder mit Sturmhaube (vermummt) gesehen (src/k3/inventar.js) – nur zu sehen, wie „bedrohung“
    verdaechtig: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' },
    vermummt: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' },
    // AUSBAU-C Ende
    // AUSBAU-C Anfang (Paket C10, 30.11.2026, Auftrag 2026-11-30-0637-ausbau-c; Bauzettel docs/plan/bauzettel-ermittlung-ab.md): verdächtiges Verhalten (src/k3/ermittlung.js) – vermummt vor einem offenen Laden, Waffe in der Hand; nur zu sehen wie „vermummt“
    verdaechtiges_verhalten: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' },
    // AUSBAU-C Ende
    ueberfall_laden: { hoeren: 25, sehen: 40, schwere: 3, klasse: 'verbrechen' },
    schutzgeld_gefordert: { hoeren: 4, sehen: 12, schwere: 1, klasse: 'verbrechen' },
    schutzgeld_abgeholt: { hoeren: 4, sehen: 12, schwere: 1, klasse: 'verbrechen' },
    geld_ueberfall_spieler: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' },
    streit: { hoeren: 25, sehen: 30, schwere: 1, klasse: 'streit' },
    gefahr: { hoeren: 150, sehen: 60, schwere: 3, klasse: 'gefahr' },             // Platzhalter für Schuss und Explosion: hört man in der Stadt weit (zweiter Prüfer, Lauf 5)
    panik: { hoeren: 8, sehen: 20, schwere: 2, klasse: 'panik' },
    // NPC II (Lauf 6, 26.11.2026, Bauzettel docs/plan/bauzettel-npc2-gd.md): der Spieler bedroht oder beraubt einen Läufer – das Opfer selbst ist kein Zeuge (daten.opfer)
    bedrohung: { hoeren: 8, sehen: 20, schwere: 1, klasse: 'verbrechen' },
    raub_passant: { hoeren: 15, sehen: 30, schwere: 2, klasse: 'verbrechen' },
    // AUSBAU-A Anfang (Paket A2, 27.11.2026, Auftrag 2026-11-27-2122-ausbau-a; Bauzettel docs/plan/bauzettel-arbeit-ab.md): was bei einem Job auf der Straße geschieht.
    // Klasse „job“: keine Zeugen, keine Meldung, keine Panik; die Gewichte der Reaktionen stehen je Art in g („einmischen“ = hingehen und kurz stehen: Kundschaft, Wartende).
    job_schicht: { hoeren: 0, sehen: 12, schwere: 1, klasse: 'job', g: { schauen: 30, ignorieren: 70 } },
    job_kundschaft: { hoeren: 0, sehen: 15, schwere: 1, klasse: 'job', g: { einmischen: 25, schauen: 15, ignorieren: 60 } },
    job_unbesetzt: { hoeren: 6, sehen: 15, schwere: 1, klasse: 'job', g: { gaffen: 30, schauen: 40, ignorieren: 30 } },
    // Paket A3 (28.11.2026, Auftrag 2026-11-28-1335-ausbau-a; Bauzettel docs/plan/bauzettel-kleinkram-ab.md): Flaschen aufheben, Liedanfang der Straßenmusik („gaffen“ = stehen bleiben und zuhören), Tagelohn am Tor.
    job_pfand: { hoeren: 0, sehen: 8, schwere: 1, klasse: 'job', g: { schauen: 20, ignorieren: 80 } },
    job_musik: { hoeren: 25, sehen: 15, schwere: 1, klasse: 'job', g: { gaffen: 25, schauen: 30, ignorieren: 45 } },
    job_tagelohn: { hoeren: 0, sehen: 12, schwere: 1, klasse: 'job', g: { schauen: 25, ignorieren: 75 } },
    // Paket A7a (Lauf 18, 30.11.2026, Auftrag 2026-11-30-0108-ausbau-a; Bauzettel docs/plan/bauzettel-kurier-ab.md): der Spieler gibt an einer Haustür ein Päckchen ab (wie Tagelohn: sehen 12 m, kurz schauen)
    job_kurier: { hoeren: 0, sehen: 12, schwere: 1, klasse: 'job', g: { schauen: 25, ignorieren: 75 } },
    // Paket A6a (28.11.2026, Auftrag 2026-11-28-1753-ausbau-a; Bauzettel docs/plan/bauzettel-ware-ab.md): der Spieler verkauft einem Läufer Ware – ein leises Verbrechen (nur wer es sieht);
    // der Kunde selbst ist kein Zeuge (daten.opfer); die Polizei hört es als Verbrechen (Schwere aus ihrem Vorgabewert 1)
    // Fassung 2 (zweiter Prüfer, Befund 18): sehen 20 m wie die Bedrohung – mit 10 m sah die Polizei es praktisch nie
    ticken: { hoeren: 0, sehen: 20, schwere: 1, klasse: 'verbrechen' }
    // AUSBAU-A Ende
  };
  const REGELN = {
    blickfeld_grad: 100, rundum_m: 3, nacht_von: 21, nacht_bis: 6, nacht_faktor: 0.6, wand_hoeren: 0.5, beschreibung_m: 25,
    dauer: { schauen: [2, 4], gaffen: [15, 40], fliehen: [8, 15], melden: [60, 60], einmischen: [40, 40] }, einmischen_steht_s: 20, einmischen_nah_m: 5,
    fliehen_v: [3.5, 5], fliehen_v_alt: 2.2, melden_v: 1.8, einmischen_v: 1.4, tuer_nah_m: 25, tuer_anteil: 0.4, tuer_min_m: 10, weg_voraus_m: 10,
    streit_k: 3, alt_angst: 15, streuung: 15,
    auto: { v_min: 4, umkreis_m: 15, vorlauf_s: 1.5, nah_m: 2.5, hoeren_m: 12, dauer_s: 3, schwere: 4, sprung_v: 70, seite_m: 1.0, seite_v: 3, gleich: 0.7 },   // Rang 4: körperliche Reaktion vor allem anderen (San Andreas, erster Rang)
    panik_reichweite: 20, panik_echt_s: 5, panik_ab_schwere: 2, melden_echt_s: 60, zeugen_halten_s: 86400
  };
  // Gruppen der Belegung (San Andreas) → Angst, Jähzorn, Gesetzestreue [Mann, Frau] nach GTA Vice City pedstats.dat (Zuordnung nach typen.md, Vorschlag)
  const PROFIL = {
    'Arbeiter': [[30, 70, 50], [30, 70, 50]],                 // TOUGH_GUY / TOUGH_GIRL
    'Geschäftsleute': [[35, 60, 60], [30, 60, 60]],           // SUIT_GUY / SUIT_GIRL
    'Nachtschwärmer': [[45, 30, 30], [45, 30, 30]],           // STREET_GUY / STREET_GIRL
    'Landleute': [[65, 30, 70], [65, 30, 70]],                // SENSIBLE_GUY / SENSIBLE_GIRL
    'Strandleute': [[52, 60, 60], [59, 30, 30]],              // BEACH_GUY / BEACH_GIRL
    'Parkleute': [[40, 10, 40], [80, 10, 40]],                // OLD_GUY / OLD_GIRL
    'Wohlhabende': [[35, 60, 60], [30, 60, 60]],              // SUIT
    'Normale': [[65, 30, 70], [65, 30, 70]],                  // SENSIBLE
    'Arme': [[45, 30, 30], [45, 30, 30]],                     // STREET
    'Prostituierte': [[40, 20, 40], [40, 20, 40]],            // PROSTITUTE
    'Kriminelle': [[30, 55, 10], [30, 55, 10]]                // CRIMINAL
  };
  const BEWEGT = { fliehen: 1, melden: 1, einmischen: 1 }, STEHT = { gaffen: 1, schauen: 1 };
  const ZELLE = 16;

  class Npc {
    constructor(F, o = {}) {
      this.wuerfel = o.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel); if (!this.wuerfel) throw new Error('Npc braucht wuerfel aus fundament.js (o.wuerfel)');
      this.F = F; this.o = o; this.R = REGELN; this.daten = o.daten; this.beleg = o.beleg; this.gegend = o.gegend || (() => 'Wohnen normal');
      this.offen = new Set((this.daten && this.daten.offene_tueren) || []); this.v_alt = null;
      this.r = new Map(); this.zeugen = []; this.warte = []; this.welt = null; this.saat = 1; this.runde = 0; this.sp_alt = null;
      this.z = { ereignisse: 0, wahrgenommen: 0, reaktionen: 0, je: {}, ausweichen: 0, panik: 0, zeugen: 0, melden: 0 };
      // Wände in einem Gitter (Grundrisse der Körper am Boden, art/karte3/npc-daten.json)
      this.git = new Map();
      for (const p of (this.daten && this.daten.waende) || []) for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        for (let gx = Math.floor(Math.min(a[0], b[0]) / ZELLE); gx <= Math.floor(Math.max(a[0], b[0]) / ZELLE); gx++)
          for (let gy = Math.floor(Math.min(a[1], b[1]) / ZELLE); gy <= Math.floor(Math.max(a[1], b[1]) / ZELLE); gy++) { const k = gx * 100003 + gy; (this.git.get(k) || this.git.set(k, []).get(k)).push([a[0], a[1], b[0], b[1]]); }
      }
      // Haken an der Instanz der Läufer (fuss.js bleibt unverändert): Wahl am Knoten und Blickrichtung
      const weiter0 = F.weiter.bind(F), lage0 = F.lage.bind(F); this.lage0 = lage0;
      F.weiter = (m, k) => { if (m.seite_npc !== undefined) { m.seite = m.seite_npc; delete m.seite_npc; } const r = this.r.get(m.nr); return r && BEWEGT[r.art] && !r.da ? this.weg(m, k, r) : weiter0(m, k); };
      F.lage = m => {
        const q = lage0(m), r = this.r.get(m.nr);
        if (r && (STEHT[r.art] || (r.art === 'einmischen' && r.da)) && F.K[m.e][2] !== 'uebergang' && Math.hypot(r.x - q.x, r.y - q.y) > 0.01) q.a = Math.atan2(r.y - q.y, r.x - q.x);
        return q;
      };
    }
    verbinde(welt) { this.welt = welt; this.saat = welt.saat; welt.ereignisse.hoere(e => this.warte.push(e), Object.keys(ARTEN)); }
    // ---------- Sicht: freie Strecke, keine Wand dazwischen ----------
    frei(ax, ay, bx, by) {
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 4) + 1, ges = new Set(), rx = bx - ax, ry = by - ay;
      for (let i = 0; i <= n; i++) {
        const cx = Math.floor((ax + rx * i / n) / ZELLE), cy = Math.floor((ay + ry * i / n) / ZELLE);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const k = (cx + dx) * 100003 + cy + dy; if (ges.has(k)) continue; ges.add(k);
          for (const c of this.git.get(k) || []) {
            const sx = c[2] - c[0], sy = c[3] - c[1], den = rx * sy - ry * sx; if (Math.abs(den) < 1e-12) continue;
            const t = ((c[0] - ax) * sy - (c[1] - ay) * sx) / den, u = ((c[0] - ax) * ry - (c[1] - ay) * rx) / den;
            if (t > 1e-6 && t < 1 - 1e-6 && u >= 0 && u <= 1) return false;
          }
        }
      }
      return true;
    }
    nacht(stunde) { return stunde >= this.R.nacht_von || stunde < this.R.nacht_bis; }
    // was eine Figur an Ort q (mit Blick q.a) von einem Ereignis der Art art am Ort (ox, oy) wahrnimmt
    nimmt_wahr(q, ox, oy, art, stunde) {
      const A = ARTEN[art], d = Math.hypot(ox - q.x, oy - q.y), sw = A.sehen * (this.nacht(stunde) ? this.R.nacht_faktor : 1);
      if (d > Math.max(sw, A.hoeren)) return { sah: false, hoerte: false, d };
      let w = Math.atan2(oy - q.y, ox - q.x) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 180 / Math.PI;
      const f = this.frei(q.x, q.y, ox, oy);
      return { sah: d <= sw && (d <= this.R.rundum_m || w <= this.R.blickfeld_grad) && f, hoerte: d <= A.hoeren * (f ? 1 : this.R.wand_hoeren), d };
    }
    // ---------- Eigenschaften je Läufer (fest je Läufer und Saat; nutzt nicht den Zufallsstrang) ----------
    ziehe_gruppe(gegend, werktag, fenster, schluessel) {
      const G = this.beleg && this.beleg.gegenden[gegend], z = G ? (werktag ? G.werktag : G.wochenende)[fenster].slice(6) : null;
      const s = z ? z.reduce((a, b) => a + b, 0) : 0; if (!s) return 'Normale';
      let u = this.wuerfel(this.saat, 'npc-gruppe', schluessel) * s;
      for (let i = 0; i < z.length; i++) { u -= z[i]; if (u < 0) return this.beleg.gruppen[i]; }
      return this.beleg.gruppen[z.length - 1];
    }
    profil(m) {
      if (m.npc) return m.npc;
      const W = this.wuerfel, q = this.lage0(m), U = this.welt ? this.welt.uhr : { werktag: true, fenster: 6 };
      const gruppe = this.ziehe_gruppe(this.gegend(q.x, q.y), U.werktag, U.fenster, m.nr), frau = W(this.saat, 'npc-frau', m.nr) < 0.5, b = (PROFIL[gruppe] || PROFIL.Normale)[frau ? 1 : 0];
      const A = this.daten.alter, ua = W(this.saat, 'npc-alter', m.nr);
      const alter = gruppe === 'Parkleute' ? 'alt' : ua < A.jung ? 'jung' : ua > 1 - A.alt ? 'alt' : 'mittel';
      const st = k => (W(this.saat, 'npc-' + k, m.nr) * 2 - 1) * this.R.streuung, cl = v => Math.max(0, Math.min(100, Math.round(v)));
      m.npc = { gruppe, frau, alter, angst: cl(b[0] + st('angst') + (alter === 'alt' && gruppe !== 'Parkleute' ? this.R.alt_angst : 0)), jaehzorn: cl(b[1] + st('jaehzorn')), gesetz: cl(b[2] + st('gesetz')) };
      return m.npc;
    }
    // ---------- Wahl der Reaktion (Entscheidungstabelle als Gewichte) ----------
    gewichte(p, art, w) {
      const A = ARTEN[art], alt = p.alter === 'alt', g = {};
      // AUSBAU-A (Paket A2): Job-Ereignisse – feste Gewichte je Art, unabhängig von Angst und Jähzorn
      if (A.klasse === 'job') return Object.assign({}, A.g);
      if (A.klasse === 'panik') { g.fliehen = p.angst * 0.8; g.gaffen = (100 - p.angst) * 0.2; g.schauen = 30; g.ignorieren = 20; return g; }
      if (A.klasse === 'streit') {
        g.einmischen = alt || !w.sah ? 0 : (p.jaehzorn * 0.5 + (100 - p.angst) * 0.5) * this.R.streit_k; g.gaffen = (100 - p.angst) * 0.5; g.fliehen = p.angst * 0.2; g.schauen = 20; g.ignorieren = 25 + (w.sah ? 0 : 20);
        return g;
      }
      const s = A.schwere, nah = 1 - Math.min(1, w.d / A.sehen);
      g.fliehen = p.angst * s / 3 * (0.5 + nah);
      g.melden = A.klasse === 'verbrechen' ? p.gesetz * 0.5 * (w.sah ? 1 : 0.6) : 0;
      g.einmischen = alt || A.klasse === 'gefahr' ? 0 : p.jaehzorn * (1 - p.angst / 100) * [1, 0.6, 0.25][s - 1] * 0.5;   // zu einer Gefahr (Schuss, Explosion) geht keiner hin
      g.gaffen = (100 - p.angst) * 0.4 * (s >= 3 ? 0.5 : 1); g.schauen = 20; g.ignorieren = s === 1 ? 30 : 5;
      return g;
    }
    wahl(p, art, w) { const g = this.gewichte(p, art, w), paare = Object.entries(g).filter(e => e[1] > 0); return this.zufall.gewichtet(paare); }
    // ---------- Ereignis verarbeiten: erst alle wahrnehmen, dann melden (Protokoll), dann reagieren ----------
    verarbeite(e) {
      const A = ARTEN[e.art], L = e.daten && e.daten.laden && this.daten && this.daten.laeden ? this.daten.laeden[e.daten.laden] : null;
      const ort = e.von === 'betriebe' && L ? [L[0], L[1]] : [e.x, e.y], stunde = this.welt.uhr.stunde, liste = [];
      this.z.ereignisse++;
      const alt_t = this.welt.uhr.t - this.R.zeugen_halten_s; if (this.zeugen.length && this.zeugen[0].t < alt_t) this.zeugen = this.zeugen.filter(q => q.t >= alt_t);   // Zeugen eines Spieltags bleiben (nichts hängt für immer)
      for (const m of this.F.leute) {
        if (e.art === 'panik' && e.daten && e.daten.nr === m.nr) continue;
        if (e.daten && e.daten.opfer === m.nr) continue;
        const q = this.F.lage(m), w = this.nimmt_wahr(q, ort[0], ort[1], e.art, stunde); if (!w.sah && !w.hoerte) continue;
        const cur = this.r.get(m.nr); let reaktion = cur && cur.schwere >= A.schwere ? 'beschaeftigt' : this.wahl(this.profil(m), e.art, w);
        // NPC II (Lauf 6): wer eingeschüchtert oder bestochen ist, schweigt – er sieht weg, statt die Polizei zu rufen
        if (reaktion === 'melden' && this.o.schweigt && this.o.schweigt(m)) reaktion = 'ignorieren';
        liste.push({ m, q, nr: m.nr, sah: w.sah, hoerte: w.hoerte, d: w.d, reaktion });
      }
      if (this.o.protokoll) this.o.protokoll(e, ort, liste.map(l => ({ nr: l.nr, sah: l.sah, hoerte: l.hoerte, d: l.d, reaktion: l.reaktion })));
      for (const l of liste) {
        this.z.wahrgenommen++;
        if (A.klasse === 'verbrechen') {
          this.zeugen.push({ ereignis: e.nr, art: e.art, nr: l.nr, sah: l.sah, hoerte: l.hoerte, d: Math.round(l.d * 10) / 10, beschreibung: l.sah && l.d <= this.R.beschreibung_m, reaktion: l.reaktion, will_melden: l.reaktion === 'melden', x: l.q.x, y: l.q.y, t: this.welt.uhr.t });
          this.z.zeugen++;
          if (l.reaktion === 'melden') { this.z.melden++; this.welt.ereignisse.melde('zeuge_will_melden', { x: l.q.x, y: l.q.y, reichweite: 0, dauer: this.R.melden_echt_s * this.welt.uhr.tempo, von: 'npc', daten: { ereignis: e.nr, art: e.art, nr: l.nr, beschreibung: l.sah && l.d <= this.R.beschreibung_m } }); }
        }
        if (l.reaktion === 'ignorieren' || l.reaktion === 'beschaeftigt') continue;
        this.starte(l.m, l.reaktion, A.schwere, ort, e.nr);
        if (l.reaktion === 'fliehen' && A.klasse !== 'panik' && A.schwere >= this.R.panik_ab_schwere) { this.z.panik++; this.welt.ereignisse.melde('panik', { x: l.q.x, y: l.q.y, reichweite: this.R.panik_reichweite, dauer: this.R.panik_echt_s * this.welt.uhr.tempo, von: 'npc', daten: { ursprung: e.nr, nr: l.nr } }); }
      }
    }
    starte(m, art, schwere, ort, ev, dauer = null) {
      const alt = this.r.get(m.nr), v0 = alt ? alt.v0 : m.v, p = this.profil(m), D = this.R.dauer[art], z = this.zufall;
      const v = art === 'fliehen' ? (p.alter === 'alt' ? this.R.fliehen_v_alt : z.zwischen(this.R.fliehen_v[0], this.R.fliehen_v[1])) : art === 'melden' ? Math.max(v0, this.R.melden_v) : art === 'einmischen' ? Math.max(v0, this.R.einmischen_v) : 0;
      const q = this.lage0(m), r = { art, ev, schwere, x: ort[0], y: ort[1], t: 0, dauer: dauer ?? z.zwischen(D[0], D[1]), v0, v, da: false, nah: Math.hypot(q.x - ort[0], q.y - ort[1]) <= this.R.tuer_nah_m };
      this.r.set(m.nr, r); this.z.reaktionen++; this.z.je[art] = (this.z.je[art] || 0) + 1;
      // umdrehen, wenn die Richtung nicht passt (ortsgleich: s = Länge − s); nie auf einem Übergang
      const K = this.F.K[m.e];
      // nur auf Gehweg und Weg (dort hält der Läufer seine Seite m.seite; auf Ecke und Tür liegt er fest 0,3 m daneben); die Seite wird gespiegelt, damit er am Ort bleibt, und am nächsten Knoten zurückgesetzt
      // dazu am Bordstein vor einem Übergang (wartet, s = 0): dann zurück zum Knoten, an dem er steht (die feste Seite 0,3 m wechselt dabei, wie beim Umdrehen nach 40 s in fuss.js)
      const bord = K[2] === 'uebergang' && m.s === 0 && !m.quert;
      if (BEWEGT[art] && (K[2] === 'gehweg' || K[2] === 'weg' || bord) && m.s < K[3]) {
        const hin = Math.cos(q.a) * (ort[0] - q.x) + Math.sin(q.a) * (ort[1] - q.y);          // > 0: geht auf den Ort zu
        if ((art === 'einmischen') ? hin < 0 : hin > 0) { m.vor = !m.vor; m.s = Math.max(0, K[3] - m.s); if (!bord) { if (m.seite_npc === undefined) m.seite_npc = m.seite; m.seite = -m.seite; } }
      }
      this.setze(m, r);
    }
    setze(m, r) { m.v = STEHT[r.art] || (r.art === 'einmischen' && r.da) ? (this.F.K[m.e][2] === 'uebergang' ? r.v0 : 0) : r.v; }
    // Wahl am Knoten während einer Reaktion: weg vom Ort (fliehen, melden) oder hin (einmischen); fliehen nah am Ort gern ins Haus
    weg(m, k, r) {
      const F = this.F, alle = F.nb[k].filter(i => i !== m.e); if (!alle.length) return { e: m.e, vor: !m.vor };
      // Punkt auf der Kante, ein Stück vom Knoten weg (fliehen: 10 m; einmischen: so weit, wie der Ort vom Knoten entfernt ist) – die Kante als Ganzes kann am Ort vorbeiführen
      const K0 = F.P[k], dk = Math.hypot(K0[0] - r.x, K0[1] - r.y);
      const ende = i => { const e = F.K[i], Z = F.P[e[0] === k ? e[1] : e[0]], l = Math.max(0.01, Math.hypot(Z[0] - K0[0], Z[1] - K0[1])), s = Math.min(l, r.art === 'einmischen' ? dk : this.R.weg_voraus_m) / l; return [K0[0] + (Z[0] - K0[0]) * s, K0[1] + (Z[1] - K0[1]) * s]; };
      // fliehen: nah am Ort (Knoten bis 25 m) in eine offene Tür (Haus mit Laden), die mindestens 10 m vom Ort liegt – nicht in das Haus, in dem es passiert
      if (r.art === 'fliehen' && dk <= this.R.tuer_nah_m) { const t = alle.filter(i => F.K[i][2] === 'tuer' && this.offen.has(F.K[i][0]) && Math.hypot(F.P[F.K[i][0]][0] - r.x, F.P[F.K[i][0]][1] - r.y) >= this.R.tuer_min_m); if (t.length && this.zufall.zahl() < this.R.tuer_anteil) { const i = t[this.zufall.ganz(t.length)]; return { e: i, vor: F.K[i][0] === k }; } }
      let wahl = alle.filter(i => F.K[i][2] !== 'tuer' && F.K[i][2] !== 'uebergang'); if (!wahl.length) wahl = alle.filter(i => F.K[i][2] !== 'tuer'); if (!wahl.length) wahl = alle;
      let best = null, bd = 0;
      for (const i of wahl) { const p = ende(i), d = Math.hypot(p[0] - r.x, p[1] - r.y), s = r.art === 'einmischen' ? -d : d; if (best === null || s > bd) { best = i; bd = s; } }
      return { e: best, vor: F.K[best][0] === k };
    }
    ende(m, r) { m.v = r.v0; this.r.delete(m.nr); }
    // ---------- Auto des Spielers hält auf einen Läufer zu ----------
    autos(welt) {
      const sp = welt.spieler, U = this.R.auto, jetzt = this.runde;
      const alt = this.sp_alt; this.sp_alt = { x: sp.x, y: sp.y, n: jetzt }; if (!alt) return;
      const dt = (jetzt - alt.n) / 30, vx = (sp.x - alt.x) / dt, vy = (sp.y - alt.y) / dt, v = Math.hypot(vx, vy);
      const va = this.v_alt; this.v_alt = { vx, vy, v };
      // zwei Messungen hintereinander schnell und in dieselbe Richtung: ein Sprung oder Einsteigen (ein einzelner Ortswechsel) zählt nicht als Fahrt
      const imAuto = this.o.im_auto ? this.o.im_auto() : !!sp.auto; if (!imAuto || v < U.v_min || v > U.sprung_v || !va || va.v < U.v_min || va.v > U.sprung_v || (vx * va.vx + vy * va.vy) < U.gleich * v * va.v) return;
      for (const m of this.F.leute) {
        const q = this.F.lage(m), rx = q.x - sp.x, ry = q.y - sp.y, d = Math.hypot(rx, ry); if (d > U.umkreis_m) continue;
        const t = (rx * vx + ry * vy) / (v * v); if (t < 0 || t > U.vorlauf_s) continue;
        if (Math.hypot(rx - vx * t, ry - vy * t) > U.nah_m) continue;
        const cur = this.r.get(m.nr); if (cur && cur.schwere >= U.schwere) continue;
        let w = Math.atan2(-ry, -rx) - q.a; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 180 / Math.PI;
        const f = this.frei(q.x, q.y, sp.x, sp.y), sieht = f && (d <= this.R.rundum_m || w <= this.R.blickfeld_grad), hoert = d <= U.hoeren_m * (f ? 1 : this.R.wand_hoeren);
        if (!sieht && !hoert) continue;
        this.z.ausweichen++;
        // zur Seite (GTA 3: Schritt zur Seite): auf dem Gehweg die Seite, die weiter von der Bahn des Autos weg liegt; fährt das Auto quer zum Gehweg, hilft das nicht – dann weg
        const K = this.F.K[m.e], nx = -vy / v, ny = vx / v, wx = -Math.sin(q.a), wy = Math.cos(q.a), quer = wx * nx + wy * ny, seite = rx * nx + ry * ny;
        if ((K[2] === 'gehweg' || K[2] === 'weg') && Math.abs(quer) > 0.5) {
          const alt = this.r.get(m.nr), v0 = alt ? alt.v0 : m.v, ziel = (seite * quer >= 0 ? 1 : -1) * U.seite_m;
          if (m.seite_npc === undefined) m.seite_npc = m.seite;
          this.r.set(m.nr, { art: 'ausweichen', ev: 0, schwere: U.schwere, x: sp.x, y: sp.y, t: 0, dauer: U.dauer_s, v0, v: v0, ziel, da: false }); this.z.reaktionen++; this.z.je.ausweichen = (this.z.je.ausweichen || 0) + 1;
        } else this.starte(m, 'fliehen', U.schwere, [sp.x, sp.y], 0, U.dauer_s);
      }
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++;
      const da = new Map(); for (const m of this.F.leute) da.set(m.nr, m);
      for (const nr of [...this.r.keys()]) if (!da.has(nr)) this.r.delete(nr);          // durch eine Tür ins Haus oder aus der Blase: Reaktion endet (der Zeugen-Eintrag bleibt)
      const w = this.warte; this.warte = []; for (const e of w) this.verarbeite(e);
      if (this.runde % 3 === 0) this.autos(welt);
      for (const [nr, r] of [...this.r]) {
        const m = da.get(nr); if (!m) continue; r.t += dt;
        if (r.art === 'ausweichen') { const d = r.ziel - m.seite, sch = this.R.auto.seite_v * dt; m.seite += Math.abs(d) <= sch ? d : Math.sign(d) * sch; }
        if (r.art === 'einmischen' && !r.da) { const q = this.lage0(m); if (Math.hypot(q.x - r.x, q.y - r.y) <= this.R.einmischen_nah_m) { r.da = true; r.t_da = r.t; } }
        const fertig = r.art === 'einmischen' ? (r.da && r.t - r.t_da >= this.R.einmischen_steht_s) || r.t >= r.dauer : r.t >= r.dauer;
        if (fertig) this.ende(m, r); else this.setze(m, r);
      }
    }
    pruefe() { let ohne = 0; const da = new Set(this.F.leute.map(m => m.nr)); for (const nr of this.r.keys()) if (!da.has(nr)) ohne++; return { reaktion_ohne_laeufer: ohne }; }
    zustand() {
      const z = [this.z.ereignisse, this.z.wahrgenommen, this.z.reaktionen, this.z.ausweichen, this.z.panik, this.z.zeugen, this.z.melden, this.r.size];
      for (const m of this.F.leute) { const q = this.lage0(m); z.push(m.nr, q.x, q.y, m.v); }
      return z;
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-npc.cjs)
  function probelauf(K3, N3, Fuss, Blase, k3f, daten, beleg, viertel, wd, saat = 5) {
    const W = new K3.Welt({ saat }); W.uhr.stelle(10);
    const gegend = (x, y) => Blase.prototype.gegend.call({ viertel }, x, y);
    const L = wd.laeden.filter(l => l.art === 'kiosk' && daten.laeden[l.id] && daten.laeden[l.id][2]).sort((a, b) => a.id < b.id ? -1 : 1)[0], T = daten.laeden[L.id];
    W.spieler = { x: T[0], y: T[1], blick: 0 };
    const V = { phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null };
    const F = new Fuss(k3f, V, { zufall: W.zufall.strang('fuss'), blase: { beleg, gegend }, faktor: 3 }); W.melde_an('fuss', 'leute', F);
    const n = new N3.Npc(F, { daten, beleg, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
    W.laufe_echt(1);
    W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: L.id } }); W.laufe_echt(20);
    W.ereignisse.melde('streit', { x: T[0], y: T[1], reichweite: 30, dauer: 60, von: 'spieler' }); W.laufe_echt(30);
    W.ereignisse.melde('gefahr', { x: T[0], y: T[1], reichweite: 60, dauer: 60, von: 'spieler' }); W.laufe_echt(30);
    return { summe: W.pruefsumme(), reaktionen: n.z.reaktionen, zeugen: n.zeugen.length };
  }

  const N3 = { Npc, ARTEN, REGELN, PROFIL, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = N3;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Npc3: N3 });
})(typeof window !== 'undefined' ? window : globalThis);
