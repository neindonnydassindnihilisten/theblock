// THE BLOCK – Probe Crews und Reviere im Motor (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1315-ausbau-c; Bauzettel docs/plan/bauzettel-crews-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach den Proben Nahkampf, Schuss und Reaktionen und hängt den Kern Crews mit derselben
// Verknüpfung wie die Prüfung (K3.Crews3.verknuepfe, F58) an Läufer, NPC I, Nahkampf, Leben und Polizei I der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Crews (Probe)“. Mitglieder sehen aus wie alle Läufer (der Motor bleibt unverändert) – der Zettel nennt sie.
(function () {
  'use strict';
  const nk = window.__nahkampf && window.__nahkampf(), po = window.__polizei && window.__polizei();
  if (!nk || !nk.K || !window.K3 || !window.K3.Crews3 || !D.k3cr) { window.__crews = () => null; return; }
  const { W, L, N, K, F } = nk, P = (po && (po.P || po.p)) || null;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const C = window.K3.Crews3.verknuepfe({ W, F, N, K, L, P, daten: JSON.parse(JSON.stringify(D.k3cr)), im_auto: imWagen });
  let meldung = '';
  const HALTUNG = { laesst: 'lässt dich', feindlich: 'feindlich (greift dich im Revier an)', krieg: 'Krieg (Bewaffnete schießen)', mag: 'mag dich' };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:370px;top:640px;display:none;max-width:360px;font-size:12px;z-index:4'; zl.id = 'crzettel'; document.body.appendChild(zl);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Crews (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    for (const c of C.ids) {
      knopf('Entwickler: Respekt ' + C.crews[c].name + ' auf −60 (Krieg)', () => { C.setze(c, -60); meldung = C.crews[c].name + ': Respekt −60 – ' + HALTUNG[C.haltung(c)]; });
      knopf('Entwickler: Respekt ' + C.crews[c].name + ' auf 0', () => { C.setze(c, 0); meldung = C.crews[c].name + ': Respekt 0 – ' + HALTUNG[C.haltung(c)]; });
    }
    // das nächste Mitglied in 8 m vor dich (Platzhalter für Hingehen): der Läufer bleibt, wo er ist, die Figur tritt aus einer Richtung ohne Wand heran
    knopf('Entwickler: zum nächsten Mitglied (8 m)', () => { nk.gleiche_ab(); const s = W.spieler; let b = null, bd = Infinity;
      for (const m of F.leute) { if (!C.mitglied(m) || K.liegt(m)) continue; const q = F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; b = m; } }
      if (!b) { meldung = 'kein Mitglied in der Nähe (Mitglieder gibt es nur unter Läufern, die im Revier zuerst gesehen wurden)'; return; } if (imWagen()) { meldung = 'nur zu Fuß'; return; }
      const q = F.lage(b), sp = window.__sp; let phi = null; for (let i = 0; i < 32 && phi === null; i++) { const w = i * Math.PI / 16; if (N.frei(q.x + 8 * Math.cos(w), q.y + 8 * Math.sin(w), q.x, q.y)) phi = w; }
      if (phi === null) { meldung = 'kein freier Platz um das Mitglied'; return; } sp.x = q.x + 8 * Math.cos(phi); sp.z = q.y + 8 * Math.sin(phi); sp.blick = kam.gier = phi + Math.PI + Math.PI / 2; nk.gleiche_ab();
      const M = C.mitglied(b); meldung = 'Mitglied ' + b.nr + ' von ' + C.crews[M.crew].name + (M.waffe ? ' (bewaffnet)' : '') + ' steht 8 m vor dir'; });
    knopf('Zettel Crews an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const s = W.spieler, rv = C.revier(s.x, s.y); let h = '<b>Crews (Probe)</b> <small>(Platzhalter)</small><br>';
    h += 'Hier: ' + (rv ? 'Revier von ' + C.crews[rv].name : 'kein Revier') + '<br>';
    for (const c of C.ids) h += C.crews[c].name + ': Respekt <b>' + C.respekt(c).toFixed(1).replace('.', ',') + '</b> – ' + HALTUNG[C.haltung(c)] + '<br>';
    const nah = []; for (const m of F.leute) { const M = C.mitglied(m); if (!M) continue; const q = F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d <= 60) nah.push([d, m.nr, M]); }
    nah.sort((a, b) => a[0] - b[0]);
    h += 'Mitglieder bis 60 m: ' + nah.length + (nah.length ? ' – ' + nah.slice(0, 5).map(x => x[1] + ' (' + C.crews[x[2].crew].name.replace(/[\[\]]/g, '') + (x[2].waffe ? ', Waffe' : '') + ', ' + Math.round(x[0]) + ' m' + (C.angreifer.has(x[1]) ? ', greift an' : '') + ')').join(', ') : '') + '<br>';
    h += 'Angreifer: ' + C.angreifer.size + ' · Schläge ' + C.z.schlaege + ' · Schüsse ' + C.z.schuesse + ' (Treffer ' + C.z.schuss_treffer + ') · vor der Polizei geflohen ' + C.z.geflohen + '<br>';
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__crewsZeichne = zeichne;
  window.__crews = () => ({ C, W, meldung: () => meldung });
})();
