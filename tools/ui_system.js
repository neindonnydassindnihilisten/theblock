// THE BLOCK – UI-System (Auftrag 2026-12-02-1746-ui, Bauzettel docs/plan/bauzettel-ui-system.md): ein Entwickler-Fenster mit Reitern
// für alle Zettel der Proben, dazu reservierte Zonen fürs spätere Spiel-HUD. Nur in Probe-Dateien eingebaut (welt3.py, Block AUSBAU-GESAMT).
// Die Proben selbst bleiben unverändert: das System sammelt jeden Zettel (Klasse „zettel“) ohne Motor-Kennung ein und hebt seine feste Lage auf.
(function () {
  if (window.__ui) return;
  const MOTOR = new Set(['radio', 'kopf', 'ort', 'sicht', 'mess', 'hilfe', 'zeitlupe', 'soll', 'dev']);   // Zettel des Motors bleiben an ihrem Platz
  // Zonen fürs spätere HUD (noch nichts davon gebaut): das Fenster hält sich aus ihnen heraus
  const zonen = () => { const W = innerWidth, H = innerHeight; return {
    oben_links: { x: 0, y: 0, w: 360, h: 150, fuer: 'Titel und Ort (Motor)' },
    oben_mitte: { x: W / 2 - 300, y: 0, w: 600, h: 60, fuer: 'Sichten-Leiste (Motor)' },
    oben_rechts: { x: W - 340, y: 0, w: 340, h: 150, fuer: 'HUD: Geld, Uhr, Fahndung (später)' },
    unten_links: { x: 0, y: H - 280, w: 280, h: 280, fuer: 'Minikarte (später)' },
    unten_mitte: { x: W / 2 - 300, y: H - 120, w: 600, h: 120, fuer: 'Meldungen, Zeitlupe' } }; };
  // Reihenfolge der Reiter nach Spur (Ausbau A–E, dann Gamedesign und Weitere) – nach Stichworten der Überschrift
  const SPUREN = [
    ['A Geld', /Arbeit|Kleinkram|Ruf|Immobil|Mietshaus|Ware|Labor|Fund|Flohmarkt|Telefon|Sucht|Rauch|Spielstand|Kurier|Überfall|Ausbau A/i],
    ['B Verkehr', /Verkehr B|Autos klauen|Schaden|Autohändler|Straßenrennen|Rennen|Polizeiwagen|Wagentyp|Leute reagieren|Dynamik/i],
    ['C Kampf', /Leben|Nahkampf|Schuss|Reaktion|Crews|Szenen|Inventar|Wurf|Ermittlung|Heist/i],
    ['D Stadt', /Stadt|Versorgung|Ärzt/i],
    ['E Innen', /Innen/i],
    ['Gamedesign', /.*/],
    ['Noch ohne Inhalt (füllen sich bei Bedarf)', /^\(leer\)$/]];
  const css = document.createElement('style');
  css.textContent = `
#uiFenster{position:fixed;z-index:40;display:flex;flex-direction:column;width:380px;background:rgba(239,233,220,.95);border:1.5px solid #2b2620;border-radius:3px;box-shadow:2px 3px 0 rgba(43,38,32,.35);font:13px Georgia,serif;color:#2b2620}
#uiFenster.zu{width:34px}
#uiFenster .ui-kopf{display:flex;align-items:center;gap:6px;padding:4px 6px;border-bottom:1px solid #b9ae9a;cursor:pointer;user-select:none}
#uiFenster.zu .ui-kopf{writing-mode:vertical-rl;border:none;height:100%}
#uiFenster .ui-reiter{max-height:38%;overflow-y:auto;padding:4px 6px;border-bottom:1px solid #b9ae9a}
#uiFenster .ui-gruppe{font-size:11px;color:#6d6457;margin:4px 0 1px}
#uiFenster [data-ui-reiter]{font:12px Georgia,serif;margin:1px 2px 1px 0;padding:1px 6px;background:#f6f1e6;border:1px solid #8a7f6c;border-radius:2px;cursor:pointer}
#uiFenster [data-ui-reiter].ui-aktiv{background:#2b2620;color:#f6f1e6}
#uiFenster [data-ui-reiter].ui-aus{color:#9a917f}
#uiFenster .ui-inhalt{flex:1;overflow:auto;padding:6px 8px}
#uiFenster.zu .ui-reiter,#uiFenster.zu .ui-inhalt{display:none}
#uiFenster .ui-seite{display:none}#uiFenster .ui-seite.ui-an{display:block}
#uiFenster .ui-leer{color:#6d6457;font-style:italic}
#uiFenster .zettel{position:static!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;
  width:auto!important;min-width:0!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;box-shadow:none!important;border:none!important;background:transparent!important}`;
  document.head.appendChild(css);
  const F = document.createElement('div'); F.id = 'uiFenster';
  F.innerHTML = '<div class="ui-kopf" title="Taste U: Fenster zu/auf"><b>Entwickler</b><small>(U)</small></div><div class="ui-reiter"></div><div class="ui-inhalt"></div>';
  document.body.appendChild(F);
  const KOPF = F.children[0], REITER = F.children[1], INHALT = F.children[2];
  const S = [];   // { el, seite, knopf, titel, spur }
  let aktiv = null;
  const titelVon = el => { if (!el) return ''; const b = el.querySelector('b'); const t = ((b && b.textContent) || el.innerText || el.textContent || '').trim().split('\n')[0].trim(); return t.replace(/\s+/g, ' ').slice(0, 34) || '(leer)'; };
  const spurVon = t => t === '(leer)' ? SPUREN.length - 1 : SPUREN.findIndex(([, re]) => re.test(t));
  const ausgeblendet = el => !el || el.style.display === 'none' || getComputedStyle(el).display === 'none';
  // Schlüssel zum Zuordnen von Zettel und Knopf-Block desselben Systems (über die Überschrift)
  const ALLGEMEIN = new Set(['probe', 'platz', 'ausba', 'neu', 'test']);
  const schluessel = t => (t || '').toLowerCase().replace(/ausbau a\d+[a-z]?/g, '').replace(/\(probe\)/g, ' ').replace(/platzhalter/g, ' ').replace(/[^a-zäöüß ]/g, ' ').trim();
  const staemme = t => new Set(schluessel(t).split(/\s+/).filter(w => w.length >= 4).map(w => w.slice(0, 5)).filter(w => !ALLGEMEIN.has(w)));
  function nachordnen() {
    for (const b of S.filter(x => x.block && !x.el)) { const t = titelVon(b.block), k = schluessel(t), st = staemme(t); let best = null, bw = 0;
      for (const z of S) { if (!z.el || z.block) continue; const t2 = titelVon(z.el); if (!t2 || t2 === '(leer)') continue; if (schluessel(t2) === k) { best = z; bw = 99; break; }
        let w = 0; for (const x of staemme(t2)) if (st.has(x)) w++; if (w > bw) { bw = w; best = z; } }
      if (best && bw > 0) { best.block = b.block; best.fach.appendChild(b.block); b.seite.remove(); S.splice(S.indexOf(b), 1); if (aktiv === b) waehle(best); } }
  }
  function zeichneReiter() {
    for (const s of S) { const t = titelVon(s.el) || titelVon(s.block); if (t !== s.titel) { s.titel = t; s.knopf.textContent = t; s.spur = spurVon(t); } s.knopf.classList.toggle('ui-aus', !s.block && ausgeblendet(s.el)); s.knopf.classList.toggle('ui-aktiv', s === aktiv); }
    const ord = [...S].sort((a, b) => a.spur - b.spur || a.nr - b.nr); REITER.textContent = ''; let g = -1;
    for (const s of ord) { if (s.spur !== g) { g = s.spur; const h = document.createElement('div'); h.className = 'ui-gruppe'; h.textContent = SPUREN[g][0]; REITER.appendChild(h); } REITER.appendChild(s.knopf); }
  }
  function waehle(s) { aktiv = s; for (const x of S) x.seite.classList.toggle('ui-an', x === s); try { sessionStorage.setItem('ui-reiter', s.titel); } catch (e) {} zeichneReiter(); }
  function eintrag() {
    const seite = document.createElement('div'); seite.className = 'ui-seite'; const leer = document.createElement('div'); leer.className = 'ui-leer'; leer.textContent = 'Dieser Zettel ist gerade ausgeblendet (seine Probe zeigt ihn nur bei Bedarf oder über „an/aus“).';
    const fach = document.createElement('div'); seite.appendChild(fach); seite.appendChild(leer); INHALT.appendChild(seite);
    const knopf = document.createElement('button'); knopf.setAttribute('data-ui-reiter', '');
    const s = { el: null, block: null, seite, fach, knopf, leer, titel: '', spur: 0, nr: S.length }; knopf.onclick = () => { waehle(s); knopf.blur(); }; S.push(s); return s;
  }
  function anzeigen(s) { let gemerkt = null; try { gemerkt = sessionStorage.getItem('ui-reiter'); } catch (e) {}
    zeichneReiter(); if (!aktiv || (gemerkt && s.titel === gemerkt) || (ausgeblendet(aktiv.el) && !aktiv.block && (!ausgeblendet(s.el) || s.block))) waehle(s); else zeichneReiter(); }
  function passend(t, art) {   // Eintrag desselben Systems: gleicher Schlüssel, sonst die meisten gemeinsamen Wortstämme
    const k = schluessel(t), st = staemme(t); let best = null, bw = 0;
    for (const s of S) { if (s[art]) continue; const t2 = titelVon(s.el) || titelVon(s.block); if (schluessel(t2) === k && k) return s;
      let w = 0; for (const x of staemme(t2)) if (st.has(x)) w++; if (w > bw) { bw = w; best = s; } }
    return best; }
  function einsammeln(el) {
    if (!(el instanceof HTMLElement) || !el.classList.contains('zettel') || MOTOR.has(el.id) || el.closest('#uiFenster') || el.closest('#karte')) return;
    const s = passend(titelVon(el), 'el') || eintrag(); s.el = el; s.fach.insertBefore(el, s.fach.firstChild); anzeigen(s);
  }
  // Knopf-Blöcke der Proben im H-Menü: <div> mit Überschrift „… (Probe)“ und Knöpfen – außer der Vorführung
  function blockSammeln(d) {
    if (!(d instanceof HTMLElement) || d.tagName !== 'DIV' || d.closest('#uiFenster') || !d.parentElement || d.parentElement.id !== 'devknoepfe') return;
    const b = d.querySelector(':scope > b'); if (!b || !/\(Probe\)/.test(b.textContent) || /Vorführung/.test(b.textContent)) return;
    const s = passend(b.textContent, 'block') || eintrag(); s.block = d; s.fach.appendChild(d); anzeigen(s);
  }
  for (const el of [...document.querySelectorAll('.zettel')]) einsammeln(el);
  const DK = document.getElementById('devknoepfe'); if (DK) for (const d of [...DK.children]) blockSammeln(d);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { einsammeln(n); blockSammeln(n); if (n.querySelectorAll) for (const z of n.querySelectorAll('.zettel')) einsammeln(z); } }).observe(document.body, { childList: true, subtree: true });
  // Lage: unter der Zone oben rechts, über der Zone unten Mitte, rechts am Rand – links neben dem H-Menü, wenn es aufgeklappt ist; Motor-Zettel werden nie verdeckt
  const sicht = el => { if (!el || !el.isConnected) return false; const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden') return false; const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };   // fest positioniert: offsetParent ist immer null
  function lage() {
    const Z = zonen(), W = innerWidth, H = innerHeight, zu = F.classList.contains('zu');
    let rechts = 8, oben = Z.oben_rechts.h + 8, unten = H - Z.unten_mitte.h - 8;
    const dev = document.getElementById('dev'), dl = document.getElementById('devliste');
    if (sicht(dev)) { let d = dev.getBoundingClientRect(); const grenze = Z.oben_rechts.h + 8;
      if (d.top < grenze && sicht(dl)) { dl.style.maxHeight = Math.max(80, dl.clientHeight - (grenze - d.top)) + 'px'; d = dev.getBoundingClientRect(); }
      if (d.height > H / 2) rechts = W - d.left + 8;            // aufgeklappt (hoch): links daneben
      else if (d.top < unten) unten = d.top - 8; }             // zugeklappt: darüber enden
    const breite = zu ? 34 : Math.min(380, W - rechts - Z.unten_links.w - 16), links = W - rechts - breite;
    for (const id of MOTOR) { const el = document.getElementById(id); if (id === 'dev' || !sicht(el)) continue; const b = el.getBoundingClientRect();
      if (b.right <= links + 2 || b.left >= links + breite - 2) continue;                    // nicht über dem Fenster
      if (b.top < (oben + unten) / 2) oben = Math.max(oben, b.bottom + 8); else unten = Math.min(unten, b.top - 8); }
    F.style.right = rechts + 'px'; F.style.top = oben + 'px'; F.style.height = Math.max(60, unten - oben) + 'px'; F.style.width = breite + 'px';
    for (const s of S) s.leer.style.display = (s.el && ausgeblendet(s.el) && !s.block) || (!s.el && !s.block) ? 'block' : 'none';
  }
  function schalten() { F.classList.toggle('zu'); lage(); }
  KOPF.onclick = schalten;
  addEventListener('keydown', e => { if (e.code === 'KeyU' && !e.repeat && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) schalten(); });
  setInterval(() => { nachordnen(); zeichneReiter(); lage(); }, 400); addEventListener('resize', lage); lage();
  // Sprungpunkt gewählt: den Reiter seines Systems zeigen („Test: Wurfwaffen – …“ → Reiter mit „Wurfwaffen“)
  if (typeof window.sprung === 'function') { const s0 = window.sprung; window.sprung = function (i) { const r = s0.apply(this, arguments);
    try { const DD = typeof D !== 'undefined' ? D : null, n = (DD && DD.orte[i] && DD.orte[i].n) || ''; const m = n.match(/^Test: ([^–]+?) –/); if (m) { const k = m[1].replace(/\(.*\)/, '').trim().toLowerCase(); const t = S.find(s => s.titel.toLowerCase().includes(k)); if (t) waehle(t); } } catch (e) {}
    return r; }; }
  window.__ui = { zonen, fenster: F, reiter: () => S.map(s => s.titel), waehle: t => { const s = S.find(x => x.titel === t); if (s) waehle(s); return !!s; } };
})();
