// THE BLOCK – Probe Mitfahren (ÖPNV II, Teil 9a) im Motor (Gamedesign-Lauf 10, 26.11.2026, Auftrag 2026-11-26-1223-gamedesign; Bauzettel docs/plan/bauzettel-mitfahren-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach oepnv_probe.js und hängt den Kern Mitfahren an ÖPNV I, Geld und Polizei I der Probe.
// Alles Sichtbare ist PLATZHALTER: Zettel mit Text, Knöpfe im Entwickler-Menü. Während der Fahrt steht die Figur in der Mitte des Bus-Kastens (wird jedes Bild dorthin gesetzt).
(function () {
  'use strict';
  const oe = window.__oepnv && window.__oepnv(), ge = window.__geld && window.__geld(), k = window.__k3 && window.__k3();
  if (!oe || !k || !window.K3 || !window.K3.Mitfahren3) { window.__mitfahren = () => null; return; }
  const { Mitfahren, probelauf } = window.K3.Mitfahren3, O = oe.O, W = oe.W, V = oe.V;
  const stufe = () => { const pz = window.__polizei && window.__polizei(); return pz && pz.P && pz.P.fahndung ? pz.P.fahndung.stufe || 0 : 0; };
  const M = new Mitfahren({ oepnv: O, verkehr: V, geld: ge && ge.g, fahndung: stufe, im_auto: () => typeof imAuto !== 'undefined' && !!imAuto, sprung: () => k.sprung() });
  W.melde_an('mitfahren', 'folgen', M); M.verbinde(W);
  let meldung = '', drin = false, wahl = null, wahl_alt = '';
  const dm = pf => (pf / 100).toFixed(2).replace('.', ',') + ' DM';
  W.ereignisse.hoere(e => {
    const d = e.daten || {};
    if (e.art === 'kontrolle') meldung = 'FAHRSCHEINKONTROLLE: ' + ({ schein: 'Schein gültig', schon_bezahlt: 'schon bezahlt', strafe: 'schwarz – 60 DM bezahlt', personalien: 'schwarz, zu wenig Geld – Personalien aufgenommen, am nächsten Halt raus' }[d.ergebnis] || d.ergebnis);
    else if (e.art === 'fahrt_ende') meldung = 'Ausgestiegen an ' + (d.halt || '–') + ' (' + ({ selbst: 'selbst', endhalt: 'Endstation', feierabend: 'Betriebsschluss', personalien: 'nach der Kontrolle hinausgesetzt', vorgespult: 'vorgespult', verloren: 'Bus weg' }[d.grund] || d.grund) + ')';
  }, ['kontrolle', 'fahrt_ende']);
  // Figur an den Spieler des Kerns: während der Fahrt jedes Bild, nach dem Aussteigen einmal (der Kern setzt den Ausstiegsort)
  const figur = () => { const sp = window.__sp; if (!sp) return; if (M.fahrt || drin) { sp.x = W.spieler.x; sp.z = W.spieler.y; sp.y = 0; sp.vy = 0; sp.luft = false; } drin = !!M.fahrt; };
  // die Bildschleife setzt vor jedem Vorlauf den Spieler der Welt auf die Figur – während der Fahrt zuerst auf den Bus, danach die Figur auf den Spieler der Welt
  const vorlauf = W.vorlauf.bind(W);
  W.vorlauf = (echt) => { const f = M.fahrt; if (f && f.bus.a && V.autos.includes(f.bus.a)) M.setze_spieler(f.bus); const r = vorlauf(echt); figur(); return r; };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:150px;display:none;max-width:360px;font-size:12px'; zl.id = 'mzettel'; document.body.appendChild(zl);
  const uhr = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const antwort = (r, gut) => { meldung = r && r.ok ? gut(r) : 'geht nicht: ' + (r ? r.grund : '?'); figur(); };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Mitfahren (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Einsteigen mit Fahrschein (entwerten, sonst beim Fahrer 3,20 DM)', () => antwort(M.einsteigen('schein'), r => 'eingestiegen in ' + r.bus + ' – Schein ' + r.schein));
    knopf('Einsteigen ohne Fahrschein (schwarz)', () => antwort(M.einsteigen('schwarz'), r => 'eingestiegen in ' + r.bus + ' – schwarz'));
    knopf('Aussteigen (Bus steht am Halt)', () => antwort(M.aussteigen(), r => 'ausgestiegen an ' + r.halt));
    knopf('Vorspulen bis zum nächsten Halt', () => antwort(M.vorspulen(M.ziele()[0]), r => 'vorgespult bis ' + r.halt + ', ' + uhr(r.t)));
    knopf('Vorspulen bis zur Endstation', () => antwort(M.vorspulen(M.ziele().slice(-1)[0]), r => 'vorgespult bis ' + r.halt + ', ' + uhr(r.t)));
    // Liste der Halte bis zur Endstation (Bauzettel 1.7; zweiter Prüfer 2.5)
    wahl = document.createElement('select'); wahl.style.cssText = 'font:inherit;margin:2px'; box.appendChild(wahl);
    knopf('Vorspulen bis zum gewählten Halt', () => antwort(M.vorspulen(wahl.value), r => 'vorgespult bis ' + r.halt + ', ' + uhr(r.t)));
    knopf('Kontrolleure: immer / normal (4 %)', () => { M.R.p_kontrolle = M.R.p_kontrolle >= 1 ? 0.04 : 1; meldung = 'Kontrolle je Abschnitt ' + Math.round(M.R.p_kontrolle * 100) + ' %'; });
    knopf('Zettel Mitfahren an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (wahl) { const z = M.ziele().join(); if (z !== wahl_alt) { wahl_alt = z; wahl.innerHTML = M.ziele().map(id => '<option>' + id + '</option>').join(''); } }
    const f = M.fahrt, h = O.halt_bei(W.spieler.x, W.spieler.y, 12);
    if (zl.dataset.aus || (!f && !h && !meldung)) { zl.style.display = 'none'; return; }
    let s = '<b>Mitfahren (Probe)</b> <small>(Platzhalter)</small><br>';
    if (f) { const b = f.bus; s += 'Im Bus ' + b.id + ' (' + b.K.name + ') · eingestiegen ' + f.ein + ' · ' + (b.halt !== null ? 'steht an ' + b.K.halte[b.halt].id : 'fährt') + '<br>';
      s += 'Fahrschein: ' + ({ entwertet: 'entwertet', gekauft: 'beim Fahrer gekauft', keiner: '<b>keiner (schwarz)</b>', strafe: '60 DM Strafe bezahlt', personalien: 'Personalien aufgenommen' }[f.wie] || f.wie) + '<br>';
      s += '<small>Nächste Halte: ' + M.ziele().join(' · ') + (stufe() ? ' · Vorspulen gesperrt (Fahndung)' : '') + '</small><br>'; }
    else s += (h ? 'Haltestelle ' + h.id + ' – einsteigen, wenn der Bus hier steht (bis 4 m am Schild)' : '') + '<br>';
    s += '<small>Fahrscheine im Portemonnaie: ' + O.scheine + ' · Bargeld ' + (ge && ge.g ? dm(ge.g.stand('sp:bar').s + ge.g.stand('sp:bar').w) : '–') + (M.offen_pf ? ' · offene Forderung ' + dm(M.offen_pf) : '') + ' · Kontrolle ' + Math.round(M.R.p_kontrolle * 100) + ' % je Abschnitt</small>';
    if (meldung) s += '<br><small>' + meldung + '</small>';
    zl.innerHTML = s; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__mitfahrenZeichne = zeichne;
  window.__mitfahren = () => ({ M, O, W, V, meldung: () => meldung,
    probe: (netz, od) => probelauf(window.K3, window.K3.Verkehr3, window.K3.Oepnv3, window.K3.Geld3, window.K3.Mitfahren3, netz || D.k3v.netz, od || D.k3oe, D.k3g) });
})();
