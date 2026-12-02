# Vorbild: SB10 – Lage der Läden und Betriebe (bauzettel-laeden-karte3.md; Antworten 17.11., 22:48: „1. Ja 2. Alle wo es sinn macht 3. Realistisch gesehen bzw auch
# GTA style. Mindestens 90 wäre cool 4. Ein paar am Anfang nur“). Nur Daten und Planbild; ändert weder den Stand noch Häuser noch die Spieldatei.
"""Aufruf: python3 tools/karte3/laeden.py --aus <ordner>      → <ordner>/laeden.json (ziel je Viertel, laeden)

Reihenfolge (Bauzettel): 1. eigene Bauformen auf passenden Grundstücken oder Flächen, 2. freistehende Buden am Gehweg, 3. Ketten, 4. Bäckerei-Filialen (≥ 300 m, O7),
5. übrige Läden in normalen Häusern an Ecke, Haupt-/Sammelstraße oder um Markt und Meile (A4, A26, SB10), 6. ein paar leere Läden.
Dichte (eigene Wahl nach Quelle): rund 3 Läden und Betriebe je 1 000 geschätzte Bewohner (Leipzig 1972: 3 383 Verkaufsstellen für rund 580 000 Einwohner, also
rund 6 je 1 000 – Erdkunde, Uni Bonn; nach 1990 weniger, aber größere Läden); Altstadt (Einkauf, Markt) und Meile (Nacht) doppelt so dicht.
Namen: Ketten aus ladenliste-v1.md Abschnitt 0 (entschieden), Einzelnamen aus Abschnitt 2 (vorläufig, „Nimm deine Vorschläge erstmal“); neue Arten ohne Namen."""
import json, sys, os, math, zlib, collections
import shapely, shapely.ops
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely import affinity

def flach(G_): return [y for x in shapely.get_parts(G_) for y in (flach(x) if x.geom_type in ('MultiPolygon', 'GeometryCollection', 'MultiLineString') else [x])]

def mp(p):
    G_ = shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p])); q = [x for x in flach(G_) if x.geom_type == 'Polygon']
    return MultiPolygon(q) if len(q) > 1 else q[0]
def wuerfel(*k): return zlib.crc32(repr(k).encode()) % 1000 / 1000.0
def ring(P): return [[round(x, 2), round(y, 2)] for x, y in P.exterior.coords[:-1]]

BEWOHNER = {'Altstadt': 13900, 'Nordvorstadt': 33800, 'Ostvorstadt': 15300, 'Bahnhofsviertel': 11100, 'Hafenvorstadt mit der Meile': 6300, 'Platte West': 2650, 'Platte Ost': 3680}
FAKTOR = {'Altstadt': 2.0, 'Hafenvorstadt mit der Meile': 2.0, 'Nordvorstadt': 1.0, 'Ostvorstadt': 1.0, 'Bahnhofsviertel': 0.6, 'Platte West': 1.0, 'Platte Ost': 1.0}
JE_1000 = 3.0
BETRIEBE = {'Gewerbe am Güterbahnhof': 12, 'Hafen West': 9, 'Stadthafen': 8, 'Brache': 4, 'Volkspark': 1, 'Wallanlagen': 1}      # eigene Wahl: rund ein Drittel der Grundstücke dort

# Mischung der übrigen Läden je Viertel (Gewichte, eigene Wahl nach viertel.md Karte 2 und lage.py); Arten ohne Namen tragen name=None
MISCHUNG = {
 'Altstadt': dict(klamotten=6, cafe=4, kneipe=6, friseur=4, imbiss=3, apotheke=2, schuhe=2, buchladen=1, blumen=2, fleischer=2, uhren=1, reisebuero=1, troedel=2, mixtape=1, optiker=1, drogerie=1, elektro=1, kiosk=2, sonnenstudio=1),
 'Hafenvorstadt mit der Meile': dict(kneipe=9, imbiss=4, spaeti=3, sexshop=1, tattoo=1, pfandhaus=1, kiosk=2, friseur=1, troedel=1, waschsalon=1, boxkeller=1),
 'Nordvorstadt': dict(kneipe=6, friseur=5, kiosk=6, imbiss=4, fleischer=3, apotheke=2, troedel=2, waschsalon=2, videothek=2, sonnenstudio=2, getraenke=2, blumen=1, elektro=2, schuhreparatur=1, werkstatt=2, fahrschule=1, cafe=1),
 'Ostvorstadt': dict(cafe=2, friseur=3, kneipe=3, apotheke=1, blumen=2, fleischer=1, kiosk=3, imbiss=2, reisebuero=1, optiker=1, buchladen=1, troedel=1, videothek=1),
 'Bahnhofsviertel': dict(imbiss=3, kiosk=2, hotel=1, post=1, friseur=1, kneipe=2, spaeti=1, reisebuero=1),
 'Platte West': dict(kiosk=1, friseur=1, kneipe=1, imbiss=1),
 'Platte Ost': dict(kiosk=1, friseur=1, imbiss=1),
}
# Betriebe in Gewerbe und Hafen (Arten)
MISCHUNG_BETRIEB = {
 'Gewerbe am Güterbahnhof': dict(werkstatt=3, lager=2, spedition=1, schlosserei=1, reifen=1),
 'Hafen West': dict(lager=2, werkstatt=2, imbiss=1, bootswerft=1),
 'Stadthafen': dict(imbiss=1, lager=2, werkstatt=1, kiosk=1),
}
# Ketten (ladenliste-v1.md Abschnitt 0, Lage nach Zuordnung im Bauzettel Läden, Schritt 1)
KETTEN = [("supermarkt", "E'DICKER", 'Altstadt'), ('supermarkt', 'Alda', 'Ostvorstadt'),          # Zuordnung Bauzettel Schritt 1 („1. Ja“): Mitte → Altstadt, Kanalviertel → Ostvorstadt ('klamotten', 'FIK', 'Altstadt'),
          ('bank', 'Deutsch & Blank', 'Bahnhofsviertel'), ('bank', 'Schweinspart', 'Bahnhofsviertel'), ('bank', 'Schweinspart', 'Altstadt')]
EINZEL_BENANNT = [('spielhalle', 'Glückssträhne', 'Hafenvorstadt mit der Meile'), ('wettbuero', 'Glückspilz', 'Hafenvorstadt mit der Meile'), ('amt', 'Unsicher', 'Altstadt'),
                  ('videothek', 'Brenner', 'Altstadt'), ('klamotten', 'Vögler', 'Altstadt')]
NAMEN = {   # ladenliste-v1.md Abschnitt 2 (vorläufig); Bezug zum Viertel in Klammern wird beachtet
 'kiosk': ['Trinkhalle Durst', 'Kippe & Korn', 'Zeitungen Tabak Lotto Schulze', 'Zum Pfand', 'Tabak-Eck', 'Kiosk Am Anleger', 'Büdchen Bärbel', 'Lotto-Otto', 'Kiosk Kanalblick', 'Bahnhofskiosk Gute Reise', 'Spätkauf Nachtschicht', 'Kiosk Giebelblick'],
 'currywurst': ['Curry-Uwe', 'Zur fetten Pelle', 'Darm & Charme', 'Curry 96', 'Pommes Schranke', 'Hafenpelle', 'Wurst-Case', 'Zum scharfen Eck', 'Fettfleck', 'Curry-Kalle', 'Wurstbude Mutti', 'Wurstwasser'],
 'kneipe': ['Zum letzten Heller', 'Zur Ewigen Lampe', 'Eckkneipe Zapfhahn', 'Gaststätte Glück Auf', 'Bei Moni', 'Schluckspecht', 'Plattenkrug'],
 'hafenkneipe': ['Zum Blauen Peter', 'Klabautermann'], 'mixtape': ['Bandsalat', 'Tape Deck', 'Kassettenkopf'], 'friseur': ['Haarmonie', 'Salon Chic'],
 'imbiss': ['Grillhaus Bosporus', 'Asia-Imbiss Glückskeks'], 'cafe': ['Café Kännchen'], 'troedel': ['Trödel-Tempel An- & Verkauf'], 'waschsalon': ['Schleudertrauma'],
 'boxkeller': ['BC Linker Haken'], 'werkstatt': ['Lackiererei Farbenfroh', 'Tief & Breit Tuning', 'Abschleppdienst Haken'], 'schrottplatz': ['Schrott-Gott'],
}
MIN_HAUS = {'discounter': 400, 'supermarkt': 400, 'amt': 200, 'bank': 150, 'hotel': 300, 'post': 150}      # eigene Wahl (Prüfer 23:04: Supermarkt auf 109 m²)
BEZUG = {'Kiosk Am Anleger': 'Stadthafen', 'Bahnhofskiosk Gute Reise': 'Bahnhofsviertel', 'Kiosk Giebelblick': 'Platte', 'Plattenkrug': 'Platte', 'Hafenpelle': 'Hafen',
         'Zum Blauen Peter': 'Stadthafen', 'Klabautermann': 'Hafen West'}


# Namensvorschläge als Platzhalter (Antwort 17.11., 23:50: „schlag welche vor basierend auf echte läden passend zu den anderen als platzhalter“; Ton nach marken.md 1:
# an echte Läden angelehnt, satirisch, Denglisch; keine echten Personen). Vergabe der Reihe nach je Art; alles änderbar.
VORSCHLAG = {
 'kneipe': ['Zum Durstigen Eck', 'Bierbrunnen', 'Zur Alten Pumpe', 'Tresenkönig', 'Pils-Oase', 'Zum Hopfenbrecher', 'Kneipe Kopfweh', 'Zum Schwarzen Kater', 'Zur Feuchten Ecke',
            'Stammtisch-Eck', 'Zum Abgesang', 'Glas & Elend', 'Bierkutscher', 'Zum Lustigen Witwer', 'Zur Letzten Runde', 'Bierstübl Prost', 'Zum Kurzen', 'Zapfstelle',
            'Bei Uschi', 'Bei Kalle', 'Zum Grauen Elefanten', 'Pilsbar Tiefgang', 'Zur Leberwurst', 'Gaststätte Volltreffer', 'Zum Goldenen Humpen', 'Schwemme',
            'Zum Ewigen Deckel', 'Kneipe Anschreiben', 'Zum Gelben Hund', 'Zur Schaumkrone', 'Kumpelkneipe', 'Treffpunkt Tresen', 'Zum Kater danach', 'Bierquelle Ost',
            'Bei Rosi', 'Zum Seebären', 'Klönstube', 'Nachtschoppen', 'Zum Wackeldackel', 'Zur Fahne', 'Gaststätte Wendepunkt', 'Zum Blauen Montag'],
 'imbiss': ['Döner King-Kong', 'Pizza Pronto Presto', 'Grill-Stübchen', 'Asia Wok & Roll', 'Broiler-Bude', 'Pommes-Palast', 'Kebap-Kaiser', 'Bratwurst-Baron',
            'Fischbrötchen Hein', 'Schnitzel-Express', 'Imbiss Zum Fettnapf', 'Burger Kong', 'McDöner', 'Grillhütte Glut', 'Pizzeria Mamma Mia-Mia', 'Thai-Tanic',
            'Bistro Halbe Portion', 'Soljanka-Stube', 'Ketwurst-Eck', 'Grilletta-Bude', 'Hähnchen-Hölle', 'Wok-Wunder', 'Falafel-Fritz', 'Frittenwerk Ost',
            'Pfannen-Paule', 'Rostbratwurst Rudi', 'Bockwurst-Bahnhof', 'Gyros-Grotte', 'Snackbar Sättigung'],
 'friseur': ['Haarscharf', 'Schnittpunkt', 'Kamm & Schere', 'Salon Locke', 'Haarlekin', 'Vokuhila', 'Schnittstelle', 'Mähnen-Manufaktur', 'Haar-Atelier Dauerwelle',
             'Kopfsache', 'Fönix', 'Haargenau', 'Schopf & Hopf', 'Frisierstube Strähnchen', 'Salon Pony', 'Coiffeur Chic-Chic', 'Spitzen-Schnitt', 'Haarige Zeiten',
             'Kopfkino', 'Salon Kurz & Knapp', 'Waschen Schneiden Legen', 'Haar-Ruck', 'Locken-Lotte', 'Herrensalon Bartwuchs', 'Hairspray-Eck', 'Salon Föhnsturm', 'Kopf & Kragen', 'Salon Dauerwelle Doris'],
 'kiosk': ['Kiosk Kiezblick', 'Trinkhalle Feierabend', 'Kiosk Zur Haltestelle', 'Zigaretten & Zeitung Kruse', 'Büdchen Glück', 'Späti Sternschnuppe', 'Kiosk Kurz vor Acht',
           'Lotto-Toto-Eck', 'Zeitungsbude Neueste Nachricht', 'Kiosk Pfandflasche', 'Trinkhalle Durstlöscher', 'Kiosk Ecke Eins', 'Kiosk Nachteule', 'Tabak & Tratsch',
           'Kiosk Bunte Tüte', 'Kiosk Schnapsidee', 'Kiosk Zur Pumpe', 'Kiosk Halbe Stunde', 'Kiosk Brause-Bernd', 'Kiosk Kleingeld', 'Kiosk Lose & Lakritz', 'Kiosk Wechselgeld', 'Kiosk Endstation'],
 'cafe': ['Café Kaffeesatz', 'Eiscafé Venezia-Ost', 'Café Kuchenblech', 'Café Filterkaffee', 'Konditorei Sahneschnitte', 'Café Schwarzer Peter', 'Café Milchbart',
          'Eiscafé Dolce Vita', 'Café Plausch', 'Café Bohnenstange', 'Café Zuckerstück', 'Café Kaffeeklatsch', 'Café Herrentorte'],
 'fleischer': ['Fleischerei Knorpel', 'Metzgerei Hackepeter', 'Fleisch & Wurst Krause', 'Fleischerei Speckseite', 'Wurstküche Wolle', 'Fleischerei Eisbein',
               'Schlachterei Kotelett', 'Fleischerei Leberwurst-Lorenz', 'Wurst-Willi', 'Fleischerei Sülze', 'Fleischerei Schweinsohr'],
 'klamotten': ['Hä & Mmh', 'Neu Yorker', 'Esbrit', 'Jeans-Hölle', 'Boutique Bügelfalte', 'Zweite Hand', 'Mode-Eck Wendehals', 'Textil-Tempel', 'Mieder & Mehr', 'Jacken-Jochen'],
 'apotheke': ['Pillen-Paradies', 'Rezept-Apotheke', 'Adler-Apotheke Ost', 'Stern-Apotheke', 'Apotheke Zur Linderung', 'Brücken-Apotheke', 'Hafen-Apotheke',
              'Apotheke Beipackzettel', 'Tor-Apotheke', 'Apotheke Nebenwirkung', 'Kaputtheke'],
 'troedel': ['An- & Verkauf Alles Muss Raus', 'Trödel-Oase', 'Gebraucht & Gut', 'Trödelkönig', 'Ramsch & Rarität', 'Zweitbesitz', 'Flohkiste', 'Krempel-Kalle',
             'Trödelstube Omas Erbe', 'Fundgrube Ost'],
 'blumen': ['Blumen-Eck', 'Blütenzauber', 'Blumen Strauß', 'Grünzeug', 'Blumen-Bude Rosi', 'Floristik Vergissmeinnicht', 'Blumen Lieschen', 'Kranz & Gebinde', 'Blumen Welkner'],
 'lager': ['Lagerhaus Nord', 'Kistenlager Hansen', 'Großhandel Billig-Bau', 'Getränkelager Durst', 'Lagerhalle Paletten-Paul', 'Import-Export Schnell & Weg',
           'Kühlhaus Frostbeule', 'Lager Kran & Kiste'],
 'elektro': ['Mediamaus', 'Elektro-Blitz', 'Radio Röhre', 'TV-Eck Bildstörung', 'Kabelsalat', 'Satelliten-Sepp', 'Elektro Kurzschluss'],
 'sonnenstudio': ['Sonnenbank Malibu-Ost', 'Bräunungsstudio Toaster', 'Solarium Sonnenbrand', 'Sun & Fun Studio', 'Sonnenstudio Karibik-Eck', 'Sonnenstudio Krebsrot', 'Solarium Südsee'],
 'videothek': ['Video-Welt', 'Film-Kiste', 'Videothek Rückspultaste', 'Video-Eck Kassettenkönig', 'Video-Insel', 'Videothek Spätvorstellung', 'Videothek Bandsalat-Verleih'],
 'werkstatt': ['Kfz-Werkstatt Ölwechsel', 'Autoschrauber Mike', 'Kfz-Schrauber & Söhne', 'Werkstatt Rostlaube', 'Reifen & Bremsen Kalle', 'Karosserie Beule', 'Kfz-Meister Kolben'],
 'reisebuero': ['Pfui Reisen', 'Neckmann Reisen', 'Reisebüro Fernweh', 'Reisestudio Weit Weg', 'Busreisen Kaffeefahrt', 'Reisebüro Malle-Ost'],
 'buchladen': ['Bücherwurm', 'Buchhandlung Eselsohr', 'Leseratte', 'Antiquariat Staubfänger', 'Buchladen Seitensprung'],
 'spaeti': ['Späti Mitternacht', 'Spätkauf Nachtfalter', 'Späti Zur Letzten Flasche', 'Spätkauf Rund um die Uhr', 'Späti Schlaflos'],
 'waschsalon': ['Waschsalon Feinwäsche', 'Waschcenter Trommelwirbel', 'Waschsalon Schaumschläger', 'Waschbar', 'Waschsalon Schonwaschgang'],
 'getraenke': ['Getränke-Pfütze', 'Durst-Express', 'Getränkeland Kiste', 'Flaschen-Fritz', 'Getränke Leergut'],
 'getraenkemarkt': ['Trinkschlecht'], 'optiker': ['Apolle Optik', 'Optik Durchblick', 'Brillen-Eck Kurzsicht', 'Optik Weitblick'],
 'uhren': ['Uhren & Schmuck Tick-Tack', 'Juwelier Glitzer', 'Goldschmiede Klunker'], 'drogerie': ['Rossfrau', 'Drogerie Dumm', 'Drogerie Duftmarke'],
 'schuhe': ['Teichmann Schuhe', 'Schuh-Eck Plattfuß', 'Schuhhaus Hühnerauge'], 'sexshop': ['Lust-Laden Rotlicht', 'Erotik-Eck Pikant'], 'tattoo': ['Tinte & Narbe', 'Tattoo Stichfest'],
 'schuhreparatur': ['Schuster Absatz', 'Schlüssel & Schuh Flink'], 'fahrschule': ['Fahrschule Vollgas', 'Fahrschule Anfahren', 'Fahrschule Kupplung'],
 'fischhalle': ['Fischhalle Frischer Fang'], 'gaststaette_schale': ['Gaststätte Teichrose'], 'pfandhaus': ['Pfandhaus Gold & Gier'], 'hotel': ['Hotel Zur Durchreise'],
 'post': ['Postamt'], 'schlosserei': ['Schlosserei Funkenflug'], 'reifen': ['Reifen-Ruck'], 'bootswerft': ['Bootsbau Leck'], 'schrottplatz': ['Schrott-Gott'],
 'currywurst': ['Curry-Uwe', 'Zur fetten Pelle', 'Darm & Charme', 'Curry 96', 'Pommes Schranke', 'Hafenpelle', 'Wurst-Case', 'Zum scharfen Eck', 'Fettfleck', 'Curry-Kalle', 'Wurstbude Mutti', 'Wurstwasser'],
}

VORSCHLAG.setdefault('spedition', []).append('Nordfracht')   # Namen des Projektinhabers (Fragerunde 18.11., 20:36): Kaputtheke, Salon Dauerwelle Doris, Nordfracht


def namen_vergeben(LL):
    """Platzhalter-Namen für jeden offenen Laden ohne Namen (nicht leer, keine Kette); keiner doppelt."""
    vergeben = {l['name'] for l in LL if l.get('name')}
    for l in LL:
        if l.get('name') or l.get('leer'): continue
        for n in VORSCHLAG.get(l['art'], []):
            if n not in vergeben: l.update(name=n, name_quelle='Vorschlag 17.11., 23:5x (Platzhalter)'); vergeben.add(n); break

# AUSBAU-D Anfang (Spur D Stadtdesign, 29.11.2026; Fassung 2 nach dem zweiten Prüfer 16:4x): Versorgung nach Bewohnern, Zentrum und Wegen – Banken, Post (D2), Läden (D3)
# Zahl: ganze Stadt = Bewohner ÷ Einwohner je Stelle (Quelle in der Tabelle), gerundet für die ganze Stadt (Prüfer 10); davon ein Anteil im Kern (Altstadt um den Markt,
# SB10 „Dichte fällt vom Zentrum“), der Rest nach Bewohnern auf die Wohnviertel (größte Reste), in der Platte höchstens eine Stelle je Art (Dienstleistungszentrum).
# Lage: Kern – nächst dem Markt; Viertel – nur an Haupt-, Sammel- oder Schnellstraße, um Markt und Meile oder im Bahnhofsviertel (SB10 „Läden an Hauptstraßen“, Prüfer 1),
# darunter gierig die Stelle, die den mit Bewohnern gewichteten Luftlinien-Weg am stärksten verkürzt (eigene Wahl WD11); Abstände am gesetzten Punkt (Prüfer 4).
# Nur Grundstücke mit Wohnhaus (wohnhaus_grund, eingefroren), damit kein leeres Grundstück ein Haus bekommt; Platte im Erdgeschoss bis 20 m an einem Riegel.
# Namen: nur Ketten mit beschlossenem Namen, die an kein Viertel gebunden sind (Schweinspart), sonst Platzhalter in eckigen Klammern (CLAUDE.md 10).
BEWOHNER_D = 'art/karte3/versorgung-nachfrage.json'
# AUSBAU-D Lauf 6 (N10, Bauzettel docs/plan/bauzettel-maerkte-flaeche-ab.md; Rundgang-Prüfer Lauf 6, Befund 2): ein Lebensmittelmarkt braucht ein Erdgeschoss ab 500 m² brutto
# (Supermarkt ab 400 m² Verkaufsfläche, WD15; rund 80 % des Grundrisses als Verkaufsfläche – eigene Wahl WD51). Gemessen am Vorderhaus des Grundstücks (eingefroren, flaeche_d.py).
FLAECHE_D = 'art/karte3/versorgung-flaeche-d.json'
MIN_EG_D = {'supermarkt': 500, 'discounter': 500}
VERSORGUNG_D = [   # (Paket, Art, Gruppe gleicher Arten, Einwohner je Stelle, Anteil im Kern, Mindestabstand gleicher Art in m, Quelle)
 # Lauf 6 (N11b, zweiter Prüfer N11 Befund 4): Märkte zuerst – sie brauchen die großen Häuser (ab 500 m², WD51); vorher verdrängte eine verschobene Sparkasse den einzigen passenden Markt (WD54)
 ('D3', 'supermarkt', ('supermarkt', 'discounter', 'kaufhalle'), 3400, 0.0, 200, 'Rostock-Südstadt: 5 Kaufhallen für 17 000 EW = 1 je 3 400 (Magisterarbeit Südstadt 2002; Plattenbaugebiet – für die Gründerzeit übertragen, eigene Wahl); Hauptlage: Haupt-, Sammelstraße oder Eckhaus an der Einmündung (WD33, Fassung 7b) – die Adresse ist die Straße der Tür (Lauf 6, N7)'),
 ('D2', 'bank', ('bank',), 2455, 0.2, 50, 'Bankstellen neue Länder 2000: 2 455 EW je Bankstelle (Bundesbank, Bankstellenbericht 2000, S. 6; 1996 eher mehr); Kern 20 % (eigene Wahl, SB10)'),
 ('D2', 'post', ('post',), 6833, 0.0, 300, 'Planziel der Post Ende 1996: 12 000 Filialen = 1 je 6 833 EW (BT-Drs. 13/6556); die 17 000 von 1996 enthalten die vielen Landposten (Prüfer 7)'),
 # Fachhandel (Fassung 3 nach dem zweiten Prüfer D3–D5): Einwohner je Geschäft aus der Handels- und Gaststättenzählung 1993 ohne Umrechnung (die Zahl enthält Abfluss und Zufluss schon);
 # Bekleidung und Schuhe sind zentrenrelevant – alle neuen im Kern (Innenstadt um den Markt). Getränke (nur Westquelle) gestrichen.
 ('D3', 'schuhe', ('schuhe',), 7100, 0.8, 50, 'Schuhe und Lederwaren Brandenburg 1993: 357 = 1 je rund 7 100 EW (HGZ 93, Tab. 3.1); volle Dichte wie Bekleidung (Lauf 3, WD26); zentrenrelevant – wie Bekleidung (80 % im Kern, WD29); vor der Bekleidung gesetzt, damit die Fußgängerzone gemischt wird (Fassung 7b, WD37)'),
 ('D3', 'klamotten', ('klamotten',), 2130, 0.8, 50, 'Bekleidung Brandenburg 1993: 1 190 Arbeitsstätten = 1 je rund 2 130 EW (HGZ 93, Tab. 3.1); volle Dichte seit Lauf 3 – Kundschaft aus dem Umland (Antwort d des Projektinhabers, daten/wirtschaft.json umland_d, WD26); zentrenrelevant – 80 % im Kern, dort ohne Mindestabstand (Antwort c), erst Fußgängerzone und Markt, dann Haupt- und Sammelstraßen, Gassen zuletzt (Fassung 7, Rundgang Lauf 4, WD33); 20 % an die Hauptstraßen der Vorstädte (WD29)'),
 ('D3', 'drogerie', ('drogerie',), 13000, 0.0, 150, 'Drogerieartikel Brandenburg 1993: 195 = 1 je rund 13 000 EW (HGZ-1/93 „Unternehmen“, Tab. 3.1, Spalte Arbeitsstätten nach dem Zweig des Unternehmens)'),
 ('D3', 'apotheke', ('apotheke',), 5000, 0.0, 150, 'Rostock 1997: 0,2 Apotheken je 1 000 EW = 1 je 5 000 (Sozialatlas Rostock, Karte II.3.3)'),
 # Lauf 2 (D6b, Bauzettel docs/plan/bauzettel-wohngebiet-ab.md) – angehängt, damit alle Stellen von D2/D3 und ihre Kennungen gleich bleiben.
 ('D6', 'reisebuero', ('reisebuero',), 6100, 0.3, 150, 'Nationalatlas BRD Bd. 10, S. 124–127 (IfL, um 1999/2000): „etwa 6100 Einwohner auf ein Reisebüro“ in beiden Teilen Deutschlands; keine amtliche Statistik; 30 % im Kern, ein Reisebüro für beide Plattenviertel (WD30)'),
 # Einwohner je Stelle None = nur Grundausstattung des Wohngebietszentrums: je Plattenviertel mindestens eine Stelle (WGZ_PLATTE_D), sonst keine neue.
 ('D6', 'post', ('post',), None, 0.0, 300, 'Wohngebietszentrum der Platte: Wohnkomplex für etwa 6 000 Menschen mit „Kaufhalle oder sogenannte Dienstleistungswürfel“ (MieterEcho 2018); Post im Würfel eigene Wahl WD24'),
 ('D6', 'baeckerei', ('baeckerei',), None, 0.0, 300, 'Wohngebietszentrum der Platte (MieterEcho 2018); Bäcker im Würfel eigene Wahl WD24'),
 ('D6', 'fleischer', ('fleischer',), None, 0.0, 100, 'Wohngebietszentrum der Platte (MieterEcho 2018); Fleischer im Würfel eigene Wahl WD24'),
 ('D6', 'kneipe', ('kneipe',), None, 0.0, 50, 'Wohngebietszentrum der Platte (MieterEcho 2018); Gaststätte im Würfel eigene Wahl WD24'),
 # Lauf 3 (Antwort f des Projektinhabers, Bauzettel docs/plan/bauzettel-antworten-ab.md): Eckläden – kleine Lebensmittelläden an Ecken von Wohnstraßen, nur im Altbau.
 # Abstand 150 m zu jedem Lebensmittelladen (Gruppe), Zahl 1 je 4 000 Bewohner der Altbau-Wohnviertel (eigene Wahl WD27).
 ('D6', 'eckladen', ('eckladen', 'supermarkt', 'discounter', 'kaufhalle', 'spaeti', 'baeckerei', 'fleischer'), 4000, 0.0, 150, 'Vorbild Konsum/HO-Verkaufsstelle: DDR-Durchschnitt 70 m² (IWH, Wirtschaft im Wandel 4/1998, S. 8, Fn. 5); 1989 rund 52 000 HO- und Konsum-Verkaufseinrichtungen mit 13 500 Gaststätten (Stat. Bundesamt, Sonderreihe DDR, Heft 21, S. 7–8); 1 je 4 000 im Jahr 1996 eigene Wahl WD27'),
 # AUSBAU-D Anfang (Lauf 5, 30.11.2026, Nachtauftrag 00:31; Bauzettel docs/plan/bauzettel-fachhandel-ab.md): Fleischer nach Dichte – angehängt, damit alle früheren Stellen und Kennungen gleich bleiben (LD14).
 # Bäcker bleiben 13 (Goldene Kruste, 13 Filialen, Monopol – Ladenliste v1, Entscheidung des Projektinhabers); Optiker und Buchläden passen schon (pruef_versorgung).
 ('D7', 'fleischer', ('fleischer',), 3700, 0.0, 150, '22 100 Meisterbetriebe des Fleischerhandwerks 1996 = 1 je rund 3 700 EW (Bund, ohne Filialen; heimischelandwirtschaft.de ohne eigene Quellenangabe – schwache Quelle); Untergrenze 1 je 5 570 (Einzelhandel mit Fleisch Brandenburg 1993, HGZ-3/93 Tab. 3.1, ohne Handwerk); Lage wie Fachhandel, 150 m gleicher Art (eigene Wahl WD38)'),
 # Lauf 5, N6 (Bauzettel docs/plan/bauzettel-fachhandel2-ab.md, WD48, Fassung 9b nach dem zweiten Prüfer): nur die Drogerie nach der Landdichte (HGZ-3/93, eigener Schwerpunkt);
 # Elektro und Getränke zurückgenommen – ihre Zahl hätte der Kern bestimmt (Rückrechnung wie WD9), Getränke landeten in Altstadt-Gassen
 ('D8', 'drogerie', ('drogerie',), 9039, 0.0, 150, 'Drogerie nach eigenem Schwerpunkt Brandenburg 1993: 281 = 1 je 9 039 (HGZ-3/93 „Arbeitsstätten“, Tab. 3.1, WZ 52.33.2; die D3-Zeile nutzt HGZ-1/93 „Unternehmen“: 195 = 1 je 13 000); der Kern trüge rund 18 (nur Gegenprobe, WD48)'),
 # AUSBAU-D Ende
]
STADT_DECKEL_D = {}   # Lauf 5 (N6): Deckel aus dem Kern – seit Fassung 9b leer (Rückrechnung, zweiter Prüfer N6-7); Mechanik bleibt für künftige Wahlen des Projektinhabers
ECKLADEN_GRUPPE_D, ECKLADEN_ABST_D = next((g_, a_) for _p, a, g_, _j, _k, a_, _q in VERSORGUNG_D if a == 'eckladen')   # Lauf 5: Gruppe und Abstand der Eckläden (eine Stelle, L23)
PAKETE_D = ('D2', 'D3', 'D6', 'D7', 'D8')  # welche Pakete der Spur D gebaut sind (D7: Lauf 5, Fleischer; D8: Lauf 5, N6)
WOHNVIERTEL_D = ('Platte Ost', 'Platte West', 'Altstadt', 'Nordvorstadt', 'Ostvorstadt', 'Bahnhofsviertel', 'Hafenvorstadt mit der Meile')   # Platte zuerst (Dienstleistungszentrum), dann der Kern
KERN_D = 'Altstadt'                  # Kern der Stadt (Markt mit Rathaus); SB10
KERN_BANK_D = ('geschaeftsbank', 'geschaeftsbank', 'geschaeftsbank', 'genossenschaft', 'geschaeftsbank', 'geschaeftsbank')   # Großbanken und Hauptstelle der Genossenschaftsbank am Markt (WD13)
KETTE_BANK_ABST_D = 250   # Lauf 6 (N11): Mindestabstand zweier Filialen der Sparkasse (eigene Wahl WD53; vorher 156 m an derselben Sammelstraße)
VORSTADT_BANK_D = ('sparkasse', 'sparkasse', 'genossenschaft')   # in den Vorstädten 2 : 1 – Sparkasse mit dem dichtesten Netz (WD7; Lauf 4 an der Bankstellenstatistik 2000 der neuen Länder geprüft)
POST_BANK_ABSTAND_D = 60             # Post nicht Wand an Wand mit einer Bank (Prüfer 3; eigene Wahl) – außer in der Platte: Dienstleistungszentrum mit Post und Sparkasse unter einem Dach
ECKE_D = ()                          # Fassung 3: auch Lebensmittelmärkte nicht an Ecken von Wohnstraßen – dort passt kein Markt ab 400 m² ins Erdgeschoss (zweiter Prüfer D3 A1)
NICHT_GESETZT_D = []                 # Stellen, für die kein Platz war (Ausgabe in laeden.json → nicht_gesetzt_d)
PLATZHALTER_D = {'bank': '[Bank %d]', 'post': '[Postamt %d]', 'supermarkt': '[Supermarkt %d]', 'klamotten': '[Bekleidung %d]', 'schuhe': '[Schuhe %d]', 'drogerie': '[Drogerie %d]',
                 'getraenke': '[Getränke %d]', 'apotheke': '[Apotheke %d]',
                 'reisebuero': '[Reisebüro %d]', 'baeckerei': '[Bäckerei %d]', 'fleischer': '[Fleischer %d]', 'kneipe': '[Gaststätte %d]',   # Lauf 2 (D6b)
                 'eckladen': '[Eckladen %d]',   # Lauf 3 (f)
                 'elektro': '[Elektro %d]'}     # Lauf 5 (N6)
# Lauf 3 (f): Altbau-Wohnviertel für Eckläden stehen in pruef_laeden.ECKLADEN_VIERTEL_D (eine Liste für Generator und Prüfung, Prüfer Lauf 3 Befund 13)
DECKEL_D = {'klamotten': {'Platte Ost': 0, 'Platte West': 0, 'Bahnhofsviertel': 0}, 'schuhe': {'Platte Ost': 0, 'Platte West': 0, 'Bahnhofsviertel': 0},
            'reisebuero': {'Platte Ost': 1, 'Platte West': 0}}   # Fassung 6: keine Bekleidung in Platte/Bahnhofsviertel; ein Reisebüro für beide Plattenviertel (WD29, WD30)


def verteile_d(gesamt, gewicht, deckel):
    """gesamt Stellen nach Gewicht auf die Schlüssel, höchstens deckel[k] je Schlüssel. Fassung 7b (zweiter Prüfer Fassung 7, Befund 5): erst die Schlüssel, deren Anteil
    den Deckel erreicht, auf den Deckel setzen (wiederholt), dann den Rest einmal nach größten Resten verteilen (vorher zweimal gerundet: Ostvorstadt 7 statt 6 Banken)."""
    n = {k: 0 for k in gewicht}; offen = dict(gewicht); rest = gesamt
    while offen and sum(offen.values()) > 0:
        s_ = sum(offen.values()); voll = [k for k in offen if rest * offen[k] / s_ >= deckel.get(k, 10 ** 6)]
        if not voll: break
        for k in voll: n[k] = deckel[k]; rest -= deckel[k]; offen.pop(k)
    if offen and rest > 0 and sum(offen.values()) > 0:
        s_ = sum(offen.values()); roh = {k: rest * w / s_ for k, w in offen.items()}
        for k in offen: n[k] = int(roh[k])
        for k in sorted(offen, key=lambda k: (-(roh[k] - int(roh[k])), k))[:rest - sum(int(roh[k]) for k in offen)]: n[k] += 1
    return n


def versorgung_d(LL, ziel, frei_kand, setze, neu, G, GP, BP, D, e, wert, klasse, frontpunkt, orte, ST):
    import numpy as np
    NF = json.load(open(BEWOHNER_D)); WG = set(NF['wohnhaus_grund'])
    EG_ = {int(g): f for g, f in json.load(open(FLAECHE_D))['vorderhaus_m2'].items()}            # Lauf 6 (N10)
    eg_ok = lambda i: EG_.get(i, 0.0) >= MIN_EG_D.get(art, 0)
    nach = collections.defaultdict(list)
    for x, y, b, v in NF['haeuser']: nach[v].append((x, y, b))
    bew = {v: sum(b for _, _, b in nach[v]) for v in WOHNVIERTEL_D}; bew_ges = sum(b for _, _, b, _ in NF['haeuser'])
    markt = orte['Markt mit Rathaus']; zentren = [markt, orte['Meile (Kneipen)']]
    for l in LL:                                                               # Gruppe der Banken des Bestands (Prüfer 17)
        if l['art'] == 'bank': l['gruppe'] = 'sparkasse' if l.get('name') == 'Schweinspart' else 'geschaeftsbank'
    nr = collections.Counter(); nr['post'] = sum(1 for l in LL if l['art'] == 'post')   # Platzhalter fortlaufend je Art: [Bank 1] …, [Postamt 2] … (Postamt 1 = Hauptpost)
    i_vor = [0]; i_kern = [0]
    HAUPT = shapely.union_all([LineString([(q[0], q[1]) for q in s_['p']]).buffer(max(s_.get('w', 0), 3) / 2 + s_.get('sw', 0) + 4) for s_ in ST.S if s_['kl'] in ('haupt', 'sammel', 'schnell')]); shapely.prepare(HAUPT)
    def haupt_lage(i):                                                          # an Haupt-/Sammel-/Schnellstraße: eigene Front oder Eckgrundstück an der Einmündung (Front an der Nebenstraße)
        # Fassung 7 (Rundgang Lauf 4, Befund 3): ohne den Kreis von 150 m um Markt und Meile (er machte jede Gasse zur Hauptlage); dafür die Fußgängerzone (WD33).
        # Fassung 7b (zweiter Prüfer Fassung 7, Befunde 1, 11): keine „Kante des Markts“ – jedes Haus mit Tür zum Markt liegt an der Fußgängerzone (gemessen an der Frontmitte)
        return klasse(i) in PL_HAUPTLAGE_KL_D or (G[i]['art'] == 'eck' and HAUPT.intersects(GP[i])) or G[i]['nutzung'] == 34
    for paket, art, gruppe, je_ew, kern_anteil, abst, quelle in VERSORGUNG_D:
        if paket not in PAKETE_D: continue
        if je_ew is None:                                                      # Lauf 2 (D6b): nur Grundausstattung des Wohngebietszentrums je Plattenviertel
            gesamt = kern = 0; soll = {v: (1 if v.startswith('Platte') else 0) for v in WOHNVIERTEL_D}
        else:
            if art == 'eckladen':                                                # Lauf 3 (f): nur Altbau-Wohnviertel, Zahl nach deren Bewohnern
                soll = {v: (round(bew[v] / je_ew) if v in PL_ECKLADEN_VIERTEL_D else 0) for v in WOHNVIERTEL_D}; kern = 0
            else:
              gesamt = min(round(bew_ges / je_ew), STADT_DECKEL_D.get((paket, art), 10 ** 6)); kern = round(gesamt * kern_anteil)   # Lauf 5 (N6): Deckel aus dem Kern (WD48)
              if paket == 'D8': gesamt -= sum(1 for l in LL if l['art'] in gruppe and l['viertel'] not in WOHNVIERTEL_D); kern = round(gesamt * kern_anteil)   # Lauf 5 (N6): Stellen außerhalb der Wohnviertel zählen mit (Getränkemarkt im Gewerbe)
              deck_ = dict(DECKEL_D.get(art) or {v: 1 for v in WOHNVIERTEL_D if v.startswith('Platte')})
              n_bhf_ = sum(1 for l in LL if l['art'] in gruppe and l['viertel'] == 'Bahnhofsviertel')   # Fassung 7b: im Bahnhofsviertel keine neuen Stellen (LD8, WD19) – sein Anteil geht an die übrigen Viertel
              deck_['Bahnhofsviertel'] = min(deck_.get('Bahnhofsviertel', 10 ** 6), n_bhf_)
              soll = verteile_d(gesamt, {v: bew[v] for v in WOHNVIERTEL_D}, deck_)
              if soll[KERN_D] < kern:                                              # Fassung 7 (Rundgang Befund 4): der Kernanteil deckt den Anteil der Altstadt, nicht zusätzlich (WD34)
                  soll = verteile_d(gesamt - kern, {v: bew[v] for v in WOHNVIERTEL_D if v != KERN_D}, deck_); soll[KERN_D] = kern
        S_ = lambda: [(l['x'], l['y'], l.get('block'), l.get('name'), l['art']) for l in LL if l['art'] in gruppe]
        def name_gruppe(im_kern):
            if art == 'baeckerei': return 'Goldene Kruste', None                  # Lauf 3: einzige Bäckerei ist die Kette (L13, O7), Filialen ≥ 300 m (L4)
            if art != 'bank': return None, None
            if im_kern: g_ = KERN_BANK_D[i_kern[0] % len(KERN_BANK_D)]; i_kern[0] += 1
            else: g_ = VORSTADT_BANK_D[i_vor[0] % len(VORSTADT_BANK_D)]; i_vor[0] += 1
            return ('Schweinspart' if g_ == 'sparkasse' else None), g_
        def setze_d(gid, name_, grp):
            if not name_: nr[art] += 1
            setze(gid, art, name=name_ or PLATZHALTER_D[art] % nr[art], marke=bool(name_), name_quelle=None if name_ else 'Platzhalter AUSBAU-D 29.11. (Name offen)', gruppe=grp, ausbau='D', quelle_d=quelle,
                  **({'flaeche_m2': int(min(200, max(80, round(GP[gid].area * 0.3))))} if art == 'eckladen' else {}))   # Fassung 6 (Prüfer Befund 12): Verkaufsfläche 80–200 m² (Antwort f), 30 % der Grundstücksfläche (eigene Wahl WD27)
        def nicht_gesetzt(v, grund):                                       # Stelle ohne Platz: Ziel zurück, aufschreiben (pruef_versorgung misst gegen das Soll aus den Quellen)
            ziel[v] -= 1; NICHT_GESETZT_D.append(dict(art=art, viertel=v, grund=grund))
        def frei(gid, name_):
            q = frontpunkt(gid)
            kern_frei = art in PL_KERN_FREI_D and viertel_d(gid) == KERN_D and markt.distance(q) <= PL_KERN_R_D    # Lauf 3 (c): Bekleidung/Schuhe im Kern ohne Mindestabstand
            if not kern_frei and any(math.dist((q.x, q.y), (s[0], s[1])) < abst for s in S_()): return False
            if name_ and any(s[2] == G[gid]['block'] and s[3] == name_ for s in S_()): return False                      # Kette nie doppelt im Block (L6)
            if name_ == 'Schweinspart' and any(s[3] == name_ and math.dist((q.x, q.y), (s[0], s[1])) < KETTE_BANK_ABST_D for s in S_()): return False   # Lauf 6 (N11, Rundgang-Prüfer Befund 4): zwei Sparkassen nie näher als 250 m (WD53)
            if art == 'post' and any(math.dist((q.x, q.y), (l['x'], l['y'])) < POST_BANK_ABSTAND_D for l in LL if l['art'] == 'bank'): return False
            if art == 'eckladen' and any(math.dist((q.x, q.y), (l['x'], l['y'])) < PL_ECK_KIOSK_D for l in LL if l['art'] in ('kiosk', 'getraenke') and not l.get('leer')): return False   # Fassung 6b (Prüfer 5): 80 m zu Kiosk/Getränke
            if art != 'eckladen' and art in ECKLADEN_GRUPPE_D and any(math.dist((q.x, q.y), (l['x'], l['y'])) < ECKLADEN_ABST_D for l in LL if l['art'] == 'eckladen'): return False   # Lauf 5 (N1): später gesetzte Lebensmittel (Fleischer D7) halten den Abstand der Eckläden (L23, WD31) – Eckladen bleibt der einzige Lebensmittelladen bis 150 m
            return True
        for v in WOHNVIERTEL_D:
            da = [l for l in LL if l['art'] in (('eckladen',) if art == 'eckladen' else gruppe) and l['viertel'] == v]   # Lauf 3 (f): Eckläden zählen nur sich
            n_neu = max(0, soll[v] - len(da)); ziel[v] = ziel.get(v, 0) + n_neu       # Ziel vor dem Setzen (Prüfung L2 vergleicht mit dem Ergebnis)
            n_kern = min(n_neu, max(0, kern - len(da))) if v == KERN_D else 0
            for k in range(n_kern):                                               # Kern: nächst dem Markt (SB10)
                name_, grp = name_gruppe(True)
                kand_ = sorted((i for i in frei_kand(v) if GP[i].area >= MIN_HAUS.get(art, 0) and i in WG and haupt_lage(i) and eg_ok(i)), key=lambda i: (round(GP[i].distance(markt), 1), i))
                if art in PL_KERN_FREI_D:                                            # Fassung 7 (Rundgang Befunde 1–2): erst Fußgängerzone und Markt, dann Haupt-/Sammelstraßen im Kern, Gassen zuletzt (WD33)
                    kand_ = sorted((i for i in frei_kand(v) if GP[i].area >= MIN_HAUS.get(art, 0) and i in WG and markt.distance(frontpunkt(i)) <= PL_KERN_R_D),
                                   key=lambda i: (PL_STUFE_D(klasse(i)), sum(1 for l in LL if l['art'] == art and math.dist((l['x'], l['y']), (frontpunkt(i).x, frontpunkt(i).y)) < PL_MISCH_R_D),
                                                  round(GP[i].distance(markt), 1), i))   # Fassung 7b (Prüfer Befund 4): gleiche Art nicht nebeneinander, solange es in der Stufe anders geht (WD37)
                g_ = next((i for i in kand_ if frei(i, name_)), None)
                if g_ is not None: setze_d(g_, name_, grp)
                else: nicht_gesetzt(v, 'kein Platz im Kern')
            if not n_neu - n_kern: continue
            P = np.array([(x, y) for x, y, _ in nach[v]]); W_ = np.array([b for _, _, b in nach[v]], float)
            for k in range(n_neu - n_kern):
                name_, grp = name_gruppe(False)
                S0 = S_(); dj = np.sqrt(((P[:, None, :] - np.array([(s[0], s[1]) for s in S0])[None, :, :]) ** 2).sum(-1)).min(1) if S0 else np.full(len(P), 5000.0)
                if v.startswith('Platte'):                                       # Erdgeschoss eines Riegels neben der Ladenzeile (wie laeden.py Schritt 5, Platte)
                    bl_ = min((bb for bb in D['bloecke'] if bb['viertel'] == v and bb['nutzung'] == 35), key=lambda bb: BP[bb['id']].distance(e)); B = BP[bl_['id']]; c = B.centroid
                    s0 = B.boundary.project(e); gesetzt = None
                    if name_ and any(s[2] == bl_['id'] and s[3] == name_ for s in S0): name_, grp = None, 'genossenschaft'          # Kette nie doppelt im Block (L6)
                    for off_ in [o for o_ in range(20, 600, 10) for o in (o_, -o_)]:
                        q = B.boundary.interpolate(s0 + off_); d_ = math.dist((q.x, q.y), (c.x, c.y)); pz = Point(q.x + (c.x - q.x) / d_ * 10, q.y + (c.y - q.y) / d_ * 10)
                        if any(Polygon(l['p']).buffer(2).contains(pz) for l in LL if l.get('p')) or any(pz.distance(Point(l['x'], l['y'])) < 8 for l in LL): continue
                        if any(math.dist((pz.x, pz.y), (s[0], s[1])) < abst for s in S0): continue                                   # Abstand am gesetzten Punkt (Prüfer 4)
                        if not any(Polygon(r_).distance(pz) <= 20 for r_ in NF['platte_riegel'].get(str(bl_['id']), [])): continue   # haeuser.py: bis 25 m im Riegel, sonst Pavillon (neue Form)
                        gesetzt = pz; break
                    if gesetzt is None: nicht_gesetzt(v, 'kein Platz am Riegel mit Abstand'); continue
                    if not name_: nr[art] += 1
                    neu(art, v, 'ladenzeile', gesetzt.x, gesetzt.y, block=bl_['id'], name=name_ or PLATZHALTER_D[art] % nr[art], marke=bool(name_), name_quelle=None if name_ else 'Platzhalter AUSBAU-D 29.11. (Name offen)',
                        bauform='Erdgeschoss eines Plattenbaus', gruppe=grp, ausbau='D', quelle_d=quelle)
                    continue
                for _versuch in range(2):                                     # Lauf 6 (N11): ohne Platz mit Sparkassen-Abstand → Genossenschaftsbank (wie in der Platte, L6)
                    best = None; klein_ = [0]
                    for i in frei_kand(v):
                        if art == 'eckladen':                                                    # Lauf 3 (f): nur Eckgrundstück an einer Wohnstraße, nicht an der Hauptlage
                            if not (i in WG and G[i]['art'] == 'eck' and klasse(i) == 'wohn' and not haupt_lage(i)): continue
                        elif art in PL_KERN_FREI_D and v == KERN_D and markt.distance(frontpunkt(i)) <= PL_KERN_R_D: continue   # Fassung 6: Vorstadt-Anteil nicht in den Kern
                        elif not (GP[i].area >= MIN_HAUS.get(art, 0) and i in WG and (haupt_lage(i) or (art in ECKE_D and G[i]['art'] == 'eck'))): continue   # nie im Bahnhofsviertel (nutzung 34): dort teilt haeuser.py die Blöcke nach den Läden neu (LD8)
                        elif not eg_ok(i): klein_[0] += frei(i, name_); continue       # Lauf 6 (N10): Markt nur mit Erdgeschoss ab 500 m² (WD51); gezählt, wenn nur die Größe fehlt (Grund unten)
                        if not frei(i, name_): continue
                        q = frontpunkt(i); dk = np.sqrt(((P - np.array([q.x, q.y])) ** 2).sum(1)); gewinn = float((W_ * (dj - np.minimum(dj, dk))).sum())
                        key = (round(gewinn, 3), round(wert(i), 4), -i)
                        if best is None or key > best[0]: best = (key, i)
                    if best is not None or not (art == 'bank' and name_): break
                    name_, grp = None, 'genossenschaft'
                if best is not None: setze_d(best[1], name_, grp)
                else: nicht_gesetzt(v, 'kein Haus ab %d m² Erdgeschoss an Haupt-/Sammelstraße mit Abstand (freie Stellen nur in kleineren Häusern: %d)' % (MIN_EG_D[art], klein_[0]) if klein_[0] else ('keine freie Ecke an einer Wohnstraße mit Abstand' if art == 'eckladen' else 'kein Platz an Haupt-/Sammelstraße mit Abstand'))   # Lauf 6 (zweiter Prüfer N10, Befund 8)
# AUSBAU-D Ende


def baue(D, K, L):
    SR = mp(D['strassenraum']); SRb = SR.buffer(0.3); shapely.prepare(SRb)
    RAND = shapely.union_all([LineString(r.coords) for q in flach(SR) if q.geom_type == 'Polygon' for r in [q.exterior, *q.interiors]])   # Grundstücksrand = Hinterkante des Gehwegs
    G = {g['id']: g for g in D['grundstuecke']}; GP = {i: mp(g['p']) for i, g in G.items()}
    BL = {b['id']: b for b in D['bloecke']}; BP = {i: mp(b['p']) for i, b in BL.items()}
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pruef_laeden as PL
    ST = PL.Strassen(K, SRb)
    orte = {o['n']: Point(o['p']) for o in L['orte']}; VP = {v['n']: Polygon(v['p']) for v in L['viertel'] if v.get('p') and len(v['p']) > 2}
    viertel = lambda gid: BL[G[gid]['block']].get('viertel')
    belegt = set(); LL = []; zaehl = collections.Counter()
    ziel = {v: round(BEWOHNER[v] / 1000 * JE_1000 * FAKTOR[v]) for v in BEWOHNER}; ziel.update(BETRIEBE)     # Ziel vor dem Setzen, unabhängig vom Ergebnis (Prüfer 23:04)
    def neu(art, v, lage, x, y, **kw):
        l = dict(id='L%03d' % (len(LL) + 1), art=art, viertel=v, lage=lage, x=round(x, 2), y=round(y, 2), name=kw.pop('name', None), marke=kw.pop('marke', False), leer=False, **kw)
        LL.append(l); zaehl[v] += 1; return l
    def frontpunkt(gid):
        P = GP[gid]; fr = P.boundary.intersection(SRb)
        ls = [l for l in getattr(fr, 'geoms', [fr]) if l.geom_type == 'LineString']
        q = max(ls, key=lambda l: l.length).interpolate(0.5, normalized=True) if ls else P.representative_point()
        c = P.representative_point(); return Point(q.x + (c.x - q.x) * 0.05, q.y + (c.y - q.y) * 0.05)
    def klasse(gid): return ST.von(gid, GP[gid])[1]
    def strasse(gid): return ST.von(gid, GP[gid])[0]
    def front(gid): return GP[gid].boundary.intersection(SRb).length

    # 1. eigene Bauformen (Bauzettel Schritt 2; „Alle wo es sinn macht“)
    def grund_bei(ort, nutz, min_m2, vs=None):
        k = [i for i, g in G.items() if g['nutzung'] in nutz and g['art'] != 'hof' and i not in belegt and GP[i].area >= min_m2 and front(i) >= 8 and (vs is None or viertel(i) in vs)]
        return min(k, key=lambda i: GP[i].distance(ort)) if k else None
    def auf_grund(art, gid, **kw):
        belegt.add(gid); P = GP[gid]; c = P.representative_point()
        return neu(art, viertel(gid), 'eigener_bau', c.x, c.y, grund=gid, block=G[gid]['block'], strasse=strasse(gid), p=ring(max(getattr(P, 'geoms', [P]), key=lambda q: q.area).simplify(0.2)), **kw)
    g = grund_bei(orte['Baumarkt'], (36,), 3000); auf_grund('baumarkt', g, name='Halbe Sachen', marke=True, bauform='Halle mit Parkplatz und Gartencenter-Zaun')
    g = grund_bei(orte['Baumarkt'], (36,), 1200); auf_grund('autohaendler', g, name='Fast wie neu', marke=True, bauform='Platz mit Fahnen, Container als Büro')
    g = grund_bei(orte['Baumarkt'], (36,), 900); auf_grund('getraenkemarkt', g, bauform='Flachbau mit Rampe')
    for ort_ in ('Baumarkt', 'Endstelle und Kaufhalle'):                      # Tankstelle an einer Hauptstraße am Stadtrand (zwei, eigene Wahl)
        k = [i for i, gg in G.items() if gg['nutzung'] in (31, 36) and gg['art'] == 'eck' and i not in belegt and GP[i].area >= 600 and klasse(i) in ('haupt', 'sammel', 'schnell')]
        g = min(k, key=lambda i: GP[i].distance(orte[ort_])); auf_grund('tankstelle', g, name='Deutsche Wüste', marke=True, bauform='weit auskragendes Dach über den Zapfsäulen, kleines Kassenhaus')
    g = grund_bei(orte['Fischhafen'], (37, 38), 600); auf_grund('fischhalle', g, bauform='Halle am Kai')
    for n_, ort_, vs in (('Zum Blauen Peter', orte['Fähre'], ('Stadthafen',)), ('Klabautermann', orte['Hafenkneipe'], ('Hafen West',))):
        k = [i for i, gg in G.items() if viertel(i) in vs and gg['art'] != 'hof' and i not in belegt and front(i) >= 6]
        g = min(k, key=lambda i: GP[i].distance(ort_)); belegt.add(g); q = frontpunkt(g)
        neu('hafenkneipe', viertel(g), 'haus', q.x, q.y, grund=g, block=G[g]['block'], strasse=strasse(g), name=n_, name_quelle='ladenliste-v1 Abschnitt 2')
    # Club im Hinterhaus an der Meile
    k = [i for i, gg in G.items() if gg['art'] == 'hof' and viertel(i) == 'Hafenvorstadt mit der Meile' and GP[i].area >= 150 and front(i) >= 3]
    if k:
        g = min(k, key=lambda i: GP[i].distance(orte['Meile (Kneipen)'])); belegt.add(g); c = GP[g].representative_point()
        neu('club', viertel(g), 'eigener_bau', c.x, c.y, grund=g, block=G[g]['block'], p=ring(max(getattr(GP[g], 'geoms', [GP[g]]), key=lambda q: q.area)), name='Speckschüttler', marke=False, name_quelle='ladenliste-v1 Abschnitt 0', bauform='Hinterhaus mit Hof')
    # Kaufhalle Saufland in Platte West, an der Seite zur Endstelle (Bauzettel: freistehender Flachbau mit Anlieferung und Vorplatz)
    e = orte['Endstelle und Kaufhalle']
    for vname, art, name, bau, groesse in (('Platte West', 'kaufhalle', 'Saufland', 'freistehender Flachbau mit Anlieferung und Vorplatz', (45, 30)),):
        b = min((bb for bb in D['bloecke'] if bb['viertel'] == vname and bb['nutzung'] == 35), key=lambda bb: BP[bb['id']].distance(e)); B = BP[b['id']]
        q = B.boundary.interpolate(B.boundary.project(e)); c = B.centroid; d = math.dist((q.x, q.y), (c.x, c.y)); u = ((c.x - q.x) / d, (c.y - q.y) / d)
        m = Point(q.x + u[0] * (groesse[1] / 2 + 8), q.y + u[1] * (groesse[1] / 2 + 8)); ang = math.degrees(math.atan2(u[1], u[0])) + 90
        for schritt_ in range(40):                                          # so weit ins Innere, bis der Bau mit 4 m Abstand im Block liegt
            Q = affinity.rotate(box(m.x - groesse[0] / 2, m.y - groesse[1] / 2, m.x + groesse[0] / 2, m.y + groesse[1] / 2), ang, origin=m)
            if B.buffer(-3).contains(Q): break                               # am Rand zur Endstelle (Anlieferung, Vorplatz); die Riegel weichen beim Hausbau aus
            m = Point(m.x + u[0] * 2, m.y + u[1] * 2)
        neu(art, vname, 'flaeche', m.x, m.y, block=b['id'], p=ring(Q), name=name, marke=True, bauform=bau)
    # Ladenzeile im Erdgeschoss eines Plattenbaus in Platte Ost (Bauzettel: Fetto, Penner, Zeh & Haar, Arschlecker) – Lage als Punkte am Block zur Endstelle
    b = min((bb for bb in D['bloecke'] if bb['viertel'] == 'Platte Ost' and bb['nutzung'] == 35), key=lambda bb: BP[bb['id']].distance(e)); B = BP[b['id']]
    s0 = B.boundary.project(e)
    for name in ('Fetto', 'Penner'):                                        # Discounter als eigener Flachbau am Blockrand an einer Straße, nahe beieinander („Platte, nahe Penner“)
        best_ = None
        for ds_ in range(0, int(B.boundary.length), 8):
            q = B.boundary.interpolate(s0 - 30 - ds_); c = B.centroid; d = math.dist((q.x, q.y), (c.x, c.y)); u = ((c.x - q.x) / d, (c.y - q.y) / d)
            m = Point(q.x + u[0] * 15, q.y + u[1] * 15); ang = math.degrees(math.atan2(u[1], u[0])) + 90
            Q = affinity.rotate(box(m.x - 17.5, m.y - 11, m.x + 17.5, m.y + 11), ang, origin=m)
            if B.buffer(-3).contains(Q) and not any(Polygon(l['p']).buffer(6).intersects(Q) for l in LL if l.get('p')) and ST.zufahrt(Q)[0] <= 20: best_ = (m, Q); break
        if best_: m, Q = best_; neu('discounter', 'Platte Ost', 'flaeche', m.x, m.y, block=b['id'], p=ring(Q), name=name, marke=True, bauform='Flachbau mit Parkplatz (Discounter der Nachwendezeit)')
    for k_, (art, name) in enumerate((('klamotten', 'Zeh & Haar'), ('drogerie', 'Arschlecker'))):
        q = B.boundary.interpolate(s0 + 20 + 14 * k_); c = B.centroid; d = math.dist((q.x, q.y), (c.x, c.y))
        neu(art, 'Platte Ost', 'ladenzeile', q.x + (c.x - q.x) / d * 10, q.y + (c.y - q.y) / d * 10, block=b['id'], name=name, marke=True, bauform='Ladenzeile im Erdgeschoss eines Plattenbaus')
    for vname, art, name in (('Platte Ost', 'jugendtreff', 'Pisser'),):        # lage.json: Jugendtreff in Platte Ost
        b = max((bb for bb in D['bloecke'] if bb['viertel'] == vname and bb['nutzung'] == 35), key=lambda bb: BP[bb['id']].distance(e)); B = BP[b['id']]
        q = B.boundary.interpolate(B.boundary.project(B.centroid)); d = q.distance(B.centroid); c = Point(q.x + (B.centroid.x - q.x) / d * 25, q.y + (B.centroid.y - q.y) / d * 25)   # 25 m vom Rand: hinter den Riegeln, nah am Weg
        neu(art, vname, 'flaeche', c.x, c.y, block=b['id'], p=ring(box(c.x - 6, c.y - 4, c.x + 6, c.y + 4)), name=name, name_quelle='ladenliste-v1 Abschnitt 0', bauform='Baracke im Hof')
    # Gaststätte im Schalenbau im Volkspark (Bauzettel: Hyparschale, Vorbild Müther) und Fitness „Alles Natur Bruder“ auf der Brache
    W_ = next(Polygon(w['p']) for w in L['wasser'] if w['n'] == 'Stadtteich'); GRUEN0 = shapely.union_all([shapely.make_valid(Polygon(r[0], r[1:])) for r in D['gruen']])
    x0, y0, x1, y1 = W_.buffer(40).bounds
    um = [Point(x0 + i * 3, y0 + j * 3) for i in range(int((x1 - x0) / 3) + 1) for j in range(int((y1 - y0) / 3) + 1)]
    um = [q for q in um if 14 <= q.distance(W_) <= 30 and GRUEN0.buffer(-12).contains(q)]
    if um:                                                                   # Gaststätte im Schalenbau am Stadtteich (Bauzettel: „am Wasser“, Vorbild Müther)
        c = min(um, key=lambda q: q.distance(W_)); vn = next((v for v, P_ in VP.items() if P_.contains(c)), 'Ostvorstadt')
        neu('gaststaette_schale', vn, 'flaeche_frei', c.x, c.y, p=ring(box(c.x - 11, c.y - 11, c.x + 11, c.y + 11)), bauform='geschwungenes Betondach (Hyparschale) am Teich')
    if 'Volkspark' in VP:
        x0, y0, x1, y1 = VP['Volkspark'].bounds
        punkte = [Point(x0 + i * 5, y0 + j * 5) for i in range(int((x1 - x0) / 5) + 1) for j in range(int((y1 - y0) / 5) + 1)]
        GRUEN = shapely.union_all([shapely.make_valid(Polygon(r[0], r[1:])) for r in D['gruen']]).buffer(-12)      # im Grün, 12 m vom Rand (Wege und Straße liegen außerhalb)
        c = min((q for q in punkte if VP['Volkspark'].contains(q) and GRUEN.contains(q)), key=lambda q: abs(q.distance(e) - 150))      # rund 150 m von der Endstelle im Park (eigene Wahl)
    if 'Brache' in VP:
        c = orte['Festplatz']; neu('fitness', 'Brache', 'flaeche_frei', c.x + 40, c.y, p=ring(box(c.x + 30, c.y - 8, c.x + 50, c.y + 8)), name='Alles Natur Bruder', name_quelle='ladenliste-v1 Abschnitt 0', bauform='Halle aus Wellblech')
        h_ = orte['Hochbunker']; neu('schrottplatz', 'Brache', 'flaeche_frei', h_.x + 45, h_.y, p=ring(box(h_.x + 30, h_.y - 15, h_.x + 60, h_.y + 15)), bauform='Platz mit Zaun und Presse')
        fahr = shapely.union_all([LineString([(q[0], q[1]) for q in s_['p']]).buffer(max(s_.get('w', 0), 3) / 2 + s_.get('sw', 0)) for s_ in ST.S])
        best_ = None                                                          # SHNIDL am Festplatz (Feld → Brache): nicht auf Weg oder Fahrbahn, höchstens 20 m von einer befahrbaren Straße
        for dx_ in range(-120, 121, 6):
            for dy_ in range(-120, 121, 6):
                Q = box(c.x + dx_ - 20, c.y + dy_ - 12, c.x + dx_ + 20, c.y + dy_ + 12)
                if Q.intersects(fahr) or not VP['Brache'].contains(Q) or any(Q.intersects(GP[i]) for i in G if GP[i].distance(Q) < 1) or any(Polygon(l['p']).buffer(4).intersects(Q) for l in LL if l.get('p')): continue
                dz = min(Q.distance(LineString([(q[0], q[1]) for q in s_['p']])) for s_ in ST.S if s_['kl'] in ('wohn', 'sammel', 'haupt', 'schnell'))
                if dz <= 20 + 6 and (best_ is None or Q.centroid.distance(c) < best_[1].centroid.distance(c)): best_ = (dz, Q)
        if best_: Q = best_[1]; neu('supermarkt', 'Brache', 'flaeche_frei', Q.centroid.x, Q.centroid.y, p=ring(Q), name='SHNIDL', marke=True, bauform='Flachbau mit Parkplatz (Discounter der Nachwendezeit)')

    # 2. freistehende Buden am Gehweg (O7: Currywurst-Stände sind eigene kleine Bauten; HO-Kiosk)
    def am_gehweg(pt):
        q = shapely.ops.nearest_points(RAND, pt)[0]
        for f in (2.0, 1.5, 1.0):                                           # 2 m in den Straßenraum hinein
            for dx, dy in ((f, 0), (-f, 0), (0, f), (0, -f)):
                p = Point(q.x + dx, q.y + dy)
                if SR.contains(p): return p
        return q
    for art, ort_, v in (('currywurst', 'Markt mit Rathaus', 'Altstadt'), ('currywurst', 'Bahnhof (Ankunft mit nichts)', 'Bahnhofsviertel'), ('currywurst', 'Meile (Kneipen)', 'Hafenvorstadt mit der Meile'),
                         ('currywurst', 'Fähre', 'Stadthafen'), ('currywurst', 'Baumarkt', 'Gewerbe am Güterbahnhof'), ('currywurst', 'Endstelle und Kaufhalle', 'Platte Ost'),
                         ('kiosk', 'Bahnhof (Ankunft mit nichts)', 'Bahnhofsviertel'), ('kiosk', 'Fähre', 'Stadthafen'), ('currywurst', 'Platz der Korbfreunde', 'Altstadt'), ('currywurst', 'Festplatz', 'Brache'), ('kiosk', 'Endstelle und Kaufhalle', 'Volkspark')):
        breit = ST.bude_ok                                                    # Gehweg ab 4 m, Fußgängerzone ab 6 m (Prüfer 23:22)
        o_ = orte[ort_]; kand_ = []
        for r_ in (20, 40, 60, 80, 100, 130, 160, 200):
            for w_ in range(0, 360, 15):
                q_ = am_gehweg(Point(o_.x + r_ * math.cos(math.radians(w_)), o_.y + r_ * math.sin(math.radians(w_))))
                if breit(q_) and not any(math.dist((q_.x, q_.y), (l['x'], l['y'])) < 10 for l in LL) and not any(Polygon(l['p']).buffer(3).contains(q_) for l in LL if l.get('p')): kand_.append(q_)
            if kand_: break
        p = min(kand_, key=lambda q_: q_.distance(o_)) if kand_ else am_gehweg(o_)
        neu(art, v, 'frei', p.x, p.y, bauform='freistehende Bude')


    # Kandidaten in normalen Häusern
    zentren = [orte['Markt mit Rathaus'], orte['Meile (Kneipen)']]
    def wert(gid):
        g = G[gid]; k = klasse(gid); w = {'haupt': 3, 'schnell': 2.5, 'sammel': 2}.get(k, 0) + (1.5 if g['art'] == 'eck' else 0)
        z = min(c.distance(GP[gid]) for c in zentren)
        if z < 150: w += 2 * (1 - z / 150) + 1
        return w + wuerfel(gid, 'w') * 0.3
    def ok_lage(gid):
        g = G[gid]; z = min(c.distance(GP[gid]) for c in zentren)
        return g['art'] == 'eck' or klasse(gid) in ('haupt', 'sammel', 'schnell') or z <= 150 or g['nutzung'] == 34
    kand = {v: [] for v in ziel}
    for i, g in G.items():
        if g['art'] == 'hof' or g['nutzung'] not in (30, 31, 32, 34, 36, 37, 38) or i in belegt or front(i) < 4: continue
        v = viertel(i)
        if v in kand and (ok_lage(i) or g['nutzung'] in (36, 37, 38)): kand[v].append(i)
    je_str = collections.Counter(l.get('strasse') for l in LL if l.get('strasse')); je_block = collections.Counter()
    def setze(gid, art, **kw):
        g = G[gid]; belegt.add(gid); q = frontpunkt(gid); s = strasse(gid)
        je_str[s] += g['nutzung'] not in (36, 37, 38); je_block[g['block']] += 1
        if g['nutzung'] == 34:                                             # Bahnhofsviertel: ein Grundstück je Block – Laden an der Blockecke (bis zu zwei je Block)
            P = GP[gid]; ecken = [Point(c) for c in max(getattr(P, 'geoms', [P]), key=lambda q_: q_.area).simplify(2.0).exterior.coords[:-1]]
            schon = [Point(l['x'], l['y']) for l in LL if l.get('block') == g['block']]
            q = max(ecken, key=lambda e_: min([e_.distance(x) for x in schon] or [0]) + 0.001 * e_.distance(P.centroid)) if schon else ecken[0]   # zweite Ecke: die weiteste von der ersten
            c = P.centroid; d = q.distance(c); q = Point(q.x + (c.x - q.x) / d * 4, q.y + (c.y - q.y) / d * 4)
            if je_block[g['block']] < 2: belegt.discard(gid)
        return neu(art, viertel(gid), 'haus', q.x, q.y, grund=gid, block=g['block'], strasse=s, **kw)
    def frei_kand(v, nutz=(30, 31, 32, 34), cap=None):                    # AUSBAU-D: cap = Obergrenze je Straße (Lauf 3, Antwort b); ohne cap wie vorher 12
        # AUSBAU-D Anfang (Lauf 5, N4: Bestand-Generator frei_kand – Ausnahme nur für „Meile“/„Markt“ selbst; Wirkung heute byte-gleich, Bauzettel docs/plan/bauzettel-obergrenze-meile-ab.md)
        meile_markt = lambda s: s and PL.frei_strasse(s)                     # AUSBAU-D Lauf 5 (N4): nur „Meile“/„Markt“ selbst, nicht die Nebenstraßen „Hafenvorstadt mit der Meile, …“ (vorher Teilwort)
        # AUSBAU-D Ende
        return sorted([i for i in kand[v] if i not in belegt and G[i]['nutzung'] in nutz and (G[i]['nutzung'] in (36, 37, 38) or je_str[strasse(i)] < (cap(strasse(i)) if cap else 12) or meile_markt(strasse(i)))], key=lambda i: -wert(i))

    # 3. Ketten und benannte Einzelläden: die besten Lagen
    for art, name, v in KETTEN:
        k = [i for i in frei_kand(v) if not any(l.get('name') == name and l.get('block') == G[i]['block'] for l in LL) and GP[i].area >= MIN_HAUS.get(art, 0)]
        setze(k[0], art, name=name, marke=True)
    for art, name, v in EINZEL_BENANNT:
        setze([i for i in frei_kand(v) if GP[i].area >= MIN_HAUS.get(art, 0)][0], art, name=name, name_quelle='ladenliste-v1 Abschnitt 0/2')

    # 4. Bäckerei-Kette Goldene Kruste: 13 Filialen (entschieden), je Wohngebiet, mindestens 300 m auseinander – weitester Punkt zuerst
    wohnv = ['Altstadt', 'Nordvorstadt', 'Ostvorstadt', 'Hafenvorstadt mit der Meile', 'Bahnhofsviertel']
    pool = [i for v in wohnv for i in frei_kand(v)]; fil = []
    wohnbl = [BP[b['id']].centroid for b in D['bloecke'] if b['nutzung'] in (30, 31, 32, 33, 34)]
    while len(fil) < 13 and pool:
        def gewinn(i):
            p = frontpunkt(i)
            if any(p.distance(Point(l['x'], l['y'])) < 310 for l in fil): return -1
            return sum(1 for w in wohnbl if w.distance(p) <= 350 and all(w.distance(Point(l['x'], l['y'])) > 350 for l in fil))
        i = max(pool, key=gewinn)
        if gewinn(i) <= 0: break
        fil.append(setze(i, 'baeckerei', name='Goldene Kruste', marke=True)); pool.remove(i)
    # Platte: Bäckerei-Filiale in der Ladenzeile bzw. an der Kaufhalle
    for vname in ('Platte West', 'Platte Ost'):
        b = min((bb for bb in D['bloecke'] if bb['viertel'] == vname and bb['nutzung'] == 35), key=lambda bb: BP[bb['id']].distance(e)); B = BP[b['id']]
        q = B.boundary.interpolate(B.boundary.project(e) - 25); c = B.centroid; d = math.dist((q.x, q.y), (c.x, c.y))
        if all(math.dist((q.x, q.y), (l['x'], l['y'])) >= 310 for l in fil): fil.append(neu('baeckerei', vname, 'ladenzeile', q.x + (c.x - q.x) / d * 10, q.y + (c.y - q.y) / d * 10, block=b['id'], name='Goldene Kruste', marke=True, bauform='Erdgeschoss eines Plattenbaus'))

    # 5. übrige Läden nach Mischung, bis das Ziel je Viertel erreicht ist (Wohngebiete) bzw. Betriebe (Gewerbe, Hafen)
    namen = {a: list(n) for a, n in NAMEN.items()}
    for l in LL:
        if l.get('name') and l['art'] in namen and l['name'] in namen[l['art']]: namen[l['art']].remove(l['name'])
    def name_fuer(art, v):
        n = namen.get(art, [])
        for x in n:
            bz = BEZUG.get(x)
            if bz and bz in v: n.remove(x); return x
        for x in n:
            if x not in BEZUG: n.remove(x); return x
        return None
    for v, mix in list(MISCHUNG.items()) + list(MISCHUNG_BETRIEB.items()):
        rest = ziel[v] - zaehl[v]
        if rest <= 0: continue
        ges = sum(mix.values()); arten = []
        anteile = sorted(((a, rest * w / ges) for a, w in mix.items()), key=lambda t: -(t[1] - int(t[1])))
        arten = [a for a, x in anteile for _ in range(int(x))]
        arten += [a for a, _ in anteile[:rest - len(arten)]]
        nutz = (36, 37, 38) if v in MISCHUNG_BETRIEB else (30, 31, 32, 34)
        if v.startswith('Platte'):                                           # Platte: Läden als Punkte im Erdgeschoss der Riegel am Block zur Endstelle
            bl_ = sorted((bb for bb in D['bloecke'] if bb['viertel'] == v and bb['nutzung'] == 35), key=lambda bb: BP[bb['id']].distance(e))
            for k_, art in enumerate(arten):
                B = BP[bl_[k_ % len(bl_)]['id']]; off_ = 82 + 60 * (k_ // len(bl_)); c = B.centroid
                while True:                                                       # nicht in einem eigenen Bau und nicht neben einem anderen Laden
                    q = B.boundary.interpolate(B.boundary.project(e) + off_); d = math.dist((q.x, q.y), (c.x, c.y)); pz = Point(q.x + (c.x - q.x) / d * 10, q.y + (c.y - q.y) / d * 10)
                    if not any(Polygon(l['p']).buffer(2).contains(pz) for l in LL if l.get('p')) and all(pz.distance(Point(l['x'], l['y'])) >= 8 for l in LL): break
                    off_ += 10
                n_ = name_fuer(art, 'Platte'); neu(art, v, 'ladenzeile', q.x + (c.x - q.x) / d * 10, q.y + (c.y - q.y) / d * 10, block=bl_[k_ % len(bl_)]['id'], name=n_, name_quelle='ladenliste-v1 Abschnitt 2' if n_ else None, bauform='Erdgeschoss eines Plattenbaus')
            continue
        for art in sorted(arten, key=lambda a: -('supermarkt' in a or 'klamotten' in a)):
            if art in ('werkstatt', 'lager', 'schlosserei') and nutz == (30, 31, 32, 34):    # im Wohnviertel nur im Hof (Hof-Grundstück mit Gang, Prüfer 23:04)
                k = sorted([i for i, g_ in G.items() if g_['art'] == 'hof' and viertel(i) == v and i not in belegt and front(i) >= 3 and je_str[strasse(i)] < 12], key=lambda i: -GP[i].area)
            else:
                k = frei_kand(v, nutz)                                           # jedes Mal neu: Obergrenze je Straße, Bahnhofsviertel zwei je Block
            k = [i for i in k if GP[i].area >= MIN_HAUS.get(art, 0) or G[i]['nutzung'] == 34]
            k = [i for i in k if all(math.dist((frontpunkt(i).x, frontpunkt(i).y), (l['x'], l['y'])) >= 55 for l in LL if l['art'] == art and not l.get('marke'))] if not (art == 'kneipe' and v == 'Hafenvorstadt mit der Meile') else k   # gleiche Art 50 m auseinander
            if not k: continue
            n_ = name_fuer(art, v); setze(k[0], art, name=n_, name_quelle='ladenliste-v1 Abschnitt 2' if n_ else None)

    # 6. ein paar leere Läden (Antwort 22:48 „Ein paar am Anfang nur“): 5 % der Einzelläden in normalen Häusern, fest je Grundstück
    einzel = [l for l in LL if l['lage'] == 'haus' and not l.get('marke') and not l.get('name')]
    im_haus = [l for l in LL if l['lage'] == 'haus']
    for l in sorted(einzel, key=lambda l: wuerfel(l['grund'], 'leer'))[:max(2, round(0.05 * len(im_haus)))]:
        l.update(leer=True, art_vorher=l['art'], art='leer')
    # AUSBAU-D Anfang (Spur D Stadtdesign, Auftrag 2026-11-29-1537-stadtdesign; Bauzettel docs/plan/bauzettel-banken-ab.md, -lebensmittel-ab.md)
    # Vorbild: SB10 (Läden an Hauptstraßen und Ecken; Dichte fällt vom Zentrum). Nach den bestehenden 342 Läden, damit deren Lage, Kennung und Leerstand gleich bleiben.
    global viertel_d, PL_ECK_KIOSK_D, PL_KERN_FREI_D, PL_KERN_R_D, PL_ECKLADEN_VIERTEL_D; viertel_d = viertel; PL_KERN_FREI_D = PL.KERN_FREI_D; PL_KERN_R_D = PL.KERN_R_D   # Lauf 3 (c)
    PL_ECKLADEN_VIERTEL_D = PL.ECKLADEN_VIERTEL_D; PL_ECK_KIOSK_D = PL.ECK_KIOSK_D                                                                                                         # Fassung 6
    global PL_HAUPTLAGE_KL_D, PL_STUFE_D, PL_MISCH_R_D; PL_HAUPTLAGE_KL_D = PL.HAUPTLAGE_KL_D; PL_STUFE_D = PL.stufe_kern_d; PL_MISCH_R_D = PL.MISCH_R_D                               # Fassung 7/7b (Rundgang)
    versorgung_d(LL, ziel, lambda v, **kw: frei_kand(v, cap=lambda s_: PL.obergrenze_d(s_, K), **kw), setze, neu, G, GP, BP, D, e, wert, klasse, frontpunkt, orte, ST)   # Lauf 3 (b): Obergrenze je 100 m an Hauptstraßen
    # AUSBAU-D Ende
    namen_vergeben(LL)
    return dict(stand='art/karte3/geo/stand-l2.json', ziel=ziel, nicht_gesetzt_d=NICHT_GESETZT_D,   # AUSBAU-D
                ziel_rechnung=dict(je_1000=JE_1000, faktor=FAKTOR, bewohner=BEWOHNER, betriebe=BETRIEBE), laeden=LL)

if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1]; os.makedirs(aus, exist_ok=True)
    D = json.load(open('art/karte3/geo/stand-l2.json')); K = json.load(open('art/karte3/karte.json')); L = json.load(open('art/karte3/lage.json'))
    LD = baue(D, K, L); json.dump(LD, open(os.path.join(aus, 'laeden.json'), 'w'), ensure_ascii=False, indent=0)
    c = collections.Counter(l['viertel'] for l in LD['laeden'])
    print(json.dumps(dict(gesamt=len(LD['laeden']), je_viertel=dict(c), ziel=LD['ziel'], je_lage=dict(collections.Counter(l['lage'] for l in LD['laeden'])),
                          leer=sum(1 for l in LD['laeden'] if l['leer'])), ensure_ascii=False))
