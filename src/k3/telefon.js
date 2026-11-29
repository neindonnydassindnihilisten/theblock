// THE BLOCK – Telefon-Aufträge: klingelnde Münztelefone, Kurier und Fahrdienst (Ausbau-Läufe der Spur A „Geld und Aufstieg“, Paket A9; Bauzettel docs/plan/bauzettel-telefon-ab.md).
// Fassung 3 (Lauf 15, 29.11.2026, A12b – Entscheidung des Projektinhabers 29.11.: „Risiko statt weniger Lohn“): je Angebot fester Wurf, ob am Ziel eine Kontrolle steht (15 %, A);
// sichtbar ab dem Abholen (Ereignis auftrag_kontrolle am Ziel, 30 m); wer dort abgibt, wird gesehen (Haken gesehen → Polizei meldet wie eine gesehene Tat); Lohn und Ruf bleiben; Aufgeben entkommt.
// Geschrieben nach T9 in test/k3-telefon.cjs (Ausgangswert art/karte3/telefon-kontrolle-ausgangswert.txt: T9 rot). Kontrollen unterwegs und Wachen mit Kampf: später (Bauzettel bauzettel-ueberfall-ab.md).
// Fassung 2 (Lauf 11, 29.11.2026, nach dem zweiten Prüfer: 14 Befunde, 16 von 28 Varianten grün): nach einem angenommenen Auftrag klingelt im selben Zeitfenster keine Zelle mehr,
// Lohn × (1 + 0,5 × Stufe), Kurier-Frist 3,5 / 4,25 / 5,0 m/s, ein Angebot verfällt beim Fensterwechsel und beim Weggehen, ohne eigenes Auto kein Fahrdienst-Angebot,
// Lohn und Ruf nur nach gelungener Buchung, Prüfsumme mit Auto, Tempo und Angebot.
// Fassung 1 (Lauf 11, 29.11.2026, Auftrag 2026-11-29-0450-ausbau-a), geschrieben nach der Prüfung test/k3-telefon.cjs (F73; Ausgangswert „Kern fehlt“).
// Die Zellen sind die Telefonzellen von Polizei I (eine Wahrheit). Je Viertel klingelt eine Zelle, gewählt je Zeitfenster von 6 Spielstunden (fester Zufall aus Saat, Viertel, Fenster).
// Zu Fuß bis 3 m abnehmen: ein Angebot (Art und Weg fest aus Saat, Zelle, Fenster; Stufe nach Ruf); annehmen an derselben Zelle im selben Fenster. Kurier: Paket an einer Haustür abholen,
// an einer anderen abgeben (zu Fuß bis 2 m). Fahrdienst: Fahrgast an einem Bordsteinplatz im eigenen Auto (bis 8 m, unter 1 m/s) aufnehmen und am Ziel absetzen.
// Lohn bei Erfolg: Schwarzgeld bar von auswärts (der [Auftraggeber] steht außerhalb der Stadt-Wirtschaft), Ruf über den Aufstieg. Fristen als Spielzeit-Ende (echte Sekunden × Tempo
// beim Annehmen), Festnahme am Zähler von Polizei II – beides hält über Zeitsprünge (LA7). Was zählt (Geld, Ruf), steht im Kern, nicht in Ereignissen (LA10).
// Regeln und Zahlen: entschieden nach Vorschlag, 27.–29.11., kippbar (docs/plan/wahlen-a.md). Alle Namen sind Platzhalter. Kein Code aus alt/ (nur Logik und Zahlen gelesen).
(function (wurzel) {
  'use strict';
  const REGELN = {
    fenster_s: 21600,        // eine klingelnde Zelle je Viertel, Wechsel alle 6 Spielstunden (A)
    nah_m: 3,                // abnehmen und annehmen zu Fuß so nah an der Zelle (wie Taxi-Anruf)
    kurier_m: 2,             // Übergabe des Pakets zu Fuß so nah an der Haustür (A; altes Spiel 1,2–1,4 Felder)
    fahrgast_m: 8,           // Fahrgast steigt ein bzw. aus, wenn das eigene Auto so nah steht (A; Bordstein 2,2 m neben der Spur)
    steht_v: 1,              // … und langsamer ist als 1 m/s (wie Aussteigen im Taxi)
    abhol_s: 300,            // Abholen in 5 echten Minuten (A, Grundsatz 12)
    kurier_v: [3.5, 4.25, 5.0], kurier_plus: 24,            // Frist Kurier: Netzweg ÷ Tempo der Stufe + 24 s (altes Spiel Weg ÷ 5,5 + 24, umgedeutet)
    fd_anteil: [0.5, 0.6, 0.7], fd_plus: 20,          // Frist Fahrdienst: Fahrzeit ohne Verkehr ÷ Anteil der Stufe + 20 s (altes Spiel Weg ÷ 5 + 20, umgedeutet)
    lohn_dm: { kurier: 500, fahrdienst: 300 },         // daten/preise.json auftrag; × (1 + Stufe × lohn_stufe), auf 10 DM
    lohn_stufe: 0.5,         // Fassung 2: halber Zuschlag je Stufe (altes Spiel × (1 + Stufe) mit Wachen am Ziel – ohne Kampf kein dreifacher Lohn)
    stufen: [0, 12, 35],     // Stufe 1 ab Ruf 12, Stufe 2 ab Ruf 35 (Juwelier, Transporter – aufstieg.js)
    sperre_fahndung: 2,      // ab dieser Fahndungsstufe kein Abnehmen und Annehmen (wie Taxi-Anruf)
    art_p: 0.5,              // Anteil Kurier unter den Angeboten (A)
    uebergabe_m: 10, ereignis_s: 60,     // Ereignisse 60 Spielsekunden (wie fund.js)
    kontrolle_p: 0.15, kontrolle_m: 30   // Fassung 3: Kontrolle am Ziel je Angebot (A), sichtbar im Umkreis (A)
  };
  // fester Zufall ohne fremde Datei: FNV-1a über die Teile, danach gemischt – wie fund.js, eigener Strang „tf-…“
  function wurf(...teile) {
    let h = 0x811C9DC5; for (const t of teile) { const s = String(t); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; h = Math.imul(h ^ 0x2F, 0x01000193) >>> 0; }
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296;
  }
  const fenster = (t, R = REGELN) => Math.floor(t / R.fenster_s);
  // je Viertel die klingelnde Zelle im Fenster f (Zellen des Viertels nach Kennung sortiert): Map Viertel → Kennung
  function klingeln(saat, f, zellen) {
    const je = new Map(); for (const z of zellen) { if (!je.has(z.v)) je.set(z.v, []); je.get(z.v).push(z); }
    const M = new Map(); for (const v of [...je.keys()].sort()) { const L = je.get(v).sort((a, b) => a.id - b.id); M.set(v, L[Math.floor(wurf(saat, 'tf-kl', v, f) * L.length)].id); }
    return M;
  }
  const art_von = (saat, zid, f, R = REGELN) => wurf(saat, 'tf-art', zid, f) < R.art_p ? 'kurier' : 'fahrdienst';
  const stufe_nach_ruf = (ruf, R = REGELN) => ruf >= R.stufen[2] ? 2 : ruf >= R.stufen[1] ? 1 : 0;
  const lohn_pf = (art, st, R = REGELN) => Math.round(R.lohn_dm[art] * (1 + st * R.lohn_stufe) / 10) * 10 * 100;
  const frist_s = (art, weg, st, R = REGELN) => art === 'kurier' ? weg.netz_m / R.kurier_v[st] + R.kurier_plus : weg.fahr_s / R.fd_anteil[st] + R.fd_plus;
  const PHASE = { abholen: 1, bringen: 2, fahren: 3 }, GRUND = ['zeit', 'zu_spaet', 'festnahme', 'ausgestiegen', 'aufgegeben', 'buchung'];
  const zahl = s => { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; };

  class Telefon {
    // o: geld, daten (art/karte3/telefon-daten.json), telefone (polizei-daten.json → telefone: nur Zellen, die es dort gibt, mit deren Lage), aufstieg (optional), fahndung () → Stufe,
    //    festnahmen () → Zähler, gewahrsam, drin, unterwegs () → ja/nein, auto () → {id, v} oder nichts (eigenes Auto des Spielers), saat, regeln (überschreibt REGELN),
//    gesehen ({art, x, y, nr}) – Fassung 3: Übergabe unter Kontrolle (gesamt.js gibt sie der Polizei)
    constructor(o) {
      if (!o || !o.geld) throw new Error('Telefon braucht geld (geld.js)');
      this.g = o.geld; this.au = o.aufstieg || null; this.R = Object.assign({}, REGELN, o.regeln || {}); this.saat = o.saat ?? 1;
      const nein = () => false; this.fahndung = o.fahndung || (() => 0); this.festnahmen = o.festnahmen || (() => 0);
      this.gewahrsam = o.gewahrsam || nein; this.drin = o.drin || nein; this.unterwegs = o.unterwegs || nein; this.auto = o.auto || (() => null); this.mit_auto = !!o.auto; this.gesehen = o.gesehen || null;
      const D = o.daten || {}, T = o.telefone ? new Map(o.telefone.map(t => [t[0], t])) : null;
      this.zellen = (D.zellen || []).filter(z => !T || T.has(z.id)).map(z => ({ id: z.id, x: T ? T.get(z.id)[1] : z.x, y: T ? T.get(z.id)[2] : z.y, v: z.v, kurier: z.kurier || [], fahrdienst: z.fahrdienst || [] }));
      this.zid = new Map(this.zellen.map(z => [z.id, z]));
      this.welt = null; this.f = null; this.kl = new Map(); this.pause_f = null;
      this.angebot = null; this.auftrag = null; this.zuletzt = null; this.nr = 0;
      this.z = { abgenommen: 0, angenommen: 0, erfolg: 0, gescheitert: 0, lohn_pf: 0, zeit: 0, zu_spaet: 0, festnahme: 0, ausgestiegen: 0, aufgegeben: 0, buchung: 0, ereignisse: 0, kontrolle: 0, gesehen: 0 };
    }
    verbinde(welt) { this.welt = welt; }
    jetzt() { return this.welt ? this.welt.uhr.t : 0; }
    _nein(grund) { return { ok: false, grund }; }
    _sp() { return (this.welt && this.welt.spieler) || null; }
    _melde(art, x, y, r, daten) { if (!this.welt) return; this.z.ereignisse++; this.welt.ereignisse.melde(art, { x, y, reichweite: r, dauer: this.R.ereignis_s, von: 'telefon', daten }); }
    // Fensterwechsel: neue Zellen; ein Angebot des alten Fensters verfällt (Grundsatz 12)
    _fenster() { const f = fenster(this.jetzt(), this.R); if (f !== this.f) { this.f = f; this.kl = klingeln(this.saat, f, this.zellen); if (this.angebot && this.angebot.fenster !== f) this.angebot = null; } return f; }
    // Zellen, die jetzt klingeln (keine, solange ein Auftrag läuft; nach einem angenommenen Auftrag keine mehr im selben Fenster – Fassung 2, Befund 2)
    klingelnde() {
      const f = this._fenster(); if (this.auftrag || this.pause_f === f) return [];
      const L = []; for (const id of this.kl.values()) { const z = this.zid.get(id); L.push({ id, x: z.x, y: z.y, v: z.v }); }
      return L.sort((a, b) => a.id - b.id);
    }
    _sperre() {
      if (this.gewahrsam()) return 'gewahrsam'; if (this.drin()) return 'drinnen'; if (this.unterwegs()) return 'unterwegs'; if (this.auto()) return 'im_auto';
      if (this.fahndung() >= this.R.sperre_fahndung) return 'fahndung'; return null;
    }
    _zufuss() { return !this.gewahrsam() && !this.drin() && !this.unterwegs() && !this.auto(); }
    abnehmen(id) {
      const s = this._sperre(); if (s) return this._nein(s);
      if (this.auftrag) return this._nein('laeuft');
      const p = this._sp(); if (!p) return this._nein('nichts_hier');
      let L = this.klingelnde().filter(z => Math.hypot(z.x - p.x, z.y - p.y) <= this.R.nah_m); if (id != null) L = L.filter(z => z.id === id);
      if (!L.length) return this._nein('nichts_hier');
      const z = this.zid.get(L.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0].id), f = this.f;
      const art = this.mit_auto ? art_von(this.saat, z.id, f, this.R) : 'kurier', wege = z[art]; if (!wege.length) return this._nein('nichts_hier');
      const weg = Math.floor(wurf(this.saat, 'tf-weg', z.id, f) * wege.length), W = wege[weg], st = stufe_nach_ruf(this.au ? this.au.ruf : 0, this.R);
      this.angebot = { zelle: z.id, fenster: f, art, stufe: st, weg, lohn_pf: lohn_pf(art, st, this.R), frist_s: frist_s(art, W, st, this.R), kontrolle: wurf(this.saat, 'tf-ko', z.id, f) < this.R.kontrolle_p, a: { id: W.a, x: W.ax, y: W.ay }, b: { id: W.b, x: W.bx, y: W.by } };
      this.z.abgenommen++; const ang = Object.assign({}, this.angebot, { a: Object.assign({}, this.angebot.a), b: Object.assign({}, this.angebot.b) }); delete ang.kontrolle;   // am Telefon nicht zu sehen
      return { ok: true, angebot: ang };
    }
    annehmen() {
      const A = this.angebot; if (!A || this.auftrag) return this._nein('kein_angebot');
      const s = this._sperre(); if (s) return this._nein(s);
      if (this._fenster() !== A.fenster) { this.angebot = null; return this._nein('vorbei'); }
      const z = this.zid.get(A.zelle), p = this._sp(); if (!p || Math.hypot(z.x - p.x, z.y - p.y) > this.R.nah_m) return this._nein('zu_weit');
      const t = this.jetzt(), tempo = this.welt ? this.welt.uhr.tempo : 1;
      this.auftrag = Object.assign({ nr: ++this.nr, phase: 'abholen', seit: t, tempo, bis_t: t + this.R.abhol_s * tempo, festn0: this.festnahmen(), auto: null }, A);
      this.angebot = null; this.pause_f = A.fenster; this.z.angenommen++;
      this._melde('auftrag_angenommen', z.x, z.y, 0, { nr: this.nr, art: A.art, stufe: A.stufe });
      return { ok: true, auftrag: { nr: this.nr, art: A.art, stufe: A.stufe, phase: 'abholen' } };
    }
    aufgeben() { if (!this.auftrag) return this._nein('kein_auftrag'); this._ende(false, 'aufgegeben'); return { ok: true }; }
    // Fassung 3: nach dem Abholen ist die Kontrolle am Ziel zu sehen; Abgabe dort wird gesehen
    _abgeholt(X) { if (X.kontrolle) { this.z.kontrolle++; this._melde('auftrag_kontrolle', X.b.x, X.b.y, this.R.kontrolle_m, { nr: X.nr }); } }
    _abgabe(X) { if (X.kontrolle) { this.z.gesehen++; if (this.gesehen) this.gesehen({ art: 'auftrag_uebergabe', x: X.b.x, y: X.b.y, nr: X.nr }); } }
    _ende(ok, grund) {
      const X = this.auftrag; this.auftrag = null; let lohn = 0;
      if (ok) {
        if (this.g.schoepfe('sp:bar', X.lohn_pf, 'w', 'auswaerts')) lohn = X.lohn_pf; else { ok = false; grund = 'buchung'; }
      }
      if (ok) { this.z.erfolg++; this.z.lohn_pf += lohn; if (this.au) this.au.gib('auftrag', { art: X.art, nr: X.nr }); }
      else { this.z.gescheitert++; this.z[grund]++; }
      this.zuletzt = { nr: X.nr, art: X.art, stufe: X.stufe, ok, grund: ok ? null : grund, lohn_pf: lohn, t: this.jetzt() };
      const p = this._sp() || { x: 0, y: 0 }; this._melde('auftrag_ende', p.x, p.y, 0, { nr: X.nr, ok, grund: ok ? null : grund });
    }
    // ---------- fester Schritt: Festnahme, Frist, Übergaben ----------
    schritt(dt, welt) {
      this.welt = welt; this._fenster(); const X = this.auftrag, p = welt.spieler;
      // ein Angebot verfällt, wenn der Spieler von der Zelle weggeht (Grundsatz 12, Befund 5)
      if (!X) { const A = this.angebot; if (A && p) { const z = this.zid.get(A.zelle); if (Math.hypot(z.x - p.x, z.y - p.y) > this.R.nah_m) this.angebot = null; } return; }
      const t = welt.uhr.t;
      if (this.festnahmen() > X.festn0) return this._ende(false, 'festnahme');
      if (t > X.bis_t) return this._ende(false, X.phase === 'abholen' ? 'zu_spaet' : 'zeit');
      const nah = (q, r) => Math.hypot(q.x - p.x, q.y - p.y) <= r;
      if (X.art === 'kurier') {
        if (!this._zufuss()) return;
        if (X.phase === 'abholen' && nah(X.a, this.R.kurier_m)) { X.phase = 'bringen'; X.bis_t = t + X.frist_s * X.tempo; this._melde('auftrag_uebergabe', X.a.x, X.a.y, this.R.uebergabe_m, { nr: X.nr, wo: 'a' }); this._abgeholt(X); }
        else if (X.phase === 'bringen' && nah(X.b, this.R.kurier_m)) { this._melde('auftrag_uebergabe', X.b.x, X.b.y, this.R.uebergabe_m, { nr: X.nr, wo: 'b' }); this._abgabe(X); this._ende(true); }
        return;
      }
      const A = this.auto(), steht = A && Math.abs(A.v || 0) < this.R.steht_v && !this.unterwegs() && !this.drin() && !this.gewahrsam();
      if (X.phase === 'abholen') {
        if (steht && nah(X.a, this.R.fahrgast_m)) { X.phase = 'fahren'; X.auto = A.id; X.bis_t = t + X.frist_s * X.tempo; this._melde('auftrag_uebergabe', X.a.x, X.a.y, this.R.uebergabe_m, { nr: X.nr, wo: 'a' }); this._abgeholt(X); }
        return;
      }
      if (!A || A.id !== X.auto) return this._ende(false, 'ausgestiegen');
      if (steht && nah(X.b, this.R.fahrgast_m)) { this._melde('auftrag_uebergabe', X.b.x, X.b.y, this.R.uebergabe_m, { nr: X.nr, wo: 'b' }); this._abgabe(X); this._ende(true); }
    }
    // ---------- Prüfsumme und Selbstprüfung ----------
    pruefe() {
      const X = this.auftrag;
      return { phase: X && !PHASE[X.phase] ? 1 : 0, zaehler: this.z.erfolg + this.z.gescheitert + (X ? 1 : 0) !== this.z.angenommen ? 1 : 0,
        gruende: GRUND.reduce((s, g) => s + this.z[g], 0) !== this.z.gescheitert ? 1 : 0 };
    }
    zustand() {
      const z = Object.values(this.z); z.push(this.f === null ? -1 : this.f, this.pause_f === null ? -1 : this.pause_f, this.nr);
      const A = this.angebot; z.push(A ? 1 : 0); if (A) z.push(A.zelle, A.fenster, A.art === 'kurier' ? 1 : 2, A.stufe, A.weg, A.lohn_pf, A.frist_s, A.kontrolle ? 1 : 0);
      const X = this.auftrag; z.push(X ? 1 : 0);
      if (X) z.push(X.nr, X.zelle, X.art === 'kurier' ? 1 : 2, X.stufe, X.weg, PHASE[X.phase] || 0, X.bis_t, X.lohn_pf, X.festn0, X.auto ? zahl(X.auto) : 0, X.tempo, X.frist_s, X.kontrolle ? 1 : 0);
      return z;
    }
  }

  // Probelauf für die Gesamtwelt und den Ladetest: ein Spieltag, je Fenster der erste Auftrag an der ersten klingelnden Zelle, Wege ohne Zeit (Teleport), Fahrdienst mit Auto „A1“
  // M: { K3, G3 }, D: { orte (geld-orte.json), telefon (telefon-daten.json), telefone (polizei-daten.json → telefone) }
  function probelauf(M, D) {
    const W = new M.K3.Welt({ saat: 1, uhr: { start: 0, tempo: 1800 } }), g = new M.G3.Geld({ orte: D.orte }); W.melde_an('geld', 'folgen', g); g.verbinde(W);
    let auto = null; const k = new Telefon({ geld: g, daten: D.telefon, telefone: D.telefone, auto: () => auto, saat: 1 }); W.melde_an('telefon', 'folgen', k); k.verbinde(W);
    for (let f = 0; f < 4; f++) {
      W.laufe(f * REGELN.fenster_s + 600 - W.uhr.t); const L = k.klingelnde(); if (!L.length) continue; const z = L[0];
      W.spieler = { x: z.x, y: z.y, blick: 0 }; const r = k.abnehmen(); if (!r.ok || !k.annehmen().ok) continue; const A = r.angebot;
      if (A.art === 'fahrdienst') auto = { id: 'A1', v: 0 };
      W.spieler = { x: A.a.x, y: A.a.y, blick: 0 }; W.schritt(); W.schritt(); W.spieler = { x: A.b.x, y: A.b.y, blick: 0 }; W.schritt(); W.schritt(); auto = null;
    }
    return { summe: W.pruefsumme(), erfolg: k.z.erfolg, lohn_pf: k.z.lohn_pf };
  }

  const TF = { Telefon, REGELN, wurf, fenster, klingeln, art_von, stufe_nach_ruf, lohn_pf, frist_s, probelauf };
  if (typeof module !== 'undefined' && module.exports) module.exports = TF; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Telefon3: TF });
})(typeof window !== 'undefined' ? window : globalThis);
