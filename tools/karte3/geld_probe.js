// THE BLOCK – Probe Geld im Motor (Gamedesign-Lauf 25.11.2026, Auftrag 2026-11-25-1135-gamedesign; Bauzettel docs/plan/bauzettel-geld-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1), nie in der Hauptspieldatei. Läuft nach dem Motor-Skript und liest window.__k3() (Welt, Spielerlage).
// Alles Sichtbare hier ist PLATZHALTER (Text in Zetteln): Aussehen von Portemonnaie, Scheinen, Automat und Anzeige legt der Projektinhaber fest (CLAUDE.md 10).
(function () {
  'use strict';
  const k = window.__k3 && window.__k3();
  if (!k || !k.W || !window.K3 || !window.K3.Geld3 || !D.k3g) { window.__geld = () => null; return; }
  const { Geld, dm, pf, probelauf, REGELN } = window.K3.Geld3, W = k.W;
  const g = new Geld({ orte: D.k3g }); W.melde_an('geld', 'folgen', g); g.verbinde(W);
  g.topf('npc:raeuber', 'npc', 'raeuber (Platzhalter)');
  const el = (css, html = '') => { const d = document.createElement('div'); d.className = 'zettel'; d.style.cssText = css; d.innerHTML = html; document.body.appendChild(d); return d; };
  const anz = el('left:50%;top:104px;transform:translateX(-50%);display:none;font-weight:bold;font-size:15px');
  const pm = el('left:12px;top:140px;display:none;max-width:300px');
  const ort = el('left:50%;bottom:130px;transform:translateX(-50%);display:none;max-width:340px');
  let auszugBis = 0, pmOffen = false, zuletzt = 0, bisAnz = 0, text = '', hinweis = '', hinweisBis = 0, hinweisOrt = '';
  addEventListener('keydown', e => { if (e.code === 'KeyP' && !e.repeat) { pmOffen = !pmOffen; zeichne(); } });
  // Entwickler-Knöpfe (Gruppe „Geld (Probe)“ oben im Entwickler-Menü)
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-top:6px;border-top:1px solid #2b2620;padding-top:4px';
    box.innerHTML = '<b style="display:block">Geld (Probe) · P Portemonnaie</b>';
    const knopf = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; b.onclick = () => { fn(); b.blur(); zeichne(); }; box.appendChild(b); };
    knopf('+500 DM schwarz', () => g.schoepfe('sp:bar', pf(500), 'w', 'entwickler'));
    knopf('+500 DM sauber', () => g.schoepfe('sp:bar', pf(500), 's', 'entwickler'));
    knopf('+500 DM aufs Konto', () => g.schoepfe('sp:konto', pf(500), 's', 'entwickler'));
    knopf('Überfall auf mich', () => g.verliere_bar('ueberfall', 'npc:raeuber'));
    knopf('Tod (Bargeld weg)', () => g.verliere_bar('tod'));
    knopf('Monatsabschluss jetzt', () => g.monatsabschluss());
    dk.appendChild(box);
  }
  const nah = (o, r) => Math.hypot(W.spieler.x - o.x, W.spieler.y - o.y) <= r;
  function zeichne() {
    const B = g.stand('sp:bar'), K = g.stand('sp:konto');
    pm.style.display = pmOffen ? 'block' : 'none';
    if (pmOffen) pm.innerHTML = '<b>Portemonnaie</b> <small>(Platzhalter · P schließt)</small><br>Bargeld: <b>' + dm(B.s + B.w) + '</b><br><small>davon schwarz ' + dm(B.w) + ' · sauber ' + dm(B.s) +
      '</small><br><small>ec-Karte ' + g.eigene_bank + ' – Kontostand am Automaten · ' + W.uhr.text() + ' Uhr, Tag ' + (W.uhr.tag + 1) + '</small>';
    // am Automaten oder Versteck: kleine Knöpfe (Platzhalter für die Bedienung)
    let html = '';
    for (const a of g.automaten.values()) if (nah(a, REGELN.nah)) {
      html = '<b>Geldautomat ' + a.bank + '</b> <small>(Platzhalter, unsichtbar)</small><br><small>' + (a.eigene ? 'eigene Bank, ohne Gebühr' : 'fremde Bank: ' + dm(pf(REGELN.gebuehr_fremd)) + ' Gebühr bis 400 DM, darüber 1 %') +
        (performance.now() < auszugBis ? ' · <b>Auszug: Konto ' + dm(K.s) + '</b>' + (g.rueckstand('sp:konto') ? ' (Rückstand ' + dm(g.rueckstand('sp:konto')) + ')' : '') : '') + ' · heute abgehoben ' + dm(g.abgehoben.tag === W.uhr.tag ? g.abgehoben.pf : 0) + ' von ' + dm(pf(REGELN.tag_grenze)) + '</small><br>' +
        '<button data-a="auszug" data-id="' + a.id + '">Kontostand</button>' + [50, 100, 500].map(b => '<button data-a="ab" data-id="' + a.id + '" data-b="' + b + '">' + b + ' DM abheben</button>').join('') +
        (a.schalter ? '<br><small>Schalter ' + (g.schalter_offen() ? 'offen' : 'zu (Mo–Fr 8:30–12:30 und 14–16, Do bis 18)') + ' – nur sauberes Bargeld</small><br><button data-a="ein" data-id="' + a.id + '" data-b="alle">Sauberes Bargeld einzahlen</button>' : '');
    }
    for (const v of g.verstecke.values()) if (nah(v, REGELN.nah)) {
      const T = g.stand('sp:versteck:' + v.id);
      html = '<b>' + v.name + '</b><br><small>darin ' + dm(T.s + T.w) + ' (schwarz ' + dm(T.w) + ')</small><br><button data-a="vin" data-id="' + v.id + '">alles hinein</button><button data-a="vaus" data-id="' + v.id + '">alles heraus</button>';
    }
    const hier = html.split('</b>')[0]; if (html && hinweis && performance.now() < hinweisBis && hinweisOrt === hier) html += '<br><small>' + hinweis + '</small>';
    if (ort.dataset.html !== html) { ort.dataset.html = html; ort.innerHTML = html; ort.style.display = html ? 'block' : 'none'; }
    // Betrag blendet kurz ein, wenn sich Bargeld oder Konto ändert (Entscheidung 25.11.: „nur bei Änderung“ + Portemonnaie)
    // Bargeld: Änderung und neuer Stand; Konto nur die Änderung (Stand erst beim Nachsehen am Automaten)
    const neu = g.meldungen.filter(m => m.nr > zuletzt);
    if (neu.length) { zuletzt = neu[neu.length - 1].nr; text = neu.slice(-2).map(m => m.topf === 'sp:konto' ? 'Konto ' + (m.delta > 0 ? '+' : '') + dm(m.delta) : (m.delta > 0 ? '+' : '') + dm(m.delta) + ' → ' + dm(m.s + m.w)).join(' · '); bisAnz = performance.now() + REGELN.meldung_s * 1000; }
    const an = performance.now() < bisAnz; anz.style.display = an ? 'block' : 'none'; if (an) anz.textContent = text;
    window.__geldAnzeige = an ? text : '';
  }
  ort.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id; let r;
    if (b.dataset.a === 'auszug') { auszugBis = performance.now() + 8000; ort.dataset.html = ''; b.blur(); zeichne(); return; }   // Kontostand nur beim Nachsehen (zweiter Prüfer 25.11.)
    if (b.dataset.a === 'ab') r = g.abheben(id, pf(+b.dataset.b));
    else if (b.dataset.a === 'ein') r = g.einzahlen(id, g.stand('sp:bar').s);
    else if (b.dataset.a === 'vin') r = { ok: g.ins_versteck(id) };
    else if (b.dataset.a === 'vaus') r = { ok: g.aus_versteck(id) };
    const GR = { zu_weit: 'zu weit weg', stueckelung: 'nur 10-DM-Schritte', tagesgrenze: 'Tagesgrenze erreicht', ungedeckt: 'Konto reicht nicht', kein_schalter: 'kein Schalter hier', geschlossen: 'Schalter geschlossen', kein_sauberes: 'kein sauberes Bargeld', betrag: 'kein Betrag' };
    hinweis = r && r.ok ? 'erledigt' : 'Geht nicht' + (r && r.grund ? ': ' + (GR[r.grund] || r.grund) : ''); hinweisBis = performance.now() + 3000; hinweisOrt = (ort.dataset.html || '').split('</b>')[0]; b.blur(); zeichne();
  });
  setInterval(zeichne, 150);
  window.__geldZeichne = zeichne;                                  // für den Ladetest: Zettel sofort neu (sonst alle 150 ms)
  window.__geld = () => ({ g, W, probe: () => probelauf(window.K3, D.k3g, 7) });
})();
