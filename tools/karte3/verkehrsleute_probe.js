// THE BLOCK – Probe „Passanten reagieren auf Autos und Unfälle“ im Motor (Spur B, Paket B4; Ausbau-Lauf B 6, 28.11.2026, Auftrag 2026-11-28-2325-ausbau-b; Bauzettel docs/plan/bauzettel-verkehrsleute-ab.md).
// Nur in der Probe-Spieldatei der Spur B (welt3.py mit AUSBAU_B=1). Hängt den Kern src/k3/verkehrsleute.js an Verkehr, Läufer und NPC I der Probe (wie gesamt.js, markierte Stelle);
// das Auto des Spielers ist der Wagen des Motors (imAuto: x, z, b, L, B; Tempo aus der Fahrphysik). Taste G im Auto: hupen (das Horn des Motors klingt dazu, wenn er eins hat).
// Alles Sichtbare ist PLATZHALTER: ein zweites Kästchen über dem Kopf (lila schimpft, grün hilft, weiß liegt, gelb schaut/gafft, blau ruft die Polizei, rot flieht), Zettel mit Text, Knöpfe im Entwickler-Menü.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), np = window.__npc && window.__npc(), po = window.__polizei && window.__polizei();
  if (!k || !k.W || !k.V || !k.F || !np || !np.n || !window.K3 || !window.K3.Verkehrsleute3) { window.__verkehrsleute = () => null; return; }
  const { Verkehrsleute, ARTEN } = window.K3.Verkehrsleute3, W = k.W, V = k.V, F = k.F, N = np.n, P = po && po.P;
  // Wagen des Motors → Kasten der Karte (y der Karte = z des Motors; vorwärts = (sin b, −cos b)); Tempo vorzeichenrichtig längs der Fahrtrichtung
  // mit Fahrphysik (src/k3/fahren.js, Feld fz: x, y = z des Motors, b, vx, vy) deren Lage, sonst die des Wagens
  const spielerAuto = () => { if (typeof imAuto === 'undefined' || !imAuto) return null; const c = imAuto, z = c.fz, b = z ? z.b : c.b, fx = Math.sin(b), fy = -Math.cos(b);
    const v = z ? (z.vx * fx + z.vy * fy) : (c.v || 0); return { x: z ? z.x : c.x, y: z ? z.y : c.z, a: Math.atan2(fy, fx), v, vx: z ? z.vx : undefined, vy: z ? z.vy : undefined, l: c.L || 4.3, b: c.B || 1.75 }; };   // vx, vy: rutscht er quer, zählt die ganze Bewegung
  const L = new Verkehrsleute({ verkehr: V, fuss: F, npc: N, stil: window.K3.Verkehr3 && window.K3.Verkehr3.STIL, spieler_auto: spielerAuto, ist_melder: nr => !!(P && P.melder.has(nr)),
    telefon: P ? { feld: P.feld, ziele: new Set([...P.tel, P.wache.tuer]), erlaubt: i => P.erlaubt(i) } : null });
  W.melde_an('verkehrsleute', 'folgen', L); L.verbinde(W);
  addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && typeof imAutoFlag === 'function' && imAutoFlag()) L.hupe(); });
  const FARBE = { telefoniert: [0.15, 0.35, 0.9], schimpft: [0.6, 0.2, 0.8], hilft: [0.2, 0.75, 0.3], liegt: [1, 1, 1], schaut: [0.95, 0.85, 0.15], gafft: [0.95, 0.85, 0.15], 'ruft Polizei': [0.15, 0.35, 0.9], flieht: [0.85, 0.15, 0.1] };
  const vorher = window.__k3zeichne; let gezeichnet = 0;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0; const da = new Map(F.leute.map(m => [m.nr, m]));
    for (const [nr, r] of N.r) { if (!r.vl) continue; const m = da.get(nr); if (!m) continue; const q = F.lage(m); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 200) continue;
      kasten(q.x, bodenY(q.x, q.y) + 2.5, q.y, 0, 0.26, 0.26, 0.26, FARBE[r.zeige] || [1, 1, 1]); gezeichnet++; }
  };
  const letzte = []; W.ereignisse.hoere(e => { letzte.unshift({ art: e.art, t: W.uhr.t, d: e.daten || {}, von: e.von, x: e.x, y: e.y }); if (letzte.length > 6) letzte.pop(); }, Object.keys(ARTEN).concat(['unfall_meldung']));
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:300px;display:none;max-width:340px;font-size:12px'; zl.id = 'vlzettel'; document.body.appendChild(zl);
  const NAME = { hupen: 'Hupen', sirene: 'Sirene', raser: 'zu schnell', rempler: 'Rempler (langsam)', beinahe: 'Beinahe-Unfall', unfall: 'Zusammenstoß', angefahren: 'angefahren', unfall_meldung: 'jemand ruft die Polizei (Unfall)' };
  function zeige() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const sp = W.spieler, je = {}; for (const r of N.r.values()) if (r.vl) je[r.zeige] = (je[r.zeige] || 0) + 1;
    let h = '<b>Leute und Autos (Probe)</b> <small>(Platzhalter; oberes Kästchen: lila schimpft, grün hilft, weiß liegt, gelb schaut/gafft, blau ruft Polizei oder telefoniert, rot flieht)</small><br>';
    h += 'gerade: ' + (Object.keys(je).length ? Object.entries(je).map(([a, z]) => z + ' ' + a).join(', ') : 'nichts') + '<br>';
    h += '<small>bisher: ' + ['hupen', 'sirene', 'raser', 'rempler', 'beinahe', 'unfall', 'angefahren'].map(a => NAME[a] + ' ' + (L.z[a] || 0)).join(' · ') + ' · Reaktionen ' + L.z.reaktionen + ' · Polizei gerufen ' + L.z.unfall_meldung + ' (sie kommt erst mit Paket B5)</small><br>';
    for (const e of letzte.slice(0, 4)) h += '<small>' + NAME[e.art] + (e.von === 'spieler' ? ' (du)' : e.von === 'verkehr' ? ' (Verkehr)' : '') + (e.d.grund ? ', ' + e.d.grund : '') + ', ' + Math.round(Math.hypot(e.x - sp.x, e.y - sp.y)) + ' m</small><br>';
    const c = spielerAuto(); if (c) h += '<small>dein Auto: ' + Math.round(Math.abs(c.v) * 3.6) + ' km/h – Taste G hupt</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeige, 300);
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Leute und Autos (Probe)</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeige(); }; box.appendChild(b); };
    const hier = () => ({ x: W.spieler.x, y: W.spieler.y });   // am Ort der Figur: dort ist sicher freier Boden (15 m vor dir stand der Ort oft in einem Haus – Ladetest)
    knopf('Zusammenstoß hier (Platzhalter)', () => { const q = hier(); W.ereignisse.melde('unfall', { x: q.x, y: q.y, reichweite: ARTEN.unfall.hoeren, dauer: 30 * W.uhr.tempo, von: 'probe', daten: { wer: 'probe' } }); });
    knopf('Hupen hier (Platzhalter)', () => { const q = hier(); W.ereignisse.melde('hupen', { x: q.x, y: q.y, reichweite: ARTEN.hupen.hoeren, dauer: 30 * W.uhr.tempo, von: 'probe', daten: { wer: 'probe' } }); });
    knopf('Zettel Leute und Autos an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  window.__verkehrsleute = () => ({ L, W, V, F, N, gezeichnet: () => gezeichnet, spielerAuto, letzte });
})();
