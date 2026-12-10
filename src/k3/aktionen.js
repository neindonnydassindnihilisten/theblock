// THE BLOCK – Aktionsschicht aus dem Gamedesign (Strang M, Paket M1a; Auftrag 2026-12-09-0218-m1; Bauzettel docs/plan/bauzettel-aktionen-mh.md).
// Kennt jede Handlung, die die Entscheidungen des Projektinhabers vorsehen (25.11., 27.11. und Nachträge), weiß, WO sie angeboten wird
// (Ort aus den Daten der Spieldatei, Person, Fahrt, überall), und ruft DIREKT den Kern auf, dem die Regel gehört. Keine eigene Regel:
// ob eine Handlung gelingt, sagt der Kern (ok/grund). Kein Geld, keine Seite, keine Knöpfe, kein Zufall. Läuft in Node und im Browser.
// Die Tabelle HANDLUNGEN ist zugleich die Liste docs/plan/aktionen-liste.md (tools/aktionen_liste.cjs). Kein Code aus alt/.
(function (wurzel) {
  'use strict';
  const REGELN = {
    liste_max: 12,           // höchstens so viele Angebote auf einmal (nach Abstand)
    person_extra_m: 0        // Personen: Radius = Kontaktabstand von Leute II (npc2 R.kontakt_m), nichts dazu
  };

  // ---------- Orte aus den Daten (eine Wahrheit: dieselben Felder, die die Kerne lesen) ----------
  // Ein Ort: { id, art, pk: [[x, y], …] (Mitte und, wenn vorhanden, Tür), daten }
  const pkt = (x, y, t) => (t && isFinite(t[0]) ? [[x, y], [t[0], t[1]]] : [[x, y]]);
  function orte_aus(T, D) {
    const O = {};
    const add = (art, o) => { (O[art] = O[art] || []).push(Object.assign({ art }, o)); };
    // Läden: Mitte und Tür (die Kerne messen den kleineren Abstand, z. B. betriebe.js _nah, arbeit.js _abstand)
    const tuerB = new Map(); if (T.Ar && T.Ar.tuer) for (const [k, v] of T.Ar.tuer) tuerB.set(k, v);
    for (const l of (D.k3w && D.k3w.laeden) || []) add('laden', { id: l.id, laden: l.art, pk: pkt(l.x, l.y, l.tuer || tuerB.get(l.id)), daten: l });
    for (const t of (D.k3p && D.k3p.telefone) || []) add('telefon', { id: t[0], pk: [[t[1], t[2]]] });
    for (const a of (D.k3g && D.k3g.automaten) || []) add('automat', { id: a.id, pk: [[a.x, a.y]], daten: a });
    for (const v of (D.k3g && D.k3g.verstecke) || []) add('versteck', { id: v.id, pk: [[v.x, v.y]] });
    for (const u of (D.k3p2 && D.k3p2.uniform) || []) add('wache', { id: u.id, pk: [[u.x, u.y]] });
    // Kleidungsläden und Werkstätten an dem Punkt, mit dem Polizei II und Schaden messen (k3p2), Händler und Tuner wie der Autohändler (k3ah) – nicht Mitte/Tür des Ladens
    for (const k of (D.k3p2 && D.k3p2.klamotten) || []) add('klamotten', { id: k.id, pk: [[k.x, k.y]] });
    for (const k of (D.k3p2 && D.k3p2.werkstaetten) || []) add('werkstatt', { id: k.id, pk: [[k.x, k.y]] });
    for (const k of (D.k3ah && D.k3ah.haendler) || []) add('haendler', { id: k.id, pk: [[k.x, k.y]] });
    for (const k of (D.k3ah && D.k3ah.tuner) || []) add('tuner', { id: k.id, pk: [[k.x, k.y]] });
    for (const w of (D.k3im && D.k3im.wohnungen) || []) add('wohnung', { id: w.id, pk: [[w.x, w.y]], daten: w });
    for (const h of (D.k3im && D.k3im.haeuser) || []) add('mietshaus', { id: h.id, pk: [[h.x, h.y]], daten: h });
    for (const t of (D.k3rn && D.k3rn.treffs) || []) add('treff', { id: t.id, pk: [[t.x, t.y]] });
    const halte = (K, art) => { if (K && K.halte) for (const h of K.halte.values()) if (h && isFinite(h.sx)) add(art, { id: h.id, pk: [[h.sx, h.sy]], daten: { automat: !!h.automat } }); };
    halte(T.O, 'halt_bus'); halte(T.S, 'halt_tram');
    // Hehler: Mitte und Tür wie ware.js _abstand
    if (T.Wa) for (const h of T.Wa.hehler()) { const L = T.Wa.w && T.Wa.w.laeden.get(h.id); add('hehler', { id: h.id, pk: L ? pkt(L.x, L.y, T.Wa.tuer && T.Wa.tuer.get(h.id)) : [[h.x, h.y]] }); }
    if (T.Fd) for (const d of T.Fd.dinge()) add('fund', { id: d.id, pk: [[d.x, d.y]], daten: { art: d.art } });
    if (T.Fm) for (const s of T.Fm.staende()) add('stand', { id: s.id, pk: [[s.x, s.y]] });
    if (T.Fm && T.Fm.eigen_platz) add('flohplatz', { id: T.Fm.eigen_platz.id, pk: [[T.Fm.eigen_platz.x, T.Fm.eigen_platz.y]] });
    // M1b: Orte der Kerne der Spur C – an dem Punkt, an dem der Kern misst (Leben: Krankenhaus, Apotheken, Imbisse; Schuss: Händler; Wurf und Inventar: Läden mit Sortiment)
    const lb = D.k3lb || {};
    if (lb.krankenhaus && isFinite(lb.krankenhaus.x)) add('krankenhaus', { id: lb.krankenhaus.id, pk: [[lb.krankenhaus.x, lb.krankenhaus.y]], daten: lb.krankenhaus });
    for (const a of lb.apotheken || []) add('apotheke', { id: a.id, pk: [[a.x, a.y]], daten: a });
    for (const a of lb.essen || []) add('imbiss', { id: a.id, pk: [[a.x, a.y]], daten: a });
    for (const h of (D.k3sw && D.k3sw.haendler) || []) add('waffenhaendler', { id: h.id, pk: [[h.x, h.y]], daten: h });
    for (const h of (D.k3wf && D.k3wf.laeden) || []) add('wurfladen', { id: h.id, pk: [[h.x, h.y]], daten: h });
    for (const h of (D.k3iv && D.k3iv.laeden) || []) add('ausruester', { id: h.id, pk: [[h.x, h.y]], daten: h });
    return O;
  }

  // ---------- Die Handlungen ----------
  // id, gruppe, text (sachlich, keine Namen), quelle (Entscheidung), wo (Ortsart | person | ueberall | fahrt_taxi | fahrt_bus | fahrt_tram | drin | gewahrsam),
  // filter(ort, T) (nur passende Orte), r(T) (Radius aus dem Kern), kern, aufruf (Text für die Liste), ev (Ereignisse, die der Kern meldet),
  // folge (sichtbare Folge), tue(T, ziel, arg); oder luecke (fehlt dem Kern) mit paket.
  const H = [];
  // MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): Essen, Kleidung, Verband kaufen gehen über den einen Kauf (waren.js) – Ware des Ladens, Preis der Wirtschaft, Wirkung der Tabelle
  const waren3 = () => (wurzel.K3 && wurzel.K3.Waren3) || (typeof require === 'function' ? require('./waren.js') : null);
  const h = (id, gruppe, text, quelle, o) => H.push(Object.assign({ id, gruppe, text, quelle, paket: 'M1a', ev: [] }, o));
  const art_in = liste => (o => liste.includes(o.laden));
  // Radius aus den Regeln des Kerns; fehlt er, wird nichts angeboten (keine zweite Zahl neben dem Kern)
  const R = (k, f) => T => (T[k] && T[k].R && isFinite(T[k].R[f]) ? T[k].R[f] : NaN);

  // Taxi, Bus, Straßenbahn (Entscheidungen 25.11.)
  const Q_TAXI = 'Entsch. 25.11.: Taxi „winken am Straßenrand, Taxistand, Anruf aus der Telefonzelle“; „echt mitfahren, mit Vorspulen“';
  h('taxi_winken', 'Taxi, Bus, Bahn', 'Taxi heranwinken', Q_TAXI, { wo: 'ueberall', kern: 'taxi.js', aufruf: 'TX.winken()', ev: ['taxi_kommt'], folge: 'freies Taxi fährt an den nächsten Bordsteinplatz', tue: T => T.TX.winken() });
  h('taxi_rufen', 'Taxi, Bus, Bahn', 'Taxi rufen (Telefonzelle)', Q_TAXI, { wo: 'telefon', r: R('TX', 'anruf_m'), kern: 'taxi.js', aufruf: 'TX.anrufen()', ev: ['taxi_kommt'], folge: 'Taxi kommt außer Sicht in den Verkehr und fährt her', tue: T => T.TX.anrufen() });
  h('taxi_einsteigen', 'Taxi, Bus, Bahn', 'Ins Taxi steigen', Q_TAXI, { wo: 'taxi', r: R('TX', 'ein_m'), kern: 'taxi.js', aufruf: 'TX.einsteigen()', ev: ['taxi_einsteigen'], folge: 'Figur sitzt im Taxi, Ziel wählen', tue: T => T.TX.einsteigen() });
  h('taxi_ziel', 'Taxi, Bus, Bahn', 'Fahrziel nennen', Q_TAXI, { wo: 'fahrt_taxi', kern: 'taxi.js', aufruf: 'TX.fahre(ziel)', ev: ['taxi_fahrt_beginn'], folge: 'Taxi fährt los, Taxameter läuft', tue: (T, z, a) => T.TX.fahre(a) });
  h('taxi_vorspulen', 'Taxi, Bus, Bahn', 'Fahrt vorspulen', Q_TAXI, { wo: 'fahrt_taxi', kern: 'taxi.js', aufruf: 'TX.vorspulen()', ev: ['taxi_fahrt_ende'], folge: 'Uhr springt, Figur steht am Ziel, Fahrpreis bezahlt', tue: T => T.TX.vorspulen() });
  h('taxi_aussteigen', 'Taxi, Bus, Bahn', 'Aus dem Taxi steigen', Q_TAXI, { wo: 'fahrt_taxi', kern: 'taxi.js', aufruf: 'TX.aussteigen()', ev: [], folge: 'Figur steht neben dem Taxi, Zähler bezahlt', tue: T => T.TX.aussteigen() });
  const Q_BUS = 'Entsch. 25.11.: „Schwarzfahren möglich; Schein am Automaten oder beim Fahrer; Kontrolleure, 60 DM“; „echt mitfahren, mit Vorspulen“';
  for (const [k, K, M, art, t] of [['bus', 'O', 'MB', 'halt_bus', 'Bus'], ['tram', 'S', 'MT', 'halt_tram', 'Straßenbahn']]) {
    h(k + '_schein', 'Taxi, Bus, Bahn', 'Fahrschein am Automaten kaufen (' + t + ')', Q_BUS, { wo: art, filter: o => o.daten && o.daten.automat, r: R(K, 'automat_m'), kern: k === 'bus' ? 'oepnv.js' : 'strassenbahn.js', aufruf: K + '.kaufe_schein()', ev: [], folge: 'Schein im Portemonnaie, Bargeld weniger', tue: T => T[K].kaufe_schein() });
    h(k + '_einsteigen', 'Taxi, Bus, Bahn', 'In den ' + t + ' steigen (mit Schein oder beim Fahrer kaufen)', Q_BUS, { wo: art, r: R(M, 'ein_m'), kern: 'mitfahren.js', aufruf: M + ".einsteigen('schein')", ev: ['fahrt_beginn'], folge: 'Figur fährt mit, Schein entwertet oder beim Fahrer bezahlt', tue: T => T[M].einsteigen('schein') });
    h(k + '_schwarz', 'Taxi, Bus, Bahn', 'Schwarz in den ' + t + ' steigen', Q_BUS, { wo: art, r: R(M, 'ein_m'), kern: 'mitfahren.js', aufruf: M + ".einsteigen('schwarz')", ev: ['fahrt_beginn'], folge: 'Figur fährt ohne Schein mit; Kontrolleure können kommen (60 DM)', tue: T => T[M].einsteigen('schwarz') });
    h(k + '_vorspulen', 'Taxi, Bus, Bahn', 'Fahrt im ' + t + ' vorspulen', Q_BUS, { wo: 'fahrt_' + k, kern: 'mitfahren.js', aufruf: M + '.vorspulen(halt)', ev: ['fahrt_ende'], folge: 'Uhr springt bis zum Halt, Figur steigt dort aus', tue: (T, z, a) => T[M].vorspulen(a) });
    h(k + '_aussteigen', 'Taxi, Bus, Bahn', 'Aus dem ' + t + ' steigen', Q_BUS, { wo: 'fahrt_' + k, kern: 'mitfahren.js', aufruf: M + '.aussteigen()', ev: ['fahrt_ende'], folge: 'Figur steht am Halt neben dem Schild', tue: T => T[M].aussteigen() });
  }

  // Polizei und Fahndung (Entscheidungen 25.11.)
  const Q_POL = 'Entsch. 25.11.: Loswerden „Beschreibung ändern (Kleidung, Auto); Lackierer; Untertauchen; Uniformen … stehlen“; Festnahme „Kaution oder bis morgen sitzen“';
  h('kleidung_kaufen', 'Polizei', 'Neue Kleidung kaufen', Q_POL, { wo: 'klamotten', r: R('Q', 'laden_m'), kern: 'polizei2.js', aufruf: 'Wi.spieler_kauft über Waren3.aktion(T, laden, \'kleidung\', ware)', ev: ['kleidung_neu'], folge: 'Figur trägt andere Kleidung; Beschreibung passt nicht mehr; Preis des Stücks (Ü3)', tue: (T, z, a) => waren3().aktion(T, z, 'kleidung', a) });
  h('untertauchen', 'Polizei', 'Im Unterschlupf untertauchen', Q_POL, { wo: 'unterschlupf', r: R('Q', 'unterschlupf_m'), kern: 'polizei2.js', aufruf: 'Q.rein()', ev: [], folge: 'Figur ist drinnen; Fahndung läuft ohne Sichtung aus', luecke_ev: 'kein Ereignis (M2)', tue: T => T.Q.rein() });
  h('auftauchen', 'Polizei', 'Unterschlupf verlassen', Q_POL, { wo: 'drin', kern: 'polizei2.js', aufruf: 'Q.raus()', ev: [], folge: 'Figur steht vor der Tür', tue: T => T.Q.raus() });
  h('umziehen', 'Polizei', 'Im Unterschlupf umziehen', Q_POL, { wo: 'drin', kern: 'polizei2.js', aufruf: 'Q.umziehen()', ev: [], folge: 'andere Kleidung ohne Kauf', tue: T => T.Q.umziehen() });
  h('lackieren', 'Polizei', 'Wagen umlackieren lassen', Q_POL, { wo: 'werkstatt', von: T => T.W.spieler, r: R('Q', 'werkstatt_m'), kern: 'polizei2.js', aufruf: 'Q.lackieren()', ev: [], ev_spaeter: ['lackiert'], folge: 'Wagen 30 Spielminuten in der Werkstatt, danach andere Farbe', tue: T => T.Q.lackieren() });
  h('uniform', 'Polizei', 'Uniform nehmen', Q_POL, { tat: true, wo: 'wache', r: R('Q', 'laden_m'), kern: 'polizei2.js', aufruf: 'Q.uniform()', ev: [], folge: 'Figur in Uniform; Polizei erkennt sie nicht als Gesuchte', tue: T => T.Q.uniform() });
  h('kaution', 'Polizei', 'Kaution zahlen', Q_POL, { wo: 'gewahrsam', kern: 'polizei2.js', aufruf: 'Q.kaution()', ev: ['freigelassen'], folge: 'Figur frei vor der Wache, Bargeld weniger', tue: T => T.Q.kaution() });
  h('sitzen', 'Polizei', 'Bis morgen sitzen', Q_POL, { typ: 'automatisch', wo: 'gewahrsam', kern: 'polizei2.js', aufruf: 'Q.frei(\'gesessen\') im Schritt', ev: ['freigelassen'], folge: 'frei um 8 Uhr; keine Handlung nötig (Warten)' });

  // Geld (Entscheidungen 25.11.)
  const Q_GELD = 'Entsch. 25.11.: „Bargeld (kann verloren gehen), Sparkassenkonto mit Geldautomat, Verstecke“; „Schwarzgeld und sauberes Geld getrennt, mit Waschen über eigene Betriebe“';
  h('abheben', 'Geld', 'Geld abheben', Q_GELD, { wo: 'automat', r: R('G', 'nah'), kern: 'geld.js', aufruf: 'G.abheben(automat, pf)', ev: [], folge: 'Bargeld mehr, Konto weniger (Gebühr am fremden Automaten)', tue: (T, z, a) => T.G.abheben(z, a) });
  h('einzahlen', 'Geld', 'Geld einzahlen (Schalter)', Q_GELD, { wo: 'automat', filter: o => o.daten && o.daten.schalter, r: R('G', 'nah'), kern: 'geld.js', aufruf: 'G.einzahlen(automat, pf)', ev: [], ev_spaeter: ['geld_einzahlung_ausweis'], folge: 'Konto mehr; ab 20 000 DM Ausweis (Ereignis)', tue: (T, z, a) => T.G.einzahlen(z, a) });
  h('ins_versteck', 'Geld', 'Geld ins Versteck legen', Q_GELD, { wo: 'versteck', r: R('G', 'nah'), kern: 'geld.js', aufruf: 'G.ins_versteck(versteck, pf)', ev: [], folge: 'Bargeld weniger, Versteck voller (bleibt bei Tod und Raub)', tue: (T, z, a) => T.G.ins_versteck(z, a) });
  h('aus_versteck', 'Geld', 'Geld aus dem Versteck nehmen', Q_GELD, { wo: 'versteck', r: R('G', 'nah'), kern: 'geld.js', aufruf: 'G.aus_versteck(versteck, pf)', ev: [], folge: 'Bargeld mehr', tue: (T, z, a) => T.G.aus_versteck(z, a) });
  h('portemonnaie', 'Geld', 'Ins Portemonnaie sehen', Q_GELD, { typ: 'anzeige', wo: 'ueberall', kern: 'geld.js', aufruf: "G.stand('sp:bar')", folge: 'Anzeige des Bargelds', paket: 'U2', luecke: 'Anzeige gehört zur Oberfläche (U2), keine Handlung am Kern' });

  // Wirtschaft (Entscheidungen 25.11.; Überfälle 29.11.)
  const Q_WI = 'Entsch. 25.11.: Einfluss des Spielers „Überfälle schaden, Schutzgeld, eigene Betriebe, Lieferungen“; 29.11. „Überfälle schwerer“';
  // wo der Betriebe-Kern es überhaupt zulässt (Handel, Einzelhändler – keine Kette): dieselben festen Merkmale wie betriebe.js, keine Uhr, kein Abstand
  const offenerLaden = (o, T) => { const s = T.Be && T.Be.S && T.Be.S.get(o.id); return !!(s && s.handel && T.Be.einzel(s.L)); };
  const eigenerLaden = (o, T) => { const s = T.Be && T.Be.S && T.Be.S.get(o.id); return !!(s && s.eigen); };
  const schutzLaden = (o, T) => { const s = T.Be && T.Be.S && T.Be.S.get(o.id); return !!(s && s.schutz); };
  h('ueberfall', 'Wirtschaft', 'Laden überfallen', Q_WI, { wo: 'laden', filter: offenerLaden, r: R('Be', 'nah_m'), kern: 'betriebe.js', aufruf: 'Be.ueberfall(laden)', ev: ['ueberfall_laden'], folge: 'nach dem Hierbleiben Beute aus der Kasse (schwarz), Zeugen, Viertel vorsichtig', tue: (T, z) => T.Be.ueberfall(z) });
  h('schutzgeld_fordern', 'Wirtschaft', 'Schutzgeld fordern', Q_WI, { wo: 'laden', filter: offenerLaden, r: R('Be', 'nah_m'), kern: 'betriebe.js', aufruf: 'Be.schutzgeld_fordern(laden)', ev: ['schutzgeld_gefordert'], folge: 'Laden zahlt ab jetzt jede Woche', tue: (T, z) => T.Be.schutzgeld_fordern(z) });
  h('schutzgeld_abholen', 'Wirtschaft', 'Schutzgeld abholen', Q_WI, { wo: 'laden', filter: schutzLaden, r: R('Be', 'nah_m'), kern: 'betriebe.js', aufruf: 'Be.schutzgeld_abholen(laden)', ev: ['schutzgeld_abgeholt'], folge: 'Bargeld (schwarz) mehr', tue: (T, z) => T.Be.schutzgeld_abholen(z) });
  h('betrieb_kaufen', 'Wirtschaft', 'Betrieb kaufen', Q_WI, { wo: 'laden', filter: offenerLaden, r: R('Be', 'nah_m'), kern: 'betriebe.js', aufruf: 'Be.kaufen(laden)', ev: ['betrieb_gekauft'], folge: 'Betrieb gehört der Figur, Einnahmen sammeln sich', tue: (T, z) => T.Be.kaufen(z) });
  h('einnahmen_abholen', 'Wirtschaft', 'Einnahmen abholen', Q_WI, { wo: 'laden', filter: eigenerLaden, r: R('Be', 'nah_m'), kern: 'betriebe.js', aufruf: 'Be.abholen(laden)', ev: [], folge: 'Bargeld (sauber) mehr', tue: (T, z) => T.Be.abholen(z) });
  h('waschen', 'Wirtschaft', 'Schwarzgeld zum Waschen einlegen', Q_WI, { tat: true, wo: 'laden', filter: eigenerLaden, r: R('Be', 'nah_m'), kern: 'betriebe.js', aufruf: 'Be.einlegen(laden, pf)', ev: [], folge: 'Schwarzgeld weniger; kommt über die Kasse sauber zurück (Obergrenze)', tue: (T, z, a) => T.Be.einlegen(z, a) });
  h('lieferung', 'Wirtschaft', 'Ware liefern (Lieferfahrer)', Q_WI, { wo: 'laden', kern: '–', paket: 'R1', luecke: 'Lieferfahrer (A7c) nie gebaut; der Lieferwagen-Kern fährt nur selbst' });

  // Leute (Entscheidungen 25.11.)
  const Q_LEUTE = 'Entsch. 25.11.: Umgang „Ansprechen (Sätze als Platzhalter), Bedrohen und Bestechen“; Polizei „wer ihn aufhält oder einschüchtert, verhindert die Meldung“';
  h('ansprechen', 'Leute', 'Ansprechen', Q_LEUTE, { wo: 'person', kern: 'npc2.js', aufruf: 'N2.ansprechen(person)', ev: [], folge: 'Antwort [freundlich]/[knapp]/[abweisend], Person bleibt stehen, merkt sich die Figur', tue: (T, z) => T.N2.ansprechen(z) });
  h('bedrohen', 'Leute', 'Bedrohen (auch Zeugen einschüchtern)', Q_LEUTE, { wo: 'person', kern: 'npc2.js', aufruf: 'N2.bedrohen(person)', ev: ['bedrohung'], folge: 'Person gibt nach (schweigt 7 Tage), flieht, wehrt sich oder geht melden', tue: (T, z) => T.N2.bedrohen(z) });
  h('berauben', 'Leute', 'Geld abnehmen', Q_LEUTE, { wo: 'person', kern: 'npc2.js', aufruf: 'N2.berauben(person)', ev: ['raub_passant'], folge: 'Beute aus dem Haushalt (schwarz), wenn die Person nachgibt', tue: (T, z) => T.N2.berauben(z) });
  h('bestechen', 'Leute', 'Bestechen', Q_LEUTE, { tat: true, wo: 'person', kern: 'npc2.js', aufruf: 'N2.bestechen(person, dm)', ev: [], folge: 'Person nimmt (schweigt 14 Tage) oder lehnt ab', tue: (T, z, a) => T.N2.bestechen(z, a) });
  h('aufhalten', 'Leute', 'Melder aufhalten (dabeistehen)', Q_LEUTE, { typ: 'automatisch', wo: 'person', kern: 'polizei.js', aufruf: 'im Schritt: Spieler bis 3 m am Melder, 15 Spielminuten → gibt auf (Wahl Lauf 7)', folge: 'keine eigene Taste: wirkt durch Stehenbleiben' });
  h('beziehungen', 'Leute', 'Leute reagieren aufeinander, Freunde', Q_LEUTE, { typ: 'automatisch', wo: 'person', kern: 'npc2.js', aufruf: 'im Schritt (Freunde, Gerücht)', folge: 'keine Handlung des Spielers' });

  // Jobs (Ausbau-Fragerunde 27.11.)
  const Q_JOB = 'Ausbau 27.11. Design Jobs: „Fahrjobs (selbst Taxi fahren, Kurier), Anstellung bei Läden und Betrieben, Kleinkram von der Straße, Lieferfahrer … Straßenbahnfahrer, Busfahrer“';
  h('stelle_annehmen', 'Jobs', 'Stelle annehmen', Q_JOB, { wo: 'laden', r: R('Ar', 'nah_m'), kern: 'arbeit.js', aufruf: 'Ar.annehmen(laden)', ev: [], folge: 'Figur hat eine Stelle mit Stundenlohn', tue: (T, z) => T.Ar.annehmen(z) });
  h('schicht_beginnen', 'Jobs', 'Schicht beginnen', Q_JOB, { wo: 'laden', filter: (o, T) => !!(T.Ar && T.Ar.stelle && T.Ar.stelle.id === o.id), r: R('Ar', 'nah_m'), kern: 'arbeit.js', aufruf: 'Ar.beginnen()', ev: ['job_schicht'], folge: 'Schicht läuft, Lohn am Ende', tue: T => T.Ar.beginnen() });
  h('schicht_beenden', 'Jobs', 'Schicht beenden', Q_JOB, { wo: 'ueberall', kern: 'arbeit.js', aufruf: 'Ar.beenden()', ev: ['arbeit_schicht_ende'], folge: 'Lohn bar (sauber)', tue: T => T.Ar.beenden() });
  h('kuendigen', 'Jobs', 'Kündigen', Q_JOB, { wo: 'ueberall', kern: 'arbeit.js', aufruf: 'Ar.kuendigen()', ev: [], folge: 'keine Stelle mehr', tue: T => T.Ar.kuendigen() });
  h('kurier_annehmen', 'Jobs', 'Kurier-Runde annehmen', Q_JOB, { wo: 'laden', filter: (o, T) => o.laden === (T.Ku && T.Ku.R ? T.Ku.R.art : 'kiosk'), r: R('Ku', 'nah_m'), kern: 'kurier.js', aufruf: 'Ku.annehmen(kiosk)', ev: [], ev_spaeter: ['job_kurier'], folge: 'Päckchen an Haustüren bringen', tue: (T, z) => T.Ku.annehmen(z) });
  h('kurier_aufgeben', 'Jobs', 'Kurier-Runde aufgeben', Q_JOB, { wo: 'ueberall', kern: 'kurier.js', aufruf: 'Ku.aufgeben()', ev: [], folge: 'Runde endet', tue: T => T.Ku.aufgeben() });
  h('pfand_abgeben', 'Jobs', 'Pfandflaschen abgeben', 'Ausbau 27.11. Umfang Aktivitäten: „Pfand, Fundsachen, Flohmarkt“; Jobs: „Kleinkram von der Straße“', { wo: 'laden', filter: (o, T) => (T.Kk && T.Kk.R ? T.Kk.R.pfand_arten : []).includes(o.laden), r: R('Kk', 'nah_m'), kern: 'kleinkram.js', aufruf: 'Kk.abgeben(laden)', ev: [], folge: 'Pfand bar', tue: (T, z) => T.Kk.abgeben(z) });
  h('gitarre_kaufen', 'Jobs', 'Gitarre kaufen', Q_JOB, { wo: 'laden', filter: (o, T) => o.laden === (T.Kk && T.Kk.R ? T.Kk.R.gitarre_art : 'troedel'), r: R('Kk', 'nah_m'), kern: 'kleinkram.js', aufruf: 'Kk.kaufe_gitarre(laden)', ev: [], folge: 'Gitarre dabei', tue: (T, z) => T.Kk.kaufe_gitarre(z) });
  h('musik_spielen', 'Jobs', 'Straßenmusik spielen', Q_JOB, { wo: 'ueberall', kern: 'kleinkram.js', aufruf: 'Kk.spiele()', ev: ['job_musik'], folge: 'Leute bleiben stehen, Münzen', tue: T => T.Kk.spiele() });
  h('musik_aufhoeren', 'Jobs', 'Mit der Musik aufhören', Q_JOB, { wo: 'ueberall', kern: 'kleinkram.js', aufruf: 'Kk.hoere_auf()', ev: [], folge: 'Einnahmen bar', tue: T => T.Kk.hoere_auf() });
  h('tagelohn', 'Jobs', 'Als Tagelöhner anheuern', Q_JOB, { wo: 'laden', filter: (o, T) => (T.Kk && T.Kk.R ? T.Kk.R.tagelohn_arten : []).includes(o.laden), r: R('Kk', 'nah_m'), kern: 'kleinkram.js', aufruf: 'Kk.anheuern(betrieb)', ev: ['job_tagelohn'], folge: 'Arbeit bis Feierabend, Lohn bar', tue: (T, z) => T.Kk.anheuern(z) });
  h('tagelohn_aufgeben', 'Jobs', 'Tagelohn abbrechen', Q_JOB, { wo: 'ueberall', kern: 'kleinkram.js', aufruf: 'Kk.aufgeben()', ev: [], folge: 'Tagelohn endet ohne Lohn', tue: T => T.Kk.aufgeben() });
  for (const [id, t] of [['taxi_fahren', 'Selbst Taxi fahren'], ['bus_fahren', 'Bus fahren (Fahrer)'], ['tram_fahren', 'Straßenbahn fahren (Fahrer)']]) h(id, 'Jobs', t, Q_JOB, { wo: 'ort', kern: '–', paket: 'R1', luecke: 'Jobs am Steuer: Taxizentrale und Verkehrsbetrieb fehlen in den Daten (A7b–d, Entscheidung 03.12.)' });
  h('ruf', 'Jobs', 'Ruf steigt durch Taten', 'Ausbau 27.11. Aufstieg: „Ruf als Leiter“', { typ: 'automatisch', wo: 'ueberall', kern: 'aufstieg.js', aufruf: 'im Schritt', folge: 'keine Handlung des Spielers' });

  // Unterwelt (Ausbau 27.11.: Immobilien, Ware und Ticken, Crews, Heists)
  const Q_UW = 'Ausbau 27.11. Umfang Unterwelt: „Immobilien; Ware und Ticken; Crews und Reviere; Heists“; 29.11. „Kauf auch mit Schwarzgeld“';
  h('wohnung_kaufen', 'Unterwelt', 'Wohnung kaufen', Q_UW, { wo: 'wohnung', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.kaufen(wohnung)', ev: [], folge: 'Wohnung gehört der Figur: Unterschlupf und Fach', tue: (T, z) => T.Im.kaufen(z) });
  h('wohnung_verkaufen', 'Unterwelt', 'Wohnung verkaufen', Q_UW, { wo: 'wohnung', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.verkaufen(wohnung)', ev: [], folge: 'Geld zurück', tue: (T, z) => T.Im.verkaufen(z) });
  h('fach_einlegen', 'Unterwelt', 'Geld ins Fach der Wohnung legen', Q_UW, { wo: 'wohnung', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.einlegen(wohnung, pf)', ev: [], folge: 'Bargeld weniger, Fach voller', tue: (T, z, a) => T.Im.einlegen(z, a) });
  h('fach_heraus', 'Unterwelt', 'Geld aus dem Fach nehmen', Q_UW, { wo: 'wohnung', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.herausnehmen(wohnung, pf)', ev: [], folge: 'Bargeld mehr', tue: (T, z, a) => T.Im.herausnehmen(z, a) });
  h('haus_kaufen', 'Unterwelt', 'Mietshaus kaufen', Q_UW, { wo: 'mietshaus', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.kaufe_haus(haus)', ev: [], folge: 'Miete sammelt sich im Mietfach', tue: (T, z) => T.Im.kaufe_haus(z) });
  h('haus_verkaufen', 'Unterwelt', 'Mietshaus verkaufen', Q_UW, { wo: 'mietshaus', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.verkaufe_haus(haus)', ev: [], folge: 'Geld zurück', tue: (T, z) => T.Im.verkaufe_haus(z) });
  h('miete_abholen', 'Unterwelt', 'Miete abholen', Q_UW, { wo: 'mietshaus', r: R('Im', 'nah_m'), kern: 'immobilien.js', aufruf: 'Im.miete_abholen(haus)', ev: [], folge: 'Bargeld (sauber) mehr', tue: (T, z) => T.Im.miete_abholen(z) });
  h('hehler_kaufen', 'Unterwelt', 'Ware beim Hehler kaufen', Q_UW, { tat: true, wo: 'hehler', r: R('Wa', 'nah_m'), kern: 'ware.js', aufruf: 'Wa.kaufe(hehler, sorte, n)', ev: [], folge: 'Ware in der Tasche, Bargeld weniger', tue: (T, z, a) => T.Wa.kaufe(z, a && a.sorte, a && a.n) });
  h('ticken', 'Unterwelt', 'Ware an einen Kunden verkaufen', Q_UW, { wo: 'person', kern: 'ware.js', aufruf: 'Wa.ticke(person, sorte)', ev: ['ticken'], folge: 'Bargeld (schwarz) mehr; Zeugen möglich', tue: (T, z, a) => T.Wa.ticke(z.nr, a) });
  const Q_LAB = 'Ausbau 27.11. Umfang „Ware und Ticken“; Spur A Paket „Ware und Ticken (Hehler, Straßenpreis, Kunden, Labor)“ (ausbau-1127.md Abschnitt 2)';
  h('labor_einrichten', 'Unterwelt', 'Labor in der eigenen Wohnung einrichten', Q_LAB, { tat: true, wo: 'wohnung', r: R('Im', 'nah_m'), kern: 'labor.js', aufruf: 'La.einrichte(wohnung, sorte)', ev: [], folge: 'Wohnung stellt Ware her', tue: (T, z, a) => T.La.einrichte(z, a) });
  h('labor_abholen', 'Unterwelt', 'Ware aus dem Labor holen', Q_LAB, { tat: true, wo: 'wohnung', r: R('Im', 'nah_m'), kern: 'labor.js', aufruf: 'La.abhole(wohnung)', ev: [], folge: 'Ware in der Tasche', tue: (T, z) => T.La.abhole(z) });
  h('crews', 'Unterwelt', 'Crews und Reviere (Respekt, Angriff)', Q_UW, { typ: 'automatisch', wo: 'person', kern: 'crews.js', paket: 'M1b', aufruf: 'im Schritt: hört nahkampf_treffer, schuss_treffer, person_tot, schuesse', folge: 'keine eigene Taste: ein Schlag oder Schuss auf ein Mitglied senkt den Respekt seiner Crew (Schüsse im Revier auch), sie greift an (Prüfung A8)' });
  h('heist', 'Unterwelt', 'Heist', 'Ausbau 29.11., 16:3x: „Heists ruhen“', { wo: 'ort', kern: 'heist.js', paket: 'R2', luecke: 'ruht (Entscheidung 29.11.)' });

  // Aktivitäten (Ausbau 27.11.)
  const Q_AKT = 'Ausbau 27.11. Umfang Aktivitäten: „Telefon-Aufträge; Straßenrennen bei Nacht; Szenen am Straßenrand; Pfand, Fundsachen, Flohmarkt“';
  h('telefon_abnehmen', 'Aktivitäten', 'Klingelndes Telefon abnehmen', Q_AKT, { wo: 'telefon', filter: (o, T) => !!(T.Tf && T.Tf.klingelnde().some(k => k.id === o.id)), r: R('Tf', 'nah_m'), kern: 'telefon.js', aufruf: 'Tf.abnehmen(zelle)', ev: [], folge: 'Angebot eines Auftrags', tue: (T, z) => T.Tf.abnehmen(z) });
  h('auftrag_annehmen', 'Aktivitäten', 'Auftrag annehmen', Q_AKT, { wo: 'telefon', filter: (o, T) => !!(T.Tf && T.Tf.angebot && T.Tf.angebot.zelle === o.id), r: R('Tf', 'nah_m'), kern: 'telefon.js', aufruf: 'Tf.annehmen()', ev: ['auftrag_angenommen'], folge: 'Auftrag läuft (abholen, bringen)', tue: T => T.Tf.annehmen() });
  h('auftrag_aufgeben', 'Aktivitäten', 'Auftrag aufgeben', Q_AKT, { wo: 'ueberall', kern: 'telefon.js', aufruf: 'Tf.aufgeben()', ev: ['auftrag_ende'], folge: 'Auftrag endet ohne Lohn', tue: T => T.Tf.aufgeben() });
  h('rennen_starten', 'Aktivitäten', 'Rennen starten', Q_AKT, { wo: 'treff', von: T => T.RN.wo(), r: R('RN', 'start_m'), kern: 'rennen.js', aufruf: 'RN.starte()', ev: ['rennen_start'], folge: 'Countdown, Gegner, Tore', tue: T => T.RN.starte() });
  h('szenen', 'Aktivitäten', 'In eine Szene am Straßenrand eingreifen', Q_AKT, { typ: 'automatisch', wo: 'person', kern: 'szenen.js', paket: 'M1b', aufruf: 'im Schritt: hört nahkampf_treffer, schuss_treffer', folge: 'keine eigene Taste: Schlagen oder Schießen auf einen Beteiligten beendet die Szene (gestört), beide reagieren wie alle Leute (Prüfung A8)' });
  h('wuehlen', 'Aktivitäten', 'Tonne oder Container durchwühlen', Q_AKT, { wo: 'fund', r: R('Fd', 'wuehl_m'), kern: 'fund.js', aufruf: 'Fd.wuehle(ding)', ev: ['fund_wuehlen'], folge: 'Fundsachen in der Tasche', tue: (T, z) => T.Fd.wuehle(z) });
  h('fund_verkaufen', 'Aktivitäten', 'Fundsachen beim Trödler verkaufen', Q_AKT, { wo: 'laden', filter: (o, T) => o.laden === (T.Fd && T.Fd.R ? T.Fd.R.troedel_art : 'troedel'), r: R('Fd', 'nah_m'), kern: 'fund.js', aufruf: 'Fd.verkaufe(laden)', ev: [], folge: 'Bargeld mehr, Tasche leer', tue: (T, z) => T.Fd.verkaufe(z) });
  h('floh_kaufen', 'Aktivitäten', 'Am Flohmarktstand kaufen', Q_AKT, { wo: 'stand', r: R('Fm', 'nah_m'), kern: 'flohmarkt.js', aufruf: 'Fm.kaufe(stand, i)', ev: ['flohmarkt_handel'], folge: 'Ding in der Tasche', tue: (T, z, a) => T.Fm.kaufe(z, a) });
  h('floh_feilschen', 'Aktivitäten', 'Am Flohmarktstand feilschen', Q_AKT, { wo: 'stand', r: R('Fm', 'nah_m'), kern: 'flohmarkt.js', aufruf: 'Fm.biete(stand, i, pf)', ev: [], folge: 'Händler nimmt an oder nicht', tue: (T, z, a) => T.Fm.biete(z, a && a.i, a && a.pf) });
  h('floh_stand_auf', 'Aktivitäten', 'Eigenen Flohmarktstand aufbauen', Q_AKT, { wo: 'flohplatz', r: R('Fm', 'nah_m'), kern: 'flohmarkt.js', aufruf: 'Fm.stand_auf(faktor)', ev: [], folge: 'Kunden kaufen aus der Tasche', tue: (T, z, a) => T.Fm.stand_auf(a) });
  h('floh_stand_zu', 'Aktivitäten', 'Eigenen Stand abbauen', Q_AKT, { wo: 'ueberall', kern: 'flohmarkt.js', aufruf: 'Fm.stand_zu()', ev: [], folge: 'Stand weg', tue: T => T.Fm.stand_zu() });

  // Autos (Ausbau 27.11.)
  const Q_AUTO = 'Ausbau 27.11. Umfang Autos: „Wagentypen im Verkehr; Autos klauen; Schaden und Werkstatt; Autohändler, Garage, Tuning“';
  h('wagen_ein_aus', 'Autos', 'In den eigenen Wagen ein- und aussteigen', Q_AUTO, { wo: 'auto', kern: 'Motor', paket: 'M1c', luecke: 'Ein- und Aussteigen macht heute der Motor (Taste F); die Schicht übernimmt es beim Einbau als Haken, Motor gesperrt' });
  h('auto_klauen', 'Autos', 'Auto klauen (aufbrechen oder Fahrer rauszerren)', Q_AUTO, { wo: 'ueberall', kern: 'autoklau.js', aufruf: 'AK.versuche()', ev: ['auto_aufbruch'], folge: 'Figur sitzt im Wagen; Alarm, Besitzer, Zeugen', tue: T => T.AK.versuche() });
  h('reparieren', 'Autos', 'Wagen reparieren lassen', Q_AUTO, { wo: 'werkstatt', von: T => (T.auto && T.SC.lage ? T.SC.lage(T.auto) : T.W.spieler), r: R('SC', 'werkstatt_m'), kern: 'schaden.js', aufruf: 'SC.repariere()', ev: [], ev_spaeter: ['auto_repariert'], folge: 'Wagen heil, Bargeld weniger', tue: T => T.SC.repariere() });
  h('auto_kaufen', 'Autos', 'Auto beim Händler kaufen', Q_AUTO, { wo: 'haendler', von: T => T.AH.wo(), r: R('AH', 'kauf_m'), kern: 'autohaendler.js', aufruf: 'AH.kaufe(modell)', ev: ['auto_gekauft'], folge: 'Wagen steht auf dem Hof', tue: (T, z, a) => T.AH.kaufe(a) });
  h('auto_holen', 'Autos', 'Eigenen Wagen holen', Q_AUTO, { wo: 'haendler', von: T => T.AH.wo(), r: R('AH', 'kauf_m'), kern: 'autohaendler.js', aufruf: 'AH.hole(id)', ev: ['auto_geholt'], folge: 'Wagen steht bereit', tue: (T, z, a) => T.AH.hole(a) });
  h('tunen', 'Autos', 'Wagen tunen', Q_AUTO, { wo: 'tuner', von: T => T.AH.wo(), r: R('AH', 'tuner_m'), kern: 'autohaendler.js', aufruf: 'AH.tune(art)', ev: ['auto_getunt'], folge: 'Wagen schneller', tue: (T, z, a) => T.AH.tune(a) });

  // Technik (Ausbau 27.11.)
  const Q_TE = 'Ausbau 27.11. Umfang Technik: „Speichern und Laden; Leben, Tod, Krankenhaus; Sucht und Nüchternheit“';
  h('speichern', 'Technik', 'Speichern (eigene Wohnung)', Q_TE, { wo: 'wohnung', drin_ok: true, filter: (o, T) => !!(T.Im && T.Im.eigen(o.id)), r: R('Im', 'nah_m'), kern: 'spielstand.js', aufruf: 'Sp.speichere()', ev: [], folge: 'Spielstand (Uhr + 6 Spielstunden)', tue: T => T.Sp.speichere() });
  h('laden_stand', 'Technik', 'Spielstand laden', Q_TE, { wo: 'ueberall', kern: 'spielstand.js', aufruf: 'Sp.lade(stand)', ev: [], folge: 'Welt wie beim Speichern', paket: 'U1', luecke: 'gehört ins Hauptmenü (U1); Kern fertig' });
  h('kippen_kaufen', 'Technik', 'Zigaretten kaufen', Q_TE, { wo: 'laden', filter: (o, T) => { const L = T.Wi && T.Wi.laeden.get(o.id); return !!(T.Su && L && L.ware && L.ware.some(w => w.n === T.Su.R.ware)); }, r: R('Su', 'nah_m'), kern: 'sucht.js', aufruf: 'Su.kaufe(laden)', ev: [], folge: 'Schachtel, Bargeld weniger', tue: (T, z) => T.Su.kaufe(z) });
  h('rauchen', 'Technik', 'Rauchen', Q_TE, { wo: 'ueberall', kern: 'sucht.js', aufruf: 'Su.rauche()', ev: ['rauchen'], folge: 'Entzug weg, eine Kippe weniger', tue: T => T.Su.rauche() });
  h('ware_nehmen', 'Technik', 'Ware nehmen', Q_TE, { wo: 'ueberall', kern: 'rausch.js', aufruf: 'Ra.nimm(sorte)', ev: ['ware_nehmen'], folge: 'Rausch, später Absturz', tue: (T, z, a) => T.Ra.nimm(a) });
  // M1b: Leben (leben.js) – gemessen wie der Kern: bis laden_m an Krankenhaus, Apotheke, Imbiss; offen sagt der Kern
  h('essen', 'Körper', 'Essen am Imbiss (heilt)', 'Entsch. 14.11., 02:21 „Essen wirkt“ (geplant-nicht-im-plan.md 2); Ausbau 27.11. „Leben, Tod, Krankenhaus“', { paket: 'M1b', wo: 'imbiss', r: R('L', 'laden_m'), frage: T => { const L = T.L.naechster(T.L.D.essen); return L ? L.id : null; }, kern: 'leben.js', aufruf: 'Wi.spieler_kauft über Waren3.aktion(T, laden, \'essen\', ware)', ev: ['spieler_geheilt'], folge: 'Leben und Sattzeit je Essen (Tabelle), Bargeld weniger (Ü3; Wirkung auf Figurwerte: M12)', tue: (T, z, a) => waren3().aktion(T, z, 'essen', a) });
  h('krankenhaus', 'Technik', 'Im Krankenhaus behandeln lassen', Q_TE, { paket: 'M1b', wo: 'krankenhaus', r: R('L', 'laden_m'), kern: 'leben.js', aufruf: 'L.behandeln()', ev: ['spieler_geheilt'], folge: 'volles Leben, 120 DM weniger', tue: T => T.L.behandeln() });

  // M1b: Kampf (Ausbau 27.11. „Regeln und Zahlen ganz“) – Nahkampf, Schuss, Wurf, Leben; Ziel ist immer, was der Kern vor der Figur findet (Blick)
  const Q_KA = 'Ausbau 27.11. Design Kampf: „Leben, Nahkampf, Schusswaffen, Waffenwerte in D-Mark, Reaktionen von Leuten und Polizei“';
  h('schlagen', 'Kampf', 'Zuschlagen', Q_KA, { paket: 'M1b', wo: 'ueberall', kern: 'nahkampf.js', aufruf: 'K.schlag()', ev: [], ev_spaeter: ['nahkampf_treffer'], folge: 'Schlag mit der Hand-Waffe auf den nächsten Läufer im Blick (Treffer, Umhauen, Geldbörse fällt); daneben ein Schlag in die Luft', tue: T => T.K.schlag() });
  h('schiessen', 'Kampf', 'Schießen', Q_KA, { paket: 'M1b', wo: 'ueberall', kern: 'schuss.js', aufruf: 'Sw.schiesse()', ev: ['schuss'], folge: 'Schuss in Blickrichtung, Magazin eins weniger; Treffer, Panik, Polizei', tue: T => T.Sw.schiesse() });
  h('nachladen', 'Kampf', 'Nachladen', Q_KA, { paket: 'M1b', wo: 'ueberall', kern: 'schuss.js', aufruf: 'Sw.lade()', ev: [], folge: 'Magazin wird aus dem Vorrat gefüllt (Nachladezeit der Waffe)', tue: T => T.Sw.lade() });
  h('werfen', 'Kampf', 'Werfen', Q_KA, { paket: 'M1b', wo: 'ueberall', kern: 'wurf.js', aufruf: 'Wf.werfe()', ev: ['wurf'], ev_spaeter: ['feuer', 'explosion'], folge: 'Flasche, Molli oder Granate fliegt zum Ziel im Blick; ein Stück weniger', tue: T => T.Wf.werfe() });
  h('waffe_waehlen', 'Kampf', 'Waffe in die Hand nehmen (Faust, Schlag-, Schuss- oder Wurfwaffe)', Q_KA, { paket: 'M1b', wo: 'ueberall', kern: 'wurf.js', aufruf: 'Wf.waehle(waffe)', ev: [], folge: 'die Waffe ist in der Hand (eine Hand: die übrigen weg)', tue: (T, z, a) => T.Wf.waehle(a) });
  h('waffe_kaufen', 'Kampf', 'Waffe kaufen', Q_KA, { tat: true, paket: 'M1b', wo: 'waffenhaendler', r: R('Sw', 'haendler_m'), frage: T => { const H = T.Sw.haendler(); return H ? H.id : null; }, kern: 'schuss.js', aufruf: 'Sw.kaufe(waffe)', ev: ['waffe_gekauft'], folge: 'Waffe im Inventar (Schusswaffe mit einer Packung), Bargeld weniger', tue: (T, z, a) => T.Sw.kaufe(a) });
  h('munition_kaufen', 'Kampf', 'Munition kaufen', Q_KA, { paket: 'M1b', wo: 'waffenhaendler', r: R('Sw', 'haendler_m'), frage: T => { const H = T.Sw.haendler(); return H ? H.id : null; }, kern: 'schuss.js', aufruf: 'Sw.kaufe_munition(waffe)', ev: ['waffe_gekauft'], folge: 'eine Packung mehr im Vorrat, Bargeld weniger', tue: (T, z, a) => T.Sw.kaufe_munition(a) });
  h('wurf_kaufen', 'Kampf', 'Wurfwaffe kaufen (Flasche, Molli, Granate)', Q_KA, { paket: 'M1b', wo: 'wurfladen', r: R('Wf', 'laden_m'), frage: T => new Set(Object.keys(T.Wf.R.waffen).map(w => T.Wf.laden(w)).filter(Boolean).map(H => H.id)), kern: 'wurf.js', aufruf: 'Wf.kaufe(waffe)', ev: ['waffe_gekauft'], folge: 'ein Stück mehr im Inventar, Bargeld weniger', tue: (T, z, a) => T.Wf.kaufe(a) });
  h('boerse_aufheben', 'Kampf', 'Geldbörse aufheben', Q_KA, { tat: true, paket: 'M1b', wo: 'boerse', r: R('K', 'aufheben_m'), frage: T => { const K = T.K, s = T.W.spieler; let B = null, bd = Infinity; for (const b of K.boersen()) { const d = Math.hypot(b.x - s.x, b.y - s.y); if (d <= K.R.aufheben_m + 1e-9 && d < bd && K.N.frei(s.x, s.y, b.x, b.y)) { bd = d; B = b; } } return B ? B.topf : null; }, kern: 'nahkampf.js', aufruf: 'K.hebe_auf()', ev: ['geldboerse_genommen'], folge: 'Bargeld (schwarz) mehr, Börse weg', tue: T => T.K.hebe_auf() });
  h('verband', 'Kampf', 'Verband kaufen', Q_KA, { paket: 'M1b', wo: 'apotheke', r: R('L', 'laden_m'), frage: T => { const L = T.L.naechster(T.L.D.apotheken); return L ? L.id : null; }, kern: 'leben.js', aufruf: 'Wi.spieler_kauft über Waren3.aktion(T, laden, \'verband\', ware)', ev: ['spieler_geheilt'], folge: 'Leben nach Tabelle, Preis der Apotheke (Ü3)', tue: (T, z, a) => waren3().aktion(T, z, 'verband', a) });

  // M1b: Inventar und Ausrüstung (Ausbau 29.11., 16:3x, Paket C8) – inventar.js
  const Q_IV = 'Ausbau 29.11., 16:3x (C8): „Werkzeug wie Brecheisen, Bolzenschneider, Bohrmaschine, Sturmhaube … kaufen nur in passenden Läden zu deren Öffnungszeiten …, ablegen im Versteck oder in der eigenen Wohnung“';
  h('ausruestung', 'Kampf', 'Ausrüstung kaufen (Werkzeug, Sturmhaube, Tasche)', Q_IV, { paket: 'M1b', wo: 'ausruester', r: R('I', 'laden_m'), frage: T => new Set(Object.keys(T.I.DI).filter(d => T.I.DI[d].kaufbar !== false).map(d => T.I.laden(d)).filter(Boolean).map(H => H.id)), kern: 'inventar.js', aufruf: 'I.kaufe(ding)', ev: ['ausruestung_gekauft'], folge: 'Ding im Inventar (Platz, Gewicht), Bargeld weniger', tue: (T, z, a) => T.I.kaufe(a) });
  h('sturmhaube_auf', 'Kampf', 'Sturmhaube aufsetzen', Q_IV, { paket: 'M1b', wo: 'ueberall', kern: 'inventar.js', aufruf: 'I.setze_auf()', ev: [], folge: 'vermummt: Beschreibung hilft der Polizei weniger, Leute finden es verdächtig', tue: T => T.I.setze_auf() });
  h('sturmhaube_ab', 'Kampf', 'Sturmhaube absetzen', Q_IV, { paket: 'M1b', wo: 'ueberall', kern: 'inventar.js', aufruf: 'I.setze_ab()', ev: [], folge: 'nicht mehr vermummt', tue: T => T.I.setze_ab() });
  h('ablegen', 'Kampf', 'Im Versteck ablegen', Q_IV, { paket: 'M1b', wo: 'unterschlupf', drin_ok: true, r: R('I', 'ablage_m'), frage: T => { const A = T.I.ablage_hier(); return A ? A.id : null; }, kern: 'inventar.js', aufruf: 'I.lege_ab(ding)', ev: [], folge: 'Ding liegt im Versteck (bleibt bei Festnahme)', tue: (T, z, a) => T.I.lege_ab(a) });
  h('holen', 'Kampf', 'Aus dem Versteck holen', Q_IV, { paket: 'M1b', wo: 'unterschlupf', drin_ok: true, r: R('I', 'ablage_m'), frage: T => { const A = T.I.ablage_hier(); return A ? A.id : null; }, kern: 'inventar.js', aufruf: 'I.hole(ding)', ev: [], folge: 'Ding wieder im Inventar', tue: (T, z, a) => T.I.hole(a) });

  // MH-M K1 (Strang M, 09.12.2026, Auftrag 2026-12-09-1619-k1; Bauzettel bauzettel-basis-mh.md): Kesselhaus als Basis – Bett, Kleiderschrank, Lager (Kern basis.js fragt Ort und Ebene selbst)
  const Q_KH = 'K1: Entsch. 11.11., 22:02–22:53; geplant-nicht-im-plan.md 1 „Unterschlupf wie San Andreas: speichern, Garage, Kleiderschrank“; Plan K1 „Bett/Schlafen = Zeit vorspulen, Lager für Ware und Waffen“';
  const KH = (zweck) => ({ wo: 'kh_' + zweck, r: R('Ba', 'nah_m'), frage: T => { const s = T.Ba.stelle(zweck); return s ? s.id : null; }, kern: 'basis.js', paket: 'K1' });
  h('kh_schlafen', 'Basis', 'Schlafen (8 Stunden)', Q_KH, Object.assign(KH('bett'), { aufruf: 'Ba.schlafen()', ev: ['basis_geschlafen'], folge: 'Uhr 8 Spielstunden weiter', tue: T => T.Ba.schlafen() }));
  h('kh_speichern', 'Basis', 'Speichern (Kesselhaus)', Q_KH, Object.assign(KH('bett'), { aufruf: 'Ba.speichern()', ev: [], folge: 'Spielstand (Uhr + 6 Spielstunden)', tue: T => T.Ba.speichern() }));
  h('kh_anziehen', 'Basis', 'Kleidung wechseln', Q_KH, Object.assign(KH('schrank'), { aufruf: 'Ba.anziehen(kleidung)', ev: [], folge: 'andere Kleidung aus dem Schrank; Beschreibung passt nicht mehr', tue: (T, z, a) => T.Ba.anziehen(a) }));
  h('kh_waffe_ablegen', 'Basis', 'Waffe ins Lager', Q_KH, Object.assign(KH('lager'), { aufruf: 'Ba.lege_waffe(waffe)', ev: [], folge: 'Waffe im Lager, nicht mehr bei der Figur', tue: (T, z, a) => T.Ba.lege_waffe(a) }));
  h('kh_waffe_holen', 'Basis', 'Waffe aus dem Lager', Q_KH, Object.assign(KH('lager'), { aufruf: 'Ba.hole_waffe(waffe)', ev: [], folge: 'Waffe wieder bei der Figur', tue: (T, z, a) => T.Ba.hole_waffe(a) }));
  h('kh_ware_ablegen', 'Basis', 'Ware ins Lager', Q_KH, Object.assign(KH('lager'), { aufruf: 'Ba.lege_ware(sorte, n)', ev: [], folge: 'Ware im Lager statt in der Tasche', tue: (T, z, a) => T.Ba.lege_ware(a && a.sorte, a && a.n) }));
  h('kh_ware_holen', 'Basis', 'Ware aus dem Lager', Q_KH, Object.assign(KH('lager'), { aufruf: 'Ba.hole_ware(sorte, n)', ev: [], folge: 'Ware wieder in der Tasche', tue: (T, z, a) => T.Ba.hole_ware(a && a.sorte, a && a.n) }));

  // MH-M K2 Anfang (Strang M, 09.12.2026, Auftrag 2026-12-09-2018-k2; Bauzettel bauzettel-growhaus-mh.md): Growhaus an den Lagerplätzen des Kesselhauses, Einkauf in Läden (Kern growhaus.js prüft Laden, Abstand, Öffnung)
  const Q_GH = 'K2: Entsch. „Immobilien und Geld“ – Growhaus zuerst, Vorbild Weed Firm (anpflanzen, gekauftes Wasser gießen, warten, ernten, verkaufen, selbst rauchen; Sorten; Plattenspieler); immobilien.md 1 „was fehlt, kommt aus dem Baumarkt“; Schoki selbst herstellen';
  const GHP = Object.assign(KH('lager'), { kern: 'growhaus.js', paket: 'K2' });
  h('gh_saeen', 'Basis', 'Samen in einen Topf säen', Q_GH, Object.assign({}, GHP, { aufruf: 'Gh.saee(sorte)', ev: [], folge: 'Pflanze im Topf, wächst, solange sie feucht ist', tue: (T, z, a) => T.Gh.saee(a) }));
  h('gh_giessen', 'Basis', 'Pflanzen gießen (eine Flasche je Topf)', Q_GH, Object.assign({}, GHP, { aufruf: 'Gh.giesse()', ev: [], folge: 'Töpfe 12 Spielstunden feucht', tue: T => T.Gh.giesse() }));
  h('gh_ernten', 'Basis', 'Ernten', Q_GH, Object.assign({}, GHP, { tat: true, aufruf: 'Gh.ernte()', ev: ['growhaus_ernte'], folge: 'Ware in der Tasche', tue: T => T.Gh.ernte() }));
  h('gh_musik', 'Basis', 'Plattenspieler an/aus', Q_GH, Object.assign({}, GHP, { aufruf: 'Gh.musik()', ev: [], folge: 'mit Tonträger wachsen die Pflanzen schneller', tue: T => T.Gh.musik() }));
  h('gh_pressen', 'Basis', 'Schoki pressen', Q_GH, Object.assign({}, GHP, { tat: true, aufruf: 'Gh.presse_schoki()', ev: [], folge: 'aus Ware 2 wird Ware 3', tue: T => T.Gh.presse_schoki() }));
  const GHL = (arten) => ({ wo: 'laden', filter: (o, T) => !!(T.Gh && T.Gh.R[arten].includes(o.laden)), r: R('Gh', 'laden_m'), kern: 'growhaus.js', paket: 'K2' });
  h('gh_topf_kaufen', 'Basis', 'Topf mit Erde kaufen (ins Kesselhaus)', Q_GH, Object.assign(GHL('baumarkt_arten'), { aufruf: 'Gh.kaufe_topf(laden)', ev: [], folge: 'ein Topf mehr am Lagerplatz', tue: (T, z) => T.Gh.kaufe_topf(z) }));
  h('gh_presse_kaufen', 'Basis', 'Presse kaufen (ins Kesselhaus)', Q_GH, Object.assign(GHL('baumarkt_arten'), { aufruf: 'Gh.kaufe_presse(laden)', ev: [], folge: 'Schoki pressen möglich', tue: (T, z) => T.Gh.kaufe_presse(z) }));
  h('gh_wasser_kaufen', 'Basis', 'Wasser kaufen (Flaschen)', Q_GH, Object.assign(GHL('wasser_arten'), { aufruf: 'Gh.kaufe_wasser(laden, n)', ev: [], folge: 'Flaschen zum Gießen dabei', tue: (T, z, a) => T.Gh.kaufe_wasser(z, a) }));
  h('gh_platte_kaufen', 'Basis', 'Plattenspieler kaufen (ins Kesselhaus)', Q_GH, Object.assign(GHL('elektro_arten'), { aufruf: 'Gh.kaufe_plattenspieler(laden)', ev: [], folge: 'Musik im Growhaus', tue: (T, z) => T.Gh.kaufe_plattenspieler(z) }));
  h('gh_samen_kaufen', 'Basis', 'Samen beim Hehler kaufen', Q_GH, { tat: true, wo: 'hehler', r: R('Gh', 'laden_m'), kern: 'growhaus.js', paket: 'K2', aufruf: 'Gh.kaufe_samen(hehler, sorte, n)', ev: [], folge: 'Samen dabei, Bargeld weniger', tue: (T, z, a) => T.Gh.kaufe_samen(z, a && a.sorte, a && a.n) });
  // MH-M K2 Ende
  // MH-M K3 Anfang (Strang M, 09.12.2026, Auftrag 2026-12-09-2319-k3; Bauzettel bauzettel-bauen-mh.md): Bausystem am Grundstück des Kesselhauses (Kern bauen.js prüft Platz, Laden, Öffnung, Transporter)
  const Q_BAU = 'K3: Entsch. 12.11., 1:17 und 2:23 (bausystem.md): Stellplatz 2, erweiterbar; erst selbst bauen, später die Crew; Material kaufen und liefern lassen, selbst holen oder klauen; Schwarzbau geht immer, das Amt kann kommen, Schmieren hilft; alle Bauteile in 2–3 Stufen';
  const BAUP = { wo: 'bau_platz', r: R('Bau', 'such_m'), frage: T => T.Bau.platz_hier(), kern: 'bauen.js', paket: 'K3' };
  const BAUQ = was => Object.assign({}, BAUP, { frage: T => T.Bau.platz_fuer(was) });   // zweiter Prüfer K3a, Befund 17: anfangen nur ohne Baustelle, arbeiten nur mit
  const BAUA = was => ({ frage: T => T.Bau.angebot(was) });
  const BAUL = (arten) => ({ wo: 'laden', filter: (o, T) => !!(T.Bau && T.Bau.R[arten].includes(o.laden)), r: R('Bau', 'laden_m'), kern: 'bauen.js', paket: 'K3' });
  h('bau_katalog', 'Basis', 'Bauplatz ansehen (Katalog)', Q_BAU, Object.assign({}, BAUP, { aufruf: 'Bau.katalog(platz)', ev: [], folge: 'erlaubte Bauteile mit nächster Stufe, Material und Arbeit', tue: (T, z) => ({ ok: true, katalog: T.Bau.katalog(z) }) }));
  h('bau_anfangen', 'Basis', 'Bau anfangen', Q_BAU, Object.assign(BAUQ('anfangen'), { aufruf: 'Bau.beginne(platz, bauteil)', ev: [], folge: 'Material verbraucht, Baugrube', tue: (T, z, a) => T.Bau.beginne(z, a) }));
  h('bau_arbeiten', 'Basis', 'Am Bau arbeiten (2 Stunden)', Q_BAU, Object.assign(BAUQ('arbeiten'), { aufruf: 'Bau.arbeite(platz)', ev: ['bau_fertig', 'amt_brief'], folge: 'Uhr 2 Spielstunden weiter, Bau wächst; fertig: Schwarzbau, vielleicht ein Brief vom Amt', tue: (T, z) => T.Bau.arbeite(z) }));
  h('bau_abladen', 'Basis', 'Baustoff vom Transporter abladen', Q_BAU, { wo: 'bau_hof', von: T => (T.Bau ? T.Bau._auto_lage() : T.W.spieler), r: R('Bau', 'hof_m'), frage: T => T.Bau.hof_hier(), kern: 'bauen.js', paket: 'K3', aufruf: 'Bau.lade_ab()', ev: [], folge: 'Baustoff auf dem Hof', tue: T => T.Bau.lade_ab() });
  h('bau_bestellen', 'Basis', 'Baustoff kaufen und liefern lassen', Q_BAU, Object.assign(BAUL('baumarkt_arten'), BAUA('bestellen'), { aufruf: 'Bau.bestelle(laden, n)', ev: [], ev_spaeter: ['bau_lieferung'], folge: 'Bargeld weniger, Baustoff kommt nach einem Spieltag auf den Hof', tue: (T, z, a) => T.Bau.bestelle(z, a) }));
  h('bau_abholen', 'Basis', 'Baustoff kaufen und in den Transporter laden', Q_BAU, Object.assign(BAUL('baumarkt_arten'), BAUA('abholen'), { von: T => (T.Bau ? T.Bau._auto_lage() : T.W.spieler), aufruf: 'Bau.hole_ab(laden, n)', ev: [], folge: 'Baustoff im Transporter (bis 40)', tue: (T, z, a) => T.Bau.hole_ab(z, a) }));
  h('bau_klauen', 'Basis', 'Baustoff vom Hof des Baumarkts klauen', Q_BAU, Object.assign(BAUL('baumarkt_arten'), BAUA('klauen'), { tat: true, aufruf: 'Bau.klaue(laden)', ev: ['verdaechtiges_verhalten'], folge: 'Baustoff getragen, landet auf dem eigenen Grundstück; Zeugen können es melden', tue: (T, z) => T.Bau.klaue(z) }));
  h('bau_schmieren', 'Basis', 'Jemanden beim Amt schmieren', Q_BAU, Object.assign(BAUL('amt_arten'), BAUA('schmieren'), { tat: true, aufruf: 'Bau.schmiere(amt)', ev: [], folge: 'Amt kommt 30 Spieltage nicht wegen des Schwarzbaus', tue: (T, z) => T.Bau.schmiere(z) }));
  // MH-M K3 Ende

  // Frühe Entscheidungen 11.–18.11. (geplant-nicht-im-plan.md) – eigene Pakete
  const Q_FR = 'geplant-nicht-im-plan.md (Abgleich 09.12.)';
  for (const [id, g, t, p, l] of [['einbruch', 'Unterwelt', 'In eine Wohnung einbrechen', 'H4', 'kein Kern (einbruch.js geplant)'], ['sonderlaeden', 'Wirtschaft', 'Sonderläden (Hehler, Lackierer, Schrottpresse, Mixtape, Praxis, Bastler, Baumarkt, Tuner)', 'M4', 'Orte als Daten an Läden fehlen'],
    /* MH-M K3: Zeile „bauen“ gebaut */ ['einrichten', 'Basis', 'Einrichten', 'K4', 'kein Kern'],
    ['gluecksspiel', 'Freizeit', 'Glücksspiel', 'M13', 'kein Kern'], ['freizeit', 'Freizeit', 'Billard, Basketball, Tanzen', 'M14', 'kein Kern']])
    h(id, g, t, Q_FR, { wo: 'ort', kern: '–', paket: p, luecke: l });

  const HANDLUNGEN = H;

  // ---------- Die Schicht ----------
  class Aktionen {
    constructor(o) {
      this.T = o.T; this.D = o.daten || {}; this.R = Object.assign({}, REGELN, o.regeln || {});
      this.handlungen = HANDLUNGEN; this.je = new Map(HANDLUNGEN.map(x => [x.id, x]));
      this._orte = null; this.z = { ok: 0, nein: 0, je: {} };
    }
    orte(art) { if (!this._orte) this._orte = orte_aus(this.T, this.D); return (art ? this._orte[art] : this._orte) || []; }
    neu_orte() { this._orte = null; }
    _frage(x, Z) { const f = x.frage(this.T); if (f == null) return []; const S = f instanceof Set ? f : new Set([f]); return Z.filter(q => S.has(q.id)); }
    // Orte einer Art; Unterschlupfe und Geldbörsen fragt die Schicht jedes Mal beim Kern (sie wechseln: Börsen fallen und verschwinden)
    ortliste(art) {
      const T = this.T;
      if (art === 'unterschlupf') return T.Q ? T.Q.unterschlupfe().map(u => ({ id: u.id, pk: [[u.x, u.y]] })) : [];
      if (art.startsWith('kh_')) return T.Ba ? T.Ba.orte(art) : [];   // MH-M K1: Stellflächen des Kesselhauses (basis.js)
      if (art.startsWith('bau_')) return T.Bau ? T.Bau.orte(art) : [];   // MH-M K3: Bauplätze und Hof (bauen.js)
      if (art === 'boerse') return T.K ? T.K.boersen().map(b => ({ id: b.topf, pk: [[b.x, b.y]] })) : [];
      return this.orte(art);
    }
    sp() { return this.T.W.spieler; }
    ab(o) { const s = this.sp(); let d = Infinity; for (const p of o.pk) d = Math.min(d, Math.hypot(p[0] - s.x, p[1] - s.y)); return d; }
    // Ziele einer Handlung hier: [{ id, d }] nach Abstand (nur Handlungen mit Kern)
    ziele(x) {
      const T = this.T; if (!x.tue || !T[kurz(x)]) return [];
      const fahrt = { fahrt_taxi: !!(T.TX && T.TX.fahrt), fahrt_bus: !!(T.MB && T.MB.fahrt), fahrt_tram: !!(T.MT && T.MT.fahrt) };
      const unterwegs = fahrt.fahrt_taxi || fahrt.fahrt_bus || fahrt.fahrt_tram;
      const drin = !!(T.Q && T.Q.drin && T.Q.drin.art === 'unterschlupf'), gew = !!(T.Q && T.Q.gewahrsam);
      if (x.wo in fahrt) return fahrt[x.wo] ? [{ id: null, d: 0 }] : [];
      if (x.wo === 'gewahrsam') return gew ? [{ id: null, d: 0 }] : [];
      if (x.wo === 'drin') return drin ? [{ id: null, d: 0 }] : [];
      // überall: angeboten in jeder Lage – ob es geht (im Bus, drinnen, in Gewahrsam), sagt der Kern (zweiter Prüfer, Befund 12)
      if (x.wo === 'ueberall') return [{ id: null, d: 0 }];
      // an einem Ort oder bei einer Person steht man nicht, solange man fährt, drinnen ist (außer an der eigenen Wohnung) oder sitzt (Wahl W-M1-2, kippbar)
      if (unterwegs || gew) return [];
      if (drin && !x.drin_ok) return [];
      if (drin && x.drin_ok) { const id = T.Q.drin.id, Z = this.ortliste(x.wo).some(o => o.id === id && (!x.filter || x.filter(o, T, this.D))) ? [{ id, d: 0 }] : []; return x.frage ? this._frage(x, Z) : Z; }
      if (x.wo === 'person') { const m = this.person(); return m ? [{ id: m, d: m._d }] : []; }
      if (x.wo === 'taxi') { const s = this.sp(), t = T.TX.taxi_bei(s.x, s.y, x.r(T)); return t ? [{ id: null, d: 0 }] : []; }
      // gemessen von dem Punkt, von dem der Kern misst (Figur, oder der Wagen, in dem sie sitzt)
      const r = x.r ? x.r(T) : NaN, von = x.von ? x.von(T) : this.sp(), out = [];
      if (!isFinite(r) || !von) return out;
      const liste = this.ortliste(x.wo);
      for (const o of liste) { if (x.filter && !x.filter(o, T, this.D)) continue; let d = Infinity; for (const p of o.pk) d = Math.min(d, Math.hypot(p[0] - von.x, p[1] - von.y)); if (d <= r + 1e-9) out.push({ id: o.id, d }); }
      out.sort((a, b) => a.d - b.d || (a.id < b.id ? -1 : 1));
      // M1b: fragt der Kern selbst nach seinem Ort (Wand dazwischen, offen), gilt nur der Ort, den er findet (Angebot = Kern)
      return x.frage ? this._frage(x, out) : out;
    }
    // nächster Läufer im Kontaktabstand von Leute II (dieselbe Lage wie npc2 lage0)
    person() {
      const T = this.T, F = T.F, N2 = T.N2; if (!F || !N2) return null; const s = this.sp(), r = N2.R.kontakt_m + this.R.person_extra_m;
      let b = null, bd = Infinity; for (const m of F.leute) { const q = N2.lage0 ? N2.lage0(m) : F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d <= r + 1e-9 && (d < bd || (d === bd && m.nr < b.nr))) { bd = d; b = m; } }
      if (b) b._d = bd; return b;
    }
    angebote() {
      const A = [];
      // Rang: zuerst die Lage (Fahrt, drinnen, Gewahrsam, Taxi), dann Ort und Person, zuletzt „überall“ – sonst füllen die 16 Überall-Handlungen die Liste und kein Ort erscheint (Befund 09.12., 04:00)
      const rang = x => (x.wo in LAGE ? 0 : x.wo === 'ueberall' ? 2 : 1);
      for (const x of this.handlungen) { if (!x.tue) continue; const Z = this.ziele(x); if (Z.length) A.push({ h: x.id, ziel: x.wo === 'person' ? Z[0].id.nr : Z[0].id, text: x.text, d: Z[0].d, rang: rang(x) }); }
      A.sort((a, b) => a.rang - b.rang || a.d - b.d || (a.h < b.h ? -1 : 1)); return A.slice(0, this.R.liste_max);
    }
    // MH-M M1b-10 Anfang (Auftrag 2026-12-10-0319-m1b, Wunsch 10.12., 01:52 „nur die Dinge … die möglich bzw. machbar sind“): geht die Handlung JETZT?
    // null = ja, sonst Grund. Ort und Abstand prüft ziele(); den Zustand (Ding dabei, läuft, Geld, offen) fragt machbar.js an den Feldern der Kerne. Ändert nichts.
    warum_nicht(hid, ziel, arg) { const x = this.je.get(hid); if (!x || !x.tue) return 'unbekannt'; const MB = this.MB || (this.MB = machbarModul()); return MB ? MB.warum_nicht(this.T, hid, ziel, arg) : null; }
    // nur machbare Angebote (ziele() und warum_nicht() zusammen), in derselben Ordnung wie angebote()
    angebote_machbar() {
      const A = [], rang = x => (x.wo in LAGE ? 0 : x.wo === 'ueberall' ? 2 : 1);
      for (const x of this.handlungen) { if (!x.tue) continue; const Z = this.ziele(x); if (!Z.length) continue; const z = Z.find(q => !this.warum_nicht(x.id, q.id)); if (!z) continue;
        A.push({ h: x.id, ziel: x.wo === 'person' ? z.id.nr : z.id, text: x.text, d: z.d, rang: rang(x) }); }
      A.sort((a, b) => a.rang - b.rang || a.d - b.d || (a.h < b.h ? -1 : 1)); return A.slice(0, this.R.liste_max);
    }
    // MH-M M1b-10 Ende
    // eine Handlung ausführen: ziel = Ort-ID (sonst der nächste passende), arg = Wert für den Kern, in dessen Einheit (Geld, Immobilien, Betriebe: Pfennig; bestechen: DM wie npc2.bestechen; Sorte, Ziel …)
    tue(hid, ziel, arg) {
      const x = this.je.get(hid); if (!x) return this._erg(hid, { ok: false, grund: 'unbekannt' });
      if (!x.tue) return this._erg(hid, { ok: false, grund: 'luecke', paket: x.paket });
      const T = this.T; if (!T[kurz(x)]) return this._erg(hid, { ok: false, grund: 'kern_fehlt' });
      const Z = this.ziele(x); let z = null;
      if (x.wo === 'person') { z = Z.length ? Z[0].id : null; if (ziel != null && z && z.nr !== ziel) z = (T.F.leute.find(m => m.nr === ziel)) || null; if (!z) return this._erg(hid, { ok: false, grund: 'niemand_da' }); }
      else if (Z.length && !ORTLOS.has(x.wo)) z = ziel != null ? (Z.find(q => q.id === ziel) || {}).id ?? null : Z[0].id;
      if (!Z.length || (ziel != null && x.wo !== 'person' && !ORTLOS.has(x.wo) && z === null)) return this._erg(hid, { ok: false, grund: 'nicht_hier' });
      const roh = x.tue(T, z, arg);
      return this._erg(hid, form(roh), roh);
    }
    _erg(hid, e, roh) { e.roh = roh; this.z[e.ok ? 'ok' : 'nein']++; const j = this.z.je[hid] = this.z.je[hid] || { ok: 0, nein: 0 }; j[e.ok ? 'ok' : 'nein']++; return e; }
  }
  // MH-M M1b-10: machbar.js (Node: require, Seite: K3.Machbar3); fehlt es, gilt alles als machbar (Stand vor M1b)
  function machbarModul() { if (typeof wurzel !== 'undefined' && wurzel.K3 && wurzel.K3.Machbar3) return wurzel.K3.Machbar3; try { return typeof require === 'function' ? require('./machbar.js') : null; } catch (e) { return null; } }
  const LAGE = { fahrt_taxi: 1, fahrt_bus: 1, fahrt_tram: 1, drin: 1, gewahrsam: 1, taxi: 1 };
  const ORTLOS = new Set(['ueberall', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam', 'taxi']);
  // Kurzname des Teils, den eine Handlung braucht (aus dem Aufruf „TX.winken()“)
  function kurz(x) { return x.aufruf ? x.aufruf.split('.')[0] : ''; }
  // Antworten der Kerne in eine Form bringen: { ok, grund }. ok heißt „der Kern hat die Handlung ausgeführt“ (nicht: sie ging gut aus).
  // Leute II (npc2.js) antwortet ohne ok mit ausgang; nicht ausgeführt wird dort nur bei zu_weit und kein_geld (die beiden frühen Abbrüche in ansprechen/_drohung/bestechen) –
  // jeder andere Ausgang (nachgeben, fliehen, wehren, melden, nimmt, lehnt ab …) ist eine ausgeführte Handlung mit Ergebnis.
  function form(r) {
    if (r === true || r === false) return { ok: r, grund: r ? null : 'nein' };
    if (!r || typeof r !== 'object') return { ok: false, grund: 'keine_antwort' };
    if ('ok' in r) return { ok: !!r.ok, grund: r.ok ? null : (r.grund || 'nein') };
    if ('ausgang' in r) { const nein = ['zu_weit', 'kein_geld']; return { ok: !nein.includes(r.ausgang), grund: nein.includes(r.ausgang) ? r.ausgang : null, ausgang: r.ausgang }; }
    return { ok: false, grund: 'keine_antwort' };
  }

  // ---------- Liste als Markdown (docs/plan/aktionen-liste.md) ----------
  function liste_md() {
    const z = ['# THE BLOCK – Liste der Handlungen (Aktionsschicht, aus `src/k3/aktionen.js` erzeugt)', '',
      'Erzeugt mit `node tools/aktionen_liste.cjs`. Eine Wahrheit: diese Liste ist die Tabelle im Kern. Bedingungen prüft der genannte Kern (seine Gründe stehen in seiner Antwort `grund`). Paket M1a/M1b = gebaut und geprüft (M1b: Kerne der Spur C, in der Prüfwelt über `src/k3/gesamt_c.js`); sonst das Paket, das die Lücke schließt.', ''];
    let g = null;
    for (const x of HANDLUNGEN) {
      if (x.gruppe !== g) { g = x.gruppe; z.push('## ' + g, '', '| Handlung | Entscheidung (Quelle) | Wo | Kern, Aufruf | Ereignis | Sichtbare Folge | Paket |', '|---|---|---|---|---|---|---|'); }
      const ev = x.luecke ? '–' : (x.ev.length ? x.ev.join(', ') : (x.tat ? '**keins – Tat ohne Ereignis, Lücke für M2**' : 'keins')) + (x.ev_spaeter ? '; später: ' + x.ev_spaeter.join(', ') : '');
      z.push('| ' + [x.text + ' (`' + x.id + '`)' + (x.typ ? ' – ' + x.typ : ''), x.quelle, x.wo, x.kern + (x.aufruf ? ', `' + x.aufruf + '`' : ''), ev, x.luecke ? '**Lücke:** ' + x.luecke : x.folge, x.paket].map(s => String(s).replace(/\|/g, '/')).join(' | ') + ' |');
      const n = HANDLUNGEN.indexOf(x); if (!HANDLUNGEN[n + 1] || HANDLUNGEN[n + 1].gruppe !== g) z.push('');
    }
    const gebaut = HANDLUNGEN.filter(x => x.tue).length, luecken = HANDLUNGEN.filter(x => x.luecke).length;
    z.push('Zusammen: ' + HANDLUNGEN.length + ' Zeilen, davon ' + gebaut + ' in M1a/M1b gebaut, ' + luecken + ' Lücken bzw. andere Pakete, ' + HANDLUNGEN.filter(x => x.typ === 'automatisch').length + ' automatisch (keine Handlung des Spielers).', '');
    return z.join('\n');
  }

  const Aktionen3 = { REGELN, HANDLUNGEN, Aktionen, orte_aus, form, liste_md };
  if (typeof module !== 'undefined' && module.exports) module.exports = Aktionen3; else { wurzel.K3 = wurzel.K3 || {}; wurzel.K3.Aktionen3 = Aktionen3; }
})(typeof window !== 'undefined' ? window : globalThis);
