// THE BLOCK – Schicht „verschiedene Leute und Polizei“ (Strang M, Pakete N1 und N2; Auftrag 2026-12-10-0618-n1; Bauzettel docs/plan/bauzettel-leute-mh.md).
// Läuft nach dem Motor; der Motor ruft die Haken aus welt3.py (Block MH-M N1): __k3leuteTon(m) je Läufer, __k3leuteZu(LEUTE) nach dem Sammeln, __k3autoFarbe(c) je Verkehrswagen.
// Erscheinung je Läufer aus seiner Nummer und – wenn NPC I da ist – seiner Gruppe (Arbeiter, Geschäftsleute, Parkleute …), Frau/Mann, Alter.
// Farben sind Faktoren auf das helle Grundbild der Puppe (Unterhemd, Jogginghose, Haut): ob = Oberteil (Rumpf, Ärmel), un = Hose und Schuhe, ko = Kopf (Haut), s = Größe, b = Breite.
// Alles Platzhalter: dieselbe gezeichnete Puppe, nur umgefärbt und gestreckt (Köpfe und Kleidung als Bilder: Frage an den Projektinhaber, fal nur nach Abschnitt 4a).
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search), GLEICH = Q.get('leutebunt') === '0';
  const H = (n, k) => { let x = (n * 2654435761 + k * 40503) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const W = (a, n, k) => a[Math.floor(H(n, k) * a.length) % a.length];
  // Paletten je Gruppe (W-N1-1, entschieden nach Vorschlag, kippbar): [Oberteile], [Hosen]
  const JEANS = [0.36, 0.42, 0.62], DUNKEL = [0.26, 0.26, 0.29], BEIGE = [0.62, 0.56, 0.45], GRAU = [0.55, 0.55, 0.55], SCHWARZ = [0.16, 0.16, 0.18];
  const PAL = {
    Arbeiter: [[[0.3, 0.38, 0.68], [0.85, 0.5, 0.2], [0.45, 0.35, 0.28], [0.7, 0.68, 0.62]], [JEANS, [0.3, 0.34, 0.5], GRAU]],
    'Geschäftsleute': [[[0.3, 0.3, 0.34], [0.24, 0.27, 0.42], [0.72, 0.62, 0.46]], [DUNKEL, [0.28, 0.3, 0.4]]],
    Wohlhabende: [[[0.24, 0.27, 0.42], [0.72, 0.62, 0.46], [0.6, 0.2, 0.22], [0.92, 0.9, 0.86]], [DUNKEL, BEIGE]],
    'Nachtschwärmer': [[SCHWARZ, [0.55, 0.2, 0.6], [0.2, 0.5, 0.62], [0.78, 0.16, 0.16]], [SCHWARZ, JEANS]],
    Kriminelle: [[SCHWARZ, [0.55, 0.2, 0.6], [0.2, 0.5, 0.62], [0.95, 0.95, 0.95]], [SCHWARZ, [0.2, 0.25, 0.55]]],
    Normale: [[[0.82, 0.3, 0.25], [0.3, 0.55, 0.62], [0.9, 0.8, 0.38], [0.62, 0.45, 0.72], [0.92, 0.9, 0.86], [0.3, 0.32, 0.5]], [JEANS, BEIGE, DUNKEL]],
    Landleute: [[[0.82, 0.3, 0.25], [0.45, 0.35, 0.28], [0.9, 0.8, 0.38], [0.62, 0.58, 0.5]], [JEANS, BEIGE]],
    Strandleute: [[[0.95, 0.95, 0.92], [0.95, 0.68, 0.3], [0.3, 0.6, 0.85]], [JEANS, [0.9, 0.88, 0.8]]],
    Parkleute: [[[0.66, 0.6, 0.5], [0.5, 0.48, 0.46], [0.45, 0.35, 0.28], [0.4, 0.45, 0.6]], [GRAU, [0.42, 0.38, 0.34]]],
    Arme: [[[0.5, 0.42, 0.32], [0.42, 0.44, 0.4], [0.62, 0.56, 0.46]], [[0.42, 0.4, 0.35], GRAU]],
    Prostituierte: [[[0.85, 0.22, 0.48], SCHWARZ, [0.95, 0.95, 0.92]], [SCHWARZ]]
  };
  const HAUT = [[1, 1, 1], [1, 1, 1], [0.98, 0.92, 0.86], [0.96, 0.88, 0.8], [0.9, 0.78, 0.68], [0.72, 0.58, 0.46]];
  // Polizei 1996 (W-N1-2): grüne Jacke, beige Hose (Länderpolizei Ost, Uniform wie im Westen); Streifenwagen grün mit weißem Dach
  const UNIFORM = { ob: [0.22, 0.45, 0.28], un: [0.78, 0.7, 0.5], arm: [0.22, 0.45, 0.28], ko: [1, 1, 1], s: 1.03, b: 1.08 };
  const POL_WAGEN = [0.2, 0.5, 0.32];
  const z = window.__n1 = { ton: 0, polizisten: 0, wagen: 0, fehler: [] };
  const npc = () => { try { const n = window.__npc && window.__npc(); return n && n.n; } catch (e) { return null; } };
  window.__k3leuteTon = (m) => {
    if (GLEICH) return [0.9, 0.86, 0.82];
    if (m.n1 && m.n1g === (m.npc && m.npc.gruppe)) return m.n1;
    let gr = 'Normale', frau = H(m.nr, 1) < 0.5, alt = H(m.nr, 2) < 0.18;
    const n = npc();
    // Gruppe nur lesen: profil() würfelt fest aus Saat und Nummer, legt aber m.npc an – das wird wieder entfernt, damit das Zeichnen die Simulation nicht ändert (zweiter Prüfer N1, Befund 2)
    if (n) { const hatte = 'npc' in m; try { const p = n.profil(m); gr = p.gruppe || gr; frau = !!p.frau; alt = p.alter === 'alt'; } catch (e) { if (z.fehler.length < 5) z.fehler.push(String(e).slice(0, 120)); } if (!hatte) delete m.npc; }
    m.n1g = m.npc && m.npc.gruppe;
    const P = PAL[gr] || PAL.Normale, ob = W(P[0], m.nr, 3), un = W(P[1], m.nr, 4), ko = W(HAUT, m.nr, 5);
    const aermel = H(m.nr, 6) < (gr === 'Strandleute' || gr === 'Arme' ? 0.4 : 0.8);
    const s = (frau ? 0.93 : 1) * (alt ? 0.96 : 1) * (0.94 + H(m.nr, 7) * 0.14), b = (frau ? 0.92 : 1) * (0.92 + H(m.nr, 8) * 0.2);
    z.ton++;
    return (m.n1 = { ob, un, arm: aermel ? ob : ko, ko, s: +s.toFixed(3), b: +b.toFixed(3), gruppe: gr });
  };
  // Beamte zu Fuß: beim Zugriff (polizei2.js: Einheit im Zustand „zugriff“, u.fuss = Meter zu Fuß vom Wagen) zwei Figuren vom Wagen zur Spielfigur hin
  window.__k3leuteZu = (LEUTE) => {
    let n = 0; const t = performance.now(), dt = Math.min(0.1, (t - (z.t || t)) / 1000); z.t = t;
    try {
      const po = window.__polizei && window.__polizei(), P = po && po.P, sp = window.__sp; if (!P || !sp) return;
      for (const u of P.einheiten) {
        if (u.zustand !== 'zugriff' || !(u.fuss > 0)) continue;
        const q = P.lage(u); if (!q) continue; u.n1ph = (u.n1ph || 0) + dt * 7;
        const dx = sp.x - q.x, dy = sp.z - q.y, d = Math.hypot(dx, dy) || 1, w = Math.min(u.fuss, Math.max(0, d - 1.5)), ex = dx / d, ey = dy / d;
        if (Math.abs(q.x - sp.x) + Math.abs(q.y - sp.z) > 220) continue;
        for (const seite of [-0.7, 0.7]) {
          const x = q.x + ex * w - ey * seite, y = q.y + ey * w + ex * seite, geht = d - w > 2 ? 1 : 0;
          const ph = u.n1ph || 0;
          LEUTE.push({ x, z: y, b: Math.atan2(ex, -ey), ph, geht, rennt: false, ton: UNIFORM, y: typeof bodenY === 'function' ? bodenY(x, y) : 0, pol: 1 }); n++;
        }
      }
    } catch (e) { if (z.fehler.length < 5) z.fehler.push(String(e).slice(0, 120)); }
    z.polizisten = n;
  };
  let pwSet = null, pwT = -1;
  window.__k3autoFarbe = (c) => {
    if (GLEICH) return null;
    const t = performance.now();
    if (t - pwT > 200) { pwT = t; pwSet = new Set(); try { const pw = window.__polizeiwagen && window.__polizeiwagen(); if (pw && pw.PW) { for (const x of pw.PW.wagen.values()) pwSet.add(x.a); for (const w of pw.PW.waisen || []) pwSet.add(w.a); } } catch (e) { } }
    return pwSet.has(c) ? POL_WAGEN : null;
  };
  // weißes Dach der Streifenwagen (dünner Kasten, wie der Balken von polizeiwagen_probe.js)
  const vorher = window.__k3zeichne;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    if (GLEICH) return; let n = 0;
    try {
      const pw = window.__polizeiwagen && window.__polizeiwagen(), k = window.__k3 && window.__k3(); if (!pw || !pw.PW || !k || !k.V) return;
      for (const a of [...pw.PW.wagen.values()].map(x => x.a).concat((pw.PW.waisen || []).map(w => w.a))) { if (a.fort) continue; const q = k.V.koerper(a); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 400) continue;
        kasten(q.x, bodenY(q.x, q.y) + 1.44, q.y, q.a + Math.PI / 2, a.l * 0.5, 1.45, 0.05, [0.95, 0.95, 0.92]); n++; }
    } catch (e) { if (z.fehler.length < 5) z.fehler.push(String(e).slice(0, 120)); }
    z.wagen = n;
  };
})();
