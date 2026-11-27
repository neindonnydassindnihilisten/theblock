// THE BLOCK – Vorführung aller Gamedesign-Systeme (27.11.2026, Auftrag 2026-11-27-1113-vorfuehrung; Bauzettel docs/plan/bauzettel-vorfuehrung-gd.md).
// Nur in der Probe-Spieldatei (welt3.py mit GAMEDESIGN=1), läuft als letzte Probe. Keine eigene Spielregel und kein eigenes System in der Welt (kein melde_an):
// die Vorführung springt an die Sprungpunkte, stellt Sicht und Uhr und drückt die vorhandenen Knöpfe der Proben – was dort ein Platzhalter ist, bleibt es.
// Alles Sichtbare ist PLATZHALTER: ein Zettel unten in der Mitte mit sachlichem Text und Knöpfen.
(function () {
  'use strict';
  const k = window.__k3 && window.__k3(), gs = window.__gesamt && window.__gesamt();
  if (!k || !k.W || !gs || !gs.T) { window.__vorf = () => null; return; }
  const W = k.W, T = gs.T, RS = 30;                                     // RS: Runden je echte Sekunde (fundament.js SCHRITT = 1/30)
  const pf = dm => Math.round(dm * 100);
  const SPIEL = typeof sp !== 'undefined' ? sp : null;                  // Spielfigur des Motors (welt_motor.html)

  // ---------- Hilfen ----------
  const alleKnoepfe = () => [...document.querySelectorAll('button')].filter(b => !b.closest('#vfzettel'));
  const findeKnopf = t => { const L = alleKnoepfe(); return L.find(b => b.textContent.trim() === t) || L.find(b => b.textContent.trim().startsWith(t)) || null; };
  const ortIndex = n => D.orte.findIndex(o => o.n === n);
  const meldungen = () => { const r = {}; for (const n of ['geld', 'wirtschaft', 'lieferwagen', 'betriebe', 'npc', 'npc2', 'polizei', 'polizei2', 'oepnv', 'mitfahren', 'taxi', 'strassenbahn']) { const f = window['__' + n]; const o = typeof f === 'function' && f(); if (o && typeof o.meldung === 'function') r[n] = o.meldung(); } return r; };
  const setzeSpieler = (x, y, blick) => { if (SPIEL) { SPIEL.x = x; SPIEL.z = y; if (blick !== undefined) SPIEL.blick = blick; } W.spieler.x = x; W.spieler.y = y; };
  const hier = () => ({ x: W.spieler.x, y: W.spieler.y });
  const laeufer = (r) => { const s = hier(); return T.F ? T.F.leute.map(m => ({ m, q: T.F.lage(m) })).filter(o => Math.hypot(o.q.x - s.x, o.q.y - s.y) <= r) : []; };
  const nebenLaeufer = (auch) => { const s = hier(); let best = null, bd = 1e9; for (const m of (T.F ? T.F.leute : [])) { if (auch && auch.has(m.nr)) continue; const q = T.F.lage(m), d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; best = { m, q }; } }
    if (!best || bd > 60) return false; setzeSpieler(best.q.x + 1.2, best.q.y + 0.4); if (auch) auch.add(best.m.nr); return true; };
  // ein Punkt auf dem Gehweg rund r m entfernt (Motor: gehwegBei), sonst irgendein Punkt in r m
  const wegVon = (r) => { const s = hier(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r; if (typeof gehwegBei === 'function' && gehwegBei(x, y)) return { x, y }; } return { x: s.x + r, y: s.y }; };
  // Uhr nur vorwärts stellen (zweiter Prüfer 2.2: rückwärts stünde die Wirtschaft still, bis die alte Zeit wieder erreicht ist): ist die Stunde heute vorbei, der nächste Werktag
  const werktag = (h, m = 0) => { const U = W.uhr; let t = U.tag; if (t * 86400 + h * 3600 + m * 60 <= U.t) t++; while (((t % 7) + 7) % 7 >= 5) t++; U.t = t * 86400 + h * 3600 + m * 60; };
  const taste = code => { for (const typ of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(typ, { code, key: code.replace('Key', '').toLowerCase(), bubbles: true })); };
  // ans nächste Auto des Motors (einsteigen geht bis 3,4 m) und einsteigen wie mit Taste F
  const einsteigen = () => { if (imAutoJetzt() || typeof karren === 'undefined' || typeof einAus !== 'function') return imAutoJetzt(); const s = hier(); let b = null, bd = 30;
    for (const k_ of karren) { const d = Math.hypot(k_.x - s.x, k_.z - s.y); if (d < bd) { bd = d; b = k_; } } if (!b) return false; setzeSpieler(b.x + Math.sin(b.b) * 1.8, b.z - Math.cos(b.b) * 1.8); einAus(); return imAutoJetzt(); };
  // an die Tür des nächsten offenen Ladens (Überfall geht bis 8 m)
  const zumLaden = (r = 200) => { const s = hier(); let b = null, bd = r; for (const L of (T.Be ? T.Be.S.values() : [])) { if (!L.tuer || !L.handel || L.stand !== 'offen') continue; const d = Math.hypot(L.tuer[0] - s.x, L.tuer[1] - s.y); if (d < bd) { bd = d; b = L; } }
    if (!b) return false; setzeSpieler(b.tuer[0], b.tuer[1]); return true; };
  // dorthin, wo gerade die meisten Leute sind (Läufer bis 300 m, gezählt bis 20 m um jeden) – heute sind Läufer dünn verteilt (Befund Leute I)
  const zuLeuten = (r = 300) => { const s = hier(), L = T.F ? T.F.leute.map(m => T.F.lage(m)).filter(q => Math.hypot(q.x - s.x, q.y - s.y) <= r) : []; let b = null, bn = 0;
    for (const q of L) { const n = L.filter(o => Math.hypot(o.x - q.x, o.y - q.y) <= 20).length; if (n > bn) { bn = n; b = q; } } if (!b) return false; setzeSpieler(b.x + 1.5, b.y + 0.5); return bn; };
  // an die Tür des offenen Ladens, vor dem gerade die meisten Leute sind (bis 400 m)
  // derselbe Laden, den die Probe Wirtschaft „hier“ nennt (Tür oder Mitte bis 12 m, tools/karte3/wirtschaft_probe.js) – sonst träfe der Überfall einen Nachbarladen
  const naechsterLaden = (x, y) => { let b = null, bd = 12; for (const l of D.k3w.laeden) { const t = l.tuer || [l.x, l.y], d = Math.min(Math.hypot(t[0] - x, t[1] - y), Math.hypot(l.x - x, l.y - y)); if (d < bd) { bd = d; b = l.id; } } return b; };
  const zumLadenMitLeuten = (r = 400) => { const s = hier(), L = T.F ? T.F.leute.map(m => T.F.lage(m)) : []; let b = null, bn = 0; VB.geraubt = VB.geraubt || new Set();
    for (const x of (T.Be ? T.Be.S.values() : [])) { if (!x.tuer || !x.handel || x.stand !== 'offen' || Math.hypot(x.tuer[0] - s.x, x.tuer[1] - s.y) > r || VB.geraubt.has(x.id) || naechsterLaden(x.tuer[0], x.tuer[1]) !== x.id) continue; const n = L.filter(o => Math.hypot(o.x - x.tuer[0], o.y - x.tuer[1]) <= 25).length; if (!b || n > bn) { bn = n; b = x; } }
    if (!b) return false; VB.geraubt.add(b.id); setzeSpieler(b.tuer[0], b.tuer[1]); return bn; };
  const imAutoJetzt = () => typeof imAuto !== 'undefined' && !!imAuto;
  const geld = (dm, art = 's', topf = 'sp:bar') => { if (T.G) T.G.schoepfe(topf, pf(dm), art, 'entwickler'); };
  const haltHier = (S, m = 12) => S && S.halt_bei(W.spieler.x, W.spieler.y, m);
  const wagenAm = (M, S) => { const h = haltHier(S); return !!(h && M && M.bus_am(h)); };
  const zaehler = (o, n) => (o && o.z ? o.z[n] || 0 : 0);

  // ---------- Stationen ----------
  // Schritte: ['knopf', Text, {dyn}] · ['warte', echte s] (Spielzeit der Welt; dazu mindestens 0,7 s Uhrzeit, damit die Zettel der Proben – sie zeichnen nach der Uhr – „hier“ neu bestimmt haben) · ['bis', fn, höchstens s, was] · ['tu', fn, was] · ['versuche', Text, fn, höchstens s, alle s] · ['folge', fn, s]
  // Jede Station beginnt mit einem Sprung an ihren Ort (die Welt wird dort neu gefüllt); Fahndung, Fahrten und Gewahrsam der vorigen Station werden vorher beendet.
  // zweiter Versuch, wenn beim ersten Überfall niemand melden will (Zeugen rufen nur zu rund einem Fünftel die Polizei, Läufer sind dünn verteilt)
  const NOCHMAL_UEBERFALL = (bis, was) => [['tu', () => zumLadenMitLeuten(), 'an einen anderen Laden mit Leuten davor'], ['warte', 2], ['knopf', 'Überfall (7 s hierbleiben)'], ['warte', 9], ['tu', () => { if (!bis()) { const p = wegVon(45); setzeSpieler(p.x, p.y); } }, 'weggehen'], ['bis', bis, 40, was]];
  const ST = [
    { id: 'geld_anzeige', sys: 'Geld', titel: 'Portemonnaie, Anzeige, Konto', ort: 'Test: Geld – Geldautomat Schweinspart (eigene Bank)', sicht: 1, uhr: 10,
      schritte: [['warte', 2], ['knopf', '+500 DM schwarz'], ['warte', 3], ['knopf', '+500 DM sauber'], ['warte', 3], ['knopf', '+500 DM aufs Konto'], ['warte', 3],
        ['knopf', 'Kontostand', { dyn: true }], ['warte', 4], ['knopf', '100 DM abheben', { dyn: true }], ['warte', 3], ['tu', () => taste('KeyP'), 'Portemonnaie öffnen (Taste P)'], ['warte', 6], ['tu', () => taste('KeyP'), 'Portemonnaie schließen']],
      sieht: 'Geld kommt dazu: oben in der Mitte blendet der Betrag 3 s ein (Bargeld mit neuem Stand, Konto nur die Änderung). Am Automaten (Zettel unten) „Kontostand“ zeigt das Konto, dann werden 100 DM abgehoben. Zum Schluss öffnet sich das Portemonnaie (Taste P): Bargeld schwarz und sauber getrennt.',
      achten: 'Eine Daueranzeige gibt es nicht – der Stand ist nur im Portemonnaie und am Automaten zu sehen (Entscheidung 25.11.). Reicht dir das?',
      selbst: 'Taste P, am Automaten 50/100/500 DM abheben; am Schalter (Mo–Fr) sauberes Geld einzahlen.' },
    { id: 'geld_fremd', sys: 'Geld', titel: 'Automat einer fremden Bank', ort: 'Test: Geld – Geldautomat Deutsch & Blank (fremde Bank)', sicht: 1, uhr: 10,
      schritte: [['warte', 2], ['knopf', '+500 DM aufs Konto'], ['warte', 3], ['knopf', '100 DM abheben', { dyn: true }], ['warte', 3], ['knopf', 'Kontostand', { dyn: true }], ['warte', 5]],
      sieht: 'An einer fremden Bank kosten 100 DM vom Konto 104 DM (4 DM Gebühr bis 400 DM, darüber 1 %). Der Kontostand zeigt es.',
      achten: 'Lohnt sich der Weg zur eigenen Bank? Heute gibt es nur 4 Automaten in der Stadt (Frage im Bericht).',
      selbst: 'Mehr als 1 000 DM am Tag geht nicht (Tagesgrenze).' },
    { id: 'geld_versteck', sys: 'Geld', titel: 'Versteck und Verlust', ort: 'Test: Geld – Versteck', sicht: 1, uhr: 16,
      schritte: [['warte', 2], ['knopf', '+500 DM schwarz'], ['warte', 2], ['knopf', 'alles hinein', { dyn: true }], ['warte', 3], ['knopf', '+500 DM sauber'], ['warte', 2], ['knopf', 'Überfall auf mich'], ['warte', 4]],
      sieht: 'Das ganze Bargeld kommt ins Versteck (Zettel unten). Dann 500 DM neu in die Tasche und „Überfall auf mich“: das Bargeld ist weg, das Versteck bleibt voll. Beim Tod ist es genauso.',
      achten: 'Verstecke sind sicher – entdecken kann sie heute niemand (kommt später).',
      selbst: '„alles heraus“, „Tod (Bargeld weg)“.' },
    { id: 'wirtschaft', sys: 'Wirtschaft', titel: 'Laden mit Lager und Kasse', ort: 'Test: Wirtschaft – Kiosk', sicht: 0, uhr: 11,
      schritte: [['warte', 2], ['tu', () => { if (!VB_STADT.an) { findeKnopf('Stadt-Kennzahlen').click(); VB_STADT.an = true; } }, 'Stadt-Kennzahlen an'], ['warte', 6], ['knopf', 'Lager dieses Ladens leeren'], ['warte', 6], ['knopf', '1 Spieltag vorspulen'], ['warte', 6]],
      sieht: 'Zettel des Ladens: Waren mit Bestand und Preis, Kasse. Nach „Lager leeren“ fehlt die Ware, die Preise steigen bei Mangel; der Laden bestellt bei seinem Tagesabschluss, geliefert wird am Morgen danach (6–10 Uhr). Die Vorführung spult einen Spieltag vor. Die Stadt-Kennzahlen zeigen, wie viel Geld zwischen Leuten, Läden und auswärts fließt.',
      achten: 'Das alles läuft unsichtbar im Hintergrund (Antwort 25.11.: „So lassen“). Merkt man es im Spiel genug?',
      selbst: 'In einem anderen Laden den Zettel ansehen (Laden bis 8 m).' },
    { id: 'lieferung', sys: 'Lieferwagen', titel: 'Lieferung vor dem Laden', ort: 'Test: Lieferung – Lkw (getraenke)', sicht: 0, uhr: 7,
      schritte: [['warte', 2], ['knopf', 'Lieferung hierher (in 30 Spielminuten)'], ['bis', () => zaehler(T.Lw, 'erschienen') > V0.lw_e, 90, 'Lieferwagen erschienen'], ['bis', () => zaehler(T.Lw, 'angekommen') > V0.lw_a, 150, 'Lieferwagen angekommen'], ['warte', 8]],
      sieht: 'Ein Lkw erscheint außer Sicht (110–230 m), fährt im Verkehr her und parkt am Bordstein vor dem Laden (heller Kasten), steht dort und fährt danach als normales Auto weg.',
      achten: 'Nur in deiner Nähe wird aus einer Lieferung ein Wagen; fern bleibt sie eine Zahl. Zweite Reihe gibt es nicht (Frage im Bericht).',
      selbst: '„Test: Lieferung – Transporter (kiosk)“.' },
    { id: 'ueberfall', sys: 'Betriebe', titel: 'Überfall auf einen Kiosk', ort: 'Test: Betriebe – Kiosk', sicht: 1, uhr: 12,
      schritte: [['warte', 3], ['knopf', 'Überfall (7 s hierbleiben)'], ['warte', 9]],
      sieht: 'Der Zettel links zählt 7 s herunter – so lange musst du bleiben. Dann blendet die Beute als Bargeld ein (Portemonnaie P: schwarz). Beute ist das Geld am Tresen: der Tagesumsatz bis jetzt, höchstens 5 000 DM – je nach Laden und Uhrzeit ein paar hundert bis ein paar tausend DM.',
      achten: 'Danach ist der Laden 7 Tage vorsichtig (nur ein Viertel am Tresen). Überfälle schaden Läden heute kaum (Frage im Bericht).',
      selbst: 'Nach dem Überfall weggehen – die Polizei kommt (Stationen Polizei).' },
    { id: 'schutzgeld', sys: 'Betriebe', titel: 'Schutzgeld', ort: 'Test: Betriebe – Kiosk', sicht: 1, uhr: 12,
      schritte: [['warte', 2], ['knopf', 'Schutzgeld fordern'], ['warte', 3], ['knopf', '1 Spielwoche vorspulen'], ['warte', 3], ['knopf', 'Schutzgeld abholen'], ['warte', 4]],
      sieht: 'Schutzgeld fordern, eine Woche vorspulen, abholen: 250 DM je Woche (kleiner Laden), fällig montags, sammelt sich bis 4 Wochen.',
      achten: 'Ketten und Filialen zahlen nicht. Niemand meldet Schutzgeld der Polizei.',
      selbst: 'Mehrere Wochen nicht abholen.' },
    { id: 'betrieb', sys: 'Betriebe', titel: 'Eigener Betrieb und Waschen', ort: 'Test: Betriebe – Kneipe', sicht: 1, uhr: 18,
      schritte: [['warte', 2], ['tu', () => geld(300000, 's', 'sp:konto'), 'Entwickler: 300 000 DM sauber aufs Konto (es gibt noch keine Jobs)'], ['knopf', 'Betrieb kaufen'], ['warte', 3],
        ['knopf', '+500 DM schwarz'], ['knopf', '+500 DM schwarz'], ['knopf', '1 000 DM Schwarzgeld einlegen'], ['warte', 3], ['knopf', '1 Spielwoche vorspulen'], ['warte', 4], ['knopf', 'Einnahmen abholen'], ['warte', 4]],
      sieht: 'Die Kneipe kostet zwei Jahresgewinne, nur mit sauberem Geld. Dann 1 000 DM Schwarzgeld ins Wasch-Fach; nach einer Woche ist ein Teil sauber (je Tag höchstens die Hälfte des Vortagsumsatzes, 15 % Steuer gehen ab). „Einnahmen abholen“ bringt sauberes Geld.',
      achten: 'Ohne Jobs kommt man an das saubere Geld nur über den Entwickler-Knopf. Sind die Preise (Kneipe rund 270 000 DM) richtig?',
      selbst: 'Zettel links: Wasch-Fach und Einnahmen-Fach ansehen.' },
    { id: 'pleite', sys: 'Betriebe', titel: 'Kette: Überfall und Pleite', ort: 'Test: Betriebe – Supermarkt (Kette)', sicht: 0, uhr: 11,
      schritte: [['warte', 2], ['knopf', 'Überfall (7 s hierbleiben)'], ['warte', 9], ['knopf', 'Pleite erzwingen'], ['warte', 5]],
      sieht: 'Ein Überfall auf den Supermarkt bringt höchstens 5 000 DM. Kaufen und Schutzgeld gehen bei Ketten nicht. „Pleite erzwingen“: der Laden schließt, Schild „ZU VERMIETEN“; nach rund 14 Spieltagen kommt ein neuer Laden gleicher Art.',
      achten: 'Ohne Spieler gibt es heute 57 Pleiten auf 305 Läden im Jahr (36 Läden betroffen) – zu viel (Frage im Bericht).',
      selbst: '' },
    { id: 'streit', sys: 'Leute', titel: 'Streit: wie Leute reagieren', ort: 'Test: Leute – Markt (Streit, Gefahr)', sicht: 0, uhr: 14,
      schritte: [['warte', 4], ['tu', () => zuLeuten(), 'dorthin, wo gerade die meisten Leute sind'], ['bis', () => laeufer(25).length >= 3, 30, 'mindestens 3 Leute bis 25 m'], ['knopf', 'Streit hier (laut)'], ['warte', 8], ['tu', () => zuLeuten(), 'wieder zu den meisten Leuten'], ['knopf', 'Streit hier (laut)'], ['warte', 8]],
      sieht: 'Die Vorführung stellt dich dorthin, wo gerade die meisten Leute sind (sie sind heute dünn verteilt), und macht zwei Streits nacheinander. Kästchen über den Köpfen: gelb schaut oder gafft, orange mischt sich ein (geht hin und steht – Platzhalter), rot flieht, blau ruft die Polizei. Wer reagiert, hängt von Angst, Jähzorn und Gesetzestreue ab; nur wer es sieht oder hört (Wände dazwischen!), reagiert.',
      achten: 'Bei einem Streit mit mindestens 3 Zuschauern mischt sich in rund 9 von 10 Fällen einer ein (wie in echt). Sind es zu viele oder zu wenige?',
      selbst: 'Zettel rechts: Werte des nächsten Läufers.' },
    { id: 'gefahr', sys: 'Leute', titel: 'Gefahr und Panik', ort: 'Test: Leute – Markt (Streit, Gefahr)', sicht: 0, uhr: 14,
      schritte: [['warte', 4], ['tu', () => zuLeuten(), 'dorthin, wo gerade die meisten Leute sind'], ['bis', () => laeufer(25).length >= 3, 30, 'mindestens 3 Leute bis 25 m'], ['knopf', 'Gefahr hier (Platzhalter für Schuss/Explosion)'], ['warte', 10]],
      sieht: '„Gefahr“ (Platzhalter für Schuss oder Explosion): viele fliehen (gemessen rund 4 von 10), andere schauen; wer jemanden fliehen sieht, flieht mit (Panik steckt einmal an).',
      achten: 'Fliehen sie glaubhaft (in offene Läden, nie in Wohnhaustüren)?',
      selbst: '' },
    { id: 'ausweichen', sys: 'Leute', titel: 'Ausweichen vor deinem Auto', ort: 'Test: Leute – Auto auf Leute zu', sicht: 1, uhr: 14,
      schritte: [['warte', 2], ['tu', einsteigen, 'einsteigen (wie Taste F)'], ['warte', 3]],
      sieht: 'Du sitzt im Auto. Fahr selbst mit 20–50 km/h auf Leute auf dem Gehweg zu: wer dich sieht oder hört, springt zur Seite – bis 1 m neben die Gehweglinie (gemessen ein Sprung von 0,6 auf 2,1 m).',
      achten: 'Reicht der Schritt zur Seite, oder soll ein Hechtsprung her?',
      selbst: 'Fahren mit W/A/S/D, aussteigen mit F. Dann „Weiter“.' },
    { id: 'leute2', sys: 'Leute II', titel: 'Ansprechen, bedrohen, bestechen', ort: 'Test: Leute II – Markt (ansprechen, bedrohen, bestechen)', sicht: 1, uhr: 14,
      schritte: [['warte', 3], ['knopf', '+500 DM schwarz'], ['tu', () => zuLeuten(), 'dorthin, wo gerade die meisten Leute sind'], ['bis', () => laeufer(40).length >= 3, 40, 'mindestens 3 Leute bis 40 m'],
        ['tu', () => nebenLaeufer(GEN), 'neben den nächsten Läufer'], ['knopf', 'Ansprechen'], ['warte', 4],
        ['tu', () => nebenLaeufer(GEN), 'neben den nächsten Läufer'], ['knopf', 'Bedrohen'], ['warte', 4],
        ['tu', () => nebenLaeufer(GEN), 'neben den nächsten Läufer'], ['knopf', 'Bestechen 50 DM'], ['warte', 5]],
      sieht: 'Die Vorführung stellt dich neben drei Leute: ansprechen, bedrohen, 50 DM bestechen. Zettel rechts unten: Antwort (Platzhalter wie [freundlich]), wer er jetzt ist (er wird „Benannter“ mit Wohnung und Tagesplan), was er von dir hält („mag“) und das Gerücht im Viertel.',
      achten: 'Die Sätze legst du fest – heute stehen dort nur Platzhalter. Bedrohte schweigen 7, Bestochene 14 Spieltage.',
      selbst: '„Geld her (Raub)“ – bringt Schwarzgeld, macht dich bekannt.' },
    { id: 'benannte', sys: 'Leute II', titel: 'Benannte und Gerücht', ort: 'Test: Leute II – Benannte im Grün (15 Uhr)', sicht: 0, uhr: 14,
      schritte: [['warte', 2], ['knopf', 'Uhr auf 15:00 (Benannte draußen)'], ['warte', 25], ['knopf', '1 Spieltag vorspulen (Gerücht trägt sich weiter)'], ['warte', 4]],
      sieht: 'Um 15 Uhr sind Benannte im Grün (weiße Kästchen): sie haben einen Tagesplan (Arbeit, Kneipe, zu Hause) und gehen, wenn er es sagt. Hellblau: Leute, die plaudern. Nach einem Spieltag trägt sich ein Gerücht (falls es Vorfälle gab) in die Viertel, in denen Benannte wohnen und arbeiten.',
      achten: 'Benannte sieht man selten wieder (3 % der Einwohner) – reicht das?',
      selbst: '' },
    { id: 'melden', sys: 'Polizei', titel: 'Zeuge geht melden', ort: 'Test: Leute – Markt (Streit, Gefahr)', sicht: 0, uhr: 14,
      schritte: [['warte', 3], ['tu', () => zumLadenMitLeuten(), 'an den Laden, vor dem gerade die meisten Leute sind'], ['warte', 2], ['bis', () => laeufer(25).length >= 3, 30, 'mindestens 3 Leute bis 25 m'], ['knopf', 'Überfall (7 s hierbleiben)'], ['warte', 9], ['tu', () => { const p = wegVon(45); setzeSpieler(p.x, p.y); }, '45 m weggehen'], ['bis', () => zaehler(T.P, 'melder') > V0.p_melder, 40, 'ein Zeuge geht melden', true],
        ['falls_nicht', () => zaehler(T.P, 'melder') > V0.p_melder, NOCHMAL_UEBERFALL(() => zaehler(T.P, 'melder') > V0.p_melder, 'ein Zeuge geht melden'), 'kein Zeuge meldet – zweiter Versuch an einem anderen Laden'], ['warte', 15]],
      sieht: 'Überfall auf den Laden am Markt, vor dem gerade die meisten Leute sind, dann gehst du weg. Wer die Polizei rufen will, geht zu Fuß zur nächsten Telefonzelle (graue Säule) oder zur Wache (türkis: Melder unterwegs) und telefoniert 2 Spielminuten. Der Laden ruft nach 3 Spielminuten selbst an. Erst dann weiß die Polizei etwas (Zettel links unten).',
      achten: 'Die Polizei weiß nur, was gemeldet oder gesehen wird (Entscheidung 25.11.). Bis zur Streife vergeht rund eine echte Minute – zu lang, zu kurz?',
      selbst: 'Einem Melder folgen (nächste Station).' },
    { id: 'aufhalten', sys: 'Polizei', titel: 'Melder aufhalten und einschüchtern', ort: 'Test: Leute – Markt (Streit, Gefahr)', sicht: 0, uhr: 14,
      schritte: [['warte', 3], ['tu', () => zumLadenMitLeuten(), 'an den Laden, vor dem gerade die meisten Leute sind'], ['warte', 2], ['bis', () => laeufer(25).length >= 3, 30, 'mindestens 3 Leute bis 25 m'], ['knopf', 'Überfall (7 s hierbleiben)'], ['warte', 9], ['bis', () => !!melderGeht(), 40, 'ein Melder geht los', true], ['falls_nicht', () => !!melderGeht(), NOCHMAL_UEBERFALL(() => !!melderGeht(), 'ein Melder geht los'), 'kein Melder – zweiter Versuch an einem anderen Laden'],
        ['folge', () => { const q = melderGeht(); if (q) setzeSpieler(q.x + 0.8, q.y); }, 32], ['knopf', 'Bedrohen'], ['warte', 6]],
      sieht: 'Die Vorführung bleibt bei einem Melder (bis 3 m): er bleibt stehen, solange du bei ihm bist. Nach 15 Spielminuten am Stück (30 echte s) gibt er für heute auf. Danach wird er noch bedroht: je nach Typ gibt er nach (schweigt) oder stellt sich.',
      achten: 'Einschüchtern oder bestechen bricht jede Meldung sofort ab – aufhalten dauert.',
      selbst: 'Statt bedrohen: bestechen (Leute II).' },
    { id: 'streife', sys: 'Polizei', titel: 'Fahndung, Streife sucht', ort: 'Test: Polizei – Telefonzelle am Markt', sicht: 0, uhr: 14,
      schritte: [['warte', 3], ['knopf', 'Fahndung hier (Platzhalter: Raub gemeldet)'], ['tu', () => { const p = wegVon(90); setzeSpieler(p.x, p.y); }, '90 m weggehen'], ['bis', () => T.P.einheiten.some(u => u.zustand === 'anfahrt' || u.zustand === 'einsatz'), 30, 'Streife rückt aus'], ['warte', 6]],
      sieht: 'Eine Meldung macht eine Fahndung (Stufe 1). Eine Streife (blaue Marke auf der Fahrbahn; Blaulicht steht nur im Zettel – Platzhalter) rückt aus, fährt zum letzten bekannten Ort und sucht im wachsenden Umkreis. Sie erkennt dich bis 40 m (nachts 24 m) nur nach der Beschreibung (Kleidung oder Auto).',
      achten: 'Stufen: 1 eine Streife, 2 drei Streifen und zwei Sperren, 3 dazu SEK. Polizei fährt heute als Marke, nicht als Auto (Frage im Bericht).',
      selbst: '„Streife hierher“, dann weglaufen.' },
    { id: 'kleidung', sys: 'Polizei II', titel: 'Beschreibung ändern: Kleidung', ort: 'Test: Polizei II – Kleidungsladen', sicht: 1, uhr: 11,
      schritte: [['warte', 2], ['knopf', '+500 DM sauber'], ['knopf', 'Fahndung hier (Platzhalter: Raub gemeldet)'], ['warte', 3], ['knopf', 'Kleidung kaufen (139 DM, vor dem Laden)'], ['warte', 5]],
      sieht: 'Mit Fahndung neue Kleidung kaufen (139 DM): die Polizei sucht jetzt jemanden, den es nicht mehr gibt. Zettel links: Beschreibung und deine Kleidung.',
      achten: 'Sieht dich eine Streife beim Umziehen, kennt sie die neue Kleidung.',
      selbst: '' },
    { id: 'unterschlupf', sys: 'Polizei II', titel: 'Untertauchen im Unterschlupf', ort: 'Test: Polizei II – Unterschlupf (Markt)', sicht: 1, uhr: 11,
      schritte: [['warte', 2], ['knopf', 'Fahndung hier (Platzhalter: Raub gemeldet)'], ['warte', 2], ['knopf', 'Unterschlupf: rein'], ['bis', () => T.P.fahndung.ankunft !== null && T.P.fahndung.ankunft !== undefined, 90, 'Streife ist am letzten Ort angekommen und sucht'], ['warte', 2], ['knopf', '30 Spielminuten warten (vorspulen)'], ['warte', 2], ['knopf', '30 Spielminuten warten (vorspulen)'], ['warte', 3], ['knopf', 'Unterschlupf: raus'], ['warte', 3]],
      sieht: 'Rein in die Wohnung. Die Streife kommt und sucht am letzten Ort – dich findet sie nicht. Stufe 1 endet 20 Spielminuten nach ihrer Ankunft ohne Neues; die Vorführung spult zweimal 30 Spielminuten vor. Raus – nichts mehr los.',
      achten: 'Hat dich die Polizei hineingehen sehen, ist der Unterschlupf „verbrannt“: sie nimmt dich an der Tür fest.',
      selbst: '„Unterschlupf: umziehen“.' },
    { id: 'lackierer', sys: 'Polizei II', titel: 'Lackierer', ort: 'Test: Polizei II – Lackierer', sicht: 1, uhr: 11,
      schritte: [['warte', 2], ['tu', einsteigen, 'einsteigen (wie Taste F)'], ['warte', 2], ['tu', () => geld(2000), 'Entwickler: 2 000 DM bar'],
        ['knopf', 'Fahndung hier (Platzhalter: Raub gemeldet)'], ['warte', 2], ['knopf', 'Lackieren (1 800 DM, im Auto vor der Werkstatt)'], ['warte', 3], ['knopf', '30 Spielminuten warten (vorspulen)'], ['warte', 4]],
      sieht: 'Im Auto mit Fahndung zum Lackierer (1 800 DM, 30 Spielminuten): danach hat das Auto eine andere Farbe, die Beschreibung passt nicht mehr. Ehrlich gesagt: in diesen 30 Spielminuten läuft eine Fahndung der Stufe 1 ohnehin aus – der Lackierer lohnt bei Stufe 2 und 3.',
      achten: 'Das Kennzeichen bleibt gleich (Frage im Bericht).',
      selbst: 'Aussteigen mit F.' },
    { id: 'uniform', sys: 'Polizei II', titel: 'Uniform: der falsche Kollege fällt auf', ort: 'Test: Polizei II – Wache (Uniform, Gewahrsam)', sicht: 0, uhr: 11,
      schritte: [['warte', 2], ['knopf', 'Uniform nehmen (an der Wache, ohne Fahndung)'], ['warte', 3], ['knopf', 'Streife hierher (hält 30 m vor dir)'], ['warte', 3],
        ['folge', () => { const u = T.P.einheiten.find(x => x.zustand === 'halt'), q = u && T.P.lage(u); if (q) setzeSpieler(q.x + 5, q.y); }, 30, () => zaehler(T.Q, 'enttarnt') > V0.q_e, 'bei der Streife geblieben, bis es auffiel'],
        ['tu', () => { const p = wegVon(60); setzeSpieler(p.x, p.y); }, 'schnell 60 m weg (sonst folgt die Festnahme)'], ['warte', 3]],
      sieht: 'Uniform nehmen (nur an der Wache, nur ohne Fahndung). Eine Streife hält, die Vorführung stellt dich 5 m daneben: nach 20 echten Sekunden am Stück bis 10 m fällt der falsche Kollege auf (§ 132a StGB) – das ist eine Tat vor den Augen der Polizei, es gibt eine Fahndung. Die Vorführung bringt dich dann schnell weg; bliebest du stehen, würdest du festgenommen.',
      achten: 'Wird schon nach dir in Uniform gesucht, nützt sie nichts mehr. Hinweis: der Sprungpunkt-Text dieser Stelle („Fahndung hier“, dann erkennt sie dich nicht) stimmt nicht mit dem Kern überein – die Fahndung beschreibt dich dann in Uniform (Befund im Bericht).',
      selbst: 'Mit Uniform an einer Streife vorbeigehen, ohne stehen zu bleiben.' },
    { id: 'festnahme', sys: 'Polizei II', titel: 'Festnahme und Kaution', ort: 'Test: Polizei II – Festnahme (Streife kommt)', sicht: 0, uhr: 11,
      schritte: [['warte', 2], ['knopf', '+500 DM sauber'], ['knopf', '+500 DM sauber'], ['knopf', 'Waffe + Ware dazu (Platzhalter)'], ['knopf', 'Fahndung hier (Platzhalter: Raub gemeldet)'], ['knopf', 'Streife hierher (hält 30 m vor dir)'],
        ['bis', () => !!T.Q.gewahrsam, 45, 'Festnahme'], ['warte', 5], ['knopf', 'Kaution zahlen'], ['warte', 4]],
      sieht: 'Die Streife erkennt dich, fährt heran, die Beamten steigen aus und laufen her; wer 3 s bis 8 m bei ihnen steht, ist festgenommen. Waffen und Ware sind weg, Bargeld bleibt. An der Wache: Kaution (500 / 2 000 / 5 000 DM nach Stufe, nur bar) oder bis morgen sitzen.',
      achten: 'In GTA reicht eine Berührung – hier 3 Sekunden. Richtig?',
      selbst: 'Weglaufen statt stehen bleiben; „Bis morgen sitzen“.' },
    { id: 'bus', sys: 'Bus', titel: 'Bus herholen, einsteigen, mitfahren', ort: 'Test: Mitfahren – Halt am Markt (Linie 1)', sicht: 0, uhr: 10,
      schritte: [['warte', 2], ['knopf', '+500 DM sauber'], ['knopf', 'Fahrschein kaufen (3,20 DM, am Automaten)'], ['knopf', 'Nächster Bus hierher (in rund 1 echten Minute)'],
        ['bis', () => wagenAm(T.MB, T.O), 120, 'Bus steht am Halt'], ['tu', () => { VB.halt = (haltHier(T.O) || {}).i; }, 'Halt gemerkt'], ['knopf', 'Einsteigen mit Fahrschein (entwerten, sonst beim Fahrer 3,20 DM)'], ['warte', 3],
        ['bis', () => { const f = T.MB.fahrt; return !!(f && f.bus.halt !== null && f.bus.halt !== VB.halt && Math.abs((f.bus.a || {}).v || 0) < 0.3); }, 150, 'Bus am nächsten Halt'], ['knopf', 'Aussteigen (Bus steht am Halt)'], ['warte', 3]],
      sieht: 'Fahrschein am Automaten (3,20 DM), Bus herholen: er erscheint außer Sicht und fährt im Verkehr her (rund eine echte Minute), hält 8 s in der rechten Spur. Einsteigen, echt mitfahren bis zum nächsten Halt, aussteigen.',
      achten: 'Takt alle 2 echten Minuten (= stündlich auf der Spieluhr). Der Verkehr hinter dem haltenden Bus wartet – es gibt keine Haltebuchten.',
      selbst: 'Sicht wechseln (2), im Bus sitzen bleiben.' },
    { id: 'vorspulen', sys: 'Bus', titel: 'Schwarzfahren, Kontrolle, vorspulen', ort: 'Test: Mitfahren – Bahnhof (Linie 3, Endstation)', sicht: 0, uhr: 11,
      schritte: [['warte', 2], ['knopf', '+500 DM sauber'], ['knopf', 'Nächster Bus hierher (in rund 1 echten Minute)'], ['bis', () => wagenAm(T.MB, T.O), 120, 'Bus steht am Halt'],
        ['tu', () => { if (T.MB.R.p_kontrolle < 1) findeKnopf('Kontrolleure: immer / normal (4 %)').click(); }, 'Kontrolleure: immer'], ['knopf', 'Einsteigen ohne Fahrschein (schwarz)'], ['warte', 2],
        ['knopf', 'Vorspulen bis zur Endstation'], ['warte', 4], ['tu', () => { if (T.MB.R.p_kontrolle >= 1) findeKnopf('Kontrolleure: immer / normal (4 %)').click(); }, 'Kontrolleure: wieder normal (4 %)']],
      sieht: 'Ohne Schein einsteigen, Kontrolleure auf „immer“ gestellt, bis zur Endstation vorspulen: die Uhr springt, du stehst am Ziel – und hast 60 DM bezahlt. Normal kontrollieren sie bei 4 % der Abfahrten.',
      achten: 'Vorspulen geht nur ohne Fahndung. Lohnt sich Schwarzfahren (im Mittel rund das Doppelte des Scheins)?',
      selbst: '' },
    { id: 'taxi_stand', sys: 'Taxi', titel: 'Taxistand: einsteigen, Taxameter, vorspulen', ort: 'Test: Taxi – Stand am Bahnhof', sicht: 0, uhr: 12,
      schritte: [['warte', 3], ['knopf', '+500 DM sauber'], ['tu', () => { const t = T.TX.taxis.find(x => x.zustand === 'steht' && x.quelle === 'stand'), p = t && T.TX.pid.get(t.platz); if (p) setzeSpieler(p.x + 1, p.y); }, 'ans stehende Taxi'],
        ['knopf', 'Einsteigen (bis 5 m am stehenden Taxi)'], ['tu', () => { const s = [...document.querySelectorAll('select')].find(x => [...x.options].some(o => T.TX.ziele().some(z => z.id === o.value))); if (s) { const o = [...s.options].find(o => !/Stand/i.test(o.textContent)) || s.options[1]; if (o) s.value = o.value; } }, 'Ziel wählen'],
        ['knopf', 'Losfahren zum gewählten Ziel'], ['warte', 12], ['knopf', 'Vorspulen bis zum Ziel'], ['warte', 4]],
      sieht: 'Am Stand einsteigen, Ziel wählen (ein Viertel), losfahren: du fährst echt mit, das Taxameter zählt (Zettel rechts; 3,00 DM + 1,93 DM/km, nachts 2,10). Dann vorspulen bis zum Ziel und zahlen.',
      achten: 'Ist der Preis glaubhaft (rund 5 DM für 1 km)? Will man immer vorspulen, oder fährt man gern mit?',
      selbst: 'Unterwegs an einer Ampel aussteigen (man zahlt den Zähler).' },
    { id: 'taxi_ruf', sys: 'Taxi', titel: 'Taxi aus der Telefonzelle rufen', ort: 'Test: Taxi – Telefonzelle (Taxi rufen)', sicht: 0, uhr: 12,
      schritte: [['warte', 2], ['knopf', 'Taxi rufen (an der Telefonzelle, bis 3 m)'], ['bis', () => zaehler(T.TX, 'gekommen') > V0.tx_g, 200, 'Taxi gekommen'], ['warte', 4]],
      sieht: 'Anruf bei der Zentrale: ein Taxi kommt außer Sicht in den Verkehr und hält am nächsten freien Bordsteinplatz (rund eine echte Minute).',
      achten: 'An 33 von 162 Zellen gibt es keinen Platz bis 40 m – dort kommt keins (Frage im Bericht).',
      selbst: 'Einsteigen und fahren.' },
    { id: 'taxi_wink', sys: 'Taxi', titel: 'Taxi winken', ort: 'Test: Taxi – Straßenrand (winken)', sicht: 1, uhr: 12,
      schritte: [['warte', 3], ['versuche', 'Taxi winken (freies Taxi in Sicht, bis 120 m)', () => zaehler(T.TX, 'gewunken') > V0.tx_w, 240, 3], ['warte', 15]],
      sieht: 'Die Vorführung winkt alle 3 s, bis ein freies Taxi (helles Dachschild) in Sicht ist (das kann ein paar Minuten dauern – Taxis sind 8 % der Autos): es hält am nächsten freien Bordsteinplatz bis 40 m.',
      achten: 'Ab Fahndungsstufe 2 hält kein Taxi.',
      selbst: '' },
    { id: 'bahn', sys: 'Straßenbahn', titel: 'Straßenbahn: einsteigen, vorspulen', ort: 'Test: Straßenbahn – Nordtor (Endstelle Süd)', sicht: 0, uhr: 10,
      schritte: [['warte', 2], ['knopf', '+500 DM sauber'], ['knopf', 'Fahrschein kaufen (Bahn-Automat, 3,20 DM)'], ['knopf', 'Nächste Bahn hierher (Straßenbahn, in rund 1 echten Minute)'],
        ['bis', () => wagenAm(T.MT, T.S), 120, 'Bahn steht am Halt'], ['knopf', 'Bahn: einsteigen mit Fahrschein (sonst im Wagen 3,20 DM)'], ['warte', 3], ['knopf', 'Bahn: vorspulen bis zur Endstelle'], ['warte', 4]],
      sieht: 'Die Bahn (langer heller Kasten in der Straßenmitte) fährt auf dem Gleis der Karte, alle 30 Spielminuten. Einsteigen mit Schein (gilt auch im Bus), bis zur Endstelle vorspulen.',
      achten: 'Ist eine Bahn je echte Minute zu dicht?',
      selbst: 'Echt mitfahren bis zum Bahnhof.' },
    { id: 'gleiswechsel', sys: 'Straßenbahn', titel: 'Endstelle mit Gleiswechsel', ort: 'Test: Straßenbahn – Endstelle Nord (Gleiswechsel)', sicht: 0, uhr: 10,
      schritte: [['warte', 2], ['knopf', 'Nächste Bahn hierher (Straßenbahn, in rund 1 echten Minute)'], ['bis', () => zaehler(T.S, 'wechsel') > V0.s_w, 150, 'Bahn wechselt das Gleis'], ['warte', 25]],
      sieht: 'Die Bahn hält an der Ankunft, springt nach 8 s auf das Gegengleis (Platzhalter – die Karte hat keine Wendeschleife) und wendet 20 s.',
      achten: 'Reicht der Sprung als Platzhalter, oder soll die Karte eine Wendeschleife bekommen?',
      selbst: '' },
    { id: 'messwerte', sys: 'Gesamt', titel: 'Messwerte aller Systeme', ort: 'Test: Gesamt – Markt (alles zusammen, Messwerte)', sicht: 0, uhr: 14,
      schritte: [['warte', 2], ['tu', () => { if (!gs.an()) findeKnopf('Messwerte zeigen / verbergen').click(); }, 'Messwerte zeigen'], ['warte', 10]],
      sieht: 'Zettel links oben: Rechenzeit je Runde für alle Systeme zusammen, Ereignisse, Meldungen und Fahndungen, Warten am Halt, gerufene Taxis, Zusammenstöße, Geld der Stadt.',
      achten: 'Läuft es auf deinem Rechner flüssig? Die Rechenzeit steht im Zettel (hier ohne Grafikkarte 0,2–0,5 ms je Runde).',
      selbst: 'Warten, bis ein Bus kommt; einen Überfall machen und weggehen.' },
    { id: 'spurwechsel', sys: 'Gesamt', titel: 'Bus wechselt beim Einsetzen die Spur (Lauf 17)', ort: 'Test: Gesamt – Bus wechselt beim Einsetzen die Spur (behoben)', sicht: 0, uhr: 10,
      schritte: [['warte', 3]],
      sieht: 'Hier biegt der Bus nach einem Spurwechsel ab. Ein Bus kommt nur außer Sicht in den Verkehr (110–255 m von dir); stand ein Auto in der Zielspur, fuhr er früher unsichtbar weiter – jetzt wartet er.',
      achten: 'Rund 150 m weggehen, dem Stück den Rücken zukehren, 1–2 echte Minuten warten, zurückgehen: steht der Bus nie in einem Auto, taucht er nie vor deinen Augen auf?',
      selbst: 'Das ist die letzte Station.' }
  ];
  const V0 = {}, VB = {}, GEN = new Set(), VB_STADT = { an: false };          // VB_STADT: „Stadt-Kennzahlen“ ist ein Umschalter – nur einmal drücken
  // der Melder, dem die Vorführung folgt, bleibt derselbe Läufer – auch wenn er aufgegeben hat (dann steht er nicht mehr in der Liste der Polizei)
  const melderGeht = () => { if (VB.melder && T.F.leute.includes(VB.melder)) return T.N2.lage0(VB.melder); VB.melder = null; for (const x of T.P.melder.values()) if (x.zustand === 'geht' && x.m && T.N2) { VB.melder = x.m; return T.N2.lage0(x.m); } return null; };

  // ---------- Ablauf ----------
  const Z = { i: -1, k: 0, liste: [], an: false, fertig: false, fehler: [], log: [], leer: [], am_ort: false, warte: null, start: 0 };
  // vor jeder Station aufräumen – nur über die Knöpfe der Proben (zweiter Prüfer 2.3), was dabei geschieht, steht im Zettel („vorher: …“)
  const drueck = (t, r, was) => { const b = findeKnopf(t); if (b) { b.click(); r.push(was); } };
  function aufraeumen() {
    const r = [];
    try { if (T.P && T.P.fahndung && T.P.fahndung.stufe) drueck('Fahndung beenden', r, 'Fahndung beendet'); if (T.P && T.P.einheiten.some(u => u.zustand === 'halt')) drueck('Streifen wieder frei', r, 'Streifen wieder unterwegs'); } catch (e) { }
    try { if (T.Q && T.Q.gewahrsam) drueck('Bis morgen sitzen (vorspulen)', r, 'bis morgen gesessen'); if (T.Q && T.Q.drin && T.Q.drin.art === 'unterschlupf') drueck('Unterschlupf: raus', r, 'aus dem Unterschlupf'); } catch (e) { }
    try { if (T.MB && T.MB.fahrt) { if (T.MB.fahrt.bus.halt === null) drueck('Vorspulen bis zum nächsten Halt', r, 'Bus bis zum nächsten Halt vorgespult'); drueck('Aussteigen (Bus steht am Halt)', r, 'aus dem Bus'); } } catch (e) { }
    try { if (T.MT && T.MT.fahrt) { if (T.MT.fahrt.bus.halt === null) drueck('Bahn: vorspulen bis zum nächsten Halt', r, 'Bahn bis zum nächsten Halt vorgespult'); drueck('Bahn: aussteigen (steht am Halt)', r, 'aus der Bahn'); } } catch (e) { }
    try { if (T.TX && T.TX.fahrt) { if (T.TX.fahrt.zustand !== 'steht') drueck('Vorspulen bis zum Ziel', r, 'Taxi bis zum Ziel vorgespult und bezahlt'); else drueck('Aussteigen (Taxi steht oder fährt langsam)', r, 'aus dem Taxi'); } } catch (e) { }
    try { if (imAutoJetzt() && typeof einAus === 'function') { einAus(); r.push('aus dem Auto'); } } catch (e) { }
    try { if (T.MB && T.MB.R.p_kontrolle >= 1) drueck('Kontrolleure: immer / normal (4 %)', r, 'Kontrolleure wieder normal'); if (T.MT && T.MT.R.p_kontrolle >= 1) drueck('Bahn: Kontrolleure immer / normal (4 %)', r, 'Kontrolleure der Bahn wieder normal'); } catch (e) { }
    try { const n = [...T.P.melder.values()].filter(x => x.zustand !== 'abgebrochen').length; if (n) r.push(n + ' Melder noch unterwegs – ihre Meldung kann später eine Fahndung auslösen'); } catch (e) { }
    return r;
  }
  function zettel(st) {
    const zeigen = { Wirtschaft: ['wzettel'], Lieferwagen: ['lzettel', 'wzettel'], Betriebe: ['bzettel'], Leute: ['nzettel'], 'Leute II': ['n2zettel'], Polizei: ['pzettel', 'nzettel'], 'Polizei II': ['p2zettel', 'pzettel'], Bus: ['ozettel', 'mzettel'], Taxi: ['tzettel'], 'Straßenbahn': ['sbzettel'], Gesamt: ['ozettel'] }[st.sys] || [];
    for (const id of ['wzettel', 'lzettel', 'bzettel', 'nzettel', 'n2zettel', 'pzettel', 'p2zettel', 'ozettel', 'mzettel', 'tzettel', 'sbzettel']) { const e = document.getElementById(id); if (e) e.dataset.aus = zeigen.includes(id) ? '' : '1'; }
    const so = document.getElementById('soll'); if (so) so.style.display = 'none';
  }
  function starte(i) {
    const st = ST[i]; if (!st) return false;
    VB.melder = null; VB.geraubt = new Set(); const r = aufraeumen(); Object.assign(Z, { i, k: 0, liste: st.schritte.slice(), an: true, fertig: false, fehler: [], log: r.length ? ['vorher: ' + r.join(', ')] : [], leer: [], am_ort: !st.ort, warte: null, start: W.runde }); GEN.clear();
    if (st.ort) { const n = ortIndex(st.ort); if (n < 0) Z.fehler.push('Sprungpunkt fehlt: ' + st.ort); else { (window.__sprung || sprung)(n); Z.am_ort = true; } }
    if (st.uhr !== undefined) werktag(st.uhr);
    if (typeof sicht === 'function' && st.sicht !== undefined) sicht(st.sicht);
    Object.assign(V0, { lw_e: zaehler(T.Lw, 'erschienen'), lw_a: zaehler(T.Lw, 'angekommen'), p_melder: zaehler(T.P, 'melder'), p_laden: zaehler(T.P, 'laden'), tx_g: zaehler(T.TX, 'gekommen'), tx_w: zaehler(T.TX, 'gewunken'), q_e: zaehler(T.Q, 'enttarnt'), s_h: zaehler(T.S, 'am_halt') + zaehler(T.S, 'angekommen'), s_w: zaehler(T.S, 'wechsel') });
    zettel(st); zeichne(); return true;
  }
  function klick(t, dyn) {
    const b = findeKnopf(t); if (!b) return false;
    const vor = meldungen(); b.click(); const nach = meldungen();
    for (const n of Object.keys(nach)) if (nach[n] && nach[n] !== vor[n]) Z.log.push(nach[n]);
    if (!Object.keys(nach).some(n => nach[n] !== vor[n])) Z.log.push(t);
    return true;
  }
  function tick() {
    if (!Z.an || Z.fertig) return; const st = ST[Z.i]; if (!st) return;
    for (let schutz = 0; schutz < 50 && Z.k < Z.liste.length; schutz++) {
      const s = Z.liste[Z.k], art = s[0];
      if (art === 'warte') { if (!Z.warte) Z.warte = { bis: W.runde + s[1] * RS, echt: performance.now() + Math.min(s[1], 1) * 700 }; if (W.runde < Z.warte.bis || performance.now() < Z.warte.echt) return; Z.warte = null; }
      else if (art === 'knopf') { const dyn = s[2] && s[2].dyn;
        if (!klick(s[1], dyn)) { if (dyn) { if (!Z.warte) Z.warte = { bis: W.runde + 6 * RS }; if (W.runde < Z.warte.bis) return; Z.warte = null; }
          Z.fehler.push('Knopf fehlt: ' + s[1]); } else Z.warte = null; }
      else if (art === 'tu') { try { const r = s[1](); if (r === false) Z.leer.push(s[2] + ': nicht möglich'); else Z.log.push(s[2]); } catch (e) { Z.fehler.push(s[2] + ': ' + e.message); } }
      else if (art === 'bis') { if (!Z.warte) Z.warte = { bis: W.runde + s[2] * RS }; let ok = false; try { ok = s[1](); } catch (e) { Z.fehler.push(s[3] + ': ' + e.message); ok = true; }
        if (!ok && W.runde < Z.warte.bis) return; if (!ok) { if (!s[4]) Z.leer.push('nicht eingetreten: ' + s[3]); } else Z.log.push(s[3]); Z.warte = null; }
      else if (art === 'versuche') { if (!Z.warte) Z.warte = { bis: W.runde + s[3] * RS, naechst: 0 }; let ok = false; try { ok = s[2](); } catch (e) { ok = true; }
        if (!ok && W.runde >= Z.warte.naechst) { if (!klick(s[1])) { Z.fehler.push('Knopf fehlt: ' + s[1]); ok = true; } Z.warte.naechst = W.runde + s[4] * RS; try { ok = s[2](); } catch (e) { ok = true; } }
        if (!ok && W.runde < Z.warte.bis) return; if (!ok) Z.leer.push('nicht eingetreten: ' + s[1]); Z.warte = null; }
      else if (art === 'falls_nicht') { let ok = false; try { ok = s[1](); } catch (e) { } if (!ok) { Z.liste.splice(Z.k + 1, 0, ...s[2]); Z.log.push(s[3]); } }
      else if (art === 'folge') { if (!Z.warte) Z.warte = { bis: W.runde + s[2] * RS }; let fertig = false; try { fertig = s[3] ? !!s[3]() : false; } catch (e) { } if (!fertig) { try { s[1](); } catch (e) { } }
        if (!fertig && W.runde < Z.warte.bis) return; if (s[3] && !fertig) Z.leer.push('nicht eingetreten: ' + s[4]); else Z.log.push(s[4] || 'beim Melder geblieben'); Z.warte = null; }
      Z.k++;
    }
    if (Z.k >= Z.liste.length) Z.fertig = true;
  }
  // ---------- Zettel und Knöpfe ----------
  const zl = document.createElement('div'); zl.className = 'zettel'; zl.id = 'vfzettel'; zl.style.cssText = 'left:390px;bottom:12px;display:none;width:min(620px,calc(100vw - 406px));font-size:12px;z-index:6'; document.body.appendChild(zl);
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  function zeichne() {
    if (!Z.an) { zl.style.display = 'none'; return; }
    const st = ST[Z.i], n = Z.liste.length, s = Z.liste[Math.min(Z.k, n - 1)], was = Z.fertig ? 'fertig – „Weiter“' : (s[0] === 'knopf' || s[0] === 'versuche' ? '„' + s[1] + '“' : s[0] === 'warte' ? 'warten' : s[0] === 'bis' ? 'warten auf: ' + s[3] : s[0] === 'tu' ? s[2] : s[0] === 'falls_nicht' ? s[3] : 'beim Melder bleiben');
    const h = ['<b>Vorführung ' + (Z.i + 1) + ' / ' + ST.length + ' · ' + esc(st.sys) + ' – ' + esc(st.titel) + '</b> <small>(Platzhalter)</small>',
      '<small>Schritt ' + Math.min(Z.k + 1, n) + ' von ' + n + ': ' + esc(was) + ' · ' + W.uhr.text() + '</small>',
      '<b>Was du siehst:</b> ' + esc(st.sieht), '<b>Worauf achten:</b> ' + esc(st.achten) + (st.selbst ? '<br><b>Selbst probieren:</b> ' + esc(st.selbst) : '')];
    if (Z.log.length) h.push('<small><b>Ergebnis:</b> ' + Z.log.slice(-4).map(esc).join(' · ') + '</small>');
    if (Z.leer.length) h.push('<small><b>Gerade nicht zu sehen:</b> ' + Z.leer.map(esc).join(' · ') + ' – „Nochmal“</small>');
    if (Z.fehler.length) h.push('<small style="color:#b33"><b>Fehler:</b> ' + Z.fehler.map(esc).join(' · ') + '</small>');
    h.push('<button data-v="zurueck">◂ Zurück</button><button data-v="nochmal">Nochmal</button><button data-v="weiter">Weiter ▸</button><select data-v="liste">' + ST.map((x, j) => '<option value="' + j + '"' + (j === Z.i ? ' selected' : '') + '>' + (j + 1) + ' ' + esc(x.sys + ' – ' + x.titel) + '</option>').join('') + '</select><button data-v="ende">Beenden</button>');
    const html = h.join('<br>'); if (zl.dataset.h !== html) { zl.dataset.h = html; zl.innerHTML = html; } zl.style.display = 'block';
  }
  zl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; b.blur();
    if (v === 'weiter') { if (Z.i + 1 < ST.length) starte(Z.i + 1); } else if (v === 'zurueck') { if (Z.i > 0) starte(Z.i - 1); } else if (v === 'nochmal') starte(Z.i); else if (v === 'ende') { aufraeumen(); Z.an = false; } zeichne(); });
  zl.addEventListener('change', e => { if (e.target.dataset.v === 'liste') { starte(+e.target.value); e.target.blur(); zeichne(); } });
  const dk = document.getElementById('devknoepfe');
  if (dk) {
    const box = document.createElement('div'); box.style.cssText = 'margin-bottom:6px;border-bottom:1px solid #2b2620;padding-bottom:4px'; box.innerHTML = '<b style="display:block">Vorführung (alle neuen Systeme, ' + ST.length + ' Stationen)</b>';
    const e = document.createElement('button'); e.textContent = 'Vorführung starten'; e.style.cssText = 'font:inherit;cursor:pointer;padding:2px 6px;margin:2px'; e.onclick = () => { e.blur(); starte(0); zeichne(); }; box.appendChild(e);
    dk.insertBefore(box, dk.firstChild);
  }
  setInterval(() => { tick(); zeichne(); }, 150);
  // Verweise prüfen: jeder Sprungpunkt und jeder feste Knopf (dyn = erscheint erst am Ort) muss in der Seite sein
  function verweise() {
    const f = [];
    for (const st of ST) { if (st.ort && ortIndex(st.ort) < 0) f.push(st.id + ': Sprungpunkt ' + st.ort);
      for (const s of st.schritte) if ((s[0] === 'knopf' && !(s[2] && s[2].dyn)) || s[0] === 'versuche') { if (!findeKnopf(s[1])) f.push(st.id + ': Knopf ' + s[1]); } }
    return f;
  }
  window.__vorf = () => ({ stationen: ST, starte, tick, zeichne, verweise, aufraeumen,
    zustand: () => ({ i: Z.i, id: ST[Z.i] && ST[Z.i].id, schritt: Z.k, schritte: Z.liste.length, fertig: Z.fertig, fehler: Z.fehler.slice(), log: Z.log.slice(), leer: Z.leer.slice(), am_ort: Z.am_ort }) });
})();
