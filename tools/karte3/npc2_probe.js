// THE BLOCK – Probe NPC II im Motor (Gamedesign-Lauf 6, 26.11.2026, Auftrag 2026-11-26-0019-gamedesign; Bauzettel docs/plan/bauzettel-npc2-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach npc_probe.js und hängt den Kern NPC II an NPC I und die Läufer des Motors.
// Alles Sichtbare ist PLATZHALTER: weißes Kästchen unter dem NPC-I-Kästchen über Benannten, Zettel mit Text, Knöpfe im Entwickler-Menü; Sätze sind [freundlich], [knapp], [abweisend].
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), nn = window.__npc && window.__npc(), gd = window.__geld && window.__geld();
  if (!k || !nn || !window.K3 || !window.K3.Npc23 || !window.K3.Leute3 || !D.k3n2) { window.__npc2 = () => null; return; }
  const { Npc2, probelauf } = window.K3.Npc23, W = k.W, F = k.F, N = nn.n, dm = window.K3.Geld3 ? window.K3.Geld3.dm : (p => (p / 100).toFixed(2) + ' DM');
  const n2 = new Npc2(F, N, { daten: D.k3n2, geld: gd ? gd.g : null, wuerfel: window.K3.wuerfel, Leute: window.K3.Leute3.Leute });
  W.melde_an('npc2', 'leute', n2); n2.verbinde(W);
  const TXT = { freundlich: '[freundlich]', knapp: '[knapp]', abweisend: '[abweisend]', ausweichen: 'weicht dir aus', nachgeben: 'gibt nach', fliehen: 'flieht', wehren: 'stellt sich (ohne Kampf)', melden: 'geht die Polizei rufen',
    nimmt: 'nimmt das Geld (schweigt 14 Tage)', lehnt_ab: 'lehnt ab', kein_geld: 'zu wenig Bargeld', zu_weit: 'niemand bis 3 m vor dir', beschaeftigt: 'gerade mit etwas anderem beschäftigt' };
  // weißes Kästchen über Benannten (unter den Kästchen von NPC I)
  const vorher = window.__k3zeichne; let gezeichnet = 0;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0;
    for (const m of F.leute) { if (!m.benannt) continue; const q = F.lage(m); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 200) continue;
      const pl = n2.plausch.has(m.nr) || n2.steht.has(m.nr); kasten(q.x, bodenY(q.x, q.y) + 1.95, q.y, 0, 0.22, 0.12, 0.22, pl ? [0.6, 0.9, 1] : [1, 1, 1]); gezeichnet++; }
    for (const nr of n2.plausch.keys()) { const m = F.leute.find(x => x.nr === nr); if (!m || m.benannt) continue; const q = F.lage(m); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 200) continue; kasten(q.x, bodenY(q.x, q.y) + 1.95, q.y, 0, 0.16, 0.08, 0.16, [0.6, 0.9, 1]); gezeichnet++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;bottom:12px;display:none;max-width:330px;font-size:12px'; zl.id = 'n2zettel'; document.body.appendChild(zl);
  let meldung = '';
  const naechster = () => { const s = W.spieler; let best = null, bd = 1e9; for (const m of F.leute) { const q = F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; best = m; } } return best ? { m: best, d: bd } : null; };
  const tu = (name, fn) => { const x = naechster(); if (!x || x.d > 3) { meldung = name + ': ' + TXT.zu_weit; return; } const a = fn(x.m); meldung = name + ': ' + (TXT[a.ausgang] || a.ausgang) + (a.beute_pf ? ' (Beute ' + dm(a.beute_pf) + ', schwarz)' : '') + (a.schwelle_pf ? ' · Schwelle ' + dm(a.schwelle_pf) : '') + (a.id === 'voll' ? ' · Benannte voll: bleibt namenlos (ohne Akte)' : a.id ? ' · jetzt Benannter ' + a.id : ''); };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Leute II (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Ansprechen', () => tu('Ansprechen', m => n2.ansprechen(m)));
    knopf('Bedrohen', () => tu('Bedrohen', m => n2.bedrohen(m)));
    knopf('Geld her (Raub)', () => tu('Geld her', m => n2.berauben(m)));
    for (const b of [20, 50, 100]) knopf('Bestechen ' + b + ' DM', () => tu('Bestechen ' + b + ' DM', m => n2.bestechen(m, b)));
    knopf('Uhr auf 15:00 (Benannte draußen)', () => { W.uhr.stelle(15); meldung = 'Uhr auf 15:00 gestellt'; });
    knopf('1 Spieltag vorspulen (Gerücht trägt sich weiter)', () => { W.uhr.t += 86400; meldung = '1 Spieltag vorgespult'; });
    knopf('Zettel Leute II an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const s = W.spieler, t = W.uhr.t, v = n2.viertel_von(s.x, s.y);
    let h = '<b>Leute II (Probe)</b> <small>(Platzhalter; weißes Kästchen = Benannter, hellblau = plaudert oder steht bei dir)</small><br>';
    h += 'Gerücht hier (' + (v >= 0 ? D.k3n2.viertel[v].n : 'außerhalb') + '): <b>' + (v >= 0 ? n2.geruecht[v].toFixed(1) : '–') + '</b> von 100';
    const top = n2.geruecht.map((g, i) => [g, i]).filter(x => x[0] >= 0.5).sort((a, b) => b[0] - a[0]).slice(0, 3);
    if (top.length) h += ' <small>(' + top.map(x => D.k3n2.viertel[x[1]].n + ' ' + x[0].toFixed(1)).join(', ') + ')</small>';
    h += '<br><small>' + n2.befoerderte.length + ' befördert · ' + n2.sicht.size + ' Benannte sichtbar · ' + n2.plausch.size + ' plaudern · ' + n2.z.erschienen + ' Auftritte bisher</small><br>';
    const x = naechster();
    if (x && x.d <= 12) {
      const m = x.m, id = m.benannt || n2.id_von(m.nr), r = id && n2.rec(id);
      if (r) { const fr = n2.freunde(id); h += 'nächster (' + x.d.toFixed(0) + ' m): <b>' + id + '</b>' + (r.neu ? ' (befördert: ' + r.grund + ', Vorbild ' + r.vorbild + ', Plan ab Tag ' + r.ab_tag + ')' : ' (Benannter der Stadt)') +
        ' · mag dich ' + n2.mag(id, t).toFixed(0) + (r.kennt ? ', kennt dein Gesicht' : '') + (r.hoerensagen ? ', vom Hörensagen' : '') + (n2.schweigt(id, t) ? ', schweigt' : '') +
        (r.letzter ? ' · letzter Vorfall: ' + r.letzter.art : '') + ' · ' + fr.length + ' Freunde<br>'; }
      // AUSBAU-A (Paket A1): Namenlose ohne Akte können schweigen (Schweigen als Zahl je Läufer)
      else h += 'nächster (' + x.d.toFixed(0) + ' m): namenlos' + (n2.plausch.has(m.nr) ? ', plaudert' : '') + (n2.schweigt_laeufer(m) ? ', <b>schweigt</b> (ohne Akte, bis Spieltag ' + Math.floor(n2.still_nr.get(m.nr) / 86400) + ')' : '') + '<br>';
    }
    // wer laut Plan drin ist (Laden oder Haus vor dir)
    const L = window.__wirtschaft && window.__wirtschaft() && window.__wirtschaft().hier(); if (L) { const key = 'L:' + L.id, drin = D.k3n2.personen.filter(p => { const l = n2.wo(n2.ben.get(p.id) || p, t); return l && l.ort === key; }).map(p => p.id);
      h += '<small>drin laut Plan (' + (L.name || L.id) + '): ' + (drin.length ? drin.slice(0, 8).join(', ') + (drin.length > 8 ? ' …' : '') : 'niemand Benanntes') + '</small><br>'; }
    if (meldung) h += '<small>' + meldung + '</small>';
    { const aa = window.__ausbauA && window.__ausbauA(); if (aa && aa.meldung) h += '<br><small>' + aa.meldung + '</small>'; }
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__npc2Zeichne = zeichne;
  window.__npc2 = () => ({ n2, W, F, N, gezeichnet: () => gezeichnet, meldung: () => meldung,
    probe: () => probelauf(window.K3, window.K3.Npc3, window.K3.Npc23, window.K3.Fuss, window.K3.Verkehr3.Blase, window.K3.Leute3, window.K3.Geld3, window.K3.Wirtschaft3, D.k3f, D.k3n, D.k3n2, D.k3v.beleg, D.k3v.viertel, D.k3w, D.k3wt, D.k3g) });
})();
