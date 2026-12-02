// THE BLOCK – NPC II für Karte 3: Beförderung Namenloser zu Benannten, Erinnerung, Beziehungen, Gerüchte je Viertel, Ansprechen / Bedrohen / Berauben / Bestechen,
// Leute untereinander (Plaudern), Benannte sichtbar (Gamedesign-Lauf 6, 26.11.2026, Auftrag 2026-11-26-0019-gamedesign; Bauzettel docs/plan/bauzettel-npc2-gd.md).
// Läuft ohne Bild in Node und im Browser, Stufe 'leute' nach den Läufern (fuss.js) und NPC I (npc.js), eigener Zufallsstrang 'npc2'.
// Sitzt auf NPC I (Profil m.npc, starte(), Zeugenliste, Reaktionen r) und den Läufern, ohne fuss.js oder leute.js zu ändern: hängt sich an der Instanz in weiter() und lage() ein,
// setzt nur Tempo (v) und legt Läufer mit neu() an bzw. nimmt sie mit entferne() weg. Abhängigkeiten kommen als Übergabe (F68), nicht über Pfade.
// Vorbilder: San Andreas (Beziehungen je Typ, Ereignisse an Freunde weitersagen, Reaktion je Auslöser – re3-studie.md 12, 35), RDR 2 (ansprechen, Gedächtnis – vorbilder.md).
// Alle Zahlen: entschieden nach Vorschlag, 25.–27.11., kippbar (Bauzettel Abschnitt 4). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    max: 3000, wohnung_m: 300, kontakt_m: 3, beschreibung_m: 25, bezeugt_s: 86400,
    erinnerung: { sah: -10, freundlich: 5, bedroht: -40, beraubt: -60, bestochen: 10, abgelehnt: -10, grenze: 100, halb_tage: 7, freund_anteil: 0.5 },
    taeter_spieler: ['ueberfall_laden', 'schutzgeld_gefordert', 'schutzgeld_abgeholt', 'bedrohung', 'raub_passant'],
    schwere: { ueberfall_laden: 3, schutzgeld_gefordert: 1, schutzgeld_abgeholt: 1, bedrohung: 1, raub_passant: 2, geld_ueberfall_spieler: 2 },   // die Verbrechen aus NPC I (Zeugen)
    geruecht: { je_sehendem: 2, max_je_tat: 20, tragen: 2, deckel: 0.5, halb_tage: 7, vorfall_tage: 7, max: 100 },
    hoerensagen_mag: -20, hoerensagen_angst: 10,
    steht_s: 4, schweigt_tage: { eingeschuechtert: 7, bestochen: 14 },
    beute_dm: { arm: [5, 40], einfach: [20, 120], wohlhabend: [50, 300] },
    bestechen: { grund: 10, gesetz: 0.5, faktor: [0.8, 1.2], mag_unter: -30, mag_mal: 2, melden_ab_gesetz: 60 },
    ereignis: { bedrohung: 20, raub_passant: 30 }, ereignis_s: 60, leer_bis_tagesende: true,
    plaudern: { abstand_m: 2, dauer: [8, 20], pause_s: 120, freunde: 0.5, fremd: 0.01 },
    sichtbar: { ring: [35, 110], erste_m: 15, unterwegs_m: 30, draussen_m: 60, je_pruefung: 4, sperre_s: 600 },
    freunde_block: 4, freund_hilft_m: 30, nachholen_tage: 365
  };
  // AUSBAU-C Anfang (Paket C4, 29.11.2026, Auftrag 2026-11-29-1203-ausbau-c; Bauzettel docs/plan/bauzettel-kampfreaktion-ab.md): die Taten aus dem Kampf sind Taten des Spielers
  // (Zeugen merken es sich, Gerücht, Bestechung nach Schwere – dieselbe Schwere wie in NPC I)
  REGELN.taeter_spieler.push('koerperverletzung', 'schuesse', 'toetung'); Object.assign(REGELN.schwere, { koerperverletzung: 2, schuesse: 3, toetung: 3 });
  // AUSBAU-C Ende
  const klasse = a => a < 25 ? 'jung' : a >= 60 ? 'alt' : 'mittel';
  const innen = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const kopie = o => JSON.parse(JSON.stringify(o));
  const ZH = 100;

  class Npc2 {
    constructor(F, N, o = {}) {
      this.wuerfel = o.wuerfel || (wurzel.K3 && wurzel.K3.wuerfel); if (!this.wuerfel) throw new Error('Npc2 braucht wuerfel aus fundament.js (o.wuerfel)');
      this.Leute = o.Leute || (wurzel.K3 && wurzel.K3.Leute3 && wurzel.K3.Leute3.Leute); if (!this.Leute) throw new Error('Npc2 braucht Leute aus leute.js (o.Leute)');
      this.F = F; this.N = N; this.o = o; this.R = REGELN; this.D = o.daten; this.G = o.geld || null; if (o.max !== undefined) this.R = Object.assign({}, REGELN, { max: o.max });
      this.mit_plaudern = o.plaudern !== false; this.mit_benannten = o.benannte !== false;
      this.welt = null; this.saat = 1; this.runde = 0; this.tag = null; this.pruef_n = 0;
      this.pers = new Map(this.D.personen.map(p => [p.id, p])); this.ben = new Map(); this.befoerderte = []; this.nr2id = new Map();
      // AUSBAU-A (Paket A1): Schweigen als Zahl je Läufer-Nummer (bis zu welcher Spielzeit), für Kontakte ohne Akte (Obergrenze der Benannten erreicht)
      this.still_nr = new Map();
      this.geruecht = this.D.viertel.map(() => 0); this.offen = []; this.weitersagen = [];
      this.plausch = new Map(); this.steht = new Map(); this.letzt = new Map(); this.sicht = new Map(); this.zust = new Map(); this.sperre = new Map();
      this.z = { befoerdert: 0, voll: 0, angesprochen: 0, bedroht: 0, beraubt: 0, bestochen: 0, abgelehnt: 0, plaudern: 0, erschienen: 0, ab: 0, beute_pf: 0, getragen: 0 };
      // Hintergrund-Häuser im Gitter (Wohnung der Beförderten)
      this.hgit = new Map(); for (const h of this.D.haeuser) { const k = Math.floor(h[1] / ZH) * 100003 + Math.floor(h[2] / ZH); (this.hgit.get(k) || this.hgit.set(k, []).get(k)).push(h); }
      // Vorbilder je Viertel, Schicht, Altersklasse (ohne Crews)
      this.vb = new Map(); const vbAdd = (k, p) => (this.vb.get(k) || this.vb.set(k, []).get(k)).push(p);
      for (const p of this.D.personen) if (!p.crew) { const a = klasse(p.alter); vbAdd(p.viertel + '|' + p.schicht + '|' + a, p); vbAdd(p.viertel + '||' + a, p); vbAdd(p.viertel + '||', p); vbAdd('||', p); }
      // Beziehungen: Gruppen gleiche Arbeit, Kneipe, Wohnung; Freunde = die Leute desselben Vierers einer Gruppe (beidseitig, höchstens 3 × 3)
      this.gruppen = new Map(); const W = this.wuerfel;
      for (const p of [...this.D.personen].sort((a, b) => W('npc2-freund', a.id) - W('npc2-freund', b.id) || (a.id < b.id ? -1 : 1))) for (const k of this.schluessel(p)) this.gruppe(k).push(p.id);
      // Haken an der Instanz der Läufer (über den Haken von NPC I): Wahl am Knoten für Benannte, Blick beim Plaudern und Stehen
      const weiter0 = F.weiter.bind(F), lage0 = F.lage.bind(F); this.lage0 = lage0;
      F.weiter = (m, k) => this.weiter(m, k, weiter0);
      F.lage = m => { const q = lage0(m), h = this.plausch.get(m.nr) || this.steht.get(m.nr); if (!h) return q;
        let z = null; if (h.mit === 'spieler') z = this.welt && this.welt.spieler; else { const o2 = this.F.leute.find(x => x.nr === h.mit); z = o2 ? lage0(o2) : null; }
        if (z && Math.hypot(z.x - q.x, z.y - q.y) > 0.01) q.a = Math.atan2(z.y - q.y, z.x - q.x); return q; };
      // Zeugen aus NPC I: nach jedem Ereignis die Liste der Wahrnehmenden (verarbeitet in der eigenen Runde, nach NPC I)
      // AUSBAU-A (Paket A1): fragt mit dem Läufer (oder nur seiner Nummer) – Benannte über die Akte, Namenlose über die Zahl
      N.o.schweigt = m => this.schweigt_laeufer(m);
      const p0 = N.o.protokoll; N.o.protokoll = (e, ort, liste) => { if (p0) p0(e, ort, liste); if (this.R.schwere[e.art] !== undefined) this.offen.push({ e, ort, liste }); };
    }
    verbinde(welt) { this.welt = welt; this.saat = welt.saat; }
    schluessel(p) { const k = []; if (p.arbeit) k.push('A:' + p.arbeit); if (p.kneipe) k.push('K:' + p.kneipe); if (p.wohnung) k.push('W:' + p.wohnung); return k; }
    gruppe(k) { return this.gruppen.get(k) || this.gruppen.set(k, []).get(k); }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    // ---------- Benannte: Datensatz, Erinnerung ----------
    rec(id) { return this.ben.get(id) || (this.pers.has(id) ? this.neu_rec(id) : null); }
    neu_rec(id) {
      const p = this.pers.get(id), r = { id, neu: false, wohnung: p.wohnung, haus: p.wohnung.slice(2), arbeit: p.arbeit, kneipe: p.kneipe, lage: p.lage, alter: p.alter, schicht: p.schicht, viertel: p.viertel, crew: p.crew,
        plan: null, profil: null, mag: 0, t_mag: this.jetzt(), letzter: null, kennt: false, hoerensagen: false, schweigt_bis: -1, gruss_tag: -1, bezeugt: [], leer_bis: -1 };
      this.ben.set(id, r); return r;
    }
    alle() { return [...this.ben.values()]; }
    id_von(nr) { return this.nr2id.get(nr) || null; }
    mag(id, t = this.jetzt()) { const r = this.ben.get(id); if (!r) return 0; return r.mag * Math.pow(0.5, (t - r.t_mag) / (this.R.erinnerung.halb_tage * TAG)); }
    aendere(r, d, t) { const g = this.R.erinnerung.grenze; r.mag = Math.max(-g, Math.min(g, this.mag(r.id, t) + d)); r.t_mag = t; }
    vorfall(r, art, d, viertel, weiter) {
      const t = this.jetzt(); this.aendere(r, d, t); r.letzter = { art, t, viertel };
      if (weiter) for (const fid of this.freunde(r.id)) this.weitersagen.push([fid, d * this.R.erinnerung.freund_anteil, art]);   // erzählt am Abend: wirkt beim nächsten Tageswechsel
    }
    schweigt(x, t = this.jetzt()) { const id = typeof x === 'number' ? this.id_von(x) : x, r = id && this.ben.get(id); return !!r && r.schweigt_bis > t; }
    // AUSBAU-A Anfang (Paket A1, 27.11.2026; Vorschlag 5.1 f des Schlussberichts: „er schweigt trotzdem (Schweigen als Zahl, ohne Beförderung)“)
    // m: Läufer oder { nr } (Polizei I fragt für Melder außer Sicht nur mit der Nummer)
    schweigt_laeufer(m, t = this.jetzt()) {
      const id = m.benannt || this.id_von(m.nr); if (id) return this.schweigt(id, t);
      const bis = this.still_nr.get(m.nr); return bis !== undefined && bis > t;
    }
    stumm(nr, r, tage) {
      const t = this.jetzt();
      if (r.temp) this.still_nr.set(nr, Math.max(this.still_nr.get(nr) || -1, t + tage * TAG)); else r.schweigt_bis = Math.max(r.schweigt_bis, t + tage * TAG);
      for (const z of this.N.zeugen) if (z.nr === nr && this.R.taeter_spieler.includes(z.art)) { z.will_melden = false; z.schweigt = true; }
    }
    // AUSBAU-A Ende
    freunde(id) {
      const r = this.ben.get(id) || this.pers.get(id); if (!r) return [];
      const aus = new Set();
      for (const k of this.schluessel(r)) { const g = this.gruppen.get(k); if (!g) continue; const i = g.indexOf(id); if (i < 0) continue; const b = Math.floor(i / this.R.freunde_block) * this.R.freunde_block;
        for (let j = b; j < Math.min(g.length, b + this.R.freunde_block); j++) if (g[j] !== id) aus.add(g[j]); }
      return [...aus];
    }
    kuerze(r, t) { if (r.bezeugt.length > 8) r.bezeugt = r.bezeugt.filter(b => b.t >= t - this.R.bezeugt_s); }
    viertel_von(x, y) { for (let i = 0; i < this.D.viertel.length; i++) if (innen(this.D.viertel[i].p, x, y)) return i; return -1; }
    // ---------- Beförderung: Namenloser → Benannter (einmal je Läufer) ----------
    befoerdere(m, grund) {
      if (m.benannt) return this.rec(m.benannt);                                     // schon Benannter (auch: heute befördert) – einmal je Läufer
      if (this.befoerderte.length >= this.R.max) { this.z.voll++; return null; }
      const W = this.wuerfel, p = this.N.profil(m), q = this.lage0(m), t = this.jetzt();
      const haus = this.wohnung_fuer(q.x, q.y, m.nr), vb = this.vorbild_fuer(haus, p.alter, m.nr), neu = 'H:' + haus[0];
      const plan = {}; for (const [art, pl] of Object.entries(vb.plan)) plan[art] = pl.map(s => s[3] === vb.wohnung ? [s[0], s[1], s[2], neu, s[4]] : s.slice());
      const id = 'N' + String(this.befoerderte.length + 1).padStart(4, '0');
      const r = { id, neu: true, nr: m.nr, t, ort: [q.x, q.y], grund, haus: haus[0], wohnung: neu, viertel: haus[3], schicht: haus[4], vorbild: vb.id, lage: vb.lage, arbeit: vb.arbeit, kneipe: vb.kneipe, alter: vb.alter, crew: null,
        plan, ab_tag: Math.floor(t / TAG) + 1, profil: kopie(p), mag: 0, t_mag: t, letzter: null, kennt: false, hoerensagen: false, schweigt_bis: -1, gruss_tag: -1, bezeugt: [], leer_bis: -1 };
      const v = this.viertel_von(q.x, q.y);                                        // vom Hörensagen: kennt dich mit Wahrscheinlichkeit Gerücht/100
      if (v >= 0 && W(this.saat, 'npc2-hoeren', m.nr) < this.geruecht[v] / 100) { r.hoerensagen = true; r.mag = this.R.hoerensagen_mag; }
      // AUSBAU-A (Paket A1, Lauf 2; zweiter Prüfer C2): wer schon als Zahl schweigt und doch noch eine Akte bekommt, schweigt in der Akte weiter – eine Wahrheit je Läufer
      { const bis = this.still_nr.get(m.nr); if (bis !== undefined) { r.schweigt_bis = bis; this.still_nr.delete(m.nr); } }
      this.ben.set(id, r); this.befoerderte.push(r); this.nr2id.set(m.nr, id); m.benannt = id; this.sicht.set(id, m.nr); this.z.befoerdert++;
      for (const k of this.schluessel(r)) this.gruppe(k).push(id);
      return r;
    }
    wohnung_fuer(x, y, nr) {
      const c = [], gx = Math.floor(x / ZH), gy = Math.floor(y / ZH), n = Math.ceil(this.R.wohnung_m / ZH);
      for (let dx = -n; dx <= n; dx++) for (let dy = -n; dy <= n; dy++) for (const h of this.hgit.get((gx + dx) * 100003 + gy + dy) || []) if (Math.hypot(h[1] - x, h[2] - y) <= this.R.wohnung_m) c.push(h);
      if (!c.length) { let b = null, bd = Infinity; for (const h of this.D.haeuser) { const d = Math.hypot(h[1] - x, h[2] - y); if (d < bd) { bd = d; b = h; } } return b; }
      c.sort((a, b) => a[0] < b[0] ? -1 : 1);
      let u = this.wuerfel(this.saat, 'npc2-haus', nr) * c.reduce((s, h) => s + h[5], 0);
      for (const h of c) { u -= h[5]; if (u < 0) return h; } return c[c.length - 1];
    }
    vorbild_fuer(haus, alter, nr) {
      const l = this.vb.get(haus[3] + '|' + haus[4] + '|' + alter) || this.vb.get(haus[3] + '||' + alter) || this.vb.get(haus[3] + '||') || this.vb.get('||');
      return l[Math.floor(this.wuerfel(this.saat, 'npc2-vorbild', nr) * l.length)];
    }
    // Benannter als Läufer (Auftritt oder Test): festes Profil je Person (beim ersten Auftritt aus NPC I, Alter aus den Daten)
    binde(m, id) {
      const r = this.rec(id); m.benannt = id; this.sicht.set(id, m.nr); this.nr2id.set(m.nr, id);
      if (r.profil) m.npc = kopie(r.profil); else r.profil = kopie(this.N.profil(m));
      return r;
    }
    erscheine(id, kante, s, vor) {
      const m = this.F.neu(kante, s, vor), r = this.rec(id);
      if (!r.profil && r.alter !== null && r.alter !== undefined) {
        const p = this.N.profil(m), k = klasse(r.alter);
        if (k === 'alt' && p.alter !== 'alt') p.angst = Math.min(100, p.angst + 15);
        if (k !== 'alt' && p.alter === 'alt' && p.gruppe !== 'Parkleute') p.angst = Math.max(0, p.angst - 15);
        p.alter = k;
      }
      this.binde(m, id); this.z.erschienen++; return m;
    }
    // ---------- Halten: Plaudern und Stehen (Tempo 0, vorher gemerkt) ----------
    halte(m, mit, dauer, liste, danach = null) {
      if (this.F.K[m.e][2] === 'uebergang') return false;                                      // nie auf der Fahrbahn stehen bleiben
      const alt = this.plausch.get(m.nr) || this.steht.get(m.nr), v0 = alt ? alt.v0 : m.v; this.plausch.delete(m.nr); this.steht.delete(m.nr); liste.set(m.nr, { mit, t: 0, dauer, v0, danach }); m.v = 0; return true;
    }
    lass(m, h) { m.v = h.v0; this.plausch.delete(m.nr); this.steht.delete(m.nr); this.letzt.set(m.nr, this.runde / 30);
      if (h.danach && this.welt) { const sp = this.welt.spieler; this.N.starte(m, h.danach, 2, [sp.x, sp.y], 0); } }
    // ---------- Wahl am Knoten für sichtbare Benannte ----------
    tuer_von(ort) { if (!ort) return undefined; if (ort.startsWith('H:')) return this.D.tueren[ort.slice(2)]; if (ort.startsWith('L:')) { const h = this.D.laden_haus[ort.slice(2)]; return h ? this.D.tueren[h] : undefined; } return undefined; }
    weiter(m, k, w0) {
      if (!m.benannt || !this.mit_benannten || this.N.r.has(m.nr)) return w0(m, k);
      const st = this.zust.get(m.benannt); if (!st) return w0(m, k);
      const F = this.F, alle = F.nb[k].filter(i => i !== m.e); if (!alle.length) return w0(m, k);
      const hin = Z => { const c = alle.filter(i => F.K[i][2] !== 'tuer'); if (!c.length) return w0(m, k); let b = c[0], bd = Infinity; for (const i of c) { const e = F.K[i], P = F.P[e[0] === k ? e[1] : e[0]], d = Math.hypot(P[0] - Z[0], P[1] - Z[1]); if (d < bd) { bd = d; b = i; } } return { e: b, vor: F.K[b][0] === k }; };
      if (!st.draussen) {
        const tz = this.tuer_von(st.ziel), t = tz === undefined ? undefined : alle.find(i => F.K[i][2] === 'tuer' && F.K[i][0] === tz);
        if (t !== undefined) return { e: t, vor: F.K[t][0] === k };
        const O = this.D.orte[st.ziel]; return O && O.x !== null ? hin([O.x, O.y]) : w0(m, k);
      }
      if (Math.hypot(F.P[k][0] - st.stelle[0], F.P[k][1] - st.stelle[1]) > this.R.sichtbar.draussen_m) return hin(st.stelle);
      const w = w0(m, k); return F.K[w.e][2] === 'tuer' ? hin(st.stelle) : w;
    }
    // ---------- Wahl des Spielers am nächsten Läufer ----------
    _nah(m) { const sp = this.welt.spieler, q = this.lage0(m); return Math.hypot(q.x - sp.x, q.y - sp.y) <= this.R.kontakt_m + 1e-9; }
    // AUSBAU-A (Paket A1, Lauf 2; zweiter Prüfer C1): ein Vorläufiger hat keine Akte, aber was er bezeugt hat, steht in der Zeugenliste von NPC I (ein Spieltag) –
    // daraus die Schwere beim Bestechen, sonst wäre ein Zeuge ohne Akte billiger zu kaufen als einer mit Akte
    _temp(m) { const q = this.lage0(m), h = this.wohnung_fuer(q.x, q.y, m.nr), bezeugt = this.N.zeugen.filter(z => z.nr === m.nr).map(z => ({ art: z.art, t: z.t, ereignis: z.ereignis }));
      return { id: 'voll', neu: true, profil: kopie(this.N.profil(m)), mag: 0, t_mag: this.jetzt(), kennt: false, hoerensagen: false, schweigt_bis: -1, gruss_tag: -1, bezeugt, haus: h[0], schicht: h[4], leer_bis: -1, temp: true }; }
    _werte(m, r) { const p = kopie(r.profil || this.N.profil(m)); if (r.hoerensagen) p.angst = Math.min(100, p.angst + this.R.hoerensagen_angst); p.mag = r.temp ? 0 : this.mag(r.id); p.kennt = r.kennt || r.hoerensagen; return p; }
    _waehle(g) { return this.zufall.gewichtet(Object.entries(g).filter(e => e[1] > 0)); }
    ansprechen(m) {
      if (!this._nah(m)) return { ausgang: 'zu_weit' };
      const r = this.befoerdere(m, 'angesprochen') || this._temp(m), p = this._werte(m, r), sp = this.welt.spieler; this.z.angesprochen++; r.kennt = true;
      const g = { freundlich: 50 + p.mag - 0.3 * p.jaehzorn, knapp: 30, abweisend: 10 + 0.3 * p.jaehzorn - p.mag, ausweichen: p.mag < -30 ? 0.5 * p.angst : 0 }, a = this._waehle(g);
      if (a === 'ausweichen') { this.lass_halt(m); this.N.starte(m, 'fliehen', 1, [sp.x, sp.y], 0); return { ausgang: a, id: r.id }; }
      const tag = Math.floor(this.jetzt() / TAG);
      if (a === 'freundlich' && !r.temp && r.gruss_tag !== tag) { r.gruss_tag = tag; this.aendere(r, this.R.erinnerung.freundlich, this.jetzt()); }
      this.halte(m, 'spieler', this.R.steht_s, this.steht); return { ausgang: a, id: r.id, satz: '[' + a + ']' };
    }
    lass_halt(m) { const h = this.plausch.get(m.nr) || this.steht.get(m.nr); if (h) this.lass(m, h); }
    bedrohen(m) { return this._drohung(m, false); }
    berauben(m) { return this._drohung(m, true); }
    _drohung(m, geld) {
      if (!this._nah(m)) return { ausgang: 'zu_weit' };
      const r = this.befoerdere(m, geld ? 'beraubt' : 'bedroht') || this._temp(m), p = this._werte(m, r), sp = this.welt.spieler, q = this.lage0(m), t = this.jetzt(), E = this.R.erinnerung;
      this.z[geld ? 'beraubt' : 'bedroht']++; r.kennt = true;
      r.bezeugt.push({ art: geld ? 'raub_passant' : 'bedrohung', t, opfer: true }); this.kuerze(r, t);   // das Opfer weiß, was ihm geschah (Schwelle beim Bestechen)
      const g = { nachgeben: p.angst + 20 + (p.kennt ? 20 : 0), fliehen: 0.5 * p.angst, wehren: p.alter === 'alt' ? 0 : p.jaehzorn * (1 - p.angst / 100) * 0.8, melden: 0.4 * p.gesetz }, a = this._waehle(g);
      const vi = this.viertel_von(q.x, q.y);
      if (!r.temp) this.vorfall(r, geld ? 'beraubt' : 'bedroht', geld ? E.beraubt : E.bedroht, vi, true);
      this.lass_halt(m);
      let beute = 0;
      if (a === 'nachgeben') {
        this.stumm(m.nr, r, this.R.schweigt_tage.eingeschuechtert);
        if (geld && this.G && r.haus && !(r.leer_bis > t)) {
          const topf = r.neu ? 'hh:' + r.haus : 'p:' + r.id, S = this.G.stand(topf), B = this.R.beute_dm[r.schicht] || this.R.beute_dm.einfach;
          const dm = B[0] + Math.floor(this.zufall.zahl() * (B[1] - B[0] + 1)), hat = S ? S.s + S.w : 0; beute = Math.min(dm * 100, hat);
          r.leer_bis = (Math.floor(t / TAG) + 1) * TAG;                                     // was er bei sich hatte, ist weg – bis zum nächsten Spieltag
          if (beute > 0 && !this.G.buche_schwarz(topf, 'sp:bar', beute, 'raub')) beute = 0;
          this.z.beute_pf += beute;
        }
        if (!this.halte(m, 'spieler', this.R.steht_s, this.steht, 'fliehen')) this.N.starte(m, 'fliehen', 2, [sp.x, sp.y], 0);   // gibt nach, dann geht er schnell weg
      } else if (a === 'fliehen') this.N.starte(m, 'fliehen', 2, [sp.x, sp.y], 0);
      else if (a === 'wehren') this.N.starte(m, 'einmischen', 2, [sp.x, sp.y], 0);
      else { this.N.starte(m, 'melden', 2, [sp.x, sp.y], 0); this._meldet(m, r, q, geld ? 'raub_passant' : 'bedrohung'); }
      const art = geld ? 'raub_passant' : 'bedrohung';
      this.welt.ereignisse.melde(art, { x: q.x, y: q.y, reichweite: this.R.ereignis[art], dauer: this.R.ereignis_s, von: 'spieler', daten: { opfer: m.nr, id: r.id } });
      // Freunde in Sicht mischen sich ein (nicht die Alten)
      if (!r.temp) { const fs = new Set(this.freunde(r.id)); for (const o of this.F.leute) { if (o === m || !o.benannt || !fs.has(o.benannt)) continue; const qo = this.lage0(o); if (Math.hypot(qo.x - q.x, qo.y - q.y) > this.R.freund_hilft_m || !this.N.frei(qo.x, qo.y, q.x, q.y)) continue; if (this.N.profil(o).alter === 'alt') continue; this.lass_halt(o); this.N.starte(o, 'einmischen', 2, [q.x, q.y], 0); } }
      return { ausgang: a, id: r.id, beute_pf: beute };
    }
    _meldet(m, r, q, art) { this.welt.ereignisse.melde('zeuge_will_melden', { x: q.x, y: q.y, reichweite: 0, dauer: 60 * this.welt.uhr.tempo, von: 'npc2', daten: { art, nr: m.nr, id: r.id, beschreibung: true } }); }
    bestechen(m, dm) {
      if (!this._nah(m)) return { ausgang: 'zu_weit' };
      const pf = Math.round(dm * 100), S = this.G ? this.G.stand('sp:bar') : null; if (!S || S.s + S.w < pf || pf <= 0) return { ausgang: 'kein_geld' };
      const r = this.befoerdere(m, 'bestochen') || this._temp(m), p = this._werte(m, r), t = this.jetzt(), B = this.R.bestechen, sp = this.welt.spieler;
      r.kennt = true; let s = 1, hat = false; for (const b of r.bezeugt) if (b.t >= t - this.R.bezeugt_s && this.R.taeter_spieler.includes(b.art)) { s = Math.max(s, this.R.schwere[b.art]); hat = true; }
      const f = B.faktor[0] + (B.faktor[1] - B.faktor[0]) * this.wuerfel(this.saat, 'npc2-bestechen', r.id);
      const schwelle = Math.round((B.grund + B.gesetz * p.gesetz * s) * (p.mag < B.mag_unter ? B.mag_mal : 1) * f * 100);
      if (pf >= schwelle && r.haus) {
        const topf = r.neu ? 'hh:' + r.haus : 'p:' + r.id;
        if (!this.G.buche('sp:bar', topf, pf, 'bestechung', { wie: 'schwarz_zuerst' })) return { ausgang: 'kein_geld' };
        this.z.bestochen++; this.stumm(m.nr, r, this.R.schweigt_tage.bestochen); if (!r.temp) this.aendere(r, this.R.erinnerung.bestochen, t);
        this.lass_halt(m); this.halte(m, 'spieler', this.R.steht_s, this.steht); return { ausgang: 'nimmt', id: r.id, schwelle_pf: schwelle };
      }
      this.z.abgelehnt++; if (!r.temp) this.aendere(r, this.R.erinnerung.abgelehnt, t);
      if (p.gesetz >= B.melden_ab_gesetz && hat) { this.lass_halt(m); this.N.starte(m, 'melden', 2, [sp.x, sp.y], 0); this._meldet(m, r, this.lage0(m), 'bestechung'); }
      return { ausgang: 'lehnt_ab', id: r.id, schwelle_pf: schwelle };
    }
    // ---------- Zeugen aus NPC I verarbeiten (Erinnerung, Gerücht) ----------
    verarbeite(e, ort, liste) {
      const s = this.R.schwere[e.art], taeter = this.R.taeter_spieler.includes(e.art), vi = this.viertel_von(ort[0], ort[1]), E = this.R.erinnerung, t = this.jetzt();
      const da = new Map(this.F.leute.map(m => [m.nr, m])); let sah = 0;
      for (const l of liste) {
        if (l.sah) sah++;                                                                   // auch ohne Platz für neue Benannte zählt das Gerücht
        const m = da.get(l.nr); if (!m) continue;
        const r = this.befoerdere(m, 'zeuge'); if (!r) continue;
        if (!taeter) continue;
        const erkennt = l.sah && l.d <= this.R.beschreibung_m;                               // nur wer dich erkennen kann, mag dich danach weniger
        this.vorfall(r, e.art, erkennt ? E.sah * s : 0, vi, false);
        if (erkennt) r.kennt = true;
        r.bezeugt.push({ art: e.art, t, ereignis: e.nr }); this.kuerze(r, t);
        if (r.schweigt_bis > t) for (const z of this.N.zeugen) if (z.ereignis === e.nr && z.nr === l.nr) { z.will_melden = false; z.schweigt = true; }
      }
      if (taeter && sah && vi >= 0) { const G = this.R.geruecht; this.geruecht[vi] = Math.min(G.max, this.geruecht[vi] + Math.min(G.max_je_tat, G.je_sehendem * s * sah)); }
    }
    // ---------- Tageswechsel: Gerücht klingt ab und wird weitergetragen ----------
    tageswechsel(tag) {
      // AUSBAU-A (Paket A1): abgelaufenes Schweigen der Namenlosen vergessen (nichts hängt für immer, verbindungen.md 2.12)
      for (const [nr, bis] of this.still_nr) if (bis <= tag * TAG) this.still_nr.delete(nr);
      const ws = this.weitersagen; this.weitersagen = [];
      for (const [fid, d, art] of ws) { const f = this.rec(fid); if (!f) continue; this.aendere(f, d, tag * TAG); f.letzter = { art: 'freund_' + art, t: tag * TAG, viertel: -1 }; }   // Freunde tragen kein Gerücht (halbe Wirkung, nicht weiter)
      const G = this.R.geruecht, halb = Math.pow(0.5, 1 / G.halb_tage);
      for (let i = 0; i < this.geruecht.length; i++) this.geruecht[i] *= halb;
      const schnapp = this.geruecht.slice(), ab = tag * TAG - G.vorfall_tage * TAG;
      const traeger = [...this.ben.values()].filter(r => r.letzter && r.letzter.t >= ab && r.letzter.viertel >= 0).sort((a, b) => a.id < b.id ? -1 : 1);
      for (const r of traeger) for (const o of [r.wohnung, r.arbeit, r.kneipe]) {
        const O = o && this.D.orte[o]; if (!O || O.x === null) continue;
        const tv = this.viertel_von(O.x, O.y), sv = r.letzter.viertel; if (tv < 0 || tv === sv) continue;
        if (this.geruecht[tv] < schnapp[sv] * G.deckel) { this.geruecht[tv] = Math.min(this.geruecht[tv] + G.tragen, schnapp[sv] * G.deckel); this.z.getragen++; }
      }
    }
    // ---------- Benannte sichtbar ----------
    wo(r, t) { const p = r.plan ? r : this.pers.get(r.id); return this.Leute.prototype.wo.call({ p: [p], orte: this.D.orte }, 0, t); }
    zeige(welt) {
      const t = welt.uhr.t, tag = Math.floor(t / TAG), sp = welt.spieler, S = this.R.sichtbar, F = this.F, sprung = !!this.sp_z && Math.hypot(sp.x - this.sp_z[0], sp.y - this.sp_z[1]) > 100;
      this.sp_z = [sp.x, sp.y]; const erste = this.pruef_n++ === 0 || sprung;               // erste Füllung nach Start oder Sprung (wie die Läufer: der Bildwechsel verdeckt es)
      this.zust.clear();
      const pruefe = (id, r) => { const l = this.wo(r, t); if (!l || l.x === null) return; const unterwegs = l.unterwegs && l.mittel === 'fuss', draussen = !l.unterwegs && (l.taetigkeit === 'draussen' || l.taetigkeit === 'treffen');
        if (unterwegs || draussen) this.zust.set(id, { stelle: [l.x, l.y], ziel: unterwegs ? l.nach : l.ort, draussen }); };
      for (const p of this.D.personen) pruefe(p.id, this.ben.get(p.id) || p);
      for (const r of this.befoerderte) if (r.ab_tag <= tag) pruefe(r.id, r);
      const da = new Map(F.leute.map(m => [m.nr, m]));
      for (const [id, nr] of [...this.sicht]) {
        const m = da.get(nr); if (!m) { this.sicht.delete(id); this.sperre.set(id, t + S.sperre_s); continue; }
        const r = this.ben.get(id); if (r && r.neu && r.ab_tag > tag) continue;            // heute befördert: bleibt der Läufer, der er ist
        if (!this.zust.has(id) && !F.sieht(this.lage0(m), sp)) { F.entferne(m, 'plan'); this.sicht.delete(id); this.sperre.set(id, t + S.sperre_s); this.z.ab++; }
      }
      for (const [id, b] of [...this.sperre]) if (b <= t) this.sperre.delete(id);
      let n = 0;
      for (const [id, st] of this.zust) {
        if (n >= S.je_pruefung) break; if (this.sicht.has(id) || (this.sperre.get(id) || 0) > t) continue;
        const d = Math.hypot(st.stelle[0] - sp.x, st.stelle[1] - sp.y); if (d < (erste ? S.erste_m : S.ring[0]) || d > S.ring[1]) continue;
        const R = st.draussen ? S.draussen_m : S.unterwegs_m; let g = null, gd = Infinity;
        for (const c of F.gehwege) { const dc = Math.hypot(c.x - st.stelle[0], c.y - st.stelle[1]); if (dc < gd) { gd = dc; g = c; } }
        if (!g || gd > R) continue;
        const e = F.K[g.i], A = F.P[e[0]], B = F.P[e[1]], Z = st.draussen ? null : this.D.orte[st.ziel];
        const vor = Z && Z.x !== null ? Math.hypot(B[0] - Z.x, B[1] - Z.y) < Math.hypot(A[0] - Z.x, A[1] - Z.y) : this.zufall.zahl() < 0.5;
        const m = this.erscheine(id, g.i, g.l / 2, vor), q = this.lage0(m), dq = Math.hypot(q.x - sp.x, q.y - sp.y);
        if ((!erste && (F.sieht(q, sp) || dq < S.ring[0])) || (erste && dq < S.erste_m) || Math.hypot(q.x - st.stelle[0], q.y - st.stelle[1]) > R) {   // Versuch verworfen, war nie da
          F.leute.splice(F.leute.indexOf(m), 1); this.sicht.delete(id); this.nr2id.delete(m.nr); this.z.erschienen--; continue; }
        n++;
      }
    }
    // ---------- Plaudern ----------
    plaudern() {
      const F = this.F, jetzt = this.runde / 30, P = this.R.plaudern, git = new Map(), frei = [];
      if (this.letzt.size > 400) { const da = new Set(F.leute.map(m => m.nr)); for (const nr of [...this.letzt.keys()]) if (!da.has(nr)) this.letzt.delete(nr); }
      for (const m of F.leute) {
        const art = F.K[m.e][2]; if ((art !== 'gehweg' && art !== 'weg') || m.v <= 0 || this.N.r.has(m.nr) || this.plausch.has(m.nr) || this.steht.has(m.nr)) continue;
        if ((this.letzt.get(m.nr) ?? -1e9) + P.pause_s > jetzt) continue;
        const q = this.lage0(m), k = Math.floor(q.x / P.abstand_m) * 100003 + Math.floor(q.y / P.abstand_m); frei.push([m, q, k]); (git.get(k) || git.set(k, []).get(k)).push([m, q]);
      }
      const belegt = new Set();
      for (const [m, q] of frei) {
        if (belegt.has(m.nr)) continue; const gx = Math.floor(q.x / P.abstand_m), gy = Math.floor(q.y / P.abstand_m);
        let o = null;
        for (let dx = -1; dx <= 1 && !o; dx++) for (let dy = -1; dy <= 1 && !o; dy++) for (const [m2, q2] of git.get((gx + dx) * 100003 + gy + dy) || []) if (m2.nr > m.nr && !belegt.has(m2.nr) && Math.hypot(q2.x - q.x, q2.y - q.y) <= P.abstand_m) { o = m2; break; }
        if (!o) continue;
        const fr = m.benannt && o.benannt && this.freunde(m.benannt).includes(o.benannt);
        if (this.zufall.zahl() >= (fr ? P.freunde : P.fremd)) continue;
        const d = this.zufall.zwischen(P.dauer[0], P.dauer[1]); this.halte(m, o.nr, d, this.plausch); this.halte(o, m.nr, d, this.plausch); belegt.add(m.nr); belegt.add(o.nr); this.z.plaudern++;
      }
    }
    // ---------- Spielschritt ----------
    schritt(dt, welt) {
      this.welt = welt; this.runde++;
      const tag = Math.floor(welt.uhr.t / TAG); if (this.tag === null) this.tag = tag; else if (tag > this.tag) { for (let d = Math.max(this.tag + 1, tag - this.R.nachholen_tage); d <= tag; d++) this.tageswechsel(d); this.tag = tag; }
      const w = this.offen; this.offen = []; for (const x of w) this.verarbeite(x.e, x.ort, x.liste);
      const da = new Map(this.F.leute.map(m => [m.nr, m]));
      for (const L of [this.plausch, this.steht]) for (const [nr, h] of [...L]) {                 // erst: wer weg ist oder eine Reaktion hat, hört auf
        const m = da.get(nr); if (!m) { L.delete(nr); continue; }
        const r = this.N.r.get(nr); if (r) { if (r.v0 === 0) r.v0 = h.v0; L.delete(nr); this.letzt.set(nr, this.runde / 30); }   // eine Reaktion von NPC I geht vor (Rang); ihr Tempo danach ist das alte
      }
      for (const L of [this.plausch, this.steht]) for (const [nr, h] of [...L]) {                 // dann: ohne Partner hört man auf, sonst läuft die Zeit
        const m = da.get(nr); if (!L.has(nr)) continue;
        if (h.mit !== 'spieler' && !this.plausch.has(h.mit)) { this.lass(m, h); continue; }
        h.t += dt; if (h.t >= h.dauer) { this.lass(m, h); const o = h.mit !== 'spieler' && da.get(h.mit), ho = o && this.plausch.get(o.nr); if (ho) this.lass(o, ho); } else m.v = 0;
      }
      if (this.mit_plaudern && this.runde % 15 === 0) this.plaudern();
      if (this.mit_benannten && this.runde % 15 === 7) this.zeige(welt);
    }
    pruefe() { const je = new Map(); let d = 0; for (const m of this.F.leute) if (m.benannt) { je.set(m.benannt, (je.get(m.benannt) || 0) + 1); } for (const z of je.values()) if (z > 1) d++; return { doppelt_sichtbar: d }; }
    zustand() {
      const z = Object.values(this.z); z.push(this.befoerderte.length, this.plausch.size, this.steht.size, this.sicht.size);
      // AUSBAU-A (Paket A1): gehört zum Zustand, sobald es Einträge gibt (ohne Einträge bleibt die Prüfsumme wie vorher)
      if (this.still_nr.size) { let b = 0; for (const v of this.still_nr.values()) b += v; z.push(this.still_nr.size, b); }
      for (const g of this.geruecht) z.push(g);
      let s = 0; for (const r of this.ben.values()) s += r.mag; z.push(s);
      return z;
    }
  }

  // Probelauf: fester Ablauf, gleich in Node und Browser (der Ladetest der Probe-Spieldatei vergleicht die Prüfsumme mit test/k3-npc2.cjs)
  function probelauf(K3, N3, M2, Fuss, Blase, L3, G3, W3, k3f, nd, nd2, beleg, viertel, wd, tab, go, saat = 5) {
    const W = new K3.Welt({ saat }); W.uhr.t = 86400 + 14 * 3600;
    const gegend = (x, y) => Blase.prototype.gegend.call({ viertel }, x, y);
    const L = wd.laeden.filter(l => l.art === 'kiosk' && nd.laeden[l.id] && nd.laeden[l.id][2]).sort((a, b) => a.id < b.id ? -1 : 1)[0], T = nd.laeden[L.id];
    W.spieler = { x: T[0], y: T[1], blick: 0 };
    const V = { phasen: {}, zeit: 0, autos: [], fussHindernisse: [], querFrei: () => true, koerper: () => null };
    const F = new Fuss(k3f, V, { zufall: W.zufall.strang('fuss'), blase: { beleg, gegend }, faktor: 3 }); W.melde_an('fuss', 'leute', F);
    const n = new N3.Npc(F, { daten: nd, beleg, gegend, wuerfel: K3.wuerfel }); W.melde_an('npc', 'leute', n); n.verbinde(W);
    const g = new G3.Geld({ orte: go }); new W3.Wirtschaft({ daten: wd, tabellen: tab, geld: g });
    const n2 = new M2.Npc2(F, n, { daten: nd2, geld: g, wuerfel: K3.wuerfel, Leute: L3.Leute }); W.melde_an('npc2', 'leute', n2); n2.verbinde(W);
    W.laufe_echt(1);
    W.ereignisse.melde('ueberfall_laden', { x: L.x, y: L.y, reichweite: 40, dauer: 600, von: 'betriebe', daten: { laden: L.id } }); W.laufe_echt(3);
    const nah = () => F.leute.filter(m => F.K[m.e][2] === 'gehweg').sort((a, b) => a.nr - b.nr);
    for (const [k, was] of [[0, 'ansprechen'], [1, 'bedrohen'], [2, 'berauben']]) { const m = nah()[k]; if (!m) continue; const q = F.lage(m); W.spieler = { x: q.x + 1, y: q.y, blick: 0 }; n2[was](m); W.laufe_echt(2); }
    W.laufe_echt(20);
    return { summe: W.pruefsumme(), befoerdert: n2.befoerderte.length, plaudern: n2.z.plaudern };
  }

  const M2 = { Npc2, REGELN, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = M2;
  else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Npc23: M2 });
})(typeof window !== 'undefined' ? window : globalThis);
