// THE BLOCK – Flohmarkt: Stände im Hof am Speicher, wechselndes Angebot, Feilschen, eigener Stand (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A8b;
// Bauzettel docs/plan/bauzettel-fund-ab.md Abschnitt 7).
// Fassung 2 (Lauf 10, 29.11.2026, nach dem zweiten Prüfer: 20 Befunde, 12 von 16 Varianten grün): Händler nicht teurer als der Trödel-Laden (Anfangspreis = Wert, Untergrenze 0,7–0,9),
// Preise in 50 Pfennig, ein Gebot unter der Hälfte bringt kein Entgegenkommen (verrät die Untergrenze nicht), Gebote in 50-Pfennig-Schritten, die dritte Ablehnung heißt „verärgert“,
// Kauf und Standgebühr nur mit sauberem Geld (sonst wäscht der Flohmarkt Schwarzgeld), eigener Stand nur in den ersten zwei Marktstunden aufmachen, Mindestpreis 50 Pf,
// Faktor ändern und Zumachen rechnen die offenen Minuten zuerst nach, Wertmodell aus fund.js (kram, tontraeger) statt nachgebaut.
// Fassung 1 (Lauf 10, 29.11.2026, Auftrag 2026-11-29-0158-ausbau-a), geschrieben nach der Prüfung test/k3-flohmarkt.cjs (F73; Ausgangswert „Kern fehlt“).
// Samstag und Sonntag 8–16 Uhr stehen alle 24 Stände, werktags 10–18 Uhr vier (fester Zufall je Tag). Jeder Händler hat je Tag 3–6 Stücke (Kram und Tonträger, Wert wie ein Fund
// der Schicht „einfach“), Anfangspreis = Wert, eine verdeckte Untergrenze zwischen 0,7 und 0,9 × Wert. Ein Gebot ab der Untergrenze wird angenommen, darunter sagt der Händler einen
// neuen Preis an (ab der Hälfte des Preises); nach drei Ablehnungen handelt er an dem Tag nicht mehr mit dem Spieler.
// Eigener Stand: am eigenen Platz, 20 DM je Markttag, die ganze Tasche zum Preisfaktor; Besucher kaufen je Stück und Spielminute mit k × (1 − Preis / (0,7 × Wert)) – ab 70 % des
// Werts niemand. So gibt es keinen Kreislauf: wer kauft (≥ 0,7 × Wert) und wieder verkauft (< 0,7 × Wert, beim Trödler ein Drittel), verliert.
// Geld: Händler und Besucher sind Bewohner – Kauf und Gebühr gehen sauber in den Topf der Bewohner (hh:lohn), Verkäufe kommen sauber aus ihm.
// Die Tasche und die Sammlung gehören dem Fund (fund.js); der Flohmarkt legt hinein und nimmt heraus. Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar
// (docs/plan/wahlen-a.md). Alles Sichtbare und alle Namen sind Platzhalter. Kein Code aus alt/.
// Läuft ohne Bild in Node und im Browser; fester Spielschritt; Zeitsprünge erlaubt: Angebot und Stände hängen nur am Tag, Verkäufe am eigenen Stand am Minutenzähler (bis höchstens
// Marktende des Tages, an dem er aufgemacht wurde), nicht an der Schrittweite (LA7). Was zählt (Geld, Tasche, Zähler), steht im Kern, nicht in Ereignissen (LA10).
(function (wurzel) {
  'use strict';
  const TAG = 86400;
  const REGELN = {
    nah_m: 2.5,              // zu Fuß so nah an einem Stand (auch am eigenen Platz): handeln (A)
    weg_m: 10,               // weiter weg: der eigene Stand schließt (A)
    zeiten: { werktag: [10, 18], wochenende: [8, 16] },   // Marktzeit in Stunden (A; Vorbild der Karte „unter der Woche wenige Stände, am Wochenende voll“)
    aufbau_h: 2,             // den eigenen Stand nur in den ersten 2 Marktstunden aufmachen (Plätze werden morgens vergeben) (A)
    werktag_staende: 4,      // so viele Stände werktags (am Wochenende alle) (A)
    staende_n: 24,           // Plätze in den Daten (flohmarkt-daten.json)
    stueck_von: 3, stueck_bis: 6,                         // Stücke je Händler und Tag (A)
    ton_anteil: 0.30,        // Anteil Tonträger am Angebot (A)
    schicht: 'einfach',      // Wert wie ein Fund dieser Schicht (fund.js kram)
    preis_auf: 1.0,          // Anfangspreis = Wert (nicht teurer als der Trödel-Laden), aufgerundet auf 50 Pf (A)
    unter_von: 0.7, unter_spanne: 0.2,                    // verdeckte Untergrenze = Wert × [0,7; 0,9], aufgerundet auf 50 Pf (A; taz 2012: „für 80 Euro … die kostet 100“)
    schritt_pf: 50,          // Preise und Gebote in 50 Pfennig (A)
    halb: 0.5,               // ein Gebot unter der Hälfte des Preises: kein Entgegenkommen (A)
    geduld: 3,               // abgelehnte Gebote je Händler und Tag, danach handelt er nicht mehr mit dem Spieler (A)
    gebuehr_pf: 2000,        // Standgebühr je Markttag (taz 2012: 3–5 € je Meter, nicht 1996; A)
    p_max: 0.7,              // Besucher am eigenen Stand zahlen weniger als 70 % des Werts (A; liegt unter der kleinsten Untergrenze – kein Kreislauf)
    k: { werktag: 0.006, wochenende: 0.03 },              // Kaufchance je Stück und Spielminute bei Preis 0 (A)
    faktor_max: 5,           // Preisfaktor am eigenen Stand: über 0 bis 5 (A)
    ereignis_s: 60
  };
  // fester Zufall ohne fremde Datei: FNV-1a über die Teile, danach gemischt (gleiche Teile → gleiche Zahl in [0, 1)) – wie fund.js, eigener Strang „fm-…“
  function wurf(...teile) {
    let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
  }
  const zahl = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; };
  const auf = (p, R) => Math.ceil(p / R.schritt_pf) * R.schritt_pf;
  // Art des Tages wie die Wirtschaft (Tag % 7: 0–4 werktags, 5 Samstag, 6 Sonntag)
  const art = tag => (((tag % 7) + 7) % 7) < 5 ? 'werktag' : 'wochenende';
  // welche Plätze an diesem Tag einen Stand haben (Nummern, aufsteigend): am Wochenende alle, werktags die mit den kleinsten Würfen
  function heute(saat, tag, R = REGELN, n = R.staende_n) {
    const alle = [...Array(n).keys()]; if (art(tag) === 'wochenende') return alle;
    return alle.map(i => [i, wurf(saat, 'fm-stand', tag, i)]).sort((a, b) => a[1] - b[1]).slice(0, R.werktag_staende).map(x => x[0]).sort((a, b) => a - b);
  }
  // das Angebot eines Stands an einem Tag: [{ art, sorte, nr?, wert_pf, preis_pf (Anfang), unter_pf (verdeckt) }]
  // FUm = Modul fund.js (kram, tontraeger, REGELN): das Wertmodell gibt es nur einmal; der Stand ist für den Fund ein „Ding“ mit Kennung des Platzes und der Schicht des Markts
  function angebot(saat, tag, nr, FUm, R = REGELN) {
    const RF = FUm.REGELN, ding = { id: 'FM' + String(nr).padStart(2, '0'), s: R.schicht };
    const n = R.stueck_von + Math.floor(wurf(saat, 'fm-n', tag, nr) * (R.stueck_bis - R.stueck_von + 1)), A = [];
    for (let i = 0; i < n; i++) {
      const s = wurf(saat, 'fm-art', tag, nr, i) < R.ton_anteil ? FUm.tontraeger(saat, tag + ':' + i, ding, RF) : FUm.kram(saat, tag, ding, i, RF);
      const u = R.unter_von + R.unter_spanne * wurf(saat, 'fm-unter', tag, nr, i);
      s.preis_pf = auf(Math.round(s.wert_pf * R.preis_auf), R); s.unter_pf = Math.min(s.preis_pf, auf(Math.round(s.wert_pf * u), R));
      A.push(s);
    }
    return A;
  }
  // Kaufchance je Stück und Spielminute am eigenen Stand
  function chance(preis, wert, typ, R = REGELN) { if (!(wert > 0) || !(preis >= 0) || preis >= R.p_max * wert) return 0; return R.k[typ] * (1 - preis / (R.p_max * wert)); }
  // der Wurf eines Besuchers für das Stück an Platz i der Tasche (zu Beginn der Minute m)
  function kunde(saat, m, i) { return wurf(saat, 'fm-kunde', m, i); }
  // Markt an einem Zeitpunkt: Tag, Art, offen, Ende, Ende des Aufbaus
  function markt(t, R = REGELN) { const tag = Math.floor(t / TAG), typ = art(tag), z = R.zeiten[typ], s = t - tag * TAG; return { tag, typ, auf: s >= z[0] * 3600 && s < z[1] * 3600, ende: tag * TAG + z[1] * 3600, aufbau_bis: tag * TAG + (z[0] + R.aufbau_h) * 3600 }; }

  class Flohmarkt {
    // o: fund (Fund aus fund.js – Tasche, Sammlung), fundmodul (Modul fund.js – Wertmodell; im Browser K3.Fund3), geld, wirtschaft (Topf der Bewohner),
    //    daten (art/karte3/flohmarkt-daten.json), gewahrsam () → ja/nein, unterwegs () → ja/nein (Auto, Bus, Bahn, Taxi), drin () → ja/nein, saat, regeln (überschreibt REGELN)
    constructor(o) {
      this.fd = o.fund; this.FUm = o.fundmodul || (wurzel.K3 && wurzel.K3.Fund3) || null; this.g = o.geld; this.w = o.wirtschaft; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.gewahrsam = o.gewahrsam || (() => false); this.unterwegs = o.unterwegs || (() => false); this.drin = o.drin || (() => false); this.saat = o.saat ?? 1;
      const D = o.daten || {};
      this.plaetze = (D.staende || []).map((s, nr) => ({ id: s.id, nr, x: s.x, y: s.y, seite: s.seite }));
      this.platz = new Map(this.plaetze.map(p => [p.id, p]));
      this.eigen_platz = D.eigen ? { id: D.eigen.id, x: D.eigen.x, y: D.eigen.y } : null;
      this.welt = null; this.heute_tag = null; this.heute_set = new Set();
      // Händler des Tages: Kennung → { waren: [Stücke mit preis_pf (jetzt), unter_pf, weg], abgelehnt }; neu an jedem Tag
      this.H = new Map(); this.H_tag = null;
      // eigener Stand: { tag, faktor, mi (nächste Minute), n, pf } oder null; Gebühr bezahlt für Tag gebuehr_tag
      this.eigen = null; this.gebuehr_tag = null;
      this.zuletzt = null; this.nr = 0;
      this.z = { gekauft: 0, kauf_pf: 0, gebote: 0, abgelehnt: 0, veraergert: 0, gebuehr_pf: 0, staende_auf: 0, verkauft: 0, verkauf_pf: 0, topf_leer: 0, ereignisse: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund, mehr) { return Object.assign({ ok: false, grund }, mehr || {}); }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    _ab(p) { const s = this._sp(); return s ? Math.hypot(p.x - s.x, p.y - s.y) : Infinity; }
    _heute(tag) { if (this.heute_tag !== tag) { this.heute_tag = tag; this.heute_set = new Set(heute(this.saat, tag, this.R, this.plaetze.length)); } return this.heute_set; }
    _sperre() { if (this.gewahrsam()) return 'gewahrsam'; if (this.unterwegs()) return 'unterwegs'; if (this.drin()) return 'drinnen'; return null; }
    // alle Plätze mit „auf“: jetzt Marktzeit und an diesem Tag ein Stand
    staende() { const M = markt(this.jetzt(), this.R), S = this._heute(M.tag); return this.plaetze.map(p => ({ id: p.id, x: p.x, y: p.y, seite: p.seite, auf: M.auf && S.has(p.nr) })); }
    _haendler(p, tag) {
      if (this.H_tag !== tag) { this.H_tag = tag; this.H = new Map(); }
      let h = this.H.get(p.id);
      // ohne Wertmodell (fund.js nicht übergeben) kein Angebot – pruefe() meldet es (modul)
      if (!h) { h = { waren: this.FUm ? angebot(this.saat, tag, p.nr, this.FUm, this.R).map(s => Object.assign(s, { weg: false })) : [], abgelehnt: 0 }; this.H.set(p.id, h); }
      return h;
    }
    // was ein Stand jetzt anbietet (ohne die Untergrenze); leer, wenn dort gerade kein Stand ist
    angebot(id) {
      const p = this.platz.get(id); if (!p) return [];
      const M = markt(this.jetzt(), this.R); if (!M.auf || !this._heute(M.tag).has(p.nr)) return [];
      return this._haendler(p, M.tag).waren.map((s, i) => ({ i, art: s.art, sorte: s.sorte, nr: s.nr, wert_pf: s.wert_pf, preis_pf: s.preis_pf, weg: s.weg }));
    }
    // gemeinsame Prüfung für Kaufen und Bieten: { p, h, s } oder { nein }
    _handel(id, i) {
      const sp = this._sperre(); if (sp) return { nein: this._nein(sp) };
      const p = this.platz.get(id); if (!p) return { nein: this._nein('nicht_moeglich') };
      const M = markt(this.jetzt(), this.R); if (!M.auf || !this._heute(M.tag).has(p.nr)) return { nein: this._nein('zu') };
      if (this._ab(p) > this.R.nah_m) return { nein: this._nein('zu_weit') };
      const h = this._haendler(p, M.tag); if (h.abgelehnt >= this.R.geduld) return { nein: this._nein('veraergert') };
      if (!Number.isInteger(i) || i < 0 || i >= h.waren.length) return { nein: this._nein('nicht_moeglich') };
      const s = h.waren[i]; if (s.weg) return { nein: this._nein('weg') };
      if (this.fd.tasche.length >= this.fd.R.tasche_max) return { nein: this._nein('tasche_voll') };
      return { p, h, s };
    }
    // bezahlt wird nur mit sauberem Geld: Schwarzgeld, das in den Topf der Bewohner ginge, käme am eigenen Stand sauber zurück (Wäsche gibt es nur im eigenen Betrieb, geld.js)
    _gib(H, betrag) {
      const { p, s } = H;
      if (!this.g.bezahle(this.w.pool.id, betrag, { grund: 'flohmarkt_kauf', nurSauber: true })) return this._nein('kein_geld');
      const q = { art: s.art, sorte: s.sorte, wert_pf: s.wert_pf }; if (s.art === 'tontraeger') q.nr = s.nr;
      this.fd.tasche.push(q); if (q.art === 'tontraeger') this.fd.sammlung.add(q.nr);
      s.weg = true; this.z.gekauft++; this.z.kauf_pf += betrag;
      this._melde(p, 'haendler', betrag);
      return { ok: true, stand: p.id, pf: betrag, stueck: Object.assign({}, q) };
    }
    kaufe(id, i) { const H = this._handel(id, i); if (H.nein) return H.nein; return this._gib(H, H.s.preis_pf); }
    // bieten (in 50-Pfennig-Schritten): ab der Untergrenze angenommen (bezahlt wird das Gebot, höchstens der Preis); darunter abgelehnt – ab der Hälfte des Preises mit neuem Preis
    // (Mitte aus Preis und Gebot, nie unter der Untergrenze), darunter ohne Entgegenkommen; die dritte Ablehnung: der Händler ist verärgert
    biete(id, i, b) {
      const H = this._handel(id, i); if (H.nein) return H.nein;
      if (typeof b !== 'number' || !Number.isInteger(b) || b <= 0 || b % this.R.schritt_pf) return this._nein('ungueltig');
      const { h, s } = H; this.z.gebote++;
      if (b >= s.unter_pf) return this._gib(H, Math.min(b, s.preis_pf));
      h.abgelehnt++; this.z.abgelehnt++;
      if (h.abgelehnt >= this.R.geduld) { this.z.veraergert++; return this._nein('veraergert'); }
      if (b >= this.R.halb * s.preis_pf) s.preis_pf = Math.max(s.unter_pf, auf((s.preis_pf + b) / 2, this.R));
      return this._nein('zu_wenig', { gegen: s.preis_pf });
    }
    // ---------- eigener Stand ----------
    preis_eigen(s, faktor = this.eigen ? this.eigen.faktor : 1) { const q = this.R.schritt_pf; return Math.max(q, Math.round(faktor * s.wert_pf / q) * q); }
    stand_auf(faktor) {
      const sp = this._sperre(); if (sp) return this._nein(sp);
      if (!this.eigen_platz) return this._nein('nicht_moeglich');
      if (typeof faktor !== 'number' || !Number.isFinite(faktor) || faktor <= 0 || faktor > this.R.faktor_max) return this._nein('ungueltig');
      const t = this.jetzt(), M = markt(t, this.R); if (!M.auf) return this._nein('zu');
      if (this._ab(this.eigen_platz) > this.R.nah_m) return this._nein('zu_weit');
      // ein offener Stand: erst die Minuten bis jetzt zum alten Faktor nachrechnen (schließt ihn, wenn sein Markttag vorbei ist), dann den neuen Faktor
      this._nachrechnen();
      if (this.eigen) { this.eigen.faktor = faktor; return { ok: true, faktor, gebuehr: 0 }; }
      if (!this.fd.tasche.length) return this._nein('nichts_anzubieten');
      if (t >= M.aufbau_bis) return this._nein('zu_spaet');
      let geb = 0;
      if (this.gebuehr_tag !== M.tag) {
        if (!this.g.bezahle(this.w.pool.id, this.R.gebuehr_pf, { grund: 'flohmarkt_stand', nurSauber: true })) return this._nein('kein_geld');
        this.gebuehr_tag = M.tag; geb = this.R.gebuehr_pf; this.z.gebuehr_pf += geb;
      }
      this.eigen = { tag: M.tag, faktor, mi: Math.ceil(t / 60), n: 0, pf: 0 }; this.z.staende_auf++;
      return { ok: true, faktor, gebuehr: geb };
    }
    // zumachen: die Minuten bis jetzt zählen noch
    stand_zu() { this._nachrechnen(); const E = this.eigen; this.eigen = null; return E ? { ok: true, n: E.n, pf: E.pf } : this._nein('nicht_auf'); }
    // eine Spielminute am eigenen Stand: je Stück ein Wurf gegen die Kaufchance; bezahlt wird sauber aus dem Topf der Bewohner
    _minute(m) {
      // je Stück ein eigener Wurf nach seinem Platz in der Tasche zu Beginn der Minute (nicht nach dem Platz nach einem Verkauf – sonst erbte das nächste Stück den Wurf)
      const E = this.eigen, typ = art(E.tag), T = this.fd.tasche, L = T.slice();
      for (let i = 0; i < L.length; i++) {
        const s = L[i], preis = this.preis_eigen(s, E.faktor), q = chance(preis, s.wert_pf, typ, this.R);
        if (!(q > 0) || !(kunde(this.saat, m, i) < q)) continue;
        if (!this.g.buche(this.w.pool.id, 'sp:bar', preis, 'flohmarkt_verkauf', { wie: 'nur_sauber' })) { this.z.topf_leer++; continue; }
        T.splice(T.indexOf(s), 1); E.n++; E.pf += preis; this.z.verkauft++; this.z.verkauf_pf += preis;
        this._melde(this.eigen_platz, 'eigen', preis);
      }
    }
    // die vollen Minuten bis jetzt (höchstens bis Marktende des Standtags); Sperre oder weiter als 10 m: der Stand schließt ohne Nachrechnen (die Zeit seit dem letzten Schritt zählt nicht)
    _nachrechnen() {
      const E = this.eigen; if (!E) return;
      if (this._sperre() || this._ab(this.eigen_platz) > this.R.weg_m) { this.eigen = null; return; }
      const t = this.jetzt(), ende = markt(E.tag * TAG, this.R).ende, bis = Math.min(t, ende);
      while ((E.mi + 1) * 60 <= bis && this.fd.tasche.length) { this._minute(E.mi); E.mi++; }
      if (t >= ende || !this.fd.tasche.length) this.eigen = null;
    }
    _melde(p, wer, pf) {
      this.z.ereignisse++; this.zuletzt = { nr: ++this.nr, wer, stand: p.id, pf, t: this.jetzt() };
      if (this.welt) this.welt.ereignisse.melde('flohmarkt_handel', { x: p.x, y: p.y, reichweite: 0, dauer: this.R.ereignis_s, von: 'flohmarkt', daten: { wer, stand: p.id, pf } });
    }
    // ---------- fester Schritt ----------
    schritt(dt, welt) { this.welt = welt; this._nachrechnen(); }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      let unter = 0, geduld = 0; for (const h of this.H.values()) { if (h.abgelehnt > this.R.geduld) geduld++; for (const s of h.waren) if (s.preis_pf < s.unter_pf) unter++; }
      return { unter, geduld, tasche: this.fd.tasche.length > this.fd.R.tasche_max ? 1 : 0, modul: this.FUm ? 0 : 1 };
    }
    zustand() {
      const z = Object.values(this.z);
      z.push(this.H_tag === null ? -1 : this.H_tag, this.gebuehr_tag === null ? -1 : this.gebuehr_tag);
      if (this.eigen) z.push(1, this.eigen.tag, Math.round(this.eigen.faktor * 1000), this.eigen.mi, this.eigen.n, this.eigen.pf); else z.push(0);
      for (const id of [...this.H.keys()].sort()) { const h = this.H.get(id); z.push(zahl(id), h.abgelehnt); for (const s of h.waren) z.push(s.preis_pf, s.weg ? 1 : 0); }
      return z;
    }
  }

  // Probelauf für die Gesamtprüfung: Samstag (Tag 5) – an drei Ständen je das billigste Stück zu drei Vierteln bieten, dann kaufen; eigener Stand zum Faktor 0,5 bis 16 Uhr.
  // M: { K3, G3, W3, FU }, D: { daten (wirtschaft.json), tabellen, orte, fund (fund-daten.json), flohmarkt (flohmarkt-daten.json) }
  function probelauf(M, D) {
    const W = new M.K3.Welt({ saat: 1, uhr: { start: 5 * TAG + 7 * 3600, tempo: 1800 } }), g = new M.G3.Geld({ orte: D.orte }), w = new M.W3.Wirtschaft({ daten: JSON.parse(JSON.stringify(D.daten)), tabellen: D.tabellen, geld: g });
    W.melde_an('wirtschaft', 'stadt', w); W.melde_an('geld', 'folgen', g); g.verbinde(W); w.verbinde(W);
    const fd = new M.FU.Fund({ wirtschaft: w, geld: g, daten: D.fund, laeden: D.daten, saat: 1 }); W.melde_an('fund', 'folgen', fd); fd.verbinde(W);
    const m = new Flohmarkt({ fund: fd, fundmodul: M.FU, geld: g, wirtschaft: w, daten: D.flohmarkt, saat: 1 }); W.melde_an('flohmarkt', 'folgen', m); m.verbinde(W);
    g.schoepfe('sp:bar', 50000, 's', 'entwickler');
    const an = p => { W.spieler = { x: p.x, y: p.y, blick: 0 }; }, bis = z => { if (z > W.uhr.t) W.laufe(z - W.uhr.t); };
    bis(5 * TAG + 9 * 3600);
    for (const p of m.plaetze.slice(0, 3)) { an(p); const A = m.angebot(p.id); if (!A.length) continue; const i = A.reduce((b, x, k) => x.preis_pf < A[b].preis_pf ? k : b, 0); m.biete(p.id, i, Math.round(A[i].preis_pf * 0.75 / 50) * 50); m.kaufe(p.id, i); }
    an(m.eigen_platz); m.stand_auf(0.5); bis(5 * TAG + 16 * 3600 + 60);
    const fehler = [g.pruefe(), w.pruefe(), fd.pruefe(), m.pruefe()].filter(o => Object.values(o).some(x => x)).length;
    return { summe: W.pruefsumme(), gekauft: m.z.gekauft, kauf_pf: m.z.kauf_pf, verkauft: m.z.verkauft, verkauf_pf: m.z.verkauf_pf, fehler };
  }

  const FM = { Flohmarkt, REGELN, heute, angebot, chance, kunde, markt, art, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = FM; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Flohmarkt3: FM });
})(typeof window !== 'undefined' ? window : globalThis);
