// THE BLOCK – Probe Gesamtwelt / Messwerte (Paket 10a; Gamedesign-Lauf 13, 26.11.2026, Auftrag 2026-11-26-2121-gamedesign; Bauzettel docs/plan/bauzettel-gesamt-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1), läuft nach allen übrigen Proben. Hängt Messen (src/k3/gesamt.js, liest nur) an die Kerne der Seite.
// Alles Sichtbare ist PLATZHALTER: ein Zettel mit Text, Knöpfe im Entwickler-Menü „Messwerte (Probe)“.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  if (!k || !k.W || !window.K3 || !window.K3.Gesamt3) { window.__gesamt = () => null; return; }
  const { Messen, probelauf } = window.K3.Gesamt3, W = k.W;
  const teil = n => { const f = window['__' + n]; return typeof f === 'function' ? f() : null; };
  const ge = teil('geld'), wi = teil('wirtschaft'), be = teil('betriebe'), lw = teil('lieferwagen'), nn = teil('npc'), n2 = teil('npc2'), pz = teil('polizei'), p2 = teil('polizei2'), oe = teil('oepnv'), mf = teil('mitfahren'), tx = teil('taxi'), sb = teil('strassenbahn');
  // dieselben Teile wie baue() in Node (Namen wie dort)
  const T = { W, V: k.V, B: k.B, F: k.F, G: ge && ge.g, Wi: wi && wi.w, Be: be && be.b, Lw: lw && lw.lw, N: nn && nn.n, N2: n2 && n2.n2, P: pz && pz.P, Q: p2 && p2.Q, O: oe && oe.O, MB: mf && mf.M, TX: tx && tx.T, S: sb && sb.S, MT: sb && sb.M };
  const mess = new Messen(T); W.melde_an('messen', 'folgen', mess);
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;top:135px;display:none;max-width:420px;font-size:12px;z-index:5'; zl.id = 'gszettel'; document.body.appendChild(zl);
  let an = false, meldung = '';
  const dm = pf => (pf / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' DM';
  const uhr = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  function zeichne() {
    if (!an) { zl.style.display = 'none'; return; }
    const b = mess.bericht(), z = [];
    z.push('<b>Messwerte (Probe, Paket 10a)</b> · ' + uhr(b.uhr) + ' · ' + b.runden + ' Runden');
    const ms = Object.entries(b.ms.je_system).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([n, v]) => n + ' ' + v.toFixed(2)).join(', ');
    z.push('Rechenzeit je Runde: ' + b.ms.summe.toFixed(2) + ' ms (' + ms + ')');
    z.push('Ereignisse: ' + Object.values(b.ereignisse.je_art).reduce((s, v) => s + v, 0) + ', verworfen ' + b.ereignisse.verworfen + ', höchstens ' + b.ereignisse.max_je_min + ' je Spielminute');
    if (b.meldungen.length) z.push('Meldungen (Spielminuten nach dem Überfall): ' + b.meldungen.slice(-4).map(m => m.quelle + ' ' + (m.min === null ? '–' : m.min)).join(', '));
    if (b.fahndungen.length) z.push('Fahndungen: ' + b.fahndungen.slice(-3).map(f => 'Stufe ' + f.stufe + ', ' + (f.dauer_min === null ? 'läuft seit ' + uhr(f.beginn) : f.dauer_min + ' Spielminuten')).join('; '));
    if (b.warten.length) z.push('Gewartet am Halt: ' + b.warten.slice(-4).map(w => w.halt + ' ' + w.echt_s + ' s').join(', '));
    if (b.taxi.length) z.push('Gerufenes Taxi kam nach: ' + b.taxi.slice(-3).map(x => x.echt_s + ' s').join(', '));
    z.push('Zusammenstöße: ' + b.stoesse.n + (b.stoesse.n ? ' (' + Object.entries(b.stoesse.je_art).map(([a, n]) => a + ' ' + n).join(', ') + ')' : '') + ' · Geister: ' + b.geister);
    if (b.geld) { const h = b.geld.stunden, d24 = h.length > 1 ? h[h.length - 1].summe - h[0].summe : 0; z.push('Geld in der Stadt: ' + dm(b.geld.summe) + ' (seit ' + (h.length - 1) + ' Spielstunden ' + (d24 >= 0 ? '+' : '') + dm(d24) + ')'); }
    if (b.pleiten_monat.length) z.push('Pleiten je Spielmonat: ' + b.pleiten_monat.join(' · '));
    if (meldung) z.push('<i>' + meldung + '</i>');
    zl.innerHTML = z.join('<br>'); zl.style.display = 'block';
  }
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Messwerte (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Messwerte zeigen / verbergen', () => { an = !an; });
    knopf('Probelauf (Seite = Node, rund 1 echte Minute)', () => { const r = probe(); meldung = 'Probelauf: Prüfsumme ' + r.summe + ', ' + r.ereignisse + ' Ereignisse, gewartet ' + r.warten + '-mal'; an = true; });
    dk.appendChild(box);
  }
  const probe = () => probelauf({ K3: window.K3, G3: window.K3.Geld3, W3: window.K3.Wirtschaft3, LW: window.K3.Lieferwagen3, B3: window.K3.Betriebe3, V3: window.K3.Verkehr3, FU: { Fuss: window.K3.Fuss }, L3: window.K3.Leute3,
    N3: window.K3.Npc3, M2: window.K3.Npc23, P3: window.K3.Polizei3, P2: window.K3.Polizei2K3, OE: window.K3.Oepnv3, MF: window.K3.Mitfahren3, TX: window.K3.Taxi3, SB: window.K3.Strassenbahn3 }, k3daten());
  // nur die Daten der Kerne (Schlüssel k3…), als Kopie: die Kerne verändern ihre Daten (z. B. Läden), die Seite läuft mit dem Original weiter
  function k3daten() { const d = {}; for (const x of Object.keys(D)) if (x.startsWith('k3')) d[x] = JSON.parse(JSON.stringify(D[x])); return d; }
  setInterval(zeichne, 500);
  window.__gesamt = () => ({ mess, T, W, zeichne, an: () => an, probe });
})();
