// THE BLOCK – Probe Taxi (ÖPNV II, Teil 9b) im Motor (Gamedesign-Lauf 11, 26.11.2026, Auftrag 2026-11-26-1523-gamedesign; Bauzettel docs/plan/bauzettel-taxi-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach mitfahren_probe.js und hängt den Kern Taxi an Verkehr, Geld, Polizei I (Zellen, Fahndung) und ÖPNV I (Halte).
// Alles Sichtbare ist PLATZHALTER: stehende Taxis sind Kästen in Taxi-Farbe, freie Taxis tragen einen hellen Kasten als Dachschild, Zettel mit Text, Knöpfe im Entwickler-Menü.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), ge = window.__geld && window.__geld();
  if (!k || !k.V || !window.K3 || !window.K3.Taxi3 || !D.k3oe) { window.__taxi = () => null; return; }
  const { Taxi, probelauf } = window.K3.Taxi3, W = k.W, V = k.V;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const stufe = () => { const pz = window.__polizei && window.__polizei(); return pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0; };
  const im_bus = () => { const m = window.__mitfahren && window.__mitfahren(); return !!(m && m.M && m.M.fahrt); };
  const tel = (D.k3p && D.k3p.telefone) || [];
  const T = new Taxi({ verkehr: V, geld: ge && ge.g, sichtbar: sicht, telefone: tel, staende: Taxi.staende_aus(D.k3oe), viertel: D.k3v.viertel,
    fahndung: stufe, im_auto: () => typeof imAuto !== 'undefined' && !!imAuto, im_bus, sprung: () => k.sprung() });
  W.melde_an('taxi', 'folgen', T); T.verbinde(W);
  // nicht Bus und Taxi zugleich (zweiter Prüfer): der Kern Mitfahren fragt nur „im Auto?“ – in der Probe zählt das Taxi dazu (mitfahren.js unverändert)
  { const mf = window.__mitfahren && window.__mitfahren(); if (mf && mf.M) { const alt = mf.M.im_auto; mf.M.im_auto = () => alt() || !!T.fahrt; } }
  let meldung = '', drin = false, wahl = null;
  const dm = pf => (pf / 100).toFixed(2).replace('.', ',') + ' DM';
  W.ereignisse.hoere(e => {
    const d = e.daten || {};
    if (e.art === 'taxi_haelt') meldung = 'Taxi steht bereit (bis 5 m heran, dann einsteigen)';
    else if (e.art === 'taxi_kommt') meldung = 'Taxi kommt (' + (d.wie === 'anruf' ? 'von der Zentrale geschickt' : 'gewunken') + ', rund ' + d.m + ' m Weg)';
    else if (e.art === 'taxi_kein') meldung = 'Zentrale: kein Taxi frei';
    else if (e.art === 'taxi_fahrt_ende') meldung = 'Ausgestiegen (' + ({ ziel: 'am Ziel', unterwegs: 'unterwegs', vorgespult: 'vorgespult', verloren: 'Taxi weg', vor_abfahrt: 'vor der Abfahrt' }[d.grund] || d.grund) + ') – ' + (d.pf ? dm(d.pf) + (d.bezahlt ? ' bezahlt' : ' NICHT bezahlt (offen)') : 'nichts zu zahlen') + ', ' + d.m + ' m';
  }, ['taxi_haelt', 'taxi_kommt', 'taxi_kein', 'taxi_fahrt_ende']);
  // Figur an den Spieler des Kerns: während der Fahrt jedes Bild, nach dem Aussteigen einmal (der Kern setzt den Ausstiegsort)
  const figur = () => { const sp = window.__sp; if (!sp) return; if (T.fahrt || drin) { sp.x = W.spieler.x; sp.z = W.spieler.y; sp.y = 0; sp.vy = 0; sp.luft = false; } drin = !!T.fahrt; };
  // die Bildschleife setzt vor jedem Vorlauf den Spieler der Welt auf die Figur – während der Fahrt zuerst auf das Taxi (Lehre Lauf 10)
  const vorlauf = W.vorlauf.bind(W);
  W.vorlauf = (echt) => { const f = T.fahrt; if (f) { const a = f.taxi.a; if (a && V.autos.includes(a)) T.setze_spieler(a); else if (f.zustand === 'steht') { const p = T.pid.get(f.taxi.platz); W.spieler.x = p.x; W.spieler.y = p.y; } } const r = vorlauf(echt); figur(); return r; };
  const vorher = window.__k3zeichne;
  let gezeichnet = 0, schilder = 0;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0; schilder = 0;
    for (const m of T.stehende()) { if (Math.abs(m.x - eye[0]) + Math.abs(m.y - eye[2]) > 400) continue; kasten(m.x, bodenY(m.x, m.y), m.y, m.a + Math.PI / 2, 4.6, 1.8, 1.45, [0.93, 0.86, 0.6]); kasten(m.x, bodenY(m.x, m.y) + 1.45, m.y, m.a + Math.PI / 2, 0.5, 0.25, 0.18, [1, 0.97, 0.75]); gezeichnet++; }
    for (const a of V.autos) { if (!T.frei(a)) continue; const q = V.koerper(a); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 300) continue; kasten(q.x, bodenY(q.x, q.y) + 1.45, q.y, q.a + Math.PI / 2, 0.5, 0.25, 0.18, [1, 0.97, 0.75]); schilder++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:290px;display:none;max-width:360px;font-size:12px'; zl.id = 'tzettel'; document.body.appendChild(zl);
  const uhr = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const antwort = (r, gut) => { meldung = r && r.ok ? gut(r) : 'geht nicht: ' + (r ? r.grund : '?'); figur(); };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Taxi (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Taxi winken (freies Taxi in Sicht, bis 120 m)', () => antwort(T.winken(), r => 'gewunken – Taxi hält am Platz ' + r.platz + ' (' + Math.round(r.m) + ' m Weg)'));
    knopf('Taxi rufen (an der Telefonzelle, bis 3 m)', () => antwort(T.anrufen(), r => 'Zentrale angerufen von Zelle ' + r.zelle + ' – ein Taxi wird geschickt'));
    knopf('Einsteigen (bis 5 m am stehenden Taxi)', () => antwort(T.einsteigen(), r => 'eingestiegen in ' + r.taxi + ' – Ziel wählen'));
    wahl = document.createElement('select'); wahl.style.cssText = 'font:inherit;margin:2px'; wahl.innerHTML = T.ziele().map(z => '<option value="' + z.id + '">' + z.name + '</option>').join(''); box.appendChild(wahl);
    knopf('Losfahren zum gewählten Ziel', () => antwort(T.fahre(wahl.value), r => 'fährt nach ' + (T.zielliste.find(z => z.id === r.ziel) || {}).name));
    knopf('Aussteigen (Taxi steht oder fährt langsam)', () => antwort(T.aussteigen(), r => 'ausgestiegen – ' + (r.pf ? dm(r.pf) : 'nichts')));
    knopf('Vorspulen bis zum Ziel', () => antwort(T.vorspulen(), r => 'vorgespult bis ' + uhr(r.t) + ' – ' + dm(r.pf) + (r.bezahlt ? '' : ' (offen)')));
    knopf('Zettel Taxi an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    const f = T.fahrt, sp = W.spieler, nahe = T.taxi_bei(sp.x, sp.y, 25), st = T.staende.find(s => Math.hypot(s.x - sp.x, s.y - sp.y) < 90), gerufen = T.taxis.find(x => x.kunde && x.zustand === 'kommt');
    if (zl.dataset.aus || (!f && !nahe && !st && !gerufen && !T.ruf && !meldung)) { zl.style.display = 'none'; return; }
    let s = '<b>Taxi (Probe)</b> <small>(Platzhalter)</small><br>';
    if (f) { const Z = T.zielliste.find(z => z.id === f.ziel); s += 'Im Taxi ' + f.taxi.id + ' · ' + (f.zustand === 'steht' ? 'steht – Ziel wählen' : 'fährt nach ' + (Z ? Z.name : '?') + (f.nacht ? ' (Nachttarif)' : '')) + '<br>';
      if (f.zustand === 'faehrt') s += 'Zähler: ' + dm(T.preis(f.m, f.nacht)) + ' (' + Math.round(f.m) + ' m)' + (stufe() ? ' · Vorspulen gesperrt (Fahndung)' : '') + '<br>'; }
    else { if (gerufen) { const q = gerufen.a && V.lage(gerufen.a); s += 'Taxi kommt' + (q ? ', noch ' + Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)) + ' m Luftlinie' : '') + '<br>'; }
      if (T.ruf) s += 'Zentrale sucht ein Taxi …<br>'; if (nahe) s += 'Taxi steht ' + Math.round(Math.hypot(T.pid.get(nahe.platz).x - sp.x, T.pid.get(nahe.platz).y - sp.y)) + ' m entfernt<br>'; if (st) s += st.name + ' (zwei Plätze)<br>'; }
    s += '<small>Tarif 3,00 DM + 1,93 DM/km (22–6 Uhr 2,10 DM/km) · Bargeld ' + (ge && ge.g ? dm(ge.g.stand('sp:bar').s + ge.g.stand('sp:bar').w) : '–') + (T.offen_pf ? ' · offen ' + dm(T.offen_pf) : '') + (stufe() > 1 ? ' · <b>Fahndung: kein Taxi hält</b>' : '') + '</small>';
    if (meldung) s += '<br><small>' + meldung + '</small>';
    zl.innerHTML = s; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__taxiZeichne = zeichne;
  window.__taxi = () => ({ T, W, V, meldung: () => meldung, gezeichnet: () => gezeichnet, schilder: () => schilder,
    probe: (netz) => probelauf(window.K3, window.K3.Verkehr3, window.K3.Taxi3, window.K3.Geld3, netz || D.k3v.netz, D.k3oe, D.k3g, tel, D.k3v.viertel) });
})();
