import json, sys
G = '/home/claude/theblock/art/karte3/geo/'
a = json.load(open(G + sys.argv[1])); b = json.load(open(G + sys.argv[2]))
for k, ks in (('P2', ('luecke_m2', 'ueberlappung_m2')), ('P3', ('ohne_front',)), ('P4', ('schief',)), ('P5', ('breite_ausserhalb', 'tiefer_35m', 'hof_nur_gezaehlt')), ('P6', ('lose_enden',)), ('P7', ('anteil_wie_vorbild',)), ('P10', ('kurze_grenzkanten', 'spitze_winkel')), ('P12', ('zu_viele_ecken', 'grundstuecke')), ('P13', ('arme',)), ('P14', ('fuellung_unter_05',)), ('P15', ('knicke',))):
    print(k, {kk: (a[k].get(kk), b[k].get(kk)) for kk in ks})
