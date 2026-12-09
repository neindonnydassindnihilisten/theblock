// THE BLOCK – Spiel-UI: große Karte (M), Minikarte mit Route entlang der Straßen, Namen über Türen (Auftrag 2026-12-03-1618-spiel-ui, Bauzettel docs/plan/bauzettel-spiel-ui.md).
// Nur in dist/der-block-spiel.html (welt3.py mit SPIEL=1), läuft nach tools/karte3/spiel.js. Liest dieselben Daten wie Motor und Kerne (eine Wahrheit):
// Kartenbild D.karte, Namen D.namen, Gehwegnetz D.k3f, Orte der Spiel-Schicht. Ändert weder Motor noch Kerne; namenZeigen des Motors wird nur umhüllt.
// Symbole, Schrift und Farben sind PLATZHALTER im Look des UI-Entwurfs „Buntstift wie die Welt“.
(function () {
  'use strict';
  if (window.__spielUI) return;
  const SP = window.__spiel && window.__spiel();
  if (!SP || !D.karte || !D.k3f) { window.__spielUI = () => null; return; }
  const W = window.__k3().W, GEGEN = new URLSearchParams(location.search).get('uiGegenprobe') || '';
  const WX = 2304, HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const spieler = () => ({ x: window.__sp.x, y: window.__sp.z });

  // ---------- Gehwegnetz und Wegsuche (Dijkstra mit Halde) ----------
  const P = D.k3f.punkte, N = P.length, NB = Array.from({ length: N }, () => []);
  for (const k of D.k3f.kanten) { const a = k[0], b = k[1], l = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); NB[a].push(b, l); NB[b].push(a, l); }
  const ZELLE = 25, GRID = new Map();
  P.forEach((q, i) => { if (!NB[i].length) return; const k = Math.floor(q[0] / ZELLE) + ',' + Math.floor(q[1] / ZELLE); if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(i); });
  function knotenBei(x, y) { const cx = Math.floor(x / ZELLE), cy = Math.floor(y / ZELLE); let b = -1, bd = Infinity;
    for (let r = 0; r < 12 && (b < 0 || r < 2); r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      for (const n of GRID.get((cx + i) + ',' + (cy + j)) || []) { const d = Math.hypot(P[n][0] - x, P[n][1] - y); if (d < bd) { bd = d; b = n; } } }
    return b; }
  function dijkstra(s, t) { const dist = new Float64Array(N).fill(Infinity), vor = new Int32Array(N).fill(-1), H = []; dist[s] = 0; H.push([0, s]);
    const hoch = i => { while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
    const runter = i => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } };
    while (H.length) { const [d, u] = H[0]; const last = H.pop(); if (H.length) { H[0] = last; runter(0); } if (d > dist[u]) continue; if (u === t) break;
      const nb = NB[u]; for (let k = 0; k < nb.length; k += 2) { const v = nb[k], nd = d + nb[k + 1]; if (nd < dist[v]) { dist[v] = nd; vor[v] = u; H.push([nd, v]); hoch(H.length - 1); } } }
    if (dist[t] === Infinity) return null; const w = []; for (let u = t; u >= 0; u = vor[u]) w.push(u); return w.reverse(); }
  // Route von einem Punkt zu einem Ziel: { knoten, punkte [[x,y]…], laenge, erreicht }
  function route(von, nach) {
    const a = knotenBei(von.x, von.y), b = knotenBei(nach.x, nach.y); if (a < 0 || b < 0) return { knoten: [], punkte: [], laenge: 0, erreicht: false };
    let kn = GEGEN === 'luftlinie' ? [a, b] : dijkstra(a, b), erreicht = true;
    if (!kn) { kn = [a]; erreicht = false; }
    const pt = [[von.x, von.y], ...kn.map(i => P[i]), ...(erreicht ? [[nach.x, nach.y]] : [])]; let l = 0; for (let i = 1; i < pt.length; i++) l += Math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]);
    return { knoten: kn, punkte: pt, laenge: l, erreicht };
  }
  let R = null, rZiel = null, rVon = null, rZeit = 0;
  function routeAktuell() {
    const z = SP.aktuellesZiel(); if (!z) { R = null; rZiel = null; return null; }
    const s = spieler(), neu = !rZiel || rZiel.x !== z.x || rZiel.y !== z.y;
    if (neu || (performance.now() - rZeit > 1500 && Math.hypot(s.x - rVon.x, s.y - rVon.y) > 8)) {
      R = route(s, z); rZiel = { x: z.x, y: z.y }; rVon = s; rZeit = performance.now();
      if (neu && !R.erreicht) SP.melde('Kein Weg auf dem Gehwegnetz bis zum Ziel – Linie endet am nächsten erreichbaren Punkt');
    }
    return R;
  }

  // ---------- Symbole (Platzhalter: Kreis mit Buchstabe) ----------
  const SYM = { kiosk: ['K', '#d9a441'], werkstatt: ['W', '#8a6d52'], autohaendler: ['A', '#5f7fa3'], waffen: ['§', '#7a3b33'], krankenhaus: ['+', '#c0392b'], apotheke: ['Ap', '#4f8a5b'],
    imbiss: ['I', '#c9733a'], klamotten: ['Kl', '#8b6ea8'], bank: ['B', '#5a6b5a'], telefon: ['T', '#d4b03c'], haltestelle: ['H', '#3f7a3a'], bahnhalt: ['S', '#2e6f8f'], treff: ['R', '#2b2620'], innen: ['⌂', '#6d5c4b'] };
  const FILTER = Object.fromEntries(Object.keys(SYM).map(a => [a, true]));
  /* MH-M U3 Anfang (Strang M, Paket U3a; Auftrag 2026-12-09-1318-u3a; Bauzettel docs/plan/bauzettel-karte-mh.md): mit dem Karten-Kern K3.Karte3 (nur im Bau mit MH_M=1)
     zeigt die Karte alle Orte als Emailleschilder, Filter je Gruppe (gemerkt), Hinweis mit den Handlungen der Aktionsschicht, blinkende Position,
     Straßen schon in der Grundansicht, Ping (Rechtsklick) nur auf Stadtplan und Minikarte, Taste aus der Belegung. Ohne Kern zeichnet sie wie am 03.12. */
  const K3K = window.K3 && window.K3.Karte3, KGEGEN = new URLSearchParams(location.search).get('karteGegenprobe') || '';
  let KU = null;
  if (K3K) { let fz = null; try { fz = JSON.parse(localStorage.getItem('theblock-karte-filter') || 'null'); } catch (x) { fz = null; }
    KU = new K3K.Karte({ zustand: fz && KGEGEN !== 'filter' ? { filter: fz } : null }); }
  const KT0 = performance.now(), kJetzt = () => (performance.now() - KT0) / 1000;
  const kTaste = () => (KGEGEN !== 'taste' && window.__tname ? window.__tname('KeyM') : 'M');
  const GEZ = { namen: [], mini_text: '' };
  const zeigt = (a, o) => (KU ? KU.sichtbar(o) : FILTER[a]);
  function emaille(c, x, y, sch, gr) { const w = 34 * gr, h = 22 * gr, r = 4 * gr, rr = (x0, y0, ww, hh, q) => { c.beginPath(); c.moveTo(x0 + q, y0); c.arcTo(x0 + ww, y0, x0 + ww, y0 + hh, q); c.arcTo(x0 + ww, y0 + hh, x0, y0 + hh, q); c.arcTo(x0, y0 + hh, x0, y0, q); c.arcTo(x0, y0, x0 + ww, y0, q); c.closePath(); };
    rr(x - w / 2, y - h / 2, w, h, r); c.fillStyle = sch.farbe; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#2b2620'; c.stroke();
    const e = 2.6 * gr; rr(x - w / 2 + e, y - h / 2 + e, w - 2 * e, h - 2 * e, Math.max(1, r - e / 2)); c.lineWidth = 1.3 * gr; c.strokeStyle = '#f4efe3'; c.stroke();
    c.fillStyle = '#f4efe3'; c.font = 'bold ' + Math.round(11 * gr) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sch.kuerzel, x, y + 0.5); }
  function zeichneSymbol(c, x, y, a, o, gr) { if (KU && KGEGEN !== 'kreis') return emaille(c, x, y, K3K.schild(o), Math.max(0.85, gr)); if (!SYM[a] && KU) { const s = K3K.schild(o); SYM[a] = [s.kuerzel, s.farbe]; } symbol(c, x, y, a, gr); }
  function pingMarke(c, x, y, f, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2b2620'; c.stroke(); c.beginPath(); c.arc(x, y, r + 4, 0, 7); c.lineWidth = 1.5; c.strokeStyle = f; c.stroke(); }
  function pingPfeil(c, x, y, w, f) { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.moveTo(11, 0); c.lineTo(-7, -9); c.lineTo(-3, 0); c.lineTo(-7, 9); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2b2620'; c.stroke(); c.restore(); }
  /* MH-M U3 Ende */
  function orteSymbole() { const r = []; for (const o of SP.ORTE) { let a = o.waffen ? 'waffen' : o.art; if (a === 'currywurst' && !KU) a = 'imbiss'; if (SYM[a] || KU) r.push({ a, o }); } return r; }   /* MH-M U3: mit Kern alle Orte */
  const ALLE = orteSymbole();
  function symbol(c, x, y, a, gr = 1) { const [t, f] = SYM[a], r = 9 * gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#2b2620'; c.stroke();
    c.fillStyle = '#f4efe3'; c.font = 'bold ' + Math.round(10 * gr) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 0.5); }
  function linie(c, pts, f, breit) { if (!pts || pts.length < 2) return; c.lineJoin = c.lineCap = 'round';
    c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = '#2b2620'; c.lineWidth = breit + 4; c.stroke(); c.strokeStyle = f; c.lineWidth = breit; c.stroke(); }
  function fahne(c, x, y, gr = 1) { c.lineWidth = 2; c.strokeStyle = '#2b2620'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 22 * gr); c.stroke(); c.beginPath(); c.moveTo(x, y - 22 * gr); c.lineTo(x + 14 * gr, y - 17 * gr); c.lineTo(x, y - 12 * gr); c.closePath(); c.fillStyle = '#ff5a1f'; c.fill(); c.stroke(); }
  function figur(c, x, y, w) { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.moveTo(0, -10); c.lineTo(7, 8); c.lineTo(0, 4); c.lineTo(-7, 8); c.closePath(); c.fillStyle = '#c0392b'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#f4efe3'; c.stroke(); c.restore(); }
  const ROUTE_F = '#ff5a1f';
  const bild = new Image(); let bildOk = false; bild.onload = () => { bildOk = true; }; bild.src = D.karte.src;
  const BPM = () => (bild.width || 1536) / WX;   // Bildpunkte des Kartenbilds je Meter (wie karteZeichnen im Motor)

  // ---------- Minikarte unten links ----------
  const MINI = document.createElement('div'); MINI.id = 'spielMini'; MINI.className = 'sp-kasten'; MINI.style.cssText = 'left:12px;bottom:12px;width:250px;height:250px;padding:0;overflow:hidden;transform:rotate(-1deg)';
  const MC = document.createElement('canvas'); MC.width = MC.height = 250; MC.style.cssText = 'position:static;display:block;width:250px;height:250px;inset:auto'; MINI.appendChild(MC); document.body.appendChild(MINI);   // feste Größe: der Motor streckt jede Leinwand auf das ganze Fenster
  const MPM = 0.85;   // Bildschirmpunkte je Meter auf der Minikarte (rund 290 m im Bild)
  let miniZiel = null;
  function zeichneMini() {
    const c = MC.getContext('2d'), s = spieler(), g = window.__kam ? window.__kam.gier : 0, H = 125;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#efe7d6'; c.fillRect(0, 0, 250, 250);
    c.save(); c.translate(H, H); c.rotate(-g);
    if (bildOk) { const k = MPM / BPM(); c.save(); c.scale(k, k); c.globalAlpha = .85; c.drawImage(bild, -s.x * BPM(), -s.y * BPM()); c.restore(); c.globalAlpha = 1; }
    const w = (x, y) => [(x - s.x) * MPM, (y - s.y) * MPM];
    for (const { a, o } of ALLE) { if (!zeigt(a, o)) continue; const q = w(o.x, o.y); if (Math.hypot(q[0], q[1]) > 150) continue; c.save(); c.translate(q[0], q[1]); c.rotate(g); zeichneSymbol(c, 0, 0, a, o, .8); c.restore(); }
    const r = routeAktuell(), z = SP.aktuellesZiel(); miniZiel = null;
    if (r) linie(c, r.punkte.map(q => w(q[0], q[1])), ROUTE_F, 6);
    if (z) { const q = w(z.x, z.y), cos = Math.cos(-g), sin = Math.sin(-g), sx = q[0] * cos - q[1] * sin, sy = q[0] * sin + q[1] * cos; miniZiel = { dx: sx, dy: sy };
      if (Math.hypot(sx, sy) < 112) { c.save(); c.translate(q[0], q[1]); c.rotate(g); fahne(c, 0, 0, .9); c.restore(); } }
    c.restore();
    if (miniZiel && Math.hypot(miniZiel.dx, miniZiel.dy) >= 112) { const a = Math.atan2(miniZiel.dy, miniZiel.dx), x = H + Math.cos(a) * 110, y = H + Math.sin(a) * 110;
      c.beginPath(); c.arc(x, y, 8, 0, 7); c.fillStyle = ROUTE_F; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2b2620'; c.stroke(); }
    const pg = KU && KU.ping(kJetzt()); if (pg) { const m = KU.mini(s, g, pg); if (m.innen) pingMarke(c, H + m.sx, H + m.sy, pg.farbe, 7); else pingPfeil(c, H + m.sx, H + m.sy, m.winkel, pg.farbe); }   /* MH-M U3: Ping auf der Minikarte, außen als Pfeil am Rand */
    figur(c, H, H, 0);
    GEZ.mini_text = (KU ? kTaste() : 'M') + ': Karte';   /* MH-M U3: Taste aus der Belegung */
    c.fillStyle = 'rgba(43,38,32,.75)'; c.font = '12px ' + HAND; c.textAlign = 'left'; c.fillText(GEZ.mini_text, 8, 242);
  }
  setInterval(zeichneMini, 100);

  // ---------- Große Karte (M) ----------
  const KD = document.createElement('div'); KD.id = 'spielKarte';
  KD.style.cssText = 'position:fixed;inset:0;z-index:60;display:none;background:#e9e1cf;cursor:grab';
  const KC = document.createElement('canvas'); KC.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; KD.appendChild(KC);
  const KF = document.createElement('div'); KF.className = 'sp-kasten'; KF.style.cssText = 'position:absolute;left:12px;top:12px;max-width:560px;z-index:2;font-size:12px'; KD.appendChild(KF);
  const KT = document.createElement('div'); KT.id = 'spielKarteHinweis'; KT.className = 'sp-kasten'; KT.style.cssText = 'position:absolute;display:none;pointer-events:none;z-index:3;font-size:13px;padding:3px 8px;white-space:pre-line;max-width:420px'; KD.appendChild(KT);
  document.body.appendChild(KD);
  const K = { offen: false, cx: 0, cy: 0, s: 1, zieh: null, maus: null };
  KF.innerHTML = '<b class="sp-hand" style="font-size:18px">Stadtplan</b> <span style="color:#5a5248">· Mausrad zoomen · ziehen verschieben · Klick setzt das Ziel' + (KU ? ' · Rechtsklick: Markierung' : '') + ' · <span id="spielKarteTaste">M</span> oder Esc schließt</span><div id="spielKarteFilter" style="margin-top:4px"></div>';
  const FD = KF.querySelector('#spielKarteFilter');
  if (!KU) for (const a of Object.keys(SYM)) { const b = document.createElement('label'); b.style.cssText = 'display:inline-block;margin:2px 8px 0 0;cursor:pointer;white-space:nowrap';
    b.innerHTML = '<input type="checkbox" checked style="vertical-align:middle"> ' + (SP.ART_NAME[a] || a); b.firstChild.onchange = e => { FILTER[a] = e.target.checked; zeichneKarte(); }; FD.appendChild(b); }
  else for (const G of K3K.GRUPPEN) { const b = document.createElement('label'); b.dataset.gruppe = G.id; b.style.cssText = 'display:inline-block;margin:2px 8px 0 0;cursor:pointer;white-space:nowrap';   /* MH-M U3: Filter je Gruppe, gemerkt */
    b.innerHTML = '<input type="checkbox" style="vertical-align:middle"> <b style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + G.farbe + '"></b> ' + G.text; b.firstChild.checked = KU.filter()[G.id];
    b.firstChild.onchange = e => { KU.setze_filter(G.id, e.target.checked); if (KGEGEN !== 'filter') try { localStorage.setItem('theblock-karte-filter', JSON.stringify(KU.filter())); } catch (x) { } zeichneKarte(); }; FD.appendChild(b); }
  const weltZuBild = (x, y) => [innerWidth / 2 + (x - K.cx) * K.s, innerHeight / 2 + (y - K.cy) * K.s];
  const bildZuWelt = (bx, by) => [K.cx + (bx - innerWidth / 2) / K.s, K.cy + (by - innerHeight / 2) / K.s];
  let SYMB = [];
  function zeichneKarte() {
    if (!K.offen) return; KC.width = innerWidth; KC.height = innerHeight; const c = KC.getContext('2d');
    c.fillStyle = '#e9e1cf'; c.fillRect(0, 0, KC.width, KC.height);
    if (bildOk) { const o = weltZuBild(0, 0), k = K.s / BPM(); c.save(); c.globalAlpha = .9; c.drawImage(bild, o[0], o[1], bild.width * k, bild.height * k); c.restore();
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#efe2c6'; c.fillRect(0, 0, KC.width, KC.height); c.restore(); }
    c.strokeStyle = 'rgba(110,130,160,.13)'; c.lineWidth = 1; for (let x = 0; x < KC.width; x += 16) { c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, KC.height); c.stroke(); } for (let y = 0; y < KC.height; y += 16) { c.beginPath(); c.moveTo(0, y + .5); c.lineTo(KC.width, y + .5); c.stroke(); }
    const r = routeAktuell(); if (r) linie(c, r.punkte.map(q => weltZuBild(q[0], q[1])), ROUTE_F, Math.max(4, Math.min(8, K.s * 3)));
    // Namen: Straßen ab 0,9 Bildpunkten je Meter, Viertel immer
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const halo = (t, x, y, f) => { c.lineWidth = 4; c.strokeStyle = 'rgba(244,239,227,.9)'; c.strokeText(t, x, y); c.fillStyle = f; c.fillText(t, x, y); };
    GEZ.namen = [];
    const BS = KU && KGEGEN !== 'strassen' ? KU.beschriftung(D.namen, K.s).filter(q => q.art === 'strasse').map(q => [q.text, q.x, q.y, 0, 1]) : (K.s >= 0.9 ? (D.namen || []).filter(n => n[4]) : []);   /* MH-M U3: Beschriftung aus dem Kern */
    if (BS.length) { c.font = '12px system-ui'; for (const n of BS) if (n[4]) { const q = weltZuBild(n[1], n[2]); if (q[0] > -80 && q[0] < KC.width + 80 && q[1] > -20 && q[1] < KC.height + 20) { halo(n[0], q[0], q[1], '#3a332b'); GEZ.namen.push({ text: n[0], art: 'strasse', bx: q[0], by: q[1] }); } } }   /* MH-M U3: Schwelle aus dem Kern */
    c.font = 'bold ' + Math.round(Math.max(16, Math.min(30, 22 * K.s / 0.5))) + 'px ' + HAND;
    for (const n of D.namen || []) if (!n[4]) { const q = weltZuBild(n[1], n[2]); halo(n[0], q[0], q[1], '#5b3a2a'); GEZ.namen.push({ text: n[0], art: 'viertel', bx: q[0], by: q[1] }); }
    SYMB = []; const gr = Math.max(.6, Math.min(1.3, K.s * 1.1));   // weit weg kleiner, damit die Symbole die Karte nicht zudecken
    for (const { a, o } of ALLE) { if (!zeigt(a, o)) continue; const q = weltZuBild(o.x, o.y); if (q[0] < -20 || q[1] < -20 || q[0] > KC.width + 20 || q[1] > KC.height + 20) continue; zeichneSymbol(c, q[0], q[1], a, o, gr); SYMB.push({ a, o, bx: q[0], by: q[1] }); }
    const z = SP.aktuellesZiel(); if (z) { const q = weltZuBild(z.x, z.y); fahne(c, q[0], q[1], 1.3); }
    const pg = KU && KU.ping(kJetzt()); if (pg) { const q = weltZuBild(pg.x, pg.y); pingMarke(c, q[0], q[1], pg.farbe, 10); }   /* MH-M U3: Ping */
    const s = spieler(), q = weltZuBild(s.x, s.y); if (!KU || KGEGEN === 'blink' || KU.blink(kJetzt())) figur(c, q[0], q[1], window.__sp.blick || 0);   /* MH-M U3: Position blinkt */
  }
  const unterMaus = (bx, by) => { if (KU && KGEGEN !== 'kreis') { const gr = Math.max(0.85, Math.min(1.3, K.s * 1.1)), hw = 17 * gr, hh = 11 * gr; let b = null, bd = Infinity;   /* MH-M U3: Treffer = Fläche des Schilds (zweiter Prüfer, Befund 1) */
      for (const y of SYMB) { const dx = Math.abs(y.bx - bx), dy = Math.abs(y.by - by); if (dx <= hw && dy <= hh) { const d = Math.hypot(dx, dy); if (d < bd) { bd = d; b = y; } } } return b; }
    let b = null, bd = 13; for (const y of SYMB) { const d = Math.hypot(y.bx - bx, y.by - by); if (d < bd) { bd = d; b = y; } } return b; };
  function karteAuf() { const kt = KD.querySelector('#spielKarteTaste'); if (kt) kt.textContent = KU ? kTaste() : 'M'; if (window.__taste) for (const k in window.__taste) window.__taste[k] = 0; const s = spieler(); K.cx = s.x; K.cy = s.y; K.s = 0.6; K.offen = true; KD.style.display = 'block'; zeichneKarte(); }
  function karteZu() { K.offen = false; KD.style.display = 'none'; KT.style.display = 'none'; }
  KC.addEventListener('wheel', e => { e.preventDefault(); const w = bildZuWelt(e.clientX, e.clientY), f = e.deltaY < 0 ? 1.2 : 1 / 1.2; K.s = Math.max(0.25, Math.min(4, K.s * f));
    K.cx = w[0] - (e.clientX - innerWidth / 2) / K.s; K.cy = w[1] - (e.clientY - innerHeight / 2) / K.s; zeichneKarte(); }, { passive: false });
  KC.addEventListener('contextmenu', e => { if (!KU || !K.offen) return; e.preventDefault(); const w = bildZuWelt(e.clientX, e.clientY);   /* MH-M U3: Ping per Rechtsklick, setzt kein Ziel */
    if (KGEGEN === 'pingwelt') SP.zielSetzen({ name: 'Markierung', x: w[0], y: w[1] }); KU.klick_rechts(w[0], w[1], kJetzt(), K.s); zeichneKarte(); });
  KC.addEventListener('mousedown', e => { if (KU && e.button !== 0) return; K.zieh = { x: e.clientX, y: e.clientY, cx: K.cx, cy: K.cy, weg: 0 }; KD.style.cursor = 'grabbing'; });
  addEventListener('mousemove', e => { if (!K.offen) return;
    if (K.zieh) { const dx = e.clientX - K.zieh.x, dy = e.clientY - K.zieh.y; K.zieh.weg = Math.max(K.zieh.weg, Math.hypot(dx, dy)); K.cx = K.zieh.cx - dx / K.s; K.cy = K.zieh.cy - dy / K.s; zeichneKarte(); return; }
    const y = unterMaus(e.clientX, e.clientY);
    if (y && KU) { const A = window.__aktionen && window.__aktionen(), h = KU.hinweis(y.o, spieler(), A ? A.A : null);   /* MH-M U3: Hinweis mit Erklärung aus der Aktionsschicht */
      KT.textContent = h.name + ' · ' + h.art + ' · ' + Math.round(h.abstand_m) + ' m' + (KGEGEN !== 'erklaerung' && h.erklaerung.length ? '\nHier: ' + h.erklaerung.join(' · ') + (h.mehr ? ' · … (' + h.mehr + ' mehr)' : '') : '');
      KT.style.left = (e.clientX + 14) + 'px'; KT.style.top = (e.clientY + 10) + 'px'; KT.style.display = 'block'; }
    else if (y) { KT.textContent = y.o.name + ' · ' + (SP.ART_NAME[y.a] || y.a) + ' · ' + Math.round(Math.hypot(y.o.x - spieler().x, y.o.y - spieler().y)) + ' m'; KT.style.left = (e.clientX + 14) + 'px'; KT.style.top = (e.clientY + 10) + 'px'; KT.style.display = 'block'; }
    else KT.style.display = 'none'; });
  addEventListener('mouseup', e => { if (!K.offen || !K.zieh) return; const z = K.zieh; K.zieh = null; KD.style.cursor = 'grab'; if (z.weg > 4) return;
    const y = unterMaus(e.clientX, e.clientY);
    if (y) SP.zielSetzen(y.o); else { const w = bildZuWelt(e.clientX, e.clientY); SP.zielSetzen({ name: 'Markierung', x: w[0], y: w[1] }); }
    zeichneKarte(); });
  addEventListener('resize', zeichneKarte);
  setInterval(() => { if (K.offen) zeichneKarte(); }, KU ? 250 : 500);   /* MH-M U3: öfter, damit das Blinken sichtbar wird */
  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (K.offen) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat && (e.code === 'KeyM' || e.code === 'Escape')) karteZu(); return; }
    if (e.code === 'KeyM' && !e.repeat && !SP.devAn()) { e.stopImmediatePropagation(); e.preventDefault(); karteAuf(); }
  }, true);

  // ---------- Namen über Türen (Hinweis des Kollegen: nie in der Fassade verschwinden) ----------
  // Das Schild liegt über dem Bild (HTML), 1,5 m vor der Tür zur Straße hin und 3 m hoch; verdeckt ein Haus die Sichtlinie, bleibt es aus
  const TN = document.createElement('div'); TN.id = 'spielTuerNamen'; TN.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:25'; document.body.appendChild(TN);
  const tnPool = [], tnCss = document.createElement('style');
  tnCss.textContent = '#spielTuerNamen i{position:absolute;transform:translate(-50%,-100%);font:normal 12px/1.2 system-ui;color:#f4efe3;background:#3a332b;border:1.5px solid #f4efe3;outline:1.5px solid #3a332b;border-radius:3px;padding:1px 6px;white-space:nowrap}';
  document.head.appendChild(tnCss);
  const LADEN = new Map(((D.k3w && D.k3w.laeden) || []).map(l => [l.id, l]));
  // Körper, in dem ein Punkt liegt (für Läden ohne Tür in den Daten, z. B. Kiosk-Buden): Name über dem Dach statt in der Wand
  const drin = (P2, x, y) => { let c = false; for (let i = 0, j = P2.length - 1; i < P2.length; j = i++) { const a = P2[i], b = P2[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function koerperBei(x, y) { for (const h of D.haus || []) if (h.p && drin(h.p, x, y)) return h; return null; }
  const SCHILD = SP.ORTE.filter(o => o.L).map(o => { const l = LADEN.get(o.L), dx = o.x - l.x, dy = o.y - l.y, d = Math.hypot(dx, dy);
    if (d > 0.3) return { o, ax: o.x + dx / d * 1.5, ay: o.y + dy / d * 1.5, hFest: null, eigen: 1.2 };            // 1,5 m vor der Tür zur Straße hin, 3 m hoch
    const k = koerperBei(l.x, l.y), r = k ? Math.max(...k.p.map(q => Math.hypot(q[0] - l.x, q[1] - l.y))) : 2;
    return { o, ax: l.x, ay: l.y, hFest: k ? k.z + k.h + 0.8 : null, eigen: r + 0.5 }; });                           // ohne Tür: mittig über dem Dach (Oberkante z + h wie im Motor)
  let tnSicht = [];
  function verdeckt(ex, ez, ax, ay, eigen = 1.2) { if (!window.__blockiert || GEGEN === 'durchsicht') return false; const L = Math.hypot(ax - ex, ay - ez), n = Math.max(2, Math.ceil(L / 1.2));
    for (let i = 1; i < n; i++) { const t = i / n, x = ex + (ax - ex) * t, z = ez + (ay - ez) * t; if (Math.hypot(x - ex, z - ez) < 1 || Math.hypot(x - ax, z - ay) < eigen) continue; if (window.__blockiert(x, z, 0.05)) return true; }
    return false; }
  function tuerNamen(VP, eye) {
    const s = spieler(), K0 = window.__kam ? window.__kam.modus : 1, liste = [];
    for (const S of SCHILD) { const d = Math.hypot(S.ax - s.x, S.ay - s.y); if (d > 30) continue; liste.push([d, S]); }
    liste.sort((a, b) => a[0] - b[0]); const out = [];
    for (const [d, S] of liste) { if (out.length >= 8) break;
      const h = S.hFest !== null ? S.hFest : (window.__boden ? window.__boden(S.ax, S.ay) : 0) + 3, w = VP[3] * S.ax + VP[7] * h + VP[11] * S.ay + VP[15]; if (w < .3) continue;
      const x = (VP[0] * S.ax + VP[4] * h + VP[8] * S.ay + VP[12]) / w, y = (VP[1] * S.ax + VP[5] * h + VP[9] * S.ay + VP[13]) / w; if (Math.abs(x) > 1 || Math.abs(y) > 1) continue;
      if (K0 !== 0 && K0 !== 3 && verdeckt(eye[0], eye[2], S.ax, S.ay, S.eigen)) continue;
      out.push({ name: S.o.name, sx: (x + 1) / 2 * innerWidth, sy: (1 - y) / 2 * innerHeight, d }); }
    out.forEach((t, i) => { let e = tnPool[i]; if (!e) { e = tnPool[i] = document.createElement('i'); TN.appendChild(e); } if (e.textContent !== t.name) e.textContent = t.name; e.style.left = t.sx.toFixed(0) + 'px'; e.style.top = t.sy.toFixed(0) + 'px'; e.style.display = ''; });
    for (let i = out.length; i < tnPool.length; i++) tnPool[i].style.display = 'none';
    tnSicht = out;
  }
  // Umhüllung: der Motor ruft namenZeigen(VP, eye) in jedem Bild – erst seine Straßennamen, dann die Türnamen
  if (typeof namenZeigen === 'function') { const alt = namenZeigen; namenZeigen = function (VP, eye) { alt(VP, eye); try { if (!K.offen) tuerNamen(VP, eye); } catch (e) {} }; }   // eslint-disable-line no-global-assign

  window.__karteU3 = () => (KU ? { K: KU, ping: () => KU.ping(kJetzt()), farbe: () => KU.farbe, gezeichnet: () => GEZ, jetzt: kJetzt } : null);   /* MH-M U3 */
  window.__spielUI = () => ({ SYM, route, karteAuf, karteZu, karteOffen: () => K.offen, weltZuBild, bildZuWelt,
    symbole: () => SYMB.map(y => ({ art: y.a, name: y.o.name, x: y.o.x, y: y.o.y, bx: y.bx, by: y.by })),
    ziel: () => { const z = SP.aktuellesZiel(); return z ? { x: z.x, y: z.y, name: z.name } : null; }, zielSetzen: SP.zielSetzen,
    tuerNamen: () => tnSicht, miniZiel: () => miniZiel, knotenBei, zeichneMini, bildMasse: () => [bild.width, bild.height, bildOk] });
})();
