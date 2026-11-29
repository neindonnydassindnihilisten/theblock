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
  // AUSBAU-B Anfang (B1a Fassung 2, Auftrag 2026-11-27-2049-ausbau-b, Bauzettel docs/plan/bauzettel-verkehr-ab.md)
  // „Der ganze Wagen“ ist der Umriss seines Kastens: Punkte auf beiden Längsseiten, höchstens UMRISS_M auseinander, die vier Ecken immer dabei (Wahl W2 Fassung 2).
  // Geparkter Wagen am Bordstein: derselbe Kasten wie bei den Zusammenstößen (zaehleStoesse).
  const UMRISS_M = 1.0, PARK_L = 4.3, PARK_B = 1.75;
  // B1b, Fassung 2 (B1e, Auftrag 2026-11-28-1619-ausbau-b): ein Wagen merkt sich so viele Linien hinter sich, wie sein Heck braucht – bis ihre Länge seine Länge um HER_RAND übersteigt.
  // Vorher fest vier Linien („genug für 18,1 m Bahn über eine Stummelspur“ – nie gemessen; auf einer Kette kurzer Linien lag das Heck bis 2,5 m neben dem Weg; Befund 7)
  const HER_RAND = 1.0;
  function merke(V, a, id) { const h = [id].concat(a.her || []); let m = 0, k = 0; while (k < h.length && m < a.l + HER_RAND) { m += V.seg.get(h[k]).L.l; k++; } a.her = h.slice(0, Math.max(1, k)); }
  // B1c (Auftrag 2026-11-28-0158-ausbau-b): Freigabe G13 genau. Zwei Wagen auf Nachbarbögen sperren sich nur, wo sich ihre Kästen auf ihren Wegen berühren können:
  // Kästen in Schritten von G13_SCHRITT längs beider Wege, rundum um G13_RAND größer (die Prüfung nennt „eng“, was sich ohne Zugabe berührt, und „frei“, was sich mit 0,25 m nicht berührt).
  const G13_SCHRITT = 0.5, G13_RAND = 0.12;
  // B1d: Parkverbot, wo der Kasten eines Lkw (LAENGE.gross) auf seiner Spur oder seinem Bogen einen geparkten Wagen berührt (verkehr.md Regel 10: geparkt wird „nicht in der Spur“).
  // Die Plätze liegen 2,17–2,22 m neben der Spurmitte, der Lkw fährt 9–15 cm an ihnen vorbei; an Knicken der Spur schneidet die Sehne des Kastens hinein.
  const PARK_SCHRITT = 0.25, PARK_RAND = 0.04;
  // AUSBAU-B (B2, Wagentypen): das längste Modell der Blase (Sattelzug, 12 m, daten/fahrzeuge.json) fährt nur auf Haupt-, Sammel- und Schnellstraßen – dort gilt das Verbot auch für ihn
  // (die Prüfung W5 vergleicht mit dem Katalog). LANG_KL: die Straßenklassen langer Wagen (über 6 m)
  const LAENGSTE = 12.0, LANG_KL = ['haupt', 'sammel', 'schnell'];
  // AUSBAU-B (B3a, Auftrag 2026-11-28-1619-ausbau-b, Bauzettel docs/plan/bauzettel-dynamik-ab.md): Vorbeifahren an stehenden Wagen (verkehr.md Regel 9; StVO § 20 Abs. 1 „nur vorsichtig“).
  // Der Vordermann steht seit steht_s, vor ihm vor_frei_m frei, keine Haltelinie näher als linie_m; man selbst wartet seit warten_s höchstens luecke_m dahinter; fertig vorbei mindestens
  // kreuzung_m vor dem Ende der Spur; Tempo dabei höchstens v; seitlich gleiten in gleiten_s; die Gegenspur muss für die ganze Zeit plus rest_s frei sein
  // AUSBAU-B (B3b): Einsatzwagen (a.einsatz; § 38 Abs. 1 StVO „freie Bahn schaffen“): wer ihn bis hinten_m hinter sich hat, fährt rechts_m nach rechts und hält (Bremsweg mit brems m/s²);
  // er fährt links_m nach links versetzt vorbei; am Knoten Vorrang auch bei Rot, andere bekommen keine Freigabe auf feindlichen Bögen, solange er bis vorrang_m vor der Linie ist
  // AUSBAU-B (B3c): Fahrstil je Wagen (re3-studie R10; Wahl W24 rund um die Stadtwerte IDM.T/IDM.a, ±25 % – keine Spannen aus der Literatur): Zeitlücke T und Anfahren a; Anteile vorsichtig/normal/forsch je Klasse (Wahl W24),
  // gewürfelt aus der Nummer des Wagens (eigener Wurf, kein Strang – die übrigen Würfe bleiben, wie sie waren); Wagen der Kerne (typ) fahren „normal“
  const STIL = { vorsichtig: { T: 1.6, a: 1.2, geduld_s: 35 }, normal: { T: 1.3, a: 1.4, geduld_s: 25 }, forsch: { T: 1.0, a: 1.8, geduld_s: 15 } };   // geduld_s: ab so langem Warten ungeduldig (Regel 8; vorher für alle 25 s)
  const STIL_ANTEIL = { standard: [0.2, 0.6, 0.2], chef: [0.1, 0.5, 0.4], arm: [0.3, 0.6, 0.1], gross: [0.4, 0.6, 0] };
  function stilWahl(klasse, nr) { const A = STIL_ANTEIL[klasse] || STIL_ANTEIL.standard, z = K3 && K3.wuerfel ? K3.wuerfel('fahrstil', nr) : 0.5; return z < A[0] ? 'vorsichtig' : z < A[0] + A[1] ? 'normal' : 'forsch'; }
  // AUSBAU-B (B3d): ab diesem Tempo gilt der Vordermann auf demselben Weg als fahrender Pulk (m/s)
  const PULK_V = 2.0;
  // AUSBAU-B Anfang (B1f, Lauf 10, Auftrag 2026-11-29-0918-ausbau-b, Bauzettel docs/plan/bauzettel-nebenspur-ab.md): lange Wagen neben der Nachbarspur.
  // Am Knick einer Spur liegt der Kasten eines langen Wagens als Sehne innen über der Linie und reicht in die Nachbarspur (gemessen 29.11.: art/karte3/ausbau-b/b10-b1-flackern.txt;
  // zwei Wagen bis 5,2 m berühren sich nirgends). Ist einer von zwei Wagen auf Nachbarspuren derselben Richtung länger als lang_m, gibt der mit der Nase weiter hinten nach:
  // berühren sich die Kästen (beide rundum rand_m größer), wenn beide bis zeit_s weiterfahren (Schritt schritt_s; er gleich schnell, der andere gleich schnell oder weiter bremsend), bremst er mit
  // der kleinsten Verzögerung (Stufen von brems_schritt bis brems_max), mit der sie sich bis zeit_s nicht berühren – früh gesehen sanft, spät stark. Steht der Hintere (unter steh_v),
  // gibt der Vordere nach (Wahl W59, Fassung 2)
  // AUSBAU-B (B1h, Lauf 13, Auftrag 2026-11-29-2107-ausbau-b, Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md Abschnitt 6): puffer_m – wer hinter einem langsamen Vorderen bleibt, rechnet
  // seinen eigenen Kasten so viel weiter vorn (sonst stand er genau an der Grenze und kroch hinein; gemessen 29.11., N5 saat 303)
  const NB = { lang_m: 6.0, zeit_s: 4.0, schritt_s: 0.1, rand_m: 0.12, brems_schritt: 0.25, brems_max: 9.0, steh_v: 0.5, warte_gleich_s: 0.15, puffer_m: 1.0 };
  // AUSBAU-B Ende
  // AUSBAU-B Anfang (B1g, Lauf 11, Auftrag 2026-11-29-1522-ausbau-b, Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md): lange Wagen und die Gegenrichtung am Knick (StVO § 6).
  // Am Knick reicht die Sehne des Kastens eines langen Wagens in einer Linkskurve über die Mitte in die Gegenspur (gemessen 29.11.: art/karte3/ausbau-b/b1g-abtastung.txt – 93 Spurpaare 12/4,4 m,
  // keines unter 7,5 m). Wer dort ragen würde, fährt nicht in den Knick, solange Gegenverkehr dort ist oder kommt; der Gegenverkehr hat Vorrang, außer der lange Wagen ist schon drin oder
  // kann nicht mehr komfortabel halten (kannHalten). min_l: kürzere Wagen haben keine Zone (0: alle; Infinity schaltet die Regel ab – nur für Prüfungen); zeit_s: Vorausschau höchstens;
  // abtast_m/punkt_m: Zone je Spur und Länge in diesen Schritten der Nase, Punkte der Längsseiten in diesem Abstand; halt_b: wer wartet, hält mit dieser Verzögerung 1 m vor der Zone
  // (unter kannHalten 3,5 m/s² – so bleibt er haltefähig); draengen_b: nach der Geduld fährt er, wenn der Gegenverkehr dafür nur so stark bremsen muss (wie halt_b: wer nachgibt, bremst erst ab halt_b – mit 3,5 musste er dann bis 5 m/s², gemessen 29.11., G19); kriech_v: wer nachgibt,
  // rechnet auch damit, dass der andere so langsam durch die Engstelle kriecht (Wahl W61)
  // AUSBAU-B (B1h): kreuz_m – die Zone liegt nur auf der Strecke: ganzer Kasten auf der Spur und so weit von beiden Enden weg (an der Kreuzung regelt die Kreuzung; verkehr.md Regel 7,
  // StVO § 11 Abs. 1; Wahl W65: gemessen 29.11. – 5, 7 und 10 m: V8 grün, 10 m: k3-gegenrichtung 19/19, 15 m: rot an Richtung 148)
  const GG = { min_l: 0, zeit_s: 10.0, schritt_s: 0.1, abtast_m: 0.5, punkt_m: 0.5, steh_v: 0.5, gleich_s: 0.15, halt_b: 2.5, draengen_b: 2.5, kriech_v: 2.0, los_n: 15, kreuz_m: 7.5 };
  // AUSBAU-B Ende
  const EZ = { rot_v: 30 / 3.6, hinten_m: 40, rechts_m: 1.4, links_m: 0.8, gleiten_s: 1.5, brems: 2.5, vorrang_m: 50, vorbei_m: 2, rand_m: 0.1, raum_vor_m: 8, raum_hinter_m: 15 };
  // AUSBAU-B (B3b, Befunde 1, 2 des zweiten Prüfers B3): rechts ran nur so weit, wie rechts Platz ist (Nachbarspur mit Wagen, geparkte Wagen; rand_m Luft, raum_vor_m/raum_hinter_m: so weit vor/hinter
  //   dem Wagen wird geschaut). Reicht der Platz nicht, damit der Einsatzwagen vorbeikommt, hält er nicht an, sondern fährt weiter (der Einsatzwagen folgt ihm, bis Platz ist)
  const VB = { steht_s: 3, warten_s: 1, luecke_m: 12, vor_frei_m: 20, linie_m: 25, kreuzung_m: 15, v: 20 / 3.6, gleiten_s: 1.5, rest_s: 3, hinten_m: 2, quer_max_m: 5, krumm_m: 0.5, gegen_v: 20 / 3.6, gegen_b: 1.5, einm_m: 25, gegen_vor_m: 10, abbruch_m: 30 };
  //   gegen_vor_m: so weit vor dem Bus ist der Gegenverkehr schon langsam (das IDM folgt dem Wunschtempo mit Verzug); abbruch_m: kommt beim Ausscheren Gegenverkehr bis so weit hinter das Ende, schert er wieder ein, solange er noch hinter dem Stehenden ist
  // AUSBAU-B (B3a, Befunde 7–9 des zweiten Prüfers B3): krumm_m – der feste Versatz zur Gegenspur darf sich auf der ganzen Strecke um höchstens so viel ändern (sonst Kurve: nicht vorbei);
  //   einm_m – wer in einer Einmündung so nah an der Linie in die Gegenspur will, sperrt auch; gegen_v – der Gegenverkehr fährt an einem haltenden Linienbus höchstens so schnell
  //   (StVO § 20 Abs. 1: „auch im Gegenverkehr, nur vorsichtig“; 20 km/h wie beim Vorbeifahren, Wahl) und bremst dafür mit gegen_b m/s² vorher
  // B2: wer ausparkt, ist höchstens so lang (der Platz ist 4,3 m; Motor und Kern zeichnen und rechnen geparkte Wagen 4,3 m)
  const PARK_MAX = 5.0;
  // die überstrichenen Plätze je Netz (nach Inhalt): die Rechnung läuft einmal, nicht für jede Welt neu
  const VERBOT = new Map();
  // Bordsteinplätze: Platz-ID → Auto-Nr. oder 'fest' (geparkt, nicht im Verkehr) oder der Wert eines anderen Kerns. Ein geparkter Wagen ('fest') wird auf einem Platz mit Parkverbot
  // nicht angenommen – so stellt auch kein Aufrufer (Motor, gesamt.js) einen hin. kommtAn() ist für den Wagen, der sein Parkziel erreicht hat (das Ziel wählt fahrt() nie im Verbot;
  // Kerne mit eigenem Parkziel verantworten ihren Platz selbst).
  class Plaetze extends Map {
    constructor(verbot) { super(); this.verbot = verbot; }
    set(k, v) { if (v === 'fest' && this.verbot(k)) return this; return super.set(k, v); }
    kommtAn(k) { return super.set(k, 'fest'); }
  }
  // AUSBAU-B Ende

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
      // AUSBAU-B (B1b): Bögen, in denen noch das Heck eines Wagens liegt, der sie mit der Nase schon verlassen hat
      this.nachlaufSegs = new Set();
      this.z = { zusammenstoss: 0, rot_gefahren: 0, ohne_freigabe: 0, harte_bremsung: 0, entfernt_haengt: 0, angekommen: 0, erzeugt: 0, im_bild_erzeugt: 0, im_bild_entfernt: 0, auffahren: 0, ohne_weg: 0, max_warten: 0 };
      // Segmente: Spuren 'S<r>_<i>' und Bögen 'B<id>'
      this.seg = new Map();
      for (const r of netz.richtungen) for (const s of r.spuren) this.seg.set('S' + r.id + '_' + s.i, { id: 'S' + r.id + '_' + s.i, art: 'spur', r: r.id, i: s.i, L: linie(s.p), v0: r.tempo, raus: [], autos: [] });
      for (const b of netz.boegen) this.seg.set('B' + b.id, { id: 'B' + b.id, art: 'bogen', b, L: linie(b.p), v0: b.tempo, autos: [], nach: 'S' + b.nach[0] + '_' + b.nach[1] });
      for (const b of netz.boegen) { const s = this.seg.get('S' + b.von[0] + '_' + b.von[1]); if (s) s.raus.push(b.id); const t = this.seg.get('S' + b.nach[0] + '_' + b.nach[1]); if (t) (t.rein = t.rein || []).push(b.id); }
      this.knoten = netz.knoten; this.phasen = netz.phasen || {};
      this.gegen = new Map(); const jeKante = new Map(); for (const r of netz.richtungen) { const l = jeKante.get(r.kante) || []; l.push(r.id); jeKante.set(r.kante, l); }
      for (const l of jeKante.values()) if (l.length === 2) { this.gegen.set(l[0], l[1]); this.gegen.set(l[1], l[0]); }
      // Richtungsgraph für die Wegsuche: Richtung → [Bogen → Richtung]
      this.rgraph = new Map();
      for (const b of netz.boegen) { const l = this.rgraph.get(b.von[0]) || []; if (!l.some(e => e[1] === b.nach[0])) l.push([b.id, b.nach[0]]); this.rgraph.set(b.von[0], l); }
      this.rlen = netz.richtungen.map(r => r.spuren[0].l);
      // Parkplätze je Richtung (Bordstein), als Plätze belegbar
      this.park = new Map(); for (const p of netz.parken) { const l = this.park.get(p.richtung) || []; l.push(p); this.park.set(p.richtung, l); }
      // AUSBAU-B (B1d): Plätze mit Parkverbot nehmen keinen geparkten Wagen an
      this.belegt = new Plaetze(id => this.parkverbot().has(id)); this.geparkt = new Set();
      this.parkGitter = new Map(); for (const p of netz.parken) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const k = (Math.floor(p.x / 12) + dx) + ',' + (Math.floor(p.y / 12) + dy); (this.parkGitter.get(k) || this.parkGitter.set(k, []).get(k)).push(p); }                       // Parkplatz-ID → Auto-Nr. oder 'fest' (geparkt, nicht im Verkehr)
      this.rand = netz.knoten.filter(k => k.art === 'rand').map(k => k.id);
      // AUSBAU-B Anfang (B1c): Nachbarbögen – am selben Knoten, andere Zufahrt-Spur, andere Ausfahrt-Spur, keine Feinde (Feinde regeln G6–G9). Vorher: nur Paare unter 3,6 m Abstand
      // der Linien, und dort sperrte jeder Wagen im Nachbarbogen, sobald einer von beiden lang war (G13 pauschal; gefunden 18.11.: Lkw im Linksbogen und Pkw im Rechtsbogen 3,44 m daneben).
      // Jetzt entscheidet konflikt13(), ob sich die beiden Kästen auf ihren Wegen wirklich berühren können – bei jedem Abstand.
      this.nahLang = new Map(); { const jeK = new Map(); for (const b of netz.boegen) (jeK.get(b.knoten) || jeK.set(b.knoten, []).get(b.knoten)).push(b);
        for (const L of jeK.values()) for (const a of L) for (const b of L) { if (a.id === b.id || (a.von[0] === b.von[0] && a.von[1] === b.von[1]) || (a.nach[0] === b.nach[0] && a.nach[1] === b.nach[1])) continue;
          if (a.feinde.some(f => f[0] === b.id) || b.feinde.some(f => f[0] === a.id)) continue;
          (this.nahLang.get(a.id) || this.nahLang.set(a.id, []).get(a.id)).push(b.id); } }
      this.k13 = new Map(); this.kaesten13_ = new Map();
      // AUSBAU-B Ende
    }

    // ---------- Ampel ----------
    gruen(bogenId) { return this.licht(bogenId) === 'gruen'; }
    // Lichtzeichen für einen Bogen: 'gruen', 'gelb' (letzte 3 s des Grüns: wer noch halten kann, hält) oder 'rot'; ohne Ampel immer 'gruen'
    licht(bogenId) {
      const b = this.N.boegen[bogenId], P = this.phasen[b.knoten]; if (!P) return 'gruen';
      const t = ((this.zeit + P.versatz) % P.umlauf + P.umlauf) % P.umlauf, g = P.gelb || 3;
      for (const ph of P.phasen) if (ph.gruen.includes(bogenId)) return t >= ph.von && t < ph.bis - g ? 'gruen' : t >= ph.bis - g && t < ph.bis ? 'gelb' : 'rot';
      return 'rot';
    }
    kannHalten(a, dist) { return dist >= a.v * a.v / (2 * 3.5) + 0.5; }      // komfortabel bremsen mit 3,5 m/s²

    // ---------- Wegsuche über Richtungen (Dijkstra nach Länge; Ampeln kosten 8 s, Linksabbieger 4 s) ----------
    weg(vonR, nachR, gross = false) {
      if (vonR === nachR) return [];
      const dist = new Map([[vonR, 0]]), vor = new Map(), offen = [[0, vonR]];
      while (offen.length) {
        let bi = 0; for (let i = 1; i < offen.length; i++) if (offen[i][0] < offen[bi][0]) bi = i;
        const [d, r] = offen.splice(bi, 1)[0]; if (d > dist.get(r)) continue; if (r === nachR) break;
        for (const [bid, r2] of this.rgraph.get(r) || []) {
          const b = this.N.boegen[bid]; const k = this.knoten[b.knoten];
          const eng = gross && (this.N.richtungen[r2].kl === 'wohn' || this.N.richtungen[r2].kl === 'gasse') && r2 !== nachR;   // Laster und Busse meiden Wohnstraßen und Gassen (zu eng, Lkw-Verbot)
          const nd = d + this.rlen[r2] / Math.max(3, this.N.richtungen[r2].tempo) * (eng ? 20 : 1) + (k.regel === 'ampel' ? 8 : 0) + (b.art === 'links' ? 4 : 0) + (b.art === 'wende' ? 20 : 0);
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
        parkziel: o.parkziel || null, warten: 0, haengt: 0, steht: 0, frei: null, fahrer: o.fahrer || null, typ: o.typ || null, farbe: o.farbe ?? 0, zuletzt: 0,
        // AUSBAU-B (B2): Modell, Höchsttempo (m/s) und Fahrstil aus den Wagentypen; ohne sie wie bisher (derselbe Wurf aus dem Zufall, Faktor 1)
        fahrstil: null, modell: o.modell || null, vmax: o.vmax || null, stand: 0, vorbei: null, vorbeiSpur: null, einsatz: !!o.einsatz, platz: null, links: 0, wunsch: o.wunsch ?? (0.85 + 0.25 * (this.zufall ? this.zufall.zahl() : 0.5)) * (o.stil ?? 1) };
      // AUSBAU-B (B3c): Fahrstil
      a.fahrstil = o.fahrstil && STIL[o.fahrstil] ? o.fahrstil : a.typ ? 'normal' : stilWahl(klasse, a.nr);
      seg.autos.push(a); this.sortiere(seg); this.autos.push(a); this.z.erzeugt++; return a;
    }
    // Ausparken oder Erzeugen nur mit Lücke: vorn 8 m, hinten 8 m plus 2,5 s Fahrt des Nachfolgers; am Spuranfang auch nicht, wenn gleich einer aus dem Bogen kommt
    // AUSBAU-B (B2): l = Länge des neuen Wagens (vorher fest 4,5 m; ein 12-m-Wagen entstand sonst mit dem Heck auf dem Hintermann)
    // AUSBAU-B Anfang (Spur B, B6 Autos klauen, Auftrag 2026-11-29-0349-ausbau-b): liegt auf der Spur s zwischen d0 und d1 ein Hindernis (Kreis wie in hindernis(): näher als 1,1 m + r)?
    // Für Entstehen (platzFrei) und Spurwechsel – vorher sahen beide nur Autos: ein Wagen wechselte neben einem stehengelassenen Auto in die Spur und stand in ihm (Prüfung k3-autoklau K14)
    hindernisAuf(s, d0, d1) {
      const H = this.hindernisse; if (!H || !H.length) return false;
      for (let d = Math.max(0, d0); d <= Math.min(s.L.l, d1) + 1e-9; d += 1) { const p = lage(s.L, Math.min(d, s.L.l)); for (const h of H) if (h.bx === undefined && Math.hypot(p.x - h.x, p.y - h.y) < 1.1 + h.r) return true; }
      return false;
    }
    // AUSBAU-B Ende
    platzFrei(segId, d, v = 0, l = 4.5) {
      const s = this.seg.get(segId); if (!s) return false;
      if (s.art === 'spur' && this.N.richtungen[s.r].einspurig && !this.gasseFrei(s.r)) return false;   // einspurige Gasse: nicht gegen den Gegenverkehr
      for (const x of s.autos) { if (x.d >= d && x.d - x.l - d < 8) return false; if (x.d < d && d - l - x.d < 8 + Math.max(0, x.v - v) * 2.5) return false; }
      // AUSBAU-B (B6): nicht auf ein Hindernis (stehengelassenes Auto, Spieler) – bis 2 m hinter dem Heck und 8 m vor der Nase
      if (this.hindernisAuf(s, d - l - 2, d + 8)) return false;
      if (d < 40 && (s.rein || []).some(j => this.seg.get('B' + j).autos.length)) return false;
      if (s.art === 'spur') for (const t of this.N.richtungen[s.r].spuren) { if (t.i === s.i) continue; const ts = this.seg.get('S' + s.r + '_' + t.i);   // wer gerade die Spur wechselt, belegt noch beide
        for (const x of ts.autos) if (x.quer && Math.abs(x.d * s.L.l / ts.L.l - d) < 12) return false; }
      const p = lage(s.L, d); for (const x of this.autos) { const q = this.koerper(x); if (Math.abs(q.x - p.x) < 9 && Math.abs(q.y - p.y) < 9) return false; }
      // AUSBAU-B (B2): ein langer Wagen braucht dieselbe Freiheit auch an Mitte und Heck
      if (l > 4.5) for (const t of [d - l / 2, d - l]) { const p2 = lage(s.L, Math.max(0, t)); for (const x of this.autos) { const q = this.koerper(x); if (Math.abs(q.x - p2.x) < 9 && Math.abs(q.y - p2.y) < 9) return false; } }   // in der Welt: niemand näher als 9 m (Mündungen, Kreuzungen)
      return true;
    }
    gasseFrei(r) {                                                         // Gegenrichtung einer einspurigen Gasse leer: keiner drin, keiner im Bogen hinein, keiner mit Freigabe hinein
      const gg = this.gegen.get(r); if (gg === undefined) return true; const gs = this.seg.get('S' + gg + '_0');
      if (gs.autos.length || (gs.rein || []).some(j => this.seg.get('B' + j).autos.length)) return false;
      for (const x of this.autos) if (x.frei !== null && this.N.boegen[x.frei].nach[0] === gg) return false;
      return true;
    }
    sortiere(seg) { seg.autos.sort((x, y) => y.d - x.d); }
    entferne(a, grund, sicht) {
      // AUSBAU-B Anfang (B1a Fassung 2): Zähler am Trichter (verkehr.md Regel 27) – wer als „außer Sicht“ entfernt wird (Blase, letzter Ausweg) und doch mit einem Teil im Blick liegt, wird gezählt
      if (grund === 'blase' || grund === 'entfernt_haengt') { const si = sicht || this.o.sichtbar; if (si && this.imBlick(a, si)) this.z.im_bild_entfernt++; }
      // AUSBAU-B Ende
      const seg = this.seg.get(a.seg); if (seg) seg.autos = seg.autos.filter(x => x !== a);
      // AUSBAU-B (B1b): Marke für den Nachlauf der Bögen (wer entfernt ist, liegt nirgends mehr mit dem Heck)
      a.fort = true;
      this.autos = this.autos.filter(x => x !== a); if (a.parkziel && this.belegt.get(a.parkziel) === a.nr) this.belegt.delete(a.parkziel);
      if (grund && this.z[grund] !== undefined) this.z[grund]++;
    }
    lage(a) { const s = this.seg.get(a.seg); const q = lage(s.L, a.d);
      // AUSBAU-B (B3a): beim Vorbeifahren seitlich zur Gegenspur versetzt (Anteil k)
      if (a.vorbei) { q.x += a.vorbei.dx * a.vorbei.k; q.y += a.vorbei.dy * a.vorbei.k; }
      // AUSBAU-B (B3b): rechts rangefahren (Platz für den Einsatzwagen) bzw. links versetzt (der Einsatzwagen selbst); Normale der Spur am Ort der Nase
      if (a.platz || a.links) { const o_ = this.seitlich(a); q.x += o_.x; q.y += o_.y; }
      if (a.quer) { const f = a.quer.t / 1.5; return { x: q.x + a.quer.dx * f, y: q.y + a.quer.dy * f, a: q.w }; } return { x: q.x, y: q.y, a: q.w }; }

    // Fahrt planen: von einer Richtung zu einer Zielrichtung; Parkplatz am Ziel vorher belegen (Grundsatz 3)
    fahrt(a, zielR) {
      const r = this.seg.get(a.seg).art === 'spur' ? this.seg.get(a.seg).r : this.N.boegen[this.seg.get(a.seg).b.id].nach[0];
      const w = this.weg(r, zielR, a.l > 6); if (!w) { this.z.ohne_weg++; return false; }
      a.weg = w; a.ziel = zielR; a.parkziel = null;
      // AUSBAU-B (B1d): kein Parkziel auf einem Platz mit Parkverbot
      const verbot = this.parkverbot(), frei = (this.park.get(zielR) || []).filter(p => !this.belegt.has(p.id) && !verbot.has(p.id)); const p = frei.find(q => q.s >= 15) || frei[0];   // lieber nicht gleich hinter der Kreuzung
      // AUSBAU-B (B2, Befund 9): wer länger ist als ein Platz fasst (PARK_MAX), parkt nicht am Bordstein ein – er würde dort zu einem geparkten 4,3-m-Wagen
      if (p && a.l <= PARK_MAX) { this.belegt.set(p.id, a.nr); a.parkziel = p.id; a.parks = p.s; }
      return true;
    }

    // ---------- Vordermann und Haltelinie auf dem eigenen Weg ----------
    voraus(a) { const f = this.voraus0(a);
      // AUSBAU-B (B1f): lange Wagen neben der Nachbarspur – der Hintere bremst, so wenig es reicht, damit sich die Kästen am Knick nicht berühren
      { const nb = this.nebenspur(a); if (nb) f.nbBrems = nb; }
      // AUSBAU-B (B1g): Gegenrichtung am Knick – wer über die Mitte ragen würde, wartet, bis der Gegenverkehr durch ist (StVO § 6)
      { const gg = this.gegenspur(a, f); if (gg) f.ggBrems = gg; }
      if (this.hindernisse && this.hindernisse.length) { const h = this.hindernis(a, this.hindernisse, 25); if (h < f.gap) { f.gap = h; f.vv = 0; } }
      if (this.fussHindernisse && this.fussHindernisse.length) { const h = this.hindernis(a, this.fussHindernisse, 50); if (h < f.gap) { f.gap = h; f.vv = 0; } }   // Läufer auf dem Übergang (src/k3/fuss.js): 50 m, damit aus 50 km/h ruhig gebremst wird
      // AUSBAU-B (B3a): wer auf der Gegenspur vorbeifährt, ist für den Gegenverkehr ein Hindernis (Nase, Mitte, Heck)
      if (this.vorbeiPunkte && this.vorbeiPunkte.length) { const L = this.vorbeiPunkte.filter(q => q.gs === a.seg); if (L.length) { const h = this.hindernis(a, L, 50); if (h < f.gap) { f.gap = h; f.vv = 0; } } }
      return f; }
    // Punkt auf dem geplanten Weg des Autos, s Meter ab dem Anfang des eigenen Segments; über bis zu drei Segmente (Spur → Bogen → Ausfahrt-Spur).
    // 18.11. nachts (Auftrag 2026-11-18-0048): Fußgänger-Test fand Läufer auf dem Übergang der Ausfahrt, den Hindernis-Suche und querFrei mit nur einem Folgesegment nicht sahen.
    bahn(a) {
      const s0 = this.seg.get(a.seg), L = [s0]; let cur = s0;
      for (let k = 0; k < 2; k++) { const nId = this.naechstes(a, cur); const n = nId ? this.seg.get(nId) : null; if (!n || L.includes(n)) break; L.push(n); cur = n; }
      return (s) => { if (s < 0) return lage(s0.L, 0); for (const g of L) { if (s <= g.L.l) return lage(g.L, s); s -= g.L.l; } return null; };
    }
    // Kann jedes nahende Auto mit höchstens bmax (m/s²) vor der Linie A–B halten? Steht oder fährt eines darauf: nein. (Läufer vor dem Queren, src/k3/fuss.js)
    querFrei(ax, ay, bx, by, bmax) {
      const mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay) || 1;
      const nahe = (p) => { const t = Math.max(0, Math.min(1, ((p.x - ax) * (bx - ax) + (p.y - ay) * (by - ay)) / (L * L))); return Math.hypot(p.x - ax - t * (bx - ax), p.y - ay - t * (by - ay)) < 1.6; };
      for (const a of this.autos) {
        const seg = this.seg.get(a.seg), q = lage(seg.L, a.d); if (Math.abs(q.x - mx) > 60 + L || Math.abs(q.y - my) > 60 + L) continue;
        const bahn = this.bahn(a);
        for (let s = a.d - a.l; s <= a.d + 55; s += 1.0) {
          const p = bahn(s); if (!p) break;
          if (nahe(p)) { const weg = s - a.d; if (weg <= 1 || a.v * a.v / (2 * bmax) + 2 > weg) return false; break; }
        }
      }
      return true;
    }
    // Spieler und sein Auto als Hindernis auf der Spur (verbindungen.md 9.2: gehört in den Kern, nicht in den Motor)
    hindernis(a, liste, weit) {                                           // sucht weit (m) voraus, auch im nächsten Segment (Bogen über die Kreuzung)
      const seg = this.seg.get(a.seg), q = lage(seg.L, a.d); let best = Infinity, bahn = null;
      for (const h of liste) {
        if (Math.abs(h.x - q.x) > weit + 10 || Math.abs(h.y - q.y) > weit + 10) continue;
        bahn = bahn || this.bahn(a);
        for (let s = a.d + 0.5; s <= a.d + weit; s += 1.0) {
          const p = bahn(s); if (!p) break;
          if (h.bx !== undefined ? abstandStrecke(p, h) < 1.5 : Math.hypot(p.x - h.x, p.y - h.y) < 1.1 + h.r) { best = Math.min(best, h.bx !== undefined ? s - a.d - 0.5 : s - a.d - h.r * 0.5); break; }   // Strecke: Läufer auf dem Übergang – halten vor dem Rest seines Wegs
        }
      }
      return best;
    }
    voraus0(a) {
      let seg = this.seg.get(a.seg), dist = -a.d, i = seg.autos.indexOf(a), w = 0, abstand = Infinity, vVor = 0, halt = Infinity;
      halt = this.haltlinie(a, seg);
      // AUSBAU-B (B3a): wer vorbeifährt, sieht den Stehenden nicht als Vordermann, sondern den davor
      let vorn = null; if (i > 0) { let j = i - 1; if (a.vorbei && seg.autos[j] === a.vorbei.x) j--;
        // AUSBAU-B (B3b): der Einsatzwagen sieht, wer für ihn rechts steht, nicht als Vordermann
        if (a.einsatz) while (j >= 0 && seg.autos[j].platz && seg.autos[j].platz.wegen === a && this.platzReicht(seg.autos[j], a)) j--;
        // AUSBAU-B (B3a/B3b, Befund 4 des zweiten Prüfers B3): wer an mir vorbeifährt (vorbei an mir, oder der Einsatzwagen, für den ich rechts stehe), ist nicht mein Vordermann – vorher zählte der Kern
        //   „Auffahren“ (Abstand unter 0), sobald er mit der Nase vor mir war
        while (j >= 0 && ((seg.autos[j].vorbei && seg.autos[j].vorbei.x === a) || (a.platz && a.platz.wegen === seg.autos[j]))) j--;
        if (j >= 0) { const v = seg.autos[j]; vorn = { gap: v.d - a.d - v.l, vv: v.v, halt, wer: v.nr }; } }
      // wer aus derselben Spur gerade in einen anderen Bogen eingebogen ist, steht noch vor einem (zweiter Prüfer / Messung 18.11.: Geradeausfahrer überholte den Linksabbieger in der Kreuzung)
      let best = { gap: Infinity, vv: 0, halt, wer: undefined };
      const geschw = (bogenSeg, basis) => { const vonSpur = this.seg.get('S' + bogenSeg.b.von[0] + '_' + bogenSeg.b.von[1]);
        for (const j of vonSpur ? vonSpur.raus : []) { if (j === bogenSeg.b.id) continue; const sj = this.seg.get('B' + j); for (const x of sj.autos) if (x.d - x.l < 12 && basis + x.d > 0.5) { const g = basis + x.d - x.l; if (g < best.gap && g > -x.l) best = { gap: g, vv: x.v, halt, wer: x.nr }; }   // AUSBAU-B (B3, Ladetest B3): nur wer mit der Nase vor mir ist – sonst stand ein Wagen tief im eigenen Bogen hinter dem Heck einer Bahn im Nachbarbogen (Abstand −17 m, „Auffahren“)
          // AUSBAU-B (B1b): auch wer den anderen Bogen mit der Nase schon verlassen hat, steht mit dem Heck noch vor einem (Nachlauf; gemessen 27.11.: Hintermann fuhr in das Heck der Bahn)
          if (sj.nachlauf) for (const x of sj.nachlauf) { if (x.fort || x === a) continue; const hk = this.heckIm(x, sj); if (hk < 12 && basis + hk + x.l > 0.5) { const g = basis + hk; if (g < best.gap && g > -x.l) best = { gap: g, vv: x.v, halt, wer: x.nr }; } } } };
      if (vorn) best = vorn;
      if (seg.art === 'bogen') geschw(seg, -a.d);
      if (seg.art === 'spur') for (const t of this.N.richtungen[seg.r].spuren) {          // wer gerade aus der Nachbarspur herübergleitet, zählt schon als Vordermann
        if (t.i === seg.i) continue; const ts = this.seg.get('S' + seg.r + '_' + t.i);
        for (const x of ts.autos) if (x.quer) { const xd = x.d * seg.L.l / ts.L.l, g = xd - x.l - a.d; if (g > -x.l && g < best.gap) best = { gap: g, vv: x.v, halt, wer: x.nr }; }
      }
      if (vorn) return best;
      dist += seg.L.l; let next = this.naechstes(a, seg, w);
      while (next && dist < SICHT_VOR) {
        const s2 = this.seg.get(next); if (!s2) break;
        if (s2.art === 'bogen' && w === 0 && seg.art === 'spur') geschw(s2, dist);
        if (s2.art === 'spur' && (s2.raus.length || !a.weg.length)) { const ha = dist + s2.L.l - 0.5; if (ha < halt && !(a.parkziel && s2.r === a.ziel)) { halt = ha; best.halt = ha; } }
        if (s2.art === 'spur' && a.parkziel && s2.r === a.ziel && a.parks !== undefined) { const hp = dist + a.parks; if (hp < halt) { halt = hp; best.halt = hp; } }   // Parkplatz am Anfang der Zielspur vorher sehen   // nächste Haltelinie schon vorher sehen (Stummelspuren: sonst Vollbremsung)
        if (s2.autos.length) { const v = s2.autos[s2.autos.length - 1]; const g = dist + v.d - v.l; return g < best.gap ? { gap: g, vv: v.v, halt, wer: v.nr } : best; }
        dist += s2.L.l; w++; next = this.naechstes(a, s2, w);
      }
      return best.gap < Infinity ? best : { gap: abstand, vv: vVor, halt };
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
      const bid = a.weg[0]; if (bid === undefined) { this.grund = 'G1'; return false; }
      const b = this.N.boegen[bid]; if (b.von[0] !== seg.r || b.von[1] !== seg.i) { this.grund = 'G2'; return false; }
      // AUSBAU-B (B3b): der Einsatzwagen fährt auch bei Rot (wenn frei: G4–G9 gelten weiter, G8 nicht); alle anderen fahren nicht in einen feindlichen Bogen, solange er kommt (G14)
      if (this.phasen[b.knoten] && !a.einsatz) { const li = this.licht(bid); if (li === 'rot' || (li === 'gelb' && this.kannHalten(a, seg.L.l - a.d))) { this.grund = 'G3'; return false; } }
      if (!a.einsatz && this.einsatzDa) for (const [j] of b.feinde) if (this.einsatzKommt(j)) { this.grund = 'G14'; return false; }
      const rz = this.N.richtungen[b.nach[0]];
      if (rz.einspurig && !this.gasseFrei(rz.id)) { this.grund = 'G10'; return false; }
      if (this.N.richtungen[seg.r].einspurig) { const gg = this.gegen.get(seg.r);                   // aus der einspurigen Gasse heraus: erst, wenn der Gegenverkehr die Mündung verlassen hat
        if (gg !== undefined && this.seg.get('S' + gg + '_0').autos.some(x => x.d - x.l < 2.0)) { this.grund = 'G11'; return false; } }   // einspurige Gasse: nur hinein, wenn kein Gegenverkehr drin ist oder gleich hineinfährt
      const ziel = this.seg.get('S' + b.nach[0] + '_' + b.nach[1]);         // Kreuzung freihalten: hinter dem Bogen Platz für das ganze Auto
      const hinten = ziel.autos.length ? ziel.autos[ziel.autos.length - 1].d - ziel.autos[ziel.autos.length - 1].l : ziel.L.l;
      const echt = ['kreuzung', 'einmuendung'].includes(this.knoten[b.knoten].art);       // Kreuzung freihalten nur an echten Kreuzungen (im Kreisel und am Knick nicht: dort staut es sich sonst im Kreis)
      // AUSBAU-B (B3d, Abfluss an der Ampel): ein Folger im Pulk – der Vordermann auf demselben Weg fährt (über PULK_V) – wartet nicht, bis er ganz aus Bogen und Ausfahrt-Anfang ist;
      // den Abstand hält das IDM. Vorher: G5, G12 und G4 hielten jeden Folger an der Linie fest, bis der vorige 11 m in der Ausfahrt war (gemessen 28.11.: 4,5 s Abstand, 4 Wagen je 20 s Grün)
      const pulk = x => x.v > PULK_V && x.her && (x.her[0] === seg.id || x.her[0] === 'B' + bid) && (x.seg === 'B' + bid || x.seg === ziel.id);   // Bogen bid kommt nur aus dieser Spur (her wird nach der Länge gekürzt: in der Ausfahrt steht dort oft nur noch der Bogen)
      // AUSBAU-B (B3d, Befund 3 des zweiten Prüfers B3): der Pulk gilt nur, wenn in der Ausfahrt hinter dem ersten, der nicht im Pulk fährt, Platz ist für alle im Pulk (Bogen und Ausfahrt) und einen selbst –
      //   vorher zählte nur der Platz vor der Nase des Vordermanns: hinter einem 12-m-Bus blieb der Folger mit dem Heck im Bogen stehen
      let rest_ = ziel.L.l - a.l - IDM.s0, im_ = 0; for (const x of this.seg.get('B' + bid).autos) { if (!pulk(x)) { rest_ = -1; break; } rest_ -= x.l + IDM.s0; im_++; }
      if (rest_ >= 0) for (let i = ziel.autos.length - 1; i >= 0; i--) { const x = ziel.autos[i]; if (pulk(x)) { rest_ -= x.l + IDM.s0; im_++; } else { rest_ -= ziel.L.l - (x.d - x.l); break; } }
      const pulkPlatz = im_ > 0 && rest_ >= 0, pulkOK = x => pulkPlatz && pulk(x);
      const zl_ = ziel.autos.length ? ziel.autos[ziel.autos.length - 1] : null, frei_ = zl_ && pulkOK(zl_);
      if (!frei_ && echt && ziel.L.l >= a.l + 4 && hinten < a.l + 1.5 + (ziel.autos.length ? Math.max(0, 4 - ziel.autos[ziel.autos.length - 1].v) : 0)) { this.grund = 'G4'; return false; }
      if (this.seg.get('B' + bid).autos.some(x => x.d < a.l + 1.0 && !pulkOK(x))) { this.grund = 'G5'; return false; }
      // Freiraum in der Welt (Messung 18.11.: an engen Ecken stand der Vordermann in der Zielspur noch im Weg): der eigene Wagen an Stellen 0–12 m im Bogen darf kein anderes Auto berühren
      { const bs = this.seg.get('B' + bid), st = lage(bs.L, 0), B_ = this.breite(a.l), bahn12 = this.bahn13(bid), andere = this.autos.filter(x => { if (x === a || pulkOK(x) || this.machtPlatz(a, x, seg)) return false; const k = this.koerperJetzt_(x); return Math.hypot(k.x - st.x, k.y - st.y) < 20; }).map(x => { const k = this.koerperJetzt_(x); return [x, this.rechteck(k.x, k.y, k.a, x.l, this.breite(x.l))]; });
        if (andere.length) for (let sb = 0; sb <= Math.min(12, bs.L.l + 4); sb += 2) {
          // AUSBAU-B (B1c): Nase und Heck auf dem Weg des Wagens (Zufahrt → Bogen → Ausfahrt). Vorher lag das Heck vor dem Bogen gerade nach hinten: an einer gekrümmten Zufahrt
          // berührte der gedachte Kasten eines 12-m-Busses die Schlange in der Nachbarspur, und der Bus wartete, bis sie leer war (beobachtet in Lauf 3, 28.11.: 34 s und 7 Wagen – nicht in einer Messdatei festgehalten; Befund 2)
          const f = bahn12(sb), h = bahn12(sb - a.l);
          const r_ = this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), a.l, B_);
          // AUSBAU-B (B1e): der Wagen, der den Freiraum sperrt, wird gemerkt (Vortritt nur, wenn er im Nachbarbogen ist)
          const hit = andere.find(q => this.ueberlappen(r_, q[1])); if (hit) { this.grund = 'G12'; this.wer = hit[0]; return false; }
        } }
      // AUSBAU-B Anfang (B1c): G13 genau – ein Wagen im Nachbarbogen (oder mit Freigabe dorthin, oder mit dem Heck noch darin) sperrt nur, wenn einer von beiden lang ist (über 6 m)
      // und sich die beiden Kästen auf ihren Wegen berühren können; und nur, bis er an der letzten solchen Stelle vorbei ist
      for (const j of this.nahLang.get(bid) || []) {
        const sj = this.seg.get('B' + j), fb = this.N.boegen[j], fs = this.seg.get('S' + fb.von[0] + '_' + fb.von[1]);
        if (sj.autos.some(x => this.sperrt13(a, bid, x, j, x.d))) { this.grund = 'G13'; return false; }
        if (sj.nachlauf && sj.nachlauf.some(x => !x.fort && this.sperrt13(a, bid, x, j, this.heckIm(x, sj) + x.l))) { this.grund = 'G13'; return false; }
        if (fs.autos.some(x => x.frei === j && this.sperrt13(a, bid, x, j, -1))) { this.grund = 'G13'; return false; } }
      // AUSBAU-B Ende
      const geduld = a.warten > (STIL[a.fahrstil] || STIL.normal).geduld_s ? 0.6 : 1.0;     // Ungeduld (Regel 8) – AUSBAU-B (B3c): ab wann, nach dem Fahrstil (vorher 25 s für alle)
      // Zeit bis wir den Konfliktpunkt geräumt haben, aus dem Stand oder rollend (Regel 23)
      const zeitBis = (strecke, v, vm = b.tempo) => { let t = 0, s = 0, vv = v; while (s < strecke && t < 30) { vv = Math.min(vm, vv + IDM.a * 0.25); s += vv * 0.25; t += 0.25; } return t; };
      for (const [j, sHier, sDort] of b.feinde) {
        const andere = this.seg.get('B' + j);
        for (const x of andere.autos) if (x.d < sDort + x.l + 1.0) { this.grund = 'G6'; return false; }         // wer im feindlichen Bogen vor oder auf dem Punkt ist, sperrt immer (Regel 6)
        // AUSBAU-B (B1b): auch wer den feindlichen Bogen mit der Nase schon verlassen hat, sperrt, solange sein Heck noch vor oder auf dem Punkt liegt (Bahn 18,1 m, Bus 12 m, Lkw 7,5 m)
        if (andere.nachlauf) for (const x of andere.nachlauf) if (!x.fort && this.heckIm(x, andere) < sDort + 1.0) { this.grund = 'G6'; return false; }
        const fb0 = this.N.boegen[j], fs0 = this.seg.get('S' + fb0.von[0] + '_' + fb0.von[1]);
        for (const x of fs0.autos) if (x.frei === j && fs0.L.l - x.d < 40) { this.grund = 'G7'; return false; }   // schon freigegeben (Regel 25): auch wer Vorfahrt hat, wartet
        if (!b.weicht.includes(j)) continue;
        const ich = zeitBis(Math.max(0, seg.L.l - a.d) + sHier + a.l, a.v) + 1.5 * geduld;
        const fb = this.N.boegen[j], fs = this.seg.get('S' + fb.von[0] + '_' + fb.von[1]);
        for (const x of fs.autos) {                                         // wer mit Vorfahrt auf den Punkt zufährt
          if (x.weg[0] !== j) continue;
          const bis = fs.L.l - x.d + sDort; if (bis > 80) continue;
          if (this.phasen[fb.knoten] && !this.gruen(j) && x.frei === null) continue;
          if (x.v < 0.3 && x.warten > 6 && a.warten > 8 && (a.warten >= x.warten || x.frei === null && bis < 4)) continue;       // Stau-Löser (Regeln 8, 24): stehen beide, fährt, wer länger wartet – oder wer wartet, während der andere an der Linie selbst nicht darf
          const tx = zeitBis(bis, x.v, Math.max(x.v, fb.tempo)); if (tx < ich && !a.einsatz) { this.grund = 'G8'; return false; }      // auch wer steht, fährt gleich an (mit voller Anfahrt gerechnet, Regel 23)
        }
        if (andere.autos.some(x => x.d <= sDort)) { this.grund = 'G9'; return false; }
      }
      return true;
    }

    // ---------- ein Rechenschritt ----------
    schritt(dt, welt) {
      this.runde++; if (this.runde % TAKT) return; dt *= TAKT; this.zeit += dt;
      const fertig = [];
      // 1. Freigaben vergeben: je Konfliktpunkt nur eine pro Schritt (Regel 25), wer am längsten wartet zuerst (Regel 24)
      const kandidaten = [];
      // AUSBAU-B (B5, D14): macht der Erste der Spur einem Einsatzwagen Platz, der neben ihm ist, fragt der Einsatzwagen (vorher nur der Erste – stand der Einsatzwagen auf gleicher Höhe, kam er nie dran)
      for (const seg of this.seg.values()) if (seg.art === 'spur' && seg.autos.length) { let a = seg.autos[0]; const e = a.platz && a.platz.wegen; if (e && e.seg === seg.id && e.d >= a.d - a.l && this.machtPlatz(e, a, seg)) a = e; if (a.frei === null && a.weg.length && seg.L.l - a.d < 25) kandidaten.push([a, seg]); }
      kandidaten.sort((p, q) => q[0].warten - p[0].warten || p[0].nr - q[0].nr);
      const vergeben = new Set();
      // AUSBAU-B (B1c): solange die Freigaben vergeben werden, bewegt sich kein Wagen – die Lage jedes Wagens wird dafür nur einmal gerechnet (vorher für jede Anfrage alle Wagen zweimal)
      this.koerperJetzt = new Map();
      // AUSBAU-B (B1c, B1e): Vortritt am Nachbarbogen – wem nur ein Wagen im Nachbarbogen (G13, oder G12 durch einen Wagen im Nachbarbogen) die Einfahrt sperrt, der kommt vor jedem, der kürzer wartet und ihn dort berühren könnte (verkehr.md Regel 24:
      // „fährt, wer am längsten wartet“). Vorher bekam ein Strom im Nachbarbogen Freigabe um Freigabe, und der lange Wagen verhungerte (Bus 45 s, dann Regel 18).
      const vor13 = [];
      for (const [a, seg] of kandidaten) {
        const bid = a.weg[0]; const b = this.N.boegen[bid]; if (b.von[0] !== seg.r || b.von[1] !== seg.i) continue;
        if (b.feinde.some(f => vergeben.has(f[0]))) continue;
        if (vor13.some(([bj, x]) => (a.l > 6 || x.l > 6) && this.konflikt13(bid, a.l, bj, x.l))) continue;
        if (this.darf(a, seg)) { a.frei = bid; a.freiSteht = 0; vergeben.add(bid); }
        // B1e: bei G12 nur, wenn der sperrende Wagen im Nachbarbogen ist (oder mit dem Heck darin, oder mit Freigabe dorthin) – sonst hielt der Lange einen Strom an, der ihn gar nicht sperrte
        // (Befund 11; Prüfung V14 a4). Ganz ohne G12 verhungerte der Bus an Bogen 2 neben Bogen 0 (V12: 7 Wagen des Stroms vor ihm – dort sperrt der Strom über den Freiraum, bevor G13 gefragt wird)
        else if (this.grund === 'G13' || (this.grund === 'G12' && this.imNachbarbogen(bid, this.wer))) vor13.push([bid, a]);
      }
      this.koerperJetzt = null;
      // Freigabe verfällt (Regel 15): wer 2,5 s steht oder vor Rot noch halten kann, gibt sie zurück
      for (const seg of this.seg.values()) if (seg.art === 'spur') for (const a of seg.autos) if (a.frei !== null) {
        const dist = seg.L.l - a.d, li = this.licht(a.frei);
        if ((a.freiSteht > 2.5) || (!a.einsatz && (li === 'rot' || li === 'gelb') && this.kannHalten(a, dist) && dist > 1)) { a.frei = null; this.z.freigabe_zurueck = (this.z.freigabe_zurueck || 0) + 1; }
      }
      // AUSBAU-B (B3b): Platz für Einsatzwagen – wer einen bis EZ.hinten_m hinter sich hat, fährt rechts ran; wer vorbei ist, fährt zurück; der Einsatzwagen weicht links aus
      this.einsatzDa = this.autos.some(e => e.einsatz);
      if (this.einsatzDa || this.autos.some(c => c.platz || c.links)) {
        for (const c of this.autos) { if (c.einsatz) continue; const sg = this.seg.get(c.seg);
          if (!c.platz && sg.art === 'spur') { const e = sg.autos.find(e => e.einsatz && e.d < c.d && c.d - e.d < EZ.hinten_m + c.l); if (e) { const rr = this.raumRechts(c, sg); c.platz = { wegen: e, seg: c.seg, k: 0, m: rr.m, nach: rr.nach, halt_d: Math.min(sg.L.l, c.d + c.v * c.v / (2 * EZ.brems) + 1) }; } }   // wie weit rechts Platz ist: einmal beim Ausweichen gerechnet (wer in der Nachbarspur kommt, sieht ihn als Hindernis)
          // AUSBAU-B (B5, D14): vorbei erst, wenn das Heck des Einsatzwagens vor ihm ist – auch wenn seine Nase schon im Bogen ist (vorher: sobald er die Spur verließ; das Heck streifte ihn)
          if (c.platz) { const e = c.platz.wegen, vorbei = !this.autos.includes(e) || this.heckAuf(e, c.platz.seg) > c.d + EZ.vorbei_m;
            c.platz.k = vorbei ? c.platz.k - dt / EZ.gleiten_s : Math.min(1, c.platz.k + dt / EZ.gleiten_s); if (c.platz.k <= 0 || c.seg !== c.platz.seg) c.platz = null; } }
        // die Reihenfolge auf der Spur des Einsatzwagens folgt der Lage (er fährt an Stehenden vorbei – wie B3a)
        for (const e of this.autos) if (e.einsatz) { const sg = this.seg.get(e.seg); if (sg.art === 'spur') this.sortiere(sg); }
        for (const e of this.autos) if (e.einsatz || e.links) { const sg = this.seg.get(e.seg), neben = e.einsatz && sg.autos.some(c => c.platz && c.platz.wegen === e && c.d > e.d - e.l - 2 && c.d - c.l < e.d + 25);
          e.links = Math.max(0, Math.min(1, (e.links || 0) + (neben ? 1 : -1) * dt / EZ.gleiten_s)); } }
      // AUSBAU-B (B3a): Punkte der Vorbeifahrenden für den Gegenverkehr (einmal je Schritt)
      this.vorbeiPunkte = [];
      for (const c of this.autos) if (c.platz && c.platz.nach && c.platz.m * c.platz.k > 0.3) { const k = this.koerper(c), cc = Math.cos(k.a), sn = Math.sin(k.a); for (const t of [c.l / 2, 0, -c.l / 2]) this.vorbeiPunkte.push({ x: k.x + cc * t, y: k.y + sn * t, r: 1.0, gs: c.platz.nach }); }
      for (const a of this.autos) if (a.vorbei && a.vorbei.k > 0.3) { const k = this.koerper(a), c = Math.cos(k.a), sn = Math.sin(k.a); for (const t of [a.l / 2, 0, -a.l / 2]) this.vorbeiPunkte.push({ x: k.x + c * t, y: k.y + sn * t, r: 1.0, gs: a.vorbei.gs }); }
      // AUSBAU-B (B3a, Befund 9 des zweiten Prüfers B3): wo ein Linienbus hält (steht, nicht an Rot, kein Wagen bis 15 m vor ihm), fährt der Gegenverkehr nur vorsichtig vorbei (StVO § 20 Abs. 1)
      this.busGegen = new Map();
      for (const b of this.autos) { if (b.typ !== 'bus' || b.v >= 0.3) continue; const sb = this.seg.get(b.seg); if (sb.art !== 'spur' || this.amRot(sb)) continue; const g = this.gegen.get(sb.r); if (g === undefined) continue;
        const i = sb.autos.indexOf(b); if (i > 0 && sb.autos[i - 1].d - sb.autos[i - 1].l - b.d < 15) continue;
        for (const sp of this.N.richtungen[g].spuren) { const gs = this.seg.get('S' + g + '_' + sp.i), f = gs.L.l / sb.L.l, L_ = this.busGegen.get(gs.id) || []; L_.push([gs.L.l - b.d * f, gs.L.l - (b.d - b.l) * f]); this.busGegen.set(gs.id, L_); } }
      // 2. Bewegen
      // AUSBAU-B (B1f): Lage jedes Wagens zu Beginn des Bewegens – wer hinten liegt, entscheidet die Lage vor dem Schritt, nicht wer in der Reihe zuerst fuhr (gemessen 29.11., N10)
      this.nbVor = new Map(); for (const c of this.autos) { this.nbVor.set(c, [c.seg, c.d]); c.ggHaltVor = !!c.ggHalt; }   // AUSBAU-B (B1h): ggHalt vom Beginn des Schritts (LB32; zweiter Prüfer B1h, Befund 2.6)
      for (const a of this.autos) {
        const seg = this.seg.get(a.seg); const f = this.voraus(a);
        // AUSBAU-B (B2): nie schneller als das Höchsttempo des Modells
        let v0 = Math.min(seg.v0 * a.wunsch, seg.art === 'bogen' ? seg.v0 : 99, a.vmax || 99);
        // AUSBAU-B (B3a): beim Vorbeifahren langsam
        if (a.vorbei) v0 = Math.min(v0, VB.v);
        // AUSBAU-B Anfang (B5, Befund 1.2 des zweiten Prüfers B5; Prüfung k3-dynamik D15): der Einsatzwagen fährt bei Rot nur mit höchstens EZ.rot_v in den Knoten (StVO § 35 Abs. 8:
        // Sonderrechte „nur unter gebührender Berücksichtigung der öffentlichen Sicherheit und Ordnung“) und bremst dafür mit EZ.brems vorher; vorher fuhr er mit vollem Tempo bei Rot hinein
        let rotE = Infinity;
        if (a.einsatz) { if (seg.art === 'spur' && a.weg.length && this.phasen[this.N.boegen[a.weg[0]].knoten] && this.licht(a.weg[0]) !== 'gruen') rotE = Math.sqrt(EZ.rot_v * EZ.rot_v + 2 * EZ.brems * Math.max(0, seg.L.l - a.d));
          else if (seg.art === 'bogen' && this.phasen[seg.b.knoten] && this.licht(seg.b.id) !== 'gruen') rotE = EZ.rot_v;
          v0 = Math.min(v0, rotE); }
        // AUSBAU-B Ende
        { const bg = this.busGegen.get(a.seg); if (bg) for (const [d0, d1] of bg) { if (a.d - a.l > d1) continue; v0 = Math.min(v0, Math.sqrt(VB.gegen_v * VB.gegen_v + 2 * VB.gegen_b * Math.max(0, d0 - VB.gegen_vor_m - a.d))); } }
        // AUSBAU-B (B3b): wer rechts ranfährt, hält an der gemerkten Stelle (Bremsweg)
        if (a.platz && a.platz.seg === a.seg && this.platzReicht(a, a.platz.wegen, true)) { const hp = a.platz.halt_d - a.d; if (hp < f.halt) f.halt = Math.max(0, hp); }
        const haltGap = f.halt + IDM.s0 - 0.3;                                 // an der Linie (bzw. am Parkplatz) zum Stehen kommen, nicht s0 davor
        let gap = Math.min(f.gap, haltGap), vv = haltGap < f.gap ? 0 : f.vv;
        // AUSBAU-B (B3c): Zeitlücke und Anfahren nach dem Fahrstil des Wagens
        const P_ = STIL[a.fahrstil] || STIL.normal;
        const sStern = IDM.s0 + Math.max(0, a.v * P_.T + a.v * (a.v - vv) / (2 * Math.sqrt(P_.a * IDM.b)));
        let acc = P_.a * (1 - Math.pow(a.v / Math.max(v0, 0.1), 4) - Math.pow(sStern / Math.max(gap, 0.1), 2));
        acc = Math.max(-9, acc);
        if (f.nbBrems) acc = Math.min(acc, -f.nbBrems);   // AUSBAU-B (B1f)
        if (f.ggBrems) acc = Math.min(acc, -f.ggBrems);   // AUSBAU-B (B1g)
        // AUSBAU-B (B1g): Warten wegen der Regel (Regel 8)
        // fällt der Grund weg, klingt er ab (wie warten; zweiter Prüfer B1g, Befund 2.6: vorher blieb ein alter Wert stehen, solange der Wagen aus anderem Grund stand)
        if (f.ggBrems && a.v < GG.steh_v) a.ggWarte = (a.ggWarte || 0) + dt; else if (a.ggWarte) a.ggWarte = Math.max(0, a.ggWarte - 2 * dt);
        if (f.nbBrems && a.v < NB.steh_v) a.nbWarte = (a.nbWarte || 0) + dt; else if (a.v >= NB.steh_v) a.nbWarte = 0;   // AUSBAU-B (B1f): Warten wegen der Regel (Regel 8)
        a.nbAcc = acc;   // AUSBAU-B (B1f): wer neben ihm nachgibt, rechnet mit seinem Bremsen (gemessen 29.11.: bremste der Vordere, musste der Hintere immer stärker nachbremsen)
        a.v = Math.max(0, a.v + acc * dt);
        if (a.v > rotE) a.v = Math.max(rotE, a.v - 2 * EZ.brems * dt);   // AUSBAU-B (B5, D15): das IDM folgt dem fallenden Wunschtempo zu langsam – der Einsatzwagen bremst selbst (höchstens 5 m/s²)
        let ds = a.v * dt;
        if (f.gap < 0.3 && f.gap !== Infinity) { this.z.auffahren++; if (this.o.melde) this.o.melde('auffahren', a, f); }
        if (ds > Math.max(0, f.halt)) { const v0_ = a.v; ds = Math.max(0, f.halt); a.v = Math.min(a.v, ds / dt); if ((v0_ - a.v) / dt > 9.5) { this.z.harte_bremsung++; if (this.o.melde) this.o.melde('bremsung', a, f); } }
        a.d += ds;
        if (a.quer) { a.quer.t -= dt; if (a.quer.t <= 0) a.quer = null; }
        if (a.frei !== null) a.freiSteht = a.v < 0.3 ? (a.freiSteht || 0) + dt : 0;
        // AUSBAU-B (B1e): a.haengt zählt wie a.warten, aber nicht, solange der Erste der eigenen Spur vor Rot oder Gelb wartet – Regel 18 nimmt Festgefahrene heraus, nicht Wartende an der Ampel
        // (re3-studie.md 5.2, R4: „nie an der roten Ampel“; vorher fraß das Warten bei Rot den Spielraum: Bus der Linie 2 bis 41 s von 45 s – Befund 10; Prüfung V15)
        // AUSBAU-B (B3a): reine Standzeit (setzt kein Kern zurück – der Bus am Halt setzt steht und warten auf 0)
        a.stand = a.v < 0.3 ? (a.stand || 0) + dt : 0;
        if (a.v < 0.3) { a.steht += dt; a.warten += dt; if (!this.amRot(seg)) a.haengt = (a.haengt || 0) + dt; } else { a.steht = 0; a.warten = Math.max(0, a.warten - dt * 2); a.haengt = Math.max(0, (a.haengt || 0) - dt * 2); }
        this.z.max_warten = Math.max(this.z.max_warten, a.warten);
        // Ende des Segments
        let s = seg;
        while (a.d >= s.L.l - 1e-6) {
          if (s.art === 'spur') {
            if (a.parkziel && s.r === a.ziel) break;
            if (a.frei === null) { if (a.d > s.L.l + 0.5) this.z.ohne_freigabe++; a.d = Math.min(a.d, s.L.l); break; }
            const ueber = a.d - s.L.l; s.autos = s.autos.filter(x => x !== a); const nb = this.seg.get('B' + a.frei);
            // AUSBAU-B (B3b): der Einsatzwagen bei Rot hat einen eigenen Zähler
            if (this.licht(a.frei) === 'rot') { if (a.einsatz) this.z.einsatz_rot = (this.z.einsatz_rot || 0) + 1; else this.z.rot_gefahren++; }
            // AUSBAU-B (B1b): der Wagen merkt sich die Linien hinter sich (jüngste zuerst) – dort liegt sein Heck
            merke(this, a, s.id);
            a.seg = nb.id; a.d = ueber; nb.autos.push(a); this.sortiere(nb); a.weg.shift(); a.frei = null; s = nb;
          } else {
            const ueber = a.d - s.L.l; s.autos = s.autos.filter(x => x !== a); const ns = this.seg.get(s.nach);
            // AUSBAU-B (B1b): Linie merken; der Bogen führt den Wagen im Nachlauf, bis auch sein Heck heraus ist
            merke(this, a, s.id); (s.nachlauf = s.nachlauf || []).push(a); this.nachlaufSegs.add(s);
            a.seg = ns.id; a.d = ueber; ns.autos.push(a); this.sortiere(ns); s = ns;
            if (!a.weg.length && (a.ziel === null || ns.r === a.ziel) && !a.parkziel) {
              if (this.knoten[this.N.richtungen[ns.r].nach].art === 'rand') { a.amRand = true; }
              else if (this.o.neuesZiel) this.o.neuesZiel(a, this);          // kein Parkplatz frei: weiterfahren (nichts verschwindet im Bild)
              else fertig.push(a);
            }
          }
        }
        // ohne Ziel: an der nächsten Kreuzung irgendwohin (die Blase nimmt es später weg). AUSBAU-B (B2, Befund 7 des zweiten Prüfers B1e/B2): ein langer Wagen nur in eine große Straße,
        // wenn es eine gibt (vorher bogen 22 von 60 Sattelzügen ohne Ziel in Wohnstraßen und Gassen)
        if (s.art === 'spur' && !a.weg.length && !a.parkziel && !a.amRand && s.raus.length && s.L.l - a.d < 40) { const R_ = this.rausFuer(a, s.raus); a.weg = [R_[(a.nr * 7 + s.r) % R_.length]]; }
        // AUSBAU-B (B3a): vorbeifahren (anfangen, gleiten, zurück)
        this.vorbeiSchritt(a, s, dt);
        // Spurwechsel auf der Strecke: braucht der nächste Bogen eine andere Spur derselben Richtung (B3a: nicht beim Vorbeifahren und nicht, solange man an einem Stehenden über die Nachbarspur vorbei ist)
        if (a.vorbeiSpur && (s.id !== a.vorbeiSpur.seg || a.d - a.l > a.vorbeiSpur.bis || !this.autos.includes(a.vorbeiSpur.x))) a.vorbeiSpur = null;
        if (s.art === 'spur' && a.weg.length && a.frei === null && !a.vorbei && !a.vorbeiSpur) {
          const b = this.N.boegen[a.weg[0]];
          if (b.von[0] === s.r && b.von[1] !== s.i && s.L.l - a.d > 6 && a.d > Math.min(8, s.L.l * 0.3)) {
            const t = this.seg.get('S' + s.r + '_' + b.von[1]);
            const zulauf = (t.rein || []).some(j => this.seg.get('B' + j).autos.length) && a.d < 25;      // aus einem Bogen kommt gleich einer in die Zielspur
            const dm = a.d * t.L.l / s.L.l;                                   // Spuren sind in Kurven verschieden lang: Lage anteilig übertragen
            const vor = t.autos.filter(x => x.d >= dm).pop(), hin = t.autos.find(x => x.d < dm);     // Liste absteigend nach d: nächster davor und dahinter
            const hinAlt = s.autos.find(x => x.d < a.d);                     // auch hinten in der alten Spur Abstand: der Wechsel gleitet 1,5 s über beide Spuren
            // wer schon aus der Zielspur in einen Bogen gefahren ist, steht mit dem Heck noch in ihr (Fußgänger-Test 18.11. nachts: Pkw wechselte neben einen Lkw, dessen Heck 7 m in die Spur ragte)
            let heck = Infinity; for (const j of t.raus || []) for (const x of this.seg.get('B' + j).autos) if (x.d - x.l < 0) heck = Math.min(heck, t.L.l + x.d - x.l);
            // AUSBAU-B (B6): nicht neben ein Hindernis in der Zielspur (vom Heck bis 4 m + 1 s vor der Nase)
            if (!zulauf && !a.quer && !this.hindernisAuf(t, dm - a.l - 2, dm + 4 + a.v) && heck - dm > 4 + a.v * 1.0 && (!vor || vor.d - vor.l - dm > 4 + Math.max(0, a.v - vor.v) * 1.0) && (!hin || dm - a.l - hin.d > 4 + hin.v * 0.8) && (!hinAlt || a.d - a.l - hinAlt.d > 2 + hinAlt.v * 0.5)) { const alt = this.lage(a); s.autos = s.autos.filter(x => x !== a); a.seg = t.id; a.d = Math.min(dm, t.L.l - 0.5); t.autos.push(a); this.sortiere(t); a.quer = null; const neu = this.lage(a); a.quer = { dx: alt.x - neu.x, dy: alt.y - neu.y, t: 1.5 }; }   // Spurwechsel gleitet über 1,5 s
          }
          // keine passende Spur mehr erreichbar (zu nah an der Linie): einen anderen Bogen aus dieser Spur nehmen und neu planen
          if (b.von[0] === s.r && b.von[1] !== s.i && s.L.l - a.d <= 6 && a.v < 1 && s.raus.length) { const alt = this.rausFuer(a, s.raus)[0]; const rest = this.weg(this.N.boegen[alt].nach[0], a.ziel ?? this.N.boegen[alt].nach[0]); a.weg = [alt].concat(rest || []); if (!rest) a.ziel = null; this.z.umgeplant = (this.z.umgeplant || 0) + 1; }
        }
        if (a.parkziel && s.art === 'spur' && s.r === a.ziel && a.d >= (a.parks || 0) - 0.5 && a.v < 1.0) fertig.push(a);
        if (a.amRand && s.art === 'spur' && a.d > s.L.l - 2) fertig.push(a);
      }
      // AUSBAU-B (B1b): Nachlauf der Bögen pflegen – heraus ist, wessen Heck das Ende des Bogens erreicht hat (oder wer entfernt wurde)
      for (const bs of this.nachlaufSegs) { bs.nachlauf = bs.nachlauf.filter(x => !x.fort && this.heckIm(x, bs) < bs.L.l); if (!bs.nachlauf.length) this.nachlaufSegs.delete(bs); }
      // 3. angekommen: einparken (Platz bleibt belegt, Auto wird geparkt), am Rand hinaus
      for (const a of new Set(fertig)) { if (a.parkziel) { this.belegt.kommtAn(a.parkziel); this.geparkt.add(a.nr); } a.parkziel = null; this.z.angekommen++; this.entferne(a); if (this.o.angekommen) this.o.angekommen(a); }
      // 4. Zusammenstöße zählen – in der Welt, nicht auf der Linie (zweiter Prüfer 18.11.: über Segmentgrenzen fiel nichts auf): Rechtecke Länge × Breite, Trennachsen-Test;
      //    dazu fahrende gegen geparkte Autos
      this.zaehleStoesse();
      // 5. Letzter Ausweg (Regel 18) – gezählt (Regel 27)
      // AUSBAU-B (B1a): ungesehen heißt, kein Teil des Wagens ist im Blick (vorher nur die Nase)
      // AUSBAU-B (B1e): und nicht, wer an Rot wartet (a.haengt); setzt ein Kern a.warten zurück (Bus am Halt), bleibt sein Wagen wie bisher geschützt
      for (const a of [...this.autos]) if (a.warten > 45 && a.haengt > 45 && !(this.o.sichtbar && this.imBlick(a, this.o.sichtbar))) { if (this.o.melde) this.o.melde('haengt', a, null); this.entferne(a, 'entfernt_haengt'); }
    }
    // AUSBAU-B Anfang (B5, Auftrag 2026-11-29-0112-ausbau-b; Prüfung k3-dynamik D14): wer dem Einsatzwagen auf derselben Spur Platz macht und nicht vor ihm ist (neben oder hinter seiner Nase),
    // sperrt ihm den Freiraum des Knotens (G12) nicht – der Einsatzwagen fährt links versetzt an ihm vorbei. Vorher standen beide an der Linie für immer: der Freiraum rechnet den
    // Einsatzwagen auf der Mitte der Spur, der Wagen daneben war nur 1,4 m nach rechts gerückt (gefunden mit der Prüfung Polizeiwagen P11, 29.11.)
    machtPlatz(a, x, seg) { return !!(a.einsatz && x.platz && x.platz.wegen === a && x.seg === seg.id && x.d <= a.d + 0.5); }
    // Lage des Hecks von a auf der Linie segId (Meter ab ihrem Anfang); Infinity, wenn a ganz über sie hinaus ist
    // AUSBAU-B Anfang (B1f): Nachbarspur derselben Richtung (auch schon im Bogen davor); nur wenn einer der beiden länger als NB.lang_m ist; der mit der Nase weiter vorn (auf die eigene Spur umgerechnet;
    // gleich: kleinere Nummer) fährt, der andere folgt ihm, wenn sich die Kästen bis NB.zeit_s berühren würden
    nebenspur(a) {
      const ca = this.nbLage(a); if (!ca) { a.nbHalt = false; return 0; }   // AUSBAU-B (B1h): nbHalt zurück
      const R = this.N.richtungen[ca.r]; let brems = 0, ba = null, hielt = false;   // AUSBAU-B (B1h): hielt – hinter der Nase eines Vorderen gehalten
      // ohne Bremsen der Regel bleibt a gleich schnell (gemessen 29.11., Richtung 149: das Zweirad bremste vor dem Bogen, gerechnet wurde nur das Schnellerwerden – es „überholte“ in der
      // Vorausschau und sah nichts, bis 9 m/s² nötig waren; Schnellerwerden und Weiterbremsen änderten in keiner Prüfung etwas und fielen weg)
      const w0 = ta => a.v * ta;
      for (const t of R.spuren) {
        if (t.i === ca.i) continue; const id = 'S' + ca.r + '_' + t.i, ts = this.seg.get(id); if (!ts) continue;
        for (const x of ts.autos) {
          if (x === a || x.fort || (a.l <= NB.lang_m && x.l <= NB.lang_m)) continue;
          const xv = this.nbVor && this.nbVor.get(x), xp = (xv && xv[0] === x.seg ? xv[1] : x.d) * ca.L / ts.L.l;
          // freigegeben (Regel 8, unten): bis sie auseinander sind
          if (a.nbFrei && a.nbFrei.has(x.nr)) { if (Math.abs(xp - ca.pos) > a.l + x.l + 2) a.nbFrei.delete(x.nr); else continue; }
          // gleiche Lage (bis 1 µm – die Lagen im Bogen davor sind Differenzen, die beim Rechnen um Bruchteile abweichen): die kleinere Nummer fährt
          // steht der Hintere (unter NB.steh_v), kann er nicht nachgeben – dann gibt auch der Vordere nach (gemessen 29.11.: der Kurze fuhr vorn am stehenden Sattelzug vorbei in dessen Sehne)
          const gleich = Math.abs(xp - ca.pos) < 1e-6; if (((xp < ca.pos && !gleich) || (gleich && x.nr > a.nr)) && x.v >= NB.steh_v) continue;
          ba = ba || this.bahn(a); const bx = this.bahn(x);
          // der andere: gleich schnell, und bremst er gerade, auch mit dieser Verzögerung bis zum Stand (wird er schneller, gleich schnell – für den Hinteren die sichere Seite).
          // Beides: nur mit Bremsen gerechnet, „überholte“ der Hintere ihn in der Vorausschau und sah nichts (gemessen 29.11., Richtung 148)
          const ax = Math.min(0, x.nbAcc || 0), wegeX = [t_ => x.v * t_].concat(ax < 0 ? [t_ => t_ < x.v / -ax ? x.v * t_ + ax * t_ * t_ / 2 : x.v * x.v / (-2 * ax)] : []);
          // AUSBAU-B (B1h): liegt der andere vorn und ist langsamer als seine Spur (er wartet, er fährt gerade an), rechnet a auch mit seinem Anfahren bis zum Tempo der Spur (Fahrstil),
          // und zwar so lange wie die Vorausschau der Gegenrichtung (GG.zeit_s) – sonst hielt a neben dem wartenden langen Wagen, und der schwenkte beim Anfahren in ihn (gemessen 29.11., N5, N15)
          if (xp > ca.pos && !gleich) { const v0 = Math.min(ts.v0 * (x.wunsch || 1), x.vmax || 99), A = (STIL[x.fahrstil] || STIL.normal).a;
            if (x.v < v0 - 0.1) { const tb = (v0 - x.v) / A, w = t_ => t_ < tb ? x.v * t_ + A * t_ * t_ / 2 : x.v * tb + A * tb * tb / 2 + v0 * (t_ - tb); w.lang = true; wegeX.push(w); } }
          // trifft a den anderen bis zeit_s, wenn a mit b m/s² bremst (b = 0: Verlauf w0 ohne Bremsen der Regel)?
          // AUSBAU-B (B1h): ohne Bremsen rechnet a auch mit dem eigenen Anfahren bis zum Tempo der Spur (LB39; sonst kroch a Schritt für Schritt neben den stehenden langen Wagen – N15)
          const vA0 = Math.min(this.seg.get(a.seg).v0 * (a.wunsch || 1), a.vmax || 99), AA = (STIL[a.fahrstil] || STIL.normal).a, tbA = a.v < vA0 - 0.1 ? (vA0 - a.v) / AA : 0;
          const wAn = tbA > 0 ? (t_ => t_ < tbA ? a.v * t_ + AA * t_ * t_ / 2 : a.v * tbA + AA * tbA * tbA / 2 + vA0 * (t_ - tbA)) : null;
          const trifft = (b) => wegeX.some(wegX => trifft1(b, wegX) || (b === 0 && !!wAn && trifft1(0, wegX, wAn)));
          let ohneP = false;   // AUSBAU-B (B1h): Suche ohne Puffer
          const trifft1 = (b, wegX, wA, roh) => {   // AUSBAU-B (B1h): wA eigener Verlauf statt Bremsen, roh ohne Zugabe
            // a einen Schritt voraus: der andere kann in diesem Schritt schon gefahren sein, a fährt erst noch (gemessen 29.11.: sonst Berührung bei Richtung 116 trotz Regel)
            for (let t_ = 0; t_ <= (wegX.lang ? GG.zeit_s : NB.zeit_s) + 1e-9; t_ += NB.schritt_s) {   // AUSBAU-B (B1h): Anfahren des Vorderen so weit voraus wie B1g
              const ta = t_ + NB.schritt_s, sa = wA ? wA(ta) : b > 0 ? (ta < a.v / b ? a.v * ta - b * ta * ta / 2 : a.v * a.v / (2 * b)) : w0(ta);
              // nur solange a mit der Nase auf den Spuren dieser Richtung ist (danach regelt die Kreuzung die Freigabe, G13)
              if (ca.pos + sa > ca.L) return false;
              // AUSBAU-B (B1h): gegen einen Stehenden mit Puffer (NB.puffer_m; Fassung 1 auch gegen das Anfahren eines fahrenden Vorderen – dann bremste, wer schon neben ihm war, mit 4,75 m/s², N8)
              const ka = this.kastenAuf(ba, a, a.d + sa + (x.v < NB.steh_v && !ohneP ? NB.puffer_m : 0)), kx = t_ === 0 ? this.kasten(x) : this.kastenAuf(bx, x, x.d + wegX(t_));
              if (!ka || !kx) return false;
              if (roh ? this.ueberlappen(ka, kx) : this.ueberlappen(this.groesser(ka), this.groesser(kx))) return true;
            }
            return false;
          };
          if (!trifft(0)) continue;
          // AUSBAU-B (B1h): steht der Hintere, gibt der Vordere nur nach, wenn er ihn auch ohne Zugabe berühren würde (sonst standen beide in der Zugabe, bis Regel 8 half – gemessen 29.11., N15)
          if (xp < ca.pos && !gleich && x.v < NB.steh_v && !wegeX.some(w => trifft1(0, w, null, true) || (!!wAn && trifft1(0, w, wAn, true)))) continue;
          // stehen beide und wartet a länger als seine Geduld (Fahrstil, STIL.geduld_s), fährt er – und der, der länger wartet (gleich: kleinere Nummer): verkehr.md Regel 8 „stehen alle, fährt einer“
          // (zweiter Prüfer B1f, Runde 2: sonst warteten zwei für immer aufeinander, gemessen 58 von 337 Fällen; im Bild nimmt Regel 18 sie nicht heraus)
          // gleich lange gewartet heißt: bis warte_gleich_s (mehr als ein Rechenschritt – der eine zählt im Schritt vor dem anderen; sonst gab keiner nach, gemessen 29.11., N14)
          const wa = a.nbWarte || 0, wx = x.nbWarte || 0;
          if (a.v < NB.steh_v && x.v < NB.steh_v && wa > (STIL[a.fahrstil] || STIL.normal).geduld_s && (wa > wx + NB.warte_gleich_s || (Math.abs(wa - wx) <= NB.warte_gleich_s && a.nr < x.nr))
            // AUSBAU-B (B1h): nicht in einen, der auf den Gegenverkehr wartet (B1g, x.ggHalt) – der fährt von selbst, sobald er darf (gemessen 29.11., N5 saat 303: Regel 8 fuhr in ihn)
            && !((x.ggHaltVor ?? x.ggHalt) && wegeX.some(w => trifft1(0, w, wAn || null, true)))) { (a.nbFrei = a.nbFrei || new Set()).add(x.nr); continue; }
          // kleinste Stufe, die reicht (Suche durch Halbieren; reicht keine, die stärkste)
          let lo = 0, hi = Math.round(NB.brems_max / NB.brems_schritt);
          while (hi - lo > 1) { const m = (lo + hi) >> 1; if (trifft(m * NB.brems_schritt)) lo = m; else hi = m; }
          // AUSBAU-B (B1h): hilft keine Stufe nur wegen des Puffers (a ist schon darin), sucht a ohne Puffer – sonst hielt es aus 0,7 m/s mit 9 m/s² (gemessen 29.11., N8 Richtung 318)
          if (hi === Math.round(NB.brems_max / NB.brems_schritt) && x.v < NB.steh_v) { ohneP = true; lo = 0; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (trifft(m * NB.brems_schritt)) lo = m; else hi = m; } ohneP = false; }
          brems = Math.max(brems, hi * NB.brems_schritt);
          // AUSBAU-B (B1h): steht der Vordere, bleibt a mit der Nase NB.puffer_m hinter seiner Nase (sonst tauschen sie die Rollen, und a steht in seinem Weg – gemessen 29.11., N5 saat 301).
          // (Fassung 1 hielt auch, wenn a vorn selbst halten müsste – f0.halt ist aber auch bei Grün gesetzt, das bremste in N8 mit 9 m/s²; gestrichen nach dem zweiten Prüfer, Befund 1.4)
          if (xp > ca.pos && !gleich) { const halt = x.v < NB.steh_v;
            // wie das Halten vor der Zone (B1g): weiterfahren, solange a dort mit GG.halt_b stehen kann, dann genau dafür bremsen und dabei bleiben (a.nbHalt) – sonst bremste es dicht vor der
            // Nase mit 9 m/s² (gemessen 29.11., N8); wer dort schon steht, bleibt stehen
            if (halt) { const D = xp - ca.pos - NB.puffer_m, bh = D > 0.05 ? a.v * a.v / (2 * D) : (a.v < NB.steh_v ? NB.brems_schritt : NB.brems_max);
              if (bh >= GG.halt_b || a.nbHalt || D <= 0.05) { brems = Math.max(brems, Math.min(NB.brems_max, Math.max(bh, NB.brems_schritt))); hielt = true; } } }
        }
      }
      a.nbHalt = hielt;   // AUSBAU-B (B1h)
      return brems;
    }
    // Lage eines Wagens zu einer mehrspurigen Richtung: auf ihrer Spur (Meter ab Anfang) oder im Bogen, der in sie führt (negativ: Meter bis zum Anfang)
    nbLage(a) {
      const s = this.seg.get(a.seg); if (!s) return null;
      if (s.art === 'spur') { const R = this.N.richtungen[s.r]; return R && R.spuren.length > 1 ? { r: s.r, i: s.i, pos: a.d, L: s.L.l } : null; }
      const n = this.seg.get(s.nach); if (!n) return null; const R = this.N.richtungen[n.r];
      return R && R.spuren.length > 1 ? { r: n.r, i: n.i, pos: a.d - s.L.l, L: n.L.l } : null;
    }
    // Kasten auf dem geplanten Weg (bahn), Nase s Meter ab dem Anfang des eigenen Segments; liegt das Heck davor, gerade nach hinten (wie kastenBei)
    kastenAuf(bahn, a, s) {
      const f = bahn(s); if (!f) return null; let h;
      if (s - a.l >= 0) h = bahn(s - a.l); else { const s0 = this.seg.get(a.seg), st = lage(s0.L, 0), r = a.l - s; h = { x: st.x - Math.cos(st.w) * r, y: st.y - Math.sin(st.w) * r }; }
      if (!h) return null;
      return this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), a.l, this.breite(a.l));
    }
    groesser(k) { return Object.assign({}, k, { hl: k.hl + NB.rand_m, hb: k.hb + NB.rand_m }); }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (B1g): Gegenrichtung am Knick (StVO § 6 „muß entgegenkommende Fahrzeuge durchfahren lassen“; Bauzettel docs/plan/bauzettel-gegenrichtung-ab.md, Wahl W61).
    // Lage zu einer Spur mit Gegenrichtung (nicht einspurig): auf ihr (Meter ab Anfang) oder im Bogen, der in sie führt (negativ). vor: Lage zu Beginn des Bewegens (V.nbVor, LB32)
    ggLage(a, vor) {
      let sg = a.seg, d = a.d; if (vor && this.nbVor) { const q = this.nbVor.get(a); if (q) { sg = q[0]; d = q[1]; } }
      const s = this.seg.get(sg); if (!s) return null; let sp = s, pos = d;
      // im Bogen: liegt das Heck noch auf der Spur davor (zweiter Prüfer B1g, Befund 2.5: am Spurende schützte niemand), zu ihr (Lage über ihr Ende hinaus); sonst zur Spur, in die er führt
      const hv = s.art !== 'spur' && d < a.l && a.her && a.her[0] ? this.seg.get(a.her[0]) : null;
      if (hv && hv.art === 'spur' && this.gegen.get(hv.r) !== undefined) { sp = hv; pos = hv.L.l + d; }
      else if (s.art !== 'spur') { sp = this.seg.get(s.nach); if (!sp || sp.art !== 'spur') return null; pos = d - s.L.l; }
      const R = this.N.richtungen[sp.r]; if (!R || R.einspurig) return null; const g = this.gegen.get(sp.r); if (g === undefined) return null;
      return { sid: sp.id, r: sp.r, g, pos, L: sp.L.l };
    }
    // Zone: Lagen der Nase auf der Spur sid, in denen der Kasten (Länge l) über die Mitte ragt – ein Punkt seiner Längsseiten liegt näher an einer Spur der Gegenrichtung als an der
    // eigenen Linie (an den Ecken allein sieht man es nicht: die Sehne steht in der Mitte der Längsseite am weitesten ab, LB33). Liste [von, bis]; einmal je Spur und Länge
    ggZone(sid, l) {
      const M = this.ggZ || (this.ggZ = new Map()), key = sid + '|' + l; let z = M.get(key); if (z) return z; z = [];
      const s = this.seg.get(sid), R = s && s.art === 'spur' ? this.N.richtungen[s.r] : null, g = R && !R.einspurig && l >= GG.min_l ? this.gegen.get(s.r) : undefined;
      if (g !== undefined) {
        const GL = this.N.richtungen[g].spuren.map(t => this.seg.get('S' + g + '_' + t.i)).filter(Boolean).map(t => t.L); let an = null;
        for (let d = 0; d <= s.L.l + 1e-9; d += GG.abtast_m) {
          const k = this.kastenBei(sid, d, l), n = Math.max(1, Math.ceil(2 * k.hl / GG.punkt_m)); let ragt = false;
          for (let i = 0; i <= n && !ragt; i++) { const t = -k.hl + 2 * k.hl * i / n;
            for (const q of [-k.hb, k.hb]) { const x = k.x + k.ax[0] * t + k.ay[0] * q, y = k.y + k.ax[1] * t + k.ay[1] * q, e = abstLinie(s.L, x, y); if (GL.some(L => abstLinie(L, x, y) < e)) { ragt = true; break; } } }
          if (ragt) { if (an) an[1] = d; else an = [d, d]; } else if (an) { z.push(an); an = null; }
        }
        // reicht die Zone bis ans Spurende, ragt der Kasten noch, bis das Heck aus der Spur ist (zweiter Prüfer B1g, Befund 2.5; dort ist die Nase schon im Bogen)
        if (an) z.push(an);
        // AUSBAU-B (B1h): nur auf der Strecke – ganzer Kasten auf der Spur und GG.kreuz_m von beiden Enden weg (vorher reichte eine Zone am Spurende, bis das Heck heraus war, und Wagen
        // warteten im Bogen, also in der Kreuzung, auf Gegenverkehr, der an seiner Linie auf sie wartete – gemessen 29.11., V8: 3 Zusammenstöße, 37 Hänger)
        z = z.map(q => [Math.max(q[0], l + GG.kreuz_m), Math.min(q[1], s.L.l - GG.kreuz_m)]).filter(q => q[1] >= q[0]);
      }
      M.set(key, z); return z;
    }
    // Verzögerung (m/s²) für a wegen der Gegenrichtung, oder 0
    gegenspur(a, f0) {
      const ca = this.ggLage(a); if (!ca) { a.ggHalt = false; return 0; }
      const za = this.ggZone(ca.sid, a.l), na = za.find(q => q[1] >= ca.pos) || null, cav = this.ggLage(a, true) || ca;
      // wer drängt (Regel 8, unten), drängt bis aus seiner Zone
      if (!na) a.ggDraengt = false;
      const G = this.N.richtungen[ca.g]; let brems = 0, ba = null;
      // Wege in t Sekunden: gleich schnell, anfahren (Fahrstil, bis zum Tempo der Straße), bremsen mit b bis zum Stand
      const vz = (c, cl) => Math.min(this.seg.get(cl.sid).v0 * (c.wunsch || 1), c.vmax || 99), an_ = c => (STIL[c.fahrstil] || STIL.normal).a;
      const konst = c => t => c.v * t;
      const anfahren = (c, cl) => { const v0 = vz(c, cl), A = an_(c); if (c.v >= v0 - 0.1) return null; const tb = (v0 - c.v) / A; return t => t < tb ? c.v * t + A * t * t / 2 : c.v * tb + A * tb * tb / 2 + v0 * (t - tb); };
      const bremsen = (v, b) => t => t < v / b ? v * t - b * t * t / 2 : v * v / (2 * b);
      // schon drin oder kann vor der Zone nicht mehr komfortabel halten (3,5 m/s², kannHalten; wer schon drin ist, hat einen Weg unter 0 – kannHalten ist dann immer falsch), oder drängt
      const fest = (c, cl, n) => !!n && (!this.kannHalten(c, n[0] - cl.pos) || !!c.ggDraengt);
      const inZ = (z, p) => z.some(q => p >= q[0] && p <= q[1]);
      const geduld = (STIL[a.fahrstil] || STIL.normal).geduld_s;
      for (const t of G.spuren) {
        const ts = this.seg.get('S' + ca.g + '_' + t.i); if (!ts) continue;
        const X = ts.autos.slice(); for (const j of ts.rein || []) for (const y of this.seg.get('B' + j).autos) X.push(y);
        // dazu, wer die Gegenspur mit der Nase schon verlassen hat und mit dem Heck noch auf ihr liegt (Befund 2.5)
        for (const j of ts.raus || []) for (const y of this.seg.get('B' + j).autos) if (y.d < y.l) X.push(y);
        // und wer auf der Spur davor mit Weg durch einen Bogen in die Gegenspur kommt (zweiter Prüfer B1g, Befund 2.4: sonst sah man ihn erst im Bogen, und wer nachgab,
        // musste mit 3,75 m/s² halten – gemessen 29.11., G12 Richtung 117); Lage negativ: Meter bis zum Anfang der Gegenspur
        const vorher = new Map();
        for (const j of ts.rein || []) { const bs = this.seg.get('B' + j), fb = this.N.boegen[j], fs = this.seg.get('S' + fb.von[0] + '_' + fb.von[1]); if (!fs) continue;
          for (const y of fs.autos) if (y.weg && y.weg[0] === j) { X.push(y); vorher.set(y, y.d - fs.L.l - bs.L.l); } }
        for (const x of X) {
          if (x === a || x.fort) continue;
          const cx = vorher.has(x) ? { sid: ts.id, r: ca.g, g: ca.r, pos: vorher.get(x), L: ts.L.l } : this.ggLage(x); if (!cx || cx.sid !== ts.id) continue;
          const zx = this.ggZone(cx.sid, x.l), nx = zx.find(q => q[1] >= cx.pos) || null; if (!na && !nx) continue;
          // schon aneinander vorbei: das Heck von x liegt (auf die eigene Spur umgerechnet) hinter dem eigenen Heck
          // (freigegeben nach Regel 8, unten: bis dahin)
          const f_ = ca.L / cx.L; if (ca.L - (cx.pos - x.l) * f_ < ca.pos - a.l - 1) { if (a.ggFrei) a.ggFrei.delete(x.nr); continue; }
          if (a.ggFrei && a.ggFrei.has(x.nr)) continue;
          ba = ba || this.bahn(a); const bx = this.bahn(x);
          // der andere: gleich schnell oder schneller bis zum Tempo seiner Straße (Fassung 1 rechnete auch „weiter bremsend wie jetzt“ – das änderte in keiner Prüfung etwas, Gegenprobe M8,
          // und ist gestrichen; sein Langsamerwerden deckt das Kriechen beim Nachgeben ab)
          const wx = [konst(x)]; if (x.v >= GG.steh_v) { const w = anfahren(x, cx); if (w) wx.push(w); }
          // berühren sich die Kästen (rundum NB.rand_m größer), solange einer von beiden mit der Nase in seiner Zone ist? ta: a ist drin, tx: x ist drin; a einen Schritt voraus (wie B1f)
          const trifft = (wa, wxL = wx) => { const r = { ta: false, tx: false, t: Infinity };
            for (const wA of wa) for (const wX of wxL) {
              for (let s_ = 0; s_ <= GG.zeit_s + 1e-9; s_ += GG.schritt_s) {
                const sa = wA(s_ + GG.schritt_s), sx = wX(s_), pa = ca.pos + sa, px = cx.pos + sx;
                if ((!na || pa > na[1]) && (!nx || px > nx[1])) break;
                const aIn = inZ(za, pa), xIn = inZ(zx, px); if (!aIn && !xIn) continue;
                const ka = this.kastenAuf(ba, a, a.d + sa), kx = s_ === 0 ? this.kasten(x) : this.kastenAuf(bx, x, x.d + sx); if (!ka || !kx) break;
                if (Math.abs(ka.x - kx.x) > ka.hl + kx.hl + 1 || Math.abs(ka.y - kx.y) > ka.hl + kx.hl + 1) continue;
                if (this.ueberlappen(this.groesser(ka), this.groesser(kx))) { if (aIn) r.ta = true; if (xIn) r.tx = true; r.t = Math.min(r.t, s_); break; }
              }
              if (r.ta && r.tx) break;
            }
            return r; };
          // eigene Verläufe: gleich schnell, anfahren – und weiter bremsend wie jetzt, so wie der andere einen rechnet (sonst sah der Sattelzug, der für die Kurve bremste, keine Berührung,
          // der anfahrende Gegenverkehr aber schon, und der musste nachgeben – gemessen 29.11., G16)
          const w0 = [konst(a)], wan = anfahren(a, ca), aa = Math.min(0, a.nbAcc || 0); if (wan) w0.push(wan); if (aa < 0 && !a.ggHalt) w0.push(bremsen(a.v, -aa));
          // und halten an der Haltelinie vor ihm (Ampel, Vorfahrt: f.halt aus voraus0), wenn sie näher ist als das Ende der Spur + 30 m (sonst fuhr der Sattelzug nach dem Warten los,
          // bremste dann für die rote Ampel am Spurende und stand länger im Knick, als er gerechnet hatte – der Gegenverkehr musste nachgeben; gemessen 29.11., G16 Richtung 117)
          if (f0 && f0.halt > 0.5 && f0.halt < ca.L - ca.pos + 30 && a.v > 0.5) w0.push(bremsen(a.v, a.v * a.v / (2 * f0.halt)));
          const r0 = trifft(w0); if (!r0.ta && !r0.tx) continue;
          // wer wartet: ragt nur a (und kann noch halten), wartet a – der Gegenverkehr hat Vorrang; ist x schon drin oder kann nicht mehr halten, wartet a;
          // haben beide eine Zone vor sich und können beide noch halten (oder sind beide drin): der längere wartet, gleich lang: die höhere Nummer – gleich, in wessen Zone
          // sie sich berühren würden (gemessen 29.11., Richtung 117/116: zwei 12-m-Wagen, jeder sah die Berührung nur in seiner Zone, beide warteten)
          const cxv = (vorher.has(x) ? null : this.ggLage(x, true)) || cx, aF = fest(a, cav, na), xF = fest(x, cxv, nx), vorA = a.l < x.l || (a.l === x.l && a.nr < x.nr);
          let gibt = na && nx && aF === xF ? !vorA : r0.tx && xF ? !(r0.ta && aF && vorA) : (r0.ta && !aF);
          // in einen stehenden Wagen fährt keiner, auch wer drin ist oder drängt (gemessen 29.11., G5 saat 302: der drängende Sattelzug fuhr in den Pkw, der für ihn angehalten hatte)
          if (!gibt && x.v < GG.steh_v) { const r1 = trifft(w0, [() => 0]); gibt = r1.ta || r1.tx; }
          if (!gibt) continue;
          // wartet a wegen dieser Regel länger als seine Geduld und berührt er den fahrenden anderen nicht, wenn der komfortabel bremst (draengen_b, wie kannHalten), fährt a („drängt“) und gilt bis
          // aus seiner Zone als drin – der andere gibt nach (sonst wartete ein Sattelzug im dichten Gegenverkehr des Wallrings bis 44 s, gemessen 29.11., G5 saat 302;
          // verkehr.md Regel 8, re3-studie 5.1: „15 Sekunden Gegenüberstehen (einer darf ausweichen)“)
          if ((a.ggWarte || 0) > geduld && x.v >= GG.steh_v && (() => { const r1 = trifft(w0, [bremsen(x.v, GG.draengen_b)]); return !(r1.ta || r1.tx); })()) { a.ggDraengt = true; continue; }
          // stehen beide, fährt nach der Geduld (Fahrstil) der, der wegen dieser Regel länger wartet (gleich lange bis gleich_s: kleinere Nummer) – verkehr.md Regel 8 „stehen alle,
          // fährt einer“. Auch wenn der andere aus einem anderen Grund steht (gemessen 29.11., Richtung 802/801: der lange Wagen stand drin an der Linie, weil das Heck des Wartenden
          // in der Kreuzung lag – beide standen für immer)
          const wa = a.ggWarte || 0, wxw = x.ggWarte || 0;
          // Nicht, wenn a den Stehenden schon im Stehen berühren würde und der nicht wegen dieser Regel wartet: der steht aus eigenem Grund (Schlange, Ampel) und fährt von selbst
          // (zweiter Prüfer B1g, Fehlervariante C und Befund 2.3: sonst fuhr ein forscher Sattelzug nach 15 s in einen stehenden Wagen)
          const blockiert = () => { const r1 = trifft(w0, [() => 0]); return r1.ta || r1.tx; };
          if (a.v < GG.steh_v && x.v < GG.steh_v && !(x.ggFrei && x.ggFrei.has(a.nr)) && wa > geduld && (wa > wxw + GG.gleich_s || (Math.abs(wa - wxw) <= GG.gleich_s && a.nr < x.nr)) && (wxw > 0 || !blockiert())) { (a.ggFrei = a.ggFrei || new Set()).add(x.nr); continue; }
          // wer ragen würde (und noch halten kann), hält vor seiner Zone: er fährt weiter, solange er 1 m vor ihr mit höchstens GG.halt_b stehen kann, sonst bremst er genau dafür.
          // Vorher bremste er so wenig, wie es gegen die Berührung reichte – früh und sanft schon im Bogen davor: dort hielt er die Kreuzung auf (gemessen 29.11., Richtung 609/608),
          // und beim sanften Nachgeben wurde er „fest“, und der Gegenverkehr musste stark bremsen (Richtung 97/96: 6,75 m/s²)
          // Das gilt für jeden, der wartet und eine Zone vor sich hat (auch wer bei zwei langen Wagen nachgibt: sonst wurde er beim sanften Nachgeben selbst „fest“, und der andere
          // musste mit 4,5 m/s² nachgeben – gemessen 29.11., Richtung 116/117)
          let h = 0;
          // hat er einmal angefangen zu bremsen, bremst er weiter genau so, bis er steht (sonst ließ er die Bremse los, wenn der Plan unter halt_b fiel, rollte wieder an und musste am
          // Ende mit 9 m/s² halten – gemessen 29.11., G12 Richtung 148)
          // ganz langsam (unter 1 m/s) dicht am Haltepunkt: höchstens halt_b, er rollt dann bis 0,2 m weiter in den Abstand von 1 m (sonst stand er am Ende mit einem Ruck von 0,4 m/s auf 0
          // in einer Zehntelsekunde – gemessen 29.11., G12 Richtung 148; 0,7 m Ausrollen bei jedem Halt brachte ihn in die Zone)
          if (!aF && na) { const D = na[0] - cav.pos - 1; let bh = D > 0.05 ? a.v * a.v / (2 * D) : Infinity; if (a.v < 1 && D < 0.3 && a.ggHalt) bh = Math.min(bh, GG.halt_b);
            if (bh >= GG.halt_b || a.ggHalt || a.v * a.v >= 2 * GG.halt_b * Math.max(0, D) - 0.01) h = Math.max(Math.min(bh, NB.brems_max), NB.brems_schritt); }
          // ragt nur er selbst, reicht das Halten vor der Zone
          if (r0.ta && !r0.tx && !aF && na) { brems = Math.max(h, brems); continue; }
          // sonst (der andere ist schon drin oder kann nicht mehr halten, oder beide ragen): kleinste Stufe, die reicht (Suche durch Halbieren; reicht keine, die stärkste)
          // dabei auch: der andere wird langsamer und kriecht mit kriech_v durch (sonst blieb, wer nachgab, in dessen Weg stehen, als der langsamer wurde – gemessen 29.11.,
          // Richtung 117/116: beide 12-m-Wagen standen danach für immer)
          // und auch der andere einen Schritt voraus (er rechnet sich selbst einen Schritt voraus – sonst hielt, wer nachgab, genau an der Grenze, und der andere sah ihn im Weg)
          const wxK0 = x.v > GG.kriech_v ? wx.concat([t_ => GG.kriech_v * t_]) : wx, wxK = wxK0.concat(wxK0.map(w => t_ => w(t_ + GG.schritt_s)));
          const hilft = b => { const r = trifft([bremsen(a.v, b)], wxK); return !(r.ta || r.tx); };
          let un = 0, ob = Math.round(NB.brems_max / NB.brems_schritt);
          while (ob - un > 1) { const m = (un + ob) >> 1; if (hilft(m * NB.brems_schritt)) ob = m; else un = m; }
          // und wie beim Halten vor der Zone: erst bremsen, wenn es halt_b braucht (sonst bremste er früh ganz wenig, wurde dabei immer knapper und musste spät stark nachbremsen –
          // gemessen 29.11., G12: bis 9 m/s²); wer steht oder kriecht, bleibt stehen
          const bS = ob * NB.brems_schritt;
          brems = Math.max(bS >= GG.halt_b || a.ggHalt || a.v < GG.steh_v ? bS : 0, h, brems);
        }
      }
      // wer hält, hält bis 0,5 s lang keine Berührung mehr droht (15 Schritte; sonst ließ er für einen Schritt los, rollte an und musste dicht vor der Zone mit 9 m/s² halten –
      // gemessen 29.11., G12 Richtung 97)
      if (brems > 0) { a.ggLos = 0; a.ggB = brems; } else if (a.ggHalt && (a.ggLos = (a.ggLos || 0) + 1) < GG.los_n) brems = a.ggB || 0;
      a.ggHalt = brems > 0;
      return brems;
    }
    // AUSBAU-B Ende
    heckAuf(a, segId) { if (a.seg === segId) return a.d - a.l; const s = this.seg.get(segId); return s ? this.heckIm(a, s) : Infinity; }
    // AUSBAU-B Ende
    // AUSBAU-B (B3b): seitlicher Versatz eines Wagens: rechts ran (platz, Anteil k) oder links (links, Anteil) – senkrecht zur Linie am Ort der Nase
    // AUSBAU-B (B3b): Platz rechts neben dem Wagen c auf seiner Spur sg – bis EZ.rechts_m, weniger neben einem Wagen der rechten Nachbarspur oder einem geparkten Wagen; nach: die Nachbarspur, in die er ragt
    raumRechts(c, sg) { const mid = Math.max(0, c.d - c.l / 2), p0 = lage(sg.L, mid), t = [Math.cos(p0.w), Math.sin(p0.w)], r = [Math.sin(p0.w), -Math.cos(p0.w)], hb = this.breite(c.l) / 2;
      let m = EZ.rechts_m, nach = null; const quer = (x, y) => ({ l: (x - p0.x) * t[0] + (y - p0.y) * t[1], q: (x - p0.x) * r[0] + (y - p0.y) * r[1] });
      for (const sp of this.N.richtungen[sg.r].spuren) { if (sp.i === sg.i) continue; const ts = this.seg.get('S' + sg.r + '_' + sp.i), f = ts.L.l / sg.L.l, q = lage(ts.L, Math.min(ts.L.l, mid * f)), o = quer(q.x, q.y);
        if (o.q < 0.5 || o.q > 4.5) continue; nach = ts.id;
        for (const y of ts.autos) { const k = this.koerper(y), oy = quer(k.x, k.y); if (oy.l > c.l / 2 + y.l / 2 + EZ.raum_vor_m || oy.l < -(c.l / 2 + y.l / 2 + EZ.raum_hinter_m)) continue; m = Math.min(m, oy.q - this.breite(y.l) / 2 - hb - EZ.rand_m); } }
      for (const p of this.park.get(sg.r) || []) { if (!this.belegt.has(p.id)) continue; const o = quer(p.x, p.y); if (o.q <= 0 || Math.abs(o.l) > c.l / 2 + 4.3 / 2 + 1) continue; m = Math.min(m, o.q - 1.75 / 2 - hb - EZ.rand_m); }
      return { m: Math.max(0, m), nach }; }
    // reicht der Platz rechts von c, damit der Einsatzwagen e (links_m versetzt) vorbeikommt? voll: mit dem ganzen Platz gerechnet (Halten), sonst mit dem schon gefahrenen Teil (Vorbeifahren)
    platzReicht(c, e, voll) { if (!c.platz || !e) return false; const noetig = (this.breite(c.l) + this.breite(e.l)) / 2 + EZ.rand_m - EZ.links_m; return (c.platz.m ?? EZ.rechts_m) * (voll ? 1 : c.platz.k) >= noetig; }
    // AUSBAU-B (B3b, Befund 6 des zweiten Prüfers B3): kommt ein Einsatzwagen auf den Bogen j zu – mit Freigabe dorthin oder bis EZ.vorrang_m davor auf seinem Weg (auch über eine Linie und einen Bogen davor)?
    einsatzKommt(j) { for (const e of this.autos) { if (!e.einsatz) continue; if (e.frei === j || e.seg === 'B' + j) return true; const i = e.weg.indexOf(j); if (i < 0 || i > 2) continue;
        let d = this.seg.get(e.seg).L.l - e.d; for (let k = 0; k < i && d < EZ.vorrang_m; k++) { const b = this.N.boegen[e.weg[k]]; d += this.seg.get('B' + b.id).L.l + this.seg.get('S' + b.nach[0] + '_' + b.nach[1]).L.l; }
        if (d < EZ.vorrang_m) return true; } return false; }
    seitlich(a) { const s = this.seg.get(a.seg), w = lage(s.L, a.d).w, r = [Math.sin(w), -Math.cos(w)], m = (a.platz ? (a.platz.m ?? EZ.rechts_m) * a.platz.k : 0) - (a.links ? EZ.links_m * a.links : 0); return { x: r[0] * m, y: r[1] * m }; }
    // AUSBAU-B Anfang (B3a): Vorbeifahren an einem stehenden Wagen, der nicht in einer Schlange steht – über die Nachbarspur derselben Richtung oder über die Gegenspur
    vorbeiSchritt(a, s, dt) {
      const o = a.vorbei;
      if (o) {
        if (s.art !== 'spur' || s.id !== o.seg) { a.vorbei = null; return; }
        // die Reihenfolge auf der Spur folgt der Lage (wer vorbei ist, steht vorn – sonst hielt man den Überholten weiter für den Vordermann)
        this.sortiere(s);
        const x = o.x, xda = this.autos.includes(x) && x.seg === s.id, klar = !xda || a.d - a.l > x.d + VB.hinten_m || a.d < x.d - x.l - 1;
        // Abbruch (Fassung 3, beim Bau gefunden – D10 (i)): taucht beim Ausscheren Gegenverkehr auf und ist er noch hinter dem Stehenden, schert er wieder ein
        if (o.phase === 'raus' && xda && a.d < x.d - x.l - 1 && this.gegenNah(a, s, o)) { o.phase = 'rein'; o.abbruch = true; this.z.vorbei_abbruch = (this.z.vorbei_abbruch || 0) + 1; }
        if (o.phase === 'raus') { o.k = Math.min(1, o.k + dt / VB.gleiten_s); if (o.k >= 1 && klar) o.phase = 'rein'; }
        else if (klar || o.abbruch) { o.k = Math.max(0, o.k - dt / VB.gleiten_s); if (o.k <= 0) a.vorbei = null; }
        return;
      }
      if (s.art !== 'spur' || a.typ || a.quer || a.vorbeiSpur || a.platz || a.einsatz || a.v > 0.5 || a.warten < VB.warten_s) return;
      const i = s.autos.indexOf(a); if (i <= 0) return; const x = s.autos[i - 1];
      if (x.d <= a.d || x.v > 0.3 || (x.stand || 0) < VB.steht_s || x.d - x.l - a.d > VB.luecke_m || s.L.l - x.d < VB.linie_m) return;
      // AUSBAU-B (B1g): wer vor dem Knick auf den Gegenverkehr wartet, steht im Verkehr wie an einer Ampel – an ihm fährt keiner vorbei (sonst wechselte der Hintere neben den
      // wartenden Sattelzug in dessen Sehne, gemessen 29.11., G5 saat 302)
      if (x.ggWarte > 0) return;
      if (i >= 2 && s.autos[i - 2].d - s.autos[i - 2].l - x.d < VB.vor_frei_m) return;               // der Stehende steht in einer Schlange
      if (s.autos.some(y => y.vorbei)) return;                                                         // einer nach dem anderen
      const ende = x.d + a.l + VB.hinten_m + 1; if (ende > s.L.l - VB.kreuzung_m) return;               // fertig vor der Kreuzung
      const R = this.N.richtungen[s.r];
      // Nachbarspur derselben Richtung
      for (const sp of R.spuren) { if (Math.abs(sp.i - s.i) !== 1) continue; const t = this.seg.get('S' + s.r + '_' + sp.i), f_ = t.L.l / s.L.l, d0 = (a.d - a.l - 6) * f_, d1 = (ende + 6) * f_;
        if (t.autos.some(y => y.d > d0 && y.d - y.l < d1) || t.autos.some(y => y.d <= d0 && d0 - y.d < y.v * 3 + 6) || (t.rein || []).some(j => this.seg.get('B' + j).autos.length) && a.d < 40) continue;
        const alt = this.lage(a); s.autos = s.autos.filter(y => y !== a); a.seg = t.id; a.d = Math.min(a.d * f_, t.L.l - 0.5); t.autos.push(a); this.sortiere(t);
        const neu = this.lage(a); a.quer = { dx: alt.x - neu.x, dy: alt.y - neu.y, t: 1.5 }; a.vorbeiSpur = { x, seg: t.id, bis: x.d * f_ + VB.hinten_m }; this.z.vorbei = (this.z.vorbei || 0) + 1; return; }
      if (R.spuren.length > 1 || R.einspurig || R.kreisel || R.tram) return;
      const g = this.gegen.get(s.r); if (g === undefined) return;
      const p = lage(s.L, a.d); let gs = null, best = Infinity;
      for (const sp of this.N.richtungen[g].spuren) { const t = this.seg.get('S' + g + '_' + sp.i), q = lage(t.L, t.L.l - a.d * t.L.l / s.L.l), e = Math.hypot(q.x - p.x, q.y - p.y); if (e < best) { best = e; gs = t; } }
      if (!gs || best > VB.quer_max_m) return;
      const m = d => gs.L.l - d * gs.L.l / s.L.l, w0 = m(ende + 5), w1 = m(a.d - a.l - 2), T = (ende - (a.d - a.l)) / VB.v + 2 * VB.gleiten_s + VB.rest_s;
      // Ankunft des Gegenverkehrs am Fenster: mit seinem Tempo (mindestens 3 m/s); hält der Stehende als Linienbus, fährt der Gegenverkehr dort nur vorsichtig (busGegen) – das wird mitgerechnet
      const zone = x.typ === 'bus' ? ((this.busGegen && this.busGegen.get(gs.id)) || []).find(z => Math.abs(z[0] - m(x.d)) < 1) : null;
      // u0: Lage auf der Gegenspur (für Wagen davor 0), vor: Weg bis zu ihrem Anfang
      const ankunft = (y, u0 = y.d, vor = 0) => { const v = Math.max(y.v, 3); if (!zone) return (vor + w0 - u0) / v; let t = vor / v; for (let u = u0; u < w0; u += 2) t += Math.min(2, w0 - u) / Math.min(v, Math.sqrt(VB.gegen_v * VB.gegen_v + 2 * VB.gegen_b * Math.max(0, zone[0] - u))); return t; };
      const zuNah = (y, u0, vor) => ankunft(y, u0, vor) < T + 10 / Math.max(y.v, 3);
      for (const y of gs.autos) { if (y.d > w0 && y.d - y.l < w1) return; if (y.d <= w0 && zuNah(y)) return; if (y.vorbei) return; }
      // auch wer gleich über die Kreuzung in die Gegenspur kommt (im Bogen oder auf der Spur davor; Befund 18 des zweiten Prüfers B3: D2 ließ Gegenverkehr nur auf der Gegenspur selbst entstehen)
      for (const j of gs.rein || []) { const bs = this.seg.get('B' + j), fb = this.N.boegen[j], fs = this.seg.get('S' + fb.von[0] + '_' + fb.von[1]);
        if (bs.autos.some(y => zuNah(y, 0, bs.L.l - y.d)) || fs.autos.some(y => y.weg[0] === j && zuNah(y, 0, fs.L.l - y.d + bs.L.l))) return; }
      // aus einer Einmündung in die Gegenspur: wer im Bogen ist, Freigabe hat oder an der Linie wartet (bis einm_m davor, Befund 8)
      if (w0 < 60 && (gs.rein || []).some(j => { if (this.seg.get('B' + j).autos.length || this.autos.some(y => y.frei === j)) return true; const fb = this.N.boegen[j], fs = this.seg.get('S' + fb.von[0] + '_' + fb.von[1]);
        return fs.autos.some(y => y.weg[0] === j && fs.L.l - y.d < VB.einm_m); })) return;
      const q = lage(gs.L, m(a.d));
      // nur ohne starke Krümmung (Befund 7): der Versatz zur Gegenspur bleibt über die ganze Strecke (vom eigenen Heck bis zum Ende) fast gleich
      for (let d = a.d - a.l; d <= ende + 2; d += 2) { const pd = lage(s.L, Math.max(0, Math.min(s.L.l, d))), qd = lage(gs.L, Math.max(0, Math.min(gs.L.l, m(d)))); if (Math.hypot((qd.x - pd.x) - (q.x - p.x), (qd.y - pd.y) - (q.y - p.y)) > VB.krumm_m) return; }
      a.vorbei = { x, seg: s.id, gs: gs.id, dx: q.x - p.x, dy: q.y - p.y, k: 0, phase: 'raus' }; this.z.vorbei = (this.z.vorbei || 0) + 1;
    }
    // AUSBAU-B Ende
    // AUSBAU-B (B3a): Gegenverkehr auf der Gegenspur vor dem Vorbeifahrenden, bis VB.abbruch_m hinter das Ende des Vorbeifahrens (in eigenen Längen gerechnet), oder im Bogen davor
    gegenNah(a, s, o) { const gs = this.seg.get(o.gs), f = gs.L.l / s.L.l, x = o.x, ende = x.d + a.l + VB.hinten_m + 1 + VB.abbruch_m, w0 = gs.L.l - ende * f, w1 = gs.L.l - (a.d - a.l) * f;
      if (gs.autos.some(y => y.d > w0 && y.d < w1)) return true; return w0 < 0 && (gs.rein || []).some(j => this.seg.get('B' + j).autos.length); }
    // AUSBAU-B (B2): Ausfahrten für einen Wagen ohne Ziel – lange (über 6 m) nur in große Straßen (LANG_KL), wenn es solche gibt
    rausFuer(a, raus) { if (a.l <= 6) return raus; const g = raus.filter(j => LANG_KL.includes(this.N.richtungen[this.N.boegen[j].nach[0]].kl)); return g.length ? g : raus; }
    // AUSBAU-B (B1e): liegt der Wagen x in einem Nachbarbogen von bid (Nase, Nachlauf oder Freigabe)?
    imNachbarbogen(bid, x) { return !!x && (this.nahLang.get(bid) || []).some(j => x.seg === 'B' + j || x.frei === j || (this.seg.get('B' + j).nachlauf || []).includes(x)); }
    // AUSBAU-B (B1e): wartet der Erste dieser Spur vor einem Bogen, der nicht Grün hat? (wie amRot der Blase: bis 40 m vor der Linie)
    amRot(seg) { if (seg.art !== 'spur' || !seg.autos.length) return false; const h = seg.autos[0], bid = h.weg[0]; if (bid === undefined) return false; const b = this.N.boegen[bid];
      return b.von[0] === seg.r && b.von[1] === seg.i && seg.L.l - h.d < 40 && this.licht(bid) !== 'gruen'; }
    rechteck(x, y, w, L, B) { const c = Math.cos(w), s = Math.sin(w); return { x, y, ax: [c, s], ay: [-s, c], hl: L / 2, hb: B / 2 }; }
    ueberlappen(p, q) {
      for (const ax of [p.ax, p.ay, q.ax, q.ay]) {
        const d = Math.abs((q.x - p.x) * ax[0] + (q.y - p.y) * ax[1]);
        const rp = p.hl * Math.abs(p.ax[0] * ax[0] + p.ax[1] * ax[1]) + p.hb * Math.abs(p.ay[0] * ax[0] + p.ay[1] * ax[1]);
        const rq = q.hl * Math.abs(q.ax[0] * ax[0] + q.ax[1] * ax[1]) + q.hb * Math.abs(q.ay[0] * ax[0] + q.ay[1] * ax[1]);
        if (d > rp + rq - 0.15) return false;                                // 15 cm Toleranz (Kurven auf Linien sind Näherungen)
      }
      return true;
    }
    breite(l) { return l > 6 ? 2.4 : l < 2.5 ? 0.8 : 1.75; }
    // Wagenkasten als Sehne von der Hinterachse zur Front (im Bogen nicht in Frontrichtung nach hinten verlängert – das schwenkte quer in die Nachbarspur)
    // AUSBAU-B Anfang (B1b): Das Heck liegt auf dem gefahrenen Weg – l Meter hinter der Nase über die Linien, die der Wagen hinter sich hat (a.her), erst davor gerade nach hinten.
    // Vorher lag es hinter jedem Segmentanfang gerade nach hinten: nach dem Abbiegen quer über die Kreuzung (Befund der Gamedesign-Läufe, uebergabe-gamedesign.md 6;
    // gemessen 27.11.: bis 15,6 m neben dem Weg bei 18,1 m Länge). Beim Spurwechsel (a.quer) gleitet das Heck mit, solange es auf der eigenen Spur liegt; liegt es noch auf einer
    // Linie davor (Bogen, aus dem der Wagen kam), bleibt es dort – das ist der gefahrene Weg (gemessen in k3-oepnv: mit Versatz lag das Heck des Busses 3 m in der Gegenspur).
    hinten(a, r) {
      let s = this.seg.get(a.seg), d = a.d - r, i = 0; const her = a.her || [];
      while (d < 0 && i < her.length) { s = this.seg.get(her[i++]); d += s.L.l; }
      if (d >= 0) return lage(s.L, d);
      const st = lage(s.L, 0); return { x: st.x + Math.cos(st.w) * d, y: st.y + Math.sin(st.w) * d };
    }
    // Ort des Hecks längs eines Bogens, den der Wagen hinter sich hat: Meter ab dem Anfang des Bogens (negativ: noch in der Spur davor; ab der Bogenlänge: heraus)
    heckIm(a, bs) {
      const her = a.her || [], i = her.indexOf(bs.id); if (i < 0) return Infinity;
      let m = a.d - a.l + bs.L.l; for (let k = 0; k < i; k++) m += this.seg.get(her[k]).L.l; return m;
    }
    koerper(a) {
      const f = this.lage(a); let h = this.hinten(a, a.l);
      if (a.quer && a.d >= a.l) { const k = a.quer.t / 1.5; h = { x: h.x + a.quer.dx * k, y: h.y + a.quer.dy * k }; }
      // AUSBAU-B (B3a): das Heck gleitet beim Vorbeifahren mit (es liegt auf derselben Spur)
      if (a.vorbei && a.d >= a.l) h = { x: h.x + a.vorbei.dx * a.vorbei.k, y: h.y + a.vorbei.dy * a.vorbei.k };
      // AUSBAU-B (B5, D14): der Einsatzwagen ist mit dem ganzen Wagen links versetzt, auch wenn das Heck noch auf der Linie davor ist (vorher nur die Nase: im Bogen lag er halb zurück)
      if ((a.platz || a.links) && (a.d >= a.l || a.links)) { const o_ = this.seitlich(a); h = { x: h.x + o_.x, y: h.y + o_.y }; }
      const w = Math.atan2(f.y - h.y, f.x - h.x); return { x: (f.x + h.x) / 2, y: (f.y + h.y) / 2, a: w };
    }
    // AUSBAU-B Ende
    kasten(a) { const k = this.koerper(a); return this.rechteck(k.x, k.y, k.a, a.l, this.breite(a.l)); }
    // AUSBAU-B (B1c): Lage des Wagens für die Freigabe – während der Vergabe einmal je Wagen und Schritt gerechnet
    koerperJetzt_(x) { const m = this.koerperJetzt; if (!m) return this.koerper(x); let k = m.get(x); if (!k) { k = this.koerper(x); m.set(x, k); } return k; }
    // AUSBAU-B Anfang (B1a Fassung 2): der ganze Wagen als Umriss seines Kastens. Befund G-5/G4 der Gamedesign-Läufe: Blase und Regel 18 fragten die Sicht nur an der Nase,
    // Autos erschienen und verschwanden mit Mitte oder Heck im Blick (verkehr.md Regeln 11 und 18 gelten für das Auto, nicht für einen Punkt; F75). Fassung 1 nahm drei Punkte der
    // Mittellinie; der zweite Prüfer fand die Breite, die Lücken bei langen Wagen und das Ausparken (art/karte3/ausbau-b/b1a-zweiter-pruefer.md).
    // Punkte auf beiden Längsseiten eines Kastens, höchstens UMRISS_M auseinander; die vier Ecken sind dabei (gerade Sichtkanten trifft das genau)
    umriss(k) {
      const n = Math.max(1, Math.ceil(2 * k.hl / UMRISS_M)), P = [];
      for (let i = 0; i <= n; i++) { const t = -k.hl + 2 * k.hl * i / n; for (const q of [-k.hb, k.hb]) P.push({ x: k.x + k.ax[0] * t + k.ay[0] * q, y: k.y + k.ax[1] * t + k.ay[1] * q }); }
      return P;
    }
    teile(a) { return this.umriss(this.kasten(a)); }
    // sicht(p) → true, wenn der Punkt im Blick liegt; der Wagen ist im Blick, sobald ein Punkt seines Umrisses es ist
    imBlick(a, sicht) { return this.teile(a).some(p => sicht(p)); }
    // Kasten und Umriss für einen Wagen der Länge l, der mit der Nase bei d auf dem Segment stünde (vor dem Anfang des Segments gerade nach hinten, wie koerper)
    kastenBei(segId, d, l) {
      const s = this.seg.get(segId), f = lage(s.L, d); let h;
      if (d >= l) h = lage(s.L, d - l); else { const st = lage(s.L, 0), r = l - d; h = { x: st.x - Math.cos(st.w) * r, y: st.y - Math.sin(st.w) * r }; }
      return this.rechteck((f.x + h.x) / 2, (f.y + h.y) / 2, Math.atan2(f.y - h.y, f.x - h.x), l, this.breite(l));
    }
    umrissBei(segId, d, l) { return this.umriss(this.kastenBei(segId, d, l)); }
    imBlickBei(segId, d, l, sicht) { return this.umrissBei(segId, d, l).some(p => sicht(p)); }
    // ein Kasten an einem festen Ort (geparkter Wagen am Bordstein, stehender Wagen eines anderen Kerns): Mitte, Richtung, Länge, Breite
    imBlickKasten(x, y, w, L, B, sicht) { return this.umriss(this.rechteck(x, y, w, L, B)).some(p => sicht(p)); }
    // AUSBAU-B Ende
    // AUSBAU-B Anfang (B1c, B1d): der Weg eines Wagens über einen Bogen – Nase s Meter ab dem Anfang des Bogens (negativ: noch in der Zufahrt, über die Bogenlänge: in der Ausfahrt)
    bahn13(bid) {
      const b = this.N.boegen[bid], vs = this.seg.get('S' + b.von[0] + '_' + b.von[1]), bs = this.seg.get('B' + bid), ns = this.seg.get(bs.nach);
      return s => s < 0 ? lage(vs.L, vs.L.l + s) : s <= bs.L.l ? lage(bs.L, s) : lage(ns.L, s - bs.L.l);
    }
    // Kästen eines Wagens der Länge l längs des Bogens: von der Einfahrt der Nase bis das Heck heraus ist; rundum um G13_RAND größer
    kaesten13(bid, l) {
      const k = bid + '|' + l; let K = this.kaesten13_.get(k); if (K) return K;
      const pos = this.bahn13(bid), ende = this.seg.get('B' + bid).L.l + l; K = [];
      for (let s = 0; s <= ende; s += G13_SCHRITT) { const n = pos(s), h = pos(s - l); K.push(this.rechteck((n.x + h.x) / 2, (n.y + h.y) / 2, Math.atan2(n.y - h.y, n.x - h.x), l + 2 * G13_RAND, this.breite(l) + 2 * G13_RAND)); }
      this.kaesten13_.set(k, K); return K;
    }
    // Können sich ein Wagen der Länge la auf Bogen a und einer der Länge lb auf dem Nachbarbogen b berühren? null – oder [bis wohin die Nase auf a, bis wohin die Nase auf b]
    // (Meter ab dem Anfang des jeweiligen Bogens; danach ist der Wagen an der letzten Berührstelle vorbei)
    konflikt13(a, la, b, lb) {
      const k = a + '|' + la + '|' + b + '|' + lb; let K = this.k13.get(k); if (K !== undefined) return K;
      K = null;
      if ((this.nahLang.get(a) || []).includes(b)) { const A = this.kaesten13(a, la), B = this.kaesten13(b, lb); let ea = -1, eb = -1;
        for (let i = 0; i < A.length; i++) for (let j = B.length - 1; j >= 0; j--) if (this.ueberlappen(A[i], B[j])) { ea = i; if (j > eb) eb = j; break; }
        if (ea >= 0) K = [(ea + 1) * G13_SCHRITT, (eb + 1) * G13_SCHRITT]; }
      this.k13.set(k, K); this.k13.set(b + '|' + lb + '|' + a + '|' + la, K && [K[1], K[0]]); return K;
    }
    // sperrt der Wagen x (Nase bei nase Metern ab dem Anfang seines Bogens j) die Einfahrt von a in den Bogen bid?
    sperrt13(a, bid, x, j, nase) {
      if (x === a || !(a.l > 6 || x.l > 6)) return false;
      const K = this.konflikt13(bid, a.l, j, x.l); return !!K && nase <= K[1];
    }
    // B1d: die Plätze, die der Kasten eines Lkw auf einer Spur oder einem Bogen berührt (einmal je Netz gerechnet)
    parkverbot() {
      if (this.verbot_) return this.verbot_;
      const N = this.N; let h1 = 2166136261, h2 = 5381; const mix = v => { const n = Math.round(v * 100) | 0; h1 = Math.imul(h1 ^ n, 16777619); h2 = (Math.imul(h2, 33) + n) | 0; };
      for (const p of N.parken) { mix(p.x); mix(p.y); mix(p.a); } for (const s of this.seg.values()) for (const q of s.L.p) { mix(q[0]); mix(q[1]); }
      const key = N.parken.length + '|' + this.seg.size + '|' + h1 + '|' + h2; let R = VERBOT.get(key);
      if (!R) { R = new Set(); const l = LAENGE.gross, B = this.breite(l) + 2 * PARK_RAND;
        const sieh = (n, h) => { const k = this.rechteck((n.x + h.x) / 2, (n.y + h.y) / 2, Math.atan2(n.y - h.y, n.x - h.x), l + 2 * PARK_RAND, B);
          for (const p of this.parkGitter.get(Math.floor(k.x / 12) + ',' + Math.floor(k.y / 12)) || []) { if (R.has(p.id) || Math.abs(p.x - k.x) > 7 || Math.abs(p.y - k.y) > 7) continue;
            if (this.ueberlappen(k, this.rechteck(p.x, p.y, p.a, PARK_L, PARK_B))) R.add(p.id); } };
        for (const s of this.seg.values()) {
          if (s.art === 'spur') { for (let d = l; d <= s.L.l; d += PARK_SCHRITT) sieh(lage(s.L, d), lage(s.L, d - l)); }
          else { const pos = this.bahn13(s.b.id); for (let t = 0; t <= s.L.l + l; t += PARK_SCHRITT) sieh(pos(t), pos(t - l)); } }
        // AUSBAU-B (B2): dazu das längste Modell der Blase auf den großen Straßen (Spuren und Bögen zwischen großen Straßen)
        { const L2 = LAENGSTE, B2 = this.breite(L2) + 2 * PARK_RAND, gr = r => LANG_KL.includes(N.richtungen[r].kl);
          const sieh2 = (n, h) => { const k = this.rechteck((n.x + h.x) / 2, (n.y + h.y) / 2, Math.atan2(n.y - h.y, n.x - h.x), L2 + 2 * PARK_RAND, B2);
            for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) for (const p of this.parkGitter.get((Math.floor(k.x / 12) + gx) + ',' + (Math.floor(k.y / 12) + gy)) || []) { if (R.has(p.id) || Math.abs(p.x - k.x) > 9 || Math.abs(p.y - k.y) > 9) continue;
              if (this.ueberlappen(k, this.rechteck(p.x, p.y, p.a, PARK_L, PARK_B))) R.add(p.id); } };
          for (const s of this.seg.values()) {
            if (s.art === 'spur') { if (gr(s.r)) for (let d = L2; d <= s.L.l; d += PARK_SCHRITT) sieh2(lage(s.L, d), lage(s.L, d - L2)); }
            else if (gr(s.b.von[0]) && gr(s.b.nach[0])) { const pos = this.bahn13(s.b.id); for (let t = 0; t <= s.L.l + L2; t += PARK_SCHRITT) sieh2(pos(t), pos(t - L2)); } } }
        VERBOT.set(key, R); }
      return this.verbot_ = R;
    }
    // AUSBAU-B Ende
    zaehleStoesse() {
      const g = new Map(), K = this.autos.map(a => [a, this.kasten(a)]);
      for (const [a, k] of K) { const key = Math.floor(k.x / 12) + ',' + Math.floor(k.y / 12); (g.get(key) || g.set(key, []).get(key)).push([a, k]); }
      for (const [a, k] of K) {
        const gx = Math.floor(k.x / 12), gy = Math.floor(k.y / 12);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const [b, kb] of g.get((gx + dx) + ',' + (gy + dy)) || []) {
          if (b.nr <= a.nr) continue;
          if (Math.abs(kb.x - k.x) < 9 && Math.abs(kb.y - k.y) < 9 && this.ueberlappen(k, kb)) { this.z.zusammenstoss++; this.stoss(a, b, 'welt'); }
        }
        if (this.parkGitter) for (const p of this.parkGitter.get(Math.floor(k.x / 12) + ',' + Math.floor(k.y / 12)) || []) {
          // AUSBAU-B (B1e): auch ein stehendes Taxi (taxi.js markiert seinen Platz 'taxi') ist ein Wagen am Bordstein (Befund 8)
          { const bv = this.belegt.get(p.id); if (bv !== 'fest' && bv !== 'taxi') continue; }
          if (this.ueberlappen(k, this.rechteck(p.x, p.y, p.a, 4.3, 1.75))) { this.z.streift_geparkt = (this.z.streift_geparkt || 0) + 1; this.stoss(a, { nr: -1, seg: p.id, d: 0, v: 0 }, 'geparkt'); }
        }
      }
    }
    stoss(a, b, wie) { (this.stoesse = this.stoesse || []).push({ zeit: +this.zeit.toFixed(1), wie, a: [a.nr, a.seg, +a.d.toFixed(1), +a.v.toFixed(1)], b: [b.nr, b.seg, +b.d.toFixed(1), +b.v.toFixed(1)] }); if (this.stoesse.length > 200) this.stoesse.shift(); }
    pruefe() { return { zusammenstoss: this.z.zusammenstoss, ohne_freigabe: this.z.ohne_freigabe, entfernt_haengt: this.z.entfernt_haengt, im_bild_erzeugt: this.z.im_bild_erzeugt, im_bild_entfernt: this.z.im_bild_entfernt }; }
    zustand() { const r = []; for (const a of this.autos) r.push(a.nr, a.d, a.v); return r; }
  }

  // ---------- Belegung um den Spieler (wie GTA 3 bis San Andreas; verkehr.md „Belegung um den Spieler“) ----------
  // Wie viele Autos: San Andreas popcycle (daten/belegung-sa.json) je Gegendart, Werktag/Wochenende und Zeitfenster × Straßendichte.
  // Erzeugt wird nur außerhalb des Blicks (Ring 110–230 m), entfernt nur außerhalb des Blicks und weiter als 260 m (Regeln 11, 18; R3, R4 der Studie).
  const GEGEND = { 'Altstadt': 'Einkauf', 'Wallanlagen': 'Park', 'Stadthafen': 'Industrie', 'Hafen West': 'Industrie', 'Hafenvorstadt mit der Meile': 'Vergnügen', 'Werk': 'Industrie',
    'Brache': 'Park', 'Bahnhofsviertel': 'Wohnen normal', 'Gewerbe am Güterbahnhof': 'Industrie', 'Ostvorstadt': 'Wohnen normal', 'Bahngelände': 'Industrie', 'Nordvorstadt': 'Wohnen normal',
    'Kleingärten West': 'Park', 'Kleingärten Ost': 'Park', 'Platte West': 'Wohnen arm', 'Platte Ost': 'Wohnen arm', 'Volkspark': 'Park', 'Feldrand': 'Park', 'Ostrand': 'Park' };
  class Blase {
    constructor(V, o = {}) {
      this.V = V; this.o = o; this.beleg = o.beleg; this.viertel = o.viertel || []; this.R_ERZ = [110, 230]; this.R_WEG = 260; this.faktor = o.faktor ?? 1.0;
      this.spuren = []; for (const s of V.seg.values()) if (s.art === 'spur' && s.L.l > 12 && !V.N.richtungen[s.r].kreisel) { const m = lage(s.L, s.L.l / 2); this.spuren.push({ s, x: m.x, y: m.y }); }
      this.z = { erzeugt: 0, entfernt: 0, im_bild_erzeugt: 0, im_bild_entfernt: 0, soll: 0, ist: 0, n: 0 };
    }
    gegend(x, y) {
      for (const v of this.viertel) if (innen(v.p, x, y)) return GEGEND[v.n] || 'Wohnen normal';
      return 'Wohnen normal';
    }
    dichte(x, y) {                                       // Spur-Meter im Umkreis von 120 m ÷ 1200 (eigene Eichung: dichtes Altbauraster ≈ 1)
      let m = 0; for (const q of this.spuren) if (Math.abs(q.x - x) < 120 && Math.abs(q.y - y) < 120 && Math.hypot(q.x - x, q.y - y) < 120) m += q.s.L.l;
      return Math.max(0.4, Math.min(1.5, m / 1200));
    }
    ziel(uhr, x, y) {
      const g = this.beleg && this.beleg.gegenden[this.gegend(x, y)]; if (!g) return 12;
      const t = (uhr.werktag ? g.werktag : g.wochenende)[uhr.fenster]; return Math.round(t[1] * this.dichte(x, y) * this.faktor);
    }
    schritt(dt, welt) {
      if (this.V.runde % (TAKT * 5)) return;              // alle halbe Sekunde
      const sp = welt.spieler, sicht = p => this.o.sichtbar ? this.o.sichtbar(p, sp) : Math.hypot(p.x - sp.x, p.y - sp.y) < 90;
      const nah = this.V.autos.filter(a => { const q = this.V.lage(a); return Math.hypot(q.x - sp.x, q.y - sp.y) < this.R_WEG; });
      // entfernen: weit weg und ungesehen; oder stehend, ungesehen, über 120 m und länger als 5 s – nie an der roten Ampel (Studie R4)
      for (const a of [...this.V.autos]) {
        // AUSBAU-B (B1a): kein Teil des Wagens im Blick (vorher nur die Nase)
        const q = this.V.lage(a), d = Math.hypot(q.x - sp.x, q.y - sp.y); if (this.V.imBlick(a, sicht)) continue;
        const sg = this.V.seg.get(a.seg), amRot = sg.art === 'spur' && a.weg.length && this.V.licht(a.weg[0]) !== 'gruen' && sg.L.l - a.d < 40;
        // AUSBAU-B (B1a Fassung 2): über den Trichter des Verkehrs, der mit derselben Sicht nachzählt
        if (d > this.R_WEG || (d > 120 && a.steht > 5 && !amRot)) { const vor = this.V.z.im_bild_entfernt; this.V.entferne(a, 'blase', sicht); this.z.im_bild_entfernt += this.V.z.im_bild_entfernt - vor; this.z.entfernt++; }
      }
      const soll = this.ziel(welt.uhr, sp.x, sp.y); this.z.soll += soll; this.z.ist += nah.length; this.z.n++;
      let versuche = soll - nah.length > 0 ? Math.min(3, soll - nah.length) : 0;
      if (this.z.n === 1) versuche = soll;                // beim Start auf einen Schlag (R16)
      while (versuche-- > 0) {
        for (let k = 0; k < 20; k++) {
          const q = this.spuren[this.zufall.ganz(this.spuren.length)]; const d = Math.hypot(q.x - sp.x, q.y - sp.y);
          // AUSBAU-B (B9 Straßenrennen, Auftrag 2026-11-29-0754-ausbau-b): auf gesperrten Richtungen (Strecke eines Rennens, V.gesperrt) entsteht kein neuer Wagen
          if (this.V.gesperrt && this.V.gesperrt.has(q.s.r)) continue;
          if (d < this.R_ERZ[0] || d > this.R_ERZ[1] || q.s.L.l < 40) continue;
          const ausparken = this.zufall.zahl() < 0.3;                        // rund ein Drittel parkt aus (Fahrten haben Anfang und Ende, Regel 26)
          let pos = this.zufall.zwischen(4, q.s.L.l - 30), park = null;      // nicht in der Schlange vor der Kreuzung erzeugen (Vice City)
          if (ausparken) { const kand = (this.V.park.get(q.s.r) || []).filter(x => this.V.belegt.get(x.id) === 'fest' && x.s < q.s.L.l - 30); if (!kand.length) continue; park = kand[this.zufall.ganz(kand.length)]; pos = park.s; }
          const p = lage(q.s.L, pos);
          if (Math.hypot(p.x - sp.x, p.y - sp.y) < this.R_ERZ[0]) continue;
          // AUSBAU-B Anfang (B1a Fassung 2): erst die Klasse würfeln, dann die Sicht für genau diesen Wagen fragen (Wahl W3 Fassung 2; Fassung 1 fragte für 7,5 m, vorher nur die Nase)
          let kl_ = this.klasse(welt.uhr, p.x, p.y); const klS = this.V.N.richtungen[q.s.r].kl;
          // Laster nur auf Haupt- und Sammelstraßen
          if (kl_ === 'gross' && (klS === 'wohn' || klS === 'gasse' || park)) kl_ = 'arbeiter';
          // AUSBAU-B (B2): mit Wagentypen nach der Klasse das Modell – erst der feste Anteil „besonders“, dann nach Häufigkeit, Zone, Tageszeit; lange Modelle (über 6 m) nur auf
          // großen Straßen, wer ausparkt, höchstens PARK_MAX lang. Eigener Strang „typ“: ohne Wagentypen bleiben alle Würfe der Blase wie vorher
          let m_ = null; const T_ = this.o.typen;
          if (T_) { const zt = this.zufallTyp || (this.zufallTyp = this.zufall.strang('typ'));
            if (zt.zahl() < T_.besonders) kl_ = 'besonders';
            m_ = T_.waehle(kl_, p.x, p.y, welt.uhr, zt, { max_l: park ? PARK_MAX : LANG_KL.includes(klS) ? Infinity : 6 }); if (m_) kl_ = m_.klasse; }
          const L_ = m_ ? m_.laenge : LAENGE[kl_];
          // B2 (Befund 10): das Heck liegt auf der Spur, nicht gerade nach hinten im Knoten davor (vorher ab 4 m – ein 12-m-Wagen ragte 8 m in die Kreuzung)
          if (pos < L_) continue;
          // der ganze Wagen muss außer Sicht entstehen; parkt er aus, auch der geparkte Wagen am Bordstein, der dabei verschwindet
          if (this.V.imBlickBei(q.s.id, pos, L_, sicht)) continue;
          if (park && this.V.imBlickKasten(park.x, park.y, park.a, PARK_L, PARK_B, sicht)) continue;
          // AUSBAU-B Ende
          // AUSBAU-B (B2): Platz für die Länge des Modells; Länge, Modell, Höchsttempo, Fahrstil in den Wagen
          if (!this.V.platzFrei(q.s.id, pos, park ? 0 : q.s.v0 * 0.7, L_)) continue;
          const a = this.V.neu(q.s.id, pos, Object.assign({ v: park ? 0 : q.s.v0 * 0.7, klasse: kl_ }, m_ ? T_.optionen(m_) : {}));
          // Ziel 450 m bis 2 km entfernt (Regel 26); ohne Weg: wieder weg
          let ok = false; for (let t = 0; t < 8 && !ok; t++) { const z = this.spuren[this.zufall.ganz(this.spuren.length)]; const dz = Math.hypot(z.x - p.x, z.y - p.y); const klZ = this.V.N.richtungen[z.s.r].kl;
            if (a.l > 6 && (klZ === 'wohn' || klZ === 'gasse')) continue; if (dz > 450 && dz < 2000) ok = this.V.fahrt(a, z.s.r); }
          if (!ok) { this.V.entferne(a); continue; }
          // AUSBAU-B Anfang (B1a Fassung 2): der geparkte Wagen verschwindet erst, wenn wirklich einer ausparkt (vorher schon vor der Wegsuche – ohne Weg war er weg und keiner fuhr los).
          // Der Zähler misst am fertigen Wagen (koerper) – eine andere Rechnung als die Frage oben (kastenBei); vorher feste 90 m, die bei 110 m Mindestabstand nie anschlagen konnten (F56)
          if (park) this.V.belegt.delete(park.id);
          this.z.erzeugt++; if (this.V.imBlick(a, sicht)) { this.z.im_bild_erzeugt++; this.V.z.im_bild_erzeugt++; } break;
          // AUSBAU-B Ende
        }
      }
    }
    // Wagenklasse nach den Leuten der Gegend im Zeitfenster (San Andreas popcycle, verkehr.md „Welche Klassen fahren“); Taxi, Zweirad, groß als feste Anteile (GTA 3)
    klasse(uhr, x, y) {
      const g = this.beleg && this.beleg.gegenden[this.gegend(x, y)], z = this.zufall.zahl();
      if (z < 0.08) return 'taxi'; if (z < 0.12) return 'zweirad'; if (z < 0.15) return 'gross';
      if (!g) return 'normal';
      const r = (uhr.werktag ? g.werktag : g.wochenende)[uhr.fenster], gr = this.beleg.gruppen;
      const zu = { 'Arbeiter': 'arbeiter', 'Geschäftsleute': 'chef', 'Nachtschwärmer': 'chef', 'Landleute': 'arbeiter', 'Strandleute': 'normal', 'Parkleute': 'normal', 'Wohlhabende': 'gehoben', 'Normale': 'normal', 'Arme': 'arm', 'Prostituierte': 'chef', 'Kriminelle': 'arm' };
      const paare = gr.map((n, i) => [zu[n] || 'normal', r[6 + i] || 0]).filter(p => p[1] > 0);
      return paare.length ? this.zufall.gewichtet(paare) : 'normal';
    }
    pruefe() { return { im_bild_erzeugt: this.z.im_bild_erzeugt, im_bild_entfernt: this.z.im_bild_entfernt }; }
  }
  // AUSBAU-B (B1g): Abstand eines Punkts zu einer Linie (linie(): p, s, l). Fassung 1 verlängerte die Enden gerade – das änderte in keiner Prüfung etwas (Gegenprobe M12) und ist gestrichen
  function abstLinie(L, x, y) { let m = Infinity; for (let i = 1; i < L.p.length; i++) { const a = L.p[i - 1], b = L.p[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); } return m; }
  function abstandStrecke(p, h) { const dx = h.bx - h.x, dy = h.by - h.y, L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p.x - h.x) * dx + (p.y - h.y) * dy) / L2)); return Math.hypot(p.x - h.x - t * dx, p.y - h.y - t * dy); }
  function innen(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

  const V3 = { Verkehr, Blase, GEGEND, linie, lage, IDM, TAKT, LAENGE, LAENGSTE, LANG_KL, STIL, STIL_ANTEIL, NB, GG };   // AUSBAU-B (B1f): NB; AUSBAU-B (B1g): GG
  if (typeof module !== 'undefined' && module.exports) module.exports = V3; else wurzel.K3 = Object.assign(wurzel.K3 || {}, { Verkehr3: V3 });
})(typeof window !== 'undefined' ? window : globalThis);
