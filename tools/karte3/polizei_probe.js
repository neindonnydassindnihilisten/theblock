// THE BLOCK – Probe Polizei I im Motor (Gamedesign-Lauf 7, 26.11.2026, Auftrag 2026-11-26-0318-gamedesign; Bauzettel docs/plan/bauzettel-polizei-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1). Läuft nach npc_probe.js und npc2_probe.js und hängt den Kern Polizei I an die Läufer und NPC I des Motors.
// Alles Sichtbare ist PLATZHALTER: Einheiten als flache Marken auf ihrer Fahrbahn (blau Streife, rot Sperre, schwarz SEK – keine Autos im Verkehr in diesem Paket),
// Telefonzellen als graue Säulen, türkises Kästchen über Meldern, Zettel mit Text, Knöpfe im Entwickler-Menü. Kleidung ist ein Platzhalter-Merkmal (k0, k1, …).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), nn = window.__npc && window.__npc(), n2 = window.__npc2 && window.__npc2();
  if (!k || !nn || !window.K3 || !window.K3.Polizei3 || !D.k3p) { window.__polizei = () => null; return; }
  const { Polizei, probelauf } = window.K3.Polizei3, W = k.W, F = k.F, N = nn.n;
  let kleidung = 0;
  const imAuto = () => typeof imAutoFlag === 'function' && imAutoFlag();
  const P = new Polizei(F, N, { daten: D.k3p, netz: D.k3v.netz, wuerfel: window.K3.wuerfel, arten: window.K3.Npc3.ARTEN, laeden: D.k3n.laeden,
    // AUSBAU-A (Paket A1): fragt mit dem Läufer bzw. seiner Nummer – auch Namenlose ohne Akte schweigen (npc2.js schweigt_laeufer)
    schweigt: m => !!(n2 && n2.n2 && n2.n2.schweigt_laeufer(m)), merkmale: () => ({ kleidung: 'k' + kleidung, auto: imAuto() ? 'A1' : null }) });
  W.melde_an('polizei', 'leute', P); P.verbinde(W);
  const FARBE = { streife: [0.15, 0.3, 0.95], sperre: [0.9, 0.15, 0.15], sek: [0.08, 0.08, 0.1] };
  const vorher = window.__k3zeichne; let gezeichnet = 0, zellen = 0;
  window.__k3zeichne = (kasten, bodenY, eye, AF) => {
    if (vorher) vorher(kasten, bodenY, eye, AF);
    gezeichnet = 0; zellen = 0;
    for (const u of P.einheiten) { const q = P.lage(u); if (!q || Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 400) continue;
      const a = P.punkt(q.r, Math.min(P.RLEN[q.r], q.d + 1)), w = Math.atan2(a[1] - q.y, a[0] - q.x) || 0;
      kasten(q.x, bodenY(q.x, q.y) + 0.02, q.y, w + Math.PI / 2, 4.4, 1.8, 0.4, FARBE[u.art] || [1, 1, 1]); gezeichnet++; }
    for (const t of D.k3p.telefone) { if (Math.abs(t[1] - eye[0]) + Math.abs(t[2] - eye[2]) > 160) continue; kasten(t[1], bodenY(t[1], t[2]), t[2], 0, 0.6, 0.6, 2.0, [0.55, 0.55, 0.55]); zellen++; }
    const da = new Map(F.leute.map(m => [m.nr, m]));
    for (const M of P.melder.values()) { const m = da.get(M.nr); if (!m) continue; const q = F.lage(m); if (Math.abs(q.x - eye[0]) + Math.abs(q.y - eye[2]) > 200) continue; kasten(q.x, bodenY(q.x, q.y) + 2.45, q.y, 0, 0.26, 0.26, 0.26, [0.1, 0.85, 0.85]); gezeichnet++; }
  };
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.style.cssText = 'left:12px;bottom:12px;display:none;max-width:340px;font-size:12px'; zl.id = 'pzettel'; document.body.appendChild(zl);
  let meldung = '';
  const uhr = t => String(Math.floor(t / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const ZU = { geht: 'geht zur Meldestelle', an: 'an der Zelle', wartet: 'wartet, Zelle besetzt', ruft: 'telefoniert', fern: 'außer Sicht unterwegs' };
  const UZ = { streife: 'fährt Streife', einsatz: 'im Einsatz (Blaulicht)', sucht: 'sucht', steht: 'Sperre steht', anfahrt: 'kommt', halt: 'hält (Probe)' };
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px'; box.innerHTML = '<b style="display:block">Polizei (Probe)</b>';
    const knopf = (t, fn) => { const e = document.createElement('button'); e.textContent = t; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { fn(); e.blur(); zeichne(); }; box.appendChild(e); };
    knopf('Kleidung wechseln (Platzhalter)', () => { kleidung = (kleidung + 1) % 4; meldung = 'Kleidung jetzt k' + kleidung + ' – mit anderer Kleidung erkennt dich die Polizei nicht nach der Beschreibung'; });
    knopf('Streife hierher (hält 30 m vor dir)', () => { const s = W.spieler, u = P.einheiten.find(e => e.art === 'streife' && e.zustand === 'streife') || P.einheiten[0], k_ = P.nahe_punkte(s.x, s.y, 36).filter(q => N.frei(q.x, q.y, s.x, s.y)).sort((a, b) => Math.abs(Math.hypot(a.x - s.x, a.y - s.y) - 30) - Math.abs(Math.hypot(b.x - s.x, b.y - s.y) - 30)), q = k_[0] || P.punkt_bei(s.x, s.y); P.stelle(u, q.r, q.d, { halt: true }); meldung = u.id + ' hält ' + Math.round(Math.hypot(q.x - s.x, q.y - s.y)) + ' m von dir'; });
    knopf('Streifen wieder frei', () => { for (const u of P.einheiten) if (u.zustand === 'halt') u.zustand = 'streife'; meldung = 'alle Streifen wieder unterwegs'; });
    knopf('Fahndung beenden', () => { if (P.fahndung.stufe) P.ende(); meldung = 'Fahndung beendet'; });
    knopf('Zettel Polizei an/aus', () => { zl.dataset.aus = zl.dataset.aus ? '' : '1'; });
    dk.appendChild(box);
  }
  function zeichne() {
    if (zl.dataset.aus) { zl.style.display = 'none'; return; }
    const s = W.spieler, Fa = P.fahndung, t = W.uhr.t;
    let h = '<b>Polizei (Probe)</b> <small>(Platzhalter; Marken auf der Fahrbahn: blau Streife, rot Sperre, schwarz SEK; türkis über dem Kopf: Melder; graue Säulen: Telefonzellen)</small><br>';
    if (Fa.stufe) h += 'Fahndung <b>Stufe ' + Fa.stufe + '</b> (' + Fa.punkte + ' Punkte) · letzter bekannter Ort ' + Math.round(Math.hypot(Fa.ort.x - s.x, Fa.ort.y - s.y)) + ' m von dir (' + uhr(Fa.ort.t) + ')' +
      ' · Beschreibung: ' + (Fa.beschreibung ? Fa.beschreibung.kleidung + (Fa.beschreibung.auto ? ', Auto ' + Fa.beschreibung.auto : '') + (Fa.beschreibung.kleidung === 'k' + kleidung ? ' <b>(passt auf dich)</b>' : ' (passt nicht)') : 'keine') +
      ' · Ende in rund ' + Math.max(0, Math.round((P.R.ende_s[Fa.stufe] - (t - Math.max(Fa.letzte, Fa.ankunft ?? -Infinity))) / 60)) + ' Spielminuten ohne Sichtung<br>';
    else h += 'keine Fahndung · deine Kleidung: k' + kleidung + '<br>';
    const ml = [...P.melder.values()]; if (ml.length) h += 'Melder: ' + ml.slice(0, 4).map(M => { const m = F.leute.find(x => x.nr === M.nr); return (ZU[M.zustand] || M.zustand) + (m ? ' (' + Math.round(P.rest(m)) + ' m, ' + Math.round(Math.hypot(F.lage(m).x - s.x, F.lage(m).y - s.y)) + ' m von dir)' : ''); }).join(' · ') + ' <small>(bis 3 m bei ihm: er bleibt stehen; bedrohen oder bestechen unter „Leute II“: er schweigt)</small><br>';
    h += '<small>' + P.einheiten.map(u => { const q = P.lage(u); return u.id + ' ' + (UZ[u.zustand] || u.zustand) + (q ? ' ' + Math.round(Math.hypot(q.x - s.x, q.y - s.y)) + ' m' : ''); }).join(' · ') + '</small><br>';
    const lm = P.meldungen[P.meldungen.length - 1]; if (lm) h += '<small>letzte Meldung ' + uhr(lm.t) + ': ' + lm.art + ' von ' + ({ zeuge: 'einem Zeugen', laden: 'dem Laden', polizei: 'der Polizei selbst' }[lm.quelle] || lm.quelle) + (lm.beschreibung ? ' mit Beschreibung' : ' ohne Beschreibung') + ' · ' + P.meldungen.length + ' Meldungen, ' + P.z.sichtungen + ' Sichtungen bisher</small><br>';
    if (meldung) h += '<small>' + meldung + '</small>';
    zl.innerHTML = h; zl.style.display = 'block';
  }
  setInterval(zeichne, 300);
  window.__polizeiZeichne = zeichne;
  window.__polizei = () => ({ P, W, F, N, gezeichnet: () => gezeichnet, zellen: () => zellen, meldung: () => meldung,
    probe: () => probelauf(window.K3, window.K3.Npc3, window.K3.Polizei3, window.K3.Fuss, window.K3.Verkehr3.Blase, D.k3f, D.k3n, D.k3p, D.k3v.netz, D.k3v.beleg, D.k3v.viertel, D.k3w) });
})();
