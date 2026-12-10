# THE BLOCK – Bau der Grundfassung (Auftrag 2026-12-10-1357-systeme-raus): nur Stadt, Häuser, Licht; keine Spielsysteme.
# Setzt wie tools/karte3/haeuser_probe.py die Körper aus haeuser.json in eine Kopie der Karte (art/karte3/l3) samt Sprungpunkten der Stadt,
# und baut dann mit tools/grund/grund_welt.py (liest keine Systemdateien) und dem schlanken Motor tools/grund/grund_motor.html.
"""Aufruf: python3 tools/grund/grund_bau.py [<haeuser.json>] [<arbeitsordner>] [--aus dist/der-block-fundament.html]   Kartenrunde: art/karte3/kartenrunde-s1/haeuser.json … --aus dist/der-block-kartenrunde-s1.html   (Ziel seit dem Fundament, 10.12.: die Datei der Grundfassung wird nicht überschrieben)"""
import math, json, os, sys, shutil, subprocess
from shapely.geometry import Point, Polygon, MultiPolygon
import shapely.ops
SOLL = {'altstadt': 'Altstadt (Block 224 und Nachbarn), Probe 7: kein Haus tiefer als 16 m, jeder Block mit Hof; Durchgang 1,5 m an der Hausseite, alte Einfahrt von Hand 2,5 m; Eckhäuser: Dach als Band entlang der Front, an der Ecke auf Gehrung geschnitten, was kein sauberes Dach wird, ist Dachterrasse für die Wohnungen am Nebenhaus; Durchgang 1,5 × 2,4 m.',
        'markt': 'Altstadt am Markt, Probe 7: Eckhäuser ab 200 m² in zwei Flügeln, kleine als ein Körper; Platzhalter auf der Rathaus-Fläche.',
        'gruender': 'Gründerzeit, Probe 7: Vorderhäuser 4–5 Geschosse, höchstens 16 m tief; Seitenflügel ab 30 m Grundstückstiefe; Eckhäuser in zwei Flügeln.',
        'hand249': 'Block 249 von Hand, Probe 7: die Punkte von Hand sind Hoftore (kein Haus davor); Hof ohne Haus.',
        'wohnhof': 'Bahnhofsviertel als Blockrand, Probe 7: Einfahrt für Autos 3,5 × 3,6 m an der Hausseite (Quelle: Richtlinie Flächen für die Feuerwehr) – hindurchfahren bzw. -gehen.',
        'platte': 'Platte Ost, Probe 7: zwei Höfe aus je vier Riegeln (5–6 Geschosse, Ecklücken 8 m), 24 m zwischen den Höfen; Hochhausgruppe zur Endstelle: drei vorn (das mit 18 Geschossen der Endstelle am nächsten), zwei dahinter, 22–25 m Abstand. kurze Parktaschen mit je eigener Zufahrt, Spielplatz und Kiosk stehen nur im Planbild.'}
if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
    a = sys.argv[1:]; aus = a[a.index('--aus') + 1] if '--aus' in a else 'dist/der-block-fundament.html'; a = [x for x in a if x not in ('--aus', aus)]
    H = json.load(open(a[0] if a else 'art/karte3/stadt-haeuser/haeuser.json')); ord_ = a[1] if len(a) > 1 else '/tmp/grundfassung-ordner'
    shutil.rmtree(ord_, ignore_errors=True); shutil.copytree('art/karte3/l3', ord_)
    K = json.load(open(os.path.join(ord_, 'karte.json'))); D = json.load(open('art/karte3/geo/stand-l2.json'))
    SR = MultiPolygon([Polygon(r[0], r[1:]) for r in D['strassenraum']]).buffer(-2.5)          # Sprungpunkt mitten auf dem Gehweg oder der Fahrbahn
    if H.get('ersetzt'): K['koerper'] = [b for b in K['koerper'] if b.get('n') not in H['ersetzt']]     # Platzhalter, die ein Sonderbau ersetzt (Bahnhof, Auftrag 2026-11-18-1847)
    for k in H['koerper']:
        K['koerper'].append(dict(n=k['haus'], haus=k['haus'], art=k['art'], p=k['p'], unten=k['unten'], oben=k['oben'], stock=k['stock'], dach=k['dach'], k=k.get('k', 1) if k.get('teil') == 'kartenrunde' else 1,   # Kartenrunde: Gerüst begehbar (k = 0)
                                 **({'f': k['f'], 'fr': k['fr'], 'fn': k['fn'], **({'fh': k['fh']} if k.get('fh') else {})} if k.get('f') and len(k['p']) == 4 and not k.get('r3') else {}), **({'r3': k['r3']} if k.get('r3') else {})))
        if k.get('f') and len(k['p']) != 4 and k.get('dachp') and not k.get('r3'):         # der Motor baut das Satteldach nur auf vier Punkten: Dach als eigener flacher Körper auf den Wänden
            K['koerper'].append(dict(n=k['haus'], haus=k['haus'], art=k['art'], p=k['dachp'], unten=round(k['oben'] - 0.05, 2), oben=k['oben'], stock=1, dach=k['dach'], k=0, f=k['f'], fr=k['fr'], fn=k['fn']))
    neu = []
    if not H.get('stellen'):                                              # ganze Stadt (Auftrag 2026-11-17-2350): Sprungpunkte an typischen Stellen
        H['stellen'] = [('altstadt', 1262, 1644, 0), ('markt', 1160, 1650, 0), ('gruender', 1062, 642, 0), ('wohnhof', 1319, 1225, 0), ('platte', 1386, 401, 0),
                        ('meile', 500, 1615, 0), ('gewerbe', 1880, 1160, 0), ('hafen', 600, 1780, 0), ('ostvorstadt', 1615, 1491, 0)]
        SOLL.update({'meile': 'Meile: Kneipen, Spielhalle, Wettbüro, Club im Hinterhaus (nur Lage, Rohbau).', 'gewerbe': 'Gewerbe: Baumarkt, Autohändler, Getränkemarkt, Tankstelle, Hallen.',
                     'hafen': 'Hafen West: Hallen, Fischhalle, Hafenkneipe Klabautermann.', 'ostvorstadt': 'Ostvorstadt: Blockrand, Alda, Läden an der Hauptstraße.'})
        for k_ in SOLL: SOLL[k_] = SOLL[k_].replace('Probe 7', 'Stadt').replace('Probe 6', 'Stadt')
    for n, x, y, r in H['stellen']:
        if n not in SOLL: continue
        q = shapely.ops.nearest_points(SR, Point(x, y))[0]
        neu.append(dict(n=('Test: Stadt – ' if r == 0 else 'Test: Häuser – ') + n, x=round(q.x, 1), z=round(q.y, 1), blick=0.0, fest=1, neu=1, soll=SOLL[n] + (' Ganze Stadt mit Häusern und Läden (18.11.).' if r == 0 else ' Probe: nur an sechs Stellen stehen Häuser.'), fehlt='Bilder auf den Häusern und Läden, Sonderbauten' + ('' if r == 0 else '; der Rest der Stadt')))
    if any(k.get('teil') == 'sonderbau' for k in H['koerper']):           # Sonderbauten (Auftrag 2026-11-18-1705): Sprungpunkte vor dem Tor und im Garten
        SB = ('Kesselhaus Runde 3 (Rohbau nach den Fotos und Antworten des Projektinhabers 17:41): längliche Halle 14,5 × 30 m, Traufe 13 m, First 17,2 m (30°), Giebel zum Tor; '
              'davor Anbau mit rotem Dach; von vorn links grauer Rundturm, rechts Flügel und Backstein-Schornstein 25 m mit Außentreppe; hinten flacher Kopfbau mit Spruchband, '
              'Torbogen 1925 und gelber Nebenbau; Werkstatt, Mauerreste; Mauer 3,5 m an der Gehwegkante, Tor 12 m in der Mitte der Front an der Feldstraße; '
              'Grundstück halb so groß wie das Werk, Rest Park. Flache Farben, keine Bilder, Schrift und Fenster fehlen.')
        for o in (H.get('sonder_orte') or {}).get('Kesselhaus', []):
            neu.append(dict(n='Test: Sonderbau – Kesselhaus ' + o['n'], x=o['x'], z=o['z'], blick=o['blick'], fest=1, neu=1, soll=SB + ' Hier: ' + o['was'] + '.',
                            fehlt='Bilder, Fenster, Schrift, Walmdach, Garten (Bäume, Beete), Innenraum (Dampfmaschine, Empore), Bahnhof und die acht Sonderflächen'))
        SBB = ('Bahnhof (Probe, Rohbau nach Dresden-Neustadt, halb so groß): Empfangsgebäude aus Backstein 100 m an der Bahnparallele, Mittelhalle mit Giebel zum Vorplatz, '
               'Mittelhalle 14,9 m mit zwei Eingängen, 5 m vor den Flügeln; Damm am Bahnhof 38 m, zu den Enden verjüngt, zwei Mittelbahnsteige (120 m) unter einer Halle (82 m); Bahnhofsvorplatz. Flache Farben, keine Fenster, keine Treppen oder Tunnel zu den Bahnsteigen.')
        for o in (H.get('sonder_orte') or {}).get('Bahnhof', []):
            neu.append(dict(n='Test: Sonderbau – Bahnhof ' + o['n'], x=o['x'], z=o['z'], blick=o['blick'], fest=1, neu=1, soll=SBB + ' Hier: ' + o['was'] + '.',
                            fehlt='Bilder, Fenster, Uhr, Treppen und Tunnel, Züge, Straßenbahn am Vorplatz, die acht Sonderflächen'))
    stadt_ = sum(1 for k in H['koerper'] if k.get('r3')) > 100                 # ganze Stadt gedeckt oder nur die Probe
    for o in (H.get('sonder_orte') or {}).get('Dächer', []):                # Dächer-Probe (Auftrag 2026-11-18-2343): Sprungpunkt auf der nächsten Straße, Blick zur Mitte der Stelle
        q = shapely.ops.nearest_points(SR, Point(o['x'], o['z']))[0]
        neu.append(dict(n='Test: Dächer – ' + o['n'], x=round(q.x, 1), z=round(q.y, 1), blick=round(math.atan2(o['x'] - q.x, -(o['z'] - q.y)), 4), fest=1, neu=1,
                        soll='Dächer aus dem Grundriss (gerades Skelett): Walm- und Satteldach für jeden Grundriss, Giebel an Brandwänden, Seitenflügel mit Pultdach zum Hof, Terrassen mit Geländer, Hallen flach mit Oberlichtern; Häuser tiefer als 16 m in Flügel um einen Hof geteilt. ' + ('Ganze Stadt (19.11.).' if stadt_ else 'Nur an den Probestellen.') + ' Flug-Sicht (4) zeigt die Dächer am besten.',
                        fehlt='Dachziegel, Gauben, Schornsteine, Rinnen' + ('; Eckhäuser noch nicht mit zwei Flügeln, Hof ohne Durchfahrt' if stadt_ else '; der Rest der Stadt hat noch die alten Dächer')))
    for o in H.get('kr_orte', []):                                          # Kartenrunde Stufe 1 (Auftrag 2026-12-10-2136-kartenrunde-s1): Sprungpunkte „Test: Karte – …“
        neu.append(dict(n=o['n'], x=o['x'], z=o['z'], blick=o['blick'], fest=1, neu=1, soll=o['soll'], fehlt=o['fehlt']))
    K['orte'] = K['orte'][:1] + neu + [dict(o, **({'neu': 0} if o.get('neu') else {})) for o in K['orte'][1:]]
    json.dump(K, open(os.path.join(ord_, 'karte.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    r = subprocess.run([sys.executable, 'tools/grund/grund_welt.py'], env=dict(os.environ, KARTE3=ord_, AUS=aus, HAEUSER=a[0] if a else 'art/karte3/stadt-haeuser/haeuser.json',
                                                                        WIRTSCHAFT=H.get('wirtschaft_datei', 'art/karte3/wirtschaft.json')), capture_output=True, text=True)
    print(r.stderr[-1500:] if r.returncode else r.stdout.strip().splitlines()[-1]); sys.exit(r.returncode)   # bei Fehler die Fehlermeldung, nicht die letzte normale Zeile (18.11.: ein Absturz sah aus wie Erfolg)
