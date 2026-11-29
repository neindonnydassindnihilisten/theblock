// THE BLOCK – Probe Schusswaffen und Waffenhandel im Motor (Ausbau-Lauf C 4, 29.11.2026, Auftrag 2026-11-29-1056-ausbau-c; Bauzettel docs/plan/bauzettel-schusswaffen-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach der Probe Nahkampf und hängt den Kern Schuss mit derselben Verknüpfung
// wie die Prüfung (K3.Schuss3.verknuepfe, F58) an Nahkampf, Läufer, NPC I, Geld, Leben, Wirtschaft (Öffnungszeiten) und das Inventar von Polizei II der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Schusswaffen (Probe)“. Zielen, Fadenkreuz, Mündungsfeuer, Ton gibt es nicht
// (Steuerung und Gefühl später mit dem Projektinhaber); geschossen wird in Blickrichtung der Figur. Der Motor (tools/welt_motor.html) bleibt unverändert.
// Fassung 2 (29.11.2026): Texte nach dem zweiten Prüfer (Preise, Liegende, Nachladen).
(function () {
  'use strict';
  const nk = window.__nahkampf && window.__nahkampf();
  const wi = window.__wirtschaft && window.__wirtschaft();
  if (!nk || !nk.K || !window.K3 || !window.K3.Schuss3 || !D.k3sw) { window.__schuss = () => null; return; }
  const { K, W, F, N, G, L, Q } = nk, gleiche_ab = nk.gleiche_ab, Wi = wi && wi.w && typeof wi.w.offen === 'function' ? wi.w : null;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const S = window.K3.Schuss3.verknuepfe({ W, K, F, N, G, L, Q, Wi, daten: JSON.parse(JSON.stringify(D.k3sw)), im_auto: imWagen });
  const R = S.R;
  let meldung = '';
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const NAME = { pistole: 'Pistole', revolver: 'Revolver', mp: 'Maschinenpistole', flinte: 'Schrotflinte', abgesaegt: 'Abgesägte', kalasch: 'Sturmgewehr', sniper: 'Scharfschützengewehr',
    baseball: 'Baseballschläger', messer: 'Messer', schlagring: 'Schlagring', machete: 'Machete' };
  const GRUND = { krankenhaus: 'du liegst im Krankenhaus', gewahrsam: 'du sitzt in Gewahrsam', drin: 'du bist drinnen', fahrgast: 'du bist Fahrgast', im_auto: 'nur zu Fuß', liegt: 'du liegst noch (nach dem Sturz)',
    takt: 'noch im Schuss (Takt der Waffe)', laedt: 'lädt gerade nach', keine_munition: 'keine Munition', voll: 'Magazin ist voll', keine_schusswaffe: 'keine Schusswaffe in der Hand', nicht_im_besitz: 'hast du nicht',
    unbekannt: 'unbekannte Waffe', kein_inventar: 'kein Inventar', kein_haendler: 'kein Händler bis ' + R.haendler_m + ' m', zu: 'der Laden hat zu', hat_schon: 'hast du schon', kein_geld: 'zu wenig Bargeld', buchung: 'Buchung abgelehnt' };
  const zu = r => 'geht nicht: ' + (r ? (GRUND[r.grund] || r.grund) : '?');
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;top:470px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'swzettel'; document.body.appendChild(zl);
  const naechster_haendler = () => { const s = W.spieler; let b = null, bd = 1e9; for (const H of D.k3sw.haendler) { const d = Math.hypot(H.x - s.x, H.y - s.y); if (d < bd) { bd = d; b = H; } } return b ? { H: b, d: bd } : null; };
  // zum Händler: 1 m vor die Tür (die Figur wird versetzt – Platzhalter für Hinlaufen)
  const zum_haendler = H => { if (imWagen()) return false; const s = window.__sp; s.x = H.x + 1; s.z = H.y; gleiche_ab(); return true; };
  // einen Läufer in d Meter Abstand vor die Figur stellen: der Läufer kommt aufs nächste Gehwegstück, die Figur tritt aus einer Richtung ohne Wand heran und schaut ihn an
  const ziel_hin = d => { const m = nk.stelle_hin(); if (!m) return null; const q = F.lage(m), s = window.__sp; let phi = null;
    for (let i = 0; i < 32 && phi === null; i++) { const w = i * Math.PI / 16; if (N.frei(q.x + d * Math.cos(w), q.y + d * Math.sin(w), q.x, q.y)) phi = w; } if (phi === null || imWagen()) return null;
    s.x = q.x + d * Math.cos(phi); s.z = q.y + d * Math.sin(phi); s.blick = kam.gier = phi + Math.PI + Math.PI / 2; gleiche_ab(); return m; };
  const schiesse = () => { gleiche_ab(); const r = S.schiesse(); if (!r.ok) { meldung = zu(r); return r; }
    const M = S.munition(r.waffe), rest = ' · Magazin ' + M.mag + ', Vorrat ' + M.vorrat + (S.lade_w ? ' (lädt nach)' : '');
    if (!r.ziel) meldung = NAME[r.waffe] + ': Schuss ins Leere (niemand bis ' + R.waffen[r.waffe].reich_m + ' m im Zielkegel ohne Wand)' + rest;
    else if (!r.treffer) meldung = NAME[r.waffe] + ': daneben (Läufer ' + r.ziel + ', ' + r.d.toFixed(1).replace('.', ',') + ' m)' + rest;
    else meldung = NAME[r.waffe] + ' trifft Läufer ' + r.ziel + ' (' + r.d.toFixed(1).replace('.', ',') + ' m): ' + r.schaden + ' Punkte, Leben ' + r.leben + (r.tot ? ' – tot, wird nach ' + K.R.abholen_s + ' s abgeholt' + (r.boerse_pf ? ' · Geldbörse fällt: ' + dm(r.boerse_pf) : '') : ' – flieht') + rest;
    return r; };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Schusswaffen (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Zum nächsten Händler gehen', () => { gleiche_ab(); const x = naechster_haendler(); meldung = x && zum_haendler(x.H) ? 'du stehst vor ' + x.H.id + ' (' + x.H.art + ', ' + x.H.viertel + ')' + (S.offen(x.H) ? '' : ' – hat gerade zu') : 'geht nicht: nur zu Fuß'; });
    knopf('1.000 DM bar dazu', () => { G.schoepfe('sp:bar', 100000, 's', 'entwickler'); meldung = '1.000 DM bar dazu (sauber)'; });
    for (const w of Object.keys(R.waffen)) knopf('Kaufen: ' + NAME[w] + ' (' + R.waffen[w].preis_dm + ' DM)', () => { gleiche_ab(); const r = S.kaufe(w); meldung = r.ok ? NAME[w] + ' gekauft für ' + dm(r.betrag_pf) + ' bei ' + r.haendler + ', mit einer Packung (' + R.waffen[w].packung + ' Schuss)' : zu(r); });
    knopf('Munition für die Waffe in der Hand kaufen', () => { gleiche_ab(); const w = S.hand(); if (!w) { meldung = zu({ grund: 'keine_schusswaffe' }); return; } const r = S.kaufe_munition(w); meldung = r.ok ? 'Packung ' + NAME[w] + ' für ' + dm(r.betrag_pf) : zu(r); });
    for (const w of Object.keys(R.waffen)) knopf('Wählen: ' + NAME[w], () => { const r = S.waehle(w); meldung = r.ok ? NAME[w] + ' in der Hand' : zu(r); });
    knopf('Waffe weg (Faust)', () => { const r = S.waehle('faust'); meldung = r.ok ? 'Faust' : zu(r); });
    knopf('Entwickler: alle Schusswaffen mit je 2 Packungen', () => { for (const w of Object.keys(R.waffen)) S.gib(w, 2); meldung = 'alle Schusswaffen im Inventar (Entwickler, ohne Geld)'; });
    knopf('Schießen (in Blickrichtung)', schiesse);
    knopf('Nachladen', () => { gleiche_ab(); const r = S.lade(); meldung = r.ok ? 'lädt nach (' + String(r.bis_s).replace('.', ',') + ' s)' : zu(r); });
    for (const d of [5, 20]) knopf('Läufer in ' + d + ' m vor dich stellen', () => { gleiche_ab(); const m = ziel_hin(d); meldung = m ? 'Läufer ' + m.nr + ' steht ' + d + ' m vor dir' : 'geht nicht: kein Gehweg mit freier Sicht oder du sitzt im Auto'; });
    knopf('Zettel Schusswaffen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    gleiche_ab();
    const w = S.hand(), x = naechster_haendler(); let h = '<b>Schusswaffen (Probe)</b> <small>(Platzhalter)</small><br>';
    if (w) { const Wd = R.waffen[w], M = S.munition(w); h += 'In der Hand: <b>' + NAME[w] + '</b> – ' + Wd.schaden + ' Punkte' + (Wd.nah_m ? ' (bis ' + Wd.nah_m + ' m, dann weniger)' : '') + ', alle ' + String(Wd.takt_s).replace('.', ',') + ' s, bis ' + Wd.reich_m + ' m<br>Magazin ' + M.mag + ' von ' + Wd.magazin + ' · Vorrat ' + M.vorrat + (S.lade_w ? ' · <b>lädt nach</b>' : '') + '<br>';
      const z = S.ziel(w); h += z ? 'Ziel: Läufer ' + z.m.nr + ' in ' + z.d.toFixed(1).replace('.', ',') + ' m – Trefferchance ' + Math.round(100 * S.trefferchance(w, z.d)) + ' %' + (K.stand(z.m) ? ', Leben ' + K.stand(z.m).leben : '') + '<br>' : '<small>kein Ziel im Kegel (' + R.kegel_grad + '°)</small><br>'; }
    else h += 'Keine Schusswaffe in der Hand<br>';
    const g = S.darf(); if (g) h += 'Du kannst gerade nicht schießen: ' + (GRUND[g] || g) + '<br>';
    if (x) h += 'Nächster Händler ' + x.H.id + ' (' + x.H.art + '): ' + Math.round(x.d) + ' m · ' + (S.offen(x.H) ? 'offen' : 'zu') + '<br>';
    const B = G.stand('sp:bar'); h += '<small>Bargeld ' + dm(B.s + B.w) + ' · Schüsse ' + S.z.schuesse + ' · Treffer ' + S.z.treffer + ' · daneben ' + S.z.fehl + ' · Tote ' + K.z.tot + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__schussZeichne = zeichne;
  window.__schuss = () => ({ S, K, W, F, N, G, L, Q, meldung: () => meldung, ziel_hin, zum_haendler, schiesse,
    probe: () => window.K3.Schuss3.probelauf(window.K3, window.K3.Geld3, window.K3.Nahkampf3, JSON.parse(JSON.stringify(D.k3g))) });
})();
