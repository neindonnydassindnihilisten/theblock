// THE BLOCK – Gruppen-Erwartung der Welttests (Paket M0, Bauzettel docs/plan/bauzettel-pruefstand-mh.md Punkt 3; Vorschlag uebergabe-ausbau.md 6.4).
// Die Welttests der Spuren verlangen, dass ihre Sprungpunkte in „Neu zum Testen“ stehen und dort sonst nichts. Auf der Hauptfassung
// (dist/der-block-spiel-raster-stadt*.html) steht in „Neu zum Testen“, was die letzte Lieferung zeigen soll; die Punkte der Spuren stehen dort
// in den Test-Gruppen („Getestet …“, „Proben …“).
// Regel: welche Art Datei es ist, entscheidet der Dateiname (nicht die Lage der Punkte – sonst würde eine kaputte Probe sich selbst grün melden).
//   Probe der Spur (jede andere Datei): wie bisher – Punkte in „Neu zum Testen“, dort nichts anderes (probe = true).
//   Hauptfassung: Punkte vorhanden, in einer Test-Gruppe (gruppeOk); „nur eigene Punkte in Neu“ prüft hier niemand (das prüft der Ladetest).
// Was der Test an den Punkten danach prüft (die Mechanik), bleibt unverändert.
const NEU = 'Neu zum Testen';
const HAUPT = /\/der-block-spiel-raster-stadt(-vorher)?\.html$/;   // genau die Hauptfassung und ihre Sicherung (zweiter Prüfer M0, Befund 2)
const TESTGRUPPE = k => typeof k === 'string' && (k === NEU || k.startsWith('Getestet') || k.startsWith('Proben'));
function art(datei) {
  const haupt = HAUPT.test(String(datei || ''));   // nur der Dateiname (Befund 1: kein Schalter von außen)
  return { haupt, probe: !haupt, NEU, gruppeOk: k => haupt ? TESTGRUPPE(k) : k === NEU, name: haupt ? 'einer Test-Gruppe (Hauptfassung)' : '„' + NEU + '“' };
}
module.exports = { art, NEU, TESTGRUPPE, HAUPT };
