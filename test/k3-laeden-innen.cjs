// THE BLOCK – Strang H, H2a Prüfung zuerst (Lauf H 9, Auftrag 2026-12-09-1149-h2, Bauzettel docs/plan/bauzettel-haeuser-innen-mh.md Abschnitt H2).
// Prüft die Ladenräume des Erzeugers (src/k3/innen_gen.js + innen_laden.js) gegen das Soll aus dem echten Spiel (soll.json) und die Ladenarten aus
// art/karte3/wirtschaft.json (dieselbe Datei liest das Spiel als D.k3w, F58). Feste Tabelle unten (LH6: nie aus dem Prüfling).
// Aufruf: node test/k3-laeden-innen.cjs [--erzeuger <modul>] [--mut <name>] [--nr a,b] [--alle] [--gegenprobe]
//  HL0 Soll: Ladentüren der Karte, davon an einem Körper mit Raster (nur die können begehbar sein); Läden je Körper (Feld laeden)
//  HL1 jede Ladentür (Karte D.tueren und Raster-Achse L mit Laden) hat einen Eintrag laeden[] mit derselben id; seine Tür liegt höchstens 1,5 m vom
//      Kartenpunkt bzw. 0,1 m von der Achse; 0,9 m hinter der Tür (Richtung aus dem Umriss, nicht aus dem Prüfling) liegt ein Raum des EG mit art „laden“,
//      rolle „verkauf“ und laden = id (oder einer der Läden desselben Raums)
//  HL2 Vorlage je Ladenart nach der Tabelle VORLAGE (Art fehlt → theke)
//  HL3 Tresen: jede Vorlage außer halle hat genau einen Möbel-Eintrag art „tresen“ mit laden = id; Höhe 0,85–1,15 m, Tiefe 0,5–0,8 m, Länge ≥ 1,2 m
//      (schalter: ≥ 60 % der Breite des Verkaufsraums an der Stelle, in schmalen Räumen ≥ Breite − 1,3 m: Durchgang 0,9 m und Rand; Fassung 2, LH20); alle Ecken im Verkaufsraum (Raum-Umriss ±2 cm); deckung „halb“
//  HL4 Wege: Flutung (0,2 m, frei mit r 0,3 auf Bodenhöhe) ab 0,5 m hinter der Ladentür erreicht den Kundenplatz, den Verkäuferplatz (beide ≤ 0,25 m)
//      und jeden Raum des Ladens (verkauf und lager); Kunde und Verkäufer stehen auf verschiedenen Seiten des Tresens (Strecke schneidet ihn)
//  HL5 Möbel halten: Punkte im Tresen sind nicht frei; Strahl Kunde→Verkäufer auf 0,6 m über Boden gesperrt, auf Tresenhöhe + 0,35 m frei
//  HL6 Möbel versperren nichts: kein Möbel näher als 0,3 m an der Strecke 0,1–1,3 m hinter einer Außentür des EG (Richtung aus dem Umriss) und keins
//      näher als 0,5 m an einer Innentür des Ladens; Möbel überlappen sich nicht
//  HL7 Lager: Läden außer halle mit Verkaufsraum + Lager ≥ 40 m² haben ≥ 1 Raum rolle „lager“ (≥ 4 m², keine Außentür eines Ladens darin), erreichbar (HL4)
//  HL8 Schaufenster: jede Achse S ist eine Öffnung „fenster“ mit Breite ≥ Achse − 0,45 m, Unterkante ≤ gemalte Unterkante (Sockel so des Rasters) + 0,21 m
//      (Fassung 1 verlangte ≤ 0,75 m über dem Boden – das widerspricht dem gemalten Schaufenster mit Sockel bis 2,4 m, H0 „gleiche Stelle“; LH7)
//  HL9 fest: haus(nr) zweimal gleich (auch laeden, moebel)
//  Fassung 3 (Lauf H 11, 09.12.2026, Prüflücken aus dem zweiten Prüfer H2a, vor dem Bau geschrieben):
//  HL10 Möbel je Vorlage (Befund 16): nur erlaubte Arten (theke: tresen, regal; gast: tresen, tisch; schalter: tresen; bedienen: tresen, platz; halle: keine);
//       gast ab 30 m² Verkaufsraum ≥ 1 Tisch, bedienen ab 20 m² ≥ 1 Platz; Tische/Plätze ≥ 0,9 m vom Tresen, untereinander ≥ 0,6 m; Regal hinter dem Tresen
//       (auf der Seite des Verkäufers: Abstand Verkäufer–Regal < Kunde–Regal) und ≥ 0,8 m vom Tresen (Gang)
//  HL11 Verkäufergang (Befund 18): vom Verkäuferplatz aus ist ein Kreis r 0,3 frei (frei()), und zwischen Tresenrücken und der nächsten Sperre in Richtung
//       Verkäufer liegen ≥ 0,8 m (Strahl auf 1,0 m Höhe ab 5 cm hinter dem Tresen)
//  HL12 Lage des Tresens (Befund 19): der Weg (Flutung 0,2 m) von der Ladentür zum Kunden ist kürzer als der zum Verkäufer; Tresen ≥ 1,3 m von der Mitte der Ladentür
//  HL13 Treppen (Befund 12): kein Möbel auf einer Treppenfläche (haus(nr).treppen) oder einem Lauf des EG; Antritt eines Laufs im Laden erreichbar, kein Möbel ≤ 0,6 m davor
//  Fassung 4 (Lauf H 12, 09.12.2026, 17:5x, vor dem Bau; Anlass: voller Lauf Lauf 11, 106624 HI2 – Regal vor einem Fenster):
//  HL14 Möbel vor Fenstern: kein Möbel, das über die Brüstung reicht (y1 > Unterkante des Fensterbands aus dem Soll), liegt näher als 0,6 m hinter der Mitte einer
//       Fensterachse F/S des EG (±0,3 m = halbe Mindestbreite jeder Fensteröffnung aus HI2; Fassung 1 nahm Achsbreite − 0,2 m und maß Regale neben dem Loch, LH21, Lage und Richtung aus Soll und Umriss, nicht aus dem Prüfling) – sonst sperrt es den Blick hinein (HI2)
//  HL1 Zusatz (Fassung 4, WH64): mehrere Läden am selben Türpunkt der Karte (≤ 0,1 m) – genau einer mit Raum, die anderen mit ohneRaum = dessen id
//  Fassung 6 (Lauf H 15, 09.12.2026, 20:5x, vor dem Bau; Frage 12; Gegenproben zugladen → HL15, ohnelagerflut → HL7):
//  HL15 Kein fremder Zugang durch den Laden: keine Öffnung „durchgang“ (Zugang eines Körpers ohne eigene Tür, WH7) auf Höhe des EG mündet in einen Raum
//       art „laden“ (Punkt 0,4 m hinter der Mitte, Richtung aus dem Umriss) – sonst laufen Bewohner durch Verkaufsraum oder Lager (102292)
//  Fassung 5 (Lauf H 14, 09.12.2026, 20:0x): keine neue Regel; Gegenproben ohneflip (Schalter nie mit getauschten Seiten, WH68 → HL12) und ohnezone2
//       (Lager nie an einem ummauerten Treppenhaus, WH69 → HL7) über die Schalter-Läden bzw. Läden mit neuer Lagerwand
//  Fassung 7 (Lauf H 15, 09.12.2026, 21:1x, vor dem Bau; Frage 11; Gegenprobe ganzehalle → HL16):
//  HL16 Kleiner Laden in einer Halle (Körper art „halle“ im Soll; Ladenart mit Vorlage außer halle, dazu reifen – die drei Fälle der Frage 11): Verkauf + Lager
//       ≤ 250 m² (rund 150 m² Laden und ein Lager), der Rest des EG bleibt Halle (Räume ohne art „laden“, zusammen > 0), und jeder Raum des Rests ist von einer
//       Außentür des EG aus erreichbar (Flutung 0,3 m mit frei(), r 0,3; über das Tor des Ladens zählt)
//  Fassung 8 (Lauf H 15, 21:5x, zweiter Prüfer Befunde 1, 3, 5): HL15 Ausnahme nur für Körper ohne jeden anderen Weg (Funktion ausweg); HL16 zusätzlich – Laden zur Halle höchstens auf 2,25 m offen (Strahl über die gemeinsamen Kanten)
//  Fassung 9 (Lauf H 19, 10.12.2026, 01:5x; Frage 13 beantwortet 10.12., 01:4x, WH94): HL7 nimmt Läden aus, deren jeder Raum eine Außentür hat und die mindestens
//       einen Durchgang ohne anderen Weg (ausweg, wie HL15) haben; Liste der Ausnahmen in der Ausgabe; --ohne-ausnahme7 schaltet die Ausnahme ab (Gegenprobe)
//  Fassung 9b (Lauf H 19, nach dem zweiten Prüfer): Öffnung muss ≥ 0,6 m in den Raum führen; Durchgangsraum ohne Öffnung zählt, wenn er auf dem einzigen Weg
//       vom Durchgang zur Außentür liegt; feste Sollliste AUSNAHME7_SOLL; Gegenproben --hl7-probe (Mutationen ohne Erzeuger, im Test: siehe unten)
//  Zeit je Ladenkörper (erster Aufruf): Zusatz der Läden = Zeit mit Läden − Zeit desselben Körpers ohne Läden (--mut ohneladen, eigener Erzeuger): Mittel ≤ 25 ms,
//      höchstens 150 ms (Fassung 2: der Raum-Erzeuger allein braucht für große Körper bis 300 ms, WH16 – das misst k3-haeuser-innen.cjs)
//  Fassung 10 (Lauf H 29, 10.12.2026, 11:5x, vor dem Bau; Frage 10 beantwortet 10.12., 01:4x: „Läden ohne Lager bekommen hinten einen offenen Bereich, keine neuen Wände“):
//  HL17 Keine neue Wand für ein Lager: jede Wand des EG (y0 ≤ Boden + 0,3) liegt auch im Erzeuger ohne Lager-Schritt (Schalter keinewand2 – derselbe Erzeuger, nur der Schritt
//       „Lager anlegen“ fehlt; Herkunft der Bezugswände: Erzeuger mit keinewand2, nicht der Prüfling selbst); Probe je 0,25 m, gedeckt bei ≤ 0,03 m. Gegenprobe lagerwand (alte WH66) → rot.
//       Grenze: was ein anderer Schritt an Wänden zieht, sieht HL17 nicht (Halle-Lager WH72 bleibt mit Wand, Frage 11 ist ein anderer Fall).
//  HL18 Offenes Lager liegt hinten (Läden außer halle): ein Lagerraum, dessen gemeinsame Kante mit dem Verkauf auf ≥ 0,9 m ohne Wand und ohne Sturz ist (Punkte je 0,1 m auf dem Rand des Lagers, Verkaufsraum
//       ≤ 0,02 m daneben, keine Wand des EG ≤ 0,12 m – Wände aus haus().waende, Räume aus haus().raeume), hat seine Mitte weiter von der Ladentür als der Schwerpunkt der Verkaufsfläche (10b; Kundenplatz war zu tief, siehe unten).
//       Zählt, wie viele offene Lager es prüfte (LH52): 0 bei einem Lauf über alle Läden → rot. Gegenprobe lagervorn (nächster statt entferntester Raum) → rot.
// --gegenprobe: Mutationen des Erzeugers (moebelweg, tresenzu, keinlager, tresentuer, vorlagegleich, ohneladen) – jede muss ihre Regel rot machen.
const fs = require('fs'), path = require('path'), G = require('./lib/h0-geo.cjs');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..');
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/h-innen/soll.json'), 'utf8'));
const WI = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/karte3/wirtschaft.json'), 'utf8'));
S.ladenArt = {}; for (const l of WI.laeden) S.ladenArt[l.id] = l.art;
// feste Tabelle (Herkunft wahlen-h.md WH40–WH44)
const VORLAGE = {
  theke: ['kiosk', 'spaeti', 'eckladen', 'baeckerei', 'fleischer', 'apotheke', 'drogerie', 'blumen', 'getraenke', 'optiker', 'uhren', 'buchladen', 'mixtape', 'videothek', 'elektro',
    'klamotten', 'schuhe', 'troedel', 'pfandhaus', 'sexshop', 'supermarkt', 'schuhreparatur'],
  gast: ['kneipe', 'hafenkneipe', 'cafe', 'imbiss', 'currywurst'],
  schalter: ['bank', 'post', 'reisebuero', 'wettbuero', 'fahrschule', 'hotel', 'spielhalle'],
  bedienen: ['friseur', 'waschsalon', 'sonnenstudio', 'tattoo'],
  halle: ['werkstatt', 'lager', 'reifen', 'schlosserei', 'spedition', 'bootswerft', 'boxkeller'] };
const VA = {}; for (const v in VORLAGE) for (const a of VORLAGE[v]) VA[a] = v;
const R = { fensterTief: 0.6, fensterHalb: 0.3, tuerTol: 1.5, achsTol: 0.1, hinter: 0.9, tresH: [0.85, 1.15], tresT: [0.5, 0.8], tresL: 1.2, schalterAnteil: 0.6, raster: 0.2, r: 0.3, punktTol: 0.25,
  tuerWeg: [0.1, 1.3], tuerAbst: 0.3, innenTuer: 0.5, lagerAb: 40, lagerMin: 4, schauB: 0.45, schauY: 0.21, zeitMittel: 25, zeitMax: 150, polyTol: 0.02,
  erlaubt: { theke: ['tresen', 'regal'], gast: ['tresen', 'tisch'], schalter: ['tresen'], bedienen: ['tresen', 'platz'], halle: [] }, tischAb: { gast: 30, bedienen: 20 },
  halleLaden: 250, tischTresen: 0.9, tischTisch: 0.6, gang: 0.8, tuerTresen: 1.3, treppe: 0.6 };

// Körper je Ladentür der Karte (wie das Spiel: nächster Rand ≤ 0,6 m)
const kante = (h, x, z) => { let bi = 0, bm = 1e9; for (let i = 0; i < h.p.length; i++) { const e = G.abst(x, z, h.p[i], h.p[(i + 1) % h.p.length]); if (e < bm) { bm = e; bi = i; } } return { i: bi, e: bm }; };
const innenN = (h, i, c) => { const w = G.wand(h.p, i, c); return w.n; };
const ladenTueren = {};   // nr -> [{id, c, quelle}]
let ohneKoerper = 0;
for (const t of S.tueren) { let b = null, m = 0.6; for (const h of S.haeuser) { if (Math.abs(h.p[0][0] - t[0]) > 120 || Math.abs(h.p[0][1] - t[1]) > 120) continue; const e = G.randAbst(h.p, t[0], t[1]); if (e < m) { m = e; b = h; } }
  if (!b) { ohneKoerper++; continue; } (ladenTueren[b.nr] = ladenTueren[b.nr] || []).push({ id: t[2], c: [t[0], t[1]], quelle: 'karte' }); }
for (const h of S.haeuser) for (const W of h.waende) for (const a of W.achsen) if (a.r === 'L') { let bl = null, bd = a.b / 2 + 0.6; for (const l of h.laeden || []) { if (!l.tuer) continue; const d = Math.hypot(l.tuer[0] - a.c[0], l.tuer[1] - a.c[1]); if (d < bd) { bd = d; bl = l.id; } }
  if (bl) { const L = (ladenTueren[h.nr] = ladenTueren[h.nr] || []); if (!L.some(q => q.id === bl)) L.push({ id: bl, c: a.c, quelle: 'achse' }); } }
const HS = S.haeuser.filter(h => ladenTueren[h.nr]);
// HL14 (Fassung 4): auch Körper, die selbst keine Ladentür tragen, aber Läden oder eine Achse L haben (der Erzeuger richtet dort ein, z. B. 106624)
const HS14 = S.haeuser.filter(h => ladenTueren[h.nr] || (h.laeden || []).length || h.waende.some(W => W.achsen.some(a => a.r === 'L')));

const imPoly = (P, x, z, tol) => G.drin(P, x, z) || G.randAbst(P, x, z) <= tol;
const segPoly = (p, q, P) => { for (let i = 0; i < P.length; i++) if (G.schnitt(p, q, P[i], P[(i + 1) % P.length]) !== null) return true; return G.drin(P, p[0], p[1]) && G.drin(P, q[0], q[1]); };
const polyAbst = (P, x, z) => G.drin(P, x, z) ? 0 : G.randAbst(P, x, z);
const polyPolyAbst = (A, B) => { let m = 1e9; for (const q of A) m = Math.min(m, polyAbst(B, q[0], q[1])); for (const q of B) m = Math.min(m, polyAbst(A, q[0], q[1])); return m; };

// HL15 Ausnahme (Fassung 8, Lauf H 15, zweiter Prüfer Befund 1/3; WH70 „nur wenn er keine Wand für eine Hoftür hat, bleibt der Weg durch den Laden“, WH73):
// der Durchgang ist erlaubt, wenn die Körper hinter ihm (verbunden über Durchgänge, ohne den Laden) alle ohne Tür sind und keiner eine Wand für eine Hoftür hat
// (Wand ohne Raster, ≥ 2,5 m, nicht an einem Körper desselben Hauses – aus dem Soll, nicht aus dem Prüfling). Sonst Grund zurück.
const gesch = {}; for (const h of S.haeuser) (gesch[h.haus] = gesch[h.haus] || []).push(h);
let hl17n = 0, hl18n = 0, hl18neu = 0; const hl18alt = []; const ausnahmen15 = [], ausnahmen7 = [], AUSNAHME7_SOLL = ['102292:L409'];
// Gegenproben der Ausnahme (--hl7-probe, nur mit --nr 102292): ohnedurchgangsraum (einziger Weg zählt nie) / zweitertuer (gedachte Außentür im Raum am Durchgang: G0-2 liegt nicht mehr auf dem einzigen Weg) /
// mitweg (Durchgang hat einen anderen Weg) / ohnesoll (leere Sollliste) – jede muss HL7 rot machen

const hofMoeglich = h => { const rk = new Set(h.waende.map(W => W.i)); for (let i = 0; i < h.p.length; i++) { if (rk.has(i)) continue; const A = h.p[i], B = h.p[(i + 1) % h.p.length]; if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 2.5) continue;
  const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!gesch[h.haus].some(k => k.nr !== h.nr && G.randAbst(k.p, m[0], m[1]) <= 0.1)) return true; } return false; };
function ausweg(h, c, Gen) { const L = gesch[h.haus], k0 = L.find(k => k.nr !== h.nr && G.randAbst(k.p, c[0], c[1]) <= 0.1); if (!k0) return 'kein Körper dahinter';
  const H = {}; const hol = k => H[k.nr] || (H[k.nr] = (() => { try { return Gen.haus(k.nr); } catch (e) { return null; } })());
  const komp = [k0], seen = new Set([k0.nr]);
  for (let i = 0; i < komp.length; i++) { const k = komp[i], Hk = hol(k); if (!Hk) continue;
    if (Hk.oeffnungen.some(o => o.art === 'tuer' && Math.abs(o.y0 - k.z) < 0.3)) return 'Körper ' + k.nr + ' dahinter hat eine Tür';
    if (hofMoeglich(k)) return 'Körper ' + k.nr + ' dahinter könnte eine Hoftür haben';
    for (const o of Hk.oeffnungen) { if (o.art !== 'durchgang') continue; for (const q of L) if (q.nr !== h.nr && !seen.has(q.nr) && G.randAbst(q.p, o.c[0], o.c[1]) <= 0.1) { seen.add(q.nr); komp.push(q); } } }
  return null; }

function pruefe(Gen, Gen2, liste) {
  const GenOhne = ladeGen('ohneladen'), GenOhneLager = ladeGen('keinewand2');   // HL17: Bezug = Erzeuger ohne den Lager-Schritt (Herkunft: Erzeuger, Schalter keinewand2)
  const rot = {}, add = (k, nr, t) => { (rot[k] = rot[k] || []).push(nr + ': ' + t); };
  const zeiten = [];
  for (const h of liste) {
    let t0 = process.hrtime.bigint(); try { GenOhne.haus(h.nr); } catch (e) { /* nur Zeit */ } const tOhne = Number(process.hrtime.bigint() - t0) / 1e6; t0 = process.hrtime.bigint(); let H; try { H = Gen.haus(h.nr); } catch (e) { add('HL1', h.nr, 'Fehler ' + String(e).slice(0, 120)); continue; }
    zeiten.push(Number(process.hrtime.bigint() - t0) / 1e6 - tOhne); zeiten.nr = zeiten.nr || []; zeiten.nr.push(h.nr);
    if (!H) { add('HL1', h.nr, 'kein Haus'); continue; }
    const LD = H.laeden || [], MB = H.moebel || [], RG = H.raeume.filter(r => r.geschoss === 0);
    const raumBei = (x, z) => RG.find(r => G.drin(r.poly, x, z));
    // HL9
    try { const H2 = Gen2.haus(h.nr); if (JSON.stringify(H2.laeden || null) !== JSON.stringify(H.laeden || null) || JSON.stringify(H2.moebel || null) !== JSON.stringify(H.moebel || null)) add('HL9', h.nr, 'zweiter Aufruf anders'); } catch (e) { add('HL9', h.nr, String(e).slice(0, 80)); }
    // HL8
    for (const W of h.waende) for (const a of W.achsen) if (a.r === 'S') { const o = H.oeffnungen.find(o => o.art === 'fenster' && Math.hypot(o.c[0] - a.c[0], o.c[1] - a.c[1]) <= 0.05);
      if (!o) add('HL8', h.nr, 'Schaufenster ohne Öffnung ' + a.c); else if (o.b < a.b - R.schauB || o.y0 > h.z + a.so + R.schauY) add('HL8', h.nr, 'Schaufenster klein/hoch b ' + o.b + '/' + a.b + ' y0 ' + (o.y0 - h.z).toFixed(2) + ' Sockel ' + a.so); }
    // Möbel überlappen sich nicht
    for (let i = 0; i < MB.length; i++) for (let j = i + 1; j < MB.length; j++) if (polyPolyAbst(MB[i].poly, MB[j].poly) < 0.01 && MB[i].poly.some(q => G.drin(MB[j].poly, q[0], q[1]) || MB[j].poly.some(q2 => G.drin(MB[i].poly, q2[0], q2[1])))) add('HL6', h.nr, 'Möbel überlappen ' + MB[i].art + '/' + MB[j].art);
    // HL6 Außentüren (EG): Richtung aus dem Umriss
    for (const o of H.oeffnungen) { if (!(o.art === 'tuer' || o.art === 'durchgang') || Math.abs(o.y0 - h.z) > 0.3) continue; const k = kante(h, o.c[0], o.c[1]), n = innenN(h, k.i, o.c);
      for (let t = R.tuerWeg[0]; t <= R.tuerWeg[1] + 1e-9; t += 0.1) { const x = o.c[0] + n[0] * t, z = o.c[1] + n[1] * t; for (const m of MB) if (polyAbst(m.poly, x, z) < R.tuerAbst) { add('HL6', h.nr, m.art + ' vor Außentür ' + o.c + ' t ' + t.toFixed(1)); break; } } }
    // HL14 Möbel vor Fenstern (Soll: Achsen F/S des EG, Band so/ge; Richtung aus dem Umriss)
    for (const W of h.waende) for (const a of W.achsen) { if (a.r !== 'F' && a.r !== 'S') continue; const k = kante(h, a.c[0], a.c[1]), n = innenN(h, k.i, a.c), d = [-n[1], n[0]], yu = h.z + (a.so || 0), hb = R.fensterHalb;
      for (const m of MB) { if (m.y1 <= yu + 1e-6) continue; let trifft = false;
        for (let u = -hb; u <= hb + 1e-9 && !trifft; u += 0.05) for (let t = 0.02; t <= R.fensterTief + 1e-9; t += 0.05) { const x = a.c[0] + d[0] * u + n[0] * t, z = a.c[1] + d[1] * u + n[1] * t; if (G.drin(m.poly, x, z)) { trifft = true; break; } }
        if (trifft) add('HL14', h.nr, m.art + ' (' + m.laden + ', bis ' + (m.y1 - h.z).toFixed(2) + ' m) vor Fenster ' + a.r + ' ' + a.c.map(v => v.toFixed(1))); } }
    // HL15 (Fassung 6): kein Durchgang eines anderen Körpers mündet in einen Ladenraum
    for (const o of H.oeffnungen) { if (o.art !== 'durchgang' || Math.abs(o.y0 - h.z) > 0.3) continue; const k = kante(h, o.c[0], o.c[1]), n = innenN(h, k.i, o.c), q = [o.c[0] + n[0] * 0.4, o.c[1] + n[1] * 0.4], rr = raumBei(q[0], q[1]);
      if (rr && rr.art === 'laden') { const grund = ausweg(h, o.c, Gen); if (grund) add('HL15', h.nr, 'Durchgang ' + o.c.map(v => v.toFixed(1)) + ' in ' + rr.rolle + ' ' + (rr.laden || (rr.laeden || []).join('+')) + ' – ' + grund);
        else ausnahmen15.push(h.nr + ': ' + o.c.map(v => v.toFixed(1)) + ' (' + (rr.laden || '') + ')'); } }
    // HL17 (Fassung 10): Wände des EG gegen den Erzeuger ohne Lager-Schritt
    const wEG = W2 => (W2 || []).filter(w => w.y0 <= h.z + 0.3 && w.y1 > h.z + 0.3);
    let HB = null; try { HB = GenOhneLager.haus(h.nr); } catch (e) { HB = null; }
    const WG = wEG(H.waende);
    if (HB) { const WB = wEG(HB.waende); let neuL = 0, bsp = null;
      for (const w of WG) { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); if (l < 0.05) continue;
        for (let t = 0.125; t < l; t += 0.25) { const x = w.a[0] + (w.b[0] - w.a[0]) * t / l, z = w.a[1] + (w.b[1] - w.a[1]) * t / l;
          if (!WB.some(v => G.abst(x, z, v.a, v.b) <= 0.03)) { neuL += 0.25; bsp = bsp || [x, z]; } } }
      hl17n++; if (neuL > 0.3) add('HL17', h.nr, 'neue Wand im EG ' + neuL.toFixed(2) + ' m (z. B. bei ' + bsp.map(v => v.toFixed(1)) + ')'); }
    else add('HL17', h.nr, 'Bezug ohne Lager-Schritt fehlt');
    for (const lt of ladenTueren[h.nr] || []) {
      const id = lt.id, L = LD.find(l => l.id === id);
      if (!L) { add('HL1', h.nr, id + ' ohne Eintrag'); continue; }
      // WH64 (Lauf H 12, Frage 9 nach Vorschlag): mehrere Läden am selben Türpunkt der Karte (≤ 0,1 m, aus dem Soll) – genau einer hat den Raum,
      // die anderen tragen ohneRaum = id eines Ladens derselben Gruppe, der selbst einen Raum hat; nur dort erlaubt
      const gruppe = ladenTueren[h.nr].filter(q => Math.hypot(q.c[0] - lt.c[0], q.c[1] - lt.c[1]) <= R.achsTol);
      if (L.ohneRaum) { const E1 = LD.find(l2 => l2.id === L.ohneRaum); if (gruppe.length < 2 || !gruppe.some(q => q.id === L.ohneRaum) || !E1 || E1.ohneRaum) add('HL1', h.nr, id + ' ohne Raum ohne Grund (' + L.ohneRaum + ', Gruppe ' + gruppe.length + ')'); continue; }
      if (gruppe.length > 1 && gruppe.filter(q => { const l2 = LD.find(x => x.id === q.id); return l2 && !l2.ohneRaum; }).length > 1) add('HL1', h.nr, id + ' mehrere Läden mit Raum an einer Tür (WH64)');
      const tc = L.tuer && L.tuer.c; if (!tc || Math.hypot(tc[0] - lt.c[0], tc[1] - lt.c[1]) > (lt.quelle === 'achse' ? R.achsTol : R.tuerTol)) { add('HL1', h.nr, id + ' Tür weit vom Punkt'); continue; }
      const k = kante(h, tc[0], tc[1]), n = innenN(h, k.i, tc), hp = [tc[0] + n[0] * R.hinter, tc[1] + n[1] * R.hinter], rr = raumBei(hp[0], hp[1]);
      if (!rr || rr.art !== 'laden' || rr.rolle !== 'verkauf' || !(rr.laden === id || (rr.laeden || []).includes(id))) { add('HL1', h.nr, id + ' hinter der Tür ' + (rr ? rr.art + '/' + rr.rolle + '/' + rr.laden : 'kein Raum')); continue; }
      // HL2
      const art = S.ladenArt[id], soll = VA[art] || 'theke'; if (L.vorlage !== soll) add('HL2', h.nr, id + ' ' + art + ' Vorlage ' + L.vorlage + ' statt ' + soll);
      const gehoert = r => r.laden === id || (r.laeden || []).includes(id), verkauf = RG.filter(r => gehoert(r) && r.rolle === 'verkauf'), lager = RG.filter(r => gehoert(r) && r.rolle === 'lager');
      const inVerkauf = (x, z) => verkauf.some(r => imPoly(r.poly, x, z, R.polyTol));
      // HL3
      const TR = MB.filter(m => m.art === 'tresen' && m.laden === id);
      let tr = null;
      if (soll !== 'halle') { if (TR.length !== 1) add('HL3', h.nr, id + ' Tresen ' + TR.length); else { tr = TR[0]; const Q = tr.poly, hh = tr.y1 - tr.y0, s1 = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), s2 = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]), lang = Math.max(s1, s2), tief = Math.min(s1, s2);
        if (hh < R.tresH[0] || hh > R.tresH[1] || tief < R.tresT[0] - 0.005 || tief > R.tresT[1] + 0.005 || lang < R.tresL - 0.005) add('HL3', h.nr, id + ' Maße h ' + hh.toFixed(2) + ' t ' + tief.toFixed(2) + ' l ' + lang.toFixed(2));
        if (!Q.every(q => inVerkauf(q[0], q[1]))) add('HL3', h.nr, id + ' Tresen nicht im Verkaufsraum');
        if (tr.deckung !== 'halb') add('HL3', h.nr, id + ' Deckung ' + tr.deckung);
        if (Math.abs(tr.y0 - h.z) > 0.05) add('HL3', h.nr, id + ' Tresen schwebt');
        if (soll === 'schalter') { const ld = s1 >= s2 ? [(Q[1][0] - Q[0][0]) / s1, (Q[1][1] - Q[0][1]) / s1] : [(Q[2][0] - Q[1][0]) / s2, (Q[2][1] - Q[1][1]) / s2], m = Q.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
          let a = 0, b = 0; while (a < 30 && inVerkauf(m[0] - ld[0] * (a + 0.1), m[1] - ld[1] * (a + 0.1))) a += 0.1; while (b < 30 && inVerkauf(m[0] + ld[0] * (b + 0.1), m[1] + ld[1] * (b + 0.1))) b += 0.1;
          if (lang < Math.min(R.schalterAnteil * (a + b), a + b - 1.3) - 0.005) add('HL3', h.nr, id + ' Schalter ' + lang.toFixed(2) + ' von ' + (a + b).toFixed(2)); } } }
      // HL4 Flutung
      const y = h.z, frei = (x, z) => { try { return Gen.frei(h.nr, x, z, y, R.r); } catch (e) { return false; } };
      const st = [tc[0] + n[0] * 0.5, tc[1] + n[1] * 0.5], seen = new Map(), key = (i, j) => i * 100003 + j, Q0 = [];
      const gi = v => Math.round(v / R.raster);
      if (frei(st[0], st[1])) { seen.set(key(gi(st[0]), gi(st[1])), 1); Q0.push([gi(st[0]), gi(st[1])]); }
      const xs = h.p.map(q => q[0]), zs = h.p.map(q => q[1]), bx = [gi(Math.min(...xs)) - 1, gi(Math.max(...xs)) + 1, gi(Math.min(...zs)) - 1, gi(Math.max(...zs)) + 1];
      const dist = new Map(); if (Q0.length) dist.set(key(Q0[0][0], Q0[0][1]), 0);
      for (let qi = 0; qi < Q0.length; qi++) { const [i, j] = Q0[qi], d0 = dist.get(key(i, j)); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < bx[0] || a > bx[1] || b < bx[2] || b > bx[3]) continue; const k2 = key(a, b); if (seen.has(k2)) continue; seen.set(k2, 0);
        if (!frei(a * R.raster, b * R.raster)) continue; seen.set(k2, 1); dist.set(k2, d0 + 1); Q0.push([a, b]); } }
      const wegZu = (p, tol) => { let m = Infinity; for (let i = gi(p[0] - tol); i <= gi(p[0] + tol); i++) for (let j = gi(p[1] - tol); j <= gi(p[1] + tol); j++) { const d = dist.get(key(i, j)); if (d !== undefined && Math.hypot(i * R.raster - p[0], j * R.raster - p[1]) <= tol + 1e-9) m = Math.min(m, d); } return m; };
      const erreicht = (p, tol) => { for (let i = gi(p[0] - tol); i <= gi(p[0] + tol); i++) for (let j = gi(p[1] - tol); j <= gi(p[1] + tol); j++) if (seen.get(key(i, j)) === 1 && Math.hypot(i * R.raster - p[0], j * R.raster - p[1]) <= tol + 1e-9) return true; return false; };
      const raumErreicht = r => { for (const [k2, v] of seen) if (v === 1) { const i = Math.round(k2 / 100003), j = k2 - i * 100003; if (G.drin(r.poly, i * R.raster, j * R.raster)) return true; } return false; };
      if (!seen.size) add('HL4', h.nr, id + ' Start nicht frei');
      for (const r of verkauf.concat(lager)) if (!raumErreicht(r)) add('HL4', h.nr, id + ' Raum ' + r.id + ' (' + r.rolle + ') nicht erreicht');
      if (soll !== 'halle') { if (!L.kunde || !L.verkaeufer) add('HL4', h.nr, id + ' ohne Kunden-/Verkäuferplatz');
        else { if (!erreicht(L.kunde, R.punktTol)) add('HL4', h.nr, id + ' Kunde nicht erreicht'); if (!erreicht(L.verkaeufer, R.punktTol)) add('HL4', h.nr, id + ' Verkäufer nicht erreicht');
          if (tr && !segPoly(L.kunde, L.verkaeufer, tr.poly)) add('HL4', h.nr, id + ' Kunde und Verkäufer auf derselben Seite');
          // HL5
          if (tr) { const m = tr.poly.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); if (frei(m[0], m[1])) add('HL5', h.nr, id + ' Tresen nicht fest');
            const A = [L.kunde[0], y + 0.6, L.kunde[1]], B = [L.verkaeufer[0], y + 0.6, L.verkaeufer[1]]; if (Gen.strahl(h.nr, A, B)) add('HL5', h.nr, id + ' Strahl unten frei');
            const hy = tr.y1 + 0.35, A2 = [L.kunde[0], hy, L.kunde[1]], B2 = [L.verkaeufer[0], hy, L.verkaeufer[1]]; if (!Gen.strahl(h.nr, A2, B2)) add('HL5', h.nr, id + ' Strahl über dem Tresen gesperrt'); } } }
      // HL6 Innentüren des Ladens: Öffnungen in Wänden zwischen Laden-Räumen – Möbel ≥ 0,5 m vom Mittelpunkt jeder Lücke, die der Prüfling als tueren meldet
      for (const it of L.innentueren || []) for (const m of MB) if (polyAbst(m.poly, it[0], it[1]) < R.innenTuer) add('HL6', h.nr, id + ' ' + m.art + ' vor Innentür');
      // HL10 Möbel je Vorlage
      const ML = MB.filter(m => m.laden === id), flV = verkauf.reduce((s2, r) => s2 + Math.abs(G.flaeche(r.poly)), 0);
      for (const m of ML) if (!R.erlaubt[soll].includes(m.art)) add('HL10', h.nr, id + ' ' + soll + ' mit ' + m.art);
      if (!L.geteilt && R.tischAb[soll] !== undefined && flV >= R.tischAb[soll]) { const art2 = soll === 'gast' ? 'tisch' : 'platz'; if (!ML.some(m => m.art === art2)) add('HL10', h.nr, id + ' ' + soll + ' ohne ' + art2 + ' (' + flV.toFixed(0) + ' m²)'); }
      const TT = ML.filter(m => m.art === 'tisch' || m.art === 'platz');
      for (let i = 0; i < TT.length; i++) { if (tr && polyPolyAbst(TT[i].poly, tr.poly) < R.tischTresen - 0.005) add('HL10', h.nr, id + ' ' + TT[i].art + ' ' + polyPolyAbst(TT[i].poly, tr.poly).toFixed(2) + ' m vom Tresen');
        for (let j = i + 1; j < TT.length; j++) if (polyPolyAbst(TT[i].poly, TT[j].poly) < R.tischTisch - 0.005) add('HL10', h.nr, id + ' ' + TT[i].art + 'e zu dicht ' + polyPolyAbst(TT[i].poly, TT[j].poly).toFixed(2)); }
      for (const m of ML.filter(m => m.art === 'regal')) { if (!tr || !L.kunde || !L.verkaeufer) { add('HL10', h.nr, id + ' Regal ohne Tresen'); continue; }
        if (polyAbst(m.poly, L.verkaeufer[0], L.verkaeufer[1]) >= polyAbst(m.poly, L.kunde[0], L.kunde[1])) add('HL10', h.nr, id + ' Regal auf der Kundenseite');
        if (polyPolyAbst(m.poly, tr.poly) < R.gang - 0.005) add('HL10', h.nr, id + ' Regal ' + polyPolyAbst(m.poly, tr.poly).toFixed(2) + ' m hinter dem Tresen'); }
      // HL11 Verkäufergang
      if (tr && L.verkaeufer && L.kunde) { if (!frei(L.verkaeufer[0], L.verkaeufer[1])) add('HL11', h.nr, id + ' Verkäuferplatz nicht frei');
        const Q = tr.poly, s1 = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), s2 = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]);
        const lv = s1 >= s2 ? [(Q[1][0] - Q[0][0]) / s1, (Q[1][1] - Q[0][1]) / s1] : [(Q[2][0] - Q[1][0]) / s2, (Q[2][1] - Q[1][1]) / s2], nn = [-lv[1], lv[0]], m = Q.reduce((s3, q) => [s3[0] + q[0] / 4, s3[1] + q[1] / 4], [0, 0]);
        const sg = ((L.verkaeufer[0] - m[0]) * nn[0] + (L.verkaeufer[1] - m[1]) * nn[1]) >= 0 ? 1 : -1, tief = Math.min(s1, s2);
        const tl = (L.verkaeufer[0] - m[0]) * lv[0] + (L.verkaeufer[1] - m[1]) * lv[1], A0 = [m[0] + lv[0] * tl + nn[0] * sg * (tief / 2 + 0.05), m[1] + lv[1] * tl + nn[1] * sg * (tief / 2 + 0.05)], B0 = [A0[0] + nn[0] * sg * R.gang, A0[1] + nn[1] * sg * R.gang];
        if (!Gen.strahl(h.nr, [A0[0], y + 1.0, A0[1]], [B0[0], y + 1.0, B0[1]])) add('HL11', h.nr, id + ' Gang hinter dem Tresen < ' + R.gang + ' m'); }
      // HL12 Lage des Tresens
      if (tr && L.kunde && L.verkaeufer) { const wk = wegZu(L.kunde, R.punktTol), wv = wegZu(L.verkaeufer, R.punktTol); if (isFinite(wk) && isFinite(wv) && wk >= wv) add('HL12', h.nr, id + ' Verkäufer näher an der Tür als der Kunde (' + wv + '/' + wk + ')');
        if (polyAbst(tr.poly, tc[0], tc[1]) < R.tuerTresen - 0.005) add('HL12', h.nr, id + ' Tresen ' + polyAbst(tr.poly, tc[0], tc[1]).toFixed(2) + ' m von der Tür'); }
      // HL13 Treppen: kein Möbel auf einer Treppenfläche oder einem Lauf; der Antritt jedes untersten Laufs im Laden (0,5 m vor der unteren Kante) ist von der
      // Ladentür erreichbar und kein Möbel steht näher als 0,6 m daran (Fassung 2 vor dem Bau: die erste Fassung „0,6 m von jeder Treppenfläche“ maß
      // ungefährliche Schlitze neben dem Geländer – vor dem Ausgangswert nicht gegen die Daten gehalten, LH21)
      const TP = (H.treppen || []).map(t => t.poly).concat((H.laeufe || []).filter(l => l.y0 < h.z + 2.0).map(l => l.poly));
      for (const m of ML) for (const P2 of TP) if (m.poly.some(q => G.drin(P2, q[0], q[1])) || P2.some(q => G.drin(m.poly, q[0], q[1]))) { add('HL13', h.nr, id + ' ' + m.art + ' auf der Treppe'); break; }
      for (const l of (H.laeufe || []).filter(l => l.art === 'lauf' && l.y0 < h.z + 0.3)) { const Q = l.poly; let an = null, tief = Infinity;
        for (let i = 0; i < 4; i++) { const A = Q[i], B = Q[(i + 1) % 4], kl = Math.hypot(B[0] - A[0], B[1] - A[1]); if (kl > 1.6) continue; const mm = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], c = Q.reduce((s3, q) => [s3[0] + q[0] / 4, s3[1] + q[1] / 4], [0, 0]), dd = Math.hypot(c[0] - mm[0], c[1] - mm[1]), ein = [(c[0] - mm[0]) / dd, (c[1] - mm[1]) / dd];
          const yb = Gen.boden(h.nr, mm[0] + ein[0] * 0.1, mm[1] + ein[1] * 0.1, h.z + 4); if (yb !== null && yb < tief) { tief = yb; an = [mm[0] - ein[0] * 0.5, mm[1] - ein[1] * 0.5]; } }
        if (!an || !inVerkauf(an[0], an[1]) && !lager.some(r => G.drin(r.poly, an[0], an[1]))) continue;
        if (!erreicht(an, R.punktTol)) add('HL13', h.nr, id + ' Antritt der Treppe nicht erreicht ' + an.map(v => v.toFixed(1)));
        for (const m of ML) if (polyAbst(m.poly, an[0], an[1]) < R.treppe - 0.005) add('HL13', h.nr, id + ' ' + m.art + ' ' + polyAbst(m.poly, an[0], an[1]).toFixed(2) + ' m vor dem Antritt'); }
      // HL16 (Fassung 7): kleiner Laden in einer Halle
      if (h.art === 'halle' && (soll !== 'halle' || S.ladenArt[id] === 'reifen')) { const flL = verkauf.concat(lager).reduce((s4, r) => s4 + Math.abs(G.flaeche(r.poly)), 0), rest = RG.filter(r => r.art !== 'laden');
        if (flL > R.halleLaden) add('HL16', h.nr, id + ' ' + S.ladenArt[id] + ' in der Halle ' + flL.toFixed(0) + ' m²');
        if (!rest.length) add('HL16', h.nr, id + ' keine Halle neben dem Laden');
        else { const gs = 0.3, sn = new Set(), Lq = [], k2 = (i, j) => i + ',' + j;
          for (const o2 of H.oeffnungen) { if (!(o2.art === 'tuer' || o2.art === 'durchgang') || Math.abs(o2.y0 - h.z) > 0.3) continue; const kk = kante(h, o2.c[0], o2.c[1]), n2 = innenN(h, kk.i, o2.c), p2 = [Math.round((o2.c[0] + n2[0] * 0.5) / gs), Math.round((o2.c[1] + n2[1] * 0.5) / gs)];
            if (!sn.has(k2(p2[0], p2[1])) && frei(p2[0] * gs, p2[1] * gs)) { sn.add(k2(p2[0], p2[1])); Lq.push(p2); } }
          const offen = new Set(rest); while (Lq.length && offen.size) { const [i, j] = Lq.pop(); for (const r of offen) if (G.drin(r.poly, i * gs, j * gs)) { offen.delete(r); break; }
            for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a2 = i + di, b2 = j + dj, kk = k2(a2, b2); if (sn.has(kk)) continue; sn.add(kk); if (frei(a2 * gs, b2 * gs)) Lq.push([a2, b2]); } }
          if (offen.size) add('HL16', h.nr, id + ' ' + offen.size + ' Räume der Halle ohne Weg');
          // Fassung 8 (zweiter Prüfer Befund 5): Laden und Halle getrennt – entlang jeder Kante eines Ladenraums, hinter der ein Raum der Halle liegt, ist der Strahl auf 1,0 m
          // (0,2 m diesseits → 0,2 m jenseits, Schritt 0,25 m) höchstens auf 2,25 m offen (ein Tor 2,0 m) – mehr heißt: offen zur Halle
          let offenL = 0; const LR = verkauf.concat(lager);
          for (const A of LR) for (let i = 0; i < A.poly.length; i++) { const a = A.poly[i], b = A.poly[(i + 1) % A.poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) continue;
            const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let nn = [d[1], -d[0]]; const mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (G.drin(A.poly, mm[0] + nn[0] * 0.1, mm[1] + nn[1] * 0.1)) nn = [-nn[0], -nn[1]];
            for (let t = 0.125; t < l; t += 0.25) { const pt = [a[0] + d[0] * t, a[1] + d[1] * t], q = [pt[0] + nn[0] * 0.2, pt[1] + nn[1] * 0.2], p0 = [pt[0] - nn[0] * 0.2, pt[1] - nn[1] * 0.2];
              if (!rest.some(r => G.drin(r.poly, q[0], q[1]))) continue; if (Gen.strahl(h.nr, [p0[0], h.z + 1.0, p0[1]], [q[0], h.z + 1.0, q[1]])) offenL += 0.25; } }
          if (offenL > 2.25 + 1e-6) add('HL16', h.nr, id + ' Laden zur Halle offen auf ' + offenL.toFixed(2) + ' m'); } }
      // HL7
      if (soll !== 'halle') { const fl = verkauf.concat(lager).reduce((s, r) => s + Math.abs(G.flaeche(r.poly)), 0);
        if (fl >= R.lagerAb) { const ok = lager.filter(r => Math.abs(G.flaeche(r.poly)) >= R.lagerMin && !LD.some(l2 => l2.tuer && G.drin(r.poly, l2.tuer.c[0] + 0, l2.tuer.c[1] + 0)));
          if (!ok.length) { // Fassung 9 (Lauf H 19, 10.12.2026, 01:5x; Frage 13, Antwort des Projektinhabers 10.12., 01:4x, WH94): Ausnahme, wenn jeder Raum
            // des Ladens (Verkauf + Lager, EG) eine Außentür (tuer/durchgang des EG auf seinem Rand, ≤ 0,3 m) hat und mindestens eine davon ein Durchgang ohne
            // anderen Weg ist (ausweg = null, wie HL15) – sonst bliebe jeder Laden mit nur einem Raum und Ladentür ausgenommen
            // Fassung 9b (nach dem zweiten Prüfer, Befunde 1–5): eine Öffnung „führt in“ einen Raum, wenn sie ihn auf ≥ 0,6 m (2 r) ihrer Breite überlappt
            // (Punkt 0,3 m innen hinter der Öffnung im Raum, Schritt 0,05 m); Außentür = tuer des EG, Durchgang zählt nur ohne anderen Weg (ausweg = null);
            // ein Raum ohne solche Öffnung zählt, wenn er auf dem einzigen Weg liegt: ohne ihn (Raum gesperrt) kommt man vom Durchgang zu keiner Außentür (Flutung 0,25 m, frei())
            const P7 = arg('--hl7-probe', ''), RL = verkauf.concat(lager), ATu = H.oeffnungen.filter(o => (o.art === 'tuer' || o.art === 'durchgang') && Math.abs(o.y0 - h.z) < 0.3);
            if (P7 === 'zweitertuer') for (const o of ATu.slice()) if (o.art === 'durchgang') ATu.push(Object.assign({}, o, { art: 'tuer' }));
            const fuehrt = (r, o) => { const k = kante(h, o.c[0], o.c[1]), n = innenN(h, k.i, o.c), A = h.p[k.i], B = h.p[(k.i + 1) % h.p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], hb = (o.b || 0) / 2;
              let n0 = 0; for (let t = -hb + 0.025; t < hb; t += 0.05) if (G.drin(r.poly, o.c[0] + d[0] * t + n[0] * 0.3, o.c[1] + d[1] * t + n[1] * 0.3)) n0++; return n0 * 0.05 >= 0.6 - 1e-9; };
            const ohneWeg = ATu.filter(o => o.art === 'durchgang' && RL.some(r => fuehrt(r, o)) && (P7 === 'mitweg' ? 'probe' : ausweg(h, o.c, Gen)) === null);
            const aussen = ATu.filter(o => o.art === 'tuer');
            const einzigerWeg = r => { if (P7 === 'ohnedurchgangsraum') return false; if (!ohneWeg.length || !aussen.length) return false; const gs = 0.25, fr = (x, z) => { try { return !G.drin(r.poly, x, z) && Gen.frei(h.nr, x, z, h.z, 0.3); } catch (e) { return false; } };
              const innen = o => { const k = kante(h, o.c[0], o.c[1]), n = innenN(h, k.i, o.c), A = h.p[k.i], B = h.p[(k.i + 1) % h.p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], hb = (o.b || 0) / 2, L = [];
                for (let t = -hb + 0.125; t < hb; t += 0.25) L.push([o.c[0] + d[0] * t + n[0] * 0.5, o.c[1] + d[1] * t + n[1] * 0.5]); return L; }; // Punkte über die ganze Breite der Öffnung, 0,5 m innen
              const sn = new Set(), Q = [], kk = (i, j) => i + ',' + j; for (const o of ohneWeg) for (const p of innen(o)) { const i = Math.round(p[0] / gs), j = Math.round(p[1] / gs); if (fr(i * gs, j * gs) && !sn.has(kk(i, j))) { sn.add(kk(i, j)); Q.push([i, j]); } }
              const xs = h.p.map(q => q[0]), zs = h.p.map(q => q[1]), bx = [Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...zs) - 1, Math.max(...zs) + 1];
              while (Q.length) { const [i, j] = Q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a2 = i + di, b2 = j + dj, x = a2 * gs, z = b2 * gs; if (x < bx[0] || x > bx[1] || z < bx[2] || z > bx[3] || sn.has(kk(a2, b2))) continue; sn.add(kk(a2, b2)); if (fr(x, z)) Q.push([a2, b2]); } }
              const ziel = aussen.flatMap(innen); return !ziel.some(p => { for (let i = Math.round(p[0] / gs) - 1; i <= Math.round(p[0] / gs) + 1; i++) for (let j = Math.round(p[1] / gs) - 1; j <= Math.round(p[1] / gs) + 1; j++) if (sn.has(kk(i, j)) && fr(i * gs, j * gs)) return true; return false; }); };
            const jeder = RL.every(r => aussen.some(o => fuehrt(r, o)) || ohneWeg.some(o => fuehrt(r, o)) || einzigerWeg(r));
            if (process.env.HL7_DEBUG) for (const r of RL) console.log('HL7-DEBUG', h.nr, r.id, 'aussen', aussen.some(o => fuehrt(r, o)), 'durchgang', ohneWeg.some(o => fuehrt(r, o)), 'einziger', einzigerWeg(r));
            // feste Sollliste (zweiter Prüfer Befund 5): nur 102292/L409 nach Frage 13; jede weitere Ausnahme ist rot
            if (!process.argv.includes('--ohne-ausnahme7') && ohneWeg.length && jeder && !(P7 === 'ohnesoll' ? [] : AUSNAHME7_SOLL).includes(h.nr + ':' + id)) add('HL7', h.nr, id + ' wäre Ausnahme nach Frage 13, steht aber nicht in der Sollliste');
            else if (!process.argv.includes('--ohne-ausnahme7') && ohneWeg.length && jeder) ausnahmen7.push(h.nr + ': ' + id + ' (' + fl.toFixed(0) + ' m², ' + verkauf.concat(lager).length + ' Räume, ' + ohneWeg.length + ' Durchgang ohne anderen Weg)');
            else add('HL7', h.nr, id + ' ohne Lager (' + fl.toFixed(0) + ' m²)'); } } }
      // HL18 (Fassung 10): offenes Lager liegt hinten (Kanten aus haus().raeume, Wände aus haus().waende, Tür aus laeden[].tuer – gegen die Karte schon in HL1 geprüft)
      // Wand ODER Sturz zählt (Fassung 10 nach dem Ausgangswert: eine Tür ist unten offen, oben Sturz – 374 Lager hinter Türen galten sonst als offen)
      const WS = (H.waende || []).filter(w => w.y1 > h.z + 0.3 && w.y0 < h.z + 3.6);
      // Fassung 10c (nach dem Ausgangswert): nur Lager, die der Lager-Schritt macht (im Bezug ohne Lager-Schritt nicht rolle „lager“) – 11 alte offene Lager der Plattenbauten
      // (mehrere Läden an einer Tür, Frage 9) liegen schon vorher vorn; sie werden gezählt, nicht gewertet
      const altLager = new Set(HB ? HB.raeume.filter(r2 => r2.rolle === 'lager').map(r2 => r2.id) : []);
      if (soll !== 'halle') for (const r of lager) { let offenL = 0;
        for (let i = 0; i < r.poly.length; i++) { const a = r.poly[i], b = r.poly[(i + 1) % r.poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let t = 0.05; t < l; t += 0.1) { const x = a[0] + (b[0] - a[0]) * t / l, z = a[1] + (b[1] - a[1]) * t / l;
            if (!verkauf.some(v => G.randAbst(v.poly, x, z) <= 0.02)) continue; if (WS.some(w => G.abst(x, z, w.a, w.b) <= 0.12)) continue; offenL += 0.1; } }
        if (offenL < 0.9) { if (!altLager.has(r.id)) add('HL18', h.nr, id + ' Lager des Lager-Schritts ' + r.id + ' nicht offen (' + offenL.toFixed(1) + ' m)'); continue; } hl18n++;   // Fassung 10d (zweiter Prüfer Befund 4): Lager des Schritts muss offen sein
        const c = r.poly.reduce((s5, q) => [s5[0] + q[0] / r.poly.length, s5[1] + q[1] / r.poly.length], [0, 0]), dL = Math.hypot(c[0] - tc[0], c[1] - tc[1]);
        // „hinten“ (Fassung 10b nach dem Ausgangswert: der Kundenplatz steht oft tief im Laden vor dem Tresen, 132 alte offene Lager lagen „vor“ ihm): Mitte des Lagers weiter
        // von der Ladentür als der Schwerpunkt der Verkaufsfläche (Flächen aus haus().raeume, Tür aus laeden[].tuer)
        let fa = 0, cx = 0, cz = 0; for (const v of verkauf) { const fv = Math.abs(G.flaeche(v.poly)), cv = v.poly.reduce((s6, q) => [s6[0] + q[0] / v.poly.length, s6[1] + q[1] / v.poly.length], [0, 0]); fa += fv; cx += cv[0] * fv; cz += cv[1] * fv; }
        // Fassung 10d (zweiter Prüfer Befund 3: Schwerpunkt zu schwach, „nächster Raum“ bestand in 14 von 24): hinten = Mitte des Lagers ≥ 0,7 × weitester Punkt der Verkaufsfläche von der Tür
        let dMax = 0; for (const v of verkauf) for (const q of v.poly) dMax = Math.max(dMax, Math.hypot(q[0] - tc[0], q[1] - tc[1]));
        const dV = Math.max(fa ? Math.hypot(cx / fa - tc[0], cz / fa - tc[1]) : 0, 0.7 * dMax); if (altLager.has(r.id)) { if (dL <= dV) hl18alt.push(h.nr + ':' + id); continue; } hl18neu++; if (dL <= dV) add('HL18', h.nr, id + ' offenes Lager ' + r.id + ' vorn (Mitte ' + dL.toFixed(1) + ' m, Verkauf ' + dV.toFixed(1) + ' m von der Tür)'); }
    }
  }
  return { rot, zeiten };
}

const modul = arg('--erzeuger', path.join(ROOT, 'src/k3/innen_gen.js'));
const ladeGen = mut => { const m = require(path.resolve(modul)), K = m.InnenGen || (m.K3 && m.K3.InnenGen) || m; return K.erstelle(S, mut || ''); };
let liste = HS14; if (arg('--nr')) { const w = new Set(arg('--nr').split(',').map(Number)); liste = HS14.filter(h => w.has(h.nr)); }
const nLaeden = HS.reduce((s, h) => s + ladenTueren[h.nr].length, 0);
console.log('HL0 Ladentüren der Karte ' + S.tueren.length + ', ohne Körper mit Raster ' + ohneKoerper + '; Läden an Körpern mit Raster ' + nLaeden + ' in ' + HS.length + ' Körpern');
const regeln = ['HL1', 'HL2', 'HL3', 'HL4', 'HL5', 'HL6', 'HL7', 'HL8', 'HL9', 'HL10', 'HL11', 'HL12', 'HL13', 'HL14', 'HL15', 'HL16', 'HL17', 'HL18'];
if (process.argv.includes('--gegenprobe')) {
  const SOLLROT = { moebelweg: 'HL5', tresenzu: 'HL4', keinlager: 'HL7', tresentuer: 'HL6', vorlagegleich: 'HL2', ohneladen: 'HL1', ohnetische: 'HL10', regalgang: 'HL11', platztausch: 'HL12', treppennah: 'HL13', fenstervoll: 'HL14', tuerteilen: 'HL1', lagertuerzu: 'HL7', ohneflip: 'HL12', ohnezone2: 'HL7', zugladen: 'HL15', ohnelagerflut: 'HL7', ganzehalle: 'HL16', hallenoffen: 'HL16', lagerwand: 'HL17', lagervorn: 'HL18', regaltuer: 'HL4' };
  const stich = HS.filter((_, i) => i % 8 === 0); const basis = pruefe(ladeGen(''), ladeGen(''), stich); const roteBasis = new Set(Object.values(basis.rot).flat().map(s => s.split(':')[0]));
  const gruen = stich.filter(h => !roteBasis.has(String(h.nr))); console.log('Gegenproben auf ' + gruen.length + ' grünen Körpern (Stichprobe ' + stich.length + ')');
  // treppennah: Läden mit einer Treppe im Laden sind selten (Stichprobe trifft sie kaum) – diese Gegenprobe läuft über alle grünen Körper mit einem Lauf im EG
  const mitTreppe = (() => { const G0 = ladeGen(''); return HS.filter(h => { if (roteBasis.has(String(h.nr))) return false; try { const H = G0.haus(h.nr); return (H.laeufe || []).some(l => l.art === 'lauf' && l.y0 < h.z + 0.3) && (H.laeden || []).length; } catch (e) { return false; } }); })();
  const mitTreppeGruen = (() => { const b2 = pruefe(ladeGen(''), ladeGen(''), mitTreppe), rb = new Set(Object.values(b2.rot).flat().map(s => s.split(':')[0])); return mitTreppe.filter(h => !rb.has(String(h.nr))); })();
  console.log('treppennah auf ' + mitTreppeGruen.length + ' grünen Körpern mit Lauf im EG');
  // tuerteilen / lagertuerzu (Lauf H 12): die Stichprobe trifft die drei Plattenbauten bzw. Läden mit neuer Lagerwand kaum – eigene Listen (grün am heutigen Stand)
  const gruenVon = L => { const b2 = pruefe(ladeGen(''), ladeGen(''), L), rb = new Set(Object.values(b2.rot).flat().map(s => s.split(':')[0])); return L.filter(h => !rb.has(String(h.nr))); };
  const mitGruppe = gruenVon(HS.filter(h => ladenTueren[h.nr].some((q, i, L) => L.some((q2, j) => j !== i && Math.hypot(q.c[0] - q2.c[0], q.c[1] - q2.c[1]) <= R.achsTol))));
  const mitLagerWand = (() => { const G0 = ladeGen(''); return gruenVon(HS.filter(h => { try { return G0.haus(h.nr).raeume.some(r => r.lagerWand || r.lagerOffen); } catch (e) { return false; } })); })();
  console.log('tuerteilen auf ' + mitGruppe.length + ', lagertuerzu auf ' + mitLagerWand.length + ' grünen Körpern');
  // ohneflip / ohnezone2 (Lauf H 14, Fassung 5, vor dem Bau der Gegenproben): Schalter-Läden bzw. Läden mit neuer Lagerwand (grün am heutigen Stand)
  const mitSchalter = gruenVon(HS.filter(h => ladenTueren[h.nr].some(q => VA[S.ladenArt[q.id]] === 'schalter')));
  console.log('ohneflip auf ' + mitSchalter.length + ' grünen Körpern mit Schalter');
  // zugladen / ohnelagerflut (Lauf H 15, Fassung 6): Läden, in die vor WH70 ein Durchgang mündete (alt, Liste aus dem Ausgangswert hl-vorher-lauf15.txt), bzw. mit neuer Lagerwand
  const vorher15 = (() => { try { return new Set((fs.readFileSync(path.join(ROOT, 'art/karte3/h-innen/hl-vorher-lauf15.txt'), 'utf8').match(/^   (\d+): Durchgang/gm) || []).map(z => +z.trim().split(':')[0])); } catch (e) { return new Set(); } })();
  const mitZugang = gruenVon(HS14.filter(h => vorher15.has(h.nr))); console.log('zugladen auf ' + mitZugang.length + ' grünen Körpern (vor WH70 mit Durchgang in den Laden)');
  const mitHalle = gruenVon(HS.filter(h => h.art === 'halle' && ladenTueren[h.nr].some(q => VA[S.ladenArt[q.id]] !== 'halle' || S.ladenArt[q.id] === 'reifen'))); console.log('ganzehalle auf ' + mitHalle.length + ' grünen Hallen mit kleinem Laden');
  const listeFuer = { treppennah: mitTreppeGruen, tuerteilen: mitGruppe, lagertuerzu: mitLagerWand, ohneflip: mitSchalter, ohnezone2: mitLagerWand, zugladen: mitZugang, ohnelagerflut: mitLagerWand, ganzehalle: mitHalle, hallenoffen: mitHalle, lagerwand: mitLagerWand, lagervorn: mitLagerWand, regaltuer: mitLagerWand };
  let ok = 0; for (const [mut, r] of Object.entries(SOLLROT)) { const e = pruefe(ladeGen(mut), ladeGen(mut), listeFuer[mut] || gruen); const n = (e.rot[r] || []).length; console.log('GEGENPROBE ' + mut + ': ' + r + (n ? ' schlägt an (' + n + ')' : ' BLEIBT GRÜN') + ' – ' + ((e.rot[r] || [])[0] || '')); if (n) ok++; }
  console.log('Gegenproben ' + ok + ' von ' + Object.keys(SOLLROT).length + ' rot'); process.exit(ok === Object.keys(SOLLROT).length ? 0 : 1);
}
let Gen, Gen2; try { Gen = ladeGen(arg('--mut', '')); Gen2 = ladeGen(arg('--mut', '')); } catch (e) { console.log('ERZEUGER FEHLT: ' + e); process.exit(1); }
const e = pruefe(Gen, Gen2, liste); let alle = true;
// LH52: jede Teilprüfung zählt, wie oft sie lief
console.log('HL17 geprüfte Körper ' + hl17n + ', HL18 offene Lager ' + hl18n + ', davon vom Lager-Schritt (gewertet) ' + hl18neu + '; alte offene Lager vorn (nicht gewertet): ' + hl18alt.length + ' ' + hl18alt.join(' '));
if (!hl17n) (e.rot.HL17 = e.rot.HL17 || []).push('-: nie gelaufen');
if (!hl18neu && !arg('--nr')) (e.rot.HL18 = e.rot.HL18 || []).push('-: kein offenes Lager geprüft (Lauf über alle Läden)');
for (const k of regeln) { const L = e.rot[k] || []; if (L.length) alle = false; const koerper = new Set(L.map(s => s.split(':')[0])).size;
  console.log(k + (L.length ? ' ROT ' + L.length + ' Befunde an ' + koerper + ' Körpern' : ' grün')); for (const s of L.slice(0, process.argv.includes('--alle') ? 1e9 : 6)) console.log('   ' + s); }
const z = e.zeiten, mit = z.reduce((s, v) => s + v, 0) / (z.length || 1), mx = Math.max(0, ...z);
const zeitOk = mit <= R.zeitMittel && mx <= R.zeitMax; if (!zeitOk) alle = false;
console.log('Zeit der Läden je Körper (Zusatz): Mittel ' + mit.toFixed(1) + ' ms, höchstens ' + mx.toFixed(0) + ' ms ' + (zeitOk ? 'grün' : 'ROT') + ' (höchstens bei ' + ((z.nr || [])[z.indexOf(mx)] || '-') + '; die fünf größten ' + z.map((v, i) => [v, (z.nr || [])[i]]).sort((a, b) => b[0] - a[0]).slice(0, 5).map(q => q[1] + ' ' + q[0].toFixed(0)).join(', ') + ')');
console.log('HL15 Ausnahmen (Körper dahinter ohne jeden anderen Weg, Frage 13): ' + ausnahmen15.length + (ausnahmen15.length ? ' – ' + ausnahmen15.join(' | ') : ''));
console.log('HL7 Ausnahmen (jeder Raum Außentür, mit Durchgang ohne anderen Weg; Frage 13, 10.12.): ' + ausnahmen7.length + (ausnahmen7.length ? ' – ' + ausnahmen7.join(' | ') : '') + (process.argv.includes('--ohne-ausnahme7') ? ' (abgeschaltet: --ohne-ausnahme7)' : ''));
console.log(alle ? 'ALLES GRÜN' : 'NICHT GRÜN'); process.exit(alle ? 0 : 1);
