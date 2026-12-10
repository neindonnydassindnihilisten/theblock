// THE BLOCK – Aktionsschicht in der Spieldatei (Strang M, Paket M1c; Auftrag 2026-12-09-0718-m1c; Bauzettel docs/plan/bauzettel-aktionen-mh.md Abschnitt 9).
// Nur in der Spielfassung mit MH_M=1 (welt3.py, Block „MH-M M1c“). Baut die Welt T aus den Teilen der Seite (dieselben Objekte wie die Probe-Dateien – wie gesamt_probe.js
// und der Spielstand A11), hängt die Aktionsschicht src/k3/aktionen.js daran und zeigt ihre Angebote: Hinweis „[E] …“ für das oberste Angebot am Ort, bei einer Person
// oder in einer Lage; Taste E führt es aus; Menü L (spiel.js, Abschnitt MH-M) listet alle Angebote mit Varianten. Keine eigene Regel: ob es geht, sagt der Kern.
// Texte sind sachliche Platzhalter aus der Liste der Handlungen. ?aktionenGegenprobe=<art> verfälscht absichtlich (nur für test/k3-aktionen-welt.cjs).
(function () {
  'use strict';
  if (window.__aktionen) return;
  const k = window.__k3 && window.__k3();
  if (!k || !k.W || !window.K3 || !window.K3.Aktionen3) { window.__aktionen = () => null; return; }
  const GEGEN = new URLSearchParams(location.search).get('aktionenGegenprobe') || '';
  const GEGEN_BA = new URLSearchParams(location.search).get('basisGegenprobe') || '';   // MH-M K1b: nur für test/k3-basis-welt.cjs
  const GEGEN_GH = new URLSearchParams(location.search).get('growhausGegenprobe') || '';   // MH-M K2b: nur für test/k3-growhaus-welt.cjs
  const GEGEN_BAU = new URLSearchParams(location.search).get('bauGegenprobe') || '';   // MH-M K3b: nur für test/k3-bauen-welt.cjs
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const W = k.W, A_ = teil('ausbauA') || {}, a = (n, f) => (A_[n] ? A_[n][f] : null);
  const ge = teil('geld'), wi = teil('wirtschaft'), be = teil('betriebe'), lw = teil('lieferwagen'), nn = teil('npc'), n2 = teil('npc2'), pz = teil('polizei'), p2 = teil('polizei2'),
    oe = teil('oepnv'), mf = teil('mitfahren'), tx = teil('taxi'), sb = teil('strassenbahn'), ak = teil('autoklau'), sc = teil('schaden'), ah = teil('autohaendler'), rn = teil('rennen'),
    vl = teil('verkehrsleute'), pw = teil('polizeiwagen'), le = teil('leben'), nk = teil('nahkampf'), sw = teil('schuss'), kr = teil('kampfreaktion'), cr = teil('crews'), sz = teil('szenen'),
    iv = teil('inventar'), wf = teil('wurf'), er = teil('ermittlung');
  // Wagen der Figur wie autoklau_probe.js (imAuto → Wagen des Autoklau-Kerns)
  const spielerAuto = () => { if (typeof imAuto === 'undefined' || !imAuto) return null; return (ak && ak.AK.wagen.find(w => w.k === imAuto)) || { probe: true }; };
  // dieselben Namen wie gesamt.js baue / gesamt_c.js (Node)
  const T = { W, V: k.V, B: k.B, F: k.F, G: ge && ge.g, Wi: wi && wi.w, Be: be && be.b, Lw: lw && lw.lw, N: nn && nn.n, N2: n2 && n2.n2, P: pz && pz.P, Q: p2 && p2.Q,
    O: oe && oe.O, MB: mf && mf.M, TX: tx && tx.T, S: sb && sb.S, MT: sb && sb.M,
    Ar: a('a2', 'ar'), Kk: a('a3', 'kk'), Au: a('a4', 'au'), Im: a('a5', 'im'), Wa: a('a6', 'wa'), La: a('a6b', 'la'), Fd: a('a8', 'fd'), Fm: a('a8b', 'fm'), Tf: a('a9', 'tf'),
    Su: a('a10', 'su'), Ra: a('a10b', 'ra'), Ku: a('a7a', 'ku'), Sp: a('a11', 'sp'),
    VL: vl && vl.L, PW: pw && pw.PW, AK: ak && ak.AK, SC: sc && sc.SC, AH: ah && ah.AH, RN: rn && rn.RN,
    L: le && le.L, K: nk && nk.K, Sw: sw && sw.S, KR: kr && kr.R, C: cr && cr.C, Z: sz && sz.Z, I: iv && iv.I, Wf: wf && wf.X, E: er && er.E,
    get auto() { return spielerAuto(); } };
  if (GEGEN === 'teil') T.Sw = null;
  const A = new window.K3.Aktionen3.Aktionen({ T, daten: typeof D !== 'undefined' ? D : {} });
  if (GEGEN === 'ort') A.sp = () => ({ x: W.spieler.x + 30, y: W.spieler.y });
  const LAGE = { fahrt_taxi: 1, fahrt_bus: 1, fahrt_tram: 1, drin: 1, gewahrsam: 1, taxi: 1 };
  const rang = x => (x.wo in LAGE ? 0 : x.wo === 'ueberall' ? 2 : 1);   // wie angebote() im Kern
  // Gruppen nach Bauzettel 9 (Lage, Hier, Person, Überall); Namen sind Platzhalter (namen-stellen.json)
  const gruppe = q => (q.rang === 0 ? 'Aktion · [Unterwegs/Lage]' : q.rang === 2 ? 'Aktion · [Überall]' : q.wo === 'person' ? 'Aktion · [Person]' : 'Aktion · [Hier]');

  // ---------- Varianten für Handlungen mit Argument (Auswahl aus den Daten der Kerne; Beträge wie die Probe-Knöpfe) ----------
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  // Feste Beträge wie die Probe-Knöpfe (zweiter Prüfer M1c, Befund 2) nur noch für Waschen 1 000 DM (betriebe_probe.js) und Bestechen; die sechs Geld-Handlungen haben seit U1b die Betragszeile (unten, BETRAG)
  const B = (...dm_) => dm_.map(d => ({ t: d + ' DM', arg: d * 100 }));
  const barAlles = () => { const s = T.G && T.G.stand('sp:bar'); return s ? s.s + s.w : 0; };
  const topfAlles = id => { try { const s = T.G.stand(id); return s ? s.s + s.w : 0; } catch (e) { return 0; } };
  const keys = o => (o ? Object.keys(o) : []);
  const sorten = () => keys(T.Wa && T.Wa.R && T.Wa.R.sorten);
  // Gebote in Schritten des Kerns (flohmarkt.js R.schritt_pf, wie gebot() der Probe; zweiter Prüfer Befund 1)
  const gebot = x => { const q = (T.Fm && T.Fm.R && T.Fm.R.schritt_pf) || 50; if (GEGEN === 'feilschen') return Math.round(x); return Math.max(q, Math.round(x / q) * q); };
  let zielFest = null;   // MH-M M1b-10 (zweiter Prüfer, Befund 4): Auswahl am Ort, den alle() gewählt hat (erster machbarer), nicht immer am nächsten
  const ziel = h => { if (zielFest && zielFest.h === h) return zielFest.z; const x = A.je.get(h), Z = x ? A.ziele(x) : []; return Z.length ? Z[0].id : null; };
  const wareZeilen = (h, art) => { const z = ziel(h), L = z != null && T.Wi ? T.Wi.laeden.get(z) : null; return L && K3.Waren3 ? K3.Waren3.angebot(T.Wi, L, art).filter(v => !v.leer).map(v => ({ t: '[' + v.n + '] ' + dm(v.preis_pf), arg: v.n })) : []; };   // MH-M Ü3
  const VAR = {
    taxi_ziel: () => (T.TX ? T.TX.ziele().map(z => ({ t: '[' + z.name + ']', arg: z.id })) : []),
    bus_vorspulen: () => (T.MB ? T.MB.ziele().map(z => ({ t: 'bis ' + z, arg: z })) : []),
    tram_vorspulen: () => (T.MT ? T.MT.ziele().map(z => ({ t: 'bis ' + z, arg: z })) : []),
    waschen: () => B(1000),
    bestechen: () => [20, 50, 100].map(d => ({ t: d + ' DM', arg: d })),          // in DM wie npc2.bestechen (Probe-Knöpfe 20/50/100)
    hehler_kaufen: () => sorten().map(s => ({ t: '10 × [' + s + ']', arg: { sorte: s, n: 10 } })),
    ticken: () => sorten().map(s => ({ t: '[' + s + ']', arg: s })),
    labor_einrichten: () => sorten().map(s => ({ t: '[' + s + ']', arg: s })),
    ware_nehmen: () => sorten().map(s => ({ t: '[' + s + ']', arg: s })),
    // MH-M Ü3 (Auftrag 2026-12-10-1140-ue3): je Ware des Ladens eine Zeile mit Preis der Wirtschaft (eine Tabelle; dieselbe Ware wie an der Theke)
    essen: () => wareZeilen('essen', 'essen'), kleidung_kaufen: () => wareZeilen('kleidung_kaufen', 'kleidung'), verband: () => wareZeilen('verband', 'verband'),
    floh_kaufen: () => { const s = ziel('floh_kaufen'); return s != null && T.Fm ? T.Fm.angebot(s).map(v => ({ t: '[' + v.art + '] ' + dm(v.preis_pf), arg: v.i })) : []; },
    floh_feilschen: () => { const s = ziel('floh_feilschen'); return s != null && T.Fm ? T.Fm.angebot(s).map(v => ({ t: '[' + v.art + '] für ' + dm(gebot(v.preis_pf * 0.75)), arg: { i: v.i, pf: gebot(v.preis_pf * 0.75) } })) : []; },
    floh_stand_auf: () => [0.5, 0.3].map(f => ({ t: 'Preise ×' + String(f).replace('.', ','), arg: f })),
    auto_kaufen: () => (T.AH ? T.AH.angebot.map(x => ({ t: '[' + x.name + '] ' + x.preis_dm + ' DM', arg: x.modell })) : []),
    auto_holen: () => (T.AH ? T.AH.besitz.map(e => ({ t: '[' + e.id + ']', arg: e.id })) : []),
    tunen: () => { const M = Object.values(window.K3).find(m => m && Array.isArray(m.ARTEN_TUNING)); return M ? M.ARTEN_TUNING.map(t => ({ t: '[' + t + ']', arg: t })) : []; },
    waffe_waehlen: () => ['faust', ...keys(T.K && T.K.R && T.K.R.waffen), ...keys(T.Sw && T.Sw.R && T.Sw.R.waffen), ...keys(T.Wf && T.Wf.R && T.Wf.R.waffen)].filter((w, i, L) => L.indexOf(w) === i).map(w => ({ t: '[' + w + ']', arg: w })),
    waffe_kaufen: () => keys(T.Sw && T.Sw.R.waffen).map(w => ({ t: '[' + w + '] ' + T.Sw.R.waffen[w].preis_dm + ' DM', arg: w })),
    munition_kaufen: () => keys(T.Sw && T.Sw.R.waffen).map(w => ({ t: '[' + w + ']', arg: w })),
    wurf_kaufen: () => keys(T.Wf && T.Wf.R.waffen).map(w => ({ t: '[' + w + '] ' + String(T.Wf.R.waffen[w].preis_dm).replace('.', ',') + ' DM', arg: w })),
    ausruestung: () => keys(T.I && T.I.DI).filter(d => T.I.DI[d].kaufbar !== false).map(d => ({ t: '[' + d + '] ' + T.I.DI[d].dm + ' DM', arg: d })),
    ablegen: () => (T.I ? [...T.I.getragen.map(x => ({ t: '[' + x.d + ']', arg: x.d })), ...(T.I.tasche ? [{ t: '[tasche]', arg: 'tasche' }] : [])] : []),
    holen: () => { const H = T.I && T.I.ablage_hier(); return H ? T.I.lager(H.id).map(x => ({ t: '[' + x.d + ']', arg: x.d })) : []; },
    /* MH-M K1b Anfang (Auftrag 2026-12-09-1819-k1b, Bauzettel bauzettel-basis-mh.md Abschnitt 7): Auswahl am Schrank und Lager des Kesselhauses – Mengen aus den Kernen (Q, Ba, Wa) */
    kh_anziehen: () => (T.Ba && T.Q ? T.Ba.kleider().filter(k => k !== T.Q.kleidung).map(k => ({ t: '[Kleidung ' + k + ']', arg: k })) : []),
    kh_waffe_ablegen: () => (GEGEN_BA === 'varianten' ? [] : T.Q && T.Q.inventar ? T.Q.inventar.waffen.map(w => ({ t: '[' + w + ']', arg: w })) : []),
    kh_waffe_holen: () => (T.Ba ? T.Ba.lager().waffen.map(w => ({ t: '[' + w + ']', arg: w })) : []),
    /* Mengen 1 / 10 / alles (W-K1b-4), gekappt an den Grenzen der Kerne: Platz im Lager (Ba.R.ware_max) bzw. in der Tasche (Wa.R.tasche_max) – zweiter Prüfer K1b, Befund 8 */
    kh_ware_ablegen: () => { if (!T.Wa || !T.Ba) return []; let im = 0; const L = T.Ba.lager().ware; for (const k in L) im += L[k]; const frei = Math.max(0, T.Ba.R.ware_max - im);
      return sorten().filter(s => T.Wa.tasche[s] > 0 && frei > 0).flatMap(s => { const m = Math.min(T.Wa.tasche[s], frei); return [...new Set([1, Math.min(10, m), m])].map(n => ({ t: n + ' × [' + s + ']' + (n === T.Wa.tasche[s] ? ' (alles)' : ''), arg: { sorte: s, n } })); }); },
    kh_ware_holen: () => { if (!T.Wa || !T.Ba) return []; const L = T.Ba.lager().ware, frei = Math.max(0, T.Wa.R.tasche_max - T.Wa.in_tasche());
      return Object.keys(L).filter(() => frei > 0).flatMap(s => { const m = Math.min(L[s], frei); return [...new Set([1, Math.min(10, m), m])].map(n => ({ t: n + ' × [' + s + ']' + (n === L[s] ? ' (alles)' : ''), arg: { sorte: s, n } })); }); },
    /* MH-M K1b Ende */
    /* MH-M K2b Anfang (Auftrag 2026-12-09-2217-k2b, Bauzettel bauzettel-growhaus-mh.md Abschnitt 7): Auswahl im Growhaus – Sorten und Mengen aus dem Kern (Gh), W-K2b-2 */
    gh_saeen: () => (T.Gh && GEGEN_GH !== 'varianten' ? Object.keys(T.Gh.samen).filter(s => T.Gh.samen[s] > 0).map(s => ({ t: T.Gh.S[s].name + ' (' + T.Gh.samen[s] + ' Samen)', arg: s })) : []),
    gh_wasser_kaufen: () => { if (!T.Gh) return []; const frei = T.Gh.R.wasser_max - T.Gh.wasser, L = GEGEN_GH === 'wasser' ? [1, 6, 12] : [1, Math.min(6, frei), frei];
      return [...new Set(L)].filter(n => n >= 1 && (n <= frei || GEGEN_GH === 'wasser')).map(   /* zweiter Prüfer K2b, Befund 1: volle Flaschen = keine Auswahl */n => ({ t: n + ' × [Flasche] ' + dm(n * T.Gh.R.wasser_pf) + (n === frei ? ' (bis voll)' : ''), arg: n })); },
    gh_samen_kaufen: () => (T.Gh ? Object.keys(T.Gh.S).flatMap(s => [1, 5].map(n => ({ t: n + ' × ' + T.Gh.S[s].name + ' ' + dm(n * T.Gh.R.samen_pf), arg: { sorte: s, n } }))) : []),
    /* MH-M K2b Ende */
    /* MH-M K3b Anfang (Auftrag 2026-12-10-0019-k3b, Bauzettel bauzettel-bauen-mh.md Abschnitt 8): Auswahl am Bauplatz und im Baumarkt – Bauteile aus dem Katalog des Kerns, Mengen an den Grenzen des Kerns (W-K3b-3) */
    /* zweiter Prüfer K3b, Befund 2: nur, was der Kern annimmt – Bauteil mit genug Baustoff auf dem Hof, Mengen, die Hof/Ladung und Bargeld decken; Befund 1: Ladung in einem anderen Wagen zählt nicht (W-K3-10) */
    bau_anfangen: () => { const z = ziel('bau_anfangen'); return T.Bau && z != null && GEGEN_BAU !== 'varianten' ? T.Bau.katalog(z).filter(k => k.mat <= T.Bau.material).map(k => ({ t: k.name + ' (' + k.mat + ' [Baustoff], ' + k.h + ' h)', arg: k.bauteil })) : []; },
    bau_bestellen: () => { if (!T.Bau || !T.G) return []; const B = T.Bau, b = T.G.stand('sp:bar'), geld = b ? Math.floor((b.s + b.w - B.R.liefer_pf) / B.R.mat_pf) : 0;
      const frei = Math.min(B.R.hof_max - B.material - B.lieferungen.reduce((x, l) => x + l.n, 0), geld) + (GEGEN_BAU === 'menge' ? 10 : 0);
      return [...new Set([10, 20, 50, frei].map(n => Math.min(n, frei)))].filter(n => n >= 1).map(n => ({ t: n + ' × [Baustoff] ' + dm(n * B.R.mat_pf + B.R.liefer_pf) + (n === frei ? ' (alles, was geht)' : ''), arg: n })); },
    bau_abholen: () => { if (!T.Bau || !T.G) return []; const B = T.Bau, b = T.G.stand('sp:bar'), geld = b ? Math.floor((b.s + b.w) / B.R.mat_pf) : 0, hier = B.ladung && T.auto && B.ladung.auto === T.auto.id ? B.ladung.n : 0;
      const frei = Math.min(B.R.ladung_max - hier, geld);
      return [...new Set([10, 20, frei].map(n => Math.min(n, frei)))].filter(n => n >= 1).map(n => ({ t: n + ' × [Baustoff] ' + dm(n * B.R.mat_pf) + (n === frei ? ' (alles, was geht)' : ''), arg: n })); },
    /* MH-M K3b Ende */
  };
  // MH-M U1b Anfang (Strang M, Auftrag 2026-12-09-1019-u1b, Bauzettel docs/plan/bauzettel-betrag-mh.md; Wunsch 09.12., 09:41: „simples Menü zum anpassen wäre gut“)
  // Die sechs Geld-Handlungen haben statt fester Beträge EINE Variante „Betrag wählen …“ mit Grenzen; die Betragszeile zeichnet betrag_schicht.js im Menü L.
  // Höchstwert und Start sind nur Hilfe aus den Töpfen und Regeln der Kerne; ob es geht, sagt weiter der Kern (Grund in eckigen Klammern). Alles in Pfennig.
  const GB = new URLSearchParams(location.search).get('betragGegenprobe') || '';
  const ganz = (b, q) => Math.floor(Math.max(0, b) / q) * q;
  const BETRAG = {
    abheben: z => { const G = T.G, A = G.automaten.get(z), K = G.stand('sp:konto'), q = G.R.stueckelung * 100, heute = G.abgehoben.tag === G.welt.uhr.tag ? G.abgehoben.pf : 0;
      let b = ganz(Math.min(G.R.tag_grenze * 100 - heute, K.s), q); while (GB !== 'gebuehr' && A && b > 0 && b + G.gebuehr(A, b) > K.s) b -= q;   // Gebühr am fremden Automaten (Kern) mitgedacht
      return { schritt: q, max: b, start: 10000, hinweis: A && !A.eigene ? 'fremde Bank: Gebühr vom Konto' : '', gebuehr: pf => (A ? G.gebuehr(A, pf) : 0) }; },
    einzahlen: () => { const B_ = T.G.stand('sp:bar'), m = GB === 'sauber' ? B_.s + B_.w : B_.s; return { schritt: 1000, max: m, start: m, hinweis: 'nur sauberes Bargeld' }; },   // der Schalter nimmt nur sauberes (geld.js)
    ins_versteck: () => { const B_ = T.G.stand('sp:bar'); return { schritt: 1000, max: B_.s + B_.w, start: B_.s + B_.w, hinweis: 'Schwarzgeld zuerst' }; },
    aus_versteck: z => { const V = T.G.stand(GB === 'aus' ? 'sp:bar' : 'sp:versteck:' + z), m = V ? V.s + V.w : 0; return { schritt: 1000, max: m, start: m, hinweis: 'Schwarzgeld zuerst' }; },
    fach_einlegen: () => { const B_ = T.G.stand('sp:bar'); return { schritt: 1000, max: B_.s + B_.w, start: 10000, hinweis: 'Schwarzgeld zuerst' }; },
    fach_heraus: z => { const m = T.Im ? topfAlles(T.Im.fach(z)) : 0; return { schritt: 1000, max: m, start: m, hinweis: 'Schwarzgeld zuerst' }; },
  };
  // Grenzen: kleinster Betrag = Schritt (bei weniger Geld das, was da ist). Ist nichts möglich (Höchstwert 0), steht der kleinste Schritt da, „nichts möglich“ –
  // Enter fragt den Kern trotzdem, damit er den Grund nennt (Tagesgrenze, ungedeckt, Fach leer …)
  function grenzenVon(h, z) { const g = BETRAG[h](z), leer = !(g.max > 0) && GB !== 'grund', min = g.max > 0 ? Math.min(g.schritt, g.max) : (leer ? g.schritt : 0), max = leer ? min : Math.max(min, g.max);
    const start = GB === 'start' ? 5000 : Math.min(max, Math.max(min, g.start));
    return { schritt: GB === 'schritt' ? 100 : g.schritt, gross: 10000, min, max: GB === 'grenze' ? 1e9 : max, start, hoechst: Math.max(0, g.max), leer, hinweis: g.hinweis || '', gebuehr: g.gebuehr || null }; }
  const FEST = { abheben: () => B(50, 100, 500), einzahlen: () => [{ t: 'alles', arg: barAlles() }], ins_versteck: () => [{ t: 'alles', arg: null }], aus_versteck: () => [{ t: 'alles', arg: null }],
    fach_einlegen: () => B(100), fach_heraus: () => [{ t: 'leeren', arg: 0 }] };   // nur für die Gegenprobe „fest“ (der Stand vor U1b)
  for (const h of Object.keys(BETRAG)) {
    if (GB === 'fest') { VAR[h] = FEST[h]; continue; }
    if (GB === 'versteck' && h === 'ins_versteck') continue;
    VAR[h] = () => { const z = ziel(h); if (z == null || !T.G) return []; const gz = () => grenzenVon(h, z), g = gz();
      return [{ t: 'Betrag wählen …', arg: g.start, betrag: { h, ziel: z, grenzen: gz } }]; };
  }
  // MH-M U1b Ende
  const varianten = (h, zf) => { const f = VAR[h]; if (!f) return null; let V = []; zielFest = zf === undefined ? null : { h, z: zf }; try { V = f() || []; } catch (e) { V = []; }
    if (GEGEN === 'variante') V = V.map(v => ({ t: v.t, arg: '?' + JSON.stringify(v.arg) }));
    // MH-M M1b-10 (Auftrag 2026-12-10-0319-m1b, Wunsch 10.12., 01:52): nur Auswahlen, die jetzt gehen – Betragszeile nur, wenn ein Betrag möglich ist (sonst „nichts möglich“ weg)
    if (GEGEN !== 'machbar') { const x = A.je.get(h), Z = x ? A.ziele(x) : [], z = zf !== undefined ? zf : Z.length ? Z[0].id : null;
      V = V.filter(v => (v.betrag ? !v.betrag.grenzen().leer : !A.warum_nicht(h, z, v.arg))); }
    zielFest = null; return V; };

  // ---------- Angebote ----------
  function alle() {
    const r = [];
    for (const x of A.handlungen) { if (!x.tue) continue; let Z = A.ziele(x); if (!Z.length) continue;
      // MH-M M1b-10: nur, was jetzt geht – Ziel, an dem der Zustand passt (machbar.js über A.warum_nicht), und bei Auswahl mindestens eine, die geht
      if (GEGEN !== 'machbar') { const z = Z.find(q => !A.warum_nicht(x.id, q.id)); if (!z) continue; Z = [z]; const V = varianten(x.id, z.id); if (V && !V.length) continue; }
      r.push({ h: x.id, text: x.text, ziel: x.wo === 'person' ? Z[0].id.nr : Z[0].id, d: Z[0].d, rang: rang(x), wo: x.wo }); }
    r.sort((p, q) => p.rang - q.rang || p.d - q.d || (p.h < q.h ? -1 : 1)); return r;
  }
  const ORTLOS = new Set(['ueberall', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam', 'taxi', 'person']);
  const menueOffen = () => { const M = document.getElementById('spielMenue'); return !!(M && M.style.display === 'block'); };
  const flug = () => typeof kam !== 'undefined' && kam.modus === 3;
  const kampfAktiv = () => { const K = window.__kampf && window.__kampf(); return !!(K && K.aktiv); };
  const oberstes = () => { const L = alle(); return L.find(q => q.rang < 2) || null; };
  const hierZahl = () => alle().filter(q => q.rang < 2).length;
  // feste Orte (für den Gleichlauf-Test): Handlung@Ort
  const BEWEGLICH = new Set(['person', 'boerse', 'fund', 'stand', 'flohplatz', 'unterschlupf', 'taxi', 'ueberall', 'fahrt_taxi', 'fahrt_bus', 'fahrt_tram', 'drin', 'gewahrsam']);
  const ortAngebote = () => alle().filter(q => !BEWEGLICH.has(q.wo)).map(q => q.h + '@' + q.ziel).sort();

  // ---------- Ausführen und melden (eine Meldung je Handlung, Bargeld-Änderung; Entscheidung 25.11.) ----------
  let letzte = null;
  const bar = () => { const s = T.G && T.G.stand('sp:bar'); return s ? s.s + s.w : 0; };
  function tue(h, variante, zielId) {
    const x = A.je.get(h); if (!x) return { ok: false, grund: 'unbekannt' };
    const g0 = bar(); let e;
    try { e = A.tue(h, zielId == null || ORTLOS.has(x.wo) ? null : zielId, variante ? variante.arg : undefined); } catch (err) { e = { ok: false, grund: 'fehler: ' + err.message }; }
    const g1 = bar(); letzte = { h, ok: e.ok, grund: e.grund || null };
    const t = x.text + (variante ? ' – ' + variante.t : '') + ': ' + (e.ok ? 'ok' : '[' + e.grund + ']') + (g1 !== g0 ? ' · Bargeld ' + (g1 > g0 ? '+' : '−') + dm(Math.abs(g1 - g0)) + ' → ' + dm(g1) : '');
    const S = window.__spiel && window.__spiel(); if (S && S.melde) S.melde(t, 3); else { HINW.dataset.meld = t; }
    return e;
  }

  // ---------- Einträge für das Menü L (spiel.js, Abschnitt MH-M) ----------
  function eintraege() {
    if (GEGEN === 'menue') return null;
    const E = [];
    for (const q of alle()) {
      const V = varianten(q.h, q.wo === 'person' ? undefined : q.ziel), g = gruppe(q), z = q.wo === 'person' ? null : q.ziel;   // am Ort, den das Menü zeigt (F82); Person: die nächste (Kern)
      if (V) { for (const v of V) { if (v.betrag) { E.push({ t: q.text + ' – ' + v.t, gruppe: g, ziel: z, wo: q.wo, betrag: { titel: q.text, grenzen: v.betrag.grenzen, tue: pf => tue(q.h, { t: dm(pf), arg: pf }, z) } }); continue; }   /* MH-M U1b: Betragszeile im Menü L */
        E.push({ t: q.text + ' – ' + v.t, tue: () => { tue(q.h, v, z); }, gruppe: g, ziel: z, wo: q.wo }); } }
      else E.push({ t: q.text, tue: () => { tue(q.h, null, z); }, gruppe: g, ziel: z, wo: q.wo });
    }
    return E;
  }

  // ---------- Hinweis „[E] …“ (unten in der Mitte, Platzhalter-Kasten im Look der Spielschicht) ----------
  const HINW = document.createElement('div'); HINW.id = 'aktHinweis';
  HINW.className = 'sp-kasten sp-hand';
  HINW.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:31;display:none;font-size:15px;pointer-events:none;white-space:nowrap';
  document.body.appendChild(HINW);
  function zeichne() {
    const aus = GEGEN === 'hinweis' || (kampfAktiv() && GEGEN !== 'kampf') || menueOffen() || flug() || document.body.classList.contains('sp-drinnen');
    const o = aus ? null : oberstes(), n = o ? hierZahl() : 0;
    const t = o ? '[' + (window.__tname ? window.__tname('KeyE') : 'E') + '] ' + o.text   /* MH-M U2: Taste aus der Belegung */ + (n > 1 ? ' (+' + (n - 1) + ', Auswahl)' : '') : '';
    if (HINW.textContent !== t) HINW.textContent = t;
    HINW.style.display = t ? 'block' : 'none';
  }
  setInterval(zeichne, 250);

  // ---------- Taste E (Wahl W-M1-9, kippbar): nur abgefangen, wenn ein Angebot steht und nicht im Kampfgelände – sonst dreht E die Kamera wie bisher ----------
  addEventListener('keydown', e => {
    if (e.code !== 'KeyE' || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    if (menueOffen() || flug()) return;   // Flugsicht: E heißt dort „steigen“ (Motor)
    if (kampfAktiv() && GEGEN !== 'kampf') return;   // Kampfgelände: E gehört dem Greifen (die Kampfprobe fängt E dort schon vorher ab)
    const o = oberstes(); if (!o) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (window.__taste) window.__taste.KeyE = 0;
    if (e.repeat || GEGEN === 'e') return;
    // Wahl W-M1-9 (kippbar): E führt nur aus, wenn hier genau ein Angebot steht und es keine Auswahl braucht – sonst öffnet E das Menü L
    // (kein teurer oder strafbarer Kauf auf einen Tastendruck; zweiter Prüfer M1c, Befund 17)
    if ((hierZahl() > 1 && GEGEN !== 'direkt') || varianten(o.h)) { const S = window.__spiel && window.__spiel(); if (S && S.menueAuf) S.menueAuf(); zeichne(); return; }
    tue(o.h, null, o.wo === 'person' ? null : o.ziel); zeichne();
  }, true);

  window.__aktionenEintraege = eintraege;
  window.__aktionen = () => ({ T, A, alle, oberstes, hierZahl, ortAngebote, varianten, gebot, tue: (h, v, z) => tue(h, v, z), letzte: () => letzte, zeichne });
})();
