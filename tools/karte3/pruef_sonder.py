# Vorbild: SB17 (Vorschlag, Auftrag 2026-11-18-1705) – Prüfung der Sonderbauten (Lieferung C, bauzettel-sonderbauten-k3.md), vor dem Bau geschrieben.
"""Prüft die Sonderbauten in einer Häuser-Datei (Körper mit teil = 'sonderbau', Feld 'sonder' = Name).

Aufruf: python3 tools/karte3/pruef_sonder.py <haeuser.json> [--stand art/karte3/geo/stand-l2.json] [--gegenprobe]
  S1  jeder Sonderbau steht nur auf seinem Gelände: nicht im Straßenraum, nicht im Wasser, nicht auf der Bahn, nicht auf einem Grundstück (je höchstens 0,05 m²)
      und ganz im Gelände (Werk: Gebiet aus lage.json bis an die Feldstraße, ohne Straßenraum; auch die Mauer liegt innen)
  S2  Zugang: Eingang an der Wand des Hauptbaus oder eines Anbaus (höchstens 0,5 m); die Werksmauer ist geschlossen bis auf genau ein Tor (3 m ± 0,3, architektur.md Abschnitt 1)
      direkt an der Straße (≤ 1,5 m vom Straßenraum; lage.json „zur Feldstraße“) mit Torbogen 3,6 m licht; die gerade Linie vom Tor zur Tür kreuzt keinen Körper
  S3  Maße wie das Vorbild (± 20 %): Länge, Breite, Firsthöhe des Hauptbaus, Höhe des Schornsteins (Tabelle VORBILD unten, Quellen dort); Schornstein rund
      (mindestens 12 Ecken) und direkt am Hauptbau (höchstens 0,3 m Abstand) – Fotos des Projektinhabers
  S4  Garten: mindestens 90 % der Fläche innerhalb der Mauer frei (geschichte.md: „schöner, alter, geräumiger Garten“; 90 % eigene Wahl)
  S5  (eigene Werkzeuge) Sturzkarte 0 und Ladetest – laufen über tools/pruef_sturz.py und test/karte3-lade.cjs
--gegenprobe: vier verdorbene Fassungen (Bau auf die Straße geschoben, Tor zugemauert, Bau 1,5-fach groß, Garten zugebaut) – jede muss ihre Prüfung verletzen.
"""
import json, sys, math, copy
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
import shapely

# Vorbilder (SB17-Vorschlag): Maße in Metern
VORBILD = {
    'Kesselhaus': dict(laenge=30, breite=20, first=13, schornstein=25,
                       quelle='Festlegung des Projektinhabers (entscheidungen.md 11.11., 23:20): Hallenbau etwa 30 × 20 m, 12–14 m hoch, Schornstein etwa 25 m direkt am Gebäude'),
}
GEBIET = {'Kesselhaus': (400, 1145, 760, 1370)}          # lage.json, Gebiet „Werk“ (Rechteck); Gelände = Rechteck ohne Straßenraum und 0,5 m Abstand (tools/karte3/sonderbauten.py gelaende_werk)
TOR_BREITE = (2.7, 3.3)                                  # architektur.md Abschnitt 1: Tor und Durchfahrt 3 m breit, 3,6 m hoch


def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))


def pruefe(K, D):
    SR = mp(D['strassenraum']); WA = mp(D['wasser']); BA = mp(D['bahn']); GR = shapely.union_all([mp(g['p']) for g in D['grundstuecke']])
    sonder = {}
    for k in K:
        if k.get('teil') == 'sonderbau': sonder.setdefault(k['sonder'], []).append(k)
    f = {}; z = []
    for name in VORBILD:
        kk = sonder.get(name, [])
        if not kk: f.setdefault('S1', []).append(name + ' fehlt'); f.setdefault('S2', []).append(name + ' fehlt'); f.setdefault('S3', []).append(name + ' fehlt'); f.setdefault('S4', []).append(name + ' fehlt'); continue
        x0, y0, x1, y1 = GEBIET[name]; A_ = box(x0, y0, x1, y1).difference(SR.buffer(.5)); gel = next(g for g in getattr(A_, 'geoms', [A_]) if g.contains(Point(540, 1250))); geb = gel.buffer(.05)
        # S1
        for k in kk:
            P = shapely.make_valid(Polygon(k['p']))
            for nm, F in (('Straßenraum', SR), ('Wasser', WA), ('Bahn', BA), ('Grundstück', GR)):
                a = P.intersection(F).area
                if a > .05: f.setdefault('S1', []).append('%s (%s): %.1f m² auf %s' % (name, k['rolle'], a, nm))
            if P.difference(geb).area > .05: f.setdefault('S1', []).append('%s (%s): %.1f m² außerhalb des Gebiets' % (name, k['rolle'], P.difference(geb).area))
        haupt = [k for k in kk if k['rolle'] == 'haupt']; mauer = [k for k in kk if k['rolle'] == 'mauer']; schorn = [k for k in kk if k['rolle'] == 'schornstein']
        # S2: Tür am Hauptbau
        tueren = [k for k in kk if k['rolle'] in ('haupt', 'anbau') and k.get('tuer')]                # Eingang am Hauptbau oder an einem Anbau (Kesselhaus: Türen im Anbau, Foto „vorne“)
        if not tueren or any(Polygon(k['p']).exterior.distance(Point(k['tuer'])) > .5 for k in tueren): f.setdefault('S2', []).append('%s: keine Tür an der Wand' % name)
        # S2: Mauer geschlossen bis auf ein Tor
        ring = gel.exterior
        M = shapely.union_all([Polygon(k['p']) for k in mauer]) if mauer else Polygon()
        luecken = [g for g in getattr(ring.difference(M.buffer(.05)), 'geoms', [ring.difference(M.buffer(.05))]) if g.length > .2]
        tore = [g for g in luecken if TOR_BREITE[0] <= g.length <= TOR_BREITE[1]]
        if len(luecken) != 1 or len(tore) != 1: f.setdefault('S2', []).append('%s: Mauer mit %d Lücken (%s m), Soll genau ein Tor 3 m' % (name, len(luecken), ', '.join('%.1f' % g.length for g in luecken)))
        else:
            tor = tore[0].interpolate(.5, normalized=True); d = SR.distance(tor)
            if d > 1.5: f.setdefault('S2', []).append('%s: Tor %.1f m vom Straßenraum (Soll an der Straße, ≤ 1,5 m)' % (name, d))
            bogen = [k for k in kk if k['rolle'] == 'torbogen']
            if not bogen or min(k['unten'] for k in bogen) - min(k['unten'] for k in kk if k['rolle'] == 'torpfeiler') < 3.6 - 1e-6: f.setdefault('S2', []).append('%s: Torbogen fehlt oder unter 3,6 m licht' % name)
            for k in tueren:
                if k.get('tuer'):
                    weg = LineString([(tor.x, tor.y), tuple(k['tuer'])]); andere = [Polygon(q['p']) for q in K if q is not k and not q.get('schwebend')]   # unter einem Torbogen geht man durch
                    if any(weg.crosses(o) or weg.within(o) for o in andere if o.distance(weg) < 1): f.setdefault('S2', []).append('%s: Weg vom Tor zur Tür kreuzt einen Körper' % name)
            z.append('%s: Tor %.1f m breit, %.0f m vom Straßenraum' % (name, tore[0].length, d))
        # S3: Maße
        V = VORBILD[name]
        if haupt:
            P = shapely.unary_union([Polygon(k['p']) for k in haupt]); r = P.minimum_rotated_rectangle; c = list(r.exterior.coords)
            s = sorted([math.dist(c[0], c[1]), math.dist(c[1], c[2])]); first = max(k['oben'] + k.get('first_ueber', 0) for k in haupt) - min(k['unten'] for k in haupt)
            for nm, ist, soll in (('Länge', s[1], V['laenge']), ('Breite', s[0], V['breite']), ('Firsthöhe', first, V['first'])):
                if abs(ist - soll) > .2 * soll: f.setdefault('S3', []).append('%s: %s %.1f m (Vorbild %s m)' % (name, nm, ist, soll))
            z.append('%s: %.1f × %.1f m, First %.1f m (Vorbild %s × %s × %s)' % (name, s[1], s[0], first, V['laenge'], V['breite'], V['first']))
        else: f.setdefault('S3', []).append(name + ': Hauptbau fehlt')
        if 'schornstein' in V:
            h = (max(k['oben'] for k in schorn) - min(k['unten'] for k in schorn)) if schorn else 0   # vom Fuß des Sockels bis oben (nicht je Stück)
            if not schorn or abs(h - V['schornstein']) > .2 * V['schornstein']: f.setdefault('S3', []).append('%s: Schornstein %.1f m (Vorbild %s m)' % (name, h, V['schornstein']))
            else: z.append('%s: Schornstein %.1f m (Vorbild %s m)' % (name, h, V['schornstein']))
            if schorn and haupt:
                fuss = min(schorn, key=lambda k: k['unten']); P_ = shapely.unary_union([Polygon(k['p']) for k in haupt])
                if len(fuss['p']) < 12 or Polygon(fuss['p']).distance(P_) > .3: f.setdefault('S3', []).append('%s: Schornstein nicht rund oder nicht am Gebäude' % name)
        # S4: Garten
        innen = gel; belegt = shapely.union_all([Polygon(k['p']) for k in K if Polygon(k['p']).intersects(innen) and k.get('rolle') != 'mauer']).intersection(innen).area
        frei = 1 - belegt / innen.area; z.append('%s: Garten %.1f %% frei (Soll ≥ 90)' % (name, frei * 100))
        if frei < .9: f.setdefault('S4', []).append('%s: nur %.1f %% frei' % (name, frei * 100))
    return f, z


if __name__ == '__main__':
    a = sys.argv[1:]; st = a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'
    H = json.load(open(a[0])); D = json.load(open(st)); K = H['koerper']
    if '--gegenprobe' in a:
        def verdorben(art):
            K2 = copy.deepcopy(K); s = [k for k in K2 if k.get('teil') == 'sonderbau']
            if art == 'S1':
                for k in s:
                    if k['rolle'] in ('haupt', 'anbau'):
                        k['p'] = [[x + 165, y - 140] for x, y in k['p']]
                        if k.get('tuer'): k['tuer'] = [k['tuer'][0] + 165, k['tuer'][1] - 140]
            elif art == 'S2':
                ts = [k for k in s if k['rolle'] == 'mauer' and k.get('tor_seite')]           # Tor zumauern: die zwei Stücke neben dem Tor zu einem
                ts[0]['p'] = [list(c) for c in shapely.unary_union([Polygon(k['p']) for k in ts]).convex_hull.exterior.coords[:-1]]
                for k in ts[1:]: K2.remove(k)
            elif art == 'S3':
                for k in s:
                    if k['rolle'] == 'haupt': c = Polygon(k['p']).centroid; k['p'] = [[c.x + (x - c.x) * 1.5, c.y + (y - c.y) * 1.5] for x, y in k['p']]
            elif art == 'S4':
                K2.append(dict(haus='X', teil='hofbau', rolle='x', p=[[420, 1160], [660, 1160], [660, 1240], [420, 1240]], unten=3.5, oben=6))
            return K2
        ok = True
        for art in ('S1', 'S2', 'S3', 'S4'):
            f, _ = pruefe(verdorben(art), D); an = art in f; ok &= an
            print('Gegenprobe %s: %s' % (art, 'schlägt an' if an else 'schlägt NICHT an'))
        print('GEGENPROBE: schlägt an' if ok else 'GEGENPROBE: schlägt NICHT an'); sys.exit(0 if ok else 1)
    f, z = pruefe(K, D)
    for s in z: print(s)
    for p in ('S1', 'S2', 'S3', 'S4'): print('%s %s' % (p, 'ok' if p not in f else 'Befunde %d: %s' % (len(f[p]), ' · '.join(f[p][:4]))))
    print('SONDERBAUTEN: ok' if not f else 'SONDERBAUTEN: %d Befunde' % sum(len(v) for v in f.values())); sys.exit(1 if f else 0)
