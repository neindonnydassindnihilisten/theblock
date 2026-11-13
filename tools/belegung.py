# THE BLOCK – Belegung der Zonen (Verbindungsplan Z3; Studie R5, R6, R31; Quellen-Register Z-SA-POP)
# Aufruf: python3 tools/belegung.py art/karte2   →  <ordner>/belegung.json
#
# Seit 12.11.2026, 2:53: Die Werte kommen aus den Original-Daten von San Andreas, die der Projektinhaber freigegeben hat.
# Gelesen auf seinem Rechner, nichts kopiert; hier stehen nur die Zahlen in unserer eigenen Form (daten/belegung-sa.json):
#   - popcycle.dat: je Gegendart, Werktag und Wochenende, 12 Zeitfenster zu 2 Stunden: höchstens Leute, höchstens Autos,
#     Anteile Dealer / Bande / Polizei / übrige (in Prozent, drücken die Zahl tagsüber), und welche Leute-Gruppen unterwegs sind.
#   - cargrp.dat + vehicles.ide: welche Wagenklassen jede Leute-Gruppe fährt (Anzahl Modelle je Klasse in ihrer Liste).
# Daraus: Wie viele Autos um den Spieler, und welche Klassen – so wie San Andreas es macht: Zone → Leute-Gruppen → Wagen.
# Geschätzt (und so markiert) ist nur: welche unserer Zonenarten welcher Gegendart von San Andreas entspricht.
import sys, json
import numpy as np
ORD = sys.argv[1] if len(sys.argv) > 1 else 'art/karte2'
S2 = json.load(open(ORD + '/stufe2b.json')); Z = np.load(ORD + '/zonen.npy'); SA = json.load(open('daten/belegung-sa.json'))
# Zonenart bei uns → Gegendart in San Andreas (unsere Zuordnung)
ART = {'platte': 'Wohnen arm', 'platte-zentrum': 'Einkauf', 'wohnen-einfach': 'Wohnen normal', 'wohnen-gut': 'Wohnen reich', 'altstadt': 'Wohnen normal',
       'geschaeft': 'Einkauf', 'amt': 'Geschäftsviertel', 'bahnhof': 'Geschäftsviertel', 'meile': 'Vergnügen', 'industrie': 'Industrie', 'hafen': 'Industrie',
       'werk': 'Park', 'brache': 'Park', 'gruen': 'Park'}
# Wagenklassen je Leute-Gruppe (Zahl der Modelle je Klasse in der Wagengruppe von San Andreas; Klassen auf unsere übertragen:
# arme Familie → arm, normal → normal, reiche Familie → gehoben, Chef → chef, Arbeiter → arbeiter oder gross, groß → gross, Taxi → taxi, Motorrad/Moped → zweirad)
GRUPPE_KLASSEN = {
    'Arbeiter': dict(arbeiter=13, taxi=2, normal=3, arm=1, zweirad=1),
    'Geschäftsleute': dict(arm=1, taxi=2, gehoben=5, gross=1, normal=3, chef=1),
    'Nachtschwärmer': dict(chef=2, taxi=2, normal=2, gehoben=2),
    'Landleute': dict(zweirad=2, arbeiter=4, normal=2),
    'Strandleute': dict(taxi=2, chef=1, zweirad=2, normal=6, arbeiter=1, gehoben=1, arm=3),
    'Parkleute': dict(taxi=2, chef=1, zweirad=2, normal=4, gehoben=1, arm=3),
    'Wohlhabende': dict(chef=9, normal=3, gehoben=8, zweirad=2, arm=1, taxi=2),
    'Normale': dict(taxi=2, gehoben=7, normal=10, arbeiter=1, arm=5, zweirad=2),
    'Arme': dict(normal=12, arbeiter=1, arm=4, chef=1, gehoben=2),
    'Prostituierte': dict(arm=1),
    'Kriminelle': dict(arm=2, chef=1)}
GRUPPEN = SA['gruppen']
def klassen(row):
    """Anteile der Wagenklassen in einem Zeitfenster: Gruppenanteile × Wagenklassen der Gruppe"""
    k = {}
    tot = sum(row[6 + i] for i in range(len(GRUPPEN))) or 1
    for i, g in enumerate(GRUPPEN):
        a = row[6 + i] / tot
        if not a: continue
        G = GRUPPE_KLASSEN[g]; n = sum(G.values())
        for kl, c in G.items(): k[kl] = k.get(kl, 0) + a * c / n
    return {kl: round(v, 3) for kl, v in sorted(k.items(), key=lambda x: -x[1])}
GAENGE = {}
for name, T in SA['gegenden'].items():
    g = {}
    for tag in ('werktag', 'wochenende'):
        R = T[tag]
        g[tag] = dict(leute=[r[0] for r in R], autos=[r[1] for r in R], dealer=[r[2] for r in R], bande=[r[3] for r in R], polizei=[r[4] for r in R],
                      gruppen=[{GRUPPEN[i]: r[6 + i] for i in range(len(GRUPPEN)) if r[6 + i]} for r in R], klassen=[klassen(r) for r in R])
    GAENGE[name] = g
zon = {}
for q in S2['zonen']:
    m = q.get('macht') or ''; crew = 'Kiezgrößen' if 'Kiezgrößen' in m else 'Hafenleute' if 'Hafenleute' in m else ''
    rolle = 'Revier' if 'Revier' in m else 'Zuhause' if 'Zuhause' in m else ''
    zon[q['nr']] = dict(art=q['art'], gang=ART.get(q['art'], 'Wohnen normal'), schicht=q.get('schicht') or 'einfach', macht=m or None, crew=crew, rolle=rolle)
RA = 8
raster = [[int(np.bincount(Z[y:y + RA, x:x + RA].ravel()).argmax()) for x in range(0, Z.shape[1], RA)] for y in range(0, Z.shape[0], RA)]
ohne = [q['nr'] for q in S2['zonen'] if q['art'] not in ART]
F = json.load(open('daten/fahrzeuge.json'))
# Präsenz der Fraktionen (Entscheidung 12.11., 3:14: Meile und Hafen mit Crew-Autos; „wichtig für die immersive Darstellung der Präsenz verschiedener Fraktionen“).
# Mechanik wie GTA: In GTA 3 hat jede Zone Anteile „je Bande“ und „Polizei“ (Studie 5.3), in San Andreas drücken die Spalten Bande und Polizei
# die Zahl je Zeitfenster (tagsüber Bande 70–80 %, nachts 100 %). Die Grundanteile selbst stehen in den Skripten der Spiele (nicht lesbar):
# GESCHÄTZT, im Zuschau-Bild prüfen und nachstellen.
FRAKTIONEN = dict(crew=dict(Revier=0.25, Zuhause=0.10), polizei=0.03)
json.dump(dict(stadt=S2['stadt'], fenster_stunden=2, fraktionen=FRAKTIONEN,
               quelle='San Andreas popcycle.dat, cargrp.dat, vehicles.ide (gelesen 12.11.2026, nur Zahlen); Zuordnung unserer Zonenarten geschätzt',
               zuordnung=ART, gaenge=GAENGE, reise_kmh=F['reise_kmh'], besonders_anteil=F['besonders_anteil'], zonen=zon,
               raster=dict(schritt=RA, w=len(raster[0]), h=len(raster), z=raster),
               regeln=dict(erzeugen_frei_m=10, entfernen_sichtbar_m=130, entfernen_unsichtbar_m=50, stehend_unsichtbar_m=25, stehend_nach_s=5, nie_bei_rot=True,
                           strassendichte_umkreis_m=80, strassendichte_teiler=2500)),
          open(ORD + '/belegung.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('Belegung: %d Zonen · %d Gegendarten aus San Andreas · ohne Tabelle: %d (Z3)' % (len(zon), len(GAENGE), len(ohne)))
for n in ('Wohnen arm', 'Vergnügen', 'Industrie'):
    print('  %-14s Autos werktags %s · Klassen 12 Uhr %s' % (n, GAENGE[n]['werktag']['autos'], GAENGE[n]['werktag']['klassen'][6]))
