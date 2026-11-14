#!/usr/bin/env python3
# THE BLOCK – Welt gegen Karte je Feld (Bauzettel „Generator mit Erdbau“, Schritt 1, 14.11.2026). Erst messen, dann bauen.
# Vergleicht die Höhe, die der Motor bekommt (Höhenbild der Spieldatei, je Feld), mit der Höhe der Karte:
#   art/karte2/hoehe_fertig.npy (Ausgabe des Erdbaus, sobald es sie gibt), sonst art/karte2/hoehe.npy (Rohgelände, Eingabe des Generators).
# Ziel nach dem Umbau: unter 5 cm, außer an Bauwerken. Heute zeigt es, wie stark die Welt das Gelände selbst umformt (sechs Schichten, ursachen.md U2).
# Dazu: Prüfsumme der Eingabe hoehe.npy (darf der Erdbau nie überschreiben).
# Aufruf: python3 tools/pruef_welt_je_feld.py [spieldatei] [kartenordner]
import sys, os, json, hashlib
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); sys.path.insert(0, 'tools')
import welt_lesen as WL
datei = sys.argv[1] if len(sys.argv) > 1 else 'dist/der-block-welt.html'; ordn = sys.argv[2] if len(sys.argv) > 2 else 'art/karte2'
ref = os.path.join(ordn, 'hoehe_fertig.npy'); ref = ref if os.path.exists(ref) else os.path.join(ordn, 'hoehe.npy')
R = np.load(ref).astype(np.float64); W = WL.Welt(WL.laden(datei)); Z = W.GZ[:R.shape[0], :R.shape[1]].astype(np.float64); T = W.T
d = np.abs(Z - R); trocken = T != 4
print('Welt gegen Karte je Feld – Bezug %s' % ref)
print('Prüfsumme der Eingabe hoehe.npy: %s' % hashlib.sha256(open(os.path.join(ordn, 'hoehe.npy'), 'rb').read()).hexdigest()[:16])
print('alle trockenen Felder: Median %.2f m · 95 %% %.2f m · über 5 cm %.1f %% · über 0,5 m %.1f %% · über 2 m %.1f %%' % (
    np.median(d[trocken]), np.percentile(d[trocken], 95), 100 * np.mean(d[trocken] > .05), 100 * np.mean(d[trocken] > .5), 100 * np.mean(d[trocken] > 2)))
for t, n in ((1, 'Fahrbahn'), (2, 'Gehweg'), (3, 'Wiese'), (5, 'Haus'), (8, 'Hof'), (9, 'Brücke'), (14, 'Sand')):
    m = T == t
    if m.any(): print('  %-9s %7d Felder · über 5 cm %5.1f %% · über 0,5 m %5.1f %%' % (n, int(m.sum()), 100 * np.mean(d[m] > .05), 100 * np.mean(d[m] > .5)))
