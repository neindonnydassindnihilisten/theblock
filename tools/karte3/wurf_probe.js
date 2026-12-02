// THE BLOCK – Probe Wurfwaffen im Motor (Ausbau-Lauf C 9, 30.11.2026, Auftrag 2026-11-30-0124-ausbau-c; Bauzettel docs/plan/bauzettel-wurfwaffen-ab.md).
// Nur in der Probe-Spieldatei der Spur C (welt3.py mit GAMEDESIGN=1 und AUSBAU_C=1). Läuft nach den Proben Nahkampf, Schuss und Inventar und hängt den Kern Wurf mit derselben
// Verknüpfung wie die Prüfung (K3.Wurf3.verknuepfe, F58) an Nahkampf, Schuss, Läufer, NPC I, Geld, Leben, Inventar C8, Wirtschaft und das Inventar von Polizei II der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Wurfwaffen (Probe)“. Wurfbogen, Scherben, Feuer, Explosion, Ton gibt es nicht
// (Aussehen und Gefühl später mit dem Projektinhaber); geworfen wird in Blickrichtung der Figur. Der Motor (tools/welt_motor.html) bleibt unverändert.
(function () {
  'use strict';
  const nk = window.__nahkampf && window.__nahkampf(), sw = window.__schuss && window.__schuss(), iv = window.__inventar && window.__inventar(), wi = window.__wirtschaft && window.__wirtschaft();
  if (!nk || !nk.K || !sw || !sw.S || !window.K3 || !window.K3.Wurf3 || !D.k3wf) { window.__wurf = () => null; return; }
  const { K, W, F, N, G, L, Q } = nk, S = sw.S, gleiche_ab = nk.gleiche_ab, Wi = wi && wi.w && typeof wi.w.offen === 'function' ? wi.w : null, I = iv && iv.I ? iv.I : null;
  const imWagen = () => typeof imAuto !== 'undefined' && !!imAuto;
  const X = window.K3.Wurf3.verknuepfe({ W, K, S, F, N, G, L, Q, I, Wi, daten: JSON.parse(JSON.stringify(D.k3wf)), im_auto: imWagen });
  const R = X.R;
  let meldung = '';
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const km = v => String(Math.round(v * 10) / 10).replace('.', ',');
  const NAME = { flasche: 'Pfandflasche', molli: 'Molli', granate: 'Granate' };   // Gattungen, keine Namen (Platzhalter)
  const GRUND = { krankenhaus: 'du liegst im Krankenhaus', gewahrsam: 'du sitzt in Gewahrsam', drin: 'du bist drinnen', fahrgast: 'du bist Fahrgast', im_auto: 'nur zu Fuß', liegt: 'du liegst noch (nach dem Sturz)',
    takt: 'noch im Wurf (Takt)', keine_wurfwaffe: 'keine Wurfwaffe in der Hand', nicht_im_besitz: 'hast du nicht', unbekannt: 'unbekannt', kein_inventar: 'kein Inventar', betrag: 'falsche Zahl',
    kein_laden: 'kein Laden mit dieser Wurfwaffe bis ' + R.laden_m + ' m', zu: 'der Laden hat zu', voll: 'mehr trägst du davon nicht', kein_geld: 'zu wenig Bargeld', zu_schwer: 'zu schwer (Inventar)', buchung: 'Buchung abgelehnt' };
  const zu = r => 'geht nicht: ' + (r ? (GRUND[r.grund] || r.grund) : '?');
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'right:12px;top:150px;display:none;max-width:340px;font-size:12px;z-index:4'; zl.id = 'wfzettel'; document.body.appendChild(zl);
  const naechster_laden = w => { const s = W.spieler; let b = null, bd = 1e9; for (const H of D.k3wf.laeden) { if (w && !H.sortiment.includes(w)) continue; const d = Math.hypot(H.x - s.x, H.y - s.y); if (d < bd) { bd = d; b = H; } } return b ? { H: b, d: bd } : null; };
  // zum Laden: 1 m vor die Tür, aus einer Richtung ohne Wand (die Figur wird versetzt – Platzhalter für Hinlaufen)
  const zum_laden = H => { if (imWagen()) return false; const s = window.__sp; let w = 0; for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; if (N.frei(H.x + Math.cos(a), H.y + Math.sin(a), H.x, H.y) && N.frei(H.x, H.y, H.x + Math.cos(a), H.y + Math.sin(a))) { w = a; break; } }
    s.x = H.x + Math.cos(w); s.z = H.y + Math.sin(w); gleiche_ab(); return true; };
  // einen Läufer in d Meter Abstand vor die Figur stellen (wie in der Probe Schusswaffen)
  const ziel_hin = d => { const m = nk.stelle_hin(); if (!m) return null; const q = F.lage(m), s = window.__sp; let phi = null;
    for (let i = 0; i < 32 && phi === null; i++) { const w = i * Math.PI / 16; if (N.frei(q.x + d * Math.cos(w), q.y + d * Math.sin(w), q.x, q.y)) phi = w; } if (phi === null || imWagen()) return null;
    s.x = q.x + d * Math.cos(phi); s.z = q.y + d * Math.sin(phi); s.blick = kam.gier = phi + Math.PI + Math.PI / 2; gleiche_ab(); return m; };
  const werfe = () => { gleiche_ab(); const r = X.werfe(); if (!r.ok) { meldung = zu(r); return r; }
    meldung = NAME[r.waffe] + ' geworfen ' + (r.ziel ? 'auf Läufer ' + r.ziel : 'ohne Ziel') + ' – landet in ' + km(r.d) + ' m nach ' + km(r.auf_s) + ' s' + (r.waffe === 'granate' ? ', zündet ' + R.waffen.granate.zuender_s + ' s nach dem Wurf' : '') + ' · noch ' + X.stueck(r.waffe) + ' Stück';
    return r; };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Wurfwaffen (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Zum nächsten Späti oder Getränkeladen (Pfandflasche)', () => { gleiche_ab(); const x = naechster_laden('flasche'); meldung = x && zum_laden(x.H) ? 'du stehst vor ' + x.H.id + ' (' + x.H.art + ', ' + x.H.viertel + ')' + (X.offen(x.H) ? '' : ' – hat gerade zu') : 'geht nicht: nur zu Fuß'; });
    knopf('Zum nächsten Waffenhändler (Molli, Granate)', () => { gleiche_ab(); const x = naechster_laden('granate'); meldung = x && zum_laden(x.H) ? 'du stehst vor ' + x.H.id + ' (' + x.H.art + ', ' + x.H.viertel + ')' + (X.offen(x.H) ? '' : ' – hat gerade zu') : 'geht nicht: nur zu Fuß'; });
    knopf('200 DM bar dazu', () => { G.schoepfe('sp:bar', 20000, 's', 'entwickler'); meldung = '200 DM bar dazu (sauber)'; });
    for (const w of Object.keys(R.waffen)) knopf('Kaufen: ' + NAME[w] + ' (' + String(R.waffen[w].preis_dm).replace('.', ',') + ' DM)', () => { gleiche_ab(); const r = X.kaufe(w); meldung = r.ok ? NAME[w] + ' gekauft für ' + dm(r.betrag_pf) + ' bei ' + r.laden + ' – jetzt ' + r.stueck + ' Stück' : zu(r); });
    knopf('Entwickler: je 4 Stück', () => { for (const w of Object.keys(R.waffen)) X.gib(w, 4); meldung = 'je 4 Pfandflaschen, Mollis, Granaten im Inventar (Entwickler, ohne Geld)'; });
    for (const w of Object.keys(R.waffen)) knopf('Wählen: ' + NAME[w], () => { const r = X.waehle(w); meldung = r.ok ? NAME[w] + ' in der Hand' : zu(r); });
    knopf('Werfen (in Blickrichtung)', werfe);
    for (const d of [5, 10]) knopf('Läufer in ' + d + ' m vor dich stellen', () => { gleiche_ab(); const m = ziel_hin(d); meldung = m ? 'Läufer ' + m.nr + ' steht ' + d + ' m vor dir' : 'geht nicht: kein Gehweg mit freier Sicht oder du sitzt im Auto'; });
    knopf('Wurfwaffe weg (Faust)', () => { const r = X.waehle('faust'); meldung = r.ok ? 'Faust' : zu(r); });
    knopf('Zettel Wurfwaffen an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    gleiche_ab();
    const w = X.hand(), s = W.spieler; let h = '<b>Wurfwaffen (Probe)</b> <small>(Platzhalter)</small><br>';
    h += 'Dabei: ' + Object.keys(R.waffen).map(x => NAME[x] + ' ' + X.stueck(x)).join(' · ') + '<br>';
    if (w) { const Wd = R.waffen[w]; h += 'In der Hand: <b>' + NAME[w] + '</b> – bis ' + Wd.reich_m + ' m, alle ' + km(Wd.takt_s) + ' s<br>';
      const z = X.ziel(w); h += z ? 'Ziel: Läufer ' + z.m.nr + ' in ' + km(z.d) + ' m' + (K.stand(z.m) ? ', Leben ' + K.stand(z.m).leben : '') + '<br>' : '<small>kein Ziel im Kegel (' + R.kegel_grad + '°) – Wurf ' + R.ohne_ziel_m + ' m geradeaus</small><br>'; }
    else h += 'Keine Wurfwaffe in der Hand<br>';
    const g = X.darf(); if (g) h += 'Du kannst gerade nicht werfen: ' + (GRUND[g] || g) + '<br>';
    for (const f of X.flug) h += '<small>' + NAME[f.w] + (f.gelandet ? ' liegt' : ' fliegt') + ' – ' + km(Math.hypot(f.x - s.x, f.y - s.y)) + ' m von dir' + (f.zuendet !== null ? ', zündet in ' + km(Math.max(0, f.zuendet - X.echt)) + ' s' : '') + '</small><br>';
    for (const F_ of X.feuer) h += '<small>Feuer ' + km(Math.hypot(F_.x - s.x, F_.y - s.y)) + ' m von dir, noch ' + km(Math.max(0, F_.bis - X.echt)) + ' s</small><br>';
    const x = naechster_laden(null); if (x) h += 'Nächster Laden ' + x.H.id + ' (' + x.H.art + '): ' + Math.round(x.d) + ' m · ' + (X.offen(x.H) ? 'offen' : 'zu') + '<br>';
    const B = G.stand('sp:bar'); h += '<small>Bargeld ' + dm(B.s + B.w) + ' · Würfe ' + X.z.wuerfe + ' · Treffer ' + (X.z.treffer + X.z.brand_treffer) + ' · Explosionen ' + X.z.explosionen + ' · Feuer ' + X.z.feuer + (I ? ' · Gewicht ' + km(I.gewicht()) + ' kg' : '') + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__wurfZeichne = zeichne;
  window.__wurf = () => ({ X, K, S, W, F, N, G, L, Q, I, meldung: () => meldung, ziel_hin, zum_laden, werfe,
    probe: () => window.K3.Wurf3.probelauf(window.K3, window.K3.Geld3, window.K3.Nahkampf3, window.K3.Schuss3, JSON.parse(JSON.stringify(D.k3g))) });
})();
