// THE BLOCK – Probe „Autohändler, Garage, Tuning“ im Motor (Spur B, Paket B8; Ausbau-Lauf B 9, 29.11.2026, Auftrag 2026-11-29-0647-ausbau-b; Bauzettel docs/plan/bauzettel-autohaendler-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Hängt den Kern src/k3/autohaendler.js an Autoklau (B6), Verkehr und Geld der Probe (wie gesamt.js, markierte Stelle).
// Ein eigener Wagen ist ein Eintrag in B6 (AK.wagen) mit einem Wagen des Motors (w.k): die Probe legt ihn beim Kaufen und Holen an den Stellplatz (gestellt), F steigt ein (der Motor).
// Alles Sichtbare ist PLATZHALTER: violettes Kästchen über eigenen Wagen (schwarz: Wrack), Zettel „Autohändler (Probe)“, Knöpfe im Entwickler-Menü. Fahrwerte des Tunings wirken nicht (fahren.js gesperrt).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), ak = window.__autoklau && window.__autoklau(), ge = window.__geld && window.__geld();
  if (!k || !k.V || !k.W || !ak || !ak.AK || !window.K3 || !window.K3.Autohaendler3 || !D.k3ah || typeof karren === 'undefined') { window.__autohaendler = () => null; return; }
  const { Autohaendler, REGELN } = window.K3.Autohaendler3, W = k.W, V = k.V, AK = ak.AK, g = ge && ge.g;
  const FARBEN = typeof AFARBE !== 'undefined' ? AFARBE : null;
  const fahrphysik = () => typeof FZ !== 'undefined' && FZ && typeof WAHL !== 'undefined' && FZ.WAGEN[WAHL];
  const lageM = c => { const z = c.fz, b = z ? z.b : c.b, fx = Math.sin(b), fy = -Math.cos(b); return { x: z ? z.x : c.x, y: z ? z.y : c.z, a: Math.atan2(fy, fx), v: z ? (z.vx * fx + z.vy * fy) : (c.v || 0) }; };
  const karre = () => (typeof imAuto !== 'undefined' && imAuto) ? imAuto : null;
  // wie autoklau_probe.js: im Wagen eines Eintrags → der Eintrag, sonst ein Platzhalter (ein Wagen des Motors ohne Eintrag)
  // Fassung 2: im Wagen des Motors ohne Eintrag ist es dieser Wagen selbst (Tuning bleibt an ihm, wie im alten Spiel)
  const spielerAuto = () => { const c = karre(); if (!c) return null; return AK.wagen.find(w => w.k === c) || c; };
  // Wagen des Motors an den Stellplatz legen (neu anlegen beim ersten Mal)
  const gestellt = w => {
    let c = w.k;
    if (!c) { c = { x: w.x, z: w.y, b: w.a + Math.PI / 2, v: 0, lenk: 0, L: w.l, B: w.b, H: w.l > 6 ? 2.9 : 1.45, f: FARBEN ? FARBEN[w.farbe % FARBEN.length] : [0.5, 0.5, 0.5], n: '[gekauft]' };
      const d = fahrphysik(); if (d) { c.wagen = WAHL; c.fz = FZ.neuesAuto(d, c.x, c.z, c.b, c.L, c.B); c.lenker = new FZ.Lenker(c.fz); }
      karren.push(c); w.k = c; }
    else { c.x = w.x; c.z = w.y; c.b = w.a + Math.PI / 2; c.v = 0; if (c.fz) { FZ.setze(c.fz, c.x, c.z, c.b); if (c.lenker) { c.lenker.vorher = { x: c.x, y: c.z, b: c.b }; c.lenker.rest = 0; } } }
    if (FARBEN) c.f = FARBEN[w.farbe % FARBEN.length];
  };
  const AH = new Autohaendler({ autoklau: AK, verkehr: V, geld: g, daten: D.k3ah, parken: (D.k3v && D.k3v.netz && D.k3v.netz.parken) || [], spieler_auto: spielerAuto,
    lage: w => lageM(w.k || w), gestellt, farben: FARBEN ? FARBEN.length : 10, frei: () => AK.frei(),
    offen: id => { const v = window.__betriebe && window.__betriebe(), S = v && v.b && v.b.S; const x = S && S.get(id); return !x || x.stand === 'offen'; } });
  W.melde_an('autohaendler', 'folgen', AH); AH.verbinde(W);
  let meldung = '';
  W.ereignisse.hoere(e => {
    const d = e.daten || {};
    if (e.art === 'auto_gekauft') meldung = 'Gekauft: ' + d.modell + ' für ' + d.dm + ' DM – steht am Händler';
    else if (e.art === 'auto_geholt') meldung = 'Geholt: ' + d.besitz + (d.dm ? ' (repariert, ' + d.dm + ' DM)' : '') + ' – steht am Händler';
    else if (e.art === 'auto_abgeschleppt') meldung = 'Dein Wrack ' + d.besitz + ' wurde abgeschleppt – beim Händler reparieren und holen';
    else if (e.art === 'auto_getunt') meldung = 'Getunt: ' + d.art + ' Stufe ' + d.stufe + ' (' + d.dm + ' DM)';
  }, ['auto_gekauft', 'auto_geholt', 'auto_abgeschleppt', 'auto_getunt']);
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    const drin = karre();
    for (const e of AH.besitz) { const w = e.w; if (e.kaputt || !w.k || w.k === drin || !AK.wagen.includes(w)) continue; const q = lageM(w.k); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 300) continue;
      kasten(q.x, bodenY(q.x, q.y) + 2.1, q.y, 0, 0.25, 0.25, 0.25, (w.zustand ?? 100) <= 0 ? [0.05, 0.05, 0.05] : [0.6, 0.2, 0.85]); }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:300px;display:none;max-width:340px;font-size:12px'; zl.id = 'ahzettel'; document.body.appendChild(zl);
  const NAME = Object.fromEntries(AH.angebot.map(a => [a.modell, a.name]));
  function zeige() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const B = g ? g.stand('sp:bar') : null, a = spielerAuto();
    let h = '<b>Autohändler (Probe)</b><br><small>Bargeld ' + (B ? ((B.s + B.w) / 100).toFixed(0) + ' DM (sauber ' + (B.s / 100).toFixed(0) + ')' : '–') + ' · eigene Wagen ' + AH.besitz.length + '/' + REGELN.max + '</small>';
    for (const e of AH.besitz) h += '<br><small>' + e.id + ' ' + (NAME[e.modell] || e.modell) + ': ' + (e.kaputt ? 'kaputt in der Garage (' + Math.round(e.preis_dm * AH.R.reparatur / 10) * 10 + ' DM)' : a === e.w ? 'du fährst ihn' : 'steht ' + Math.round(Math.hypot(e.w.x - W.spieler.x, e.w.y - W.spieler.y)) + ' m weg')
      + (Object.keys(e.w.tuning || {}).length ? ' · ' + Object.entries(e.w.tuning).map(([k2, v]) => k2 + ' ' + v).join(', ') : '') + '</small>';
    if (meldung) h += '<br><small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeige, 300);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Autohändler (Probe)</b>';
    const knopf = (t, fn, ziel = box) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeige(); }; ziel.appendChild(b); return b; };
    const antwort = (r, gut) => { meldung = r.ok ? gut(r) : 'geht nicht: ' + r.grund; };
    for (const A of AH.angebot) knopf('Kaufen: ' + A.name + ' (' + A.preis_dm + ' DM)', () => antwort(AH.kaufe(A.modell), r => 'gekauft für ' + r.dm + ' DM'));
    knopf('Holen (nächster Eintrag der Reihe nach)', () => { if (!AH.besitz.length) { meldung = 'kein eigener Wagen'; return; } const e = AH.besitz.find(x => x.kaputt) || AH.besitz[(AH.z.geholt) % AH.besitz.length]; antwort(AH.hole(e.id), r => e.id + ' geholt' + (r.dm ? ' (' + r.dm + ' DM)' : '')); });
    for (const t of ['motor', 'bremsen', 'reifen', 'panzer', 'nitro']) knopf('Tuning: ' + t, () => antwort(AH.tune(t), r => t + ' Stufe ' + r.stufe + ' (' + r.dm + ' DM)'));
    knopf('Probe: +10 000 DM sauber', () => { if (g) g.schoepfe('sp:bar', 1000000, 's', 'entwickler'); });
    // nur in der Probe: den ersten eigenen Wagen 4 m neben den Spieler stellen (zum Tuning ohne Fahrt quer durch die Stadt)
    knopf('Probe: ersten eigenen Wagen neben mich', () => { const e = AH.besitz.find(x => !x.kaputt && (x.w.zustand ?? 100) > 0); if (!e || karre()) { meldung = 'nur zu Fuß mit einem eigenen Wagen'; return; } const w = e.w, s = W.spieler;
      if (AK.wagen.includes(w)) AK.nimm(w); Object.assign(w, { x: s.x + Math.cos(s.blick) * 4, y: s.y + Math.sin(s.blick) * 4, a: s.blick + Math.PI / 2, v: 0 }); AK.aufnehmen(w); gestellt(w); meldung = e.id + ' steht vor dir'; });
    knopf('Zettel Autohändler an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  window.__autohaendler = () => ({ AH, W, V, AK, meldung: () => meldung, REGELN });
})();
