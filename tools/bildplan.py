# THE BLOCK – Bildplan: Liste aller nötigen Zeichnungen und Bewegungen (12.11.2026, 5:16).
# Aufruf: python3 tools/bildplan.py [art/karte2]   →  daten/bildplan.json und docs/plan/bildplan.md
# Zählt aus der Karte (block.json) und den Katalogen (daten/fahrzeuge.json), was es gibt, und rechnet daraus die Bilder.
# Jede Zeile trägt, woher die Zahl kommt:  gezählt = aus Karte oder Katalog · Regel = aus einem Doc (Architektur, Stil, Bauauftrag) ·
# Vorschlag = von Claude, noch nicht abgenommen · fehlt = Liste gibt es noch nicht.
# Es wird nichts generiert. Vor jedem Generieren wird gefragt.
import sys, json, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
ORD = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2'; B = json.load(open(ORD + '/block.json')); G = B['gebaeude']; FZ = json.load(open('daten/fahrzeuge.json'))['fahrzeuge']
Z = []        # Zeilen: Gruppe, Was, Stück, Bilder je Stück, Bilder, Bewegungen (Text), Bewegungsbilder, Herkunft, Bemerkung
def zeile(gruppe, was, stueck, je, bew='', bewbilder=0, herkunft='gezählt', bem=''): Z.append(dict(gruppe=gruppe, was=was, stueck=stueck, je=je, bilder=stueck * je, bewegung=bew, bewegungsbilder=bewbilder, herkunft=herkunft, bemerkung=bem))

# ---------------- 1. Gebäude: Bausätze (Architektur 3) – Teile in festen Maßen, je Teil 2 Strich-Stufen, Tag und Nacht deckungsgleich
BAUSATZ = dict(altbau='Gründerzeit', mitte='Gründerzeit', kern='Alter Kern', einfach='Nachkriegsbau', platte='Platte', hinterhaus='Hinterhof', schuppen='Hinterhof', bude='Bude und Kiosk', imbiss='Bude und Kiosk',
               halle='Halle und Gewerbe', besetzt='Besetzt (Gründerzeit, Stufe 4)')
bs = collections.Counter(); felder = collections.Counter()
for g in G:
    if g['art'] in BAUSATZ: bs[BAUSATZ[g['art']]] += 1; felder[BAUSATZ[g['art']]] += max(1, round(g['front_m'] / 3)) * max(1, g['stock'])
TEILE = dict(erdgeschoss=7, obergeschoss=7, abschluesse=5, dach=2, hofseite=2)          # Architektur 3: Haustür, Fenster, Schaufenster, Tor, Durchfahrt, blind, Kellerabgang · 4 Fenster, Balkon, Erker, blind · Dachkante, Giebel, Sockel, Ecke, Brandwand
nt = sum(TEILE.values())
for n, c in bs.most_common():
    klein = n in ('Bude und Kiosk', 'Hinterhof', 'Halle und Gewerbe'); t_ = 10 if klein else nt
    if n.startswith('Besetzt'): zeile('Gebäude: Bausätze', n, 1, 12, 'Transparent und Wäsche wehen', 3, 'Vorschlag', '%d Häuser; Überlagerungen (Bretter, Transparente, Graffiti) auf dem Gründerzeit-Bausatz' % c); continue
    zeile('Gebäude: Bausätze', '%s: %d Teile × 2 Strich-Stufen × Tag und Nacht' % (n, t_), 1, t_ * 4, 'Haustür auf/zu (3), Fenster Licht an/aus (Nachtbild), Gardine (2), Rollladen (3)', 8, 'Regel', '%d Häuser, %d Fassadenfelder auf der Karte' % (c, felder[n]))
zeile('Gebäude: Bausätze', 'Speicher und Hafen (Kai, Fischhalle, Kontor nutzen ihn mit)', 1, nt * 4, 'Ladeluke auf/zu (3), Kranbalken mit Last (3)', 6, 'Regel', 'Architektur 3; auf Karte 2 sind die Hafenbauten Einzelstücke, der Bausatz dient späteren Speichern')
zeile('Gebäude: Bausätze', 'Überlagerungen für alle Bausätze: Flecken, Risse, Kritzel, Plakatreste, Graffiti, Aufkleber', 1, 40, '', 0, 'Regel', 'Stil 3: Stufen 3 und 4 entstehen durch Überlagerung')
# ---------------- 2. Einzelstücke: eigene Form, je sichtbare Seite ein Bild, Tag und Nacht
EINZEL = collections.Counter(g['art'] for g in G if g['art'] not in BAUSATZ and g['art'] != 'damm'); sonder = {s['s'] for s in B.get('sonderbauten', [])}
BEW = dict(kesselhaus=('Rauch am Schornstein (4), Tor auf/zu (3), Licht in der Wohnung', 7), kran=('Ausleger schwenkt, Haken fährt (Motor), Warnlicht (2)', 2), tankstelle=('Preistafel, Neon flackert (2), Zapfschlauch (2)', 4),
           rathaus=('Uhr läuft (Motor), Fahne weht (3), Tür (3)', 6), wache=('Blaulicht im Hof (2), Rolltor (3)', 5), klinik=('Schiebetür (3), Leuchtschild (2)', 5), club=('Leuchtschrift (3), Tür mit Türsteher (3), Lichtblitze im Eingang (2)', 8),
           supermarkt=('Schiebetür (3), Leuchtschild (2), Einkaufswagen', 5), autohaus=('Fahnen (3), Wimpelkette (2)', 5), fitness=('Fenster mit Leuten am Gerät (4), Leuchtschild (2)', 6), kaufhalle=('Schiebetür (3), Leuchtschild (2)', 5),
           bahnhof=('Uhr (Motor), Anzeigetafel klappert (3), Tür (3)', 6), fischhalle=('Rolltor (3), Möwen (4)', 7), werft=('Schweißfunken (3), Slipwagen (Motor)', 3), tank=('', 0), bunker=('', 0), schule=('Pausenhof hinter Zaun: Kinder als Kulisse (4)', 4))
for a, c in sorted(EINZEL.items()):
    b, n = BEW.get(a, ('Tür oder Tor auf/zu (3)', 3)); einmal = a in ('kran', 'tank', 'supermarkt')
    zeile('Gebäude: Einzelstücke', '%s%s' % (a.capitalize(), ' (%d auf der Karte, Kette: Grundbild + leichte Unterschiede)' % c if a == 'supermarkt' else ' (%d gleiche)' % c if c > 1 and einmal else ''), 1 if einmal else c, 10,
          b, n, 'gezählt', '4 Seiten + Dach, Tag und Nacht' + ('; Vorlage: eigene Fotos' if a == 'kesselhaus' else ''))
    if a == 'supermarkt': zeile('Gebäude: Einzelstücke', 'Supermarkt: Unterschiede je Filiale (Schild, Farbe, Zustand)', c, 2, '', 0, 'Vorschlag')
zeile('Gebäude: Einzelstücke', 'Hochbahn: Viadukt-Feld, Stütze, Station, Zug', 4, 4, 'Zug fährt (Motor), Türen (3), Funken an der Schiene (2)', 5, 'Regel', 'Kartenregeln A22')
zeile('Gebäude: Einzelstücke', 'Bahndamm, Unterführung, Brücke, Kaimauer, Treppe, Stützmauer, Anleger', 7, 3, 'Fähre legt an (Motor), Wasser am Anleger (3)', 3, 'Regel')
zeile('Gebäude: Einzelstücke', 'Mauerreste am Kesselhaus, Torbogen, Schornstein, Garten (Beete, Grill, Hundehütte)', 6, 2, 'Hund (eigene Figur), Grillrauch (3)', 3, 'gezählt', '%d Mauerreste' % len(B['werk']['mauern']))
# ---------------- 3. Läden: Front und Innenraum (Entscheidung 4:33: jeder eigen; Ketten Grundbild + leichte Unterschiede)
lad = [g for g in G if g['laden']]; inhaus = [g for g in lad if not g['laden'].get('eigenbau') and g['art'] not in ('imbiss', 'bude', 'kaufhalle', 'halle')]; arten = collections.Counter(g['laden']['s'] for g in inhaus)
kette = collections.Counter(g['laden']['s'] for g in inhaus if g['laden'].get('kette')); einzel = [g for g in inhaus if not g['laden'].get('kette')]
zeile('Läden', 'Ladenfront für Einzelläden (im Erdgeschoss eines Hauses), je Laden eigen: Tag, Nacht, offen, zu', len(einzel), 4, 'Tür mit Glocke (3), Leuchtschild flackert (2), Rollgitter (3)', 8, 'gezählt', '%d Ladenarten: %s' % (len({g['laden']['s'] for g in einzel}), ', '.join(sorted({g['laden']['s'] for g in einzel}))))
for s, c in kette.items(): zeile('Läden', 'Ladenfront Kette „%s“: Grundbild + %d Filialen mit leichten Unterschieden' % (s, c), 1, 4 + c, 'wie Einzelladen', 0, 'gezählt')
zeile('Läden', 'Currywurst-Stände und Buden (eigener kleiner Bau)', sum(1 for g in lad if g['art'] in ('imbiss', 'bude')), 3, 'Klappe auf/zu (3), Dampf (3), Lichterkette (2)', 8, 'gezählt')
zeile('Läden', 'Innenraum je Laden und Ort: Raum mit Innenarchitektur, Theke, Warenwand, Verkäufer', len(lad) - sum(kette.values()), 3, 'Verkäufer: stehen, zeigen, kassieren, erschrecken (je 2–3); Kasse, Ventilator, Fernseher (2)', 12, 'gezählt', 'Entscheidung 4:33; heute gibt es 9 alte Innenansichten (V44)')
zeile('Läden', 'Innenraum Ketten: Grundbild je Marke + Unterschiede je Filiale', len(kette), 3 + 2, '', 0, 'gezählt', '%d Filialen' % sum(kette.values()))
zeile('Läden', 'Waren als Einzelbilder (an der Wand, im Regal, im Beutel)', 1, 120, '', 0, 'Vorschlag', 'heute 16 Waren, 16 Waffen, 9 Stoffe; Liste je Laden fehlt')
# ---------------- 4. Fahrzeuge (Katalog)
neu = [f for f in FZ if not f.get('gibt_es') and not f.get('alt')]; kl = collections.Counter(f['klasse'] for f in FZ)
zeile('Fahrzeuge', 'Blatt je Fahrzeug: Seite, Front, Heck, oben (ein Blatt, vier Ansichten)', len(FZ), 1, 'Räder drehen (Motor), Tür auf (2), Blinker und Licht (Überlagerung), Auspuff (2)', 4, 'gezählt', 'Katalog: ' + ', '.join('%s %d' % kv for kv in kl.most_common()) + '; 17 gibt es im alten Look')
zeile('Fahrzeuge', 'Schaden in 2 Stufen und Wrack, je Fahrzeugklasse als Überlagerung', len(kl), 3, 'Rauch (3), Feuer (4)', 7, 'Vorschlag')
zeile('Fahrzeuge', 'Innenraum fürs Fahren in der Ego-Sicht, je Klasse', len(kl), 2, 'Zeiger, Lenkrad (Motor), Schalthand (2)', 2, 'Regel', 'heute 1 Innenraum und Rückbank Taxi')
zeile('Fahrzeuge', 'Fraktions-Merkmale (Kiezgrößen, Hafenleute, Polizei): Lack, Aufbauten, Kennzeichen heiß/umlackiert', 9, 1, 'Blaulicht (2)', 2, 'gezählt')
zeile('Fahrzeuge', 'Fahrrad, Mofa mit Fahrer; Bus, Hochbahn-Wagen, Fähre, Boot', 6, 1, 'Treten (4), Kette', 4, 'Regel', 'Bevölkerungsplan: Fahrräder richtig im Spiel')
# ---------------- 5. Figuren – Typenliste fehlt; gerechnet für beide Wege
TYPEN = 36; BEWEG = [('stehen und atmen', 2), ('gehen', 6), ('rennen', 6), ('umdrehen', 2), ('reden und gestikulieren', 3), ('sitzen (Bank, Tresen, Auto)', 2), ('rauchen, trinken, essen', 4), ('telefonieren (Zelle)', 2), ('tragen (Tüte, Kiste)', 2),
                      ('schlagen und treten', 4), ('getroffen werden', 2), ('fallen, liegen, aufstehen', 4), ('ziehen, zielen, schießen', 4), ('werfen', 3), ('ducken und fliehen', 3), ('einsteigen, aussteigen', 3), ('Rad fahren', 4),
                      ('sprühen', 3), ('tanzen', 4), ('Basketball: dribbeln, werfen', 6), ('trainieren (Sack, Hantel, Reck)', 4), ('durchwühlen, aufheben', 3), ('betteln, Flaschen sammeln', 2), ('jubeln, gaffen, zeigen', 3)]
nb = sum(b for _, b in BEWEG)
zeile('Figuren', 'Weg A, Figur aus Teilen mit Gelenken: je Typ ein Teileblatt in 3 Ansichten (vorn, Seite, hinten)', TYPEN, 3, '%d Bewegungen als Gelenk-Abläufe, einmal für alle Typen (%d Schlüsselstellungen je Ansicht)' % (len(BEWEG), nb), 0, 'Vorschlag', 'Typenliste: Vorschlag mit 36 Typen in the-block-typen.md, noch nicht abgenommen; Sonderposen (sitzen, liegen, Rad) zusätzlich: 8 Bilder je Typ')
zeile('Figuren', 'Weg A: Sonderposen je Typ (sitzen, liegen, im Auto, auf dem Rad)', TYPEN, 8, '', 0, 'Vorschlag')
zeile('Figuren', 'Weg B, Einzelbilder: je Typ jede Bewegung in 3 Ansichten gezeichnet', TYPEN, nb * 3, 'steckt in den Bildern', 0, 'fehlt', 'zum Vergleich; %d Bilder je Typ' % (nb * 3))
zeile('Figuren', 'Ausdrucksblatt je Kopf: sechs Ausdrücke (ruhig, redet, lacht, wütend, erschrocken, Schmerz); je Typ zwei Köpfe (zwei Temperamente)', TYPEN * 2, 1, 'Kopf wird getauscht; Blinzeln und Mund aus dem Blatt', 0, 'Vorschlag', 'Idee 5:56: Gesicht zeigt das Temperament (mutig, ängstlich, neugierig, aggressiv)')
zeile('Figuren', 'Köpfe und Gesichter der wichtigen Benannten (von Hand gestaltet)', 60, 2, 'Blinzeln, Mund (3)', 3, 'Vorschlag', '900 Benannte aus Schablonen; wichtige von Hand (Bevölkerungsplan)')
zeile('Figuren', 'Kleidung und Zubehör zum Tauschen (Jacken, Hosen, Schuhe, Mützen, Taschen), je 3 Ansichten', 60, 3, '', 0, 'Vorschlag', 'gilt für Weg A; bei Weg B steckt Kleidung im Typ')
zeile('Figuren', 'Tiere: Hund, Taube, Möwe, Ratte, Katze', 5, 3, 'laufen, fliegen, picken (je 3–4)', 16, 'Vorschlag')
zeile('Figuren', 'Spielerfigur (Papierfigur für Third Person und von oben) mit allen Bewegungen', 1, 3, 'alle Bewegungen, dazu klettern, schwimmen, bauen (je 4)', 12, 'fehlt', 'offen: Figuren-Designer im neuen Stil')
zeile('Figuren', 'Ego-Hände: Bestand 48 Bilder + eklige Fassungen; neu für Bauen, Werkzeug, Lenker, Ball, Hantel, Türklinke, Geldübergabe', 14, 2, 'je Ruhe und Aktion', 0, 'Vorschlag', 'Bestand bleibt gültige Stilvorlage')
# ---------------- 6. Boden, Dächer, Grün, Wasser
zeile('Boden und Natur', 'Asphalt nach Zustand, Gehweg je Viertel, Hof, Rasen, Sand, Kai, Gleisbett, Markierungen', 22, 1, 'Pfütze spiegelt (2), Gully dampft (3)', 5, 'Regel', 'Stil 4; heute 14 Böden im alten Look')
zeile('Boden und Natur', 'Dächer je Bausatz von oben + Aufbauten (Kamin, Luke, Schüssel, Antenne, Tank)', 8, 2, 'Kaminrauch (4), Antenne wackelt (2), Wäsche auf dem Dach (3)', 9, 'Regel')
zeile('Boden und Natur', 'Wasser: Strom, Kanal, Hafenbecken, Ufer', 4, 1, 'Wellen (4), Schaum am Ufer (3), Lichter spiegeln (2)', 9, 'Regel')
zeile('Boden und Natur', 'Bäume, Büsche, Hecken, Unkraut, Brachengrün, Beete', 14, 1, 'wiegen im Wind (2–3)', 3, 'Vorschlag', 'heute 4 Bäume')
zeile('Boden und Natur', 'Himmel (Tag, Abend, Nacht, bedeckt) und Skyline je Himmelsrichtung, Tag und Nacht', 4 + 8, 1, 'Wolken ziehen (Motor), Kräne am anderen Ufer blinken (2), Flugzeug', 3, 'Regel', 'Architektur 5b')
# ---------------- 7. Stadtmöbel und Kleinkram
zeile('Stadtmöbel', 'Laterne, Ampel, Litfaßsäule, Bank, Hydrant, Briefkasten, Haltestelle, Telefonzelle, Tonnen, Container, Sperrmüll, Zäune, Poller, Schilder, Automaten, Fahrradständer …', 60, 1,
      'Ampel (3 Lichter), Laterne an/aus und flackern (3), Telefon klingelt (2), Automat blinkt (2), Tonne brennt (4), Müll weht (3)', 17, 'Vorschlag', 'heute 32 im alten Look; Liste je Zone fehlt (Verbindungsplan P3)')
zeile('Stadtmöbel', 'Sport und Plätze: Korb, Bolztor, Skater-Rampen, Trainingsgeräte, Marktstände, Festplatz-Buden', 16, 1, 'Netz schwingt (3), Planen (2)', 5, 'gezählt', '%d Plätze auf der Karte' % sum(1 for o in B['orte2'] if o['art'] in ('basketball', 'bolzplatz', 'sport') or 'Skater' in o['n']))
zeile('Stadtmöbel', 'Hafen: Kisten, Netze, Poller, Fässer, Paletten, Gabelstapler, Boote', 14, 1, 'Boot schaukelt (3), Netz tropft', 3, 'Vorschlag')
zeile('Stadtmöbel', 'Fundsachen, Müll, Graffiti-Tags, Plakate, Aufkleber', 60, 1, '', 0, 'Vorschlag', 'heute 16 Müll-Dinge, 14 Fundsachen')
zeile('Stadtmöbel', 'Leuchtreklame (deutsche Wörter, erfunden)', 20, 2, 'an/aus, flackern, Lauflicht (3)', 3, 'Vorschlag', 'heute 8')
# ---------------- 8. Bausystem, Immobilien innen
zeile('Bauen und Wohnen', 'Bauteile fürs Grundstück (Stellplatz, Carport, Garage, Schuppen, Lager, Werkstatt, Beete, Gewächshaus, Sitzplatz, Zwinger): 3 Stufen + Zwischenbild im Bau', 10, 4, 'Tor auf/zu (3), Pflanzen wachsen (3)', 6, 'Regel', 'Bausystem Entwurf 2: alle Bauteile in 2–3 Stufen, wenige Zwischenbilder; %d Grundstücke' % len(B['grundstuecke']))
zeile('Bauen und Wohnen', 'Innenräume kaufbarer Immobilien: 8 Grundriss-Vorlagen × 5 Viertel-Sätze (Wände, Böden, Fenster, Türen)', 40, 1, 'Fensterblick zeigt die Straße (Motor)', 0, 'Regel', 'Architektur 5a')
zeile('Bauen und Wohnen', 'Kesselhaus innen: Halle, Dampfmaschine, Empore, Schalttafeln, Wohnung, Lagerplatz', 8, 2, 'Dampfmaschine (4), Schalttafel-Lämpchen (2), Ofen (3)', 9, 'Regel', 'Architektur 5')
zeile('Bauen und Wohnen', 'Möbelkatalog (Versandhauskatalog der 90er)', 60, 1, 'Fernseher, Lampe, Plattenspieler (je 2)', 6, 'Vorschlag')
# ---------------- 9. Anzeigen, Effekte, Auftritt
zeile('Anzeigen und Effekte', 'Anzeigen, Symbole, Karte, Telefon, Beutel, Menüs (Zettel, Pappe, Klebeband, Edding)', 80, 1, 'Zettel flattert, Stempel, Abreißen (je 3)', 9, 'Vorschlag', 'Stil-Anker Anzeige zuerst')
zeile('Anzeigen und Effekte', 'Effekte: Explosion, Feuer, Rauch, Staub, Funken, Spritzer, Scherben, Mündungsfeuer, Regen, Dampf', 12, 4, 'jeder Effekt ist eine Bildfolge', 0, 'Regel')
zeile('Anzeigen und Effekte', 'Titel, Zwischenbilder, Crew-Auftritte, Ladebild', 12, 1, '', 0, 'Vorschlag')

summe = collections.OrderedDict()
for z in Z: s = summe.setdefault(z['gruppe'], dict(bilder=0, bew=0)); s['bilder'] += z['bilder']; s['bew'] += z['bewegungsbilder'] * (z['stueck'] if z['gruppe'] in ('Gebäude: Einzelstücke',) else 1)
ohneB = sum(z['bilder'] for z in Z if 'Weg B' not in z['was']); wegA = sum(z['bilder'] for z in Z if 'Weg A' in z['was']); wegB = sum(z['bilder'] for z in Z if 'Weg B' in z['was'])
her = collections.Counter(); [her.update({z['herkunft']: z['bilder']}) for z in Z if 'Weg B' not in z['was']]
json.dump(dict(stand='Entwurf 1, 12.11.2026', karte=ORD, hinweis='Liste aller nötigen Zeichnungen und Bewegungen. Nichts davon ist generiert. Herkunft: gezählt, Regel, Vorschlag, fehlt.', zeilen=Z,
               summen=dict(bilder_mit_weg_a=ohneB, figuren_weg_a=wegA, figuren_weg_b=wegB, nach_herkunft=dict(her), bewegungen_figur=BEWEG, typen_angenommen=TYPEN)), open('daten/bildplan.json', 'w'), indent=1, ensure_ascii=False)
md = ['# THE BLOCK – Bildplan: alle nötigen Zeichnungen und Bewegungen (Entwurf 1, 12.11.2026, 5:16)', '',
      'Erzeugt von `python3 tools/bildplan.py` aus Karte 2 (gesperrter Stand `der-block-v82-entwurf12`) und dem Fahrzeugkatalog. **Nichts davon ist generiert; vor jedem Generieren wird gefragt.**',
      'Gehört zu `the-block-sichten-animationen.md` (Sichten, Bewegungen, Probe), `the-block-bauauftrag.md`, `the-block-architektur.md`, `the-block-stil.md`.', '',
      '## Wie vollständig ist die Liste?', '',
      '| Herkunft der Zahl | Bilder | Heißt |', '|---|---|---|',
      '| gezählt | %d | aus Karte oder Katalog, belastbar |' % her['gezählt'], '| Regel | %d | aus Architektur, Stil, Bauauftrag gerechnet |' % her['Regel'],
      '| Vorschlag | %d | von Claude geschätzt, Liste im Einzelnen fehlt noch |' % her['Vorschlag'], '| fehlt | %d | hängt an einer Liste, die es noch nicht gibt (Spielerfigur im neuen Stil) |' % her['fehlt'], '',
      '**Summe mit Figuren aus Teilen (Weg A): rund %d Bilder.** Mit Einzelbildern je Bewegung (Weg B) wären es allein für die Figuren %d statt %d.' % (ohneB, wegB, wegA), '',
      'Belastbar sind Gebäude, Läden und Fahrzeuge. Bei Stadtmöbeln, Waren, Möbeln und Anzeigen fehlen die Einzellisten. Die Typenliste der Figuren (36) ist ein Vorschlag und noch nicht abgenommen.', '']
for gr in summe:
    md += ['## ' + gr, '', '| Was | Stück | Bilder | Was sich bewegt (Bilder je Bewegung) | Herkunft | Bemerkung |', '|---|---|---|---|---|---|']
    md += ['| %s | %d | %d | %s | %s | %s |' % (z['was'], z['stueck'], z['bilder'], z['bewegung'] or '–', z['herkunft'], z['bemerkung']) for z in Z if z['gruppe'] == gr]
    md += ['', '**Summe %s: %d Bilder.**' % (gr, sum(z['bilder'] for z in Z if z['gruppe'] == gr and 'Weg B' not in z['was'])), '']
SCHNITT = [('Stil-Anker Figur (steht seit 5:35)', 1), ('Stil-Anker Gebäude: Altbau-Eckhaus, Plattenbau, Speicher, Kesselhaus – vorher Modell-Vergleich', 4 + 3), ('Stil-Anker Anzeige', 1),
           ('Probe Figur: Teileblätter (3 Ansichten + von oben) und Einzelbilder (6 Blätter)', 10), ('Sechs Typen aus der Typenliste, je ein Blatt', 6),
           ('Bausatz Gründerzeit, kleinste Fassung: 4 Erdgeschoss-Felder, 3 Obergeschoss-Felder, Dachkante, Dach', 9), ('Bausatz Platte, kleinste Fassung', 6), ('Kesselhaus: 4 Seiten und Dach', 5),
           ('Boden: Asphalt, Gehweg, Hof, Rasen, Wasser', 5), ('Sechs Fahrzeuge (je ein Blatt): Kleinwagen, Kombi, Transporter, Taxi, Streife, Crew-Limousine', 6), ('Stadtmöbel: ein Blatt mit acht Dingen', 1),
           ('Ein Laden mit Front und Innenraum (Kiosk)', 4)]
md += ['## Schritt für Schritt: der erste Schnitt (Entscheidung 12.11., 5:33)', '', '„Die Tausenden Bilder sind erstmal zu viel, wir wollten ja einen ersten Schnitt haben … Schritt für Schritt.“ Die Liste oben ist das ganze Spiel; gebaut wird in Schnitten. Jeder Schnitt endet mit etwas, das man im Spiel ansehen kann.', '',
       '| Schnitt 1: ein Straßenzug zum Ansehen in allen drei Sichten | Aufträge an fal |', '|---|---|'] + ['| %s | %d |' % s for s in SCHNITT] + ['| **Summe Schnitt 1** | **%d** |' % sum(n for _, n in SCHNITT), '',
       'Schnitt 2 (nach Abnahme von Schnitt 1): die übrigen Bausätze in kleinster Fassung, Einzelstücke der Karte, 20 Fahrzeuge, 12 Typen. Schnitt 3: Läden und Innenräume. Danach Nacht-Fassungen, zweite Strich-Stufe, Bewegungen bei Gebäuden. Vor jedem Schnitt wird gefragt.', '']
md += ['## Bewegungen einer Figur (%d Bewegungen, %d Schlüsselstellungen je Ansicht)' % (len(BEWEG), nb), '', '| Bewegung | Bilder |', '|---|---|'] + ['| %s | %d |' % b for b in BEWEG] + ['',
       'Vorschlag von Claude. Zahlen der Vorbilder (Chinatown Wars, GTA 2, GTA 3) werden nachgetragen, sobald die Daten gelesen sind (Register Z-CTW).', '']
open('docs/plan/bildplan.md', 'w').write('\n'.join(md))
print('Erster Schnitt: %d Aufträge an fal' % sum(n for _, n in SCHNITT))
print('Bildplan: %d Zeilen · Bilder mit Figuren aus Teilen %d (gezählt %d · Regel %d · Vorschlag %d · fehlt %d) · Figuren Weg A %d, Weg B %d · Bewegungen je Figur %d mit %d Stellungen' % (
    len(Z), ohneB, her['gezählt'], her['Regel'], her['Vorschlag'], her['fehlt'], wegA, wegB, len(BEWEG), nb))
for gr in summe: print('  %-24s %5d Bilder' % (gr, sum(z['bilder'] for z in Z if z['gruppe'] == gr and 'Weg B' not in z['was'])))
