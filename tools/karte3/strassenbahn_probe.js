// THE BLOCK – Probe Straßenbahn (ÖPNV II, Teil 9c) im Motor (Gamedesign-Lauf 12, 26.11.2026, Auftrag 2026-11-26-1826-gamedesign; Bauzettel docs/plan/bauzettel-strassenbahn-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach oepnv_probe.js, mitfahren_probe.js und taxi_probe.js: hängt den Kern Straßenbahn an Verkehr,
// Geld und den Bus-Kern (gemeinsame Fahrscheine) und eine zweite Instanz von Mitfahren an die Bahn.
// Alles Sichtbare ist PLATZHALTER: der Wagen ist der lange Kasten des Motors mit hellem Dachstreifen, die Haltestelle eine helle Säule, Zettel mit Text,
// Knöpfe im Entwickler-Menü. Linien- und Haltnamen sind Platzhalter (T1-H01 …).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), ge = window.__geld && window.__geld(), oe = window.__oepnv && window.__oepnv();
  if (!k || !k.V || !oe || !window.K3 || !window.K3.Strassenbahn3 || !window.K3.Mitfahren3 || !D.k3sb) { window.__strassenbahn = () => null; return; }
  const { Strassenbahn, probelauf } = window.K3.Strassenbahn3, { Mitfahren } = window.K3.Mitfahren3, W = k.W, V = k.V, O = oe.O;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const S = Strassenbahn({ oepnv_kern: window.K3.Oepnv3, verkehr: V, geld: ge && ge.g, daten: D.k3sb, sichtbar: sicht, scheine_von: O });
  W.melde_an('strassenbahn', 'folgen', S); S.verbinde(W);
  const stufe = () => { const pz = window.__polizei && window.__polizei(); return pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0; };
  const mf = window.__mitfahren && window.__mitfahren(), tx = window.__taxi && window.__taxi();
  const im_bus = () => !!(mf && mf.M && mf.M.fahrt), im_taxi = () => !!(tx && tx.T && tx.T.fahrt);
  const M = new Mitfahren({ oepnv: S, verkehr: V, geld: ge && ge.g, fahndung: stufe, im_auto: () => (typeof imAuto !== 'undefined' && !!imAuto) || im_bus() || im_taxi(), sprung: () => k.sprung() });
  W.melde_an('mitfahren_tram', 'folgen', M); M.verbinde(W);
  // umgekehrt: in der Bahn kein Bus und kein Taxi
  if (mf && mf.M) { const alt = mf.M.im_auto; mf.M.im_auto = () => alt() || !!M.fahrt; }
  if (tx && tx.T && tx.T.im_bus) { const alt = tx.T.im_bus; tx.T.im_bus = () => alt() || !!M.fahrt; }
  let meldung = '', drin = false, gezeichnet = 0, schilder = 0, wahl = null, wahl_alt = '';
  const figur = () => { const sp = window.__sp; if (drin && !M.fahrt && !/ausgestiegen|vorgespult/i.test(meldung)) { const h = hier(); meldung = 'Ausgestiegen' + (h ? ' an ' + h.id : ''); } if (!sp) return; if (M.fahrt || drin) { sp.x = W.spieler.x; sp.z = W.spieler.y; sp.y = 0; sp.vy = 0; sp.luft = false; } drin = !!M.fahrt; };
  const vorlauf = W.vorlauf.bind(W);
  W.vorlauf = (echt) => { const f = M.fahrt; if (f && f.bus.a && V.autos.includes(f.bus.a)) M.setze_spieler(f.bus); const r = vorlauf(echt); figur(); return r; };
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0; schilder = 0;
    for (const a of V.autos) { if (a.typ !== 'tram') continue; const q = V.koerper(a); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 500) continue;
      kasten(q.x, bodenY(q.x, q.y) + 2.9, q.y, q.a + Math.PI / 2, a.l - 0.4, 2.1, 0.22, a.dienst === false ? [0.5, 0.5, 0.5] : [0.92, 0.9, 0.82]); gezeichnet++; }
    const gez = new Set();
    for (const h of S.halte.values()) { const key = h.sx + ',' + h.sy; if (gez.has(key) || Math.abs(h.sx - eye[0]) + Math.abs(h.sy - eye[2]) > 220) continue; gez.add(key);
      kasten(h.sx, bodenY(h.sx, h.sy), h.sy, 0, 0.18, 0.18, 2.4, [0.85, 0.85, 0.8]); kasten(h.sx, bodenY(h.sx, h.sy) + 2.4, h.sy, 0, 0.6, 0.08, 0.6, [0.9, 0.9, 0.85]); schilder++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:290px;display:none;max-width:360px;font-size:12px'; zl.id = 'sbzettel'; document.body.appendChild(zl);
  const uhr = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const hier = () => S.halt_bei(W.spieler.x, W.spieler.y, 12);
  const antwort = (r, gut) => { meldung = r && r.ok ? gut(r) : 'geht nicht: ' + (r ? r.grund : '?'); figur(); };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Straßenbahn (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Nächste Bahn hierher (Straßenbahn, in rund 1 echten Minute)', () => { const h = hier(); if (!h) { meldung = 'keine Haltestelle der Bahn bis 12 m'; return; } const b = S.hierher(h.id); meldung = b ? b.id + ' kommt – erscheint außer Sicht und fährt auf dem Gleis her' : 'jetzt keine Bahn (Betrieb 5–23 Uhr) oder alle Wagen sind schon nah'; });
    knopf('Fahrschein kaufen (Bahn-Automat, 3,20 DM)', () => { const h = S.halt_bei(W.spieler.x, W.spieler.y, S.R.automat_m); meldung = S.kaufe_schein() ? 'Fahrschein gekauft – du hast ' + S.scheine + ' (gilt auch im Bus)' : !h ? 'kein Automat bis 3 m' : !h.automat ? 'an diesem Halt kein Automat (im Wagen kaufen)' : 'zu wenig Bargeld'; });
    knopf('Bahn: einsteigen mit Fahrschein (sonst im Wagen 3,20 DM)', () => antwort(M.einsteigen('schein'), r => 'eingestiegen in ' + r.bus + ' – Schein ' + r.schein));
    knopf('Bahn: einsteigen ohne Fahrschein (schwarz)', () => antwort(M.einsteigen('schwarz'), r => 'eingestiegen in ' + r.bus + ' – schwarz'));
    knopf('Bahn: aussteigen (steht am Halt)', () => antwort(M.aussteigen(), r => 'ausgestiegen an ' + r.halt));
    knopf('Bahn: vorspulen bis zum nächsten Halt', () => antwort(M.vorspulen(M.ziele()[0]), r => 'vorgespult bis ' + r.halt + ', ' + uhr(r.t)));
    knopf('Bahn: vorspulen bis zur Endstelle', () => antwort(M.vorspulen(M.ziele().slice(-1)[0]), r => 'vorgespult bis ' + r.halt + ', ' + uhr(r.t)));
    wahl = document.createElement('select'); wahl.style.cssText = 'font:inherit;margin:2px'; box.appendChild(wahl);
    knopf('Bahn: vorspulen bis zum gewählten Halt', () => antwort(M.vorspulen(wahl.value), r => 'vorgespult bis ' + r.halt + ', ' + uhr(r.t)));
    knopf('Bahn: Kontrolleure immer / normal (4 %)', () => { M.R.p_kontrolle = M.R.p_kontrolle >= 1 ? 0.04 : 1; meldung = 'Kontrolle je Abschnitt ' + Math.round(M.R.p_kontrolle * 100) + ' %'; });
    knopf('Zettel Straßenbahn an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (wahl) { const z = M.ziele().join(); if (z !== wahl_alt) { wahl_alt = z; wahl.innerHTML = M.ziele().map(id => '<option>' + id + '</option>').join(''); } }
    const f = M.fahrt, h = hier();
    if (zl.dataset.aus || (!f && !h && !meldung)) { zl.style.display = 'none'; return; }
    let s = '<b>Straßenbahn (Probe)</b> <small>(Platzhalter; ' + S.linien[0].name + ')</small><br>';
    if (f) { const b = f.bus; s += 'In ' + b.id + ' · eingestiegen ' + f.ein + ' · ' + (b.halt !== null ? 'steht an ' + b.K.halte[b.halt].id : 'fährt') + '<br>';
      s += 'Fahrschein: ' + ({ entwertet: 'entwertet', gekauft: 'im Wagen gekauft', keiner: '<b>keiner (schwarz)</b>', strafe: '60 DM Strafe bezahlt', personalien: 'Personalien aufgenommen' }[f.wie] || f.wie) + '<br>';
      s += '<small>Nächste Halte: ' + M.ziele().join(' · ') + (stufe() ? ' · Vorspulen gesperrt (Fahndung)' : '') + '</small><br>'; }
    else if (h) { const A = S.abfahrten(h.id, W.uhr.t, 3);
      s += 'Haltestelle ' + h.id + (h.ende ? ' (Endstelle)' : '') + ' – Richtung ' + (A[0] ? A[0].richtung : '–') + '<br>' + (A.length ? 'Abfahrt laut Plan: ' + A.map(a => uhr(a.t) + ' <small>(in ' + Math.round((a.t - W.uhr.t) / 30) + ' s)</small>').join(' · ') : 'heute keine Abfahrt mehr (5–23 Uhr)') + '<br>';
      for (const b of S.busse.filter(b => b.modus === 'nah' && b.a)) { const q = V.lage(b.a); s += '<small>' + b.id + ': ' + (b.halt !== null ? 'steht an ' + b.K.halte[b.halt].id : 'fährt, ' + Math.round(Math.hypot(q.x - h.sx, q.y - h.sy)) + ' m von hier') + '</small><br>'; } }
    s += '<small>Fahrscheine (Bus und Bahn): ' + S.scheine + ' · Automat hier: ' + (h && h.automat ? 'ja' : 'nein') + ' · Kontrolle ' + Math.round(M.R.p_kontrolle * 100) + ' % je Abschnitt</small>';
    if (meldung) s += '<br><small>' + meldung + '</small>';
    zl.innerHTML = s; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__strassenbahnZeichne = zeichne;
  window.__strassenbahn = () => ({ S, M, W, V, O, meldung: () => meldung, gezeichnet: () => gezeichnet, schilder: () => schilder,
    probe: () => probelauf(window.K3, window.K3.Verkehr3, window.K3.Oepnv3, window.K3.Geld3, window.K3.Mitfahren3, D.k3v.netz, D.k3sb, D.k3oe, D.k3g) });
})();
