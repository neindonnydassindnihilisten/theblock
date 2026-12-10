# THE BLOCK – Prüfung „keine Reste der Spielsysteme“ in einer gebauten Spieldatei (Auftrag 2026-12-10-1357-systeme-raus).
# Erst gemessen (Ausgangswert an der Testfassung 10.12., 12:00), dann gebaut (Regel 14, F27).
# Aufruf: python3 tools/grund/pruef_reste.py <spieldatei.html> [--fahren]   → Rückgabewert 0 nur ohne jeden Treffer.
# Sucht im Text der Datei (Code und Daten) nach den Kennzeichen jedes Systems: Kern-Namen (K3.…), Haken (window.__…),
# Datenfelder (D.…), Bedienelemente (Element-Ids) und Sprungpunkte „Test: …“. --fahren: Fahren bleibt (Entscheidung des Projektinhabers).
# 10.12., Fundament (Auftrag 2026-12-10-1832-fundament): der neue Speicherweg legt den Stand mit localStorage.getItem/setItem(SPEICHER | SPEICHER_VORHER) ab –
#   diese Aufrufe zählen nicht als Rest; jedes andere localStorage (z. B. das alte K3.Spielstand) weiterhin.
# 10.12., nach dem ersten Bau: „Test: Fußgängerzone …“ ist ein Ort der Stadt, kein System – Muster mit (?!zone) eingegrenzt.
import re, sys
SYSTEME = {
    'Leute und NPC': [r'K3\.Fuss\b', r'K3\.Npc', r'K3\.Leute3', r'K3\.Verkehrsleute', r'__k3leute', r'LEUTE_MAX', r'leuteSchritt', r'"k3f"\s*:', r'Test: Leute', r'Test: Fußgänger(?!zone)'],
    'Verkehr': [r'K3\.Verkehr3', r'K3\.Welt\b', r'verkehrSchritt', r'Verkehr2', r'"k3v"\s*:', r'K3AMP', r'Test: Verkehr'],
    'Polizei und Fahndung': [r'K3\.Polizei', r'K3\.Ermittlung', r'Fahndung', r'Test: Polizei'],
    'Kampf und Waffen': [r'K3\.Nahkampf', r'K3\.Schuss', r'K3\.Wurf', r'K3\.Kampf', r'"kampfprobe"\s*:', r'Test: Kampf', r'Pistole'],
    'Geld und Wirtschaft': [r'K3\.Geld3', r'K3\.Wirtschaft', r'K3\.Betriebe', r'K3\.Lieferwagen', r'K3\.Ware3', r'K3\.LadenTheke', r'"k3g"\s*:', r'Geldautomat', r'Test: Geld', r'Test: Wirtschaft'],
    'Inventar, Leben, Speichern': [r'K3\.Inventar', r'K3\.Beutel', r'K3\.Leben3', r'K3\.Rausch', r'K3\.Sucht', r'K3\.Spielstand', r'localStorage(?!\.(?:getItem|setItem)\((?:SPEICHER|SPEICHER_VORHER)\b)', r'Test: Beutel', r'Test: Leben'],
    'Kesselhaus-Basis, Growhaus, Bauen, Immobilien': [r'K3\.Basis3', r'K3\.Growhaus', r'K3\.Bauen3', r'K3\.Immobilien', r'"bau"\s*:\s*\{', r'Test: Kesselhaus –', r'Test: Growhaus', r'Test: Bauen'],
    'Jobs und Nebensachen': [r'K3\.Kurier', r'K3\.Arbeit', r'K3\.Aufstieg', r'K3\.Crews', r'K3\.Heist', r'K3\.Labor', r'K3\.Fund3', r'K3\.Flohmarkt', r'K3\.Rennen', r'K3\.Autohaendler', r'K3\.Autoklau', r'K3\.Schaden', r'K3\.Kleinkram', r'K3\.Telefon', r'K3\.Statistik', r'K3\.Szenen', r'K3\.Gesamt'],
    'ÖPNV und Taxi': [r'K3\.Oepnv', r'K3\.Strassenbahn', r'K3\.Taxi', r'K3\.Mitfahren', r'K3\.Polizeiwagen', r'Test: Bus', r'Test: Taxi'],
    'Menüs und Anzeige': [r'K3\.Menue', r'K3\.Aktionen', r'K3\.Machbar', r'K3\.Anzeige', r'K3\.Karte3', r'uiFenster', r'__spielUI', r'__spiel\b', r'Neu zum Testen', r'Test: Menü', r'Test: Aktion', r'Test: Spiel'],
    'alte Platzhalter im Motor': [r'karoZeig', r'radioWeiter', r'id="radio"', r'zeitlupe'],
}
FAHREN = {'Fahren': [r'K3\.Fahren', r'K3\.Cockpit', r'K3\.Wagentypen', r'fahren3', r'einAus', r'imAuto\b', r'"cockpit"\s*:', r'Test: Fahren']}
if __name__ == '__main__':
    a = sys.argv[1:]; html = open(a[0], encoding='utf-8').read()
    S = dict(SYSTEME, **({} if '--fahren' in a else FAHREN))
    gesamt = 0
    for name, muster in S.items():
        treffer = [(m, len(re.findall(m, html))) for m in muster]; n = sum(t for _, t in treffer); gesamt += n
        print(('OK   ' if n == 0 else 'REST ') + name + ': ' + (str(n) + ' Treffer – ' + ', '.join('%s ×%d' % (m, t) for m, t in treffer if t) if n else 'keine Treffer'))
    print('Gesamt:', gesamt, 'Treffer in', a[0]); sys.exit(1 if gesamt else 0)
