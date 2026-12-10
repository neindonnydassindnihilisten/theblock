// THE BLOCK – Strang H, H2b2: „richtige Stores“ in der Welt (Lauf H 17, Auftrag 2026-12-09-2349-h2b2, Bauzettel docs/plan/bauzettel-laden-theke-mh.md Abschnitt H2b2).
// Nur mit MH_H2=1 (welt3.py, Block „MH-H H2b“), nach der Schicht „Häuser begehbar“ (haus_innen_schicht.js). ?ladentheke=0 schaltet ab.
// Hängt den Kern K3.LadenTheke3 (src/k3/laden_theke.js) an die Häuser der Schicht (dieselben Häuser wie im Node-Test) und an die Kerne der Seite:
// Wirtschaft (__wirtschaft), Geld (__geld), Betriebe (__betriebe), Sucht (__ausbauA().a10.su; ihr Haken im_laden fragt jetzt diese Schicht – WH81).
// Keine eigene Regel: wer im Laden ist, was gezeigt wird, ob gekauft werden darf, sagt der Kern; gebucht wird nur über den Kern der Ware (geld.js).
//  - Figur im Verkaufsraum eines erzeugten Ladens (Umriss und Geschoss, Fußhöhe steht) → Laden betreten; draußen → verlassen. Bodenhöhe an den Kern (spieler.boden, WH82).
//  - Zeigen per Blick (Kamera in Schulter- und Ich-Sicht, sonst Figur): der Kern sucht den Haken (12°, 8 m, Sicht frei); die Figur streckt den Arm dorthin (WH84).
//  - Zettel unten: Bild-Platzhalter, Ware, Preis, Grundpreis 1996, Lager, „[E] Kaufen“; E kauft nur bei offenem Zettel, sonst geht E an die Aktionsschicht (WH85).
//  - Bild: Verkäufer als Grauraum-Figur am Verkäuferplatz (blickt zur Figur bzw. zum gezeigten Haken, reicht nach dem Kauf), Waren als Kärtchen mit Preisschild an den Haken (WH86).
// Gegenproben (nur für test/k3-laden-theke-welt.cjs): ?ladentheke=unsichtbar | ohnee | ohneboden | ohnesucht | starr; für test/k3-laden-wirkung-welt.cjs: ohnewirkung (H2b3). Keine Namen, keine Bilder.
(function () {
  'use strict';
  const MODUS = (() => { try { return new URLSearchParams(location.search).get('ladentheke'); } catch (e) { return null; } })();
  if (MODUS === '0' || !window.K3 || !K3.LadenTheke3) return;
  const LT3 = K3.LadenTheke3;
  let TH = null, HI = null, SU = null, KAPUTT = null, SICHTBAR = MODUS !== 'unsichtbar';
  const WL = { spieler: { x: 0, y: 0, blick: 0, boden: NaN }, uhr: { t: 0 } };
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  function start() {
    const H = teil('hausInnen'); if (!H || !H.an) return false;
    const wi = teil('wirtschaft'), ge = teil('geld'), be = teil('betriebe'), A = teil('ausbauA'), k = teil('k3');
    if (!wi || !wi.w || !ge || !ge.g || !k || !k.W) return false;
    HI = H; WL.uhr = k.W.uhr; SU = (A && A.a10 && A.a10.su) || null;
    const le = teil('leben'), q2 = teil('polizei2');   // H2b3 (WH88–WH90): Wirkung von Essen, Arznei (leben.js) und Kleidung (polizei2.js)
    TH = new LT3.Theke({ gen: H.gen, wirtschaft: wi.w, geld: ge.g, sucht: SU, betriebe: (be && be.b) || null, leben: MODUS === 'ohnewirkung' ? null : (le && le.L) || null, polizei2: MODUS === 'ohnewirkung' ? null : (q2 && q2.Q) || null, welt: WL, mut: MODUS === 'starr' ? 'verkaeuferstarr' : '' });
    if (SU && MODUS !== 'ohnesucht') SU.im_laden = id => TH.im_laden(id);   // WH81: im Verkaufsraum gilt die Figur als nah (Befund 15 H2b1: hier verdrahtet)
    return true;
  }
  const imPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // Laden unter der Figur: Verkaufsraum eines erzeugten Hauses im Umriss, auf dem Geschoss (±1 m wie der Kern, WH82)
  function ladenHier(x, z, fuss) {
    for (const nr of HI.aktiv()) { const s = HI.soll(nr); if (!s || !imPoly(x, z, s.p)) continue; const g = HI.gen.haus(nr); if (!g || !g.laeden) continue;
      for (const L of g.laeden) { if (!L.verkauf || !L.verkauf.length || !L.kunde) continue;
        for (const rid of L.verkauf) { const r = g.raeume.find(q => q.id === rid); if (!r || !imPoly(x, z, r.poly)) continue;
          if (MODUS !== 'ohneboden' && Number.isFinite(fuss) && Math.abs(fuss - r.y) > TH.R.geschoss_m) continue; return [nr, L.id]; } } }
    return null;
  }
  // ---------- Zettel und Meldung (DOM) ----------
  const css = 'position:fixed;left:50%;transform:translateX(-50%);z-index:30;font:13px/1.35 sans-serif;color:#222;pointer-events:none;';
  const ZT = document.createElement('div'); ZT.id = 'lt-zettel'; ZT.style.cssText = css + 'bottom:140px;background:#efe7d2;border:1px solid #6b5a3e;padding:8px 10px;display:none;min-width:220px;box-shadow:2px 3px 0 rgba(0,0,0,.35)';
  const ME = document.createElement('div'); ME.id = 'lt-meldung'; ME.style.cssText = css + 'bottom:118px;background:rgba(0,0,0,.6);color:#fff;padding:3px 8px;display:none';
  const dazu = () => { if (document.body && !ZT.parentNode) { document.body.appendChild(ZT); document.body.appendChild(ME); } };
  const dm = pf => (pf / 100).toFixed(2).replace('.', ',') + ' DM';
  const LAGER = { da: 'da', knapp: 'knapp', leer: 'leer' };
  const WIRKUNG = { satt: 'macht satt, heilt etwas', heilt: 'heilt', kleidung: 'neue Kleidung', kippen: 'Zigaretten' };   // H2b3: was die Ware tut (Zettel)
  let zettelKey = '', meldBis = 0;
  function zeigeZettel(z) { dazu(); if (!z) { if (ZT.style.display !== 'none') ZT.style.display = 'none'; zettelKey = ''; return; }
    const taste = window.__tname ? window.__tname('KeyE') : 'E', key = taste + JSON.stringify(z); if (key === zettelKey && ZT.style.display !== 'none') return; zettelKey = key;
    ZT.innerHTML = '<div style="display:flex;gap:8px"><div style="width:52px;height:52px;background:#cfc6b0;border:1px dashed #6b5a3e;font-size:9px;display:flex;align-items:center;justify-content:center;text-align:center">[Bild]<br>' + z.bild + '</div><div>'
      + '<b></b><br>Preis: ' + dm(z.werte.preis_pf) + '<br><span style="font-size:11px">Grundpreis 1996: ' + dm(z.werte.grund_pf) + ' · Lager: ' + (LAGER[z.werte.lager] || z.werte.lager) + (z.werte.wirkung && WIRKUNG[z.werte.wirkung] ? ' · ' + WIRKUNG[z.werte.wirkung] : '') + '</span><br>[' + taste + '] Kaufen</div></div>';
    ZT.querySelector('b').textContent = z.text; ZT.style.display = 'block'; }
  function melde(t) { dazu(); ME.textContent = t; ME.style.display = 'block'; meldBis = performance.now() + 2500; }
  // ---------- je Bild: Lage an den Kern, Laden betreten/verlassen, zeigen ----------
  function blickWinkel() { const g = (typeof kam !== 'undefined' && (kam.modus === 1 || kam.modus === 2)) ? kam.gier : sp.blick; return Math.atan2(Math.sin(g), -Math.cos(g)); }   // Vorwärts des Motors (sin g, −cos g) → Winkel des Kerns atan2(dx, dz)
  let letztT = 0;
  function pflege() {
    if (!TH) { if (KAPUTT || !start()) return; }
    // zweiter Prüfer H2b3 Befund 12: Leben und Polizei II können nach dem ersten start() kommen – dann hier nachreichen (sonst bliebe die Wirkung still weg)
    if (MODUS !== 'ohnewirkung') { if (!TH.le) { const l = teil('leben'); if (l && l.L) TH.le = l.L; } if (!TH.q2) { const q = teil('polizei2'); if (q && q.Q) TH.q2 = q.Q; } }
    const zuFuss = !(typeof imAutoFlag === 'function' && imAutoFlag()), fuss = (typeof steht !== 'undefined' && steht !== undefined && steht !== null) ? steht : NaN;
    const S = WL.spieler; S.x = sp.x; S.y = sp.z; S.blick = blickWinkel(); S.boden = MODUS === 'ohneboden' ? NaN : fuss;
    const t = performance.now() / 1000; if (letztT) TH.schritt(Math.min(0.25, t - letztT)); letztT = t;
    const hier = zuFuss ? ladenHier(sp.x, sp.z, fuss) : null;
    if (!hier) { if (TH.z.id) TH.verlasse(); }
    else if (TH.z.nr !== hier[0] || TH.z.id !== hier[1]) { if (!TH.betrete(hier[0], hier[1]).ok) TH.verlasse(); }
    // Zeigen nur in Schulter- und Ich-Sicht (Befunde 2, 3 des zweiten Prüfers: von oben und im Flug keine Hand, kein Kärtchen zu sehen) und nur bei offenem Laden (Befund 5)
    const sicht = typeof kam !== 'undefined' && (kam.modus === 1 || kam.modus === 2), offen = TH.z.id ? TH.verkaeufer().da : false;
    if (TH.z.id && sicht && offen) { const r = TH.zeige(); zeigeZettel(r.ok ? TH.zettel() : null); } else { if (TH.z.gezeigt) TH.zeige_weg(); zeigeZettel(null); }
    if (meldBis && performance.now() > meldBis) { ME.style.display = 'none'; meldBis = 0; }
  }
  const _zeichne = zeichne; zeichne = function (dt) { if (!KAPUTT) { try { pflege(); } catch (e) { KAPUTT = String(e); console.error('ladentheke', e); try { if (TH) TH.verlasse(); zeigeZettel(null); } catch (e2) { /* nichts */ } } } return _zeichne(dt); };   /* Befund 1: nach einem Fehler kein Laden, kein Zettel, kein Kauf */
  // ---------- Taste E: kaufen, nur bei offenem Zettel (vor der Aktionsschicht, Fangphase) ----------
  const GRUND = { zu: 'Laden zu', kein_geld: 'Nicht genug Geld', leer: 'Ausverkauft', eigener_laden: 'Eigener Laden', nicht_kundenseite: 'Von hier nicht', voll: 'Tasche voll', nichts_gezeigt: 'Nichts gezeigt', gewahrsam: 'Nicht jetzt (Gewahrsam)', unterwegs: 'Nicht jetzt (unterwegs)', im_auto: 'Nicht im Auto', drinnen: 'Nicht jetzt', keine_kippen_hier: 'Gibt es hier nicht', zu_weit: 'Zu weit weg', kein_store: 'Kein Laden', keine_ware: 'Gibt es hier nicht', satt: 'Schon satt', gesund: 'Nicht nötig', krankenhaus: 'Nicht jetzt', liegt: 'Nicht jetzt', drin: 'Nicht jetzt', fahrgast: 'Nicht jetzt', keine_wirkung: 'Nein' };   // H2b3: Gründe aus leben.js / polizei2.js
  addEventListener('keydown', e => {
    if (e.code !== 'KeyE' || MODUS === 'ohnee' || KAPUTT || !TH || !TH.z.id || !TH.z.gezeigt || ZT.style.display === 'none' || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    { const K = window.__kampf && window.__kampf(); if (K && K.aktiv) return; }   /* Befund 4: im Kampf gehört E dem Kampf bzw. der Aktionsschicht */
    e.preventDefault(); e.stopImmediatePropagation(); if (window.__taste) window.__taste.KeyE = 0; if (e.repeat) return;
    const z = TH.zettel(), r = TH.kaufe();
    if (r.ok && r.wirkt && r.wirkt.fehler) console.error('ladentheke: Wirkung', r.wirkt.fehler);   // Befund 10
    melde(r.ok ? 'Gekauft: ' + r.ware + ' (' + dm(r.pf) + ')' : (GRUND[r.grund] || 'Nein') + (z ? ': ' + z.text : ''));
  }, true);
  // ---------- Bild: Verkäufer, Kärtchen, zeigender Arm (Grauraum, eigener Puffer je Bild) ----------
  let BUF = null, ORT_KARO = null; const GEZ = { verkaeufer: [], karten: [], arm: false };
  const FARBE = { koerper: [.56, .62, .7], kopf: [.85, .72, .6], brust: [.82, .85, .88], arm: [.56, .62, .7], karte: [.86, .82, .7], schild: [.97, .97, .94], rahmen: [.95, .8, .2], hand: [.78, .66, .56] };
  function baue() {
    GEZ.verkaeufer = []; GEZ.karten = []; GEZ.arm = false; const V = [];
    if (!TH || !TH.z.id || !SICHTBAR) return V;
    const E = TH.einrichtung(); if (!E) return V;
    const tri = (a, b, c, f) => { for (const q of [a, b, c]) V.push(q[0], q[1], q[2], 0, -100, f[0], f[1], f[2]); };
    const quad = (a, b, c, d, f) => { tri(a, b, c, f); tri(a, c, d, f); };
    // Kasten um Mitte (x, z), Richtung (fx, fz), Breite b, Tiefe t, Höhe y0..y1
    const kasten = (x, z, fx, fz, b, t, y0, y1, f) => { const rx = fz, rz = -fx, P = [[-b / 2, -t / 2], [b / 2, -t / 2], [b / 2, t / 2], [-b / 2, t / 2]].map(([u, v]) => [x + rx * u + fx * v, z + rz * u + fz * v]);
      for (let k = 0; k < 4; k++) { const a = P[k], c = P[(k + 1) % 4], m = .82 + .1 * (k % 2); quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], f.map(q => q * m)); }
      quad([P[0][0], y1, P[0][1]], [P[1][0], y1, P[1][1]], [P[2][0], y1, P[2][1]], [P[3][0], y1, P[3][1]], f); quad([P[0][0], y0, P[0][1]], [P[1][0], y0, P[1][1]], [P[2][0], y0, P[2][1]], [P[3][0], y0, P[3][1]], f); };
    // Stab von a nach b (Arm), Querschnitt d
    const stab = (a, b, d, f) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, u = [dx / L, dy / L, dz / L];
      let n1 = [-u[2], 0, u[0]]; const ln = Math.hypot(n1[0], n1[2]) || 1; n1 = [n1[0] / ln * d / 2, 0, n1[2] / ln * d / 2]; const n2 = [0, d / 2, 0];
      const e = (p, s1, s2) => [p[0] + n1[0] * s1 + n2[0] * s2, p[1] + n1[1] * s1 + n2[1] * s2, p[2] + n1[2] * s1 + n2[2] * s2];
      const S = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; for (let k = 0; k < 4; k++) { const s = S[k], q = S[(k + 1) % 4]; quad(e(a, s[0], s[1]), e(a, q[0], q[1]), e(b, q[0], q[1]), e(b, s[0], s[1]), f); } };
    // Verkäufer (WH79/WH86): Körper, Brust vorn heller, Kopf; „reicht“ = Arm zur Figur
    const v = TH.verkaeufer();
    if (v.da) { const fx = Math.sin(v.blick), fz = Math.cos(v.blick), y = v.boden;
      kasten(v.x, v.y, fx, fz, 0.44, 0.24, y, y + 1.45, FARBE.koerper); kasten(v.x + fx * 0.125, v.y + fz * 0.125, fx, fz, 0.3, 0.01, y + 0.95, y + 1.35, FARBE.brust);
      kasten(v.x, v.y, fx, fz, 0.22, 0.22, y + 1.47, y + 1.72, FARBE.kopf);
      if (v.zustand === 'reicht') stab([v.x + fz * 0.25, y + 1.25, v.y - fx * 0.25], [v.x + fx * 0.6 + fz * 0.2, y + 1.05, v.y + fz * 0.6 - fx * 0.2], 0.09, FARBE.arm);
      GEZ.verkaeufer.push({ x: v.x, z: v.y, blick: v.blick, zustand: v.zustand }); }
    // Kärtchen an den Haken: zum Kundenplatz gedreht, Preisschild darunter; das gezeigte mit Rahmen
    for (const h of E.haken) { const dx = E.kunde[0] - h.p[0], dz = E.kunde[1] - h.p[2], L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L, rx = fz, rz = -fx, s = 0.15, x = h.p[0] + fx * 0.01, z = h.p[2] + fz * 0.01, y = h.p[1] + (h.wand === 'tresen' ? 0.27 : 0);   /* Befund 9: Auslage steht auf dem Tresen, Schild über der Platte */
      const ec = (u, w, o) => [x + rx * u + fx * o, y + w, z + rz * u + fz * o];
      if (TH.z.gezeigt === h.n) quad(ec(-s - .04, -s - .04, -.005), ec(s + .04, -s - .04, -.005), ec(s + .04, s + .04, -.005), ec(-s - .04, s + .04, -.005), FARBE.rahmen);
      const f = FARBE.karte.map((c, k) => c * (.85 + .05 * ((h.i + k) % 3)));
      quad(ec(-s, -s, 0), ec(s, -s, 0), ec(s, s, 0), ec(-s, s, 0), f);
      quad(ec(-.07, -s - .1, .002), ec(.07, -s - .1, .002), ec(.07, -s - .03, .002), ec(-.07, -s - .03, .002), FARBE.schild);
      GEZ.karten.push({ p: h.p.slice(), n: h.n, rahmen: TH.z.gezeigt === h.n }); }
    // Arm der Figur zeigt auf den gezeigten Haken (WH84)
    const hk = TH.z.gezeigt ? E.haken.find(h => h.n === TH.z.gezeigt) : null;
    if (hk && Number.isFinite(WL.spieler.boden)) { const y = WL.spieler.boden, sx = sp.x, sz = sp.z, dx = hk.p[0] - sx, dz = hk.p[2] - sz, L = Math.hypot(dx, dz) || 1, fx = dx / L, fz = dz / L;
      const a = [sx + fz * 0.22, y + 1.35, sz - fx * 0.22], dy = hk.p[1] - a[1], LL = Math.hypot(dx, dy, dz) || 1, b = [a[0] + dx / LL * 0.6, a[1] + dy / LL * 0.6, a[2] + dz / LL * 0.6];
      stab(a, b, 0.08, FARBE.arm); kasten(b[0], b[2], fx, fz, 0.07, 0.12, b[1] - 0.04, b[1] + 0.04, FARBE.hand); GEZ.arm = true; }
    return V;
  }
  let BKEY = '';
  window.__ltZeichne = function (setz, kr) {
    const weg = () => { if (BUF) { gl.deleteBuffer(BUF.b); gl.deleteVertexArray(BUF.vao); BUF = null; } BKEY = ''; };
    if (KAPUTT || (typeof kam !== 'undefined' && kam.modus === 0)) { weg(); GEZ.verkaeufer = []; GEZ.karten = []; GEZ.arm = false; return 0; }   // von oben bleibt das Dach zu wie bei H1c
    // Befund 11: Puffer nur neu, wenn sich Laden, Zeigen, Verkäufer oder Figur (2 cm, 1°) ändern
    let key = ''; if (TH && TH.z.id && SICHTBAR) { const v = TH.verkaeufer(); key = TH.z.id + '|' + TH.z.gezeigt + '|' + v.da + '|' + v.zustand + '|' + Math.round((v.blick || 0) * 57) + '|' + (TH.z.gezeigt ? Math.round(sp.x * 50) + ',' + Math.round(sp.z * 50) + ',' + Math.round((WL.spieler.boden || 0) * 50) : ''); }
    if (key !== BKEY) { weg(); BKEY = key; let V; try { V = key ? baue() : (GEZ.verkaeufer = [], GEZ.karten = [], GEZ.arm = false, []); } catch (e) { console.error('ladentheke bild', e); return 0; } if (V.length) BUF = puffer(new Float32Array(V)); }
    if (!BUF) return 0; setz(P_FARBE); if (kr) kr(P_FARBE); if (!ORT_KARO) ORT_KARO = gl.getUniformLocation(P_FARBE, 'karo'); gl.uniform1f(ORT_KARO, 0);
    gl.bindVertexArray(BUF.vao); gl.drawArrays(gl.TRIANGLES, 0, BUF.n); return 1; };
  // ---------- Schnittstelle (Prüfung) ----------
  window.__ladenTheke = () => { if (!TH && !KAPUTT) { try { start(); } catch (e) { KAPUTT = String(e); } }
    return TH ? { an: true, modus: MODUS, TH, laden: TH.z.id, gezeigt: TH.z.gezeigt, zahl: Object.assign({}, TH.zahl), sichtbar: b => { SICHTBAR = !!b && MODUS !== 'unsichtbar'; },
      gezeichnet: () => JSON.parse(JSON.stringify(GEZ)), fehler: KAPUTT } : (KAPUTT ? { an: false, fehler: KAPUTT } : null); };
})();
