// THE BLOCK – Probe Lieferwagen im Motor (Gamedesign-Lauf 3, 25.11.2026, Auftrag 2026-11-25-1521-gamedesign; Bauzettel docs/plan/bauzettel-lieferwagen-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach wirtschaft_probe.js und nutzt deren Kern Wirtschaft und den Verkehr des Motors.
// Alles Sichtbare ist PLATZHALTER: der Wagen ist ein Kasten (Farbe wie beim Fahren; fahrend über den 1,45 m hohen Kasten des Motors gezeichnet), Zustand als Text im Zettel.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), wi = window.__wirtschaft && window.__wirtschaft();
  if (!k || !wi || !window.K3 || !window.K3.Lieferwagen3) { window.__lieferwagen = () => null; return; }
  const W = k.W, V = k.V, w = wi.w;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const lw = new window.K3.Lieferwagen3.Lieferwagen({ wirtschaft: w, verkehr: V, daten: D.k3w, sichtbar: sicht });
  W.melde_an('lieferwagen', 'folgen', lw);
  let gezeichnet = 0, gezeichnetSteht = 0;
  // Zeichen-Haken (welt3.py setzt den Aufruf nur in der Probe-Spieldatei hinter die geparkten Autos)
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    for (const m of lw.stehende()) { if (Math.abs(m.x - eye[0]) + Math.abs(m.y - eye[2]) > 400) continue; kasten(m.x, bodenY(m.x, m.y), m.y, m.a + Math.PI / 2, m.laenge, m.breite, m.hoehe, AF[m.nr % AF.length]); gezeichnet++; if (m.zustand === 'steht') gezeichnetSteht++; }
  };
  // Zettel links unter der Ortsanzeige (rechts liegt das Entwickler-Menü)
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:135px;display:none;max-width:320px;font-size:12px'; zl.id = 'lzettel'; document.body.appendChild(zl);
  const uhr = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
  function bestelle(L, nach = 30) {                                // Entwickler: Lieferung für diesen Laden in „nach“ Spielminuten (wie eine Bestellung des Kerns)
    if (!L || !L.ware.length) return null;
    const mm = Math.floor(W.uhr.t / 60) + nach, x = L.ware[0], menge = Math.max(1, x.soll - x.bestand), e = { mm, L, i: 0, menge };
    let j = w.lieferungen.length; while (j > 0 && w.lieferungen[j - 1].mm > mm) j--; w.lieferungen.splice(j, 0, e); x.bestellt = menge;
    lw.tagWagen.delete(L.id + '@' + Math.floor(mm / 1440));        // zum Probieren auch ein zweites Mal am selben Tag ein eigener Wagen
    return e;
  }
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Lieferwagen (Probe)</b>';
    const b = document.createElement('button'); b.textContent = 'Lieferung hierher (in 30 Spielminuten)'; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px';
    b.onclick = () => { bestelle(wi.hier()); b.blur(); zeichne(); }; box.appendChild(b); dk.appendChild(box);
  }
  function zeichne() {
    const L = wi.hier(); if (!L) { zl.style.display = 'none'; return; }
    const jetzt = W.uhr.t / 60, A = lw.art(L), g = lw.wagen.filter(g => g.laden === L.id && g.zustand !== 'fertig').pop(), s = (() => { let r; for (const [k, v] of lw.szenen) if (k.startsWith(L.id + '@')) r = v.grund; return r; })();
    const bald = w.lieferungen.find(e => e.L === L);
    let h = '<b>Lieferwagen</b> <small>(' + (A === lw.T.lkw ? 'Lkw 7,5 m' : 'Transporter 5,2 m') + ' · Platzhalter)</small><br>';
    if (g && g.zustand === 'faehrt') { const a = g.a, q = a && V.lage(a), m = lw.mitte(g); h += 'unterwegs' + (q ? ', noch ' + Math.round(Math.hypot(q.x - m.x, q.y - m.y)) + ' m' : '') + ' · Lieferzeit ' + uhr(g.mm); }
    else if (g && g.zustand === 'steht') h += 'steht vor dem Laden bis ' + uhr(g.bis) + ' (entlädt)';
    else if (s === 'kein_platz') h += 'kein freier Bordsteinplatz bis 60 m – heute ohne Wagen';
    else if (bald) h += 'nächste Lieferung ' + uhr(bald.mm) + (bald.mm - jetzt > lw.T.vor_min ? ' (Wagen erscheint ' + lw.T.vor_min + ' min vorher außer Sicht)' : '');
    else h += 'keine Lieferung bestellt';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 250);
  window.__lieferwagenZeichne = zeichne;
  window.__lieferwagen = () => ({ lw, W, V, w, bestelle, gezeichnet: () => gezeichnet, gezeichnetSteht: () => gezeichnetSteht });
})();
