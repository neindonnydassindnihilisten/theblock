// THE BLOCK – Leute-Schicht der Spieldatei (Stufe 2, Runde 3; Auftrag 2026-12-12-0127-stufe2-leute, Bauzettel docs/plan/bauzettel-stufe2-leute.md).
// Okay: Auswahl „Stufe 2: lebende Stadt“ (Dudel, 12.12., 01:27). Nur mit LEBEN=1 beim Bau (tools/grund/grund_welt.py).
// Verbindet den Rechenkern tools/leben/leben.js mit dem Motor: legt die Leute an, zeichnet sie als Kästen (1,75 m, Farbe nach Schicht – Platzhalter),
// und stellt die Entwickler-Hilfen der Gruppe „Leute“. Die Schicht rechnet nichts am Tagesablauf; das tut allein der Kern.
// Runde 4 (12.12.): „Test-Tat hier (klein / hart)“, Marken über den Zeugen (Farbe nach Reaktion), Listen zur letzten Tat, zur Chronik und zu den Gerüchten je Gebiet.
(function () {
  'use strict';
  if (typeof Leben === 'undefined' || typeof D === 'undefined' || !D.leben) return;
  // ---------- „sichtbar“: im Bild und nicht hinter einem Haus (von oben und im Flug zählt nur das Bild) ----------
  function sichtFrei(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), n = Math.ceil(l / 1.5);
    for (let i = 1; i < n; i++) { const t = i / n, x = ax + dx * t, z = az + dz * t; if (blockiert(x, z, 0, hoehe(x, z) + 1.2)) return false; } return true; }
  const sichtbar = (x, z) => W.stufen.imBild(x, z) && (kam.modus === 0 || kam.modus === 3 || sichtFrei(eye[0], eye[2], x, z));
  // gerader Weg vom Netzpunkt zu einem Stehplatz im Freien: keine Wand, keine Fahrbahn, kein Wasser (Feldkarte; läuft schon vor dem Laden der Bilder)
  function geradeFrei(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, n = Math.max(1, Math.ceil(Math.hypot(dx, dz))); for (let i = 1; i <= n; i++) { const t = i / n, x = ax + dx * t, z = az + dz * t, f = feldtyp(x, z); if (f === 1 || f === 4 || f === 0 || blockiert(x, z, .3)) return false; } return true; }
  const L = Leben.neu(W, { bev: D.leben, netz: D.gehwege, plan: D.tagesablauf, belegung: D.belegung, reaktionen: D.reaktionen, sichtbar, frei: geradeFrei });
  const O = L.orte, P = L.personen, AUS = L.AUS, NAH_M = W.stufen.grenzen.mittelRaus;
  // ---------- Farben (Platzhalter): Benannte nach Schicht, Namenlose grau ----------
  const SCHICHT = { arm: [.52, .36, .2], einfach: [.2, .36, .62], wohlhabend: [.62, .2, .24] }, GRAU = [.3, .3, .31], KOPF = [.86, .72, .6];
  const ST = { fernPunkte: false, folgt: -1, mit: false, gezeichnet: 0, benannteDa: 0, namenloseDa: 0, marken: true, markenDa: 0, letzteTat: 0, gemerkt: -1, folgtId: null };
  // Verfolgte Person: gibt es sie noch? Nach dem Laden eines Stands kann die Liste der Leute kürzer oder anders sein (benannte Namenlose) – dann endet das Verfolgen (Runde 4, Nachtrag 18; vorher blieb das Spiel stehen).
  function folgtOk() { if (ST.folgt < 0) return false; const p = P[ST.folgt]; if (p && ST.gemerkt !== ST.folgt) { ST.gemerkt = ST.folgt; ST.folgtId = p.id; } if (!p || p.id !== ST.folgtId) { ST.folgt = -1; ST.mit = false; ST.gemerkt = -1; return false; } return true; }
  const MARKE = { weiter: [.95, .95, .92], gaffen: [.98, .82, .1], fliehen: [.9, .12, .1], melden: [.3, .75, .98] }, TATFARBE = [.9, .1, .5];   // Marken über den Zeugen (Platzhalter): weiß = geht weiter, gelb = gafft, rot = flieht, hellblau = geht melden
  let buf = new Float32Array(480 * 512), pb = null;
  function kasten(f, o, x, y, z, cs, sn, hb, ht, y0, y1, c) {                                      // Kasten um (x, z), gedreht; vier Seiten und Deckel
    const e = [[-hb, -ht], [hb, -ht], [hb, ht], [-hb, ht]].map(q => [x + q[0] * cs - q[1] * sn, z + q[0] * sn + q[1] * cs]), TON = [.82, 1, .9, .7];
    const v = (p, yy, t) => { f[o++] = p[0]; f[o++] = yy; f[o++] = p[1]; f[o++] = 0; f[o++] = -100; f[o++] = c[0] * t; f[o++] = c[1] * t; f[o++] = c[2] * t; };
    y0 += y; y1 += y;                                                                             // y = Boden an dieser Stelle
    for (let i = 0; i < 4; i++) { const a = e[i], b = e[(i + 1) % 4], t = TON[i]; v(a, y0, t); v(b, y0, t); v(b, y1, t); v(a, y0, t); v(b, y1, t); v(a, y1, t); }
    v(e[0], y1, 1.08); v(e[1], y1, 1.08); v(e[2], y1, 1.08); v(e[0], y1, 1.08); v(e[2], y1, 1.08); v(e[3], y1, 1.08); return o;
  }
  function richtung(p) { if (p.reak && p.reak.art === 'gaffen') return p.blick = Math.atan2(p.reak.z - p.z, p.reak.x - p.x);   /* wer gafft, sieht zur Tat */ const w = p.weg; if (!w || w.length < 2) return p.blick || 0; const i = Math.min(p.wi, w.length - 2), a = L.punkt(w[i]), b = L.punkt(w[i + 1]); return p.blick = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  window.__leuteZeichne = (setz) => {
    const cx = kam.modus === 3 ? eye[0] : sp.x, cz = kam.modus === 3 ? eye[2] : sp.z, weit = 470, weit2 = weit * weit; let o = 0, n = 0, nb = 0, nn = 0, rufe = 0, nm = 0, zeugen = null;
    if (ST.marken) for (const e of W.ereignisse.aktiv) if (e.tat && e.zeugen) { if (!zeugen) zeugen = new Map(); for (const q of e.zeugen) if (!zeugen.get(q.id)) zeugen.set(q.id, q.gesehen); }   // Zeugen der laufenden Taten: gesehen (große Marke) oder nur gehört (kleine)
    const figur = (p, c, fern) => {
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz; if (d2 > weit2 && !fern) return; if (o + 480 > buf.length) { const g = new Float32Array(buf.length * 2); g.set(buf); buf = g; }
      const y = bodenY(p.x, p.z);
      if (fern) { const s = kam.modus === 0 ? Math.max(.8, kam.hoehe * .006) : .7; o = kasten(buf, o, p.x, y, p.z, 1, 0, s, s, .3, .5, [.4, .42, .5]); return; }
      const r = richtung(p), cs = Math.cos(r), sn = Math.sin(r), g = kam.modus === 0 ? Math.max(1.6, kam.hoehe / 30) : 1; n++;                    // von weit oben breiter, sonst sieht man sie nicht
      o = kasten(buf, o, p.x, y, p.z, cs, sn, .15 * g, .25 * g, 0, 1.47, c); if (d2 < 150 * 150) o = kasten(buf, o, p.x, y, p.z, cs, sn, .11 * g, .1 * g, 1.5, 1.75, KOPF);
    };
    for (const p of P) { if (!(p.modus === 'fuss' || (p.ort >= 0 && p.ort < AUS && O[p.ort].aussen))) continue; const st = W.stufen.ist(p.id); if (!st) continue;
      if (!(W.stufen.abstand(p.id) <= NAH_M)) { if (ST.fernPunkte) figur(p, null, true); continue; }   // gezeichnet wird, wer näher als 450 m ist: auch „fern“ bei vollem Kontingent (geht in echtem Schritt); nicht, wen eine Tat weit weg gehoben hat (reist in Spielzeit)
      const vor = n; figur(p, SCHICHT[p.d.s] || GRAU); nb += n - vor;
      if (ST.marken && n > vor && (p.reak || (zeugen && zeugen.has(p.id)))) { const kl = zeugen && zeugen.has(p.id) && !zeugen.get(p.id), g = (kam.modus === 0 ? Math.max(1.6, kam.hoehe / 30) : 1) * (kl ? .6 : 1); if (o + 480 > buf.length) { const gb = new Float32Array(buf.length * 2); gb.set(buf); buf = gb; }
        o = kasten(buf, o, p.x, bodenY(p.x, p.z), p.z, 1, 0, .16 * g, .16 * g, 2.05, 2.05 + .32 * g, MARKE[p.reak ? p.reak.art : 'weiter']); nm++; } }
    for (const q of L.namenlose()) { const vor = n; figur(q, GRAU); nn += n - vor; }
    if (folgtOk()) { const p = P[ST.folgt]; if (p.modus === 'fuss' || (p.ort >= 0 && p.ort < AUS && O[p.ort].aussen)) { if (o + 480 > buf.length) { const g = new Float32Array(buf.length * 2); g.set(buf); buf = g; }
      o = kasten(buf, o, p.x, bodenY(p.x, p.z), p.z, 1, 0, .06, .06, 2.0, kam.modus === 0 ? 2.2 : 3.2, [.95, .8, .1]); } }
    if (ST.marken) for (const e of W.ereignisse.aktiv) if (e.tat) { if (o + 480 > buf.length) { const gb = new Float32Array(buf.length * 2); gb.set(buf); buf = gb; } o = kasten(buf, o, e.x, bodenY(e.x, e.z), e.z, 1, 0, .1, .1, 0, kam.modus === 0 ? 3 : 6, TATFARBE); }   // Stelle der Tat: ein dünner Pfahl, solange die Tat läuft
    ST.gezeichnet = n; ST.benannteDa = nb; ST.namenloseDa = nn; ST.markenDa = nm;
    if (o) { if (!pb) pb = puffer(buf, true); setz(P_FARBE); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(pb.vao); gl.bindBuffer(gl.ARRAY_BUFFER, pb.b); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, o), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, o / 8); rufe++; }
    return rufe;
  };
  // ---------- Auskunft für die Entwickler-Hilfen und die Tests ----------
  const zeit = (m) => { const h = Math.floor(m / 60) % 24, mi = Math.floor(m % 60); return (h < 10 ? '0' : '') + h + ':' + (mi < 10 ? '0' : '') + mi; };
  const ortName = (k) => k === AUS ? 'auswärts' : k < 0 ? '–' : (D.leben.orte[k].name || (O[k].art === 'haus' ? 'Haus ' + O[k].id.slice(2) : O[k].art + ' ' + O[k].id.replace(/^[A-Z]:/, '')));
  const LAGE = { arbeit: 'arbeitet', rente: 'Rente', schule: 'Schule oder Lehre', ohne: 'ohne Arbeit', zuhause: 'zu Hause' };
  function tatHier(hart) { const v = ((L.reaktionen || {}).test_tat || {})[hart ? 'hart' : 'klein']; if (!v) return 0; const nr = W.ereignisse.melde(hart ? 'test_hart' : 'test_klein', { x: sp.x, z: sp.z, tat: true, staerke: v.staerke, sicht: v.sicht, hoer: v.hoer, dauer: v.dauer }); if (nr) ST.letzteTat = nr; return nr; }   // ohne Täter und Opfer; der Spieler ist keine Figur der Stufen und zählt nicht als Zeuge (Werte: daten/reaktionen.json, test_tat)
  const uhrText = (t) => 'Tag ' + Math.floor(t / 86400) + ', ' + zeit(Math.floor(t / 60) % 1440);
  function tatText() { const nr = ST.letzteTat; if (!nr) return 'Noch keine Test-Tat.'; const e = W.ereignisse.aktiv.find(q => q.nr === nr) || W.ereignisse.neu.find(q => q.nr === nr), k = W.chronik.taten.find(q => q.nr === nr);
    if (e && !e.zeugen) return 'Die Tat wird in der nächsten Runde verteilt.'; if (!k) return 'Letzte Test-Tat: niemand hat sie bemerkt (kein Eintrag in der Chronik, kein Gerücht).';
    const r = { gaffen: 0, fliehen: 0, melden: 0 }; let laufend = 0; for (const p of P) if (p.reak && p.reak.tat === nr) { r[p.reak.art]++; laufend++; }
    return 'Letzte Test-Tat (' + k.art.replace('test_', '') + ', Stärke ' + k.staerke + ') ' + uhrText(k.t) + ' in ' + k.gebiet + ': ' + k.gesehen.length + ' haben sie gesehen, ' + k.gehoert.length + ' nur gehört, ' + k.fern + ' weit weg (nur gezählt).<br>Reagieren gerade: gaffen ' + r.gaffen + ', fliehen ' + r.fliehen + ', melden gehen ' + r.melden + '; die übrigen ' + Math.max(0, k.gesehen.length + k.gehoert.length - laufend) + ' gehen weiter oder sind fertig.'; }
  function chronikText() { const t = W.chronik.taten, g = Object.entries(W.chronik.gebiete).sort((a, b) => b[1] - a[1]); if (!t.length && !g.length) return 'Chronik: leer.';
    return 'Chronik (' + t.length + ' Taten einzeln, die letzten zuerst):<br>' + t.slice(-5).reverse().map(k => uhrText(k.t) + ' · ' + k.art + ' · ' + k.gebiet + ' · Stärke ' + k.staerke + ' · gesehen ' + k.gesehen.length + ', gehört ' + k.gehoert.length + ', fern ' + k.fern).join('<br>') + (g.length ? '<br>Älter als eine Spielwoche, Zahl je Gebiet: ' + g.map(q => q[0] + ' ' + q[1]).join(', ') : ''); }
  function geruechtText() { const g = Object.entries(L.geruechte()).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); return g.length ? 'Gerüchte je Gebiet: ' + g.map(q => q[0] + ' ' + q[1].toFixed(1)).join(', ') : 'Gerüchte: keine.'; }
  function stand() { const z = L.zaehle(), s = { nah: 0, mittel: 0, fern: 0 }; for (const p of P) { const st = W.stufen.ist(p.id); if (st) s[st]++; }
    const sl = [...W.stufen.spielerL.values()][0], r2 = (D.belegung.abstand_max_m + 60) ** 2; let fz = 0; if (sl) for (let i = L.basis; i < P.length; i++) { const p = P[i]; if (p.modus === 'fuss' && (p.x - sl.x) ** 2 + (p.z - sl.z) ** 2 <= r2) fz++; }   // früher Namenlose zu Fuß im Umkreis: zählen bei der Dichte mit (Runde 4, Nachtrag 10)
    return { benannte: P.length, frueherNamenlos: P.length - L.basis, frueherZuFuss: fz, ...z, stufen: s, namenlose: L.namenlose().length, namenloseSoll: sl ? L.namenloseSoll(sl.x, sl.z) : 0, gezeichnet: ST.gezeichnet, folgt: folgtOk() ? P[ST.folgt].id : null }; }
  function person(nr) { const p = P[nr], la = L.lage(p), d = p.d; return { id: p.id, name: d.n, alter: d.a, schicht: d.s, lage: d.l, gruppe: d.g || null, wesen: d.t, heim: ortName(p.heim), tun: la.tun, ort: la.ort === null ? null : ortName(la.ort),
    unterwegs: la.unterwegs, modus: la.modus, ziel: la.unterwegs ? ortName(la.ziel) : null, stufe: W.stufen.ist(p.id) || 'drinnen', x: p.x, z: p.z }; }
  function planText(nr) { const p = P[nr]; return L.planVon(p, W.uhr.tag).map(b => zeit(b.a) + '–' + zeit(b.b === 1440 ? 0 : b.b) + ' ' + b.was + ' (' + ortName(b.ort) + ')'); }
  function naechste(nurDraussen) { const s = sp; let best = -1, e = Infinity; for (const p of P) { if (p.nr === ST.folgt) continue; const draussen = p.modus === 'fuss'; if (nurDraussen && !draussen) continue; const d = Math.hypot(p.x - s.x, p.z - s.z); if (d < e) { e = d; best = p.nr; } } return best; }
  // freie Stelle bei (x, z): nicht im Haus, nicht im Wasser, nicht außerhalb, nicht in einer Wand – sonst im Umkreis bis 5 m
  function freiBei(x, z) { for (const r of [0, 1.5, 3, 5]) for (let i = 0; i < (r ? 8 : 1); i++) { const a = i * Math.PI / 4, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r, f = feldtyp(qx, qz); if (f !== 5 && f !== 4 && f !== 0 && !blockiert(qx, qz, .4)) return [qx, qz]; } return null; }
  function hin(nr) { const p = P[nr]; if (p.ort === AUS || p.modus === 'fahrt') return false; const drin = p.ort >= 0 && !O[p.ort].aussen, t = drin ? L.punkt(O[p.ort].k) : [p.x, p.z], a = (p.blick || 0) + Math.PI;   // wer im Haus ist: vor seine Tür, nicht ins Haus
    const q = (!drin && freiBei(t[0] + Math.cos(a) * 3, t[1] + Math.sin(a) * 3)) || freiBei(t[0], t[1]); if (!q) return false;
    sp.x = q[0]; sp.z = q[1]; sp.y = 0; sp.vy = 0; sp.luft = false; AL = null; steht = undefined; fest(); return true; }
  W.anmelden('leutehilfe', { reihe: 'folgen', ohneZustand: true, schritt() { if (!ST.mit || !folgtOk()) return; const p = P[ST.folgt]; if (p.modus !== 'fuss') return; if (Math.hypot(p.x - sp.x, p.z - sp.z) > 14) hin(ST.folgt); } });
  window.__leute = { L, stand, person, planText, sichtbar, sichtFrei, zustand: ST, folge: (nr) => { ST.folgt = nr; }, hin, naechste, farben: SCHICHT, tatHier, tatText, chronikText, geruechtText, marken: MARKE };
  // ---------- Entwickler-Hilfen: Gruppe „Leute“ (oben, offen) ----------
  const liste = document.getElementById('devliste'); if (!liste) return;
  let g = [...liste.querySelectorAll('details')].find(d => /^Leute/.test(d.querySelector('summary').textContent));
  if (!g) { g = document.createElement('details'); const sm = document.createElement('summary'); sm.textContent = 'Leute'; g.appendChild(sm); }
  g.open = true; g.className = 'neu'; g.querySelector('summary').textContent = 'Leute (neu, 12.12.)'; liste.insertBefore(g, liste.firstChild);
  const zaehler = document.createElement('small'), wer = document.createElement('small'), plan = document.createElement('small'), tatFeld = document.createElement('small'); zaehler.id = 'leutezaehler'; wer.id = 'leutewer'; plan.id = 'leuteplan'; tatFeld.id = 'leutetat';
  const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = '→ ' + t; b.dataset.leute = t; b.onclick = () => { fn(); b.blur(); zeig(); }; g.appendChild(b); };
  g.appendChild(zaehler);
  knopf('Person verfolgen: die nächste, die gerade geht', () => { const n = naechste(true); if (n >= 0) { ST.folgt = n; plan.textContent = ''; } });
  knopf('Person verfolgen: die nächste überhaupt (auch drinnen)', () => { const n = naechste(false); if (n >= 0) { ST.folgt = n; plan.textContent = ''; } });
  knopf('Zu dieser Person springen', () => { if (folgtOk() && !hin(ST.folgt)) plan.textContent = 'Die Person ist gerade nicht in der Stadt oder fährt.'; });
  knopf('Mitgehen an/aus (du wirst hinter der Person hergetragen)', () => { ST.mit = !ST.mit; });
  knopf('Tagesplan dieser Person zeigen', () => { plan.innerHTML = !folgtOk() ? 'Erst eine Person wählen.' : planText(ST.folgt).join('<br>'); });
  knopf('Verfolgen aus', () => { ST.folgt = -1; ST.mit = false; plan.textContent = ''; });
  knopf('Ferne Leute als Punkte an/aus', () => { ST.fernPunkte = !ST.fernPunkte; });
  g.appendChild(wer); g.appendChild(plan);
  knopf('Test-Tat hier (klein)', () => { tatHier(false); });
  knopf('Test-Tat hier (hart)', () => { tatHier(true); });
  knopf('Zeugen-Marken an/aus', () => { ST.marken = !ST.marken; });
  g.appendChild(tatFeld);
  function zeig() {
    const s = stand(), tun = Object.entries(s.tun).sort((a, b) => b[1] - a[1]).map(e => e[0] + ' ' + e[1]).join(', ');
    zaehler.innerHTML = 'Benannte ' + s.benannte + (s.frueherNamenlos ? ' (davon ' + s.frueherNamenlos + ' früher namenlos)' : '') + ': drinnen ' + s.drin + ', draußen ' + s.draussen + ', zu Fuß ' + s.fuss + ', in Fahrt ' + s.fahrt + ', auswärts ' + s.auswaerts +
      '<br>Stufen (nur wer draußen ist): nah ' + s.stufen.nah + ', mittel ' + s.stufen.mittel + ', fern ' + s.stufen.fern + ' · Namenlose um dich: ' + s.namenlose + (s.frueherZuFuss ? ' und ' + s.frueherZuFuss + ' früher Namenlose zu Fuß' : '') + ' (Soll zusammen ' + s.namenloseSoll + ')' + '<br>Tätigkeit: ' + tun;
    tatFeld.innerHTML = tatText() + '<br>' + chronikText() + '<br>' + geruechtText() + '<br>Marken über den Zeugen' + (ST.marken ? '' : ' (aus)') + ': weiß = geht weiter, gelb = gafft, rot = flieht, hellblau = geht melden; kleine Marke = nur gehört. Der Pfahl zeigt die Stelle der Tat.';
    if (!folgtOk()) { wer.textContent = ''; return; } const q = person(ST.folgt);
    wer.innerHTML = '<b style="display:inline">' + q.name + '</b>, ' + q.alter + ' J., ' + q.schicht + ', ' + (LAGE[q.lage] || q.lage) + (q.gruppe ? ', ' + q.gruppe : '') + ', ' + q.wesen + '<br>wohnt: ' + q.heim +
      '<br>jetzt: ' + q.tun + (q.unterwegs ? ' → ' + q.ziel + (q.modus === 'fahrt' ? ' (fährt)' : q.modus === 'fuss' ? ' (zu Fuß)' : ' (wartet)') : ' · ' + (q.ort || '–')) + ' · Stufe ' + q.stufe + ' · ' + Math.round(Math.hypot(q.x - sp.x, q.z - sp.z)) + ' m von dir' + (ST.mit ? ' · Mitgehen an' : '');
  }
  setInterval(() => { if (!document.getElementById('dev').classList.contains('zu')) zeig(); }, 500); window.__leute.zeig = zeig;
})();
