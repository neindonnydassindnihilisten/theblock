// THE BLOCK – Prüfung der Gruppen-Hilfe test/k3-gruppe.cjs (Paket M0, Bauzettel docs/plan/bauzettel-pruefstand-mh.md Punkt 3). Vor dem Einbau in die Welttests geschrieben.
// G1 Probe der Spur (jede Datei außer der Hauptfassung): nur „Neu zum Testen“ zählt, „nur eigene in Neu“ bleibt an (probe = true) – genau wie vor M0.
// G2 Hauptfassung: Test-Gruppen („Neu zum Testen“, „Getestet …“, „Proben …“) zählen; Start, Pflichtorte, leer, fehlend zählen nicht.
// G3 Die Art entscheidet der Dateiname, nicht die Lage der Punkte (eine kaputte Probe kann sich nicht selbst grün melden).
// Gegenprobe (--gegenprobe): eine Hilfe, die alles durchlässt, muss hier rot werden.
const GEGEN = process.argv.includes('--gegenprobe');
let H = require('./k3-gruppe.cjs');
if (GEGEN) H = Object.assign({}, H, { art: () => ({ haupt: true, probe: false, gruppeOk: () => true, name: 'egal' }) });
const f = [], ok = (b, t) => { if (!b) f.push(t); };
const P = H.art('/x/dist/der-block-karte3-probe-b.html'), A = H.art('/home/user/theblock/dist/der-block-spiel-raster-stadt.html'), V = H.art('/x/dist/der-block-spiel-raster-stadt-vorher.html');
ok(P.probe && !P.haupt && P.gruppeOk('Neu zum Testen') && !P.gruppeOk('Proben (vor der Spielfassung)') && !P.gruppeOk('Getestet (Gamedesign 25.–27.11.)'), 'G1 Probe: nur „Neu zum Testen“');
ok(A.haupt && !A.probe && V.haupt, 'G2 Hauptfassung erkannt (auch -vorher)');
for (const k of ['Neu zum Testen', 'Getestet (Gamedesign 25.–27.11.)', 'Getestet (Schritte 1–2)', 'Proben (vor der Spielfassung)']) ok(A.gruppeOk(k), 'G2 Test-Gruppe nicht angenommen: ' + k);
for (const k of ['Start', 'Pflichtorte (Lage)', '', undefined, null, 'proben']) ok(!A.gruppeOk(k), 'G2 Nicht-Test-Gruppe angenommen: ' + JSON.stringify(k));
ok(H.art('').probe && H.art(undefined).probe, 'G3 ohne Datei: Probe (streng)');
ok(H.art('/x/dist/der-block-spiel-raster-stadt-probe-crews.html').probe && H.art('/x/der-block-spiel-raster-stadt.html.bak').probe && H.art('/x/mein-der-block-spiel-raster-stadt.html').probe, 'G3 ähnliche Namen gelten als Probe');
{ process.env.K3_HAUPTFASSUNG = '1'; ok(H.art('/x/dist/der-block-karte3-probe-b.html').probe, 'G3 kein Schalter von außen'); delete process.env.K3_HAUPTFASSUNG; }
console.log(f.length ? 'GRUPPE: ' + f.length + ' Befunde\n' + f.join('\n') : 'GRUPPE: ok (G1–G3)');
if (GEGEN) { console.log(f.length ? 'GEGENPROBE: schlägt an' : 'GEGENPROBE: schlägt NICHT an'); process.exit(f.length ? 0 : 1); }
process.exit(f.length ? 1 : 0);
