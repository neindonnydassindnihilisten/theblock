// THE BLOCK – Probe „Polizei als Autos im Verkehr“ im Motor (Spur B, Paket B5; Ausbau-Lauf B 7, 29.11.2026, Auftrag 2026-11-29-0112-ausbau-b; Bauzettel docs/plan/bauzettel-polizeiwagen-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Hängt den Kern src/k3/polizeiwagen.js an Polizei I und den Verkehr der Probe (wie gesamt.js, markierte Stelle).
// Alles Sichtbare ist PLATZHALTER: den Wagen zeichnet der Motor als Kasten (Länge 4,8 m, Farbe nach Nummer); darauf ein flacher Balken – dunkel auf Streife, blau blinkend mit Blaulicht.
// Die Marken von Polizei I (flache Kästen auf der Fahrbahn) zeigt die Probe nur noch für Einheiten ohne Wagen (fern oder im Blick ohne Wagen). Zettel und Knöpfe im Entwickler-Menü.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), po = window.__polizei && window.__polizei();
  if (!k || !k.V || !k.W || !po || !po.P || !window.K3 || !window.K3.Polizeiwagen3) { window.__polizeiwagen = () => null; return; }
  const { Polizeiwagen, REGELN } = window.K3.Polizeiwagen3, W = k.W, V = k.V, P = po.P;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const PW = new Polizeiwagen({ polizei: P, verkehr: V, sichtbar: sicht, typen: D.k3typ });
  W.melde_an('polizeiwagen', 'folgen', PW); PW.verbinde(W);
  const vorher = window.__k3zeichne; let balken = 0, marken = 0;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    // die Proben davor (darunter die Marken von Polizei I) sehen nur die Einheiten ohne Wagen
    const alle = P.einheiten; P.einheiten = alle.filter(u => !PW.hat(u)); marken = P.einheiten.length;
    try { if (vorher) vorher(kasten, bodenY, eye, AF); } finally { P.einheiten = alle; }
    balken = 0; const an = Math.floor(performance.now() / 250) % 2 === 0;
    const wagen = [...PW.wagen.values()].map(x => x.a).concat(PW.waisen.map(w => w.a));
    for (const a of wagen) { if (a.fort) continue; const q = V.koerper(a); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 400) continue;
      kasten(q.x, bodenY(q.x, q.y) + 1.5, q.y, q.a + Math.PI / 2, 0.45, 1.3, 0.14, a.blaulicht ? (an ? [0.1, 0.3, 1] : [0.85, 0.9, 1]) : [0.12, 0.12, 0.14]); balken++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:12px;display:none;max-width:360px;font-size:12px'; zl.id = 'pwzettel'; document.body.appendChild(zl);
  const UZ = { streife: 'Streife', einsatz: 'Einsatz', sucht: 'sucht', steht: 'steht', anfahrt: 'kommt', halt: 'hält (Probe)', zugriff: 'Zugriff', unfall: 'zum Unfall' };
  let meldung = '';
  function zeige() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const sp = W.spieler; let h = '<b>Polizeiwagen (Probe)</b> <small>(Platzhalter: Balken auf dem Dach dunkel = Streife, blau blinkend = Blaulicht; Marke auf der Fahrbahn = Einheit ohne Wagen)</small><br>';
    for (const u of P.einheiten) { const q = P.lage(u), W_ = PW.hat(u); h += '<small>' + u.id + ' ' + (UZ[u.zustand] || u.zustand) + (q ? ' · ' + Math.round(Math.hypot(q.x - sp.x, q.y - sp.y)) + ' m' : '') + (W_ ? ' · Wagen' + (W_.a.blaulicht ? ' mit Blaulicht' : '') + ', ' + Math.round(W_.a.v * 3.6) + ' km/h' : ' · fern') + '</small><br>'; }
    h += '<small>Wagen erschienen ' + PW.z.erschienen + ', fort ' + PW.z.entfernt + ', Unfälle gemeldet ' + PW.z.unfall_meldungen + ', Fahrten zum Unfall ' + PW.z.unfall_fahrten + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeige, 400);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Polizeiwagen (Probe)</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeige(); }; box.appendChild(b); };
    // Unfall hier: wie der Anruf eines Zeugen nach einem Zusammenstoß (B4) – die nächste freie Streife fährt mit Blaulicht her
    knopf('Unfall hier melden (Platzhalter)', () => { const s = W.spieler, nr = W.ereignisse.melde('unfall', { x: s.x, y: s.y, reichweite: 60, dauer: 30 * W.uhr.tempo, von: 'probe', daten: { wer: 'probe' } });
      W.ereignisse.melde('unfall_meldung', { x: s.x, y: s.y, reichweite: 0, dauer: 60 * W.uhr.tempo, von: 'probe', daten: { ereignis: nr, art: 'unfall', nr: 0 } }); meldung = 'Unfall gemeldet – die nächste freie Streife kommt mit Blaulicht und steht dann ' + REGELN.unfall_bleib_s / 60 + ' Spielminuten'; });
    // Fahndung hier: als hätte eine Einheit dich bei einem Raub gesehen (Platzhalter-Tat) – Streifen kommen, wer dich erkennt, greift zu
    knopf('Fahndung hier (Platzhalter)', () => { const s = W.spieler, T = P.tat({ nr: 'pw' + W.runde, art: 'raub_passant', x: s.x, y: s.y, daten: {} }); P.meldung(T, 'polizei', true, null); meldung = 'Fahndung Stufe ' + P.fahndung.stufe + ' – Streifen kommen mit Blaulicht'; });
    // Streife 180 m hinter dich (außer Sicht): sie fährt von dort Streife, als Wagen im Verkehr
    knopf('Streife 180 m hinter dich', () => { const s = W.spieler, u = P.einheiten.find(e => e.art === 'streife' && e.zustand === 'streife') || P.einheiten[0];
      let q = null; for (let w = 0; w < 6.3 && !q; w += 0.3) { const c = P.punkt_bei(s.x - Math.cos(s.blick + w) * 180, s.y - Math.sin(s.blick + w) * 180); if (!sicht(c) && Math.abs(Math.hypot(c.x - s.x, c.y - s.y) - 180) < 30) q = c; }
      if (u && q) { P.stelle(u, q.r, q.d); meldung = u.id + ' fährt 180 m hinter dir Streife'; } else meldung = 'keine Stelle außer Sicht gefunden'; });
    knopf('Zettel Polizeiwagen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  window.__polizeiwagen = () => ({ PW, P, V, W, balken: () => balken, marken: () => marken, meldung: () => meldung });
})();
