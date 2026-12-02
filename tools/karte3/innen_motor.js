// THE BLOCK – Innenräume im Motor (Spur E, AUSBAU-E; Auftrag 2026-11-29-2319-ausbau-e; Bauzettel docs/plan/bauzettel-innen-ab.md Abschnitt 2, Punkt 4).
// Nur in der Probe-Spieldatei (welt3.py mit INNEN=1 über tools/karte3/innen_probe.py). Läuft nach dem Motor; benutzt seine Namen (D, gl, sp, kam, steht, eye, puffer,
// prog, VS, NEBEL, KARO, lookAt, mul, dreiecken, WAND) und umwickelt bodenY, blockiert, einAus, sprung, schritt. Die Textstellen im Motor (Körperpuffer, Kamera, VP)
// setzt innen_probe.py ein (jede genau einmal, sonst bricht der Bau ab). Regeln und Zahlen stehen im Kern src/k3/innen.js, nicht hier.
(function () {
  'use strict';
  if (!D.innen || !window.K3 || !K3.Innen) return;
  const IN = K3.Innen.erstelle(D.innen); window.__innen = IN;
  const RAEUME = D.innen.raeume, RID = RAEUME.map(r => r.id);
  // ---------- Hülle im Körperpuffer: Bereiche je Körper (bauen() meldet sie) ----------
  const BER = [], UMG = [];       // UMG: alle übrigen Körper (Nachtarbeit N2b: Nachbarhäuser im Umkreis werden drinnen von oben und isometrisch mit dem Schnitt gezeichnet)
  window.__innenBereich = (h, a, b, c) => { if (h.ix) { BER.push({ ix: h.ix, ir: h.ir, a: a / 8, b: b / 8, c: c / 8 }); return; }
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const q of h.p) { x0 = Math.min(x0, q[0]); z0 = Math.min(z0, q[1]); x1 = Math.max(x1, q[0]); z1 = Math.max(z1, q[1]); }
    if (c > a) UMG.push({ a: a / 8, c: c / 8, x0, z0, x1, z1 }); };
  // Umkreis (Wahl W29, kippbar; Vorbild Project Zomboid in ideen.md): mindestens 30 m, isometrisch so weit, wie der Ausschnitt reicht (halbe Breite × 1,3)
  const umkreis = () => Math.max(30, kam.modus === 4 ? Math.max(4, kam.hoehe * .3) * innerWidth / Math.max(1, innerHeight) * 1.3 : 30);
  // ---------- Kollision und Boden: der Kern zusätzlich zum Motor; drinnen fragt die Kamera nur den Raum ----------
  const _blockiert = blockiert, _bodenY = bodenY, _einAus = einAus, _sprung = sprung, _schritt = schritt, _zeichne = zeichne;
  // Ohne Höhe fragt drinnen nur die Kamera (in zeichne) den Raum; andere Stellen ohne Höhe (z. B. gehwegBei der Passanten) sehen die Welt wie draußen
  let inZeichne = false, zdt = 1 / 30; zeichne = function (dt) { inZeichne = true; if (dt > 0 && dt < .5) zdt = dt; try { return _zeichne(dt); } finally { inZeichne = false; } };
  blockiert = function (x, z, r, y) { if (y === undefined && inZeichne && IN.spielerDrinnen()) return IN.blockiert(x, z, r, y); return _blockiert(x, z, r, y) || (y === undefined ? IN.huelle(x, z, r) : IN.blockiert(x, z, r, y)); };
  bodenY = function (x, z, ref) { const g = _bodenY(x, z, ref), b = IN.boden(x, z, ref); return b === null ? g : b; };
  einAus = function () { if (IN.spielerDrinnen() || IN.zustand().blende > 0) return; return _einAus.apply(this, arguments); };
  sprung = function (i) {
    IN.abbrechen(); _sprung(i); const o = D.orte[i]; if (!o) return;
    if (o.innen_y !== undefined) { steht = o.innen_y; sp.y = 0; sp.vy = 0; sp.luft = false; }
    if (o.sicht !== undefined) sicht(o.sicht);
    IN.schritt(0, { x: sp.x, z: sp.z, y: steht === undefined ? bodenY(sp.x, sp.z) : steht, blick: sp.blick, auto: false });
  };
  window.__innenKamK = (tp, r, A, k) => IN.kameraK(tp, r, A, k);
  window.__innenKamY = (e, st) => IN.kameraY(e, st);
  // N4a (Wahl W34): rückt die Schulterkamera drinnen an den Kopf, hebt sie sich und schaut von oben auf die Figur; Lauf 3: mit Übergang in der Zeit (Kern kameraFolge)
  // und Kopf mit Sprunghöhe wie der Motor (tp: Fuß + kam.hoch + sp.y × 0,85; Befund 15 des zweiten Prüfers); sonst bleibt alles
  window.__innenZiel = (r, ziel) => { const n = IN.kameraFolge(eye, ziel, [sp.x, (steht === undefined ? 0 : steht) + kam.hoch + (sp.y || 0) * .85, sp.z], r, zdt); window.__innenNah = !!n; if (!n) return ziel; eye = n.eye; return n.ziel; };
  // ---------- Schritt: Kern nach dem Motor; Blende, Halten, Setzen ----------
  const blende = document.createElement('div'); blende.id = 'innenBlende'; blende.style.cssText = 'position:fixed;inset:0;background:#141210;opacity:0;pointer-events:none;z-index:30';
  document.body.appendChild(blende);
  const zettel = document.createElement('div'); zettel.className = 'zettel'; zettel.id = 'innenZettel'; zettel.style.cssText = 'left:12px;top:128px;max-width:320px;font-size:13px';
  document.body.appendChild(zettel);
  let zt = 0; window.__innenLog = [];
  schritt = function (dt) {
    _schritt(dt);
    const yv = steht === undefined ? bodenY(sp.x, sp.z) : steht;
    const a = IN.schritt(dt, { x: sp.x, z: sp.z, y: yv, blick: sp.blick, auto: imAutoFlag() }), z = IN.zustand();
    if (imAutoFlag() && kam.modus === 4) sicht(1);                               // Sicht 5 nur zu Fuß
    if (a && a.setze) { sp.x = a.setze.x; sp.z = a.setze.z; steht = a.setze.y; sp.blick = a.setze.blick; if (kam.modus !== 0 && kam.modus !== 4) kam.gier = a.setze.blick;   // von oben und isometrisch dreht die Ansicht nicht
      sp.y = 0; sp.vy = 0; sp.luft = false; AL = null; window.__innenLog.push(['setze', a.setze]); }
    else if (z.halte) { sp.x = z.halte.x; sp.z = z.halte.z; }
    blende.style.opacity = z.blende.toFixed(3);
    zt += dt; if (zt > .25) { zt = 0; zettelZeigen(z); }
  };
  schritt.innen = _schritt;   // AUSBAU-GESAMT (Auftrag 2026-12-02-1743-aufraeumen): die Hülle darunter bleibt in der Kette erreichbar (Ladetest Inventar sucht den Mantel tempo_faktor)
  function zettelZeigen(z) {
    if (!z.drinnen) { zettel.innerHTML = '<b>Innen (Probe)</b> · draußen'; return; }
    const r = RAEUME[RID.indexOf(z.raum)], e = r.ebenen.find(q => q.n === z.ebene), yv = steht === undefined ? bodenY(sp.x, sp.z) : steht, n = [];
    for (const k of r.koerper) if (k.name && k.art === 'moebel' && Math.abs(k.y0 - yv) < 2.5) { const m = k.p.reduce((s, p) => [s[0] + p[0] / k.p.length, s[1] + p[1] / k.p.length], [0, 0]); if (Math.hypot(m[0] - sp.x, m[1] - sp.z) < 4) n.push(k.name); }
    for (const s of r.stellflaechen) { const m = s.p.reduce((q, p) => [q[0] + p[0] / s.p.length, q[1] + p[1] / s.p.length], [0, 0]); if (Math.abs(s.y - yv) < 2.5 && Math.hypot(m[0] - sp.x, m[1] - sp.z) < 3) n.push('Stellfläche ' + s.name + ' (' + s.zweck + ')'); }
    // Lauf 3 (N7): nahe einem Fenster steht sein Fensterblick (nur Daten; nahtlose Räume liegen in der Welt, Räume mit Schnitt geben den Punkt an der echten Fassade an).
    // Höhe: Auge über den Füßen, bis 6 m (Fensterband der Halle); die Füße ohne steht aus bodenY (zweiter Prüfer N7, Befunde 5 und 6: vorher 0 und ±3 m – der Zettel blieb leer)
    const fb = (r.fensterblick || []).filter(q => r.art === 'nahtlos' ? Math.hypot(q.x - sp.x, q.z - sp.z) < 3 && q.y >= yv && q.y - yv < 6 : true).map(q => 'Fenster: ' + q.ziel + ' in ' + Number(q.abstand).toFixed(1) + ' m' + (q.gegenueber ? ', gegenüber ' + q.gegenueber.haus : '') + (q.haus ? ' (' + q.haus + ')' : '') + (q.verdeckt && q.verdeckt.anteil > 0 ? ' · davor ' + (q.verdeckt.rolle || q.verdeckt.haus) + ' ' + Math.round(q.verdeckt.anteil * 100) + ' %' : ''));
    zettel.innerHTML = '<b>Innen (Probe)</b> · ' + r.name + ' · ' + (r.art === 'nahtlos' ? 'nahtlos' : 'Schnitt') + '<br>Ebene ' + (e ? e.name : z.ebene) + (n.length ? '<br><small>nah: ' + [...new Set(n)].join(', ') + '</small>' : '') + (fb.length ? '<br><small>' + fb.slice(0, 3).join('<br>') + '</small>' : '');
  }
  // ---------- Sicht 5: isometrisch (gerade Projektion, fester Neigungswinkel; Q/E und Maus drehen, Mausrad zoomt) ----------
  const ISO_NEIG = Math.atan(1 / Math.SQRT2);           // 35,26° – echte Isometrie (ideen.md: Draufsicht von schräg oben ohne Fluchtpunkt)
  function ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
  window.__innenVP = function (w, h) {
    const g = kam.gier, c = Math.cos(ISO_NEIG), ziel = [sp.x, (steht === undefined ? 0 : steht) + 1, sp.z], d = [-Math.sin(g) * c, Math.sin(ISO_NEIG), Math.cos(g) * c], abst = 300;
    eye = [ziel[0] + d[0] * abst, ziel[1] + d[1] * abst, ziel[2] + d[2] * abst]; rechts = [Math.cos(g), 0, Math.sin(g)];
    const H = Math.max(4, kam.hoehe * .3), B = H * w / h; return mul(ortho(-B, B, -H, H, 1, 900), lookAt(eye, ziel, [0, 1, 0]));
  };
  HILFE[4] = '<b>Isometrisch:</b> <b>W A S D</b> laufen (wie Schulter) · <b>Q E</b> oder <b>Maus</b> drehen · <b>Mausrad</b> Ausschnitt · <b>1 2 3 4</b> andere Sichten';
  { const b = document.createElement('button'); b.dataset.m = '4'; b.textContent = '5 · Isometrisch'; b.onclick = () => { sicht(4); b.blur(); }; document.getElementById('sicht').appendChild(b); }
  addEventListener('keydown', e => { if (e.code === 'Digit5' && !imAutoFlag()) sicht(4); });
  // ---------- Bild: Innenteile mit eigenem Programm (alles über der Schnitthöhe fällt weg) ----------
  const P_INNEN = prog(VS, `#version 300 es
precision highp float;in vec2 vuv;in vec3 vc;in float vd;${NEBEL}${KARO}uniform float schnitt;out vec4 o;
void main(){if(vp.y>schnitt)discard;vec3 c=vc;if(vuv.y>-50.){if(vuv.y<0.)c*=.8;else{float k=clamp(1.-vd/380.,0.,1.);c*=mix(1.,mix(.84,1.,smoothstep(0.,.04,fract(vuv.y))),k);c*=mix(1.,mix(.94,1.,smoothstep(0.,.03,fract(vuv.x/3.))),k);}}c=raster(c,vuv.y>-50.?vec2(vuv.x,vp.y):vp.xz,vd);o=vec4(dunst(c,vd),1.);}`);
  const hell = (nx, nz) => .78 + .22 * Math.max(0, -nx * .5 + nz * .86);
  const FARBE = { boden: [.66, .63, .58], empore: [.6, .57, .52], decke: [.7, .69, .66], wand_innen: [.8, .79, .76], gelaender: [.33, .34, .36], saeule: [.55, .54, .5], treppe: [.52, .46, .38],
    moebel: [.6, .53, .47], maschine: [.32, .33, .35], tafel: [.28, .36, .32], fenster: [.62, .72, .78], leere: [.17, .15, .13],
    stell: { lager: [.86, .78, .45], werkbank: [.8, .62, .4], bett: [.7, .7, .85], sitzen: [.7, .7, .85], tisch: [.7, .7, .85], kueche: [.7, .7, .85], frei: [.78, .86, .7], kasse: [.95, .55, .3], stiller_alarm: [.95, .25, .2], personal: [.6, .8, .9], kunde: [.7, .9, .6], auslage: [.95, .85, .4], tresor: [.9, .3, .3] } };
  const GEB = {};          // je Raum: Puffer
  function bauRaum(ri) {
    const r = RAEUME[ri], v = [];
    const P = (x, y, z, u, w, c, f) => v.push(x, y, z, u, w, c[0] * f, c[1] * f, c[2] * f);
    const quad = (a, b, c, d, u4, w4, col, f) => { for (const i of [0, 1, 2, 0, 2, 3]) { const q = [a, b, c, d][i]; P(q[0], q[1], q[2], u4 ? u4[i] : 0, w4 ? w4[i] : -100, col, f); } };
    const kasten = (p, y0, y1, col) => { const n = p.length; let fl = 0; for (let i = 0; i < n; i++) fl += p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1]; const s = fl > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) { const A = p[i], B = p[(i + 1) % n], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1; quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], null, null, col, hell(s * dz / l, -s * dx / l)); }
      const t = dreiecken(p).d; for (const q of t) P(q[0], y1, q[1], 0, -100, col, 1); for (const q of t) P(q[0], y0, q[1], 0, -100, col, .7); };
    if (r.art === 'nahtlos') {
      // Wände der Hülle: außen genau wie der Motor (Farbe, Licht, Geschosslinien), innen hell ohne Linien; Laibungen der Öffnungen
      for (const w of r.waende) {
        const h = D.haus[w.h], Pp = h.p, s = dreiecken(Pp).s, A = Pp[w.e], B = Pp[(w.e + 1) % Pp.length], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1;
        const ton = .94 + ((h.nr * 37) % 13) / 100, f = hell(s * dz / l, -s * dx / l) * ton, wc = (WAND[D.arten[h.a]] || [206, 196, 178]).map(c => c / 255), g = h.h / Math.max(1, h.s);
        const pa = [A[0] + dx / l * w.t0, A[1] + dz / l * w.t0], pb = [A[0] + dx / l * w.t1, A[1] + dz / l * w.t1], ia = [pa[0] - w.n[0] * w.dicke, pa[1] - w.n[1] * w.dicke], ib = [pb[0] - w.n[0] * w.dicke, pb[1] - w.n[1] * w.dicke];
        const u0 = w.lauf + w.t0, u1 = w.lauf + w.t1, v0 = (w.y0 - h.z) / g, v1 = (w.y1 - h.z) / g;
        quad([pa[0], w.y0, pa[1]], [pb[0], w.y0, pb[1]], [pb[0], w.y1, pb[1]], [pa[0], w.y1, pa[1]], [u0, u1, u1, u0], [v0, v0, v1, v1], wc, f);
        quad([ia[0], w.y0, ia[1]], [ib[0], w.y0, ib[1]], [ib[0], w.y1, ib[1]], [ia[0], w.y1, ia[1]], null, null, FARBE.wand_innen, hell(-w.n[0], -w.n[1]));
      }
      for (const o of r.oeffnungen) { const ia = [o.a[0] - o.n[0] * o.dicke, o.a[1] - o.n[1] * o.dicke], ib = [o.b[0] - o.n[0] * o.dicke, o.b[1] - o.n[1] * o.dicke];
        for (const [p, q] of [[o.a, ia], [o.b, ib]]) quad([p[0], o.y0, p[1]], [q[0], o.y0, q[1]], [q[0], o.y1, q[1]], [p[0], o.y1, p[1]], null, null, FARBE.wand_innen, .9);
        quad([o.a[0], o.y1, o.a[1]], [o.b[0], o.y1, o.b[1]], [ib[0], o.y1, ib[1]], [ia[0], o.y1, ia[1]], null, null, FARBE.wand_innen, .75);
        if (o.art === 'fenster') quad([o.a[0], o.y0, o.a[1]], [o.b[0], o.y0, o.b[1]], [ib[0], o.y0, ib[1]], [ia[0], o.y0, ia[1]], null, null, FARBE.wand_innen, 1); }
      const B = r.bild;
      for (let i = 0; i < B.boden.length; i += 2) P(B.boden[i], r.y0, B.boden[i + 1], 0, -100, FARBE.boden, 1);
      if (B.empore) { const ye = r.ebenen[1].y, du = ye - r.empore_dicke;      // Empore (Kesselhaus); gewöhnliche Häuser haben keine (Nachtarbeit N2)
        for (let i = 0; i < B.empore.length; i += 2) P(B.empore[i], ye, B.empore[i + 1], 0, -100, FARBE.empore, 1);
        for (let i = 0; i < B.empore.length; i += 2) P(B.empore[i], du, B.empore[i + 1], 0, -100, FARBE.empore, .7);
        for (const ring of B.empore_rand) for (let i = 0; i + 3 < ring.length; i += 2) quad([ring[i], du, ring[i + 1]], [ring[i + 2], du, ring[i + 3]], [ring[i + 2], ye, ring[i + 3]], [ring[i], ye, ring[i + 1]], null, null, FARBE.empore, .85); }
      if (r.decke) kasten(r.decke.p, r.decke.y0, r.decke.y1, FARBE.decke);     // Decke über dem Erdgeschoss (Kneipe): von oben und isometrisch fällt sie mit dem Schnitt weg
    } else {
      for (const w of r.waende_frei) kasten(w.p, w.y0, w.y1, FARBE.wand_innen);
      const b = r.boeden[0].p; quad([b[0][0], r.y0, b[0][1]], [b[1][0], r.y0, b[1][1]], [b[2][0], r.y0, b[2][1]], [b[3][0], r.y0, b[3][1]], null, null, FARBE.boden, 1);
      kasten(r.decke.p, r.decke.y0, r.decke.y1, FARBE.decke);
      for (const f of r.blinde_fenster) kasten(f.p, f.y0, f.y1, FARBE.fenster);
    }
    for (const t of r.treppen) { const hT = (x, z) => { const s = Math.max(0, Math.min(t.l, (x - t.a[0]) * t.d[0] + (z - t.a[1]) * t.d[1])); return t.y0 + (t.y1 - t.y0) * s / t.l; };
      const q = t.p.map(p => [p[0], hT(p[0], p[1]), p[1]]); quad(q[0], q[1], q[2], q[3], null, null, FARBE.treppe, 1.05);
      for (let k = 1; k < 16; k++) { const a = t.a[0] + t.d[0] * t.l * k / 16, c = t.a[1] + t.d[1] * t.l * k / 16, nx = -t.d[1], nz = t.d[0], y = hT(a, c) + .004, wq = .6;
        quad([a - nx * wq, y, c - nz * wq], [a + nx * wq, y, c + nz * wq], [a + nx * wq + t.d[0] * .05, y, c + nz * wq + t.d[1] * .05], [a - nx * wq + t.d[0] * .05, y, c - nz * wq + t.d[1] * .05], null, null, FARBE.treppe, .7); } }
    // Trennwände (innen = 1) als Kasten; Hüllwände kommen aus r.waende (Lauf 1 ließ die Trennwände unsichtbar – zweiter Prüfer N2)
    for (const k of r.koerper) { if (k.art === 'wand' && !k.innen) continue; const col = k.art === 'moebel' ? (/Maschine|Schwungrad/.test(k.name) ? FARBE.maschine : /Schalttafel/.test(k.name) ? FARBE.tafel : /Kasse/.test(k.name) ? FARBE.stell.kasse : FARBE.moebel) : FARBE[k.art] || FARBE.moebel; kasten(k.p, k.y0, k.y1, col); }
    for (const s of r.stellflaechen) { if (s.unter || s.in) continue; const c = FARBE.stell[s.zweck] || [.8, .8, .8], y = s.y + .012, p = s.p; quad([p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], [p[2][0], y, p[2][1]], [p[3][0], y, p[3][1]], null, null, c, 1); }
    GEB[ri] = { b: puffer(new Float32Array(v)) };
    if (r.art === 'schnitt') { const [cx, cz] = r.umriss.reduce((s, p) => [s[0] + p[0] / r.umriss.length, s[1] + p[1] / r.umriss.length], [0, 0]), L = 1000, y = r.y0 - .03, w = [];
      // in Kacheln zu 50 m: der Dunst rechnet je Ecke, eine Riesenfläche wäre in der Mitte voll Dunst (isometrisch, Abstand 300 m)
      for (let i = -L; i < L; i += 50) for (let j = -L; j < L; j += 50) for (const q of [[0, 0], [50, 0], [50, 50], [0, 0], [50, 50], [0, 50]]) w.push(cx + i + q[0], y, cz + j + q[1], 0, -100, ...FARBE.leere);
      GEB[ri].leere = puffer(new Float32Array(w)); }
    dreiecke += v.length / 24;
  }
  RAEUME.forEach((r, i) => bauRaum(i));
  window.__innenKoerper = function (setz, kr) {
    let rufe = 0; const z = IN.zustand(), ri = RID.indexOf(z.raum), weg = [];
    const schnittB = [];       // Dach der Hülle, Aufsätze, Nachbarteile: von oben und isometrisch drinnen mit dem Schnitt gezeichnet statt ganz
    for (const e of BER) { const aus = ri === e.ir && IN.dachAus(kam.modus); if (e.ix === 1) { weg.push([e.a, e.b]); if (aus) { weg.push([e.b, e.c]); schnittB.push([e.b, e.c]); } } else if (aus) { weg.push([e.a, e.c]); schnittB.push([e.a, e.c]); } }
    let umg = 0;
    const R_ = umkreis();
    if (ri >= 0 && RAEUME[ri].art === 'nahtlos' && IN.dachAus(kam.modus)) {   // Nachbarhäuser im Umkreis: alles über dem Schnitt weg (sonst verdecken sie isometrisch den Raum); unter dem Schnitt bleibt alles, wie es ist
      for (const e of UMG) { const dx = Math.max(e.x0 - sp.x, 0, sp.x - e.x1), dz = Math.max(e.z0 - sp.z, 0, sp.z - e.z1); if (dx * dx + dz * dz > R_ * R_) continue; weg.push([e.a, e.c]); schnittB.push([e.a, e.c]); umg++; } }
    weg.sort((p, q) => p[0] - q[0]); let pos = 0;
    for (const [a, b] of weg) { if (a > pos) { gl.drawArrays(gl.TRIANGLES, pos, a - pos); rufe++; } pos = Math.max(pos, b); }
    if (koerper.n > pos) { gl.drawArrays(gl.TRIANGLES, pos, koerper.n - pos); rufe++; }
    setz(P_INNEN); kr(P_INNEN); const sh = IN.schnittHoehe(kam.modus, steht === undefined ? 0 : steht);
    if (schnittB.length) { gl.uniform1f(gl.getUniformLocation(P_INNEN, 'schnitt'), sh); gl.bindVertexArray(koerper.vao); for (const [a, b] of schnittB) { gl.drawArrays(gl.TRIANGLES, a, b - a); rufe++; } }
    for (const i in GEB) { const r = RAEUME[i]; if (r.art === 'schnitt' && +i !== ri && Math.abs(eye[1] - r.y0) > 60) continue;
      gl.uniform1f(gl.getUniformLocation(P_INNEN, 'schnitt'), +i === ri ? sh : 1e9);
      gl.bindVertexArray(GEB[i].b.vao); gl.drawArrays(gl.TRIANGLES, 0, GEB[i].b.n); rufe++;
      if (GEB[i].leere && +i === ri) { gl.bindVertexArray(GEB[i].leere.vao); gl.drawArrays(gl.TRIANGLES, 0, GEB[i].leere.n); rufe++; } }
    window.__innenBild = { schnitt: sh, weg: weg.length, geschnitten: schnittB.length, umgebung: umg, umkreis: R_, raum: z.raum, modus: kam.modus };
    setz(P_FARBE); kr(P_FARBE); return rufe;
  };
})();
