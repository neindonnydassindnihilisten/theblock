// THE BLOCK – Probe Polizei II im Motor (Gamedesign-Lauf 8, 26.11.2026, Auftrag 2026-11-26-0618-gamedesign; Bauzettel docs/plan/bauzettel-polizei2-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach polizei_probe.js und hängt den Kern Polizei II an Polizei I, Geld und Betriebe der Probe.
// Alles Sichtbare ist PLATZHALTER: Zettel mit Text, Knöpfe im Entwickler-Menü; Kleidung ist ein Merkmal (k0, k1, …, uniform), das Auto ist „K<Nummer>/<Farbe>“.
// In Gewahrsam steht die Figur vor der Wache fest; im Unterschlupf und beim Lackierer bleibt sie an der Tür (der Kern sieht sie dann nicht).
(function () {
  'use strict';
  const pz = window.__polizei && window.__polizei(), ge = window.__geld && window.__geld(), be = window.__betriebe && window.__betriebe();
  if (!pz || !window.K3 || !window.K3.Polizei2K3 || !D.k3p2) { window.__polizei2 = () => null; return; }
  const { Polizei2, probelauf } = window.K3.Polizei2K3, P = pz.P, W = pz.W;
  const FARBEN = typeof AFARBE !== 'undefined' ? AFARBE : null;
  const autoIst = () => (typeof imAuto !== 'undefined' && imAuto) ? imAuto : null;
  const autoInfo = () => { const a = autoIst(); if (!a) return null; const i = typeof karren !== 'undefined' ? karren.indexOf(a) : -1, f = FARBEN ? FARBEN.indexOf(a.f) : 0; return { id: 'K' + i, farbe: Math.max(0, f) }; };
  const Q = new Polizei2(P, { daten: D.k3p2, geld: ge && ge.g, wuerfel: window.K3.wuerfel, auto: autoInfo,
    lackiere: (f, id) => { const i = +String(id).slice(1); if (typeof karren !== 'undefined' && karren[i] && FARBEN) karren[i].f = FARBEN[f % FARBEN.length]; },
    tempo: () => { const a = autoIst(); return a ? Math.abs(a.v || 0) : 0; },
    // Fahrgast im Bus, in der Bahn oder im Taxi: Tempo dieses Wagens (Gesamtprüfung Lauf 13, F76 – keine Festnahme im fahrenden Bus; gleiche Regel wie src/k3/gesamt.js)
    fahrgast: () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi(); const f = (m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt), x = t && t.T && t.T.fahrt, w = f ? f.bus.a : x ? x.taxi.a : null; return w ? Math.abs(w.v || 0) : 0; },
    offen: id => { const s = be && be.b && be.b.S && be.b.S.get(id); return !s || s.stand === 'offen'; },
    regeln: { farben: FARBEN ? FARBEN.length : 8 } });
  W.melde_an('polizei2', 'leute', Q); Q.verbinde(W);
  let meldung = '';
  W.ereignisse.hoere(e => {
    if (e.art === 'festnahme') { const d = e.daten; meldung = 'FESTGENOMMEN (Stufe ' + d.stufe + ') – Wache; eingezogen: ' + d.eingezogen.waffen + ' Waffen, ' + d.eingezogen.ware + ' Ware' + (d.eingezogen.uniform ? ', Uniform' : '') + '. Kaution ' + (d.kaution / 100) + ' DM oder bis morgen sitzen.'; }
    else if (e.art === 'freigelassen') meldung = 'frei (' + (e.daten.wie === 'kaution' ? 'Kaution bezahlt' : 'gesessen') + ')';
    else if (e.art === 'verbrannt') meldung = 'Die Polizei hat dich hineingehen sehen – sie kommt zur Tür';
    else if (e.art === 'enttarnt') meldung = 'In Uniform aufgefallen – die Polizei sucht jetzt einen falschen Polizisten';
    else if (e.art === 'lackiert') meldung = 'Lackiert: neue Farbe';
  }, ['festnahme', 'freigelassen', 'verbrannt', 'enttarnt', 'lackiert']);
  // Figur festhalten: in Gewahrsam vor der Wache, drinnen an der Tür (Auto steht beim Lackierer)
  const halte = () => { const sp = window.__sp; if (!sp) return; let o = null;
    if (Q.gewahrsam) { o = Q.gewahrsam.ort; if (typeof imAuto !== 'undefined' && imAuto) imAuto = null; }
    else if (Q.drin && Q.drin.art === 'unterschlupf') o = Q.drin;
    else if (Q.drin && Q.drin.art === 'lackierer') { const a = autoIst(); if (a) a.v = 0; }
    if (o && Math.hypot(sp.x - o.x, sp.z - o.y) > 1.5) { sp.x = o.x; sp.z = o.y; } };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:190px;display:none;max-width:340px;font-size:12px'; zl.id = 'p2zettel'; document.body.appendChild(zl);
  const uhr = t => 'Tag ' + Math.floor(t / 86400) + ', ' + String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const dk = document.getElementById('devknoepfe');
  const antwort = (r, gut) => { meldung = r && r.ok ? gut(r) : 'geht nicht: ' + (r ? r.grund : '?'); };
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Polizei II (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Fahndung hier (Platzhalter: Raub gemeldet)', () => { const s = W.spieler, T = P.tat({ nr: 'probe' + Date.now(), art: 'raub_passant', x: s.x, y: s.y, daten: {} }); P.meldung(T, 'zeuge', true, -1); meldung = 'Fahndung Stufe ' + P.fahndung.stufe + ' mit deiner jetzigen Beschreibung'; });
    knopf('Kleidung kaufen (139 DM, vor dem Laden)', () => antwort(Q.kaufe_kleidung(), r => 'neue Kleidung ' + r.kleidung));
    knopf('Unterschlupf: rein', () => antwort(Q.rein(), r => 'drin' + (r.verbrannt ? ' – aber die Polizei hat es gesehen' : ' – niemand hat es gesehen')));
    knopf('Unterschlupf: umziehen', () => antwort(Q.umziehen(), r => 'umgezogen: ' + r.kleidung));
    knopf('Unterschlupf: raus', () => antwort(Q.raus(), () => 'draußen'));
    knopf('Lackieren (1 800 DM, im Auto vor der Werkstatt)', () => antwort(Q.lackieren(), r => 'beim Lackierer bis ' + uhr(r.bis) + (r.verbrannt ? ' – die Polizei hat es gesehen' : '')));
    knopf('Uniform nehmen (an der Wache, ohne Fahndung)', () => antwort(Q.uniform(), r => 'Uniform an' + (r.gesehen ? ' – vor den Augen der Polizei' : '')));
    knopf('Waffe + Ware dazu (Platzhalter)', () => { Q.inventar.waffen.push('platzhalter'); Q.inventar.ware++; meldung = 'Inventar: ' + Q.inventar.waffen.length + ' Waffen, ' + Q.inventar.ware + ' Ware'; });
    knopf('Kaution zahlen', () => antwort(Q.kaution(), r => 'Kaution ' + (r.betrag / 100) + ' DM bezahlt'));
    knopf('Bis morgen sitzen (vorspulen)', () => { if (!Q.gewahrsam) { meldung = 'nicht in Gewahrsam'; return; } W.uhr.t = Q.gewahrsam.frei_t; meldung = 'gesessen bis ' + uhr(W.uhr.t); });
    knopf('30 Spielminuten warten (vorspulen)', () => { W.uhr.t += 1800; meldung = '30 Spielminuten vorgespult'; });
    knopf('Zettel Polizei II an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    halte();
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const mk = Q.merkmale(), Fa = P.fahndung, B = Fa.beschreibung;
    let h = '<b>Polizei II (Probe)</b> <small>(Platzhalter)</small><br>Du: ' + (mk.auto ? 'im Auto ' + mk.auto : 'zu Fuß, Kleidung ' + mk.kleidung) + (Q.drin ? ' · <b>drin</b> (' + Q.drin.art + (Q.drin.verbrannt ? ', verbrannt' : '') + ')' : '') + '<br>';
    if (Fa.stufe) h += 'Gesucht (Stufe ' + Fa.stufe + '): ' + (B ? (B.kleidung ? 'Kleidung ' + B.kleidung : '') + (B.auto ? ' Auto ' + B.auto : '') : 'ohne Beschreibung') + (Q.passt(mk) ? ' <b>– passt auf dich</b>' : ' – passt nicht') + '<br>';
    const zg = P.einheiten.filter(u => u.zustand === 'zugriff'); if (zg.length) h += '<b>Zugriff:</b> ' + zg.map(u => { const q = P.lage(u); return u.id + ' ' + Math.round(Math.hypot(q.x - W.spieler.x, q.y - W.spieler.y)) + ' m'; }).join(', ') + (Q.dran > 0 ? ' · Festnahme in ' + Math.max(0, Q.R.festnahme_s - Q.dran).toFixed(1) + ' s' : '') + '<br>';
    if (Q.gewahrsam) h += '<b>In Gewahrsam</b> an der Wache · Kaution ' + (Q.gewahrsam.kaution / 100) + ' DM · sonst frei ' + uhr(Q.gewahrsam.frei_t) + '<br>';
    h += '<small>Inventar (Platzhalter): ' + Q.inventar.waffen.length + ' Waffen, ' + Q.inventar.ware + ' Ware · Kleidungsladen bis 8 m, Lackierer bis 15 m, Unterschlupf bis 5 m, Uniform an der Wache</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__polizei2Zeichne = zeichne;
  window.__polizei2 = () => ({ Q, P, W, meldung: () => meldung,
    probe: () => probelauf(window.K3, window.K3.Npc3, window.K3.Polizei3, window.K3.Polizei2K3, window.K3.Geld3, window.K3.Fuss, window.K3.Verkehr3.Blase, D.k3f, D.k3n, D.k3p, D.k3p2, D.k3g, D.k3v.netz, D.k3v.beleg, D.k3v.viertel) });
})();
