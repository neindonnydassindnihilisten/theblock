// THE BLOCK – Menü-Schicht in der Spieldatei: Hauptmenü, Pause, Einstellungen, Speichern als abgerissene Seite (Strang M, Paket U1; Auftrag 2026-12-09-0818-u1;
// Bauzettel docs/plan/bauzettel-menue-mh.md). Nur in der Spielfassung mit MH_M=1 (welt3.py, Block „MH-M U1“), nach dem Kern src/k3/menue.js und nach allen anderen Schichten;
// der frühe Teil tools/karte3/menue_frueh.js steht vor allen Skripten (Tastenwächter, Ton-Regler, Welt angehalten).
// Keine eigene Spielregel: Menüs und Befehle kommen aus dem Kern menue.js, ob gespeichert werden darf, sagt spielstand.js (Probe A11, a11.sp); Laden nur in die frische Welt.
// Aussehen (Papier, Buntstift-Schrift wie spiel_ui.js, abgerissene Kante, Reste am Rand) und alle Texte sind Platzhalter, kippbar (wahlen-m.md W-U1-…).
// ?menueGegenprobe=<art> verfälscht absichtlich (nur für test/k3-menue-welt.cjs): start, pause, tasten (im frühen Teil), seite, aufl; U3c: stat_seite (kein Grundstock in der Seite), stat_laden (Basis nach dem Laden nicht gesetzt) – test/k3-statistik-welt.cjs.
(function () {
  'use strict';
  if (window.__menue) return;
  const M3 = window.K3 && window.K3.Menue3, k = window.__k3 && window.__k3();
  // ohne Schicht nie eine angehaltene Welt zurücklassen (der frühe Teil hat sie angehalten; zweiter Prüfer U1, Befund 21)
  const los = () => { window.__pause = false; window.__menueSchicht = null; if (window.__menueTon) window.__menueTon.halt(false); };
  if (!window.__menueAn || !M3 || !k || !k.W) { if (window.__menueAn) los(); window.__menue = () => null; return; }
  try {
  const W = k.W, GEGEN = window.__menueGegen || '';
  const SCHL_E = 'theblock-menue-einst', SCHL_B = 'theblock-menue-seiten';
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const A = typeof window.__ausbauA === 'function' ? window.__ausbauA() : null, Sp = A && A.a11 ? A.a11.sp : null;
  const lies = s => { try { return localStorage.getItem(s); } catch (e) { return null; } };
  let einst = M3.lies_einst(lies(SCHL_E)), buch = M3.lies_buch(lies(SCHL_B)), meldung = '', laedt = false;
  // MH-M U3c Anfang: Fortschritt (statistik.js) – Welt der Aktionsschicht; Basis der Taten (seit Ü1 als Teil „statistik“ im Spielstand, Bauzettel bauzettel-speicherweg-mh.md)
  const St = window.K3 && window.K3.Statistik3, stT = () => { const f = window.__aktionen, a = f && f(); return a && a.T ? a.T : null; };
  const statH = { basis: {} };   // MH-M Ü1: Halter der Basis – der Spielstand schreibt ihn beim Laden (spielstand.js teil_statistik)
  // MH-M U3c Ende
  // MH-M K1b: Basis (basis_schicht.js vor dieser Schicht)
  const BGEGEN = new URLSearchParams(location.search).get('basisGegenprobe') || '';
  const baK = () => (window.__basis ? window.__basis() : null);
  // MH-M K2b: Growhaus (growhaus_schicht.js vor dieser Schicht)
  const GGEGEN = new URLSearchParams(location.search).get('growhausGegenprobe') || '';
  const ghK = () => (window.__growhaus ? window.__growhaus() : null);
  // MH-M K3b: Bausystem (bau_schicht.js vor dieser Schicht)
  const BAUGEGEN = new URLSearchParams(location.search).get('bauGegenprobe') || '';
  const bauK = () => (window.__bau ? window.__bau() : null);
  const basisNeu = () => { if (window.__basisNeu) window.__basisNeu(); else window.__basisNeuWunsch = true; };
  // frisch wie der Spielstand es sieht (Runde 0 und kein Besitz; zweiter Prüfer U1, Befund 5)
  const frisch = () => (Sp && typeof Sp._frisch === 'function' ? Sp._frisch() : (W.runde || 0) === 0);
  const m = new M3.Menue({ zustand: 'haupt', einst, frisch, buch: () => buch, kann_speichern: () => (Sp ? Sp.kann() : { ok: false, grund: 'kein_spielstand' }) });

  // ---------- Einstellungen anwenden und behalten ----------
  function anwenden() {
    if (GEGEN !== 'aufl') window.__aufl = einst.grafik.aufl;
    if (window.__menueTon) window.__menueTon.setze(einst.ton.stumm ? 0 : einst.ton.gesamt);
  }
  function einstSchreiben(n) { einst = n; m.einst = n; try { localStorage.setItem(SCHL_E, JSON.stringify(n)); } catch (e) { meldung = '[Einstellungen nicht gespeichert: Speicher voll]'; } anwenden(); }
  anwenden();

  // ---------- Seitenbuch: jede Speicherung eine Seite (Hülle um Sp.speichere – auch Handlung „Speichern“ und Probe A11) ----------
  const zwei = n => String(n).padStart(2, '0');
  const jetzt = () => { const d = new Date(); return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate()) + ' ' + zwei(d.getHours()) + ':' + zwei(d.getMinutes()); };
  const spielzeit = t => 'Tag ' + (Math.floor(t / 86400) + 1) + ', ' + zwei(Math.floor(t % 86400 / 3600)) + ':' + zwei(Math.floor(t % 3600 / 60));
  const dm = pf => pf == null ? '–' : (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  function buchSchreiben(b) {
    // Speicher voll: die älteste volle Seite wird zum Rest, bis es passt (Bauzettel Annahme 3)
    for (;;) {
      try { localStorage.setItem(SCHL_B, JSON.stringify(b)); buch = b; return true; } catch (e) {
        const v = Object.keys(b.staende).map(Number).sort((x, y) => x - y); if (v.length <= 1) { meldung = '[Speicher des Browsers voll – Seite nicht behalten]'; return false; }
        b = JSON.parse(JSON.stringify(b)); delete b.staende[v[0]];
      }
    }
  }
  function neueSeite(stand, o) {
    const bar = stand.teile && stand.teile.geld ? stand.teile.geld.toepfe.find(t => t.id === 'sp:bar') : null;
    const r = M3.seite_neu(buch, stand, { echt: jetzt(), bar_pf: bar ? bar.s + bar.w : null, ruf: stand.teile && stand.teile.aufstieg ? stand.teile.aufstieg.ruf : null,
      wohnung: (stand.teile && stand.teile.immobilien && stand.teile.immobilien.wohnungen.map(w => w.id).join(', ')) || null, entw: !!(o && o.entwickler) });   /* MH-M Ü1: Kesselhaus, Growhaus, Bauen und Fortschritt stehen im Spielstand selbst (Block zusatz), nicht mehr in der Seite */
    if (!buchSchreiben(r.buch)) { if (m.zustand === 'spiel') fuehre(m.zurueck()); else zeichne(); return; }
    m.zeige_seite(r.nr); oeffne();
  }
  // MH-M Ü1 Anfang (Auftrag 2026-12-10-0719-ue1, Bauzettel docs/plan/bauzettel-speicherweg-mh.md): ein Speicherweg – Leben, Kesselhaus, Growhaus, Bauen und Fortschritt
  // melden sich am Spielstand an (lesen, prüfen, schreiben; spielstand.js Block zusatz). Die Seite trägt keine Teilzustände mehr; Laden geht nur über Sp.lade.
  // Gegenproben der alten Welttests bleiben wirksam: …Gegenprobe=seite / stat_seite → Kern nicht angemeldet; …=laden / stat_laden → Kern liest, schreibt aber nicht.
  const SP3 = window.K3 && window.K3.Spielstand3;
  if (Sp && SP3 && typeof Sp.anmelden === 'function') {
    const le = window.__leben && window.__leben(), Ba = baK(), Gh = ghK(), Bk = bauK(), sw = window.__schuss && window.__schuss(), nk = window.__nahkampf && window.__nahkampf();
    const leer = { anfang: null, einstieg: { aktiv: false, erledigt: [] }, lager: { waffen: [], ware: {}, mun: {} }, kleider: [] };
    const UGEGEN = new URLSearchParams(location.search).get('ue1bGegenprobe') || '', ahK = UGEGEN === 'seite' ? null : window.__autohaendler && window.__autohaendler(), ivK = UGEGEN === 'seite' ? null : window.__inventar && window.__inventar();   /* MH-M Ü1b: eigene Autos und Inventar (Auftrag 2026-12-10-0818-ue1b) */
    SP3.melde_kerne_an(Sp, { L: le && le.L, Q: Sp.T.Q || (sw && sw.Q), Sw: sw && sw.S, K: nk && nk.K, AH: ahK && ahK.AH, I: ivK && ivK.I, Im: Sp.T.Im, Ba: BGEGEN === 'seite' ? null : Ba, Gh: GGEGEN === 'seite' ? null : Gh, Bau: BAUGEGEN === 'seite' ? null : Bk }, {
      basis: () => Ba.zustand_schreibe(leer),
      growhaus: () => { if (window.__growhausSchicht) Gh.zustand_schreibe(window.__growhausSchicht.neu()); },
      bauen: () => { if (window.__bauSchicht) Bk.zustand_schreibe(window.__bauSchicht.neu()); } });
    if (GGEGEN === 'laden' && Sp.zusatz.has('growhaus')) Sp.zusatz.get('growhaus').schreibe = () => ({ ok: true });
    if (BAUGEGEN === 'laden' && Sp.zusatz.has('bauen')) Sp.zusatz.get('bauen').schreibe = () => ({ ok: true });
    if (St && stT() && GEGEN !== 'stat_seite') { const t = SP3.teil_statistik(St, stT(), statH); if (GEGEN === 'stat_laden') t.schreibe = () => ({ ok: true }); Sp.anmelden('statistik', t); }
    // nach jedem Laden (Seite des Menüs oder Probe A11): Schichten auf den geladenen Stand setzen (Blatt zu, Kästen neu)
    const origU = Sp.lade.bind(Sp);
    Sp.lade = S => { const r = origU(S); if (r && r.ok) { if (window.__basisSchicht) window.__basisSchicht.nachLaden(); if (window.__bauSchicht) window.__bauSchicht.nachLaden(); } return r; };
  }
  // alte Seiten (Fassung 4, vor Ü1) trugen Kesselhaus, Growhaus, Bauen und Fortschritt in der Seite: einmal übernehmen, wenn der Teil sie annimmt (zweiter Prüfer Ü1, Befund 6)
  function alteSeite(S, se) {
    if (!S || S.fassung !== 4 || !se || !Sp || !Sp.zusatz) return;
    for (const [k, f] of [['basis', 'ba'], ['growhaus', 'gh'], ['bauen', 'bau'], ['statistik', 'stat']]) { const t = Sp.zusatz.get(k), d = se[f]; if (t && d && typeof d === 'object') { let g = false; try { g = t.pruefe(d); } catch (e) { g = false; } if (g) t.schreibe(JSON.parse(JSON.stringify(d))); } }
    if (window.__basisSchicht) window.__basisSchicht.nachLaden(); if (window.__bauSchicht) window.__bauSchicht.nachLaden();
  }
  // Probe A11 „Laden (Seite neu)“ lädt beim Start vor dieser Schicht – sie wartet darauf, bis die Kerne hier angemeldet sind (zweiter Prüfer Ü1, Befund 1)
  if (typeof window.__a11LadeSpaet === 'function') { const f = window.__a11LadeSpaet; window.__a11LadeSpaet = null; f(); }
  // MH-M Ü1 Ende
  if (Sp && typeof Sp.speichere === 'function') {
    const orig = Sp.speichere.bind(Sp);
    Sp.speichere = o => { const r = orig(o); if (r && r.ok && GEGEN !== 'seite') neueSeite(r.stand, o); return r; };
  }

  // ---------- Darstellung ----------
  const css = document.createElement('style');
  css.textContent = `#menueGrund{position:fixed;inset:0;z-index:1000;background:rgba(24,20,14,.55);display:none;font-family:${HAND};color:#2a2520}
#menueBlatt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-.6deg);width:min(460px,86vw);max-height:84vh;overflow:auto;padding:28px 34px 34px;
 background:#efe6d2;box-shadow:0 10px 30px rgba(0,0,0,.45);border:1px solid #c8b99a;
 background-image:repeating-linear-gradient(0deg,transparent 0 27px,rgba(90,110,140,.13) 27px 28px)}
#menueBlatt h1{margin:0 0 2px;font-size:40px;letter-spacing:.06em}#menueBlatt .unter{margin:0 0 18px;font-size:15px;color:#6b5f50}
#menueBlatt h2{margin:0 0 14px;font-size:24px}
#menueBlatt .e{display:flex;justify-content:space-between;gap:12px;padding:5px 8px;font-size:21px;cursor:pointer;border-radius:3px}
#menueBlatt .e.sel{background:rgba(196,60,40,.16);outline:2px solid rgba(160,50,30,.55)}
#menueBlatt .e.aus{color:#9a8f80;cursor:default}#menueBlatt .e .grund{font-size:13px;align-self:center}
#menueBlatt .e .wert{font-size:15px;color:#4c5c78;align-self:center}#menueBlatt .reiter{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
#menueBlatt .reiter .e{font-size:16px;padding:3px 8px}#menueBlatt .reiter .e.an{background:rgba(76,92,120,.18)}
#menueBlatt .hinweis{margin-top:14px;font-size:13px;color:#6b5f50}
#menueBlatt.breit{width:min(820px,94vw)}#menueBlatt .fs{columns:2;column-gap:28px}#menueBlatt .fs>div,#menueBlatt .fs h3{break-inside:avoid}#menueBlatt .fs h3{margin:12px 0 4px;font-size:19px;border-bottom:1px solid rgba(90,80,60,.35)}#menueBlatt .fs .z{display:flex;justify-content:space-between;font-size:16px;padding:1px 8px}#menueBlatt .fs .z b{font-weight:normal;color:#4c5c78}
#menueSeite{position:absolute;left:50%;top:50%;transform:translate(-60%,-50%);width:min(380px,60vw);display:none}
#menueSeite .blatt{position:relative;padding:26px 28px 40px;background:#f3ead6;box-shadow:0 8px 24px rgba(0,0,0,.45);transform:rotate(1.2deg);
 clip-path:polygon(0 0,100% 0,100% 92%,94% 95%,88% 91%,81% 96%,74% 92%,66% 97%,59% 92%,51% 96%,44% 91%,37% 96%,29% 92%,22% 97%,14% 92%,7% 96%,0 93%)}
#menueSeite .blatt b{font-size:22px}#menueSeite .blatt div{font-size:16px;margin-top:4px}#menueSeite .blatt .e{margin-top:16px;font-size:19px;cursor:pointer;padding:4px 8px;outline:2px solid rgba(160,50,30,.55);background:rgba(196,60,40,.16);display:inline-block}
#menueSeite .reste{position:absolute;left:100%;top:0;display:flex;flex-wrap:wrap;gap:3px;margin-left:8px;width:min(40vw,520px);max-height:80vh;align-content:flex-start}#menueSeite .reste.viele .rest{width:6px;font-size:0;height:110px}
#menueSeite .rest{width:16px;height:150px;background:#ece2cb;box-shadow:0 2px 6px rgba(0,0,0,.35);writing-mode:vertical-rl;font-size:11px;color:#6b5f50;padding:4px 0;
 clip-path:polygon(0 0,100% 0,100% 100%,60% 96%,100% 92%,55% 88%,100% 84%,50% 80%,100% 76%,0 72%)}`;
  document.head.appendChild(css);
  const G = document.createElement('div'); G.id = 'menueGrund';
  G.innerHTML = '<div id="menueBlatt"></div><div id="menueSeite"><div class="blatt"></div><div class="reste"></div></div>';
  document.body.appendChild(G);
  const BL = G.querySelector('#menueBlatt'), SE = G.querySelector('#menueSeite');
  let sel = 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TITEL = { fortschritt: 'Fortschritt', pause: 'Pause', einst: 'Einstellungen', laden: 'Laden', frage: '[Ungespeicherter Fortschritt geht verloren. Sicher?]', beendet: '[Beendet – Fenster schließen]', seite: 'Gespeichert', warte_taste: 'Taste drücken' };
  const GRUND = g => (g === 'nur_rest' ? 'nur noch ein Rest' : g === 'kein_spielstand' ? 'kein Spielstand' : M3.GRUND_T[g] || g);
  function zeichneSeite() {
    const S = buch.seiten, nr = m.zustand === 'seite' ? m.seite_nr : null, s = S.find(q => q.nr === nr) || S[S.length - 1];
    if (!s || m.zustand !== 'seite') { SE.style.display = 'none'; return; }
    SE.style.display = 'block';
    SE.querySelector('.blatt').innerHTML = '<b>Seite ' + s.nr + '</b><div>' + esc(s.echt) + '</div><div>' + spielzeit(s.t) + '</div><div>Ort ' + Math.round(s.ort.x) + ' / ' + Math.round(s.ort.y) + ' m</div><div>Bargeld ' + dm(s.bar_pf) + '</div>' +
      '<div>Ruf ' + (s.ruf ?? '–') + '</div><div>' + (s.wohnung ? 'Wohnung ' + esc(s.wohnung) : '–') + (s.entw ? ' · [Entwickler]' : '') + '</div>' +
      '<div class="e sel" data-menue="zurueck">Zurück</div>' + (meldung ? '<div>' + esc(meldung) + '</div>' : '');
    const R = SE.querySelector('.reste'), alle = S.filter(q => q.nr !== s.nr); R.classList.toggle('viele', alle.length > 20);   /* alle Reste bleiben (Entscheidung 09.12., 00:36); ab 20 schmaler */
    R.innerHTML = alle.reverse().map(q => '<div class="rest" title="Seite ' + q.nr + '">' + q.nr + ' · ' + esc(q.echt.slice(5)) + '</div>').join('');
  }
  // MH-M U3c: Seite „Fortschritt“ – Ruf, Besitz, Sammelsachen, Taten; alles aus statistik.js (keine eigene Zählung)
  const DING = d => '[' + d + ']', ZG = { ruf: 'Ruf fehlt', vorher: 'erst', vielfalt: 'Arten fehlen' };
  function fortschritt() {
    const T = stT(); if (!St || !T) return '<div class="hinweis">[Fortschritt nicht verfügbar]</div>';
    const b = St.lies(T, statH.basis), Z = (t, v) => '<div class="z"><span>' + esc(t) + '</span><b>' + esc(v) + '</b></div>', B = b.besitz, R = b.ruf;
    let h = '<div class="fs">' + Z('Tage in der Stadt', b.tage);
    h += '<h3>Ruf</h3>' + (R ? Z('Ruf', R.ruf) + Z('Arten von Taten mit Ruf', R.arten) +
      (R.geschafft.length ? R.geschafft.map(g => Z('Geschafft ' + DING(g.ding), '×' + g.n)).join('') : Z('Große Dinger geschafft', 0)) +
      (R.naechstes ? Z('Nächstes ' + DING(R.naechstes.ding) + ' ab Ruf ' + R.naechstes.ab, R.naechstes.ok ? 'möglich' : (ZG[R.naechstes.grund] || R.naechstes.grund) + (R.naechstes.fehlt ? ' ' + R.naechstes.fehlt : R.naechstes.vorher ? ' ' + DING(R.naechstes.vorher) : '')) : '') : Z('Ruf', '–'));
    h += '<h3>Besitz</h3>' + Z('Bargeld', dm(B.bar_pf)) + Z('Konto', dm(B.konto_pf)) + Z('Verstecke', dm(B.versteck_pf)) + Z('davon schwarz', dm(B.schwarz_pf)) +
      Z('Wohnungen', B.wohnungen) + Z('Mietshäuser', B.haeuser) + Z('Betriebe', B.betriebe) + Z('Labore', B.labore) + Z('Autos', B.autos);
    h += '<h3>Sammelsachen</h3>' + Z('Tonträger', b.sammlung.tontraeger + ' von ' + b.sammlung.von);
    h += '<h3>Taten</h3>' + b.taten.map(x => Z(x.t, x.geld ? dm(x.n) : x.n)).join('');
    return h + '</div>';
  }
  function zeichne() {
    const z = m.zustand;
    if (z === 'spiel') { G.style.display = 'none'; return; }
    G.style.display = 'block';
    // die gespeicherte Seite steht allein (abgerissenes Blatt mit den Resten am Rand), das Menü-Blatt ist dann weg
    BL.style.display = z === 'seite' ? 'none' : 'block'; BL.classList.toggle('breit', z === 'fortschritt');   /* MH-M U3c */ if (z === 'seite') return zeichneSeite();
    const L = m.eintraege(); if (sel >= L.length) sel = 0;
    const ein = x => '<div class="e' + (x.an ? '' : ' aus') + (L.indexOf(x) === sel ? ' sel' : '') + (x.wert === true ? ' an' : '') + '" data-menue="' + esc(x.id) + '"><span>' + esc(x.t) + '</span>' +
      (!x.an && x.grund ? '<span class="grund">' + esc(GRUND(x.grund)) + '</span>' : '') + (x.wert != null && x.wert !== true && x.wert !== false ? '<span class="wert">' + esc(x.wert) + '</span>' : x.wert === true && !x.id.startsWith('reiter:') ? '<span class="wert">✓</span>' : '') + '</div>';
    let h = z === 'haupt' ? '<h1>THE BLOCK</h1><div class="unter">[Untertitel]</div>' : '<h2>' + esc(TITEL[z] || z) + '</h2>';
    if (z === 'einst') { const R = L.filter(x => x.id.startsWith('reiter:')), Rest = L.filter(x => !x.id.startsWith('reiter:')); h += '<div class="reiter">' + R.map(ein).join('') + '</div>' + Rest.map(ein).join(''); }
    else if (z === 'laden') h += L.length ? L.map(x => { const s = buch.seiten.find(q => 'seite:' + q.nr === x.id); return ein(Object.assign({}, x, { t: x.t + ' · ' + (s ? s.echt + ' · ' + spielzeit(s.t) : '') })); }).join('') : '<div class="hinweis">kein Spielstand</div>';
    else if (z === 'fortschritt') h += L.map(ein).join('') + fortschritt();   // MH-M U3c: Zurück oben (die Seite ist lang; Befund 12)
    else if (z === 'warte_taste') h += '<div class="hinweis">neue Taste für „' + esc((M3.GRUND.find(g => g.code === m.warte) || {}).t || m.warte) + '“ – Esc bricht ab; Esc und 1–4 sind fest</div>';
    else h += L.map(ein).join('');
    if (meldung) h += '<div class="hinweis">' + esc(meldung) + '</div>';
    if (window.__fehler) h += '<div class="hinweis">[Fehler beim Laden der Welt: ' + esc(window.__fehler) + ']</div>';
    h += '<div class="hinweis">W/S oder Pfeile · Enter wählen · Esc zurück</div>';
    BL.innerHTML = h; zeichneSeite();
  }
  // Klicks bei offenem Menü fängt der frühe Teil in der Erfassung ab (kein Klick erreicht Motor oder andere Schichten) und gibt sie hierher
  function klick(e) { const d = e.target && e.target.closest ? e.target.closest('[data-menue]') : null; if (!d || !G.contains(d)) return; const L = m.eintraege(), i = L.findIndex(x => x.id === d.dataset.menue); if (i >= 0) sel = i; fuehre(m.waehle(d.dataset.menue)); }

  // ---------- Befehle ausführen ----------
  const tastenLos = () => { if (window.__taste) for (const t in window.__taste) window.__taste[t] = 0; };
  function oeffne() { tastenLos(); window.__pause = einst.pause_haelt_welt; if (window.__menueTon) window.__menueTon.halt(true); if (document.pointerLockElement) document.exitPointerLock(); sel = 0; zeichne(); }
  function schliesse() { tastenLos(); meldung = ''; window.__pause = !!(window.__basisSchicht && window.__basisSchicht.offen());   /* MH-M K1b: unter dem Ladeblatt steht die Welt weiter (zweiter Prüfer K1b, Befund 4) */ if (window.__menueTon) window.__menueTon.halt(false); zeichne(); }
  // Startsicht – außer die Adresse nennt eine Sicht (?m=, Werkzeug; zweiter Prüfer U1, Befund 11)
  function starte() { if (window.__sicht && !new URLSearchParams(location.search).has('m')) window.__sicht(einst.sicht.start); schliesse(); }
  function ladeStand(nr) {
    const S = M3.voll(buch, nr); if (!S || !Sp) { meldung = '[Seite ' + nr + ' nicht ladbar]'; m.zustand = 'haupt'; return zeichne(); }
    let r; try { r = Sp.lade(S); } catch (e) { r = { ok: false, grund: e.message }; }
    if (!r.ok) { meldung = '[Laden: ' + GRUND(r.grund) + ']'; m.zustand = 'haupt'; return zeichne(); }
    // MH-M Ü1: die Basis des Fortschritts setzt Sp.lade selbst (Teil „statistik“ im Spielstand); alte Seiten einmal übernehmen
    alteSeite(S, buch.seiten.find(q => q.nr === nr));
    // die Figur an den Ort des Stands erst, wenn der Motor fertig geladen hat (sonst stellt ihn der Start zurück); bis dahin steht die Welt
    laedt = true;
    const stelle = (n = 0) => { if (window.__fertig && window.__sp) { window.__sp.x = S.ort.x; window.__sp.z = S.ort.y; laedt = false; starte(); } else if (n < 6000 && !window.__fehler) setTimeout(() => stelle(n + 1), 100); else { laedt = false; meldung = '[Laden: Welt nicht fertig geladen]'; m.zustand = 'haupt'; oeffne(); } };
    stelle();
  }
  function fuehre(b) {
    if (!b) return zeichne();
    switch (b.art) {
      case 'start': starte(); return basisNeu();   // MH-M K1b: Neues Spiel startet den Anfang
      case 'weiter': return schliesse();
      case 'pause': return oeffne();
      case 'hauptmenue': meldung = ''; sel = 0; return oeffne();
      case 'beenden': return oeffne();
      case 'einst': einstSchreiben(b.einst); return zeichne();
      case 'fehler': meldung = '[Taste nicht möglich: ' + b.grund + ']'; return zeichne();
      case 'speichern': { const r = Sp ? Sp.speichere() : { ok: false, grund: 'kein_spielstand' }; if (!r.ok) meldung = '[Speichern: ' + GRUND(r.grund) + ']'; return zeichne(); }
      case 'laden': return ladeStand(b.nr);
      case 'neu_laden': location.hash = b.ziel === 'neu' ? '#menue-neu' : '#menue-laden=' + b.nr; location.reload(); return;
    }
    zeichne();
  }
  // Tasten bei offenem Menü (vom Wächter im frühen Teil, vor allen anderen Schichten)
  function taste(e) {
    if (m.zustand === 'warte_taste') { if (!e.repeat) fuehre(m.taste(e.code)); return; }
    const L = m.eintraege(), n = L.length;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') { sel = n ? (sel - 1 + n) % n : 0; zeichne(); }
    else if (e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'Tab') { sel = n ? (sel + 1) % n : 0; zeichne(); }
    else if (!e.repeat && (e.code === 'Enter' || e.code === 'Space') && L[sel]) fuehre(m.waehle(L[sel].id));
    else if (!e.repeat && e.code === 'Escape') { const b = m.zurueck(); sel = 0; fuehre(b); }
  }
  // Pause aus dem Spiel: Esc (P gehört der Geld-Probe; zweiter Prüfer U1, Befund 2). Spät eingehängt: Menü L, Karte und Drinnen-Ansicht fangen Esc vorher selbst ab
  // und schließen sich nur. Esc wird hier angehalten, damit keine Taste im Motor gedrückt hängen bleibt (Befund 25). Während ein Stand nach dem Neuladen lädt: keine Pause (Befund 22).
  addEventListener('keydown', e => {
    if (m.zustand !== 'spiel' || e.repeat || laedt) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fuehre(m.zurueck()); }
  }, true);
  window.__menueSchicht = { offen: () => m.zustand !== 'spiel', taste, klick, einst: () => einst };

  // ---------- Start ----------
  const h = location.hash;
  if (h === '#menue-neu') { history.replaceState(null, '', location.pathname + location.search); m.zustand = 'spiel'; starte(); basisNeu(); }
  else if (/^#menue-laden=\d+$/.test(h)) { history.replaceState(null, '', location.pathname + location.search); const nr = +h.slice(13); m.zustand = 'spiel'; ladeStand(nr); }
  else if (GEGEN === 'start') { m.zustand = 'spiel'; starte(); }          // Gegenprobe: ohne Hauptmenü beim Start
  else zeichne();

  window.__menue = () => ({ m, statBasis: () => statH.basis, buch: () => buch, einst: () => einst, ton: () => (window.__menueTon ? window.__menueTon.regler() : []), fuehre, zeichne, laedt: () => laedt });
  } catch (x) { los(); window.__menue = () => null; throw x; }
})();
