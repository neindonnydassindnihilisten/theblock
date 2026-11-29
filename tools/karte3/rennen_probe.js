// THE BLOCK – Probe „Straßenrennen bei Nacht“ im Motor (Spur B, Paket B9; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0754-ausbau-b; Bauzettel docs/plan/bauzettel-rennen-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Hängt den Kern src/k3/rennen.js an Verkehr, Geld und Polizei I der Probe (wie gesamt.js, markierte Stelle).
// Auto des Spielers wie autohaendler_probe.js: ein Eintrag aus B6/B8 oder der Wagen des Motors selbst. Alles Sichtbare ist PLATZHALTER: gelbe Kästchen an den Treffpunkten (nachts),
// bunte Kästchen für die Wagen des Tuningtreffens, im Rennen das nächste Tor (gelb, hoch), die Gegner (rot, wagengroß), Fans (grau, klein) und Absperrautos (dunkel), Zettel, Knöpfe.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), ak = window.__autoklau && window.__autoklau(), ge = window.__geld && window.__geld(), po = window.__polizei && window.__polizei();
  if (!k || !k.V || !k.W || !window.K3 || !window.K3.Rennen3 || !D.k3rn || typeof karren === 'undefined') { window.__rennen = () => null; return; }
  const { Rennen, REGELN } = window.K3.Rennen3, W = k.W, V = k.V, AK = ak && ak.AK, g = ge && ge.g, P = po && po.P;
  const sicht = typeof k3sicht === 'function' ? p => k3sicht(p, W.spieler) : p => Math.hypot(p.x - W.spieler.x, p.y - W.spieler.y) < 90;
  const lageM = c => { const z = c.fz, b = z ? z.b : c.b, fx = Math.sin(b), fy = -Math.cos(b); return { x: z ? z.x : c.x, y: z ? z.y : c.z, a: Math.atan2(fy, fx), v: z ? (z.vx * fx + z.vy * fy) : (c.v || 0) }; };
  const karre = () => (typeof imAuto !== 'undefined' && imAuto) ? imAuto : null;
  const spielerAuto = () => { const c = karre(); if (!c) return null; return (AK && AK.wagen.find(w => w.k === c)) || c; };
  // an die Startlinie: der Wagen des Motors (mit Fahrphysik deren Lage), Blick in Fahrtrichtung
  const anStart = (w, x, y, a) => { const c = w.k || w; c.x = x; c.z = y; c.b = a + Math.PI / 2; c.v = 0; if (c.fz) { FZ.setze(c.fz, x, y, c.b); if (c.lenker) { c.lenker.vorher = { x, y: y, b: c.b }; c.lenker.rest = 0; } } if (w !== c) { w.x = x; w.y = y; w.a = a; } };
  const fahrgast = () => { const m = window.__mitfahren && window.__mitfahren(), s = window.__strassenbahn && window.__strassenbahn(), t = window.__taxi && window.__taxi(); return !!((m && m.M && m.M.fahrt) || (s && s.M && s.M.fahrt) || (t && t.T && t.T.fahrt)); };
  const p2 = window.__polizei2 && window.__polizei2(), Q = p2 && p2.Q;
  const RN = new Rennen({ verkehr: V, geld: g, polizei: P, daten: D.k3rn, parken: (D.k3v && D.k3v.netz && D.k3v.netz.parken) || [], sichtbar: sicht, spieler_auto: spielerAuto,
    lage: w => lageM(w.k || w), an_start: anStart, frei: () => (Q && Q.gewahrsam ? 'gewahrsam' : Q && Q.drin ? 'drin' : fahrgast() ? 'fahrgast' : null) });
  W.melde_an('rennen', 'folgen', RN); RN.verbinde(W);
  // im Countdown steht der Wagen (wie im alten Spiel); Fassung 2
  if (typeof fahren === 'function') { const f0 = fahren; window.fahren = dt => { const c = karre(); if (c && RN.haelt()) { c.v = 0; if (c.fz) { c.fz.vx = 0; c.fz.vy = 0; } return; } f0(dt); }; }
  let meldung = '';
  W.ereignisse.hoere(e => { const d = e.daten || {};
    if (e.art === 'rennen_start') meldung = (d.runde ? 'Runde' : 'Sprint') + ' über ' + d.laenge + ' m – Einsatz ' + RN.R.einsatz + ' DM';
    else if (e.art === 'rennen_ende') meldung = d.gewonnen ? 'Gewonnen! +' + d.dm + ' DM' : 'Verloren (' + ({ ziel: 'Platz ' + d.platz, verfahren: 'verfahren', ausgestiegen: 'ausgestiegen', kaputt: 'Wagen kaputt', aufgegeben: 'aufgegeben', fehlstart: 'Fehlstart', zu_langsam: 'alle Gegner im Ziel' }[d.grund] || d.grund) + ')';
  }, ['rennen_start', 'rennen_ende']);
  const PARK = new Map(((D.k3v && D.k3v.netz && D.k3v.netz.parken) || []).map(p => [p.id, p]));
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    const nah = q => Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) < 400, an = Math.floor(performance.now() / 300) % 2 === 0;
    if (!RN.phase) {
      if (RN.aktiv()) for (const t of RN.treffs) if (nah(t)) kasten(t.x, bodenY(t.x, t.y) + 2.4, t.y, 0, 0.6, 0.6, 0.6, an ? [0.95, 0.8, 0.1] : [0.2, 0.2, 0.2]);
      let i = 0; for (const [, L] of RN.szene) for (const id of L) { const p = PARK.get(id); if (!p || !nah(p)) continue; kasten(p.x, bodenY(p.x, p.y), p.y, p.a + Math.PI / 2, 4.3, 1.7, 1.3, [[0.9, 0.1, 0.6], [0.1, 0.7, 0.9], [0.95, 0.75, 0.1], [0.3, 0.9, 0.3]][i++ % 4]); }
      return;
    }
    const K = RN.kurs, z = K.tore[RN.idx], z2 = K.tore[RN.idx + 1];
    // Linie quer zur Strecke an der Stelle s (Start, Ziel), Tore als zwei Pfosten links und rechts (Fassung 2, Befund 14)
    const quer = (s0, w0, farbe, h) => { const a = RN.bei(K.weg, Math.max(0, s0 - 1)), b = RN.bei(K.weg, s0 + 1), q = RN.bei(K.weg, s0), r = Math.atan2(b.y - a.y, b.x - a.x);
      if (h) for (const sg of [-1, 1]) { const x = q.x - Math.sin(r) * sg * w0, y = q.y + Math.cos(r) * sg * w0; kasten(x, bodenY(x, y) + h / 2, y, 0, 0.4, 0.4, h, farbe); }
      else kasten(q.x, bodenY(q.x, q.y) + 0.05, q.y, r + Math.PI / 2, 0.8, 2 * w0, 0.1, farbe); };
    if (z) quer(z.s, 5, an ? [1, 0.85, 0.1] : [0.9, 0.6, 0.05], 3);
    if (z2) quer(z2.s, 5, [0.6, 0.5, 0.2], 2);
    quer(0, 4.5, [0.95, 0.95, 0.95], 0); quer(K.laenge, 4.5, [0.95, 0.95, 0.95], 0);
    for (const gg of RN.gegner) { const q = RN.lage_gegner(gg); kasten(q.x, bodenY(q.x, q.y), q.y, q.a + Math.PI / 2, 4.3, 1.75, 1.3, [0.85, 0.1, 0.1]); }
    for (const f of RN.fans) { if (!nah(f)) continue; if (f.absperr) kasten(f.x, bodenY(f.x, f.y), f.y, 0, 4.3, 1.7, 1.3, [0.15, 0.15, 0.2]); else kasten(f.x, bodenY(f.x, f.y) + 0.85, f.y, 0, 0.5, 0.5, 1.7, [0.55, 0.55, 0.55]); }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;top:260px;display:none;max-width:320px;font-size:12px'; zl.id = 'rnzettel'; document.body.appendChild(zl);
  function zeige() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    let h = '<b>Straßenrennen (Probe)</b><br>';
    if (RN.phase === 'count') h += '<big>' + Math.max(1, Math.ceil(RN.cd)) + '</big>';
    else if (RN.phase === 'fahrt') h += '<small>Platz ' + RN.platz + ' von ' + (RN.gegner.length + 1) + ' · Tor ' + Math.min(RN.idx + 1, RN.kurs.tore.length) + ' von ' + RN.kurs.tore.length + ' · ' + RN.t.toFixed(1) + ' s</small>';
    else h += '<small>' + (RN.aktiv() ? 'Treffpunkte aktiv (gelb): im Wagen hin, anhalten, „Rennen starten“' : 'Die Szene trifft sich nachts (21–6 Uhr)') + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeige, 250);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Straßenrennen (Probe)</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeige(); }; box.appendChild(b); };
    knopf('Rennen starten (im Wagen am Treffpunkt, nachts)', () => { const r = RN.starte(); if (!r.ok) meldung = 'geht nicht: ' + r.grund; });
    knopf('Rennen aufgeben', () => { if (RN.phase) RN.ende(false, 'aufgegeben'); });
    knopf('Probe: Uhr auf 23 Uhr', () => { W.uhr.t = Math.floor(W.uhr.t / 86400) * 86400 + 23 * 3600; });
    knopf('Probe: +1 000 DM schwarz', () => { if (g) g.schoepfe('sp:bar', 100000, 'w', 'entwickler'); });
    knopf('Zettel Rennen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  window.__rennen = () => ({ RN, W, V, meldung: () => meldung, REGELN });
})();
