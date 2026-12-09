// THE BLOCK – Statistik-Kern: Fortschritt (Ruf, Besitz, Sammelsachen, Taten) für die Seite im Pausenmenü (Strang M, Paket U3c; Auftrag 2026-12-09-1519-u3c;
// Bauzettel docs/plan/bauzettel-statistik-mh.md). Geschrieben nach der Prüfung test/k3-statistik.cjs (Ausgangswert „Kern fehlt“, art/karte3/statistik-ausgangswert.txt).
// Quellen: geplant-nicht-im-plan.md Abschnitt 10 „Statistik und Fortschritt (Ruf, Besitz, Sammelsachen, Taten) als Seite im Pausenmenü, für Langzeitmotivation“;
// mechaniken-plan.md Paket U; mehrspieler.md Regel 1 (Simulation und Darstellung getrennt).
// Der Kern liest nur (keine Buchung, kein Aufruf mit Wirkung), ohne Seite, ohne Rechneruhr, ohne Zufall.
// Taten sind Zähler der Kerne (z); die stehen nicht im Spielstand. Darum reist ein Grundstock (Summe je Tat) in der Seite des Menüs: grundstock() beim Speichern,
// basis_nach_laden() nach dem Laden (gespeichert − Zähler jetzt). Zahlen und Regeln: entschieden nach Vorschlag, 09.–11.12., kippbar (W-U3c-…).
(function (wurzel) {
  'use strict';
  const zahl = v => (typeof v === 'number' && isFinite(v) ? v : 0);
  const z = (T, k, f) => (T[k] && T[k].z ? zahl(T[k].z[f]) : 0);
  // W-U3c-2: Taten und ihre Zähler (nur Handlungen der Figur; Bauzettel Annahme 4). t = sachliche Beschriftung (W-U3c-5)
  const TATEN = [
    { id: 'ueberfaelle', t: 'Ladenüberfälle', n: T => z(T, 'Be', 'ueberfaelle') },
    { id: 'beute_pf', t: 'Beute aus Überfällen', geld: true, n: T => z(T, 'Be', 'beute_pf') },
    { id: 'beraubt', t: 'Raubversuche an Passanten',   /* npc2.js zählt beim Ansprechen, vor dem Ausgang (zweiter Prüfer, Befund 2) */ n: T => z(T, 'N2', 'beraubt') },
    { id: 'autos', t: 'Autos geklaut', n: T => z(T, 'AK', 'geklaut') },
    { id: 'niedergeschlagen', t: 'Leute niedergestreckt', n: T => z(T, 'K', 'umgehauen') + z(T, 'K', 'schwer') },
    { id: 'getoetet', t: 'Leute getötet',   /* Schuss, Molli, Granate – wurf.js führt sie als Art schuss (Befund 1) */ n: T => z(T, 'K', 'tot') },
    { id: 'schuesse', t: 'Schüsse', n: T => z(T, 'Sw', 'schuesse') },
    { id: 'treffer', t: 'Treffer mit Schusswaffen', n: T => z(T, 'Sw', 'treffer') },
    { id: 'festnahmen', t: 'Festnahmen', n: T => z(T, 'Q', 'festnahmen') },
    { id: 'krankenhaus', t: 'Im Krankenhaus aufgewacht', n: T => z(T, 'L', 'tode') },
    { id: 'telefon', t: 'Telefon-Aufträge geschafft', n: T => z(T, 'Tf', 'erfolg') },
    { id: 'kurier', t: 'Kurierrunden geschafft', n: T => z(T, 'Ku', 'fertig') },
    { id: 'rennen', t: 'Rennen gewonnen', n: T => z(T, 'RN', 'gewonnen') },
    { id: 'schichten', t: 'Schichten gearbeitet', n: T => z(T, 'Ar', 'schichten') },
    { id: 'lieder', t: 'Lieder gespielt', n: T => z(T, 'Kk', 'lieder') },
    { id: 'ware', t: 'Ware verkauft (Stück)', n: T => z(T, 'Wa', 'stueck') },
    { id: 'gewuehlt', t: 'Tonnen durchwühlt', n: T => z(T, 'Fd', 'gewuehlt') },
    { id: 'ruf_verloren', t: 'Ruf durch Festnahmen verloren', n: T => (T.Au && T.Au.zf ? zahl(T.Au.zf.ruf_verloren) : 0) },
  ];
  const IDS = new Set(TATEN.map(x => x.id));
  const gut = v => (Number.isInteger(v) && v >= 0 ? v : 0);
  const hat = (b, id) => b && typeof b === 'object' && !Array.isArray(b) && Object.prototype.hasOwnProperty.call(b, id);
  // Basis (im Spiel gehalten) darf negativ sein: beim Laden können Zähler schon > 0 sein; gespeicherte Werte nur ganze Zahlen ≥ 0
  const basis_von = (b, id) => (hat(b, id) && Number.isInteger(b[id]) ? b[id] : 0);
  const gespeichert_von = (g, id) => (hat(g, id) ? gut(g[id]) : 0);

  function ruf(T) {
    const Au = T.Au; if (!Au) return null;
    return { ruf: zahl(Au.ruf), naechstes: Au.naechstes ? Au.naechstes() : null, geschafft: Au.geschafft_ ? [...Au.geschafft_.entries()].map(([ding, n]) => ({ ding, n })) : [], arten: Au.arten ? Au.arten.size : 0 };
  }
  function besitz(T) {
    const B = { bar_pf: 0, konto_pf: 0, versteck_pf: 0, fach_pf: 0, schwarz_pf: 0, wohnungen: 0, haeuser: 0, betriebe: 0, labore: 0, autos: 0 };
    if (T.G && T.G.toepfe) for (const t of T.G.toepfe()) {
      if (t.besitzer !== 'spieler') continue;                        // Banken, Kassen, Haushalte gehören anderen (Annahme 2)
      const v = zahl(t.s) + zahl(t.w); B.schwarz_pf += zahl(t.w);
      if (t.art === 'bar') B.bar_pf += v; else if (t.art === 'konto') B.konto_pf += v; else if (t.art === 'versteck') B.versteck_pf += v;
      else B.fach_pf += v;                                           // Fächer der Betriebe (fach, waschfach) und jeder weitere eigene Topf (Befund 4)
    }
    if (T.Im) { for (const w of T.Im.wohnungen.values()) if (w.eigen) B.wohnungen++; if (T.Im.haeuser) for (const h of T.Im.haeuser.values()) if (h.eigen) B.haeuser++; }
    if (T.Be && T.Be.eigene) B.betriebe = T.Be.eigene.length;
    if (T.La && T.La.labore) B.labore = T.La.labore.size;
    if (T.AH && T.AH.besitz) B.autos = T.AH.besitz.length;
    return B;
  }
  function sammlung(T) { const Fd = T.Fd; return { tontraeger: Fd && Fd.sammlung ? Fd.sammlung.size : 0, von: Fd && Fd.R ? zahl(Fd.R.ton_nr) : 0 }; }
  function taten(T, basis) { return TATEN.map(x => ({ id: x.id, t: x.t, geld: !!x.geld, n: Math.max(0, basis_von(basis, x.id) + gut(x.n(T))) })); }
  function lies(T, basis) {
    return { ruf: ruf(T), besitz: besitz(T), sammlung: sammlung(T), taten: taten(T, basis), tage: T.W && T.W.uhr ? Math.floor(zahl(T.W.uhr.t) / 86400) + 1 : 1 };
  }
  // zum Speichern: Summe je Tat (Basis + Zähler)
  function grundstock(T, basis) { const g = {}; for (const x of TATEN) g[x.id] = Math.max(0, basis_von(basis, x.id) + gut(x.n(T))); return g; }
  // nach dem Laden: so viel Basis, dass Basis + Zähler jetzt = gespeichert (W-U3c-4: alte oder kaputte Seite → 0)
  function basis_nach_laden(T, gespeichert) {
    const b = {}; for (const x of TATEN) b[x.id] = gespeichert_von(gespeichert, x.id) - gut(x.n(T));
    return b;
  }

  const Statistik3 = { TATEN: TATEN.map(x => ({ id: x.id, t: x.t, geld: !!x.geld })), lies, grundstock, basis_nach_laden, IDS: [...IDS] };
  if (typeof module !== 'undefined' && module.exports) module.exports = Statistik3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Statistik3 = Statistik3; }
})(typeof window !== 'undefined' ? window : globalThis);
