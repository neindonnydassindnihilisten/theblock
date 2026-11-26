// THE BLOCK – Probe ÖPNV I im Motor (Gamedesign-Lauf 9, 26.11.2026, Auftrag 2026-11-26-0929-gamedesign; Bauzettel docs/plan/bauzettel-oepnv-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach den übrigen Proben und hängt den Kern ÖPNV an den Verkehr und das Geld des Motors.
// Alles Sichtbare ist PLATZHALTER: der Bus ist der 12-m-Kasten des Motors mit gelbem Dachstreifen, die Haltestelle eine gelb-grüne Säule, Zettel mit Text,
// Knöpfe im Entwickler-Menü. Liniennummern und Haltnamen sind Platzhalter (L1-H03 …).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), ge = window.__geld && window.__geld();
  if (!k || !k.V || !window.K3 || !window.K3.Oepnv3 || !D.k3oe) { window.__oepnv = () => null; return; }
  const { Oepnv, probelauf } = window.K3.Oepnv3, W = k.W, V = k.V;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const O = new Oepnv({ verkehr: V, geld: ge && ge.g, daten: D.k3oe, sichtbar: sicht });
  W.melde_an('oepnv', 'folgen', O); O.verbinde(W);
  let gezeichnet = 0, schilder = 0, meldung = '';
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0; schilder = 0;
    for (const a of V.autos) { if (a.typ !== 'bus') continue; const q = V.koerper(a); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 500) continue;
      kasten(q.x, bodenY(q.x, q.y) + 2.9, q.y, q.a + Math.PI / 2, a.l - 0.4, 2.3, 0.18, a.dienst === false ? [0.5, 0.5, 0.5] : [0.95, 0.8, 0.1]); gezeichnet++; }
    for (const h of O.halte.values()) { if (Math.abs(h.sx - eye[0]) + Math.abs(h.sy - eye[2]) > 220) continue;
      kasten(h.sx, bodenY(h.sx, h.sy), h.sy, 0, 0.18, 0.18, 2.4, [0.25, 0.6, 0.3]); kasten(h.sx, bodenY(h.sx, h.sy) + 2.4, h.sy, 0, 0.6, 0.08, 0.6, [0.95, 0.85, 0.15]); schilder++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:12px;display:none;max-width:360px;font-size:12px'; zl.id = 'ozettel'; document.body.appendChild(zl);
  const uhr = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const hier = () => O.halt_bei(W.spieler.x, W.spieler.y, 12);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">ÖPNV (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Fahrschein kaufen (3,20 DM, am Automaten)', () => { const h = O.halt_bei(W.spieler.x, W.spieler.y, O.R.automat_m); meldung = O.kaufe_schein() ? 'Fahrschein gekauft – du hast ' + O.scheine : !h ? 'kein Automat bis 3 m (Schild der Haltestelle)' : !h.automat ? 'an diesem Halt kein Automat (Kauf beim Fahrer: Paket 9)' : 'zu wenig Bargeld'; });
    knopf('Nächster Bus hierher (in rund 1 echten Minute)', () => { const h = hier(); if (!h) { meldung = 'keine Haltestelle bis 12 m'; return; } const b = O.hierher(h.id); meldung = b ? b.id + ' kommt – erscheint außer Sicht und fährt im Verkehr her' : 'jetzt kein Bus (Betrieb 5–23 Uhr) oder alle Busse der Linie sind schon nah'; });
    knopf('Zettel ÖPNV an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    const h = hier(); if (zl.dataset.aus || !h) { zl.style.display = 'none'; return; }
    const t = W.uhr.t, K = h.L, A = O.abfahrten(h.id, t, 3);
    let s = '<b>Haltestelle ' + h.id + '</b> <small>(Platzhalter; ' + K.name + ', Richtung ' + (A[0] ? A[0].richtung : '–') + ')</small><br>';
    s += A.length ? 'Abfahrt laut Plan: ' + A.map(a => uhr(a.t) + ' <small>(in ' + Math.round((a.t - t) / 30) + ' s)</small>').join(' · ') + '<br>' : 'heute keine Abfahrt mehr (Betrieb 5–23 Uhr)<br>';
    const nah = O.busse.filter(b => b.linie === K.id && b.modus === 'nah' && b.a);
    for (const b of nah) { const q = V.lage(b.a), m = Math.round(Math.hypot(q.x - h.sx, q.y - h.sy)); s += '<small>' + b.id + ': ' + (b.halt !== null ? 'steht an ' + K.halte[b.halt].id + (b.a.dienst === false ? ' (Feierabend)' : ', fährt ' + uhr(Math.max(b.ab_plan, b.t_an + O.R.halt_s * 30))) : 'fährt, ' + m + ' m von hier') + (b.vsp > 30 ? ', ' + Math.round(b.vsp / 30) + ' s spät' : '') + '</small><br>'; }
    s += '<small>Automat: ' + (h.automat ? 'ja' : 'nein') + ' · Fahrscheine: ' + O.scheine + (meldung ? ' · ' + meldung : '') + '</small>';
    zl.innerHTML = s; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__oepnvZeichne = zeichne;
  window.__oepnv = () => ({ O, W, V, gezeichnet: () => gezeichnet, schilder: () => schilder, meldung: () => meldung,
    probe: (netz, od) => probelauf(window.K3, window.K3.Verkehr3, window.K3.Oepnv3, window.K3.Geld3, netz || D.k3v.netz, od || D.k3oe, D.k3g, D.k3v.beleg, D.k3v.viertel) });
})();
