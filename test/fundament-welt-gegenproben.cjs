// THE BLOCK – Gegenproben zu FU10 (Auftrag 2026-12-10-1832-fundament): absichtlich falsche Fassungen der gebauten Spieldatei; jede muss FU10 rot machen,
// und zwar an dem Teil, den sie trifft. Aufruf aus einem Arbeitsordner: node /home/user/theblock/test/fundament-welt-gegenproben.cjs [spieldatei]   (rund 45 s je Probe)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const datei = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist', 'der-block-fundament.html'));
const PROBEN = [
  ['pause_ohne_wirkung', 'Esc', "W.pause(true);for(const k in taste)taste[k]=0;mausFrei();", "W.pause(false);for(const k in taste)taste[k]=0;mausFrei();"],
  ['q_e_drehen_wieder', 'dreht nicht', "kam.gier+=((an('kamera_rechts')?1:0)-(an('kamera_links')?1:0))*dt*2.2", "kam.gier+=((an('kamera_rechts')||an('handlung')?1:0)-(an('kamera_links')||an('menue')?1:0))*dt*2.2"],
  ['entwickler_immer', 'ohne Entwickler-Modus', "function trifft(e,h){const t=TA[h];return!!t&&(!t.entwickler||ENTW.an)&&", "function trifft(e,h){const t=TA[h];return!!t&&"],
  ['uhr_im_zeichnen', 'Esc', "function zeichne(dt){", "function zeichne(dt){W.uhr.t+=dt*30;"],
  ['vier_sichten', 'V wechselt', "sicht(kam.modus===3?flugVorher:(kam.modus+1)%3)", "sicht(kam.modus===3?flugVorher:(kam.modus+1)%4)"],
  ['ohne_sicherung', 'Speichern/Laden', "if(alt!==null)localStorage.setItem(SPEICHER_VORHER,alt);", ""],
  ['ohne_schutzfrage', 'Schutzfrage', "window.__schutz=true;", ""],
  ['steht_nicht_gespeichert', 'Bodenhöhe', "steht=d.steht===null?undefined:d.steht;", "steht=undefined;"],
  ['uhr_rueckwaerts', 'Uhr-Haken', "else if(d<0)console.warn(", "else if(d<0&&(W.uhr.t+=d))console.warn("],
  // Reste aus Bauzettel 5c (Auftrag 2026-12-12-0123-fundament-rest)
  ['esc_sperre_immer', 'zweimal Esc', "TAFEL.vomBrowser&&performance.now()-TAFEL.seit<350", "performance.now()-TAFEL.seit<350"],
  ['esc_sperre_nie', 'zweimal Esc', "if(MAUS.eigen){MAUS.eigen=false;return}if(!TAFEL.art){pauseSchalten(true);TAFEL.vomBrowser=true}", "if(MAUS.eigen){MAUS.eigen=false;return}if(!TAFEL.art){pauseSchalten(true)}"],
  ['probe_aus_bei_fehler', 'Probe-Punkte bleiben', "const r=W.lade(text);if(r.ok){probeSchalten(false);fest()}return r}", "probeSchalten(false);const r=W.lade(text);if(r.ok)fest();return r}"],
  ['adresse_ohne_modus', 'Prüfadressen ohne', "function pruefAdresse(){if(!ENTW_ADR)return;", "function pruefAdresse(){"],
  ['adresse_tot', 'Prüfadressen mit', "bauen();pruefAdresse();", "bauen();"],
  ['anzeige_tot', 'Entwickler-Anzeige', "SCHRITT.ms=performance.now()-s0;SCHRITT.n=W.runde-r0;", ""],
];
const html = fs.readFileSync(datei, 'utf8'); let gut = 0;
for (const [name, teil, alt, neu] of PROBEN) {
  const n = html.split(alt).length - 1;
  if (n !== 1) { console.log(`FEHLT ${name}: Stelle ${n}-mal gefunden`); continue; }
  const f = path.join(require('os').tmpdir(), 'fundament-gegenprobe-' + name + '.html'); fs.writeFileSync(f, html.replace(alt, neu));
  let out = '';
  try { out = execFileSync('node', [path.join(__dirname, 'fundament-welt.cjs'), f, '--json'], { encoding: 'utf8', maxBuffer: 1 << 24 }); } catch (e) { out = e.stdout || ''; }
  let r = null; try { r = JSON.parse(out.trim().split('\n').pop()); } catch (e) { r = null; }
  const rot = r && !r.ok, getroffen = r && r.teile.filter(t => !t[1]).map(t => t[0]), passt = rot && getroffen.some(t => t.includes(teil));
  if (passt) gut++;
  console.log(`${passt ? 'rot (gut)' : 'NICHT ROT'} ${name}: ${r ? getroffen.join(' | ') : 'keine Ausgabe'}`);
  fs.unlinkSync(f);
}
console.log(`Gegenproben FU10: ${gut} von ${PROBEN.length} rot am richtigen Teil`);
process.exit(gut === PROBEN.length ? 0 : 1);
