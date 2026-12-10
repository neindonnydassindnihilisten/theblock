// THE BLOCK – Bau-Schicht in der Spieldatei: Bausystem am Grundstück des Kesselhauses (Strang M, Paket K3b; Auftrag 2026-12-10-0019-k3b; Bauzettel docs/plan/bauzettel-bauen-mh.md Abschnitt 8).
// Nur mit MH_M=1 (welt3.py, Block „MH-M K3b“), direkt nach der Growhaus-Schicht und vor der Menü-Schicht. Hängt den Kern src/k3/bauen.js an dieselbe Welt T wie die Aktionsschicht
// (als letztes System nach dem Growhaus, wie gesamt_c.js in Node – Gleichlauf F58), zeichnet Baustellen und gebaute Stufen als Platzhalter-Kästen auf den Bauplätzen (Grauraum,
// keine Bilder ohne Stilprüfung), zeigt am Bauplatz eine Tafel (liest nur Felder des Kerns, LM32), meldet Lieferung, fertige Stufe und Amt aus den Zählern des Kerns und bringt die
// Sprungpunkte „Test: Bauen – …“ mit dem, was man zum Ansehen braucht. Keine eigene Regel: was geht, sagt der Kern (Handlungen bau_* der Aktionsschicht, Menü L).
// Texte nur als [Platzhalter] (namen-stellen.json). ?bauGegenprobe=<art> verfälscht absichtlich (nur test/k3-bauen-welt.cjs).
(function () {
  'use strict';
  if (window.__bau) return;
  const a = window.__aktionen && window.__aktionen(), T = a && a.T;
  if (!(T && T.Gh && window.K3 && window.K3.Bauen3 && typeof D !== 'undefined' && D.bau)) { window.__bau = () => null; return; }
  const GEGEN = new URLSearchParams(location.search).get('bauGegenprobe') || '';
  const W = T.W, Bau = new window.K3.Bauen3.Bauen({ T, daten: D, wuerfel: window.K3.wuerfel });
  T.Bau = Bau;
  if (T.Sp && T.Sp.T && T.Sp.T !== T && !T.Sp.T.Bau) T.Sp.T.Bau = Bau;   // eigene Teile-Tabelle des Spielstands der Probe A11 (wie basis_schicht.js)
  W.melde_an(GEGEN === 'letztes' ? 'bauen_x' : 'bauen', 'folgen', Bau);
  Bau.verbinde(W);
  const melde = (t, s) => { if (window.__anzeige) window.__anzeige.melde(t, s || 4); };
  const tn = c => (window.__tname ? window.__tname(c) : c);
  const H = 3600, ST = window.K3.Bauen3.STUFEN;
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' DM';
  const zeit = t => 'Tag ' + (Math.floor(t / 86400) + 1) + ', ' + String(Math.floor(t % 86400 / 3600)).padStart(2, '0') + ':' + String(Math.floor(t % 3600 / 60)).padStart(2, '0');
  const DATEN = new Map(D.bau.bauplaetze.map(b => [b.id, b]));

  // ---------- Körper auf den Bauplätzen (W-K3b-2): Baugrube dunkel und eingesenkt, Rohbau grau mit Anteil der Höhe, fertig in der Farbe des Bauteils ----------
  // Höhe der fertigen Stufe in m (Platzhalter, nur damit Stufen unterscheidbar sind; W-K3b-2). Was die Karte schon trägt („belegt“, B4 Beete, B5 Werkbank), zeichnet die Stadt selbst.
  const HOCH = { stellplatz: [0.08, 2.6, 2.9], werkstatt: [1.0, 3.0, 3.4], lager: [2.2, 3.0, 3.3], anbau: [0.3, 2.4, 2.7], einfriedung: [1.2, 2.2, 2.5], zwinger: [1.0, 1.6], sitzplatz: [0.5, 0.8], sportecke: [3.0, 3.1] };
  const FARBE = { grube: [.32, .25, .18], rohbau: [.62, .62, .6], stellplatz: [.45, .45, .48], werkstatt: [.55, .42, .3], lager: [.5, .48, .4], anbau: [.42, .6, .38], einfriedung: [.6, .5, .42], zwinger: [.55, .45, .32], sitzplatz: [.6, .5, .35], sportecke: [.7, .35, .25] };
  const koerper = () => {
    const out = [];
    for (const p of Bau.plaetze()) {
      const b = DATEN.get(p.id), s0 = b && b.belegt ? b.belegt.stufe : 0;
      if (!b || (!p.baustelle && !(p.stufe > s0) && GEGEN !== 'stufe')) continue;
      if (!p.baustelle && !p.stufe) continue;
      const cx = b.p.reduce((s, q) => s + q[0], 0) / b.p.length, cz = b.p.reduce((s, q) => s + q[1], 0) / b.p.length;
      let stand, bauteil, stufe, y0 = b.h, h;
      if (p.baustelle) {
        bauteil = p.baustelle.bauteil; stufe = p.baustelle.stufe; stand = p.baustelle.stand; const Hf = HOCH[bauteil][stufe - 1];
        if (stand === 'baugrube') { y0 = b.h - 0.25; h = 0.02; } else h = Math.max(0.05, Math.min(Hf, Hf * p.baustelle.anteil));
      } else { bauteil = p.bauteil; stufe = p.stufe; stand = 'fertig'; h = HOCH[bauteil][stufe - 1]; }
      out.push({ id: p.id, stand, bauteil, stufe, x: cx, z: cz, y0, hoehe: h, p: b.p });
    }
    return out;
  };
  let BUF = null, BKEY = '', ORT_KARO = null, GEZ = [];
  const baue = K => {
    const V = [], tri = (a, b, c, f) => { for (const q of [a, b, c]) V.push(q[0], q[1], q[2], 0, -100, f[0], f[1], f[2]); }, quad = (a, b, c, d, f) => { tri(a, b, c, f); tri(a, c, d, f); };
    for (const k of K) {
      k.von = V.length / 8;
      const f = k.stand === 'baugrube' ? FARBE.grube : k.stand === 'rohbau' ? FARBE.rohbau : FARBE[k.bauteil], y0 = k.y0, y1 = k.stand === 'baugrube' ? DATEN.get(k.id).h + k.hoehe : k.y0 + k.hoehe, P = k.p;
      for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], m = .8 + .12 * (i % 2); quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], f.map(c => c * m)); }
      for (let i = 1; i + 1 < P.length; i++) tri([P[0][0], y1, P[0][1]], [P[i][0], y1, P[i][1]], [P[i + 1][0], y1, P[i + 1][1]], f);
      k.bis = V.length / 8;
    }
    return V;
  };
  window.__bauZeichne = function (setz, kr) {
    if (typeof gl === 'undefined' || typeof puffer !== 'function' || typeof P_FARBE === 'undefined') return 0;   // eslint-disable-line no-undef
    let K = GEGEN === 'zeichnen' ? [] : koerper(); const key = K.map(k => k.id + k.stand + k.stufe + Math.round(k.hoehe * 50)).join('|');
    if (key !== BKEY) {
      if (BUF) { gl.deleteBuffer(BUF.b); gl.deleteVertexArray(BUF.vao); BUF = null; }   // eslint-disable-line no-undef
      BKEY = key; let V = []; try { V = baue(K); } catch (e) { console.error('bau bild', e); return 0; }
      // was gezeichnet wird, steht im Puffer: Mitte, Boden und Oberkante je Kasten aus den Ecken in V (zweiter Prüfer K3b, Befund 10), nicht aus der Liste K
      GEZ = K.map((k, i) => { const a = k.von * 8, e = k.bis * 8; let x = 0, z = 0, n = 0, y0 = Infinity, y1 = -Infinity;
        for (let q = a; q < e; q += 8) { x += V[q]; z += V[q + 2]; n++; y0 = Math.min(y0, V[q + 1]); y1 = Math.max(y1, V[q + 1]); }
        return { id: k.id, stand: k.stand, bauteil: k.bauteil, stufe: k.stufe, ecken: n, x: +(x / n).toFixed(2), z: +(z / n).toFixed(2), y0: +y0.toFixed(2), y1: +y1.toFixed(2), hoehe: +(y1 - Math.max(y0, DATEN.get(k.id).h)).toFixed(2) }; });
      if (V.length) BUF = puffer(new Float32Array(V));   // eslint-disable-line no-undef
    }
    if (!BUF) return 0; setz(P_FARBE); if (kr) kr(P_FARBE); if (!ORT_KARO) ORT_KARO = gl.getUniformLocation(P_FARBE, 'karo'); gl.uniform1f(ORT_KARO, 0);   // eslint-disable-line no-undef
    gl.bindVertexArray(BUF.vao); gl.drawArrays(gl.TRIANGLES, 0, BUF.n); return 1;   // eslint-disable-line no-undef
  };

  // ---------- Tafel am Bauplatz und am Hof (alle 250 ms; liest nur Felder des Kerns) ----------
  const HAND = '"Bradley Hand","Segoe Print","Chalkboard SE","Comic Sans MS",cursive';
  const css = document.createElement('style');
  css.textContent = `#bauTafel{position:fixed;right:14px;top:120px;z-index:38;display:none;min-width:240px;max-width:340px;padding:8px 12px;background:rgba(239,230,210,.92);border:1px solid #c8b99a;font:14px ${HAND};color:#2a2520;pointer-events:none;transform:rotate(.4deg)}
#bauTafel .k{font-size:15px;margin-bottom:4px}#bauTafel .f{margin-top:5px;font-size:12px;color:#6b5f50}#bauTafel .amt{color:#8a4a2a}`;
  document.head.appendChild(css);
  const tafel = document.createElement('div'); tafel.id = 'bauTafel'; document.body.appendChild(tafel);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STAND = { baugrube: '[Baugrube]', rohbau: '[Rohbau]' };
  let alt = '';
  const takt = () => {
    const m = window.__menueSchicht, bl = window.__basisSchicht, s = W.spieler;
    const id = Bau.platz_hier(), amHof = !id && !T.auto && Math.hypot(s.x - Bau.grund.hof[0], s.y - Bau.grund.hof[1]) <= 12;
    if ((!id && !amHof) || (m && m.offen()) || (bl && bl.offen())) { if (tafel.style.display !== 'none') tafel.style.display = 'none'; return; }
    const mat = GEGEN === 'tafel' ? Bau.material + 1 : Bau.material, t = W.uhr.t;
    let h = '';
    if (id) {
      const P = Bau.plaetze().find(q => q.id === id);
      h += '<div class="k">' + esc(P.n) + ' · ' + esc(id) + '</div><div>' + (P.name ? esc(P.name) : '[frei]') + '</div>';
      if (P.baustelle) h += '<div>' + esc(ST[P.baustelle.bauteil][P.baustelle.stufe - 1].n) + ': ' + STAND[P.baustelle.stand] + ' · ' + Math.floor(P.baustelle.anteil * 100) + ' %</div>';
      else for (const k of Bau.katalog(id)) h += '<div>' + esc(k.name) + ' · ' + k.mat + ' [Baustoff] · ' + k.h + ' h</div>';
    } else h += '<div class="k">' + esc(Bau.grund.n) + ' · [Hof]</div>';
    const unt = Bau.lieferungen.reduce((x, l) => x + l.n, 0);
    h += '<div class="f">[Baustoff auf dem Hof] ' + mat + '/' + Bau.R.hof_max + (unt ? ' · [unterwegs] ' + unt + ' (' + esc(zeit(Math.min(...Bau.lieferungen.map(l => l.t)))) + ')' : '') + (Bau.ladung ? ' · [im Transporter] ' + Bau.ladung.n : '') + (Bau.traegt ? ' · [getragen] ' + Bau.traegt : '') + '</div>';
    const off = Bau.amt.filter(A => !A.erledigt);
    if (off.length) h += '<div class="f amt">[Brief vom Amt] · [Besuch] ' + off.map(A => esc(zeit(A.besuch_t))).join(', ') + '</div>';
    if (Bau.schmier_bis !== null && Bau.schmier_bis > t) h += '<div class="f">[geschmiert bis] ' + esc(zeit(Bau.schmier_bis)) + '</div>';
    h += '<div class="f">' + esc(tn('KeyL')) + ': [Bau-Handlungen]</div>';
    if (h !== alt) { alt = h; tafel.innerHTML = h; }
    tafel.dataset.platz = id || ''; tafel.dataset.material = String(mat);
    if (tafel.style.display !== 'block') tafel.style.display = 'block';
  };
  setInterval(takt, 250);

  // ---------- Meldungen aus den Zählern des Kerns (keine eigene Regel) ----------
  let z0 = Object.assign({}, Bau.z), m0 = Bau.material, l0 = Bau.lieferungen.length;
  // nach Laden und Sprung-Zugaben: Vergleichsstand neu, sonst melden die geschriebenen Zähler (zweiter Prüfer K3b, Befund 3)
  const ruhe = () => { z0 = Object.assign({}, Bau.z); m0 = Bau.material; l0 = Bau.lieferungen.length; };
  const meldungen = () => {
    const z = Bau.z;
    if (z.stufen > z0.stufen) melde('[Fertig gebaut]', 4);
    if (z.briefe > z0.briefe) melde('[Brief vom Amt: Schwarzbau – Besuch] ' + zeit(Math.max(...Bau.amt.filter(A => !A.erledigt).map(A => A.besuch_t), W.uhr.t)), 6);   /* Zeit aus dem Kern (Befund 5) */
    if (z.strafen > z0.strafen) melde('[Amt: Strafe] ' + dm(Bau.R.strafe_pf), 6);
    if (z.abrisse > z0.abrisse) melde('[Amt: Abriss der jüngsten Stufe]', 6);
    if (z.abgewendet > z0.abgewendet) melde('[Amt: Besuch abgewendet]', 4);
    if (Bau.lieferungen.length < l0 && Bau.material > m0) melde('[Lieferung: Baustoff auf dem Hof]', 4);
    z0 = Object.assign({}, z); m0 = Bau.material; l0 = Bau.lieferungen.length;
  };
  setInterval(meldungen, 500);

  // ---------- Sprungpunkte „Test: Bauen – …“ (Werkzeug-Regel: bringen mit, was man zum Ansehen braucht) – über den Zustand des Kerns (zustand_schreibe prüft alles) ----------
  const bar = n => { const B = T.G && T.G.stand('sp:bar'); if (B && B.s + B.w < n) T.G.schoepfe('sp:bar', n - (B.s + B.w), 's', 'entwickler'); };
  if (typeof window.sprung === 'function') {
    const alt_s = window.sprung;
    window.sprung = function (i) {
      alt_s(i); const o = D.orte[i]; if (!o || !/^Test: Bauen – /.test(o.n)) return;
      if (o.n === 'Test: Bauen – Bauplatz (anfangen und arbeiten)') {
        const z = Bau.zustand_lies(), unt = z.lieferungen.reduce((x, l) => x + l.n, 0); z.material = Math.max(z.material, Math.min(60, Bau.R.hof_max - unt)); const r = Bau.zustand_schreibe(z); ruhe();
        melde('[Test] 60 Baustoff auf dem Hof' + (r.ok ? '' : ' [' + r.grund + ']') + ' – ' + tn('KeyL') + ': Bau anfangen, dann am Bau arbeiten', 6);
      } else if (o.n === 'Test: Bauen – Baustoff im Baumarkt') {
        bar(30000); melde('[Test] 300 DM dabei – ' + tn('KeyL') + ': Baustoff liefern lassen (kommt nach einem Spieltag); nachts zu: klauen', 6);
      } else if (o.n === 'Test: Bauen – Amt (Brief und Schmieren)') {
        bar(40000); const z = Bau.zustand_lies(), t = W.uhr.t;
        if (!z.amt.some(A => !A.erledigt)) {
          // Brief nur für eine selbst gebaute Stufe (über der Belegung der Karte), wie _fertig im Kern; ohne eigene Stufe stellt der Sprung auf B1 einen [Stellplatz] hin (zweiter Prüfer K3b, Befund 4)
          let P = Object.keys(z.plaetze).find(k => { const b = DATEN.get(k), s0 = b && b.belegt ? b.belegt.stufe : 0; return z.plaetze[k].stufe > s0; });
          if (!P) { P = 'B1'; if (!z.plaetze.B1.baustelle) { z.plaetze.B1.bauteil = 'stellplatz'; z.plaetze.B1.stufe = 1; z.nr += 1; } }
          const S = z.plaetze[P]; z.amt_nr += 1; z.amt.push({ nr: z.amt_nr, platz: P, bauteil: S.bauteil, stufe: S.stufe, brief_t: t, besuch_t: t + Bau.R.besuch_s, erledigt: null }); }
        const r = Bau.zustand_schreibe(z); ruhe();
        melde('[Test] Brief vom Amt und 400 DM dabei' + (r.ok ? '' : ' [' + r.grund + ']') + ' – ' + tn('KeyL') + ': jemanden beim Amt schmieren', 6);
      }
    };
  }
  window.__bau = () => Bau;
  window.__bauSchicht = { neu: () => new window.K3.Bauen3.Bauen({ T, daten: D, wuerfel: window.K3.wuerfel }).zustand_lies(), gezeichnet: () => JSON.parse(JSON.stringify(GEZ)), nachLaden: () => ruhe(), koerper: () => koerper().map(k => ({ id: k.id, stand: k.stand })) };
})();
