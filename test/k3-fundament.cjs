// THE BLOCK – Test des Fundaments Karte 3 (ohne Bild). Aufruf: node test/k3-fundament.cjs   → Rückgabewert 0 = bestanden
// Bauzettel docs/plan/bauzettel-fundament-k3.md, Abschnitt „Woran fertig“ (F1–F9). Jede Prüfung hat eine Gegenprobe, die anschlagen muss.
const K3 = require('../src/k3/fundament.js');
let fehl = 0; const ok = (bed, text) => { console.log((bed ? 'ok     ' : 'FEHLER ') + text); if (!bed) fehl++; };

// Ein Spielzeug-System: läuft mit eigenem Zufall herum und meldet ab und zu ein Ereignis
function spielzeug(n = 50) {
  return { a: Array.from({ length: n }, (_, i) => ({ x: i, y: 0 })), gehoert: 0,
    schritt(dt, w) { for (const p of this.a) { p.x += (this.zufall.zahl() - .5) * dt * 3; p.y += (this.zufall.zahl() - .5) * dt * 3; } if (this.zufall.zahl() < .01) w.ereignisse.melde('hupe', { x: this.a[0].x, y: this.a[0].y }); },
    zustand() { return this.a.flatMap(p => [p.x, p.y]); } };
}
function welt(saat) { const w = new K3.Welt({ saat }); w.melde_an('leute', 'leute', spielzeug()); w.melde_an('autos', 'verkehr', spielzeug(20)); return w; }

// F1 Gleichlauf: gleiche Saat → gleiche Prüfsumme nach einer Spielstunde; andere Saat → andere
{ const a = welt(7), b = welt(7), c = welt(8); a.laufe(3600); b.laufe(3600); c.laufe(3600);
  ok(a.pruefsumme() === b.pruefsumme(), 'F1 gleiche Saat, gleiche Prüfsumme nach 1 Spielstunde (' + a.pruefsumme() + ')');
  ok(a.pruefsumme() !== c.pruefsumme(), 'F1 Gegenprobe: andere Saat, andere Prüfsumme'); }
// F2 Die Bildrate ändert das Ergebnis nicht: 60 Bilder/s, 20 Bilder/s und unregelmäßig ergeben nach gleicher echter Zeit dieselbe Runde und Prüfsumme
{ const w60 = welt(3), w20 = welt(3), wx = welt(3), z = new K3.Zufall(99);
  for (let i = 0; i < 60 * 120; i++) w60.vorlauf(1 / 60);
  for (let i = 0; i < 20 * 120; i++) w20.vorlauf(1 / 20);
  let t = 0; while (t < 120 - 1e-9) { const d = Math.min(120 - t, z.zwischen(0.004, 0.09)); wx.vorlauf(d); t += d; }
  ok(Math.abs(w60.runde - 3600) <= 1 && Math.abs(w20.runde - 3600) <= 1, 'F2 120 s echte Zeit = 3600 Runden bei 60 und 20 Bildern/s (' + w60.runde + ', ' + w20.runde + ')');
  const gerade = n => { const w = welt(3); for (let i = 0; i < n; i++) w.schritt(); return w.pruefsumme(); };
  ok(w60.pruefsumme() === gerade(w60.runde) && w20.pruefsumme() === gerade(w20.runde) && wx.pruefsumme() === gerade(wx.runde), 'F2 Prüfsumme hängt nur an der Zahl der Runden, nicht an der Bildrate');
  ok(Math.abs(wx.runde - 3600) <= 1, 'F2 unregelmäßige Bilder (4–90 ms): ' + wx.runde + ' Runden'); }
// F3 Todesspirale: ein Bild von 1 s bringt höchstens 6 Runden (die Welt läuft langsamer, sie stockt nicht)
{ const w = welt(1); const r = w.vorlauf(1.0); ok(r.runden === K3.MAX_RUNDEN_JE_BILD, 'F3 langes Bild: ' + r.runden + ' Runden (höchstens ' + K3.MAX_RUNDEN_JE_BILD + ')');
  const w2 = welt(1); w2.vorlauf(1.0); w2.vorlauf(1 / 30); ok(w2.runde <= K3.MAX_RUNDEN_JE_BILD + 2, 'F3 kein Nachholen danach (' + w2.runde + ' Runden)'); }
// F4 Uhr: 48 echte Minuten = ein Spieltag; Stunde, Fenster, Wochentag
{ const w = new K3.Welt(); const t0 = w.uhr.tag, h0 = w.uhr.stunde; w.laufe_echt(48 * 60);
  ok(w.uhr.tag === t0 + 1 && w.uhr.stunde === h0, 'F4 48 echte Minuten = 1 Spieltag (Tag ' + t0 + ' → ' + w.uhr.tag + ', ' + w.uhr.text() + ')');
  w.uhr.stelle(17, 30); ok(w.uhr.fenster === 8 && w.uhr.text() === '17:30', 'F4 Uhr stellen: 17:30, Zeitfenster 8');
  const u = new K3.Uhr({ start: 5 * 86400 }); ok(u.wochentag === 5 && !u.werktag, 'F4 Tag 5 ist Samstag, kein Werktag');
  const u0 = new K3.Uhr(); ok(u0.wochentag === 0 && u0.text() === '08:00', 'F4 Start: Montag 08:00 (' + u0.wochentag + ', ' + u0.text() + ')'); }
// F5 Ereignisse wirken erst in der nächsten Runde; Obergrenze je Spielminute; Ablauf nach Dauer
{ const w = new K3.Welt(); let gehoert = []; w.ereignisse.hoere(e => gehoert.push([w.runde, e.art]), ['schuss']);
  const sys = { schritt(dt, w_) { if (w_.runde === 5) w_.ereignisse.melde('schuss', { x: 10, y: 10, dauer: 30, reichweite: 80 }); } };
  w.melde_an('t', 'folgen', sys); w.laufe_echt(1);
  ok(gehoert.length === 1 && gehoert[0][0] === 6, 'F5 in Runde 5 gemeldet, in Runde ' + (gehoert[0] || ['–'])[0] + ' verteilt');
  ok(w.ereignisse.nahe(50, 50).length === 1 && w.ereignisse.nahe(200, 200).length === 0, 'F5 Reichweite 80 m: nah ja, fern nein');
  w.laufe(40); ok(w.ereignisse.aktiv.length === 0, 'F5 nach Ablauf der Dauer verschwunden');
  const e = new K3.Ereignisse({ grenze: 10 }); for (let i = 0; i < 50; i++) e.melde('hupe'); ok(e.neu.length === 10 && e.verworfen === 40, 'F5 Obergrenze 10 je Spielminute: ' + e.neu.length + ' angenommen, ' + e.verworfen + ' verworfen'); }
// F6 Plätze: nie doppelt; Belegung verfällt, wenn keiner kommt; angekommen bleibt
{ const p = new K3.Plaetze([{ id: 'P1', art: 'parken', x: 0, y: 0 }, { id: 'P2', art: 'parken', x: 5, y: 0, plaetze: 2 }]);
  ok(p.belege('P1', 'a', 100) && !p.belege('P1', 'b', 100), 'F6 zweiter auf demselben Platz abgewiesen');
  ok(p.belege('P2', 'a', 50) && p.belege('P2', 'b', 50) && !p.belege('P2', 'c', 50), 'F6 Platz für zwei: dritter abgewiesen');
  p.angekommen('P2', 'a'); p.pflege(60); ok(p.frei('P2') === 1 && p.verfallen === 1, 'F6 nicht angekommen → verfallen, angekommen bleibt');
  ok(p.doppelt() === 0, 'F6 doppelt belegt: 0');
  ok(JSON.stringify(p.naechste('parken', 4, 0).map(x => x[1])) === '["P2"]', 'F6 nächster freier Platz'); }
// F7 Datenschicht meldet fehlende Felder, falsche Typen und doppelte Schlüssel; Gegenprobe: saubere Tabelle ohne Fehler
{ const d = new K3.Daten(); d.lade('haus', [{ id: 'G1', wohnungen: 4, viertel: 'Altstadt' }, { id: 'G2', wohnungen: 'vier', viertel: 'Altstadt' }, { id: 'G1', viertel: 'X' }], { wohnungen: 'zahl', viertel: 'text', laden: '?text' });
  ok(d.fehler.length === 3, 'F7 drei Fehler gefunden: ' + d.fehler.join('; '));
  const d2 = new K3.Daten(); d2.lade('haus', [{ id: 'G1', wohnungen: 4, viertel: 'A' }], { wohnungen: 'zahl', viertel: 'text', laden: '?text' }); ok(d2.fehler.length === 0, 'F7 Gegenprobe: saubere Tabelle, 0 Fehler'); }
// F8 Feste Reihenfolge, egal in welcher Folge sich die Systeme anmelden
{ const w = new K3.Welt(), spur = []; const s = n => ({ schritt() { spur.push(n); } });
  w.melde_an('V', 'verkehr', s('V')); w.melde_an('F', 'folgen', s('F')); w.melde_an('L', 'leute', s('L')); w.melde_an('S', 'stufen', s('S')); w.schritt();
  ok(spur.join('') === 'SLVF', 'F8 Reihenfolge Stufen → Leute → Verkehr → Folgen (' + spur.join('') + ')'); }
// F9 Tempo: ein Spieltag mit dem Spielzeug (70 bewegte Dinge) ohne Bild
{ const w = welt(5), a = Date.now(); w.laufe(86400); const s = (Date.now() - a) / 1000;
  ok(s < 20, 'F9 ein Spieltag (' + w.runde + ' Runden) in ' + s.toFixed(1) + ' s gerechnet'); }

console.log(fehl ? '\nFundament: ' + fehl + ' FEHLER' : '\nFundament: alle Prüfungen bestanden'); process.exit(fehl ? 1 : 0);
