# Vorbild: SB17 (Vorschlag, Auftrag 2026-11-18-1705) – Prüfung der Sonderbauten (Lieferung C, bauzettel-sonderbauten-k3.md), vor dem Bau geschrieben.
# Fassung 3 (Auftrag 2026-11-18-1832, vor Runde 4): Kopfbau kleiner und niedriger, Torbogen am Werkstor. Fassung 2 (Auftrag 2026-11-18-1741, vor Runde 3 geschrieben): Kesselhaus nach den Fotos und den Antworten des Projektinhabers 17:41.
"""Prüft die Sonderbauten in einer Häuser-Datei (Körper mit teil = 'sonderbau', Feld 'sonder' = Name; Grundstück in H['sonder_gelaende'][Name]).

Aufruf: python3 tools/karte3/pruef_sonder.py <haeuser.json> [--stand art/karte3/geo/stand-l2.json] [--vorplatz] [--bahnhof [--karte art/karte3/l3/karte.json]] [--gegenprobe]
  B   Bahnhof (mit --bahnhof): pruefe_bahnhof B1–B5 (Lage, Form, Bahnsteige und Halle, Eingang, Bahnsteigdamm) – Vorbild Dresden-Neustadt
  S1  Gelände: das Grundstück liegt im Werk (Gebiet aus lage.json bis an die Straßen, ohne Straßenraum) und ist halb so groß (45–55 %; Festlegung 13.11.,
      bestätigt 17:41 „2. Ja“); der Rest des Werks bleibt Park (kein Körper); jeder Körper steht nur auf dem Grundstück, nicht im Straßenraum, Wasser, Bahn, Grundstücken.
  S2  Tor und Mauer: Mauer 3,5 m ± 0,2 hoch („1. Ja“: Mauer 3,5 m direkt an der Gehwegkante) und geschlossen bis auf genau ein Tor 12 m ± 1 („großes Tor in der Mitte“),
      Torpfeiler an beiden Seiten und Torbogen mit Namen darüber, mindestens 4 m licht (18:32 „mit Torbogen und Name“); das Tor in der Mitte der Front an der Feldstraße (Mitte ± 10 % der Frontlänge), ≤ 1,5 m vom Straßenraum;
      die Front des Grundstücks liegt an der Gehwegkante (≥ 95 % der Werkfront an der Feldstraße ≤ 0,3 m vom Grundstücksrand);
      Eingang an der Wand eines Anbaus oder des Hauptbaus; die gerade Linie vom Tor zur Tür kreuzt keinen Körper.
  S3  Form nach den Fotos (art/stil/orte/kesselhaus-*; Antworten 17:41): Halle mit Satteldach, Giebel zum Tor; Traufe 13 m ± 1,5, First 17,5 m ± 1 („3. Ja, wie auf dem Foto“),
      Neigung 30° ± 5, Breite 14,5 m ± 20 % (vom Foto gemessen); Gebäude länglich (Länge : Breite ≥ 1,3, Länge längs der Achse Tor–Halle);
      vor dem Giebel der Anbau (zwischen Halle und Tor); Kopfbau 8 m hoch bis 1 m unter der Traufe, Rauminhalt höchstens 1,2 × Hauptgebäude (18:32 „viel zu groß, vor allem zu hoch“; Zahlen eigene Wahl); Länge : Breite ≥ 1,2 (vorher 1,3, eigene Wahl); vom Tor aus gesehen grauer Rundturm (Beton) links in der vorderen Hälfte, Backstein-Schornstein rechts in der Ecke zwischen Flügel und Kopfbau (≤ 0,5 m zu beiden; Festlegung 13.11., 1:24);
      Schornstein 25 m ± 20 %, rund (≥ 12 Ecken), direkt am Gebäude (≤ 0,3 m); hinten ein flach gedeckter Kopfbau mit Spruchband;
      der gelbe Nebenbau bleibt unter dem Kopfbau (Foto andere-seite-FREMD.jpg); dazu laut Festlegungen (11.–13.11.) Flügel, Außentreppe, gelber Nebenbau, Werkstatt und Mauerreste.
  S4  Garten: mindestens 90 % des Grundstücks frei (geschichte.md: „schöner, alter, geräumiger Garten“; 90 % eigene Wahl).
  S5  Bahnhofsvorplatz aus lage.json als Platz im Stand (pruefe_vorplatz); Sturzkarte 0 und Ladetest laufen über tools/pruef_sturz.py und test/karte3-lade.cjs.
Links und rechts wie im Motor (welt_motor.html): Blick b → vorn (sin b, −cos b), rechts (cos b, sin b); also rechts = (−vorn_y, vorn_x).
--gegenprobe: acht verdorbene Fassungen (auf die Straße geschoben, Tor zugemauert, Mauer 2,5 m, Torbogen am Tor weg, Turm und Schornstein vertauscht, First 14 m, Kopfbau 15 m, Garten zugebaut) – jede muss ihre Prüfung verletzen.
"""
import json, sys, math, copy
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely.ops import linemerge
import shapely

WERK = {'Kesselhaus': ((400, 1145, 760, 1370), (540, 1250))}       # lage.json, Gebiet „Werk“; Gelände = Rechteck ohne Straßenraum (0,1 m), Teil mit dem Punkt
SOLL = dict(anteil=(.45, .55), mauer=(3.3, 3.7), tor=(11.0, 13.0), traufe=(11.5, 14.5), first=(16.5, 18.5), neigung=(25, 35), breite=(14.5 * .8, 14.5 * 1.2),
            laengs=1.2, schornstein=(20.0, 30.0), kopf_h=(8.0, None), kopf_v=1.2, licht=4.0)
TEILE = ('fluegel', 'treppe', 'nebenbau', 'werkstatt', 'mauerrest')
BAU = ('haupt', 'anbau', 'fluegel', 'kopfbau')


def mp(p): return shapely.make_valid(MultiPolygon([Polygon(r[0], r[1:]) for r in p]))


def werk_gelaende(SR, name):
    (x0, y0, x1, y1), pt = WERK[name]; A = box(x0, y0, x1, y1).difference(SR.buffer(.1))
    return next(g for g in getattr(A, 'geoms', [A]) if g.contains(Point(pt)))


def front_feld(ring, SR):
    """Teil des Rands an der Feldstraße: längster zusammenhängender Lauf ≤ 0,3 m vom Straßenraum mit Mitte östlich von x 650."""
    C = list(ring.coords); seg = [LineString([a, b]) for a, b in zip(C, C[1:]) if math.dist(a, b) > 1e-6 and SR.distance(LineString([a, b])) <= .3 and (a[0] + b[0]) / 2 > 650]
    if not seg: return None
    m = linemerge(shapely.union_all(seg)); L = list(getattr(m, 'geoms', [m]))
    return max(L, key=lambda g: g.length)


def pruefe(H, D):
    K = H['koerper']; SR = mp(D['strassenraum']); WA = mp(D['wasser']); BA = mp(D['bahn']); GR = shapely.union_all([mp(g['p']) for g in D['grundstuecke']])
    sonder = {}
    for k in K:
        if k.get('teil') == 'sonderbau': sonder.setdefault(k['sonder'], []).append(k)
    f = {}; z = []
    def bef(p, t): f.setdefault(p, []).append(t)
    for name in WERK:
        kk = sonder.get(name, []); werk = werk_gelaende(SR, name)
        if not kk:
            for p in ('S1', 'S2', 'S3', 'S4'): bef(p, name + ' fehlt')
            continue
        gp = (H.get('sonder_gelaende') or {}).get(name)
        if not gp:
            bef('S1', name + ': Grundstück (sonder_gelaende) fehlt'); gel = werk
        else:
            gel = shapely.make_valid(Polygon(gp)); ant = gel.area / werk.area
            if gel.difference(werk.buffer(.05)).area > .5: bef('S1', '%s: Grundstück %.0f m² außerhalb des Werks' % (name, gel.difference(werk).area))
            if not SOLL['anteil'][0] <= ant <= SOLL['anteil'][1]: bef('S1', '%s: Grundstück %.0f %% des Werks (Soll halb so groß, 45–55 %%)' % (name, ant * 100))
            z.append('%s: Grundstück %.0f m² = %.0f %% des Werks (%.0f m²), Rest Park' % (name, gel.area, ant * 100, werk.area))
            park = werk.difference(gel.buffer(.05)); im_park = [k for k in K if park.intersection(Polygon(k['p'])).area > .5]
            if im_park: bef('S1', '%s: %d Körper im Park (Rest des Werks)' % (name, len(im_park)))
        geb = gel.buffer(.05)
        for k in kk:
            P = shapely.make_valid(Polygon(k['p']))
            for nm, F in (('Straßenraum', SR), ('Wasser', WA), ('Bahn', BA), ('Grundstück', GR)):
                a = P.intersection(F).area
                if a > .05: bef('S1', '%s (%s): %.1f m² auf %s' % (name, k['rolle'], a, nm))
            if P.difference(geb).area > .05: bef('S1', '%s (%s): %.1f m² außerhalb des Grundstücks' % (name, k['rolle'], P.difference(geb).area))
        R = lambda r: [k for k in kk if k['rolle'] == r]
        haupt, mauer, schorn, turm, kopf, anbau = R('haupt'), R('mauer'), R('schornstein'), R('turm'), R('kopfbau'), R('anbau')
        # S2: Mauer
        for k in mauer:
            h = k['oben'] - k['unten']
            if not SOLL['mauer'][0] <= h <= SOLL['mauer'][1]: bef('S2', '%s: Mauer %.1f m hoch (Soll 3,5 m)' % (name, h)); break
        ring = gel.exterior; M = shapely.union_all([Polygon(k['p']) for k in mauer]) if mauer else Polygon()
        rest = ring.difference(M.buffer(.05)); luecken = [g for g in getattr(rest, 'geoms', [rest]) if g.length > .2]
        tor = None
        if len(luecken) != 1 or not SOLL['tor'][0] <= luecken[0].length <= SOLL['tor'][1]:
            bef('S2', '%s: Mauer mit %d Lücken (%s m), Soll genau ein Tor 12 m' % (name, len(luecken), ', '.join('%.1f' % g.length for g in luecken)))
        else:
            tor = luecken[0].interpolate(.5, normalized=True); d = SR.distance(tor)
            if d > 1.5: bef('S2', '%s: Tor %.1f m vom Straßenraum' % (name, d))
            fr = front_feld(ring, SR)
            if fr is None: bef('S2', '%s: keine Front an der Feldstraße' % name)
            else:
                t = fr.project(tor) / fr.length
                if abs(t - .5) > .1: bef('S2', '%s: Tor bei %.0f %% der Front (Soll Mitte ± 10 %%)' % (name, t * 100))
                z.append('%s: Tor %.1f m breit bei %.0f %% der Front (%.0f m) an der Feldstraße' % (name, luecken[0].length, t * 100, fr.length))
            enden = [Point(luecken[0].coords[0]), Point(luecken[0].coords[-1])]
            pf = [Polygon(k['p']) for k in R('torpfeiler')]
            if not all(any(p.distance(e) <= 1.5 and q['oben'] - q['unten'] >= 4 for p, q in zip(pf, R('torpfeiler'))) for e in enden): bef('S2', '%s: Torpfeiler fehlen' % name)
            tb = [q for q in R('torbogen') if Polygon(q['p']).distance(tor) <= 1.0 and Polygon(q['p']).distance(enden[0]) <= 1.5 and Polygon(q['p']).distance(enden[1]) <= 1.5]   # 18:32 „mit Torbogen und Name“
            zb = min((q['unten'] for q in R('torpfeiler')), default=0)
            if not tb or tb[0]['unten'] - zb < SOLL['licht'] or not tb[0].get('name'): bef('S2', '%s: Torbogen mit Namen über dem Tor fehlt oder unter %.1f m licht' % (name, SOLL['licht']))
            else: z.append('%s: Torbogen „%s“ über dem Tor, %.1f m licht' % (name, tb[0]['name'], tb[0]['unten'] - zb))
        wf = front_feld(werk.exterior, SR)
        if wf is not None:
            nah = wf.intersection(ring.buffer(.3)).length / wf.length
            if nah < .95: bef('S2', '%s: nur %.0f %% der Werkfront an der Feldstraße am Grundstück (Mauer nicht an der Gehwegkante)' % (name, nah * 100))
            else: z.append('%s: Mauer an der Gehwegkante auf %.0f %% der Werkfront' % (name, nah * 100))
        tueren = [k for k in kk if k['rolle'] in ('haupt', 'anbau') and k.get('tuer')]
        if not tueren or any(Polygon(k['p']).exterior.distance(Point(k['tuer'])) > .5 for k in tueren): bef('S2', '%s: keine Tür an der Wand' % name)
        elif tor is not None:
            for k in tueren:
                weg = LineString([(tor.x, tor.y), tuple(k['tuer'])]); andere = [Polygon(q['p']) for q in K if q is not k and not q.get('schwebend') and q.get('rolle') != 'boden']   # Pflaster ist begehbar
                if any(weg.crosses(o) or weg.within(o) for o in andere if o.distance(weg) < 1): bef('S2', '%s: Weg vom Tor zur Tür kreuzt einen Körper' % name)
        # S3: Form
        if len(haupt) != 1 or not haupt[0].get('f') or len(haupt[0]['p']) != 4: bef('S3', '%s: Halle mit Satteldach (ein Körper, 4 Ecken) fehlt' % name); continue
        h = haupt[0]; P = Polygon(h['p']); c = P.centroid; E = [math.dist(h['p'][i], h['p'][(i + 1) % 4]) for i in range(4)]
        fr_ = h['fr']; fl = math.hypot(*fr_); fr_ = (fr_[0] / fl, fr_[1] / fl)
        par = [abs(((h['p'][(i + 1) % 4][0] - h['p'][i][0]) * fr_[0] + (h['p'][(i + 1) % 4][1] - h['p'][i][1]) * fr_[1]) / E[i]) for i in range(4)]
        i0 = 0 if par[0] >= par[1] else 1; tiefe = (E[(i0 + 1) % 4] + E[(i0 + 3) % 4]) / 2
        traufe = h['oben'] - h['unten']; first = traufe + min(7, tiefe / 2 * math.tan(math.radians(h['fn'])))   # wie welt_motor.html (Satteldach)
        for nm, ist, (lo, hi), e in (('Traufe', traufe, SOLL['traufe'], 'm'), ('First', first, SOLL['first'], 'm'), ('Neigung', h['fn'], SOLL['neigung'], '°'), ('Breite der Halle', tiefe, SOLL['breite'], 'm')):
            if not lo <= ist <= hi: bef('S3', '%s: %s %.1f %s (Soll %.1f–%.1f)' % (name, nm, ist, e, lo, hi))
        z.append('%s: Halle %.1f m breit, Traufe %.1f m, First %.1f m, Neigung %.0f°' % (name, tiefe, traufe, first, h['fn']))
        if tor is None: bef('S3', '%s: Seiten nicht messbar (kein Tor)' % name); continue
        vx, vy = c.x - tor.x, c.y - tor.y; vl = math.hypot(vx, vy); vx, vy = vx / vl, vy / vl            # vorn = Blick vom Tor auf die Halle
        rx, ry = -vy, vx                                                                                  # rechts (Motor)
        if abs(fr_[0] * vx + fr_[1] * vy) < .9: bef('S3', '%s: First nicht auf das Tor gerichtet (Giebel nicht vorn)' % name)
        lage = lambda q: (Polygon(q['p']).centroid.x - c.x, Polygon(q['p']).centroid.y - c.y)
        an = lambda q, r: lage(q)[0] * r[0] + lage(q)[1] * r[1]
        if not any(an(a_, (vx, vy)) < -tiefe / 2 for a_ in anbau): bef('S3', '%s: kein Anbau vor dem Giebel' % name)
        for nm, kk_, sg, art in (('Rundturm (links)', turm, -1, 'beton'), ('Schornstein (rechts)', schorn, 1, 'backstein')):
            fuss = min(kk_, key=lambda q: q['unten']) if kk_ else None
            if not fuss or len(fuss['p']) < 12 or fuss.get('art') != art: bef('S3', '%s: %s fehlt oder nicht rund' % (name, nm)); continue
            if sg * an(fuss, (rx, ry)) < 3: bef('S3', '%s: %s auf der falschen Seite (%.1f m)' % (name, nm, an(fuss, (rx, ry))))
            if art == 'beton' and an(fuss, (vx, vy)) > 0: bef('S3', '%s: %s nicht in der vorderen Hälfte' % (name, nm))
            if art == 'backstein':                                                                     # Festlegung 13.11., 1:24: Schornstein in der Ecke (zweiter Prüfer Runde 3, Befund 7)
                fl, kb = shapely.union_all([Polygon(q['p']) for q in R('fluegel')]), shapely.union_all([Polygon(q['p']) for q in kopf])
                if fl.is_empty or kb.is_empty or Polygon(fuss['p']).distance(fl) > .5 or Polygon(fuss['p']).distance(kb) > .5: bef('S3', '%s: Schornstein nicht in der Ecke zwischen Flügel und Kopfbau' % name)
        if schorn:
            hs = max(k['oben'] for k in schorn) - min(k['unten'] for k in schorn); fuss = min(schorn, key=lambda q: q['unten'])
            if not SOLL['schornstein'][0] <= hs <= SOLL['schornstein'][1]: bef('S3', '%s: Schornstein %.1f m (Soll 25 m)' % (name, hs))
            bau = shapely.unary_union([Polygon(q['p']) for q in kk if q['rolle'] in BAU])
            if Polygon(fuss['p']).distance(bau) > .3: bef('S3', '%s: Schornstein nicht am Gebäude' % name)
            z.append('%s: Schornstein %.1f m, %.1f m rechts; Turm %s' % (name, hs, an(fuss, (rx, ry)), '%.1f m links' % -an(min(turm, key=lambda q: q['unten']), (rx, ry)) if turm else 'fehlt'))
        kb_ok = [q for q in kopf if not q.get('f') and q.get('spruchband') and an(q, (vx, vy)) > tiefe / 2]
        if not kb_ok: bef('S3', '%s: hinten kein flacher Kopfbau mit Spruchband' % name)
        else:                                                                                          # 18:32: „die Halle dahinter ist viel zu groß, vor allem zu hoch“
            q = kb_ok[0]; hk = q['oben'] - q['unten']; vk = Polygon(q['p']).area * hk
            vh = sum(Polygon(x['p']).area * (x['oben'] - x['unten'] + (x.get('first_ueber') or (min(7, tiefe / 2 * math.tan(math.radians(x['fn']))) / 2 if x.get('f') == 1 and x is h else 0)))
                     for x in haupt + R('fluegel') + [y for y in anbau if an(y, (vx, vy)) > -tiefe / 2])
            if not SOLL['kopf_h'][0] <= hk <= traufe - 1: bef('S3', '%s: Kopfbau %.1f m hoch (Soll %.0f m bis 1 m unter der Traufe)' % (name, hk, SOLL['kopf_h'][0]))
            if vk > SOLL['kopf_v'] * vh: bef('S3', '%s: Kopfbau zu groß (%.0f m³, Hauptgebäude %.0f m³, Soll ≤ %.1f ×)' % (name, vk, vh, SOLL['kopf_v']))
            z.append('%s: Kopfbau %.1f m hoch, %.0f m³ (Hauptgebäude %.0f m³)' % (name, hk, vk, vh))
            for nb in R('nebenbau'):                                                                   # andere-seite-FREMD.jpg: der gelbe Bau bleibt unter dem Kopfbau (zweiter Prüfer Runde 4, Befund E)
                d_ = sorted(math.dist(nb['p'][i], nb['p'][(i + 1) % 4]) for i in range(4))[0] if len(nb['p']) == 4 else 0
                fn_ = nb['oben'] - nb['unten'] + (min(7, d_ / 2 * math.tan(math.radians(nb['fn']))) if nb.get('f') == 1 else 0)
                if fn_ >= hk: bef('S3', '%s: Nebenbau (First %.1f m) überragt den Kopfbau (%.1f m)' % (name, fn_, hk))
        bau = [q for q in kk if q['rolle'] in BAU]; pr = [(Polygon(q['p']).exterior.coords) for q in bau]
        sl = [x * vx + y * vy for cs in pr for x, y in cs]; sq = [x * rx + y * ry for cs in pr for x, y in cs]
        lae, bre = max(sl) - min(sl), max(sq) - min(sq)
        if lae < SOLL['laengs'] * bre: bef('S3', '%s: nicht länglich (%.0f × %.0f m)' % (name, lae, bre))
        z.append('%s: Gebäude %.0f m lang, %.0f m breit' % (name, lae, bre))
        fehlt = [t for t in TEILE if not R(t)]
        if fehlt: bef('S3', '%s: es fehlen %s' % (name, ', '.join(fehlt)))
        # S4: Garten
        belegt = shapely.union_all([Polygon(k['p']) for k in K if Polygon(k['p']).intersects(gel) and k.get('rolle') not in ('mauer', 'mauerrest')]).intersection(gel).area
        frei = 1 - belegt / gel.area; z.append('%s: Garten %.1f %% frei (Soll ≥ 90)' % (name, frei * 100))
        if frei < .9: bef('S4', '%s: nur %.1f %% frei' % (name, frei * 100))
    return f, z


VORPLATZ = dict(box=(990, 1110, 1160, 1180), start=(1075.0, 1140.0))   # lage.json bahn.bahnhof.vorplatz; Startpunkt „Bahnhofsvorplatz (Start)“ (gen.py ORTE)


def pruefe_vorplatz(D):
    """S5 Vorplatz (Auftrag 2026-11-18-1847, „3. Ja und ja“ 18:32): Platz „Bahnhofsvorplatz“ im Stand, deckt die Fläche aus lage.json ohne Straßenraum zu ≥ 95 %;
    kein Grundstück und kein Baublock darauf (je ≤ 1 m²); Startpunkt auf dem Platz; der Platz schneidet keine Straße (≤ 1 m² Straßenraum verloren gegenüber
    dem Straßenraum ohne Platz – gemessen als Überlappung Platz/Straßenraum, die nach geo_raum nie sein darf)."""
    f, z = [], []
    SR = mp(D['strassenraum']); Z = box(*VORPLATZ['box']).difference(SR)
    pl = [b for b in D['bloecke'] if b.get('platz') == 'Bahnhofsvorplatz']
    if not pl: return ['Bahnhofsvorplatz fehlt im Stand'], z
    P = shapely.union_all([mp(b['p']) if isinstance(b['p'][0][0][0], list) else shapely.make_valid(Polygon(b['p'][0], b['p'][1:])) for b in pl])
    dk = P.intersection(Z).area / Z.area
    if dk < .95: f.append('Vorplatz deckt nur %.0f %% der Fläche aus lage.json' % (dk * 100))
    g = shapely.union_all([mp(x['p']) for x in D['grundstuecke']]).intersection(P).area
    if g > 1: f.append('%.0f m² Grundstücke auf dem Vorplatz' % g)
    bl = sum(mp(b['p']).intersection(P).area if isinstance(b['p'][0][0][0], list) else shapely.make_valid(Polygon(b['p'][0], b['p'][1:])).intersection(P).area for b in D['bloecke'] if not b.get('platz'))
    if bl > 1: f.append('%.0f m² Baublock auf dem Vorplatz' % bl)
    if not P.contains(Point(VORPLATZ['start'])): f.append('Startpunkt nicht auf dem Vorplatz')
    if P.intersection(SR).area > 1: f.append('Vorplatz schneidet %.0f m² Straßenraum' % P.intersection(SR).area)
    z.append('Vorplatz %.0f m², deckt %.0f %% der Fläche aus lage.json' % (P.area, dk * 100))
    return f, z


BAHNHOF = dict(box=(950, 1052, 1155, 1098), front=100.0, damm_breite=38.0, bahnsteig_hoch=.76, licht=4.0, halle_lang=82.0, mittel_hoch=(13.0, 16.0), vortritt=3.0,
               ende_breite=12.0)
# Auftrag 2026-11-18-1847/1952: Vorbild Dresden-Neustadt (Empfangsgebäude am Fuß der hoch liegenden Gleise, Bahnsteighalle oben), halb so groß (Front 100 m;
# Halle 146 m × 0,565 ≈ 82 m), Damm am Bahnhof etwa 38 m mit zwei Mittelbahnsteigen, Damm schräg verjüngt zur Strecke, eine große Halle über beide Bahnsteige,
# Mittelhalle vortretend und 14–15 m hoch, zwei Eingänge in der Mittelhalle (Fragerunde 19:52–20:04); Bahngelände aus lage.json (bahn.bahnhof.p).


def _hoehe_dach(k):
    """Firsthöhe über Grund wie welt_motor.html (Satteldach: r = min(7, tiefe/2 · tan fn), tiefe = Mittel der beiden Kanten quer zum First)."""
    if k.get('f') != 1 or len(k['p']) != 4: return k['oben'] - k['unten']
    P = k['p']; fr = k['fr']; fl = math.hypot(*fr) or 1; E = [(P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]) for i in range(4)]
    par = [abs((e[0] * fr[0] + e[1] * fr[1]) / fl / (math.hypot(*e) or 1)) for e in E]; i0 = 0 if par[0] >= par[1] else 1
    tiefe = (math.hypot(*E[(i0 + 1) % 4]) + math.hypot(*E[(i0 + 3) % 4])) / 2
    return k['oben'] - k['unten'] + min(7, tiefe / 2 * math.tan(math.radians(k['fn'])))


def pruefe_bahnhof(H, D, krone):
    """B1–B5 (Fassung 2, vor Runde 2 geschrieben): B1 Lage – Empfangsgebäude im Bahngelände, nicht auf Straße, Grundstück, Wasser, Front ≤ 1,5 m vom Straßenraum;
    B2 Form – Front 100 m ± 20 %, Mittelhalle mittig (± 5 m), 13–16 m hoch und ≥ 3 m vor den Flügeln, höher als die Flügel, Flügel gleich lang (± 1 m), zwei Eingänge
    an der Front der Mittelhalle; B3 Bahnsteige – zwei, je mit Gleis auf beiden Seiten (Mittelbahnsteig: Bahnsteigdamm reicht ≥ 3 m über beide Kanten hinaus),
    je ≥ 100 m lang, Oberkante Dammkrone + 0,76 m ± 0,3, eine Halle über beiden (≥ 80 % jedes Bahnsteigs überdeckt), ≥ 4 m frei, Hallenlänge 82 m ± 20 %;
    B4 Eingänge ≤ 20 m vom Bahnhofsvorplatz (nur mit Vorplatz im Stand); B5 Bahnsteigdamm 38 m ± 20 % breit, an beiden Enden auf ≤ 12 m verjüngt, Oberkante = Dammkrone ± 0,3."""
    K = [k for k in H['koerper'] if k.get('sonder') == 'Bahnhof']; f = []; z = []
    if not K: return ['Bahnhof fehlt'], z
    R = lambda r: [k for k in K if k['rolle'] == r]
    SR = mp(D['strassenraum']); WA = mp(D['wasser']); GR = shapely.union_all([mp(g['p']) for g in D['grundstuecke']]); BX = box(*BAHNHOF['box'])
    emp = R('empfang') + R('mittelhalle'); dm = R('bahnsteigdamm')
    if not emp or not dm: return ['B1: Empfangsgebäude oder Bahnsteigdamm fehlt'], z
    E = shapely.union_all([Polygon(k['p']) for k in emp]); DM = shapely.union_all([Polygon(k['p']) for k in dm])
    for nm, F_ in (('Straßenraum', SR), ('Wasser', WA), ('Grundstück', GR)):
        a = shapely.union_all([Polygon(k['p']) for k in K if not k.get('schwebend')]).intersection(F_).area
        if a > .5: f.append('B1: %.1f m² auf %s' % (a, nm))
    if E.difference(BX.buffer(.05)).area > .5: f.append('B1: Empfangsgebäude ragt aus dem Bahngelände')
    x0, y0, x1, y1 = E.bounds
    ds = SR.distance(box(x0, y1 - .1, x1, y1))
    if ds > 1.5: f.append('B1: Front %.1f m vom Straßenraum' % ds)
    fr = x1 - x0
    if abs(fr - BAHNHOF['front']) > .2 * BAHNHOF['front']: f.append('B2: Front %.0f m (Soll 100 ± 20 %%)' % fr)
    mh = R('mittelhalle'); fl = R('empfang')
    if len(mh) != 1 or len(fl) != 2: f.append('B2: Mittelhalle und zwei Flügel erwartet')
    else:
        m = mh[0]; hm = _hoehe_dach(m); hf = max(_hoehe_dach(k) for k in fl); M = Polygon(m['p'])
        if not BAHNHOF['mittel_hoch'][0] <= hm <= BAHNHOF['mittel_hoch'][1]: f.append('B2: Mittelhalle %.1f m hoch (Soll 13–16)' % hm)
        if hm <= hf: f.append('B2: Mittelhalle nicht höher als die Flügel')
        if abs(M.centroid.x - (x0 + x1) / 2) > 5: f.append('B2: Mittelhalle nicht in der Mitte')
        vt = M.bounds[3] - max(Polygon(k['p']).bounds[3] for k in fl)
        if vt < BAHNHOF['vortritt']: f.append('B2: Mittelhalle tritt nur %.1f m vor' % vt)
        lw = sorted(Polygon(k['p']).bounds[2] - Polygon(k['p']).bounds[0] for k in fl)
        if abs(lw[0] - lw[1]) > 1: f.append('B2: Flügel nicht gleich lang')
        tu = m.get('tueren') or []
        if len(tu) != 2 or any(Point(t).distance(box(M.bounds[0], M.bounds[3] - .5, M.bounds[2], M.bounds[3] + .5)) > .5 for t in tu): f.append('B2: nicht zwei Eingänge an der Front der Mittelhalle')
        z.append('Bahnhof: Front %.0f m, Mittelhalle %.1f m hoch, %.1f m vortretend, Flügel %.1f m' % (fr, hm, vt, hf))
    bs = R('bahnsteig'); ha = R('halle')
    if len(bs) != 2: f.append('B3: %d Bahnsteige (Soll 2)' % len(bs))
    HA = shapely.union_all([Polygon(k['p']) for k in ha]) if ha else Polygon()
    if len(ha) != 1: f.append('B3: %d Hallen (Soll eine über beiden Bahnsteigen)' % len(ha))
    elif abs((HA.bounds[2] - HA.bounds[0]) - BAHNHOF['halle_lang']) > .2 * BAHNHOF['halle_lang']: f.append('B3: Halle %.0f m lang (Soll 82 ± 20 %%)' % (HA.bounds[2] - HA.bounds[0]))
    for k in bs:
        P = Polygon(k['p']); b_ = P.bounds
        if b_[2] - b_[0] < 100: f.append('B3: Bahnsteig %.0f m lang' % (b_[2] - b_[0]))
        if abs(k['oben'] - (krone + BAHNHOF['bahnsteig_hoch'])) > .3: f.append('B3: Bahnsteig-Oberkante %.2f m (Soll %.2f)' % (k['oben'], krone + BAHNHOF['bahnsteig_hoch']))
        if not (DM.contains(Point((b_[0] + b_[2]) / 2, b_[1] - 3)) and DM.contains(Point((b_[0] + b_[2]) / 2, b_[3] + 3))): f.append('B3: Bahnsteig ohne Gleis auf beiden Seiten')
        if not ha or P.intersection(HA).area < .8 * P.intersection(box(HA.bounds[0], b_[1], HA.bounds[2], b_[3])).area or P.intersection(HA).area == 0: f.append('B3: Bahnsteig nicht überdacht')
        elif min(h_['unten'] for h_ in ha) - k['oben'] < BAHNHOF['licht']: f.append('B3: unter der Halle nur %.1f m frei' % (min(h_['unten'] for h_ in ha) - k['oben']))
    vp = [b for b in D['bloecke'] if b.get('platz') == 'Bahnhofsvorplatz']
    if vp:
        V = shapely.union_all([mp(b['p']) for b in vp])
        for t in [t for k in emp for t in (k.get('tueren') or ([k['tuer']] if k.get('tuer') else []))]:
            if V.distance(Point(t)) > 20: f.append('B4: Eingang %.0f m vom Vorplatz' % V.distance(Point(t)))
    b_ = DM.bounds; br = b_[3] - b_[1]
    if abs(br - BAHNHOF['damm_breite']) > .2 * BAHNHOF['damm_breite']: f.append('B5: Bahnsteigdamm %.1f m breit (Soll 38 ± 20 %%)' % br)
    for xe in (b_[0] + .3, b_[2] - .3):
        q = DM.intersection(LineString([(xe, b_[1] - 1), (xe, b_[3] + 1)])).length
        if q > BAHNHOF['ende_breite']: f.append('B5: Damm am Ende %.0f m breit (nicht verjüngt)' % q)
    if any(abs(k['oben'] - krone) > .3 for k in dm): f.append('B5: Bahnsteigdamm-Oberkante nicht auf der Dammkrone (%.2f m)' % krone)
    z.append('Bahnhof: Damm %.1f m breit, %d Bahnsteige, %d Halle(n), Dammkrone %.2f m' % (br, len(bs), len(ha), krone))
    return f, z


def dammkrone(karte):
    K = json.load(open(karte))['koerper']; d = [k for k in K if k.get('art') == 'damm' and 950 <= Polygon(k['p']).centroid.x <= 1155]
    return sum(k['oben'] for k in d) / len(d) if d else 0.0


if __name__ == '__main__':
    a = sys.argv[1:]; st = a[a.index('--stand') + 1] if '--stand' in a else 'art/karte3/geo/stand-l2.json'
    H = json.load(open(a[0])); D = json.load(open(st))
    if '--gegenprobe' in a:
        def verdorben(art):
            H2 = copy.deepcopy(H); K2 = H2['koerper']; s = [k for k in K2 if k.get('teil') == 'sonderbau']
            if art == 'S1':
                for k in s:
                    if k['rolle'] in ('haupt', 'anbau'):
                        k['p'] = [[x + 60, y] for x, y in k['p']]
                        if k.get('tuer'): k['tuer'] = [k['tuer'][0] + 60, k['tuer'][1]]
            elif art == 'S2':
                ts = [k for k in s if k['rolle'] == 'mauer' and k.get('tor_seite')]
                ts[0]['p'] = [list(c) for c in shapely.unary_union([Polygon(k['p']) for k in ts]).convex_hull.exterior.coords[:-1]]
                for k in ts[1:]: K2.remove(k)
            elif art == 'S2-Höhe':
                for k in s:
                    if k['rolle'] == 'mauer': k['oben'] = k['unten'] + 2.5
            elif art == 'S3':
                t = next(k for k in s if k['rolle'] == 'turm'); sc = [k for k in s if k['rolle'] == 'schornstein']
                ct, cs = Polygon(t['p']).centroid, Polygon(sc[0]['p']).centroid
                t['p'] = [[x - ct.x + cs.x, y - ct.y + cs.y] for x, y in t['p']]
                for k in sc: k['p'] = [[x - cs.x + ct.x, y - cs.y + ct.y] for x, y in k['p']]
            elif art == 'S3-First':
                for k in s:
                    if k['rolle'] == 'haupt': k['oben'] = k['unten'] + 10.0
            elif art == 'S3-Kopfbau':
                for k in s:
                    if k['rolle'] == 'kopfbau': k['oben'] = k['unten'] + 15.0
            elif art == 'S2-Torbogen':
                for k in [k for k in s if k['rolle'] == 'torbogen' and k.get('name') == 'Hörma und Söhne']: K2.remove(k)
            elif art == 'S4':
                g = Polygon(H2['sonder_gelaende']['Kesselhaus']).buffer(-12); K2.append(dict(haus='X', teil='hofbau', rolle='x', p=[list(c) for c in g.exterior.coords[:-1]], unten=3.5, oben=6))
            return H2
        ok = True
        for art in ('S1', 'S2', 'S2-Höhe', 'S2-Torbogen', 'S3', 'S3-First', 'S3-Kopfbau', 'S4'):
            f, _ = pruefe(verdorben(art), D); an = art[:2] in f; ok &= an
            print('Gegenprobe %s: %s' % (art, 'schlägt an' if an else 'schlägt NICHT an'))
        if '--bahnhof' in a:                                                                           # B: Empfangsgebäude auf die Straße, Mittelhalle niedrig, Halle weg, Damm 10 m
            kr = dammkrone(a[a.index('--karte') + 1] if '--karte' in a else 'art/karte3/l3/karte.json')
            for art in ('B1', 'B2', 'B3', 'B5'):
                H2 = copy.deepcopy(H); s_ = [k for k in H2['koerper'] if k.get('sonder') == 'Bahnhof']
                for k in s_:
                    if art == 'B1' and k['rolle'] in ('empfang', 'mittelhalle'): k['p'] = [[x, y + 15] for x, y in k['p']]
                    if art == 'B2' and k['rolle'] == 'mittelhalle': k['oben'] = k['unten'] + 4
                    if art == 'B5' and k['rolle'] == 'bahnsteigdamm': k['p'] = [[x, 1070 if y < 1070 else min(y, 1080)] for x, y in k['p']]
                if art == 'B3': H2['koerper'] = [k for k in H2['koerper'] if not (k.get('sonder') == 'Bahnhof' and k['rolle'] == 'halle')]
                fb, _ = pruefe_bahnhof(H2, D, kr); an = any(x.startswith(art) for x in fb); ok &= an
                print('Gegenprobe %s: %s' % (art, 'schlägt an' if an else 'schlägt NICHT an'))
        print('GEGENPROBE: schlägt an' if ok else 'GEGENPROBE: schlägt NICHT an'); sys.exit(0 if ok else 1)
    f, z = pruefe(H, D)
    if '--vorplatz' in a or '--bahnhof' in a:                                                       # S5 erst, wenn der Vorplatz eingeschaltet ist (lage.py, Frage an den Projektinhaber)
        fv, zv = pruefe_vorplatz(D); z += zv
        if fv: f['S5'] = fv
    if '--bahnhof' in a:
        fb, zb = pruefe_bahnhof(H, D, dammkrone(a[a.index('--karte') + 1] if '--karte' in a else 'art/karte3/l3/karte.json')); z += zb
        if fb: f['B'] = fb
    for s in z: print(s)
    for p in ('S1', 'S2', 'S3', 'S4') + (('S5',) if '--vorplatz' in a or '--bahnhof' in a else ()) + (('B',) if '--bahnhof' in a else ()): print('%s %s' % (p, 'ok' if p not in f else 'Befunde %d: %s' % (len(f[p]), ' · '.join(f[p][:5]))))
    print('SONDERBAUTEN: ok' if not f else 'SONDERBAUTEN: %d Befunde' % sum(len(v) for v in f.values())); sys.exit(1 if f else 0)
